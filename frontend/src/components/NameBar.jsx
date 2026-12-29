import { useEffect, useState } from "react";
import { sfx } from "../sounds";
import { toast } from "sonner";
import { Pencil, Check, Dices } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const CATEGORIES = [
  { key: "animals", label: "🦁 Animals" },
  { key: "film", label: "🎬 Film" },
  { key: "book", label: "📚 Book" },
];

export function NameBar({ user, onNameSaved }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [category, setCategory] = useState("animals");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // A name the player set themselves always wins over the profile name —
    // signing in / reloading / new tabs must never overwrite it.
    let custom = null;
    try { custom = localStorage.getItem("slw-player-name"); } catch (e) {}
    const shown = custom || user?.name || "";
    setName(shown);
    // If the server lost the custom name (e.g. fresh sign-in), re-apply it silently.
    if (custom && user && user.name !== custom) {
      fetch(`${API}/profile/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: custom }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d?.name) onNameSaved(d.name); })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const save = async () => {
    const cleaned = name.trim();
    if (cleaned.length < 2) { toast.error("Pick a name with at least 2 letters"); return; }
    setSaving(true);
    sfx.click();
    try { localStorage.setItem("slw-player-name", cleaned); } catch (e) {}
    const res = await fetch(`${API}/profile/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name: cleaned }),
    }).catch(() => null);
    setSaving(false);
    if (res && res.ok) {
      const d = await res.json().catch(() => ({}));
      onNameSaved(d.name || cleaned);
      setEditing(false);
      toast.success("Player name saved — the world sees it now!");
    } else {
      const err = res ? await res.json().catch(() => ({})) : {};
      toast.error(err.detail || "Could not save that name");
    }
  };

  const randomize = async () => {
    const res = await fetch(`${API}/names/random?category=${category}`).catch(() => null);
    if (res && res.ok) {
      const d = await res.json();
      setName(d.name);
    } else {
      toast.error("The name dice got stuck — try again!");
    }
  };

  if (!user) return null;

  return (
    <div className="flex items-center gap-2" data-testid="player-name-bar">
      {editing ? (
        <div className="flex flex-col gap-2 bg-white border-[3px] border-slate-900 rounded-2xl p-3 shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid="name-edit-panel">
          <div className="flex items-center gap-2">
            <input
              data-testid="player-name-input"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 20))}
              placeholder="Your player name"
              className="border-[3px] border-slate-900 rounded-xl px-3 py-1.5 font-display font-bold text-sm bg-white text-slate-900 w-44 focus:outline-none focus:ring-4 focus:ring-amber-300"
            />
            <button data-testid="save-player-name-button" onClick={save} disabled={saving} className="toy-btn rounded-xl bg-emerald-400 p-2 hover:bg-slate-900 hover:text-white" aria-label="Save player name">
              <Check size={16} />
            </button>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap" data-testid="randomize-name-row">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                data-testid={`name-category-${c.key}`}
                onClick={() => { setCategory(c.key); sfx.click(); }}
                className={`toy-btn rounded-lg px-2 py-1 text-[11px] font-bold ${category === c.key ? "bg-slate-900 text-white" : "bg-amber-100"}`}
              >
                {c.label}
              </button>
            ))}
            <button data-testid="randomize-name-button" onClick={randomize} className="toy-btn rounded-lg bg-violet-300 px-2.5 py-1 text-[11px] font-display font-bold hover:bg-slate-900 hover:text-white flex items-center gap-1">
              <Dices size={13} /> Randomise!
            </button>
          </div>
        </div>
      ) : (
        <button
          data-testid="set-player-name-button"
          onClick={() => { sfx.click(); setEditing(true); }}
          className="flex items-center gap-2 bg-amber-300 border-[3px] border-slate-900 rounded-xl px-3.5 py-2 font-display font-bold text-sm hover:bg-amber-400 transition-colors shrink-0"
          title="Pick a unique name the world sees"
        >
          <Pencil size={14} />
          <span className="hidden lg:inline">Pick a Unique Name</span>
          <span className="hidden md:inline max-w-[110px] truncate text-xs opacity-70">({(() => { try { return localStorage.getItem("slw-player-name") || user.name; } catch (e) { return user.name; } })()})</span>
        </button>
      )}
    </div>
  );
}
