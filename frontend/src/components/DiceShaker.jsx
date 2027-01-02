import { useRef, useState, useEffect } from "react";
import { DiceFace } from "./DiceFace";
import { sfx } from "../sounds";

// one shared holder across all dice instances (full screen mounts two: main page + panel)
// so shake ticks can never double, overlap or loop from two dice at once
const sharedHold = { active: false };

export function DiceShaker({ canRoll, label, onRelease, externalFace, tumbling, onAfterRoll }) {
  const [holding, setHolding] = useState(false);
  const [power, setPower] = useState(0);
  const [face, setFace] = useState(1);
  const [rolled, setRolled] = useState(false);
  const raf = useRef(null);
  const tickRef = useRef(null);
  const rootRef = useRef(null);
  const isVisible = () => {
    // the dice hidden behind full screen must stay silent (esp. for spacebar)
    const el = rootRef.current;
    return el ? el.offsetParent !== null : true;
  };

  useEffect(() => {
    if (externalFace) {
      setFace(externalFace);
      setRolled(true);
      const t = setTimeout(() => setRolled(false), 550);
      return () => clearTimeout(t);
    }
  }, [externalFace]);

  const stopCharge = () => {
    // always silences the shake ticks and stops the power bar, whatever happens
    cancelAnimationFrame(raf.current);
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    sharedHold.active = false;
    setHolding(false);
    setPower(0);
  };

  const start = (e) => {
    if (!canRoll) return;
    // NOTE: no preventDefault here — on iOS, preventDefault inside a (passive) touchstart
    // is ignored and can break the tap. The button's touch-action CSS handles scrolling.
    if (sharedHold.active) return; // another dice instance owns the charge
    sharedHold.active = true;
    sharedHold.rolled = false;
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

  const rollOnce = () => {
    if (sharedHold.rolled) return; // pointerup raced the button's own mouseup — fire the roll exactly once
    sharedHold.rolled = true;
    onRelease();
    // rolling (esp. via spacebar) must never move the page — the game snaps back to the board
    if (onAfterRoll) onAfterRoll();
  };

  const end = () => {
    if (!holding) return;
    stopCharge();
    rollOnce();
  };

  useEffect(() => {
    const down = (e) => {
      if (e.code !== "Space" || e.repeat || !canRoll || holding) return;
      const tag = (e.target?.tagName || "").toUpperCase();
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (!isVisible()) return; // only the on-screen dice answers the spacebar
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

  // safety nets so ticks can never keep looping: pointer released anywhere,
  // page hidden, or the dice unmounted/hidden (e.g. leaving full screen mid-charge)
  useEffect(() => {
    const release = () => { if (holding) { stopCharge(); rollOnce(); } };
    const hide = () => { if (holding && document.hidden) stopCharge(); };
    const fsChange = () => { if (holding && !isVisible()) stopCharge(); };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    document.addEventListener("visibilitychange", hide);
    document.addEventListener("fullscreenchange", fsChange);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      document.removeEventListener("visibilitychange", hide);
      document.removeEventListener("fullscreenchange", fsChange);
    };
  }, [holding, canRoll]);

  useEffect(() => () => { stopCharge(); }, []);

  // Round 97: shake the phone to roll. Motion is asked for once (iPhones need a
  // gesture-granted permission), then a real shake fires the same roll as a tap.
  // Only on the player's own turn (canRoll), never on a bot's turn or while watching.
  const lastShake = useRef(0);
  const lastMag = useRef(null);
  const listenerRef = useRef(null);
  const [shakeAsk, setShakeAsk] = useState(false); // show the "Tap to enable shake" button (iPhone)
  const enableMotion = () => {
    if (listenerRef.current) return;
    listenerRef.current = (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a) return;
      const mag = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
      if (lastMag.current !== null && Math.abs(mag - lastMag.current) > 9) {
        const now = Date.now();
        if (canRoll && now - lastShake.current >= 1500) {
          lastShake.current = now;
          if (isVisible()) {
            sfx.rattleStop();
            sfx.shakeTick();
            sharedHold.rolled = false; // a shake is a fresh roll, never blocked by a prior tap's guard
            rollOnce();
          }
        } else if (canRoll) {
          sfx.rattleStart();
        }
      }
      lastMag.current = mag;
    };
    window.addEventListener("devicemotion", listenerRef.current);
    setShakeAsk(false);
  };
  const needsMotionPermission = typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function";
  // explicit tap handler — iOS requires requestPermission() inside a real user tap
  const requestShake = () => {
    try {
      DeviceMotionEvent.requestPermission().then((r) => {
        if (r === "granted") { try { sessionStorage.setItem("sl_shake_granted", "1"); } catch {} enableMotion(); }
        else setShakeAsk(false);
      }).catch(() => { enableMotion(); });
    } catch (e) { enableMotion(); }
  };
  useEffect(() => {
    let granted = false;
    try { granted = !!sessionStorage.getItem("sl_shake_granted"); } catch {}
    const isTouchDevice = typeof window !== "undefined" && (("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0);
    if (needsMotionPermission && !granted && isTouchDevice) {
      // iPhone: show a clear button — the only reliable way to get the permission prompt
      setShakeAsk(true);
      // some devices still deliver motion without prompting; enable if events arrive
      const auto = () => { enableMotion(); window.removeEventListener("devicemotion", auto); };
      window.addEventListener("devicemotion", auto);
      return () => window.removeEventListener("devicemotion", auto);
    }
    enableMotion(); // Android, already-granted iPhones, desktops with sensors
    return () => { if (listenerRef.current) { window.removeEventListener("devicemotion", listenerRef.current); listenerRef.current = null; } sfx.rattleStop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canRoll, holding]);

  return (
    <div ref={rootRef} className="flex flex-col items-center gap-4" data-testid="dice-shaker-container">
      <div className="dice-perspective">
        <button
          data-testid="dice-shaker-hold-button"
          onPointerDown={start}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
          disabled={!canRoll}
          style={{ touchAction: "none", WebkitTapHighlightColor: "transparent", userSelect: "none" }}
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
      {shakeAsk && (
        <button
          data-testid="enable-shake-button"
          onClick={requestShake}
          className="toy-btn rounded-2xl bg-emerald-400 px-6 py-3 font-display font-bold text-base border-[3px] border-slate-900 hover:bg-slate-900 hover:text-white"
        >
          🎲 Tap to enable shake!
        </button>
      )}
      <p className="text-sm font-semibold text-slate-600 text-center">Tap the dice to roll! On your phone, give it a shake too! <kbd className="bg-slate-900 text-amber-300 rounded-md px-2 py-0.5 text-xs font-mono-micro" data-testid="spacebar-hint">SPACE</kbd></p>
    </div>
  );
}
