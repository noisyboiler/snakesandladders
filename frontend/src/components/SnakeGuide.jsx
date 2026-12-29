import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SNAKE_SPECIES, readMetSnakes, ALL_SPECIES_COUNT } from "../gameLogic";
import { Header } from "./Chrome";
import { SnakePhoto } from "./SnakeFactCard";
import { BookOpen } from "lucide-react";

export default function SnakeGuide() {
  const [met, setMet] = useState([]);
  useEffect(() => { setMet(readMetSnakes()); }, []);
  const metSet = new Set(met);
  const totalMet = Object.values(SNAKE_SPECIES).flat().filter((s) => metSet.has(s.name)).length;

  return (
    <div className="min-h-screen bg-[#FFFDF7]" data-testid="snake-guide-page">
      <Header muted={true} onToggleMute={() => {}} dark={false} onToggleDark={() => {}} onProfile={() => { window.location.href = "/"; }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-6" data-testid="guide-back-link">← Back home</Link>
        <div className="flex items-center gap-3 mb-2">
          <BookOpen size={28} className="text-emerald-600" />
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl" data-testid="guide-title">Snake Field Guide</h1>
          <span className="ml-auto bg-emerald-100 border-[3px] border-slate-900 rounded-xl px-4 py-1.5 font-display font-bold" data-testid="guide-count">{totalMet} / {ALL_SPECIES_COUNT}</span>
        </div>
        <p className="font-semibold text-slate-500 mb-8">Every snake you meet in a game joins your guide. Slide down one to collect it — hover any snake on a board to see its name!</p>

        {Object.entries(SNAKE_SPECIES).map(([theme, list]) => (
          <div key={theme} className="mb-8" data-testid={`guide-theme-${theme}`}>
            <h2 className="font-display font-bold text-xl mb-3 capitalize">{theme === "default" ? "Classic" : theme}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {list.map((sp) => {
                const has = metSet.has(sp.name);
                return (
                  <div
                    key={sp.name}
                    data-testid={`guide-snake-${sp.name.replace(/\s+/g, "-").toLowerCase()}`}
                    className={`border-[3px] border-slate-900 rounded-2xl p-4 text-center transition-all ${has ? "bg-white shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" : "bg-slate-100 opacity-60"}`}
                  >
                    <div className={`flex justify-center ${has ? "" : "grayscale blur-[1.5px]"}`}>
                      <SnakePhoto species={sp} size={70} className="w-full h-28 object-cover rounded-xl border-[3px] border-slate-900" />
                    </div>
                    <div className="font-display font-bold text-sm mt-1">{has ? sp.name : "???"}</div>
                    <div className="text-[11px] font-semibold text-slate-500 mt-1 min-h-[2rem]">{has ? sp.fact : "Meet this snake in a game to learn its name!"}</div>
                    {has && <span className="inline-block mt-1.5 bg-emerald-100 border-2 border-emerald-600 text-emerald-700 text-[10px] font-bold uppercase tracking-widest rounded-lg px-2 py-0.5">Met!</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {totalMet >= ALL_SPECIES_COUNT && (
          <div className="bg-slate-900 text-amber-300 font-display font-bold rounded-2xl px-6 py-4 text-center" data-testid="guide-complete-banner">
            🐍👑 Snake Master! You met every species in the world!
          </div>
        )}
      </div>
    </div>
  );
}
