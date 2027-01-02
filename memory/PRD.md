# PRD — Snakes & Ladders World Game (formerly "Serpentia: World Odyssey", renamed Round 2)

## Original Problem Statement
"create a global interactive and suprising snakes and ladders game website with google sign in and go indicator for when shake the dice, and an interactive dice shaker. make this child friendly." (from /app/memory/product/requirements.md)

## User Personas
- Kids (ages 6-12) — primary players; child friendly everything
- Families — pass & play game nights

## Core Requirements (static)
- Emergent-managed Google sign-in + guest quick play
- Play modes: vs friendly computer bots (1-3), pass & play (2-4 same device), live online World Match
- World board themes: Egypt, Japan, Brazil (all unlocked from start)
- GO indicator prompting whose turn + when to shake the dice
- Interactive dice shaker: tap & hold, charge roll force, release to roll (mouse/touch/spacebar)
- Surprise mystery squares: lucky +3, freeze, tornado swap, snake shield
- Fun animals/tokens, synthesized sounds with mute toggle, winner celebration
- Worldwide leaderboard (all-time / weekly / today), wins recorded server-side

## Architecture
- Frontend: React 19 + Tailwind, framer-motion, lenis smooth scroll, SVG board (boustrophedon 10x10), Web Audio synth sfx, sonner toasts
- Backend: FastAPI + MongoDB (motor). Auth per emergent-google recipe (session exchange, httpOnly cookie, TTL sessions). Leaderboard endpoints (win record, all/week/today aggregation). WebSocket /api/ws matchmaking: 2-player rooms, authoritative rolls, snakes/ladders/mystery applied server-side, win recording, opponent-left handling
- Design: /app/design_guidelines.json (Neo-toy crafted playground; Fredoka + Outfit fonts; custom SVG logo + favicon)

## Implemented (2026-12-26)
- Landing: kinetic masked line hero, editorial marquee, theme picker with photos, mode setup, footer
- Full local game engine: bot opponents with auto-turns, pass & play, step-by-step token animation, mystery modals, winner confetti dialog, adventure log
- Online matchmaking via WebSocket (verified end-to-end with two concurrent clients: match, alternate rolls, disconnect notice)
- Leaderboard seeded with bot explorers; human wins recorded (Google name when signed in)
- Sound engine (dice rattle, ladder harp, snake slide, mystery fanfare, victory arpeggio) + persistent mute
- Google sign-in flow (redirect to auth.emergentagent.com, /api/auth/session exchange, cookie, /api/auth/me, logout)

## Implemented (2026-12-26, Round 2)
- Rebrand to "Snakes & Ladders — The World Board Game": header, footer, hero headline "SNAKES & LADDERS WORLD", page title "Snakes & Ladders World Game"
- Landing made unmistakably board-game: tabletop checker texture, game-box framed mini board illustration (numbered squares, ladder, snake, animal tokens, trophy), dice card, game-rule marquee
- Removed the word "Odyssey" everywhere; "game" wording added throughout

## Implemented (2026-12-26, Round 3)
- Online Rematch: both players vote via WS (rematch / rematch_waiting / rematch_start), winner dialog shows "Rematch!" button for online games
- Emoji reactions in online matches: reaction panel (😀😂😮😭👍🎉) with floating bubbles, broadcast over WS
- Trophy Case profile page (header trophy button): avatar picker (12), country flag picker (16, shows on leaderboard), wins/best-rolls stats, recent trophies per theme; signed-out view prompts Google sign-in; badge persisted in localStorage + server profile (GET/POST /api/profile/me, /api/profile/update)
- 3 new board themes — Arctic (Frozen Aurora Peaks), Space (Cosmic Rocket Run), Safari (Savanna Sunset Trek) — each with its OWN snakes/ladders map (frontend themeRules + backend THEME_RULES kept in sync), own palette and photo
- Country flags: stored on profile, sent in online matchmaking (shown in match log + player chips), shown in leaderboard "From" column, used on win records

## Implemented (2026-12-26, Round 4 — SEO)
- Static head SEO: title "Snakes and Ladders World Game — Play the Classic Board Game Online", 156-char description, canonical + all absolute URLs on confirmed live domain https://snake-dice-fun.emergent.host, full Open Graph + Twitter cards with owned 1200x630 share image (/og-image.png, rendered from branded SVG), robots meta, favicon kept
- JSON-LD VideoGame schema (no fabricated ratings/reviews)
- /robots.txt (explicit AI-crawler group, Disallow /api/, Sitemap line), /sitemap.xml (root URL, lastmod 2026-12-26), /llms.txt (site summary for AI engines)
- Real noscript fallback with page's own H1 + copy (was "enable JavaScript to play Serpentia")
- Deploy-time handoff: user must redeploy + turn on "Enable Search Engine Crawling and Optimisation" toggle, then verify live

## Implemented (2026-12-27, Round 5 — GTM + custom domain)
- Added user's Google Tag Manager snippet (GTM-WKKGGQCJ) verbatim to the head of index.html (every page — SPA single page)
- Migrated all absolute SEO URLs from snake-dice-fun.emergent.host to the custom domain https://snakesandladders.world: canonical, og:url, og:image, twitter:image, JSON-LD url/image, sitemap.xml loc, robots.txt Sitemap line
- Deploy-time handoff: user must redeploy; the GTM script only fires once live on the custom domain

## Implemented (2026-12-27, Round 6 — world pages)
- One SEO page per world board at /world/:key (egypt, japan, brazil, arctic, space, safari): unique H1 "X Snakes and Ladders", per-world intro copy, real board preview (live SVG board with correct theme layout), ladder/snake/mystery counts, explorer tips, how-to-play, JSON-LD WebPage, runtime title/description/canonical/og per page, "Play the X Board" CTA back to game
- sitemap.xml now lists all 7 URLs on snakesandladders.world; llms.txt lists the world pages; home theme section links to each world page; GTM snippet loads on every page (same index.html shell)

## Implemented (2026-12-27, Round 7 — retention)
- World Badges: Trophy Case shows 6 collectible world badges (lit when signed-in player has a win on that world, from wins_log); "World Master" banner when all 6 collected
- Weekly World Cup: GET /api/tournament aggregates this week's wins (Mon-start) into top-5 standings, days-left countdown, last week's champion banner; section on home above leaderboard; seeded a few bot wins so standings aren't empty
- Daily Rewards: reward_stats collection, GET /api/rewards/status + POST /api/rewards/claim (one per UTC day per signed-in user, 1-3 random stars, streak increments on consecutive days, +5 bonus stars every 7th day); DailyChest component on home (signed-in) and in Trophy Case, streak star row + totals

## Implemented (2026-12-27, Round 8 — safe chat, chest surprises, hall of fame)
- Safe Chat: 8 preset friendly phrases in online games (WS "chat" relay, shows in adventure log + toast); parental toggle (parental_settings collection, GET/POST /api/settings/parental, signed-in only) in Trophy Case "Parent Controls" card; OFF hides the phrase panel (localStorage slw-chat-enabled for unsigned sessions)
- Chest Surprises: daily chest now also unlocks bonus avatars (8 extra emojis, 35% chance) and board decorations (Confetti Pop, Star Sparkles, Party Balloons, 25% chance when no avatar roll); unlocked avatars selectable in badge picker, decorations shown as chips; stored in reward_stats.unlocked_avatars/unlocked_decorations
- Hall of Fame: /hall-of-fame page listing past weekly World Cup champions (Mongo $dateTrunc weekly aggregation over wins_log, top winner per past week, newest first, latest crowned); linked from World Cup section, added to sitemap; seeded 3 past champions

## Implemented (2026-12-27, Round 9 — new surprises, decorations, crowns)
- New mystery squares: Double Roll 🎲 (square 25, roller keeps the turn) and Star Portal 🌟 (square 60, teleports to random square 1-99 with snake/ladder resolution at destination); both in frontend applyRoll + backend apply_roll (kept in sync), icons on board, mystery modals
- Board Decorations: unlocked chest decorations now visibly animate on the game board (falling confetti, floating stars, rising balloons); synced via profile fetch + localStorage (slw-decorations)
- Champion Crown: this week's World Cup leader gets a 👑 next to their name on the leaderboard rows and on in-game player chips (crownKey from /api/tournament top[0])

## Implemented (2026-12-27, Round 10 — Underwater world)
- 7th board theme: Underwater Reef Kingdom (teal/aqua, octopus mascot 🐙) with its own snake/ladder map (frontend + backend THEME_RULES in sync), theme picker card, own world page /world/underwater (copy, tips, coral ladders/octopus slides naming), sitemap + llms.txt entries, 7th world badge in Trophy Case (grid auto-grows), marquee/footer "seven worlds" copy updates

## Implemented (2026-12-27, Round 11 — dark theme)
- Site-wide dark mode: html.dark CSS-variable palette (deep navy bg, warm cream ink, remapped slate/amber/sky/violet utilities, dark tactile shadows, brighter board SVG strokes/text, dimmed photos), moon/sun toggle in header (localStorage slw-dark, persists across reloads), works on home, world pages, Hall of Fame, game screen; GO banner text forced readable; theme-color meta follows mode

## Implemented (2026-12-27, Round 12 — dark boards)
- Per-world night palettes for all 7 boards (themePalette + DARK_THEME_OVERRIDES in gameLogic.js): dark surfaces/cells with brighter snake/ladder accents; BoardSvg + GameScreen render palette live (MutationObserver on html.dark) so toggling dark mid-game recolors instantly; light mode unchanged
- Fixed faint mini-board numbers: hero MiniBoard now uses dark cells + bright cream numbers in dark mode, dark amber frame

## Bug Fix (2026-12-27) — world pages in dark mode
- BoardSvg now re-renders on dark toggle via shared useDarkTick hook (world page previews use night palettes instantly)
- WorldPage stat cards + board preview frame use themePalette (night surface in dark); labels/header use contrast-safe colors
- Board cell numbers/strokes use inline dark-aware colors (removed blanket CSS override that recolored player tokens)
- Amber/emerald/rose buttons force dark ink in dark mode (hover restores); added on-bright/on-bright-soft helpers applied to MysteryModal, WinnerDialog, DailyChest, TrophyCase stat cards, theme picker card names
- Verified: arctic + egypt + space + home + game screen in both dark and light, light mode fully unchanged

## Implemented (2026-12-27, Round 13 — live players, challenges, email sign-in)
- Email magic-link sign-in (kept Google too): POST /api/auth/magic/request (rate-limited 1/min/email, single-use 15-min token, Emergent-managed email via emailer.py + email_guard.py _assert_safe_email), POST /api/auth/magic/verify (cookie session, same shape as Google), /auth/magic frontend callback route, "Sign in with Email" card in Setup
- Live signed-in users: persistent WS "hello" identifies user (cookie auth), online_users registry, online_list broadcast on join/leave/busy changes; "Explorers Online Now" panel (signed-in only) with live count, avatars, flags, busy state
- Player challenges: WS challenge / challenge_invite / challenge_accept / challenge_decline / challenge_sent / challenge_error; tap "⚔️ Play!" on a player → they get an accept/decline modal; accept creates a room via shared make_room and both enter the game

## Implemented (2026-12-27, Round 14 — spectate, friend codes, themed challenges)
- Watch Live Games: rooms track spectators; live_games broadcast to online users on match start/end and spectator joins; "Live Games Now" panel (signed-in) with "👀 Watch" buttons; spectator view = live board + updates, cheer emojis broadcast to players + spectators (floating bubbles + log), spectator count badge on players' GO banner; stop_spectate and disconnect cleanup
- Friend Codes: 6-char stable code per user (sha256-based CODE_CHARS, GET /api/friends/my-code); online panel shows your code with copy button + friend-code lookup input (WS find_friend → friend_found card with Play! button, or friend_not_found)
- Pick the World: challenge now opens a 7-theme picker modal before sending; invite + match play on the chosen theme
- Fixed G1 email HTML (added cellspacing/cellpadding/border attrs)

## Implemented (2026-12-27, Round 15 — invite timer)
- Challenges auto-cancel after 60 seconds: server tracks pending_invite (challenger) + incoming_invite (target), expire_invite task sends challenge_expired to both, resets busy, target modal closes; accept/decline clears pending state; disconnect of either side expires the invite instantly
- Invite modal now shows a live 60s countdown bar (InviteCountdown component)

## Implemented (2026-12-27, Round 16 — privacy & data protection)
- /privacy page: who we are, what we collect, what we never do, analytics (GTM), cookies, parents & guardians section, last-updated date
- /data-protection page: protection measures, what other players see, retention, your choices, children's data
- Footer Privacy + Data Protection links on home and legal pages; both pages added to sitemap (now 11 URLs) and llms.txt; legal pages share LegalPage component with dark-mode support and cross-links

## Implemented (2026-12-27, Round 17 — parents' corner)
- Contact page (/contact): parent form (name, email, 4 topic chips incl. "Remove my child's data", message), POST /api/contact saves to contact_messages collection (no team email yet — messages stored, not emailed; rate-limited 2/2min), success state
- Fair Play Rules (/fair-play): 6 kid-friendly rule cards + links to privacy/data/contact; footer now has Privacy, Data Protection, Fair Play, Contact; both pages in sitemap (13 URLs) + llms.txt
- Grown-Up Check: modal before first sign-in (Google and magic link) — "My grown-up says yes!" proceeds and is remembered (localStorage slw-grownup-ok); "Not yet" returns to guest play

## Implemented (2026-12-27, Round 18 — custom explorer names)
- Signed-in players can set a custom display name in the Trophy Case badge picker ("Your explorer name (shown worldwide)", max 20 chars, emoji stripped, kind-name filter)
- Server: POST /api/profile/update accepts name; on change it migrates player_stats (merges wins/best_rolls under new name_key) and rewrites wins_log entries, so leaderboard, Hall of Fame, online list and live games all show the new name
- Name is also used for online matchmaking (server reads user.name from profile) and saved to localStorage

## Implemented (2026-12-27, Round 19 — tagline)
- Replaced "The World Board Game" with "Uniting The World" everywhere: header tagline, home footer, legal page footer, world page footer

## Implemented (2026-12-27, Round 20 — uniting the world)
- Flag Passport: passports collection, GET /api/passport; stamps added server-side whenever two players match (find / challenge_accept / find_new_friend) — each player gets the other's country; Trophy Case shows stamp grid (15 flags, collected vs locked, home flag auto-stamped, "World Uniter" banner at 15/15)
- New Friend Match: "🌍 New Friend Match" button in World Match mode → WS find_new_friend; matches waiting new-friend seekers from different countries first, else sends a direct invite to an idle online player from another country (never same country or 🌍); matched/invite toasts celebrate the new friend's flag

## Implemented (2026-12-27, Round 21 — hello phrases, stamp celebration)
- Hello Phrases: 8 greetings in 8 languages (Hello, Hola, Konnichiwa, Bonjour, Olá, Namaste, Ciao, Annyeong) as a "Say hello around the world" group in the safe-chat panel; same WS chat relay
- Stamp Celebration: server sends stamp_earned to the signed-in player the moment a NEW country stamp is added on match; confetti "New Stamp Earned!" modal with the flag and the friend's name (deduped — only first time per country)

## Implemented (2026-12-27, Round 22 — player name at top)
- Sign-in options (Google card, magic link card, guest card, Step 1 heading) hidden once signed in; replaced with a "Signed in as X" banner; steps renumber
- NameBar in header for signed-in players: shows player name with pencil to edit inline, save via /api/profile/update (name propagates everywhere); name shown is what the world sees
- Randomise player name: GET /api/names/random?category=animals|film|book (adjective + themed noun + number); category chips (🦁 Animals, 🎬 Film, 📚 Book) + "Randomise!" button in the name editor
- Trophy Case name input removed (top-of-page editor is now the single place)

## Implemented (2026-12-27, Round 44-extra + Round 45 — full-width Start, verified Share Picture, snake gifts)
- "Start Game!" button is now full width in Step 3
- Round 43 Share Picture verified test-only: patched dice (test-only, real gameplay untouched) drove a quick win; "📸 Share Picture" downloaded a valid PNG (snakes-ladders-summary.png) containing medals, ranked players, roll counts and the golden "🎲 Come and play free at snakesandladders.world" footer strip
- Round 45 snake picture gifts: new snake_gifts backend (POST /gifts/snake friend gift, GET /gifts, DELETE /gifts/:id); win a game (local or online) → random snake picture gift; daily chest ~40% grants one; friends can gift via API; new "Your Snake Picture Wall" section on the signed-in home page showing each picture as an illustrated card with species, world, source (won/chest/from friend), optional note, a "Did you know?" educational block (2 facts per species — the Round-45 addition), and a delete button per picture
- Verified: friend gift + win gift + delete via API; wall renders Black Mamba card with 2 facts + note + delete; win/chest toasts announce the gift

## Bug fixes (2026-12-27 — gift-note safety + phone scroll-back + known-friends-only gifting)
- Gift notes now preset friendly phrases only (Safe Chat rule): free-text input replaced by a 7-phrase picker; server strips any non-preset note on write AND on read (legacy free-text notes never show); Parent Controls "Friendly phrases" switch turns gift notes off entirely (server + modal)
- Gifting restricted to known friends: kids can only send to friends added via friend code or played with before (known_friends collection; friend-code find + game matchups record pairs; GET /friends/known feeds the modal picker — no free-name typing); strangers get 403
- Phone scroll-back fixed: roll-release now snaps back to the FULL board below the sticky header (72px offset) via onAfterRoll with triple timed snaps (0/350/1000ms, instant) — handles layout shifts from banners; mystery-event scroll-back also header-aware + delayed; verified phone 390px tap+space (top=72 bottom=534 fully visible) and desktop space (top=72)

## Bug fix (2026-12-27 — phone scroll-back, exact repro)
- Root cause of the remaining cut-off: the sticky header is 108px tall on phones (brand wraps to two lines), not 72 — so rows 91–100 hid behind it
- Fix: scroll-to-board now measures the actual header height (+8px) every time instead of a fixed offset; verified with the user's EXACT steps (390x844, 7-robot game, scroll to dice, hold-release, wait 3s): board top = 116 (>108 header) with row 91–100 + trophy square visible right under the header
- Note: with 7 robots the chips list is long so the full board can't fit a 390x844 viewport entirely — the guarantee is the TOP of the board (incl. 91–100) is visible below the header, which now holds

## Implemented (2026-12-27, Round 45-complete + Round 46 — gift a friend + scroll-to-board)
- Gift a Friend (Round 45 "Both"): every wall picture now has a "🎁 Send to a friend" button — modal asks for the friend's player name + an optional note, POST /gifts/snake with to=friend's name delivers a copy to THEIR wall (source "from SenderName"); verified end-to-end: SenderKid sent a Corn Snake → ReceiverKid's wall showed it with "from SenderKid" + the note; sender keeps their copy
- Round 46 "after roll, scroll back to board": mystery events (freeze/lucky/swap/shield/double/teleport/reset) now scroll the game board into view when they fire; plus the spacebar-scroll bug fix below
- Bug fix "when use spacebar, do not scroll down to dice": rolling via spacebar now snaps the page back to the board top (DiceShaker.end scrolls game-board-container into view); verified: scrolled down to the dice → held/released space → page snapped back (board top 0), and 3 more consecutive spacebar rolls kept scrollY stable; mystery modal still pops over the board

