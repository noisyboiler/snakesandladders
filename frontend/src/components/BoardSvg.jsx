import { useMemo } from "react";
import { MYSTERY, themeRules, themePalette, isDarkMode } from "../gameLogic";
import { useDarkTick } from "../useDarkMode";

const MYSTERY_ICONS = { lucky: "🎁", freeze: "🧊", swap: "🌀", shield: "🛡️", double: "🎲", teleport: "🌟" };

// boustrophedon: bottom row 1..10 left-to-right, next row 20..11, etc.
function cellPos(n) {
  const row = Math.floor((n - 1) / 10);
  const col = row % 2 === 0 ? (n - 1) % 10 : 9 - ((n - 1) % 10);
  return { x: col, y: 9 - row };
}

export function BoardSvg({ theme, players, turn }) {
  useDarkTick();
  const t = themePalette(theme);
  const { snakes: SNAKES, ladders: LADDERS } = themeRules(theme);

  const cells = useMemo(() => {
    const out = [];
    for (let n = 1; n <= 100; n++) {
      const { x, y } = cellPos(n);
      const row = Math.floor((n - 1) / 10);
      out.push({ n, x, y, alt: (x + row) % 2 === 0 });
    }
    return out;
  }, []);

  const center = (n) => {
    const { x, y } = cellPos(n);
    return { cx: x * 10 + 5, cy: y * 10 + 5 };
  };

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full select-none" data-testid="game-board-svg">
      {cells.map(({ n, x, y, alt }) => (
        <g key={n}>
          <rect x={x * 10} y={y * 10} width="10" height="10" fill={alt ? t.cellA : t.cellB} stroke={isDarkMode() ? "rgba(244,241,232,0.35)" : "#0F172A"} strokeOpacity={isDarkMode() ? 1 : 0.25} strokeWidth="0.3" />
          <text x={x * 10 + 0.9} y={y * 10 + 3.2} fontSize="2.6" fill={isDarkMode() ? "#F4F1E8" : "#0F172A"} opacity={isDarkMode() ? 0.95 : 0.75} fontFamily="JetBrains Mono, monospace" fontWeight="700">
            {n}
          </text>
          {n === 100 && (
            <text x={x * 10 + 5} y={y * 10 + 7.6} fontSize="5" textAnchor="middle">🏆</text>
          )}
          {theme !== "classic" && MYSTERY[n] && (
            <text x={x * 10 + 5} y={y * 10 + 7.4} fontSize="4.4" textAnchor="middle">{MYSTERY_ICONS[MYSTERY[n]]}</text>
          )}
        </g>
      ))}

      {Object.entries(LADDERS).map(([from, to]) => {
        const a = center(Number(from));
        const b = center(to);
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const len = Math.hypot(dx, dy) || 1;
        const px = (-dy / len) * 0.9;
        const py = (dx / len) * 0.9;
        const rungs = Math.max(3, Math.round(len / 2.6));
        const r1 = { x1: a.cx + px, y1: a.cy + py, x2: b.cx + px, y2: b.cy + py };
        const r2 = { x1: a.cx - px, y1: a.cy - py, x2: b.cx - px, y2: b.cy - py };
        return (
          <g key={`l${from}`} strokeLinecap="round">
            {/* two thin rails, open space between; dark halo under wood */}
            <line {...r1} stroke="#0F172A" strokeOpacity="0.55" strokeWidth="1.25" />
            <line {...r2} stroke="#0F172A" strokeOpacity="0.55" strokeWidth="1.25" />
            <line {...r1} stroke={t.ladder} strokeWidth="0.75" />
            <line {...r2} stroke={t.ladder} strokeWidth="0.75" />
            {Array.from({ length: rungs }).map((_, i) => {
              const f = (i + 0.5) / rungs;
              const ru = {
                x1: a.cx + dx * f + px,
                y1: a.cy + dy * f + py,
                x2: a.cx + dx * f - px,
                y2: a.cy + dy * f - py,
              };
              return (
                <g key={i}>
                  <line {...ru} stroke="#0F172A" strokeOpacity="0.55" strokeWidth="1.05" />
                  <line {...ru} stroke={t.ladder} strokeWidth="0.55" />
                </g>
              );
            })}
          </g>
        );
      })}

      {Object.entries(SNAKES).map(([from, to]) => {
        const a = center(Number(from));
        const b = center(to);
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const len = Math.hypot(dx, dy) || 1;
        // perpendicular unit vector
        const px = -dy / len;
        const py = dx / len;
        // wavy snake body: sine-offset polyline with ~5 undulations
        const amp = Math.min(3, len / 12);
        const segs = 22;
        const pts = [];
        for (let s = 0; s <= segs; s++) {
          const f = s / segs;
          const w = Math.sin(f * Math.PI * 5) * amp * Math.sin(f * Math.PI);
          // taper: thicker near head
          const taper = 1 - f * 0.55;
          pts.push({ x: a.cx + dx * f + px * w, y: a.cy + dy * f + py * w, taper });
        }
        const bodyPath = pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`).join(" ");
        // head triangle (fangs-forward) at start point, oriented along body
        const ang = Math.atan2(dy, dx);
        const hx = a.cx, hy = a.cy;
        const headSize = 2.6;
        const hx1 = hx + Math.cos(ang + Math.PI * 0.82) * headSize;
        const hy1 = hy + Math.sin(ang + Math.PI * 0.82) * headSize;
        const hx2 = hx + Math.cos(ang - Math.PI * 0.82) * headSize;
        const hy2 = hy + Math.sin(ang - Math.PI * 0.82) * headSize;
        const noseX = hx + Math.cos(ang) * headSize * 0.6;
        const noseY = hy + Math.sin(ang) * headSize * 0.6;
        // tail: thin curve beyond end
        const tail = pts[segs];
        return (
          <g key={`s${from}`}>
            {/* wavy body with outline for contrast */}
            <path d={bodyPath} fill="none" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d={bodyPath} fill="none" stroke={t.snake} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* belly stripe */}
            <path d={bodyPath} fill="none" stroke="#FFFDF7" strokeOpacity="0.35" strokeWidth="0.45" strokeLinecap="round" strokeDasharray="1.2 1.6" />
            {/* head */}
            <path d={`M ${hx1.toFixed(2)} ${hy1.toFixed(2)} L ${noseX.toFixed(2)} ${noseY.toFixed(2)} L ${hx2.toFixed(2)} ${hy2.toFixed(2)} Z`} fill={t.snake} stroke="#0F172A" strokeWidth="0.35" strokeLinejoin="round" />
            {/* eyes */}
            <circle cx={hx + Math.cos(ang + Math.PI / 2) * 0.7} cy={hy + Math.sin(ang + Math.PI / 2) * 0.7} r="0.32" fill="#FFFDF7" />
            <circle cx={hx + Math.cos(ang - Math.PI / 2) * 0.7} cy={hy + Math.sin(ang - Math.PI / 2) * 0.7} r="0.32" fill="#FFFDF7" />
            {/* forked tongue */}
            <path d={`M ${noseX.toFixed(2)} ${noseY.toFixed(2)} l ${Math.cos(ang) * 1.1} ${Math.sin(ang) * 1.1} m 0 0 l ${Math.cos(ang + 0.5) * 0.55} ${Math.sin(ang + 0.5) * 0.55} m ${-Math.cos(ang + 0.5) * 0.55} ${-Math.sin(ang + 0.5) * 0.55} l ${Math.cos(ang - 0.5) * 0.55} ${Math.sin(ang - 0.5) * 0.55}`} stroke="#EF4444" strokeWidth="0.28" fill="none" strokeLinecap="round" />
            {/* tail rattle */}
            <circle cx={tail.x} cy={tail.y} r="0.55" fill={t.snake} stroke="#0F172A" strokeWidth="0.25" />
          </g>
        );
      })}

      {players.map((p, i) => {
        if (p.pos <= 0) return null;
        let { cx, cy } = center(p.pos);
        if (p.rungF != null && p.rungTo != null) {
          const b = center(p.rungTo);
          cx = cx + (b.cx - cx) * p.rungF;
          cy = cy + (b.cy - cy) * p.rungF;
        }
        const offX = (i % 3) * 2.6 - 2.6;
        const offY = Math.floor((i % 9) / 3) * 2.6 - 2.6 + (i >= 9 ? 1.3 : 0);
        const isTurn = turn === i;
        const r = isTurn ? 2.2 : 1.7;
        return (
          <g key={`p${i}`} data-testid={`board-token-${i}`}>
            {isTurn && (
              <>
                <circle cx={cx + offX} cy={cy + offY} r={r + 0.9} fill="none" stroke="#FBBF24" strokeWidth="0.55" opacity="0.9">
                  <animate attributeName="r" values={`${r + 0.6};${r + 1.4};${r + 0.6}`} dur="1.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0.25;0.9" dur="1.2s" repeatCount="indefinite" />
                </circle>
                <circle cx={cx + offX} cy={cy + offY} r={r + 0.4} fill="#FBBF24" opacity="0.35" />
              </>
            )}
            <circle cx={cx + offX} cy={cy + offY} r={r} fill={p.color} stroke={isTurn ? "#B45309" : "#0F172A"} strokeWidth={isTurn ? 0.6 : 0.45} />
            <text x={cx + offX} y={cy + offY + 1.1} fontSize={isTurn ? 2.7 : 2.2} textAnchor="middle">{p.avatar}</text>
            {p.shield && <circle cx={cx + offX} cy={cy + offY} r={r + 0.6} fill="none" stroke="#38BDF8" strokeWidth="0.55" strokeDasharray="1.1 0.8" />}
          </g>
        );
      })}
    </svg>
  );
}
