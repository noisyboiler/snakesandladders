import { AnimatePresence, motion } from "framer-motion";
import { MYSTERY_META } from "../gameLogic";

export function MysteryModal({ event, onClose }) {
  const meta = event ? MYSTERY_META[event.type] : null;
  return (
    <AnimatePresence>
      {meta && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-testid="mystery-surprise-modal"
        >
          <motion.div
            className="mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-6xl mb-3">{meta.icon}</div>
            <div className="font-display font-bold text-2xl mb-1 on-bright">{meta.title}</div>
            <p className="font-semibold mb-5 on-bright-soft">{event.message || meta.body}</p>
            <button data-testid="mystery-close-button" onClick={onClose} className="toy-btn rounded-xl bg-amber-400 px-6 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white">
              Wow!
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const CONFETTI_COLORS = ["#FF4757", "#2ED573", "#1E90FF", "#FFA502", "#FBBF24", "#38BDF8"];

export function WinnerDialog({ winner, onPlayAgain, onHome, rematchLabel = "Play Again" }) {
  return (
    <AnimatePresence>
      {winner && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid="winner-celebration-dialog">
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 60 }).map((_, i) => (
              <span
                key={i}
                className="absolute w-2.5 h-4 rounded-sm"
                style={{
                  left: `${(i * 137) % 100}%`,
                  top: "-5%",
                  background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  animation: `confettiFall ${2.5 + (i % 5) * 0.4}s linear ${(i % 7) * 0.3}s infinite`,
                }}
              />
            ))}
          </div>
          <motion.div
            className="relative bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-md w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]"
            initial={{ scale: 0.6, rotate: -4 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <div className="text-7xl mb-3">🏆</div>
            <div className="font-display font-extrabold text-3xl mb-1">Golden Trophy!</div>
            <p className="font-semibold mb-1 on-bright">
              <span className="text-xl">{winner.avatar}</span> <strong>{winner.name}</strong> wins the game!
            </p>
            <p className="text-sm mb-6 on-bright-soft">Finished in {winner.rolls} rolls</p>
            <div className="flex gap-3 justify-center">
              <button data-testid="play-again-button" onClick={onPlayAgain} className="toy-btn rounded-xl bg-emerald-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                {rematchLabel}
              </button>
              <button data-testid="winner-home-button" onClick={onHome} className="toy-btn rounded-xl bg-white px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                Home
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
