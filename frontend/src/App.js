import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate, useParams } from "react-router-dom";
import Lenis from "lenis";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";
import "@/App.css";

import { Header, ThemePicker } from "./components/Chrome";
import { WorldMapPicker } from "./components/WorldMapPicker";
import { BoardSvg } from "./components/BoardSvg";
import { DiceShaker } from "./components/DiceShaker";
import { DiceFace } from "./components/DiceFace";
import { MysteryModal, WinnerDialog, CoinCelebration, GuestCashInToast } from "./components/Overlays";
import { Goblin } from "./components/Goblin";
import { Leaderboard } from "./components/Leaderboard";
import { WorldCup } from "./components/WorldCup";
import { DailyChest } from "./components/DailyChest";
import { LogoMark } from "./components/LogoMark";
import { TrophyCase } from "./components/TrophyCase";
import { AdminPage } from "./components/AdminPage";
import { OnlinePanel } from "./components/OnlinePanel";
import { MessagesPanel } from "./components/MessagesPanel";
import { TickingNumber, CountryFlags, flagOf } from "./components/OnlineBits";
import { WorldPage } from "./components/WorldPage";
import { HallOfFame } from "./components/HallOfFame";
import { LegalPage } from "./components/LegalPage";
import { ValuesPage } from "./components/ValuesPage";
import { ContactPage } from "./components/ContactPage";
import { FairPlayPage } from "./components/FairPlayPage";
import { NameBar } from "./components/NameBar";
import PrintBoard from "./components/PrintBoard";
import ShopPage from "./components/ShopPage";
import { FamilyVideos } from "./components/FamilyVideos";
import PrintIndex from "./components/PrintIndex";
import HistoryPage from "./components/HistoryPage";
import SnakeGuide from "./components/SnakeGuide";
import { SnakeFactCard } from "./components/SnakeFactCard";
import { SnakeGiftGallery } from "./components/SnakeGiftGallery";
import { HistoryPopup } from "./components/HistoryPopup";
import { HomeHistory } from "./components/HomeHistory";
import { ShareButtons } from "./components/ShareButtons";
import { markSnakeMet } from "./gameLogic";
import { THEMES, TOKENS, BOT_NAMES, BOARD_SIZES, COUNTRIES, applyRoll, delay, themePalette, isDarkMode, idealRoll, rankChanges } from "./gameLogic";
import { Link } from "react-router-dom";
import { sfx, setMuted, isMuted } from "./sounds";
import { useDarkMode } from "./useDarkMode";
import { Globe, Users, Bot, Sparkles, Play, X, Mail, Maximize, Minimize, Minus, Plus, Lock, Keyboard, Eye, Mic, MicOff } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const REACTION_EMOJIS = ["😀", "😂", "😮", "😭", "👍", "🎉"];
const SAFE_PHRASES = ["Good luck! 🍀", "Great roll! 🎲", "Oops! 😅", "Watch out for snakes! 🐍", "Yay, a ladder! 🪜", "Almost there! 🏁", "Good game! 🏆", "Let's play again! 🔁"];
const HELLO_PHRASES = ["Hello! 👋", "Hola! 🇪🇸", "Konnichiwa! 🇯🇵", "Bonjour! 🇫🇷", "Olá! 🇧🇷", "Namaste! 🇮🇳", "Ciao! 🇮🇹", "Annyeong! 🇰🇷"];

function readChatEnabled() {
  try {
    return localStorage.getItem("slw-chat-enabled") !== "0";
  } catch (e) {
    return true;
  }
}

function readDecorations() {
  try {
    return JSON.parse(localStorage.getItem("slw-decorations") || "[]");
  } catch (e) {
    return [];
  }
}

function InviteCountdown() {
  // Round 164: invites wait 30 seconds (was 60)
  const [left, setLeft] = useState(30);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="mb-5" data-testid="invite-countdown">
      <div className="text-xs font-bold uppercase tracking-widest on-bright-soft mb-1.5">Answer within {left}s</div>
      <div className="h-3 rounded-full border-[3px] border-slate-900 bg-white overflow-hidden">
        <div className="h-full bg-emerald-400 transition-all duration-1000" style={{ width: `${(left / 30) * 100}%` }} />
      </div>
    </div>
  );
}

// Round 164: the sender's waiting card — clear countdown, "Cancel invite" button. While
// this is up, all challenge controls are disabled (one outstanding invite at a time).
function WaitingInviteCard({ name, left, onCancel }) {
  return (
    <motion.div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,22rem)]"
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
      data-testid="waiting-invite-card"
    >
      <div className="bg-white border-[3px] border-slate-900 rounded-2xl p-4 shadow-[0_6px_0_0_rgba(15,23,42,0.9)] text-center">
        <div className="font-display font-bold text-sm mb-1 on-bright">Waiting for {name}…</div>
        <div className="text-xs font-bold text-slate-500 mb-2" data-testid="waiting-countdown">{left}s</div>
        <div className="h-2 rounded-full border-2 border-slate-900 bg-white overflow-hidden mb-3">
          <div className="h-full bg-amber-300 transition-all duration-1000" style={{ width: `${(left / 30) * 100}%` }} />
        </div>
        <button data-testid="cancel-invite-button" onClick={onCancel} className="toy-btn rounded-xl bg-white border-2 border-slate-900 px-4 py-2 font-display font-bold text-xs hover:bg-rose-500 hover:text-white">
          Cancel invite
        </button>
      </div>
    </motion.div>
  );
}

const DECO_META = {
  confetti: { icon: "🎊", label: "Confetti Pop" },
  stars: { icon: "✨", label: "Star Sparkles" },
  balloons: { icon: "🎈", label: "Party Balloons" },
};

function BoardDecorations({ decorations }) {
  if (!decorations || decorations.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" data-testid="board-decorations">
      {decorations.includes("confetti") && Array.from({ length: 14 }).map((_, i) => (
        <span key={`c${i}`} className="absolute w-2 h-3 rounded-sm" style={{
          left: `${(i * 71) % 100}%`,
          top: "-4%",
          background: ["#FF4757", "#2ED573", "#1E90FF", "#FFA502", "#A855F7"][i % 5],
          animation: `confettiFall ${3 + (i % 4)}s linear ${(i % 5) * 0.5}s infinite`,
        }} />
      ))}
      {decorations.includes("stars") && ["✨", "⭐", "✨", "🌟", "✨", "⭐"].map((s, i) => (
        <span key={`s${i}`} className="absolute text-lg float-slow" style={{
          left: `${8 + (i * 17) % 84}%`,
          top: `${10 + (i * 23) % 75}%`,
          animationDelay: `${i * 0.6}s`,
          animationDuration: `${3.5 + i * 0.4}s`,
        }}>{s}</span>
      ))}
      {decorations.includes("balloons") && ["🎈", "🎈", "🎈"].map((b, i) => (
        <span key={`b${i}`} className="absolute text-2xl float-slow" style={{
          left: `${12 + i * 36}%`,
          top: "-6%",
          animationDuration: `${4 + i}s`,
          animationDelay: `${i * 0.8}s`,
        }}>{b}</span>
      ))}
    </div>
  );
}

// HTTPS challenge inbox poller — module-level singleton so component re-renders and the
// auth-checked flip can never kill it. Polls every ~2.5s; the inbox is idempotent, so
// when the WebSocket is up it simply returns empties.
let __inboxTimer = null;
let __inboxHandlers = null;   // always points at the LIVE Home instance's handlers
let __pendingInvite = null;   // an invite that arrived while no Home was mounted
// Module-level invite store: the single source of truth for the current invite, so the
// modal renders no matter which Home instance is alive (StrictMode remounts, page nav).
let __inviteStore = null;
const __inviteSubs = new Set();
function setInviteStore(inv) {
  __inviteStore = inv;
  __inviteSubs.forEach((fn) => { try { fn(inv); } catch (e) {} });
}
// Never read WebSocket.OPEN directly: on networks where the constructor is stripped the
// whole app crashed the moment any readyState check ran (invitee lost the invite card).
function wsIsOpen(ws) { return !!ws && ws.readyState === 1; }
function wsGone(ws) { return !ws || ws.readyState > 1; }
function startChallengeInboxPoller(handlers) {
  __inboxHandlers = handlers; // rebind on every mount — before the early return
  if (__inboxTimer) return;
  const poll = () => {
    fetch(`${API}/challenge/http/inbox`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const h = __inboxHandlers; // re-read after await — the instance may have changed
        if (!d) return;
        if (d.invite) setInviteStore(d.invite); // store first — always renders
        if (!h) { if (d.invite) __pendingInvite = d.invite; return; }
        if (d.invite && !h.getInvite()) h.setInvite(d.invite);
        if (d.declined) { h.clearChallenging(); toast.info(`${d.declined} can't play right now.`); }
        if (d.cancelled && h.getInvite && h.getInvite()) { h.setInvite(null); setInviteStore(null); toast.info(`${d.cancelled} cancelled their invite.`); }
        if (d.expired) { h.clearChallenging(); if (h.getInvite()) { h.setInvite(null); setInviteStore(null); toast.info("The game invite timed out."); } }
        if (d.matched) { h.clearChallenging(); if (h.startHttpGame) h.startHttpGame(d.matched); }
        if (d.asked_while_busy) {
          const a = d.asked_while_busy;
          toast(`${a.by || "An explorer"} asked you to play while you were busy! 🎲`, {
            icon: "💌", duration: 6000,
            action: a.by_key && h.challengeBack ? { label: "Challenge back", onClick: () => h.challengeBack(a.by_key, a.by) } : undefined,
          });
        }
      })
      .catch(() => {});
  };
  poll();
  __inboxTimer = setInterval(poll, 2500);
}
function stopChallengeInboxPoller(handlers) {
  if (__inboxHandlers === handlers) __inboxHandlers = null;
}
// The invite modal can be rendered by a stale Home instance (the page remounts during
// load). Route the answer through the LIVE instance's handlers so the fetch always fires.
// Answer an invite entirely at module level: read the current invite from the live
// handlers, fire the HTTPS answer fetch directly, and update state through the live
// handlers. This survives the invite modal being a stale/remounted instance.
function answerInviteLive(accept) {
  const h = __inboxHandlers;
  const inv = __inviteStore || (h && h.getInvite && h.getInvite());
  if (!inv) return;
  setInviteStore(null);
  if (h && h.clearInvite) h.clearInvite();
  fetch(`${API}/challenge/http/answer`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ from_key: inv.key, invite_id: inv.invite_id, accept, ...(h.getBadge ? h.getBadge() : {}) }),
  })
    .then((r) => r.json())
    .then((d) => {
      if (!d || !d.ok) { toast.error((d && d.error) || "That invite has gone."); return; }
      if (accept && d.matched && h && h.startHttpGame) h.startHttpGame(d.matched);
    })
    .catch(() => toast.error("Couldn't answer — try again!"));
}

// Round 105 addition: public Top Goblin Slayers list — chosen name, avatar and flag only
function GoblinSlayers() {
  const [slayers, setSlayers] = useState([]);
  useEffect(() => {
    fetch(`${API}/goblin/slayers`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setSlayers(d.slayers || []); })
      .catch(() => {});
  }, []);
  if (!slayers.length) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14" data-testid="goblin-slayers-section">
      <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-4">👺 Top Goblin Slayers</h2>
      <div className="border-[3px] border-slate-900 bg-white p-4 shadow-[0_5px_0_0_rgba(15,23,42,0.9)]">
        <div className="space-y-2">
          {slayers.map((s, i) => (
            <div key={i} className="flex items-center gap-3 border-2 border-slate-900/15 bg-slate-50 px-3 py-2" data-testid={`slayer-row-${i}`}>
              <span className="w-7 text-base text-center font-extrabold text-slate-500">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}</span>
              <span className="text-2xl">{String(s.avatar || "🦊").startsWith("http") ? "🧭" : s.avatar}</span>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-sm truncate">{s.name}</div>
                <div className="text-[10px] font-semibold text-slate-500">{s.country && s.country !== "🌍" ? s.country : ""}</div>
              </div>
              <span className="font-display font-extrabold text-sm text-emerald-600 shrink-0" data-testid={`slayer-count-${i}`}>👺 × {s.goblins_slain}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Round 111: just above the footer, the player's name big and bold with a brave line.
// Round 163: also lists every guest online right now, each linking to their /join page.
function guestSlug(name) {
  return (name || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function BraveNameBanner({ user, guestIdentity, onlineUsers = [] }) {
  const name = user
    ? (() => { try { return localStorage.getItem("slw-player-name") || user.name; } catch (e) { return user.name; } })()
    : guestIdentity?.name;
  const guests = onlineUsers.filter((u) => u.guest);
  const lines = [
    "THE WORLD AWAITS YOUR ROLL!",
    "THE BOARD IS CALLING YOUR NAME!",
    "FORTUNE FAVOURS THE BRAVE ROLLER!",
    "CLIMB HIGH, BRAVE EXPLORER!",
  ];
  if (!name && !guests.length) return null;
  const line = name ? lines[(name.length + (user ? 1 : 0)) % lines.length] : null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 text-center" data-testid="brave-name-banner">
      {name && (
        <div className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-4">
          <span className="text-rose-500">{name.toUpperCase()}</span>
          <span className="text-slate-900"> — {line}</span>
        </div>
      )}
      {guests.length > 0 && (
        <div data-testid="calling-guests-list">
          <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-3">The board is calling your name!</div>
          <ul className="flex flex-wrap justify-center gap-2">
            {guests.map((g, i) => (
              <li key={g.key || i}>
                <Link
                  to={`/join/${guestSlug(g.name)}`}
                  data-testid={`join-guest-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-amber-100 px-3 py-1.5 font-display font-bold text-xs text-slate-900 hover:bg-slate-900 hover:text-amber-300 transition-colors"
                >
                  <span>{String(g.avatar || "🦊").startsWith("http") ? "🧭" : g.avatar}</span>
                  <span>{g.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function readBadge() {
  try {
    return {
      avatar: localStorage.getItem("slw-avatar") || "🧭",
      country: localStorage.getItem("slw-country") || "🌍",
    };
  } catch (e) {
    return { avatar: "🧭", country: "🌍" };
  }
}

// Round 94: the stable browser token that identifies a signed-out visitor. Server-side
// guest coins are kept under it and merged into the account at sign-in on this device.
function getGuestToken() {
  try {
    let t = localStorage.getItem("sl_guest_token");
    if (!t) {
      t = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("sl_guest_token", t);
    }
    return t;
  } catch (e) {
    return null;
  }
}

// ---------------- Auth ----------------
function AuthCallback() {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);
  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    const hash = window.location.hash;
    const match = hash.match(/session_id=([^&]+)/);
    const sessionId = match ? match[1] : null;
    (async () => {
      try {
        const res = await fetch(`${API}/auth/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ session_id: sessionId }),
        });
        if (!res.ok) throw new Error("auth failed");
        const data = await res.json();
        window.history.replaceState(null, "", window.location.pathname);
        navigate("/", { state: { user: data.user }, replace: true });
      } catch (e) {
        toast.error("Sign-in failed. Please try again.");
        navigate("/", { replace: true });
      }
    })();
  }, [navigate]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7]">
      <div className="flex flex-col items-center gap-4">
        <div className="spin-slow"><LogoMark size={64} /></div>
        <p className="font-display font-bold text-lg">Waking up the serpents...</p>
      </div>
    </div>
  );
}

function useAuth() {
  const location = useLocation();
  const [user, setUser] = useState(location.state?.user || null);
  const [checked, setChecked] = useState(!!location.state?.user);

  const updateName = (name) => setUser((u) => (u ? { ...u, name } : u));

  // Round 61: remember who invited this visitor so their first sign-in earns the inviter coins
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) {
      try { localStorage.setItem("slw-ref", ref); } catch (e) {}
      // strip the ref from the address bar so it looks tidy
      const url = new URL(window.location.href);
      url.searchParams.delete("ref");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }, []);

  useEffect(() => {
    if (location.state?.user) return;
    if (window.location.hash.includes("session_id=")) return;
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        setUser(u);
        // first sign-in after arriving via an invite link rewards the inviter
        if (u && u.user_id) {
          const ref = (() => { try { return localStorage.getItem("slw-ref"); } catch (e) { return null; } })();
          if (ref && ref !== u.user_id) {
            fetch(`${API}/referral/claim`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ ref }),
            }).catch(() => {});
          }
          try { localStorage.removeItem("slw-ref"); } catch (e) {}
        }
      })
      .catch(() => setUser(null))
      .finally(() => setChecked(true));
  }, [location.state]);

  const logout = async () => {
    await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" }).catch(() => {});
    setUser(null);
    toast.success("Signed out. See you soon, explorer!");
  };
  return { user, checked, logout, updateName };
}

// ---------------- Hero ----------------
const HERO_LINES = ["SNAKES &", "LADDERS", "WORLD"];

function MiniBoard() {
  const dark = isDarkMode();
  const cells = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      cells.push({ n: r * 6 + c + 1, x: c, y: 4 - r, alt: (c + r) % 2 === 0 });
    }
  }
  const cellA = dark ? "#4A3810" : "#FEF3C7";
  const cellB = dark ? "#5C4718" : "#FDE68A";
  const numFill = dark ? "#F4F1E8" : "#0F172A";
  return (
    <svg viewBox="0 0 60 50" className="w-full h-full" data-testid="hero-mini-board">
      {cells.map(({ n, x, y, alt }) => (
        <g key={n}>
          <rect x={x * 10} y={y * 10} width="10" height="10" fill={alt ? cellA : cellB} stroke={numFill} strokeOpacity="0.3" strokeWidth="0.4" />
          <text x={x * 10 + 1.2} y={y * 10 + 3.6} fontSize="3" fill={numFill} opacity="0.9" fontFamily="JetBrains Mono, monospace" fontWeight="700">{n}</text>
        </g>
      ))}
      {/* ladder: two rails + rungs */}
      <g strokeLinecap="round">
        <line x1="6" y1="45" x2="22" y2="15" stroke="#0F172A" strokeOpacity="0.3" strokeWidth="2.4" />
        <line x1="11" y1="45" x2="27" y2="15" stroke="#0F172A" strokeOpacity="0.3" strokeWidth="2.4" />
        <line x1="6" y1="45" x2="22" y2="15" stroke="#10B981" strokeWidth="1.7" />
        <line x1="11" y1="45" x2="27" y2="15" stroke="#10B981" strokeWidth="1.7" />
        {[0.16, 0.36, 0.56, 0.76].map((f) => (
          <line key={f} x1={6 + 16 * f} y1={45 - 30 * f} x2={11 + 16 * f} y2={45 - 30 * f} stroke="#10B981" strokeWidth="1.4" />
        ))}
      </g>
      {/* snake: wavy body, head, eyes, tongue */}
      <g>
        <path d="M 52 8 C 46 12, 58 16, 50 20 C 42 24, 50 28, 42 32 C 38 34, 36 36, 34 38" fill="none" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 52 8 C 46 12, 58 16, 50 20 C 42 24, 50 28, 42 32 C 38 34, 36 36, 34 38" fill="none" stroke="#E11D48" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 52 8 C 46 12, 58 16, 50 20 C 42 24, 50 28, 42 32 C 38 34, 36 36, 34 38" fill="none" stroke="#FFFDF7" strokeOpacity="0.35" strokeWidth="0.6" strokeDasharray="1.5 2" strokeLinecap="round" />
        <path d="M 50.5 5.5 L 56 8 L 50.5 10.5 Z" fill="#E11D48" stroke="#0F172A" strokeWidth="0.5" strokeLinejoin="round" />
        <circle cx="52.2" cy="6.8" r="0.5" fill="#FFFDF7" />
        <circle cx="52.2" cy="9.2" r="0.5" fill="#FFFDF7" />
        <path d="M 56 8 l 1.4 0 m 0 0 l -0.4 -0.5 m 0.4 0.5 l -0.4 0.5" stroke="#EF4444" strokeWidth="0.4" fill="none" strokeLinecap="round" />
        <circle cx="34" cy="38" r="0.8" fill="#E11D48" stroke="#0F172A" strokeWidth="0.4" />
      </g>
      {/* tokens */}
      <circle cx="25" cy="37" r="2.8" fill="#FF4757" stroke="#0F172A" strokeWidth="0.6" />
      <text x="25" y="38.7" fontSize="3.4" textAnchor="middle">🦊</text>
      <circle cx="35" cy="27" r="2.8" fill="#1E90FF" stroke="#0F172A" strokeWidth="0.6" />
      <text x="35" y="28.7" fontSize="3.4" textAnchor="middle">🦦</text>
      {/* trophy on last cell */}
      <text x="55" y="8" fontSize="5.5" textAnchor="middle">🏆</text>
    </svg>
  );
}

function Hero({ onPlay, onQuickStart, onWorldStart, onWatchGame, watchableGames = 0 }) {
  return (
    <section className="relative overflow-hidden bg-[#FFFDF7] checker-bg" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-16 sm:pt-8 sm:pb-24 grid lg:grid-cols-2 gap-10 items-center relative">
        <div>
          <motion.span
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-[0.25em] uppercase px-4 py-2 rounded-full mb-6"
          >
            🎲 The Classic Board Game · World Game Edition
          </motion.span>
          <h1 className="font-display font-extrabold tracking-tight leading-[1.02] text-4xl sm:text-5xl lg:text-6xl">
            {HERO_LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.15 + i * 0.18, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  {i === 0 ? (
                    <span><span className="text-rose-500">SNAKES</span> <span className="text-slate-400">&amp;</span></span>
                  ) : i === 1 ? (
                    <span className="text-emerald-500">{line}</span>
                  ) : (
                    line
                  )}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-5 text-base sm:text-lg text-slate-600 max-w-md font-medium"
          >
            The board game you love — bigger, brighter and around the globe! Race up 100 squares across Egypt, Japan and Brazil. Climb magic ladders, dodge slippery snakes, and shake the wobbly dice to win the Golden Trophy.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }} className="mt-8 flex flex-wrap gap-3 items-center">
            <button data-testid="hero-play-button" onClick={onPlay} className="toy-btn rounded-2xl bg-amber-400 px-7 py-4 font-display font-bold text-lg hover:bg-slate-900 hover:text-white flex items-center gap-2">
              <Play size={20} /> Play the World
            </button>
            <button data-testid="quick-start-button" onClick={onQuickStart} className="toy-btn rounded-2xl bg-emerald-400 px-7 py-4 font-display font-bold text-lg hover:bg-slate-900 hover:text-white flex items-center gap-2">
              <Bot size={20} /> Instant Game!
            </button>
            {/* Round 175: Watch a Game only appears when a live game is on that the player
                isn't in; the other buttons close the gap when it's hidden */}
            {watchableGames > 0 && (
              <button data-testid="watch-game-button" onClick={onWatchGame} className="toy-btn rounded-2xl bg-sky-400 px-7 py-4 font-display font-bold text-lg hover:bg-slate-900 hover:text-white flex items-center gap-2">
                <Eye size={20} /> Watch a Game
              </button>
            )}
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-3 text-sm font-bold text-slate-500 flex items-center gap-1.5" data-testid="spacebar-hint">
            <Keyboard size={16} className="shrink-0" /> start a game. spacebar or a solid shake rolls the dice. good luck!
          </motion.p>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.85, rotate: 6 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative hidden lg:block"
        >
          <div className="float-slow mx-auto w-fit relative">
            <div className="game-box rounded-3xl p-4 w-full max-w-[380px] rotate-2" style={{ background: isDarkMode() ? "#241A04" : "#FFFBEB" }}>
              <div className="flex items-center justify-between px-1 pb-2">
                <span className="font-display font-bold text-xs tracking-widest uppercase text-slate-500">Game Board</span>
                <span className="font-mono-micro text-[10px] text-slate-400">No. 001 · WORLD</span>
              </div>
              <MiniBoard />
            </div>
            {/* Round 101: hidden on phones so the screen feels cleaner */}
            <div className="hidden sm:block absolute -bottom-8 -left-10 bg-white border-[3px] border-slate-900 rounded-2xl p-3 shadow-[0_5px_0_0_rgba(15,23,42,0.9)] dice-perspective -rotate-6" data-testid="hero-dice-decoration">
              <DiceFace value={5} size={72} />
            </div>
          </div>
          <div className="absolute -top-6 -left-4 bg-emerald-400 border-[3px] border-slate-900 rounded-2xl px-4 py-2 font-display font-bold shadow-[0_4px_0_0_rgba(15,23,42,0.9)] -rotate-6">🪜 Magic Ladders</div>
          <div className="absolute -bottom-4 right-2 bg-rose-400 border-[3px] border-slate-900 rounded-2xl px-4 py-2 font-display font-bold shadow-[0_4px_0_0_rgba(15,23,42,0.9)] rotate-3">🐍 Slippery Snakes</div>
          <div className="absolute top-1/3 -right-2 bg-amber-300 border-[3px] border-slate-900 rounded-2xl px-4 py-2 font-display font-bold shadow-[0_4px_0_0_rgba(15,23,42,0.9)] rotate-6">🎁 Mystery Squares</div>
        </motion.div>
      </div>
    </section>
  );
}

