import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Round 70: friendly preset messages to known friends only (Safe Chat rule — no free
// typing). The Parent Controls phrases switch turns messaging off.
export function MessagesPanel({ user, onClose, onUnread }) {
  const [friends, setFriends] = useState([]);
  const [phrases, setPhrases] = useState([]);
  const [messages, setMessages] = useState([]);
  const [target, setTarget] = useState(null);
  const [sending, setSending] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const load = useCallback(() => {
    fetch(`${API}/friends/known`, { credentials: "include" }).then((r) => r.json()).then((d) => setFriends(d.friends || [])).catch(() => {});
    fetch(`${API}/messages/phrases`, { credentials: "include" }).then((r) => (r.ok ? r.json() : null)).then((d) => d && setPhrases(d.phrases || [])).catch(() => {});
    fetch(`${API}/messages`, { credentials: "include" }).then((r) => r.json()).then((d) => { setMessages(d.messages || []); onUnread && onUnread(d.unread || 0); }).catch(() => {});
  }, [onUnread]);

  useEffect(() => {
    load();
    fetch(`${API}/messages/read`, { method: "POST", credentials: "include" }).catch(() => {});
    const t = setTimeout(() => onUnread && onUnread(0), 800);
    return () => clearTimeout(t);
  }, [load, onUnread]);

  const send = async (text) => {
    if (!target) { toast.error("Pick a friend first!"); return; }
    setSending(true);
    setBlocked(false);
    const res = await fetch(`${API}/messages/send`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: target.user_id, text }),
    }).catch(() => null);
    setSending(false);
    if (res && res.ok) {
      toast.success(`Sent to ${target.name}!`);
    } else if (res && res.status === 403) {
      const d = await res.json().catch(() => ({}));
      if ((d.detail || "").includes("Parent Controls")) setBlocked(true);
      toast.error(d.detail || "You can only message friends!");
    } else {
      toast.error("Couldn't send — try again!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" data-testid="messages-panel" onClick={onClose}>
      <div className="w-full max-w-md border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-extrabold text-xl">💬 Friendly messages</h3>
          <button data-testid="messages-close-button" onClick={onClose} className="toy-btn rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-sm hover:bg-slate-900 hover:text-white">✕</button>
        </div>

        {blocked && (
          <div className="mb-3 rounded-xl border-2 border-amber-400 bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900" data-testid="messages-blocked-note">
            Messaging is turned off in Parent Controls.
          </div>
        )}

        <div className="mb-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Pick a friend</div>
          {friends.length === 0 ? (
            <p className="font-semibold text-slate-500 text-xs" data-testid="messages-no-friends">No friends yet — add one with a friend code or play a game together first!</p>
          ) : (
            <div className="flex flex-wrap gap-1.5" data-testid="messages-friends">
              {friends.map((f) => (
                <button key={f.user_id} data-testid={`messages-friend-${f.user_id}`} onClick={() => setTarget(f)} className={`flex items-center gap-1.5 border-2 rounded-xl px-2.5 py-1.5 font-display font-bold text-xs ${target?.user_id === f.user_id ? "border-slate-900 bg-emerald-100" : "border-slate-900/20 bg-slate-50 hover:bg-emerald-50"}`}>
                  <span>{f.avatar}</span> {f.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mb-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Choose a friendly message</div>
          <div className="flex flex-wrap gap-1.5" data-testid="messages-phrases">
            {phrases.map((p) => (
              <button key={p} data-testid={`messages-phrase-${p}`} onClick={() => send(p)} disabled={sending || !target} className="toy-btn rounded-xl bg-amber-200 border-2 border-slate-900 px-2.5 py-1.5 font-display font-bold text-xs hover:bg-slate-900 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed">
                {p}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] font-semibold text-slate-400">Only friendly preset messages — no typing, to keep everyone safe. 🛡️</p>
        </div>

        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Your messages</div>
          {messages.length === 0 ? (
            <p className="font-semibold text-slate-500 text-xs">No messages yet.</p>
          ) : (
            <div className="space-y-1.5 max-h-[180px] overflow-y-auto" data-testid="messages-list">
              {messages.map((m) => (
                <div key={m.id} className="flex items-center gap-2 border-2 border-slate-900/15 rounded-xl px-3 py-2 bg-slate-50">
                  <span className="text-lg">{m.from_avatar}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-xs truncate">{m.from_name}</div>
                    <div className="text-xs font-semibold text-slate-600">{m.text}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
