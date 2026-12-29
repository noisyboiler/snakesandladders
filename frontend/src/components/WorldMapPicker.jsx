import { useMemo, useState } from "react";
import { X, Globe } from "lucide-react";
import { WorldMapArt } from "./WorldMapArt";

// Round 129: a world map of online players who are NOT in a game. Players sit by their
// chosen country flag (country level only — never a precise location). Players with no
// country go in a "Somewhere in the world" group beside the map. On small screens the map
// becomes a simple country list. Multi-select sends one group challenge.

// map positions (percent x,y on the 1000x500 WorldMapArt canvas) for country flags,
// placed on their true spots. Only flags in the COUNTRIES picker need positions.
const FLAG_POS = {
  "🇪🇬": [56, 46], "🇯🇵": [89, 36], "🇧🇷": [28, 70], "🇺🇸": [17, 38], "🇬🇧": [46, 21],
  "🇮🇳": [70, 56], "🇦🇺": [85, 82], "🇨🇦": [17, 20], "🇫🇷": [47, 27], "🇩🇪": [50, 22],
  "🇪🇸": [45, 31], "🇲🇽": [14, 50], "🇰🇷": [84, 38], "🇿🇦": [54, 82], "🇳🇴": [50, 13],
  "🇮🇹": [51, 29], "🇳🇬": [50, 58], "🇨🇳": [78, 40], "🇷🇺": [68, 18], "🇦🇷": [28, 86],
  "🇸🇦": [60, 48], "🇹🇷": [56, 34], "🇳🇱": [48, 20], "🇸🇪": [52, 14], "🇵🇱": [53, 21],
  "🇵🇹": [43, 31], "🇬🇷": [54, 32], "🇵🇰": [66, 46], "🇮🇩": [80, 66], "🇵🇭": [84, 52],
  "🇻🇳": [80, 52], "🇹🇭": [78, 54], "🇰🇪": [57, 64], "🇦🇪": [61, 49], "🇳🇿": [92, 88],
  "🇨🇱": [27, 84], "🇵🇪": [24, 70], "🇨🇴": [22, 60], "🇪🇨": [21, 64], "🇪🇺": [49, 25],
};

// spread several players of the same country around their flag so icons don't overlap
function spread(index, count) {
  if (count <= 1) return [0, 0];
  const angle = (index / count) * Math.PI * 2;
  const r = 6 + (index % 3) * 3;
  return [Math.cos(angle) * r, Math.sin(angle) * r];
}

