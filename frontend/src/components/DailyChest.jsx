import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { sfx } from "../sounds";
import { Star, Coins } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function DailyChest({ user, compact = false }) {
  const [status, setStatus] = useState(null);
  const [opening, setOpening] = useState(false);
  const [result, setResult] = useState(null);

  const load = () => {
    fetch(`${API}/rewards/status`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setStatus)
      .catch(() => setStatus(null));
  };

  useEffect(() => {
    if (user) load();
    else setStatus(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const claim = async () => {
    if (opening) return;
    setOpening(true);
    sfx.mystery();
    const res = await fetch(`${API}/rewards/claim`, { method: "POST", credentials: "include" }).catch(() => null);
    if (res && res.ok) {
      const d = await res.json();
      sfx.win();
      setResult(d);
      load();
      if (d.bonus) toast.success(d.bonus);
      if (d.snake_gift) toast.success(`🐍 Snake picture gift: ${d.snake_gift}! See it on your home page.`, { duration: 6000 });
      if (d.special_move) toast.success(`🎒 Special move saved: ${d.special_move_name}! Use it in a robot game or Pass & Play.`, { duration: 6000 });
    } else {
      toast.error("The chest is stuck! Try again.");
    }
    setOpening(false);
  };

  if (!user) return null;
  if (!status) return null;

  const streakDays = Math.min(status.streak, 7);

  return (
    <div className={`border-[3px] border-slate-900 rounded-3xl bg-gradient-to-b from-amber-50 to-amber-100 p-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] ${compact ? "" : "max-w-md"}`} data-testid="daily-chest-card">
      <div className="flex items-center gap-4">
        <button
          data-testid="daily-chest-button"
          onClick={status.claimed_today ? undefined : claim}
          disabled={status.claimed_today}
          className={`w-20 h-20 rounded-2xl border-[3px] border-slate-900 bg-amber-300 flex items-center justify-center text-4xl shrink-0 ${status.claimed_today ? "opacity-60" : "toy-btn hover:bg-amber-400"} ${opening ? "dice-shaking" : ""}`}
          aria-label="Open daily treasure chest"
        >
          {status.claimed_today ? "⭐" : "🎁"}
        </button>
        <div className="flex-1">
          <div className="font-display font-extrabold text-lg on-bright">
            {status.claimed_today ? "Treasure claimed today!" : "Daily Treasure Chest!"}
          </div>
          <div className="text-sm font-semibold on-bright-soft">
            {status.claimed_today ? "Come back tomorrow for more stars." : "Open it to win streak stars!"}
          </div>
          <div className="flex items-center gap-1 mt-2" data-testid="streak-stars-row">
            {Array.from({ length: 7 }).map((_, i) => (
              <Star key={i} size={18} className={i < streakDays ? "fill-amber-400 text-amber-500" : "text-slate-300"} />
            ))}
          </div>
          <div className="text-xs font-bold mt-1 on-bright-soft">
            {status.streak} day streak · {status.total_stars} ⭐ total
          </div>
          <div className="flex items-center gap-1.5 mt-1.5 font-display font-bold text-sm text-amber-600" data-testid="coin-balance">
            <Coins size={16} /> {status.coins || 0} coins · win games to earn more!
          </div>
          {(status.saved_moves || []).length > 0 && (
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap" data-testid="saved-moves-row">
              <span className="text-xs font-bold on-bright-soft">🎒 Saved moves:</span>
              {status.saved_moves.map((m, i) => (
                <span key={i} className="bg-violet-200 border-2 border-slate-900 rounded-full px-2 py-0.5 text-[11px] font-extrabold on-bright" data-testid={`saved-move-chip-${i}`}>
                  {m === "shield" ? "🛡️ Snake Shield" : m === "lucky" ? "🎁 Lucky Wind" : "🎲 Double Roll"}
                </span>
              ))}
              <span className="text-[10px] font-semibold on-bright-soft">use them in robot games & Pass & Play</span>
            </div>
          )}
        </div>
      </div>
      {result && (
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-4 bg-slate-900 text-amber-300 font-display font-bold rounded-2xl px-4 py-2.5 text-center" data-testid="daily-chest-result">
          {result.reward_type === "avatar" && <div className="text-xl mb-1">New avatar unlocked: {result.reward_value}!</div>}
          {result.reward_type === "decoration" && <div className="text-xl mb-1">New board decoration: {result.decoration_name}!</div>}
          {result.special_move && <div className="text-xl mb-1">🎒 Special move saved: {result.special_move_name}!</div>}
          +{result.stars} ⭐ streak stars! {result.bonus || ""}
        </motion.div>
      )}
    </div>
  );
}
