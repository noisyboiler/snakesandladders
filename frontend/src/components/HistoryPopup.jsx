import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Scroll, Send } from "lucide-react";
import { sfx } from "../sounds";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const STARTERS = [
  "Where did Snakes and Ladders come from?",
  "What did the snakes and ladders teach?",
  "How old is the game?",
  "How did it reach England?",
];

export function HistoryPopup({ open, onClose }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asked, setAsked] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (q) => {
    const question = (q || "").trim();
    if (!question || loading) return;
    sfx.click();
    setLoading(true);
    setAsked(question);
    setAnswer("");
    try {
      const res = await fetch(`${API}/history-ai/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.answer) {
        setAnswer(d.answer);
      } else {
        setAnswer(d.detail || "The history helper is having a rest — try again soon!");
      }
    } catch {
      setAnswer("The history helper is having a rest — try again soon!");
    }
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          data-testid="history-popup"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            className="relative bg-white border-[3px] border-slate-900 rounded-3xl p-6 max-w-md w-full shadow-[0_8px_0_0_rgba(15,23,42,0.9)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button data-testid="history-popup-close" onClick={onClose} aria-label="Close history popup" className="toy-btn absolute -top-3 -right-3 w-9 h-9 rounded-full bg-rose-400 border-[3px] border-slate-900 flex items-center justify-center hover:bg-slate-900 hover:text-white">
              <X size={16} />
            </button>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-2xl border-[3px] border-slate-900 bg-amber-300 flex items-center justify-center"><Scroll size={22} /></div>
              <div>
                <div className="font-display font-extrabold text-xl on-bright">History of Snakes & Ladders</div>
                <div className="text-xs font-semibold on-bright-soft">Ask the friendly history guide anything about the game's past!</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {STARTERS.map((s, i) => (
                <button key={i} data-testid={`history-starter-${i}`} onClick={() => ask(s)} disabled={loading}
                  className="toy-btn rounded-lg bg-amber-100 border-2 border-slate-900 px-2.5 py-1 text-xs font-bold on-bright hover:bg-amber-300">
                  {s}
                </button>
              ))}
            </div>
            {(loading || answer) && (
              <div className="mb-3 bg-amber-50 border-[3px] border-slate-900 rounded-2xl p-4" data-testid="history-answer-box">
                <div className="text-xs font-bold uppercase tracking-widest on-bright-soft mb-1.5" data-testid="history-asked">You asked: {asked}</div>
                {loading ? (
                  <div className="flex items-center gap-2 font-display font-bold on-bright" data-testid="history-loading">
                    <span className="animate-bounce">🐍</span> Asking the history guide...
                  </div>
                ) : (
                  <p className="font-semibold text-sm on-bright leading-relaxed" data-testid="history-answer">{answer}</p>
                )}
              </div>
            )}
            <div className="flex gap-2">
              <input
                data-testid="history-question-input"
                value={question}
                onChange={(e) => setQuestion(e.target.value.slice(0, 200))}
                onKeyDown={(e) => { if (e.key === "Enter") ask(question); }}
                placeholder="Ask about the game's history..."
                className="flex-1 min-w-0 border-[3px] border-slate-900 rounded-xl px-3 py-2 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-amber-300"
              />
              <button data-testid="history-ask-button" onClick={() => ask(question)} disabled={loading || !question.trim()} className="toy-btn rounded-xl bg-emerald-400 px-4 py-2 font-display font-bold hover:bg-slate-900 hover:text-white shrink-0 flex items-center gap-1.5">
                <Send size={15} /> Ask
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
