"""Small client for Google's Gemini API, using the owner's own GEMINI_API_KEY."""
import base64
import os

import httpx

API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"


def gemini_key() -> str:
    return os.environ.get("GEMINI_API_KEY", "").strip()


async def _generate(model: str, body: dict, timeout: float) -> list[dict]:
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(
            f"{API_BASE}/{model}:generateContent",
            headers={"x-goog-api-key": gemini_key()},
            json=body,
        )
    resp.raise_for_status()
    candidates = resp.json().get("candidates") or [{}]
    parts = (candidates[0].get("content") or {}).get("parts") or []
    return [p for p in parts if not p.get("thought")]


async def generate_text(system: str, prompt: str) -> str:
    """Return the answer text, or "" if Gemini declined to answer."""
    model = os.environ.get("GEMINI_MODEL", "").strip() or "gemini-3.8-flash"
    parts = await _generate(model, {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
    }, timeout=30)
    return "".join(p.get("text", "") for p in parts).strip()


async def generate_image(prompt: str) -> tuple[bytes, str] | None:
    """Return (image bytes, mime type), or None if no image came back."""
    model = os.environ.get("GEMINI_IMAGE_MODEL", "").strip() or "gemini-3.1-flash-image"
    parts = await _generate(model, {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
    }, timeout=120)
    for p in parts:
        data = p.get("inlineData")
        if data:
            return base64.b64decode(data["data"]), data.get("mimeType", "image/png")
    return None
