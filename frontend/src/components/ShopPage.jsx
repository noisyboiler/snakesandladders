import { useEffect, useState } from "react";
import { sfx } from "../sounds";
import { ShoppingBag, Lock, Coins } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RARITY_STYLES = {
  Common: "bg-slate-200 text-slate-700",
  Rare: "bg-sky-200 text-sky-800",
  Legendary: "bg-amber-300 text-amber-900",
};

function ShopCard({ item, coins, buying, onBuy }) {
  const affordable = coins >= item.price;
  return (
    <div data-testid={`shop-item-${item.key}`} className="border-[3px] border-slate-900 rounded-2xl bg-white overflow-hidden shadow-[0_5px_0_0_rgba(15,23,42,0.9)] flex flex-col">
      <div className="h-36 sm:h-40 overflow-hidden relative bg-slate-100">
        {item.photo ? (
          <img src={`${API.replace("/api", "")}${item.photo.startsWith("/api") ? item.photo : item.photo}`} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">{item.kind === "snake" ? "🐍" : "🪜"}</div>
        )}
        <span className={`absolute top-2 left-2 rounded-full border-2 border-slate-900 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${RARITY_STYLES[item.rarity] || RARITY_STYLES.Common}`} data-testid={`shop-rarity-${item.key}`}>
          {item.rarity}
        </span>
      </div>
      <div className="p-3 flex flex-col gap-1.5 grow">
        <div className="font-display font-bold text-base leading-tight">{item.name}</div>
        <p className="text-xs font-semibold text-slate-600 leading-snug grow">{item.fact}</p>
        {item.credit && (
          <a href={item.credit_url || undefined} target="_blank" rel="noopener noreferrer" className="text-[10px] font-semibold text-slate-400 underline decoration-dotted" data-testid={`shop-credit-${item.key}`}>
            {item.credit}
          </a>
        )}
        {item.owned ? (
          <div className="toy-btn rounded-xl bg-emerald-100 on-bright font-display font-bold text-sm text-center py-2 border-2 border-emerald-600" data-testid={`shop-owned-${item.key}`}>
            ✓ In your collection
          </div>
        ) : (
          <button
            data-testid={`shop-buy-${item.key}`}
            onClick={() => onBuy(item)}
            disabled={buying === item.key || !affordable}
            className={`toy-btn rounded-xl font-display font-bold text-sm py-2 flex items-center justify-center gap-1.5 on-bright ${affordable ? "bg-amber-300 hover:bg-slate-900 hover:!text-amber-300" : "bg-slate-200 on-bright-soft cursor-not-allowed"}`}
          >
            <Coins size={14} /> {item.price.toLocaleString()} coins
          </button>
        )}
      </div>
    </div>
  );
}

export default function ShopPage({ user, onBack, onSignin }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [buying, setBuying] = useState(null);
  const [toast, setToast] = useState(null);

  const load = () => {
    fetch(`${API}/shop`, { credentials: "include" })
      .then(async (r) => {
        if (r.status === 401) throw new Error("signin");
        if (!r.ok) throw new Error("load");
        return r.json();
      })
      .then((d) => { setData(d); setError(null); })
      .catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const buy = async (item) => {
    setBuying(item.key);
    sfx.click();
    try {
      const r = await fetch(`${API}/shop/buy`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: item.key }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.detail || "Couldn't buy that");
      setToast(`🎉 ${d.item} is yours! It's in your collection on My Face.`);
      load();
    } catch (e) {
      setToast(`😅 ${e.message}`);
    }
    setBuying(null);
    setTimeout(() => setToast(null), 5000);
  };

  const snakes = (data?.items || []).filter((i) => i.kind === "snake");
  const ladders = (data?.items || []).filter((i) => i.kind === "ladder");

  return (
    <div className="min-h-screen">
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10" data-testid="shop-page">
        <button data-testid="shop-back-button" onClick={onBack} className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold hover:bg-slate-900 hover:text-white mb-6">
          ← Back
        </button>
        <div className="flex items-center gap-3 mb-2 flex-wrap">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl flex items-center gap-3">
            <ShoppingBag size={30} className="text-amber-500" /> Coin Shop
          </h1>
          {data && (
            <span className="inline-flex items-center gap-1.5 bg-amber-300 border-[3px] border-slate-900 rounded-full px-4 py-1.5 font-display font-extrabold on-bright" data-testid="shop-coin-balance">
              🪙 {data.coins.toLocaleString()} coins
            </span>
          )}
        </div>
        <p className="font-semibold text-slate-600 mb-8">Spend your win coins on real snakes and ladders for your collection! Win a game — earn 100 coins. 🏆</p>

        {error === "signin" && (
          <div className="border-[3px] border-slate-900 rounded-3xl bg-amber-100 p-8 text-center on-bright" data-testid="shop-signin-prompt">
            <Lock size={28} className="mx-auto mb-3 text-amber-600" />
            <div className="font-display font-bold text-xl mb-1">Join or Sign in to shop!</div>
            <p className="font-semibold text-slate-600 mb-5">Your guest coins come with you when you sign up — nothing is lost!</p>
            <button data-testid="shop-signin-button" onClick={() => { sfx.click(); onSignin && onSignin(); }} className="toy-btn rounded-2xl bg-emerald-400 px-8 py-3.5 font-display font-bold text-lg text-slate-900 hover:bg-slate-900 hover:text-white border-[3px] border-slate-900">
              Join or Sign in — it's free!
            </button>
          </div>
        )}

        {data && (
          <>
            <h2 className="font-display font-bold text-2xl mb-4" data-testid="shop-snakes-heading">🐍 Snakes</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10" data-testid="shop-snakes-grid">
              {snakes.map((it) => <ShopCard key={it.key} item={it} coins={data.coins} buying={buying} onBuy={buy} />)}
            </div>
            <h2 className="font-display font-bold text-2xl mb-4" data-testid="shop-ladders-heading">🪜 Ladders</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10" data-testid="shop-ladders-grid">
              {ladders.map((it) => <ShopCard key={it.key} item={it} coins={data.coins} buying={buying} onBuy={buy} />)}
            </div>
            <div className="text-[11px] font-semibold text-slate-500" data-testid="shop-credits-note">
              All photos come from Wikimedia Commons under free licences (CC BY / CC BY-SA / public domain) — tap a credit line on any card to see the original photo page and photographer.
            </div>
          </>
        )}

        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white font-display font-bold rounded-2xl px-6 py-3 shadow-xl" data-testid="shop-toast">
            {toast}
          </div>
        )}
      </section>
    </div>
  );
}
