import asyncio
import logging
import os
import random
import re
import uuid
from collections import deque
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from html import escape
from pathlib import Path
from typing import Optional

from emailer import EMAIL_FROM_NAME, send_email
from storage import APP_NAME, get_object, put_object

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, Request, Response, HTTPException, WebSocket, WebSocketDisconnect, Query, UploadFile, File
from fastapi.responses import FileResponse, RedirectResponse, JSONResponse
import urllib.parse
from starlette.concurrency import run_in_threadpool
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel
from pydantic import BaseModel

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

INDEXES: dict[str, list[IndexModel]] = {
    "user_sessions": [
        IndexModel([("session_token", ASCENDING)], name="session_token", unique=True),
        IndexModel([("user_id", ASCENDING)], name="user_id"),
        IndexModel([("expires_at", ASCENDING)], name="expires_ttl", expireAfterSeconds=0),
    ],
    "magic_tokens": [
        IndexModel([("token", ASCENDING)], name="token", unique=True),
        IndexModel([("expires_at", ASCENDING)], name="expires_ttl", expireAfterSeconds=0),
    ],
    "wins_log": [
        IndexModel([("ts", DESCENDING)], name="ts_desc"),
        IndexModel([("name_key", ASCENDING)], name="name_key"),
    ],
}


async def ensure_indexes() -> None:
    info = await db.users.index_information()
    if "email_1" in info and "partialFilterExpression" not in info["email_1"]:
        await db.users.drop_index("email_1")
    await db.users.create_index("email", unique=True, partialFilterExpression={"email": {"$type": "string"}})
    await db.users.create_index("user_id", unique=True)
    try:
        await db.invites.create_index("invite_id", unique=True)
        await db.invites.create_index("expires_at", expireAfterSeconds=120)
        await db.challenge_emails.create_index("token", unique=True)
        await db.challenge_emails.create_index("expires_at", expireAfterSeconds=60)
        await db.challenge_optouts.create_index("email", unique=True)
    except Exception:
        pass
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI()
api = APIRouter(prefix="/api")

# ---------------- Game rules (shared with frontend) ----------------
THEME_RULES = {
    "default": {
        "snakes": {98: 78, 95: 56, 88: 24, 62: 18, 48: 26, 36: 6},
        "ladders": {4: 14, 9: 31, 20: 38, 28: 84, 51: 67, 71: 91, 80: 100},
    },
    "arctic": {
        "snakes": {99: 63, 92: 53, 87: 32, 64: 21, 47: 25, 34: 8},
        "ladders": {3: 22, 11: 33, 19: 41, 27: 76, 52: 68, 70: 90, 78: 97},
    },
    "space": {
        "snakes": {97: 61, 93: 57, 86: 35, 66: 16, 49: 29, 31: 5},
        "ladders": {2: 24, 10: 32, 22: 44, 26: 74, 55: 69, 72: 92, 82: 100},
    },
    "safari": {
        "snakes": {96: 65, 94: 58, 89: 37, 61: 17, 46: 28, 38: 12},
        "ladders": {5: 15, 13: 34, 23: 45, 30: 82, 54: 73, 68: 88, 79: 98},
    },
    "underwater": {
        "snakes": {99: 77, 91: 52, 85: 31, 63: 19, 45: 27, 33: 7},
        "ladders": {6: 25, 12: 35, 21: 42, 29: 74, 50: 66, 69: 89, 77: 96},
    },
    "classic": {
        "snakes": {99: 80, 95: 75, 92: 88, 74: 53, 64: 60, 62: 19, 49: 11, 46: 25, 16: 6},
        "ladders": {2: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100},
    },
    "party": {
        "snakes": {97: 62, 93: 54, 84: 30, 63: 18, 47: 26, 33: 9},
        "ladders": {3: 21, 8: 30, 20: 41, 28: 76, 52: 68, 71: 92, 80: 98},
    },
}
MYSTERY = {15: "lucky", 25: "double", 44: "freeze", 60: "teleport", 65: "swap", 83: "shield", 56: "reset"}
BOARD_SIZES = [30, 40, 50, 60, 70, 80, 90, 100]
DEFAULT_BOARD_SIZE = 100


def scale_map(m: dict, size: int) -> dict:
    if size == DEFAULT_BOARD_SIZE:
        return m
    f = size / 100
    out = {}
    used = set()
    for a, b in sorted(m.items()):
        frm = max(2, round(a * f))
        to = max(1, round(b * f))
        if frm >= size or to >= size or frm == to or frm in used or to in used:
            continue
        used.add(frm)
        used.add(to)
        out[frm] = to
    return out


def scaled_mystery(size: int) -> dict:
    if size == DEFAULT_BOARD_SIZE:
        return MYSTERY
    if size < 90:
        return {}
    f = size / 100
    out = {}
    used = set()
    for cell, kind in MYSTERY.items():
        c = round(cell * f)
        if c >= size or c in used:
            continue
        used.add(c)
        out[c] = kind
    return out


def theme_rules(theme: str, size: int = DEFAULT_BOARD_SIZE) -> dict:
    base = THEME_RULES.get(theme, THEME_RULES["default"])
    if size == DEFAULT_BOARD_SIZE:
        return base
    return {"snakes": scale_map(base["snakes"], size), "ladders": scale_map(base["ladders"], size)}


def mystery_map(theme: str, size: int = DEFAULT_BOARD_SIZE) -> dict:
    if theme == "classic":
        return {}
    return scaled_mystery(size)

SNAKE_MSG = "Slippery snake! Sliding down..."
LADDER_MSG = "Yay! Climbing a magic ladder!"


def roll_path(start: int, roll: int, size: int = DEFAULT_BOARD_SIZE) -> list[int]:
    target = start + roll
    path = list(range(start + 1, min(target, size) + 1))
    if target > size:
        back = size - (target - size)
        path += list(range(size - 1, back - 1, -1))
    return path


def apply_roll(players: list[dict], idx: int, roll: int, theme: str = "default", size: int = DEFAULT_BOARD_SIZE) -> dict:
    rules = theme_rules(theme, size)
    snakes = rules["snakes"]
    ladders = rules["ladders"]
    mystery = mystery_map(theme, size)
    events = []
    p = players[idx]
    p["rolls"] += 1
    path = roll_path(p["pos"], roll, size)
    landing = path[-1] if path else p["pos"]
    if p["pos"] + roll > size:
        events.append({"type": "bounce", "message": "Too big! Bounced back!"})
    p["pos"] = landing

    def check_cell(cell: int) -> int:
        if cell in snakes:
            if p.get("shield"):
                p["shield"] = False
                events.append({"type": "shield_block", "message": "Snake Shield saved you!"})
                return cell
            events.append({"type": "snake", "from": cell, "to": snakes[cell], "message": SNAKE_MSG})
            return snakes[cell]
        if cell in ladders:
            events.append({"type": "ladder", "from": cell, "to": ladders[cell], "message": LADDER_MSG})
            return ladders[cell]
        return cell

    landing = check_cell(landing)
    p["pos"] = landing

    if landing in mystery and landing != size:
        kind = mystery[landing]
        if kind == "lucky":
            events.append({"type": "lucky", "message": "Lucky Wind! +3 steps forward!"})
            landing = min(size, landing + 3)
            landing = check_cell(landing)
            p["pos"] = landing
        elif kind == "freeze":
            p["frozen"] = True
            events.append({"type": "freeze", "message": "Freeze Breeze! Skip your next roll!"})
        elif kind == "swap" and len(players) > 1:
            others = [i for i in range(len(players)) if i != idx]
            j = random.choice(others)
            players[j]["pos"], p["pos"] = p["pos"], players[j]["pos"]
            events.append({"type": "swap", "with": players[j]["name"], "message": f"Cosmic Tornado! Swapped spots with {players[j]['name']}!"})
        elif kind == "reset" and len(players) > 1:
            events.append({"type": "reset_pending", "message": f"⏪ Time Twister! {p['name']} may send a rival back to square 1!"})
        elif kind == "shield":
            p["shield"] = True
            events.append({"type": "shield", "message": "Snake Shield! Protected from the next snake!"})
        elif kind == "double":
            events.append({"type": "double", "message": "Double Roll! Roll again right away!"})
        elif kind == "teleport":
            dest = random.randint(1, size - 1)
            final = dest
            if dest in snakes:
                if p.get("shield"):
                    p["shield"] = False
                    events.append({"type": "shield_block", "message": "Snake Shield saved you from a snake at the portal exit!"})
                else:
                    events.append({"type": "snake", "from": dest, "to": snakes[dest], "message": SNAKE_MSG})
                    final = snakes[dest]
            elif dest in ladders:
                events.append({"type": "ladder", "from": dest, "to": ladders[dest], "message": LADDER_MSG})
                final = ladders[dest]
            events.append({"type": "teleport", "to": final, "message": f"Star Portal! Teleported to square {final}!"})
            p["pos"] = final

    winner = p["pos"] == size
    if winner:
        events.append({"type": "win", "message": f"{p['name']} reached the Golden Trophy!"})

    double_turn = any(e["type"] == "double" for e in events)
    nxt = idx
    if not winner and not double_turn:
        nxt = (idx + 1) % len(players)
        for _ in range(len(players)):
            if players[nxt].get("frozen"):
                players[nxt]["frozen"] = False
                events.append({"type": "frozen_skip", "message": f"{players[nxt]['name']} is frozen and skips a turn!"})
                nxt = (nxt + 1) % len(players)
            else:
                break
    return {"events": events, "path": path, "next": nxt, "winner": winner}


# ---------------- Auth (Emergent-managed Google) ----------------
class SessionRequest(BaseModel):
    session_id: str


@api.post("/auth/session")
async def create_session(body: SessionRequest, response: Response):
    async with httpx.AsyncClient(timeout=15) as http:
        r = await http.get(
            "https://api.emergent.sh/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": body.session_id},
        )
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session")
    data = r.json()
    email = data.get("email")
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    user_id = existing["user_id"] if existing else f"user_{uuid.uuid4().hex[:12]}"
    user_doc = {
        "user_id": user_id,
        "email": email,
        "name": data.get("name", "Explorer"),
        "picture": data.get("picture", ""),
    }
    await db.users.update_one({"user_id": user_id}, {"$set": user_doc}, upsert=True)
    token = data["session_token"]
    await db.user_sessions.insert_one({
        "session_token": token,
        "user_id": user_id,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    response.set_cookie("session_token", token, httponly=True, secure=True, samesite="none", path="/", max_age=7 * 24 * 3600)
    return {"session_token": token, "user": user_doc}


async def current_user(request: Request) -> Optional[dict]:
    token = request.cookies.get("session_token")
    auth = request.headers.get("Authorization", "")
    if not token and auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        return None
    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        return None
    expires_at = session["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    return await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})


@api.get("/auth/me")
async def auth_me(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    # Round 162: counted wins (robot + online, signed-in) for the world-unlock progress bar
    wins = await db.game_history.count_documents({"user_id": user["user_id"], "won": True, "mode": {"$in": ["bots", "online"]}})
    return {**user, "wins": wins}


# ---------------- Round 162: locked board worlds ----------------
# Default-open worlds from the start; the rest unlock once a signed-in player passes
# the threshold of counted wins (robot + online). Owner can change it in /admin.
ALWAYS_OPEN_WORLDS = ["classic", "egypt", "japan", "brazil"]
# Round 174: a coins-earned reward world (unlocks at a lifetime-earned threshold).
COINS_WORLD = "midnight_lake"


async def _world_unlock_threshold() -> int:
    doc = await db.config.find_one({"key": "world_unlock_wins"}, {"_id": 0, "value": 1})
    try:
        return int(doc.get("value", 100)) if doc else 100
    except (TypeError, ValueError):
        return 100


async def _coins_world_threshold() -> int:
    doc = await db.config.find_one({"key": "coins_world_threshold"}, {"_id": 0, "value": 1})
    try:
        return int(doc.get("value", 1000)) if doc else 1000
    except (TypeError, ValueError):
        return 1000


@api.get("/worlds/config")
async def worlds_config():
    threshold = await _world_unlock_threshold()
    coins_threshold = await _coins_world_threshold()
    return {"always_open": ALWAYS_OPEN_WORLDS, "unlock_wins": threshold, "coins_world": COINS_WORLD, "coins_world_threshold": coins_threshold}


@api.get("/worlds/coins-earned")
async def coins_earned(request: Request):
    # lifetime coins earned (never decreases when the player spends in the shop).
    user = await current_user(request)
    if not user:
        return {"coins_earned": 0, "coins_world_threshold": await _coins_world_threshold()}
    doc = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0, "coins_earned": 1, "coins": 1})
    earned = (doc or {}).get("coins_earned")
    if earned is None:
        # backfill: before Round 174 we only tracked balance; treat current balance as a
        # floor so long-time players aren't reset to 0.
        earned = (doc or {}).get("coins", 0)
        if earned:
            await db.reward_stats.update_one({"user_id": user["user_id"]}, {"$set": {"coins_earned": earned}}, upsert=True)
    return {"coins_earned": earned or 0, "coins_world_threshold": await _coins_world_threshold()}


@api.post("/admin/coins-world-threshold")
async def admin_set_coins_world_threshold(request: Request):
    await require_owner(request)
    body = await request.json()
    try:
        value = int(body.get("threshold", 1000))
    except (TypeError, ValueError):
        value = 1000
    value = max(1, min(1000000, value))
    await db.config.update_one({"key": "coins_world_threshold"}, {"$set": {"key": "coins_world_threshold", "value": value}}, upsert=True)
    return {"ok": True, "threshold": value}


@api.get("/admin/world-unlock")
async def admin_get_world_unlock(request: Request):
    await require_owner(request)
    return {"unlock_wins": await _world_unlock_threshold()}


@api.post("/admin/world-unlock")
async def admin_set_world_unlock(request: Request):
    await require_owner(request)
    body = await request.json()
    try:
        value = int(body.get("unlock_wins", 100))
    except (TypeError, ValueError):
        value = 100
    value = max(1, min(100000, value))
    await db.config.update_one({"key": "world_unlock_wins"}, {"$set": {"key": "world_unlock_wins", "value": value}}, upsert=True)
    return {"ok": True, "unlock_wins": value}


# ---------------- Owner admin ----------------
OWNER_EMAILS = {"noisyboiler@googlemail.com", "noisyboiler@gmail.com"}


def _norm_email(e: Optional[str]) -> str:
    return (e or "").strip().lower()


async def require_owner(request: Request) -> dict:
    user = await current_user(request)
    if not user or _norm_email(user.get("email")) not in OWNER_EMAILS:
        raise HTTPException(status_code=403, detail="Owner only")
    return user


@api.get("/admin/who-is-online")
async def admin_who_is_online(request: Request):
    await require_owner(request)
    now = datetime.now(timezone.utc)
    signed = []
    for k, u in online_users.items():
        if not u.get("user_id"):
            continue
        doc = await db.users.find_one({"user_id": u["user_id"]}, {"_id": 0, "email": 1, "name": 1, "picture": 1, "country": 1})
        signed.append({
            "user_id": u["user_id"],
            "name": u.get("name"),
            "avatar": u.get("avatar"),
            "country": u.get("country"),
            "busy": u.get("busy", False),
            "in_room": bool(u.get("room")),
            "email": (doc or {}).get("email"),
        })
    anon = sum(1 for u in online_users.values() if not u.get("user_id"))
    total_registered = await db.users.count_documents({})
    return {"online_signed_in": signed, "online_anonymous": anon, "total_registered": total_registered, "at": now.isoformat()}


@api.get("/guest/by-name/{slug}")
async def guest_by_name(slug: str):
    # Round 163: the personalised /join/<guest-name-slug> page looks up a guest by their
    # random name slug — returns name + animal only (guests have nothing private to leak).
    name = slug.replace("-", " ").strip()[:40]
    if not name:
        raise HTTPException(status_code=404, detail="No such guest")
    doc = await db.guests.find_one({"name": {"$regex": f"^{re.escape(name)}$", "$options": "i"}}, {"_id": 0, "name": 1, "animal": 1})
    if not doc:
        raise HTTPException(status_code=404, detail="No such guest")
    return {"name": doc.get("name", "Explorer"), "animal": doc.get("animal", "🦊")}


@api.get("/admin/guests")
async def admin_guests(request: Request):
    # Round 121: list anonymous players for the owner admin (minimal, no IP/location)
    await require_owner(request)
    docs = await db.guests.find({}, {"_id": 0}).sort("last_seen", -1).to_list(500)
    # enrich with guest coins and signed-up-as names
    tokens = [d["token"] for d in docs]
    rewards = await db.reward_stats.find({"user_id": {"$in": [f"guest-{t}" for t in tokens]}}, {"_id": 0, "user_id": 1, "coins": 1}).to_list(500)
    coins_map = {r["user_id"]: r.get("coins", 0) for r in rewards}
    uids = [d.get("signed_up_as") for d in docs if d.get("signed_up_as")]
    users = await db.users.find({"user_id": {"$in": uids}}, {"_id": 0, "user_id": 1, "name": 1}).to_list(500)
    uname = {u["user_id"]: u.get("name") for u in users}
    guests = []
    for d in docs:
        for k in ("first_seen", "last_seen", "signed_up_at"):
            if isinstance(d.get(k), datetime):
                d[k] = d[k].isoformat()
        guests.append({
            "token": d.get("token"),
            "name": d.get("name", "Explorer"),
            "animal": d.get("animal", "🦊"),
            "first_seen": d.get("first_seen"),
            "last_seen": d.get("last_seen"),
            "games_played": d.get("games_played", 0),
            "wins": d.get("wins", 0),
            "coins": coins_map.get(f"guest-{d['token']}", 0),
            "signed_up": bool(d.get("signed_up")),
            "signed_up_as": uname.get(d.get("signed_up_as")) if d.get("signed_up_as") else None,
        })
    return {"guests": guests, "total": len(guests)}


@api.get("/admin/registered-players")
async def admin_registered_players(request: Request):
    # Round 73: list ALL registered players and their details (owner only).
    await require_owner(request)
    docs = await db.users.find({}, {"_id": 0, "user_id": 1, "email": 1, "name": 1, "name_chosen": 1, "avatar": 1, "country": 1, "picture": 1, "last_seen": 1}).to_list(500)
    # enrich with win counts (player_stats is keyed by name_key = lowercased chosen name)
    name_keys = [(d.get("name") or "").strip().lower()[:30] for d in docs]
    stats = await db.player_stats.find({"name_key": {"$in": name_keys}}, {"_id": 0, "name_key": 1, "wins": 1}).to_list(500)
    wins_map = {s["name_key"]: s.get("wins", 0) for s in stats}
    players = []
    for d in docs:
        players.append({
            "user_id": d["user_id"],
            "name": d.get("name", "Snake"),
            "name_chosen": bool(d.get("name_chosen")),
            "avatar": d.get("avatar", "🦊"),
            "country": d.get("country", ""),
            "email": d.get("email", ""),
            "last_seen": d.get("last_seen"),
            "wins": wins_map.get((d.get("name") or "").strip().lower()[:30], 0),
        })
    players.sort(key=lambda p: (-p["wins"], (p["name"] or "").lower()))
    return {"players": players, "total": len(players)}


# ---------------- Email magic link sign-in ----------------
class MagicRequest(BaseModel):
    email: str


class MagicVerify(BaseModel):
    token: str


def app_base_url() -> str:
    return (os.environ.get("APP_BASE_URL") or "").strip() or "https://snakesandladders.world"


@api.post("/auth/magic/request")
async def magic_request(body: MagicRequest, request: Request):
    email = body.email.strip().lower()
    if not email or "@" not in email or len(email) > 120:
        raise HTTPException(status_code=422, detail="Please enter a valid email address")
    since = datetime.now(timezone.utc) - timedelta(minutes=1)
    recent = await db.magic_tokens.count_documents({"email": email, "created_at": {"$gte": since}})
    if recent >= 1:
        raise HTTPException(status_code=429, detail="A magic link was just sent — check your inbox!")
    token = uuid.uuid4().hex
    await db.magic_tokens.insert_one({
        "token": token, "email": email,
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=15),
        "created_at": datetime.now(timezone.utc),
    })
    link = f"{app_base_url()}/auth/magic?token={token}"
    html = (
        f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding:24px;font-family:Arial,sans-serif">'
        f'<h2 style="margin:0 0 12px">Your magic sign-in link</h2>'
        f'<p>Hello explorer! Tap the button below to sign in to {escape(EMAIL_FROM_NAME)}. '
        f'This link works once and expires in 15 minutes.</p>'
        f'<p style="margin:24px 0"><a href="{escape(link)}" style="background:#0F172A;color:#FBBF24;'
        f'padding:14px 28px;border-radius:12px;text-decoration:none;font-weight:bold">Sign In &amp; Play</a></p>'
        f'<p style="font-size:12px;color:#888">If you did not ask for this link, you can ignore this email. '
        f'Sent by {escape(EMAIL_FROM_NAME)}. We never ask for your password by email.</p></td></tr></table>'
    )
    email_id = await send_email(
        to=[email],
        subject=f"Your magic link to play {EMAIL_FROM_NAME}",
        html=html,
        idempotency_key=f"magic-{token[:16]}",
    )
    return {"status": "sent", "email_id": email_id}


@api.post("/auth/magic/verify")
async def magic_verify(body: MagicVerify, response: Response):
    doc = await db.magic_tokens.find_one({"token": body.token}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=401, detail="Invalid or expired magic link")
    expires_at = doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="This magic link has expired — request a new one")
    await db.magic_tokens.delete_one({"token": body.token})
    email = doc["email"]
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    user_id = existing["user_id"] if existing else f"user_{uuid.uuid4().hex[:12]}"
    name = existing.get("name") if existing else email.split("@")[0][:20].title()
    user_doc = {"user_id": user_id, "email": email, "name": name, "picture": existing.get("picture", "") if existing else ""}
    await db.users.update_one({"user_id": user_id}, {"$set": user_doc}, upsert=True)
    session_token = uuid.uuid4().hex + uuid.uuid4().hex
    await db.user_sessions.insert_one({
        "session_token": session_token,
        "user_id": user_id,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    response.set_cookie("session_token", session_token, httponly=True, secure=True, samesite="none", path="/", max_age=7 * 24 * 3600)
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"session_token": session_token, "user": user}


# ---------------- Email + password sign-in (Round 77) ----------------
import hashlib as _hashlib
import hmac as _hmac

def _hash_password(password: str, salt: str) -> str:
    return _hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 60000).hex()


class PasswordSignUp(BaseModel):
    email: str
    password: str
    name: str = ""


class PasswordSignIn(BaseModel):
    email: str
    password: str


async def _issue_session(response: Response, user_id: str):
    session_token = uuid.uuid4().hex + uuid.uuid4().hex
    await db.user_sessions.insert_one({
        "session_token": session_token,
        "user_id": user_id,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    response.set_cookie("session_token", session_token, httponly=True, secure=True, samesite="none", path="/", max_age=7 * 24 * 3600)
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"session_token": session_token, "user": user}


@api.post("/auth/password/signup")
async def password_signup(body: PasswordSignUp, response: Response):
    email = (body.email or "").strip().lower()
    password = body.password or ""
    if "@" not in email:
        raise HTTPException(status_code=422, detail="Please enter a valid email address")
    if len(password) < 6:
        raise HTTPException(status_code=422, detail="Password needs at least 6 characters")
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing and existing.get("password_hash"):
        raise HTTPException(status_code=409, detail="That email already has a password — sign in instead!")
    salt = uuid.uuid4().hex
    pw_hash = _hash_password(password, salt)
    if existing:
        # link a password to an existing (Google / magic-link) account
        user_id = existing["user_id"]
        await db.users.update_one({"user_id": user_id}, {"$set": {"password_hash": pw_hash, "password_salt": salt}})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        name = (body.name or "").strip()[:30] or email.split("@")[0][:20].title()
        await db.users.insert_one({
            "user_id": user_id, "email": email, "name": name, "picture": "",
            "password_hash": pw_hash, "password_salt": salt, "name_chosen": bool((body.name or "").strip()),
        })
    return await _issue_session(response, user_id)


@api.post("/auth/password/signin")
async def password_signin(body: PasswordSignIn, response: Response):
    email = (body.email or "").strip().lower()
    password = body.password or ""
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not user.get("password_hash"):
        raise HTTPException(status_code=401, detail="No password account for that email — sign up first!")
    if not _hmac.compare_digest(_hash_password(password, user.get("password_salt", "")), user["password_hash"]):
        raise HTTPException(status_code=401, detail="That password doesn't match — try again!")
    return await _issue_session(response, user["user_id"])


# ---------------- Forgot password (Round 81) ----------------
class ForgotRequest(BaseModel):
    email: str


class ResetPassword(BaseModel):
    token: str
    password: str


@api.post("/auth/password/forgot")
async def password_forgot(body: ForgotRequest):
    email = (body.email or "").strip().lower()
    if "@" not in email:
        raise HTTPException(status_code=422, detail="Please enter a valid email address")
    # Always answer ok (don't reveal whether the email has an account), but only send if it does.
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if user and user.get("password_hash"):
        since = datetime.now(timezone.utc) - timedelta(minutes=1)
        recent = await db.password_resets.count_documents({"email": email, "created_at": {"$gte": since}})
        if recent < 1:
            token = uuid.uuid4().hex + uuid.uuid4().hex
            await db.password_resets.insert_one({
                "token": token, "email": email,
                "expires_at": datetime.now(timezone.utc) + timedelta(minutes=15),
                "created_at": datetime.now(timezone.utc),
            })
            link = f"{app_base_url()}/reset-password?token={token}"
            html = (
                f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding:24px;font-family:Arial,sans-serif">'
                f'<h2 style="margin:0 0 12px">Reset your password</h2>'
                f'<p>Hello explorer! Tap the button below to choose a new password for {escape(EMAIL_FROM_NAME)}. '
                f'This link works once and expires in 15 minutes.</p>'
                f'<p style="margin:24px 0"><a href="{escape(link)}" style="background:#0F172A;color:#FBBF24;'
                f'padding:14px 28px;border-radius:12px;text-decoration:none;font-weight:bold">Choose a New Password</a></p>'
                f'<p style="font-size:12px;color:#888">If you did not ask to reset your password, you can ignore this email. '
                f'Sent by {escape(EMAIL_FROM_NAME)}.</p></td></tr></table>'
            )
            await send_email(to=[email], subject=f"Reset your {EMAIL_FROM_NAME} password", html=html, idempotency_key=f"pwreset-{token[:16]}")
    return {"status": "ok"}


@api.post("/auth/password/reset")
async def password_reset(body: ResetPassword):
    if len(body.password or "") < 6:
        raise HTTPException(status_code=422, detail="Password needs at least 6 characters")
    doc = await db.password_resets.find_one({"token": body.token}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=401, detail="Invalid or expired reset link")
    expires_at = doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="That reset link has expired — request a new one")
    salt = uuid.uuid4().hex
    await db.users.update_one({"email": doc["email"]}, {"$set": {"password_hash": _hash_password(body.password, salt), "password_salt": salt}})
    await db.password_resets.delete_many({"email": doc["email"]})
    return {"status": "ok"}


