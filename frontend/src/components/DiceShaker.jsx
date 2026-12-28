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
    e.preventDefault();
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
  useEffect(() => {
    let listener = null;
    const fireShakeRoll = () => {
      if (!canRoll) return;
      const now = Date.now();
      if (now - lastShake.current < 1500) return; // one roll per shake, never a flurry
      lastShake.current = now;
      if (!isVisible()) return;
      sfx.rattleStop(); // the roll ends the rattle — never loops
      sfx.shakeTick();
      rollOnce();
    };
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a) return;
      const mag = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
      if (lastMag.current !== null && Math.abs(mag - lastMag.current) > 9) {
        if (canRoll) sfx.rattleStart(); // Round 101: rattle while shaking, stops on the roll
        fireShakeRoll();
      }
      lastMag.current = mag;
    };
    const enable = () => {
      if (listener) return;
      listener = onMotion;
      window.addEventListener("devicemotion", listener);
    };
    const needsPermission = typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function";
    // On devices that need it (iPhones) motion events never arrive until granted — so we
    // ask permission from the first real tap, once per session, in a friendly way.
    // On everything else we enable right away.
    const firstTap = () => {
      window.removeEventListener("pointerdown", firstTap);
      if (listener) return;
      if (needsPermission && !sessionStorage.getItem("sl_shake_granted")) {
        sessionStorage.setItem("sl_shake_asked", "1");
        try {
          DeviceMotionEvent.requestPermission().then((r) => {
            if (r === "granted") { sessionStorage.setItem("sl_shake_granted", "1"); enable(); }
          }).catch(() => enable());
        } catch (e) { enable(); }
      } else {
        enable();
      }
    };
    if (needsPermission && !sessionStorage.getItem("sl_shake_granted")) {
      window.addEventListener("pointerdown", firstTap);
      // also: if motion events DO arrive (some desktops report the API but still deliver), just enable
      const auto = () => { enable(); window.removeEventListener("devicemotion", auto); };
      window.addEventListener("devicemotion", auto);
    } else {
      enable(); // Android, already-granted iPhones, desktops with sensors
    }
    return () => { if (listener) window.removeEventListener("devicemotion", listener); sfx.rattleStop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canRoll, holding]);

  return (
    <div ref={rootRef} className="flex flex-col items-center gap-4" data-testid="dice-shaker-container">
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
      <p className="text-sm font-semibold text-slate-600 text-center">Hold the dice (or the spacebar), charge it, release! On your phone, just give it a shake! <kbd className="bg-slate-900 text-amber-300 rounded-md px-2 py-0.5 text-xs font-mono-micro" data-testid="spacebar-hint">SPACE</kbd></p>
    </div>
  );
}
