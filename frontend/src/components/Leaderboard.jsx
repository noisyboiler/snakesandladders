import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const TABS = [
  { key: "all", label: "All-Time Top Explorers", testid: "leaderboard-tab-all" },
  { key: "week", label: "Weekly Pharaohs", testid: "leaderboard-tab-week" },
  { key: "today", label: "Today's Champions", testid: "leaderboard-tab-today" },
];
const MEDALS = ["🥇", "🥈", "🥉"];

export function Leaderboard({ refreshKey, crownKey }) {
  const [period, setPeriod] = useState("all");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${API}/leaderboard?period=${period}`)
      .then((r) => r.json())
      .then((d) => setEntries(d.entries || []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [period, refreshKey]);

  return (
    <section id="leaderboard" className="max-w-5xl mx-auto px-4 sm:px-6 py-16" data-testid="leaderboard-section">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500 mb-2">Around the globe</div>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight mb-6">World Adventurers Leaderboard</h2>
        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map((t) => (
            <button
              key={t.key}
              data-testid={t.testid}
              onClick={() => setPeriod(t.key)}
              className={`toy-btn rounded-xl px-4 py-2 font-display font-semibold text-sm ${period === t.key ? "bg-slate-900 text-white" : "bg-white text-slate-900 hover:bg-amber-300"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="border-[3px] border-slate-900 rounded-2xl overflow-hidden bg-white shadow-[0_6px_0_0_rgba(15,23,42,0.9)]">
          <table className="w-full text-left" data-testid="leaderboard-table">
            <thead>
              <tr className="bg-slate-900 text-white font-display text-sm">
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Explorer</th>
                <th className="px-4 py-3 hidden sm:table-cell">From</th>
                <th className="px-4 py-3 text-center">Trophies</th>
                <th className="px-4 py-3 text-center hidden sm:table-cell">Best Rolls</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan="5" className="px-4 py-8 text-center font-semibold text-slate-500">Loading explorers...</td></tr>
              )}
              {!loading && entries.length === 0 && (
                <tr><td colSpan="5" className="px-4 py-8 text-center font-semibold text-slate-500">No champions yet — win a game to claim the throne!</td></tr>
              )}
              {!loading && entries.map((e, i) => (
                <tr key={`${e.name}-${i}`} className={`border-t-2 border-slate-900/10 ${i < 3 ? "bg-amber-50" : ""}`} data-testid={`leaderboard-row-${i}`}>
                  <td className="px-4 py-3 font-display font-bold text-lg">{MEDALS[i] || `#${i + 1}`}</td>
                  <td className="px-4 py-3 font-semibold">
                    <span className="mr-2 text-lg">{String(e.avatar || "🦊").startsWith("http") ? "🧭" : e.avatar}</span>
                    {e.name}
                    {crownKey && String(e.name).trim().toLowerCase() === crownKey && <span className="ml-1.5" title="This week's World Cup leader" data-testid={`crown-lb-${i}`}>👑</span>}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-xl">{e.country || "🌍"}</td>
                  <td className="px-4 py-3 text-center font-display font-bold text-amber-600">{e.wins} 🏆</td>
                  <td className="px-4 py-3 text-center hidden sm:table-cell font-mono-micro text-sm">{e.best_rolls || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </section>
  );
}
