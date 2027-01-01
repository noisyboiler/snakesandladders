import logging
import os

import httpx
from fastapi import HTTPException

from email_guard import _assert_safe_email

logger = logging.getLogger(__name__)
EMAIL_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
EMAIL_FROM_NAME = "Snakes & Ladders World Game"
EMAIL_REPLY_TO = None
BILLING_CODES = ("insufficient_credits", "integration_disabled", "daily_limit_reached")


def email_backend() -> str:
    # Round 154: the owner's own Resend account takes over once BOTH secrets are set;
    # until then the Emergent-managed email keeps sending so nothing breaks.
    if os.environ.get("RESEND_API_KEY", "").strip() and os.environ.get("SENDER_EMAIL", "").strip():
        return "resend"
    return "emergent" if os.environ.get("EMERGENT_EMAIL_KEY") else "none"


class ResendRejected(Exception):
    """Resend refused the send (bad key, unverified domain, etc.) — caller falls back."""


async def _send_resend(*, to: list[str], subject: str, html: str) -> str:
    sender = os.environ["SENDER_EMAIL"].strip()
    payload = {
        "from": f"{EMAIL_FROM_NAME} <{sender}>",
        "to": to,
        "subject": subject,
        "html": html,
    }
    if EMAIL_REPLY_TO:
        payload["reply_to"] = EMAIL_REPLY_TO
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {os.environ['RESEND_API_KEY'].strip()}", "Content-Type": "application/json"},
            json=payload,
        )
    if resp.status_code in (200, 201):
        return resp.json().get("id", "")
    if resp.status_code == 429:
        raise HTTPException(429, "Too many emails, try again in a few minutes")
    logger.error("Resend send failed: %s %s", resp.status_code, resp.text[:200])
    raise ResendRejected(resp.text[:200])


async def _send_emergent(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    key = os.environ.get("EMERGENT_EMAIL_KEY")
    if not key:
        raise HTTPException(503, "Email is not configured yet")
    payload = {"to": to, "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if EMAIL_REPLY_TO:
        payload["contact_email"] = EMAIL_REPLY_TO
    if idempotency_key:
        payload["idempotency_key"] = idempotency_key
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(f"{EMAIL_BASE.rstrip('/')}/api/v1/email/send",
                                 headers={"X-Email-Key": key}, json=payload)
    if resp.status_code == 202:
        return resp.json().get("id", "")
    try:
        err = resp.json()
    except ValueError:
        err = {}
    if err.get("code") in BILLING_CODES:
        logger.warning("Email paused: %s: %s", err.get("code"), err.get("message", ""))
        raise HTTPException(503, "Email is temporarily unavailable")
    if resp.status_code == 422:
        logger.warning("Email rejected: %s", err.get("error") or resp.text[:200])
        raise HTTPException(422, "This email could not be sent")
    if resp.status_code == 429:
        raise HTTPException(429, "Too many emails, try again in a few minutes")
    logger.error("Email send failed: %s %s", resp.status_code, resp.text[:200])
    raise HTTPException(502, "Failed to send email")


async def send_email(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    _assert_safe_email(subject, html)
    if email_backend() == "resend":
        try:
            return await _send_resend(to=to, subject=subject, html=html)
        except ResendRejected:
            # Round 155: Resend refused (bad key / unverified domain) — fall back to the
            # Emergent-managed email so sign-in emails never stop while the key is fixed.
            logger.warning("Falling back to Emergent-managed email for this send")
            return await _send_emergent(to=to, subject=subject, html=html, idempotency_key=idempotency_key)
    return await _send_emergent(to=to, subject=subject, html=html, idempotency_key=idempotency_key)