# ---------------- Free OAuth sign-ins (Round 85) ----------------
# Each button is hidden until the provider's free developer-app secrets are set. All use
# the same user-data + session flow as Google sign-in, with the same grown-up check.
# Round 152: the owner's own Google OAuth client (GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET)
# joins this list when set — until then the Emergent-managed Google button stays.
import urllib.request as _ur
import json as _json

OAUTH_PROVIDERS = {
    "google": {
        "client_id": os.environ.get("GOOGLE_CLIENT_ID", ""),
        "client_secret": os.environ.get("GOOGLE_CLIENT_SECRET", ""),
        "auth_url": "https://accounts.google.com/o/oauth2/v2/auth",
        "token_url": "https://oauth2.googleapis.com/token",
        "user_url": "https://openidconnect.googleapis.com/v1/userinfo",
        "scope": "openid email profile",
        "label": "Google",
    },
    "microsoft": {
        "client_id": os.environ.get("MICROSOFT_CLIENT_ID", ""),
        "client_secret": os.environ.get("MICROSOFT_CLIENT_SECRET", ""),
        "auth_url": "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
        "token_url": "https://login.microsoftonline.com/common/oauth2/v2.0/token",
        "user_url": "https://graph.microsoft.com/v1.0/me",
        "scope": "openid email profile User.Read",
        "label": "Microsoft",
    },
    "discord": {
        "client_id": os.environ.get("DISCORD_CLIENT_ID", ""),
        "client_secret": os.environ.get("DISCORD_CLIENT_SECRET", ""),
        "auth_url": "https://discord.com/oauth2/authorize",
        "token_url": "https://discord.com/api/oauth2/token",
        "user_url": "https://discord.com/api/users/@me",
        "scope": "identify email",
        "label": "Discord",
    },
    "github": {
        "client_id": os.environ.get("GITHUB_CLIENT_ID", ""),
        "client_secret": os.environ.get("GITHUB_CLIENT_SECRET", ""),
        "auth_url": "https://github.com/login/oauth/authorize",
        "token_url": "https://github.com/login/oauth/access_token",
        "user_url": "https://api.github.com/user",
        "scope": "read:user user:email",
        "label": "GitHub",
    },
    "twitch": {
        "client_id": os.environ.get("TWITCH_CLIENT_ID", ""),
        "client_secret": os.environ.get("TWITCH_CLIENT_SECRET", ""),
        "auth_url": "https://id.twitch.tv/oauth2/authorize",
        "token_url": "https://id.twitch.tv/oauth2/token",
        "user_url": "https://api.twitch.tv/helix/users",
        "scope": "user:read:email",
        "label": "Twitch",
    },
    "x": {
        "client_id": os.environ.get("X_CLIENT_ID", ""),
        "client_secret": os.environ.get("X_CLIENT_SECRET", ""),
        "auth_url": "https://twitter.com/i/oauth2/authorize",
        "token_url": "https://api.twitter.com/2/oauth2/token",
        "user_url": "https://api.twitter.com/2/users/me?user.fields=profile_image_url",
        "scope": "users.read tweet.read offline.access",
        "label": "X",
        "pkce": True,
    },
}


def _oauth_enabled(pid: str) -> bool:
    p = OAUTH_PROVIDERS.get(pid, {})
    # Round 155: the owner's own Google OAuth client is OFF by default (Google still
    # returns redirect_uri_mismatch) — the Emergent-managed Google button is used
    # instead. Set USE_OWN_GOOGLE_OAUTH=true to switch the own client back on later.
    if pid == "google" and os.environ.get("USE_OWN_GOOGLE_OAUTH", "").strip().lower() not in ("1", "true", "yes"):
        return False
    return bool(p.get("client_id") and p.get("client_secret"))


@api.get("/auth/oauth/providers")
async def oauth_providers():
    return {"providers": [pid for pid in OAUTH_PROVIDERS if _oauth_enabled(pid)]}


class OAuthStart(BaseModel):
    redirect_uri: str


def _http_json(url: str, data: dict = None, headers: dict = None, method: str = None):
    body = None
    hdrs = {"Accept": "application/json"}
    if headers:
        hdrs.update(headers)
    if data is not None:
        body = urllib.parse.urlencode(data).encode()
        hdrs["Content-Type"] = "application/x-www-form-urlencoded"
    req = _ur.Request(url, data=body, headers=hdrs, method=method)
    with _ur.urlopen(req, timeout=15) as r:
        return _json.loads(r.read().decode())


@api.post("/auth/oauth/{provider}/start")
async def oauth_start(provider: str, body: OAuthStart):
    if provider not in OAUTH_PROVIDERS:
        raise HTTPException(status_code=404, detail="Unknown sign-in provider")
    if not _oauth_enabled(provider):
        raise HTTPException(status_code=400, detail=f"{OAUTH_PROVIDERS[provider]['label']} sign-in is not set up yet")
    p = OAUTH_PROVIDERS[provider]
    state = uuid.uuid4().hex
    extra = {}
    if p.get("pkce"):
        import base64 as _b64
        verifier = uuid.uuid4().hex + uuid.uuid4().hex
        challenge = _b64.urlsafe_b64encode(__import__("hashlib").sha256(verifier.encode()).digest()).rstrip(b"=").decode()
        extra = {"code_challenge": challenge, "code_challenge_method": "S256", "verifier": verifier}
    await db.oauth_states.insert_one({
        "state": state, "provider": provider, "redirect_uri": body.redirect_uri,
        "verifier": extra.get("verifier"),
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
    })
    q = {
        "client_id": p["client_id"],
        "redirect_uri": body.redirect_uri,
        "response_type": "code",
        "scope": p["scope"],
        "state": state,
    }
    if p.get("pkce"):
        q["code_challenge"] = extra["code_challenge"]
        q["code_challenge_method"] = "S256"
    url = f"{p['auth_url']}?{urllib.parse.urlencode(q)}"
    return {"url": url}


def _oauth_user(provider: str, p: dict, access: str) -> dict:
    """Fetch the provider's profile and normalise to {id, name, email, picture}."""
    headers = {"Authorization": f"Bearer {access}", "User-Agent": "snakes-ladders-app"}
    if provider == "google":
        d = _http_json(p["user_url"], headers=headers)
        # only trust the email if Google says it's verified — that's how returning
        # players land in the SAME account they used before
        email = (d.get("email") or "").lower() if d.get("email_verified") else ""
        return {"id": d.get("sub"), "name": d.get("name") or "Explorer", "email": email, "picture": d.get("picture") or ""}
    if provider == "microsoft":
        d = _http_json(p["user_url"], headers=headers)
        return {"id": d.get("id"), "name": d.get("displayName") or "Explorer",
                "email": (d.get("mail") or d.get("userPrincipalName") or "").lower(), "picture": ""}
    if provider == "discord":
        d = _http_json(p["user_url"], headers=headers)
        av = d.get("avatar")
        pic = f"https://cdn.discordapp.com/avatars/{d.get('id')}/{av}.png" if av else ""
        return {"id": d.get("id"), "name": d.get("global_name") or d.get("username") or "Explorer",
                "email": (d.get("email") or "").lower(), "picture": pic}
    if provider == "github":
        d = _http_json(p["user_url"], headers=headers)
        email = (d.get("email") or "").lower()
        if not email:
            try:
                emails = _http_json("https://api.github.com/user/emails", headers=headers)
                prim = next((e for e in emails if e.get("primary") and e.get("verified")), None)
                if prim:
                    email = (prim.get("email") or "").lower()
            except Exception:
                pass
        return {"id": str(d.get("id")), "name": d.get("name") or d.get("login") or "Explorer",
                "email": email, "picture": d.get("avatar_url") or ""}
    if provider == "twitch":
        d = _http_json(p["user_url"], headers={**headers, "Client-Id": p["client_id"]})
        u = (d.get("data") or [{}])[0]
        return {"id": u.get("id"), "name": u.get("display_name") or u.get("login") or "Explorer",
                "email": (u.get("email") or "").lower(), "picture": u.get("profile_image_url") or ""}
    if provider == "x":
        d = _http_json(p["user_url"], headers=headers)
        u = d.get("data") or {}
        return {"id": u.get("id"), "name": u.get("name") or u.get("username") or "Explorer",
                "email": "", "picture": u.get("profile_image_url") or ""}
    raise HTTPException(status_code=404, detail="Unknown sign-in provider")


@api.get("/auth/oauth/{provider}/callback")
async def oauth_callback(provider: str, code: str = "", state: str = ""):
    if provider not in OAUTH_PROVIDERS:
        raise HTTPException(status_code=404, detail="Unknown sign-in provider")
    if not _oauth_enabled(provider):
        raise HTTPException(status_code=400, detail=f"{OAUTH_PROVIDERS[provider]['label']} sign-in is not set up yet")
    p = OAUTH_PROVIDERS[provider]
    st = await db.oauth_states.find_one({"state": state, "provider": provider}, {"_id": 0})
    if not st:
        raise HTTPException(status_code=401, detail="Invalid sign-in state — try again")
    await db.oauth_states.delete_many({"state": state})
    redirect_uri = st["redirect_uri"]
    tok_data = {
        "client_id": p["client_id"],
        "client_secret": p["client_secret"],
        "code": code,
        "redirect_uri": redirect_uri,
        "grant_type": "authorization_code",
    }
    headers = {}
    if p.get("pkce"):
        tok_data["code_verifier"] = st.get("verifier") or ""
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    try:
        tok = _http_json(p["token_url"], data=tok_data, headers=headers)
    except Exception:
        raise HTTPException(status_code=401, detail=f"Could not verify with {p['label']} — try again")
    access = tok.get("access_token")
    if not access:
        raise HTTPException(status_code=401, detail=f"Could not verify with {p['label']} — try again")
    try:
        prof = _oauth_user(provider, p, access)
    except Exception:
        raise HTTPException(status_code=401, detail=f"Could not read your {p['label']} profile — try again")
    pid = prof.get("id")
    if not pid:
        raise HTTPException(status_code=401, detail=f"Could not read your {p['label']} profile — try again")
    email = prof.get("email") or ""
    name = (prof.get("name") or "Explorer")[:30]
    picture = prof.get("picture") or ""
    idkey = f"{provider}_id"
    user = await db.users.find_one({idkey: pid}, {"_id": 0})
    if not user and email:
        # Round 152: players who signed in through Emergent-managed Google have no
        # google_id stored — match by verified email so they land in the SAME account.
        user = await db.users.find_one({"email": email}, {"_id": 0})
    if user:
        user_id = user["user_id"]
        await db.users.update_one({"user_id": user_id}, {"$set": {idkey: pid, **({"picture": picture} if picture else {})}})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({"user_id": user_id, idkey: pid, "email": email, "name": name, "picture": picture, "name_chosen": False})
    session_token = uuid.uuid4().hex + uuid.uuid4().hex
    await db.user_sessions.insert_one({
        "session_token": session_token, "user_id": user_id,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    return RedirectResponse(url=f"{app_base_url()}/auth/oauth/done#st={session_token}")


# ---------------- Passkeys (WebAuthn) sign-in (Round 85) ----------------
# Free, no outside account — fingerprint / face / device PIN. Works fully now.
from webauthn import (
    generate_registration_options,
    verify_registration_response,
    generate_authentication_options,
    verify_authentication_response,
    options_to_json,
)
from webauthn.helpers.structs import (
    PublicKeyCredentialRpEntity,
    PublicKeyCredentialUserEntity,
    RegistrationCredential,
    AuthenticationCredential,
)
import base64 as _b64


def _passkey_rp(request: Request = None):
    # WebAuthn requires the RP ID + origin to match the domain the browser is on. Use the
    # request's own host (works on preview AND the live custom domain).
    if request is not None:
        host = request.headers.get("x-forwarded-host") or request.headers.get("host") or ""
        host = host.split(":")[0].split(",")[0].strip() or urllib.parse.urlparse(app_base_url()).hostname
    else:
        host = urllib.parse.urlparse(app_base_url()).hostname or "localhost"
    proto = "https" if host != "localhost" else "http"
    return PublicKeyCredentialRpEntity(id=host, name="Snakes & Ladders World Game"), host, f"{proto}://{host}"


class PasskeyRegisterBegin(BaseModel):
    name: str = ""


class PasskeyBegin(BaseModel):
    email: str = ""


@api.post("/auth/passkey/register/begin")
async def passkey_register_begin(body: PasskeyRegisterBegin, request: Request):
    user = await current_user(request)
    rp, _, origin = _passkey_rp(request)
    if user:
        uid = user["user_id"]
        display = user.get("name") or "Explorer"
    else:
        # allow a fresh passkey account: use a temporary id, name given by the user
        uid = f"pk_{uuid.uuid4().hex[:12]}"
        display = (body.name or "").strip()[:30] or "Explorer"
    challenge_store = {
        "user_id": uid, "display": display,
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
        "created_at": datetime.now(timezone.utc),
    }
    opts = generate_registration_options(
        rp_id=rp.id,
        rp_name=rp.name,
        user_id=uid.encode(),
        user_name=display,
        user_display_name=display,
    )
    challenge_store["challenge"] = _b64.urlsafe_b64encode(opts.challenge).rstrip(b"=").decode()
    await db.passkey_challenges.insert_one(challenge_store)
    return _json.loads(options_to_json(opts))


@api.post("/auth/passkey/register/complete")
async def passkey_register_complete(request: Request, response: Response):
    body = await request.json()
    challenge_b64 = (body.pop("challenge_ref", "") or "")
    cred = RegistrationCredential.parse_raw(_json.dumps(body.get("credential", body)))
    # find the most recent unconsumed challenge
    doc = await db.passkey_challenges.find_one({}, sort=[("created_at", -1)])
    if not doc:
        raise HTTPException(status_code=401, detail="Passkey setup expired — try again")
    rp, _, origin = _passkey_rp(request)
    challenge = _b64.urlsafe_b64decode(doc["challenge"] + "==")
    try:
        ver = verify_registration_response(
            credential=cred,
            expected_challenge=challenge,
            expected_rp_id=rp.id,
            expected_origin=origin,
        )
    except Exception:
        raise HTTPException(status_code=401, detail="Could not verify your passkey — try again")
    uid = doc["user_id"]
    if uid.startswith("pk_"):
        # brand-new account via passkey
        user = await db.users.find_one({"user_id": uid}, {"_id": 0})
        if not user:
            await db.users.insert_one({"user_id": uid, "email": "", "name": doc.get("display") or "Explorer", "picture": "", "name_chosen": bool(doc.get("display"))})
    await db.passkeys.insert_one({
        "user_id": uid,
        "credential_id": _b64.urlsafe_b64encode(ver.credential_id).rstrip(b"=").decode(),
        "public_key": _b64.urlsafe_b64encode(ver.credential_public_key).rstrip(b"=").decode(),
        "sign_count": ver.sign_count,
        "created_at": datetime.now(timezone.utc),
    })
    await db.passkey_challenges.delete_many({"user_id": uid})
    return await _issue_session(response, uid)


@api.post("/auth/passkey/login/begin")
async def passkey_login_begin(body: PasskeyBegin, request: Request):
    rp, _, _ = _passkey_rp(request)
    opts = generate_authentication_options(rp_id=rp.id)
    await db.passkey_challenges.insert_one({
        "challenge": _b64.urlsafe_b64encode(opts.challenge).rstrip(b"=").decode(),
        "login": True,
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
        "created_at": datetime.now(timezone.utc),
    })
    return _json.loads(options_to_json(opts))


@api.post("/auth/passkey/login/complete")
async def passkey_login_complete(request: Request, response: Response):
    body = await request.json()
    cred = AuthenticationCredential.parse_raw(_json.dumps(body.get("credential", body)))
    cred_id_b64 = _b64.urlsafe_b64encode(cred.raw_id).rstrip(b"=").decode()
    pk = await db.passkeys.find_one({"credential_id": cred_id_b64}, {"_id": 0})
    if not pk:
        raise HTTPException(status_code=401, detail="That passkey isn't registered here — sign in another way")
    doc = await db.passkey_challenges.find_one({"login": True}, sort=[("created_at", -1)])
    if not doc:
        raise HTTPException(status_code=401, detail="Passkey sign-in expired — try again")
    rp, _, origin = _passkey_rp(request)
    challenge = _b64.urlsafe_b64decode(doc["challenge"] + "==")
    try:
        ver = verify_authentication_response(
            credential=cred,
            expected_challenge=challenge,
            expected_rp_id=rp.id,
            expected_origin=origin,
            credential_public_key=_b64.urlsafe_b64decode(pk["public_key"] + "=="),
            credential_current_sign_count=pk.get("sign_count", 0),
        )
    except Exception:
        raise HTTPException(status_code=401, detail="Could not verify your passkey — try again")
    await db.passkeys.update_one({"credential_id": cred_id_b64}, {"$set": {"sign_count": ver.new_sign_count}})
    await db.passkey_challenges.delete_many({"login": True})
    return await _issue_session(response, pk["user_id"])


# ---------------- History of Snakes & Ladders (AI Q&A, child friendly) ----------------
class HistoryQuestion(BaseModel):
    question: str


@api.post("/history-ai/ask")
async def history_ai_ask(body: HistoryQuestion, request: Request):
    question = body.question.strip()[:200]
    if not question:
        raise HTTPException(status_code=422, detail="Please ask a question first!")
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
    except ImportError:
        raise HTTPException(status_code=503, detail="The history helper is having a rest — try again soon!")
    chat = LlmChat(
        api_key=os.environ["EMERGENT_LLM_KEY"],
        session_id=f"history-{uuid.uuid4().hex[:8]}",
        system_message=(
            "You are a friendly history guide on a children's Snakes & Ladders website. "
            "Answer questions about the history of Snakes and Ladders: its ancient Indian origins as Moksha Patam and Gyan Chauper, "
            "what the snakes and ladders taught (virtues and vices), how it spread to Persia and Victorian England, "
            "and how it became Chutes and Ladders and the board game families play today. "
            "Use short, warm, child-friendly language for ages 6-10. Keep answers under 120 words. "
            "No scary, violent or grown-up content. If the question is not about the game's history, "
            "gently say you only know about the history of Snakes and Ladders, and invite them to ask about that."
        ),
    ).with_model("gemini", "gemini-3-flash-preview")
    try:
        answer = await chat.send_message(UserMessage(text=question))
    except Exception as exc:
        logging.getLogger(__name__).error("history-ai failed: %s", type(exc).__name__)
        raise HTTPException(status_code=503, detail="The history helper is having a rest — try again soon!")
    return {"answer": str(answer)[:1200]}


@api.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ---------------- Leaderboard ----------------
class WinRecord(BaseModel):
    name: str
    avatar: str = "🦊"
    country: str = "🌍"
    theme: str = "egypt"
    rolls: int = 0
    mode: str = "bots"
    players: list = []
    guest_token: Optional[str] = None


# Round 151 (replaces Round 94): guests no longer collect coins from anything.
# Players who earned guest coins before Round 151 still get them moved into their
# account once, on their first sign-in on that device — then the guest balance is gone.
async def merge_guest_coins(user_id: str, guest_token: str) -> int:
    token = (guest_token or "").strip()[:40]
    if not token:
        return 0
    key = f"guest-{token}"
    doc = await db.reward_stats.find_one_and_update(
        {"user_id": key},
        {"$set": {"claimed_by": user_id, "claimed_at": datetime.now(timezone.utc)}},
        return_document=True,
    )
    coins = (doc or {}).get("coins", 0)
    if coins > 0:
        await db.reward_stats.update_one(
            {"user_id": user_id},
            {"$inc": {"coins": coins, "coins_earned": coins}, "$setOnInsert": {"user_id": user_id}},
            upsert=True,
        )
        await db.reward_stats.update_one({"user_id": key}, {"$set": {"coins": 0}})
    # Round 121: mark the guest record as converted to this account
    await db.guests.update_one(
        {"token": token},
        {"$set": {"signed_up": True, "signed_up_as": user_id, "signed_up_at": datetime.now(timezone.utc)}},
    )
    return coins


@api.get("/guest/coins")
async def guest_coins_balance(request: Request):
    token = (request.query_params.get("token") or "").strip()[:40]
    if not token:
        return {"coins": 0}
    doc = await db.reward_stats.find_one({"user_id": f"guest-{token}"}, {"_id": 0, "coins": 1})
    return {"coins": (doc or {}).get("coins", 0)}


@api.get("/wallet")
async def wallet_balance(request: Request):
    # Round 136: the player's coin wallet — signed-in players get their account coins,
    # guests get their guest coins (kept when they sign up). Used by the header wallet.
    user = await current_user(request)
    if user:
        doc = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0, "coins": 1})
        return {"coins": (doc or {}).get("coins", 0), "guest": False}
    # Round 151: guests have no coin wallet — they earn nothing until they sign in
    return {"coins": 0, "guest": True}


# ---------------- Round 138: +5 coins once per day for visiting ----------------
@api.post("/daily-visit")
async def daily_visit(request: Request):
    # Every signed-in player gets 5 coins once per day on their first visit that day.
    # Server-checked per account so refreshing can't repeat it. In addition to the
    # daily reward chest. Round 151: guests earn nothing — the popup invites sign-in.
    user = await current_user(request)
    today = datetime.now(timezone.utc).date().isoformat()
    if not user:
        return {"awarded": 0, "reason": "guest", "missed": 5}
    uid = user["user_id"]
    field = f"daily_visit.{today}"
    # Already claimed today? (read first — the write below only happens if not)
    existing = await db.reward_stats.find_one({"user_id": uid}, {"_id": 0, "coins": 1, "daily_visit": 1})
    if existing and existing.get("daily_visit", {}).get(today):
        return {"awarded": 0, "reason": "already", "coins": existing.get("coins", 0)}
    # Claim atomically: this update only matches a doc that does NOT have today's flag.
    res = await db.reward_stats.update_one(
        {"user_id": uid, field: {"$exists": False}},
        {"$set": {field: True}, "$inc": {"coins": 5, "coins_earned": 5}, "$setOnInsert": {"user_id": uid}},
        upsert=True,
    )
    if res.matched_count == 0 and res.upserted_id is None:
        # lost the race — someone else claimed today between the read and the write
        doc = await db.reward_stats.find_one({"user_id": uid}, {"_id": 0, "coins": 1})
        return {"awarded": 0, "reason": "already", "coins": (doc or {}).get("coins", 0)}
    doc = await db.reward_stats.find_one({"user_id": uid}, {"_id": 0, "coins": 1})
    return {"awarded": 5, "coins": (doc or {}).get("coins", 5)}


async def award_guest_coins(ws: WebSocket, me: dict, mode: str) -> int:
    # mode is "bots" or "online" — same-device friend games never reach the WS room win path.
    # Round 151: guests no longer COLLECT coins — the win is still counted on the guest
    # record, and the caller tells the guest what they would have won.
    if me.get("user_id") or me.get("coins_awarded"):
        return 0
    token = ws.cookies.get("sl_guest_token", "").strip()[:40]
    if not token:
        return 0
    me["coins_awarded"] = True
    await db.guests.update_one(
        {"token": token},
        {"$inc": {"wins": 1}, "$set": {"last_seen": datetime.now(timezone.utc), "name": me.get("name", "Explorer"), "animal": me.get("avatar", "🦊")}},
    )
    return 100  # what they would have won (Round 134: every win pays 100 coins)


async def record_win(rec: WinRecord, history: Optional[dict] = None):
    name_key = rec.name.strip().lower()[:30]
    now = datetime.now(timezone.utc)
    mode = (history or {}).get("mode", "bots")
    # Fair Rankings (Round 57): only robot and World Match wins count toward the
    # leaderboard, World Cup and badges — "Play with Friends on This Device" never does.
    ranked = mode != "pass"
    if ranked:
        await db.wins_log.insert_one({
            "name_key": name_key, "name": rec.name[:30], "avatar": rec.avatar,
            "country": rec.country, "theme": rec.theme, "rolls": rec.rolls, "ts": now,
        })
        await db.player_stats.update_one(
            {"name_key": name_key},
            {
                "$inc": {"wins": 1},
                "$min": {"best_rolls": rec.rolls if rec.rolls > 0 else 999},
                "$set": {"name": rec.name[:30], "avatar": rec.avatar, "country": rec.country, "last_win": now},
                "$setOnInsert": {"name_key": name_key},
            },
            upsert=True,
        )
    guest_coins = 0
    if not history and ranked and rec.guest_token:
        # Round 151: a signed-out winner no longer collects coins — count the win only
        token = rec.guest_token.strip()[:40]
        if token:
            guest_coins = 100  # what they would have won — shown in the "sign in to cash in" popup
            await db.guests.update_one(
                {"token": token},
                {"$inc": {"wins": 1}, "$set": {"last_seen": datetime.now(timezone.utc)}},
            )
    if history and history.get("user_id"):
        await db.game_history.insert_one({
            "user_id": history["user_id"],
            "theme": rec.theme,
            "mode": history.get("mode", "bots"),
            "result": "win",
            "won": True,
            "rolls": rec.rolls,
            "players": history.get("players", []),
            "ts": now,
        })
        # win reward: coins + a random snake picture gift for the winner's home page.
        # Round 56/57: "Play with Friends on This Device" gets NO gifts, coins, or
        # leaderboard/World Cup/badge credit — only online and robot wins count.
        if ranked:
            coins = 100  # Round 134: every win pays 100 coins
            await db.reward_stats.update_one(
                {"user_id": history["user_id"]},
                {"$inc": {"coins": coins, "coins_earned": coins}, "$setOnInsert": {"user_id": history["user_id"]}},
                upsert=True,
            )
            species = random.choice(list(SNAKE_SPECIES_GIFT_META.keys()))
            await grant_snake_gift(history["user_id"], species, "win")
            # Round 169/170: public finished-games log (robot win, signed-in player)
            if history.get("mode", "bots") != "pass":
                asyncio.create_task(_log_finished_game(
                    mode=history.get("mode", "bots"), theme=rec.theme,
                    players=history.get("players", []), winner_name=rec.name, winner_avatar=rec.avatar,
                    winner_country=rec.country, winner_uid=history["user_id"], rolls=rec.rolls, ended="win",
                ))


