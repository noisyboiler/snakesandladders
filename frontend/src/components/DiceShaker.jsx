import { useRef, useState, useEffect } from "react";
import { DiceFace } from "./DiceFace";
import { sfx } from "../sounds";

export function DiceShaker({ canRoll, label, onRelease, externalFace, tumbling, onAfterRoll }) {
  const [holding, setHolding] = useState(false);
  const [power, setPower] = useState(0);
  const [face, setFace] = useState(1);
  const [rolled, setRolled] = useState(false);
  const raf = useRef(null);
  const tickRef = useRef(null);

  useEffect(() => {
    if (externalFace) {
      setFace(externalFace);
      setRolled(true);
      const t = setTimeout(() => setRolled(false), 550);
      return () => clearTimeout(t);
    }
  }, [externalFace]);

  const start = (e) => {
    if (!canRoll) return;
    e.preventDefault();
    setHolding(true);
    const t0 = performance.now();
    tickRef.current = setInterval(() => sfx.shakeTick(), 90);
    const step = (now) => {
      const p = Math.min(100, ((now - t0) / 1500) * 100);
      setPower(p);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const end = () => {
    if (!holding) return;
    setHolding(false);
    cancelAnimationFrame(raf.current);
    clearInterval(tickRef.current);
    setPower(0);
    onRelease();
    // rolling (esp. via spacebar) must never move the page — the game snaps back to the board
    if (onAfterRoll) onAfterRoll();
  };

  useEffect(() => {
    const down = (e) => {
      if (e.code !== "Space" || e.repeat || !canRoll || holding) return;
      const tag = (e.target?.tagName || "").toUpperCase();
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      e.preventDefault();
      start(e);
    };
    const up = (e) => {
      if (e.code !== "Space") return;
      end();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [canRoll, holding]);

  useEffect(() => () => { cancelAnimationFrame(raf.current); clearInterval(tickRef.current); }, []);

  return (
    <div className="flex flex-col items-center gap-4" data-testid="dice-shaker-container">
      <div className="dice-perspective">
        <button
          data-testid="dice-shaker-hold-button"
          onMouseDown={start}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={start}
          onTouchEnd={end}
          disabled={!canRoll}
          className={`rounded-3xl ${holding ? "dice-shaking" : ""} ${tumbling ? "dice-tumbling" : ""} ${rolled ? "dice-roll-land" : ""} ${canRoll ? "cursor-pointer" : "cursor-not-allowed opacity-70"}`}
          aria-label={label}
        >
          <DiceFace value={face} size={132} />
        </button>
      </div>
      <div className="w-full max-w-52">
        <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
          <span>Roll Force</span>
          <span>{Math.round(power)}%</span>
        </div>
        <div className="h-4 rounded-full border-[3px] border-slate-900 bg-white overflow-hidden" data-testid="dice-power-meter">
          <div className="h-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 transition-none" style={{ width: `${power}%` }} />
        </div>
      </div>
      <p className="text-sm font-semibold text-slate-600 text-center">Hold the dice (or the spacebar), charge it, release! <kbd className="bg-slate-900 text-amber-300 rounded-md px-2 py-0.5 text-xs font-mono-micro" data-testid="spacebar-hint">SPACE</kbd></p>
    </div>
  );
}
