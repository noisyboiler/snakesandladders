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

export function BoardSvg({ theme, players }) {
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
          {MYSTERY[n] && (
            <text x={x * 10 + 5} y={y * 10 + 7.4} fontSize="4.4" textAnchor="middle">{MYSTERY_ICONS[MYSTERY[n]]}</text>
          )}
        </g>
      ))}

      {Object.entries(LADDERS).map(([from, to]) => {
        const a = center(Number(from));
        const b = center(to);
        return (
          <g key={`l${from}`} stroke={t.ladder} strokeLinecap="round">
            <line x1={a.cx} y1={a.cy} x2={b.cx} y2={b.cy} strokeWidth="1.1" opacity="0.95" />
            <line x1={a.cx + 1.6} y1={a.cy} x2={b.cx + 1.6} y2={b.cy} strokeWidth="1.1" opacity="0.95" />
            {[0.25, 0.5, 0.75].map((f) => (
              <line
                key={f}
                x1={a.cx + (b.cx - a.cx) * f}
                y1={a.cy + (b.cy - a.cy) * f}
                x2={a.cx + 1.6 + (b.cx - a.cx) * f}
                y2={a.cy + (b.cy - a.cy) * f}
                strokeWidth="0.9"
              />
            ))}
          </g>
        );
      })}

      {Object.entries(SNAKES).map(([from, to]) => {
        const a = center(Number(from));
        const b = center(to);
        const mx = (a.cx + b.cx) / 2 + 4;
        const my = (a.cy + b.cy) / 2;
        return (
          <g key={`s${from}`}>
            <path d={`M ${a.cx} ${a.cy} Q ${mx} ${my} ${b.cx} ${b.cy}`} fill="none" stroke={t.snake} strokeWidth="1.7" strokeLinecap="round" opacity="0.9" />
            <circle cx={a.cx} cy={a.cy} r="1.8" fill={t.snake} stroke="#0F172A" strokeWidth="0.3" />
            <circle cx={a.cx + 0.5} cy={a.cy - 0.5} r="0.4" fill="#FFFDF7" />
          </g>
        );
      })}

      {players.map((p, i) => {
        if (p.pos <= 0) return null;
        const { cx, cy } = center(p.pos);
        const offX = (i % 2) * 3 - 1.5;
        const offY = Math.floor(i / 2) * 3 - 1.5;
        return (
          <g key={`p${i}`} data-testid={`board-token-${i}`}>
            <circle cx={cx + offX} cy={cy + offY} r="2.6" fill={p.color} stroke="#0F172A" strokeWidth="0.55" />
            <text x={cx + offX} y={cy + offY + 1.5} fontSize="3.2" textAnchor="middle">{p.avatar}</text>
            {p.shield && <circle cx={cx + offX} cy={cy + offY} r="3.4" fill="none" stroke="#38BDF8" strokeWidth="0.7" strokeDasharray="1.4 1" />}
          </g>
        );
      })}
    </svg>
  );
}
