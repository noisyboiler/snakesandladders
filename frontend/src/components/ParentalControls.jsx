import { useEffect, useState } from "react";
import { toast } from "sonner";
import { sfx } from "../sounds";
import { ShieldCheck } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function ParentalControls() {
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/settings/parental`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setEnabled(d.chat_enabled); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggle = async () => {
    const next = !enabled;
    setEnabled(next);
    sfx.click();
    try { localStorage.setItem("slw-chat-enabled", next ? "1" : "0"); } catch (e) {}
    const res = await fetch(`${API}/settings/parental`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ chat_enabled: next }),
    }).catch(() => null);
    if (res && res.ok) {
      toast.success(next ? "Friendly phrases turned ON" : "Friendly phrases turned OFF");
    } else {
      setEnabled(!next);
      toast.error("Could not save. Try again!");
    }
  };

  return (
    <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8" data-testid="parental-controls-card">
      <div className="flex items-center gap-3 mb-2">
        <ShieldCheck size={24} className="text-emerald-600" />
        <h3 className="font-display font-bold text-xl">Parent Controls</h3>
      </div>
      <p className="text-sm font-semibold text-slate-600 mb-4">
        Online games include preset friendly phrases (like "Good luck!"). No free typing ever — kids can only send these safe phrases. Parents can turn them off completely here.
      </p>
      <div className="flex items-center justify-between gap-4 bg-slate-50 border-[3px] border-slate-900 rounded-2xl px-5 py-4">
        <div>
          <div className="font-display font-bold">Friendly phrases in online games</div>
          <div className="text-xs font-semibold text-slate-500">{enabled ? "ON — child can send preset phrases" : "OFF — no phrases shown or sent"}</div>
        </div>
        <button
          data-testid="parental-chat-toggle"
          onClick={toggle}
          disabled={loading}
          className={`toy-btn rounded-xl px-5 py-2.5 font-display font-bold ${enabled ? "bg-emerald-400 hover:bg-slate-900 hover:text-white" : "bg-slate-200 hover:bg-slate-900 hover:text-white"}`}
          aria-pressed={enabled}
        >
          {enabled ? "ON" : "OFF"}
        </button>
      </div>
    </div>
  );
}
