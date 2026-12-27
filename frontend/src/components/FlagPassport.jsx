import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { COUNTRIES } from "../gameLogic";
import { BookOpen } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// flag -> [x, y] on a 0..100 x 0..60 world map grid (rough country centroid)
const FLAG_SPOTS = {
  "🇪🇬": [55, 24], "🇯🇵": [84.5, 20.5], "🇧🇷": [31.5, 42], "🇺🇸": [17, 19],
  "🇬🇧": [45.5, 13.5], "🇮🇳": [68, 27], "🇦🇺": [83.5, 44], "🇨🇦": [17.5, 10.5],
  "🇫🇷": [47.5, 16.5], "🇩🇪": [50, 14], "🇪🇸": [46, 19.5], "🇲🇽": [13.5, 26.5],
  "🇰🇷": [81.5, 21], "🇿🇦": [53.5, 45], "🇳🇴": [49.5, 8.5],
};

function land(x, y) {
  return (
    (y > 4 && y < 30 && x > 2 && x < 30) || // north america
    (y >= 30 && y < 52 && x > 12 && x < 33) || // south america
    (y > 5 && y < 16 && x > 43 && x < 55) || // europe
    (y >= 16 && y < 50 && x > 43 && x < 62) || // africa
    (y > 6 && y < 34 && x >= 55 && x < 88) || // asia
    (y > 38 && y < 52 && x > 76 && x < 91) // australia
  );
}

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

  const dots = [];
  for (let x = 0; x < 100; x += 2) {
    for (let y = 2; y < 60; y += 2) {
      if (land(x, y)) dots.push({ x, y });
    }
  }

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

      <div className="border-[3px] border-slate-900 rounded-2xl overflow-hidden mb-5" data-testid="passport-map">
        <svg viewBox="0 0 100 60" className="w-full block" style={{ background: "#7DD3FC" }}>
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r="0.55" fill="#BBF7D0" />
          ))}
          {COUNTRIES.filter((c) => c !== "🌍" && FLAG_SPOTS[c]).map((c) => {
            const [x, y] = FLAG_SPOTS[c];
            const has = collected.has(c);
            return (
              <g key={c} data-testid={`passport-map-pin-${c}`}>
                {has && <circle cx={x} cy={y} r="2.6" fill="#FBBF24" opacity="0.55" />}
                <text x={x} y={y + 1.5} fontSize="4" textAnchor="middle" opacity={has ? 1 : 0.35} style={has ? {} : { filter: "grayscale(1)" }}>{c}</text>
              </g>
            );
          })}
        </svg>
      </div>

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