class ClassCodeCreate(BaseModel):
    teacher_name: str = "Teacher"
    class_name: str = "My Class"


def _new_class_code() -> str:
    return uuid.uuid4().hex[:6].upper()


@api.post("/classcode/create")
async def create_class_code(body: ClassCodeCreate, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to create a class code")
    now = datetime.now(timezone.utc)
    await db.class_codes.update_many(
        {"teacher_user_id": user["user_id"]},
        {"$set": {"active": False, "deactivated_at": now}},
    )
    code = _new_class_code()
    await db.class_codes.insert_one({
        "code": code,
        "teacher_user_id": user["user_id"],
        "teacher_name": body.teacher_name[:30],
        "class_name": body.class_name[:40],
        "active": True,
        "created_at": now,
    })
    return {"ok": True, "code": code, "class_name": body.class_name[:40]}


@api.get("/classcode/mine")
async def my_class_code(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in first")
    doc = await db.class_codes.find_one({"teacher_user_id": user["user_id"], "active": True}, {"_id": 0})
    return {"code": doc["code"] if doc else None, "class_name": doc.get("class_name") if doc else None}


class ClassCodeJoin(BaseModel):
    code: str


@api.post("/classcode/join")
async def join_class_code(body: ClassCodeJoin, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to join a class")
    code = body.code.strip().upper()[:6]
    doc = await db.class_codes.find_one({"code": code, "active": True}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="No active class with that code — check it with your teacher")
    await db.class_memberships.update_one(
        {"code": code, "user_id": user["user_id"]},
        {"$set": {"code": code, "user_id": user["user_id"], "joined_at": datetime.now(timezone.utc)}},
        upsert=True,
    )
    return {"ok": True, "code": code, "class_name": doc["class_name"], "teacher_name": doc["teacher_name"]}


@api.get("/classcode/members")
async def class_members(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in first")
    membership = await db.class_memberships.find_one({"user_id": user["user_id"]}, {"_id": 0}, sort=[("joined_at", -1)])
    if not membership:
        return {"code": None, "members": []}
    code = membership["code"]
    cls = await db.class_codes.find_one({"code": code}, {"_id": 0})
    memberships = await db.class_memberships.find({"code": code}, {"_id": 0}).to_list(60)
    uids = [m["user_id"] for m in memberships]
    users = await db.users.find({"user_id": {"$in": uids}}, {"_id": 0, "user_id": 1, "name": 1, "avatar": 1, "country": 1}).to_list(60)
    umap = {u["user_id"]: u for u in users}
    members = [
        {
            "user_id": uid,
            "name": umap.get(uid, {}).get("name", "Explorer"),
            "avatar": umap.get(uid, {}).get("avatar", "🦊"),
            "country": umap.get(uid, {}).get("country", "🌍"),
            "online": uid in {u.get("user_id") for u in online_users.values()},
        }
        for uid in uids
    ]
    return {
        "code": code,
        "class_name": cls.get("class_name") if cls else "Class",
        "teacher_name": cls.get("teacher_name") if cls else "Teacher",
        "members": members,
    }


@api.post("/leaderboard/win")
async def post_win(rec: WinRecord, request: Request):
    user = await current_user(request)
    if user:
        rec.name = user.get("name", rec.name)
        if user.get("picture"):
            rec.avatar = user["picture"]
    # Round 154: test/QA accounts can still play, but their wins never touch public
    # rankings (league, leaderboard, World Cup, Hall of Fame, coin stats).
    if user and is_test_account(user):
        return {"ok": True, "ranked": False}
    if is_test_entry("", rec.name) or is_seed_entry("", rec.name):
        return {"ok": True, "ranked": False}
    await record_win(rec, history={"user_id": user["user_id"], "mode": rec.mode, "players": rec.players} if user else None)
    return {"ok": True}


# ---------------- HTTPS challenge fallback (live domain may block WebSockets) ----------------
# The whole invite lifecycle — send, receive, accept, decline, expiry — also works over
# plain HTTPS polling when the real-time connection isn't up. Playing the game itself
# still needs the WebSocket; the accept is queued and the game starts the moment both
# players' connections heal.

def _presence_entry(request: Request, user: Optional[dict], body: Optional[dict] = None) -> tuple[Optional[str], Optional[dict]]:
    _prune_http_presence()
    token = request.cookies.get("sl_guest_token", "").strip()[:40]
    if not token and body:
        token = str(body.get("token", "")).strip()[:40]
    if not token:
        token = request.query_params.get("token", "").strip()[:40]
    uid = user["user_id"] if user else None
    for k, v in http_presence.items():
        if uid and v.get("user_id") == uid:
            return k, v
        if not uid and token and k == f"guest-{token}":
            return k, v
    return None, None


def _find_online_entry(key: str) -> Optional[dict]:
    entry = online_users.get(key)
    if entry:
        return entry
    _prune_http_presence()
    return http_presence.get(key)


def _entry_display(entry: dict) -> dict:
    return {"name": entry.get("name", "Explorer"), "avatar": entry.get("avatar", "🦊"), "country": entry.get("country", "🌍")}


def _free_for_challenge(entry: Optional[dict]) -> bool:
    # Round 159: guests are never free for a challenge — online games need a sign-in
    return bool(entry) and entry.get("user_id") and not entry.get("busy") and not entry.get("room") and not entry.get("incoming_invite") and not entry.get("pending_invite")


# Persist invites in MongoDB so any backend instance (and either the WS or HTTPS path)
# can accept them. The in-memory incoming_invite/pending_invite stay for fast inbox
# reads; the DB copy is the source of truth for acceptance.
async def store_invite(invite_id: str, from_key: str, to_key: str, theme: str, board_size: int):
    await db.invites.update_one(
        {"invite_id": invite_id},
        {"$set": {
            "invite_id": invite_id, "from_key": from_key, "to_key": to_key,
            "theme": theme, "board_size": board_size, "status": "pending",
            "created_at": datetime.now(timezone.utc),
            "expires_at": datetime.now(timezone.utc).timestamp() + 30,
        }},
        upsert=True,
    )


async def consume_invite(invite_id: Optional[str], from_key: str, to_key: str) -> Optional[dict]:
    # Atomically mark the invite accepted exactly once. Returns the invite doc, or None if
    # already used/expired/missing. Also accepts by (from,to) when invite_id is unknown.
    now = datetime.now(timezone.utc).timestamp()
    query = {"status": "pending", "expires_at": {"$gt": now}}
    if invite_id:
        query["invite_id"] = invite_id
    else:
        query["from_key"] = from_key
        query["to_key"] = to_key
    return await db.invites.find_one_and_update(query, {"$set": {"status": "accepted", "accepted_at": now}})


@api.post("/challenge/http/send")
async def challenge_http_send(request: Request):
    user = await current_user(request)
    # Round 159: online/world games are for signed-in players only
    if not user:
        raise HTTPException(status_code=403, detail="Sign in to play the world")
    try:
        body = await request.json()
    except Exception:
        body = {}
    me_key, me = _presence_entry(request, user, body)
    if not me_key:
        # ensure presence on demand — a signed-in challenger who only had a WebSocket
        # (now down) may never have done an HTTPS check-in yet
        if user:
            me_key = user["user_id"]
            me = {"user_id": user["user_id"], "name": public_name(user), "avatar": str(user.get("avatar", "🦊"))[:8], "country": str(user.get("country", "🌍"))[:8], "last_seen": datetime.now(timezone.utc).timestamp()}
            http_presence[me_key] = me
        else:
            raise HTTPException(status_code=400, detail="Check in first")
    # Round 164: a challenge can name one target or a group (one outstanding invite total).
    raw_targets = body.get("targets")
    if isinstance(raw_targets, list) and raw_targets:
        target_keys = [str(t)[:60] for t in raw_targets][:4]
    else:
        target_keys = [str(body.get("target", ""))[:60]]
    # Round 164: one outstanding invite at a time — reject a second while one is waiting
    if me.get("pending_invite"):
        raise HTTPException(status_code=409, detail="Waiting for your invite to be answered…")
    theme = str(body.get("theme", "egypt"))[:20] or "egypt"
    try:
        board_size = int(body.get("board_size", DEFAULT_BOARD_SIZE))
    except (TypeError, ValueError):
        board_size = DEFAULT_BOARD_SIZE
    if board_size not in BOARD_SIZES:
        board_size = DEFAULT_BOARD_SIZE
    targets = []
    for tk in target_keys:
        t = _find_online_entry(tk)
        if t and _free_for_challenge(t):
            targets.append((tk, t))
        elif t:
            t["asked_while_busy"] = {"by": me.get("name", "An explorer"), "by_key": me_key, "ts": datetime.now(timezone.utc).timestamp()}
            if t.get("ws"):
                try:
                    await t["ws"].send_json({"type": "asked_while_busy", "by": me.get("name", "An explorer"), "by_key": me_key})
                except Exception:
                    pass
    if not targets:
        return {"ok": False, "error": "That explorer is busy right now!"}
    if body.get("name"):
        me["name"] = str(body.get("name"))[:40]
    if body.get("avatar"):
        me["avatar"] = str(body.get("avatar"))[:40]
    if body.get("country"):
        me["country"] = str(body.get("country"))[:10]
    me["theme"] = theme
    me["board_size"] = board_size
    me["busy"] = True
    me["pending_invite"] = {"to": targets[0][0], "expires": asyncio.get_event_loop().time() + 30}
    for tk, target in targets:
        invite_id = uuid.uuid4().hex[:16]
        target["incoming_invite"] = {"from": me_key, "invite_id": invite_id}
        await store_invite(invite_id, me_key, tk, theme, board_size)
        asyncio.create_task(expire_invite(me_key, tk))
        # live socket on the other side? deliver instantly; otherwise their next poll picks it up
        if target.get("ws"):
            try:
                await target["ws"].send_json({"type": "challenge_invite", "from": {"key": me_key, "theme": theme, "invite_id": invite_id, **_entry_display(me)}})
            except Exception:
                pass
    await push_online_list()
    return {"ok": True}


@api.get("/challenge/http/inbox")
async def challenge_http_inbox(request: Request):
    # polled every ~2.5s while the live connection is down — invites, answers, matches
    user = await current_user(request)
    me_key, me = _presence_entry(request, user, None)
    if not me_key or not me:
        return {"invite": None, "matched": None, "declined": None, "expired": False}
    out = {"invite": None, "matched": None, "declined": None, "expired": False, "cancelled": None}
    inv = me.get("incoming_invite")
    if inv:
        # validate against the persisted invite (source of truth) so group invites —
        # where the challenger fans out several invites and only tracks one in-memory
        # pending_invite — still reach every recipient
        valid = await db.invites.find_one({
            "invite_id": inv.get("invite_id"), "to_key": me_key,
            "status": "pending", "expires_at": {"$gt": datetime.now(timezone.utc).timestamp()},
        })
        challenger = _find_online_entry(inv.get("from", ""))
        if valid and challenger:
            out["invite"] = {"key": inv["from"], "invite_id": inv.get("invite_id"), **_entry_display(challenger)}
        else:
            me["incoming_invite"] = None
    matched = me.pop("http_matched", None)
    if matched:
        out["matched"] = matched
    declined = me.pop("http_declined", None)
    if declined:
        out["declined"] = declined
    if me.pop("http_expired", None):
        out["expired"] = True
    # Round 164: the sender cancelled — the invitee's open invite card must close
    cancelled = me.pop("http_cancelled", None)
    if cancelled:
        out["cancelled"] = cancelled
    asked = me.pop("asked_while_busy", None)
    if asked:
        out["asked_while_busy"] = asked
    return out


@api.post("/challenge/http/cancel")
async def challenge_http_cancel(request: Request):
    # Round 164: sender cancels their own outstanding invite over HTTPS (WS blocked).
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=403, detail="Sign in to play the world")
    me = _find_online_entry(user["user_id"])
    if me and me.get("pending_invite"):
        await cancel_my_invite(me)
        return {"ok": True}
    # The sender's presence entry is shared across tabs and can be REPLACED by a fresh
    # check-in after the invite was sent, losing the in-memory pending_invite even though
    # the persisted invite is still live. Fall back to the persisted invites: cancel every
    # pending one from this sender and clear each recipient's incoming card.
    pending_docs = await db.invites.find({"from_key": user["user_id"], "status": "pending"}, {"_id": 0, "to_key": 1}).to_list(50)
    await db.invites.update_many({"from_key": user["user_id"], "status": "pending"}, {"$set": {"status": "cancelled"}})
    for doc in pending_docs:
        target = _find_online_entry(doc.get("to_key", ""))
        if target and target.get("incoming_invite", {}).get("from") == user["user_id"]:
            target["incoming_invite"] = None
            target["http_cancelled"] = public_name(user)
            if target.get("ws"):
                try:
                    await target["ws"].send_json({"type": "challenge_cancelled", "by": public_name(user)})
                except Exception:
                    pass
    return {"ok": True, "already": True}


@api.post("/challenge/http/answer")
async def challenge_http_answer(request: Request):
    user = await current_user(request)
    # Round 159: online/world games are for signed-in players only
    if not user:
        raise HTTPException(status_code=403, detail="Sign in to play the world")
    try:
        body = await request.json()
    except Exception:
        body = {}
    me_key, me = _presence_entry(request, user, body)
    if not me_key:
        if user:
            me_key = user["user_id"]
            me = {"user_id": user["user_id"], "name": public_name(user), "avatar": str(user.get("avatar", "🦊"))[:8], "country": str(user.get("country", "🌍"))[:8], "last_seen": datetime.now(timezone.utc).timestamp()}
            http_presence[me_key] = me
        else:
            raise HTTPException(status_code=400, detail="Check in first")
    challenger_key = str(body.get("from_key", ""))[:60]
    invite_id = str(body.get("invite_id", ""))[:24] or None
    accept = bool(body.get("accept"))
    if accept:
        # Consume the persisted invite exactly once — idempotent across double-clicks and
        # across the WS + HTTPS paths, and works on any backend instance.
        consumed = await consume_invite(invite_id, challenger_key, me_key)
        if not consumed:
            # Maybe already matched (a duplicate accept after the first succeeded)?
            if me.get("room"):
                return {"ok": True, "already": True}
            return {"ok": False, "error": "That invite has gone."}
        challenger = _find_online_entry(challenger_key)
        me["incoming_invite"] = None
        if not challenger:
            return {"ok": False, "error": "That explorer has gone."}
    else:
        inv = me.get("incoming_invite")
        if not inv or inv.get("from") != challenger_key:
            return {"ok": False, "error": "That invite has gone."}
        challenger = _find_online_entry(challenger_key)
        me["incoming_invite"] = None
        if not challenger:
            return {"ok": False, "error": "That explorer has gone."}
    if body.get("name"):
        me["name"] = str(body.get("name"))[:40]
    if body.get("avatar"):
        me["avatar"] = str(body.get("avatar"))[:40]
    if body.get("country"):
        me["country"] = str(body.get("country"))[:10]
    if not accept:
        challenger["busy"] = False
        challenger["pending_invite"] = None
        challenger["http_declined"] = me.get("name", "Explorer")
        if challenger.get("ws"):
            try:
                await challenger["ws"].send_json({"type": "challenge_declined", "by": me.get("name", "Explorer")})
            except Exception:
                pass
        await push_online_list()
        return {"ok": True}
    # accept: both sides get the match — the challenger over WS instantly if connected,
    # otherwise via their next inbox poll (queued on http_matched)
    challenger["pending_invite"] = None
    challenger["_key"] = guest_key(challenger.get("_raw_token", "")) if not challenger.get("user_id") else challenger.get("user_id")
    me["_key"] = guest_key(me.get("_raw_token", "")) if not me.get("user_id") else me.get("user_id")
    if challenger.get("room") and challenger["room"] in rooms:
        # group game: the challenger's room already exists (first accepter created it) —
        # this accepter takes the next seat
        room = rooms[challenger["room"]]
        if room["over"] or len(room["players"]) >= 10:
            return {"ok": False, "error": "That game is full or over."}
        room["players"].append({"name": me.get("name", "Explorer"), "avatar": me.get("avatar", "🦊"), "country": me.get("country", "🌍"), "pos": 0, "shield": False, "frozen": False, "rolls": 0})
        room["members"].append({"user_id": me.get("user_id")})
        room["seats"].append({"ident": me["_key"], "ws": me.get("ws"), "last_poll": datetime.now(timezone.utc).timestamp()})
        me["room"] = room["id"]
        me["busy"] = True
        if not me.get("user_id"):
            token = (me.get("_raw_token") or "").strip()[:40]
            if token:
                asyncio.ensure_future(db.guests.update_one({"token": token}, {"$inc": {"games_played": 1}}))
        you_idx = len(room["players"]) - 1
        matched_me = {"you": you_idx, "room": public_room(room)}
        await push_online_list()
        await push_live_games()
        # tell the players already in the room someone joined
        join_payload = {"type": "player_joined", "room": public_room(room)}
        for s in room.get("sockets", []):
            try:
                await s.send_json(join_payload)
            except Exception:
                pass
        # HTTP players already in the room pick up the new roster on their next state poll
        asyncio.create_task(stamp_pair(challenger, me))
        return {"ok": True, "matched": matched_me}
    room = make_room(challenger, me)
    challenger["http_matched"] = {"you": 0, "room": public_room(room)}
    matched_me = {"you": 1, "room": public_room(room)}
    if challenger.get("ws"):
        try:
            await challenger["ws"].send_json({"type": "matched", "you": 0, "room": public_room(room), "via": "challenge"})
            challenger.pop("http_matched", None)
        except Exception:
            pass
    await push_online_list()
    await push_live_games()
    asyncio.create_task(stamp_pair(challenger, me))
    return {"ok": True, "matched": matched_me}


# ---------------- HTTPS game play fallback (dice, turns, rematch, watch) ----------------
def _request_ident(request: Request, user: Optional[dict], body: Optional[dict] = None) -> Optional[str]:
    if user:
        return user["user_id"]
    token = request.cookies.get("sl_guest_token", "").strip()[:40]
    if not token and body:
        token = str(body.get("token", "")).strip()[:40]
    if not token:
        token = request.query_params.get("token", "").strip()[:40]
    return guest_key(token) if token else None


def _get_room(request: Request) -> tuple[Optional[str], Optional[dict]]:
    room_id = request.query_params.get("room_id") or ""
    return room_id, rooms.get(room_id)


@api.post("/game/http/roll")
async def game_http_roll(request: Request):
    user = await current_user(request)
    try:
        body = await request.json()
    except Exception:
        body = {}
    ident = _request_ident(request, user, body)
    room_id = str(body.get("room_id", ""))[:20]
    room = rooms.get(room_id)
    if not room:
        return {"ok": False, "gone": True}
    if room["over"]:
        return {"ok": False, "error": "That game has ended."}
    idx = seat_index(room, ident=ident)
    if idx is None:
        return {"ok": False, "error": "You're not in this game."}
    if idx != room["turn"]:
        return {"ok": False, "error": "Not your turn yet!"}
    update = await do_room_roll(room, idx)
    return {"ok": True, "update": update}


@api.get("/game/http/state")
async def game_http_state(request: Request):
    user = await current_user(request)
    ident = _request_ident(request, user)
    room_id = request.query_params.get("room_id", "")[:20]
    room = rooms.get(room_id)
    if not room:
        return {"gone": True}
    try:
        since_seq = int(request.query_params.get("since_seq", 0))
    except (TypeError, ValueError):
        since_seq = 0
    seat = seat_index(room, ident=ident)
    if seat is not None:
        room["seats"][seat]["last_poll"] = datetime.now(timezone.utc).timestamp()
        # a fresh poll means this player is back — clear any gone mark (brief drop reconnect)
        if room["seats"][seat].get("gone_at"):
            room["seats"][seat]["gone_at"] = None
    if request.query_params.get("spectate") == "1" and ident:
        room["http_spectators"][ident] = datetime.now(timezone.utc).timestamp()
    # prune stale http spectators
    now = datetime.now(timezone.utc).timestamp()
    room["http_spectators"] = {k: v for k, v in room.get("http_spectators", {}).items() if now - v < 30}
    feed = [m for m in room.get("feed", []) if m.get("seq", 0) > since_seq]
    spectators = len(room.get("spectators", [])) + len(room.get("http_spectators", {}))
    return {"gone": False, "room": public_room(room), "feed": feed, "spectators": spectators, "you": seat}


@api.post("/game/http/interact")
async def game_http_interact(request: Request):
    # Round 166: a tap/shake on the board counts as interaction — resets the no-roll clock.
    user = await current_user(request)
    try:
        body = await request.json()
    except Exception:
        body = {}
    ident = _request_ident(request, user, body)
    room = rooms.get(str(body.get("room_id", ""))[:20])
    if room and seat_index(room, ident=ident) is not None:
        room["last_interaction"] = datetime.now(timezone.utc).timestamp()
        return {"ok": True}
    return {"ok": False}


@api.post("/game/http/rematch")
async def game_http_rematch(request: Request):
    user = await current_user(request)
    try:
        body = await request.json()
    except Exception:
        body = {}
    ident = _request_ident(request, user, body)
    room_id = str(body.get("room_id", ""))[:20]
    room = rooms.get(room_id)
    if not room:
        return {"ok": False, "gone": True}
    idx = seat_index(room, ident=ident)
    if idx is None:
        return {"ok": False, "error": "You're not in this game."}
    votes = room.setdefault("rematch_votes", set())
    votes.add(idx)
    if len(votes) >= len(room["seats"]):
        # everyone agreed — reset the game
        room["rematch_votes"] = set()
        for p in room["players"]:
            p.update({"pos": 0, "shield": False, "frozen": False, "rolls": 0})
        room["turn"] = 0
        room["over"] = False
        room["winner"] = None
        room["pending_twister"] = None
        await broadcast(room, {"type": "rematch_start", "room": public_room(room)})
        return {"ok": True, "started": True}
    await broadcast(room, {"type": "rematch_waiting", "count": len(votes), "needed": len(room["seats"])})
    return {"ok": True, "started": False}


@api.post("/game/http/reset_choice")
async def game_http_reset_choice(request: Request):
    user = await current_user(request)
    try:
        body = await request.json()
    except Exception:
        body = {}
    ident = _request_ident(request, user, body)
    room_id = str(body.get("room_id", ""))[:20]
    room = rooms.get(room_id)
    if not room:
        return {"ok": False, "gone": True}
    idx = seat_index(room, ident=ident)
    roller = room.get("pending_twister")
    if roller is None or idx != roller:
        return {"ok": False, "error": "No twister to answer."}
    target = body.get("target")
    room["pending_twister"] = None
    msg = {"type": "reset_applied", "room": public_room(room), "message": "Time Twister!"}
    if target == "self":
        room["players"][roller]["pos"] = 0
        msg["message"] = f"{room['players'][roller]['name']} got twisted back to the start!"
    elif isinstance(target, int) and 0 <= target < len(room["players"]) and target != roller:
        room["players"][target]["pos"] = 0
        msg["message"] = f"{room['players'][target]['name']} got twisted back to the start!"
    msg["room"] = public_room(room)
    await broadcast(room, msg)
    return {"ok": True}


@api.post("/game/http/leave")
async def game_http_leave(request: Request):
    user = await current_user(request)
    try:
        body = await request.json()
    except Exception:
        body = {}
    ident = _request_ident(request, user, body)
    room_id = str(body.get("room_id", ""))[:20]
    room = rooms.get(room_id)
    if room and ident:
        idx = seat_index(room, ident=ident)
        if idx is not None and not room["over"]:
            # Round 128: mark this seat gone (explicit leave = gone immediately), then end
            # the game only if one human is now left
            room["seats"][idx]["gone_at"] = datetime.now(timezone.utc).timestamp() - LEFT_GRACE_SECONDS
            room["seats"][idx]["ws"] = None
            await maybe_end_game_when_empty(room)
        # clear presence pointers
        for entry in list(online_users.values()) + list(http_presence.values()):
            if entry.get("room") == room_id and (entry.get("user_id") == ident or entry.get("_key") == ident):
                entry["room"] = None
                entry["busy"] = False
    return {"ok": True}


@api.post("/game/http/leave-all")
async def game_http_leave_all(request: Request):
    # frees a signed-in player from every room/presence pointer (used by tests and by the
    # client after a full page reload so a fresh session never starts "busy").
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in first")
    uid = user["user_id"]
    for room in rooms.values():
        idx = seat_index(room, ident=uid)
        if idx is not None and not room["over"]:
            room["seats"][idx]["gone_at"] = datetime.now(timezone.utc).timestamp() - LEFT_GRACE_SECONDS
            room["seats"][idx]["ws"] = None
            await maybe_end_game_when_empty(room)
    for entry in list(online_users.values()) + list(http_presence.values()):
        if entry.get("user_id") == uid:
            entry["room"] = None
            entry["busy"] = False
            entry["pending_invite"] = None
    await db.invites.update_many({"from_key": uid, "status": "pending"}, {"$set": {"status": "cancelled"}})
    return {"ok": True}


@api.get("/live-games")
async def live_games_http():
    games = []
    for r in rooms.values():
        if r["over"]:
            continue
        games.append({
            "room_id": r["id"], "theme": r["theme"],
            "players": [{"name": p["name"], "avatar": p["avatar"], "country": p["country"], "pos": p["pos"]} for p in r["players"]],
            "spectators": len(r.get("spectators", [])) + len(r.get("http_spectators", {})),
            "board_size": r.get("board_size", DEFAULT_BOARD_SIZE),
        })
    return {"games": games}


@api.post("/guest/merge-coins")
async def guest_merge_coins(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    try:
        body = await request.json()
    except Exception:
        body = {}
    merged = await merge_guest_coins(user["user_id"], str(body.get("token", "")))
    return {"ok": True, "merged": merged}


class GameResultIn(BaseModel):
    theme: str = "egypt"
    mode: str = "bots"
    result: str = "loss"  # win | loss | abandoned
    won: bool = False
    rolls: int = 0
    players: list = []


@api.post("/history/result")
async def post_history_result(body: GameResultIn, request: Request):
    user = await current_user(request)
    if not user:
        return {"ok": True, "saved": False}
    if body.result == "win":
        return {"ok": True, "saved": False}  # wins recorded via record_win
    now = datetime.now(timezone.utc)
    await db.game_history.insert_one({
        "user_id": user["user_id"], "theme": body.theme[:20], "mode": body.mode[:12],
        "result": body.result[:12], "won": False, "rolls": body.rolls,
        "players": [str(p)[:40] for p in body.players[:12]], "ts": now,
    })
    return {"ok": True, "saved": True}


SNAKE_SPECIES_GIFT_META = {
    "Egyptian Cobra": {"world": "Egypt", "colors": ["#B45309", "#FDE68A"]},
    "Horned Viper": {"world": "Egypt", "colors": ["#D97706", "#FEF3C7"]},
    "Japanese Rat Snake": {"world": "Japan", "colors": ["#16A34A", "#D1FAE5"]},
    "Tiger Keelback": {"world": "Japan", "colors": ["#EA580C", "#FFEDD5"]},
    "Green Anaconda": {"world": "Brazil", "colors": ["#15803D", "#BBF7D0"]},
    "Rainbow Boa": {"world": "Brazil", "colors": ["#A21CAF", "#F5D0FE"]},
    "Common European Adder": {"world": "Arctic", "colors": ["#334155", "#CBD5E1"]},
    "Grass Snake": {"world": "Arctic", "colors": ["#4D7C0F", "#ECFCCB"]},
    "California Kingsnake": {"world": "Space", "colors": ["#1F2937", "#F9FAFB"]},
    "Corn Snake": {"world": "Space", "colors": ["#EA580C", "#FED7AA"]},
    "African Rock Python": {"world": "Safari", "colors": ["#713F12", "#FDE68A"]},
    "Black Mamba": {"world": "Safari", "colors": ["#27272A", "#D4D4D8"]},
    "Boomslang": {"world": "Safari", "colors": ["#16A34A", "#BBF7D0"]},
    "Yellow-bellied Sea Snake": {"world": "Underwater", "colors": ["#EAB308", "#FEF9C3"]},
    "Banded Sea Krait": {"world": "Underwater", "colors": ["#1E3A8A", "#DBEAFE"]},
    "Common Garter Snake": {"world": "Classic", "colors": ["#16A34A", "#D1FAE5"]},
    "Common European Viper": {"world": "Classic", "colors": ["#365314", "#ECFCCB"]},
    "Green Tree Python": {"world": "Party", "colors": ["#22C55E", "#DCFCE7"]},
    "Rattlesnake": {"world": "Party", "colors": ["#A16207", "#FEF3C7"]},
}


GIFT_PHRASES = [
    "Good luck! 🍀", "Great roll! 🎲", "Watch out for snakes! 🐍",
    "Yay, a ladder! 🪜", "Good game! 🏆", "Let's play again! 🔁", "Hello! 👋",
]


class SnakeGiftIn(BaseModel):
    species: str
    note: str = ""
    to: str = ""  # friend's name or email; empty = keep for yourself


@api.post("/gifts/snake")
async def send_snake_gift(body: SnakeGiftIn, request: Request):
    """Send a snake picture gift to a friend (by name or email) — or keep it for yourself.
    Notes are preset friendly phrases only (Safe Chat rule); parents can turn phrases off."""
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to send snake gifts")
    meta = SNAKE_SPECIES_GIFT_META.get(body.species)
    if not meta:
        raise HTTPException(status_code=404, detail="Unknown snake species")
    # parental phrases switch turns gift notes off completely
    parental = await db.parental_settings.find_one({"user_id": user["user_id"]}, {"_id": 0})
    phrases_on = parental.get("chat_enabled", True) if parental else True
    note = body.note.strip()[:60]
    if note and note not in GIFT_PHRASES:
        note = ""  # never store free text
    if not phrases_on:
        note = ""
    target = user
    to_q = body.to.strip()
    if to_q:
        friend = await db.users.find_one({
            "$or": [{"name": {"$regex": f"^{to_q}$", "$options": "i"}}, {"email": to_q.lower()}]
        }, {"_id": 0})
        if not friend:
            raise HTTPException(status_code=404, detail="No player found with that name — check the spelling!")
        if friend["user_id"] == user["user_id"]:
            raise HTTPException(status_code=400, detail="That's you! Pick a friend to send it to.")
        target = friend
    # kids may only send to known friends: added via friend code or played with before
    if to_q:
        known = await is_known_friend(user["user_id"], target["user_id"])
        if not known:
            raise HTTPException(status_code=403, detail="You can only send pictures to friends you've added or played with before!")
    now = datetime.now(timezone.utc)
    doc = {
        "user_id": target["user_id"],
        "species": body.species,
        "world": meta["world"],
        "colors": meta["colors"],
        "note": note,
        "source": "friend" if to_q else "self",
        "from_name": user.get("name", "Explorer"),
        "ts": now,
    }
    await db.snake_gifts.insert_one(doc)
    return {"ok": True, "to_name": target.get("name", "your friend")}


async def is_known_friend(a_uid: str, b_uid: str) -> bool:
    """Known friend = added via friend code, or played a match together before."""
    doc = await db.known_friends.find_one({"a": a_uid, "b": b_uid}, {"_id": 1})
    return bool(doc)


async def add_known_friends(a_uid: str, b_uid: str) -> None:
    if not a_uid or not b_uid or a_uid == b_uid:
        return
    now = datetime.now(timezone.utc)
    for x, y in ((a_uid, b_uid), (b_uid, a_uid)):
        await db.known_friends.update_one(
            {"a": x, "b": y},
            {"$setOnInsert": {"a": x, "b": y, "ts": now}},
            upsert=True,
        )


async def grant_snake_gift(user_id: str, species: str, source: str):
    meta = SNAKE_SPECIES_GIFT_META.get(species)
    if not meta:
        return
    now = datetime.now(timezone.utc)
    await db.snake_gifts.insert_one({
        "user_id": user_id, "species": species, "world": meta["world"],
        "colors": meta["colors"], "note": "", "source": source, "from_name": "The Game",
        "ts": now,
    })


@api.get("/friends/known")
async def known_friends(request: Request):
    user = await current_user(request)
    if not user:
        return {"friends": []}
    docs = await db.known_friends.find({"a": user["user_id"]}, {"_id": 0}).to_list(60)
    uids = [d["b"] for d in docs]
    users = await db.users.find({"user_id": {"$in": uids}}, {"_id": 0, "user_id": 1, "name": 1, "avatar": 1, "country": 1}).to_list(60)
    return {"friends": [{"user_id": u["user_id"], "name": u.get("name", "Explorer"), "avatar": u.get("avatar", "🦊"), "country": u.get("country", "🌍")} for u in users]}


# ---------------- Friend messages (Round 70) ----------------
MESSAGE_PHRASES = [
    "Hello! 👋", "Good luck! 🍀", "Great roll! 🎲", "Let's play! 🎮",
    "Good game! 🏆", "Watch out for snakes! 🐍", "Yay, a ladder! 🪜",
    "Let's play again! 🔁", "Well done! 🌟", "See you soon! 😊",
]


class MessageIn(BaseModel):
    to: str  # friend user_id
    text: str


@api.get("/messages/phrases")
async def message_phrases(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    return {"phrases": MESSAGE_PHRASES}


@api.post("/messages/send")
async def send_message(body: MessageIn, request: Request):
    """Send a friendly preset message to a known friend only (Safe Chat rule).
    No free typing; the Parent Controls phrases switch turns messaging off."""
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    if body.text not in MESSAGE_PHRASES:
        raise HTTPException(status_code=400, detail="Pick a friendly message from the list!")
    target = await db.users.find_one({"user_id": body.to}, {"_id": 0, "user_id": 1, "name": 1})
    if not target:
        raise HTTPException(status_code=404, detail="Friend not found")
    known = await is_known_friend(user["user_id"], target["user_id"])
    if not known:
        raise HTTPException(status_code=403, detail="You can only message friends you've added or played with before!")
    # Parent Controls switch (sender's own parent) turns messaging off.
    parental = await db.parental_settings.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if parental and not parental.get("chat_enabled", True):
        raise HTTPException(status_code=403, detail="Messaging is turned off in Parent Controls")
    now = datetime.now(timezone.utc)
    doc = {
        "from": user["user_id"], "from_name": public_name(user), "from_avatar": user.get("avatar", "🦊"),
        "to": target["user_id"], "text": body.text, "read": False, "ts": now.isoformat(),
    }
    await db.messages.insert_one(doc)
    # notify the recipient live if they're connected
    for u in list(online_users.values()):
        if u.get("user_id") == target["user_id"]:
            try:
                await u["ws"].send_json({"type": "new_message", "from": public_name(user), "text": body.text})
            except Exception:
                pass
    return {"ok": True}


@api.get("/messages")
async def my_messages(request: Request):
    user = await current_user(request)
    if not user:
        return {"messages": [], "unread": 0}
    docs = await db.messages.find({"to": user["user_id"]}).sort("ts", -1).limit(40).to_list(40)
    out = [{"id": str(d["_id"]), "from_name": d.get("from_name", "Explorer"), "from_avatar": d.get("from_avatar", "🦊"), "text": d.get("text", ""), "read": d.get("read", False), "ts": d.get("ts", "")} for d in docs]
    unread = sum(1 for d in out if not d["read"])
    return {"messages": out, "unread": unread}


@api.post("/messages/read")
async def mark_messages_read(request: Request):
    user = await current_user(request)
    if not user:
        return {"ok": False}
    await db.messages.update_many({"to": user["user_id"], "read": False}, {"$set": {"read": True}})
    return {"ok": True}


@api.get("/gifts")
async def my_gifts(request: Request):
    user = await current_user(request)
    if not user:
        return {"gifts": []}
    docs = await db.snake_gifts.find({"user_id": user["user_id"]}).sort("ts", -1).limit(60).to_list(60)
    # never surface free-text notes saved before the preset-only rule
    out = []
    for d in docs:
        note = d.get("note", "")
        if note and note not in GIFT_PHRASES:
            note = ""
        out.append({
            "id": str(d["_id"]),
            "species": d["species"], "world": d.get("world", ""), "colors": d.get("colors", []),
            "note": note, "source": d.get("source", "win"),
            "from_name": d.get("from_name", ""), "ts": d["ts"].isoformat() if hasattr(d.get("ts"), "isoformat") else "",
        })
    return {"gifts": out}


@api.delete("/gifts/{gift_id}")
async def delete_gift(gift_id: str, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in first")
    from bson import ObjectId
    try:
        oid = ObjectId(gift_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Gift not found")
    await db.snake_gifts.delete_one({"_id": oid, "user_id": user["user_id"]})
    return {"ok": True}


@api.get("/history")
async def get_history(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to see your game history")
    docs = await db.game_history.find({"user_id": user["user_id"]}, {"_id": 0}).sort("ts", -1).limit(60).to_list(60)
    out = []
    for d in docs:
        out.append({
            "theme": d.get("theme", "egypt"),
            "mode": d.get("mode", "bots"),
            "result": d.get("result", "loss"),
            "won": bool(d.get("won")),
            "rolls": d.get("rolls", 0),
            "players": d.get("players", []),
            "ts": d["ts"].isoformat() if hasattr(d.get("ts"), "isoformat") else str(d.get("ts", "")),
        })
    wins = sum(1 for d in out if d["won"])
    return {"games": out, "total": len(out), "wins": wins}


class RobotChampionClaim(BaseModel):
    theme: str = "egypt"


@api.post("/rewards/robot-champion")
async def claim_robot_champion(body: RobotChampionClaim, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to collect badges")
    now = datetime.now(timezone.utc)
    await db.reward_stats.update_one(
        {"user_id": user["user_id"]},
        {"$setOnInsert": {"user_id": user["user_id"]}},
        upsert=True,
    )
    res = await db.reward_stats.update_one(
        {"user_id": user["user_id"], "robot_champion": {"$ne": True}},
        {"$set": {"robot_champion": True, "robot_champion_theme": body.theme, "robot_champion_at": now}},
    )
    awarded = res.modified_count > 0
    return {"ok": True, "awarded": awarded}


@api.get("/leaderboard")
async def get_leaderboard(period: str = Query("all", pattern="^(all|week|today)$")):
    if period == "all":
        docs = await db.player_stats.find({}, {"_id": 0}).sort([("wins", DESCENDING), ("best_rolls", ASCENDING)]).limit(50).to_list(50)
    else:
        cutoff = datetime.now(timezone.utc) - (timedelta(days=7) if period == "week" else timedelta(days=1))
        pipeline = [
            {"$match": {"ts": {"$gte": cutoff}}},
            {"$group": {
                "_id": "$name_key", "name": {"$last": "$name"}, "avatar": {"$last": "$avatar"},
                "country": {"$last": "$country"}, "wins": {"$sum": 1}, "best_rolls": {"$min": "$rolls"},
            }},
            {"$sort": {"wins": -1, "best_rolls": 1}},
            {"$limit": 50},
            {"$project": {"_id": 0}},
        ]
        docs = await db.wins_log.aggregate(pipeline).to_list(50)
    # Round 150: real players only — drop seeded sample/bot AND test/QA entries from the leaderboard
    docs = [d for d in docs if not is_seed_entry(d.get("name_key", ""), d.get("name", "")) and not is_test_entry(d.get("name_key", ""), d.get("name", ""))]
    # never show a surname on the public leaderboard — strip "First Last" down to first name
    for d in docs:
        if d.get("name"):
            d["name"] = _strip_surname(str(d["name"]))
    return {"entries": docs}


@api.get("/league")
async def get_league():
    # Round 126: every REGISTERED player ranked by wins. Real players only — no seeded
    # sample/bot entries and no guests (guest wins aren't saved to rankings). We join the
    # users collection to player_stats by their public name key, so only accounts that
    # actually exist appear, and only robot + World Match wins count (pass-and-play never
    # reaches player_stats).
    users = await db.users.find({}, {"_id": 0, "user_id": 1, "name": 1, "name_chosen": 1, "avatar": 1, "country": 1, "email": 1, "is_test": 1}).to_list(2000)
    entries = []
    for u in users:
        if is_test_account(u):
            continue  # QA/test accounts are hidden from public rankings
        display = public_name(u)
        # wins were recorded under whatever display name was public at win time — check the
        # current public name key and the raw stored name key so historical wins still count
        keys = {display.strip().lower()[:30]}
        raw = str(u.get("name", "")).strip().lower()[:30]
        if raw:
            keys.add(raw)
        stats = await db.player_stats.find({"name_key": {"$in": list(keys)}}, {"_id": 0, "wins": 1}).to_list(10)
        wins = sum(s.get("wins", 0) for s in stats)
        avatar = str(u.get("avatar", "🦊"))
        entries.append({
            "name": display,
            "avatar": avatar if avatar.startswith(("http", "/")) else avatar[:8],
            "country": str(u.get("country", "🌍"))[:8],
            "wins": wins,
        })
    entries.sort(key=lambda e: (-e["wins"], e["name"].lower()))
    return {"entries": entries}


# ---------------- Round 137: "All kinds of families" bonus video gallery ----------------
# Age-appropriate YouTube videos celebrating all kinds of families and friendships around
# the world, from trusted children's channels. Embedded with YouTube privacy-enhanced mode.
# Only videos that allow embedding. Owner adds/removes in /admin by pasting a YouTube link.
DEFAULT_FAMILY_VIDEOS = [
    {"id": "ii_LtHrEiao", "title": "Sesame Street: Family Song", "channel": "Sesame Street"},
    {"id": "Iph6Sj44Zpo", "title": "Sesame Street: Family Day — Full Street Story", "channel": "Sesame Street"},
    {"id": "6d34MzJjytI", "title": "Daniel Tiger's Neighborhood: Daniel's Family Tree!", "channel": "PBS Kids"},
    {"id": "CHt56uh24bo", "title": "Bluey, Hey Duggee and MORE Finger Family Songs", "channel": "CBeebies / BBC"},
    {"id": "1OftqrZigbM", "title": "UNICEF: Emergency Lessons — Friendship", "channel": "UNICEF"},
    {"id": "trVEf_2kkuQ", "title": "UNICEF: New Friends — Children Welcome Refugees", "channel": "UNICEF"},
]

YOUTUBE_API_KEY = os.environ.get("YOUTUBE_API_KEY", "")


def _yt_video_id(url: str) -> str:
    """Extract the 11-char YouTube video id from any YouTube link, or "" if invalid."""
    m = re.search(r"(?:youtube\.com/(?:watch\?.*v=|embed/|shorts/|v/)|youtu\.be/)([A-Za-z0-9_-]{11})", url or "")
    if m:
        return m.group(1)
    return ""


async def _yt_lookup(video_id: str) -> dict:
    """Look up a video: with YOUTUBE_API_KEY use the Data API (title/thumbnail/embeddable),
    else fall back to oEmbed (no key). Returns {title, thumbnail, embeddable} or raises."""
    if YOUTUBE_API_KEY:
        try:
            url = f"https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id={video_id}&key={YOUTUBE_API_KEY}"
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(url)
            if r.status_code == 200:
                d = r.json()
                items = d.get("items", [])
                if not items:
                    raise ValueError("That video doesn't exist or is private")
                it = items[0]
                return {
                    "title": it["snippet"]["title"],
                    "thumbnail": it["snippet"]["thumbnails"].get("medium", {}).get("url", ""),
                    "embeddable": bool(it["status"].get("embeddable", True)),
                    "source": "api",
                }
        except ValueError:
            raise
        except Exception:
            pass  # fall through to oEmbed
    # oEmbed — no key needed, confirms the video exists
    try:
        url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(url, headers={"User-Agent": "Mozilla/5.0"})
        if r.status_code == 200:
            d = r.json()
            return {
                "title": d.get("title", "YouTube video"),
                "thumbnail": f"https://i.ytimg.com/vi/{video_id}/mqdefault.jpg",
                "embeddable": True,  # oEmbed can't tell; verified on embed
                "source": "oembed",
            }
    except Exception:
        pass
    raise ValueError("Couldn't find that video — check the link")


@api.get("/family-videos")
async def get_family_videos():
    docs = await db.family_videos.find({}, {"_id": 0}).sort("order", 1).to_list(50)
    if not docs:
        return {"videos": DEFAULT_FAMILY_VIDEOS}
    return {"videos": docs}


class FamilyVideoIn(BaseModel):
    url: str


@api.get("/admin/aws-migration-guide")
async def admin_aws_migration_guide(request: Request, format: str = "md"):
    # Round 147: owner-only download of the AWS migration guide. Server-checked, 403 for
    # anyone else. Served from the backend folder, never from the public frontend.
    await require_owner(request)
    base = Path(os.environ.get("AWS_GUIDE_DIR", "/app/backend"))
    if format == "pdf":
        f = base / "AWS_MIGRATION_GUIDE.pdf"
        if not f.exists():
            raise HTTPException(status_code=404, detail="PDF not generated yet")
        return FileResponse(str(f), media_type="application/pdf", filename="snakes-ladders-aws-migration-guide.pdf")
    f = base / "AWS_MIGRATION_GUIDE.md"
    if not f.exists():
        raise HTTPException(status_code=404, detail="Guide not found")
    return FileResponse(str(f), media_type="text/markdown", filename="snakes-ladders-aws-migration-guide.md")


@api.post("/admin/family-videos")
async def admin_add_family_video(body: FamilyVideoIn, request: Request):
    await require_owner(request)
    vid = _yt_video_id(body.url)
    if not vid:
        raise HTTPException(status_code=400, detail="That doesn't look like a YouTube link")
    # Round 137: check the video is real + fetch title/thumbnail (YOUTUBE_API_KEY if set)
    try:
        info = await _yt_lookup(vid)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not info.get("embeddable", True):
        raise HTTPException(status_code=400, detail="That video doesn't allow embedding")
    if await db.family_videos.find_one({"id": vid}, {"_id": 1}):
        raise HTTPException(status_code=400, detail="That video is already in the gallery")
    # first custom add: seed the defaults into the DB so the owner is editing the full list
    if await db.family_videos.count_documents({}) == 0:
        await db.family_videos.insert_many([{**v, "thumbnail": f"https://i.ytimg.com/vi/{v['id']}/mqdefault.jpg", "order": i} for i, v in enumerate(DEFAULT_FAMILY_VIDEOS)])
    count = await db.family_videos.count_documents({})
    doc = {"id": vid, "title": info["title"][:120], "channel": "", "thumbnail": info.get("thumbnail", ""), "order": count}
    await db.family_videos.insert_one(doc)
    return {"ok": True, "video": {k: v for k, v in doc.items() if k != "_id"}, "via": info.get("source", "oembed")}


@api.delete("/admin/family-videos/{video_id}")
async def admin_remove_family_video(video_id: str, request: Request):
    await require_owner(request)
    # seed defaults first if the gallery is still the built-in list
    if await db.family_videos.count_documents({}) == 0:
        await db.family_videos.insert_many([{**v, "thumbnail": f"https://i.ytimg.com/vi/{v['id']}/mqdefault.jpg", "order": i} for i, v in enumerate(DEFAULT_FAMILY_VIDEOS)])
    await db.family_videos.delete_one({"id": video_id})
    return {"ok": True}


@api.get("/coin-league")
async def get_coin_league():
    # Round 132: every signed-up player ranked by coin count. Same privacy rules as the
    # wins league — chosen name / first name / "Snake" (never surname or email), and
    # test/sample accounts are hidden. Guests are never included.
    users = await db.users.find({}, {"_id": 0, "user_id": 1, "name": 1, "name_chosen": 1, "avatar": 1, "country": 1, "email": 1, "is_test": 1}).to_list(2000)
    uids = [u["user_id"] for u in users if not is_test_account(u)]
    rewards = await db.reward_stats.find({"user_id": {"$in": uids}}, {"_id": 0, "user_id": 1, "coins": 1}).to_list(2000)
    coins_map = {r["user_id"]: r.get("coins", 0) for r in rewards}
    entries = []
    for u in users:
        if is_test_account(u):
            continue
        avatar = str(u.get("avatar", "🦊"))
        entries.append({
            "name": public_name(u),
            "avatar": avatar if avatar.startswith(("http", "/")) else avatar[:8],
            "country": str(u.get("country", "🌍"))[:8],
            "coins": coins_map.get(u["user_id"], 0),
        })
    entries.sort(key=lambda e: (-e["coins"], e["name"].lower()))
    return {"entries": entries}


# ---------------- Round 133: Coin Shop — snakes & ladders collection ----------------
# Ladder photos: real photos from Wikimedia Commons (free licences), copied to our own
# storage per the Round 133 decision so the shop never depends on hotlinking.
LADDER_PHOTO_DIR = Path(os.environ.get("LADDER_PHOTO_DIR", "/app/backend/ladder_photos"))
LADDER_PHOTO_DIR.mkdir(parents=True, exist_ok=True)


@api.get("/ladder-photos/{slug}")
async def ladder_photo(slug: str, response: Response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Cache-Control"] = "public, max-age=86400"
    safe = re.sub(r"[^a-z0-9\-]", "", slug.lower())[:60]
    for ext in ("jpg", "jpeg", "png"):
        f = LADDER_PHOTO_DIR / f"{safe}.{ext}"
        if f.exists():
            return FileResponse(str(f))
    for ext, ctype in (("jpg", "image/jpeg"), ("png", "image/png")):
        try:
            data, _ = await run_in_threadpool(get_object, f"ladder-photos/{safe}.{ext}")
            return Response(content=data, media_type=ctype)
        except Exception:
            continue
    raise HTTPException(status_code=404, detail="No photo yet")


LADDER_SHOP_ITEMS = [
    {"key": "step-ladder", "kind": "ladder", "name": "Step Ladder", "fact": "The classic home ladder — short, sturdy, and always there when you need a boost!", "credit": "Photo: Arne List, Wikimedia Commons (CC BY-SA 4.0)", "credit_url": "https://commons.wikimedia.org/wiki/File:Just_a_stepladder_standing_at_a_street_corner.jpg"},
    {"key": "extension-ladder", "kind": "ladder", "name": "Extension Ladder", "fact": "It slides up to twice its size — firefighters and window cleaners love it!", "credit": "Photo: Lee Haywood, Wikimedia Commons (CC BY 2.0)", "credit_url": "https://commons.wikimedia.org/wiki/File:Telesteps_telescopic_ladder_-_extended.jpg"},
    {"key": "rope-ladder", "kind": "ladder", "name": "Rope Ladder", "fact": "Swings from treehouses and pirate ships — wobbly but full of adventure!", "credit": "Photo: Wikimedia Commons contributor", "credit_url": "https://commons.wikimedia.org/wiki/File:Rope_Ladder_Thailand.jpg"},
    {"key": "library-ladder", "kind": "ladder", "name": "Library Ladder", "fact": "Helps you reach the very top shelf where the biggest storybooks hide!", "credit": "Photo: Judgefloro, Wikimedia Commons (CC0)", "credit_url": "https://commons.wikimedia.org/wiki/File:1619Men_of_the_Philippines_with_aluminum_step_ladders_09.jpg"},
    {"key": "fire-escape-ladder", "kind": "ladder", "name": "Fire Escape Ladder", "fact": "Zig-zags down tall city buildings so everyone can get out safely!", "credit": "Photo: Payton Chung, Wikimedia Commons (CC BY 2.0)", "credit_url": "https://commons.wikimedia.org/wiki/File:Nob_Hill_Fire_Escape_2014.jpg"},
    {"key": "loft-ladder", "kind": "ladder", "name": "Loft Ladder", "fact": "Folds away into the ceiling and pops down when secret attic treasures call!", "credit": "Photo: Wikimedia Commons contributor", "credit_url": "https://commons.wikimedia.org/wiki/File:Attic_ladder_opening.jpg"},
    {"key": "ships-ladder", "kind": "ladder", "name": "Ship's Ladder", "fact": "Steep little steps sailors use to scamper between decks at sea!", "credit": "Photo: W.carter, Wikimedia Commons (CC BY-SA 4.0)", "credit_url": "https://commons.wikimedia.org/wiki/File:Ladder_on_tugboat_Hero,_Lysekil.jpg"},
    {"key": "orchard-ladder", "kind": "ladder", "name": "Orchard Ladder", "fact": "A three-legged ladder that stands on its own in apple orchards at harvest time!", "credit": "Photo: Wikimedia Commons contributor", "credit_url": "https://commons.wikimedia.org/wiki/File:Orchard.ladders.jpg"},
    {"key": "pool-ladder", "kind": "ladder", "name": "Pool Ladder", "fact": "Shiny steel steps that help swimmers climb out of the deep end!", "credit": "Photo: L.T. Kennett Ladders, Wikimedia Commons (CC BY-SA 4.0)", "credit_url": "https://commons.wikimedia.org/wiki/File:L.T._Kennett_Ladders_Steel_Ladder.jpg"},
    {"key": "bunk-bed-ladder", "kind": "ladder", "name": "Bunk Bed Ladder", "fact": "The tiny ladder that carries you up to the best bunk every single night!", "credit": "Photo: Judgefloro, Wikimedia Commons (CC0)", "credit_url": "https://commons.wikimedia.org/wiki/File:1619Men_of_the_Philippines_with_aluminum_step_ladders_09.jpg"},
]

SNAKE_SHOP_DEFAULT_PRICES = {
    # Common 100-300
    "Common Garter Snake": 100, "Grass Snake": 120, "Corn Snake": 150,
    "Common European Viper": 200, "Common European Adder": 250, "Japanese Rat Snake": 250,
    "California Kingsnake": 300, "Banded Sea Krait": 300, "Horned Viper": 300,
    # Rare 500-1500
    "Tiger Keelback": 500, "Yellow-bellied Sea Snake": 600, "Egyptian Cobra": 800,
    "Boomslang": 900, "Rainbow Boa": 1000, "Green Tree Python": 1200, "Rattlesnake": 1500,
    # Legendary 2000-5000
    "African Rock Python": 2000, "Green Anaconda": 3000, "Black Mamba": 5000,
}
LADDER_SHOP_DEFAULT_PRICES = {
    "step-ladder": 100, "bunk-bed-ladder": 120, "pool-ladder": 150, "loft-ladder": 200,
    "library-ladder": 250, "ships-ladder": 300, "rope-ladder": 500, "orchard-ladder": 800,
    "fire-escape-ladder": 1000, "extension-ladder": 2000,
}


def _rarity_for_price(price: int) -> str:
    if price >= 2000:
        return "Legendary"
    if price >= 500:
        return "Rare"
    return "Common"


async def get_shop_catalog() -> list:
    """Merged shop catalog: defaults (snake species + ladder types) with owner overrides."""
    overrides = {d["key"]: d for d in await db.shop_items.find({}, {"_id": 0}).to_list(200)}
    items = []
    for species, meta in SNAKE_SPECIES_GIFT_META.items():
        key = "snake-" + re.sub(r"[^a-z0-9]+", "-", species.lower()).strip("-")
        ov = overrides.get(key, {})
        if ov.get("hidden"):
            continue
        price = int(ov.get("price", SNAKE_SHOP_DEFAULT_PRICES.get(species, 500)))
        slug = SNAKE_PHOTO_SLUGS.get(species, "")
        credit, credit_url = SNAKE_REAL_CREDITS.get(species, ("Wikimedia Commons contributor", ""))
        items.append({
            "key": key, "kind": "snake", "name": species,
            "fact": ov.get("fact", f"A real {species} — straight from the {meta['world']} board!"),
            "photo": ov.get("photo") or (f"/api/snake-photos-real/{slug}" if slug else ""),
            "credit": ov.get("credit", f"Photo: {credit}, Wikimedia Commons"),
            "credit_url": ov.get("credit_url", credit_url),
            "price": price, "rarity": _rarity_for_price(price),
        })
    for ld in LADDER_SHOP_ITEMS:
        ov = overrides.get(ld["key"], {})
        if ov.get("hidden"):
            continue
        price = int(ov.get("price", LADDER_SHOP_DEFAULT_PRICES.get(ld["key"], 300)))
        items.append({
            "key": ld["key"], "kind": "ladder", "name": ld["name"],
            "fact": ov.get("fact", ld["fact"]),
            "photo": ov.get("photo") or f"/api/ladder-photos/{ld['key']}",
            "credit": ov.get("credit", ld["credit"]),
            "credit_url": ov.get("credit_url", ld["credit_url"]),
            "price": price, "rarity": _rarity_for_price(price),
        })
    # owner-added custom items
    default_keys = {"snake-" + re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") for s in SNAKE_SPECIES_GIFT_META} | {l["key"] for l in LADDER_SHOP_ITEMS}
    for key, ov in overrides.items():
        if key in default_keys or ov.get("hidden"):
            continue
        price = int(ov.get("price", 300))
        items.append({
            "key": key, "kind": ov.get("kind", "snake"), "name": ov.get("name", key),
            "fact": ov.get("fact", ""), "photo": ov.get("photo", ""),
            "credit": ov.get("credit", ""), "credit_url": ov.get("credit_url", ""),
            "price": price, "rarity": _rarity_for_price(price),
        })
    return items


@api.get("/shop")
async def get_shop(request: Request):
    # Round 133/134: signed-in players only (guests can't open the shop at all)
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to visit the shop")
    items = await get_shop_catalog()
    owned = {d["item_key"] for d in await db.shop_collection.find({"user_id": user["user_id"]}, {"_id": 0, "item_key": 1}).to_list(200)}
    coins = ((await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0, "coins": 1})) or {}).get("coins", 0)
    for it in items:
        it["owned"] = it["key"] in owned
    return {"items": items, "coins": coins}


class ShopBuyIn(BaseModel):
    key: str


@api.post("/shop/buy")
async def shop_buy(body: ShopBuyIn, request: Request):
    # Round 133: buying is server-checked — signed in, enough coins, not already owned
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to shop — your guest coins come with you!")
    items = await get_shop_catalog()
    item = next((i for i in items if i["key"] == body.key), None)
    if not item:
        raise HTTPException(status_code=404, detail="That item isn't in the shop")
    if await db.shop_collection.find_one({"user_id": user["user_id"], "item_key": item["key"]}, {"_id": 1}):
        raise HTTPException(status_code=400, detail="You already have that one!")
    # atomic coin spend — can't go below zero
    res = await db.reward_stats.update_one(
        {"user_id": user["user_id"], "coins": {"$gte": item["price"]}},
        {"$inc": {"coins": -item["price"]}},
    )
    if res.modified_count == 0:
        raise HTTPException(status_code=402, detail="Not enough coins — win games to earn more!")
    await db.shop_collection.insert_one({
        "user_id": user["user_id"], "item_key": item["key"], "kind": item["kind"],
        "name": item["name"], "price_paid": item["price"], "ts": datetime.now(timezone.utc),
    })
    coins = ((await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0, "coins": 1})) or {}).get("coins", 0)
    return {"ok": True, "coins": coins, "item": item["name"]}


@api.get("/shop/collection")
async def shop_collection(request: Request):
    # Round 133: the player's bought items, each showing the price paid (shown on My Face)
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to see your collection")
    docs = await db.shop_collection.find({"user_id": user["user_id"]}, {"_id": 0}).sort("ts", -1).to_list(200)
    catalog = {i["key"]: i for i in await get_shop_catalog()}
    out = []
    for d in docs:
        cat = catalog.get(d["item_key"], {})
        out.append({
            "key": d["item_key"], "kind": d.get("kind", "snake"), "name": d.get("name", d["item_key"]),
            "price_paid": d.get("price_paid", 0),
            "photo": cat.get("photo", ""), "rarity": cat.get("rarity", "Common"),
            "ts": d["ts"].isoformat() if isinstance(d.get("ts"), datetime) else d.get("ts"),
        })
    return {"items": out}


class ShopItemIn(BaseModel):
    key: str
    price: int = 300
    hidden: bool = False
    name: str = ""
    kind: str = "snake"
    fact: str = ""
    photo: str = ""
    credit: str = ""
    credit_url: str = ""


@api.post("/admin/shop/item")
async def admin_shop_set_item(body: ShopItemIn, request: Request):
    # Round 133: owner sets prices, hides items, or adds new ones
    await require_owner(request)
    doc = {"key": body.key[:60], "price": max(0, min(body.price, 100000)), "hidden": bool(body.hidden)}
    for f in ("name", "kind", "fact", "photo", "credit", "credit_url"):
        v = getattr(body, f, "")
        if v:
            doc[f] = v[:300]
    await db.shop_items.update_one({"key": doc["key"]}, {"$set": doc}, upsert=True)
    return {"ok": True}


@api.get("/admin/shop/items")
async def admin_shop_items(request: Request):
    await require_owner(request)
    items = await get_shop_catalog()
    hidden = await db.shop_items.find({"hidden": True}, {"_id": 0, "key": 1}).to_list(100)
    return {"items": items, "hidden_keys": [h["key"] for h in hidden]}


@api.get("/no-wins")
async def get_no_wins():
    # Round 127: every signed-up player who has never won a game. Same privacy rules as the
    # league (chosen name / first name / "Snake"; never surname or email) and test accounts
    # hidden. Public, child-friendly list.
    users = await db.users.find({}, {"_id": 0, "user_id": 1, "name": 1, "name_chosen": 1, "avatar": 1, "country": 1, "email": 1, "is_test": 1}).to_list(2000)
    entries = []
    for u in users:
        if is_test_account(u):
            continue
        display = public_name(u)
        keys = {display.strip().lower()[:30]}
        raw = str(u.get("name", "")).strip().lower()[:30]
        if raw:
            keys.add(raw)
        stats = await db.player_stats.find({"name_key": {"$in": list(keys)}}, {"_id": 0, "wins": 1}).to_list(10)
        wins = sum(s.get("wins", 0) for s in stats)
        if wins > 0:
            continue
        avatar = str(u.get("avatar", "🦊"))
        entries.append({
            "name": display,
            "avatar": avatar if avatar.startswith(("http", "/")) else avatar[:8],
            "country": str(u.get("country", "🌍"))[:8],
        })
    entries.sort(key=lambda e: e["name"].lower())
    return {"entries": entries}


@api.delete("/admin/players/{user_id}")
async def admin_delete_player(user_id: str, request: Request):
    # Round 127: owner-only permanent delete of a registered player and all their data.
    owner = await require_owner(request)
    if user_id == owner["user_id"]:
        raise HTTPException(status_code=400, detail="The owner account cannot be deleted")
    target = await db.users.find_one({"user_id": user_id}, {"_id": 0, "user_id": 1, "name": 1, "name_chosen": 1})
    if not target:
        raise HTTPException(status_code=404, detail="Player not found")
    # remove the player's data everywhere
    keys = {str(target.get("name", "")).strip().lower()[:30]}
    keys.add(public_name(target).strip().lower()[:30])
    keys.discard("")
    await db.users.delete_one({"user_id": user_id})
    await db.user_sessions.delete_many({"user_id": user_id})  # signs them out
    await db.reward_stats.delete_many({"user_id": user_id})
    await db.game_history.delete_many({"user_id": user_id})
    await db.snake_gifts.delete_many({"user_id": user_id})
    await db.passkey_challenges.delete_many({"user_id": user_id})
    await db.class_memberships.delete_many({"user_id": user_id})
    if keys:
        await db.player_stats.delete_many({"name_key": {"$in": list(keys)}})
        await db.wins_log.delete_many({"name_key": {"$in": list(keys)}})
    # remove from any friend lists
    await db.friends.delete_many({"$or": [{"user_id": user_id}, {"friend_id": user_id}]})
    # drop any live presence
    for k in [k for k, u in online_users.items() if u.get("user_id") == user_id]:
        online_users.pop(k, None)
    http_presence.pop(user_id, None)
    await push_online_list()
    return {"ok": True}


@api.delete("/admin/guests/{token}")
async def admin_delete_guest(token: str, request: Request):
    # Round 127: owner-only delete of an anonymous guest record and their coins/presence.
    await require_owner(request)
    token = token.strip()[:40]
    await db.guests.delete_one({"token": token})
    await db.reward_stats.delete_many({"user_id": f"guest-{token}"})
    http_presence.pop(f"guest-{token}", None)
    gkey = guest_key(token)
    for k in [k for k, u in online_users.items() if not u.get("user_id") and (u.get("_raw_token") == token or u.get("_key") == gkey)]:
        online_users.pop(k, None)
    await push_online_list()
    return {"ok": True}



NAME_ADJECTIVES = ["Brave", "Swift", "Clever", "Mighty", "Jolly", "Lucky", "Cosmic", "Royal", "Wild", "Silent", "Golden", "Turbo", "Cheery", "Daring", "Magic", "Speedy", "Noble", "Sunny", "Frosty", "Merry", "Sneaky", "Grand", "Zesty", "Stellar"]
NAME_NOUNS = {
    "animals": ["Fox", "Panda", "Tiger", "Otter", "Falcon", "Dolphin", "Penguin", "Lion", "Koala", "Wolf", "Turtle", "Owl", "Dragon", "Unicorn", "Gecko", "Badger", "Jaguar", "Rabbit", "Crane", "Seal"],
    "film": ["Jedi", "Wizard", "Mermaid", "Dinosaur", "Robot", "Pirate", "Superhero", "Knight", "Explorer", "Astronaut", "Ranger", "Detective", "Inventor", "Pilot", "Cowboy"],
    "book": ["Hobbit", "Wizard", "Witch", "Spy", "Ninja", "Detective", "Astronaut", "Giant", "Fairy", "Knight", "Scout", "Poet", "Captain", "Pioneer", "Storyteller"],
}


# Round 95: cartoon animal (name noun, emoji) pairs for anonymous guests — the avatar
# always matches the animal in the guest's random name.
GUEST_ANIMALS = [
    ("Fox", "🦊"), ("Panda", "🐼"), ("Tiger", "🐯"), ("Otter", "🦦"), ("Falcon", "🦅"),
    ("Dolphin", "🐬"), ("Penguin", "🐧"), ("Lion", "🦁"), ("Koala", "🐨"), ("Wolf", "🐺"),
    ("Turtle", "🐢"), ("Owl", "🦉"), ("Rabbit", "🐰"), ("Seal", "🦭"), ("Badger", "🦡"),
    ("Crane", "🦩"), ("Gecko", "🦎"), ("Jaguar", "🐆"), ("Unicorn", "🦄"), ("Dragon", "🐲"),
]


@api.get("/names/random")
async def random_name(category: str = Query("animals", pattern="^(animals|film|book)$")):
    adj = random.choice(NAME_ADJECTIVES)
    noun = random.choice(NAME_NOUNS[category])
    num = random.randint(1, 99)
    return {"name": f"{adj} {noun} {num}"}


# ---------------- Avatar uploads (kid-safe: emoji + animal photos only) ----------------
AVATAR_MIME = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
MAX_AVATAR_BYTES = 2 * 1024 * 1024


@api.post("/profile/avatar")
async def upload_avatar(request: Request, file: UploadFile = File(...)):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    data = await file.read()
    if len(data) > MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="That image is too big — pick one under 2MB")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else ""
    if ext not in AVATAR_MIME:
        raise HTTPException(status_code=422, detail="Please upload a JPG, PNG or WebP image")
    content_type = AVATAR_MIME[ext]
    if file.content_type and file.content_type not in AVATAR_MIME.values():
        raise HTTPException(status_code=422, detail="Please upload a JPG, PNG or WebP image")
    path = f"{APP_NAME}/avatars/{user['user_id']}/{uuid.uuid4()}.{ext}"
    try:
        result = await run_in_threadpool(put_object, path, data, content_type)
    except Exception:
        raise HTTPException(status_code=502, detail="Could not save the image right now — try again")
    avatar_url = f"/api/avatars/{result['path']}"
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"avatar": avatar_url, "avatar_path": result["path"]}})
    name_key = user.get("name", "").strip().lower()[:30]
    await db.player_stats.update_one({"name_key": name_key}, {"$set": {"avatar": avatar_url}})
    return {"ok": True, "avatar": avatar_url}


@api.get("/avatars/{path:path}")
async def get_avatar(path: str):
    if not path.startswith(f"{APP_NAME}/avatars/"):
        raise HTTPException(status_code=404, detail="Not found")
    try:
        data, content_type = await run_in_threadpool(get_object, path)
    except Exception:
        raise HTTPException(status_code=404, detail="Avatar not found")
    return Response(content=data, media_type=content_type, headers={"Cache-Control": "public, max-age=86400"})


# ---------------- Profiles / Trophy Case ----------------
class ProfileUpdate(BaseModel):
    avatar: str = "🦊"
    country: str = "🌍"
    name: Optional[str] = None


@api.get("/profile/me")
async def get_my_profile(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    name_key = user.get("name", "").strip().lower()[:30]
    stats = await db.player_stats.find_one({"name_key": name_key}, {"_id": 0})
    recent = await db.wins_log.find({"name_key": name_key}, {"_id": 0}).sort("ts", -1).limit(12).to_list(12)
    for r in recent:
        if isinstance(r.get("ts"), datetime):
            r["ts"] = r["ts"].isoformat()
    reward = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {
        "user": {"name": user.get("name"), "email": user.get("email"), "picture": user.get("picture")},
        "avatar": user.get("avatar", "🦊"),
        "country": user.get("country", "🌍"),
        "stats": stats or {"wins": 0, "best_rolls": None},
        "recent_wins": recent,
        "reward": {
            "coins": reward.get("coins", 0),
            "streak": reward.get("streak", 0),
            "total_stars": reward.get("total_stars", 0),
            "unlocked_avatars": reward.get("unlocked_avatars", []),
            "unlocked_decorations": reward.get("unlocked_decorations", []),
            "owned_avatars": sorted(set(reward.get("owned_avatars", [])) | FREE_AVATARS),
            "robot_champion": bool(reward.get("robot_champion")),
            "robot_champion_theme": reward.get("robot_champion_theme"),
            "goblins_slain": reward.get("goblins_slain", 0),
        } if reward else {"coins": 0, "streak": 0, "total_stars": 0, "unlocked_avatars": [], "unlocked_decorations": [], "owned_avatars": sorted(FREE_AVATARS), "robot_champion": False, "goblins_slain": 0},
    }


BAD_WORDS = {"stupid", "idiot", "dumb", "hate", "ugly", "loser", "suck", "shut up"}


def is_test_account(user: dict) -> bool:
    # QA/test accounts must never appear in public rankings or online lists. They stay
    # usable for sign-in/testing (e.g. watchtest1) but are hidden from public views.
    if user.get("is_test"):
        return True
    email = str(user.get("email", "")).lower()
    if email.endswith("@example.com"):
        return True
    for marker in ("watchtest", "sig_in_test", "sa_test", "sb_test", "_test@", "test+"):
        if marker in email:
            return True
    return False


def sanitize_display_name(raw: str) -> str:
    import re
    name = re.sub(r"[^\w\s'!.\-]", "", raw, flags=re.UNICODE).strip()
    name = " ".join(name.split())[:20]
    return name


def _strip_surname(name: str) -> str:
    # If a display name looks like a real "First Last" (two purely-alphabetic words, no
    # digits), show only the first word so a surname never leaks. Playful chosen names
    # with digits ("Sunny Tiger 77") or single names are kept as-is.
    parts = name.split()
    if len(parts) >= 2 and all(p.isalpha() for p in parts[:2]) and not any(ch.isdigit() for ch in name):
        # both leading words look like real name words — treat the last as a surname
        first = "".join(ch for ch in parts[0] if ch.isalpha() or ch in "'-")[:20]
        if first:
            return first.capitalize()
    return name


def public_name(user: dict) -> str:
    # Round 72: show the chosen player name. If none is set, show only the FIRST NAME from
    # their signed-in account (e.g. "Emily") — never the surname or email. Only if no name
    # exists at all, show "Snake". A chosen name that is plainly a real "First Last" is
    # also reduced to the first name so no surname ever shows publicly.
    if user.get("name_chosen"):
        return _strip_surname(str(user.get("name", "Snake"))[:30])
    full = str(user.get("name", "")).strip()
    if full:
        first = full.split()[0]
        first = "".join(ch for ch in first if ch.isalpha() or ch in "'-")[:20]
        if first:
            return first
    return "Snake"


AVATAR_SHOP = [
    {"emoji": e, "price": 0} for e in ["🦊", "🐼", "🦦", "🦁", "🐸", "🐯", "🐨", "🦄", "🐙", "🦖", "🐧", "🐵"]
] + [
    {"emoji": "🐲", "price": 20}, {"emoji": "🤖", "price": 20}, {"emoji": "👽", "price": 25},
    {"emoji": "🐳", "price": 25}, {"emoji": "🦋", "price": 30}, {"emoji": "🦩", "price": 30},
    {"emoji": "🦔", "price": 30}, {"emoji": "🦉", "price": 40}, {"emoji": "🐢", "price": 40},
    {"emoji": "🦀", "price": 40}, {"emoji": "🐬", "price": 50}, {"emoji": "🦕", "price": 50},
    {"emoji": "🪩", "price": 60}, {"emoji": "🎸", "price": 60}, {"emoji": "🚀", "price": 75},
    {"emoji": "👑", "price": 100}, {"emoji": "🏆", "price": 120}, {"emoji": "💎", "price": 150},
]
FREE_AVATARS = {a["emoji"] for a in AVATAR_SHOP if a["price"] == 0}
AVATAR_PRICES = {a["emoji"]: a["price"] for a in AVATAR_SHOP}


# ---------------- Realistic snake photos (AI-generated, one per species) ----------------
SNAKE_PHOTO_DIR = Path(os.environ.get("SNAKE_PHOTO_DIR", "/app/backend/snake_photos"))
SNAKE_PHOTO_DIR.mkdir(parents=True, exist_ok=True)
SNAKE_PHOTO_SLUGS = {name: re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") for name in SNAKE_SPECIES_GIFT_META}


@api.get("/snake-photos/{slug}")
async def snake_photo(slug: str, response: Response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Cache-Control"] = "public, max-age=86400"
    safe = re.sub(r"[^a-z0-9\-]", "", slug.lower())[:60]
    for ext in ("png", "jpg", "jpeg"):
        f = SNAKE_PHOTO_DIR / f"{safe}.{ext}"
        if f.exists():
            return FileResponse(str(f))
    # fall back to object storage so photos survive a fresh deploy disk
    for ext, ctype in (("png", "image/png"), ("jpg", "image/jpeg")):
        try:
            data, _ = await run_in_threadpool(get_object, f"snake-photos/{safe}.{ext}")
            return Response(content=data, media_type=ctype)
        except Exception:
            continue
    raise HTTPException(status_code=404, detail="No photo yet")


@api.get("/snake-photos")
async def snake_photo_index():
    out = {}
    for name, slug in SNAKE_PHOTO_SLUGS.items():
        if any((SNAKE_PHOTO_DIR / f"{slug}.{ext}").exists() for ext in ("png", "jpg", "jpeg")):
            out[name] = f"/api/snake-photos/{slug}"
    return {"photos": out}


# ---------------- Round 133 fix: real Wikimedia Commons snake photos for the shop ----------------
# Real, freely licensed photos of each exact species, copied to our own storage.
SNAKE_PHOTO_REAL_DIR = Path(os.environ.get("SNAKE_PHOTO_REAL_DIR", "/app/backend/snake_photos_real"))
SNAKE_PHOTO_REAL_DIR.mkdir(parents=True, exist_ok=True)


@api.get("/snake-photos-real/{slug}")
async def snake_photo_real(slug: str, response: Response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Cache-Control"] = "public, max-age=86400"
    safe = re.sub(r"[^a-z0-9\-]", "", slug.lower())[:60]
    for ext in ("jpg", "jpeg", "png"):
        f = SNAKE_PHOTO_REAL_DIR / f"{safe}.{ext}"
        if f.exists():
            return FileResponse(str(f))
    for ext, ctype in (("jpg", "image/jpeg"), ("png", "image/png")):
        try:
            data, _ = await run_in_threadpool(get_object, f"snake-photos-real/{safe}.{ext}")
            return Response(content=data, media_type=ctype)
        except Exception:
            continue
    raise HTTPException(status_code=404, detail="No photo yet")


SNAKE_REAL_CREDITS = {
    "Egyptian Cobra": ("John Walker / Solid State (CC BY 2.0)", "https://commons.wikimedia.org/wiki/File:Naja_haje_(1).jpg"),
    "Horned Viper": ("Holleday (CC BY 3.0)", "https://commons.wikimedia.org/wiki/File:Hornviper_Cerastes_cerastes.jpg"),
    "Japanese Rat Snake": ("Pengo (CC BY-SA 2.0)", "https://commons.wikimedia.org/wiki/File:Elaphe_climacophora_-Kyoto,_Japan-8.jpg"),
    "Tiger Keelback": ("Steve Kharmawphlang (CC BY-SA 4.0)", "https://commons.wikimedia.org/wiki/File:Rhabdophis_tigrinus_29676108.jpg"),
    "Green Anaconda": ("Tsaag Valren (CC BY-SA 4.0)", "https://commons.wikimedia.org/wiki/File:Green_Anaconda_-_Parana_Madeirinha_-_AZ.JPG"),
    "Rainbow Boa": ("OpenCage (CC BY-SA 2.5)", "https://commons.wikimedia.org/wiki/File:Epicrates_cenchria_maurus_by_OpenCage.jpg"),
    "Common European Adder": ("Marek Szczepanek (CC BY-SA 3.0)", "https://commons.wikimedia.org/wiki/File:Vipera_berus_(Marek_Szczepanek).jpg"),
    "Grass Snake": ("Darius Bauzys (CC BY 3.0)", "https://commons.wikimedia.org/wiki/File:The_Grass_Snake_-_Natrix_natrix.jpg"),
    "California Kingsnake": ("Хомелка (CC BY 3.0)", "https://commons.wikimedia.org/wiki/File:Lampropeltis_getula_californiae_in_Minsk_Zoo.jpg"),
    "Corn Snake": ("Killarnee (CC BY-SA 4.0)", "https://commons.wikimedia.org/wiki/File:Corn_snake_(Pantherophis_guttatus)_1.jpg"),
    "African Rock Python": ("Tigerpython / derivative work (CC BY-SA 3.0)", "https://commons.wikimedia.org/wiki/File:Python_sebae_head2a.jpg"),
    "Black Mamba": ("Kat Spence (public domain)", "https://commons.wikimedia.org/wiki/File:Black_mamba_snake_dendroaspis_polylepis.jpg"),
    "Boomslang": ("Nick Helme (CC BY-SA 4.0)", "https://commons.wikimedia.org/wiki/File:Dispholidus_typus_ssp._typus.jpg"),
    "Yellow-bellied Sea Snake": ("Jacky Judas (CC BY 4.0)", "https://commons.wikimedia.org/wiki/File:Hydrophis_platurus_422125.jpg"),
    "Banded Sea Krait": ("Bernard DUPONT (CC BY-SA 2.0)", "https://commons.wikimedia.org/wiki/File:Banded_Sea_Krait_Laticauda_colubrina_(7976706806).jpg"),
    "Common Garter Snake": ("Jasper Shide (CC0)", "https://commons.wikimedia.org/wiki/File:Thamnophis_sirtalis_ssp._sirtalis_-_Eastern_Garter_Snake.jpg"),
    "Common European Viper": ("Felix Reimann (CC BY-SA 3.0)", "https://commons.wikimedia.org/wiki/File:Vipera_aspis_aspis.jpg"),
    "Green Tree Python": ("Dawson (CC BY-SA 2.5)", "https://commons.wikimedia.org/wiki/File:Morelia_viridis_-_Green_tree_python.jpg"),
    "Rattlesnake": ("Centers for Disease Control (public domain)", "https://commons.wikimedia.org/wiki/File:Crotalus_horridus.jpg"),
}


class ReferralClaim(BaseModel):
    ref: str


@api.post("/referral/claim")
async def referral_claim(body: ReferralClaim, request: Request):
    """Friend Invite Reward (Round 61): when a brand-new player signs in after
    arriving via an invite link, the inviter earns a few coins. One reward per
    new player, only for real existing inviters, never self-referrals."""
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to claim the invite reward")
    ref = body.ref.strip()[:40]
    if not ref or ref == user["user_id"]:
        return {"ok": False}
    inviter = await db.users.find_one({"user_id": ref}, {"_id": 0})
    if not inviter:
        return {"ok": False}
    # only the first claim per new player counts
    already = await db.referrals.find_one({"new_user_id": user["user_id"]})
    if already:
        return {"ok": False, "already": True}
    coins = random.randint(5, 10)
    await db.referrals.insert_one({
        "new_user_id": user["user_id"], "new_name": user.get("name", "Explorer"),
        "inviter_user_id": ref, "coins": coins, "ts": datetime.now(timezone.utc),
    })
    await db.reward_stats.update_one(
        {"user_id": ref},
        {"$inc": {"coins": coins, "coins_earned": coins}, "$setOnInsert": {"user_id": ref}},
        upsert=True,
    )
    return {"ok": True, "inviter": inviter.get("name", "a friend"), "coins": coins}


class SnakeCollect(BaseModel):
    species: str


@api.post("/snakes/collect")
async def collect_snake(body: SnakeCollect, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to collect snakes")
    species = body.species.strip()[:60]
    if species not in SNAKE_SPECIES_GIFT_META:
        raise HTTPException(status_code=404, detail="Unknown snake species")
    today = datetime.now(timezone.utc).date().isoformat()
    existing = await db.snake_gifts.find_one({"user_id": user["user_id"], "species": species, "source": "collected"})
    if existing:
        return {"ok": True, "already": True, "today_count": 0}
    today_count = await db.snake_gifts.count_documents({
        "user_id": user["user_id"], "source": "collected",
        "ts": {"$gte": datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)},
    })
    if today_count >= 3:
        return {"ok": False, "full": True}
    await grant_snake_gift(user["user_id"], species, "collected")
    # Round 106: finding 6 different snake species earns 50 coins, once
    distinct = await db.snake_gifts.distinct("species", {"user_id": user["user_id"]})
    bonus = 0
    if len(distinct) >= 6:
        res = await db.reward_stats.update_one(
            {"user_id": user["user_id"], "snake6_bonus": {"$ne": True}},
            {"$inc": {"coins": 50, "coins_earned": 50}, "$set": {"snake6_bonus": True}, "$setOnInsert": {"user_id": user["user_id"]}},
            upsert=True,
        )
        if res.modified_count:
            bonus = 50
    return {"ok": True, "already": False, "today_count": today_count + 1, "bonus": bonus, "distinct": len(distinct)}


class GoblinResult(BaseModel):
    won: bool
    guest_token: Optional[str] = None


# ---------------- Round 173: "Challenge Wimp!" — email a challenge to a friend ----------------
def _valid_email(e: str) -> bool:
    return bool(re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", (e or "").strip()))


class WimpChallengeIn(BaseModel):
    email: str


@api.post("/challenge-wimp/send")
async def wimp_challenge_send(body: WimpChallengeIn, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to send a challenge")
    email = (body.email or "").strip().lower()
    if not _valid_email(email):
        raise HTTPException(status_code=422, detail="Please enter a valid email address")
    if user.get("email") and email == user["email"].lower():
        raise HTTPException(status_code=422, detail="That's your own email — challenge a friend!")
    # opted out?
    if await db.challenge_optouts.find_one({"email": email}, {"_id": 1}):
        raise HTTPException(status_code=422, detail="That address has asked not to get challenges.")
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    # limits: 5 per sender per day, 1 per address per day
    sent_today = await db.challenge_emails.count_documents({"from_user_id": user["user_id"], "created_at": {"$gte": today}})
    if sent_today >= 5:
        raise HTTPException(status_code=429, detail="You've sent 5 challenges today — plenty of wimps challenged! Try again tomorrow.")
    to_today = await db.challenge_emails.count_documents({"to_email": email, "created_at": {"$gte": today}})
    if to_today >= 1:
        raise HTTPException(status_code=429, detail="That friend already got a challenge today — give them a moment to prove you wrong!")
    sender_name = public_name(user)
    token = uuid.uuid4().hex + uuid.uuid4().hex[:8]
    await db.challenge_emails.insert_one({
        "token": token, "from_user_id": user["user_id"], "from_name": sender_name,
        "to_email": email, "created_at": datetime.now(timezone.utc),
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "accepted_at": None, "accepted_by": None,
    })
    link = f"{app_base_url()}/challenge/{token}"
    optout = f"{app_base_url()}/challenge/optout?email={urllib.parse.quote(email)}&token={token}"
    html = (
        f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding:24px;font-family:Arial,sans-serif">'
        f'<h2 style="margin:0 0 12px">🐍 {escape(sender_name)} thinks you\'re a wimp at Snakes &amp; Ladders!</h2>'
        f'<p>They\'ve challenged you to a game. Prove them wrong — climb the ladders, dodge the snakes, and show them who\'s really the champion!</p>'
        f'<p style="margin:24px 0"><a href="{escape(link)}" style="background:#0F172A;color:#FBBF24;'
        f'padding:14px 28px;border-radius:12px;text-decoration:none;font-weight:bold">Accept the Challenge 👉</a></p>'
        f'<p style="font-size:12px;color:#888">This challenge link works for 7 days. '
        f'<a href="{escape(optout)}" style="color:#888">Don\'t send me challenges</a>. '
        f'Sent by {escape(EMAIL_FROM_NAME)} — we only share the challenger\'s player name, never their email.</p></td></tr></table>'
    )
    email_id = await send_email(
        to=[email],
        subject=f"🐍 {sender_name} thinks you're a wimp at Snakes & Ladders!",
        html=html,
        idempotency_key=f"wimp-{token[:16]}",
    )
    return {"ok": True, "email_id": email_id, "to": email}


@api.get("/challenge-wimp/mine")
async def wimp_challenge_mine(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in first")
    docs = await db.challenge_emails.find({"from_user_id": user["user_id"]}, {"_id": 0, "to_email": 1, "created_at": 1, "accepted_at": 1}).sort("created_at", DESCENDING).limit(20).to_list(20)
    return {"challenges": [{
        "to": d["to_email"],
        "when": d["created_at"].isoformat() if d.get("created_at") else None,
        "accepted": bool(d.get("accepted_at")),
    } for d in docs]}


@api.get("/challenge-wimp/optout")
async def wimp_challenge_optout(email: str = "", token: str = ""):
    email = (email or "").strip().lower()
    if _valid_email(email):
        await db.challenge_optouts.update_one({"email": email}, {"$set": {"email": email, "ts": datetime.now(timezone.utc)}}, upsert=True)
    # always show a friendly confirmation (never reveal whether the address was on file)
    html = (
        '<html><body style="font-family:Arial,sans-serif;background:#0A0F1E;color:#F4F1E8;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0">'
        '<div style="text-align:center;max-width:420px;padding:24px">'
        '<div style="font-size:48px">🐍</div>'
        '<h2>No more challenges</h2>'
        '<p>You won\'t get any more challenge emails from Snakes &amp; Ladders World. You can still play any time!</p>'
        f'<p><a href="{app_base_url()}" style="color:#FBBF24">Back to the game</a></p>'
        '</div></body></html>'
    )
    from fastapi.responses import HTMLResponse
    return HTMLResponse(html)


@api.get("/challenge/{token}")
async def challenge_landing_info(token: str):
    doc = await db.challenge_emails.find_one({"token": token}, {"_id": 0, "from_name": 1, "expires_at": 1, "accepted_at": 1})
    if not doc:
        raise HTTPException(status_code=404, detail="That challenge link has expired or isn't valid.")
    if doc.get("expires_at") and doc["expires_at"] < datetime.now(timezone.utc):
        raise HTTPException(status_code=410, detail="That challenge link has expired.")
    return {"from_name": doc.get("from_name", "A friend"), "accepted": bool(doc.get("accepted_at"))}


@api.post("/challenge/{token}/accept")
async def challenge_accept_link(token: str, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to accept the challenge")
    doc = await db.challenge_emails.find_one({"token": token}, {"_id": 0})
    if not doc or (doc.get("expires_at") and doc["expires_at"] < datetime.now(timezone.utc)):
        raise HTTPException(status_code=404, detail="That challenge link has expired.")
    if not doc.get("accepted_at"):
        await db.challenge_emails.update_one({"token": token}, {"$set": {"accepted_at": datetime.now(timezone.utc), "accepted_by": user["user_id"]}})
    # is the challenger online right now?
    challenger = _find_online_entry(doc["from_user_id"])
    online = bool(challenger and _free_for_challenge(challenger))
    return {"ok": True, "from_name": doc.get("from_name", "A friend"), "from_key": doc["from_user_id"], "online": online}



@api.post("/goblin/result")
async def goblin_result(body: GoblinResult, request: Request):
    # Round 105: beating the Goblin counts "Goblins slain" (bragging rights, no coins/badge)
    if not body.won:
        return {"ok": True}
    user = await current_user(request)
    if user:
        await db.reward_stats.update_one(
            {"user_id": user["user_id"]},
            {"$inc": {"goblins_slain": 1}, "$setOnInsert": {"user_id": user["user_id"]}},
            upsert=True,
        )
        d = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0, "goblins_slain": 1})
        return {"ok": True, "goblins_slain": (d or {}).get("goblins_slain", 1)}
    token = (body.guest_token or "").strip()[:40]
    if token:
        await db.reward_stats.update_one(
            {"user_id": f"guest-{token}"},
            {"$inc": {"goblins_slain": 1}, "$setOnInsert": {"user_id": f"guest-{token}"}},
            upsert=True,
        )
    return {"ok": True}


@api.get("/goblin/slayers")
async def goblin_slayers():
    # Round 105 addition: public Top Goblin Slayers — chosen name, avatar and flag only
    top = await db.reward_stats.find(
        {"goblins_slain": {"$gt": 0}, "user_id": {"$not": {"$regex": "^guest-"}}},
        {"_id": 0, "user_id": 1, "goblins_slain": 1},
    ).sort("goblins_slain", -1).to_list(20)
    uids = [d["user_id"] for d in top]
    users = await db.users.find({"user_id": {"$in": uids}}, {"_id": 0, "user_id": 1, "name": 1, "avatar": 1, "country": 1, "name_chosen": 1, "email": 1, "is_test": 1}).to_list(50)
    umap = {u["user_id"]: u for u in users}
    out = []
    for d in top:
        u = umap.get(d["user_id"])
        if not u:
            continue
        # Round 150: real players only — hide test/QA accounts from public rankings
        if is_test_account(u):
            continue
        out.append({"name": public_name(u), "avatar": u.get("avatar", "🦊"), "country": u.get("country", "🌍"), "goblins_slain": d["goblins_slain"]})
    return {"slayers": out}


class AvatarBuy(BaseModel):
    emoji: str


@api.post("/profile/buy-avatar")
async def buy_avatar(body: AvatarBuy, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to buy avatars")
    emoji = body.emoji.strip()[:8]
    if emoji not in AVATAR_PRICES:
        raise HTTPException(status_code=404, detail="That avatar isn't in the shop")
    price = AVATAR_PRICES[emoji]
    stats = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0})
    owned = stats.get("owned_avatars", []) if stats else []
    coins = stats.get("coins", 0) if stats else 0
    if emoji in FREE_AVATARS or emoji in owned:
        return {"ok": True, "emoji": emoji, "coins": coins, "owned_avatars": sorted(set(owned) | FREE_AVATARS)}
    if coins < price:
        raise HTTPException(status_code=402, detail=f"Not enough coins — that avatar costs {price} and you have {coins}. Win games to earn more!")
    await db.reward_stats.update_one(
        {"user_id": user["user_id"]},
        {"$inc": {"coins": -price}, "$addToSet": {"owned_avatars": emoji}, "$setOnInsert": {"user_id": user["user_id"]}},
        upsert=True,
    )
    return {"ok": True, "emoji": emoji, "coins": coins - price, "owned_avatars": sorted(set(owned) | FREE_AVATARS | {emoji})}


@api.post("/profile/update")
async def update_profile(body: ProfileUpdate, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    avatar = body.avatar if body.avatar.startswith(("/api/", "http")) else body.avatar[:8]
    country = body.country[:8]
    updates = {"avatar": avatar, "country": country}
    # emoji avatars must be free or bought from the shop (uploaded /api/ pictures exempt)
    if not avatar.startswith("/api/") and avatar not in FREE_AVATARS:
        stats = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0})
        owned = stats.get("owned_avatars", []) if stats else []
        if avatar not in owned:
            raise HTTPException(status_code=403, detail="Buy that avatar with coins first!")
    new_name = None
    if body.name is not None:
        cleaned = sanitize_display_name(body.name)
        low = cleaned.lower()
        if len(cleaned) < 2:
            raise HTTPException(status_code=422, detail="Please pick a name with at least 2 letters")
        if any(w in low for w in BAD_WORDS):
            raise HTTPException(status_code=422, detail="That name isn't very friendly — try a kinder one!")
        new_name = cleaned
        updates["name"] = cleaned
        updates["name_chosen"] = True  # Round 71: this is a chosen player name, safe to show
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": updates})
    old_key = user.get("name", "").strip().lower()[:30]
    name_key = old_key
    if new_name and new_name.strip().lower() != old_key:
        new_key = new_name.strip().lower()[:30]
        old_stats = await db.player_stats.find_one({"name_key": old_key}, {"_id": 0})
        if old_stats:
            merged = dict(old_stats)
            merged.pop("name_key", None)
            merged.update({"name_key": new_key, "name": new_name, "avatar": avatar, "country": country})
            await db.player_stats.delete_one({"name_key": old_key})
            await db.player_stats.update_one({"name_key": new_key}, {"$set": merged}, upsert=True)
        await db.wins_log.update_many({"name_key": old_key}, {"$set": {"name_key": new_key, "name": new_name}})
        name_key = new_key
    await db.player_stats.update_one({"name_key": name_key}, {"$set": {"avatar": avatar, "country": country}})
    updated = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {"ok": True, "avatar": avatar, "country": country, "name": updated.get("name")}


# ---------------- Daily rewards ----------------
DAILY_AVATARS = ["🦉", "🦩", "🦔", "🐢", "🦋", "🦀", "🐬", "🦕"]
DAILY_DECORATIONS = [
    {"key": "confetti", "icon": "🎊", "name": "Confetti Pop"},
    {"key": "stars", "icon": "✨", "name": "Star Sparkles"},
    {"key": "balloons", "icon": "🎈", "name": "Party Balloons"},
]
SPECIAL_MOVES = {
    "shield": {"icon": "🛡️", "name": "Snake Shield", "desc": "Bounce off the next snake!"},
    "double": {"icon": "🎲", "name": "Double Roll", "desc": "Roll again right away!"},
    "lucky": {"icon": "🎁", "name": "Lucky Wind", "desc": "Blow +3 squares forward!"},
}


class MoveUse(BaseModel):
    move: str
    theme: str = "egypt"
    board_size: int = DEFAULT_BOARD_SIZE
    pos: int = 0


@api.post("/moves/use")
async def use_move(body: MoveUse, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to use special moves")
    move = body.move.strip()[:12]
    if move not in SPECIAL_MOVES:
        raise HTTPException(status_code=404, detail="Unknown special move")
    stats = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0})
    saved = stats.get("saved_moves", []) if stats else []
    if move not in saved:
        raise HTTPException(status_code=403, detail="You don't have that move saved — win it in the treasure chest!")
    board_size = body.board_size if body.board_size in BOARD_SIZES else DEFAULT_BOARD_SIZE
    pos = max(0, min(int(body.pos), board_size))
    new_pos = min(board_size, pos + 3) if move == "lucky" else pos
    await db.reward_stats.update_one({"user_id": user["user_id"]}, {"$pull": {"saved_moves": move}})
    return {"ok": True, "move": move, "new_pos": new_pos, "saved_moves": [m for m in saved if m != move]}


@api.get("/rewards/status")
async def rewards_status(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    stats = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0})
    today = datetime.now(timezone.utc).date().isoformat()
    return {
        "coins": stats.get("coins", 0) if stats else 0,
        "claimed_today": bool(stats and stats.get("last_claim_date") == today),
        "streak": stats.get("streak", 0) if stats else 0,
        "total_stars": stats.get("total_stars", 0) if stats else 0,
        "unlocked_avatars": stats.get("unlocked_avatars", []) if stats else [],
        "unlocked_decorations": stats.get("unlocked_decorations", []) if stats else [],
        "saved_moves": stats.get("saved_moves", []) if stats else [],
    }


@api.post("/rewards/claim")
async def rewards_claim(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    today = datetime.now(timezone.utc).date()
    yesterday = (today - timedelta(days=1)).isoformat()
    stats = await db.reward_stats.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if stats and stats.get("last_claim_date") == today.isoformat():
        raise HTTPException(status_code=409, detail="Already claimed today")
    streak = (stats.get("streak", 0) + 1) if (stats and stats.get("last_claim_date") == yesterday) else 1
    stars = random.randint(1, 3)
    bonus = None
    if streak % 7 == 0:
        stars += 5
        bonus = f"Golden Week Star! {streak} days in a row!"
    total = (stats.get("total_stars", 0) if stats else 0) + stars
    unlocked = stats.get("unlocked_avatars", []) if stats else []
    reward_type = "stars"
    reward_value = None
    remaining = [a for a in DAILY_AVATARS if a not in unlocked]
    if remaining and random.random() < 0.35:
        reward_type = "avatar"
        reward_value = random.choice(remaining)
        unlocked.append(reward_value)
    elif random.random() < 0.25:
        owned_deco = stats.get("unlocked_decorations", []) if stats else []
        pool = [d["key"] for d in DAILY_DECORATIONS if d["key"] not in owned_deco]
        if pool:
            reward_type = "decoration"
            reward_value = random.choice(pool)
            await db.reward_stats.update_one(
                {"user_id": user["user_id"]},
                {"$addToSet": {"unlocked_decorations": reward_value}},
                upsert=True,
            )
    await db.reward_stats.update_one(
        {"user_id": user["user_id"]},
        {"$set": {
            "user_id": user["user_id"], "last_claim_date": today.isoformat(),
            "streak": streak, "total_stars": total, "unlocked_avatars": unlocked,
        }},
        upsert=True,
    )
    deco_name = next((d["name"] for d in DAILY_DECORATIONS if d["key"] == reward_value), None) if reward_type == "decoration" else None
    # snake picture gift ~40% of chests (only when no avatar/decoration won)
    snake_gift = None
    if reward_type == "stars" and random.random() < 0.4:
        snake_gift = random.choice(list(SNAKE_SPECIES_GIFT_META.keys()))
        await grant_snake_gift(user["user_id"], snake_gift, "chest")
    # special move ~30% of chests (stackable, saved for future robot/pass-and-play games)
    special_move = None
    if random.random() < 0.3:
        special_move = random.choice(list(SPECIAL_MOVES.keys()))
        await db.reward_stats.update_one({"user_id": user["user_id"]}, {"$push": {"saved_moves": special_move}}, upsert=True)
    saved_moves = (stats.get("saved_moves", []) if stats else []) + ([special_move] if special_move else [])
    return {
        "stars": stars, "streak": streak, "total_stars": total, "bonus": bonus,
        "reward_type": reward_type, "reward_value": reward_value, "decoration_name": deco_name,
        "unlocked_avatars": unlocked, "snake_gift": snake_gift,
        "special_move": special_move, "special_move_name": SPECIAL_MOVES[special_move]["name"] if special_move else None,
        "saved_moves": saved_moves,
    }


# ---------------- Hall of Fame (past weekly champions) ----------------
@api.get("/hall-of-fame")
async def get_hall_of_fame():
    now = datetime.now(timezone.utc)
    week_start = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
    pipeline = [
        # Round 150: real players only — exclude seeded sample/bot AND test/QA name keys
        {"$match": {"ts": {"$lt": week_start}, "name_key": {"$nin": list(SEED_NAME_KEYS), "$not": {"$regex": "(^|[\\s_\\-])(test|watchtest|uniquetester|qa)([\\s_\\-]|$)", "$options": "i"}}}},
        {"$project": {
            "name_key": 1, "name": 1, "avatar": 1, "country": 1, "rolls": 1,
            "wk": {"$dateTrunc": {"date": "$ts", "unit": "week", "startOfWeek": "monday"}},
        }},
        {"$group": {
            "_id": {"wk": "$wk", "nk": "$name_key"},
            "name": {"$last": "$name"}, "avatar": {"$last": "$avatar"}, "country": {"$last": "$country"},
            "wins": {"$sum": 1}, "best_rolls": {"$min": "$rolls"},
        }},
        {"$sort": {"_id.wk": -1, "wins": -1, "best_rolls": 1}},
        {"$group": {
            "_id": "$_id.wk",
            "name": {"$first": "$name"}, "avatar": {"$first": "$avatar"}, "country": {"$first": "$country"},
            "wins": {"$first": "$wins"},
        }},
        {"$sort": {"_id": -1}},
        {"$limit": 24},
        {"$project": {"_id": 0, "week": "$_id", "name": 1, "avatar": 1, "country": 1, "wins": 1}},
    ]
    champions = await db.wins_log.aggregate(pipeline).to_list(24)
    # Round 150: real players only — drop seeded sample/bot AND test/QA champions from the Hall of Fame
    champions = [c for c in champions if not is_seed_entry("", c.get("name", "")) and not is_test_entry("", c.get("name", ""))]
    for c in champions:
        if isinstance(c.get("week"), datetime):
            c["week"] = c["week"].date().isoformat()
    return {"champions": champions}


# ---------------- Parental settings ----------------
class ParentalSettings(BaseModel):
    chat_enabled: bool = True


@api.get("/settings/parental")
async def get_parental(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    doc = await db.parental_settings.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {"chat_enabled": doc.get("chat_enabled", True) if doc else True}


@api.post("/settings/parental")
async def set_parental(body: ParentalSettings, request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    await db.parental_settings.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"user_id": user["user_id"], "chat_enabled": body.chat_enabled}},
        upsert=True,
    )
    return {"ok": True, "chat_enabled": body.chat_enabled}


# ---------------- Weekly World Cup ----------------
async def week_top(start: datetime, end: Optional[datetime], limit: int) -> list[dict]:
    match = {"ts": {"$gte": start}}
    if end:
        match["ts"]["$lt"] = end
    # Round 150: real players only — exclude seeded sample/bot AND test/QA name keys from the World Cup
    match["name_key"] = {"$nin": list(SEED_NAME_KEYS), "$not": {"$regex": "(^|[\\s_\\-])(test|watchtest|uniquetester|qa)([\\s_\\-]|$)", "$options": "i"}}
    pipeline = [
        {"$match": match},
        {"$group": {
            "_id": "$name_key", "name": {"$last": "$name"}, "avatar": {"$last": "$avatar"},
            "country": {"$last": "$country"}, "wins": {"$sum": 1}, "best_rolls": {"$min": "$rolls"},
        }},
        {"$sort": {"wins": -1, "best_rolls": 1}},
        {"$limit": limit},
        {"$project": {"_id": 0}},
    ]
    return await db.wins_log.aggregate(pipeline).to_list(limit)


@api.get("/tournament")
async def get_tournament():
    now = datetime.now(timezone.utc)
    week_start = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
    top = await week_top(week_start, None, 5)
    prev = await week_top(week_start - timedelta(days=7), week_start, 1)
    return {
        "top": top,
        "last_champion": prev[0] if prev else None,
        "days_left": 7 - now.weekday(),
        "week_start": week_start.isoformat(),
    }


# ---------------- Parent contact messages ----------------
class ContactMessage(BaseModel):
    name: str
    email: str
    topic: str = "question"
    message: str


@api.post("/contact")
async def post_contact(body: ContactMessage, request: Request):
    name = body.name.strip()[:60]
    email = body.email.strip().lower()[:120]
    topic = body.topic.strip()[:30] or "question"
    message = body.message.strip()[:2000]
    if not name or "@" not in email or len(message) < 5:
        raise HTTPException(status_code=422, detail="Please fill in your name, a valid email and a message")
    since = datetime.now(timezone.utc) - timedelta(minutes=2)
    recent = await db.contact_messages.count_documents({"email": email, "created_at": {"$gte": since}})
    if recent >= 2:
        raise HTTPException(status_code=429, detail="Two messages just sent — please wait a moment")
    await db.contact_messages.insert_one({
        "name": name, "email": email, "topic": topic, "message": message,
        "created_at": datetime.now(timezone.utc),
    })
    return {"ok": True}


SEED_EXPLORERS = [
    {"name_key": "samba bot", "name": "Samba Bot", "avatar": "🦁", "country": "🇧🇷", "wins": 12, "best_rolls": 18},
    {"name_key": "ninja bot", "name": "Ninja Bot", "avatar": "🐼", "country": "🇯🇵", "wins": 10, "best_rolls": 15},
    {"name_key": "pharaoh bot", "name": "Pharaoh Bot", "avatar": "🦊", "country": "🇪🇬", "wins": 9, "best_rolls": 21},
    {"name_key": "toco the toucan", "name": "Toco Toucan", "avatar": "🦜", "country": "🇧🇷", "wins": 7, "best_rolls": 19},
    {"name_key": "ryu the dragon", "name": "Ryu Dragon", "avatar": "🐉", "country": "🇯🇵", "wins": 5, "best_rolls": 24},
    {"name_key": "cleo the cobra", "name": "Cleo Cobra", "avatar": "🐍", "country": "🇪🇬", "wins": 4, "best_rolls": 27},
]

# Round 150: name keys of seeded sample/bot entries — never shown in public rankings
SEED_NAME_KEYS = {s["name_key"] for s in SEED_EXPLORERS}


def is_seed_entry(name_key: str, name: str = "") -> bool:
    """True if a ranking row is a seeded sample/bot entry (or looks like one)."""
    nk = (name_key or "").strip().lower()
    if nk in SEED_NAME_KEYS:
        return True
    n = (name or "").strip().lower()
    if n in SEED_NAME_KEYS:
        return True
    # anything ending in " bot" (e.g. a robot player) is not a real player
    if n.endswith(" bot") or nk.endswith(" bot"):
        return True
    return False


def is_test_entry(name_key: str, name: str = "") -> bool:
    """True if a ranking row belongs to a test/QA account (never shown publicly)."""
    nk = (name_key or "").strip().lower()
    n = (name or "").strip().lower()
    blob = f"{nk} {n}"
    for marker in ("test", "watchtest", "uniquetester", "sig_in_test", "sa_test", "sb_test", "qa", "dummy"):
        # whole-word-ish match so real names containing the letters aren't caught
        import re as _re
        if _re.search(rf"(^|[\s_\-]){_re.escape(marker)}([\s_\-]|$)", blob):
            return True
    return False


async def seed_leaderboard():
    # Round 150: no longer seed sample/bot entries into the live rankings.
    # (Kept as a no-op so startup doesn't need changes; real players only from now on.)
    return


# ---------------- Online matchmaking (WebSocket) ----------------
waiting: list[dict] = []
rooms: dict[str, dict] = {}
online_users: dict[str, dict] = {}  # key: user_id or guest-uuid -> {ws, name, avatar, country, busy}
# Round 69: presence via plain HTTPS check-in, so the online list/counts work even when
# the live WebSocket upgrade is blocked on a custom domain. key: user_id or guest token.
http_presence: dict[str, dict] = {}  # key -> {name, avatar, country, user_id, last_seen}
HTTP_PRESENCE_TTL = 30  # seconds; clients check in every ~20s


def _prune_http_presence():
    now = datetime.now(timezone.utc).timestamp()
    for k in [k for k, v in http_presence.items() if now - v.get("last_seen", 0) > HTTP_PRESENCE_TTL]:
        http_presence.pop(k, None)


def online_key(me: dict) -> str:
    # Round 150: key guests by their stable browser token (not the socket id) so a guest's own
    # row matches the server's "your_key" in every online list — they can't challenge themselves.
    if me.get("user_id"):
        return me["user_id"]
    tok = (me.get("_raw_token") or "").strip()
    if tok:
        return f"guest-{tok}"
    return f"guest-{id(me['ws'])}"


@api.get("/online/summary")
async def online_summary(request: Request):
    # HTTP fallback so the online box populates on any domain even if the live
    # WebSocket upgrade is blocked. Round 93: WebSocket guests show as their own rows
    # with their random names; HTTPS-only guests stay a grouped count (they can't be
    # challenged without a live connection).
    # Round 150: include "your_key" so the caller can hide/tick-proof their OWN row in
    # every online list (Online now panel, bottom strip, World Match map) without guessing.
    user = await current_user(request)
    _prune_http_presence()
    your_key = None
    if user:
        your_key = user["user_id"]
    else:
        tok = (request.query_params.get("token") or request.cookies.get("sl_guest_token", "")).strip()[:40]
        if tok:
            your_key = f"guest-{tok}"
    # Merge WebSocket connections and recent HTTPS check-ins. De-dupe so one browser never
    # counts twice: signed-in by user_id, guests by their browser token (a guest with a live
    # WebSocket also does an HTTPS check-in — keep only the WebSocket row).
    listed_map: dict[str, dict] = {}
    ws_guest_tokens = set()
    anon = 0
    for k, u in online_users.items():
        if u.get("user_id"):
            listed_map[u["user_id"]] = {"key": k, "name": u["name"], "avatar": u["avatar"], "country": u["country"], "busy": u.get("busy", False), "guest": False}
        else:
            listed_map[k] = {"key": k, "name": u["name"], "avatar": u["avatar"], "country": u["country"], "busy": u.get("busy", False), "guest": True}
            tok = (u.get("_raw_token") or "").strip()
            if tok:
                ws_guest_tokens.add(tok)
    for k, v in http_presence.items():
        if v.get("user_id"):
            if v["user_id"] not in listed_map:
                listed_map[v["user_id"]] = {"key": k, "name": v["name"], "avatar": v["avatar"], "country": v["country"], "busy": v.get("busy", False), "room": bool(v.get("room")), "guest": False}
        else:
            # skip the HTTPS check-in row for a guest who already has a live WebSocket row
            tok = (v.get("_raw_token") or "").strip()
            if tok and tok in ws_guest_tokens:
                continue
            # Round 124: list every guest individually (never collapse into a "+N" count)
            listed_map[k] = {"key": k, "name": v.get("name", "Explorer"), "avatar": v.get("avatar", "🦊"), "country": v.get("country", "🌍"), "busy": v.get("busy", False), "room": bool(v.get("room")), "guest": True}
            anon += 1
    listed = list(listed_map.values())
    signed_count = sum(1 for v in listed if not v.get("guest"))
    countries = []
    for v in listed:
        if v.get("guest"):
            continue
        c = (v.get("country") or "").strip()
        if c and c not in countries:
            countries.append(c)
    out = {"count": len(listed), "signed_count": signed_count, "anon_count": anon, "countries": countries, "users": listed, "your_key": your_key}
    return out


@api.post("/online/checkin")
async def online_checkin(request: Request):
    # Round 69: light HTTPS presence so the online list/counts are right even when the
    # live WebSocket can't connect. Signed-in visitors are recognised by session; guests
    # send a stable anonymous token kept in their browser.
    user = await current_user(request)
    _prune_http_presence()
    now = datetime.now(timezone.utc).timestamp()
    try:
        body = await request.json()
    except Exception:
        body = {}
    if user:
        await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"last_seen": now}})
        # update in place — never clobber room/busy/invite state held on the entry
        entry = http_presence.setdefault(user["user_id"], {"user_id": user["user_id"]})
        entry.update({"name": public_name(user), "avatar": str(user.get("avatar", "🦊"))[:8], "country": str(user.get("country", "🌍"))[:8], "last_seen": now, "_key": user["user_id"]})
        return {"ok": True, "kind": "signed"}
    token = str(body.get("token", "")).strip()[:40]
    if not token:
        return {"ok": False}
    entry = http_presence.setdefault(f"guest-{token}", {"user_id": None})
    # Round 131: a guest can tell us their country flag (kept on their device + sent here)
    guest_country = str(body.get("country", "")).strip()[:8] or entry.get("country", "🌍")
    # Round 150: every guest gets a random name with a matching animal — never plain "Explorer".
    # Persist it per token in the guests collection so it's stable across sessions.
    gdoc = await db.guests.find_one({"token": token}, {"_id": 0, "name": 1, "animal": 1})
    gname = (gdoc or {}).get("name", "")
    ganimal = (gdoc or {}).get("animal", "")
    if not gname or gname == "Explorer" or not ganimal:
        noun, emoji = random.choice(GUEST_ANIMALS)
        gname = f"{random.choice(NAME_ADJECTIVES)} {noun} {random.randint(1, 99)}"
        ganimal = emoji
    entry.update({"name": gname, "avatar": ganimal, "country": guest_country, "last_seen": now, "_raw_token": token, "_key": guest_key(token)})
    # Round 121: keep a minimal guest record for the owner admin (no IP/location beyond the game)
    await db.guests.update_one(
        {"token": token},
        {"$set": {"last_seen": now, "name": gname, "animal": ganimal},
         "$setOnInsert": {"token": token, "first_seen": now, "games_played": 0, "wins": 0, "signed_up": False}},
        upsert=True,
    )
    resp = JSONResponse({"ok": True, "kind": "guest"})
    # first-party cookie so the WebSocket and the HTTPS challenge fallback can see the
    # same guest token — this is what lets a guest receive challenge invites by polling
    resp.set_cookie("sl_guest_token", token, max_age=60 * 60 * 24 * 365, samesite="lax")
    return resp


async def push_online_list():
    # Round 93: EVERY live visitor shows as their own row — signed-in players with their
    # chosen name, anonymous guests with a random friendly name (safe, nothing personal).
    listed = [{"key": k, "name": u["name"], "avatar": u["avatar"], "country": u["country"], "busy": u.get("busy", False), "guest": not u.get("user_id")}
              for k, u in online_users.items()]
    signed_count = sum(1 for u in online_users.values() if u.get("user_id"))
    anon = len(online_users) - signed_count
    total = len(online_users)
    # Round 66: flags of the countries signed-in players are online from (no names — safe to share).
    countries = []
    for u in online_users.values():
        if u.get("user_id"):
            c = (u.get("country") or "").strip()
            if c and c not in countries:
                countries.append(c)
    for u in list(online_users.values()):
        try:
            # Round 71: chosen player names are shown to EVERYONE (replaces Round 65).
            # Only chosen names + avatar + flag are shared — never emails or real profile names.
            payload = {"type": "online_list", "count": total, "signed_count": signed_count, "anon_count": anon, "countries": countries, "users": listed}
            await u["ws"].send_json(payload)
        except Exception:
            pass


# ---------------- Flag Passport ----------------
@api.get("/passport")
async def get_passport(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    doc = await db.passports.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {
        "stamps": doc.get("stamps", []) if doc else [],
        "home_country": user.get("country", "🌍"),
    }


async def add_passport_stamp(user_id: Optional[str], country: str, date: datetime) -> bool:
    if not user_id or not country or country == "🌍":
        return False
    existing = await db.passports.find_one({"user_id": user_id, "stamps.country": country}, {"_id": 0})
    if existing:
        return False
    await db.passports.update_one(
        {"user_id": user_id},
        {
            "$addToSet": {"stamps": {"country": country, "first_played": date.isoformat()[:10]}},
            "$setOnInsert": {"user_id": user_id},
        },
        upsert=True,
    )
    return True


async def stamp_pair(a: dict, b: dict) -> None:
    now = datetime.now(timezone.utc)
    if a.get("user_id") and b.get("user_id"):
        await add_known_friends(a["user_id"], b["user_id"])
    for player, other in ((a, b), (b, a)):
        if not player.get("user_id"):
            continue
        try:
            is_new = await add_passport_stamp(player["user_id"], other["country"], now)
            if is_new:
                await player["ws"].send_json({"type": "stamp_earned", "country": other["country"], "from_player": other["name"]})
        except Exception:
            pass


def online_has_different_country(my_country: str, exclude_ws=None) -> bool:
    for u in online_users.values():
        if exclude_ws is not None and u["ws"] is exclude_ws:
            continue
        if u.get("busy") or u.get("room") or u.get("pending_invite"):
            continue
        c = u.get("country", "🌍")
        if c and c != "🌍" and c != my_country:
            return True
    return False


async def current_user_ws(ws: WebSocket) -> Optional[dict]:
    token = ws.cookies.get("session_token")
    if not token:
        return None
    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        return None
    return await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})


CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


def friend_code_of(user_id: str) -> str:
    import hashlib
    digest = hashlib.sha256(user_id.encode()).digest()
    return "".join(CODE_CHARS[digest[i] % len(CODE_CHARS)] for i in range(6))


@api.get("/friends/my-code")
async def my_friend_code(request: Request):
    user = await current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in")
    return {"code": friend_code_of(user["user_id"])}


FEED_TYPES = {"update", "reset_applied", "rematch_start", "player_joined", "opponent_left"}


async def broadcast(room: dict, msg: dict):
    # record state-bearing messages on the room feed so HTTP players/spectators can poll
    if msg.get("type") in FEED_TYPES:
        room["seq"] = room.get("seq", 0) + 1
        msg["seq"] = room["seq"]
        feed = room.setdefault("feed", deque(maxlen=60))
        feed.append(dict(msg))
    for s in list(room["sockets"]):
        try:
            await s.send_json(msg)
        except Exception:
            pass
    for spec in list(room.get("spectators", [])):
        try:
            await spec["ws"].send_json(msg)
        except Exception:
            pass


def seat_index(room: dict, ws=None, ident: Optional[str] = None) -> Optional[int]:
    for i, seat in enumerate(room.get("seats", [])):
        if ws is not None and seat.get("ws") is ws:
            return i
        if ident is not None and seat.get("ident") == ident:
            return i
    return None


def _reattach_seat(ws, me: dict):
    # A player with a live socket holds their seat by socket (not by poll). If they have a
    # room seat, point it at this socket and clear any false gone/last_poll state — so a
    # later drop only starts the grace period, not an instant "left".
    room = rooms.get(me.get("room") or "")
    if not room:
        return
    ident = online_key(me)
    idx = seat_index(room, ident=ident)
    if idx is not None:
        seat = room["seats"][idx]
        seat["ws"] = ws
        seat["last_poll"] = datetime.now(timezone.utc).timestamp()
        if seat.get("gone_at"):
            seat["gone_at"] = None
        if ws not in room.get("sockets", []):
            room["sockets"].append(ws)


def guest_key(token: str) -> str:
    # Round 153 fix: ONE guest key everywhere. The frontend knows the guest by
    # "guest-<raw token>" (its localStorage token), so every server path — WebSocket
    # rows, HTTPS check-in rows, challenge seats, admin lookups — must use the same
    # key or the guest appears as a stranger to themselves (self-challenge bug).
    return f"guest-{(token or '').strip()[:40]}"


LEFT_GRACE_SECONDS = 25  # brief connection drops (the slower backup connection) get this long


def _seat_player_online(ident: str) -> bool:
    # Is this player currently connected by WebSocket (any live socket for their key)?
    # A seat's own `ws` reference can go stale when the player reconnects (the new socket
    # isn't always re-pointed), so check the authoritative online map too.
    entry = online_users.get(ident)
    return bool(entry and entry.get("ws") is not None)


def active_human_seats(room: dict) -> list[int]:
    # a seat counts as still-in-the-game if it isn't marked gone AND (it has a live socket
    # — its own ref OR its player is online by WS — OR its HTTP poll heartbeat is fresh
    # within the grace window). Robots never occupy seats.
    now = datetime.now(timezone.utc).timestamp()
    active = []
    for i, seat in enumerate(room.get("seats", [])):
        if seat.get("gone_at"):
            continue
        if seat.get("ws") is not None or _seat_player_online(seat.get("ident", "")):
            active.append(i)
        elif now - seat.get("last_poll", 0) <= LEFT_GRACE_SECONDS:
            active.append(i)
    return active


async def maybe_end_game_when_empty(room: dict):
    # Round 128: if everyone else has left (past the grace period) and only one human is
    # left, end the game for that player. Fair play: this is never a win. Broadcasts
    # opponent_left so the remaining player (and any watchers) see the kind end note.
    if room.get("over"):
        return
    seats = room.get("seats", [])
    if len(seats) < 2:
        return
    # any seat been gone long enough to count as truly left?
    now = datetime.now(timezone.utc).timestamp()
    truly_gone = [s for s in seats if s.get("gone_at") and now - s["gone_at"] >= LEFT_GRACE_SECONDS]
    # a seat with no live socket (its own ref AND its player offline) and a stale heartbeat
    # is also truly gone (HTTP backup dropped)
    for s in seats:
        if s.get("gone_at"):
            continue
        if s.get("ws") is None and not _seat_player_online(s.get("ident", "")) and now - s.get("last_poll", 0) >= LEFT_GRACE_SECONDS:
            s["gone_at"] = now
            truly_gone.append(s)
    if not truly_gone:
        return
    if len(active_human_seats(room)) == 1:
        room["over"] = True
        room["ended_empty"] = True  # fair play: no win, no coins, no ranking
        await broadcast(room, {"type": "opponent_left", "room": public_room(room)})
        await push_live_games()
        # Round 170: recent-games table shows "🌅 players left" instead of a winner
        asyncio.create_task(_log_finished_game(
            mode="online" if len(seats) <= 2 else "group", theme=room["theme"],
            players=[{"name": p["name"], "avatar": p["avatar"], "country": p["country"]} for p in room.get("players", [])],
            winner_name=None, winner_avatar=None, winner_country=None, winner_uid=None,
            rolls=sum(p.get("rolls", 0) for p in room.get("players", [])), ended="left",
        ))


NO_ROLL_SECONDS = 30  # Round 166: online games with no roll for 30s end with a KA-BOOM


async def _log_finished_game(*, mode, theme, players, winner_name, winner_avatar, winner_country, winner_uid, rolls, ended):
    # Round 169/170: append a finished game to the public recent-games log. Only games with
    # at least one signed-in player are stored; test accounts are filtered at read time.
    if not winner_uid and ended == "win":
        return  # wins always have a winner uid (online rooms are signed-in only)
    has_signed = any(db is not None for _ in [0])  # rooms are signed-in only anyway
    doc = {
        "mode": mode, "theme": theme, "players": players,
        "winner_name": winner_name, "winner_avatar": winner_avatar, "winner_country": winner_country,
        "winner_uid": winner_uid, "rolls": rolls, "ended": ended,
        "ts": datetime.now(timezone.utc),
    }
    await db.finished_games.insert_one(doc)


@api.get("/finished/latest-winners")
async def latest_winners():
    # Round 169: the 3 most recent counted wins by signed-in players (robot + online),
    # test accounts hidden, name privacy rules.
    docs = await db.finished_games.find({"ended": "win", "winner_uid": {"$ne": None}}, {"_id": 0}).sort("ts", -1).to_list(30)
    out = []
    for d in docs:
        u = await db.users.find_one({"user_id": d["winner_uid"]}, {"_id": 0})
        if u and is_test_account(u):
            continue
        name = public_name(u) if u else d.get("winner_name", "Explorer")
        out.append({
            "name": name, "avatar": (u.get("avatar") if u and u.get("avatar") else d.get("winner_avatar")),
            "country": (u.get("country") if u and u.get("country") else d.get("winner_country")),
            "theme": d.get("theme"), "mode": d.get("mode"), "ts": d["ts"].isoformat() if hasattr(d.get("ts"), "isoformat") else d.get("ts"),
        })
        if len(out) >= 3:
            break
    return {"winners": out}


@api.get("/finished/recent")
async def recent_games():
    # Round 170: the 10 most recently finished games (at least one signed-in player),
    # signed-in names only (guests as "Guest"), test accounts hidden.
    docs = await db.finished_games.find({}, {"_id": 0}).sort("ts", -1).to_list(40)
    out = []
    for d in docs:
        if d.get("winner_uid"):
            u = await db.users.find_one({"user_id": d["winner_uid"]}, {"_id": 0})
            if u and is_test_account(u):
                continue
        players = []
        for p in d.get("players", []):
            if str(p.get("avatar", "")).startswith("http"):
                av = "🧭"
            else:
                av = p.get("avatar", "🦊")
            players.append({"name": p.get("name", "Explorer"), "avatar": av, "country": p.get("country", "🌍"), "isBot": False})
        out.append({
            "mode": d.get("mode"), "theme": d.get("theme"), "players": players,
            "winner_name": d.get("winner_name"), "winner_avatar": d.get("winner_avatar"),
            "rolls": d.get("rolls"), "ended": d.get("ended"),
            "ts": d["ts"].isoformat() if hasattr(d.get("ts"), "isoformat") else d.get("ts"),
        })
        if len(out) >= 10:
            break
    return {"games": out}


async def maybe_end_game_no_roll(room: dict):
    # Round 166: if nobody has rolled (any interaction) for NO_ROLL_SECONDS in an online
    # room, end the game for everyone with a big friendly explosion. Counts as no win,
    # no coins (fair play). Coordinated with the empty-game ending: only fires when the
    # room isn't already over/ended-empty, and a fresh interaction resets the clock.
    if room.get("over") or room.get("ended_empty") or room.get("ended_no_roll"):
        return
    if not room.get("players"):
        return
    # robot-only rooms (robots roll instantly) never apply; online rooms always have human seats
    if not room.get("seats"):
        return
    idle = datetime.now(timezone.utc).timestamp() - room.get("last_interaction", 0)
    if idle < NO_ROLL_SECONDS:
        return
    room["over"] = True
    room["ended_no_roll"] = True  # fair play: no win, no coins, no ranking
    await broadcast(room, {"type": "game_no_roll", "room": public_room(room), "seconds": NO_ROLL_SECONDS})
    await push_live_games()


async def end_game_empty_sweeper():
    # periodically re-check rooms in case a heartbeat quietly expired with no new traffic
    while True:
        await asyncio.sleep(2)
        for room in list(rooms.values()):
            try:
                await maybe_end_game_when_empty(room)
                await maybe_end_game_no_roll(room)
            except Exception:
                pass


def entry_ident(entry: dict, fallback_key: Optional[str] = None) -> Optional[str]:
    if entry.get("user_id"):
        return entry["user_id"]
    return fallback_key


def public_room(room: dict) -> dict:
    return {
        "id": room["id"], "theme": room["theme"], "players": room["players"],
        "turn": room["turn"], "over": room["over"],
        "winner": room.get("winner"), "board_size": room.get("board_size", DEFAULT_BOARD_SIZE),
        "seq": room.get("seq", 0),
        "last_interaction": room.get("last_interaction"),  # Round 166: no-roll countdown
        "ended_no_roll": room.get("ended_no_roll", False),
    }


async def cancel_my_invite(me: dict):
    # Round 164: the sender cancels their own outstanding invite. Clears the target's
    # incoming invite, tells both sides kindly, and frees the sender to invite again.
    pending = me.get("pending_invite")
    if not pending:
        return
    target_key = pending.get("to")
    me["pending_invite"] = None
    me["busy"] = False
    my_key = online_key(me)
    # mark any stored invites from me to this target as cancelled
    await db.invites.update_many({"from_key": my_key, "to_key": target_key, "status": "pending"}, {"$set": {"status": "cancelled"}})
    target = online_users.get(target_key) or http_presence.get(target_key)
    if target and target.get("incoming_invite", {}).get("from") == my_key:
        target["incoming_invite"] = None
        target["http_cancelled"] = me.get("name", "An explorer")
        if target.get("ws"):
            try:
                await target["ws"].send_json({"type": "challenge_cancelled", "by": me.get("name", "An explorer")})
            except Exception:
                pass
    if me.get("ws"):
        try:
            await me["ws"].send_json({"type": "challenge_cancelled", "self": True})
        except Exception:
            pass
    await push_online_list()


async def expire_invite(challenger_key: str, target_key: str):
    await asyncio.sleep(30)
    challenger = online_users.get(challenger_key)
    if not challenger:
        return
    pending = challenger.get("pending_invite")
    if not pending or pending.get("to") != target_key or challenger.get("room"):
        return
    challenger["pending_invite"] = None
    challenger["busy"] = False
    target = online_users.get(target_key) or http_presence.get(target_key)
    if target and target.get("incoming_invite", {}).get("from") == challenger_key:
        target["incoming_invite"] = None
        target["http_expired"] = True
        if target.get("ws"):
            try:
                await target["ws"].send_json({"type": "challenge_expired", "from": challenger.get("name", "Explorer")})
            except Exception:
                pass
    challenger["http_expired"] = True
    if challenger.get("ws"):
        try:
            await challenger["ws"].send_json({"type": "challenge_expired", "to": target.get("name", "Explorer") if target else "Explorer"})
        except Exception:
            pass
    await push_online_list()


def make_room(a: dict, b: dict) -> dict:
    return make_room_many([a, b])


async def do_room_roll(room: dict, idx: int) -> dict:
    # Shared roll logic for the WebSocket path and the HTTPS game fallback. Rolls,
    # applies the result, handles win/rewards/history, broadcasts to any live sockets,
    # and returns the update payload (also stored so HTTP players can poll it).
    roll = random.randint(1, 6)
    result = apply_roll(room["players"], idx, roll, room["theme"], room.get("board_size", DEFAULT_BOARD_SIZE))
    room["turn"] = result["next"]
    room["last_interaction"] = datetime.now(timezone.utc).timestamp()  # Round 166
    if any(e.get("type") == "reset_pending" for e in result["events"]):
        room["pending_twister"] = idx
    if result["winner"]:
        room["over"] = True
        room["winner"] = idx
        w = room["players"][idx]
        room_players = [{"name": p["name"], "avatar": p["avatar"], "country": p["country"], "pos": p["pos"]} for p in room["players"]]
        winner_uid = room.get("members", [{}])[idx].get("user_id") if idx < len(room.get("members", [])) else None
        if winner_uid:
            asyncio.create_task(grant_snake_gift(winner_uid, random.choice(list(SNAKE_SPECIES_GIFT_META.keys())), "win"))
            asyncio.create_task(db.reward_stats.update_one(
                {"user_id": winner_uid},
                {"$inc": {"coins": 100, "coins_earned": 100}, "$setOnInsert": {"user_id": winner_uid}},  # Round 134: every win pays 100 coins
                upsert=True,
            ))
        else:
            # Round 94: a signed-out online winner earns coins under their browser token
            winner_me = next((u for u in online_users.values() if u.get("room") == room["id"] and u["name"] == w["name"] and not u.get("user_id")), None)
            if winner_me and winner_me.get("ws"):
                gc = await award_guest_coins(winner_me["ws"], winner_me, "online")
                if gc > 0:
                    try:
                        await winner_me["ws"].send_json({"type": "guest_coins", "coins": gc})
                    except Exception:
                        pass
        for i, m in enumerate(room.get("members", [])):
            if m.get("user_id"):
                won = i == idx
                asyncio.create_task(db.game_history.insert_one({
                    "user_id": m["user_id"], "theme": room["theme"], "mode": "online",
                    "result": "win" if won else "loss", "won": won,
                    "rolls": room["players"][i]["rolls"], "players": room_players, "ts": datetime.now(timezone.utc),
                }))
        asyncio.create_task(record_win(WinRecord(name=w["name"], avatar=w["avatar"], country=w["country"], theme=room["theme"], rolls=w["rolls"])))
        # Round 169/170: public finished-games log (winner + recent games tables)
        asyncio.create_task(_log_finished_game(
            mode="online" if len(room.get("seats", [])) <= 2 else "group", theme=room["theme"],
            players=room_players, winner_name=w["name"], winner_avatar=w["avatar"],
            winner_country=w["country"], winner_uid=winner_uid, rolls=room["players"][idx]["rolls"],
            ended="win",
        ))
    payload = {
        "type": "update", "roll": roll, "roller": idx, "path": result["path"],
        "events": result["events"], "room": public_room(room),
    }
    await broadcast(room, payload)
    if room["over"]:
        await push_live_games()
    return payload


def make_room_many(members: list) -> dict:
    room_id = uuid.uuid4().hex[:10]
    board_size = members[0].get("board_size", DEFAULT_BOARD_SIZE)
    if board_size not in BOARD_SIZES:
        board_size = DEFAULT_BOARD_SIZE
    # seats are index-aligned with players and are the single source of truth for
    # turn checks and member counting — sockets is only for fan-out
    seats = []
    for m in members:
        if m.get("user_id"):
            ident = m["user_id"]
        elif m.get("_raw_token"):
            ident = guest_key(m["_raw_token"])
        elif m.get("ws") is not None:
            ident = guest_key(m["ws"].cookies.get("sl_guest_token", ""))
        else:
            ident = m.get("_key") or m.get("ident")
        seats.append({"ident": ident, "ws": m.get("ws"), "last_poll": datetime.now(timezone.utc).timestamp()})
    room = {
        "id": room_id,
        "members": [{"user_id": m.get("user_id")} for m in members],
        "theme": members[0].get("theme", "egypt"),
        "board_size": board_size,
        "sockets": [m["ws"] for m in members if m.get("ws") is not None],
        "seats": seats,
        "feed": deque(maxlen=60),
        "seq": 0,
        "spectators": [],
        "http_spectators": {},
        "players": [
            {"name": m["name"], "avatar": m["avatar"], "country": m["country"], "pos": 0, "shield": False, "frozen": False, "rolls": 0}
            for m in members
        ],
        "turn": 0, "over": False,
        "last_interaction": datetime.now(timezone.utc).timestamp(),  # Round 166: no-roll clock
    }
    rooms[room_id] = room
    for m in members:
        m["room"] = room_id
        m["busy"] = True
        # Round 121: count a game played on the guest record
        if not m.get("user_id"):
            token = m.get("_raw_token") or (m.get("ws").cookies.get("sl_guest_token", "") if m.get("ws") else "")
            token = (token or "").strip()[:40]
            if token:
                asyncio.ensure_future(db.guests.update_one({"token": token}, {"$inc": {"games_played": 1}}))
    return room


async def push_live_games():
    games = []
    for r in rooms.values():
        if r["over"]:
            continue
        games.append({
            "room_id": r["id"],
            "theme": r["theme"],
            "players": [{"name": p["name"], "avatar": p["avatar"], "country": p["country"], "pos": p["pos"]} for p in r["players"]],
            "spectators": len(r.get("spectators", [])),
        })
    for u in list(online_users.values()):
        try:
            await u["ws"].send_json({"type": "live_games", "games": games})
        except Exception:
            pass


@app.websocket("/api/ws")
async def game_ws(ws: WebSocket):
    await ws.accept()
    # Round 95: each guest gets a random cartoon animal avatar matching their name noun,
    # so the Online now list is easy to tell apart (instead of every guest being 🦊).
    guest_noun, guest_animal = random.choice(GUEST_ANIMALS)
    me: dict = {"ws": ws, "name": f"{random.choice(NAME_ADJECTIVES)} {guest_noun} {random.randint(1, 99)}", "avatar": guest_animal, "country": "🌍", "theme": "egypt", "room": None, "user_id": None, "busy": False, "_raw_token": ws.cookies.get("sl_guest_token", "").strip()[:40]}
    my_online_key: Optional[str] = None
    try:
        while True:
            msg = await ws.receive_json()
            mtype = msg.get("type")
            if mtype == "hello":
                user = await current_user_ws(ws)
                # Round 131: a guest's chosen country flag arrives in the hello message
                if not user and msg.get("country"):
                    me["country"] = str(msg.get("country"))[:8]
                # Round 153 fix: the browser's localStorage guest token can arrive AFTER
                # the socket opened (cookie set on the first HTTPS check-in). Accept it in
                # hello so this guest's online key matches the frontend's own key from
                # the very first online list — they never see a challengeable self-row.
                if not user:
                    tok = str(msg.get("token", "")).strip()[:40]
                    if tok:
                        me["_raw_token"] = tok
                if user:
                    me["user_id"] = user["user_id"]
                    me["name"] = public_name(user)
                    if user.get("avatar"):
                        me["avatar"] = str(user["avatar"])[:8]
                    if user.get("country"):
                        me["country"] = str(user["country"])[:8]
                    class_code = str(msg.get("class_code", "")).strip().upper()[:6]
                    if class_code:
                        doc = await db.class_codes.find_one({"code": class_code, "active": True}, {"_id": 0})
                        if doc:
                            await db.class_memberships.update_one(
                                {"code": class_code, "user_id": user["user_id"]},
                                {"$set": {"code": class_code, "user_id": user["user_id"], "joined_at": datetime.now(timezone.utc)}},
                                upsert=True,
                            )
                            await ws.send_json({"type": "class_joined", "code": class_code, "class_name": doc["class_name"]})
                if user and me.get("user_id") and not me.get("coins_merged"):
                    me["coins_merged"] = True
                    merged = await merge_guest_coins(me["user_id"], ws.cookies.get("sl_guest_token", ""))
                    if merged > 0:
                        try:
                            await ws.send_json({"type": "coins_merged", "coins": merged})
                        except Exception:
                            pass
                if not my_online_key:
                    my_online_key = online_key(me)
                    online_users[my_online_key] = me
                    _reattach_seat(ws, me)  # a reconnecting player reclaims their seat
                    await push_online_list()
                    await push_live_games()
                    if not me.get("user_id"):
                        # Round 96: tell each guest their own random name + animal.
                        # Round 153: also tell them their authoritative online key — the
                        # frontend uses it instantly to hide their own challenge row,
                        # without waiting for the /online/summary poll.
                        try:
                            await ws.send_json({"type": "you_are", "name": me["name"], "avatar": me["avatar"], "your_key": my_online_key})
                        except Exception:
                            pass
                        # Round 121: record the guest's WS-assigned name + animal
                        token = ws.cookies.get("sl_guest_token", "").strip()[:40]
                        if token:
                            await db.guests.update_one(
                                {"token": token},
                                {"$set": {"name": me["name"], "animal": me["avatar"], "last_seen": datetime.now(timezone.utc)},
                                 "$setOnInsert": {"token": token, "first_seen": datetime.now(timezone.utc), "games_played": 0, "wins": 0, "signed_up": False}},
                                upsert=True,
                            )
            elif mtype == "find":
                if not me.get("user_id"):  # Round 159/160: online games are signed-in only
                    await ws.send_json({"type": "challenge_error", "reason": "Sign in to play the world"})
                    continue
                # a (re)connected player with a live socket must be re-attached to any seat
                # they hold in an active room — otherwise a later drop marks them falsely left
                _reattach_seat(ws, me)
                me.update({k: str(msg.get(k, me[k]))[:40] for k in ("name", "avatar", "country", "theme")})
                try:
                    me["board_size"] = int(msg.get("board_size", DEFAULT_BOARD_SIZE))
                except (TypeError, ValueError):
                    me["board_size"] = DEFAULT_BOARD_SIZE
                if me["board_size"] not in BOARD_SIZES:
                    me["board_size"] = DEFAULT_BOARD_SIZE
                partner = next((w for w in waiting if w["ws"] is not ws and w.get("board_size", DEFAULT_BOARD_SIZE) == me["board_size"] and w["ws"].client_state.name == "CONNECTED"), None)
                if partner:
                    waiting.remove(partner)
                    room = make_room(partner, me)
                    await push_online_list()
                    await push_live_games()
                    await room["sockets"][0].send_json({"type": "matched", "you": 0, "room": public_room(room)})
                    await ws.send_json({"type": "matched", "you": 1, "room": public_room(room)})
                    asyncio.create_task(stamp_pair(partner, me))
                else:
                    me["room"] = None
                    waiting.append(me)
                    await ws.send_json({"type": "searching"})
            elif mtype == "find_new_friend":
                if not me.get("user_id"):  # Round 159/160
                    await ws.send_json({"type": "challenge_error", "reason": "Sign in to play the world"})
                    continue
                me.update({k: str(msg.get(k, me[k]))[:40] for k in ("name", "avatar", "country", "theme")})
                try:
                    me["board_size"] = int(msg.get("board_size", DEFAULT_BOARD_SIZE))
                except (TypeError, ValueError):
                    me["board_size"] = DEFAULT_BOARD_SIZE
                if me["board_size"] not in BOARD_SIZES:
                    me["board_size"] = DEFAULT_BOARD_SIZE
                my_country = me["country"]
                partner = next((
                    w for w in waiting
                    if w.get("nf") and w.get("board_size", DEFAULT_BOARD_SIZE) == me["board_size"] and w["ws"].client_state.name == "CONNECTED"
                    and w.get("country", "🌍") not in ("🌍", my_country)
                ), None)
                if not partner:
                    partner = next((
                        u for u in online_users.values()
                        if u["ws"] is not ws and not u.get("busy") and not u.get("room") and not u.get("pending_invite")
                        and u.get("country", "🌍") not in ("🌍", my_country)
                    ), None)
                    if partner:
                        me["busy"] = True
                        me["pending_invite"] = {"to": online_key(partner), "expires": asyncio.get_event_loop().time() + 30}
                        partner["incoming_invite"] = {"from": online_key(me)}
                        asyncio.create_task(expire_invite(online_key(me), online_key(partner)))
                        await push_online_list()
                        await partner["ws"].send_json({
                            "type": "challenge_invite",
                            "from": {"key": online_key(me), "name": me["name"], "avatar": me["avatar"], "country": me["country"], "theme": me["theme"], "new_friend": True},
                        })
                        await ws.send_json({"type": "challenge_sent", "to": partner["name"], "new_friend": True})
                        continue
                if partner and partner in waiting:
                    waiting.remove(partner)
                    partner["nf"] = False
                    room = make_room(partner, me)
                    await push_online_list()
                    await push_live_games()
                    await room["sockets"][0].send_json({"type": "matched", "you": 0, "room": public_room(room), "new_friend": True})
                    await ws.send_json({"type": "matched", "you": 1, "room": public_room(room), "new_friend": True})
                    asyncio.create_task(stamp_pair(partner, me))
                else:
                    me["room"] = None
                    me["nf"] = True
                    waiting.append(me)
                    await ws.send_json({"type": "searching_new_friend"})
            elif mtype == "cancel_new_friend":
                if me in waiting:
                    waiting.remove(me)
                me["nf"] = False
            elif mtype == "challenge":
                if not me.get("user_id"):  # Round 159/160: guests can't challenge
                    await ws.send_json({"type": "challenge_error", "reason": "Sign in to play the world"})
                    continue
                # Round 164: one outstanding invite at a time
                if me.get("pending_invite"):
                    await ws.send_json({"type": "challenge_error", "reason": "Waiting for your invite to be answered…", "code": "outstanding_invite"})
                    continue
                raw_targets = msg.get("targets")
                if isinstance(raw_targets, list) and raw_targets:
                    target_keys = [str(t) for t in raw_targets][:4]
                else:
                    target_keys = [str(msg.get("target", ""))]
                targets = []
                skipped = 0
                http_targets = []  # HTTP-only guests (no live socket) — invite goes via their inbox poll
                for tk in target_keys:
                    cand = online_users.get(tk)
                    if not cand:
                        # Round 129: a map pick may be an HTTP-only guest (no live socket) —
                        # find them in http_presence so the invite still reaches them
                        _prune_http_presence()
                        hc = http_presence.get(tk)
                        if hc and not hc.get("busy") and not hc.get("room"):
                            http_targets.append((tk, hc))
                            continue
                    if not cand or cand["ws"] is ws or cand.get("busy") or cand.get("room"):
                        skipped += 1
                        # Round 129: gently tell a busy player they were asked (no interruption)
                        if cand and cand["ws"] is not ws and (cand.get("busy") or cand.get("room")):
                            cand["asked_while_busy"] = {"by": me.get("name", "An explorer"), "by_key": online_key(me), "ts": datetime.now(timezone.utc).timestamp()}
                            try:
                                await cand["ws"].send_json({"type": "asked_while_busy", "by": me.get("name", "An explorer"), "by_key": online_key(me)})
                            except Exception:
                                pass
                        continue
                    targets.append(cand)
                if not targets and not http_targets:
                    await ws.send_json({"type": "challenge_error", "reason": "That explorer is busy right now!"})
                    continue
                me.update({k: str(msg.get(k, me[k]))[:40] for k in ("name", "avatar", "country", "theme")})
                try:
                    me["board_size"] = int(msg.get("board_size", DEFAULT_BOARD_SIZE))
                except (TypeError, ValueError):
                    me["board_size"] = DEFAULT_BOARD_SIZE
                if me["board_size"] not in BOARD_SIZES:
                    me["board_size"] = DEFAULT_BOARD_SIZE
                me["busy"] = True
                invited = []
                for target in targets:
                    me["pending_invite"] = {"to": online_key(target), "expires": asyncio.get_event_loop().time() + 30}
                    invite_id = uuid.uuid4().hex[:16]
                    target["incoming_invite"] = {"from": online_key(me), "invite_id": invite_id}
                    await store_invite(invite_id, online_key(me), online_key(target), me["theme"], me.get("board_size", DEFAULT_BOARD_SIZE))
                    asyncio.create_task(expire_invite(online_key(me), online_key(target)))
                    invited.append(target["name"])
                    await target["ws"].send_json({
                        "type": "challenge_invite",
                        "from": {"key": online_key(me), "invite_id": invite_id, "name": me["name"], "avatar": me["avatar"], "country": me["country"], "theme": me["theme"]},
                    })
                # HTTP-only guests: no live socket — store the invite and mark incoming_invite on
                # their http_presence entry; their inbox poll (every ~2.5s) picks it up
                for tk, hc in http_targets:
                    invite_id = uuid.uuid4().hex[:16]
                    hc["incoming_invite"] = {"from": online_key(me), "invite_id": invite_id}
                    await store_invite(invite_id, online_key(me), tk, me["theme"], me.get("board_size", DEFAULT_BOARD_SIZE))
                    asyncio.create_task(expire_invite(online_key(me), tk))
                    invited.append(hc.get("name", "Explorer"))
                await push_online_list()
                await ws.send_json({
                    "type": "challenge_sent",
                    "to": (targets[0]["name"] if targets else http_targets[0][1].get("name", "Explorer")) if (len(targets) + len(http_targets)) == 1 else f"{len(targets) + len(http_targets)} explorers ({', '.join(invited)})",
                })
                if skipped:
                    await ws.send_json({"type": "challenge_error", "reason": f"{skipped} explorer(s) were busy — invite went to the rest!"})
            elif mtype == "challenge_accept":
                if not me.get("user_id"):  # Round 159/160: guests can't accept
                    await ws.send_json({"type": "challenge_error", "reason": "Sign in to play the world"})
                    continue
                from_key = str(msg.get("from_key", ""))
                challenger = online_users.get(from_key) or http_presence.get(from_key)
                if not challenger:
                    await ws.send_json({"type": "challenge_error", "reason": "That invite has gone."})
                    continue
                if me.get("room"):
                    continue
                # consume the persisted invite exactly once (idempotent vs double-fire)
                consumed = await consume_invite(str(msg.get("invite_id", ""))[:24] or None, from_key, online_key(me))
                if not consumed:
                    await ws.send_json({"type": "challenge_error", "reason": "That invite has gone."})
                    continue
                challenger["pending_invite"] = None
                me["incoming_invite"] = None
                me.update({k: str(msg.get(k, me[k]))[:40] for k in ("name", "avatar", "country")})
                if challenger.get("room") and challenger["room"] in rooms:
                    # join the challenger's already-started group game (one seat reserved)
                    room = rooms[challenger["room"]]
                    if room["over"] or len(room["players"]) >= 10:
                        continue
                    me.update({k: str(msg.get(k, me[k]))[:40] for k in ("name", "avatar", "country")})
                    room["players"].append({"name": me["name"], "avatar": me["avatar"], "country": me["country"], "pos": 0, "shield": False, "frozen": False, "rolls": 0})
                    room["sockets"].append(ws)
                    room.setdefault("members", []).append({"user_id": me.get("user_id")})
                    me["room"] = room["id"]
                    me["busy"] = True
                    you_idx = len(room["sockets"]) - 1
                    await push_online_list()
                    await push_live_games()
                    await ws.send_json({"type": "matched", "you": you_idx, "room": public_room(room), "via": "challenge"})
                    for i, s in enumerate(room["sockets"][:-1]):
                        try:
                            await s.send_json({"type": "player_joined", "room": public_room(room)})
                        except Exception:
                            pass
                else:
                    room = make_room(challenger, me)
                    await push_online_list()
                    await push_live_games()
                    matched_payload = {"type": "matched", "you": 0, "room": public_room(room), "via": "challenge"}
                    if challenger.get("ws"):
                        try:
                            await challenger["ws"].send_json(matched_payload)
                        except Exception:
                            pass
                    else:
                        # HTTP challenger: queue the match for their next inbox poll
                        challenger["http_matched"] = {"you": 0, "room": public_room(room)}
                    await ws.send_json({"type": "matched", "you": 1, "room": public_room(room), "via": "challenge"})
                asyncio.create_task(stamp_pair(challenger, me))
            elif mtype == "challenge_decline":
                challenger = online_users.get(str(msg.get("from_key", ""))) or http_presence.get(str(msg.get("from_key", "")))
                if challenger:
                    challenger["busy"] = False
                    challenger["pending_invite"] = None
                    me["incoming_invite"] = None
                    if challenger.get("ws"):
                        try:
                            await challenger["ws"].send_json({"type": "challenge_declined", "by": me["name"]})
                        except Exception:
                            pass
                    else:
                        challenger["http_declined"] = me["name"]
                    await push_online_list()
            elif mtype == "find_friend":
                code = str(msg.get("code", "")).strip().upper()[:6]
                target = None
                if code:
                    for key, cand in online_users.items():
                        uid = cand.get("user_id")
                        if uid and friend_code_of(uid) == code:
                            target = cand
                            break
                if target and target["ws"] is not ws and not target.get("busy"):
                    if me.get("user_id") and target.get("user_id"):
                        await add_known_friends(me["user_id"], target["user_id"])
                    await ws.send_json({"type": "friend_found", "key": online_key(target), "name": target["name"], "avatar": target["avatar"], "country": target["country"]})
                else:
                    await ws.send_json({"type": "friend_not_found"})
            elif mtype == "spectate":
                room = rooms.get(str(msg.get("room_id", "")))
                if not room or room["over"]:
                    await ws.send_json({"type": "spectate_error", "reason": "That game has ended!"})
                    continue
                if ws in room["sockets"]:
                    continue
                me["spectating"] = room["id"]
                room.setdefault("spectators", []).append(me)
                await ws.send_json({"type": "spectating", "room": public_room(room), "spectator_count": len(room["spectators"])})
                await broadcast(room, {"type": "spectator_count", "count": len(room["spectators"])})
                await push_live_games()
            elif mtype == "stop_spectate":
                room = rooms.get(me.get("spectating") or "")
                if room and me in room.get("spectators", []):
                    room["spectators"].remove(me)
                    me["spectating"] = None
                    await broadcast(room, {"type": "spectator_count", "count": len(room["spectators"])})
                    await push_live_games()
            elif mtype == "cheer":
                room = rooms.get(me.get("spectating") or "")
                if room:
                    emoji = str(msg.get("emoji", ""))[:8]
                    if emoji:
                        await broadcast(room, {"type": "cheer", "emoji": emoji, "from": me.get("name", "Explorer")})
            elif mtype == "cancel":
                if me in waiting:
                    waiting.remove(me)
                me["nf"] = False
            elif mtype == "challenge_cancel":
                # Round 164: the sender cancels their own outstanding invite — ends it for
                # everyone straight away, and the sender can invite again immediately.
                await cancel_my_invite(me)
            elif mtype == "interact":
                # Round 166: a tap/shake on the board counts as interaction too — resets the
                # no-roll clock even when it isn't this player's turn to roll.
                _room = rooms.get(me.get("room") or "")
                if _room:
                    _room["last_interaction"] = datetime.now(timezone.utc).timestamp()
            elif mtype == "roll":
                my_room = me.get("room")
                if not my_room or my_room not in rooms:
                    continue
                room = rooms[my_room]
                if room["over"]:
                    continue
                idx = seat_index(room, ws=ws)
                if idx is None:
                    # WS-connected player's seat may have lost its socket ref (reconnect) —
                    # recover it by identity and re-attach before checking the turn.
                    _reattach_seat(ws, me)
                    idx = seat_index(room, ws=ws)
                if idx is not None:
                    # a WS roll is itself presence — keep the heartbeat fresh so the other
                    # player is never falsely marked as having left
                    room["seats"][idx]["last_poll"] = datetime.now(timezone.utc).timestamp()
                    if room["seats"][idx].get("gone_at"):
                        room["seats"][idx]["gone_at"] = None
                if idx is None or idx != room["turn"]:
                    continue
                await do_room_roll(room, idx)
            elif mtype == "reset_choice":
                my_room = me.get("room")
                if not my_room or my_room not in rooms:
                    continue
                room = rooms[my_room]
                roller = room.get("pending_twister")
                if roller is None:
                    continue
                # only the player who triggered the twister may choose
                if roller >= len(room["sockets"]) or room["sockets"][roller] is not ws:
                    continue
                try:
                    target = int(msg.get("target", -1))
                except Exception:
                    continue
                if target < 0 or target >= len(room["players"]) or target == roller:
                    continue
                room["pending_twister"] = None
                room["players"][target]["pos"] = 1
                tn = room["players"][target]["name"]
                await broadcast(room, {
                    "type": "reset_applied", "roller": roller, "target": target,
                    "message": f"⏪ Time Twister! {room['players'][roller]['name']} sent {tn} back to square 1!",
                    "room": public_room(room),
                })
            elif mtype == "reaction":
                my_room = me.get("room")
                if my_room and my_room in rooms:
                    emoji = str(msg.get("emoji", ""))[:8]
                    if emoji:
                        await broadcast(rooms[my_room], {"type": "reaction", "emoji": emoji, "from": me.get("name", "Explorer")})
            elif mtype == "chat":
                my_room = me.get("room")
                if my_room and my_room in rooms:
                    text = str(msg.get("text", "")).strip()[:60]
                    if text:
                        await broadcast(rooms[my_room], {"type": "chat", "text": text, "from": me.get("name", "Explorer")})
            elif mtype == "rematch":
                my_room = me.get("room")
                if my_room and my_room in rooms:
                    room = rooms[my_room]
                    if not room["over"]:
                        continue
                    votes = room.setdefault("rematch", set())
                    votes.add(id(ws))
                    if len(votes) >= len(room["sockets"]):
                        for p in room["players"]:
                            p.update({"pos": 0, "shield": False, "frozen": False, "rolls": 0})
                        room["turn"] = 0
                        room["over"] = False
                        room["winner"] = None
                        room["rematch"] = set()
                        await broadcast(room, {"type": "rematch_start", "room": public_room(room)})
                    else:
                        await ws.send_json({"type": "rematch_waiting"})
    except WebSocketDisconnect:
        pass
    finally:
        if me in waiting:
            waiting.remove(me)
        my_room = me.get("room")
        if my_room and my_room in rooms:
            room = rooms[my_room]
            # Round 128: don't pop the room — mark this player's seat gone with a grace
            # period. The game only ends once everyone-but-one has truly left.
            idx = seat_index(room, ws=ws)
            if idx is not None:
                room["seats"][idx]["ws"] = None
                if not room["seats"][idx].get("gone_at"):
                    room["seats"][idx]["gone_at"] = datetime.now(timezone.utc).timestamp()
            if ws in room.get("sockets", []):
                room["sockets"].remove(ws)
            me["room"] = None
            me["busy"] = False
            if not room["over"]:
                await maybe_end_game_when_empty(room)
        spec_room = rooms.get(me.get("spectating") or "")
        if spec_room and me in spec_room.get("spectators", []):
            spec_room["spectators"].remove(me)
            await broadcast(spec_room, {"type": "spectator_count", "count": len(spec_room["spectators"])})
        if my_online_key and online_users.get(my_online_key) is me:
            online_users.pop(my_online_key, None)
        # clean up a pending invite if the challenger or target disconnected
        pending = me.get("pending_invite")
        if pending:
            tgt = online_users.get(pending.get("to"))
            if tgt and tgt.get("incoming_invite", {}).get("from") == my_online_key:
                tgt["incoming_invite"] = None
                try:
                    await tgt["ws"].send_json({"type": "challenge_expired", "from": me.get("name", "Explorer")})
                except Exception:
                    pass
        incoming = me.get("incoming_invite")
        if incoming:
            ch = online_users.get(incoming.get("from"))
            if ch and not ch.get("room"):
                ch["pending_invite"] = None
                ch["busy"] = False
                try:
                    await ch["ws"].send_json({"type": "challenge_expired", "to": me.get("name", "Explorer")})
                except Exception:
                    pass
        if online_users:
            await push_online_list()
            await push_live_games()


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@api.get("/integrations/status")
async def integrations_status():
    # Round 152: which backend each integration is using right now (never any secrets).
    from storage import _tigris
    from emailer import email_backend
    email = email_backend()
    return {
        "storage": "tigris" if _tigris() else ("emergent" if os.environ.get("EMERGENT_STORAGE_KEY") else "none"),
        "google_signin": "own-oauth" if _oauth_enabled("google") else ("own-oauth-off" if (os.environ.get("GOOGLE_CLIENT_ID") and os.environ.get("GOOGLE_CLIENT_SECRET")) else "emergent-managed"),
        "email": "own-resend" if email == "resend" else ("emergent-managed" if email == "emergent" else "none"),
        "ai_history_helper": "emergent-universal-key" if os.environ.get("EMERGENT_LLM_KEY") else "none",
    }


def _migrate_photos_to_tigris():
    # Round 152: once Tigris secrets exist, copy every bundled photo into the bucket
    # (only files that aren't already there). Until then this is a no-op and the
    # Emergent storage fallback keeps serving everything.
    from storage import migrate_local_photos
    try:
        result = migrate_local_photos({
            "snake-photos": SNAKE_PHOTO_DIR,
            "snake-photos-real": SNAKE_PHOTO_REAL_DIR,
            "ladder-photos": LADDER_PHOTO_DIR,
        })
        logger.info("tigris photo migration: %s", result)
    except Exception as e:
        logger.warning("tigris photo migration skipped: %s", e)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    app.state.empty_sweeper = asyncio.create_task(end_game_empty_sweeper())
    asyncio.get_event_loop().run_in_executor(None, _migrate_photos_to_tigris)
    await seed_leaderboard()


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
