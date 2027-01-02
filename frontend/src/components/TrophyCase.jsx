import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { THEMES, COUNTRIES, AVATAR_SHOP } from "../gameLogic";
import { DailyChest } from "./DailyChest";
import { ParentalControls } from "./ParentalControls";
import { FlagPassport } from "./FlagPassport";
import { ClassCodes } from "./ClassCodes";
import { sfx } from "../sounds";
import { toast } from "sonner";
import { ArrowLeft, Trophy, Upload } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function TrophyCase({ onBack }) {
  const [data, setData] = useState(null);
  const [avatar, setAvatar] = useState("🦊");
  const [country, setCountry] = useState("🌍");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [buying, setBuying] = useState(null);
  // Round 133: the player's coin-shop collection (bought snakes & ladders)
  const [collection, setCollection] = useState([]);
  useEffect(() => {
    fetch(`${API}/shop/collection`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setCollection(d.items || []))
      .catch(() => {});
  }, []);

  // Round 173: challenges this player has sent ("Challenge Wimp!")
  const [wimpChallenges, setWimpChallenges] = useState([]);
  useEffect(() => {
    fetch(`${API}/challenge-wimp/mine`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setWimpChallenges(d.challenges || []))
      .catch(() => {});
  }, []);

  const buyAvatar = async (emoji) => {
    if (buying) return;
    setBuying(emoji);
    sfx.click();
    const res = await fetch(`${API}/profile/buy-avatar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ emoji }),
    }).catch(() => null);
    setBuying(null);
    if (res && res.ok) {
      const d = await res.json();
      setData((prev) => {
        const owned = d.owned_avatars || prev.reward?.owned_avatars || [];
        if (!owned.includes(emoji)) owned.push(emoji);
        return { ...prev, reward: { ...prev.reward, coins: d.coins, owned_avatars: owned } };
      });
      // re-fetch so the coin balance is always the server's truth
      fetch(`${API}/profile/me`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((fresh) => { if (fresh) setData(fresh); })
        .catch(() => {});
      setAvatar(emoji);
      sfx.win();
      toast.success(`🎉 ${emoji} is yours! Press Save My Badge to wear it.`);
    } else {
      const err = res ? await res.json().catch(() => ({})) : {};
      toast.error(err.detail || "Not enough coins — win games to earn more!");
    }
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("That image is too big — pick one under 2MB"); return; }
    setUploading(true);
    sfx.click();
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`${API}/profile/avatar`, { method: "POST", credentials: "include", body: fd }).catch(() => null);
    setUploading(false);
    e.target.value = "";
    if (res && res.ok) {
      const d = await res.json();
      setAvatar(d.avatar);
      toast.success("Avatar uploaded! Press Save My Badge to keep it.");
      sfx.win();
    } else {
      const err = res ? await res.json().catch(() => ({})) : {};
      toast.error(err.detail || "Upload failed — try another image");
    }
  };

  useEffect(() => {
    fetch(`${API}/profile/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setData(d);
        setAvatar(d.avatar || "🦊");
        setCountry(d.country || "🌍");
        setName(d.user?.name || "");
      })
      .catch(() => setData({ error: true }));
  }, []);

  const save = async () => {
    setSaving(true);
    sfx.click();
    const res = await fetch(`${API}/profile/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ avatar, country, name }),
    }).catch(() => null);
    setSaving(false);
    if (res && res.ok) {
      const d = await res.json().catch(() => ({}));
      try {
        localStorage.setItem("slw-avatar", avatar);
        localStorage.setItem("slw-country", country);
        if (d.name) localStorage.setItem("slw-name", d.name);
        if (data?.reward?.unlocked_decorations) {
          localStorage.setItem("slw-decorations", JSON.stringify(data.reward.unlocked_decorations));
        }
      } catch (e) {}
      setData((prev) => prev ? { ...prev, user: { ...prev.user, name: d.name || name } } : prev);
      toast.success("Explorer badge saved!");
    }
    else toast.error("Could not save. Try again!");
  };

  if (!data) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="font-display font-bold text-xl">Loading your trophy case...</div>
      </section>
    );
  }

  if (data.error) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center" data-testid="profile-signed-out">
        <div className="text-6xl mb-4">🏆</div>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-3">Your Trophy Case</h2>
        <p className="font-semibold text-slate-600 mb-6">Sign in with Google to collect trophies, pick your explorer badge and show your flag on the world leaderboard!</p>
        <button data-testid="profile-back-button" onClick={onBack} className="toy-btn rounded-xl bg-white px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white flex items-center gap-2 mx-auto">
          <ArrowLeft size={18} /> Back to the game
        </button>
      </section>
    );
  }

  const wins = data.stats?.wins || 0;
  const best = data.stats?.best_rolls;
  const wonThemes = new Set((data.recent_wins || []).map((w) => w.theme));
  const allWorlds = Object.values(THEMES);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12" data-testid="trophy-case">
      <div className="flex items-center gap-3 mb-8">
        <button data-testid="profile-back-button" onClick={onBack} className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white flex items-center gap-2">
          <ArrowLeft size={18} /> Back
        </button>
        <a href="/history" data-testid="profile-history-link" className="toy-btn rounded-xl bg-sky-300 px-5 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white flex items-center gap-2">
          📜 Game History
        </a>
        <a href="/snake-guide" data-testid="profile-snake-guide-link" className="toy-btn rounded-xl bg-emerald-300 px-5 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white flex items-center gap-2">
          🐍 Snake Guide
        </a>
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full border-[3px] border-slate-900 bg-amber-100 flex items-center justify-center text-5xl shrink-0 overflow-hidden" data-testid="profile-avatar-display">
            {String(avatar).startsWith("/api/") ? (
              <img src={`${API.replace("/api", "")}${avatar}`} alt="Your avatar" className="w-full h-full object-cover" />
            ) : avatar}
          </div>
          <div className="text-center sm:text-left">
            <div className="font-display font-extrabold text-2xl sm:text-3xl">{data.user.name}</div>
            <div className="font-semibold text-slate-500">World Explorer {country}</div>
            <div className="flex gap-3 mt-3 justify-center sm:justify-start">
              <div className="bg-amber-100 border-[3px] border-slate-900 rounded-2xl px-5 py-2 text-center on-bright">
                <div className="font-display font-extrabold text-2xl text-amber-600" data-testid="profile-wins-count">{wins}</div>
                <div className="text-[11px] font-bold uppercase tracking-widest on-bright-soft">Trophies</div>
              </div>
              <div className="bg-emerald-100 border-[3px] border-slate-900 rounded-2xl px-5 py-2 text-center on-bright">
                <div className="font-display font-extrabold text-2xl text-emerald-600" data-testid="profile-best-rolls">{best || "—"}</div>
                <div className="text-[11px] font-bold uppercase tracking-widest on-bright-soft">Best Rolls</div>
              </div>
              <div className="bg-sky-100 border-[3px] border-slate-900 rounded-2xl px-5 py-2 text-center on-bright">
                <div className="font-display font-extrabold text-2xl text-sky-600" data-testid="profile-stars-count">{data.reward?.total_stars || 0} ⭐</div>
                <div className="text-[11px] font-bold uppercase tracking-widest on-bright-soft">Streak Stars</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Round 136: coin wallet — the player's current balance, updates after wins/rewards/purchases */}
      <div className="border-[3px] border-slate-900 rounded-3xl bg-amber-300 px-6 py-5 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8 flex items-center justify-between gap-4 flex-wrap on-bright" data-testid="wallet-card">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🪙</span>
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-800">My Coin Wallet</div>
            <div className="font-display font-extrabold text-3xl leading-none" data-testid="wallet-balance">{(data.reward?.coins || 0).toLocaleString()} coins</div>
          </div>
        </div>
        <a href="/shop" data-testid="wallet-shop-link" className="toy-btn rounded-xl bg-slate-900 text-amber-300 px-5 py-2.5 font-display font-bold text-sm hover:bg-amber-100 hover:text-slate-900 border-2 border-slate-900">
          Spend in the Coin Shop →
        </a>
      </div>

      <div className="mb-8"><DailyChest user={data.user} /></div>

      {/* Round 133: coin-shop collection — bought snakes & ladders with the price paid */}
      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8" data-testid="shop-collection">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <h3 className="font-display font-bold text-xl">🛍️ My Collection</h3>
          <a href="/shop" data-testid="collection-shop-link" className="toy-btn rounded-xl bg-amber-300 px-4 py-2 font-display font-bold text-sm hover:bg-slate-900 hover:text-amber-300">Visit the Coin Shop</a>
        </div>
        {collection.length === 0 ? (
          <p className="font-semibold text-slate-500 text-sm" data-testid="collection-empty">Nothing here yet — win games to earn coins, then collect real snakes and ladders from the Coin Shop!</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="collection-grid">
            {collection.map((it) => (
              <div key={it.key} className="border-[3px] border-slate-900 rounded-2xl overflow-hidden bg-slate-50" data-testid={`collection-item-${it.key}`}>
                <div className="h-24 overflow-hidden bg-slate-100">
                  {it.photo ? (
                    <img src={it.photo.startsWith("/api") ? `${API.replace("/api", "")}${it.photo}` : it.photo} alt={it.name} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">{it.kind === "snake" ? "🐍" : "🪜"}</div>
                  )}
                </div>
                <div className="p-2">
                  <div className="font-display font-bold text-xs leading-tight truncate">{it.name}</div>
                  <div className="text-[10px] font-extrabold text-amber-700 mt-0.5" data-testid={`collection-price-${it.key}`}>🪙 {it.price_paid.toLocaleString()} coins</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] my-8" data-testid="world-badges-grid">
        <h3 className="font-display font-bold text-xl mb-1">World Badges</h3>
        <p className="text-sm font-semibold text-slate-500 mb-4">Win a game on each world to collect all seven badges!</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {allWorlds.map((t) => {
            const won = wonThemes.has(t.key);
            return (
              <div
                key={t.key}
                data-testid={`world-badge-${t.key}`}
                className={`border-[3px] border-slate-900 rounded-2xl p-3 text-center transition-transform ${won ? "shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" : "opacity-45 grayscale"}`}
                style={{ background: won ? t.surface : "#F1F5F9" }}
              >
                <div className="text-3xl mb-1">{won ? t.mascot : "❓"}</div>
                <div className="font-display font-bold text-xs leading-tight">{t.place}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-0.5">{won ? "Collected!" : "Locked"}</div>
              </div>
            );
          })}
        </div>
        {wonThemes.size === allWorlds.length && (
          <div className="mt-4 bg-amber-400 border-[3px] border-slate-900 rounded-2xl px-4 py-2.5 font-display font-bold text-center" data-testid="all-badges-banner">
            🏅 World Master! You conquered every world!
          </div>
        )}
      </div>

      <ClassCodes />

      <FlagPassport homeCountry={country} />

      <div className="mb-8"><ParentalControls /></div>

      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8" data-testid="badge-picker">
        <h3 className="font-display font-bold text-xl mb-4">Pick your explorer badge</h3>
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Avatar Shop</div>
            <span className="inline-flex items-center gap-1 bg-amber-300 border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-xs font-extrabold on-bright" data-testid="avatar-shop-coins">
              🪙 {data.reward?.coins || 0} coins
            </span>
            <span className="text-[11px] font-semibold text-slate-500">Win games to earn coins, then spend them here!</span>
            {(data.reward?.goblins_slain || 0) > 0 && (
              <span className="inline-flex items-center gap-1 bg-emerald-300 border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-xs font-extrabold on-bright" data-testid="goblins-slain-badge">
                👺 Goblins slain: {data.reward.goblins_slain}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {AVATAR_SHOP.map((item) => {
              const a = item.emoji;
              const owned = item.price === 0 || (data.reward?.owned_avatars || []).includes(a);
              return (
                <div key={a} className="relative">
                  <button
                    data-testid={`avatar-pick-${a}`}
                    onClick={() => owned ? (setAvatar(a), sfx.click()) : buyAvatar(a)}
                    disabled={buying === a}
                    title={owned ? a : `${a} — costs ${item.price} coins`}
                    className={`toy-btn w-12 h-12 rounded-xl text-2xl bg-white ${avatar === a ? "ring-4 ring-amber-400 bg-amber-50" : ""} ${!owned ? "opacity-70" : ""}`}
                  >
                    {buying === a ? "⏳" : a}
                  </button>
                  {!owned && (
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-slate-900 text-amber-300 text-[9px] font-extrabold rounded-full px-1.5 py-px whitespace-nowrap pointer-events-none" data-testid={`avatar-price-${a}`}>
                      🪙{item.price}
                    </span>
                  )}
                </div>
              );
            })}
            <label data-testid="avatar-upload-label" className={`toy-btn w-12 h-12 rounded-xl bg-violet-200 flex items-center justify-center cursor-pointer hover:bg-violet-300 ${avatar.startsWith("/api/") ? "ring-4 ring-violet-400" : ""}`} title="Upload a drawing or cartoon picture — not a photo of your face">
              {uploading ? <span className="text-lg">⏳</span> : <Upload size={20} />}
              <input data-testid="avatar-upload-input" type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onUpload} disabled={uploading} />
            </label>
          </div>
          {avatar.startsWith("/api/") && (
            <div className="flex items-center gap-2 mt-2" data-testid="uploaded-avatar-preview">
              <img src={`${API.replace("/api", "")}${avatar}`} alt="Your uploaded avatar" className="w-12 h-12 rounded-xl border-[3px] border-slate-900 object-cover" />
              <span className="text-xs font-bold text-violet-600">Your uploaded drawing — visible worldwide!</span>
            </div>
          )}
          <p className="text-[11px] font-semibold text-slate-500 mt-1.5" data-testid="avatar-upload-guidance">Upload a drawing or cartoon picture you love — not a photo of your face. It will be shown to players worldwide. JPG, PNG or WebP under 2MB.</p>
          {(data.reward?.unlocked_avatars || []).length > 0 && (
            <>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mt-4 mb-2">Chest-unlocked avatars</div>
              <div className="flex flex-wrap gap-2" data-testid="unlocked-avatars-row">
                {data.reward.unlocked_avatars.map((a) => (
                  <button
                    key={a}
                    data-testid={`avatar-unlocked-${a}`}
                    onClick={() => { setAvatar(a); sfx.click(); }}
                    className={`toy-btn w-12 h-12 rounded-xl text-2xl bg-amber-100 ${avatar === a ? "ring-4 ring-amber-400" : ""}`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </>
          )}
          {(data.reward?.unlocked_decorations || []).length > 0 && (
            <>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mt-4 mb-2">Board decorations (show during your games)</div>
              <div className="flex flex-wrap gap-2" data-testid="unlocked-decorations-row">
                {data.reward.unlocked_decorations.map((d) => (
                  <span key={d} className="border-[3px] border-slate-900 rounded-xl bg-violet-100 px-3 py-1.5 text-sm font-bold flex items-center gap-1.5">
                    {d === "confetti" ? "🎊 Confetti Pop" : d === "stars" ? "✨ Star Sparkles" : "🎈 Party Balloons"}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">Your flag on the world leaderboard</div>
          <div className="flex flex-wrap gap-2" data-testid="country-flag-picker">
            {COUNTRIES.map((c) => (
              <button
                key={c}
                data-testid={`flag-pick-${c}`}
                onClick={() => { setCountry(c); sfx.click(); }}
                className={`toy-btn w-12 h-12 rounded-xl text-2xl bg-white ${country === c ? "ring-4 ring-emerald-400 bg-emerald-50" : ""}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <button data-testid="save-badge-button" onClick={save} disabled={saving} className="toy-btn rounded-xl bg-emerald-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white">
          {saving ? "Saving..." : "Save My Badge"}
        </button>
      </div>

      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]">
        <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2"><Trophy size={22} className="text-amber-500" /> Recent Trophies</h3>
        {(!data.recent_wins || data.recent_wins.length === 0) && (
          <p className="font-semibold text-slate-500">No trophies yet — win a game to earn your first Golden Trophy!</p>
        )}
        <div className="grid sm:grid-cols-2 gap-3">
          {(data.recent_wins || []).map((w, i) => {
            const th = THEMES[w.theme] || THEMES.egypt;
            return (
              <div key={i} className="border-[3px] border-slate-900 rounded-2xl p-4 flex items-center gap-3" style={{ background: th.surface }} data-testid={`trophy-item-${i}`}>
                <span className="text-3xl">🏆</span>
                <div>
                  <div className="font-display font-bold">{th.name}</div>
                  <div className="text-sm font-semibold text-slate-600">{th.flag} won in {w.rolls} rolls</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Round 173: challenges this player has sent */}
      {wimpChallenges.length > 0 && (
        <div className="mb-12" data-testid="wimp-challenges">
          <h3 className="font-display font-extrabold text-xl mb-4">🐍 Challenges Sent</h3>
          <div className="space-y-2">
            {wimpChallenges.map((c, i) => (
              <div key={i} className="flex items-center gap-2 border-2 border-slate-900/20 rounded-xl px-3 py-2 bg-white" data-testid={`wimp-challenge-${i}`}>
                <span className="text-lg">{c.accepted ? "⚔️" : "📨"}</span>
                <span className="flex-1 font-semibold text-sm truncate">{c.to}</span>
                <span className="text-xs font-bold text-slate-500">{c.accepted ? "accepted!" : "sent"}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
