import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { THEMES, COUNTRIES, AVATARS } from "../gameLogic";
import { DailyChest } from "./DailyChest";
import { ParentalControls } from "./ParentalControls";
import { FlagPassport } from "./FlagPassport";
import { sfx } from "../sounds";
import { toast } from "sonner";
import { ArrowLeft, Trophy } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function TrophyCase({ onBack }) {
  const [data, setData] = useState(null);
  const [avatar, setAvatar] = useState("🦊");
  const [country, setCountry] = useState("🌍");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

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
      sfx.win();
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
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12" data-testid="trophy-case">
      <button data-testid="profile-back-button" onClick={onBack} className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white flex items-center gap-2 mb-8">
        <ArrowLeft size={18} /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full border-[3px] border-slate-900 bg-amber-100 flex items-center justify-center text-5xl shrink-0" data-testid="profile-avatar-display">
            {avatar}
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

      <div className="mb-8"><DailyChest user={data.user} /></div>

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

      <FlagPassport homeCountry={country} />

      <div className="mb-8"><ParentalControls /></div>

      <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8" data-testid="badge-picker">
        <h3 className="font-display font-bold text-xl mb-4">Pick your explorer badge</h3>
        <div className="mb-5">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">Your explorer name (shown worldwide)</div>
          <input
            data-testid="explorer-name-input"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            placeholder="e.g. Brave Fox"
            className="w-full sm:w-80 border-[3px] border-slate-900 rounded-xl px-4 py-3 font-display font-bold text-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-amber-300"
          />
          <p className="text-xs font-semibold text-slate-500 mt-1.5">Pick a fun explorer name — this shows on the leaderboard, online list and live games instead of your real name.</p>
        </div>
        <div className="mb-5">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">Avatar</div>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map((a) => (
              <button
                key={a}
                data-testid={`avatar-pick-${a}`}
                onClick={() => { setAvatar(a); sfx.click(); }}
                className={`toy-btn w-12 h-12 rounded-xl text-2xl bg-white ${avatar === a ? "ring-4 ring-amber-400 bg-amber-50" : ""}`}
              >
                {a}
              </button>
            ))}
          </div>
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
    </section>
  );
}
