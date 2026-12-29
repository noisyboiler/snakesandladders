import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RESULT_STYLE = {
  win: { icon: "🏆", label: "Won", cls: "bg-amber-300" },
  loss: { icon: "🎲", label: "Lost", cls: "bg-sky-200" },
  abandoned: { icon: "🚪", label: "Left early", cls: "bg-slate-200" },
};

export function HomeHistory({ user }) {
  const [games, setGames] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetch(`${API}/history`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setGames(d?.games || []))
      .catch(() => setGames([]));
  }, [user]);

  if (!user || !games) return null;

  const wins = games.filter((g) => g.won).length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14" data-testid="home-history-section">
      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <div className="w-11 h-11 rounded-2xl border-[3px] border-slate-900 bg-violet-300 flex items-center justify-center"><History size={22} /></div>
          <h3 className="font-display font-bold text-xl">Your Play History</h3>
          <span className="ml-auto text-sm font-bold text-slate-500" data-testid="home-history-count">
            {games.length} game{games.length === 1 ? "" : "s"} · {wins} won
          </span>
        </div>
        {games.length === 0 ? (
          <p className="font-semibold text-slate-500 text-sm" data-testid="home-history-empty">No games yet — win a game and it will appear here!</p>
        ) : (
          <>
            <div className="space-y-2">
              {games.slice(0, 5).map((g, i) => {
                const style = RESULT_STYLE[g.result] || RESULT_STYLE.loss;
                const when = g.ts ? new Date(g.ts).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
                return (
                  <div key={i} className="flex items-center gap-3 border-2 border-slate-900/15 rounded-xl px-3 py-2" data-testid={`home-history-row-${i}`}>
                    <span className={`w-9 h-9 shrink-0 rounded-lg border-2 border-slate-900 flex items-center justify-center text-lg ${style.cls}`}>{style.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-bold text-sm truncate on-bright">
                        {style.label} · {g.theme || "game"} {g.mode === "online" ? "🌍" : g.mode === "bots" ? "🤖" : "👥"}
                      </div>
                      <div className="text-xs font-semibold on-bright-soft truncate">
                        {when} · {g.rolls ?? 0} rolls{(g.players || []).length > 0 ? ` · vs ${g.players.filter((p) => p && p.name !== user.name).map((p) => p.name).slice(0, 2).join(", ")}` : ""}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 text-center">
              <Link to="/history" data-testid="home-history-all-link" className="toy-btn inline-block rounded-xl bg-violet-300 px-5 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white">
                See your full history →
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
