import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { THEMES } from "../gameLogic";
import { Header } from "./Chrome";
import { History, Trophy, XCircle, LogOut, Bot, Users, Globe } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const MODE_META = {
  bots: { icon: <Bot size={14} />, label: "vs Robots" },
  pass: { icon: <Users size={14} />, label: "Play with Friends" },
  online: { icon: <Globe size={14} />, label: "World Match" },
};

export default function HistoryPage() {
  const [data, setData] = useState(null);
  const [unauthed, setUnauthed] = useState(false);

  useEffect(() => {
    fetch(`${API}/history`, { credentials: "include" })
      .then((r) => {
        if (r.status === 401) { setUnauthed(true); return null; }
        return r.ok ? r.json() : null;
      })
      .then(setData)
      .catch(() => setData({ games: [], total: 0, wins: 0 }));
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFDF7]" data-testid="history-page">
      <Header muted={true} onToggleMute={() => {}} dark={false} onToggleDark={() => {}} onProfile={() => { window.location.href = "/"; }} />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-6" data-testid="history-back-link">
          ← Back home
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <History size={28} className="text-amber-600" />
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl" data-testid="history-title">Your Game History</h1>
        </div>
        {data && !unauthed && (
          <p className="font-semibold text-slate-500 mb-6" data-testid="history-stats">
            {data.total} recent games · {data.wins} wins
          </p>
        )}
        {unauthed ? (
          <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-8 text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
            <p className="font-semibold text-slate-600 mb-4">Sign in to see your past games!</p>
            <Link to="/" className="toy-btn rounded-xl bg-emerald-400 px-6 py-3 font-display font-bold inline-block" data-testid="history-signin-link">Sign in on the home page</Link>
          </div>
        ) : data === null ? (
          <p className="font-semibold text-slate-500">Loading your adventures...</p>
        ) : data.games.length === 0 ? (
          <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-8 text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
            <p className="font-semibold text-slate-600 mb-4">No games yet — your finished robot games and world matches will appear here!</p>
            <Link to="/" className="toy-btn rounded-xl bg-amber-400 px-6 py-3 font-display font-bold inline-block" data-testid="history-play-link">Play your first game</Link>
          </div>
        ) : (
          <div className="space-y-3" data-testid="history-list">
            {data.games.map((g, i) => {
              const theme = THEMES[g.theme] || THEMES.egypt;
              const mm = MODE_META[g.mode] || MODE_META.bots;
              const when = g.ts ? new Date(g.ts).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
              return (
                <div key={i} className="border-[3px] border-slate-900 rounded-2xl bg-white p-4 flex items-center gap-4 shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid={`history-game-${i}`}>
                  <span className="text-3xl">{theme.flag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold truncate">{theme.name}</div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1">{mm.icon} {mm.label}</span>
                      <span>·</span><span>{when}</span>
                    </div>
                    {g.players && g.players.length > 0 && (
                      <div className="text-xs font-semibold text-slate-400 truncate mt-0.5">
                        {g.players.map((p) => (typeof p === "string" ? p : `${p.avatar || ""} ${p.name || "Explorer"}`.trim())).join(" · ")}
                      </div>
                    )}
                  </div>
                  <span className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border-[3px] border-slate-900 px-3 py-1.5 font-display font-bold text-sm ${g.result === "win" ? "bg-amber-300" : g.result === "abandoned" ? "bg-slate-200" : "bg-rose-200"}`} data-testid={`history-result-${i}`}>
                    {g.result === "win" ? <><Trophy size={14} /> Won</> : g.result === "abandoned" ? <><LogOut size={14} /> Left early</> : <><XCircle size={14} /> Lost</>}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
