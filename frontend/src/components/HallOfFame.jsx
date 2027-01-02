import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Header, Marquee } from "./Chrome";
import { sfx, setMuted, isMuted } from "../sounds";
import { useDarkMode } from "../useDarkMode";
import { ArrowLeft, Crown } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function formatWeek(iso) {
  const start = new Date(iso + "T00:00:00Z");
  const end = new Date(start.getTime() + 6 * 86400000);
  const opts = { month: "short", day: "numeric", timeZone: "UTC" };
  return `${start.toLocaleDateString("en-US", opts)} – ${end.toLocaleDateString("en-US", opts)}`;
}

export function HallOfFame() {
  const [champions, setChampions] = useState(null);
  const [muted, setMutedState] = useState(isMuted());
  const [dark, toggleDark] = useDarkMode();

  useEffect(() => {
    document.title = "Hall of Fame — Past Weekly World Cup Champions | Snakes & Ladders World Game";
    fetch(`${API}/hall-of-fame`)
      .then((r) => r.json())
      .then((d) => setChampions(d.champions || []))
      .catch(() => setChampions([]));
    return () => {
      document.title = "Snakes and Ladders World Game — Play the Classic Board Game Online";
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <Header user={null} muted={muted} onToggleMute={() => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); }} onLogout={() => {}} onProfile={() => { window.location.href = "/"; }} dark={dark} onToggleDark={toggleDark} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12" data-testid="hall-of-fame-page">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-8" data-testid="hall-back-link">
          <ArrowLeft size={18} /> Back to the game
        </Link>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-block bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-[0.25em] uppercase px-4 py-2 rounded-full mb-5">
            🏆 Weekly World Cup
          </span>
          <h1 className="font-display font-extrabold tracking-tight text-3xl sm:text-4xl lg:text-5xl mb-4">Hall of Fame</h1>
          <p className="text-base sm:text-lg text-slate-600 font-medium mb-10 max-w-xl">
            Every week, one explorer lifts the Golden World Cup. Here are the champions who ruled the boards — forever celebrated!
          </p>
          {!champions && <div className="font-display font-bold text-lg text-slate-500">Polishing the trophies...</div>}
          {champions && champions.length === 0 && (
            <div className="border-[3px] border-slate-900 rounded-3xl bg-amber-50 p-8 text-center" data-testid="hall-empty">
              <div className="text-5xl mb-3">🏆</div>
              <div className="font-display font-bold text-xl mb-2">The first champion is still playing!</div>
              <p className="font-semibold text-slate-600">Win the most games this week and your name stays here forever.</p>
            </div>
          )}
          <div className="flex flex-col gap-4">
            {(champions || []).map((c, i) => (
              <motion.div
                key={c.week}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`border-[3px] border-slate-900 rounded-3xl p-5 flex items-center gap-4 shadow-[0_6px_0_0_rgba(15,23,42,0.9)] ${i === 0 ? "bg-gradient-to-r from-amber-100 to-amber-200" : "bg-white"}`}
                data-testid={`hall-champion-${i}`}
              >
                <div className={`w-16 h-16 rounded-2xl border-[3px] border-slate-900 flex items-center justify-center text-3xl shrink-0 ${i === 0 ? "bg-amber-400" : "bg-amber-100"}`}>
                  {String(c.avatar || "🧭").startsWith("http") ? "🧭" : c.avatar}
                </div>
                <div className="flex-1">
                  <div className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2 flex-wrap">
                    {i === 0 && <Crown size={20} className="text-amber-500" />}
                    {c.name} <span className="text-xl">{c.country}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-600">Week of {formatWeek(c.week)}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-display font-extrabold text-2xl text-amber-600">{c.wins}</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">wins</div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/" data-testid="hall-play-button" className="toy-btn rounded-2xl bg-amber-400 px-8 py-4 font-display font-bold text-lg hover:bg-slate-900 hover:text-white inline-block">
              Play and Become a Champion
            </Link>
          </div>
        </motion.div>
      </main>
      <Marquee items={["Weekly World Cup", "Win The Golden Trophy", "Champions Forever", "Reach Square 100", "Kids Playing Worldwide", "Free To Play", "🌊 Seven Worlds To Explore"]} />
    </div>
  );
}
