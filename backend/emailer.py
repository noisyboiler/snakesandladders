import logging
import os

import httpx
from fastapi import HTTPException

from email_guard import _assert_safe_email

logger = logging.getLogger(__name__)
EMAIL_FROM_NAME = "Snakes & Ladders World Game"
EMAIL_REPLY_TO = None


def email_ready() -> bool:
    return bool(os.environ.get("RESEND_API_KEY", "").strip() and os.environ.get("SENDER_EMAIL", "").strip())


async def send_email(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    """Send through the owner's Resend account and return Resend's email id."""
    _assert_safe_email(subject, html)
    if not email_ready():
        raise HTTPException(503, "Email is not configured yet")
    payload = {
        "from": f"{EMAIL_FROM_NAME} <{os.environ['SENDER_EMAIL'].strip()}>",
        "to": to,
        "subject": subject,
        "html": html,
    }
    if EMAIL_REPLY_TO:
        payload["reply_to"] = EMAIL_REPLY_TO
    headers = {"Authorization": f"Bearer {os.environ['RESEND_API_KEY'].strip()}"}
    if idempotency_key:
        headers["Idempotency-Key"] = idempotency_key
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post("https://api.resend.com/emails", headers=headers, json=payload)
    if resp.status_code in (200, 201):
        return resp.json().get("id", "")
    if resp.status_code == 429:
        raise HTTPException(429, "Too many emails, try again in a few minutes")
    logger.error("Resend send failed: %s %s", resp.status_code, resp.text[:200])
    raise HTTPException(502, "Failed to send email")
