import { useMemo, useRef } from "react";
import { mysteryMap, themeRules, themePalette, isDarkMode, snakeSpecies } from "../gameLogic";
import { useDarkTick } from "../useDarkMode";
import { sfx } from "../sounds";

// Round 108: the current player's own token is a five-pointed star (pentangle) — shiny,
// glowing and pulsing so it stands out on every board. Hover plays a short friendly
// sound (once per hover) and grows the glow a bit more. Other players stay circles.
function starPoints(cx, cy, spikes, outerR, innerR) {
  let path = "";
  let rot = -Math.PI / 2;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes; i++) {
    path += `${i === 0 ? "M" : "L"}${cx + Math.cos(rot) * outerR},${cy + Math.sin(rot) * outerR} `;
    rot += step;
    path += `L${cx + Math.cos(rot) * innerR},${cy + Math.sin(rot) * innerR} `;
    rot += step;
  }
  return path + "Z";
}

const MYSTERY_ICONS = { lucky: "🎁", freeze: "🧊", swap: "🌀", shield: "🛡️", double: "🎲", teleport: "🌟" };

// boustrophedon: bottom row 1..10 left-to-right, next row 20..11, etc.
function cellPos(n, rows) {
  const row = Math.floor((n - 1) / 10);
  const col = row % 2 === 0 ? (n - 1) % 10 : 9 - ((n - 1) % 10);
  return { x: col, y: rows - 1 - row };
}

