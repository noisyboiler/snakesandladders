import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { THEMES, themeRules, themePalette, MYSTERY, MYSTERY_META } from "../gameLogic";
import { Header } from "./Chrome";
import { Printer, ArrowLeft } from "lucide-react";

const DOMAIN = "https://snakesandladders.world";
const MYSTERY_ICONS = { lucky: "🎁", freeze: "🧊", swap: "🌀", shield: "🛡️", double: "🎲", teleport: "🌟" };

function cellPos(n) {
  const row = Math.floor((n - 1) / 10);
  const col = row % 2 === 0 ? (n - 1) % 10 : 9 - ((n - 1) % 10);
  return { x: col, y: 9 - row };
}

export default function PrintBoard() {
  const { key } = useParams();
  const theme = THEMES[key];
  const palette = themePalette(key, false);
  const { snakes, ladders } = themeRules(key);

  useEffect(() => {
    if (!theme) return;
    document.title = `Printable ${theme.place} Snakes and Ladders Board — ${theme.name} | Snakes & Ladders World Game`;
    return () => {
      document.title = "Snakes and Ladders World Game — Play the Classic Board Game Online";
    };
  }, [theme]);

  const cells = useMemo(() => {
    const out = [];
    for (let n = 1; n <= 100; n++) {
      const { x, y } = cellPos(n);
      out.push({ n, x, y, alt: (x + Math.floor((n - 1) / 10)) % 2 === 0 });
    }
    return out;
  }, []);

  const center = (n) => {
    const { x, y } = cellPos(n);
    return { cx: x * 10 + 5, cy: y * 10 + 5 };
  };

  if (!theme) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] p-10 text-center font-display font-bold text-xl">
        Unknown board. <Link to="/print" className="underline">Pick a printable board</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF7]" data-testid="print-board-page">
      <div className="print:hidden">
        <Header muted={true} onToggleMute={() => {}} dark={false} onToggleDark={() => {}} onProfile={() => {}} />
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 mb-5">
          <Link to="/print" className="toy-btn rounded-xl bg-white px-4 py-2.5 font-bold flex items-center gap-2" data-testid="print-back-link">
            <ArrowLeft size={16} /> All printable boards
          </Link>
          <button
            onClick={() => window.print()}
            className="toy-btn rounded-xl bg-amber-400 px-6 py-3 font-display font-bold text-lg flex items-center gap-2"
            data-testid="print-now-button"
          >
            <Printer size={20} /> Print this board
          </button>
        </div>

        <div className="text-center mb-4">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl" data-testid="print-board-title">
            {theme.flag} {theme.name}
          </h1>
          <p className="font-bold text-slate-500 text-sm mt-1">Snakes &amp; Ladders World Game · printable family board · snakesandladders.world</p>
        </div>

        <svg viewBox="0 0 100 100" className="w-full border-[4px] border-slate-900 rounded-2xl bg-white" data-testid="print-board-svg">
          {cells.map(({ n, x, y, alt }) => (
            <g key={n}>
              <rect x={x * 10} y={y * 10} width="10" height="10" fill={alt ? palette.cellA : palette.cellB} stroke="#0F172A" strokeOpacity="0.35" strokeWidth="0.3" />
              <text x={x * 10 + 0.9} y={y * 10 + 3.4} fontSize="3" fill="#0F172A" fontWeight="800" fontFamily="monospace">{n}</text>
              {n === 100 && <text x={x * 10 + 5} y={y * 10 + 8} fontSize="5.5" textAnchor="middle">🏆</text>}
              {key !== "classic" && MYSTERY[n] && <text x={x * 10 + 5} y={y * 10 + 7.6} fontSize="4.6" textAnchor="middle">{MYSTERY_ICONS[MYSTERY[n]]}</text>}
            </g>
          ))}

          {Object.entries(ladders).map(([from, to]) => {
            const a = center(Number(from));
            const b = center(to);
            const dx = b.cx - a.cx;
            const dy = b.cy - a.cy;
            const len = Math.hypot(dx, dy) || 1;
            const px = (-dy / len) * 0.9;
            const py = (dx / len) * 0.9;
            const rungs = Math.max(3, Math.round(len / 2.6));
            return (
              <g key={`l${from}`} strokeLinecap="round">
                <line x1={a.cx + px} y1={a.cy + py} x2={b.cx + px} y2={b.cy + py} stroke="#0F172A" strokeOpacity="0.5" strokeWidth="1.3" />
                <line x1={a.cx - px} y1={a.cy - py} x2={b.cx - px} y2={b.cy - py} stroke="#0F172A" strokeOpacity="0.5" strokeWidth="1.3" />
                <line x1={a.cx + px} y1={a.cy + py} x2={b.cx + px} y2={b.cy + py} stroke={palette.ladder} strokeWidth="0.8" />
                <line x1={a.cx - px} y1={a.cy - py} x2={b.cx - px} y2={b.cy - py} stroke={palette.ladder} strokeWidth="0.8" />
                {Array.from({ length: rungs }).map((_, i) => {
                  const f = (i + 0.5) / rungs;
                  return (
                    <line key={i} x1={a.cx + dx * f + px} y1={a.cy + dy * f + py} x2={a.cx + dx * f - px} y2={a.cy + dy * f - py} stroke={palette.ladder} strokeWidth="0.6" />
                  );
                })}
              </g>
            );
          })}

          {Object.entries(snakes).map(([from, to]) => {
            const a = center(Number(from));
            const b = center(to);
            const dx = b.cx - a.cx;
            const dy = b.cy - a.cy;
            const len = Math.hypot(dx, dy) || 1;
            const px = -dy / len;
            const py = dx / len;
            const amp = Math.min(3, len / 12);
            const pts = [];
            for (let s = 0; s <= 22; s++) {
              const f = s / 22;
              const w = Math.sin(f * Math.PI * 5) * amp * Math.sin(f * Math.PI);
              pts.push({ x: a.cx + dx * f + px * w, y: a.cy + dy * f + py * w });
            }
            const bodyPath = pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`).join(" ");
            const ang = Math.atan2(dy, dx);
            const hs = 2.6;
            const hx1 = a.cx + Math.cos(ang + Math.PI * 0.82) * hs;
            const hy1 = a.cy + Math.sin(ang + Math.PI * 0.82) * hs;
            const hx2 = a.cx + Math.cos(ang - Math.PI * 0.82) * hs;
            const hy2 = a.cy + Math.sin(ang - Math.PI * 0.82) * hs;
            const noseX = a.cx + Math.cos(ang) * hs * 0.6;
            const noseY = a.cy + Math.sin(ang) * hs * 0.6;
            return (
              <g key={`s${from}`}>
                <path d={bodyPath} fill="none" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="2.2" strokeLinecap="round" />
                <path d={bodyPath} fill="none" stroke={palette.snake} strokeWidth="1.5" strokeLinecap="round" />
                <path d={`M ${hx1.toFixed(2)} ${hy1.toFixed(2)} L ${noseX.toFixed(2)} ${noseY.toFixed(2)} L ${hx2.toFixed(2)} ${hy2.toFixed(2)} Z`} fill={palette.snake} stroke="#0F172A" strokeWidth="0.35" />
                <circle cx={a.cx + Math.cos(ang + Math.PI / 2) * 0.7} cy={a.cy + Math.sin(ang + Math.PI / 2) * 0.7} r="0.32" fill="#FFFDF7" />
                <circle cx={a.cx + Math.cos(ang - Math.PI / 2) * 0.7} cy={a.cy + Math.sin(ang - Math.PI / 2) * 0.7} r="0.32" fill="#FFFDF7" />
              </g>
            );
          })}
        </svg>

        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <div className="border-[3px] border-slate-900 rounded-2xl bg-white p-4" data-testid="print-rules-card">
            <h2 className="font-display font-bold text-lg mb-2">How to play</h2>
            <ol className="text-sm font-semibold text-slate-700 space-y-1.5 list-decimal list-inside">
              <li>Everyone puts a coin or button on square 1.</li>
              <li>Take turns rolling one dice and move forward.</li>
              <li>Land at a ladder's feet — climb to the top!</li>
              <li>Land on a snake's head — slide down to its tail.</li>
              <li>Roll the exact number to land on 100 and win the Golden Trophy!</li>
            </ol>
          </div>
          {key === "classic" ? (
            <div className="border-[3px] border-slate-900 rounded-2xl bg-amber-50 p-4" data-testid="print-legend-card">
              <h2 className="font-display font-bold text-lg mb-2">The traditional game</h2>
              <ul className="text-sm font-semibold text-slate-700 space-y-1.5">
                <li className="flex items-center gap-2"><span className="text-lg">🐍</span><span><strong>Green snakes</strong> slide you down — the biggest ones guard the top rows!</span></li>
                <li className="flex items-center gap-2"><span className="text-lg">🪜</span><span><strong>Wooden ladders</strong> lift you up — square 28 reaches all the way to 84!</span></li>
                <li className="flex items-center gap-2"><span className="text-lg">🎲</span><span><strong>No surprise squares</strong> on this board — it's the pure, original race to 100.</span></li>
              </ul>
            </div>
          ) : (
            <div className="border-[3px] border-slate-900 rounded-2xl bg-amber-50 p-4" data-testid="print-legend-card">
              <h2 className="font-display font-bold text-lg mb-2">Surprise squares</h2>
              <ul className="text-sm font-semibold text-slate-700 space-y-1.5">
                {Object.entries(MYSTERY).map(([cell, kind]) => (
                  <li key={cell} className="flex items-center gap-2">
                    <span className="text-lg">{MYSTERY_ICONS[kind]}</span>
                    <span><strong>Square {cell}:</strong> {MYSTERY_META[kind].title} {MYSTERY_META[kind].body}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p className="text-center text-xs font-bold text-slate-400 mt-5 mb-2">
          {theme.badge} · Play this board online free at {DOMAIN}/world/{theme.key}
        </p>
      </div>
    </div>
  );
}
