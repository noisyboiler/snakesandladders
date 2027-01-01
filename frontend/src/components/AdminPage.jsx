import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Header } from "./Chrome";
import { sfx, setMuted, isMuted } from "../sounds";
import { useDarkMode } from "../useDarkMode";
import { ArrowLeft, Lock } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function timeAgo(ts) {
  if (!ts) return "never";
  try {
    const secs = Math.floor((Date.now() / 1000) - ts);
    if (secs < 60) return "just now";
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
    return `${Math.floor(secs / 86400)}d ago`;
  } catch { return "never"; }
}

function AdminBody() {
  const [data, setData] = useState(null);
  const [players, setPlayers] = useState(null);
  const [playerQuery, setPlayerQuery] = useState("");
  const [guests, setGuests] = useState(null);
  const [guestQuery, setGuestQuery] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    fetch(`${API}/admin/who-is-online`, { credentials: "include" })
      .then(async (r) => {
        if (r.status === 403) throw new Error("owner");
        if (!r.ok) throw new Error("load");
        return r.json();
      })
      .then((d) => { setData(d); setError(null); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
    // Round 73: all registered players
    fetch(`${API}/admin/registered-players`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setPlayers(d.players || []))
      .catch(() => {});
    // Round 121: anonymous guests
    fetch(`${API}/admin/guests`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setGuests(d.guests || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  // Round 162: owner world-unlock threshold editor
  const [unlockWins, setUnlockWins] = useState(null);
  const [unlockMsg, setUnlockMsg] = useState("");
  useEffect(() => {
    if (error) return;
    fetch(`${API}/admin/world-unlock`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setUnlockWins(d.unlock_wins))
      .catch(() => {});
  }, [error]);
  const saveUnlock = async () => {
    setUnlockMsg("");
    try {
      const r = await fetch(`${API}/admin/world-unlock`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unlock_wins: Number(unlockWins) || 100 }),
      });
      if (r.ok) { const d = await r.json(); setUnlockMsg(`Worlds unlock at more than ${d.unlock_wins} wins`); }
      else setUnlockMsg("Couldn't save that.");
    } catch { setUnlockMsg("Couldn't save that."); }
    setTimeout(() => setUnlockMsg(""), 3000);
  };

  // Round 133: owner shop price editor
  const [shopItems, setShopItems] = useState(null);
  const [shopMsg, setShopMsg] = useState("");
  useEffect(() => {
    if (error) return;
    fetch(`${API}/admin/shop/items`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setShopItems(d.items || []))
      .catch(() => {});
  }, [error]);
  const saveShopItem = async (item, price, hidden) => {
    setShopMsg("");
    try {
      const r = await fetch(`${API}/admin/shop/item`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: item.key, price: Number(price) || 0, hidden }),
      });
      if (r.ok) {
        setShopItems((items) => (hidden ? (items || []).filter((i) => i.key !== item.key) : (items || []).map((i) => (i.key === item.key ? { ...i, price: Number(price) || 0 } : i))));
        setShopMsg(`Saved ${item.name} — ${hidden ? "hidden" : `${price} coins`}`);
      } else setShopMsg("Couldn't save that item.");
    } catch { setShopMsg("Couldn't save that item."); }
    setTimeout(() => setShopMsg(""), 3000);
  };

  // Round 127: owner-only delete of a player or guest, with an "Are you sure?" confirm.
  const [deleting, setDeleting] = useState(null);
  const deletePlayer = async (p) => {
    if (!window.confirm(`Are you sure you want to delete ${p.name}? This removes their account and all their data.`)) return;
    setDeleting(p.user_id);
    try {
      const r = await fetch(`${API}/admin/players/${encodeURIComponent(p.user_id)}`, { method: "DELETE", credentials: "include" });
      if (r.ok) setPlayers((ps) => (ps || []).filter((x) => x.user_id !== p.user_id));
      else alert("Couldn't delete that player.");
    } catch { alert("Couldn't delete that player."); }
    setDeleting(null);
  };
  const deleteGuest = async (g) => {
    if (!window.confirm(`Are you sure you want to delete guest ${g.name}?`)) return;
    setDeleting(g.token);
    try {
      const r = await fetch(`${API}/admin/guests/${encodeURIComponent(g.token)}`, { method: "DELETE", credentials: "include" });
      if (r.ok) setGuests((gs) => (gs || []).filter((x) => x.token !== g.token));
      else alert("Couldn't delete that guest.");
    } catch { alert("Couldn't delete that guest."); }
    setDeleting(null);
  };

  if (error === "owner") {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center" data-testid="admin-denied">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl border-[3px] border-slate-900 bg-amber-100 flex items-center justify-center">
          <Lock size={30} className="text-slate-900" />
        </div>
        <h2 className="font-display font-extrabold text-2xl mb-2">This page is for the site owner only</h2>
        <p className="font-semibold text-slate-600 mb-6">Signed-in players' details stay private. Head back home to keep playing!</p>
        <Link to="/" data-testid="admin-home-button" className="toy-btn inline-block rounded-xl bg-amber-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">Back home</Link>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10" data-testid="admin-page">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl" data-testid="admin-title">🛡️ Who's signed in</h2>
        <Link to="/" data-testid="admin-back-button" className="toy-btn rounded-xl bg-white border-[3px] border-slate-900 px-4 py-2 font-display font-bold hover:bg-slate-900 hover:text-white flex items-center gap-1.5"><ArrowLeft size={16} /> Back</Link>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="border-[3px] border-slate-900 rounded-2xl bg-white p-4 text-center shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid="admin-stat-signed">
          <div className="font-display font-extrabold text-3xl">{data ? data.online_signed_in.length : "…"}</div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500">signed-in online</div>
        </div>
        <div className="border-[3px] border-slate-900 rounded-2xl bg-white p-4 text-center shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid="admin-stat-anon">
          <div className="font-display font-extrabold text-3xl">{data ? data.online_anonymous : "…"}</div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500">anonymous online</div>
        </div>
        <div className="border-[3px] border-slate-900 rounded-2xl bg-white p-4 text-center shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid="admin-stat-registered">
          <div className="font-display font-extrabold text-3xl">{data ? data.total_registered : "…"}</div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500">registered</div>
        </div>
      </div>

      {/* Round 162: world-unlock threshold */}
      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-6" data-testid="admin-world-unlock">
        <div className="font-display font-bold mb-1">🔒 Locked worlds</div>
        <p className="text-xs font-semibold text-slate-500 mb-3">Classic, Egypt, Japan and Brazil are always open. The rest unlock once a signed-in player has more than this many counted wins (robot + online).</p>
        <div className="flex items-center gap-2">
          <input
            data-testid="admin-unlock-wins-input"
            type="number" min="1"
            value={unlockWins === null ? "" : unlockWins}
            onChange={(e) => setUnlockWins(e.target.value)}
            className="w-28 border-2 border-slate-900 rounded-xl px-3 py-2 font-bold text-sm bg-white text-slate-900"
          />
          <span className="text-sm font-bold text-slate-600">wins</span>
          <button data-testid="admin-unlock-save-button" onClick={saveUnlock} className="toy-btn rounded-xl bg-emerald-400 border-2 border-slate-900 px-4 py-2 font-display font-bold text-sm hover:bg-slate-900 hover:text-white">Save</button>
          {unlockMsg && <span className="text-sm font-bold text-emerald-700" data-testid="admin-unlock-msg">{unlockMsg}</span>}
        </div>
      </div>

      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
        <div className="font-display font-bold mb-4">Signed-in players online now</div>
        {loading && !data ? (
          <p className="font-semibold text-slate-500 text-sm">Loading…</p>
        ) : data && data.online_signed_in.length === 0 ? (
          <p className="font-semibold text-slate-500 text-sm" data-testid="admin-empty">No signed-in players online right now.</p>
        ) : data ? (
          <div className="space-y-2" data-testid="admin-online-list">
            {data.online_signed_in.map((u) => (
              <div key={u.user_id} className="flex items-center gap-3 border-2 border-slate-900/15 rounded-xl px-4 py-2.5 bg-slate-50" data-testid={`admin-user-${u.user_id}`}>
                <span className="text-2xl">{u.avatar}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold on-bright truncate">{u.name} <span className="text-base">{u.country}</span></div>
                  <div className="text-xs font-semibold text-slate-500 truncate">{u.email || "—"}</div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg border-2 ${u.in_room ? "bg-amber-100 border-amber-400 text-amber-800" : "bg-emerald-100 border-emerald-400 text-emerald-800"}`} data-testid={`admin-status-${u.user_id}`}>
                  {u.in_room ? "🎮 In a game" : "🟢 Online"}
                </span>
              </div>
            ))}
          </div>
        ) : null}
        <p className="mt-4 text-[11px] font-semibold text-slate-400" data-testid="admin-note">
          Owner-only view. Refreshes every 5 seconds. Player details stay private.
        </p>
      </div>

      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mt-6">
        <div className="flex items-center justify-between mb-3 gap-3">
          <div className="font-display font-bold">All registered players</div>
          <span className="text-xs font-bold text-slate-500" data-testid="admin-registered-total">{players ? players.length : "…"} total</span>
        </div>
        <input
          data-testid="admin-player-search"
          value={playerQuery}
          onChange={(e) => setPlayerQuery(e.target.value)}
          placeholder="Search players by name or email…"
          className="w-full mb-3 border-2 border-slate-900 rounded-xl px-3 py-2 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
        />
        {!players ? (
          <p className="font-semibold text-slate-500 text-sm">Loading…</p>
        ) : players.length === 0 ? (
          <p className="font-semibold text-slate-500 text-sm" data-testid="admin-no-players">No registered players yet.</p>
        ) : (
          <div className="space-y-2 max-h-[420px] overflow-y-auto" data-testid="admin-registered-list">
            {players
              .filter((p) => {
                const q = playerQuery.trim().toLowerCase();
                if (!q) return true;
                return (p.name || "").toLowerCase().includes(q) || (p.email || "").toLowerCase().includes(q);
              })
              .map((p) => (
              <div key={p.user_id} className="flex items-center gap-3 border-2 border-slate-900/15 rounded-xl px-4 py-2.5 bg-slate-50" data-testid={`admin-player-${p.user_id}`}>
                <span className="text-2xl">{String(p.avatar || "🦊").startsWith("/api/") ? "🧭" : p.avatar}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold on-bright truncate">
                    {p.name}
                    {!p.name_chosen && <span className="ml-1.5 text-[10px] font-bold text-slate-400 uppercase">(account name)</span>}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 truncate">{p.email || "—"}</div>
                  <div className="text-[10px] font-semibold text-slate-400" data-testid={`admin-lastseen-${p.user_id}`}>Last online: {timeAgo(p.last_seen)}</div>
                </div>
                <span className="text-base">{p.country}</span>
                <span className="text-xs font-bold px-2 py-1 rounded-lg border-2 bg-amber-100 border-amber-400 text-amber-800" data-testid={`admin-wins-${p.user_id}`}>🏆 {p.wins}</span>
                <button
                  data-testid={`admin-delete-player-${p.user_id}`}
                  onClick={() => deletePlayer(p)}
                  disabled={deleting === p.user_id}
                  className="toy-btn shrink-0 bg-rose-500 text-white px-3 py-1.5 font-display font-bold text-xs border-2 border-slate-900 hover:bg-rose-600 disabled:opacity-50"
                >{deleting === p.user_id ? "…" : "Delete"}</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Round 121: anonymous guests */}
      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mt-6">
        <div className="flex items-center justify-between mb-3 gap-3">
          <div className="font-display font-bold">Guests (anonymous players)</div>
          <span className="text-xs font-bold text-slate-500" data-testid="admin-guests-total">{guests ? guests.length : "…"} total</span>
        </div>
        <input
          data-testid="admin-guest-search"
          value={guestQuery}
          onChange={(e) => setGuestQuery(e.target.value)}
          placeholder="Search guests by name…"
          className="w-full mb-3 border-2 border-slate-900 rounded-xl px-3 py-2 font-semibold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
        />
        {!guests ? (
          <p className="font-semibold text-slate-500 text-sm">Loading…</p>
        ) : guests.length === 0 ? (
          <p className="font-semibold text-slate-500 text-sm" data-testid="admin-no-guests">No guests yet.</p>
        ) : (
          <div className="space-y-2 max-h-[420px] overflow-y-auto" data-testid="admin-guests-list">
            {guests
              .filter((g) => {
                const q = guestQuery.trim().toLowerCase();
                if (!q) return true;
                return (g.name || "").toLowerCase().includes(q) || (g.signed_up_as || "").toLowerCase().includes(q);
              })
              .map((g, i) => (
              <div key={i} className="flex items-center gap-3 border-2 border-slate-900/15 rounded-xl px-4 py-2.5 bg-slate-50" data-testid={`admin-guest-${i}`}>
                <span className="text-2xl">{g.animal || "🦊"}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold on-bright truncate">{g.name}</div>
                  <div className="text-[10px] font-semibold text-slate-400">First seen: {timeAgo(g.first_seen)} · Last seen: {timeAgo(g.last_seen)}</div>
                  {g.signed_up && (
                    <div className="text-[10px] font-bold text-emerald-600" data-testid={`admin-guest-signedup-${i}`}>→ signed up as {g.signed_up_as || "a player"}</div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg border-2 bg-slate-100 border-slate-300 text-slate-700" data-testid={`admin-guest-games-${i}`}>🎲 {g.games_played}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg border-2 bg-amber-100 border-amber-400 text-amber-800" data-testid={`admin-guest-wins-${i}`}>🏆 {g.wins}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg border-2 bg-emerald-100 border-emerald-400 text-emerald-800" data-testid={`admin-guest-coins-${i}`}>🪙 {g.coins}</span>
                </div>
                <button
                  data-testid={`admin-delete-guest-${i}`}
                  onClick={() => deleteGuest(g)}
                  disabled={deleting === g.token}
                  className="toy-btn shrink-0 bg-rose-500 text-white px-3 py-1.5 font-display font-bold text-xs border-2 border-slate-900 hover:bg-rose-600 disabled:opacity-50"
                >{deleting === g.token ? "…" : "Delete"}</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Round 133: shop price editor */}
      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mt-6" data-testid="admin-shop-section">
        <div className="font-display font-bold mb-1">🛍️ Coin Shop — prices & items</div>
        <p className="text-xs font-semibold text-slate-500 mb-4">Change any price or hide an item. Rarity updates automatically (Common &lt; 500, Rare 500–1,999, Legendary 2,000+).</p>
        {shopMsg && <div className="text-sm font-bold text-emerald-700 mb-3" data-testid="admin-shop-msg">{shopMsg}</div>}
        {!shopItems ? (
          <p className="font-semibold text-slate-500 text-sm">Loading…</p>
        ) : (
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1" data-testid="admin-shop-items">
            {shopItems.map((it) => (
              <ShopItemRow key={it.key} item={it} onSave={saveShopItem} />
            ))}
          </div>
        )}
      </div>

      {/* Round 137: family video gallery manager */}
      <FamilyVideoManager />

      {/* Round 147: owner-only AWS migration guide download */}
      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mt-6" data-testid="admin-aws-guide-section">
        <div className="font-display font-bold mb-1">☁️ AWS migration guide</div>
        <p className="text-xs font-semibold text-slate-500 mb-4">A detailed, beginner-friendly guide to moving this whole project to your own AWS account. Owner only.</p>
        <div className="flex flex-wrap gap-3">
          <a
            data-testid="admin-aws-guide-download-md"
            href={`${API}/admin/aws-migration-guide`}
            className="toy-btn rounded-xl bg-slate-900 text-amber-300 px-5 py-2.5 font-display font-bold text-sm border-2 border-slate-900 hover:bg-emerald-500 hover:text-white"
          >
            ⬇️ Download (Markdown)
          </a>
          <a
            data-testid="admin-aws-guide-download-pdf"
            href={`${API}/admin/aws-migration-guide?format=pdf`}
            className="toy-btn rounded-xl bg-emerald-400 px-5 py-2.5 font-display font-bold text-sm border-2 border-slate-900 hover:bg-slate-900 hover:text-white"
          >
            ⬇️ Download (PDF)
          </a>
        </div>
      </div>
    </section>
  );
}

function ShopItemRow({ item, onSave }) {
  const [price, setPrice] = useState(item.price);
  return (
    <div className="flex items-center gap-3 border-2 border-slate-900/15 rounded-xl px-3 py-2 bg-slate-50" data-testid={`admin-shop-item-${item.key}`}>
      <span className="text-xl">{item.kind === "snake" ? "🐍" : "🪜"}</span>
      <div className="flex-1 min-w-0">
        <div className="font-display font-bold text-sm truncate">{item.name}</div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.rarity}</div>
      </div>
      <input
        data-testid={`admin-shop-price-${item.key}`}
        type="number" min="0" value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="w-24 border-2 border-slate-900 rounded-lg px-2 py-1 text-sm font-bold bg-white text-slate-900"
      />
      <button data-testid={`admin-shop-save-${item.key}`} onClick={() => onSave(item, price, false)} className="toy-btn bg-emerald-400 px-3 py-1.5 font-display font-bold text-xs border-2 border-slate-900 hover:bg-slate-900 hover:text-white">Save</button>
      <button data-testid={`admin-shop-hide-${item.key}`} onClick={() => onSave(item, price, true)} className="toy-btn bg-rose-500 text-white px-3 py-1.5 font-display font-bold text-xs border-2 border-slate-900 hover:bg-rose-600">Hide</button>
    </div>
  );
}

// Round 137: owner adds/removes "All kinds of families" gallery videos by pasting a
// YouTube link. The backend checks the video is real + allows embedding (using the
// YOUTUBE_API_KEY when set, else oEmbed) and fetches the title/thumbnail.
function FamilyVideoManager() {
  const [videos, setVideos] = useState(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // {ok, text, via}

  const load = () => {
    fetch(`${API}/family-videos`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setVideos(d.videos || []))
      .catch(() => {});
  };
  useEffect(load, []);

  const add = async () => {
    if (!url.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch(`${API}/admin/family-videos`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.detail || "Couldn't add that video");
      setMsg({ ok: true, text: `Added "${d.video.title}"${d.via === "api" ? " (checked with YouTube)" : ""}`, via: d.via });
      setUrl("");
      load();
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    }
    setBusy(false);
  };

  const remove = async (id) => {
    await fetch(`${API}/admin/family-videos/${id}`, { method: "DELETE", credentials: "include" }).catch(() => {});
    setVideos((vs) => (vs || []).filter((v) => v.id !== id));
  };

  return (
    <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mt-6" data-testid="admin-videos-section">
      <div className="font-display font-bold mb-1">🎬 "All kinds of families" videos</div>
      <p className="text-xs font-semibold text-slate-500 mb-4">Paste a YouTube link to add it to the gallery at the bottom of every page. Only age-appropriate videos that allow embedding.</p>
      <div className="flex gap-2 mb-3">
        <input
          data-testid="admin-video-url-input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
          className="flex-1 border-2 border-slate-900 rounded-xl px-3 py-2 text-sm font-semibold bg-white text-slate-900"
        />
        <button data-testid="admin-video-add-button" onClick={add} disabled={busy || !url.trim()} className="toy-btn bg-emerald-400 px-4 py-2 font-display font-bold text-sm border-2 border-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-50">
          {busy ? "Checking…" : "Add video"}
        </button>
      </div>
      {msg && <div className={`text-sm font-bold mb-3 ${msg.ok ? "text-emerald-700" : "text-rose-600"}`} data-testid="admin-video-msg">{msg.text}</div>}
      <div className="space-y-2" data-testid="admin-video-list">
        {(videos || []).map((v) => (
          <div key={v.id} className="flex items-center gap-3 border-2 border-slate-900/15 rounded-xl px-3 py-2 bg-slate-50" data-testid={`admin-video-item-${v.id}`}>
            <img src={`https://i.ytimg.com/vi/${v.id}/default.jpg`} alt="" className="w-16 h-12 object-cover rounded-lg border-2 border-slate-900/20" loading="lazy" />
            <div className="flex-1 min-w-0">
              <div className="font-display font-bold text-sm truncate">{v.title}</div>
              <div className="text-[10px] font-semibold text-slate-400 truncate">youtube.com/watch?v={v.id}</div>
            </div>
            <button data-testid={`admin-video-remove-${v.id}`} onClick={() => remove(v.id)} className="toy-btn bg-rose-500 text-white px-3 py-1.5 font-display font-bold text-xs border-2 border-slate-900 hover:bg-rose-600">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPage() {
  const [muted, setMutedState] = useState(isMuted());
  const [dark, setDark] = useDarkMode();
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => setUser(u))
      .catch(() => {});
  }, []);

  const toggleMute = () => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); };

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <Header user={user} muted={muted} onToggleMute={toggleMute} onLogout={() => {}} onProfile={() => {}} dark={dark} onToggleDark={setDark} nameSlot={null} isOwner={false} onAdmin={() => {}} />
      <AdminBody />
    </div>
  );
}
