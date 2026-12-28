import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sfx } from "../sounds";

// Round 105: a grumpy-funny cartoon goblin who pops up now and then with a cheeky
// challenge. Never mid-game, never too often. Accept starts a robot game vs the Goblin;
// beating him counts "Goblins slain" (bragging rights — no coins, no badge).
const LINES = [
  "Grr! You look like a SLOW roller. Prove me wrong!",
  "Oy! Nobody climbs MY ladders and gets away with it!",
  "Bah! I bet you can't beat a grumpy goblin. Scared?",
  "Hmph! Think you're good at snakes? I invented tripping!",
];

export function Goblin({ onAccept, disabled }) {
  const [show, setShow] = useState(false);
  const [line] = useState(() => LINES[Math.floor(Math.random() * LINES.length)]);

  useEffect(() => {
    if (disabled) return;
    // Round 114: Grumple pops up rarely, as a surprise every few visits — roughly 1 in
    // 3–4 visits, and never twice in a row on back-to-back visits.
    if (sessionStorage.getItem("sl_goblin_shown")) return; // once per visit at most
    let count = 0;
    let lastShown = -10;
    try {
      count = parseInt(localStorage.getItem("sl_goblin_visits") || "0", 10);
      lastShown = parseInt(localStorage.getItem("sl_goblin_last_shown") || "-10", 10);
    } catch (e) {}
    const thisVisit = count + 1;
    try { localStorage.setItem("sl_goblin_visits", String(thisVisit)); } catch (e) {}
    const backToBack = thisVisit - lastShown <= 1;
    const showThisVisit = !backToBack && Math.random() < 0.3; // ~1 in 3–4, never back-to-back
    if (!showThisVisit) return;
    const t = setTimeout(() => {
      sessionStorage.setItem("sl_goblin_shown", "1");
      try { localStorage.setItem("sl_goblin_last_shown", String(thisVisit)); } catch (e) {}
      setShow(true);
      sfx.mystery();
    }, 15000 + Math.random() * 20000);
    return () => clearTimeout(t);
  }, [disabled]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 220, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 220, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="fixed bottom-4 left-4 z-50 max-w-xs"
          data-testid="goblin-popup"
        >
          <div className="border-[3px] border-slate-900 rounded-3xl bg-emerald-200 p-4 shadow-[0_6px_0_0_rgba(15,23,42,0.9)]">
            <div className="flex items-start gap-3">
              <motion.div
                animate={{ rotate: [0, -4, 4, 0] }}
                transition={{ repeat: Infinity, duration: 2.2 }}
                className="text-5xl shrink-0 select-none"
                aria-hidden
              >
                👺
              </motion.div>
              <div className="min-w-0">
                <div className="font-display font-extrabold text-sm text-slate-900">Grumple the Goblin</div>
                <p className="font-semibold text-xs text-slate-700 mt-0.5" data-testid="goblin-line">{line}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button
                data-testid="goblin-accept-button"
                onClick={() => { sfx.go(); setShow(false); onAccept(); }}
                className="toy-btn flex-1 rounded-xl bg-rose-400 px-3 py-2 font-display font-bold text-sm hover:bg-slate-900 hover:text-white"
              >
                ⚔️ Fight me!
              </button>
              <button
                data-testid="goblin-dismiss-button"
                onClick={() => { sfx.click(); setShow(false); }}
                className="toy-btn rounded-xl bg-white px-3 py-2 font-display font-bold text-sm hover:bg-slate-900 hover:text-white"
              >
                Shoo!
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