export function BoardSvg({ theme, players, turn, meIdx = null, onSnakeClick, size = 100 }) {
  const hoverPlayedRef = useRef(false);
  useDarkTick();
  const t = themePalette(theme);
  const { snakes: SNAKES, ladders: LADDERS } = themeRules(theme, size);
  const MYSTERY = mysteryMap(theme, size);
  const rows = Math.max(3, Math.ceil(size / 10));
  const vh = rows * 10;

  const cells = useMemo(() => {
    const out = [];
    for (let n = 1; n <= size; n++) {
      const { x, y } = cellPos(n, rows);
      const row = Math.floor((n - 1) / 10);
      out.push({ n, x, y, alt: (x + row) % 2 === 0 });
    }
    return out;
  }, [size, rows]);

  const center = (n) => {
    const { x, y } = cellPos(n, rows);
    return { cx: x * 10 + 5, cy: y * 10 + 5 };
  };

  return (
    <svg viewBox={`0 0 100 ${vh}`} className="w-full h-full select-none" data-testid="game-board-svg">
      {cells.map(({ n, x, y, alt }) => (
        <g key={n}>
          <rect x={x * 10} y={y * 10} width="10" height="10" fill={alt ? t.cellA : t.cellB} stroke={isDarkMode() ? "rgba(244,241,232,0.35)" : "#0F172A"} strokeOpacity={isDarkMode() ? 1 : 0.25} strokeWidth="0.3" />
          <text x={x * 10 + 0.9} y={y * 10 + 3.2} fontSize="2.6" fill={isDarkMode() ? "#F4F1E8" : "#0F172A"} opacity={isDarkMode() ? 0.95 : 0.75} fontFamily="JetBrains Mono, monospace" fontWeight="700">
            {n}
          </text>
          {n === size && (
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
        const species = snakeSpecies(theme, Number(from));
        const bodyColor = species.body || t.snake;
        const a = center(Number(from));
        const b = center(to);
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const len = Math.hypot(dx, dy) || 1;
        const px = -dy / len;
        const py = dx / len;
        // Round 57: longer, thicker, more serpentine bodies like the real species photos
        const amp = Math.min(4.2, len / 9);
        const segs = 30;
        const pts = [];
        for (let s = 0; s <= segs; s++) {
          const f = s / segs;
          // two-frequency slither: a big lazy S plus small wriggles, like a real snake
          const w = Math.sin(f * Math.PI * 3) * amp * Math.sin(f * Math.PI)
                  + Math.sin(f * Math.PI * 9) * amp * 0.22 * Math.sin(f * Math.PI);
          pts.push({ x: a.cx + dx * f + px * w, y: a.cy + dy * f + py * w });
        }
        const bodyPath = pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`).join(" ");
        // Round 58: gentle idle slither — the whole snake slowly sways so the board feels alive
        const slitherDur = 4 + (Number(from) % 5) * 0.9;
        const slitherDelay = (Number(from) % 7) * 0.6;
        // gentle idle slither as a whole-snake translate (SMIL on `d` doesn't interpolate L paths)
        const slitherTX = (Math.min(0.9, amp * 0.28)).toFixed(2);
        const slitherValues = `0 0; ${slitherTX} 0; 0 0; -${slitherTX} 0; 0 0`;
        const ang = Math.atan2(dy, dx);
        const hx = a.cx, hy = a.cy;
        const headSize = 3.0;
        // real snake heads: an oval/triangular wedge wider at the back, not a diamond
        const hx1 = hx + Math.cos(ang + Math.PI * 0.78) * headSize;
        const hy1 = hy + Math.sin(ang + Math.PI * 0.78) * headSize;
        const hx2 = hx + Math.cos(ang - Math.PI * 0.78) * headSize;
        const hy2 = hy + Math.sin(ang - Math.PI * 0.78) * headSize;
        const noseX = hx + Math.cos(ang) * headSize * 0.85;
        const noseY = hy + Math.sin(ang) * headSize * 0.85;
        const tail = pts[segs];
        // species markings — true colours so each species is easy to tell apart (Round 58)
        const bandC = species.bandColor || species.belly;
        const spotC = species.spotColor || species.belly;
        const diamondC = species.diamondColor || species.belly;
        const stripeC = species.stripeColor || species.belly;
        const marks = [];
        if (species.pattern === "bands") {
          for (let s = 2; s < segs - 1; s += 3) {
            const pt = pts[s];
            marks.push(<line key={`b${s}`} x1={pt.x + px * 1.05} y1={pt.y + py * 1.05} x2={pt.x - px * 1.05} y2={pt.y - py * 1.05} stroke={bandC} strokeWidth="1.4" strokeLinecap="round" />);
          }
        } else if (species.pattern === "stripes") {
          [0.55, 0, -0.55].forEach((off) => {
            const stripe = pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${(pt.x + px * off).toFixed(2)} ${(pt.y + py * off).toFixed(2)}`).join(" ");
            marks.push(<path key={`st${off}`} d={stripe} fill="none" stroke={stripeC} strokeWidth={off === 0 ? 0.5 : 0.3} strokeLinecap="round" opacity="0.9" />);
          });
        } else if (species.pattern === "spots") {
          for (let s = 2; s < segs - 1; s += 3) {
            const pt = pts[s];
            marks.push(<circle key={`sp${s}`} cx={pt.x} cy={pt.y} r="0.55" fill={spotC} opacity="0.95" />);
            marks.push(<circle key={`spi${s}`} cx={pt.x} cy={pt.y} r="0.22" fill={species.belly} opacity="0.9" />);
          }
        } else if (species.pattern === "diamonds") {
          for (let s = 2; s < segs - 1; s += 3) {
            const pt = pts[s];
            const c = Math.cos(ang), si = Math.sin(ang);
            const rx = c * 0.9, ry = si * 0.9;
            const wx = px * 0.8, wy = py * 0.8;
            marks.push(
              <path key={`d${s}`} d={`M ${(pt.x + rx).toFixed(2)} ${(pt.y + ry).toFixed(2)} L ${(pt.x + wx).toFixed(2)} ${(pt.y + wy).toFixed(2)} L ${(pt.x - rx).toFixed(2)} ${(pt.y - ry).toFixed(2)} L ${(pt.x - wx).toFixed(2)} ${(pt.y - wy).toFixed(2)} Z`} fill={diamondC} opacity="0.9" stroke="#0F172A" strokeWidth="0.12" />
            );
          }
        }
        const bodyW = species.thick ? 2.3 : 1.8;
        const eyeR = species.bigEyes ? 0.52 : 0.4;
        return (
          <g key={`s${from}`} data-testid={`snake-${from}`} style={{ cursor: "help" }} onClick={() => onSnakeClick && onSnakeClick(species)}>
            <title>{`🐍 ${species.name} — ${species.fact}`}</title>
            {/* the whole snake gently sways side to side so the board feels alive */}
            <g>
              <animateTransform attributeName="transform" type="translate" dur={`${slitherDur}s`} begin={`${slitherDelay}s`} repeatCount="indefinite" values={slitherValues} calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1" />
            {/* dark under-shadow for depth, then the thick body */}
            <path d={bodyPath} fill="none" stroke="#0F172A" strokeOpacity="0.35" strokeWidth={bodyW + 0.8} strokeLinecap="round" strokeLinejoin="round" />
            <path d={bodyPath} fill="none" stroke={bodyColor} strokeWidth={bodyW} strokeLinecap="round" strokeLinejoin="round" />
            {marks}
            {/* subtle belly line + a glossy sheen so the body reads as a real snake */}
            <path d={bodyPath} fill="none" stroke="#FFFDF7" strokeOpacity="0.18" strokeWidth="0.5" strokeLinecap="round" />
            <path d={bodyPath} fill="none" stroke="#FFFDF7" strokeOpacity="0.3" strokeWidth="0.28" strokeLinecap="round" strokeDasharray="0.9 1.4" />
            {/* cobra hood / grass-snake collar / species features */}
            {species.hood && (
              <path d={`M ${(hx + Math.cos(ang + Math.PI / 2) * headSize * 2.4).toFixed(2)} ${(hy + Math.sin(ang + Math.PI / 2) * headSize * 2.4).toFixed(2)} Q ${(hx - Math.cos(ang) * headSize * 1.2).toFixed(2)} ${(hy - Math.sin(ang) * headSize * 1.2).toFixed(2)} ${(hx + Math.cos(ang - Math.PI / 2) * headSize * 2.4).toFixed(2)} ${(hy + Math.sin(ang - Math.PI / 2) * headSize * 2.4).toFixed(2)}`} fill="none" stroke={bodyColor} strokeWidth="1.1" strokeLinecap="round" opacity="0.9" />
            )}
            {species.collar && (
              <path d={`M ${(pts[2].x + px * 1.0).toFixed(2)} ${(pts[2].y + py * 1.0).toFixed(2)} L ${(pts[2].x - px * 1.0).toFixed(2)} ${(pts[2].y - py * 1.0).toFixed(2)}`} stroke={species.collar} strokeWidth="1.0" strokeLinecap="round" />
            )}
            {/* head: broad back, pointed snout */}
            <path d={`M ${hx1.toFixed(2)} ${hy1.toFixed(2)} Q ${(hx + Math.cos(ang + Math.PI / 2) * headSize * 1.5).toFixed(2)} ${(hy + Math.sin(ang + Math.PI / 2) * headSize * 1.5).toFixed(2)} ${noseX.toFixed(2)} ${noseY.toFixed(2)} Q ${(hx + Math.cos(ang - Math.PI / 2) * headSize * 1.5).toFixed(2)} ${(hy + Math.sin(ang - Math.PI / 2) * headSize * 1.5).toFixed(2)} ${hx2.toFixed(2)} ${hy2.toFixed(2)} Z`} fill={bodyColor} stroke="#0F172A" strokeWidth="0.4" strokeLinejoin="round" />
            {species.horns && (
              <>
                <path d={`M ${(hx + Math.cos(ang + Math.PI / 2) * 1.0).toFixed(2)} ${(hy + Math.sin(ang + Math.PI / 2) * 1.0).toFixed(2)} l ${Math.cos(ang + Math.PI / 2) * 0.7} ${Math.sin(ang + Math.PI / 2) * 0.7}`} stroke={bodyColor} strokeWidth="0.45" strokeLinecap="round" />
                <path d={`M ${(hx + Math.cos(ang - Math.PI / 2) * 1.0).toFixed(2)} ${(hy + Math.sin(ang - Math.PI / 2) * 1.0).toFixed(2)} l ${Math.cos(ang - Math.PI / 2) * 0.7} ${Math.sin(ang - Math.PI / 2) * 0.7}`} stroke={bodyColor} strokeWidth="0.45" strokeLinecap="round" />
              </>
            )}
            <circle cx={hx + Math.cos(ang + Math.PI / 2) * 0.85} cy={hy + Math.sin(ang + Math.PI / 2) * 0.85} r={eyeR} fill="#0F172A" />
            <circle cx={hx + Math.cos(ang + Math.PI / 2) * 0.85} cy={hy + Math.sin(ang + Math.PI / 2) * 0.85} r={eyeR * 0.4} fill="#FFFDF7" />
            <circle cx={hx + Math.cos(ang - Math.PI / 2) * 0.85} cy={hy + Math.sin(ang - Math.PI / 2) * 0.85} r={eyeR} fill="#0F172A" />
            <circle cx={hx + Math.cos(ang - Math.PI / 2) * 0.85} cy={hy + Math.sin(ang - Math.PI / 2) * 0.85} r={eyeR * 0.4} fill="#FFFDF7" />
            {/* forked tongue, flicking in and out */}
            <path d={`M ${noseX.toFixed(2)} ${noseY.toFixed(2)} l ${Math.cos(ang) * 1.3} ${Math.sin(ang) * 1.3} m 0 0 l ${Math.cos(ang + 0.55) * 0.6} ${Math.sin(ang + 0.55) * 0.6} m ${-Math.cos(ang + 0.55) * 0.6} ${-Math.sin(ang + 0.55) * 0.6} l ${Math.cos(ang - 0.55) * 0.6} ${Math.sin(ang - 0.55) * 0.6}`} stroke="#EF4444" strokeWidth="0.3" fill="none" strokeLinecap="round">
              <animate attributeName="opacity" values="1;0.2;1" dur={`${1.6 + (Number(from) % 3) * 0.5}s`} begin={`${slitherDelay}s`} repeatCount="indefinite" />
            </path>
            {/* tapered tail tip (rattlesnake gets a rattle) */}
            <path d={`M ${pts[segs - 2].x.toFixed(2)} ${pts[segs - 2].y.toFixed(2)} L ${tail.x.toFixed(2)} ${tail.y.toFixed(2)}`} stroke={bodyColor} strokeWidth="0.9" strokeLinecap="round" />
            {species.rattle ? (
              <g>
                <circle cx={tail.x} cy={tail.y} r="0.5" fill={bodyColor} stroke="#0F172A" strokeWidth="0.22" />
                <circle cx={tail.x + px * 0.8} cy={tail.y + py * 0.8} r="0.32" fill={species.belly} stroke="#0F172A" strokeWidth="0.18" />
                <circle cx={tail.x + px * 1.4} cy={tail.y + py * 1.4} r="0.24" fill={species.belly} stroke="#0F172A" strokeWidth="0.14" />
              </g>
            ) : (
              <circle cx={tail.x} cy={tail.y} r="0.5" fill={bodyColor} stroke="#0F172A" strokeWidth="0.22" />
            )}
            </g>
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
        const isMe = meIdx === i;
        const r = isMe ? (isTurn ? 2.9 : 2.5) : isTurn ? 2.2 : 1.7;
        const tx = cx + offX;
        const ty = cy + offY;
        if (isMe) {
          // shiny five-pointed star for the current player — glows and pulses on every board
          const outer = r + 1.1;
          const inner = (r + 1.1) * 0.48;
          const pts = starPoints(tx, ty, 5, outer, inner);
          return (
            <g
              key={`p${i}`}
              data-testid={`board-token-${i}`}
              data-mine="true"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => { sfx.press(); }}
            >
              <circle cx={tx} cy={ty} r={outer + 1.6} fill="#FDE68A" opacity="0.45">
                <animate attributeName="r" values={`${outer + 1.0};${outer + 2.2};${outer + 1.0}`} dur="1.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.55;0.15;0.55" dur="1.6s" repeatCount="indefinite" />
              </circle>
              <circle cx={tx} cy={ty} r={outer + 0.7} fill="none" stroke="#FBBF24" strokeWidth="0.7" opacity="0.95">
                <animate attributeName="r" values={`${outer + 0.4};${outer + 1.2};${outer + 0.4}`} dur="1.6s" repeatCount="indefinite" />
              </circle>
              <path d={pts} fill="#FBBF24" stroke="#B45309" strokeWidth="0.5" opacity="0.98" />
              <path d={starPoints(tx, ty, 5, outer * 0.72, inner * 0.72)} fill={p.color} stroke="#0F172A" strokeWidth="0.3" opacity="0.9" />
              <text x={tx} y={ty + 1.2} fontSize={isTurn ? 3.4 : 3.1} textAnchor="middle">{p.avatar}</text>
              {p.shield && <circle cx={tx} cy={ty} r={outer + 0.6} fill="none" stroke="#38BDF8" strokeWidth="0.55" strokeDasharray="1.1 0.8" />}
            </g>
          );
        }
        return (
          <g key={`p${i}`} data-testid={`board-token-${i}`}>
            {isTurn && (
              <>
                <circle cx={tx} cy={ty} r={r + 0.9} fill="none" stroke="#FBBF24" strokeWidth="0.55" opacity="0.9">
                  <animate attributeName="r" values={`${r + 0.6};${r + 1.4};${r + 0.6}`} dur="1.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0.25;0.9" dur="1.2s" repeatCount="indefinite" />
                </circle>
                <circle cx={tx} cy={ty} r={r + 0.4} fill="#FBBF24" opacity="0.35" />
              </>
            )}
            <circle cx={tx} cy={ty} r={r} fill={p.color} stroke={isTurn ? "#B45309" : "#0F172A"} strokeWidth={isTurn ? 0.6 : 0.45} />
            <text x={tx} y={ty + 1.1} fontSize={isTurn ? 2.7 : 2.2} textAnchor="middle">{p.avatar}</text>
            {p.shield && <circle cx={tx} cy={ty} r={r + 0.6} fill="none" stroke="#38BDF8" strokeWidth="0.55" strokeDasharray="1.1 0.8" />}
          </g>
        );
      })}
    </svg>
  );
}
