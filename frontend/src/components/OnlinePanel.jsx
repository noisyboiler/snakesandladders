import { motion } from "framer-motion";
import { TickingNumber, CountryFlags, flagOf } from "./OnlineBits";

// Round 69: a small, discreet online-players panel that sits beside the hero instead of
// a big box on top. Keeps privacy (names only for signed-in), the anonymous group, flags,
// and the signed-in challenge ability.
export function OnlinePanel({
  user,
  onlineUsers,
  onlineCount,
  signedCount,
  anonCount,
  onlineCountries,
  onGoogle,
  friendCode,
  friendQuery,
  setFriendQuery,
  foundFriend,
  setFoundFriend,
  findFriend,
  copyFriendCode,
  selectedExplorers,
  toggleExplorer,
  openChallengePicker,
  openGroupChallengePicker,
  setSelectedExplorers,
  challenging,
  wsLive = true,
  liveGames = [],
  onWatch,
  guestIdentity = null,
  meKey = null, // Round 150: authoritative "you" key from the server
  onChallengeWimp = null, // Round 173: email a friend a challenge
}) {
  const onlineDot = (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
    </span>
  );

  // Round 93 + 150: my own row in the shared list. Prefer the server's authoritative key
  // (works for signed-in and every guest), else fall back to the locally-built guest key.
  let guestTok = null;
  try { guestTok = localStorage.getItem("sl_guest_token"); } catch (e) {}
  const myKey = meKey || (user ? user.user_id : guestTok ? `guest-${guestTok}` : null);
  const isMeRow = (u) => !!myKey && u.key === myKey;

  // Round 69: a friendly note when the live game connection can't be made, so players
  // know World Match / challenges are unavailable right now (presence still works via HTTPS).
  const liveNote = !wsLive ? (
    <div className="mb-3 border-2 border-amber-400 bg-amber-100 px-2.5 py-2 text-[11px] font-semibold text-amber-900" data-testid="live-connection-warning">
      ⚠️ Live games (World Match, challenges, spectating) can't connect right now. You're still counted as online — try again in a moment.
    </div>
  ) : null;

  const sorted = [...onlineUsers].sort((a, b) => Number(Boolean(a.busy)) - Number(Boolean(b.busy)));

  // Round 87: the live-games list shown to EVERYONE. Signed-in users can watch directly;
  // signed-out visitors get a friendly prompt to join, then watch that game after joining.
  const WatchLiveBlock = (
    liveGames.length > 0 ? (
      <div className="mt-3" data-testid="watch-live-section">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="relative flex h-2 w-2 shrink-0"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span></span>
          <span className="font-display font-bold text-xs">Watch Live</span>
        </div>
        <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
          {liveGames.map((g, i) => (
            <div key={g.room_id} className="flex items-center gap-2 border-2 border-slate-900/20 bg-rose-50 px-2 py-1.5" data-testid={`watch-live-${i}`}>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-xs truncate">{g.players.map((p) => `${p.avatar} ${p.name}`).join(" vs ")}</div>
                <div className="text-[10px] font-semibold text-slate-500" data-testid={`watch-count-${i}`}>👥 <TickingNumber value={g.spectators} testid={`watch-count-num-${i}`} /> fan{g.spectators === 1 ? "" : "s"} watching</div>
              </div>
              <button data-testid={`watch-live-button-${i}`} onClick={() => onWatch(g.room_id)} className="toy-btn bg-rose-400 px-2 py-1 font-display font-bold text-[10px] hover:bg-slate-900 hover:text-white shrink-0">👀 Watch</button>
            </div>
          ))}
        </div>
      </div>
    ) : null
  );

  // Round 93: every live visitor shows as their own row — signed-in players with their
  // chosen name, anonymous guests with a random friendly name. ANYONE (signed in or not)
  // can select free players and challenge them to a game.
  if (!user) {
    const others = sorted.filter((u) => !isMeRow(u));
    return (
      <aside className="w-full shrink-0 lg:mt-2 border-[3px] border-slate-900 bg-white p-4 shadow-[0_5px_0_0_rgba(15,23,42,0.9)]" data-testid="online-panel">
        <div className="flex items-center gap-2 mb-2">
          {onlineDot}
          <span className="font-display font-bold text-sm">Online now</span>
          <span className="text-xs font-bold text-slate-500 ml-auto"><TickingNumber value={sorted.length} testid="online-count" /></span>
        </div>
        {liveNote}
        <div className="mb-2"><CountryFlags countries={onlineCountries} testid="guest-online-countries" /></div>
        <div className="space-y-1.5 max-h-[280px] overflow-y-auto" data-testid="online-list">
          {others.length === 0 ? (
            <p className="font-semibold text-slate-500 text-xs">Only you here — invite a friend!</p>
          ) : (
            others.map((u, i) => {
              const selected = selectedExplorers.includes(u.key);
              // Round 159/160: guests appear in the list but can't be ticked or challenged —
              // they must sign in to play online.
              const locked = !!u.guest;
              return (
                <div key={u.key || i} className={`flex items-center gap-2 border-2 px-2 py-1.5 ${u.busy ? "border-slate-900/15 bg-rose-50" : selected ? "border-slate-900 bg-emerald-100" : "border-slate-900/20 bg-slate-50"}`} data-testid={`online-player-${i}`}>
                  {!u.busy && !locked ? (
                    <button data-testid={`select-explorer-${i}`} onClick={() => toggleExplorer(u)} aria-label={`Pick ${u.name}`} className={`w-5 h-5 shrink-0 border-2 border-slate-900 flex items-center justify-center font-bold text-xs ${selected ? "bg-emerald-400" : "bg-white hover:bg-emerald-100"}`}>{selected ? "✓" : ""}</button>
                  ) : <span className="w-5 shrink-0" />}
                  {u.busy ? (
                    <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className="text-2xl shrink-0 leading-none" data-testid={`busy-snake-${i}`} title="In a game!">🐍</motion.span>
                  ) : (
                    <span className="text-lg shrink-0">{String(u.avatar || "🦊").startsWith("http") ? "🧭" : u.avatar}</span>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-xs truncate flex items-center gap-1">{u.name}{locked && <span className="text-[8px] font-extrabold bg-slate-200 text-slate-600 px-1 py-px rounded" data-testid={`guest-tag-${i}`}>GUEST</span>}</div>
                    <div className="text-[10px] font-semibold text-slate-500">{locked ? "Guests must sign in to play online" : <>{flagOf(u.country)}{u.busy ? " · in a game" : ""}</>}</div>
                  </div>
                  {!u.busy && !locked && (
                    <button data-testid={`challenge-button-${i}`} onClick={() => openChallengePicker(u)} disabled={challenging === u.key} className="toy-btn bg-emerald-400 px-2 py-1 font-display font-bold text-[10px] hover:bg-slate-900 hover:text-white shrink-0">
                      {challenging === u.key ? "..." : "⚔️"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
        {selectedExplorers.length > 0 && (
          <div className="mt-2 flex items-center gap-2 bg-emerald-100 border-2 border-slate-900 px-2.5 py-2" data-testid="group-challenge-bar">
            <span className="font-display font-bold text-xs on-bright" data-testid="group-selected-count">{selectedExplorers.length} picked</span>
            <button data-testid="group-challenge-button" onClick={openGroupChallengePicker} className="toy-btn bg-slate-900 text-amber-300 px-3 py-1.5 font-display font-bold text-xs hover:bg-emerald-500 hover:text-white">⚔️ Challenge!</button>
            <button data-testid="group-clear-button" onClick={() => setSelectedExplorers([])} className="font-bold text-xs underline on-bright-soft hover:opacity-70">clear</button>
          </div>
        )}
        {WatchLiveBlock}
        {/* Round 96: tell the guest who they're playing as, with a friendly nudge to join */}
        <div className="mt-3 border-[3px] border-slate-900 bg-amber-100 px-3 py-2.5" data-testid="guest-identity-card">
          <div className="font-display font-bold text-xs" data-testid="guest-identity-name">
            You're playing as {guestIdentity ? <>{guestIdentity.avatar} <span className="text-slate-900">{guestIdentity.name}</span></> : "a mystery guest!"}
          </div>
          <p className="text-[10px] font-semibold text-slate-600 mt-0.5 mb-2">Join free to collect coins, pick your own name and climb the leaderboard!</p>
          <button data-testid="online-signin-button" onClick={onGoogle} className="toy-btn w-full bg-emerald-400 px-4 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white">
            Join or Sign in — it's free!
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-full shrink-0 lg:mt-2 border-[3px] border-slate-900 bg-white p-4 shadow-[0_5px_0_0_rgba(15,23,42,0.9)]" data-testid="online-panel">
      <div className="flex items-center gap-2 mb-2">
        {onlineDot}
        <span className="font-display font-bold text-sm">Online now</span>
        <span className="text-xs font-bold text-slate-500 ml-auto"><TickingNumber value={sorted.length} testid="online-count" /></span>
      </div>
      {liveNote}
      <div className="mb-2"><CountryFlags countries={onlineCountries} testid="online-countries" /></div>

      {user && onChallengeWimp && (
        <button data-testid="challenge-wimp-button" onClick={onChallengeWimp} className="w-full mb-3 toy-btn rounded-xl bg-rose-400 border-2 border-slate-900 px-3 py-2 font-display font-bold text-sm hover:bg-slate-900 hover:text-white flex items-center justify-center gap-2">
          🐍 Challenge Wimp!
        </button>
      )}

      {friendCode && (
        <div className="mb-3" data-testid="friend-code-section">
          <div className="flex items-center gap-1.5 bg-amber-100 border-2 border-slate-900 px-2.5 py-1.5 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest on-bright-soft">Your code</span>
            <span className="font-mono-micro font-bold text-sm on-bright ml-auto" data-testid="my-friend-code">{friendCode}</span>
            <button data-testid="copy-friend-code" onClick={copyFriendCode} className="text-[10px] font-bold underline on-bright-soft hover:opacity-70">copy</button>
          </div>
          <div className="flex gap-1.5">
            <input
              data-testid="friend-code-input"
              value={friendQuery}
              onChange={(e) => { setFriendQuery(e.target.value.toUpperCase().slice(0, 6)); setFoundFriend(null); }}
              placeholder="Friend's code"
              className="flex-1 min-w-0 border-2 border-slate-900 px-2.5 py-1.5 font-mono-micro font-bold text-xs bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
            <button data-testid="find-friend-button" onClick={findFriend} className="toy-btn bg-sky-300 px-2.5 py-1.5 font-display font-bold text-xs hover:bg-slate-900 hover:text-white shrink-0">Find</button>
          </div>
          {foundFriend && (
            <div className="mt-1.5 flex items-center gap-1.5 bg-emerald-100 border-2 border-slate-900 px-2.5 py-1.5" data-testid="friend-found-card">
              <span className="text-lg">{foundFriend.avatar}</span>
              <span className="font-display font-bold text-xs on-bright flex-1 truncate">{foundFriend.name} {flagOf(foundFriend.country)}</span>
              <button data-testid="challenge-friend-button" onClick={() => openChallengePicker(foundFriend)} className="toy-btn bg-emerald-400 px-2 py-1 font-display font-bold text-[10px] hover:bg-slate-900 hover:text-white">⚔️ Play!</button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-1.5 max-h-[300px] overflow-y-auto" data-testid="online-list">
        {onlineUsers.length <= 1 ? (
          <p className="font-semibold text-slate-500 text-xs">Only you here — invite a friend or start a World Match!</p>
        ) : (
          sorted.map((u, i) => {
            // Round 93: own-row check works for signed-in (user_id) and guests (browser token key)
            const isMe = isMeRow(u);
            const selected = selectedExplorers.includes(u.key);
            // Round 159/160: guests can't be ticked or challenged — sign-in needed to play online.
            const locked = !!u.guest;
            return (
              <div key={u.key || i} className={`flex items-center gap-2 border-2 px-2 py-1.5 ${u.busy ? "border-slate-900/15 bg-slate-100 opacity-60" : selected ? "border-slate-900 bg-emerald-100" : "border-slate-900/20 bg-slate-50"}`} data-testid={`online-player-${i}`}>
                {!isMe && !u.busy && !locked ? (
                  <button data-testid={`select-explorer-${i}`} onClick={() => toggleExplorer(u)} aria-label={`Pick ${u.name}`} className={`w-5 h-5 shrink-0 border-2 border-slate-900 flex items-center justify-center font-bold text-xs ${selected ? "bg-emerald-400" : "bg-white hover:bg-emerald-100"}`}>{selected ? "✓" : ""}</button>
                ) : <span className="w-5 shrink-0" />}
                {u.busy ? (
                  <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className="text-2xl shrink-0 leading-none" data-testid={`busy-snake-${i}`} title="In a game!">🐍</motion.span>
                ) : (
                  <span className="text-lg shrink-0">{String(u.avatar || "🦊").startsWith("http") ? "🧭" : u.avatar}</span>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-xs truncate flex items-center gap-1">{u.name}{isMe ? " (You)" : ""}{locked && <span className="text-[8px] font-extrabold bg-slate-200 text-slate-600 px-1 py-px rounded" data-testid={`guest-tag-${i}`}>GUEST</span>}</div>
                  <div className="text-[10px] font-semibold text-slate-500" data-testid={`online-status-${i}`}>{locked ? "Guests must sign in to play online" : <>{flagOf(u.country)}{u.busy ? " · in a game" : ""}</>}</div>
                </div>
                {!isMe && !u.busy && !locked && (
                  <button data-testid={`challenge-button-${i}`} onClick={() => openChallengePicker(u)} disabled={challenging === u.key} className="toy-btn bg-emerald-400 px-2 py-1 font-display font-bold text-[10px] hover:bg-slate-900 hover:text-white shrink-0">
                    {challenging === u.key ? "..." : "⚔️"}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {selectedExplorers.length > 0 && (
        <div className="mt-2 flex items-center gap-2 bg-emerald-100 border-2 border-slate-900 px-2.5 py-2" data-testid="group-challenge-bar">
          <span className="font-display font-bold text-xs on-bright" data-testid="group-selected-count">{selectedExplorers.length} picked</span>
          <button data-testid="group-challenge-button" onClick={openGroupChallengePicker} className="toy-btn bg-slate-900 text-amber-300 px-3 py-1.5 font-display font-bold text-xs hover:bg-emerald-500 hover:text-white">⚔️ Challenge!</button>
          <button data-testid="group-clear-button" onClick={() => setSelectedExplorers([])} className="font-bold text-xs underline on-bright-soft hover:opacity-70">clear</button>
        </div>
      )}

      {WatchLiveBlock}
    </aside>
  );
}
