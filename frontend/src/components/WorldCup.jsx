import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function WorldCup({ refreshKey }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`${API}/tournament`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, [refreshKey]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16" data-testid="world-cup-section">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="border-[3px] border-slate-900 rounded-3xl bg-gradient-to-b from-amber-50 to-amber-100 p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]"
      >
        <div className="flex items-center gap-4 mb-5 flex-wrap">
          <div className="w-14 h-14 rounded-2xl border-[3px] border-slate-900 bg-amber-400 flex items-center justify-center text-3xl">🏆</div>
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500">Weekly World Cup</div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">Race for the Golden World Cup</h2>
          </div>
          {data && (
            <div className="ml-auto bg-slate-900 text-amber-300 font-display font-bold text-sm rounded-xl px-4 py-2" data-testid="world-cup-days-left">
              ⏳ {data.days_left} day{data.days_left === 1 ? "" : "s"} left
            </div>
          )}
          <Link to="/hall-of-fame" data-testid="hall-of-fame-link" className="toy-btn rounded-xl bg-white px-4 py-2 font-display font-bold text-sm hover:bg-slate-900 hover:text-white">
            👑 Hall of Fame
          </Link>
        </div>
        <p className="font-semibold text-slate-600 mb-5 text-sm sm:text-base">
          Win the most games this week to lift the Golden World Cup! Every win on any board counts.
        </p>
        {data?.last_champion && (
          <div className="mb-5 bg-slate-900 text-white rounded-2xl px-5 py-3.5 flex items-center gap-3" data-testid="last-champion-banner">
            <span className="text-2xl">👑</span>
            <span className="font-display font-bold">
              Last week's champion: {data.last_champion.avatar} {data.last_champion.name} {data.last_champion.country} ({data.last_champion.wins} wins)
            </span>
          </div>
        )}
        <div className="border-[3px] border-slate-900 rounded-2xl overflow-hidden bg-white">
          <table className="w-full text-left" data-testid="world-cup-table">
            <thead>
              <tr className="bg-slate-900 text-white font-display text-sm">
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Explorer</th>
                <th className="px-4 py-3 hidden sm:table-cell">From</th>
                <th className="px-4 py-3 text-center">Wins This Week</th>
              </tr>
            </thead>
            <tbody>
              {!data && (
                <tr><td colSpan="4" className="px-4 py-6 text-center font-semibold text-slate-500">Loading the cup...</td></tr>
              )}
              {data && data.top.length === 0 && (
                <tr><td colSpan="4" className="px-4 py-6 text-center font-semibold text-slate-500">No wins this week yet — be the first to lift the cup!</td></tr>
              )}
              {data && data.top.map((e, i) => (
                <tr key={`${e.name}-${i}`} className={`border-t-2 border-slate-900/10 ${i === 0 ? "bg-amber-100" : ""}`} data-testid={`world-cup-row-${i}`}>
                  <td className="px-4 py-3 font-display font-bold text-lg">{i === 0 ? "🏆" : `#${i + 1}`}</td>
                  <td className="px-4 py-3 font-semibold flex items-center gap-2">
                    {i === 0 && <Trophy size={16} className="text-amber-500" />}
                    <span className="text-lg">{String(e.avatar || "🦊").startsWith("http") ? "🧭" : e.avatar}</span> {e.name}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-xl">{e.country || "🌍"}</td>
                  <td className="px-4 py-3 text-center font-display font-bold text-amber-600">{e.wins}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </section>
  );
}
