import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SNAKE_FACTS_EXTRA, readMetSnakes } from "../gameLogic";
import { X, BookOpen } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function photoUrl(species) {
  const slug = String(species.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${API}/snake-photos/${slug}`;
}

// realistic AI photo of a species with the drawn illustration as fallback
export function SnakePhoto({ species, className = "w-full max-h-52 object-cover rounded-2xl border-[3px] border-slate-900", size = 90 }) {
  const [ok, setOk] = useState(true);
  useEffect(() => { setOk(true); }, [species?.name]);
  if (!ok) return <SnakeIllustration species={species} size={size} />;
  return <img src={photoUrl(species)} alt={`A real ${species.name}`} data-testid="snake-card-photo" onError={() => setOk(false)} className={className} loading="lazy" />;
}

function SnakeIllustration({ species, size = 90 }) {
  const body = species.body || "#16A34A";
  const belly = species.belly || "#D1FAE5";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" data-testid="snake-card-illustration">
      <path d="M 20 78 Q 30 60 45 70 Q 62 80 62 58 Q 62 40 45 44 Q 28 48 32 32 Q 36 16 58 22" fill="none" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="13" strokeLinecap="round" />
      <path d="M 20 78 Q 30 60 45 70 Q 62 80 62 58 Q 62 40 45 44 Q 28 48 32 32 Q 36 16 58 22" fill="none" stroke={body} strokeWidth="9" strokeLinecap="round" />
      {species.pattern === "bands" && (
        <path d="M 20 78 Q 30 60 45 70 Q 62 80 62 58 Q 62 40 45 44 Q 28 48 32 32 Q 36 16 58 22" fill="none" stroke={belly} strokeWidth="9" strokeDasharray="3 9" strokeLinecap="round" />
      )}
      {species.pattern === "spots" && (
        <path d="M 20 78 Q 30 60 45 70 Q 62 80 62 58 Q 62 40 45 44 Q 28 48 32 32 Q 36 16 58 22" fill="none" stroke={belly} strokeWidth="5" strokeDasharray="0.5 8" strokeLinecap="round" />
      )}
      {species.pattern === "stripes" && (
        <path d="M 17 76 Q 27 58 42 68 Q 59 78 59 56 Q 59 38 42 42 Q 25 46 29 30 Q 33 14 55 20" fill="none" stroke={belly} strokeWidth="1.8" strokeLinecap="round" />
      )}
      {species.pattern === "diamonds" && [30, 44, 56, 66].map((cy, i) => (
        <path key={i} d={`M ${28 + i * 8} ${cy} l 3 -3.5 l 3 3.5 l -3 3.5 Z`} fill={belly} opacity="0.9" transform={`translate(${i * 3}, ${i * -3})`} />
      ))}
      <circle cx="60" cy="20" r="7.5" fill={body} stroke="#0F172A" strokeWidth="1.4" />
      <circle cx="62.5" cy="18" r="1.6" fill="#FFFDF7" />
      <circle cx="62.5" cy="18" r="0.7" fill="#0F172A" />
      <path d="M 67 21 l 6 0 m 0 0 l -1.6 -2 m 1.6 2 l -1.6 2" stroke="#EF4444" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SnakeFactCard({ species, onClose }) {
  if (!species) return null;
  const extras = SNAKE_FACTS_EXTRA[species.name] || [];
  const facts = [species.fact, ...extras].slice(0, 3);
  const met = readMetSnakes().includes(species.name);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" data-testid="snake-fact-card" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-white border-[3px] border-slate-900 rounded-3xl p-6 pt-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button data-testid="snake-card-close-x" onClick={onClose} aria-label="Close snake info" className="toy-btn absolute -top-3 -right-3 w-9 h-9 rounded-full bg-rose-400 border-[3px] border-slate-900 flex items-center justify-center hover:bg-slate-900 hover:text-white">
          <X size={16} />
        </button>
        <div className="flex justify-center mb-3" data-testid="snake-card-photo-wrap">
          <SnakePhoto species={species} />
        </div>
        <div className="font-display font-extrabold text-2xl mb-1" data-testid="snake-card-name">{species.name}</div>
        {met && <div className="inline-block bg-emerald-100 border-2 border-emerald-600 text-emerald-700 text-[11px] font-bold uppercase tracking-widest rounded-lg px-2.5 py-1 mb-3">In your Field Guide</div>}
        <ul className="text-left space-y-2.5 my-4" data-testid="snake-card-facts">
          {facts.map((f, i) => (
            <li key={i} className="flex items-start gap-2.5 font-semibold text-sm text-slate-700">
              <span className="text-lg leading-none mt-0.5">{["🐍", "✨", "🌍"][i]}</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
        <button data-testid="snake-card-close" onClick={onClose} className="toy-btn rounded-xl bg-slate-900 text-amber-300 px-6 py-2.5 font-display font-bold flex items-center gap-2 mx-auto hover:bg-amber-400 hover:text-slate-900">
          <X size={16} /> Close
        </button>
      </motion.div>
    </div>
  );
}

export { SnakeIllustration };
