import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MYSTERY_META } from "../gameLogic";
import { toast } from "sonner";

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

const MEDALS = ["🥇", "🥈", "🥉"];

// Draws the shareable summary card onto a canvas and returns a data URL
function drawSummaryCard(winner, players, themeName) {
  const W = 800;
  const sorted = [...players].sort((a, b) => b.pos - a.pos).slice(0, 6);
  const rowH = 74;
  const H = 330 + sorted.length * rowH + 105;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  // backdrop
  x.fillStyle = "#FFFDF7";
  x.fillRect(0, 0, W, H);
  // header band
  x.fillStyle = "#0F172A";
  roundRect(x, 20, 20, W - 40, 200, 28);
  x.fill();
  x.textAlign = "center";
  x.font = "80px serif";
  x.fillText("🏆", W / 2, 105);
  x.fillStyle = "#FBBF24";
  x.font = "bold 44px sans-serif";
  x.fillText(`${winner.name} wins!`, W / 2, 165);
  x.fillStyle = "#FDE68A";
  x.font = "bold 24px sans-serif";
  x.fillText(`${themeName} · finished in ${winner.rolls} rolls`, W / 2, 200);
  // rows
  let y = 250;
  sorted.forEach((p, i) => {
    const isWin = p.name === winner.name;
    x.fillStyle = isWin ? "#FCD34D" : "#FFFFFF";
    roundRect(x, 40, y, W - 80, rowH - 14, 16);
    x.fill();
    x.lineWidth = 4;
    x.strokeStyle = "#0F172A";
    x.stroke();
    x.textAlign = "left";
    x.font = "32px serif";
    x.fillText(MEDALS[i] || `${i + 1}.`, 60, y + 42);
    x.font = "30px serif";
    x.fillText(p.avatar || "🦊", 118, y + 42);
    x.fillStyle = "#0F172A";
    x.font = "bold 26px sans-serif";
    x.fillText(String(p.name).slice(0, 22), 165, y + 40);
    x.textAlign = "right";
    x.fillStyle = "#475569";
    x.font = "bold 20px monospace";
    x.fillText(`cell ${p.pos}`, W - 210, y + 40);
    x.fillText(`${p.rolls ?? 0} rolls`, W - 70, y + 40);
    y += rowH;
  });
  // footer: website address strip so viewers can come and play
  x.fillStyle = "#FBBF24";
  roundRect(x, 40, H - 78, W - 80, 52, 14);
  x.fill();
  x.lineWidth = 4;
  x.strokeStyle = "#0F172A";
  x.stroke();
  x.textAlign = "center";
  x.fillStyle = "#0F172A";
  x.font = "bold 26px sans-serif";
  x.fillText("🎲 Come and play free at snakesandladders.world", W / 2, H - 43);
  return c.toDataURL("image/png");
}

function roundRect(x, px, py, w, h, r) {
  x.beginPath();
  x.moveTo(px + r, py);
  x.arcTo(px + w, py, px + w, py + h, r);
  x.arcTo(px + w, py + h, px, py + h, r);
  x.arcTo(px, py + h, px, py, r);
  x.arcTo(px, py, px + w, py, r);
  x.closePath();
}

export function CoinCelebration({ milestone, coins, onClose }) {
  return (
    <AnimatePresence>
      {milestone && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="coin-milestone-modal" onClick={onClose}>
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
            className="relative bg-white border-[3px] border-slate-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]"
            initial={{ scale: 0.6, rotate: -4 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-7xl mb-3">🪙</div>
            <div className="font-display font-extrabold text-3xl mb-1" data-testid="coin-milestone-title">{milestone} Coins!</div>
            <p className="font-semibold mb-1 on-bright">Amazing saving, explorer!</p>
            <p className="text-sm mb-5 on-bright-soft" data-testid="coin-milestone-sub">
              {milestone >= 200 ? "The 👑 Crown, 🏆 Trophy and 💎 Diamond avatars are all in reach!" : milestone >= 100 ? "You can afford the 👑 Crown avatar now!" : "Fancy avatars like 🦕 and 🪩 are nearly yours!"}
            </p>
            <button data-testid="coin-milestone-close" onClick={onClose} className="toy-btn rounded-xl bg-amber-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
              Keep playing!
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function WinnerDialog({ winner, players, themeName, onPlayAgain, onHome, rematchLabel = "Play Again", coinsWon = 0 }) {
  const [sharing, setSharing] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const makeCard = () => drawSummaryCard(winner, players, themeName || "Snakes & Ladders");

  const shareSummary = async () => {
    if (!winner || !players) return;
    setSharing(true);
    try {
      const dataUrl = makeCard();
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "snakes-ladders-summary.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Snakes & Ladders game summary" });
        toast.success("Summary picture shared!");
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = "snakes-ladders-summary.png";
        a.click();
        toast.success("Summary picture saved — share it with family!");
      }
    } catch (e) {
      if (e?.name !== "AbortError") toast.error("Could not make the picture right now");
    }
    setSharing(false);
  };

  const downloadSummary = () => {
    if (!winner || !players) return;
    setDownloading(true);
    try {
      const a = document.createElement("a");
      a.href = makeCard();
      a.download = "snakes-ladders-summary.png";
      a.click();
      toast.success("Picture downloaded! Find it in your Downloads folder.");
    } catch {
      toast.error("Could not download the picture right now");
    }
    setDownloading(false);
  };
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
            <p className="text-sm mb-4 on-bright-soft">Finished in {winner.rolls} rolls</p>
            {coinsWon > 0 && (
              <div className="mx-auto mb-4 w-fit flex items-center gap-2 bg-amber-300 border-[3px] border-slate-900 rounded-full px-4 py-1.5 font-display font-bold on-bright" data-testid="coins-won-badge">
                🪙 +{coinsWon} coins won!
              </div>
            )}
            {players && players.length > 1 && (
              <div className="mb-6 border-[3px] border-slate-900 rounded-2xl bg-amber-50 p-4 text-left" data-testid="game-summary">
                <div className="font-display font-bold text-sm mb-2.5 text-center">📋 Game Summary</div>
                <div className="space-y-1.5">
                  {[...players]
                    .sort((a, b) => b.pos - a.pos)
                    .map((p, i) => (
                      <div key={i} className={`flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-sm font-bold ${p.name === winner.name ? "border-slate-900 bg-amber-300" : "border-slate-900/15 bg-white"}`} data-testid={`summary-row-${i}`}>
                        <span className="w-6 text-center">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}</span>
                        <span>{p.avatar}</span>
                        <span className="flex-1 truncate">{p.name}</span>
                        <span>{p.country}</span>
                        <span className="font-mono-micro text-xs text-slate-500">cell {p.pos}</span>
                        <span className="font-mono-micro text-xs text-slate-500">{p.rolls ?? 0} rolls</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
            <div className="flex gap-3 justify-center flex-wrap">
              <button data-testid="play-again-button" onClick={onPlayAgain} className="toy-btn rounded-xl bg-emerald-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                {rematchLabel}
              </button>
              <button data-testid="share-summary-button" onClick={shareSummary} disabled={sharing} className="toy-btn rounded-xl bg-sky-300 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                {sharing ? "Making picture..." : "📸 Share Picture"}
              </button>
              <button data-testid="download-picture-button" onClick={downloadSummary} disabled={downloading} className="toy-btn rounded-xl bg-violet-300 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
                {downloading ? "Saving..." : "⬇️ Download Picture"}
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