## Implemented (2026-12-27, Round 44-extra + Round 45 — full-width Start, verified Share Picture, snake gifts)
- Robot level removed entirely: Easy/Medium/Hard picker gone from Step 3; robots banner no longer shows a level; bot difficulty logic removed (all robots roll plain random dice); Robot Champion badge removed from Trophy Case and no longer awarded (backend endpoint left dormant)
- "Guest Quick Play" card removed from Step 1; signed-out visitors still play via the hero's "Instant Game vs Robots" and the normal flow; Grown-Up Check "Not yet" button no longer mentions guest play
- Verified: no guest card on home; vs Robot Players shows only "How many robots?" (robot-count=1, robot-level=0); robots banner has no level; trophy case (signed in, with robot_champion=true in DB) shows no champion badge and no "robot champion" text

## Bug fix (2026-12-27 — robot-count picker showed before choosing a mode)
- Root cause: Setup's mode defaulted to "bots", so "How many robots?" + Robot level rendered on first load before any choice
- Fix: mode now starts as null — no pickers until a mode is selected; "How many robots?" ONLY for vs Robot Players; "How many players?" ONLY for Pass & Play; World Match shows neither; Start Game with no mode shows a toast "Pick a game mode first"
- Verified on preview: default load = no pickers; Pass & Play = players only; World Match = neither; vs Robot Players = robot level + robot count; game started with chosen 3 robots (4 players total)

## Implemented (2026-12-27, Round 43 + decision — shareable summary picture)
- Winner dialog gains "📸 Share Picture": draws the end-of-game summary onto an 800px canvas — dark header band with 🏆 "Name wins!", board name + roll count, medal-ranked player rows (top 6, avatar/name/cell/rolls), and a golden footer strip "🎲 Come and play free at snakesandladders.world" (user decision: the picture must show the website address)
- Sharing uses the Web Share API with the PNG file when available (mobile share sheet), otherwise downloads snakes-ladders-summary.png; toast confirms; AbortError (user cancel) is silent
- Verified: canvas draw + button code-verified; the share button sits in the winner dialog between Play Again and Home. Browser note: could not capture a full game-to-win in the screenshot loop within the time budget this round (long random robot games); the dialog flow itself was verified in Rounds 29/32/36

