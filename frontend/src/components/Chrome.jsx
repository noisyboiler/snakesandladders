import { useState } from "react";
import { LogoMark } from "./LogoMark";
import { THEMES } from "../gameLogic";
import { sfx } from "../sounds";
import { Volume2, VolumeX, LogOut, LogIn, Trophy, Moon, Sun, Globe, Home, Shield, MessageCircle, ShoppingBag, Coins } from "lucide-react";

export function Header({ user, muted, onToggleMute, onLogout, onProfile, dark, onToggleDark, nameSlot, isOwner, onAdmin, onlineCount, unreadMessages, onMessages, guestIdentity, wallet, onSignin }) {
  // Round 117: "playing as: <name>" at the very top of every page, for signed-in and guests
  const playingName = user
    ? (() => { try { return localStorage.getItem("slw-player-name") || user.name; } catch (e) { return user.name; } })()
    : guestIdentity?.name;
  return (
    <header data-testid="app-header" className="sticky top-0 z-40 app-header-bg backdrop-blur-xl border-b-[3px] border-slate-900">
      {playingName && (
        <div className="bg-slate-900 text-amber-300 text-center py-1 px-3" data-testid="playing-as-strip">
          <span className="font-display font-bold text-xs sm:text-sm">playing as: <span className="text-white">{playingName}</span></span>
        </div>
      )}
      {/* Round 146: header on 2 rows — brand + primary controls on row 1, nav links on row 2,
          so no links overlap at any width */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
        <a href="/" className="flex items-center gap-2.5 shrink-0" data-testid="brand-link">
          <LogoMark size={40} />
          <div className="leading-tight">
            <div className="font-display font-bold text-lg sm:text-xl tracking-tight">SNAKES &amp; LADDERS</div>
            <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500">Uniting The World</div>
          </div>
        </a>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
          {typeof onlineCount === "number" && (
            <span data-testid="header-online-count" title="Explorers online now" className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-emerald-100 px-2.5 py-1.5 font-display font-bold text-xs text-slate-900">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></span>
              {onlineCount} online
            </span>
          )}
          {/* Round 136: coin wallet — signed-in players only (Round 151 removed the guest wallet).
              Compact on phones (icon + number, no text) so the header always fits. */}
          {wallet && user && (
            <a
              href="/shop"
              data-testid="header-wallet"
              title="Your coin wallet"
              aria-label={`Coin wallet: ${wallet.coins} coins`}
              className="toy-btn rounded-xl px-2.5 sm:px-3 py-2 bg-amber-300 border-2 border-slate-900 font-display font-extrabold text-sm flex items-center gap-1.5 on-bright shrink-0 hover:bg-slate-900 hover:!text-amber-300"
            >
              <Coins size={15} /> {wallet.coins.toLocaleString()}
            </a>
          )}
          {user && (
            <button
              data-testid="header-messages-button"
              onClick={() => { sfx.click(); onMessages && onMessages(); }}
              aria-label="Messages"
              className="relative toy-btn rounded-xl p-2.5 bg-white text-slate-900 hover:bg-slate-900 hover:text-white hidden sm:flex"
            >
              <MessageCircle size={18} />
              {unreadMessages > 0 && (
                <span data-testid="header-unread-badge" className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 border-2 border-white">{unreadMessages}</span>
              )}
            </button>
          )}
          {user && (
            <a
              href="/#my-home"
              data-testid="my-home-link"
              aria-label="My home page"
              className="toy-btn rounded-xl px-2.5 sm:px-3 py-2 bg-emerald-400 font-display font-bold text-sm text-slate-900 hover:bg-slate-900 hover:text-white flex items-center gap-1.5 border-[3px] border-slate-900 shrink-0"
            >
              <Home size={16} /> <span className="hidden sm:inline">My Face</span>
            </a>
          )}
          {user && <span className="hidden lg:inline-flex">{nameSlot}</span>}
          {/* Round 146: nav links (Leaderboard, Shop) move to a second row below the controls on
              small screens so no links overlap. On md+ they sit inline. */}
          <div className="order-last lg:order-none basis-full lg:basis-auto w-full lg:w-auto flex items-center gap-2 lg:gap-3 flex-wrap justify-start lg:justify-end pt-2 lg:pt-0 border-t-2 lg:border-t-0 border-slate-900/10 lg:border-transparent" data-testid="header-nav-row">
            <a
              href="/#leaderboard"
              data-testid="header-leaderboard-link"
              aria-label="World leaderboard"
              className="rounded-xl px-2 sm:px-3 py-2 font-display font-bold text-sm text-slate-600 hover:text-slate-900 hover:bg-amber-100 transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Globe size={16} /> <span className="hidden lg:inline">Leaderboard</span>
            </a>
            {/* Round 133/134: Shop link — faded + inactive for guests, live for signed-in players */}
            {user ? (
              <a
                href="/shop"
                data-testid="header-shop-link"
                aria-label="Coin shop"
                className="rounded-xl px-2 sm:px-3 py-2 font-display font-bold text-sm text-slate-600 hover:text-slate-900 hover:bg-amber-100 transition-colors flex items-center gap-1.5 shrink-0"
              >
                <ShoppingBag size={16} /> <span className="hidden lg:inline">Shop</span>
              </a>
            ) : (
              <span
                data-testid="header-shop-link-disabled"
                title="Sign in to shop — win games to earn coins!"
                aria-label="Shop (sign in to use)"
                className="rounded-xl px-2 sm:px-3 py-2 font-display font-bold text-sm text-slate-400 opacity-50 cursor-not-allowed flex items-center gap-1.5 select-none shrink-0"
              >
                <ShoppingBag size={16} /> <span className="hidden lg:inline">Shop</span>
              </span>
            )}
          </div>
          <button
            data-testid="dark-mode-toggle-button"
            onClick={() => { sfx.click(); onToggleDark(); }}
            className="toy-btn rounded-xl p-2.5 bg-white text-slate-900 hover:bg-slate-900 hover:text-white hidden sm:flex"
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            data-testid="sound-toggle-button"
            onClick={() => { onToggleMute(); }}
            className="toy-btn rounded-xl p-2.5 bg-white text-slate-900 hover:bg-slate-900 hover:text-white hidden sm:flex"
            aria-label={muted ? "Unmute sounds" : "Mute sounds"}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          {isOwner && (
            <button
              data-testid="admin-nav-button"
              onClick={() => { sfx.click(); onAdmin(); }}
              className="toy-btn rounded-xl p-2.5 bg-slate-900 text-amber-300 hover:bg-amber-400 hover:text-slate-900"
              aria-label="Owner admin"
            >
              <Shield size={18} />
            </button>
          )}
          <button
            data-testid="profile-nav-button"
            onClick={() => { sfx.click(); onProfile(); }}
            className="toy-btn rounded-xl p-2.5 bg-amber-300 text-slate-900 hover:bg-slate-900 hover:text-white hidden sm:flex"
            aria-label="My trophy case"
          >
            <Trophy size={18} />
          </button>
          {user && (
            <div className="flex items-center gap-2" data-testid="user-profile-badge">
              {user.picture ? (
                <img src={user.picture} alt="" className="w-9 h-9 rounded-full border-[3px] border-slate-900" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-9 h-9 rounded-full border-[3px] border-slate-900 bg-amber-300 flex items-center justify-center font-display font-bold">
                  {(user.name || "E")[0].toUpperCase()}
                </div>
              )}
            </div>
          )}
          {/* Round 157: ONE clear sign-in / sign-out switch, always visible on every page
              and every screen size (never hidden, cut off or pushed off-screen). */}
          {user ? (
            <button
              data-testid="header-signout-button"
              onClick={() => { sfx.click(); onLogout(); }}
              aria-label="Sign out"
              className="toy-btn rounded-xl px-2.5 sm:px-3 py-2 bg-white text-slate-900 hover:bg-rose-500 hover:text-white font-display font-bold text-sm flex items-center gap-1.5 shrink-0 border-2 border-slate-900"
            >
              <LogOut size={16} /> <span>Sign out</span>
            </button>
          ) : (
            <button
              data-testid="header-signin-button"
              onClick={() => { sfx.click(); onSignin && onSignin(); }}
              aria-label="Sign in"
              className="toy-btn rounded-xl px-2.5 sm:px-3 py-2 bg-emerald-400 text-slate-900 hover:bg-slate-900 hover:text-white font-display font-bold text-sm flex items-center gap-1.5 shrink-0 border-2 border-slate-900"
            >
              <LogIn size={16} /> <span>Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export function Marquee({ items }) {
  // items can be strings (plain text), { label, href } (links) or { label, onClick } (buttons that start a game)
  const row = items.concat(items);
  return (
    <div className="overflow-hidden border-y-[3px] border-slate-900 bg-amber-100 py-2.5" data-testid="editorial-marquee">
      <div className="marquee-track flex whitespace-nowrap gap-10 w-max">
        {row.map((it, i) => {
          const item = typeof it === "string" ? { label: it } : it;
          return (
            <span key={i} className="font-display font-semibold text-slate-800 text-sm sm:text-base flex items-center gap-2">
              <span className="text-amber-500">✦</span>
              {item.onClick ? (
                <button data-testid={`marquee-link-${i}`} onClick={(e) => { e.stopPropagation(); item.onClick(); }} className="underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-600 transition-colors cursor-pointer font-display font-semibold">
                  {item.label}
                </button>
              ) : item.href ? (
                <a href={item.href} data-testid={`marquee-link-${i}`} className="underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-600 transition-colors">
                  {item.label}
                </a>
              ) : (
                item.label
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// Round 162: locked worlds grey out with a padlock + progress bar; tapping opens the
// lock popup (guests) or shows the progress (signed-in players who haven't reached it).
export function ThemePicker({ value, onChange, isGuest = false, unlockedThemes = null, unlockWins = 100, wins = 0, onLockedTap = null, coinsWorld = null, coinsWorldThreshold = 1000, coinsEarned = 0 }) {
  const alwaysOpen = ["classic", "egypt", "japan", "brazil"];
  return (
    <div className="grid sm:grid-cols-3 gap-4" data-testid="theme-picker">
      {Object.values(THEMES).map((t) => {
        const active = value === t.key;
        const isCoinsWorld = coinsWorld && t.key === coinsWorld;
        // Round 174: the coins world unlocks by lifetime coins EARNED, not wins.
        const isUnlocked = isCoinsWorld
          ? (!isGuest && coinsEarned >= coinsWorldThreshold)
          : (alwaysOpen.includes(t.key) || (unlockedThemes !== null ? unlockedThemes.includes(t.key) : true));
        const locked = !isUnlocked;
        const remaining = Math.max(0, unlockWins - wins);
        const coinsRemaining = Math.max(0, coinsWorldThreshold - coinsEarned);
        return (
          <button
            key={t.key}
            data-testid={`theme-picker-${t.key}`}
            onClick={() => { sfx.click(); if (locked) { onLockedTap && onLockedTap(t); } else { onChange(t.key); } }}
            className={`toy-card rounded-2xl overflow-hidden text-left bg-white relative ${active ? "ring-4 ring-amber-400" : ""} ${locked ? "opacity-90" : ""}`}
            aria-label={locked ? (isCoinsWorld ? `${t.name} — locked, ${coinsRemaining} more coins to unlock` : `${t.name} — locked, win ${remaining} more to unlock`) : t.name}
          >
            <div className="h-28 sm:h-32 overflow-hidden relative">
              <img src={t.image} alt={t.name} className={`w-full h-full object-cover ${locked ? "grayscale" : ""}`} loading="lazy" />
              <span className="absolute top-2 left-2 text-2xl">{t.flag}</span>
              <span className="absolute bottom-2 right-2 text-2xl">{t.mascot}</span>
              {locked && (
                <span className="absolute inset-0 flex items-center justify-center bg-slate-900/40" data-testid={`lock-overlay-${t.key}`}>
                  <span className="text-4xl">🔒</span>
                </span>
              )}
            </div>
            <div className="p-3.5" style={{ background: t.surface }}>
              <div className="font-display font-bold text-base leading-tight flex items-center gap-1.5">{locked && <span className="text-sm">🔒</span>}{t.name}</div>
              <div className="text-xs font-semibold mt-1" style={{ color: "#475569" }}>{t.badge}</div>
              {locked ? (
                <div className="mt-2" data-testid={`unlock-progress-${t.key}`}>
                  {isCoinsWorld ? (
                    <>
                      <div className="text-[11px] font-bold text-slate-700 mb-1">{isGuest ? "Sign in, then earn coins to unlock!" : `Earn ${coinsRemaining} more coins to unlock!`}</div>
                      <div className="h-2 rounded-full bg-slate-300 border border-slate-900/30 overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(100, (coinsEarned / Math.max(1, coinsWorldThreshold)) * 100)}%` }} />
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 mt-0.5">{isGuest ? "🔒 earn coins to unlock" : `🔒 ${coinsEarned} / ${coinsWorldThreshold} coins to unlock`}</div>
                    </>
                  ) : (
                    <>
                      <div className="text-[11px] font-bold text-slate-700 mb-1">{isGuest ? "Sign in, then win to unlock!" : `Win ${remaining} more to unlock!`}</div>
                      <div className="h-2 rounded-full bg-slate-300 border border-slate-900/30 overflow-hidden">
                        <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.min(100, (wins / Math.max(1, unlockWins)) * 100)}%` }} />
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 mt-0.5">{isGuest ? "🔒 win more to unlock" : `🔒 ${wins} / ${unlockWins} wins to unlock`}</div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex gap-1.5 mt-2">
                  {[t.accent, t.secondary, t.cellB].map((c) => (
                    <span key={c} className="w-4 h-4 rounded-full border-2 border-slate-900" style={{ background: c }} />
                  ))}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
