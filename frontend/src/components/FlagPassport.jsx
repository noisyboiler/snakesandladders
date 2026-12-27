import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { COUNTRIES } from "../gameLogic";
import { sfx } from "../sounds";
import { BookOpen } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function FlagPassport({ homeCountry }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`${API}/passport`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => setData(null));
  }, []);

  const stamps = data?.stamps || [];
  const collected = new Set(stamps.map((s) => s.country));
  if (homeCountry && homeCountry !== "🌍") collected.add(homeCountry);
  const total = COUNTRIES.filter((c) => c !== "🌍").length;

  return (
    <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8" data-testid="flag-passport">
      <div className="flex items-center gap-3 mb-1">
        <BookOpen size={24} className="text-sky-600" />
        <h3 className="font-display font-bold text-xl">Flag Passport</h3>
        <span className="ml-auto bg-sky-100 border-[3px] border-slate-900 rounded-xl px-3 py-1 font-display font-bold text-sm on-bright" data-testid="passport-count">
          {collected.size} / {total}
        </span>
      </div>
      <p className="text-sm font-semibold text-slate-500 mb-4">A stamp for every country you've played a friend from. Unite the world, one match at a time!</p>
      {data === null ? (
        <p className="font-semibold text-slate-500 text-sm">Opening your passport...</p>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {COUNTRIES.filter((c) => c !== "🌍").map((c) => {
            const has = collected.has(c);
            const stamp = stamps.find((s) => s.country === c);
            return (
              <div
                key={c}
                data-testid={`passport-stamp-${c}`}
                title={has ? (stamp ? `Played since ${stamp.first_played}` : "Your home flag!") : "Not visited yet"}
                className={`border-[3px] rounded-2xl p-2.5 text-center transition-transform ${has ? "border-slate-900 bg-amber-50 shadow-[0_3px_0_0_rgba(15,23,42,0.9)]" : "border-slate-900/15 bg-slate-50 opacity-40"}`}
              >
                <div className={`text-2xl ${has ? "" : "grayscale"}`}>{c}</div>
                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mt-0.5">{has ? "Stamped" : "—"}</div>
              </div>
            );
          })}
        </div>
      )}
      {collected.size >= total && (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-4 bg-slate-900 text-amber-300 font-display font-bold rounded-2xl px-4 py-2.5 text-center" data-testid="passport-complete-banner">
          🌎 World Uniter! You played friends from every country!
        </motion.div>
      )}
    </div>
  );
}