export function WorldMapPicker({ onlineUsers = [], meKey, picked, onToggle, onStartPicked, onRandom, onNewFriend, onClose, theme }) {
  // free players only (not in a game), excluding me
  const free = useMemo(() => onlineUsers.filter((u) => u.key !== meKey && !u.busy), [onlineUsers, meKey]);
  const withCountry = free.filter((u) => { const c = String(u.country || "").trim(); return c && c !== "🌍" && FLAG_POS[c]; });
  const somewhere = free.filter((u) => { const c = String(u.country || "").trim(); return !c || c === "🌍" || !FLAG_POS[c]; });
  // group mappable players by country flag
  const byCountry = useMemo(() => {
    const m = {};
    withCountry.forEach((u) => { (m[u.country] = m[u.country] || []).push(u); });
    return m;
  }, [withCountry]);

  const icon = (u, i, count, testid) => {
    const isPicked = picked.includes(u.key);
    return (
      <button
        key={u.key || i}
        data-testid={testid}
        onClick={() => onToggle(u.key)}
        aria-label={`Pick ${u.name}`}
        title={u.name}
        className={`flex flex-col items-center gap-0.5 rounded-xl border-2 px-1.5 py-1 bg-white shadow-sm transition-transform hover:scale-110 ${isPicked ? "border-emerald-500 ring-2 ring-emerald-300" : "border-slate-900/20"}`}
      >
        <span className="text-xl leading-none">{String(u.avatar || "🦊").startsWith("http") ? "🧭" : u.avatar}</span>
        <span className="text-[9px] font-bold text-slate-700 max-w-[56px] truncate">{u.name}</span>
        {isPicked && <span className="text-[9px] font-extrabold text-emerald-600 leading-none">✓</span>}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-slate-900/60" data-testid="world-map-overlay" onClick={onClose}>
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl border-[3px] border-slate-900 bg-[#FFFDF7] p-4 sm:p-6 shadow-[0_10px_0_0_rgba(15,23,42,0.9)]" onClick={(e) => e.stopPropagation()}>
        <button data-testid="world-map-close" onClick={onClose} aria-label="Close" className="absolute top-3 right-3 w-9 h-9 rounded-xl border-2 border-slate-900 bg-white flex items-center justify-center hover:bg-rose-500 hover:text-white z-10">
          <X size={18} />
        </button>
        <div className="font-display font-extrabold text-xl sm:text-2xl mb-1">🌍 Pick your rivals on the world map</div>
        <p className="text-sm font-semibold text-slate-600 mb-4">Tap one or more free explorers, then challenge them all at once. Playing {theme ? `on ${theme}` : "a surprise world"}!</p>

        {free.length === 0 ? (
          <p className="font-semibold text-slate-500 text-sm py-6 text-center" data-testid="world-map-empty">No free explorers online right now — try a random match below!</p>
        ) : (
          <>
            {/* the real world map (hidden on very small screens, where the list below is used) */}
            <div className="hidden sm:block relative w-full rounded-2xl border-2 border-slate-900/20 overflow-hidden mb-4" style={{ aspectRatio: "2/1" }} data-testid="world-map-canvas">
              <WorldMapArt className="absolute inset-0 w-full h-full" />
              {Object.entries(byCountry).map(([flag, players]) => {
                const [fx, fy] = FLAG_POS[flag] || [50, 50];
                return (
                  <div key={flag} className="absolute" style={{ left: `${fx}%`, top: `${fy}%`, transform: "translate(-50%,-50%)" }}>
                    <div className="flex flex-wrap justify-center gap-1 max-w-[160px]">
                      {players.map((u, i) => icon(u, i, players.length, `map-player-${u.key}`))}
                    </div>
                  </div>
                );
              })}
              {somewhere.length > 0 && (
                <div className="absolute bottom-2 left-2 right-2 rounded-xl border-2 border-dashed border-slate-900/30 bg-white/85 dark:bg-slate-800/85 px-2 py-1.5">
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-300 mb-1">Somewhere in the world 🌍</div>
                  <div className="flex flex-wrap gap-1">{somewhere.map((u, i) => icon(u, i, somewhere.length, `map-player-${u.key}`))}</div>
                </div>
              )}
            </div>

            {/* country list (small screens + accessible fallback) */}
            <div className="sm:hidden mb-4" data-testid="world-map-list">
              {Object.entries(byCountry).map(([flag, players]) => (
                <div key={flag} className="mb-3">
                  <div className="text-xs font-bold text-slate-500 mb-1">{flag} {players.length} explorer{players.length === 1 ? "" : "s"}</div>
                  <div className="flex flex-wrap gap-1.5">{players.map((u, i) => icon(u, i, players.length, `map-list-player-${u.key}`))}</div>
                </div>
              ))}
              {somewhere.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-slate-500 mb-1">🌍 Somewhere in the world</div>
                  <div className="flex flex-wrap gap-1.5">{somewhere.map((u, i) => icon(u, i, somewhere.length, `map-list-player-${u.key}`))}</div>
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex flex-col gap-2">
          {picked.length > 0 && (
            <button data-testid="world-map-challenge-button" onClick={onStartPicked} className="toy-btn w-full bg-slate-900 text-amber-300 px-6 py-3.5 font-display font-extrabold text-lg hover:bg-emerald-500 hover:text-white">
              ⚔️ Challenge {picked.length} explorer{picked.length === 1 ? "" : "s"}!
            </button>
          )}
          <div className="flex flex-wrap gap-2">
            <button data-testid="world-map-random-button" onClick={onRandom} className="toy-btn flex-1 rounded-2xl bg-emerald-400 px-5 py-3 font-display font-bold hover:bg-slate-900 hover:text-white flex items-center justify-center gap-2">
              <Globe size={18} /> Random World Match
            </button>
            {onNewFriend && (
              <button data-testid="world-map-newfriend-button" onClick={onNewFriend} className="toy-btn rounded-2xl bg-violet-400 px-5 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                🌍 New Friend Match
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