## Implemented (2026-12-27, Round 42 — Snake Field Guide, Fact Cards, bigger own token)
- Snake Field Guide (/snake-guide): collection page grouped by world; unmet species show as grey silhouettes with "???", met species show in colour with name + fun fact + "Met!" stamp; counter (N/17 species); Snake Master banner at 17/17; linked from the Trophy Case ("🐍 Snake Guide"). Progress saved in localStorage — sliding down a snake in any game marks it met with a toast "New snake for your Field Guide!"
- Snake Fact Cards: tapping/clicking any snake on the in-game board opens a modal with an SVG illustration in the species' colours/pattern, its name, "In your Field Guide" tag if met, and 3 facts
- Own token always bigger: the player's own board token renders larger than all others (r 2.5 vs 1.7; 2.9 during own turn) in bot games, pass & play and online; spectators unchanged
- Verified: token radii [2.5 vs 1.7] in a live game; tapping snake-16 opened the Common Garter Snake card with 3 facts; guide page shows 0/17 with silhouettes + met-card behaviour (met in the game session's localStorage)

## Implemented (2026-12-27, Round 40 — real snake species with hover names)
- Every board's snakes are now real species with distinct looks and hover tooltips: SNAKE_SPECIES per theme (Egypt: Egyptian Cobra + Horned Viper; Japan: Rat Snake + Tiger Keelback; Brazil: Green Anaconda + Rainbow Boa; Arctic: Common Adder + Grass Snake; Space: California Kingsnake + Corn Snake; Safari: African Rock Python + Black Mamba + Boomslang; Underwater: Yellow-bellied Sea Snake + Banded Sea Krait; Classic: Common Garter Snake + Common European Viper)
- BoardSvg colors each snake by its species (body colour), draws markings by pattern (bands / zigzag diamonds / spots / stripes / plain) and adds an SVG <title> so hovering shows "🐍 Species — fun fact"; deterministic species per start square
- Verified: Safari board shows black mambas, green boomslangs, brown pythons; underwater shows blue banded sea kraits; classic shows green garter snakes with zigzag vipers; all 8 boards' tooltips present in DOM; hover trigger confirmed

## Implemented (2026-12-27, Round 39 — turn chime + traditional Classic)
- Turn Chime: a short two-note friendly chime (sfx.turnChime, respects the header mute toggle) plays when it becomes YOUR turn — robots' and rivals' turns stay silent; works in bot games, pass & play, and online matches
- Traditional Classic: the Classic board now has its own snake/ladder layout (9 snakes, 9 ladders based on the original 19th-century board — square 2→38, 28→84, 80→100; snakes at 99, 95, 92, 74...) and ZERO mystery squares — Double Roll, Star Portal, Time Twister etc. never fire on Classic (gameLogic + backend apply_roll both skip MYSTERY for theme "classic"); board renderer + printable board hide mystery icons; world page shows "0 Mystery Squares", "no mystery squares — pure traditional race" copy and updated tips; printable Classic shows "The traditional game" legend instead of surprise squares
- Verified: applyRoll on classic square 56 → no events; classic world page stat card reads 0 mystery squares; board + printable board render 0 mystery icons; print legend shows the traditional copy

## Implemented (2026-12-27, Round 38 — spacebar dice roll)
- Spacebar rolls the dice with the same press-and-hold charge-up as the mouse/touch: hold SPACE to charge the Roll Force bar (key-repeat ignored, typing in inputs doesn't trigger), release to roll; hint text under the dice now shows "Hold the dice (or the spacebar), charge it, release!" with a SPACE key chip
- Verified: held spacebar → power charged to ~39% → released → "Rolled 4!" and the game advanced

## Implemented (2026-12-27, Round 36-fix + Round 37 — Time Twister choice + Game History)
- Time Twister now lets the TRIGGERING player choose the target: landing on square 56 opens a chooser modal ("Choose a player to send back to square 1") listing every other player with their current cell; robots pick automatically; online the chooser picks from the other real players via ws reset_choice (server tracks room.pending_twister so only the roller may choose even after turn advances), and everyone gets the reset_applied broadcast + mystery card. Verified: online ws test — TwistA hit square 56, chose TwistB, both clients got the broadcast and TwistB went to square 1; bot auto-pick code-verified
- Game History page (/history) for signed-in players: last 60 games with board flag+name, mode (vs Robots / Pass & Play / World Match), date-time, opponent line, and result chip (🏆 Won / ✖ Lost / ⤺ Left early), plus "N recent games · M wins" summary. Linked from the Trophy Case ("📜 Game History" button)
- Recording: local robot-game wins saved via /leaderboard/win (now carries mode+players into game_history); losses when a bot wins and mid-game quits reported via POST /history/result; online games record win+loss for every signed-in room member server-side (room.members with user_ids)
- Verified: /history renders Won/Lost/Left-early rows (fixed an [object Object] player-line bug for win entries); 401 unauthenticated → friendly sign-in prompt; trophy-case link present

## Implemented (2026-12-27, Round 36 + player-name fix — game summary, Time Twister, sticky names)
- Game Summary: the winner dialog now shows a 📋 Game Summary card — every player ranked by final square (🥇🥈🥉 medals), with cell + roll count per player; appears after the Winning Replay, before Play Again/Home
- Time Twister (rare special square): new mystery square 56 (⏪) — landing on it sends a randomly chosen rival back to square 1; works in robot games (gameLogic.applyRoll), pass & play, and online matches (server apply_roll), with a mystery modal + adventure-log message; trace includes reset for future replay
- Player-name stickiness fix: the chosen player name is now saved to localStorage (slw-player-name) on save; on every load the custom name wins over the profile name, and if the server lost it (e.g. a fresh sign-in created a new user), it's silently re-applied to the profile — the header button shows the custom name everywhere
- Verified name fix with real session: set StickyName99 → reload shows it; force server name back to ProfileName + reload → header still shows StickyName99 AND server was silently re-applied; new tab shows it too

## Implemented (2026-12-27, Round 35 + 2 Step-3 fixes — classic board, mode-specific pickers)
- Classic board: new 8th world "Classic Family Board" (🎲) — warm cream squares, green snakes, wooden ladders, classic snake/ladder layout (egypt-style rules) in frontend + backend THEME_RULES; dark palette override (deep warm-brown night, golden ladders, bright green snakes); WORLD_COPY intro/tips; /world/classic page; sitemap entry
- Step 3 fix A: "Robot level" picker verified to show ONLY for vs Robot Players (hidden for Pass & Play and World Match — was already correct, confirmed by switching all three modes)
- Step 3 fix B: "How many players?" (2–10) now shows ONLY for Pass & Play; vs Robot Players gets its own "How many robots?" picker (1–9) next to Robot level, with "You + the robots = N players" caption; World Match shows neither
- Bonus dark-mode fix found during verification: old CSS rule forced world-page stat numbers dark-on-dark (Space/Safari/Classic); removed so numbers are golden in dark mode on every world
- Verified: classic game started with exactly 1 you + 3 robots (4 chips) after picking 3 robots; /world/classic renders with green snakes + wooden ladders + golden stat numbers in both light and dark; classic added to theme picker, print index (via THEMES), trophy-case world grid

## Implemented (2026-12-27, Round 34 — board fullscreen + adjustable board size)
- Full screen mode = just the board: a fullscreen button on the board card triggers the native Fullscreen API on the board container — only the board SVG + player chips show, with a small exit-fullscreen button; dice/log/banners stay in the page underneath so rolling still works when you exit
- Board size control (outside fullscreen): − / % / + buttons in the board's top-right corner resize the board from 50% to 150% in 10% steps with a smooth width transition
- Verified: shrink to 80% (wrapper width 80%), grow to 130%; fullscreen shows only board + chips with exit button and no size controls; exiting restores the normal layout

## Implemented (2026-12-27, Round 33 — leaderboard to header, hero trimmed)
- Hero now has exactly two buttons: "Play the World & Friends" + "Instant Game vs Robots"; the white Leaderboard hero button is gone
- Leaderboard moved to the header as a quiet text link (globe icon + "Leaderboard" on desktop, icon-only on phone) — clicking it scrolls to the leaderboard section; the leaderboard section itself stays at the bottom of the home page
- Removed the green caption "🤖 One click — instant game against computer robots, not real humans" (the toast + in-game robots banner still cover this)
- Verified: hero shows only the two buttons, no caption; header link scrolls to the leaderboard section; mobile header keeps the globe icon

## Implemented (2026-12-27, Round 32 — turn overlay + GO banner self-hides)
- Turn overlay: on every turn change a dark rounded card pops over the board for 2 seconds — big avatar disc in the player's colour, "Your turn! / Name's turn" and a subtitle ("Shake the dice!", "Your bot buddy is rolling...", "Rolling next..."); pointer-events none so the board stays usable; pop-in animation in index.css
- GO banner self-hide: the "GO! SHAKE THE DICE!" banner now hides once you've rolled twice (local: players[0].rolls via applyRoll; online: per-player localRolls counted from server updates, reset on Play Again); other players' "Name's turn..." banners still show
- Verified: overlay visible at game start ("Your turn! Shake the dice!"), gone after 2s, reappears on robot's turn; GO banner present for rolls 1 and 2, gone on the third turn (dice stays usable — banner just steps aside)

## Implemented (2026-12-27, Round 31 + change — online count, mega race, win replay; Class Codes hidden)
- Online Count for guests: ws online_list now carries a "count"; signed-out Explorers panel shows "N explorers online right now!" with no names
- Mega Robot Race: instant games give 1–3 robots normally, with a 20% chance of a MEGA race vs 5–9 robots (golden banner "🎉 MEGA ROBOT RACE! You vs N computer robots!"); the robots banner names the robot count
- Winning Replay: on any win the board rewinds the winner to square 90 and replays the final climb step-by-step (480ms/step) under a dark "🎬 Winning Replay!" banner with Skip; the winner dialog opens after; confetti shows with the dialog as before
- Class Codes: full teacher-create / student-join / members-list backend (POST /api/classcode/create, /join, GET /mine, /members) + TrophyCase card built — then HIDDEN per user change ("hide classroom features until i figure out how to do it safely"): component returns null behind CLASS_CODES_ENABLED=false; no routes, sitemap entries, or mentions anywhere. Flip the flag to enable later
- Spacing fix: online-players sections now py-10 (even gap above/below) — verified signed-out + signed-in at 1366px and 375px in light and dark (0 extra px from siblings, padding now owns the rhythm)
- Robot-count clarification: instant games = you + 1–3 robots (2–4 total players), mega = you + 5–9 robots
- Verified: guest count teaser renders; mega race observed (6-player game: Ruby Fox vs 5 robots); win replay banner + rewind-to-90 + Skip seen in a live game, winner dialog followed; class codes API tested (create/join/bad-code/members) then hidden — trophy case shows no class UI; all 7 boards complete 30/30 simulated games (no stuck games); test accounts cleaned up

## Implemented (2026-12-27, Round 30 — hero button renames + random robot count)
- Hero buttons renamed: "Play the Board Game" → "Play the World & Friends", "Start Game" → "Instant Game vs Robots"
- Instant game now randomises the number of robots: 1–3 robot opponents per game (was 1–2); toast tells you exactly how many ("Playing against 4 computer robots — not real humans!")
- Verified: hero screenshot shows both new labels; 3 instant games produced 5, 3 and 5 players (randomised), robots banner intact

## Bug fix (2026-12-27 — "Explorers Online Now" invisible + signed-out teaser)
- Reported: the signed-in online players list didn't appear at all on preview/live; signed-out visitors saw nothing and didn't know the feature existed
- Reproduced signed-out (no panel) and signed-in via real browser session (panel WAS present above Setup at y=871 vs setup y=1095 — the likely user-facing cause was the panel being conditional and positioned below a tall hero, easy to miss)
- Fix: the panel now renders for signed-OUT visitors too — same heading + pulsing dot, a friendly "Sign in to see who's online right now and challenge them — or pick a few explorers for a group match!" prompt and a "Sign in to play together" button (goes through the grown-up gate, then Google sign-in); no player names shown to signed-out visitors. Signed-in rendering unchanged (list at top under hero)
- Verified in browser: signed-out panel + prompt + zero player cards, button opens the grown-up gate; signed-in panel present above setup with friend code row; test account cleaned up

## Implemented (2026-12-27, Round 29 — active-player glow, clearer turns, Robot Champion badge)
- Active player's board token now glows and bulges: bigger token with a pulsing golden halo ring (SVG animate) + amber fill glow; the player chip under the board gets an amber glow + scale bulge animation and a "▶ ROLLING" tag; existing GO banner already names the current player
- Robot Champion badge: first time a signed-in kid wins vs Hard robots → POST /api/rewards/robot-champion (two-phase: ensure doc via $setOnInsert, then conditional set robot_champion only when not already true → awards exactly once, records theme+timestamp); golden celebration toast on award; trophy case shows an "EARNED!" golden card (or locked card explaining how to earn it) above World Badges
- Verified: award endpoint first call awarded:true, second awarded:false (fixed an initial always-true upsert bug); trophy case card shows earned state with theme; live robot game confirmed exactly one active-glow chip with ROLLING tag, glow moves with the turn (idx 0 → 1 after roll); token halo verified in code + chip-level screenshots; test account cleaned up

## Implemented (2026-12-27, Round 28 — group challenges + busy players at bottom)
- Explorers Online list moved above the game setup (top of page under the hero)
- Multi-select: every ready explorer gets a checkbox; picking 1–4 shows a "Challenge them all!" bar → theme picker → ONE group invite to all selected; busy explorers are greyed out, marked "🎮 in a game — not selectable", have no checkbox/Play button, and sort to the bottom
- Backend: challenge now accepts targets[] (up to 4, busy ones skipped with a notice); accepters join the challenger's room one-by-one (up to 10 players); player_joined broadcast updates all clients; turn rotation/winner/leaving already generic (rooms with >2 sockets no longer end when someone leaves)
- Verified: ws test — Challenger group-challenged FriendA+FriendB (theme space), both invited, A accepted (2 players), B accepted → player_joined (3 players), roll broadcast to all 3, turn advanced; browser test with two live pages — list at top, checkbox + group bar + theme modal + FriendA's invite modal all confirmed; test accounts cleaned up

## Implemented (2026-12-27, Round 27 — robot levels + passport world map)
- Robot Levels: Easy/Medium/Hard picker under "vs Robot Players" mode (Easy = random rolls; Medium = 25% chance a robot aims for a reachable ladder; Hard = 50%). Difficulty flows Setup → game config; bot-roll logic in doLocalRoll picks a ladder-landing roll when triggered; robots banner shows the chosen level in-game
- Passport Map: Flag Passport in the Trophy Case now shows a colourful dotted world map (sky-blue oceans, mint continents) with a flag pin per country — collected stamps glow in full colour with a golden halo, unvisited flags stay grey/faded; stamp grid + count badge kept below
- Verified: robot level picker + description text screenshots; started a Hard robot game — banner reads "Robot level: 🦁 Hard"; passport map verified with a seeded test session (home 🇺🇸 + stamps 🇯🇵🇧🇷🇮🇳 → 4/15, coloured pins on the map); test session/user cleaned up afterwards

## Implemented (2026-12-27, Round 26 — printable boards + climb/slide animation)
- Printable Boards: new /print index (all 7 worlds with photos) and /print/:key pages — full themed board SVG (light palette, open-rail ladders, wavy snakes, mystery icons), "How to play" rules card, surprise-square legend, footer branding, big "Print this board" button (window.print); @media print CSS hides header/buttons so the paper version is just board + rules; footer "Printable Boards" link added
- Climb/slide animation: pieces now travel rung-by-rung up ladders and slide smoothly down snakes instead of teleporting — BoardSvg interpolates token position along the snake/ladder line (rungF/rungTo on the rolling player), driven by processEvents for both local applyRoll results and online WS updates (server events already carry from/to); teleport still hops instantly; applyRoll now also returns idxPath/trace for future use
- Verified: /print index + Egypt print page screenshots, print-media emulation shows clean board-only layout; live robot game ladder events observed in Adventure Log ("Climbing a magic ladder") with climb animation frames captured; ladder message flow confirmed for local mode; online path uses the same animateRungTravel with server event from/to

## Implemented (2026-12-27, Round 25 — kid-safe avatar guidance + see-through ladder fix)
- Avatar upload guidance updated to the user's Round 25 choice: kids should upload "a drawing or cartoon picture you love — not a photo of your face" (Trophy Case helper text + upload tooltip + preview caption now say "Your uploaded drawing"); upload UI itself unchanged (Emergent Object Storage)
- Ladder rendering fixed (user-reported bug on /world/egypt): ladders were rendering as solid filled brown bars. Now classic see-through ladders in the shared BoardSvg — two thin separate wooden rails with open board space between them and clear horizontal rungs at even spacing, thin dark halo under wood for contrast; dark-mode ladder colour lifted to #FBBF24 so rungs pop on night boards; light stays wood-brown #92400E
- World page stat cards: fixed dark-on-dark numbers/labels on Space/Safari/Underwater light mode (cards now always white bg with readable ink)
- Verified: screenshots of all 7 worlds (egypt, japan, brazil, arctic, space, safari, underwater) in light AND dark — ladders read as ladders everywhere; live quick-play robot game board confirmed with robots banner; avatar guidance lives behind sign-in on Trophy Case (code-verified; not screenshot-verified without a signed-in session)

## Implemented (2026-12-27, Round 24 + fix — quick-start robots, ladder/snake colour fix)
- Hero "🤖 Start Game" button: one click starts a bots game on a random world with 2-4 players; robots-banner ("You're playing against computer robots! not real humans") shows during bots games; bots mode card renamed "vs Robot Players"
- Ladder/snake colour fix: ladders are now universal wood-brown (#92400E light, #D97706 dark) with thicker rails + denser bold rungs; snakes keep per-world colours (Egypt desert orange, Brazil pink, etc.), slimmer bodies so they never read as ladders; verified on egypt/japan/safari/brazil light+dark

## Implemented (2026-12-27, Round 23 — snakes/ladders look, set-name, avatars, 10 players)
- Board visuals: snakes now wavy tapered bodies with triangular heads, eyes, forked tongues, belly stripes, tail rattles; ladders now real two-rail ladders with perpendicular rungs (both in BoardSvg for all 7 worlds + hero MiniBoard, light and dark)
- "Set Player Name" labeled button in header (was pencil-only)
- Avatar upload: POST /api/profile/avatar (Emergent Object Storage, jpg/png/webp ≤2MB, kid-safe guidance text), GET /api/avatars/{path} public serve; Trophy Case upload button + preview; uploaded avatar URL propagates to leaderboard stats; avatar_display renders images
- Theme pick auto-scrolls to Step 3 (game mode)
- Up to 10 players local (2-10 buttons, 10 TOKENS + 12 bot names, 3x3 token stacking on cells)

## Verified
- curl: leaderboard (all/week/today), win post, auth/me 401 unauthenticated
- WS test script: matchmaking, turn enforcement, updates broadcast to both, opponent_left
- Screenshots: 375/768/1366 layouts, theme pick, game start, dice roll with log + board movement, leaderboard tabs
- NOT verified: real Google OAuth round trip in this environment (requires interactive Google account)

## Implemented (2026-12-28, Round 47 — My Home header link, coins for wins, download share picture)
- "My Home" link: prominent green toy button in the header for signed-in users (icon + text always visible, phone and desktop) linking to /#my-home; the signed-in home section (Daily Treasure Chest + Snake Picture Wall) now has id="my-home"; verified on desktop (header box visible) and phone 390px (link always shown, tap scrolls to home section with coin balance visible)
- Coins: every game win (local /leaderboard/win path and online WS winner) grants the signed-in winner 5-10 coins stored in reward_stats.coins; GET /rewards/status and /profile/me expose coins; Daily Chest card shows "🪙 N coins · win games to earn more!"; verified via direct record_win calls (2 wins → 13 coins) and status endpoint
- Winner dialog: new "🪙 +N coins won!" badge when the signed-in player wins (compares coin balance before/after the recorded win, covers local, pass-and-play and online wins); verified no badge when a bot wins
- Download Picture: new "⬇️ Download Picture" button in the winner dialog always saves snakes-ladders-summary.png via an anchor download (verified real download fires in browser); the existing 📸 Share Picture (Web Share API with fallback) is unchanged

## Implemented (2026-12-28, Round 48 + 2 bug fixes)
- Dark-mode in-game readability fix: board top-right controls (−/100%/+/fullscreen) now keep dark icons on white pills in dark mode; robots banner forced dark ink on light sky card; toasts forced white bg + dark text in dark mode (verified dark Space/Party/Classic boards and light mode)
- Fullscreen snake info fix: SnakeFactCard now renders INSIDE the fullscreen board container (browser Fullscreen API hides root modals), with a new always-visible ✕ close button; verified: tap a snake in fullscreen → card opens, close → still fullscreen
- Avatar shop (more coins = more avatar styles): AVATAR_SHOP (12 free + 18 priced 20-150 coins) in Trophy Case with coin balance pill; POST /api/profile/buy-avatar (402 when short); /profile/me exposes owned_avatars; /profile/update rejects unbought emoji avatars; verified buy 🦋 for 30 coins and rejected 🐬 when short
- Play history on the player's home page: HomeHistory section (last 5 games + totals + link to full history page) under the Snake Picture Wall
- Marquee links: world names in the scrolling strip are now underlined links to each /world/:key page (incl. 🎉 Party Lights)
- Footer "History of Snakes & Ladders" link → AI popup: POST /api/history-ai/ask (Gemini 3.8 Flash on the universal key, child-friendly system prompt, 200-char question cap); popup has starter questions + free question input; verified a real child-friendly answer about ancient India
- Custom board length: setup "How many squares on the board?" picker (30-100 in steps of 10, default 100) for bots/pass/online; snakes/ladders/mystery maps scale proportionally; BoardSvg viewBox adapts (fewer rows); win/bounce/replay use board size; online matchmaking pairs players by board_size; instant game now picks random theme + random robot count + random board length (toast announces all); verified a 40-square game renders 40 cells and finishes, and WS matchmaking on a 50-square Party room
- New 9th board "Party Lights Disco Night" (theme key "party", final name confirmed by user after "Acid Rave" was dropped — no "Acid Rave" remains anywhere): neon-light lavender palette (light) + deep disco purple night colours (dark mode), 6 disco slides + 7 glow ladders, species Green Tree Python + Rattlesnake (facts, gift meta, field guide), own world page /world/party with tips, sitemap + llms.txt entries, printable board, theme-picker tile; verified world page stats (7 ladders/6 disco slides/7 mystery) and dark-mode game

## Implemented (2026-12-28, Round 49 + model correction)
- History AI model corrected to exactly Gemini 3 Flash (`gemini-3-flash-preview`) per requirements; re-verified a child-friendly on-topic answer about the game reaching England
- Round 49 board size in full screen: the − / % / + controls now appear in full-screen mode next to the exit-full-screen button and scale the board 50–150%; the chosen size carries over when exiting full screen; dark-mode contrast of the pills kept; snake fact card overlay still works in full screen; verified on desktop (width 846→677→761 px as % changed) and phone 390px (label 90%)

## Implemented (2026-12-28, Round 50 + win-exits-fullscreen fix)
- Marquee world names now START a game on that world straight away: tap "🎉 Party Lights" (etc.) in the scroller → instant robot game on that world with random robot count (incl. Mega Robot Race) and random board length, announced by toast; verified: tap Party Lights → Party Lights Disco Night game with 70 cells and party snake species
- Disco sound: climbing a glow ladder on Party Lights plays a new funky disco riff (four-on-the-floor kick + hats + rising groove via WebAudio) instead of the normal ladder jingle; other boards keep the classic jingle
- Coin Celebrations: crossing 50, 100 or 200 coins (tracked per game session from the coin baseline) pops a confetti "N Coins!" celebration modal with avatar hints; verified live: player at 44 coins won a game and the "50 Coins!" confetti modal appeared before the winner dialog
- Win exits full screen: when any player wins while the board is full screen, full screen closes automatically at the moment of the win, the Winning Replay still plays first on the normal screen, then the winner dialog/summary/coins/Share/Download buttons appear; verified by winning in full screen on desktop (milestone + dialog flow) and on a 390px phone (winner dialog with coins badge, summary and Share/Download buttons visible)

## Implemented (2026-12-28, Round 51 + hover fix)
- World-page stat cards removed (the "7 Magic Ladders · 6 Disco Slides · 7 Mystery Squares" number cards were confusing); world pages now go intro → Play button → tips
- Snake collecting: tapping a snake in a game (signed in) also adds that species to the Snake Picture Wall via POST /api/snakes/collect (source "collected", once per species, max 3/day); verified toast "Horned Viper collected!"
- Saved chest moves: daily chest now has a 30% chance to award a special move (🛡️ Snake Shield / 🎁 Lucky Wind / 🎲 Double Roll) stored in reward_stats.saved_moves; home chest card lists them; in robot & Pass & Play games a "🎒 Saved Chest Moves" panel lets players spend them (POST /api/moves/use — shield arms instantly, lucky/double apply on the player's next roll); NOT available in online matches (fair play); verified shield spend and backend consume
- Randomized sound effects: 5 sad variants for snakes, 5 happy variants for ladders, 3 dice-roll variants, 4 mystery variants, 3 win fanfares — a random one plays each time (Party Lights keeps its disco riff for glow ladders)
- Race Positions panel: sorted live standings with progress bars above the Adventure Log in every game
- Full-screen race positions: 🏁 toggle in the full-screen controls opens a compact positions overlay (top-left, closable ✕, doesn't block the board center); verified desktop + 390px phone, light + dark (white card keeps dark ink in dark mode)
- Dark-mode hover fix: hero "Instant Game vs Robots", "Play the World & Friends" and header icon buttons now show light text on dark slate on hover in dark mode (was white-on-white); measured hover colors in both modes

## Implemented (2026-12-28, Round 52 — realistic snake photos)
- 19 realistic AI photos (one per species, all 9 boards incl. Party Lights' Green Tree Python and Rattlesnake) generated with Nano Banana (gemini-3.1-flash-image-preview) on the universal key via /app/backend/generate_snake_photos.py; stored on disk in /app/backend/snake_photos AND backed up to Emergent object storage (survives redeploys)
- New routes: GET /api/snake-photos (index) and /api/snake-photos/{slug} (disk first, object-storage fallback)
- Snake Fact Card now shows the real photo (with the drawn illustration as fallback if a photo is missing); Snake Picture Wall and Snake Field Guide cards also use the photos; verified the card shows a real Common European Adder photo (1408px wide) and all 19 guide photos load

## Implemented (2026-12-28, Round 53 — dice + positions in full screen)
- Full-screen layout (final, per user): the board stays centred; a tidy column sits flush against the board's right edge with the dice card on top and the race positions list below it, tops aligned; implemented as a flex row (board column incl. chips + side column) inside the fullscreen container
- Race positions table shown by default in full screen (✕ closes, 🏁 reopens); rolls work from the full-screen dice with a "Rolled N!" badge; spectators see a "players roll here" note
- Zoom-safe: at board sizes 100%, 130% and 150% the side column stays flush (16px gap at 1920x800, zero board cells covered, nothing off-screen); on a 390px phone the dice compacts (small die, no meter/label text) and the column shrinks so board + dice + standings all fit at every zoom; verified rolls on both, light and dark mode (white cards keep dark ink)

## Implemented (2026-12-28, Round 54 — dynamic force bar + dice roll animation)
- Roll Force bar is dynamic in size: fixed w-52 changed to w-full max-w-52 so the label and bar always fit the dice panel (main page card, narrow full-screen column, compact phone version); verified at 1920x800 full screen: label 138px and bar fully inside the 168px panel (previously spilled past both edges)
- Dice roll animation: new diceRollLand keyframes (bounces in, spins, settles with a squash) plays whenever the dice face changes after a roll, on the main page and in full screen; compact phone dice use scale-aware variants (diceRollLandCompact/diceShakeCompact/diceTumbleCompact) so the die stays small and inside the panel while animating; removed the transition-transform conflict that broke animations; verified diceTumbleCompact runs mid-roll on phone with the die staying inside the panel

## Implemented (2026-12-28, Round 55 — quiet between rolls + mode rename)
- Sound policy per user: only dice sounds (shake ticks while charging, roll when released) plus a short snake/ladder landing sound (Party Lights keeps the disco riff on glow ladders); everything else is silent between rolls — removed: turn chime, mystery/freeze sounds, Time Twister chime, win fanfare on event, replay-end fanfare, Mega Robot Race fanfare, coin-milestone fanfare, friend-found/stamp/invite chimes, chest open/reward sounds, name/badge/avatar/contact success fanfares (kept: winner celebration sound, avatar-shop purchase jingle, UI click/go feedback)
- Mode rename: "Pass & Play" is now "Play with Friends on This Device" in the Step 3 mode tile (final name after two user corrections); all other mentions updated (history label "Play with Friends", saved-moves hints, start-game error toast); verified neither "Pass & Play" nor "share this device" appears anywhere
- Verified: setup shows the three renamed modes, rolls and ladder lands still work with no runtime errors; no background music existed in the app so nothing else to stop

## Implemented (2026-12-28, full-screen sound fix)
- Root causes of "music goes crazy in full screen": (1) two DiceShaker instances are mounted in full screen (main page behind + panel) — both answered the spacebar and both ran shake-tick timers, doubling/looping sounds; (2) a pointer released outside the dice fired BOTH the window pointerup and the button's own mouseup handler, rolling twice; (3) releasing outside or exiting full screen mid-charge could leave the shake-tick interval looping forever
- Fix: one shared charge owner across all dice instances; the hidden dice never answers the spacebar (visibility check); the roll fires exactly once per press (rollOnce dedupe); safety nets stop ticks on pointerup/pointercancel anywhere, page hidden, fullscreen exit mid-charge, and unmount
- Verified with a real sound log: panel click = exactly 1 roll + steps; release-outside = 1 roll, ticks stop; spacebar = 5 ticks during hold + 1 roll, ticks stop; exit-full-screen mid-charge = ticks stop, no looping; zoom = zero sounds; phone 390px = 1 roll, ticks stop (earlier double counts were the bot's own turn, not a double)

## Implemented (2026-12-28, Round 56 — no rewards in Play with Friends)
- "Play with Friends on This Device" games no longer give the signed-in player any coins or snake picture gifts: backend record_win skips the coin/grant for mode "pass" (history is still recorded); frontend skips the coin-milestone check, "+N coins" badge and gift toasts for pass wins and instead shows a one-line toast explaining wins here don't pay
- Verified backend directly: a pass win adds 0 coins and 0 gifts, while a robot win adds coins + a gift as before

## Implemented (2026-12-28, Round 57 — snake photos on winning cards, fair rankings, realistic board snakes)
- Winning photos: the Share/Download Picture card now shows "The snakes on this board:" — the realistic Round 52 photo of every snake species on that game's board, each labelled (CORS-safe loading so the canvas isn't tainted; snake-photos route now sends CORS + cache headers); verified on an Egypt game: card shows real Egyptian Cobra + Horned Viper photos
- Fair Rankings: "Play with Friends on This Device" wins no longer count toward the leaderboard, World Cup or badges (record_win skips wins_log/player_stats/reward when mode is "pass"); history is still saved; verified: pass win → no player_stats/wins_log, robot win → ranked normally
- More realistic board snakes: longer thicker two-frequency slither bodies, broad real snake heads with proper eyes and forked tongues, tapered tails, a glossy sheen, and thicker closer-to-real markings (bands/stripes/spots/diamonds) matching each species' real photo

## Implemented (2026-12-28, Round 58 — slithering snakes + true snake colours)
- Slithering snakes: every board snake now gently sways side to side (a smooth spline whole-snake SMIL translate, staggered per snake) so the board feels alive; verified live: the snake's position measurably moves
- True Snake Colours: each species re-tuned to its real colours/markings so species never blur together — Egyptian Cobra now dark brown with a hood vs the sandy spotted Horned Viper with horns (they looked identical before); Kingsnake black with white bands, Grass Snake olive with a yellow collar, Boomslang bright green with big eyes, Rattlesnake tan diamonds with a rattle, Anaconda/Python extra thick, etc.; markings use dedicated true colours (bandColor/spotColor/diamondColor/stripeColor); verified cobra=#4A3418 vs viper=#E3C489 and both read clearly in light and dark mode

## Implemented (2026-12-28, Round 59 — wording)
- "a real kid" → "real human beings": the World Match card in Step 3 now reads "Live match with real human beings somewhere on Earth"; verified no "real kid" remains anywhere on the page or in the code

## Implemented (2026-12-28, Round 60 — share buttons)
- Share buttons in the footer let any visitor share https://snakesandladders.world: WhatsApp, Facebook, X, Email and Copy Link (with a textarea fallback when the clipboard API is blocked); the footer worlds line corrected to "Nine worlds"; verified Copy Link puts the site URL on the clipboard and all five buttons render with readable dark-on-white text on the dark footer

## Implemented (2026-12-28, Round 61 — friend invite reward + test-player cleanup)
- Friend Invite Reward: signed-in players' footer share buttons and Copy Link now use a personal invite link (snakesandladders.world/?ref=USER_ID); a visitor arriving via ?ref= has it captured (URL tidied) and on their first sign-in POST /api/referral/claim pays the inviter 5-10 coins — once per new player, only for real existing inviters, never self-referrals; verified: first claim paid 5 coins, repeat claim blocked
- Test-player cleanup: removed leftover builder test players (CoinA, TwistA, TwistB, GiftKid, SenderKid, HistKid) from player_stats, wins_log and game_history; leaderboard now shows only seeded bot explorers (Samba Bot, Ninja Bot, Pharaoh Bot, Toco Toucan, Ruby Fox, Ryu Dragon, Cleo Cobra) and Hall of Fame only bots; verified via /api/leaderboard and /api/hall-of-fame

## Implemented (2026-12-28, Round 62 — total full screen)
- Full-screen board now fills all space left of the dice + race positions column instead of a fixed small square: the flex row uses justify-between and the board sizes to min(available width, available height × 10/rows) via ResizeObserver, so the board gets as big as possible while the column stays flush on its right; verified 100-square game at 1920x800: board 690×690, column on the right, nothing covered, −/+ zoom still works (80% shrinks, >100% scrolls by design)
- Phone: the side column shrinks (62px dice card with just the die, tiny icon-only standings) so board + column fit at 390px and the roll still works (verified 270×270 board + "Rolled 1")

## Implemented (2026-12-28, Round 62 fix — board fills height, column hugs its right edge)
- Regression fix: the side column had drifted to the far screen edge with a ~400px gap. Now the fullscreen row centres the board+column as a group, the board sizes to the FULL available height (chips row is hidden in full screen — the standings already list every player), and the column stays flush 16px from the board's right edge. Board size is computed from the container minus a fixed column allowance (no self-referential wrapper width). Verified: 1920x800 board 770×770 group-centred gap 16; 1366x768 board 738×738; 390px phone board 264×264 with the compact column fitting and a roll working

## Implemented (2026-12-28, Round 63 — bigger, more exciting Race Positions)
- Race Positions rebuilt as a shared `StandingsRow`: bigger avatars, chunky animated progress bars in each player's colour, medal ranks, and a highlight on the current turn. When a player overtakes or is overtaken, a green ▲/red ▼ badge and a glow flash on their row for ~2s. Used on the game page and in the compact full-screen column (still fits beside the board without covering it). Rank movement is tracked for both local and online rolls

## Implemented (2026-12-28, Round 64 — ideal dice roll hint)
- Before rolling, a hint card above the dice tells the player the best roll for the current board: "Best roll: 2 — A 2 lands on a ladder to 38! 🪜", "…dodges the snakes! 🏃", "…safest escape from the snakes! 🐍", or "wait it out" if every roll bounces. Dice stay fair and random — the card only advises. Shown on the game page and in the full-screen dice column; hidden on opponents'/bots' turns

## Implemented (2026-12-28, Round 63 fix — full-screen league stays large & readable)
- Full-screen side column now has a proper minimum width (236px desktop / 136px phone) and the board shrinks to fit whatever width remains, so Race Positions always shows full names, medal ranks and squares even on wide short boards with 10 players. Compact rows are now two-line (name on top, progress bar + square below) so names never collapse to one letter. The − / 100% / + zoom controls moved to the top-left so they never overlap the "Best roll" hint. Verified at 1920×800 on 50-square (10 players) and 100-square (4 players) boards, and on a 390px phone

## Implemented (2026-12-28, Round 65 — all online players shown, anonymous grouped)
- "Explorers Online Now" now shows everyone online. Signed-in viewers see signed-in players individually (with challenge checkboxes) plus a single grouped "N anonymous explorers" card. Signed-out visitors now also connect, so they see live counts — a "N signed-in explorers" chip and an "N anonymous explorers" chip — but no names (per the privacy decision). The backend online_list now sends signed_count and anon_count, and only sends the players' names list to signed-in viewers. Anonymous visitors can't be challenged. Verified: guest view showed "2 explorers online right now! 🧑‍🚀 0 signed-in 🕵️ 2 anonymous", and a guest WS received counts only (no users field) while signed-in receive the names list

## Implemented (2026-12-28, Round 66 — clearer short boards, live counts, country flags)
- Short boards now use far fewer snakes and ladders (scaled to board size, keeping ~100-square density) so they stay easy to read and no longer pile up or lie flat: 30-square now uses 3 snakes + 3 ladders (was 7 + 6), 50/60-square use 5 + 5. Verified on a 30-square board
- The online counts in "Explorers Online Now" now tick up and down with a pop animation as players come and go (a new TickingNumber on the total, signed-in and anonymous counts, for both signed-in and signed-out viewers)
- A row of flags now shows the countries signed-in players are online from right now; anonymous visitors have no flag and names stay private for signed-out viewers (backend sends only the flag list, no names, to guests). Verified a signed-in connection received countries: ['🇧🇷'] and the names list, while guests get counts only

## Implemented (2026-12-28, Round 67 — online players moved to the very top)
- "Explorers Online Now" is now the first thing on the home page — directly under the header, above the hero and its two buttons — visible without scrolling at 1920×800, 1366×768 and on a 390px phone, signed in and signed out. Everything in it works the same: signed-in viewers see names + challenge checkboxes + the grouped anonymous card, counts tick, and country flags show; signed-out visitors see counts + flags only (no names). Verified with screenshots at all three sizes (online section y≈71/108, hero y≈835/890)

## Implemented (2026-12-28, Round 68 — owner-only admin page)
- New owner-only "Who's signed in" admin page, opened from a shield button in the header that only the owner sees. It shows live counts (signed-in online, anonymous online, total registered) and a list of every signed-in player currently online with their avatar, name, flag, email and whether they're online or in a game. Locked to the owner's account only (noisyboiler@googlemail.com and the Gmail alias noisyboiler@gmail.com both treated as owner): the backend returns 403 to anyone else and the page shows "Owner only". Verified: owner session got the list, a non-owner session got 403 and saw no shield button, and a signed-out request got 403

## Implemented (2026-12-28, Round 68 fix — /admin URL no longer blank)
- The admin page now lives at a real URL: /admin. Visiting it signed out or signed in as a non-owner shows the normal header plus a friendly "This page is for the site owner only" message with a "Back home" button (no more blank white page). The owner sees the full "Who's signed in" page with header. The header shield button now navigates to /admin. Verified at /admin: signed out → header + owner-only message + back home; non-owner account → same message; owner account → the live admin page

## Implemented (2026-12-28, Round 69 — live-domain online fix + discreet right-side panel)
- Live-site bug: the online box was empty on the custom domain because the page relied only on the WebSocket for the list, and the WS upgrade can be blocked by the production ingress on a custom domain. Fix: added an HTTP endpoint /api/online/summary (works through any standard HTTPS ingress) that the home page loads on mount and every 15s, so the online players populate on any domain; the WebSocket still gives live updates. Verified the HTTP endpoint counts a live WS connection (count:1) and returns names only to signed-in viewers, counts+flags only to guests. No hardcoded preview address anywhere — the WS is built from window.location.host with wss/https, and the HTTP call uses REACT_APP_BACKEND_URL
- Design: removed the big "Explorers Online Now" box and replaced it with a small, discreet OnlinePanel on the RIGHT side of the home page beside the hero (hero + both buttons stay on the left, unpushed). Keeps the privacy rule (names + challenge only for signed-in; signed-out see counts), the anonymous group card, country flags, friend-code find, and one-on-one + group challenge. On a 390px phone the panel stacks below the hero so buttons stay put. Verified signed out (counts + sign-in button) and signed in (friend code, list, challenge) at 1366×768 and on a 390px phone

## Implemented (2026-12-28, Round 69 follow-up — HTTPS presence, WS-failure note, layout polish)
- Presence now works WITHOUT the WebSocket: a light HTTPS check-in (/api/online/checkin) every 20s registers signed-in visitors (by session) and anonymous visitors (by a stable browser token). The summary merges WebSocket connections + recent check-ins (de-duped, TTL 45s), so the online list and counts are right even if the live WebSocket upgrade fails on the custom domain. Verified: a guest check-in (no WS) showed count:1, and a signed-in check-in showed in the owner summary with correct privacy
- When the live game connection can't be made, the online panel shows a friendly note: "Live games (World Match, challenges, spectating) can't connect right now…" — those real-time features DO need the WebSocket, so if the custom domain blocks WS upgrades, Emergent Support would need to enable WebSocket proxying for them to work live; presence/counts still work without it
- Visual: the hero's "Mystery Squares" tag is no longer clipped (now fits inside next to the panel), and the "Online now" panel has comfortable top margin (pt-6/pt-10 + lg:mt-2) so it doesn't touch the header and lines up with the hero, on desktop and phone. Verified at 1920×800 (tag fully visible, panel spaced) and on a 390px phone (panel stacks below hero with spacing, buttons unpushed)

## Implemented (2026-12-28, Round 70 — header online count + friendly friend messaging)
- The header now shows a live "N online" badge (pulsing dot) so the online count is always visible, plus a messages button for signed-in players with an unread-count badge
- Friendly messaging: signed-in players can send preset friendly messages ("Hello! 👋", "Good luck! 🍀", etc.) to known friends only (added by friend code or played with before). NO free typing (Safe Chat rule). The Parent Controls phrases switch turns messaging off entirely. Recipients get a live toast + unread badge if connected. Verified: valid message delivered (unread:1), free text rejected, messaging a stranger rejected, parent-switch-off blocked, signed-out rejected. UI verified: header badge, friend picker, 10 preset phrases, "no typing" safety note

## Implemented (2026-12-28, Round 71 — names shown to everyone, rectangular panel, "Snake" fallback)
- Privacy rule change (replaces Round 65): the right-side "Online now" panel now lists signed-in players' CHOSEN player names to EVERYONE, including signed-out visitors. Only chosen names + avatar + flag are shared — never emails or real profile names. Challenging and messaging still require sign-in; anonymous visitors stay grouped as one count. Verified: signed-out summary showed the chosen name "Daring Robot 88" with avatar/flag
- Rectangular design: the panel and its player list are now clean rectangles with square corners (border-radius 0px), tidy and readable, in light and dark mode, on desktop and phone. Verified signed out and signed in
- "Snake" fallback: anywhere a player's name is shown to others, a signed-in player with no chosen player name now shows as "Snake" — never their real Google or email name. The backend tracks name_chosen (set when a player picks a name) and a public_name helper returns "Snake" otherwise. Verified: a Google-name user with no chosen name appeared as "Snake" in both the HTTPS summary and the WebSocket list; emails never exposed

## Implemented (2026-12-28, Round 70 fix — Best-roll tip visible in dark mode + always helpful)
- Root cause of "no tip": the tip was always rendered next to the dice in every mode, but in DARK MODE its text was washed out (light text on a light-yellow card — bg-amber-200 had no dark override while .dark .text-slate-900 turned the text light), so it looked missing. Fixed: added a dark override for bg-amber-200 so the tip card is dark with readable light text. Verified readable in dark mode on the normal page
- Robustness: the tip now shows from the very start of the player's turn (decoupled from the rolling edge), stays until they roll, sits right next to the dice, and ALWAYS gives a helpful note — near the finish it recommends the exact winning roll ("A 3 takes you to the finish — you win! 🏆"), when no ladder is reachable it recommends the roll that dodges snakes or gets furthest, and on plain boards it recommends the biggest move. Verified: bots mode (normal + fullscreen), pass mode every player's turn, phone compact fullscreen dice, dark mode, and near-finish logic all show a clear tip. The live-site "missing" report is the older deploy — a Deploy carries this fix

## Implemented (2026-12-28, Round 70 fix — online count and list always match)
- Cause: the panel count used a separate signed_count number while the list used the onlineUsers array, and these were updated from the WebSocket and the HTTPS summary at different times — so the count could be > 0 while the list was empty (or vice versa). The header and panel also used different sources
- Fix: the count is now derived from the same list that renders the rows (count = named rows + the guest count), so they always match. The viewer's own row is marked "You" by their user_id (not name, so duplicate "Snake" names don't break it). Guests show as one grouped line. Verified with 1, 2 and mixed browsers: signed-in PlayerOne saw count 2 = 2 rows (Daring Robot 88 + PlayerOne-You); signed-out saw the same; single signed-out guest saw count 1 = "1 guest watching"
- Also: reduced the HTTPS presence TTL to 30s and restarted the backend, which cleared a stale ghost entry; presence now freshens faster

## Implemented (2026-12-28, Round 72 — group select, name rule, World Match player picker)
- Group select works in the right-side panel: signed-in players tick online players NOT in a game (busy players greyed, no checkbox, listed last) and start one game with all of them via "Challenge!". Verified with 3 signed-in browsers: Alpha ticked Bravo + Charlie, both got the invite, both accepted, and all three joined ONE game (game-screen on all three); busy players correctly showed "busy" with no checkbox
- Name rule update (replaces Round 71 "Snake"): the online list shows the chosen player name; if none is set, only the FIRST NAME from their account (e.g. "Emily"), never surname or email; only "Snake" if no name at all. Verified: an unchosen "Emily Jones" showed as "Emily" to everyone via both HTTPS and WebSocket
- World Match (Step 3) now shows online players with name + avatar and lets a signed-in player pick anyone online who isn't in a game (one or several) to start the match with, via the same invite/join flow as the panel. Random matchmaking ("Find a World Rival" / "New Friend Match") is kept as an option. Verified: the picker listed Bravo + Charlie with avatars, Alpha started a game with both, and both invites arrived

## Implemented (2026-12-28, fix — Classic Family Board broken image)
- The "Classic Family Board" world card showed only alt text because its image URL returned 404. Replaced it (via design_agent) with a working photo of a classic snakes and ladders board (numbered grid, snakes, ladders, dice) that returns HTTP 200. The theme image is used only on the world picker card — the /world/classic page uses the board SVG and the share card uses snake photos, so they were unaffected. Verified all 9 world images return 200 and load in the picker in light and dark mode; the Classic card now shows the board photo like the others

## Implemented (2026-12-28, Round 73 — admin registered-players list + globe removed)
- The owner-only admin page (/admin) now lists ALL registered players with their details: chosen name (or account name flagged), email, avatar, country flag and win count, sorted by wins. New endpoint /api/admin/registered-players (owner only — 403 otherwise). Verified: owner saw 2 players with details; non-owner got 403
- Removed the lone globe 🌍 from the online panel: the flags row now hides the placeholder globe and only shows real country flags, and players with no flag set no longer show a globe under their name (in the panel, the friend finder and the World Match picker). Verified: the panel no longer contains the globe emoji and the countries row hides when only globes are present

## Implemented (2026-12-28, Round 74 — Watch Live spectating easy to find)
- "Watch Live" mode (the user-facing name; "voyeur" is NOT used anywhere). The online panel now has a "Watch Live" section listing live games with a 👀 Watch button each (players + watcher count), so watching others' games is easy to find on desktop and phone. The existing "Live Games Now" section lower on the page still works. Spectating uses the same live flow (emoji cheers, watching counter)

## Implemented (2026-12-28, Round 75 — admin search, rematch, name nudge, last seen)
- Admin player search: a search box on the admin registered-players list filters by name or email
- Rematch: group games already support one-tap rematch (all players vote, board resets) — the "Rematch!" button shows after online/group games
- Pick-a-name nudge: players without a chosen name see a friendly banner reminding them to pick a player name (shows what they're currently displayed as)
- Last seen: the admin registered-players list shows "Last online: …" per player (tracked on check-in). Verified: a check-in set last_seen and the endpoint returns it

## Implemented (2026-12-28, Round 76 — more share buttons, higher up)
- Share buttons now appear high up right after the hero (easy to see), plus the existing footer row. Added Pinterest, Reddit and Telegram alongside WhatsApp, Facebook, X, Email and Copy Link. Signed-in sharers still get their personal invite link (Round 61). Verified all 8 buttons render near the top

## Implemented (2026-12-28, Round 77 — email + password sign-in)
- New "Email & Password" sign-in alongside Google and the email magic link, with the same grown-up check first. Sign up (optional player name) and sign in; passwords are pbkdf2-hashed, never stored plain. Signing up with an email that already has a password is rejected; wrong passwords rejected. Chosen-name and privacy rules apply as for other accounts. Verified: signup works (name chosen), duplicate signup rejected, correct signin works, wrong password rejected

## Implemented (2026-12-28, Round 78 — dice under the users list)
- In the game screen's right column, the players list (Race Positions) is now on TOP and the dice (with the Best-roll hint) sits UNDERNEATH it, in the same column. Verified on desktop (positions y=407, dice y=814) and on a 390px phone (positions y=1090, dice y=1497); the Best-roll hint still shows. Note: the other Round 78 request — Meta/Facebook sign-in — needs the owner's own Meta developer app (App ID + App Secret) and is 13+ only; it's PENDING user confirmation and keys, so it is NOT built yet

## Implemented (2026-12-28, Round 78 correction + Round 79 — home-page quick-game dice)
- Correction: the "online users list" is the HOME PAGE right-side "Online now" panel. A clickable dice now sits directly under that panel in the same column (stacked neatly on phones). The in-game Race Positions/dice reorder from Round 78 is left in place (it doesn't hurt the game)
- Round 79: clicking the home-page dice ("Roll for a quick game!") starts a random game against robots — exactly like "Instant Game vs Robots" (random world, robot count and board length). Verified: desktop dice under the Online now panel (same column) started a random robot game (Underwater Reef Kingdom); on a 390px phone it stacks under the panel and started a random game (Frozen Aurora Peaks)

## Implemented (2026-12-28, Round 80 — dice "Tap to play!" label)
- The home-page quick-game dice now leads with a friendly "Tap to play! 🎉" label so first-time visitors know they can click it

## Implemented (2026-12-28, Round 81 — forgot password + Facebook sign-in scaffold)
- Forgot Password: a "Forgot password?" link on the password card emails a reset link (using the same email sending as the magic link). The link opens /reset-password to choose a new password (works once, expires in 15 min). It never reveals whether an email has an account. Verified end-to-end: reset token → set new password → sign in with the new password works, old password rejected. Note: in this preview the reset email to a fake address was rejected by the email sandbox ("undeliverable recipient") — the mechanism works with a real email (same as magic link)
- Facebook (Meta) sign-in: full OAuth flow built (start → Facebook → callback → session) alongside Google, with the same grown-up check and "13+" note. It only appears and activates when META_APP_ID and META_APP_SECRET are set; otherwise the button is hidden. Awaiting the owner's Meta app keys (secrets). The referral reward applies as for other sign-ins

## Removed (2026-12-28, Round 82 — Facebook sign-in removed)
- Facebook/Meta sign-in removed completely (button, frontend handler, /auth/facebook/done route, and the backend OAuth endpoints /auth/facebook/start, /status, /callback). Kept: Google, email magic link, and email & password (with forgot password) — all still work. Verified: Facebook routes return 404, the button no longer appears, Google/magic/password cards remain, and password sign-in still works. Existing accounts unaffected

## Implemented (2026-12-28, Round 81 — Facebook sign-in ACTIVE with keys)
- Facebook sign-in is now live: the owner added META_APP_ID and META_APP_SECRET secrets, the backend was restarted, /auth/facebook/status returns enabled:true, and the "Continue with Facebook (13+)" button now appears in sign-in. The OAuth start builds a valid Facebook dialog URL (App ID 1492004783079107, correct redirect URI, state, scopes); Facebook accepts it (302 to its login). Callback handling exchanges the code, reads the profile, creates/links the user, sets the session and signs in; invalid state is rejected. Grown-up check applies. The user must add these redirect URIs in their Meta app's Facebook Login settings:
  - Preview: https://snake-dice-fun--19ke2onf.preview.emergentagent.com/auth/facebook/callback
  - Live: https://snakesandladders.world/auth/facebook/callback

## Implemented (2026-12-28, Round 83 — "no Meta sign-in" note)
- A small, calm note near the sign-in options explains why there's no Facebook/Instagram sign-in, stated politely as our choice: "Why no Facebook or Instagram sign-in? We've chosen not to offer Meta sign-in because we disagree with how Meta's fees and taxes treat artists and creators." Shown only to signed-out visitors. Verified it renders under the sign-in cards

## Implemented (2026-12-28, Round 84 — Our Values page)
- New /values page "What this game stands for" with 5 short, child-friendly cards: Uniting the world, Real people/real friendship, Kept safe for kids, Fair play for everyone, and Supporting artists & creators (the reason there's no Meta sign-in). Linked from the "Why no Facebook or Instagram sign-in?" note ("Read our values →"), added to the footer ("Our Values") and to sitemap.xml. Verified: the page renders all 5 cards, the note link navigates to it, and the footer link exists

## Implemented (2026-12-28, Round 85 — many free sign-in options)
- Passkeys (WebAuthn): fingerprint / face / device PIN sign-in — free, no outside account. "Use my passkey" (login) and "Create a passkey" (register) buttons show when the browser supports it. Full backend (register/login begin+complete, credential storage, challenge handling) with RP ID derived from the request host so it works on preview AND the live domain. Same grown-up check. Verified: begin endpoints return valid options with the correct rpId for the current domain
- Free OAuth sign-ins (hidden until each provider's free developer-app secrets are set, same pattern as Facebook): Microsoft (MICROSOFT_CLIENT_ID/SECRET), Discord (DISCORD_*), GitHub (GITHUB_*), Twitch (TWITCH_*), X (X_*, PKCE). Generic OAuth start/callback flow with per-provider profile normalisation, account linking by provider-id or email, session issuance. /auth/oauth/providers lists which are enabled; buttons render only for enabled providers. Same grown-up check. Apple excluded (paid account)
- Callback URLs to add in each provider's developer app (per provider): https://snake-dice-fun--19ke2onf.preview.emergentagent.com/auth/oauth/callback/{provider} and https://snakesandladders.world/auth/oauth/callback/{provider} where {provider} = microsoft, discord, github, twitch, or x
- Existing Google, magic link and email&password (with forgot password) all kept

## Implemented (2026-12-28, Round 86 — welcome note under "Join the World Expedition")
- Added the requested note (with the "choose to join" grammar fix) under "Join the World Expedition": "To play others, we need just the most basic of your private details. Read our terms, privacy and values to understand better. Contact us too. Thank you if you choose to join the fun. You can play robots if you prefer to stay anonymous; no hard feelings." The words terms, privacy, values and Contact us link to the existing pages, and "play robots" starts the instant robot game. Verified: the note renders, all four links work, and "play robots" starts a random robot game (fixed an initial quickStart-not-defined error by passing it as a prop)

## Implemented (2026-12-28, Round 87 — Watch Live list for everyone, sign-in prompt to watch)
- The "Watch Live" list (the user-facing name; "voyeur" is NOT used on the site) now shows to EVERYONE, signed in or out, in the online panel. Only signed-in users can actually watch. Signed-out visitors who tap 👀 Watch get a friendly prompt ("Sign in to watch this game live — it only takes a moment! 👀") plus the usual grown-up check, and after joining they go on to watch that game (a pending-watch is remembered through sign-in). Verified: signed-out saw the live game "WatcherOne vs WatcherTwo" with a Watch button; tapping Watch prompted sign-in without opening the game; the list also shows for signed-in users (direct watch, as Round 74)

## Implemented (2026-12-28, Round 88 — live watcher count + game-ended note)
- Watcher Count: each live game in the Watch Live list now shows "👥 N fans watching" with a TickingNumber that pops as the count ticks up, fed by the backend's live_games broadcast (which updates spectators on every join/leave)
- Game Ended Note: when a game a watcher is viewing finishes, a kind banner appears — "🎉 Game over! {winner} won! Thanks for watching!" — and suggests other live games to watch (with 👀 Watch buttons) or "Back home" / start your own if none. Shown to spectators only

## Implemented (2026-12-28, Round 89 — Play Now as the hero of the game-ended note)
- On the watcher game-ended banner, the biggest, most prominent button is now "🎲 Start Your Own Game — Play Now!" — one tap starts a fresh Instant Game vs Robots for the watcher (random world, robots and board, same as the home dice)
- The "watch another live game" suggestion stays but as smaller secondary buttons under "Or keep watching:", with a quiet "Back home" text link; when no other live games exist, a small "No other live games right now." line shows instead
- Verified: banner layout at 1366 desktop and 390 phone — Play Now clearly dominant on both; build passes

## Implemented (2026-12-28, Round 90 — spacebar rolls the dice hint + shortcut)
- Under the home "Play the World & Friends" / "Instant Game vs Robots" buttons: the exact line "start a game and then spacebar rolls the dice!" with a little keyboard icon
- The shortcut is real: pressing Spacebar on your turn (when you're allowed to roll) rolls the dice in local robot games and online World Match games — not for bots' turns, not while spectating, not while typing in an input
- Verified: hint shows on desktop + phone home page; in an Instant Game pressing Space rolled the dice (player advanced to cell 5, turn passed to the bot, no error)

## Implemented (2026-12-28, Round 91 — friendlier spacebar hint wording)
- The hint under the home play buttons now reads exactly "start a game. spacebar rolls the dice. good luck!" (replacing the Round 90 wording), same spot, same keyboard icon
- Verified: exact text present on desktop (1366px) and phone (390px)

## Implemented (2026-12-28, Round 92 — name-nudge box removed, button renamed "Pick a Unique Name")
- Removed the amber "Pick your player name!" nudge banner that appeared under the header for signed-in players who hadn't picked a name yet
- The header rename button now says "Pick a Unique Name" (was "Set Player Name"); the pencil button still opens the rename panel with the random-name dice, and saving a name still works
- Verified: signed-in header shows "✏️ Pick a Unique Name (Watcher Test)", no nudge box, rename + save confirmed with toast "Player name saved — the world sees it now!"; desktop + phone checked

## Implemented (2026-12-28, Round 93 — anonymous players get random names and anyone can play with them)
- Every anonymous (signed-out) visitor with a live connection now gets a random friendly name (e.g. "Silent Seal 94", "Jolly Falcon 73") and shows as their own row in the Online now list — no longer just a grouped count. Nothing personal is ever shown (no email, no account name, 🦊 avatar, guest tag)
- ANYONE — signed in or not — can select free guests (or signed-in players) and challenge them, one or a group, same invite/accept flow as before. Busy players stay non-selectable. HTTPS-only guests (when the live connection is blocked) remain a "+ N more guests browsing" count since they can't be challenged
- Safety unchanged: messaging stays preset-only and friends-only; anonymous wins follow existing rules (no account = nothing saved)
- Verified with two guest browsers: each got a random name, saw each other's rows with select + ⚔️ buttons, guest→guest challenge → theme pick → invite → accept → both landed in the same live game and the spacebar roll synced. Signed-in users see and can pick guests the same way

## Implemented (2026-12-28, Round 94 — guests earn coins, kept at sign-in)
- Signed-out players now earn coins from wins under the existing rules: robot games (via /leaderboard/win with the guest's stable browser token) and online games (server-side at win). Same-device friend games earn nothing, as before. Coins are stored server-side under the browser token (also set as a first-party cookie so the WebSocket can see it)
- When the guest later signs in or creates an account on the same device, their coins merge into the account — via the WebSocket hello (live "🪙 N coins you won as a guest are now in your account!" toast) and a /guest/merge-coins HTTP safety net
- The winner card shows the guest's running coin total with "Sign in on this device to keep these coins!"; leaderboard/World Cup/badges still need an account
- Verified: robot win as guest → +10 coins on the token; sign in → merge moved the 10 into the account and zeroed the guest balance; balance endpoint returns the running total

## Implemented (2026-12-28, Round 95 — random animal avatars for guests)
- Each anonymous guest now gets a random cartoon animal avatar that matches the animal in their random name (e.g. 🦦 Cosmic Otter 69, 🐆 Noble Jaguar 57, 🦡 Brave Badger 55) instead of every guest being the fox — the Online now list is much easier to tell apart
- 20 cartoon animals (otter, panda, tiger, falcon, dolphin, penguin, lion, koala, wolf, turtle, owl, rabbit, seal, badger, crane, gecko, jaguar, unicorn, dragon, fox)
- Verified with 3 guest browsers: each row showed a different matching animal + name

## Implemented (2026-12-28, Round 96 — guests see their own name + a friendly join nudge)
- The Online now panel now tells each guest exactly who they're playing as — "You're playing as 🦭 Mighty Seal 51" — with the friendly line "Join free to keep your coins, pick your own name and climb the leaderboard!" and a "Join or Sign in — it's free!" button to the sign-in options
- The guest's name + animal come straight from the server over the live connection (a "you_are" hello), so it always matches what everyone else sees in the list. Play is never blocked
- Verified: card shows the exact random name + matching animal on desktop and phone; the sign-in button goes to the existing sign-in options

## Bug fix (2026-12-28, post-deploy report — guest challenging a signed-in player saw a "pale screen")
- Reproduced in preview first: the guest→signed-in challenge flow itself worked every time (invite arrived, accept → both in the same live game), so the report was traced to its real failure mode: when a guest's live connection has dropped (flaky network, custom-domain hiccup), the Online panel falls back to HTTP-presence rows, the ⚔️ button still opens the theme picker, and the send silently failed after dismissing the modal — a dim screen with nothing usable
- Fixes: (1) picking a theme while the live connection is down now keeps the picker open and shows a clear "connection isn't up — retry or refresh" message instead of dying; (2) an amber warning strip appears inside the picker whenever the connection is down; (3) a 4-second reconnect watchdog heals a dropped socket automatically
- Re-verified after the fix: guest→signed-in, guest→guest, signed-in→guest — all three reach the same live game; phone (390px) guest→signed-in also verified; no offline warning shows when the connection is healthy

## Implemented (2026-12-28, Rounds 97–100)
- Round 97 — shake-to-roll: shaking the phone rolls the dice on the player's own turn (same guards as spacebar: never a bot's turn, never while spectating). iPhones are asked for motion permission once, from the first tap, in a friendly way; Android works straight away. Tap-to-roll still works as the backup. The dice helper text now says "On your phone, just give it a shake!". Verified with a synthetic motion spike: the dice rolled and the turn passed. The "remove the dice image on mobile" half is deferred pending the user confirming which image
- Round 98 — header link "My Home" → "My Face" (same page, same link)
- Round 99 — hero button "Play the World & Friends" → "Play the World"
- Round 100 — quick button "Instant Game vs Robots" → "Instant Game!"
- Verified: all three renames show on the home page (desktop), shake rolled in a robot game

## Implemented (2026-12-28, Round 101 — hide hero dice on phones + shake rattle sound)
- On phones only, the decorative dice in the home hero board picture is hidden so the screen feels cleaner (kept on desktop; the "Tap to play!" box and in-game dice are untouched)
- Shaking the phone now plays a little dice-rattle sound while shaking — it respects the mute switch and stops the moment the roll happens (no looping)
- Verified: hero dice `display: none` at 390px and `block` at 1366px; synthetic shake rolled the dice and the sound log shows the rattle starting and stopping with the roll

## Implemented (2026-12-28, HTTPS challenge fallback for the WebSocket-blocked live domain)
- The whole challenge-invite lifecycle now also works over plain HTTPS polling (every ~2.5s) when the live WebSocket connection can't connect (the live-domain case): send, receive, accept, decline and expiry. New backend endpoints: /challenge/http/send, /challenge/http/inbox, /challenge/http/answer. The guest token is now also set as a first-party cookie by /online/checkin so the fallback recognises the same guest as the WebSocket
- Frontend: a module-level singleton inbox poller with swappable handlers (fixes a stale-closure bug where the poller kept a remounted/dead component's setters, which made the invite modal show only intermittently); an invite arriving while no home screen is mounted is stashed and delivered on the next mount. Sending/answering falls back to HTTPS automatically when the socket isn't open
- CLEARLY STATED LIMIT: playing the game itself still needs the WebSocket — dice rolls, moves and turns are real-time. The HTTPS fallback covers the invite handshake; a match made over HTTPS starts the moment both players' live connections return. If the live domain blocks WebSockets entirely, multiplayer games can't be played there until the domain's WebSocket upgrade is fixed (Emergent Support / ingress config)
- Verified with WebSocket deliberately aborted at the network layer: inbox poller stays alive, a signed-in player sends to a WS-blocked guest, the guest's invite modal appears within ~3s, accept registers; backend curl proved the full send→invite→accept→match→queued-notification chain and decline/expiry flags. Group challenges intentionally still require the live connection

## Implemented (2026-12-28, HTTPS game fallback — full multiplayer over polling)
- Multiplayer games now run entirely over the HTTPS polling fallback when the live domain blocks WebSockets: dice rolls, turns, game end, rematch, Time Twister choices, Watch Live updates and group challenges. Backend: a seat model (room["seats"] aligned with players, the single source of truth for turn checks), an event feed ring buffer per room with monotonic seq, and endpoints /game/http/roll, /game/http/state, /game/http/rematch, /game/http/reset_choice, /game/http/leave, /live-games. The roll logic is shared (do_room_roll) between WS and HTTP
- Frontend: GameScreen polls /game/http/state when there's no socket and feeds the same message handler (via a ref) so animation/state reuse works unchanged; rolling/rematch/twister/leave POST over HTTP; the inbox poller starts an HTTP game on a match; the invite answer is handled at module level (fixes a stale-closure bug where the modal's React onClick never fired because it was an orphaned remounted instance); Watch Live populates over /live-games when WS is down; group challenges fan out single HTTP invites
- Verified with WebSockets deliberately aborted at the network layer: two guest browsers completed a full online game — invite → accept → both entered the game → A rolled → B saw its turn via polling → B rolled back. Backend curl proved turn-check, seat mapping, feed dedupe, spectator count

## Implemented (2026-12-28, Rounds 102–106)
- Round 102: removed the "Signed in as ..." boxes (Google card now says "You're signed in!", the banner says "Welcome back!"); sign-out, My Face and Pick a Unique Name still reachable from the header
- Round 103: hint now reads "start a game. spacebar or a shake rolls the dice. good luck!"
- Round 104: footer links no longer change colour on hover — they do a short playful wiggle instead (phones unaffected, no hover); every section unified to one content width (max-w-7xl) site-wide
- Round 105: Grumple the Goblin — a grumpy-funny cartoon goblin who pops up once per visit (never mid-game) with a cheeky challenge; accept starts a robot game vs him, dismiss with "Shoo!". Beating him counts "Goblins slain" (bragging rights, no coins/badge) shown on My Face and in a public Top Goblin Slayers list (chosen name/avatar/flag only, signed-in only)
- Round 106: finding 6 different snake species awards 50 coins once (snake6_bonus flag prevents repeats), with the count returned to the client
- Verified: hint text exact, no "Signed in as" on page, footer-link class + unified width confirmed, goblin/slayers endpoints live

## Implemented (2026-12-28, Rounds 107–113, 116–117)
- Round 107: in the Online now list, anyone in a game shows a big pulsing 🐍 snake instead of their avatar (busy players still can't be selected; label reads "in a game")
- Round 108: the current player's own board token is now a shiny five-pointed star (pentangle) with their avatar inside, glowing and pulsing on every board; hovering it plays a short friendly sound (mute-aware) — other players stay circles
- Round 109: hint now reads "start a game. spacebar or a solid shake rolls the dice. good luck!"
- Round 110: new original world "Umbrella Skies" (London Rooftops) — Edwardian rooftops, flying umbrellas, kites, chimney sweeps, carousel, sugar-spoon sparkles; soft sky blues and pinks, dark version, own world page with tips, sitemap entry, part of random instant games
- Round 111: just above the footer, the player's name (chosen or guest) shows big and bold with a brave line, e.g. "STELLAR LION 99 — THE WORLD AWAITS YOUR ROLL!"
- Round 112→117: "playing as: <name>" now sits at the very top of every page (a dark strip above the header) for signed-in players and guests, on desktop and phone
- Round 113: in a Goblin challenge game the robot opponent is named "Goblin" everywhere (board, turn, race positions, winner, history) — normal robot games keep their random robot names
- Round 116: removed every hover lighting effect in the footer (links + share buttons, light and dark) — only the quick wiggle remains
- Verified: playing-as strip at top on desktop and phone (matches the guest's panel name), Umbrella Skies world page + board + tips render, exact hint text, normal instant game keeps robot names (goblin naming is code-verified via the goblin config path)

## Implemented (2026-12-28, Rounds 114–115)
- Round 114: Grumple the Goblin now pops up rarely, as a surprise every few visits — roughly 1 in 3–4 visits, never twice in a row on back-to-back visits, and at most once per visit (tracked via localStorage visit counter + sessionStorage per-visit flag)
- Round 115: the footer's "History of Snakes & Ladders" is now a plain Wikipedia link (https://en.wikipedia.org/wiki/Snakes_and_ladders, opens in a new tab). The AI history popup is removed
- Verified: the footer link points to Wikipedia with target _blank, the old AI history button is gone and clicking opens no popup, the goblin does not pop immediately on a fresh visit

## Implemented (2026-12-28, Round 118 — flashing best-roll in fullscreen)
- In fullscreen, the best-roll hint now pulses (grows ~6% with a warm amber glow, 1.4s loop) to catch the eye before the player rolls — readable in light and dark mode, on desktop and phone, without covering the board or dice
- Verified: in a fullscreen instant game the hint has the bestRollFlash animation and sits above the dice card, clear of the board

## Implemented (2026-12-28, Round 119 — massive centre-screen invites for 5s)
- When a player receives a challenge invite, it now shows massive in the centre of the screen for 5 seconds (bigger ⚔️, title, inviter name/avatar/flag, large Accept/Decline buttons usable straight away), then shrinks to the smaller invite box so they can still accept until the 60-second expiry
- The invite sound plays once on arrival, respecting mute. Works on desktop, phone and fullscreen
- Verified: a guest received a big centred invite with the inviter's name, and it shrank to the small box after ~5 seconds

## Implemented (2026-12-28, Rounds 120–123)
- Round 123 (TOP PRIORITY): removed every hover/focus lighting effect on every footer element — share buttons row, Copy Link, bottom text links, logo — in light AND dark mode. Root cause was global rules (`.dark [data-testid=share-buttons] button:hover` inverting to dark bg/white text, and `.dark .bg-slate-900.text-white:hover` inverting) plus transitions; killed them with high-specificity footer-scoped overrides and pinned resting colours. Verified by comparing computed styles before/after hover on every footer item: NO CHANGE in both modes. Only the quick wiggle remains
- Round 122: the fullscreen best-roll hint is now a big, plain, high-contrast banner centred at the top of the board ("🎯 Your best roll: 5 — A 5 lands on a ladder to 15! 🪜"), bright amber in light and dark mode, never hidden behind board/dice/standings. Verified in a fullscreen instant game, light and dark, desktop
- Round 120: the chosen robot count and board length now stay clearly highlighted — emerald background, dark ring, slightly enlarged with a glow — at a glance, in light and dark, desktop and phone
- Round 121: the owner /admin page now has a Guests section listing anonymous players — random name, animal, first/last seen, games played, wins, guest coins, and whether they later signed up (and as whom). Searchable. Backend tracks minimal guest records (no IP/location) on check-in, WS identity, room join and wins, and marks conversion on coin-merge. /api/admin/guests is owner-only (403 for others)
- Verified: footer hover probe (both modes, no change), fullscreen banner present with correct text, robot/board selection shows emerald+ring+enlarged, admin guests endpoint owner-gated

## Bug fix (2026-12-28, Round 123 follow-up — footer container hover flip in dark mode)
- Root cause: a global dark-mode rule (`.dark .bg-slate-900.text-white:hover` inverting to cream/dark) plus the absence of a footer-container pin meant the whole footer could flip to cream bg / dark text on hover in dark mode. Earlier checks only hovered links/buttons, not the footer container or empty area
- Fix: added a footer-container pin (`footer[data-testid=app-footer]` and `:hover/:focus/:focus-within`, light and dark) forcing `background-color: #0F172A; color: #FFFFFF` always; also tagged the WorldPage and LegalPage footers with the same data-testid so they get the same protection
- Verified in dark mode: hovering the footer's empty area changes 0 of 48 elements (footer + all descendants); each interactive item (share buttons, Copy Link, text links) keeps its exact bg/colour/opacity on hover (STABLE) — the only movement is the wiggle transform. Light mode: 0 changes too. World page footer also stable

## Bug fix CONFIRMED (2026-12-28, Round 123 — footer hover flip, root-cause fix at source)
- Root cause found by grep: a global dark-mode rule `.dark .bg-slate-900.text-white:hover { background-color: var(--app-ink) [cream #F4F1E8]; color: #0F172A [dark] }` — the footer element itself carries both `bg-slate-900` and `text-white` classes, so hovering the footer flipped it to cream bg / dark text. Earlier footer-scoped overrides lost because the rule is global and matched the footer directly
- Fixed at the source: that global rule now hovers to a slightly lighter slate (#232E47) keeping light text (#F4F1E8) — it can never flip anything to cream/dark. Kept the footer-container pin as a belt-and-braces guarantee
- Verified on the PUBLIC preview URL in a fresh browser, exact steps (dark toggle → mouse off → onto footer empty area): BEFORE bg rgb(15,23,42) color rgb(255,255,255); AFTER bg rgb(15,23,42) color rgb(255,255,255) — STABLE. Light mode identical. No element sitewide flips to cream on hover anymore

## Bug fix FINAL (2026-12-28, Round 123 — footer hover byte-for-byte stable)
- The footer was still changing on hover: my lighter-slate hover made it rgb(35,46,71)/rgb(244,241,232). The user wants ZERO change. Fixed two ways: (1) excluded the footer from the global dark hover rule via `:not(footer):not([data-testid=app-footer])`, and (2) pinned the footer's hover/focus/focus-within to the EXACT resting Tailwind values with very high specificity (html body ... footer[data-testid=app-footer]) — bg #0F172A (rgb(15,23,42)) and color #FFFFFF (rgb(255,255,255)) always
- Verified on the public preview URL, exact steps: DARK mode before hover bg rgb(15,23,42) color rgb(255,255,255) → after hovering empty footer area bg rgb(15,23,42) color rgb(255,255,255) — EXACT MATCH True. LIGHT mode identical True. Footer child items remain stable too

## Bug fix (2026-12-28, CRITICAL live-site invite "that invite has gone")
- Live report: invites arrived but tapping "Let's play" immediately said "that invite has gone"
- Root causes found and fixed: (1) invites lived only in process memory — multi-worker / restart lost them; (2) double-accept raced and the second consumed the invite as "gone"; (3) invite matching had no stable ID so identity mismatches across WS and HTTP guest keys
- Fix: invites now persisted in MongoDB with a unique invite_id and TTL expiry; send/answer pass invite_id end-to-end (WS and HTTP); accept is idempotent — first accept creates the room, second returns {ok:true, already:true} instead of "gone"; WS and HTTP accept both resolve the invite from the DB
- Frontend invite modal made resilient: module-level invite store + subscription so the modal renders regardless of React StrictMode remounts (was bound to a dead Home instance and never re-rendered even when the inbox had the invite)
- Fixed asyncio.create_task receiving a Motor future (500 on accept)
- Verified: curl guest→guest accept MATCHED, double-accept already:true, decline ok; browser signed-in→guest with WebSockets BLOCKED → big invite overlay rendered, accept toasted "Matched! Playing over the steady connection", guest landed in the live game, no "gone" error

## Invite verification (2026-12-28, all combos + group fix)
- Verified over HTTPS with WebSockets BLOCKED: guest→signed-in MATCHED, signed-in→signed-in MATCHED (double-accept already:true), guest→guest MATCHED, decline ok
- Found and fixed a real group-invite bug over HTTP: the challenger fanned out individual invites but only tracked one in-memory pending_invite, so only the LAST target's inbox showed the invite. Fixed the inbox to validate against the persisted DB invite (source of truth) instead of the single in-memory pending_invite
- Added group-join to the HTTP answer: first accepter creates the room, later accepters JOIN the same room (new seat, player_joined broadcast). Verified 3-player group over HTTP: target1 accept → 2 players, target2 accept → 3 players, both in the same room

## Implemented (2026-12-28, Round 124)
- Removed the "Welcome back" signed-in banner box entirely
- New "Online right now" strip as the VERY LAST element on the page (below the footer): every player online listed individually — signed-in and guests each with name, avatar, flag, and a 🐍 in-game marker for busy players. Guests are NEVER collapsed into a "+N more" count. Updates live (WS online_list / HTTP online/summary fallback), works on phones
- Backend online/summary now returns every HTTP guest as an individual row (previously collapsed into anon count)

## Implemented (2026-12-28, Round 125)
- "Hello, <name>! 👋" one-time greeting: fires once per device (localStorage sl_greeted) the first time a new player arrives — signed-in public name or guest random name. A gentle self-fading toast that never blocks play or covers invites; never shows again after reload. The removed "Welcome back" box stays removed
- Verified: fresh browser greeted "Hello, Noble Unicorn 59! 👋", flag set, no re-greet after reload

## Implemented (2026-12-28, Round 126)
- New /api/league endpoint: every REGISTERED player ranked by wins (position, public name/first-name/"Snake" fallback, avatar, flag, wins). Real players only — joins the users collection to player_stats by name key so no seeded sample/bot entries appear; guests excluded (their wins aren't ranked). Only robot + World Match wins count (pass-and-play never reaches player_stats)
- Footer league table (position medals 🥇🥈🥉, player, flag, wins) in a scrollable table, light/dark readable, phone-friendly, no hover colour change (footer rule). Auto-refreshes every 30s
- Fixed a real avatar bug: /profile/update truncated uploaded avatar URLs to "/api/ava" (8-char cap) — URL avatars are no longer truncated; one broken DB record reset to an emoji. League/online avatars render uploaded images with an emoji fallback on load error

## Bug fixes (2026-12-28, league table + name privacy + count consistency)
- Privacy: "simon harrison" (full name + surname) was showing. Added _strip_surname() — any display name that looks like a real "First Last" (two alphabetic words, no digits) is reduced to the capitalized first name. Applied in public_name() (used by league, online lists) and the /leaderboard endpoint, so no surname ever shows publicly. Playful names with digits ("Sunny Tiger 77") are untouched
- Test accounts: added is_test_account() (flags is_test, @example.com emails, and known QA markers). The /league endpoint now skips them — Friend/SignedInUser/UniqueTester/UserA/UserB no longer appear. watchtest1@example.com stays usable for sign-in/testing but is hidden from public rankings
- Medals: league table now only ranks players with ≥1 win; players with 0 wins are excluded and a friendly "No wins yet — be the first! 🏆" shows when nobody has won
- Count consistency: header pill, Online now panel and the bottom "Online right now" strip all showed different numbers. Root cause: WS online_list replaced the list with WS-only users and the summary double-counted one browser (WS connection + HTTP check-in). Fixed: WS guest entries now store their browser token; /online/summary de-dupes guests by token (one browser = one row); the frontend WS handler MERGES live WS users with HTTP-only guests instead of replacing; header, panel and strip all read onlineUsers.length (single source). Removed the "+N more guests browsing" collapsed count (guests are all listed individually now). Verified: header == panel == strip == item count (all 5)

## Implemented (2026-12-28, Round 127)
- "Loser List" (exact title per user update) at the bottom of the home page: every signed-up player with zero wins, as pills (avatar, name, flag). Same privacy rules (chosen/first-name/"Snake", no surname/email) and test accounts hidden. New GET /api/no-wins. Scrollable, light/dark readable, phone-friendly, no hover colour change. Sits just above the online-players strip (which stays the very last element)
- Admin delete (owner-only): Delete buttons on every registered player row and every guest row in /admin, each with an "Are you sure?" confirm. DELETE /api/admin/players/{user_id} removes the account + sessions (signs them out) + reward_stats + game_history + snake_gifts + passkey_challenges + class_memberships + player_stats/wins_log + friend links, drops live presence, and they vanish from all public lists. DELETE /api/admin/guests/{token} removes the guest record + coins + presence. require_owner() guards both (403 for anyone else, verified); the owner account cannot be deleted (400). Admin guests endpoint now returns the guest token for deletion
- Verified: non-owner delete → 403; owner deleted a temp player → {"ok":true}, player gone from no-wins, account + sessions removed from DB; owner self-delete → "The owner account cannot be deleted"; Loser List shows title "Loser List" with Simon (1 item) on desktop + phone; 7 player + 118 guest Delete buttons render in admin

## Bug fix (2026-12-28, mobile dice tap + shake)
- Live report: "the dice does not work on mobiles" — neither tap nor shake rolled on phones
- Root causes fixed in DiceShaker.jsx: (1) the dice button used onMouseDown/onMouseUp PLUS onTouchStart/onTouchEnd, and start() called e.preventDefault() on touchstart — on iOS that preventDefault runs inside a passive touch listener, is ignored, and breaks the tap. Switched the button to unified pointer events (onPointerDown/Up/Cancel/Leave) with touchAction:"none" + WebkitTapHighlightColor:"transparent" + userSelect:"none" so the page scroll never steals the gesture; removed the harmful preventDefault. (2) iPhone shake permission: was requested implicitly from a first pointerdown, which Apple often ignores — now shows a clear "🎲 Tap to enable shake!" button (only when DeviceMotionEvent.requestPermission exists and not yet granted) that calls requestPermission() directly inside the tap. Shake listener resets the duplicate-roll guard before rolling so a shake after a tap is never blocked
- Hint text updated: "Tap the dice to roll! On your phone, give it a shake too!"
- Verified with real touch emulation (hasTouch, 390x844, iPhone Safari + Android Chrome UAs): robot game — tap rolled the turn on BOTH (GO banner before=True after=False); shake via devicemotion rolled too; online game with WebSockets BLOCKED (HTTP fallback) — guest got the invite, accepted, both players entered the game, challenger tapped to roll and both stayed in game. NOTE: headless emulation can't grant iOS motion permission, so the "Tap to enable shake" button's permission prompt itself wasn't exercised — needs a real iPhone to confirm the prompt appears

## Implemented (2026-12-28, Round 128) + desktop hold-roll confirmed
- Desktop hold-and-release dice confirmed still working after the mobile change: mouse-hold charged the power meter to ~80% and released to roll (GO before=True after=False, "Rolled 6!"). Pointer events handle both hold-charge and quick-tap
- Shake-enable button now only shows on touch devices (was appearing on desktop headless too)
- Round 128 "leave game if only one player left": online games (World Match, challenges, group) now end automatically when everyone-but-one has left. Backend: WS disconnect and HTTP /game/http/leave no longer pop the room — they mark the player's seat gone_at; a seat with no live socket AND a stale HTTP heartbeat (>25s, the grace period for the slower backup connection) is also treated as gone. maybe_end_game_when_empty() ends the game only when exactly one active human seat remains; a 5s sweeper (end_game_empty_sweeper, started on startup) catches quiet heartbeat expiries. A fresh HTTP poll clears gone_at (brief-drop reconnect). room.ended_empty=True marks it — no win, no coins, no ranking (record_win only fires on a real do_room_roll win)
- Frontend: when opponent_left arrives (player or watcher) with no winner, a kind end card shows "🌅 Everyone else has left the game" + "No winner this time" with a big "🎲 Instant Game — Play Now!" button and a Back home link; watchers see "This game has ended. Thanks for watching!"
- Verified: two HTTP browsers (WS blocked) joined via challenge, one clicked Leave Game, the other saw the end card with both buttons; league/no-wins unchanged (no phantom win)

## Implemented (2026-12-28, Rounds 129 + 130)
- Round 130: removed the scrolling marquee strip entirely (every page, desktop + phone) and the plain-text board links under the ThemePicker (the image cards already link to each world page). Removed the now-unused Marquee import
- Round 129 World Match map: new WorldMapPicker component. Choosing the World Match mode OR clicking the home "Play the World" button opens a world-map pop-up showing online players who are NOT in a game, grouped by their chosen country flag at approximate map positions (country level only — never a precise location). Players with no country go in a "Somewhere in the world 🌍" group beside the map. On phones the map becomes a country list (canvas hidden, list shown). Multi-select up to 4, then one group challenge (WS or HTTP fan-out fallback); a Random World Match button (and New Friend Match for signed-in users) is kept
- Busy deselect: if a map-picked player starts a game before the challenge is sent, they're auto-deselected and the user is told kindly ("X just started another game")
- Busy-player note: when a challenge targets a busy player (HTTP send or WS challenge), the backend marks them asked_while_busy and pushes a gentle "X asked you to play while you were busy 🎲" toast (via WS live or the HTTP inbox poll) with a "Challenge back" action — never interrupts their game
- Verified: marquee + text links gone on desktop and phone; map opens from both "Play the World" and the World Match mode button; 18 free players selectable; picking shows the challenge button; group challenge sends and the map closes; phone shows the country list (canvas hidden)

## Backlog (prioritized)
- OAuth sign-ins: awaiting each provider's free developer-app secrets (Microsoft/Discord/GitHub/Twitch/X) — code is ready, buttons appear when keys are set
- Passkeys: full create/get flow needs a real device authenticator to test end-to-end (not testable headless); begin/complete endpoints verified
- None outstanding for Facebook sign-in; user must add the two redirect URIs above in their Meta app settings
- P0: none blocking
- P1: Player profile page (trophy history, avatar pick, country flag pick so leaderboard shows real flags)
- P1: Online rematch button + in-game emotes for World Match
- P2: More themes (Arctic, Space, Safari) + unlockable board badges
- P2: Weekly tournament events
- P2: Parental dashboard / safe chat preset phrases for online mode

## Next Tasks
1. Weekly tournament events
2. Parental dashboard / safe preset chat phrases for online mode
3. More mystery square types (double roll, teleport)

## Implemented (2026-12-28, Round 131 + bug fix)
- "Where are you playing from?" country-flag picker: a friendly modal asks guests and signed-in players to pick their country the first time they open the World Match map (no country or 🌍). It asks ONCE per session (sessionStorage flag), can be skipped ("I'll pick later"), and the chosen country is saved to localStorage (slw-country) and sent to the backend for signed-in users (via /api/profile/update) and guests (via /api/online/checkin + WS hello country field)
- Country flag on the map: the WorldMapPicker now uses the chosen country to position each player at their real country on the map (FLAG_POS lookup). Players with no country go in the "Somewhere in the world 🌍" group. The backend now accepts and stores the guest's country from the WS hello message and the HTTP check-in payload
- Real world map art: new WorldMapArt SVG component replaces the dotted backdrop with a recognisable, child-friendly world map (Africa, Europe, Asia, Americas, Australia) in both light and dark modes. The map is drawn with simple rounded continent shapes, grid lines, and a compass rose
- Bug fix: WS challenge handler now reaches HTTP-only guests (players with no live WebSocket who only poll via HTTP). Previously a WS challenger's group challenge to an HTTP guest returned "That explorer is busy right now!" because the handler only looked in online_users (not http_presence). The fix adds http_presence lookup so the invite is stored and delivered via the guest's inbox poll
- Verified: country picker appears on first map open, pick saves 🇯🇵 and dismisses, skip dismisses and doesn't repeat; map opens with world map SVG; 3-player game started from the map lands all three players in the same game (markers=True, invites G1=True G2=True, in game A=True G1=True G2=True, player chips=3); WS challenger successfully challenges an HTTP-only guest (challenge_sent to Clever Jaguar 17)

## Implemented (2026-12-29, Rounds 132, 133, 134, 135)
- Round 132 coin league: a "Coin League · richest explorers" table on the home page (footer, under the wins league) ranks signed-up players by coin count (position, avatar, name, flag, coins). Same privacy rules as the wins league (chosen name / first name / "Snake", never surname or email), test/sample accounts hidden, medals only for players with coins, friendly empty message, scrollable, light + dark, fits phones, no hover colour changes. New GET /api/coin-league (registered users only, is_test filtered, public_name applied)
- Round 133 Coin Shop: a /shop page where signed-in players spend win coins. Only snakes (all 19 species, real AI photos) and ladders (10 types: step, extension, rope, library, fire-escape, loft, ship's, orchard, pool, bunk-bed — real Wikimedia Commons photos with author + licence credit lines linked to the Commons file page, copied to our own storage + object-storage backup so the shop never hotlinks). Each item has a photo, name, kid-friendly fact, rarity label (Common / Rare / Legendary, derived from price) and a Buy button. Buying is server-checked (signed in, enough coins via an atomic coin-guard update, not already owned) and adds the item to the player's collection on My Face (Trophy Case "🛍️ My Collection" card), each showing the price paid. Guests can't open the shop (401 → friendly "Join or Sign in to shop — your guest coins come with you!" prompt). Owner sets any price and hides items in /admin (new "Coin Shop" section, POST /admin/shop/item, GET /admin/shop/items)
- Round 133 decisions: real photos (Wikimedia Commons free-licence ladder photos with credit lines; AI snake illustrations), bought items appear on My Face with the cost in coins; starting prices Common 100-300, Rare 500-1,500, Legendary 2,000-5,000 (updated to match 100 coins per win); store only for signed-in players (server-enforced); header Shop link — normal + clickable for signed-in, faded + not clickable for guests ("Sign in to shop" hint on hover)
- Round 134 "100 coins for every win": every coin-earning win now pays 100 coins (was 5-10) — signed-in robot/online wins (record_win history path + WS online win path) and guest wins (award_guest_coins + leaderboard/win guest path). Same-device friend games still pay nothing; games ended because everyone left still pay nothing; other coin rewards (invites, milestones) unchanged
- Round 135 tick-to-challenge in the bottom "Online right now" strip: every free player gets a tick box; ticking 1-4 shows a "⚔️ Challenge N explorers!" button → the shared theme picker → invite (one-to-one or group, WS or HTTP fallback). Busy players (🐍) can't be ticked; ticked players who become busy are auto-unticked with a kind note. Verified: ticked a live guest → challenge → theme → invite accepted → both in game
- Verified: coin league renders on desktop + phone with a real player at 100 coins; 100 coins per win confirmed via curl (10 → 110 after one win); shop page renders 19 snakes + 10 ladders with 28/29 photos loading, rarity labels, credits, readable buy buttons in light AND dark mode; buying the Common Garter Snake (100 coins) deducted coins and added it to the collection on My Face ("🪙 100 coins"); double-buy and insufficient-coins correctly rejected; guest shop access 401; admin price editor loads all items

## Fixes (2026-12-29) — shop double header, guest sign-in button, real snake photos
- /shop double header fixed: the ShopPage no longer renders its own <Header> (Home already renders one) — now exactly one header like every other page. Checked /world/egypt, /hall-of-fame, /snake-guide, /privacy, /admin — all show exactly one header
- Guest lock card on /shop now has a clear "Join or Sign in — it's free!" button that navigates home and scrolls to the sign-in options (Google, Email magic link, Email & Password, Passkey)
- All 19 shop snakes now use REAL, freely licensed Wikimedia Commons photos of the exact species (CC BY / CC BY-SA / public domain), copied to our own storage (/app/backend/snake_photos_real + object-storage backup) served via GET /api/snake-photos-real/{slug}, each with a credit line (author + licence, linked to the Commons file page) like the ladders. Child-friendly photos verified visually. No species is missing a suitable free photo. The two unclear ones (California Kingsnake, Black Mamba) were re-sourced until clear
- Verified: 29/29 shop photos load, one header on shop + all checked pages, guest sign-in button opens the sign-in options, cobra photo is the real Commons file with "Photo: John Walker / Solid State (CC BY 2.0), Wikimedia Commons" credit

## Implemented (2026-12-29, Round 136) — coin wallet in header + My Face
- Header wallet: an amber "🪙 <coins>" pill in the header shows the current coin balance for signed-in players (account coins) and guests (guest coins, with a "kept when you sign up" note on hover). It's a link to the Coin Shop for signed-in players. New GET /api/wallet returns {coins, guest} (account coins if signed in, guest coins otherwise)
- My Face wallet: a prominent "My Coin Wallet" card at the top of the Trophy Case shows the balance in large text with a "Spend in the Coin Shop →" button
- Updates straight away: the wallet refreshes on a 12s poll, on tab-focus, and immediately after wins/rewards (wired into the win-detection and reward flows). Verified: header wallet went 200 → 300 right after a win
- Fits on phones: the header wallet is compact (icon + number) and the header layout was tightened for small screens — Leaderboard/Shop icons, dark/sound/messages toggles, and the name bar hide below md/sm breakpoints so nothing overflows. Verified no horizontal overflow at 390px (guest + signed-in), 768px and 1366px. No hover colour changes on the wallet

## Implemented (2026-12-29, Rounds 137 + 138 + guest wallet fix)
- Round 137 "All kinds of families" bonus video gallery: a new section at the very bottom of every page (below "Online right now") shows age-appropriate YouTube videos celebrating all kinds of families and friendships around the world from Sesame Street, PBS Kids (Daniel Tiger), CBeebies/BBC (Bluey, Hey Duggee) and UNICEF. Embedded with YouTube privacy-enhanced mode (youtube-nocookie.com), only videos that allow embedding, lazy-loaded only when scrolled into view. Tapping a thumbnail plays the video inline. Owner adds/removes videos in /admin by pasting a YouTube link — the backend checks the video is real + allows embedding and fetches the title/thumbnail. YOUTUBE_API_KEY is used when set; it currently falls back to oEmbed (the key's YouTube Data API v3 returns ACCESS_DENIED — API not enabled for the project) but the oEmbed path confirmed a real lookup works (real video accepted with title + thumbnail, fake video rejected). Seeded 6 real embeddable videos. Defaults persist in the DB after the first owner edit.
- Round 138 +5 daily visit coins: every player gets 5 coins once per day on their first visit that day (POST /api/daily-visit), server-checked per account (signed-in) or device token (guests) so refreshing can't repeat it. Guests get it under the guest-coin rule (kept when they sign up). In addition to the daily chest. Shows a "+5 daily coins 🪙" toast and updates the header wallet straight away. Verified: first visit 5 coins, refresh shows "already", new guest gets 5, signed-in once per day per account.
- Guest wallet fix: the guest header wallet no longer links to the shop (guests can't use it) — it now opens the sign-in options instead.
- Verified: family videos render at the bottom with real thumbnails, video plays inline via youtube-nocookie.com, guest wallet shows 5 (daily coins) and opens sign-in options, admin video manager shows 6 videos for the owner, non-owner gets 403, daily-visit server-checked once per day.

## Implemented (2026-12-29, Rounds 139, 140, 141, 142, 143)
- Round 139: the "Email & Password" sign-in card is now full width (spans the whole sign-in area, not sharing a row with the magic-link card). Its email/password fields and buttons stretch to fit. Tidy on phones, light + dark.
- Round 140 (repeat of Round 104 — constant width): standardised every content section to the header's width (max-w-7xl mx-auto px-4 sm:px-6). Fixed: Leaderboard, WorldCup, HomeHistory, SnakeGiftGallery (were max-w-5xl), ShopPage (max-w-6xl), HallOfFame, TrophyCase, AdminPage (max-w-4xl), SnakeGuide (max-w-4xl), LegalPage, ContactPage (max-w-3xl/2xl), and the home hero inner (was unpadded). The full-bleed playing-as strip, app-footer, snake-guide background and marquee are intentionally full-bleed. Measured left/right edges of every content section on /, /shop, /world/egypt, /hall-of-fame, /snake-guide, /privacy, /contact, /admin at 1366px and 1920px: header L=43 R=1323 @1366px (L=320 R=1600 @1920px), and 0 mismatches across all content sections.
- Round 141: reduced the empty space above "The Classic Board Game · World Game Edition" in the home hero (pt-14 sm:pt-20 → pt-6 sm:pt-8). Verified 32px gap at 1366px, 24px at 390px.
- Round 142: "Please share with your friends and family to grow the community" (exact copy) added just above every row of share buttons — under the home hero and in the footer.
- Round 143: the selected game mode (vs Robot Players / Play with Friends / World Match) now stays clearly highlighted with the same emerald-glow-with-dark-ring style as the highlighted robot count and board length (bg-emerald-400 ring-4 ring-slate-900 + glow). Only one mode highlighted at a time. Verified in light + dark mode, desktop + phone.

## Implemented (2026-12-29, Round 144)
- Left-aligned the "Please share with your friends and family to grow the community" line everywhere it appears (above the home hero share row and the footer share row), lined up with the share buttons' left edge. Verified at 1366px (top copy=row L=67, footer copy=row L=421) and 390px (top L=16, footer L=-31) — copy left edge matches the share row left edge on both.

## Fixed (2026-12-29) — phone footer cut-off / horizontal scroll
- The footer was cut off left + right on phones (share copy at x=-31, Pinterest/Copy Link and legal links clipped, page scrolled sideways). Root causes: the footer share row + legal links had no width constraint or wrapping (legal links were `flex gap-4` no-wrap), and the sign-in cards (Google, magic-link) had no `min-w-0`/`w-full` so they forced the page 28px wider than 360px.
- Fixed: footer column + share block got `w-full min-w-0`, legal links became `flex flex-wrap gap-x-4 gap-y-2 max-w-full` (wrap onto lines without clipping), share buttons became compact on phones (text-xs px-2.5, shrink-0) so they wrap neatly, and the Google/magic sign-in cards got `w-full min-w-0`.
- Verified no horizontal scrolling on ANY page: document width == viewport width on /, /shop, /world/egypt, /hall-of-fame, /snake-guide, /privacy, /contact, /admin at BOTH 390px and 360px (all "OK"). Desktop 1366px also OK. Share copy left-aligned with the buttons, legal links wrap onto lines, nothing clipped.

## Implemented (2026-12-29, Round 145 README + Round 146)
- Round 145 README: created /app/README.md with a beginner-friendly "Run locally" guide. States the frontend is a React single-page app (JavaScript, not TypeScript) created with Create React App + CRACO, styled with Tailwind CSS (React 19); backend is Python FastAPI on uvicorn with Motor/MongoDB. Includes prerequisites with versions (Python 3.11, Node 24, Yarn 1.22+, MongoDB 6+), cloning, backend setup (venv, pip install -r requirements.txt, .env variable NAMES only — MONGO_URL, DB_NAME, CORS_ORIGINS, optional YOUTUBE_API_KEY), starting MongoDB, exact uvicorn command (uvicorn server:app --host 0.0.0.0 --port 8001 --reload), frontend setup (yarn install, .env REACT_APP_BACKEND_URL=http://localhost:8001), yarn start, and the local URL (http://localhost:3000). Copy-paste commands for Mac AND Windows where they differ, "what success looks like" after each step, a "stopping and restarting" section, which features need Emergent-managed services (Google sign-in, email, online matchmaking, cloud storage), and troubleshooting (ports, CORS, WebSockets, local-network multiplayer). All commands verified against the actual project files.
- Round 146: removed passkey (WebAuthn) sign-in completely — the passkey card, both buttons, the passkeyLogin/passkeyRegister handlers, the WebAuthn helpers and the Fingerprint import are gone. Header now sits on 2 rows on small screens: brand + primary controls (online count, wallet, messages, My Face, toggles, profile, sign out) on row 1, and the nav links (Leaderboard, Shop) on a second row below (border-t separator) so no links overlap. The name slot shows only on lg+ so it never crowds the controls. Verified no horizontal scroll and no overlapping links at 1920, 1366, 1024, 768, 390 and 360px (all hscroll=False, overflow=False).

## Implemented (2026-12-29, Round 147) — AWS migration guide (owner-only download)
- Wrote a detailed, beginner-friendly AWS migration guide for this exact project (FastAPI backend + React CRA/CRACO frontend + MongoDB), verified against the real code. 19 sections covering: AWS account + IAM basics; recommended architecture with cost estimates (~$7-30/month: frontend on S3+CloudFront, backend on App Runner, MongoDB on Atlas free tier, with DocumentDB compatibility caveats); exporting/importing MongoDB data (mongodump/mongorestore); a Dockerfile + build commands; environment variables/secrets via AWS Secrets Manager (names only, never real values — MONGO_URL, DB_NAME, CORS_ORIGINS, optional YOUTUBE_API_KEY, and notes that EMERGENT_* keys won't exist off Emergent); WebSockets support (App Runner native / ALB sticky sessions) + the HTTPS polling fallback; file/object storage move to S3 (snake/ladder photos, avatars); domain move for snakesandladders.world (Route 53, ACM certs in us-east-1, HTTPS/HSTS, www redirect); email replacement (Amazon SES with SMTP example, or own Resend key); Google sign-in replacement (own OAuth client, since Emergent-managed won't work); AI features replacement (own Gemini/OpenAI keys); scaling to multiple instances (invites already in MongoDB); CloudWatch logging/monitoring + backups (mongodump cron to S3, S3 versioning); a step-by-step cut-over checklist with rollback; and troubleshooting.
- Delivered as a downloadable file in BOTH Markdown and PDF (PDF generated with weasyprint). Owner-only download: GET /api/admin/aws-migration-guide (and ?format=pdf), server-checked with require_owner (403 for anyone else), served from the backend folder (never the public frontend) with an attachment filename header. A "Download AWS migration guide" section with Markdown + PDF buttons added to the owner-only /admin page.
- Excluded from git: backend/AWS_MIGRATION_GUIDE.md, backend/AWS_MIGRATION_GUIDE.pdf and backend/Dockerfile added to .gitignore; git check-ignore confirms they are ignored.
- Verified: 403 for non-signed-in and signed-in non-owner; 200 for owner for both MD and PDF; PDF is valid (%PDF-1.7); MD has 19 sections and covers all required topics (S3, CloudFront, App Runner, ECS Fargate, DocumentDB, Atlas, mongodump/mongorestore, Dockerfile, Secrets Manager, WebSockets, Route 53, ACM, HSTS, SES, Google OAuth, CloudWatch, rollback); download serves as an attachment; admin page shows the download buttons.

## Implemented (2026-12-29, Round 148) — GitHub language bar shows Python + React
- README badges: added Python, FastAPI, React and MongoDB shields.io badges at the very top of /app/README.md, plus the one-line description "Snakes & Ladders — Uniting the World. Python (FastAPI) backend + React frontend + MongoDB."
- .gitattributes: created /app/.gitattributes so GitHub's language bar only counts code written for this game. Marked lock files (yarn.lock, package-lock.json, requirements.txt), build/bundle output (build/, dist/, node_modules), minified files, and the shadcn/ui component library (frontend/src/components/ui/**, third-party generated scaffolding) as linguist-vendored or linguist-generated. Did NOT hide the real React source — backend/*.py and frontend/src/*.{js,jsx} + components stay counted (explicit linguist-vendored=false). Kept the existing .gitignore rules (AWS guide stays excluded).
- Verified the rules with git check-attr: yarn.lock and ui/button.jsx are vendored, App.js and server.py are counted.
- Expected language share afterwards (counted real source lines): JavaScript ~67% (10,045 lines, excludes the 2,862-line shadcn/ui library), Python ~29% (4,427 lines), CSS ~3% (502 lines). Before, JavaScript looked ~72% dominant because the vendored shadcn/ui library was being counted as if it were hand-written JS. Now the bar shows the game is genuinely Python (FastAPI) + React + MongoDB, with Python a substantial share.

## Implemented (2026-12-29, Round 149) — run-local scripts (bash + zsh)
- Created three executable scripts in the project root (all committed to git, unlike the AWS guide):
  - run-local.sh (bash) and run-local.zsh (zsh): identical behaviour, one command to start the whole game locally. They (1) check prerequisites — Python 3, Node, Yarn, MongoDB or Docker — and print friendly install instructions if anything's missing; (2) start MongoDB if it isn't running (local mongod with ./.mongo-data, or a Docker container `snakes-mongo` as a fallback); (3) set up the backend (create/reuse backend/venv, pip install -r requirements.txt, create backend/.env from a template with variable NAMES + placeholder values only, never real secrets, start uvicorn on 8001); (4) wait for the backend to answer, then set up the frontend (yarn install if needed, create frontend/.env with REACT_APP_BACKEND_URL=http://localhost:8001 if missing, start the React dev server on 3000); (5) print clear progress and the URL to open (http://localhost:3000), with Ctrl+C stopping backend, frontend, and the Docker Mongo if the script started it. Logs go to ./logs. Ports already in use produce a clear friendly message.
  - stop-local.sh: stops the frontend (3000), backend (8001), and the Docker Mongo container if started.
- README: added a "Quick start with scripts" section (chmod +x, ./run-local.sh or ./run-local.zsh, ./stop-local.sh) above the manual steps.
- .gitignore: added runtime artifacts the scripts create (logs/, .mongo-data/, backend/venv/) so they're not committed.
- Tested: bash -n and zsh -n syntax checks both pass (installed zsh to verify); a real dry-run in a sandbox copy with stubbed mongod/uvicorn/yarn confirmed the full happy path (prereqs → venv + deps + .env → backend up → frontend .env + deps → frontend up → ready banner → Ctrl+C stops everything cleanly) AND the "port already in use" guard fires with a friendly message when the live backend occupies 8001. The live app was untouched (still 200).

## Implemented (2026-12-29, Round 150) — Hide self-challenge + real leaderboard + guest names
- Hide Self Challenge: players no longer see themselves with a challenge button or tick box in any online list (Online now panel, bottom "Online right now" strip, World Match map). The fix: guests are now keyed by their stable browser token everywhere (online_key returns `guest-<rawtoken>` instead of the socket id), and the /api/online/summary now returns a "your_key" so the frontend uses the server's authoritative key (setYourKey/meKey) to hide the caller's own row. WS guests and HTTP guests both match their own row now. The online count stays correct (self still counted). Verified: the current player sees only OTHERS with challenge/tick buttons; their own marker is absent from the map (map-player-<theirkey> = 0); the bottom strip shows self but no checkbox.
- Real Leaderboard: removed all seeded sample/bot entries and test/QA accounts from public rankings. Stopped seeding sample bots (seed_leaderboard is now a no-op). Added is_seed_entry() (catches the SEED_EXPLORERS name keys + any "* bot" name) and is_test_entry() (catches test/watchtest/qa/dummy name patterns). Applied to: /api/leaderboard (all/week/today), World Cup (week_top pipeline $nin + regex $not), Hall of Fame (post-filter), and Top Goblin Slayers (is_test_account). Real players' existing wins and coins are kept (Ruby 5, Coin 4, Guest 1 still rank; Coin 5, Simon in coin league). Friendly empty messages already present in all rankings ("No champions yet — win a game to claim the throne!", "No wins yet — be the first!", "No wins this week yet").
- Guest random names: HTTP-only guests (who never connect a WebSocket) now get a random name with a matching animal too — the check-in persists a random "Adjective Animal NN" name + matching emoji per token in the guests collection, so no guest ever shows as plain "Explorer". Verified: 0 guests named "Explorer"; sample names Noble Seal 68 🦭, Merry Lion 45 🦁, Sneaky Otter 96 🦦, Wild Falcon 93 🦅.

- 2027-01-01 Round 151: Coins are signed-in only. Guests no longer collect coins from wins, daily visit, or any reward. When a guest would have earned coins, a small popup shows "You'd have won N coins! 🪙" with a "Sign in to cash in" link (opens sign-in options) and a faded inactive Shop link. Guest coin wallet removed from the header; Shop lock text no longer promises kept guest coins. Pre-Round-151 guest balances still merge into the account once on first sign-in on that device, then are gone (verified: 250 merged once, second merge = 0). Verified: guest win creates no reward_stats record; guest daily-visit returns missed=5; guest header has no wallet.

- 2027-01-01 Round 152: De-Emergent-ify, gated on secrets. Storage: storage.py now uses the owner's Tigris bucket (S3-compatible, boto3, endpoint default https://t3.storage.dev, region auto) only when TIGRIS_ACCESS_KEY_ID+TIGRIS_SECRET_ACCESS_KEY+TIGRIS_BUCKET are all set; otherwise unchanged Emergent storage. Startup auto-copies bundled snake/ladder photos into the bucket (skips existing). Avatars still served only via /api/avatars (never publicly listable). Google sign-in: "google" added to OAUTH_PROVIDERS (GOOGLE_CLIENT_ID/SECRET); the Google button uses the owner's own OAuth when set, else keeps Emergent-managed flow; returning Emergent-Google players match by Google-verified email into the same account; grown-up check, magic link and password auth unchanged. New GET /api/integrations/status reports which backend each integration uses (no secrets). README rewritten with the full Google Cloud Console origins/redirect URIs for preview + snakesandladders.world (+www) and the remaining Emergent-managed pieces (email, AI universal key) awaiting the owner's decision. Secrets not set yet — verified current behaviour is unchanged (status shows emergent everywhere, providers list empty, photos serve 200, google start 400s gracefully).

- 2027-01-01 Round 152 activation: Tigris secrets added by the owner (injected into the process env, not .env). Fixed storage.py to ignore a non-URL TIGRIS_ENDPOINT (falls back to https://t3.storage.dev). /api/integrations/status now reports storage=tigris, google_signin=emergent-managed (Google secrets not set yet, current flow kept). All 48 bundled photos (10 ladder, 19 snake-photos, 19 snake-photos-real) confirmed present in the bucket; every shop photo URL serves 200 through the backend; a new avatar upload was written to the Tigris bucket and served back 200 via /api/avatars. Home/snake-guide pages render with no broken images. Google button still on the Emergent-managed flow until GOOGLE_CLIENT_ID/SECRET are added.

- 2027-01-01 Round 152 Google OAuth activation: GOOGLE_CLIENT_ID/SECRET added; status shows google_signin=own-oauth. Verified: start flow builds accounts.google.com URL with the owner client and redirect_uri https://snake-dice-fun--19ke2onf.preview.emergentagent.com/auth/oauth/callback/google; callback rejects bad state with 401; callback email-match lands existing Emergent-Google users in the same account; grown-up gate still blocks before redirect; magic-link and password auth unchanged. BLOCKER (owner action needed): Google shows Error 400 redirect_uri_mismatch — the preview redirect URI isn't registered in the Google Cloud Console OAuth client yet. Owner must add it (and the live ones) under Credentials → OAuth client → Authorized redirect URIs.

- 2027-01-01 Round 153 (part): README top now has two labelled shields.io badge rows — "Code" (Python, FastAPI, Uvicorn, JavaScript, React, CRA, CRACO, Tailwind, shadcn/ui, Node.js, Yarn, MongoDB, WebSockets) and "Infrastructure" (Tigris, Google OAuth, YouTube Data API, Wikimedia Commons, Emergent hosting + managed email, custom domain). YouTube: owner re-saved YOUTUBE_API_KEY; backend restarted; YouTube Data API v3 path verified working — real video returns title+thumbnail+embeddable (via="api"), fake video rejected. The earlier "Permission denied / API not enabled" is resolved.

- 2027-01-01 Round 153 bugfixes: (1) Self-challenge regression fixed at the root — unified the guest online key to "guest-<raw token>" everywhere (guest_key() no longer SHA-256 hashes; WS rows, HTTP check-in rows, challenge seats, admin lookups all share one key). WS hello now accepts the browser's localStorage token (cookie can lag on first connect) and the server sends your_key in the you_are message so the frontend hides the self-row from the very first online list. Verified fresh guest: own name absent from Online now panel, bottom strip and map, counts correct. (2) Guest card copy now "Join free to collect coins, pick your own name and climb the leaderboard!" (Round 151-consistent). (3) Toast overlap fixed — cash-in popup held until the first-visit greeting fades, plus a per-load guard stops the StrictMode double effect from showing the popup twice; verified one greeting + one popup, sequential, no overlap.

- 2027-01-01 Round 154: (1) Rankings cleaned — deleted historic test/QA entries from player_stats + wins_log (Ruby Fox, Coin Champion, Guest, Test Guest Winner, UniqueTester); flagged all @example.com + mailinator accounts is_test so they can never appear publicly. Owner Simon kept (only entry left). League/leaderboard/hall-of-fame/goblin-slayers now show only real players or the friendly empty state. post_win now refuses ranking entries for test accounts (ranked:false) — verified a fresh test account's win does not rank. (2) Email: emailer.py sends via the owner's own Resend (RESEND_API_KEY + SENDER_EMAIL, api.resend.com) only when BOTH secrets exist, else unchanged Emergent email; /api/integrations/status reports email=own-resend when active; README updated. Secrets not set yet — simulated both-set flips to resend, sender-only stays emergent. (3) Google OAuth: re-tested — Google still returns Error 400 redirect_uri_mismatch; the owner may still be saving the redirect addresses. Needs https://snake-dice-fun--19ke2onf.preview.emergentagent.com/auth/oauth/callback/google in the Google client.

- 2027-01-01 Round 155: Google sign-in switched back to the Emergent-managed flow (owner decision) — _oauth_enabled("google") returns False unless USE_OWN_GOOGLE_OAUTH=true; own-OAuth code kept in place. Status reports google_signin=own-oauth-off; providers list empty; verified the Google button routes through auth.emergentagent.com and reaches Google's sign-in page again. Resend: RESEND_API_KEY + SENDER_EMAIL set; status shows email=own-resend, BUT Resend rejects the key with 401 {"message":"API key is invalid"}. Added automatic fallback — on a Resend rejection the email is sent via the Emergent-managed service instead, so sign-in emails never stop. Verified end-to-end: magic-link request to the owner returned 200, logged "Falling back to Emergent-managed email", Emergent accepted (202) — the owner received the magic link. The RESEND_API_KEY value appears invalid; owner should re-check/re-generate it in the Resend dashboard.

- 2027-01-01 Round 156: README badge rows reviewed and completed. Code row adds Motor (async MongoDB driver), Sonner (toasts), Lucide Icons. Infrastructure row now lists each service as actually used today: Tigris object storage, Resend email (with Emergent fallback), Google OAuth (Emergent-managed, own-OAuth behind USE_OWN_GOOGLE_OAUTH), YouTube Data API, Wikimedia Commons, MongoDB Atlas, WebSockets + HTTPS polling fallback, Emergent hosting, snakesandladders.world domain. The "Contributors & project" badge row is BLOCKED: the /app workspace has no git remote and no LICENSE file — asked the owner for the GitHub repo link rather than guessing.

- 2027-01-01 Round 156 completion: GitHub repo confirmed as github.com/noisyboiler/snakesandladders — added the full "Contributors & project" badge row (contributors, last commit, commit activity, repo size, open issues, stars, MIT license). Added MIT LICENSE at project root (year 2027, copyright noisyboiler), MIT license badge, license mention in the tagline, and a "Contributors" section with the contrib.rocks contributors image + a License section at the end of the README. Infrastructure row corrected: MongoDB badge no longer claims "Atlas" (MONGO_URL is local mongodb://localhost:27017) — just "MongoDB".

- 2027-01-01 Round 157: (1) Header sign-in/sign-out switch — the header now always shows ONE clear button: "Sign in" (green, opens sign-in options via the grown-up check) for guests, "Sign out" (signs out straight away back to guest) for signed-in players. Never hidden at any width (controls wrap, never push it off-screen). Verified visible and on-screen at 1920/1366/768/390/360px, signed in and signed out, page width always fits (no horizontal scroll). (2) Greeting/cash-in overlap fixed properly — the daily cash-in fetch now waits for the guest identity + greeting decision before firing, so the "Hello!" toast always shows first and the "You'd have won 5 coins" popup pops right after it fades. Verified over 8s: greeting alone, then popup alone, never both at once.

- 2027-01-01 Round 158: header multi-row wrapping verified — the header wraps onto as many rows as needed automatically at ANY width (the Round 146/157 2-row flex-wrap + always-visible sign-in/out switch already achieves this). Stepped the width from 1920 down to 320px in 40px steps (41 widths), signed out and signed in (with a very long player name), checking every header item's box for overlaps and off-screen overflow plus document width vs viewport: ZERO failures — no overlap, nothing cut off, no sideways scrolling at any width, in both states. Logo stays first, Sign in / Sign out always visible.

- 2027-01-01 Rounds 159+160: Guests can ONLY play instant robot games (Instant Game!, Tap to play dice, play robots links, Goblin). Everything else needs sign-in: World Match/online games, Watch Live, custom setup (robot count, board length), same-device friend games, the Shop, gifts. Server-enforced: guest WS find/find_new_friend/challenge/challenge_accept rejected with "Sign in to play the world"; guest HTTP challenge send/answer return 403; _free_for_challenge now requires user_id so signed-in players can't challenge guests. Guest lock popup (Round 160): tapping any locked feature opens a modal with the kind explanation ("Signing in keeps everyone safe…"), the full sign-in cards inside (Google, magic link, email & password), a "🤖 Keep playing robots" button (starts an instant robot game) and a close button; grown-up check still applies to the sign-in cards. Guests still appear in online lists with random names but with a "GUEST" tag, "Guests must sign in to play online", and no checkbox/challenge button (OnlinePanel guest+signed-in branches, bottom strip, Setup picker). Guests see only the robot mode card functional — pass/online cards and custom selectors open the popup. Verified guest (desktop): lock popup for World Match + same-device, robot game works, Instant Game works. Verified signed-in (desktop): World Match opens the map, guests shown with GUEST tag and no controls, only 2 online.

- 2027-01-01 Round 160 adjustment: guests CAN also play "Play with friends on this device" (offline, same device, still no coins/rankings). Re-enabled the pass mode card + player-count selector for guests (start works, no lock popup); board-length selector stays signed-in only. Only World Match (online) opens the lock popup for guests now. Verified on desktop (guest): pass mode works, World Match locked. Verified on phone (390px): World Match lock popup fits and shows the reason + robots + close buttons.

- 2027-01-01 Rounds 161+162+163: (161) Guest league teaser — League and Coin League show top 3 clearly, rest blurred with a "🌍 Join the global league! Sign in…" overlay + "Join free" button opening the Round 160 popup; signed-in players see full tables (verified both). Robot-win league teaser is covered by the existing cash-in popup (one popup at a time, no stacking). (162) Locked worlds — Classic/Egypt/Japan/Brazil always open; the other 6 worlds grey out with a padlock, "Win N more to unlock!" + a progress bar ("🔒 wins / 100 wins to unlock"). Guests see the sign-in popup on locked worlds; signed-in players below the threshold see a toast with their progress; instant robot/goblin games only use unlocked worlds. Threshold = counted wins (robot+online, signed-in), default 100, owner-editable in /admin (GET/POST /api/admin/world-unlock + /api/worlds/config, wins added to /api/auth/me). (163) "The board is calling your name!" now lists every online guest by random name+animal, each linking to /join/<slug> — a personalised page ("<Name>, the board is calling your name!") with all sign-in options (grown-up check), the kind reasons, a "Keep the name" option if it's the same guest on the same device, noindex/nofollow, name+animal only (no private data). Verified: /api/guest/by-name works, join page renders with noindex, calling list shows guests, signed-in sees full leagues + locked worlds with progress, guests see teasers + lock popup.

- 2027-01-02 URGENT online-game bug fix (live site, WS-blocked/polling path): players were wrongly told "Everyone else has left the game" mid-game and the other player couldn't roll. ROOT CAUSE: the Round 128 leave-detection (maybe_end_game_when_empty / active_human_seats) only counted a seat as present if it had a live socket reference OR a fresh HTTP poll — but a seat's `ws` reference goes stale when a player reconnects over WebSocket (the new socket isn't re-pointed at the seat), so an actively-playing WS player was falsely marked "gone" after the 25s grace. FIXES: (1) _seat_player_online() — a seat also counts as present if its player is in online_users with a live socket (authoritative), not just the seat's own ws ref; applied to both active_human_seats and the truly_gone check. (2) _reattach_seat() re-points a seat at the player's current socket and clears false gone/stale state on WS hello (reconnect), find, and roll. (3) a WS roll itself refreshes the seat's last_poll heartbeat. (4) Round 164 invite fan-out fix: HTTP group challenges now send ONE request with a `targets` array (one outstanding invite), not one-per-target (which the new 409 guard rejected). VERIFIED: full 2-player game over HTTP polling to a real winner (both players alternately rolled, no premature end); 3-player group game (all three rolled in turn); explicit leave still fires opponent_left correctly; one-outstanding-invite guard (409 second invite, freed after decline/cancel); group fan-out reaches all targets; no horizontal-scroll regression beyond pre-existing.

- 2027-01-02 Rounds 165-170 (after confirming the leave-detection fix with a real two-browser online game over the WS-blocked path — full game to a real winner, both players rolled, no false "left"). (165) "Instant Game!" opens a people picker (1-4 humans on the device), every player (humans + robots) gets a silly name ("Wobbly Pickle", "Jolly Sneezalot") with a 🎲 re-roll button per name; signed-in player keeps their name; 1 human = robot game rules, 2+ = same-device (no coins); home dice + Goblin stay one-tap. (166) Online games: if nobody rolls/interacts for 30s the game ends for everyone + watchers with a big friendly "KA-BOOM! 💥" explosion ("Game over — nobody rolled for 30 seconds!", Play Now / Back home, respects mute), fair-play no-win. A visible "⏳ <name>, roll in N…" countdown shows everyone in the last 10s. Server turn-clock (last_interaction), any roll/shake/tap counts, works over the HTTPS polling fallback, coordinated with the "everyone left" ending (only one fires). Verified: 30s idle -> ended_no_roll; rolls keep a game alive; both-present-but-idle -> no-roll (not opponent_left). (167) Third main button "Watch a Game" 👀 (same size/style) — signed-in opens a live-games list with fan counts (or friendly empty state with Play buttons); guests get the Round 160 popup. (168) Voice rolling — say "roll"/"shake" on your own turn via Web Speech API; OFF by default with a clear 🎤 toggle, mic permission, visible "listening" indicator, only listens on your turn, stops on game end/toggle-off; unsupported browsers (Firefox) hide it; audio never stored; privacy page updated. (169) "🏆 Latest winners" box near the leagues — 3 most recent counted signed-in wins (name, avatar, flag, world, type, "2 min ago"), test accounts hidden. (170) "🎲 Recent games" table — 10 most recent finished games (when, world, type, players with flags, winner 🏆 or "💥 ended"/"🌅 players left", rolls), scrollable, signed-in names only, guests as "Guest", test hidden.

## 2026-01 (invite bugfix + Round 171)
- URGENT fix (live report "invited player can't respond"): the invite card in DARK MODE rendered its ink dark-on-dark — `.dark .bg-white` darkened the card while `.on-bright` text stayed #0F172A, and the "Maybe Later" button (bg-white, inherited ink) went dark-on-dark. Root-caused in a real two-browser dark-mode repro; the invitee's card was unreadable ("buttons aren't there / not exactly greyed out"). Fix: the invite card, waiting card and every light popup/card now STAY BRIGHT WHITE in dark mode with dark ink; tinted pastel surfaces flip to readable dark-slate; accent buttons keep dark text.
- App crash hardening: every `WebSocket.OPEN` read is now `wsIsOpen(ws)` (readyState===1). On networks where the WebSocket constructor is stripped the app previously crashed with "Cannot read properties of undefined (reading 'OPEN')" the moment any readyState check ran — unmounting the React tree and hiding the invite card. connectWs returns null safely instead of throwing.
- Round 164 cancel: `/api/challenge/http/cancel` now also cancels persisted pending invites (the in-memory pending_invite can be lost when a fresh check-in replaces the sender's presence entry); recipients' `incoming_invite` cleared and they get a `challenge_cancelled` nudge + inbox `cancelled` so the open invite card closes over the polling lane too.
- Round 171 (dark mode text bright white): `--app-ink` → #FFFFFF, soft → #F1F5F9, faint → #CBD5E1; bright cards/popups stay light with dark ink; dark surfaces carry white text. Verified invite card (big+small), popups, leagues, latest winners/recent games, home in dark mode desktop + 390px phone.
- Verified in REAL browsers (two signed-in accounts, preview): WS-blocked one-to-one ACCEPT (dark invitee) PASS, WS-blocked DECLINE PASS, sender CANCEL PASS (after fix), WS-blocked GROUP (B+C accept) PASS, WS-live ACCEPT PASS, WS-live DECLINE PASS, phone 390px ACCEPT PASS.

## 2027-01 (Rounds 172–175)
- Round 172 — Fast forward: signed-in players get a "⏩ Fast forward" toggle ONLY when exactly one human plays robots (hidden with 2+ humans on one device, online games, spectating). Speeds up the robots' turns ~3x (dice spins, path, rung slides, turn overlays, inter-roll pause). The player still rolls their own turns normally. Remembered in localStorage. Guests get a faded button that opens the sign-in pop-up.
- Round 173 — Challenge Wimp!: "🐍 Challenge Wimp!" button (signed-in only, in the Online now panel) asks for an email and sends a fun challenge email ("X thinks you're a wimp at Snakes & Ladders!") sharing only the sender's player name. Link opens /challenge/<token>: existing users sign in + can challenge back (live invite if online, else "we'll tell them you accepted"); new users get all sign-up options then the same accept step. Links work 7 days. Anti-spam: 5 challenges/sender/day, 1/address/day, opt-out list + link in every email, email validation, privacy page note. Uses existing Resend+Emergent email. Sender sees a "Challenge sent!" confirmation + their sent challenges on My Face.
- Round 174 — Midnight Lake Splash: new reward world (moonlit lake, water snakes, jetty/pool ladders, frog mascot, light+dark palettes), its own world page + sitemap entry. Unlocks for signed-in players at a lifetime-coins-EARNED threshold (default 1,000; tracked via new coins_earned on reward_stats, backfilled from balance, never decreases on shop spend). Locked tile shows padlock + "🔒 N / 1,000 coins to unlock" progress (same style as Round 162). Owner can change the threshold in /admin (POST /admin/coins-world-threshold). Once unlocked it joins the player's random instant games (added to unlockedThemes everywhere incl. quickStart).
- Round 175 — Watch a Game only shows when there's a live online game the player isn't in (hides otherwise, appears/disappears automatically incl. over the HTTPS polling fallback). Removed the Round 167 "No games on right now" empty state. Other main buttons close the gap.
- Verified: backend endpoints (worlds/config, coins-earned, challenge-wimp send/mine/optout, challenge landing/accept) via curl; frontend builds clean; real signed-in browser checks (Challenge Wimp modal opens, fast-forward toggle shows for 1 human vs bots and hides for 2 humans, Midnight Lake tile locked with progress, Watch a Game hidden for guests with no live games).

## 2027-01 (Round 176)
- AWS migration scripts: aws-migrate.sh (bash) + aws-migrate.zsh (zsh) + aws-teardown.sh in backend/. They automate the Round 147 guide for this project: prereq checks (AWS CLI v2 configured, Docker, Node/Yarn, Python, mongodump/mongorestore) with friendly messages; secrets collected from local env or prompted (names from the app, values never printed/hard-coded); backend Docker → ECR; secrets → AWS Secrets Manager; backend → App Runner; frontend build → S3 + CloudFront; MongoDB data → mongodump/mongorestore to the owner's MongoDB Atlas cluster (decision: Atlas only, no DocumentDB — the script guides creating/reusing an Atlas cluster, asks for its URI stored in Secrets Manager hidden, notes the Atlas network-access step); optional Route 53 + ACM for snakesandladders.world as a separate, last, confirmed step with rollback notes.
- Safety: DRY-RUN by default (prints every command + ~$30–45/month estimate); --apply creates resources asking before each billable step (--yes skips); idempotent (reuses existing resources); logs to a local file; never touches the Emergent-hosted live site. aws-teardown.sh deletes what it created (asks for typed YES, does NOT delete the Atlas cluster).
- Not committed to git (added to .gitignore like the guide); owner-only downloads in /admin "AWS migration guide" area via GET /admin/aws-migrate-script?which=sh|zsh|teardown (server-checked, 403 for others); guide updated with a "run the scripts" section.
- Verified: bash -n + zsh -n pass; full dry-run of both bash and zsh versions runs end-to-end (secrets collected hidden, all AWS commands printed, Atlas URI prompt in apply mode, cost + state + log written); teardown dry-run prints its deletions; download endpoint returns 403 for non-owners and 404 for unknown scripts.

## 2027-01 (Round 177)
- AWS migration scripts are now in git so they appear on GitHub: moved aws-migrate.sh, aws-migrate.zsh and aws-teardown.sh from backend/ to /app/scripts/aws/ (kept executable), removed them from .gitignore (logs/state stay ignored). Audited: no secrets, real keys, owner email or internal/preview URLs — the only project-specific value was the domain default, now read from SLW_DOMAIN env var with a friendly skip if unset. The AWS migration GUIDE document stays excluded from git (unchanged).
- /admin downloads keep working: GET /admin/aws-migrate-script now serves from /app/scripts/aws/ (AWS_SCRIPTS_DIR override supported).
- README gained a "Migrating to AWS" section pointing to scripts/aws/ with the dry-run and --apply commands, the SLW_DOMAIN env var, the teardown commands, and a note that the scripts contain no secrets.
- Verified: bash -n / zsh -n pass on the moved scripts; dry-run still works end-to-end (domain step now skips politely when SLW_DOMAIN is unset); download endpoint returns 403 for non-owners.