// ---------------- Setup ----------------
function Setup({ user, onGoogle, onStart, onOnline, onlineState, onCancelSearch, onMagicRequest, onlineUsers = [], onChallengePlayers, onPasswordAuth, requireGrownup, onPlayRobots, onOpenMap, onGuestLock }) {
  const [theme, setTheme] = useState("egypt");
  const [mode, setMode] = useState(null); // null until picked | bots | pass | online
  const [count, setCount] = useState(2);
  const [boardLen, setBoardLen] = useState(100);
  const [picked, setPicked] = useState([]); // Round 72: online players chosen for World Match
  const togglePick = (key) => setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));
  const freePlayers = onlineUsers.filter((u) => u.key !== user?.user_id && !u.busy);
  // Round 162 + 174: locked worlds — wins-based worlds AND the coins-earned reward world
  const [worldCfg, setWorldCfg] = useState({ always_open: ["classic", "egypt", "japan", "brazil"], unlock_wins: 100, coins_world: "midnight_lake", coins_world_threshold: 1000 });
  const [coinsEarned, setCoinsEarned] = useState(0);
  useEffect(() => {
    fetch(`${API}/worlds/config`).then((r) => (r.ok ? r.json() : null)).then((d) => d && setWorldCfg((c) => ({ ...c, ...d }))).catch(() => {});
  }, []);
  useEffect(() => {
    if (!user) { setCoinsEarned(0); return; }
    fetch(`${API}/worlds/coins-earned`, { credentials: "include" }).then((r) => (r.ok ? r.json() : null)).then((d) => d && setCoinsEarned(d.coins_earned || 0)).catch(() => {});
  }, [user]);
  const wins = (user && typeof user.wins === "number") ? user.wins : 0;
  const coinsWorldKey = worldCfg.coins_world || "midnight_lake";
  const coinsWorldUnlocked = !!user && coinsEarned >= (worldCfg.coins_world_threshold || 1000);
  const baseUnlocked = user
    ? (wins > worldCfg.unlock_wins ? Object.keys(THEMES) : worldCfg.always_open)
    : worldCfg.always_open; // guests see the non-default worlds locked too (with the sign-in teaser)
  const unlockedThemes = coinsWorldUnlocked && !baseUnlocked.includes(coinsWorldKey) ? [...baseUnlocked, coinsWorldKey] : baseUnlocked;

  return (
    <section id="play" className="max-w-7xl mx-auto px-4 sm:px-6 py-16" data-testid="setup-section">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
        {!user && <div className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500 mb-2">Step 1 · Sign in</div>}
        {!user && <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight mb-2">Join the World Expedition</h2>}
        {!user && (
          <p className="font-semibold text-slate-600 text-sm mb-6 max-w-2xl" data-testid="join-expedition-note">
            To play others, we need just the most basic of your private details. Read our{" "}
            <Link to="/fair-play" data-testid="note-terms-link" className="font-bold text-emerald-700 underline hover:text-slate-900">terms</Link>,{" "}
            <Link to="/privacy" data-testid="note-privacy-link" className="font-bold text-emerald-700 underline hover:text-slate-900">privacy</Link>{" "}
            and <Link to="/values" data-testid="note-values-link" className="font-bold text-emerald-700 underline hover:text-slate-900">values</Link>{" "}
            to understand better. <Link to="/contact" data-testid="note-contact-link" className="font-bold text-emerald-700 underline hover:text-slate-900">Contact us</Link> too.
            Thank you if you choose to join the fun. You can{" "}
            <button data-testid="note-play-robots-button" onClick={onPlayRobots} className="font-bold text-emerald-700 underline hover:text-slate-900">play robots</button>{" "}
            if you prefer to stay anonymous; no hard feelings.
          </p>
        )}
        {!user && <div className="mb-12"><SigninCards user={user} onGoogle={onGoogle} onMagicRequest={onMagicRequest} onPasswordAuth={onPasswordAuth} requireGrownup={requireGrownup} /></div>}
        {/* Round 83: a small, calm note about why there's no Meta sign-in (our choice/opinion) */}
        {!user && (
          <p className="text-xs font-medium text-slate-500 -mt-8 mb-12 max-w-2xl" data-testid="no-meta-note">
            <span className="font-bold text-slate-600">Why no Facebook or Instagram sign-in?</span>{" "}
            We've chosen not to offer Meta sign-in because we disagree with how Meta's fees and taxes treat artists and creators.{" "}
            <Link to="/values" data-testid="values-link" className="font-bold text-emerald-700 underline hover:text-slate-900">Read our values →</Link>
          </p>
        )}
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500 mb-2">{user ? "Step 1 · Pick your world" : "Step 2 · Pick your world"}</div>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight mb-6">Choose a Board Theme</h2>
        <div className="mb-12">
          <ThemePicker
            value={theme}
            isGuest={!user}
            unlockedThemes={unlockedThemes}
            unlockWins={worldCfg.unlock_wins}
            wins={wins}
            coinsWorld={coinsWorldKey}
            coinsWorldThreshold={worldCfg.coins_world_threshold || 1000}
            coinsEarned={coinsEarned}
            onLockedTap={(t) => {
              if (!user) { onGuestLock && onGuestLock(`${t.name}`); return; }
              if (t.key === coinsWorldKey) {
                toast.info(`🔒 ${t.name} unlocks at ${worldCfg.coins_world_threshold || 1000} coins earned — you have ${coinsEarned}! Keep playing!`, { duration: 5000 });
                return;
              }
              toast.info(`🔒 ${t.name} unlocks at more than ${worldCfg.unlock_wins} wins — you have ${wins}! Keep climbing!`, { duration: 5000 });
            }}
            onChange={(t) => {
              setTheme(t);
              setTimeout(() => {
                document.querySelector('[data-testid="player-mode-select"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
              }, 150);
            }}
          />
        </div>

        <div className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500 mb-2">{user ? "Step 2 · Who's playing?" : "Step 3 · Who's playing?"}</div>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight mb-6">Game Mode</h2>
        <div className="grid sm:grid-cols-3 gap-4 mb-8" data-testid="player-mode-select">
          {[
            { key: "bots", icon: <Bot size={26} />, title: "vs Robot Players", desc: "Play with 1-9 computer robots — not real humans" },
            { key: "pass", icon: <Users size={26} />, title: "Play with Friends on This Device", desc: "2-10 players on this device" },
            { key: "online", icon: <Globe size={26} />, title: "World Match", desc: "Live match with real human beings somewhere on Earth" },
          ].map((m) => (
            <button
              key={m.key}
              data-testid={`mode-${m.key}`}
              onClick={() => {
                sfx.click();
                // Round 160 (+ adjustment): robots and same-device friend games are open to
                // guests — only World Match (online) needs sign-in.
                if (!user && m.key === "online") { onGuestLock && onGuestLock("World Match"); return; }
                setMode(m.key);
                if (m.key === "online" && onOpenMap) onOpenMap();
              }}
              className={`toy-card rounded-2xl p-5 text-left ${mode === m.key ? "bg-emerald-400 ring-4 ring-slate-900 shadow-[0_0_0_3px_rgba(52,211,153,0.5)]" : "bg-white"}`}
              data-selected={mode === m.key ? "true" : undefined}
            >
              <div className="w-11 h-11 rounded-xl border-[3px] border-slate-900 bg-sky-200 flex items-center justify-center mb-3">{m.icon}</div>
              <div className="font-display font-bold text-lg">{m.title}</div>
              <div className="text-sm text-slate-600 font-medium">{m.desc}</div>
            </button>
          ))}
        </div>

        {mode === "bots" && user && (
          <div className="mb-8" data-testid="robot-count-select">
            <div className="font-display font-bold mb-3">How many robots?</div>
            <div className="flex gap-2 flex-wrap">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  data-testid={`robot-count-${n}`}
                  onClick={() => { sfx.click(); setCount(n + 1); }}
                  className={`toy-btn rounded-xl w-14 h-14 font-display font-bold text-xl ${count === n + 1 ? "bg-emerald-400 text-slate-900 ring-4 ring-slate-900 scale-110 shadow-[0_0_0_3px_rgba(52,211,153,0.5)]" : "bg-white hover:bg-amber-300"}`}
                  data-selected={count === n + 1 ? "true" : undefined}
                >
                  {n}
                </button>
              ))}
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-2">You + the robots = {count} players on the board</p>
          </div>
        )}

        {mode === "pass" && ( /* Round 160 adjustment: guests can pick the player count for same-device friend games */
          <div className="mb-8" data-testid="player-count-select">
            <div className="font-display font-bold mb-3">How many players?</div>
            <div className="flex gap-2 flex-wrap">
              {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <button
                  key={n}
                  data-testid={`player-count-${n}`}
                  onClick={() => { sfx.click(); setCount(n); }}
                  className={`toy-btn rounded-xl w-14 h-14 font-display font-bold text-xl ${count === n ? "bg-emerald-400 text-slate-900 ring-4 ring-slate-900 scale-110 shadow-[0_0_0_3px_rgba(52,211,153,0.5)]" : "bg-white hover:bg-amber-300"}`}
                  data-selected={count === n ? "true" : undefined}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode && user && (
          <div className="mb-8" data-testid="board-length-select">
            <div className="font-display font-bold mb-3">How many squares on the board?</div>
            <div className="flex gap-2 flex-wrap">
              {BOARD_SIZES.map((n) => (
                <button
                  key={n}
                  data-testid={`board-length-${n}`}
                  onClick={() => { sfx.click(); setBoardLen(n); }}
                  className={`toy-btn rounded-xl w-14 h-14 font-display font-bold text-lg ${boardLen === n ? "bg-emerald-400 text-slate-900 ring-4 ring-slate-900 scale-110 shadow-[0_0_0_3px_rgba(52,211,153,0.5)]" : "bg-white hover:bg-amber-300"}`}
                  data-selected={boardLen === n ? "true" : undefined}
                >
                  {n}
                </button>
              ))}
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-2" data-testid="board-length-hint">
              {boardLen === 100 ? "The classic full race to square 100!" : `A shorter race to square ${boardLen} — great for quick games!`}
            </p>
          </div>
        )}

        {mode === "online" && user && onlineState !== "searching" && (
          <div className="mb-6 border-[3px] border-slate-900 bg-white p-4" data-testid="online-player-picker">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500 mb-2">Pick who to play with</div>
            <p className="text-sm font-semibold text-slate-600 mb-3">Choose anyone online who isn't in a game — one or several — or use a random match below.</p>
            {freePlayers.length === 0 ? (
              <p className="font-semibold text-slate-500 text-sm" data-testid="no-free-players">No free explorers online right now — try a random match!</p>
            ) : (
              <div className="space-y-1.5 max-h-[220px] overflow-y-auto mb-3" data-testid="online-picker-list">
                {onlineUsers.filter((u) => u.key !== user?.user_id).map((u, i) => {
                  const isPicked = picked.includes(u.key);
                  const locked = !!u.guest; // Round 159/160: guests can't be picked — sign-in to play online
                  return (
                    <div key={u.key || i} className={`flex items-center gap-2 border-2 px-2.5 py-1.5 ${u.busy ? "border-slate-900/15 bg-slate-100 opacity-60" : isPicked ? "border-slate-900 bg-emerald-100" : "border-slate-900/20 bg-slate-50"}`} data-testid={`picker-player-${i}`}>
                      {!u.busy && !locked ? (
                        <button data-testid={`picker-select-${i}`} onClick={() => togglePick(u.key)} aria-label={`Pick ${u.name}`} className={`w-5 h-5 shrink-0 border-2 border-slate-900 flex items-center justify-center font-bold text-xs ${isPicked ? "bg-emerald-400" : "bg-white hover:bg-emerald-100"}`}>{isPicked ? "✓" : ""}</button>
                      ) : <span className="w-5 shrink-0" />}
                      <span className="text-lg shrink-0">{String(u.avatar || "🦊").startsWith("http") ? "🧭" : u.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-sm truncate flex items-center gap-1">{u.name}{locked && <span className="text-[8px] font-extrabold bg-slate-200 text-slate-600 px-1 py-px rounded" data-testid={`guest-tag-${i}`}>GUEST</span>}</div>
                        <div className="text-[10px] font-semibold text-slate-500">{locked ? "Guests must sign in to play online" : <>{flagOf(u.country)}{u.busy ? " · 🎮 in a game" : ""}</>}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {picked.length > 0 && (
              <button data-testid="start-with-picked-button" onClick={() => onChallengePlayers(theme, picked, boardLen)} className="toy-btn w-full bg-slate-900 text-amber-300 px-6 py-3 font-display font-bold hover:bg-emerald-500 hover:text-white">
                ⚔️ Start game with {picked.length} explorer{picked.length === 1 ? "" : "s"}!
              </button>
            )}
          </div>
        )}

        {onlineState === "searching" ? (
          <div className="flex items-center gap-4 flex-wrap" data-testid="online-searching">
            <div className="toy-card rounded-2xl bg-sky-100 px-6 py-4 flex items-center gap-3">
              <div className="spin-slow"><Globe size={22} /></div>
              <span className="font-display font-bold">Searching the world for a rival explorer...</span>
            </div>
            <button data-testid="cancel-search-button" onClick={onCancelSearch} className="toy-btn rounded-xl bg-white px-4 py-3 font-display font-bold hover:bg-rose-500 hover:text-white flex items-center gap-2">
              <X size={18} /> Cancel
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button
              data-testid="start-game-button"
              onClick={() => {
                if (!mode) { toast.error("Pick a game mode first — robots, play with friends, or world match!"); return; }
                // Round 160 (+ adjustment): guests can play robots (instant) and same-device
                // friend games; only online World Match needs sign-in.
                if (!user && mode === "online") { onGuestLock && onGuestLock("World Match"); return; }
                if (!user && mode === "bots") { onPlayRobots(); return; } // guest: instant robot game, no custom options
                mode === "online" ? onOnline(theme, user, false, boardLen) : onStart(theme, mode, count, boardLen);
              }}
              className="toy-btn rounded-2xl bg-emerald-400 px-8 py-4 font-display font-bold text-xl hover:bg-slate-900 hover:text-white flex items-center justify-center gap-2 w-full"
            >
              <Sparkles size={22} /> {mode === "online" ? "Find a World Rival" : "Start Game!"}
            </button>
            {mode === "online" && (
              <button
                data-testid="new-friend-match-button"
                onClick={() => onOnline(theme, user, true, boardLen)}
                className="toy-btn rounded-2xl bg-violet-400 px-8 py-4 font-display font-bold text-xl hover:bg-slate-900 hover:text-white flex items-center gap-2"
              >
                🌍 New Friend Match
              </button>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}

// ---------------- Sign-in cards (shared by the setup section and the guest lock popup) ----------------
function SigninCards({ user, onGoogle, onMagicRequest, onPasswordAuth, requireGrownup }) {
  const [magicEmail, setMagicEmail] = useState("");
  const [pwMode, setPwMode] = useState("signin"); // signin | signup
  const [pwName, setPwName] = useState("");
  const [pwEmail, setPwEmail] = useState("");
  const [pwPassword, setPwPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [oauthProviders, setOauthProviders] = useState([]);
  useEffect(() => {
    fetch(`${API}/auth/oauth/providers`).then((r) => (r.ok ? r.json() : null)).then((d) => d && setOauthProviders(d.providers || [])).catch(() => {});
  }, []);
  const googleOAuthReady = oauthProviders.includes("google");

  const onForgot = async () => {
    if (!pwEmail.includes("@")) { toast.error("Enter your email above first, then tap Forgot password"); return; }
    sfx.click();
    const res = await fetch(`${API}/auth/password/forgot`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: pwEmail }),
    }).catch(() => null);
    if (res && res.ok) {
      setForgotSent(true);
      toast.success("If that email has a password account, a reset link is on its way! 📧");
    } else {
      toast.error("Couldn't send the reset link — try again!");
    }
  };
  const [magicSending, setMagicSending] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  const onMagic = async () => {
    if (!magicEmail.includes("@")) { toast.error("Please enter a valid email address"); return; }
    setMagicSending(true);
    sfx.click();
    const res = await onMagicRequest(magicEmail);
    setMagicSending(false);
    if (res === true) {
      setMagicSent(true);
    }
  };

  const onPasswordSubmit = async () => {
    if (!pwEmail.includes("@")) { toast.error("Please enter a valid email address"); return; }
    if (pwPassword.length < 6) { toast.error("Password needs at least 6 characters"); return; }
    setPwBusy(true);
    sfx.click();
    await onPasswordAuth(pwMode, pwEmail, pwPassword, pwName);
    setPwBusy(false);
  };

  const OAUTH_META = {
    microsoft: { label: "Microsoft", bg: "bg-[#2F2F2F]", icon: "⊞" },
    discord: { label: "Discord", bg: "bg-[#5865F2]", icon: "◉" },
    github: { label: "GitHub", bg: "bg-[#24292e]", icon: "" },
    twitch: { label: "Twitch", bg: "bg-[#9146FF]", icon: "▣" },
    x: { label: "X", bg: "bg-black", icon: "𝕏" },
  };

  const oauthSignin = async (pid) => {
    if (requireGrownup && !requireGrownup()) return;
    sfx.click();
    const redirectUri = `${window.location.origin}/auth/oauth/callback/${pid}`;
    const res = await fetch(`${API}/auth/oauth/${pid}/start`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ redirect_uri: redirectUri }),
    }).catch(() => null);
    if (res && res.ok) {
      const d = await res.json();
      window.location.href = d.url;
    } else {
      toast.error(`${OAUTH_META[pid]?.label || pid} sign-in isn't available right now!`);
    }
  };

  return (
    <>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          {oauthProviders.filter((pid) => pid !== "google").map((pid) => (
            <button key={pid} data-testid={`oauth-${pid}-button`} onClick={() => oauthSignin(pid)} className="toy-card rounded-2xl bg-white p-5 text-left flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl border-[3px] border-slate-900 ${OAUTH_META[pid]?.bg || "bg-slate-700"} flex items-center justify-center text-white font-extrabold text-lg shrink-0`}>{OAUTH_META[pid]?.icon || "•"}</div>
              <div>
                <div className="font-display font-bold text-lg">Continue with {OAUTH_META[pid]?.label || pid}</div>
                <div className="text-sm text-slate-600 font-medium">Use your {OAUTH_META[pid]?.label || pid} account</div>
              </div>
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <button data-testid="google-signin-button" onClick={googleOAuthReady ? () => oauthSignin("google") : onGoogle} className="toy-card rounded-2xl bg-white p-6 text-left flex items-center gap-4 w-full min-w-0">
            <div className="w-12 h-12 rounded-xl border-[3px] border-slate-900 bg-white flex items-center justify-center shrink-0">
              <svg width="24" height="24" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            </div>
            <div>
              <div className="font-display font-bold text-lg">{user ? "You're signed in!" : "Sign in with Google"}</div>
              <div className="text-sm text-slate-600 font-medium">Save trophies to the world leaderboard</div>
            </div>
          </button>
          <div className="toy-card rounded-2xl bg-white p-6 w-full min-w-0" data-testid="magic-signin-card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl border-[3px] border-slate-900 bg-violet-200 flex items-center justify-center shrink-0">
                <Mail size={24} />
              </div>
              <div>
                <div className="font-display font-bold text-lg">Sign in with Email</div>
                <div className="text-sm text-slate-600 font-medium">Magic link, no password needed</div>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                data-testid="magic-email-input"
                type="email"
                value={magicEmail}
                onChange={(e) => setMagicEmail(e.target.value)}
                placeholder="explorer@email.com"
                className="flex-1 min-w-0 border-[3px] border-slate-900 rounded-xl px-4 py-2.5 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-violet-300"
              />
              <button
                data-testid="magic-send-button"
                onClick={onMagic}
                disabled={magicSending}
                className="toy-btn rounded-xl bg-violet-400 px-4 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white shrink-0"
              >
                {magicSending ? "Sending..." : "Send Link"}
              </button>
            </div>
            {magicSent && (
              <div className="mt-3 bg-emerald-100 border-2 border-slate-900 rounded-xl px-3 py-2 text-sm font-bold on-bright" data-testid="magic-sent-note">
                ✨ Magic link sent! Check your inbox and tap the link to sign in.
              </div>
            )}
          </div>
        </div>
        {/* Round 139: Email & Password card is full width — spans the whole sign-in area,
            its fields and buttons stretch to fit */}
        <div className="mb-12">
          <div className="toy-card rounded-2xl bg-white p-6 w-full" data-testid="password-signin-card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl border-[3px] border-slate-900 bg-emerald-200 flex items-center justify-center shrink-0">
                <Lock size={24} />
              </div>
              <div>
                <div className="font-display font-bold text-lg">Email &amp; Password</div>
                <div className="text-sm text-slate-600 font-medium">{pwMode === "signin" ? "Sign in with your password" : "Create a password account"}</div>
              </div>
            </div>
            <div className="space-y-2">
              {pwMode === "signup" && (
                <input
                  data-testid="pw-name-input"
                  value={pwName}
                  onChange={(e) => setPwName(e.target.value)}
                  placeholder="Player name (optional)"
                  className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-2.5 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-300"
                />
              )}
              <input
                data-testid="pw-email-input"
                type="email"
                value={pwEmail}
                onChange={(e) => setPwEmail(e.target.value)}
                placeholder="explorer@email.com"
                className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-2.5 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-300"
              />
              <input
                data-testid="pw-password-input"
                type="password"
                value={pwPassword}
                onChange={(e) => setPwPassword(e.target.value)}
                placeholder="Password (6+ characters)"
                className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-2.5 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-300"
              />
              <button
                data-testid="pw-submit-button"
                onClick={onPasswordSubmit}
                disabled={pwBusy}
                className="toy-btn w-full rounded-xl bg-emerald-400 px-4 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white"
              >
                {pwBusy ? "..." : pwMode === "signin" ? "Sign In" : "Sign Up"}
              </button>
              {pwMode === "signin" && (
                <button
                  data-testid="forgot-password-button"
                  onClick={onForgot}
                  className="w-full text-xs font-bold text-slate-500 underline hover:text-slate-900"
                >
                  {forgotSent ? "📧 Reset link sent — check your inbox!" : "Forgot password?"}
                </button>
              )}
              <button
                data-testid="pw-toggle-button"
                onClick={() => setPwMode(pwMode === "signin" ? "signup" : "signin")}
                className="w-full text-xs font-bold text-slate-500 underline hover:text-slate-900"
              >
                {pwMode === "signin" ? "New here? Create a password account" : "Already have a password? Sign in"}
              </button>
            </div>
          </div>
        </div>
    </>
  );
}

// ---------------- Game screen ----------------
// Round 165: silly child-friendly names for instant-game players (humans and robots)
const SILLY_ADJECTIVES = ["Wobbly", "Captain", "Sir", "Bouncy", "Sneaky", "Giggly", "Dizzy", "Mighty", "Zany", "Cheeky", "Fuzzy", "Jolly"];
const SILLY_NOUNS = ["Pickle", "Noodle", "Sneezalot", "Wombat", "Penguin", "Biscuit", "Waffles", "Muffin", "Socks", "Banana", "Potato", "Doodle"];
function sillyName(used = new Set()) {
  for (let tries = 0; tries < 30; tries++) {
    const n = `${SILLY_ADJECTIVES[Math.floor(Math.random() * SILLY_ADJECTIVES.length)]} ${SILLY_NOUNS[Math.floor(Math.random() * SILLY_NOUNS.length)]}`;
    if (!used.has(n)) { used.add(n); return n; }
  }
  return `${SILLY_ADJECTIVES[Math.floor(Math.random() * SILLY_ADJECTIVES.length)]} ${SILLY_NOUNS[Math.floor(Math.random() * SILLY_NOUNS.length)]} ${Math.floor(Math.random() * 90) + 10}`;
}

function buildPlayers(mode, count, userName, goblin = false, sillyNames = null) {
  const players = [];
  for (let i = 0; i < count; i++) {
    const t = TOKENS[i];
    const isBot = mode === "bots" && i > 0;
    players.push({
      // sillyNames (instant picker) overrides robot/player names; signed-in player 0 keeps their name
      name: sillyNames && sillyNames[i] ? sillyNames[i] : (i === 0 ? (userName || t.name) : isBot ? (goblin ? "Goblin" : BOT_NAMES[(i - 1) % BOT_NAMES.length].name) : t.name),
      avatar: isBot && goblin ? "👺" : t.avatar,
      color: t.color,
      country: isBot ? (goblin ? "👺" : BOT_NAMES[(i - 1) % BOT_NAMES.length].country) : "🌍",
      pos: 0, shield: false, frozen: false, rolls: 0, isBot,
    });
  }
  return players;
}

// Round 63: a bigger, more exciting race standings row. Shows rank movement arrows,
// a chunky progress bar, and a glow when a player just moved. `compact` for fullscreen.
function StandingsRow({ p, rank, boardLen, isTurn, isYou, delta, compact }) {
  const pct = Math.min(100, (p.pos / boardLen) * 100);
  const moved = delta !== 0 && delta !== undefined;
  // Compact (full-screen column): two-line row so the name is always readable.
  if (compact) {
    return (
      <div
        className={`flex items-center gap-2 rounded-xl border-2 px-2 py-1.5 transition-all duration-500 ${
          isTurn ? "border-slate-900 bg-amber-100 shadow-[0_3px_0_0_rgba(15,23,42,0.9)]" : "border-slate-900/15 bg-white"
        } ${moved ? "ring-2 ring-amber-400 scale-[1.02]" : ""}`}
        data-testid={`fs-position-row-${rank}`}
      >
        <span className="w-5 text-[13px] text-center font-extrabold text-slate-500 shrink-0">
          {rank === 0 ? "🥇" : rank === 1 ? "🥈" : rank === 2 ? "🥉" : `${rank + 1}.`}
        </span>
        <span className="text-xl shrink-0">{p.avatar}</span>
        <div className="flex-1 min-w-0">
          <div className="truncate font-display font-bold on-bright text-[13px] leading-tight">
            {p.name}{isYou ? " (You)" : ""}{p.isBot ? " 🤖" : ""}
            {moved && (
              <span className={`ml-1 font-extrabold ${delta > 0 ? "text-emerald-600" : "text-rose-500"}`} data-testid={`fs-rank-delta-${rank}`}>
                {delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <div className="flex-1 h-2 rounded-full bg-slate-200 border border-slate-900/20 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: p.color }} />
            </div>
            <span className="font-mono-micro text-[11px] text-slate-500 shrink-0">{p.pos}/{boardLen}</span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl border-2 transition-all duration-500 ${
        isTurn ? "border-slate-900 bg-amber-100 shadow-[0_3px_0_0_rgba(15,23,42,0.9)]" : "border-slate-900/15 bg-white"
      } ${moved ? "ring-2 ring-amber-400 scale-[1.02]" : ""} px-3 py-2`}
      data-testid={`position-row-${rank}`}
    >
      <span className="w-7 text-base text-center font-extrabold text-slate-500">
        {rank === 0 ? "🥇" : rank === 1 ? "🥈" : rank === 2 ? "🥉" : `${rank + 1}.`}
      </span>
      <span className="text-2xl">{p.avatar}</span>
      <div className="flex-1 min-w-0">
        <div className="truncate font-display font-bold on-bright text-sm">
          {p.name}{isYou ? " (You)" : ""}{p.isBot ? " 🤖" : ""}
        </div>
        <div className="mt-1 h-2.5 rounded-full bg-slate-200 border border-slate-900/20 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: p.color }} />
        </div>
      </div>
      {moved && (
        <span className={`font-extrabold text-sm ${delta > 0 ? "text-emerald-600" : "text-rose-500"}`} data-testid={`rank-delta-${rank}`}>
          {delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`}
        </span>
      )}
      <span className="font-mono-micro text-xs w-12 text-right text-slate-500 shrink-0">{p.pos}/{boardLen}</span>
    </div>
  );
}

function GameScreen({ config, user, badge, crownKey, decorations, onExit, onWinRecorded, liveGames = [], onWatch, onPlayNow, onGuestCashIn = null, onGuestLock = null }) {
  const { theme, mode } = config;
  const boardLen = config.boardSize || 100;
  const boardRows = Math.max(3, Math.ceil(boardLen / 10));
  const [darkTick, setDarkTick] = useState(0);
  useEffect(() => {
    const obs = new MutationObserver(() => setDarkTick((n) => n + 1));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  const t = themePalette(theme);
  void darkTick;
  const [players, setPlayers] = useState(() =>
    mode === "online" ? [] : buildPlayers(mode, config.count, user?.name, config.goblin, config.sillyNames)
  );
  const prevPosRef = useRef(null); // Round 63: previous positions for rank movement
  const [rankDelta, setRankDelta] = useState([]); // Round 63: +climbed / -dropped per player
  useEffect(() => {
    if (prevPosRef.current) {
      setRankDelta(rankChanges(prevPosRef.current, players));
      prevPosRef.current = null;
      const t = setTimeout(() => setRankDelta([]), 2400);
      return () => clearTimeout(t);
    }
  }, [players]);
  const [turn, setTurn] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [tumbling, setTumbling] = useState(false);
  const [diceFace, setDiceFace] = useState(1);
  const [lastRoll, setLastRoll] = useState(null);
  const [log, setLog] = useState([`${t.mascot} Welcome to ${t.name}! Reach cell ${boardLen} to win the Golden Trophy!`]);
  const [mystery, setMystery] = useState(null);
  const [winner, setWinner] = useState(null);
  const [youIdx, setYouIdx] = useState(null);
  const [opponentLeft, setOpponentLeft] = useState(false);
  const [noRollEnded, setNoRollEnded] = useState(false); // Round 166: game ended by the 30s no-roll clock
  const [rollCountdown, setRollCountdown] = useState(null); // Round 166: seconds left before the no-roll ending
  const [lastInteractionTs, setLastInteractionTs] = useState(null);
  const [reactions, setReactions] = useState([]);
  const [rematchState, setRematchState] = useState("idle"); // idle | waiting
  const [spectatorCount, setSpectatorCount] = useState(0);
  const wsRef = useRef(null);
  const logRef = useRef(null);
  const winSent = useRef(false);
  const resultSent = useRef(false);
  const reactionId = useRef(0);
  const [replay, setReplay] = useState(null);
  const replayTimer = useRef(null);
  const winnerPosRef = useRef(null);
  const winnerNameRef = useRef(null);
  const replayDone = useRef(false);
  const [showWinDialog, setShowWinDialog] = useState(true);
  const [turnOverlay, setTurnOverlay] = useState(false);
  const [localRolls, setLocalRolls] = useState({});
  const [twisterChoice, setTwisterChoice] = useState(null); // { roller } — pending Time Twister target pick
  const [snakeCard, setSnakeCard] = useState(null); // species shown in the Fact Card modal
  const [savedMoves, setSavedMoves] = useState([]);
  const usedLuckyRef = useRef(null);
  const usedDoubleRef = useRef(null);
  const coinBaseline = useRef(null);
  const [coinsWon, setCoinsWon] = useState(0);
  const [coinMilestone, setCoinMilestone] = useState(0);
  const coinMilestoneTotal = useRef(0);
  const checkCoinMilestone = (newTotal) => {
    if (newTotal == null) return;
    const base = coinBaseline.current ?? newTotal;
    const hit = [50, 100, 200].find((m) => base < m && newTotal >= m);
    if (hit) {
      coinMilestoneTotal.current = newTotal;
      setCoinMilestone(hit);
    }
  };
  useEffect(() => {
    if (user) {
      fetch(`${API}/rewards/status`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((s) => {
          coinBaseline.current = s ? s.coins || 0 : 0;
          setSavedMoves(s?.saved_moves || []);
        })
        .catch(() => {});
    }
  }, [user]);



  const spendSavedMove = async (move) => {
    if (!user || mode === "online" || mode === "spectate" || winner || rolling) return;
    const idx = mode === "pass" ? turn : 0;
    const res = await fetch(`${API}/moves/use`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ move, theme, board_size: boardLen, pos: players[idx]?.pos || 0 }),
    }).catch(() => null);
    if (!res || !res.ok) {
      toast.error("That move isn't in your chest pouch anymore!");
      setSavedMoves((m) => m.filter((x) => x !== move));
      return;
    }
    const d = await res.json();
    setSavedMoves(d.saved_moves || []);
    if (move === "shield") {
      setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, shield: true } : p)));
      pushLog(`🛡️ Saved Snake Shield! ${players[idx]?.name} is protected from the next snake!`);
    } else if (move === "lucky") {
      usedLuckyRef.current = idx;
      pushLog(`🎁 Lucky Wind ready — ${players[idx]?.name}'s next roll gets +3!`);
    } else if (move === "double") {
      usedDoubleRef.current = idx;
      pushLog(`🎲 Double Roll ready — ${players[idx]?.name} rolls again after the next roll!`);
    }
    toast.success(`${move === "shield" ? "🛡️ Snake Shield" : move === "lucky" ? "🎁 Lucky Wind" : "🎲 Double Roll"} used!`);
  };
  const scrollToBoard = (delay = 0, behavior = "smooth") => {
    const run = () => {
      const el = boardContainerRef.current;
      if (!el) return;
      // keep the whole board visible below the sticky header on phones too —
      // measure the actual header height (it wraps taller on phones)
      const header = document.querySelector('[data-testid="app-header"]');
      const headerH = header ? header.getBoundingClientRect().height + 8 : 72;
      const top = el.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top: Math.max(0, top), behavior });
    };
    if (delay) setTimeout(run, delay);
    else run();
  };
  const twisterResolve = useRef(null);
  const playersRef = useRef(players);
  playersRef.current = players;

  const pickTwisterTarget = (targetIdx) => {
    sfx.mystery();
    const t = twisterChoice;
    setTwisterChoice(null);
    if (!t) return;
    if (t.online) {
      if (wsRef.current) {
        wsRef.current.send(JSON.stringify({ type: "reset_choice", target: targetIdx }));
      } else if (config.http) {
        fetch(`${API}/game/http/reset_choice`, {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ room_id: config.room.id, target: targetIdx }),
        }).catch(() => {});
      }
    } else {
      playersRef.current[targetIdx].pos = 1;
      setPlayers((ps) => ps.map((p, i) => (i === targetIdx ? { ...p, pos: 1 } : p)));
      pushLog(`⏪ Time Twister! ${playersRef.current[t.roller].name} sent ${playersRef.current[targetIdx].name} back to square 1!`);
    }
    const r = twisterResolve.current;
    twisterResolve.current = null;
    if (r) r();
  };
  const [boardSize, setBoardSize] = useState(100); // percent
  const [showFsPositions, setShowFsPositions] = useState(true); // race positions always shown in full screen (closable, reopens with 🏁)
  const [isFullscreen, setIsFullscreen] = useState(false);
  const boardContainerRef = useRef(null);

  // Round 62: total full screen — size the board to fill the height, column hugging its right edge
  const boardContainerRef2 = useRef(null);
  const [fsBoardPx, setFsBoardPx] = useState(null);
  useEffect(() => {
    if (!isFullscreen) { setFsBoardPx(null); return; }
    const el = boardContainerRef2.current;
    if (!el) return;
    const compute = () => {
      // side column ≈ 210px (desktop) / 80px (phone) + gaps; chips are hidden in full screen
      const narrow = window.innerWidth <= 640;
      // Round 63 fix: reserve a readable minimum for the dice+standings column,
      // and shrink the board to fit whatever width remains.
      const colW = narrow ? 148 : 244;
      const gap = 16 + 24; // flex gap + container padding
      const availW = el.clientWidth - colW - gap;
      const availH = el.clientHeight - 24;
      const hByHeight = availH * (10 / boardRows);
      const base = Math.min(availW, hByHeight);
      setFsBoardPx(Math.max(180, Math.round(base * (boardSize / 100))));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen, boardSize, boardRows]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    sfx.click();
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (boardContainerRef.current) {
        await boardContainerRef.current.requestFullscreen();
      }
    } catch {
      toast.error("Fullscreen isn't available on this device");
    }
  };

  const pushLog = useCallback((msg) => setLog((l) => [...l.slice(-30), msg]), []);

  const pushReaction = useCallback((emoji, mine) => {
    reactionId.current += 1;
    const id = reactionId.current;
    setReactions((r) => [...r, { id, emoji, mine }]);
    setTimeout(() => setReactions((r) => r.filter((x) => x.id !== id)), 2600);
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  // online setup
  useEffect(() => {
    if ((mode !== "online" && mode !== "spectate") || !config.room) return;
    const room = config.room;
    if (mode === "online") {
      setYouIdx(config.you);
      setPlayers(room.players.map((p, i) => ({
        ...p,
        color: TOKENS[i].color,
        isBot: false,
        name: i === config.you ? `${p.name} (You)` : p.name,
        country: p.country || "🌍",
      })));
      const others = room.players.filter((_, i) => i !== config.you).map((p) => `${p.name} ${p.country || ""}`.trim());
      pushLog(room.players.length > 2 ? `Group game! Playing with ${others.join(", ")}! You are ${TOKENS[config.you].avatar} ${TOKENS[config.you].name}.` : `Matched with ${others[0] || "an explorer"}! You are ${TOKENS[config.you].avatar} ${TOKENS[config.you].name}.`);
    } else {
      setYouIdx(null);
      setPlayers(room.players.map((p, i) => ({ ...p, color: TOKENS[i].color, isBot: false, country: p.country || "🌍" })));
      pushLog(`👀 Watching ${room.players[0].name} vs ${room.players[1].name} live! Cheer with emojis below.`);
    }
    setTurn(room.turn);
  }, [mode, config, pushLog]);

  useEffect(() => {
    if (mode !== "online" && mode !== "spectate") return;
    if (!config.ws) return;
    const ws = config.ws;
    wsRef.current = ws;
    const handler = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === "update") {
        if (msg.room && msg.room.last_interaction) setLastInteractionTs(msg.room.last_interaction); // Round 166
        handleRemoteUpdate(msg);
      } else if (msg.type === "game_no_roll") {
        setNoRollEnded(true);
        if (msg.room && msg.room.players) setPlayers(msg.room.players.map((p, i) => ({ ...p, color: TOKENS[i].color, isBot: false, country: p.country || "🌍" })));
        pushLog("KA-BOOM! Game over — nobody rolled for 30 seconds!");
      } else if (msg.type === "reset_applied") {
        setPlayers(msg.room.players.map((p, i) => ({ ...p, color: TOKENS[i].color, isBot: false, country: p.country || "🌍" })));
        sfx.mystery();
        pushLog(msg.message);
        setMystery({ type: "reset", message: msg.message });
        scrollToBoard();
      } else if (msg.type === "opponent_left") {
        setOpponentLeft(true);
        pushLog(mode === "spectate" ? "The game ended — a player left." : "Your rival left the expedition.");
        toast.info("Opponent left the game");
      } else if (msg.type === "player_joined") {
        setPlayers((ps) => {
          const joined = msg.room.players.slice(ps.length);
          joined.forEach((p) => pushLog(`${p.avatar} ${p.name} ${p.country || ""} joined the game!`));
          toast.success(`${joined[joined.length - 1]?.name || "An explorer"} joined the game!`);
          return msg.room.players.map((p, i) => {
            const existing = ps[i];
            return existing
              ? { ...existing, ...p, color: TOKENS[i].color }
              : { ...p, color: TOKENS[i].color, isBot: false, country: p.country || "🌍" };
          });
        });
      } else if (msg.type === "spectator_count") {
        setSpectatorCount(msg.count);
      } else if (msg.type === "cheer") {
        pushReaction(msg.emoji, false);
        pushLog(`${msg.from || "A fan"} cheers ${msg.emoji}`);
      } else if (msg.type === "reaction") {
        pushReaction(msg.emoji, false);
      } else if (msg.type === "chat") {
        pushLog(`${msg.from}: “${msg.text}”`);
        toast(`${msg.from}: ${msg.text}`, { icon: "💬" });
      } else if (msg.type === "rematch_waiting") {
        pushLog("Rematch requested! Waiting for your rival...");
      } else if (msg.type === "rematch_start") {
        const room = msg.room;
        setRematchState("idle");
        setWinner(null);
        setLastRoll(null);
        setDiceFace(1);
        setOpponentLeft(false);
        setPlayers(room.players.map((p, i) => ({
          ...p, color: TOKENS[i].color, isBot: false,
          name: youIdx !== null && i === youIdx ? `${p.name.replace(" (You)", "")} (You)` : p.name.replace(" (You)", ""),
        })));
        setTurn(room.turn);
        pushLog("Rematch! The board is reset. Good luck!");
        toast.success("Rematch started!");
      }
    };
    ws.addEventListener("message", handler);
    return () => ws.removeEventListener("message", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, config, youIdx]);

  // HTTPS game fallback: when there's no live socket, poll the game state and feed the
  // same handler so dice rolls, turns, rematch, watch updates and game end all work.
  const seenSeqRef = useRef(config.room?.seq || 0);
  const httpQueueRef = useRef([]);
  const httpDrainingRef = useRef(false);
  const handlerRef = useRef(null);
  handlerRef.current = (msg) => {
    if (msg.type === "update") { if (msg.room && msg.room.last_interaction) setLastInteractionTs(msg.room.last_interaction); handleRemoteUpdate(msg); }
    else if (msg.type === "reset_applied") {
      setPlayers(msg.room.players.map((p, i) => ({ ...p, color: TOKENS[i].color, isBot: false, country: p.country || "🌍" })));
      sfx.mystery();
      pushLog(msg.message);
      setMystery({ type: "reset", message: msg.message });
    } else if (msg.type === "opponent_left") {
      setOpponentLeft(true);
      pushLog(mode === "spectate" ? "The game ended — a player left." : "Your rival left the expedition.");
    } else if (msg.type === "game_no_roll") {
      // Round 166: nobody rolled for 30s — big friendly explosion for everyone
      setNoRollEnded(true);
      if (msg.room && msg.room.players) setPlayers(msg.room.players.map((p, i) => ({ ...p, color: TOKENS[i].color, isBot: false, country: p.country || "🌍" })));
      pushLog("KA-BOOM! Game over — nobody rolled for 30 seconds!");
    } else if (msg.type === "rematch_start") {
      const room = msg.room;
      setRematchState("idle"); setWinner(null); setLastRoll(null); setDiceFace(1); setOpponentLeft(false); setNoRollEnded(false);
      setPlayers(room.players.map((p, i) => ({ ...p, color: TOKENS[i].color, isBot: false })));
      setTurn(room.turn);
      pushLog("Rematch! The board is reset. Good luck!");
    } else if (msg.type === "player_joined") {
      setPlayers(msg.room.players.map((p, i) => ({ ...p, color: TOKENS[i].color, isBot: false, country: p.country || "🌍" })));
      setTurn(msg.room.turn);
    }
  };
  const drainHttpQueue = async () => {
    if (httpDrainingRef.current) return;
    httpDrainingRef.current = true;
    while (httpQueueRef.current.length) {
      const m = httpQueueRef.current.shift();
      try { await handlerRef.current(m); } catch (e) {}
    }
    httpDrainingRef.current = false;
  };
  const enqueueHttpMsg = (m) => {
    if (!m || typeof m.seq !== "number") return;
    if (m.seq <= seenSeqRef.current) return; // dedupe
    seenSeqRef.current = m.seq;
    httpQueueRef.current.push(m);
    drainHttpQueue();
  };
  useEffect(() => {
    if (!config.http || !config.room?.id) return;
    let alive = true;
    let timer = null;
    const tick = async () => {
      if (!alive) return;
      try {
        const spectate = mode === "spectate" ? "&spectate=1" : "";
        const r = await fetch(`${API}/game/http/state?room_id=${config.room.id}&since_seq=${seenSeqRef.current}${spectate}`, { credentials: "include" });
        const d = await r.json();
        if (alive && d) {
          if (d.room && d.room.last_interaction) setLastInteractionTs(d.room.last_interaction); // Round 166
          if (d.room && d.room.ended_no_roll) setNoRollEnded(true); // Round 166
          if (d.gone) {
            setOpponentLeft(true);
          } else {
            (d.feed || []).forEach(enqueueHttpMsg);
            if (typeof d.spectators === "number") setSpectatorCount(d.spectators);
          }
        }
      } catch (e) {}
      if (alive) timer = setTimeout(tick, winner ? 3000 : 1100);
    };
    tick();
    const onVis = () => { if (!document.hidden) tick(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { alive = false; if (timer) clearTimeout(timer); document.removeEventListener("visibilitychange", onVis); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.http, config.room && config.room.id, mode, winner]);

  // Round 172: fast-forward — speeds up a lone human's robot opponents (3x shorter
  // pauses on bot turns only). Signed-in only, only when exactly one human plays robots.
  const isLoneHumanVsBots = mode === "bots" && players.filter((p) => !p.isBot).length === 1;
  const [ffOn, setFfOn] = useState(() => { try { return localStorage.getItem("slw-ff") === "1"; } catch (e) { return false; } });
  const ffActive = ffOn && isLoneHumanVsBots && !!(players[turn] && players[turn].isBot);
  const ffRef = useRef(false);
  useEffect(() => { ffRef.current = ffOn && isLoneHumanVsBots; }, [ffOn, isLoneHumanVsBots]);
  const dly = (ms) => delay(ffRef.current && playersRef.current[turn]?.isBot ? Math.max(30, Math.round(ms / 3)) : ms);
  const toggleFf = () => {
    if (!user) { sfx.click(); toast.info("Sign in to use Fast forward!", { icon: "⏩" }); return; }
    sfx.click();
    setFfOn((v) => { const nv = !v; try { localStorage.setItem("slw-ff", nv ? "1" : "0"); } catch (e) {} return nv; });
  };

  const animatePath = async (basePlayers, idx, path) => {
    for (const cell of path) {
      await dly(240);
      sfx.step();
      setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, pos: cell } : p)));
    }
    return basePlayers;
  };

  const animateRungTravel = async (idx, from, to) => {
    const steps = Math.max(3, Math.min(12, Math.round(Math.abs(to - from) / 3)));
    for (let s = 1; s <= steps; s++) {
      setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, pos: from, rungF: s / steps, rungTo: to } : p)));
      if (s % 2 === 1) sfx.step();
      await dly(110);
    }
    setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, pos: to, rungF: undefined, rungTo: undefined } : p)));
  };

  const processEvents = async (events, extra) => {
    let cursor = extra?.path?.length ? extra.path[extra.path.length - 1] : null;
    for (const ev of events) {
      if (ev.type === "snake") sfx.snake();
      else if (ev.type === "ladder") { if (theme === "party") sfx.disco(); else sfx.ladder(); }
      else if (ev.type === "bounce") sfx.snake();
      else if (ev.type === "freeze") { setMystery(ev); scrollToBoard(300); }
      else if (ev.type === "reset_pending" && extra) {
        if (extra.online) {
          // online: server already skipped turn order correctly; only the roller picks
          if (extra.roller === extra.youIdx) {
            setTwisterChoice({ roller: extra.roller, online: true });
            await new Promise((resolve) => { twisterResolve.current = resolve; });
          } else {
            pushLog(ev.message);
            await dly(600);
          }
        } else {
          const rollerP = playersRef.current[extra.roller];
          if (rollerP?.isBot) {
            const others = playersRef.current.map((_, i) => i).filter((i) => i !== extra.roller);
            const j = others[Math.floor(Math.random() * others.length)];
            playersRef.current[j].pos = 1;
            setPlayers((ps) => ps.map((p, i) => (i === j ? { ...p, pos: 1 } : p)));
            pushLog(`⏪ Time Twister! ${rollerP.name} sent ${playersRef.current[j].name} back to square 1!`);
            await dly(500);
          } else {
            setTwisterChoice({ roller: extra.roller });
            await new Promise((resolve) => { twisterResolve.current = resolve; });
          }
        }
      }
      else if (["lucky", "swap", "shield", "shield_block", "double", "teleport", "reset"].includes(ev.type)) { setMystery(ev); scrollToBoard(300); }
      else if (ev.type === "win") { /* win sound only from the celebration, keep silence between rolls */ }
      pushLog(ev.message);
      if ((ev.type === "snake" || ev.type === "ladder") && extra && ev.from === cursor) {
        await dly(420);
        await animateRungTravel(extra.roller, ev.from, ev.to);
        cursor = ev.to;
        if (ev.type === "snake") {
          const hit = markSnakeMet(theme, ev.from);
          if (hit.isNew) {
            toast.success(`🐍 New snake for your Field Guide: ${hit.species.name}!`, { duration: 5000 });
          }
        }
        await dly(180);
      } else if (ev.type === "teleport" && extra && cursor !== null) {
        await dly(420);
        setPlayers((ps) => ps.map((p, i) => (i === extra.roller ? { ...p, pos: ev.to } : p)));
        cursor = ev.to;
        await dly(250);
      } else if (ev.type === "lucky" && extra && cursor !== null) {
        cursor = Math.min(boardLen, cursor + 3);
        setPlayers((ps) => ps.map((p, i) => (i === extra.roller ? { ...p, pos: cursor } : p)));
      } else {
        await dly(ev.type === "snake" || ev.type === "ladder" ? 650 : 500);
      }
    }
  };

  const handleRemoteUpdate = async (msg) => {
    setLocalRolls((lr) => ({ ...lr, [msg.roller]: (lr[msg.roller] || 0) + 1 }));
    setRolling(true);
    setTumbling(true);
    setDiceFace(msg.roll);
    await dly(600);
    setTumbling(false);
    setLastRoll(msg.roll);
    await animatePath(msg.room.players, msg.roller, msg.path || []);
    prevPosRef.current = playersRef.current.map((p) => p.pos); // Round 63: snapshot before the move
    setPlayers(msg.room.players.map((p, i) => ({
      ...p, color: TOKENS[i].color,
      name: youIdx !== null && i === youIdx ? `${p.name.replace(" (You)", "")} (You)` : p.name.replace(" (You)", ""),
    })));
    await processEvents(msg.events, { roller: msg.roller, path: msg.path || [], online: true, youIdx });
    setTurn(msg.room.turn);
    if (msg.room.over && msg.room.winner !== null && msg.room.winner !== undefined) {
      const w = msg.room.players[msg.room.winner];
      setWinner({ ...w, avatar: TOKENS[msg.room.winner].avatar });
    }
    setRolling(false);
  };

  const sendCheer = (emoji) => {
    if (!wsRef.current) return;
    sfx.click();
    pushReaction(emoji, true);
    wsRef.current.send(JSON.stringify({ type: "cheer", emoji }));
  };

  const sendReaction = (emoji) => {
    if (!wsRef.current) return;
    sfx.click();
    pushReaction(emoji, true);
    wsRef.current.send(JSON.stringify({ type: "reaction", emoji }));
  };

  const sendPhrase = (text) => {
    if (!wsRef.current) return;
    sfx.click();
    pushLog(`You: “${text}”`);
    wsRef.current.send(JSON.stringify({ type: "chat", text }));
  };

  const requestRematch = () => {
    if (rematchState === "waiting") return;
    if (wsRef.current) {
      sfx.go();
      setRematchState("waiting");
      wsRef.current.send(JSON.stringify({ type: "rematch" }));
      return;
    }
    if (!config.http) return;
    sfx.go();
    setRematchState("waiting");
    fetch(`${API}/game/http/rematch`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room_id: config.room.id }),
    }).catch(() => {});
  };

  const doLocalRoll = async () => {
    if (rolling || winner) return;
    setRolling(true);
    const roll = 1 + Math.floor(Math.random() * 6);
    sfx.roll();
    setTumbling(true);
    const spins = [3, 1, 5, 2, 6, 4, roll];
    for (const f of spins) { setDiceFace(f); await dly(90); }
    setTumbling(false);
    setLastRoll(roll);

    setPlayers((prev) => {
      prevPosRef.current = prev.map((p) => p.pos); // Round 63: snapshot before the move
      const draft = prev.map((p) => ({ ...p }));
      const result = applyRoll(draft, turn, roll, theme, boardLen);
      // saved chest moves (robot games & Play with Friends only)
      if (usedLuckyRef.current === turn && !result.winner) {
        draft[turn].pos = Math.min(boardLen, draft[turn].pos + 3);
        result.events.push({ type: "lucky", message: `🎁 Saved Lucky Wind! ${draft[turn].name} blows forward 3 squares!` });
        usedLuckyRef.current = null;
      }
      if (usedDoubleRef.current === turn && !result.winner) {
        result.events.push({ type: "double", message: `🎲 Saved Double Roll! ${draft[turn].name} rolls again!` });
        result.next = turn;
        usedDoubleRef.current = null;
      }
      (async () => {
        await animatePath(draft, turn, result.path);
        setPlayers(draft.map((p) => ({ ...p })));
        await processEvents(result.events, { roller: turn, path: result.path });
        if (result.winner) {
          setWinner({ ...draft[turn] });
          maybeRecordWin(draft[turn]);
          if (user && mode === "pass" && !draft[turn].isBot) {
            fetch(`${API}/rewards/status`, { credentials: "include" })
              .then((r) => (r.ok ? r.json() : null))
              .then((s) => { if (s && s.coins > coinBaseline.current) { setCoinsWon(s.coins - coinBaseline.current); checkCoinMilestone(s.coins); } })
              .catch(() => {});
          }
          if (draft[turn].isBot) reportLocalResult("loss", draft[turn].name);
          if (mode === "pass" && user) {
            toast.info("Playing with friends on this device — wins here don't give coins or snake gifts. Win online or vs robots to earn them!", { duration: 5000 });
          }
        } else {
          setTurn(result.next);
        }
        setRolling(false);
      })();
      return prev;
    });
  };

  const httpRollInflight = useRef(false);
  const doOnlineRoll = () => {
    if (rolling || winner) return;
    if (wsRef.current) {
      sfx.roll();
      wsRef.current.send(JSON.stringify({ type: "roll" }));
      return;
    }
    // HTTPS fallback: roll over polling when the live connection isn't up
    if (!config.http || httpRollInflight.current) return;
    httpRollInflight.current = true;
    sfx.roll();
    fetch(`${API}/game/http/roll`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room_id: config.room.id }),
    })
      .then((r) => r.json())
      .then((d) => {
        httpRollInflight.current = false;
        if (d && d.ok && d.update) enqueueHttpMsg(d.update);
        else if (d && d.error && d.error !== "Not your turn yet!") toast.error(d.error);
      })
      .catch(() => { httpRollInflight.current = false; });
  };

  const maybeRecordWin = (w) => {
    if (winSent.current) return;
    if (mode === "online") return; // server records online wins
    if (mode === "bots" && w.isBot) return;
    winSent.current = true;
    // Round 105: beating the Goblin counts "Goblins slain" — bragging rights, no coins
    if (config.goblin) {
      fetch(`${API}/goblin/result`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ won: true, guest_token: getGuestToken() }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d && d.goblins_slain) toast.success(`👺 Goblin slain! That's ${d.goblins_slain} for you!`, { duration: 5000 }); })
        .catch(() => {});
    }
    fetch(`${API}/leaderboard/win`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        name: user?.name || w.name,
        avatar: badge?.avatar || w.avatar,
        country: badge?.country || "🌍",
        theme,
        rolls: w.rolls,
        mode,
        players: players.map((p) => ({ name: p.name, avatar: p.avatar, country: p.country, pos: p.pos, isBot: Boolean(p.isBot) })),
        guest_token: getGuestToken(),
      }),
    }).then(() => {
      onWinRecorded();
      if (!user) {
        // Round 151: guests no longer collect coins — show the "sign in to cash in" popup.
        // Round 161: the cash-in popup covers the "sign in" nudge; don't stack a league
        // teaser on top (one popup at a time) — the league teaser lives on the tables.
        onGuestCashIn && onGuestCashIn(100);
      }
      if (user) {
        fetch(`${API}/rewards/status`, { credentials: "include" })
          .then((r) => (r.ok ? r.json() : null))
          .then((s) => {
            if (s && s.coins > coinBaseline.current) {
              const gained = s.coins - coinBaseline.current;
              setCoinsWon(gained);
              checkCoinMilestone(s.coins);
              toast.success(`🪙 You won ${gained} coins!`, { duration: 6000 });
            }
            window.dispatchEvent(new Event("slw-wallet-refresh")); // Round 136: wallet updates straight away after wins/rewards
          })
          .catch(() => {});
        fetch(`${API}/gifts`, { credentials: "include" })
          .then((gr) => (gr.ok ? gr.json() : null))
          .then((gd) => {
            const newest = gd?.gifts?.[0];
            if (newest && newest.source === "win") {
              toast.success(`🐍 You won a snake picture: ${newest.species}! It's on your home page wall.`, { duration: 6000 });
            }
          })
          .catch(() => {});
      }
    }).catch(() => {});
  };

  const reportLocalResult = (result, winnerName = null) => {
    if (resultSent.current || !user || mode === "online" || mode === "pass" || mode === "spectate") return;
    resultSent.current = true;
    fetch(`${API}/history/result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        theme,
        mode,
        result,
        won: false,
        rolls: players[0]?.rolls || 0,
        players: players.map((p) => `${p.avatar} ${p.name}${winnerName && p.name === winnerName ? " 🏆" : ""}`),
      }),
    }).catch(() => {});
  };

  // Track rolls per player (local games count via applyRoll; online counts locally from updates)
  const myRolls = mode === "online" ? (localRolls[youIdx ?? -1] || 0) : (players[0]?.rolls || 0);

  // Turn overlay: flash whose turn it is over the board for 2 seconds on every turn change
  useEffect(() => {
    if (winner) return;
    setTurnOverlay(true);
    // friendly chime when it becomes YOUR turn (not for bots/rivals/spectators)
    const mine = mode === "online" ? turn === youIdx : mode === "spectate" ? false : !(players[turn]?.isBot);
    if (mine) { /* turn chime removed (Round 55): silence between rolls */ }
    const id = setTimeout(() => setTurnOverlay(false), ffRef.current && players[turn]?.isBot ? 700 : 2000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  // Winning replay: when someone wins, rewind to square 90 and replay the final climb in slow motion
  useEffect(() => {
    if (!winner) { replayDone.current = false; winnerPosRef.current = null; setShowWinDialog(true); return; }
    // a win always leaves full screen so the winner dialog, summary and share buttons show normally
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    const idx = players.findIndex((p) => p.name === winner.name);
    if (idx < 0 || players[idx].pos !== boardLen || replayDone.current) return;
    replayDone.current = true;
    winnerPosRef.current = idx;
    winnerNameRef.current = winner.name;
    setShowWinDialog(false);
    setReplay({ idx, name: winner.name });
    const replayFrom = Math.max(1, boardLen - 10);
    setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, pos: replayFrom } : p)));
    pushLog(`🎬 Winning replay! Watch ${winner.name}'s final climb...`);
    let n = replayFrom;
    replayTimer.current = setInterval(() => {
      n += 1;
      sfx.step();
      setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, pos: n } : p)));
      if (n >= boardLen) {
        clearInterval(replayTimer.current);
        replayTimer.current = null;
        sfx.win();
        setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, rungF: undefined, rungTo: undefined } : p)));
        setReplay(null);
        setShowWinDialog(true);
      }
    }, 480);
    return () => { if (replayTimer.current) { clearInterval(replayTimer.current); replayTimer.current = null; } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner]);

  const skipReplay = () => {
    if (replayTimer.current) { clearInterval(replayTimer.current); replayTimer.current = null; }
    const idx = winnerPosRef.current;
    if (idx != null) setPlayers((ps) => ps.map((p, i) => (i === idx ? { ...p, pos: boardLen, rungF: undefined, rungTo: undefined } : p)));
    setReplay(null);
    setShowWinDialog(true);
  };
  // bot auto-turns
  useEffect(() => {
    if (mode === "online" || winner || rolling) return;
    const p = players[turn];
    if (p && p.isBot) {
      const id = setTimeout(() => doLocalRoll(), ffRef.current ? 380 : 1100);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, winner, rolling, players, mode]);

  const current = players[turn];
  const isSpectator = mode === "spectate";
  const isMyTurn = isSpectator ? false : (mode === "online" ? turn === youIdx && !opponentLeft : current && !current.isBot);
  const canRoll = !rolling && !winner && isMyTurn && !isSpectator;

  // Round 166: visible countdown when an online game goes quiet — based on the server's
  // last-interaction clock, reset on every roll. Any interaction counts.
  useEffect(() => {
    if ((mode !== "online" && mode !== "spectate") || winner || noRollEnded || opponentLeft) { setRollCountdown(null); return; }
    if (!lastInteractionTs) { setRollCountdown(null); return; }
    const id = setInterval(() => {
      const idle = Math.floor(Date.now() / 1000 - lastInteractionTs);
      const left = 30 - idle;
      setRollCountdown(left > 0 && left <= 10 ? left : null);
    }, 500);
    return () => clearInterval(id);
  }, [mode, winner, noRollEnded, opponentLeft, lastInteractionTs]);
  const currentRollerName = players[turn] ? players[turn].name : "Someone";
  // Round 90: spacebar rolls the dice (keyboard shortcut for the player's own turn)
  useEffect(() => {
    if (!canRoll) return;
    const onKey = (e) => {
      if (e.code !== "Space" && e.key !== " ") return;
      if (e.repeat) return;
      const el = e.target;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      e.preventDefault();
      if (mode === "online") doOnlineRoll(); else doLocalRoll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canRoll, mode, turn]);

  // Round 168: voice rolling — say "roll" or "shake" on your own turn. Web Speech API,
  // OFF by default, only listens during your turn, never records/stores audio. Hidden in
  // browsers without support.
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const voiceRecogRef = useRef(null);
  const voiceSupported = typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  useEffect(() => {
    if (!voiceOn || !voiceSupported || !canRoll) {
      if (voiceRecogRef.current) { try { voiceRecogRef.current.stop(); } catch (e) {} voiceRecogRef.current = null; setVoiceListening(false); }
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec;
    try {
      rec = new SR();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = "en-US";
      rec.maxAlternatives = 3;
      rec.onstart = () => setVoiceListening(true);
      rec.onend = () => {
        setVoiceListening(false);
        voiceRecogRef.current = null;
        // restart if still on & still our turn (recognition auto-stops after silence)
        if (voiceOn && canRoll) {
          setTimeout(() => { try { if (voiceOn && canRoll && !voiceRecogRef.current) { const r2 = new SR(); r2.continuous = true; r2.lang = "en-US"; r2.onresult = rec.onresult; r2.onend = rec.onend; r2.onstart = rec.onstart; r2.start(); voiceRecogRef.current = r2; } } catch (e) {} }, 300);
        }
      };
      rec.onresult = (e) => {
        const last = e.results[e.results.length - 1];
        const text = Array.from(last).map((a) => a.transcript.toLowerCase()).join(" ");
        if (/\b(roll|shake)\b/.test(text)) {
          if (mode === "online") doOnlineRoll(); else doLocalRoll();
        }
      };
      rec.onerror = () => setVoiceListening(false);
      rec.start();
      voiceRecogRef.current = rec;
    } catch (e) { setVoiceOn(false); }
    return () => {
      if (rec) { try { rec.stop(); } catch (e) {} }
      voiceRecogRef.current = null;
      setVoiceListening(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceOn, canRoll, mode, turn]);
  const toggleVoice = () => {
    if (!voiceSupported) { toast.info("Voice rolling isn't available in this browser."); return; }
    sfx.click();
    setVoiceOn((v) => {
      if (!v) toast.success("🎤 Voice rolling on! Say \"roll\" or \"shake\" on your turn. Some browsers send speech to their provider to recognise it.", { duration: 6000 });
      return !v;
    });
  };
  // Round 64/70: tell the player the ideal roll before they roll. Show it from the very
  // start of their turn (before they touch the dice), right next to the dice, and keep it
  // until they roll. Dice stay fair and random — this only advises.
  const isPlayersTurn = isMyTurn && !winner && !isSpectator && !!current;
  const hint = isPlayersTurn ? idealRoll(current.pos, theme, boardLen) : null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10" data-testid="game-screen">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500">{t.flag} {t.place} Board</div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">{t.name}</h2>
        </div>
        <button data-testid="exit-game-button" onClick={() => { if (mode === "bots" && !winner && players.some((p) => p.pos > 0)) reportLocalResult("abandoned"); onExit(); }} className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold hover:bg-rose-500 hover:text-white">
          Leave Game
        </button>
      </div>

      {/* Round 172: fast-forward for a lone human vs robots. Signed-in only; guests get a
          faded button that opens the sign-in pop-up. Hidden with 2+ humans / online / watching. */}
      {isLoneHumanVsBots && !isSpectator && !winner && (
        <div className="mb-4 flex items-center justify-center" data-testid="fast-forward-control">
          <button
            data-testid="fast-forward-toggle"
            onClick={() => { if (!user) { onGuestLock && onGuestLock("Fast forward"); return; } toggleFf(); }}
            aria-pressed={ffOn}
            className={`toy-btn rounded-xl px-4 py-2.5 font-display font-bold text-sm flex items-center gap-2 border-2 border-slate-900 ${user ? (ffOn ? "bg-amber-400 hover:bg-slate-900 hover:text-white" : "bg-white hover:bg-amber-100") : "bg-white opacity-60"}`}
          >
            ⏩ Fast forward {user ? (ffOn ? "ON" : "OFF") : ""}
          </button>
        </div>
      )}

      {/* Round 168: voice rolling toggle (own turn only, OFF by default). Hidden if unsupported. */}
      {voiceSupported && !isSpectator && !winner && (
        <div className="mb-4 flex items-center justify-center gap-2" data-testid="voice-roll-control">
          <button
            data-testid="voice-roll-toggle"
            onClick={toggleVoice}
            aria-pressed={voiceOn}
            className={`toy-btn rounded-xl px-4 py-2.5 font-display font-bold text-sm flex items-center gap-2 border-2 border-slate-900 ${voiceOn ? "bg-emerald-400 hover:bg-slate-900 hover:text-white" : "bg-white hover:bg-emerald-100"}`}
          >
            {voiceOn ? <Mic size={16} /> : <MicOff size={16} />} 🎤 Voice rolling {voiceOn ? "ON" : "OFF"}
          </button>
          {voiceListening && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600" data-testid="voice-listening-indicator" aria-live="polite">
              <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span></span>
              listening — say "roll" or "shake"
            </span>
          )}
        </div>
      )}

      {/* Round 88/89: a kind note for watchers when the game ends. Biggest button = play now; watch-another is the smaller secondary option */}
      {isSpectator && winner && (
        <div className="mb-6 rounded-2xl border-[3px] border-slate-900 bg-amber-100 px-5 py-4" data-testid="spectator-game-ended">
          <div className="font-display font-extrabold text-lg mb-1">🎉 Game over! {winner.name} won!</div>
          <p className="font-semibold text-slate-600 text-sm mb-4">Thanks for watching! Now it's your turn — start your own adventure!</p>
          <div className="mb-3">
            <button data-testid="spectator-play-now-button" onClick={onPlayNow} className="toy-btn rounded-2xl bg-rose-400 px-7 py-4 font-display font-extrabold text-lg sm:text-xl hover:bg-slate-900 hover:text-white">
              🎲 Start Your Own Game — Play Now!
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-1">Or keep watching:</span>
            {(() => { const others = liveGames.filter((g) => g.room_id !== (config.room && config.room.id)); return others.length ? others.slice(0, 3).map((g, i) => (
              <button key={g.room_id} data-testid={`watch-next-${i}`} onClick={() => onWatch(g.room_id)} className="toy-btn rounded-xl bg-white border-[3px] border-slate-900 px-3 py-1.5 font-display font-bold text-xs hover:bg-slate-900 hover:text-white">
                👀 {g.players.map((p) => p.name).join(" vs ")}
              </button>
            )) : <span className="text-xs font-semibold text-slate-400" data-testid="watch-next-none">No other live games right now.</span>; })()}
            <button data-testid="spectator-home-button" onClick={onExit} className="rounded-xl px-3 py-1.5 font-display font-bold text-xs text-slate-500 underline hover:text-slate-900">Back home</button>
          </div>
        </div>
      )}

      {/* Round 166: visible countdown when the current roller hasn't rolled in a while */}
      {rollCountdown !== null && !winner && !noRollEnded && (
        <div className="mb-4 rounded-xl border-[3px] border-slate-900 bg-amber-200 px-4 py-2 text-center" data-testid="no-roll-countdown">
          <span className="font-display font-bold text-sm on-bright">⏳ {currentRollerName}, roll in {rollCountdown}… {rollCountdown - 1 > 0 ? rollCountdown - 1 : ""}</span>
        </div>
      )}

      {/* Round 166: KA-BOOM! — the 30-second no-roll ending for all players + watchers */}
      {noRollEnded && (
        <motion.div
          className="mb-6 rounded-3xl border-[3px] border-slate-900 bg-gradient-to-br from-orange-400 via-rose-400 to-amber-300 px-6 py-8 text-center overflow-hidden relative"
          data-testid="no-roll-explosion"
          initial={{ scale: 0.3, opacity: 0, rotate: -8 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
        >
          <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 1.2 }} className="text-7xl mb-3" aria-hidden="true">💥</motion.div>
          <div className="font-display font-extrabold text-4xl sm:text-5xl mb-2 text-white drop-shadow-[0_3px_0_rgba(15,23,42,0.9)] tracking-tight">KA-BOOM!</div>
          <p className="font-display font-bold text-lg text-slate-900 mb-5" data-testid="no-roll-message">Game over — nobody rolled for 30 seconds!</p>
          <div className="flex flex-wrap justify-center gap-3">
            {!isSpectator && (
              <button data-testid="no-roll-play-now" onClick={onPlayNow} className="toy-btn rounded-2xl bg-white border-[3px] border-slate-900 px-7 py-4 font-display font-extrabold text-lg hover:bg-slate-900 hover:text-white">
                🎲 Play Now!
              </button>
            )}
            <button data-testid="no-roll-home" onClick={onExit} className="toy-btn rounded-2xl bg-slate-900 text-white border-[3px] border-slate-900 px-7 py-4 font-display font-bold text-lg hover:bg-white hover:text-slate-900">
              Back home
            </button>
          </div>
        </motion.div>
      )}

      {/* Round 128: everyone else left — end the game kindly for the last player (and watchers) */}
      {mode !== "bots" && opponentLeft && !winner && (
        <div className="mb-6 rounded-2xl border-[3px] border-slate-900 bg-amber-100 px-5 py-5 text-center" data-testid="game-ended-empty">
          <div className="text-4xl mb-2">🌅</div>
          <div className="font-display font-extrabold text-xl mb-1">Everyone else has left the game</div>
          <p className="font-semibold text-slate-600 text-sm mb-4">{isSpectator ? "This game has ended. Thanks for watching!" : "No winner this time — but the next adventure is one tap away!"}</p>
          {!isSpectator && (
            <div className="mb-3">
              <button data-testid="empty-play-now-button" onClick={onPlayNow} className="toy-btn rounded-2xl bg-rose-400 px-7 py-4 font-display font-extrabold text-lg sm:text-xl hover:bg-slate-900 hover:text-white">
                🎲 Instant Game — Play Now!
              </button>
            </div>
          )}
          <div>
            <button data-testid="empty-home-button" onClick={onExit} className="rounded-xl px-4 py-2 font-display font-bold text-sm text-slate-500 underline hover:text-slate-900">Back home</button>
          </div>
        </div>
      )}

      {current && !winner && !opponentLeft && (!canRoll || myRolls < 2) && (
        <div
          data-testid="go-indicator-banner"
          className={`mb-6 rounded-2xl border-[3px] border-slate-900 px-5 py-4 flex items-center gap-4 ${canRoll ? "go-pulse bg-amber-300" : "bg-slate-100"}`}
        >
          <div className="w-12 h-12 rounded-full border-[3px] border-slate-900 flex items-center justify-center text-2xl shrink-0" style={{ background: current.color }}>
            {current.avatar}
          </div>
          <div data-testid="current-player-turn-display">
            <div className="font-display font-extrabold text-lg sm:text-xl">
              {canRoll ? "GO! SHAKE THE DICE!" : `${current.name}'s turn...`}
            </div>
            <div className="text-sm font-semibold text-slate-700">
              {canRoll ? "Tap & hold the big dice, then release!" : isSpectator ? "You're watching live!" : current.isBot ? "Your bot buddy is thinking..." : "Waiting for your rival to roll..."}
            </div>
          </div>
          {mode === "online" && spectatorCount > 0 && (
            <div className="ml-auto bg-white border-[3px] border-slate-900 rounded-xl px-3 py-1.5 font-display font-bold text-sm on-bright" data-testid="spectator-count">
              👀 {spectatorCount} watching
            </div>
          )}
        </div>
      )}

      {mode === "bots" && (
        <div className={`mb-6 rounded-2xl border-[3px] border-slate-900 px-5 py-4 flex items-center gap-3 ${config.mega ? "bg-amber-300" : "bg-sky-100"}`} data-testid="robots-banner">
          <div className="text-3xl">🤖</div>
          <div>
            <div className="font-display font-extrabold text-lg on-bright">{config.mega ? `🎉 MEGA ROBOT RACE! You vs ${config.count - 1} computer robots!` : "You're playing against computer robots!"}</div>
            <div className="text-sm font-semibold on-bright-soft">These are not real humans — just friendly robot players rolling the dice.</div>
          </div>
        </div>
      )}

      {isSpectator && (
        <div className="mb-6 rounded-2xl border-[3px] border-slate-900 bg-rose-100 px-5 py-4" data-testid="spectator-banner">
          <div className="font-display font-extrabold text-lg on-bright">👀 Watching Live</div>
          <div className="text-sm font-semibold on-bright-soft">Cheer the players with emojis — they'll feel the love!</div>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div
          ref={(node) => { boardContainerRef.current = node; boardContainerRef2.current = node; }}
          className={`relative border-[3px] border-slate-900 rounded-3xl p-3 sm:p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] ${isFullscreen ? "flex flex-row items-stretch justify-center gap-4 overflow-auto" : ""}`}
          style={{ background: t.surface }}
          data-testid="game-board-container"
        >
          {!isFullscreen && (
            <div className="absolute top-2 right-2 z-30 flex items-center gap-1.5" data-testid="board-size-controls">
              <button
                data-testid="board-size-out"
                onClick={() => { sfx.click(); setBoardSize((s) => Math.max(50, s - 10)); }}
                disabled={boardSize <= 50}
                aria-label="Make board smaller"
                className="board-ctl toy-btn rounded-lg bg-white/95 p-1.5 text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
              >
                <Minus size={14} />
              </button>
              <span className="board-ctl bg-white/95 border-2 border-slate-900 rounded-lg px-2 py-0.5 text-xs font-extrabold min-w-[3.2rem] text-center text-slate-900" data-testid="board-size-label">{boardSize}%</span>
              <button
                data-testid="board-size-in"
                onClick={() => { sfx.click(); setBoardSize((s) => Math.min(150, s + 10)); }}
                disabled={boardSize >= 150}
                aria-label="Make board bigger"
                className="board-ctl toy-btn rounded-lg bg-white/95 p-1.5 text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
              >
                <Plus size={14} />
              </button>
              <button
                data-testid="board-fullscreen-button"
                onClick={toggleFullscreen}
                aria-label="Full screen board"
                className="board-ctl toy-btn rounded-lg bg-white/95 p-1.5 text-slate-900 hover:bg-slate-900 hover:text-white"
              >
                <Maximize size={14} />
              </button>
            </div>
          )}
          {isFullscreen && (
            <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5" data-testid="fullscreen-controls">
              <button
                data-testid="board-size-out"
                onClick={() => { sfx.click(); setBoardSize((s) => Math.max(50, s - 10)); }}
                disabled={boardSize <= 50}
                aria-label="Make board smaller"
                className="board-ctl toy-btn rounded-lg bg-white/95 p-1.5 text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
              >
                <Minus size={14} />
              </button>
              <span className="board-ctl bg-white/95 border-2 border-slate-900 rounded-lg px-2 py-0.5 text-xs font-extrabold min-w-[3.2rem] text-center text-slate-900" data-testid="board-size-label">{boardSize}%</span>
              <button
                data-testid="board-size-in"
                onClick={() => { sfx.click(); setBoardSize((s) => Math.min(150, s + 10)); }}
                disabled={boardSize >= 150}
                aria-label="Make board bigger"
                className="board-ctl toy-btn rounded-lg bg-white/95 p-1.5 text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
              >
                <Plus size={14} />
              </button>
              <button
                data-testid="fs-positions-toggle"
                onClick={() => { sfx.click(); setShowFsPositions((v) => !v); }}
                aria-label="Show race positions"
                className={`board-ctl toy-btn rounded-lg p-1.5 ${showFsPositions ? "bg-amber-400 text-slate-900" : "bg-white/95 text-slate-900 hover:bg-slate-900 hover:text-white"}`}
              >
                🏁
              </button>
              <button
                data-testid="board-exit-fullscreen-button"
                onClick={toggleFullscreen}
                aria-label="Exit full screen"
                className="toy-btn rounded-lg bg-slate-900 text-amber-300 p-1.5 hover:bg-amber-400 hover:text-slate-900 ml-1"
              >
                <Minimize size={16} />
              </button>
            </div>
          )}
          {isFullscreen && (
            <SnakeFactCard species={snakeCard} onClose={() => setSnakeCard(null)} />
          )}
          {isFullscreen ? (
            <div className="flex flex-col items-center justify-center relative shrink-0" data-testid="board-size-wrapper">
                <div style={{ width: fsBoardPx ? `${fsBoardPx}px` : "min(100%, 94vmin)", transition: "width 0.25s ease", position: "relative" }} data-testid="fs-board-frame">
                <BoardDecorations decorations={decorations} />
                <BoardSvg
                  theme={theme}
                  players={players}
                  turn={winner ? undefined : turn}
                  meIdx={mode === "spectate" ? null : mode === "online" ? youIdx : 0}
                  onSnakeClick={(species) => {
                    sfx.click();
                    setSnakeCard(species);
                    if (user && mode !== "spectate") {
                      fetch(`${API}/snakes/collect`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ species: species.name }),
                      })
                        .then((r) => r.json().catch(() => ({})))
                        .then((d) => {
                          if (d.ok && !d.already) toast.success(`🐍 ${species.name} collected! It's on your home page wall.`, { duration: 5000 });
                          else if (d.full) toast.info("Your wall is full of today's snakes — come back tomorrow for more!", { duration: 4000 });
                        })
                        .catch(() => {});
                    }
                  }}
                  size={boardLen}
                />
                </div>
              {/* Round 122: big, plain, unmissable best-roll banner at the top of the board */}
              {hint && !isSpectator && !winner && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 pointer-events-none best-roll-flash" data-testid="fs-best-roll-banner">
                  <div className="rounded-2xl border-[3px] border-slate-900 bg-amber-300 px-6 py-3 text-center shadow-[0_6px_0_0_rgba(15,23,42,0.9)]">
                    <div className="font-display font-extrabold text-2xl sm:text-3xl leading-tight text-slate-900">🎯 Your best roll: {hint.best ? hint.best : "—"}</div>
                    <div className="text-sm sm:text-base font-bold text-slate-800 leading-tight mt-0.5">{hint.note}</div>
                  </div>
                </div>
              )}
              {/* chips are hidden in full screen: the race positions list already shows every player,
                  so removing them frees the full height for the board (Round 62) */}
              {turnOverlay && current && !winner && (
                <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none" data-testid="turn-overlay">
                  <div className="turn-overlay-pop bg-slate-900/90 border-[3px] border-amber-400 rounded-3xl px-8 py-5 flex items-center gap-4 shadow-2xl">
                    <div className="w-14 h-14 rounded-full border-[3px] border-amber-400 flex items-center justify-center text-3xl" style={{ background: current.color }}>
                      {current.avatar}
                    </div>
                    <div>
                      <div className="font-display font-extrabold text-2xl text-amber-300">
                        {canRoll ? "Your turn!" : `${current.name}'s turn`}
                      </div>
                      <div className="text-sm font-semibold text-amber-100/80">{canRoll ? "Shake the dice!" : isSpectator ? "You're watching live" : current.isBot ? "Your bot buddy is rolling..." : "Rolling next..."}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : null}
          {isFullscreen && (
            <div className="flex flex-col gap-3 items-stretch self-center shrink-0 max-h-full pt-1 sm:pt-2 w-[136px] sm:w-[236px]" data-testid="fs-side-column">
              <div className="touch-none select-none" data-testid="fs-dice-panel">
                <div className="rounded-2xl border-[3px] border-slate-900 bg-white/95 px-3 py-2 shadow-[0_6px_0_0_rgba(15,23,42,0.9)] w-full" data-testid="fs-dice-card">
                  {isSpectator ? (
                    <div className="flex flex-col items-center gap-1 py-2" data-testid="fs-spectator-note">
                      <div className="text-3xl">📺</div>
                      <div className="font-display font-bold text-xs on-bright">Live — players roll here</div>
                    </div>
                  ) : (
                    <>
                      {hint && (
                        <div className="best-roll-flash mb-2 w-full rounded-2xl border-[3px] border-slate-900 bg-amber-300 px-3 py-2.5 text-center shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid="fs-ideal-roll-hint">
                          <div className="font-display font-extrabold text-xl leading-tight text-slate-900">🎯 Your best roll: {hint.best ? hint.best : "—"}</div>
                          <div className="text-sm font-bold text-slate-800 leading-tight mt-0.5">{hint.note}</div>
                        </div>
                      )}
                      <DiceShaker
                        canRoll={canRoll}
                        label="Shake the dice"
                        onRelease={mode === "online" ? doOnlineRoll : doLocalRoll}
                        externalFace={diceFace}
                        tumbling={tumbling}
                      />
                    </>
                  )}
                  {lastRoll && (
                    <div className="result-bounce mt-2 bg-slate-900 text-amber-300 font-display font-extrabold text-sm rounded-xl px-3 py-1 text-center" data-testid="fs-dice-result-badge">
                      Rolled {lastRoll}!
                    </div>
                  )}
                </div>
              </div>
              {showFsPositions && (
                <div className="overflow-y-auto rounded-2xl border-[3px] border-slate-900 bg-white/95 p-2 shadow-[0_6px_0_0_rgba(15,23,42,0.9)] w-full max-h-[44vh] sm:max-h-[52vh]" data-testid="fs-positions-overlay">
                  <div className="font-display font-bold text-[10px] sm:text-xs mb-1.5 uppercase tracking-widest on-bright flex items-center justify-between">
                    <span>🏁 Race Positions</span>
                    <button data-testid="fs-positions-close" onClick={() => setShowFsPositions(false)} aria-label="Hide race positions" className="text-slate-500 hover:text-slate-900 font-extrabold">✕</button>
                  </div>
                  <div className="space-y-1.5">
                    {[...players]
                      .map((p, idx) => ({ ...p, idx }))
                      .sort((a, b) => b.pos - a.pos)
                      .map((p, rank) => (
                        <StandingsRow
                          key={p.idx}
                          p={p}
                          rank={rank}
                          boardLen={boardLen}
                          isTurn={p.idx === turn && !winner}
                          isYou={p.idx === youIdx && mode === "online"}
                          delta={rankDelta[p.idx]}
                          compact
                        />
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {!isFullscreen && (
          <div style={{ width: `${boardSize}%`, margin: "0 auto", transition: "width 0.25s ease" }} data-testid="board-size-wrapper">
            <BoardDecorations decorations={decorations} />
            <BoardSvg
              theme={theme}
              players={players}
              turn={winner ? undefined : turn}
              meIdx={mode === "spectate" ? null : mode === "online" ? youIdx : 0}
              onSnakeClick={(species) => {
                sfx.click();
                setSnakeCard(species);
                if (user && mode !== "spectate") {
                  fetch(`${API}/snakes/collect`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ species: species.name }),
                  })
                    .then((r) => r.json().catch(() => ({})))
                    .then((d) => {
                      if (d.ok && !d.already) toast.success(`🐍 ${species.name} collected! It's on your home page wall.`, { duration: 5000 });
                      else if (d.full) toast.info("Your wall is full of today's snakes — come back tomorrow for more!", { duration: 4000 });
                    })
                    .catch(() => {});
                }
              }}
              size={boardLen}
            />
          </div>
          )}
          {!isFullscreen && turnOverlay && current && !winner && (
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none rounded-3xl" data-testid="turn-overlay">
              <div className="turn-overlay-pop bg-slate-900/90 border-[3px] border-amber-400 rounded-3xl px-8 py-5 flex items-center gap-4 shadow-2xl">
                <div className="w-14 h-14 rounded-full border-[3px] border-amber-400 flex items-center justify-center text-3xl" style={{ background: current.color }}>
                  {current.avatar}
                </div>
                <div>
                  <div className="font-display font-extrabold text-2xl text-amber-300">
                    {canRoll ? "Your turn!" : `${current.name}'s turn`}
                  </div>
                  <div className="text-sm font-semibold text-amber-100/80">{canRoll ? "Shake the dice!" : isSpectator ? "You're watching live" : current.isBot ? "Your bot buddy is rolling..." : "Rolling next..."}</div>
                </div>
              </div>
            </div>
          )}
          {!isFullscreen && (
          <div className="flex flex-wrap gap-2 mt-4">
            {players.map((p, i) => (
              <div key={i} className={`flex items-center gap-2 rounded-xl border-[3px] px-3 py-1.5 text-sm font-bold ${i === turn && !winner ? "active-glow bg-amber-100" : "border-slate-900/20 bg-white/60"}`} data-testid={`player-chip-${i}`}>
                <span>{p.avatar}</span> {p.name} <span>{p.country}</span>
                {i === turn && !winner && <span className="text-[10px] font-extrabold uppercase tracking-widest bg-slate-900 text-amber-300 rounded-md px-1.5 py-0.5" data-testid={`rolling-tag-${i}`}>▶ Rolling</span>}
                {crownKey && p.name.replace(" (You)", "").trim().toLowerCase() === crownKey && <span title="World Cup leader" data-testid={`crown-chip-${i}`}>👑</span>}
                <span className="font-mono-micro text-xs text-slate-500">cell {p.pos}</span>
                {p.shield && <span title="Snake Shield">🛡️</span>}
                {p.frozen && <span title="Frozen">🧊</span>}
              </div>
            ))}
          </div>
          )}
        </div>

        <div className="flex flex-col gap-6">

          <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" data-testid="positions-panel">
            <div className="font-display font-bold mb-3">Race Positions</div>
            <div className="space-y-2">
              {[...players]
                .map((p, idx) => ({ ...p, idx }))
                .sort((a, b) => b.pos - a.pos)
                .map((p, rank) => (
                  <StandingsRow
                    key={p.idx}
                    p={p}
                    rank={rank}
                    boardLen={boardLen}
                    isTurn={p.idx === turn && !winner}
                    isYou={p.idx === youIdx && mode === "online"}
                    delta={rankDelta[p.idx]}
                  />
                ))}
            </div>
          </div>

          <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] flex flex-col items-center">
            {isSpectator ? (
              <div className="flex flex-col items-center gap-3 py-4" data-testid="spectator-panel">
                <div className="text-5xl float-slow">📺</div>
                <div className="font-display font-bold text-lg">Live Broadcast</div>
                <p className="text-sm font-semibold text-slate-500 text-center">Sit back and enjoy — the players roll the dice here.</p>
              </div>
            ) : (
            <>
              {hint && (
                <div className="mb-4 w-full max-w-md rounded-2xl border-[3px] border-slate-900 bg-amber-200 px-5 py-3 text-center shadow-[0_5px_0_0_rgba(15,23,42,0.9)]" data-testid="ideal-roll-hint">
                  <span className="font-display font-extrabold text-lg text-slate-900">🎯 {hint.best ? `Best roll: ${hint.best}` : "Almost there!"}</span>
                  <div className="text-sm font-semibold text-slate-700 mt-0.5">{hint.note}</div>
                </div>
              )}
              <DiceShaker
                canRoll={canRoll}
                label="Shake the dice"
                onRelease={mode === "online" ? doOnlineRoll : doLocalRoll}
                externalFace={diceFace}
                tumbling={tumbling}
                onAfterRoll={() => { scrollToBoard(0, "instant"); scrollToBoard(350, "instant"); scrollToBoard(1000, "instant"); }}
              />
            </>
            )}
            {lastRoll && (
              <div className="result-bounce mt-4 bg-slate-900 text-amber-300 font-display font-extrabold text-xl rounded-2xl px-6 py-2" data-testid="dice-result-badge">
                Rolled {lastRoll}!
              </div>
            )}
          </div>

          {isSpectator && !opponentLeft && (
            <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] relative" data-testid="cheer-panel">
              <div className="font-display font-bold mb-2">Cheer them on!</div>
              <div className="flex gap-2 flex-wrap">
                {REACTION_EMOJIS.map((e) => (
                  <button
                    key={e}
                    data-testid={`cheer-${e}`}
                    onClick={() => sendCheer(e)}
                    className="toy-btn w-11 h-11 rounded-xl text-xl bg-rose-100 hover:bg-rose-300"
                  >
                    {e}
                  </button>
                ))}
              </div>
              <div className="pointer-events-none absolute -top-2 right-3 flex flex-col items-end gap-1" data-testid="reaction-bubbles">
                {reactions.map((r) => (
                  <div key={r.id} className="result-bounce text-3xl bg-white border-[3px] border-slate-900 rounded-full w-12 h-12 flex items-center justify-center shadow-[0_4px_0_0_rgba(15,23,42,0.9)]">
                    {r.emoji}
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === "online" && !opponentLeft && (
            <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] relative" data-testid="reaction-panel">
              <div className="font-display font-bold mb-2">Send a reaction</div>
              <div className="flex gap-2 flex-wrap">
                {REACTION_EMOJIS.map((e) => (
                  <button
                    key={e}
                    data-testid={`reaction-${e}`}
                    onClick={() => sendReaction(e)}
                    className="toy-btn w-11 h-11 rounded-xl text-xl bg-amber-50 hover:bg-amber-300"
                  >
                    {e}
                  </button>
                ))}
              </div>
              <div className="pointer-events-none absolute -top-2 right-3 flex flex-col items-end gap-1" data-testid="reaction-bubbles">
                {reactions.map((r) => (
                  <div key={r.id} className="result-bounce text-3xl bg-white border-[3px] border-slate-900 rounded-full w-12 h-12 flex items-center justify-center shadow-[0_4px_0_0_rgba(15,23,42,0.9)]">
                    {r.emoji}
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === "online" && !opponentLeft && readChatEnabled() && (
            <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" data-testid="safe-chat-panel">
              <div className="font-display font-bold mb-1">Friendly phrases</div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">Safe chat — preset phrases only</div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 mb-2">Say hello around the world</div>
              <div className="flex flex-wrap gap-2 mb-4" data-testid="hello-phrases">
                {HELLO_PHRASES.map((p) => (
                  <button
                    key={p}
                    data-testid={`hello-${p.replace(/[^a-zA-Z]/g, "-").toLowerCase()}`}
                    onClick={() => sendPhrase(p)}
                    className="toy-btn rounded-xl bg-emerald-100 px-3 py-2 text-sm font-bold hover:bg-emerald-300"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {SAFE_PHRASES.map((p) => (
                  <button
                    key={p}
                    data-testid={`phrase-${p.replace(/[^a-zA-Z]/g, "-").toLowerCase()}`}
                    onClick={() => sendPhrase(p)}
                    className="toy-btn rounded-xl bg-sky-100 px-3 py-2 text-sm font-bold hover:bg-sky-300"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {user && (mode === "bots" || mode === "pass") && savedMoves.length > 0 && !winner && (
            <div className="border-[3px] border-slate-900 rounded-3xl bg-violet-50 p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" data-testid="saved-moves-panel">
              <div className="font-display font-bold mb-2 on-bright">🎒 Saved Chest Moves</div>
              <div className="text-xs font-semibold on-bright-soft mb-3">Won in your daily treasure chest — use them here in robot games & Play with Friends!</div>
              <div className="flex gap-2 flex-wrap">
                {savedMoves.map((m, i) => (
                  <button
                    key={`${m}-${i}`}
                    data-testid={`use-move-${m}-${i}`}
                    onClick={() => spendSavedMove(m)}
                    disabled={rolling}
                    className="toy-btn rounded-xl bg-white border-[3px] border-slate-900 px-3.5 py-2 font-display font-bold text-sm hover:bg-violet-300 flex items-center gap-1.5 on-bright"
                  >
                    {m === "shield" ? "🛡️ Snake Shield" : m === "lucky" ? "🎁 Lucky Wind" : "🎲 Double Roll"}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
            <div className="font-display font-bold mb-2">Adventure Log</div>
            <div ref={logRef} className="h-44 overflow-y-auto flex flex-col gap-1.5 pr-1" data-testid="game-log-feed">
              {log.map((l, i) => (
                <div key={i} className="text-sm font-medium text-slate-700 bg-amber-50 border-2 border-slate-900/10 rounded-lg px-3 py-1.5">{l}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {replay && (
        <div className="fixed inset-x-0 top-20 z-40 flex justify-center pointer-events-none">
          <div className="bg-slate-900/95 border-[3px] border-amber-400 rounded-2xl px-6 py-4 flex items-center gap-4 shadow-2xl pointer-events-auto" data-testid="win-replay-banner">
            <span className="text-3xl">🎬</span>
            <div>
              <div className="font-display font-extrabold text-amber-300 text-lg">Winning Replay!</div>
              <div className="text-sm font-semibold text-amber-100/80">Watch {replay.name}'s final climb to the Golden Trophy...</div>
            </div>
            <button data-testid="skip-replay-button" onClick={skipReplay} className="toy-btn rounded-xl bg-amber-400 px-4 py-2 font-display font-bold text-sm hover:bg-white">
              Skip ⏭
            </button>
          </div>
        </div>
      )}
      {!isFullscreen && (
        <SnakeFactCard species={snakeCard} onClose={() => setSnakeCard(null)} />
      )}
      {twisterChoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" data-testid="twister-choice-modal">
          <div className="mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
            <div className="text-6xl mb-3">⏪</div>
            <div className="font-display font-bold text-2xl mb-1 on-bright">Time Twister!</div>
            <p className="font-semibold mb-5 on-bright-soft">Choose a player to send back to square 1:</p>
            <div className="flex flex-col gap-2" data-testid="twister-target-list">
              {players.map((p, i) => i !== twisterChoice.roller && (
                <button
                  key={i}
                  data-testid={`twister-pick-${i}`}
                  onClick={() => pickTwisterTarget(i)}
                  className="toy-btn rounded-xl bg-amber-100 px-4 py-3 font-display font-bold flex items-center gap-3 hover:bg-slate-900 hover:text-white"
                >
                  <span className="text-2xl">{p.avatar}</span>
                  <span className="flex-1 text-left truncate">{p.name}</span>
                  <span className="text-xs font-mono-micro opacity-60">cell {p.pos}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <MysteryModal event={mystery} onClose={() => setMystery(null)} />
      <CoinCelebration milestone={coinMilestone} coins={coinMilestoneTotal.current} onClose={() => { coinBaseline.current = coinMilestoneTotal.current; setCoinMilestone(0); }} />
      <WinnerDialog
        winner={showWinDialog ? winner : null}
        players={players}
        themeName={THEMES[theme]?.name || "Snakes & Ladders"}
        themeKey={theme}
        rematchLabel={mode === "online" ? (rematchState === "waiting" ? "Waiting for rival..." : "Rematch!") : mode === "spectate" ? "Back to Home" : "Play Again"}
        coinsWon={mode !== "spectate" ? coinsWon : 0}
        guestNote={!user && coinsWon > 0 ? "Sign in to cash in!" : null}
        onPlayAgain={() => { if (mode === "online") { requestRematch(); } else if (mode === "spectate") { onExit(); } else { winSent.current = false; replayDone.current = false; winnerPosRef.current = null; coinBaseline.current += coinsWon; setCoinsWon(0); setCoinMilestone(0); setLocalRolls({}); setPlayers(buildPlayers(mode, config.count, user?.name, config.goblin)); setTurn(0); setWinner(null); setLastRoll(null); setDiceFace(1); setLog(["New game begins!"]); } }}
        onHome={onExit}
      />
    </section>
  );
}

// ---------------- Home (orchestrates) ----------------
// ---------------- Round 124: every player online right now (last thing on the page) ----------------
// renders an emoji avatar or an uploaded image avatar (anything starting with http or /)
// Round 169/170: "2 min ago" relative time
function timeAgo(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  const s = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

function LeagueAvatar({ avatar }) {
  const a = String(avatar || "🦊");
  const [err, setErr] = useState(false);
  if ((a.startsWith("http") || a.startsWith("/")) && !err) {
    return <img src={a} alt="" onError={() => setErr(true)} className="w-6 h-6 rounded-full object-cover border border-slate-600 inline-block" />;
  }
  return <span className="text-base leading-none">{err ? "🧭" : a}</span>;
}

// ---------------- Round 124: every player online right now (last thing on the page) ----------------
// Round 135: tick one or more free players and challenge them — same flow as the
// Online now panel and the world map (busy players with the 🐍 can't be ticked;
// picked players who become busy are unticked with a kind note).
function OnlinePlayersList({ onlineUsers = [], meKey, selected = [], onToggle, onChallengeGroup, onChallengeOne }) {
  const free = onlineUsers.filter((u) => !(u.busy || u.room));
  if (!onlineUsers.length) return null;
  return (
    <section data-testid="online-players-list" className="bg-slate-900 text-white border-t border-slate-700 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-3">Online right now · {onlineUsers.length}</div>
        <ul className="flex flex-wrap gap-2" data-testid="online-players-items">
          {onlineUsers.map((u, i) => {
            const busy = u.busy || u.room;
            const mine = u.key === meKey;
            const picked = selected.includes(u.key);
            const locked = !!u.guest; // Round 159/160: guests can't be ticked — sign-in to play online
            return (
              <li key={u.key || i} data-testid={`online-player-${i}`} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${picked ? "border-emerald-400 bg-emerald-900/60" : "border-slate-700 bg-slate-800"}`}>
                {!busy && !mine && !locked && (
                  <input
                    type="checkbox"
                    data-testid={`online-tick-${i}`}
                    checked={picked}
                    onChange={() => onToggle(u.key)}
                    aria-label={`Pick ${u.name}`}
                    className="w-4 h-4 accent-emerald-400 cursor-pointer"
                  />
                )}
                <span className="text-base leading-none">{String(u.avatar || "🦊").startsWith("http") ? "🧭" : u.avatar}</span>
                <span className="text-xs font-semibold text-slate-200 max-w-[140px] truncate">{u.name}</span>
                {locked ? (
                  <span className="text-[9px] font-extrabold bg-slate-700 text-slate-400 px-1 py-px rounded" data-testid={`guest-tag-${i}`} title="Guests must sign in to play online">GUEST</span>
                ) : (
                  <span className="text-xs leading-none">{flagOf(u.country)}</span>
                )}
                {busy && <span className="text-xs leading-none" title="In a game — can't be ticked">🐍</span>}
              </li>
            );
          })}
        </ul>
        {selected.length > 0 && free.length > 0 && (
          <button data-testid="online-strip-challenge-button" onClick={onChallengeGroup} className="toy-btn mt-3 rounded-xl bg-amber-400 px-5 py-2.5 font-display font-bold text-sm text-slate-900 hover:bg-emerald-400 border-2 border-slate-900">
            ⚔️ Challenge {selected.length} explorer{selected.length === 1 ? "" : "s"}!
          </button>
        )}
      </div>
    </section>
  );
}

// ---------------- Round 132: coin league — signed-up players ranked by coins ----------------
// Round 169: the 3 most recent winners
function LatestWinners() {
  const [winners, setWinners] = useState([]);
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch(`${API}/finished/latest-winners`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive && d && Array.isArray(d.winners)) setWinners(d.winners); })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8" data-testid="latest-winners">
      <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-3">🏆 Latest winners</div>
      {winners.length === 0 ? (
        <p className="text-sm font-semibold text-slate-400 py-4" data-testid="latest-winners-empty">No winners yet — be the first to win!</p>
      ) : (
        <div className="grid sm:grid-cols-3 gap-3">
          {winners.map((w, i) => (
            <div key={i} className="rounded-xl border-2 border-slate-700 bg-slate-800/60 px-4 py-3 flex items-center gap-3" data-testid={`latest-winner-${i}`}>
              <span className="text-3xl">{String(w.avatar || "🦊").startsWith("http") ? "🧭" : w.avatar}</span>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-sm text-slate-100 truncate flex items-center gap-1.5">🏆 {w.name}</div>
                <div className="text-[11px] font-semibold text-slate-400 truncate">
                  {flagOf(w.country)} {THEMES[w.theme] ? THEMES[w.theme].name : w.theme} · {w.mode === "online" ? "Online" : "Robots"}
                </div>
                <div className="text-[10px] font-semibold text-emerald-400">{timeAgo(w.ts)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Round 170: the 10 most recently finished games
function RecentGames() {
  const [games, setGames] = useState([]);
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch(`${API}/finished/recent`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive && d && Array.isArray(d.games)) setGames(d.games); })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8" data-testid="recent-games">
      <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-3">🎲 Recent games</div>
      {games.length === 0 ? (
        <p className="text-sm font-semibold text-slate-400 py-4" data-testid="recent-games-empty">No games finished yet — start one!</p>
      ) : (
        <div className="rounded-xl border border-slate-700 overflow-x-auto">
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-sm min-w-[640px]">
              <thead className="bg-slate-800 text-slate-300 text-[11px] uppercase tracking-wider sticky top-0">
                <tr>
                  <th className="px-3 py-2 font-bold">When</th>
                  <th className="px-3 py-2 font-bold">World</th>
                  <th className="px-3 py-2 font-bold">Type</th>
                  <th className="px-3 py-2 font-bold">Players</th>
                  <th className="px-3 py-2 font-bold">Winner</th>
                  <th className="px-3 py-2 font-bold text-right">Rolls</th>
                </tr>
              </thead>
              <tbody>
                {games.map((g, i) => (
                  <tr key={i} data-testid={`recent-game-${i}`} className={i % 2 ? "bg-slate-800/50" : "bg-transparent"}>
                    <td className="px-3 py-2 text-xs font-semibold text-slate-400 whitespace-nowrap">{timeAgo(g.ts)}</td>
                    <td className="px-3 py-2 text-xs font-semibold text-slate-300 whitespace-nowrap">{THEMES[g.theme] ? `${THEMES[g.theme].flag} ${THEMES[g.theme].name}` : g.theme}</td>
                    <td className="px-3 py-2 text-xs font-semibold text-slate-300 whitespace-nowrap">{g.mode === "online" ? "Online" : g.mode === "group" ? "Group" : g.mode === "pass" ? "On one device" : "Robots"}</td>
                    <td className="px-3 py-2">
                      <span className="inline-flex flex-wrap gap-1">
                        {g.players.map((p, j) => (
                          <span key={j} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-200 whitespace-nowrap">
                            {String(p.avatar || "🦊").startsWith("http") ? "🧭" : p.avatar} {p.name}{p.isBot ? " 🤖" : ""} {flagOf(p.country)}
                          </span>
                        ))}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs font-bold text-amber-300 whitespace-nowrap">
                      {g.ended === "left" ? "🌅 players left" : g.ended === "no_roll" ? "💥 ended" : (g.winner_name ? `🏆 ${String(g.winner_avatar || "").startsWith("http") ? "🧭" : g.winner_avatar} ${g.winner_name}` : "—")}
                    </td>
                    <td className="px-3 py-2 text-xs font-bold text-emerald-300 text-right whitespace-nowrap">{g.rolls}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function CoinLeagueTable({ isGuest = false, onJoinLeague = null }) {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch(`${API}/coin-league`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive && d && Array.isArray(d.entries)) setEntries(d.entries); })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  const holders = entries.filter((e) => e.coins > 0);
  const medal = (i) => (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`);
  const teaser = isGuest && holders.length > 3;
  const shown = isGuest ? holders.slice(0, 3) : holders;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8" data-testid="coin-league">
      <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-3">Coin League · richest explorers</div>
      {holders.length === 0 ? (
        <p className="text-sm font-semibold text-slate-400 py-4" data-testid="coin-league-empty">No coins yet — win a game to earn your first 100! 🪙</p>
      ) : (
      <div className="overflow-x-auto rounded-xl border border-slate-700 relative">
        <table className="w-full text-left text-sm max-h-72">
          <thead className="bg-slate-800 text-slate-300 text-[11px] uppercase tracking-wider sticky top-0">
            <tr>
              <th className="px-3 py-2 font-bold">#</th>
              <th className="px-3 py-2 font-bold">Player</th>
              <th className="px-3 py-2 font-bold">Flag</th>
              <th className="px-3 py-2 font-bold text-right">Coins</th>
            </tr>
          </thead>
        </table>
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <tbody>
              {shown.map((e, i) => (
                <tr key={i} data-testid={`coin-league-row-${i}`} className={i % 2 ? "bg-slate-800/50" : "bg-transparent"}>
                  <td className="px-3 py-2 font-bold text-amber-300 w-12">{medal(i)}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-2">
                      <LeagueAvatar avatar={e.avatar} />
                      <span className="font-semibold text-slate-100">{e.name}</span>
                    </span>
                  </td>
                  <td className="px-3 py-2 text-base leading-none">{flagOf(e.country)}</td>
                  <td className="px-3 py-2 text-right font-bold text-amber-300">🪙 {e.coins.toLocaleString()}</td>
                </tr>
              ))}
              {teaser && holders.slice(3).map((e, i) => (
                <tr key={`t${i}`} className={i % 2 ? "bg-slate-800/50" : "bg-transparent"} style={{ filter: "blur(3px)", opacity: 0.5 }} aria-hidden="true">
                  <td className="px-3 py-2 font-bold text-amber-300 w-12">{medal(i + 3)}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-2">
                      <LeagueAvatar avatar={e.avatar} />
                      <span className="font-semibold text-slate-100">{e.name}</span>
                    </span>
                  </td>
                  <td className="px-3 py-2 text-base leading-none">{flagOf(e.country)}</td>
                  <td className="px-3 py-2 text-right font-bold text-amber-300">🪙 {e.coins.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {teaser && (
          <div className="absolute inset-0 flex items-center justify-center p-4" data-testid="coin-league-teaser">
            <div className="text-center bg-slate-900/85 rounded-2xl border-2 border-emerald-400 px-5 py-4 max-w-sm">
              <p className="font-display font-bold text-white text-sm mb-3">🌍 Join the global league! Sign in to get your name on the table and race players around the world.</p>
              <button data-testid="coin-league-join-button" onClick={onJoinLeague} className="toy-btn rounded-xl bg-emerald-400 text-slate-900 px-5 py-2.5 font-display font-bold text-sm hover:bg-white">
                Join free
              </button>
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );
}

// ---------------- Round 126: league table of every registered player, ranked by wins ----------------
function LeagueTable({ isGuest = false, onJoinLeague = null }) {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch(`${API}/league`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive && d && Array.isArray(d.entries)) setEntries(d.entries); })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  const winners = entries.filter((e) => e.wins > 0);
  // Medals/positions are earned — only players with at least one win get a rank.
  const medal = (i) => (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`);
  // Round 161: guests see the top 3 clearly, the rest faded, with a join call-to-action.
  const teaser = isGuest && winners.length > 3;
  const shown = isGuest ? winners.slice(0, 3) : winners;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8" data-testid="footer-league">
      <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-3">League · every player ranked by wins</div>
      {winners.length === 0 ? (
        <p className="text-sm font-semibold text-slate-400 py-4" data-testid="league-empty">No wins yet — be the first! 🏆</p>
      ) : (
      <div className="overflow-x-auto rounded-xl border border-slate-700 relative">
        <table className="w-full text-left text-sm max-h-72">
          <thead className="bg-slate-800 text-slate-300 text-[11px] uppercase tracking-wider sticky top-0">
            <tr>
              <th className="px-3 py-2 font-bold">#</th>
              <th className="px-3 py-2 font-bold">Player</th>
              <th className="px-3 py-2 font-bold">Flag</th>
              <th className="px-3 py-2 font-bold text-right">Wins</th>
            </tr>
          </thead>
        </table>
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <tbody>
              {shown.map((e, i) => (
                <tr key={i} data-testid={`league-row-${i}`} className={i % 2 ? "bg-slate-800/50" : "bg-transparent"}>
                  <td className="px-3 py-2 font-bold text-amber-300 w-12">{medal(i)}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-2">
                      <LeagueAvatar avatar={e.avatar} />
                      <span className="font-semibold text-slate-100">{e.name}</span>
                    </span>
                  </td>
                  <td className="px-3 py-2 text-base leading-none">{flagOf(e.country)}</td>
                  <td className="px-3 py-2 text-right font-bold text-emerald-300">{e.wins}</td>
                </tr>
              ))}
              {teaser && winners.slice(3).map((e, i) => (
                <tr key={`t${i}`} className={i % 2 ? "bg-slate-800/50" : "bg-transparent"} style={{ filter: "blur(3px)", opacity: 0.5 }} aria-hidden="true">
                  <td className="px-3 py-2 font-bold text-amber-300 w-12">{medal(i + 3)}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-2">
                      <LeagueAvatar avatar={e.avatar} />
                      <span className="font-semibold text-slate-100">{e.name}</span>
                    </span>
                  </td>
                  <td className="px-3 py-2 text-base leading-none">{flagOf(e.country)}</td>
                  <td className="px-3 py-2 text-right font-bold text-emerald-300">{e.wins}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {teaser && (
          <div className="absolute inset-0 flex items-center justify-center p-4" data-testid="league-teaser">
            <div className="text-center bg-slate-900/85 rounded-2xl border-2 border-emerald-400 px-5 py-4 max-w-sm">
              <p className="font-display font-bold text-white text-sm mb-3">🌍 Join the global league! Sign in to get your name on the table and race players around the world.</p>
              <button data-testid="league-join-button" onClick={onJoinLeague} className="toy-btn rounded-xl bg-emerald-400 text-slate-900 px-5 py-2.5 font-display font-bold text-sm hover:bg-white">
                Join free
              </button>
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );
}

// ---------------- Round 127: signed-up players still chasing their first win ----------------
function LoserList() {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch(`${API}/no-wins`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive && d && Array.isArray(d.entries)) setEntries(d.entries); })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  if (!entries.length) return null;
  return (
    <section data-testid="loser-list" className="bg-slate-900 text-white border-t border-slate-700 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-3">Loser List · {entries.length}</div>
        <ul className="flex flex-wrap gap-2 max-h-40 overflow-y-auto" data-testid="loser-list-items">
          {entries.map((e, i) => (
            <li key={i} data-testid={`loser-${i}`} className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-1.5">
              <LeagueAvatar avatar={e.avatar} />
              <span className="text-xs font-semibold text-slate-200 max-w-[140px] truncate">{e.name}</span>
              <span className="text-xs leading-none">{flagOf(e.country)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------- Home (orchestrates) ----------------
// ---------------- Home (orchestrates) ----------------
function Home() {
  const { user, checked, logout, updateName } = useAuth();
  const [muted, setMutedState] = useState(isMuted());
  const [dark, toggleDark] = useDarkMode();
  const [game, setGame] = useState(null);
  const [onlineState, setOnlineState] = useState("idle");
  const [lbKey, setLbKey] = useState(0);
  // Round 162 + 174: worlds this player may use — wins-unlocked worlds AND the coins-earned world
  const [worldCfg, setWorldCfg] = useState({ always_open: ["classic", "egypt", "japan", "brazil"], unlock_wins: 100, coins_world: "midnight_lake", coins_world_threshold: 1000 });
  const [coinsEarned, setCoinsEarned] = useState(0);
  useEffect(() => {
    fetch(`${API}/worlds/config`).then((r) => (r.ok ? r.json() : null)).then((d) => d && setWorldCfg((c) => ({ ...c, ...d }))).catch(() => {});
  }, []);
  useEffect(() => {
    if (!user) { setCoinsEarned(0); return; }
    fetch(`${API}/worlds/coins-earned`, { credentials: "include" }).then((r) => (r.ok ? r.json() : null)).then((d) => d && setCoinsEarned(d.coins_earned || 0)).catch(() => {});
  }, [user, lbKey]);
  const myWins = (user && typeof user.wins === "number") ? user.wins : 0;
  const coinsWorldKey = worldCfg.coins_world || "midnight_lake";
  const coinsWorldUnlocked = !!user && coinsEarned >= (worldCfg.coins_world_threshold || 1000);
  const baseUnlocked = user && myWins > worldCfg.unlock_wins ? Object.keys(THEMES) : worldCfg.always_open;
  const unlockedThemes = coinsWorldUnlocked && !baseUnlocked.includes(coinsWorldKey) ? [...baseUnlocked, coinsWorldKey] : baseUnlocked;
  const unlockedThemesRef = useRef(unlockedThemes);
  useEffect(() => { unlockedThemesRef.current = unlockedThemes; }, [unlockedThemes]);
  const [view, setView] = useState("home"); // home | profile
  const [historyOpen, setHistoryOpen] = useState(false);
  const [badge, setBadge] = useState(readBadge());
  const [decorations, setDecorations] = useState(readDecorations());
  const [crownKey, setCrownKey] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [onlineCount, setOnlineCount] = useState(null);
  const [anonCount, setAnonCount] = useState(0);
  const [signedCount, setSignedCount] = useState(0);
  const [onlineCountries, setOnlineCountries] = useState([]);
  const [wsLive, setWsLive] = useState(false); // Round 69: is the live game connection up?
  const [showMessages, setShowMessages] = useState(false); // Round 70
  const [unreadMessages, setUnreadMessages] = useState(0); // Round 70
  const [pendingSpectate, setPendingSpectate] = useState(null); // Round 87: watch after joining
  const [invite, setInvite] = useState(null); // {key,name,avatar,country,theme}
  const [inviteBig, setInviteBig] = useState(false); // Round 119: massive center invite for 5s
  const inviteBigTimer = useRef(null);
  const [challenging, setChallenging] = useState(null);
  const [selectedExplorers, setSelectedExplorers] = useState([]);
  const [liveGames, setLiveGames] = useState([]);
  // Round 164: the one outstanding invite the player has sent (blocks sending another)
  const [outgoingInvite, setOutgoingInvite] = useState(null); // {name, sentAt}
  const [waitLeft, setWaitLeft] = useState(30);
  useEffect(() => {
    if (!outgoingInvite) return;
    setWaitLeft(30);
    const id = setInterval(() => setWaitLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [outgoingInvite]);
  const cancelOutgoingInvite = () => {
    sfx.click();
    const ws = wsRef.current;
    if (wsIsOpen(ws)) {
      try { ws.send(JSON.stringify({ type: "challenge_cancel" })); } catch (e) {}
    } else {
      fetch(`${API}/challenge/http/cancel`, { method: "POST", credentials: "include" }).catch(() => {});
    }
    setOutgoingInvite(null);
    setChallenging(null);
    toast.info("Invite cancelled.");
  };
  const [stampCelebration, setStampCelebration] = useState(null);
  const [friendCode, setFriendCode] = useState("");
  const [friendQuery, setFriendQuery] = useState("");
  const [foundFriend, setFoundFriend] = useState(null);
  const [challengeTarget, setChallengeTarget] = useState(null); // {key,name,avatar,country} | opens theme picker modal
  const [mapOpen, setMapOpen] = useState(false); // Round 129: the World Match map pop-up
  const [mapPicked, setMapPicked] = useState([]); // Round 129: players chosen on the map
  const [stripSelected, setStripSelected] = useState([]); // Round 135: players ticked in the bottom online strip
  const stripKey = user ? user.user_id : `guest-${(() => { try { return localStorage.getItem("sl_guest_token") || ""; } catch (e) { return ""; } })()}`;
  const [yourKey, setYourKey] = useState(null); // Round 150: our own key from the server (authoritative)
  // Use the server-provided key when available, else fall back to the locally-built one.
  const meKey = yourKey || stripKey;
  const [countryAsk, setCountryAsk] = useState(false); // Round 131: "Where are you playing from?"
  const [myCountry, setMyCountry] = useState(() => { try { return localStorage.getItem("slw-country") || "🌍"; } catch { return "🌍"; } });
  const [guestCoins, setGuestCoins] = useState(0); // Round 94→151: guests earn nothing now; kept only for the one-time legacy merge message
  const openSigninOptions = () => { setView("home"); setTimeout(() => { const el = document.querySelector('[data-testid="setup-section"]'); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 150); };
  // Round 151: small popup when a guest WOULD have earned coins — sign-in link + faded shop link.
  // Round 153: if the first-visit greeting toast is about to show (same corner), hold the
  // popup until it has faded so the two never overlap.
  const greetPending = useRef(false);
  const guestCashIn = (coins) => {
    const show = () => toast.custom((t) => <GuestCashInToast t={t} coins={coins} onSignin={openSigninOptions} />, { duration: 8000 });
    if (greetPending.current) {
      setTimeout(show, 4600); // greeting lasts 4s — pop the cash-in card right after
      greetPending.current = false;
    } else {
      show();
    }
  };
  // Round 136: coin wallet shown in the header (and My Face) — updates after wins, rewards, purchases
  const [wallet, setWallet] = useState(null); // {coins, guest}
  const loadWallet = useCallback(() => {
    const token = (() => { try { return localStorage.getItem("sl_guest_token") || ""; } catch (e) { return ""; } })();
    fetch(`${API}/wallet${token && !user ? `?token=${encodeURIComponent(token)}` : ""}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setWallet(d); })
      .catch(() => {});
  }, [user]);
  useEffect(() => {
    loadWallet();
    const t = setInterval(loadWallet, 12000);
    const onVis = () => { if (!document.hidden) loadWallet(); };
    const onRefresh = () => loadWallet(); // Round 136: game screens ping this after wins/rewards
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("slw-wallet-refresh", onRefresh);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("slw-wallet-refresh", onRefresh); };
  }, [loadWallet]);

  // Round 138: +5 coins once per day for visiting — signed-in players only (Round 151).
  // A guest sees the "sign in to cash in" popup once per day instead. Round 157: wait for
  // the guest identity + greeting decision BEFORE firing, so the popup is correctly held
  // behind the "Hello!" greeting (firing early made them overlap).
  const [guestIdentity, setGuestIdentity] = useState(null); // Round 96: {name, avatar} this guest is playing as
  const cashInShown = useRef(false); // Round 153: one popup per page load (StrictMode runs effects twice)
  useEffect(() => {
    const token = (() => { try { return localStorage.getItem("sl_guest_token") || ""; } catch (e) { return ""; } })();
    if (!user) {
      if (!guestIdentity || !guestIdentity.name) return; // wait until we know the guest's name
      let done = "";
      try { done = localStorage.getItem("sl_daily_cashin") || ""; } catch (e) {}
      if (done === new Date().toDateString()) return;
      if (cashInShown.current) return; // second StrictMode run — the first fetch is already in flight
      cashInShown.current = true;
      fetch(`${API}/daily-visit${token ? `?token=${encodeURIComponent(token)}` : ""}`, { method: "POST", credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && d.missed) {
            try { localStorage.setItem("sl_daily_cashin", new Date().toDateString()); } catch (e) {}
            guestCashIn(d.missed);
          }
        })
        .catch(() => {});
      return;
    }
    fetch(`${API}/daily-visit`, { method: "POST", credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.awarded > 0) {
          toast.success(`+${d.awarded} daily coins 🪙 — thanks for visiting!`, { duration: 4000 });
          loadWallet();
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, guestIdentity]);
  const wsRef = useRef(null);
  const gameRef = useRef(null);
  const badgeRef = useRef(badge);
  badgeRef.current = badge;
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    fetch(`${API}/friends/my-code`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setFriendCode(d.code); })
      .catch(() => {});
  }, [user]);

  // Round 125: greet a brand-new player once ("Hello, <name>! 👋"), the first time they
  // arrive on this device — never again. A gentle toast that fades on its own and never
  // blocks play or covers invites. Signed-in: their public name; guest: their random name.
  useEffect(() => {
    try {
      if (localStorage.getItem("sl_greeted")) return;
    } catch { return; }
    const name = user ? (user.name_chosen ? user.name : String(user.name || "").split(" ")[0] || "Snake") : (guestIdentity && guestIdentity.name);
    if (!name) return; // wait until we know who they are
    try { localStorage.setItem("sl_greeted", "1"); } catch {}
    greetPending.current = true; // Round 153: hold the cash-in popup until this fades
    toast(`Hello, ${name}! 👋`, {
      duration: 4000,
      onDismiss: () => { greetPending.current = false; },
      onAutoClose: () => { greetPending.current = false; },
    });
    setTimeout(() => { greetPending.current = false; }, 4600);
  }, [user, guestIdentity]);

  const handleWsMessage = useCallback((e, ws) => {
    const msg = JSON.parse(e.data);
    if (msg.type === "online_list") {
      const wsUsers = msg.users || [];
      // Merge live WebSocket users with any HTTP-only guests already listed (Round 124:
      // every guest shows individually, and the header count must match the bottom strip).
      // WS users win on key conflicts (they carry live busy/room state).
      setOnlineUsers((prev) => {
        const wsKeys = new Set(wsUsers.map((u) => u.key));
        const httpOnly = (prev || []).filter((u) => u.guest && !wsKeys.has(u.key));
        return [...wsUsers, ...httpOnly];
      });
      if (typeof msg.count === "number") setOnlineCount(msg.count);
      if (typeof msg.signed_count === "number") setSignedCount(msg.signed_count);
      if (Array.isArray(msg.countries)) setOnlineCountries(msg.countries);
    } else if (msg.type === "live_games") {
      setLiveGames(msg.games || []);
    } else if (msg.type === "friend_found") {
      setFoundFriend(msg);
    } else if (msg.type === "friend_not_found") {
      setFoundFriend(null);
      toast.error("No online explorer with that code right now.");
    } else if (msg.type === "new_message") {
      setUnreadMessages((n) => n + 1);
      toast.success(`💬 ${msg.from}: ${msg.text}`);
    } else if (msg.type === "stamp_earned") {
      setStampCelebration(msg);
    } else if (msg.type === "spectating") {
      gameRef.current = { theme: msg.room.theme, mode: "spectate", ws, room: msg.room };
      setGame(gameRef.current);
      toast.success("You're watching live! Cheer them on!");
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (msg.type === "spectate_error") {
      toast.error(msg.reason || "Can't watch that game.");
    } else if (msg.type === "matched") {
      setOnlineState("idle");
      setChallenging(null);
      gameRef.current = { theme: msg.room.theme, mode: "online", ws, room: msg.room, you: msg.you };
      setGame(gameRef.current);
      const others = msg.room.players.filter((_, i) => i !== msg.you);
      toast.success(msg.new_friend
        ? `New friend from ${others[0].country}! Matched with ${others[0].name}!`
        : others.length > 1
          ? `Group game with ${others.map((o) => o.name).join(", ")}!`
          : `Matched with ${others[0].name}!`);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (msg.type === "challenge_invite") {
      setInvite(msg.from);
    } else if (msg.type === "challenge_declined") {
      setChallenging(null);
      setOutgoingInvite(null);
      toast.info(`${msg.by} can't play right now.`);
    } else if (msg.type === "challenge_expired") {
      setChallenging(null);
      setOutgoingInvite(null);
      setInvite((inv) => {
        if (inv) toast.info("The game invite timed out.");
        return null;
      });
      toast.info(msg.to ? `No answer from ${msg.to} — invite expired.` : "The game invite expired.");
    } else if (msg.type === "challenge_cancelled") {
      // Round 164: an invite was cancelled — by the sender (self) or by someone inviting me
      setInvite((inv) => {
        if (inv && !msg.self) toast.info(`${msg.by || "The explorer"} cancelled their invite.`);
        return null;
      });
      setInviteStore(null);
      if (msg.self) { setOutgoingInvite(null); setChallenging(null); }
    } else if (msg.type === "challenge_error") {
      if (!msg.reason?.includes("invite went to the rest")) setChallenging(null);
      toast.error(msg.reason || "That explorer is busy!");
    } else if (msg.type === "asked_while_busy") {
      // Round 129: a gentle note that someone asked you to play while you were busy
      toast(`${msg.by || "An explorer"} asked you to play while you were busy! 🎲`, {
        icon: "💌", duration: 6000,
        action: msg.by_key ? { label: "Challenge back", onClick: () => openChallengePicker({ key: msg.by_key, name: msg.by }) } : undefined,
      });
    } else if (msg.type === "challenge_sent") {
      toast.success(msg.new_friend ? `New Friend invite sent to ${msg.to}!` : `Invite sent to ${msg.to}!`);
    } else if (msg.type === "searching_new_friend") {
      toast.info("Searching for a player from a new country...");
    } else if (msg.type === "guest_coins") {
      // Round 151: the guest WON but collects nothing — invite them to sign in to cash in
      guestCashIn(msg.coins || 100);
    } else if (msg.type === "coins_merged") {
      setGuestCoins(0);
      toast.success(`🪙 ${msg.coins} coins you won as a guest are now in your account!`, { duration: 6000 });
    } else if (msg.type === "you_are") {
      setGuestIdentity({ name: msg.name, avatar: msg.avatar });
      // Round 153: the server tells us our authoritative online key right away —
      // use it to hide our own challenge row without waiting for the summary poll.
      if (typeof msg.your_key === "string" && msg.your_key) setYourKey(msg.your_key);
    }
  }, []);

  const connectWs = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState <= 1) return wsRef.current;
    if (typeof WebSocket === "undefined") return null; // constructor stripped by a filter — polling lane only
    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    let ws;
    try {
      ws = new WebSocket(`${proto}://${window.location.host}/api/ws`);
    } catch (e) { return null; }
    if (!ws) return null;
    wsRef.current = ws;
    ws.onopen = () => {
      setWsLive(true);
      let country = "🌍";
      try { country = localStorage.getItem("slw-country") || "🌍"; } catch {}
      // Round 153: send our localStorage guest token so the server keys us identically
      // to the frontend's own key from the very first online list (no self-challenge).
      ws.send(JSON.stringify({ type: "hello", country, token: getGuestToken() }));
    };
    ws.onmessage = (e) => handleWsMessage(e, ws);
    ws.onerror = () => { setWsLive(false); };
    ws.onclose = () => {
      if (wsRef.current === ws) wsRef.current = null;
      setWsLive(false);
      setOnlineState((s) => (s === "searching" ? "idle" : s));
      setOnlineUsers([]);
      setInvite(null);
      setChallenging(null);
      setSelectedExplorers([]);
    };
    return ws;
  }, [handleWsMessage]);

  useEffect(() => {
    // Connect for everyone so signed-out visitors also see online counts (names stay
    // signed-in-only — the backend sends counts only to guests).
    connectWs();
  }, [user, connectWs]);

  // Reconnect watchdog: if the live connection drops (flaky network, server restart,
  // custom-domain hiccup) heal it within a few seconds so challenges keep working.
  useEffect(() => {
    const t = setInterval(() => {
      if (wsGone(wsRef.current)) connectWs();
    }, 4000);
    return () => clearInterval(t);
  }, [connectWs]);

  // Round 87: after a signed-out visitor joins to watch a game, start watching it.
  useEffect(() => {
    if (user && pendingSpectate) {
      const roomId = pendingSpectate;
      setPendingSpectate(null);
      // small delay so the WS is connected before we send the spectate request
      const t = setTimeout(() => {
        const ws = connectWs();
        if (wsIsOpen(ws)) {
          sfx.go();
          ws.send(JSON.stringify({ type: "spectate", room_id: roomId }));
        }
      }, 800);
      return () => clearTimeout(t);
    }
  }, [user, pendingSpectate, connectWs]);

  // Round 69: also load the online summary over plain HTTP so the box populates on any
  // domain even if the live WebSocket upgrade is blocked. WS still gives live updates.
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch(`${API}/online/summary`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!alive || !d) return;
          if (Array.isArray(d.users)) setOnlineUsers(d.users);
          if (typeof d.count === "number") setOnlineCount(d.count);
          if (typeof d.anon_count === "number") setAnonCount(d.anon_count);
          if (typeof d.signed_count === "number") setSignedCount(d.signed_count);
          if (Array.isArray(d.countries)) setOnlineCountries(d.countries);
          // Round 150: the server tells us OUR key so we hide our own row from challenge lists
          if (typeof d.your_key === "string" && d.your_key) setYourKey(d.your_key);
        })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 15000);
    return () => { alive = false; clearInterval(t); };
  }, [user]);

  // Round 69: light HTTPS presence check-in so the online list/counts are right even when
  // the live WebSocket can't connect on a custom domain. Guests use a stable browser token.
  useEffect(() => {
    let alive = true;
    const guestToken = getGuestToken();
    // Round 94: a first-party cookie so the WebSocket (same site) can see the token too
    try { document.cookie = `sl_guest_token=${guestToken}; path=/; max-age=31536000; SameSite=Lax`; } catch (e) {}
    const beat = () => {
      let country = "🌍";
      try { country = localStorage.getItem("slw-country") || "🌍"; } catch {}
      fetch(`${API}/online/checkin`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: guestToken, country }),
      }).catch(() => {});
    };
    beat();
    const t = setInterval(beat, 20000);
    return () => { alive = false; clearInterval(t); };
  }, [user]);

  // Round 94→151: coins a guest won BEFORE Round 151 still move into their account once,
  // the first time they sign in on this device — then the guest balance is gone.
  useEffect(() => {
    const token = getGuestToken();
    if (!token) return;
    if (!user) return; // Round 151: guests earn no coins, so there's no guest balance to show
    fetch(`${API}/guest/merge-coins`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.merged > 0) {
          setGuestCoins(0);
          toast.success(`🪙 ${d.merged} coins you won as a guest are now in your account!`, { duration: 6000 });
          loadWallet();
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Round 70: load unread message count (and refresh it periodically).
  useEffect(() => {
    if (!user) { setUnreadMessages(0); return; }
    let alive = true;
    const load = () => {
      fetch(`${API}/messages`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive && d) setUnreadMessages(d.unread || 0); })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, [user]);

  // Round 129: if a map-picked player becomes busy (starts a game) before the challenge is
  // sent, automatically deselect them and tell the user kindly.
  useEffect(() => {
    if (!mapPicked.length) return;
    const stillBusy = onlineUsers.filter((u) => mapPicked.includes(u.key) && u.busy);
    if (stillBusy.length) {
      setMapPicked((sel) => sel.filter((k) => !stillBusy.some((u) => u.key === k)));
      stillBusy.forEach((u) => toast.info(`${u.name} just started another game — they're off your list.`, { icon: "🎮" }));
    }
  }, [onlineUsers, mapPicked]);

  const openWorldMap = () => {
    sfx.click();
    if (!user) { setGuestLock("World Match"); return; } // Round 159/160: the world map is sign-in only
    setMapOpen(true);
    // Round 131: ask once for the player's country so the map fills with flags (skippable)
    try {
      const has = localStorage.getItem("slw-country");
      const asked = sessionStorage.getItem("slw-country-asked");
      if ((!has || has === "🌍") && !asked) setCountryAsk(true);
    } catch {}
  };
  const saveCountry = (flag) => {
    sfx.click();
    setMyCountry(flag);
    setCountryAsk(false);
    try { localStorage.setItem("slw-country", flag); sessionStorage.setItem("slw-country-asked", "1"); } catch {}
    try { document.cookie = `sl_guest_country=${flag}; path=/; max-age=31536000; SameSite=Lax`; } catch {}
    // send it over the live connection if it's up
    const ws = wsRef.current;
    if (wsIsOpen(ws)) {
      try { ws.send(JSON.stringify({ type: "hello", country: flag })); } catch {}
    }
    // and via the HTTPS check-in
    fetch(`${API}/online/checkin`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: getGuestToken(), country: flag }),
    }).catch(() => {});
    // signed-in players: persist to their profile so it shows in league/map everywhere
    if (user) {
      fetch(`${API}/profile/update`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: user.avatar || "🦊", country: flag }),
      }).catch(() => {});
    }
  };
  const toggleMapPick = (key) => {
    sfx.click();
    if (!user) { setGuestLock("World Match"); return; } // Round 159/160
    setMapPicked((sel) => (sel.includes(key) ? sel.filter((k) => k !== key) : sel.length >= 4 ? sel : [...sel, key]));
  };

  const openChallengePicker = (target) => {
    sfx.click();
    if (!user) { setGuestLock("challenging other explorers"); return; } // Round 159/160
    setChallengeTarget(target);
  };

  const openGroupChallengePicker = () => {
    if (!selectedExplorers.length) return;
    sfx.click();
    if (!user) { setGuestLock("challenging other explorers"); return; } // Round 159/160
    const picked = onlineUsers.filter((u) => selectedExplorers.includes(u.key) && !u.busy);
    setChallengeTarget({ group: true, targets: picked.map((u) => ({ key: u.key, name: u.name })), name: `${picked.length} explorers` });
  };

  const toggleExplorer = (u) => {
    sfx.click();
    if (!user) { setGuestLock("challenging other explorers"); return; } // Round 159/160
    setSelectedExplorers((sel) => (sel.includes(u.key) ? sel.filter((k) => k !== u.key) : sel.length >= 4 ? sel : [...sel, u.key]));
  };

  // Round 135: tick players in the bottom "Online right now" strip — busy players who
  // were ticked get unticked with a kind note, exactly like the world map.
  const toggleStripPick = (key) => {
    sfx.click();
    if (!user) { setGuestLock("challenging other explorers"); return; } // Round 159/160
    setStripSelected((sel) => (sel.includes(key) ? sel.filter((k) => k !== key) : sel.length >= 4 ? sel : [...sel, key]));
  };
  useEffect(() => {
    if (!stripSelected.length) return;
    const nowBusy = onlineUsers.filter((u) => stripSelected.includes(u.key) && (u.busy || u.room));
    if (nowBusy.length) {
      setStripSelected((sel) => sel.filter((k) => !nowBusy.some((u) => u.key === k)));
      nowBusy.forEach((u) => toast.info(`${u.name} just started another game — unticked! 🐍`));
    }
  }, [onlineUsers, stripSelected]);
  const openStripChallengePicker = () => {
    if (!user) { setGuestLock("challenging other explorers"); return; } // Round 159/160
    const picked = onlineUsers.filter((u) => stripSelected.includes(u.key) && !(u.busy || u.room));
    if (!picked.length) { toast.error("Pick at least one free explorer!"); return; }
    sfx.click();
    if (picked.length === 1) {
      const t = picked[0];
      setChallengeTarget({ key: t.key, name: t.name, avatar: t.avatar, country: t.country });
    } else {
      setChallengeTarget({ group: true, targets: picked.map((u) => ({ key: u.key, name: u.name })), name: `${picked.length} explorers` });
    }
    setStripSelected([]);
  };

  const sendChallenge = (theme) => {
    // Round 164: one outstanding invite at a time
    if (outgoingInvite) { toast.info("Waiting for your invite to be answered…"); setChallengeTarget(null); return; }
    const ws = connectWs();
    const target = challengeTarget;
    if (!target) return;
    const wsUp = wsIsOpen(ws);
    setChallengeTarget(null);
    sfx.go();
    if (target.group) {
      setChallenging(target.targets.map((t) => t.key).join(","));
      setOutgoingInvite({ name: target.targets.map((t) => t.name).join(", "), sentAt: Date.now() });
      setSelectedExplorers([]);
      if (wsUp) {
        ws.send(JSON.stringify({ type: "challenge", targets: target.targets.map((t) => t.key), theme, board_size: 100 }));
      } else {
        // HTTPS fallback: one group invite to all picked explorers (Round 164 counts it as
        // a single outstanding invite); the group forms as each accepts and joins the game
        fetch(`${API}/challenge/http/send`, {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targets: target.targets.map((t) => t.key), theme, board_size: 100, ...badgeRef.current }),
        }).catch(() => {});
        toast.success(`Group invites sent to ${target.targets.length} explorers! (slower lane)`, { duration: 5000 });
      }
      return;
    }
    setChallenging(target.key);
    setOutgoingInvite({ name: target.name, sentAt: Date.now() });
    if (wsUp) {
      ws.send(JSON.stringify({ type: "challenge", target: target.key, theme, board_size: 100 }));
      return;
    }
    // HTTPS fallback: the live domain may block WebSockets — the invite travels by polling
    fetch(`${API}/challenge/http/send`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: target.key, theme, board_size: 100, ...badgeRef.current }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d && d.ok) {
          toast.success(`Invite sent to ${target.name}! (slower lane — they'll see it in a few seconds)`);
        } else {
          setChallenging(null);
          toast.error((d && d.error) || "That explorer is busy right now!");
        }
      })
      .catch(() => { setChallenging(null); toast.error("Couldn't send the invite — try again!"); });
  };

  // Round 72: World Match — start a game with specific online players (one or several).
  const challengeOnlinePlayers = (theme, keys, boardSize = 100) => {
    if (!user) { setGuestLock("challenging other explorers"); return; } // Round 159/160
    if (outgoingInvite) { toast.info("Waiting for your invite to be answered…"); return; } // Round 164
    const ws = connectWs();
    if (!wsIsOpen(ws)) { toast.error("Still connecting... try again!"); return; }
    const targets = onlineUsers.filter((u) => keys.includes(u.key)).map((u) => ({ key: u.key, name: u.name }));
    if (!targets.length) { toast.error("Pick at least one free explorer!"); return; }
    sfx.go();
    setChallenging(targets.map((t) => t.key).join(","));
    setOutgoingInvite({ name: targets.map((t) => t.name).join(", "), sentAt: Date.now() });
    if (targets.length === 1) {
      ws.send(JSON.stringify({ type: "challenge", target: targets[0].key, theme, board_size: boardSize }));
    } else {
      ws.send(JSON.stringify({ type: "challenge", targets: targets.map((t) => t.key), theme, board_size: boardSize }));
    }
  };

  // Round 129: send one group challenge from the map to all picked explorers (WS or HTTP).
  const challengeMapPlayers = (theme, boardSize = 100) => {
    if (!user) { setMapOpen(false); setGuestLock("World Match"); return; } // Round 159/160
    if (outgoingInvite) { toast.info("Waiting for your invite to be answered…"); return; } // Round 164
    const targets = onlineUsers.filter((u) => mapPicked.includes(u.key) && !u.busy);
    if (!targets.length) { toast.error("Pick at least one free explorer!"); return; }
    sfx.go();
    setMapOpen(false);
    setChallenging(targets.map((t) => t.key).join(","));
    setOutgoingInvite({ name: targets.map((t) => t.name).join(", "), sentAt: Date.now() });
    const ws = wsRef.current;
    if (wsIsOpen(ws)) {
      if (targets.length === 1) ws.send(JSON.stringify({ type: "challenge", target: targets[0].key, theme, board_size: boardSize }));
      else ws.send(JSON.stringify({ type: "challenge", targets: targets.map((t) => t.key), theme, board_size: boardSize }));
    } else {
      // HTTPS fallback: one group invite to all explorers (Round 164 = one outstanding invite)
      fetch(`${API}/challenge/http/send`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targets: targets.map((t) => t.key), theme, board_size: boardSize, ...badgeRef.current }),
      }).catch(() => {});
      toast.success(`Group invites sent to ${targets.length} explorer${targets.length === 1 ? "" : "s"}! (slower lane)`, { duration: 5000 });
    }
    setMapPicked([]);
  };


  // Round 87: signed-in users watch directly; signed-out visitors are prompted to join,
  // then watch that game after joining.
  const startSpectate = (roomId) => {
    if (!user) {
      setPendingSpectate(roomId);
      setGuestLock("Watch Live"); // Round 160: same kind popup everywhere
      return;
    }
    const ws = connectWs();
    sfx.go();
    if (wsIsOpen(ws)) {
      ws.send(JSON.stringify({ type: "spectate", room_id: roomId }));
      return;
    }
    // HTTPS fallback: watch the game over polling when the live connection isn't up
    fetch(`${API}/game/http/state?room_id=${roomId}&since_seq=0&spectate=1`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (!d || d.gone) { toast.error("That game has ended!"); return; }
        gameRef.current = { theme: d.room.theme, mode: "spectate", ws: null, http: true, room: d.room };
        setGame(gameRef.current);
        toast.success("You're watching live! Cheer them on!");
        window.scrollTo({ top: 0, behavior: "instant" });
      })
      .catch(() => toast.error("Can't watch that game right now."));
  };

  const findFriend = () => {
    const ws = connectWs();
    if (!wsIsOpen(ws)) { toast.error("Still connecting... try again!"); return; }
    if (!friendQuery.trim()) return;
    sfx.click();
    ws.send(JSON.stringify({ type: "find_friend", code: friendQuery.trim() }));
  };

  const answerInvite = (accept) => {
    const ws = wsRef.current;
    if (!invite) return;
    sfx.click();
    const wsUp = wsIsOpen(ws);
    if (wsUp) {
      if (accept) {
        ws.send(JSON.stringify({
          type: "challenge_accept", from_key: invite.key, invite_id: invite.invite_id,
          avatar: badgeRef.current.avatar, country: badgeRef.current.country,
        }));
      } else {
        ws.send(JSON.stringify({ type: "challenge_decline", from_key: invite.key }));
      }
      setInvite(null);
      return;
    }
    // HTTPS fallback: answer over polling when the live connection isn't up
    const inv = invite;
    setInvite(null);
    fetch(`${API}/challenge/http/answer`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from_key: inv.key, invite_id: inv.invite_id, accept, ...badgeRef.current }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!d || !d.ok) { toast.error((d && d.error) || "That invite has gone."); return; }
        if (accept && d.matched && !gameRef.current) {
          gameRef.current = { theme: d.matched.room.theme, mode: "online", ws: null, http: true, room: d.matched.room, you: d.matched.you };
          setGame(gameRef.current);
          toast.success("Matched! Playing over the steady connection — rolls may take a moment.");
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      })
      .catch(() => toast.error("Couldn't answer — try again!"));
  };

  // HTTPS challenge inbox: poll every ~2.5s so invites still arrive even when the live
  // connection is down (the live domain may block WebSockets). The inbox is idempotent —
  // answers pop exactly once — and when the WebSocket is up it simply returns empties.
  // Playing the game itself still needs the WebSocket; a match made over HTTPS starts
  // the moment the connection heals.
  const inviteRef = useRef(null);
  inviteRef.current = invite;
  // Round 119: when an invite arrives, show it massive in the centre for 5 seconds
  // (sound plays once via the invite handler), then it shrinks to the smaller box.
  useEffect(() => {
    if (invite) {
      setInviteBig(true);
      sfx.go(); // Round 119: invite sound once, respects mute
      if (inviteBigTimer.current) clearTimeout(inviteBigTimer.current);
      inviteBigTimer.current = setTimeout(() => setInviteBig(false), 5000);
    } else {
      setInviteBig(false);
      if (inviteBigTimer.current) { clearTimeout(inviteBigTimer.current); inviteBigTimer.current = null; }
    }
    return () => { if (inviteBigTimer.current) clearTimeout(inviteBigTimer.current); };
  }, [invite]);
  // subscribe to the module-level invite store so the modal always renders, whichever
  // Home instance is alive (StrictMode remounts, page navigation)
  useEffect(() => {
    const sub = (inv) => setInvite(inv);
    __inviteSubs.add(sub);
    if (__inviteStore) setInvite(__inviteStore);
    return () => __inviteSubs.delete(sub);
  }, []);
  useEffect(() => {
    // register the LIVE instance's handlers with the module-level poller; pick up any
    // invite that arrived while we were unmounted
    if (__pendingInvite) { setInvite(__pendingInvite); __pendingInvite = null; }
    const handlers = {
      getInvite: () => inviteRef.current,
      setInvite,
      clearChallenging: () => setChallenging(null),
      startHttpGame: (m) => {
        if (gameRef.current) return; // a WS matched may already have started this game
        setOnlineState("idle");
        setChallenging(null);
        gameRef.current = { theme: m.room.theme, mode: "online", ws: null, http: true, room: m.room, you: m.you };
        setGame(gameRef.current);
        toast.success("Matched! Playing over the steady connection — rolls may take a moment.");
        window.scrollTo({ top: 0, behavior: "instant" });
      },
      clearInvite: () => setInvite(null),
      getBadge: () => badgeRef.current,
      challengeBack: (key, name) => openChallengePicker({ key, name }),
    };
    startChallengeInboxPoller(handlers);
    // NOTE: do NOT null __inboxHandlers on unmount — React StrictMode double-mounts, and a
    // stale cleanup running after the live instance registers would wipe the handlers,
    // which is exactly why invites arrived in the inbox but the modal never rendered.
  }, []);

  // Watch Live fallback: when the live connection is down, populate live games over HTTP
  useEffect(() => {
    if (wsLive) return;
    let alive = true;
    const tick = () => {
      fetch(`${API}/live-games`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (alive && d) setLiveGames(d.games || []); })
        .catch(() => {});
    };
    tick();
    const t = setInterval(tick, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [wsLive]);

  useEffect(() => {
    fetch(`${API}/tournament`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.top && d.top.length > 0) {
          setCrownKey((d.top[0].name || "").trim().toLowerCase());
        }
      })
      .catch(() => {});
  }, [lbKey]);

  useEffect(() => {
    if (!user) return;
    fetch(`${API}/profile/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.avatar) {
          const b = { avatar: d.avatar, country: d.country || "🌍" };
          setBadge(b);
          const decos = d.reward?.unlocked_decorations || [];
          setDecorations(decos);
          try {
            localStorage.setItem("slw-avatar", b.avatar);
            localStorage.setItem("slw-country", b.country);
            localStorage.setItem("slw-decorations", JSON.stringify(decos));
          } catch (e) {}
        }
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.12 });
    let raf;
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);

  useEffect(() => {
    if (location.state?.user) {
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [grownupGate, setGrownupGate] = useState(null); // null | "google" | "magic"
  const [guestLock, setGuestLock] = useState(null); // Round 160: feature name a guest tried to use (sign-in popup)

  const readGrownupOk = () => {
    try {
      return localStorage.getItem("slw-grownup-ok") === "1";
    } catch (e) {
      return false;
    }
  };

  const onGoogle = () => {
    if (!readGrownupOk()) {
      setGrownupGate("google");
      return;
    }
    proceedGoogle();
  };

  const proceedGoogle = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const confirmGrownup = () => {
    try {
      localStorage.setItem("slw-grownup-ok", "1");
    } catch (e) {}
    const gate = grownupGate;
    setGrownupGate(null);
    if (gate === "google") proceedGoogle();
  };

  const requestMagicLink = async (email) => {
    if (!readGrownupOk()) {
      setGrownupGate("magic");
      return "gated";
    }
    return sendMagicRequest(email);
  };

  const sendMagicRequest = async (email) => {
    const res = await fetch(`${API}/auth/magic/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    if (res && res.ok) return true;
    const err = res ? await res.json().catch(() => ({})) : {};
    toast.error(err.detail || "Could not send the magic link. Try again!");
    return false;
  };

  // Round 77: email + password sign-in (grown-up check first, like other sign-ins).
  const passwordAuth = async (mode, email, password, name) => {
    if (!readGrownupOk()) {
      setGrownupGate("password");
      return "gated";
    }
    return doPasswordAuth(mode, email, password, name);
  };

  const doPasswordAuth = async (mode, email, password, name) => {
    const res = await fetch(`${API}/auth/password/${mode === "signup" ? "signup" : "signin"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(mode === "signup" ? { email, password, name } : { email, password }),
    }).catch(() => null);
    if (res && res.ok) {
      toast.success(mode === "signup" ? "Account created — welcome! 🎉" : "Welcome back! 🎉");
      window.location.reload();
      return true;
    }
    const err = res ? await res.json().catch(() => ({})) : {};
    toast.error(err.detail || "Couldn't sign in. Try again!");
    return false;
  };

  const scrollToPlay = () => {
    // Round 129: "Play the World" opens the World Match map pop-up directly
    openWorldMap();
  };

  const startLocal = (theme, mode, count, boardSize = 100) => {
    sfx.go();
    setGame({ theme, mode, count, boardSize });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const quickStart = (forcedTheme = null, opts = {}) => {
    sfx.go();
    // Round 162: instant robot games only use worlds this player has unlocked
    const allowed = unlockedThemesRef.current && unlockedThemesRef.current.length ? unlockedThemesRef.current : Object.keys(THEMES);
    const themeKeys = Object.keys(THEMES).filter((k) => allowed.includes(k));
    const theme = forcedTheme && THEMES[forcedTheme] && themeKeys.includes(forcedTheme) ? forcedTheme : themeKeys[Math.floor(Math.random() * themeKeys.length)];
    const mega = Math.random() < 0.2;
    const humans = opts.humans || 1;
    const sillyNames = opts.sillyNames || null;
    const robots = humans === 1 ? (mega ? 5 + Math.floor(Math.random() * 5) : 1 + Math.floor(Math.random() * 3)) : 0; // 1 human = robots; 2+ humans = same-device only
    const boardSize = BOARD_SIZES[Math.floor(Math.random() * BOARD_SIZES.length)];
    if (humans > 1) {
      toast.success(`${humans} players on this device — pass it around! (no coins, just for fun)`, { icon: "👫", duration: 5000 });
    } else if (mega) {
      sfx.win();
      toast.success(`🎉 MEGA ROBOT RACE! You vs ${robots} computer robots — not real humans!`, { icon: "🤖", duration: 6000 });
    } else {
      toast.info(`Playing against ${robots} computer robot${robots > 1 ? "s" : ""} — not real humans!`, { icon: "🤖" });
    }
    toast.info(`${THEMES[theme].flag} ${THEMES[theme].name} · ${boardSize} squares${forcedTheme ? "" : " (random board)"}!`, { icon: "🎲", duration: 5000 });
    const mode = humans > 1 ? "pass" : "bots";
    setGame({ theme, mode, count: humans + robots, mega, boardSize, sillyNames });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Round 167: "Watch a Game" — opens the live-games list (or the sign-in popup for guests)
  const [watchListOpen, setWatchListOpen] = useState(false);
  const openWatchList = () => {
    sfx.click();
    if (!user) { setGuestLock("Watch a Game"); return; } // watching needs sign-in
    setWatchListOpen(true);
  };
  // Round 175: the Watch button only shows when a live game is on that the player isn't in.
  // Works over the HTTPS polling fallback (liveGames refreshes every ~5s when WS is down).
  const myRoomId = game && game.room ? game.room.id : null;
  const watchableCount = liveGames.filter((g) => g.room_id !== myRoomId).length;

  // Round 173: "Challenge Wimp!" — email a friend a challenge (signed-in only)
  const [wimpOpen, setWimpOpen] = useState(false);
  const [wimpEmail, setWimpEmail] = useState("");
  const [wimpBusy, setWimpBusy] = useState(false);
  const [wimpSent, setWimpSent] = useState(null);
  const openWimp = () => {
    sfx.click();
    if (!user) { setGuestLock("Challenge Wimp!"); return; }
    setWimpSent(null); setWimpEmail(""); setWimpOpen(true);
  };
  const sendWimp = async () => {
    if (!wimpEmail.includes("@")) { toast.error("Please enter a valid email address"); return; }
    setWimpBusy(true);
    const r = await fetch(`${API}/challenge-wimp/send`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: wimpEmail }),
    });
    const d = await r.json().catch(() => ({}));
    setWimpBusy(false);
    if (!r.ok) { toast.error(d.detail || "Couldn't send the challenge — try again!"); return; }
    setWimpSent(d.to || wimpEmail);
    setLbKey((k) => k + 1);
  };

  // Round 165: "Instant Game!" opens a quick people picker (1-4 on this device) with silly
  // names; robots fill the rest for a single human.
  const [instantPicker, setInstantPicker] = useState(null); // null | {humans, names:[]}
  const openInstantPicker = () => {
    sfx.click();
    const used = new Set();
    setInstantPicker({ humans: 1, names: [user ? (user.name || sillyName(used)) : sillyName(used)] });
  };
  const setInstantHumans = (n) => {
    setInstantPicker((p) => {
      const used = new Set(p.names);
      const names = [...p.names];
      while (names.length < n) names.push(sillyName(used));
      return { ...p, humans: n, names: names.slice(0, n) };
    });
  };
  const rerollInstantName = (i) => {
    setInstantPicker((p) => {
      const used = new Set(p.names.filter((_, j) => j !== i));
      const names = [...p.names];
      names[i] = sillyName(used);
      return { ...p, names };
    });
  };
  const startInstantFromPicker = () => {
    if (!instantPicker) return;
    const p = instantPicker;
    setInstantPicker(null);
    quickStart(null, { humans: p.humans, sillyNames: p.names });
  };

  // Round 105: accept the Goblin's challenge — a robot game against Grumple himself
  const playGoblin = () => {
    sfx.go();
    // Round 162: Goblin games only use unlocked worlds too
    const allowed = unlockedThemesRef.current && unlockedThemesRef.current.length ? unlockedThemesRef.current : Object.keys(THEMES);
    const themeKeys = Object.keys(THEMES).filter((k) => allowed.includes(k));
    const theme = themeKeys[Math.floor(Math.random() * themeKeys.length)];
    toast.success("Grumple the Goblin waddles to the board! Beat him for bragging rights!", { icon: "👺", duration: 5000 });
    setGame({ theme, mode: "bots", count: 2, boardSize: 100, goblin: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const cleanupWs = () => {
    if (wsRef.current) {
      try { wsRef.current.send(JSON.stringify({ type: "cancel" })); wsRef.current.close(); } catch (e) {}
      wsRef.current = null;
    }
    setOnlineState("idle");
  };

  const startOnline = (theme, userObj, newFriend = false, boardSize = 100) => {
    if (!user) { setGuestLock("World Match"); return; } // Round 159/160: online games need sign-in
    sfx.go();
    const ws = connectWs();
    const sendFind = () => {
      setOnlineState("searching");
      ws.send(JSON.stringify({
        type: newFriend ? "find_new_friend" : "find",
        board_size: boardSize,
        name: (userObj?.name || "Explorer").slice(0, 30),
        avatar: badge.avatar,
        country: badge.country,
        theme,
      }));
    };
    if (wsIsOpen(ws)) sendFind();
    else ws.addEventListener("open", sendFind, { once: true });
  };

  const exitGame = () => {
    if (gameRef.current?.http && gameRef.current?.room?.id) {
      fetch(`${API}/game/http/leave`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room_id: gameRef.current.room.id }),
      }).catch(() => {});
    }
    if (wsRef.current) {
      try {
        if (gameRef.current?.mode === "spectate") {
          wsRef.current.send(JSON.stringify({ type: "stop_spectate" }));
        } else {
          wsRef.current.close();
        }
      } catch (e) {}
      if (gameRef.current?.mode !== "spectate") wsRef.current = null;
    }
    gameRef.current = null;
    setGame(null);
    setLbKey((k) => k + 1);
  };

  const openProfile = () => {
    setView("profile");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const closeProfile = () => {
    const b = readBadge();
    setBadge(b);
    setDecorations(readDecorations());
    setView("home");
    setLbKey((k) => k + 1);
  };

  const openAdmin = () => navigate("/admin");
  const isOwner = !!user && ["noisyboiler@googlemail.com", "noisyboiler@gmail.com"].includes((user.email || "").trim().toLowerCase());

  // Round 133: /shop URL opens the Coin Shop view (signed-in only — the ShopPage
  // itself shows a friendly sign-in prompt if a guest somehow lands there)
  useEffect(() => {
    if (location.pathname === "/shop") setView("shop");
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <Header user={user} muted={muted} onToggleMute={() => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); }} onLogout={logout} onProfile={openProfile} dark={dark} onToggleDark={toggleDark} nameSlot={<NameBar user={user} onNameSaved={updateName} />} isOwner={isOwner} onAdmin={openAdmin} onlineCount={onlineUsers.length} unreadMessages={unreadMessages} onMessages={() => setShowMessages(true)} guestIdentity={guestIdentity} wallet={wallet} onSignin={openSigninOptions} />
      {game ? (
        <GameScreen config={game} user={user} badge={badge} crownKey={crownKey} decorations={decorations} onExit={exitGame} onWinRecorded={() => setLbKey((k) => k + 1)} liveGames={liveGames} onWatch={startSpectate} onPlayNow={() => { cleanupWs(); setGame(null); quickStart(); }} onGuestCashIn={guestCashIn} onGuestLock={setGuestLock} />
      ) : view === "profile" ? (
        <TrophyCase onBack={closeProfile} />
      ) : view === "shop" ? (
        <ShopPage user={user} onBack={() => setView("home")} onSignin={openSigninOptions} />
      ) : (
        <>
          <div className="flex flex-col lg:flex-row items-start gap-6 max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
            <div className="flex-1 min-w-0 w-full">
              <Hero onPlay={scrollToPlay} onQuickStart={openInstantPicker} onWorldStart={(themeKey) => quickStart(themeKey)} onWatchGame={openWatchList} watchableGames={watchableCount} />
              {/* Round 76: share buttons high up where they're easy to see.
                  Round 142: the ask-to-share line just above the buttons. */}
              <div className="mt-4" data-testid="share-row-top">
                <p className="text-sm font-bold text-slate-600 mb-2 text-left" data-testid="share-invite-top">Please share with your friends and family to grow the community</p>
                <div className="flex justify-start">
                  <ShareButtons compact user={user} />
                </div>
              </div>
            </div>
            <div className="w-full lg:w-72 shrink-0 flex flex-col gap-4">
              {checked && (
                <OnlinePanel
                  user={user}
                  onlineUsers={onlineUsers}
                  onlineCount={onlineCount}
                  signedCount={signedCount}
                  anonCount={anonCount}
                  onlineCountries={onlineCountries}
                  onGoogle={onGoogle}
                  friendCode={friendCode}
                  friendQuery={friendQuery}
                  setFriendQuery={setFriendQuery}
                  foundFriend={foundFriend}
                  setFoundFriend={setFoundFriend}
                  findFriend={findFriend}
                  copyFriendCode={() => { navigator.clipboard?.writeText(friendCode); toast.success("Code copied!"); }}
                  selectedExplorers={selectedExplorers}
                  toggleExplorer={toggleExplorer}
                  openChallengePicker={openChallengePicker}
                  openGroupChallengePicker={openGroupChallengePicker}
                  setSelectedExplorers={setSelectedExplorers}
                  challenging={challenging}
                  wsLive={wsLive}
                  liveGames={liveGames}
                  onWatch={startSpectate}
                  meKey={meKey}
                  guestIdentity={guestIdentity}
                  onChallengeWimp={openWimp}
                />
              )}
              {/* Round 78/79: a dice under the Online now panel; clicking starts a random robot game */}
              <button
                data-testid="home-dice-quick-game"
                onClick={() => quickStart()}
                className="toy-btn w-full border-[3px] border-slate-900 bg-amber-300 p-4 shadow-[0_5px_0_0_rgba(15,23,42,0.9)] flex items-center gap-3 hover:bg-slate-900 group"
                aria-label="Roll the dice for a random robot game"
              >
                <span className="text-4xl transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">🎲</span>
                <span className="text-left">
                  <span className="block font-display font-extrabold text-sm text-slate-900 group-hover:text-white">Tap to play! 🎉</span>
                  <span className="block text-xs font-semibold text-slate-700 group-hover:text-slate-300">Roll for a quick game — random world, robots &amp; board</span>
                </span>
              </button>
            </div>
          </div>
          <Setup user={user} onGoogle={onGoogle} onStart={startLocal} onOnline={startOnline} onlineState={onlineState} onCancelSearch={cleanupWs} onMagicRequest={requestMagicLink} onlineUsers={onlineUsers} onChallengePlayers={challengeOnlinePlayers} onPasswordAuth={passwordAuth} requireGrownup={() => { if (!readGrownupOk()) { setGrownupGate("oauth"); return false; } return true; }} onPlayRobots={() => quickStart()} onOpenMap={openWorldMap} onGuestLock={setGuestLock} />
          {user && liveGames.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14" data-testid="live-games-section">
              <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
                <div className="flex items-center gap-3 mb-4">
                  <span className="relative flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
                  </span>
                  <h3 className="font-display font-bold text-xl">Live Games Now</h3>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {liveGames.map((g, i) => {
                    const gt = THEMES[g.theme] || THEMES.egypt;
                    return (
                      <div key={g.room_id} className="border-[3px] border-slate-900 rounded-2xl px-4 py-3 flex items-center gap-3" style={{ background: gt.surface }} data-testid={`live-game-${i}`}>
                        <span className="text-2xl">{gt.flag}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-display font-bold text-sm on-bright truncate">
                            {g.players.map((p) => `${p.avatar} ${p.name}`).join(" vs ")}
                          </div>
                          <div className="text-xs font-semibold on-bright-soft">{gt.name} · {g.spectators} watching</div>
                        </div>
                        <button
                          data-testid={`watch-button-${i}`}
                          onClick={() => startSpectate(g.room_id)}
                          className="toy-btn rounded-xl bg-rose-400 px-3.5 py-2 font-display font-bold text-sm hover:bg-slate-900 hover:text-white shrink-0"
                        >
                          👀 Watch
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
          {user && (
            <section id="my-home" className="max-w-7xl mx-auto px-4 sm:px-6 pb-14" data-testid="home-daily-rewards">
              <DailyChest user={user} />
            </section>
          )}
          <SnakeGiftGallery user={user} />
          <HomeHistory user={user} />
          <AnimatePresence>
            {stampCelebration && (
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                data-testid="stamp-celebration-modal"
              >
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                  {Array.from({ length: 30 }).map((_, i) => (
                    <span key={i} className="absolute w-2 h-3 rounded-sm" style={{
                      left: `${(i * 137) % 100}%`, top: "-5%",
                      background: ["#FF4757", "#2ED573", "#1E90FF", "#FFA502", "#A855F7"][i % 5],
                      animation: `confettiFall ${2.5 + (i % 5) * 0.4}s linear ${(i % 7) * 0.3}s infinite`,
                    }} />
                  ))}
                </div>
                <div className="mystery-pop relative bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
                  <div className="text-6xl mb-3">🛂</div>
                  <div className="font-display font-extrabold text-2xl mb-2 on-bright">New Stamp Earned!</div>
                  <div className="text-5xl mb-2">{stampCelebration.country}</div>
                  <p className="font-semibold mb-6 on-bright-soft">
                    You just played with {stampCelebration.from_player} — a new country joined your Flag Passport!
                  </p>
                  <button data-testid="stamp-celebration-close" onClick={() => { sfx.click(); setStampCelebration(null); }} className="toy-btn rounded-xl bg-sky-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                    Amazing! 🌍
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {grownupGate && (
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                data-testid="grownup-check-modal"
              >
                <div className="mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
                  <div className="text-6xl mb-3">👨‍👩‍👧</div>
                  <div className="font-display font-bold text-2xl mb-2 on-bright">Ask a Grown-Up First!</div>
                  <p className="font-semibold mb-6 on-bright-soft">
                    Signing in saves your trophies and lets you play with kids worldwide. Please ask a parent or guardian if it's okay before continuing.
                  </p>
                  <div className="flex flex-col gap-2.5">
                    <button data-testid="grownup-confirm-button" onClick={confirmGrownup} className="toy-btn rounded-xl bg-emerald-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                      My grown-up says yes! ✅
                    </button>
                    <button data-testid="grownup-not-yet-button" onClick={() => { sfx.click(); setGrownupGate(null); toast.info("No problem! Ask a grown-up when you're ready to sign in."); }} className="toy-btn rounded-xl bg-white px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                      Not yet
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {challengeTarget && (
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setChallengeTarget(null)}
                data-testid="challenge-theme-modal"
              >
                <div className="mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" onClick={(e) => e.stopPropagation()}>
                  <div className="font-display font-bold text-xl mb-1 on-bright">Pick the World Board</div>
                  <p className="font-semibold mb-4 on-bright-soft text-sm">{challengeTarget.group ? `Group game! Challenge ${challengeTarget.targets.map((t) => t.name).join(", ")} — which world will you all play on?` : `Challenge ${challengeTarget.avatar} ${challengeTarget.name} — which world will you play on?`}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">
                    {Object.values(THEMES).map((t) => (
                      <button
                        key={t.key}
                        data-testid={`challenge-theme-${t.key}`}
                        onClick={() => sendChallenge(t.key)}
                        className="toy-btn rounded-xl px-3 py-3 font-display font-bold text-sm hover:bg-slate-900 hover:text-white"
                        style={{ background: t.surface, color: "#0F172A" }}
                      >
                        {t.flag} {t.place}
                      </button>
                    ))}
                  </div>
                  {!wsLive && (
                    <div className="mb-3 rounded-xl border-2 border-amber-500 bg-amber-100 px-3 py-2 text-xs font-bold text-slate-900" data-testid="challenge-offline-note">
                      ⚠️ The live game connection is down — challenges can't send right now. It usually reconnects in a few seconds; if not, refresh the page.
                    </div>
                  )}
                  <button data-testid="challenge-theme-cancel" onClick={() => setChallengeTarget(null)} className="toy-btn rounded-xl bg-white px-5 py-2 font-display font-bold hover:bg-rose-500 hover:text-white w-full">
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {mapOpen && (
            <WorldMapPicker
              onlineUsers={onlineUsers}
              meKey={meKey}
              picked={mapPicked}
              onToggle={toggleMapPick}
              onStartPicked={() => challengeMapPlayers("egypt")}
              onRandom={() => { setMapOpen(false); startOnline("egypt", user, false); }}
              onNewFriend={user ? () => { setMapOpen(false); startOnline("egypt", user, true); } : null}
              onClose={() => setMapOpen(false)}
              theme="a surprise world"
            />
          )}
          {/* Round 131: "Where are you playing from?" — a quick, skippable country pick */}
          {countryAsk && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60" data-testid="country-ask-overlay" onClick={() => { setCountryAsk(false); try { sessionStorage.setItem("slw-country-asked", "1"); } catch {} }}>
              <div className="w-full max-w-md rounded-3xl border-[3px] border-slate-900 bg-white p-6 shadow-[0_10px_0_0_rgba(15,23,42,0.9)]" onClick={(e) => e.stopPropagation()}>
                <div className="font-display font-extrabold text-xl mb-1 on-bright">🌍 Where are you playing from?</div>
                <p className="text-sm font-semibold text-slate-600 mb-4">Pick your country so your flag waves on the world map! Just your country — never your exact spot. You can change it later.</p>
                <div className="flex flex-wrap gap-2 mb-4" data-testid="country-ask-picker">
                  {COUNTRIES.filter((c) => c !== "🌍").map((c) => (
                    <button key={c} data-testid={`country-pick-${c}`} onClick={() => saveCountry(c)} className="toy-btn w-12 h-12 rounded-xl text-2xl bg-white hover:bg-emerald-100 border-2 border-slate-900/20">
                      {c}
                    </button>
                  ))}
                </div>
                <button data-testid="country-ask-skip" onClick={() => { setCountryAsk(false); try { sessionStorage.setItem("slw-country-asked", "1"); } catch {} }} className="rounded-xl px-4 py-2 font-display font-bold text-sm text-slate-500 underline hover:text-slate-900 w-full">
                  Skip for now
                </button>
              </div>
            </div>
          )}
          <AnimatePresence>
            {showMessages && user && (
              <MessagesPanel user={user} onClose={() => setShowMessages(false)} onUnread={setUnreadMessages} />
            )}
            {invite && (
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                data-testid="challenge-invite-modal"
              >
                <motion.div
                  layout
                  initial={inviteBig ? { scale: 0.6, opacity: 0 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className={inviteBig
                    ? "mystery-pop bg-white border-[4px] border-slate-900 rounded-3xl p-8 sm:p-12 max-w-2xl w-full text-center shadow-[0_10px_0_0_rgba(15,23,42,0.9)]"
                    : "mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]"}
                  data-testid={inviteBig ? "challenge-invite-big" : "challenge-invite-small"}
                >
                  <div className={inviteBig ? "text-8xl mb-4" : "text-6xl mb-3"}>⚔️</div>
                  <div className={`font-display font-extrabold mb-2 on-bright ${inviteBig ? "text-4xl sm:text-5xl" : "text-2xl"}`}>Game Invite!</div>
                  <p className={`font-semibold mb-5 on-bright-soft ${inviteBig ? "text-xl sm:text-2xl" : ""}`}>
                    <span className={inviteBig ? "text-4xl align-middle" : ""}>{invite.avatar}</span> <strong>{invite.name}</strong> <span className={inviteBig ? "text-3xl align-middle" : ""}>{invite.country}</span> wants to play snakes and ladders with you!
                  </p>
                  <InviteCountdown />
                  <div className={`flex gap-3 justify-center ${inviteBig ? "mt-2" : ""}`}>
                    <button data-testid="invite-accept-button" onClick={() => answerInviteLive(true)} className={`toy-btn rounded-2xl bg-emerald-400 font-display font-bold on-bright hover:bg-slate-900 hover:text-white ${inviteBig ? "px-10 py-5 text-2xl" : "px-6 py-3"}`}>
                      Let's Play!
                    </button>
                    <button data-testid="invite-decline-button" onClick={() => answerInviteLive(false)} className={`toy-btn rounded-2xl bg-white font-display font-bold on-bright hover:bg-rose-500 hover:text-white ${inviteBig ? "px-10 py-5 text-2xl" : "px-6 py-3"}`}>
                      Maybe Later
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Round 164: the sender's waiting card — countdown + Cancel invite */}
          <AnimatePresence>
            {outgoingInvite && (
              <WaitingInviteCard name={outgoingInvite.name} left={waitLeft} onCancel={cancelOutgoingInvite} />
            )}
          </AnimatePresence>
          <WorldCup refreshKey={lbKey} />
          <Leaderboard refreshKey={lbKey} crownKey={crownKey} />
          <GoblinSlayers />
          <BraveNameBanner user={user} guestIdentity={guestIdentity} onlineUsers={onlineUsers} />
          <Goblin onAccept={playGoblin} disabled={!!game} />
          <footer data-testid="app-footer" className="border-t-[3px] border-slate-900 bg-slate-900 text-white py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <LogoMark size={36} />
                <div>
                  <div className="font-display font-bold">SNAKES &amp; LADDERS · Uniting The World</div>
                  <div className="text-xs text-slate-400 font-medium">Shake gently. The serpents are friendly. Mostly.</div>
                </div>
              </div>
              <div className="flex flex-col sm:items-end gap-3 w-full sm:w-auto min-w-0">
                {/* Round 142: the ask-to-share line just above the footer share buttons.
                    Round 144: left-aligned, lined up with the share buttons' left edge. */}
                <div className="flex flex-col items-start gap-3 w-full min-w-0">
                  <p className="text-sm font-bold text-slate-400 text-left" data-testid="share-invite-footer">Please share with your friends and family to grow the community</p>
                  <ShareButtons user={user} />
                </div>
                <div className="text-sm text-slate-400 font-semibold">🇪🇬 🇯🇵 🇧🇷 ❄️ 🚀 🦒 🌊 🎉 Nine worlds, one golden trophy</div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold max-w-full">
                  <Link to="/privacy" className="footer-link text-slate-400" data-testid="footer-privacy-link">Privacy</Link>
                  <Link to="/data-protection" className="footer-link text-slate-400" data-testid="footer-data-protection-link">Data Protection</Link>
                  <Link to="/fair-play" className="footer-link text-slate-400" data-testid="footer-fair-play-link">Fair Play</Link>
                  <Link to="/values" className="footer-link text-slate-400" data-testid="footer-values-link">Our Values</Link>
                  <Link to="/contact" className="footer-link text-slate-400" data-testid="footer-contact-link">Contact</Link>
                  <Link to="/print" className="footer-link text-slate-400" data-testid="footer-print-link">Printable Boards</Link>
                  <a href="https://en.wikipedia.org/wiki/Snakes_and_ladders" target="_blank" rel="noopener noreferrer" className="footer-link text-slate-400 font-bold" data-testid="footer-history-wiki-link">History of Snakes & Ladders</a>
                </div>
              </div>
            </div>
            {/* Round 169: latest winners, Round 170: recent games — near the leagues */}
            <LatestWinners />
            <RecentGames />
            <LeagueTable isGuest={!user} onJoinLeague={() => setGuestLock("the global league")} />
            {/* Round 132: coin league — signed-up players ranked by coins */}
            <CoinLeagueTable isGuest={!user} onJoinLeague={() => setGuestLock("the global league")} />
          </footer>
          {/* Round 127: signed-up players still chasing their first win */}
          <LoserList />
          {/* Round 124: the very last thing on the page — every player online right now,
              signed-in and guests listed individually (never collapsed into a count).
              Round 135: tick free players here and challenge them (same flow as the map) */}
          <OnlinePlayersList
            onlineUsers={onlineUsers}
            meKey={meKey}
            selected={stripSelected}
            onToggle={toggleStripPick}
            onChallengeGroup={openStripChallengePicker}
          />
          {/* Round 137: "All kinds of families" bonus videos — the very last section on the
              page (below the online list). Loads only when scrolled into view. */}
          <FamilyVideos />

        </>
      )}
      {/* Round 160: guest lock popup — a guest tapped something that needs sign-in.
          Kind explanation, the sign-in options inside, "Keep playing robots" + close. */}
      <AnimatePresence>
        {guestLock && !user && (
          <motion.div
            className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setGuestLock(null)}
            data-testid="guest-lock-modal"
          >
            <div className="mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" onClick={(e) => e.stopPropagation()}>
              <div className="text-5xl mb-2 text-center">🔒</div>
              <div className="font-display font-extrabold text-2xl mb-2 text-center on-bright">Sign in for {guestLock}!</div>
              <p className="font-semibold text-slate-600 text-sm mb-5 text-center" data-testid="guest-lock-reason">
                Signing in keeps everyone safe — we know every online player is a real person, not a stranger hiding behind a guest name. It also lets you collect coins, pick your own name, play people around the world and climb the leaderboards. It's free and takes a moment.
              </p>
              <SigninCards user={user} onGoogle={onGoogle} onMagicRequest={requestMagicLink} onPasswordAuth={passwordAuth} requireGrownup={() => { if (!readGrownupOk()) { setGrownupGate("oauth"); return false; } return true; }} />
              <div className="flex flex-col gap-2 mt-4">
                <button
                  data-testid="guest-lock-robots-button"
                  onClick={() => { setGuestLock(null); quickStart(); }}
                  className="toy-btn rounded-xl bg-amber-300 border-2 border-slate-900 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-amber-300"
                >
                  🤖 Keep playing robots
                </button>
                <button
                  data-testid="guest-lock-close-button"
                  onClick={() => setGuestLock(null)}
                  className="toy-btn rounded-xl bg-white border-2 border-slate-900 px-6 py-2.5 font-display font-bold text-sm hover:bg-rose-500 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Round 165: Instant Game people picker — how many on this device, silly names */}
      <AnimatePresence>
        {instantPicker && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setInstantPicker(null)}
            data-testid="instant-picker-modal"
          >
            <div className="mystery-pop bg-white dark:bg-slate-900 border-[3px] border-slate-900 rounded-3xl p-6 max-w-md w-full shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" onClick={(e) => e.stopPropagation()}>
              <div className="text-4xl mb-2 text-center">🎲</div>
              <div className="font-display font-extrabold text-2xl mb-1 text-center on-bright">Instant Game!</div>
              <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mb-4 text-center">How many people are playing on this device? Robots fill the rest!</p>
              <div className="flex gap-2 justify-center mb-5" data-testid="instant-humans-picker">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    data-testid={`instant-humans-${n}`}
                    onClick={() => { sfx.click(); setInstantHumans(n); }}
                    className={`toy-btn rounded-xl w-14 h-14 font-display font-bold text-xl ${instantPicker.humans === n ? "bg-emerald-400 ring-4 ring-slate-900 scale-110" : "bg-white dark:bg-slate-800 hover:bg-amber-300"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="space-y-2 mb-5" data-testid="instant-names-list">
                {instantPicker.names.map((name, i) => (
                  <div key={i} className="flex items-center gap-2 border-2 border-slate-900 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-800">
                    <span className="text-lg">{TOKENS[i].avatar}</span>
                    <span className="flex-1 font-display font-bold text-sm truncate on-bright">{name}{i === 0 && user ? " (You)" : ""}{instantPicker.humans === 1 && i > 0 ? " 🤖" : ""}</span>
                    <button
                      data-testid={`instant-reroll-${i}`}
                      onClick={() => { sfx.click(); rerollInstantName(i); }}
                      className="toy-btn rounded-lg bg-amber-300 border-2 border-slate-900 px-2 py-1 font-display font-bold text-xs hover:bg-slate-900 hover:text-white shrink-0"
                      title="New silly name"
                    >
                      🎲 new name
                    </button>
                  </div>
                ))}
                {instantPicker.humans === 1 && (
                  <p className="text-[11px] font-semibold text-slate-500 text-center">+ robots with silly names 🤖 (fill the board)</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <button
                  data-testid="instant-start-button"
                  onClick={startInstantFromPicker}
                  className="toy-btn rounded-xl bg-emerald-400 border-2 border-slate-900 px-6 py-3.5 font-display font-bold text-lg hover:bg-slate-900 hover:text-white w-full"
                >
                  🎉 Start!
                </button>
                <button data-testid="instant-cancel-button" onClick={() => setInstantPicker(null)} className="text-xs font-bold text-slate-500 underline hover:text-slate-900 dark:hover:text-white">cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Round 167: Watch a Game — live games list, or a friendly empty state */}
      <AnimatePresence>
        {watchListOpen && user && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setWatchListOpen(false)}
            data-testid="watch-list-modal"
          >
            <div className="mystery-pop bg-white dark:bg-slate-900 border-[3px] border-slate-900 rounded-3xl p-6 max-w-md w-full shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-2 mb-4">
                <span className="relative flex h-3 w-3 shrink-0"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span></span>
                <div className="font-display font-extrabold text-2xl on-bright">Watch a Game</div>
              </div>
              {/* Round 175: no empty state — the button only appears when a game is on */}
              {liveGames.length > 0 && (
                <div className="space-y-2 max-h-[320px] overflow-y-auto" data-testid="watch-list">
                  {liveGames.map((g, i) => (
                    <div key={g.room_id} className="flex items-center gap-2 border-2 border-slate-900/20 bg-rose-50 dark:bg-slate-800 rounded-xl px-3 py-2.5" data-testid={`watch-item-${i}`}>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-sm truncate on-bright">{g.players.map((p) => `${p.avatar} ${p.name}`).join(" vs ")}</div>
                        <div className="text-[11px] font-semibold text-slate-500">👥 {g.spectators} fan{g.spectators === 1 ? "" : "s"} watching</div>
                      </div>
                      <button data-testid={`watch-start-${i}`} onClick={() => { setWatchListOpen(false); startSpectate(g.room_id); }} className="toy-btn bg-rose-400 border-2 border-slate-900 px-3 py-1.5 font-display font-bold text-xs hover:bg-slate-900 hover:text-white shrink-0">👀 Watch</button>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-center mt-4">
                <button data-testid="watch-list-close" onClick={() => setWatchListOpen(false)} className="text-xs font-bold text-slate-500 underline hover:text-slate-900 dark:hover:text-white">close</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Toaster position="top-center" richColors />
      {/* Round 173: Challenge Wimp — email a friend a challenge */}
      <AnimatePresence>
        {wimpOpen && user && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setWimpOpen(false)}
            data-testid="wimp-modal"
          >
            <div className="mystery-pop bg-white dark:bg-slate-900 border-[3px] border-slate-900 rounded-3xl p-6 max-w-md w-full shadow-[0_8px_0_0_rgba(15,23,42,0.9)] text-center" onClick={(e) => e.stopPropagation()}>
              {!wimpSent ? (
                <>
                  <div className="text-5xl mb-3">🐍</div>
                  <div className="font-display font-extrabold text-2xl mb-2 on-bright">Challenge Wimp!</div>
                  <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mb-4">Send a fun challenge email to a friend — <strong>{user.name || "you"}</strong> thinks they're a wimp at Snakes &amp; Ladders! They can sign in and challenge you right back.</p>
                  <input
                    data-testid="wimp-email-input"
                    type="email"
                    value={wimpEmail}
                    onChange={(e) => setWimpEmail(e.target.value)}
                    placeholder="friend@example.com"
                    className="w-full border-2 border-slate-900 rounded-xl px-3 py-2.5 font-bold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 mb-4"
                    onKeyDown={(e) => { if (e.key === "Enter") sendWimp(); }}
                  />
                  <div className="flex flex-col gap-2">
                    <button data-testid="wimp-send-button" onClick={sendWimp} disabled={wimpBusy} className="toy-btn rounded-xl bg-rose-400 border-2 border-slate-900 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white disabled:opacity-60 w-full">
                      {wimpBusy ? "Sending…" : "📨 Send the challenge"}
                    </button>
                    <button data-testid="wimp-cancel-button" onClick={() => setWimpOpen(false)} className="text-xs font-bold text-slate-500 underline hover:text-slate-900 dark:hover:text-white">cancel</button>
                  </div>
                  <p className="text-[10px] font-semibold text-slate-400 mt-3">Only your player name is shared — never your email. Max 5 challenges a day.</p>
                </>
              ) : (
                <>
                  <div className="text-5xl mb-3">📨</div>
                  <div className="font-display font-extrabold text-2xl mb-2 on-bright">Challenge sent!</div>
                  <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mb-5">Your challenge is on its way to <strong>{wimpSent}</strong>. When they accept, you'll see it right here!</p>
                  <button data-testid="wimp-done-button" onClick={() => setWimpOpen(false)} className="toy-btn rounded-xl bg-emerald-400 border-2 border-slate-900 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white w-full">Done</button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------- Round 173: Challenge landing page (/challenge/<token>) ----------------
function ChallengeLanding() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user, checked } = useAuth();
  const [info, setInfo] = useState(null);
  const [bad, setBad] = useState(false);
  const [accept, setAccept] = useState(null); // result of /accept
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const prev = meta ? meta.getAttribute("content") : null;
    if (meta) meta.setAttribute("content", "noindex, nofollow");
    return () => { if (meta && prev !== null) meta.setAttribute("content", prev); };
  }, []);

  useEffect(() => {
    fetch(`${API}/challenge/${token}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setInfo(d))
      .catch(() => setBad(true));
  }, [token]);

  const acceptChallenge = async () => {
    setBusy(true);
    const r = await fetch(`${API}/challenge/${token}/accept`, { method: "POST", credentials: "include" }).then((r) => (r.ok ? r.json() : Promise.reject())).catch(() => null);
    setBusy(false);
    if (!r) { toast.error("Couldn't accept — try again!"); return; }
    setAccept(r);
  };

  // once accepted + the challenger is online, challenge them straight back (a normal live invite)
  useEffect(() => {
    if (!accept || !accept.online || !accept.from_key) return;
    fetch(`${API}/challenge/http/send`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: accept.from_key, theme: "egypt", board_size: 100 }),
    }).catch(() => {});
  }, [accept]);

  return (
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-slate-950 flex items-center justify-center p-4" data-testid="challenge-landing">
      <div className="toy-card rounded-3xl border-[3px] border-slate-900 bg-white dark:bg-slate-900 p-6 sm:p-8 max-w-md w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
        {bad ? (
          <>
            <div className="text-5xl mb-3">🌙</div>
            <h2 className="font-display font-extrabold text-2xl mb-2 on-bright">That challenge has expired</h2>
            <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mb-5">Challenge links work for 7 days. Start your own game instead!</p>
            <button data-testid="challenge-expired-home" onClick={() => navigate("/")} className="toy-btn rounded-xl bg-amber-400 border-2 border-slate-900 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">🎲 Play Snakes &amp; Ladders</button>
          </>
        ) : !info ? (
          <div className="py-8 font-display font-bold text-slate-500">Loading your challenge…</div>
        ) : !user && checked ? (
          <>
            <div className="text-5xl mb-3">🐍</div>
            <h2 className="font-display font-extrabold text-2xl mb-2 on-bright">{info.from_name} thinks you're a wimp!</h2>
            <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mb-5">Prove them wrong — sign in or create a free account to accept the challenge and play them back.</p>
            <SigninCards user={user}
              onGoogle={() => { window.location.href = `${API}/auth/google/start`; }}
              onMagicRequest={async (email) => {
                const r = await fetch(`${API}/auth/magic/request`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
                if (r.ok) { toast.success("Magic link sent! Check your inbox!"); return true; }
                toast.error("Couldn't send the link — try again!"); return false;
              }}
              onPasswordAuth={async (mode, email, password, name) => {
                const url = mode === "signup" ? "/auth/password/signup" : "/auth/password/signin";
                const r = await fetch(`${API}${url}`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ email, password, name }) });
                const d = await r.json().catch(() => ({}));
                if (!r.ok) { toast.error(d.detail || "Couldn't sign in"); return; }
                window.location.reload();
              }}
              requireGrownup={() => true}
            />
          </>
        ) : !accept ? (
          <>
            <div className="text-5xl mb-3">🐍</div>
            <h2 className="font-display font-extrabold text-2xl mb-2 on-bright">{info.from_name} thinks you're a wimp!</h2>
            <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mb-5">Ready to prove them wrong at Snakes &amp; Ladders?</p>
            <button data-testid="challenge-accept-button" onClick={acceptChallenge} disabled={busy} className="toy-btn rounded-xl bg-emerald-400 border-2 border-slate-900 px-8 py-4 font-display font-bold text-lg hover:bg-slate-900 hover:text-white disabled:opacity-60 w-full">
              {busy ? "Accepting…" : "💪 Accept the Challenge"}
            </button>
          </>
        ) : (
          <>
            <div className="text-5xl mb-3">{accept.online ? "⚔️" : "📨"}</div>
            <h2 className="font-display font-extrabold text-2xl mb-2 on-bright">{accept.online ? "Challenge sent back!" : "Challenge accepted!"}</h2>
            <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mb-5">
              {accept.online
                ? `${accept.from_name} is online — your challenge is on its way to them right now! Get ready to play.`
                : `${accept.from_name} isn't online right now — we'll let them know you accepted! They'll see it next visit.`}
            </p>
            <button data-testid="challenge-go-home" onClick={() => navigate("/")} className="toy-btn rounded-xl bg-amber-400 border-2 border-slate-900 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">🎲 Go to the game</button>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------- Round 163: personalised join page for a guest (/join/<guest-name-slug>) ----------------
function JoinPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, checked } = useAuth();
  const [guest, setGuest] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [grownupGate, setGrownupGate] = useState(null);
  const [keepBusy, setKeepBusy] = useState(false);
  const [keepMsg, setKeepMsg] = useState("");

  const readGrownupOk = () => { try { return localStorage.getItem("slw-grownup-ok") === "1"; } catch (e) { return false; } };
  const confirmGrownup = () => { try { localStorage.setItem("slw-grownup-ok", "1"); } catch (e) {} setGrownupGate(null); };

  // Round 163: join pages must not be indexed by search engines
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const prev = meta ? meta.getAttribute("content") : null;
    if (meta) meta.setAttribute("content", "noindex, nofollow");
    return () => { if (meta && prev !== null) meta.setAttribute("content", prev); };
  }, []);

  useEffect(() => {
    fetch(`${API}/guest/by-name/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.name) setGuest(d); else setNotFound(true); })
      .catch(() => setNotFound(true));
  }, [slug]);

  // is the visitor opening this page the SAME guest (same device token)?
  const myGuestName = (() => { try { return JSON.parse(localStorage.getItem("sl_guest_identity") || "null")?.name || null; } catch (e) { return null; } })();
  const isMe = guest && myGuestName && guest.name.toLowerCase() === myGuestName.toLowerCase();

  const requestMagicLink = async (email) => {
    if (!readGrownupOk()) { setGrownupGate("magic"); return "gated"; }
    const res = await fetch(`${API}/auth/magic/request`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    if (res && res.ok) return true;
    toast.error("Could not send the magic link. Try again!");
    return false;
  };
  const passwordAuth = async (mode, email, password, name) => {
    if (!readGrownupOk()) { setGrownupGate("password"); return "gated"; }
    const res = await fetch(`${API}/auth/password/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ email, password, name: name || undefined }) }).catch(() => null);
    if (res && res.ok) { window.location.href = "/"; return true; }
    const err = res ? await res.json().catch(() => ({})) : {};
    toast.error(err.detail || "That didn't work — try again!");
    return false;
  };
  const onGoogle = () => {
    if (!readGrownupOk()) { setGrownupGate("google"); return; }
    const redirectUrl = window.location.origin + "/";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const keepName = async () => {
    setKeepBusy(true); setKeepMsg("");
    try {
      const r = await fetch(`${API}/profile/update`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: guest.name, avatar: "🧭", country: "🌍" }) });
      if (r.ok) { setKeepMsg(`You're now ${guest.name}! Welcome to the world! 🌍`); setTimeout(() => navigate("/"), 1200); }
      else { const e = await r.json().catch(() => ({})); setKeepMsg(e.detail || "That name is taken — pick your own!"); }
    } catch { setKeepMsg("Couldn't save that name — try again!"); }
    setKeepBusy(false);
  };

  if (!checked || (guest === null && !notFound)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7] dark:bg-slate-950">
        <div className="spin-slow"><LogoMark size={64} /></div>
      </div>
    );
  }

  const displayName = guest ? guest.name : slug.replace(/-/g, " ");
  const displayAnimal = guest ? guest.animal : "🦊";

  return (
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-slate-950 flex items-center justify-center p-4" data-testid="join-page">
      <div className="toy-card rounded-3xl border-[3px] border-slate-900 bg-white dark:bg-slate-900 p-6 sm:p-8 max-w-lg w-full shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
        <div className="text-center mb-5">
          <div className="text-6xl mb-2">{displayAnimal}</div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight on-bright" data-testid="join-greeting">
            {displayName}, the board is calling your name!
          </h1>
          <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm mt-3" data-testid="join-reason">
            Signing in keeps everyone safe — we know every online player is a real person, not a stranger hiding behind a guest name. It also lets you collect coins, pick your own name, play people around the world and climb the leaderboards. It's free and takes a moment.
          </p>
        </div>
        {user ? (
          <div className="text-center">
            {isMe && (
              <button data-testid="keep-name-button" onClick={keepName} disabled={keepBusy} className="toy-btn w-full rounded-xl bg-emerald-400 border-2 border-slate-900 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white mb-2">
                {keepBusy ? "..." : `Keep the name ${displayName}`}
              </button>
            )}
            {keepMsg && <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mb-2" data-testid="keep-name-msg">{keepMsg}</p>}
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">You're already signed in{user.name ? ` as ${user.name}` : ""}!</p>
            <button data-testid="join-home-button" onClick={() => navigate("/")} className="toy-btn rounded-xl bg-amber-300 border-2 border-slate-900 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">Play!</button>
          </div>
        ) : (
          <SigninCards user={user} onGoogle={onGoogle} onMagicRequest={requestMagicLink} onPasswordAuth={passwordAuth} requireGrownup={() => { if (!readGrownupOk()) { setGrownupGate("oauth"); return false; } return true; }} />
        )}
        <div className="text-center mt-4">
          <button data-testid="join-close-button" onClick={() => navigate("/")} className="text-xs font-bold text-slate-500 underline hover:text-slate-900 dark:hover:text-white">Maybe later — back to the board</button>
        </div>
      </div>
      <AnimatePresence>
        {grownupGate && (
          <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="grownup-check-modal">
            <div className="mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
              <div className="text-6xl mb-3">👨‍👩‍👧</div>
              <div className="font-display font-bold text-2xl mb-2 on-bright">Ask a Grown-Up First!</div>
              <p className="font-semibold mb-6 on-bright-soft">Signing in saves your trophies and lets you play with kids worldwide. Please ask a parent or guardian if it's okay before continuing.</p>
              <div className="flex flex-col gap-2.5">
                <button data-testid="grownup-confirm-button" onClick={confirmGrownup} className="toy-btn rounded-xl bg-emerald-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">My grown-up says yes! ✅</button>
                <button data-testid="grownup-not-yet-button" onClick={() => setGrownupGate(null)} className="toy-btn rounded-xl bg-white px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">Not yet</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MagicVerify() {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);
  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    const token = new URLSearchParams(window.location.search).get("token");
    (async () => {
      try {
        const res = await fetch(`${API}/auth/magic/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ token }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || "invalid");
        }
        const data = await res.json();
        toast.success(`Welcome, ${data.user.name}!`);
        navigate("/", { state: { user: data.user }, replace: true });
      } catch (e) {
        toast.error(e.message === "invalid" ? "That magic link didn't work — request a new one!" : e.message);
        navigate("/", { replace: true });
      }
    })();
  }, [navigate]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7]">
      <div className="flex flex-col items-center gap-4">
        <div className="spin-slow"><LogoMark size={64} /></div>
        <p className="font-display font-bold text-lg">Opening your magic link...</p>
      </div>
    </div>
  );
}

function OAuthDone() {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);
  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    toast.success("Welcome! You're signed in 🎉");
    navigate("/", { replace: true });
    window.location.reload();
  }, [navigate]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7]">
      <div className="flex flex-col items-center gap-4">
        <div className="spin-slow"><LogoMark size={64} /></div>
        <p className="font-display font-bold text-lg">Signing you in...</p>
      </div>
    </div>
  );
}

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const token = new URLSearchParams(window.location.search).get("token");
  const submit = async () => {
    if (password.length < 6) { toast.error("Password needs at least 6 characters"); return; }
    setBusy(true);
    const res = await fetch(`${API}/auth/password/reset`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    }).catch(() => null);
    setBusy(false);
    if (res && res.ok) {
      setDone(true);
      toast.success("Password changed! You can sign in now 🎉");
    } else {
      const err = res ? await res.json().catch(() => ({})) : {};
      toast.error(err.detail || "That reset link didn't work — request a new one!");
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7] p-4">
      <div className="w-full max-w-md border-[3px] border-slate-900 rounded-3xl bg-white p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" data-testid="reset-password-card">
        {done ? (
          <div className="text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="font-display font-extrabold text-2xl mb-2">Password changed!</h2>
            <p className="font-semibold text-slate-600 mb-6">You can sign in with your new password now.</p>
            <button data-testid="reset-home-button" onClick={() => navigate("/")} className="toy-btn rounded-xl bg-amber-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">Back home</button>
          </div>
        ) : (
          <>
            <h2 className="font-display font-extrabold text-2xl mb-2">Choose a new password</h2>
            <p className="font-semibold text-slate-600 mb-4 text-sm">Pick a fresh password for your account.</p>
            <input
              data-testid="reset-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (6+ characters)"
              className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-3 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-300 mb-3"
            />
            <button data-testid="reset-submit-button" onClick={submit} disabled={busy} className="toy-btn w-full rounded-xl bg-emerald-400 px-4 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
              {busy ? "..." : "Set New Password"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function AppRouter() {
  const location = useLocation();
  if (location.hash?.includes("session_id=")) return <AuthCallback />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<Home />} />
      <Route path="/world/:key" element={<WorldPage />} />
      <Route path="/hall-of-fame" element={<HallOfFame />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/snake-guide" element={<SnakeGuide />} />
      <Route path="/print" element={<PrintIndex />} />
      <Route path="/print/:key" element={<PrintBoard />} />
      <Route path="/privacy" element={<LegalPage kind="privacy" />} />
      <Route path="/data-protection" element={<LegalPage kind="data-protection" />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/fair-play" element={<FairPlayPage />} />
      <Route path="/values" element={<ValuesPage />} />
      <Route path="/join/:slug" element={<JoinPage />} />
      <Route path="/auth/magic" element={<MagicVerify />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/auth/oauth/done" element={<OAuthDone />} />
      <Route path="/challenge/:token" element={<ChallengeLanding />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}
