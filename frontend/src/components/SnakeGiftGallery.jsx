import { useEffect, useState } from "react";
import { SNAKE_FACTS_EXTRA, THEMES } from "../gameLogic";
import { SnakeIllustration, SnakePhoto } from "./SnakeFactCard";
import { sfx } from "../sounds";
import { toast } from "sonner";
import { Gift, Trash2, MapPin, Sparkles, Globe } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const GIFT_PHRASES = ["Good luck! 🍀", "Great roll! 🎲", "Watch out for snakes! 🐍", "Yay, a ladder! 🪜", "Good game! 🏆", "Let's play again! 🔁", "Hello! 👋"];

export function SnakeGiftGallery({ user }) {
  const [gifts, setGifts] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    if (!user) { setGifts(null); return; }
    fetch(`${API}/gifts`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setGifts(d?.gifts || []))
      .catch(() => setGifts([]));
  };

  useEffect(load, [user]);

  const remove = async (id) => {
    setDeleting(id);
    sfx.click();
    const res = await fetch(`${API}/gifts/${id}`, { method: "DELETE", credentials: "include" }).catch(() => null);
    setDeleting(null);
    if (res && res.ok) {
      toast.success("Picture removed from your wall");
      load();
    } else {
      toast.error("Could not remove that picture");
    }
  };

  const [sending, setSending] = useState(null); // gift being sent {id, species}
  const [friendName, setFriendName] = useState("");
  const [phrase, setPhrase] = useState(""); // preset friendly phrase only — no free typing
  const [phrasesOn, setPhrasesOn] = useState(true);
  const [busy, setBusy] = useState(false);

  const [knownFriends, setKnownFriends] = useState([]);

  useEffect(() => {
    fetch(`${API}/settings/parental`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setPhrasesOn(d.chat_enabled !== false); })
      .catch(() => {});
    fetch(`${API}/friends/known`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setKnownFriends(d?.friends || []))
      .catch(() => {});
  }, []);

  const sendToFriend = async () => {
    if (!friendName.trim()) { toast.error("Type your friend's player name!"); return; }
    setBusy(true);
    sfx.go();
    const res = await fetch(`${API}/gifts/snake`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ species: sending.species, to: friendName.trim(), note: phrasesOn ? phrase : "" }),
    }).catch(() => null);
    setBusy(false);
    if (res && res.ok) {
      const d = await res.json().catch(() => ({}));
      toast.success(`🎁 ${sending.species} sent to ${d.to_name || friendName}! It'll appear on their wall.`);
      setSending(null);
      setFriendName("");
      setPhrase("");
    } else {
      const err = res ? await res.json().catch(() => ({})) : {};
      toast.error(err.detail || "Could not send that gift — check the name!");
    }
  };

  if (!user || gifts === null || gifts.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10" data-testid="snake-gift-wall">
      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
        <div className="flex items-center gap-3 mb-1">
          <Gift size={22} className="text-emerald-600" />
          <h3 className="font-display font-bold text-xl">Your Snake Picture Wall</h3>
          <span className="ml-auto text-sm font-bold text-slate-500" data-testid="gift-count">{gifts.length} picture{gifts.length === 1 ? "" : "s"}</span>
        </div>
        <p className="text-sm font-semibold text-slate-500 mb-5">Snake pictures you've won, found in treasure chests, or been sent by friends — with a little learning on each one!</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gifts.map((g, i) => {
            const extras = SNAKE_FACTS_EXTRA[g.species] || [];
            const themeName = THEMES[g.world?.toLowerCase()]?.name || g.world;
            return (
              <div key={g.id} className="border-[3px] border-slate-900 rounded-2xl bg-amber-50 p-4 relative shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid={`gift-card-${i}`}>
                <button
                  data-testid={`gift-delete-${i}`}
                  onClick={() => remove(g.id)}
                  disabled={deleting === g.id}
                  aria-label={`Remove ${g.species} picture`}
                  className="absolute top-2.5 right-2.5 toy-btn rounded-lg bg-white p-1.5 hover:bg-rose-500 hover:text-white z-10"
                >
                  <Trash2 size={14} />
                </button>
                <div className="flex justify-center"><SnakePhoto species={{ name: g.species, body: g.colors[0], belly: g.colors[1], pattern: "plain", fact: "" }} size={74} className="w-full h-32 object-cover rounded-xl border-[3px] border-slate-900" /></div>
                <div className="font-display font-bold text-center mt-1" data-testid={`gift-species-${i}`}>{g.species}</div>
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-500 mt-0.5">
                  <MapPin size={11} /> {themeName}
                  <span>·</span>
                  {g.source === "friend" ? <><Globe size={11} /> from {g.from_name}</> : g.source === "chest" ? <><Gift size={11} /> treasure chest</> : g.source === "collected" ? <><Sparkles size={11} /> collected in a game</> : g.source === "self" ? <><Gift size={11} /> kept for you</> : <><Sparkles size={11} /> won in a game</>}
                </div>
                <div className="flex justify-center mt-2">
                  <button
                    data-testid={`gift-send-${i}`}
                    onClick={() => { sfx.click(); setSending({ id: g.id, species: g.species }); setFriendName(""); setPhrase(""); }}
                    className="toy-btn rounded-lg bg-emerald-300 px-3 py-1.5 font-display font-bold text-xs hover:bg-slate-900 hover:text-white"
                  >
                    🎁 Send to a friend
                  </button>
                </div>
                {g.note && <div className="text-xs font-semibold text-slate-600 italic text-center mt-1.5">“{g.note}”</div>}
                <div className="mt-2.5 pt-2.5 border-t-2 border-slate-900/10" data-testid={`gift-facts-${i}`}>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 mb-1">Did you know?</div>
                  <ul className="text-[11px] font-semibold text-slate-600 space-y-1">
                    {extras.slice(0, 2).map((f, j) => <li key={j}>• {f}</li>)}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
        {sending && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" data-testid="gift-send-modal">
            <div className="mystery-pop bg-white border-[3px] border-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
              <div className="text-center text-4xl mb-2">🎁</div>
              <div className="font-display font-extrabold text-xl text-center mb-1">Send {sending.species}</div>
              <p className="text-sm font-semibold text-slate-500 text-center mb-4">to a friend's Snake Picture Wall!</p>
              <div className="mb-3" data-testid="gift-friend-picker">
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Pick a friend (added or played with)</div>
                {knownFriends.length === 0 ? (
                  <p className="text-sm font-semibold text-slate-500 bg-amber-50 border-2 border-amber-300 rounded-xl px-3 py-2.5">No friends yet — add a friend with their friend code or play a game together first!</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {knownFriends.map((f) => (
                      <button
                        key={f.user_id}
                        data-testid={`gift-friend-${f.name.replace(/\s+/g, "-")}`}
                        onClick={() => { sfx.click(); setFriendName(friendName === f.name ? "" : f.name); }}
                        className={`toy-btn rounded-lg px-3 py-2 text-sm font-bold flex items-center gap-1.5 ${friendName === f.name ? "bg-emerald-400" : "bg-white hover:bg-amber-200"}`}
                      >
                        <span>{f.avatar}</span> {f.name} <span className="text-xs">{f.country}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {phrasesOn ? (
                <div className="mb-4" data-testid="gift-phrase-picker">
                  <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Pick a friendly note (optional)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {GIFT_PHRASES.map((p) => (
                      <button
                        key={p}
                        data-testid={`gift-phrase-${p.slice(0, 10).replace(/\W+/g, "-")}`}
                        onClick={() => { sfx.click(); setPhrase(phrase === p ? "" : p); }}
                        className={`toy-btn rounded-lg px-2.5 py-1.5 text-xs font-bold ${phrase === p ? "bg-emerald-400" : "bg-white hover:bg-amber-200"}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs font-semibold text-slate-500 mb-4" data-testid="gift-phrases-off">Friendly notes are turned off in Parent Controls — the picture will go without a note.</p>
              )}
              <div className="flex gap-3">
                <button data-testid="gift-send-confirm" onClick={sendToFriend} disabled={busy} className="toy-btn rounded-xl bg-emerald-400 px-5 py-2.5 font-display font-bold flex-1 hover:bg-slate-900 hover:text-white">
                  {busy ? "Sending..." : "Send gift!"}
                </button>
                <button data-testid="gift-send-cancel" onClick={() => setSending(null)} className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
