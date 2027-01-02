# Requirements: Snakes & Ladders World

## Core Value
User's words: "create a global interactive and suprising snakes and ladders game website with google sign in and go indicator for when shake the dice, and an interactive dice shaker. make this child friendly."

## Personas & Roles
- Kids (child friendly)

## Features
- Google sign in (Emergent-managed Google login)
- Play modes: kids vs friendly computer players; 2-4 players on the same device
- Global: board themes from world places (Egypt, Japan, Brazil...); online play with kids around the world; leaderboard of players worldwide
- "Go" indicator showing when to shake the dice
- Interactive dice shaker: tap and hold a big dice, then release
- Surprises: mystery squares with random effects; fun animals, sounds and mini rewards on special squares

## UI/UX Rules
- Child friendly

## Integrations
- Google login (Emergent-managed)

## Round 2 (user request, verbatim)
"ensure theme is "snakes and ladders"
make the theme slightly more "board game""
Context: the current site is branded "Serpentia: World Odyssey" and the landing page doesn't clearly read as a snakes and ladders game. The look should feel more like a board game.
Additional (user, verbatim): "remove "odyssey"
add "game""
Context: remove the word "Odyssey" from the site's name and text, and add the word "game" so it's clear it's a game.

## Round 3 (user request, verbatim)
- "Online Rematch: Add a rematch button and friendly emoji reactions to online matches"
- "Trophy Case: Give each child a profile page with their trophies, wins and a fun avatar"
- "New Worlds: Add Arctic, Space and Safari boards with their own snakes and ladders"
- "Country Flags: Show each player's country flag on the worldwide leaderboard so kids see who's playing worldwide"

## Round 4 (user request, verbatim)
"seo optimise
create sitemap"
Context: live site is https://snake-dice-fun.emergent.host (use it for the sitemap URLs).

## Round 5 (user request, verbatim — user pasted this snippet to add to the site)
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WKKGGQCJ"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
Context: add this Google Tag Manager snippet (ID GTM-WKKGGQCJ) to every page exactly as given. Also, the live site is now on the custom domain https://snakesandladders.world — update the sitemap, robots, llms.txt, canonical and share URLs from snake-dice-fun.emergent.host to this domain.

## Round 6 (user request, verbatim)
"World Game Pages: Add a page for each world board so more kids find the game on Google"
Context: one page per world board (Egypt, Japan, Brazil, Arctic, Space, Safari). Goal is to be found on Google; include them in the sitemap on https://snakesandladders.world. Keep the GTM snippet on every page.

## Round 7 (user request, verbatim)
- "World Badges: Award a collectible badge for winning on each world, to fill the trophy case"
- "Weekly Tournaments: Run a weekly world cup with a special golden trophy for the top player"
- "Daily Rewards: Give kids a daily treasure chest and streak stars so they come back every day"

## Round 8 (user request, verbatim)
- "Safe Chat: Add preset friendly phrases for online games, with a switch parents can turn off"
- "Chest Surprises: Let the daily chest also unlock new avatars and board decorations"
- "Hall of Fame: Keep a page of past weekly World Cup champions so winners stay celebrated"

## Round 9 (user request, verbatim)
- "New Surprises: Add double-roll and teleport mystery squares to keep every game surprising"
- "Board Decorations: Show unlocked confetti, stars and balloons on the board during games"
- "Champion Crown: Show a crown next to this week's World Cup leader wherever their name appears"

## Round 10 (user request, verbatim)
"Underwater World: Add an Underwater Reef board with octopus slides and coral ladders"
Context: like the other worlds, it should also get its own world page, sitemap entry and world badge.

## Round 11 (user request, verbatim)
"add a "dark theme" option to site"

## Round 12 (user request, verbatim)
"Dark Boards: Give every world board its own night colours to match the dark theme"
Context: applies to all 7 worlds (Egypt, Japan, Brazil, Arctic, Space, Safari, Underwater) when dark theme is on. Also noted: in dark mode, the square numbers on the small home-page board illustration look faint — they should be readable.

## Round 13 (user request, verbatim)
"show live signed in users and allow users to play against each other
add different sign in options other than google"
Decisions:
- Extra sign-in: Email magic link, no password (keep Google login too). Send emails with Resend (Emergent-managed).
- Challenge flow: "Tap a player, they get an invite to accept or decline"

## Round 14 (user request, verbatim)
- "Watch Live Games: Let online players watch a live match and cheer with emojis"
- "Friend Codes: Give each player a short code so they can find a specific friend online"
- "Pick the World: Let the challenger choose which world board the match is played on"

## Round 15 (user request, verbatim)
"Invite Timer: Cancel challenges automatically when nobody answers within 60 seconds"

## Round 16 (user request, verbatim)
"add privacy and data protection links in footer"
Context: the links need real pages to open (this is a public kids' site at https://snakesandladders.world with Google/email sign-in, online play, leaderboards and GTM analytics). Add the pages to the sitemap.

## Round 17 (user request, verbatim)
- "Contact Page: Add a page where parents can message the game team with questions"
- "Fair Play Rules: Add a simple terms page with kind, fair-play rules next to the privacy links"
- "Grown-Up Check: Add a friendly "ask a grown-up" step before a child signs in"
Context: the team's contact email hasn't been provided yet — save contact messages so they aren't lost; an email address for notifications may be added later. Add new pages to the footer and sitemap.

## Round 18 (user request, verbatim)
"allow signed in users to customise their player name"
Context: kids' site with names shown publicly on the leaderboard, online list, live games and Hall of Fame.

## Round 19 (user request, verbatim)
"replace "the world board game" with "uniting the world""
Context: the header tagline under "SNAKES & LADDERS" currently reads "THE WORLD BOARD GAME"; replace that wording wherever it appears on the site.

## Round 20 (user request, verbatim)
- "Flag Passport: Give kids a passport that collects a stamp for every new country they play"
- "New Friend Match: Let kids choose to be matched with a player from a new country"
Context: the site's mission is "uniting the world" (user confirmed friendship across countries is the heart of the game). Countries come from the flag each player picks.

## Round 21 (user said "proceed with your best judgment" — chosen from user-approved suggestions)
- Hello Phrases: "Add friendly greetings like "Hola!" and "Konnichiwa!" to the online phrases"
- Stamp Celebration: "Show a "New stamp earned!" celebration right after a game with a new country"
User asked for a quick working version.

## Round 22 (user request, verbatim)
"once signed in, remove sign in options
once signed in, create "set player name" option at top of page and that is what is shared around the world.
allow players to change their "player name" at any time
add a "randomise player name" option and add film and book categories to steer the random name"
Context: a custom explorer name field already exists inside the Trophy Case (Round 18, with kid-safety filtering, 20-character limit, wins carry over). This round moves it to the top of the page for signed-in players.

## Round 23 (user request, verbatim)
"make the snakes look like snakes and ladders look like ladders. they look the same at the moment.
once signed in, at the top of the page add a "set player name" button that changes your online appearance
allow avatar upload for signed in players
once selected a theme auto scroll down to step 3
allow up to 10 players"
Context: Round 22 added a pencil next to the name in the header; the user is asking for a clearly labelled "set player name" button at the top once signed in. Uploaded avatars are shown publicly on a kids' site, so keep them kid-safe. Applies to all boards (game boards, world page previews, home illustration), in light and dark themes.

## Round 24 (user request, verbatim)
"put a "start" button at top that plays random named robots so people can play a game in one click. make sure playesr know that they are playing against the computer and not other humans."

## Round 25 (user decision)
Avatar uploads: user chose "Drawings or cartoon pictures, not real faces". Uploads should guide kids to drawings/cartoons and not real faces.

## Round 26 (user request, verbatim)
- "Printable Boards: Let families print a themed board to play together away from screens"
- "Climb Animation: Make pieces climb ladders rung by rung and slide down snakes"

## Round 27 (user request, verbatim)
- "Robot Levels: Add easy, medium and hard robots so kids can level up"
- "Passport Map: Show collected country stamps on a colourful world map in the Trophy Case"

## Round 28 (user request, verbatim)
"list online players at top of page and allow multiple select and challenge for a game. flag players that are already in a game so they are not selectable. put them at the bottom of the list."
Context: an "Explorers Online Now" panel and one-to-one challenge invites already exist (Rounds 13–15: invite accept/decline, 60-second expiry, pick the world, friend codes). This round moves the list to the top of the page and lets a player select several online players at once and challenge them to one game together.

## Round 29 (user request, verbatim)
- "make your players icon glow and bulge"
- "make it much clearer whose turn it is"
- "Robot Champion Badge: Award a special badge the first time a kid beats the Hard robots"

## Round 30 (user request, verbatim)
"replace "start game" with "instant game against robots" and "play the boardgame" with "play the world and friends"
instant game against robots should randomise number of robots"
Context: these are the two buttons in the home page hero — the green "🤖 Start Game" one-click robot button (Round 24) and the yellow "Play the Board Game" button.

## Round 31 (user request, verbatim)
- "Online Count: Show guests how many explorers are online right now, without any names"
- "Mega Robot Race: Now and then, surprise kids with up to 9 robots in an instant game"
- "Class Codes: Let teachers create a class code so whole classrooms can play kids worldwide"
- "Winning Replay: Replay the final climb to square 100 in slow motion with confetti"
Context: also confirm the real robot-count range of "Instant Game vs Robots" — the Round 30 report said 1–3 robots but its own tests produced 4 robots.

## Round 31 change (user, verbatim)
"hide classroom features until i figure out how to do it safely"
Context: Class Codes (Round 31) should not be visible to anyone on the site for now; keep the work so it can be switched on later.

## Round 32 (user request, verbatim)
"overlay players turn over board for 2 seconds
hide "go shake the dice" once a player has done it twice"
Context: the "GO! SHAKE THE DICE!" banner sits above the board (Round 29 also added glowing tokens and a "▶ ROLLING" name chip).

## Round 33 (user request, verbatim)
"put leaderboard in header and not so prominent. just two buttons for players to choose from."
Context: the home page hero currently has three buttons — yellow "Play the World & Friends", green "Instant Game vs Robots", and white "Leaderboard". The user wants only the two play buttons in the hero, with Leaderboard moved to the header as a less prominent link/button.
- (Round 33, user verbatim) "remove "One click — instant game against computer robots, not real humans""
Context: this is the small green caption under the hero buttons. The in-game robots banner and the start toast still tell players they're facing robots.

## Round 34 (user request, verbatim)
"full screen mode should be just the board
outside of full screen, allow player to adjust the size of the board"
Context: applies to the in-game board screen (robot games, pass & play, online matches).

## Round 35 (user request, verbatim)
"add a "classic" board that looks like the original board game"
Context: there are already 7 themed world boards (Egypt, Japan, Brazil, Arctic, Space, Safari, Underwater). This is an extra board choice alongside them.
- (User, verbatim) "only show "robot level" once selected "vs robot players""
Context: in Step 3 · Game Mode, the Robot level picker (Easy / Medium / Hard) should only appear when "vs Robot Players" is the selected mode — not for Pass & Play or World Match.
- (User, verbatim) "only show "how many players" when selected "pass and play""
- Decision (user chose): "Keep a "how many robots" picker just for robot games"
Context: Step 3 · Game Mode. Pass & Play shows "How many players?" (2–10). vs Robot Players shows its own "How many robots?" picker (1–9) next to Robot level. World Match shows neither.

## Round 36 (user request, verbatim)
"add summary after game ends
add rare special feature to allow player to chose another player to move back to the start"
Context: games currently end with the Winning Replay (Round 31) followed by the winner celebration dialog. The "rare special feature" applies across robot games, pass & play and online matches.

## Round 37 (user request, verbatim)
"create a history page for signed in players"
Context: signed-in players already have a Trophy Case (wins, best rolls, badges, Flag Passport, Robot Champion badge). This is a separate history page for their past games.

## Bug (user, verbatim)
"keep the set player name in local storage so it doesn't reset to the signed in users profile name"
Expected: the player name a signed-in player sets stays as their name (on leaderboards, online list, games) until they change it — it never reverts to their Google/email profile name.

## Round 38 (user request, verbatim)
"use the spacebar to roll the dice"
Context: the dice is currently rolled by tap/press and hold, then release (with a Roll Force bar).

## Round 39 (user request, verbatim)
- "Turn Chime: Play a short, friendly chime when it becomes your turn"
- "Traditional Classic: Give Classic its own snake and ladder layout with no mystery squares, like the real game"
Context: the Classic board (Round 35) currently uses the same snake and ladder positions as the Egypt board, and still has the mystery/special squares (including Double Roll, Star Portal and Time Twister). Its world page, printable board and tips should match the new layout. The sound mute toggle in the header already exists.

## Round 40 (user request, verbatim)
"make the snakes look like real species and when hover mouse tell player what specie of snake it is"
Context: applies to all 8 boards (Egypt, Japan, Brazil, Arctic, Space, Safari, Underwater, Classic). Snakes currently have wavy coloured bodies with heads, eyes and forked tongues.

## Round 41 (user decision)
User chose: each snake species also comes with a short fun fact (e.g. "Anacondas can be as long as a bus!"), shown with the species name when the player hovers over a snake.
(Round 41 note: already delivered in Round 40 — each species tooltip includes a fun fact.)

## Round 42 (user request, verbatim)
- "Snake Field Guide: Give kids a collection page of every snake species they've met in games"
- "Snake Fact Cards: Let kids tap a snake to open a bigger card with a picture and three facts"
- "make players icon bigger than all the others"
Context: Round 40 added real snake species with a hover/tap-hold tooltip (name + one fun fact). Round 29 made the token whose turn it is glow and grow; this new request is about the player's OWN token on the board always being bigger than everyone else's.

## Round 43 (user request, verbatim)
"Shareable Summary: Turn the end-of-game summary into a picture families can save and share"
Context: the end-of-game 📋 Game Summary (Round 36) sits in the winner dialog and ranks players with medals, final square and number of rolls. Player names shown are the chosen player names (kids' site).
- (Round 43 decision, user chose) The shareable summary picture shows the website address snakesandladders.world so people who see it can come and play.

## Round 44 (user request, verbatim)
"remove robot level"
Context: the Easy / Medium / Hard "Robot level" picker in Step 3 (vs Robot Players) and the level shown in the in-game robots banner. The "How many robots?" picker stays. The Robot Champion badge (Round 29) is currently earned by beating Hard robots.
- (Round 44 decision, user chose) Remove the Robot Champion badge too.
- (Round 44, user verbatim) "remove "Guest Quick Play""
Context: the "Guest Quick Play" option in Step 1 · Sign in. Signed-out visitors can still play using the hero's "Instant Game vs Robots" button. The Grown-Up Check's "Not yet" button currently sends kids to guest play.

## Bug (user, verbatim)
"only show robot count when select "vs Robot Players""
Expected: in Step 3 · Game Mode, "How many robots?" appears only when vs Robot Players is selected — hidden for Pass & Play and World Match, and hidden before any mode is picked.
- (Round 44, user verbatim) "make "start game" button full screen width"
Context: the green "Start Game!" button at the bottom of Step 3 · Game Mode (the hero's button is now "Instant Game vs Robots").

## Round 45 (user request, verbatim)
"provide snake pictures as gifts that show on players home page"
Context: there are 17 real snake species (Round 40) with a Snake Field Guide and Fact Cards (Round 42). "Players home page" = the home page as seen by a signed-in player.
- (Round 45, user verbatim) "allow players to delete images on their home page"
- Decision (user chose "Both"): players get snake picture gifts as rewards from the game (e.g. daily chest or after a win) AND friends can send snake pictures to each other.
- (Round 45, user verbatim) "add educational context to each snake image"
Context: applies to the snake picture gifts being built in Round 45 (shown on the player's home page). Species already have a name, a one-line fun fact (hover) and three facts (Fact Cards, Round 42).

## Round 46 (user request, verbatim)
"after roll, scroll back to board"
Context: in a game, the dice panel sits beside the board on wide screens and below it on narrow screens, so after rolling the board can be out of view.
- (Round 46, user verbatim) "when use spacebar, do not scroll down to dice"
Context: rolling with the spacebar (Round 38) currently moves the page down to the dice; the board should stay in view.
- (Round 45 safety decision, user chose) Snake picture gifts can only be sent to friends the player has added with a friend code or has played with before — not to any player by name.

## Round 47 (user request, verbatim)
"show your home page link when signed in
collect coins when win game
allow download of "share photo""
Context: signed-in players have their own home-page content (Snake Picture Wall, Round 45) plus Trophy Case, Game History, Field Guide pages. The "📸 Share Picture" button (Round 43) is in the end-of-game winner dialog; the user wants a clear way to download that picture.

## Round 48 (user request, verbatim)
"the more coins you have, the more yoiu can customise your avatar"
Context: coins are collected by winning games (Round 47). Avatars today: animal emoji avatars, chest-unlocked surprise avatars, and uploaded drawings/cartoons (no real faces).
- (Round 48, user verbatim) "show play history on players home page"
Context: a separate Game History page already exists (Round 37, linked from the Trophy Case, last 60 games). The user wants play history shown on the signed-in player's home page too.
- (Round 47, user verbatim) "when signed in, make the link the players home page much more obvious
and always have a link in the header to it"
- (Round 48, user verbatim) "add links to the text on the scroller"
Context: the scrolling marquee strip under the header (e.g. "Roll The Dice · Climb The Ladders · Dodge The Snakes · Reach Square 100").
- (Round 48, user verbatim) "add a footer link "history of snakes and ladders" which uses AI to answer in a popup"
Integration: AI text with Gemini 3 Flash on the Emergent universal key (no user key needed). Site-wide rule applies: "make this child friendly".
- (Round 48, user verbatim) "allow players to customise how many squares on a board, in denomations of 10. default 100.
instand game should chose random theme, random bot count and random board length."
Context: every world (8 boards incl. Classic) currently has a fixed 100-square layout with its own snakes, ladders and special squares. Instant Game vs Robots already picks a random world and a random robot count (incl. Mega Robot Race); this adds a random board length.
- (Round 48, user verbatim) "add "acid rave" themed board"
Context: a 9th board alongside the 8 existing ones; like the others it should get its own world page, sitemap entry, badge, night colours, printable board and snake species. Name pending user decision (see below).
- (Round 48 decision, user chose) Keep the board name "Acid Rave".
- (Round 48, user verbatim) "change "acid rave" to "party lights"" — final board name is "Party Lights" (replaces "Acid Rave" everywhere).

## Bug (user, verbatim)
"when in full screen, the snake info does not show. add as an overlay that the player can close."
Expected: in full-screen board mode, hovering/tapping a snake shows its info (species, facts) as an overlay on top of the full-screen board, with a close button.

## Round 49 (user request, verbatim)
"allow player to adjust board size even when in full screen mode"
Context: the − / % / + board size controls (Round 34) are currently hidden in full-screen mode.

## Round 50 (user request, verbatim)
- "the scroller links to the country board does not load a play board. load it with random robots and random length"
- "Disco Sounds: Play a fun disco sound when kids climb a glow ladder on Party Lights"
- "Coin Celebrations: Celebrate with confetti when a player reaches 50, 100 and 200 coins"
Context: the world names on the scrolling strip (Round 48) currently open each world's info page. The user wants a tap to start a game on that world straight away, against a random number of robots on a random board length (like Instant Game vs Robots, but on the chosen world).

## Round 51 (user request, verbatim)
"remove them"
Context: the user means the three number stat cards on each world page (e.g. Party Lights shows "7 Magic Ladders · 6 Disco Slides · 7 Mystery Squares", which reads like "767"). Remove these cards from all world pages.

## Bug (user, verbatim)
"exit full screen when a player wins"
Expected: when any player wins while the board is in full screen, full screen closes automatically so the Winning Replay, winner dialog, game summary, coins and Share/Download Picture are all visible.
- (Round 51, user verbatim) "signed in players collect the snakes that they click on during games"
Context: tapping a snake in a game opens its Snake Fact Card (Round 42). Today a species joins the Snake Field Guide only when the player slides down it; signed-in players also have a Snake Picture Wall (Round 45).
- (Round 51, user verbatim) "players can store special chest moves that they win to use in future games"
Context: the daily treasure chest (Round 7/8) gives stars, coins, avatars and decorations; special moves in games today come from mystery squares (e.g. Double Roll, Star Portal, Time Twister, shield).
- (Round 51 decision, user chose) Saved special moves can be used in robot games and Pass & Play only — not in online matches, so online games stay fair.
- (Round 51, user verbatim) "add random sad sounds when land on snake and random happy sounds when land on ladder"
Context: Round 50 adds a disco sound for glow ladders on Party Lights; the header mute button already silences game sounds.
- (Round 51, user verbatim) "randomise general sound effects for surprise"
Context: applies to the game's other sound effects too (e.g. dice roll, mystery squares, wins), so they vary from time to time rather than always playing the same sound.
- (Round 51, user verbatim) "for each game, show positions of players above the adventure log"
Context: during a game, the Adventure Log sits beside/below the dice panel; player chips under the board already show each player's current cell.

## Round 52 (user request, verbatim)
"show pictures of snake when click for info"
Context: tapping a snake opens its Snake Fact Card (Round 42), which today shows a simple drawing in the species' colours. There are ~19 species across 9 boards. Picture style pending user decision.
- (Round 52 decision, user chose) "Realistic, photo-like pictures made with AI, so kids see what the real snake looks like"
Integration: AI images with Nano Banana on the Emergent universal key (no user key needed). One realistic picture per species.

## Bug (user, verbatim)
""instant game vs robots" rollover does not work in dark mode"
Expected: hovering over the green "Instant Game vs Robots" hero button in dark mode shows a clear, readable hover effect, like it does in light mode.
- (Round 51, user verbatim) "show race positions in full screen mode"
Context: the live standings being built in Round 51 (above the Adventure Log) should also be visible while the board is in full screen.

## Round 53 (user request, verbatim)
"show the dice and players position league table when in full screen"
Context: full screen currently shows the board, player chips, size controls and a 🏁 button that opens a compact positions overlay (Round 51); the dice stays outside full screen, so players exit to roll (Round 34). This updates the earlier "full screen mode should be just the board" rule: the dice and the race positions table should now be shown in full screen too.
- (Round 53, user verbatim) "keep the board centred in full screen
puth the standings as a list to the right of the board
show the dice above the list"
- (Round 53, user verbatim) "tuck the dice and list neatly on the right of the board when in full screen"
- (Round 53, user verbatim) "in full screen, when zoom in, move dice and list so everything shows"

## Round 54 (user request, verbatim)
"the dice force bar should be dynamic in size
add aniation as dice rolls"
Context: in full screen the dice column beside the board is narrow, and the "Roll Force" bar and label spill outside the panel edges (seen at 1920x800). The force bar should fit whatever space the dice panel has (main page, full screen, compact phone version). The roll animation applies wherever the dice is rolled.

## Round 55 (user request, verbatim)
"only play sound effects during dice roll
stop music and sound effects inbetween rolls"
Context: sounds today include dice shake/roll, random sad snake / happy ladder sounds, Party Lights disco riff, mystery square sounds, turn chime, coin celebrations and win sounds, plus any background music. Header mute button exists.
- (Round 55 decision, user chose) "Dice sounds, plus a short snake or ladder sound when the piece lands, then silence". Everything else (music, chime, other effects) is silent between rolls.
- (Round 55, user verbatim) "replace "pass and play" with "play with friends and share this device""
Context: the "Pass & Play" game mode name in Step 3 and anywhere else it appears (history, banners, rules).
- (Round 55, user verbatim) "replace "Play with friends and share this device" with "Play with friends on this device"" — final mode name is "Play with friends on this device".

## Bug (user, verbatim)
"just ensure music does not go crazy when in full screen"
Expected: in full screen, sounds behave exactly like on the normal page — dice sounds during a roll, one short snake/ladder sound on landing, then silence. No repeated, doubled, overlapping or looping sounds.

## Round 56 (user request, verbatim)
"when "play with friends" on device do not give the signed in player any gifts or coins"
Context: applies to the "Play with Friends on This Device" mode. "Gifts" = snake picture gifts on the home wall; "coins" = the 5–10 win coins and coin milestones.

## Round 57 (user request, verbatim)
- "winning photos should have photos of each snake in the game"
- "Fair Rankings: Count only robot and World Match wins toward the leaderboard, World Cup and badges"
- "make snakes more realistic and like the actual snake"
Context: "winning photos" = the end-of-game Share/Download Picture (Round 43/47); it should include the realistic photos (Round 52) of each snake species on that game's board. "Make snakes more realistic" = the snakes drawn on the game boards (Round 40 species patterns) should look much more like the real species, matching their real photos. Fair Rankings: "Play with Friends on This Device" wins should not count.

## Round 58 (user request, verbatim)
- "Slithering Snakes: Add a gentle slithering movement to the snakes so the board feels alive"
- "True Snake Colours: Give every species its real colours and markings so each snake is easy to tell apart"
Context: seen on the Egypt board after Round 57 — the Egyptian Cobra and Horned Viper look almost identical (same orange-brown body, same round head) and blend into the yellow squares. Each species should match its real colours and markings (and its realistic photo from Round 52), on all 9 boards, in light and dark mode.

## Round 59 (user request, verbatim)
"replace "a real kid" with a "real human beings""
Context: e.g. the World Match card in Step 3 reads "Live match with a real kid somewhere on Earth" — replace "a real kid" with "real human beings" there and anywhere else it appears.

## Round 60 (user request, verbatim)
"add share buttons"
Default (user gave no detail): buttons that let visitors share the website https://snakesandladders.world — WhatsApp, Facebook, X, email and copy link. The end-of-game Share/Download Picture buttons already exist.

## Round 61 (user request, verbatim)
"Friend Invite Reward: Give a few coins when a shared link brings a new player"
Context: the footer share buttons (Round 60) and end-of-game Share Picture currently share the plain site address. Coins are only for signed-in players.
Also (fix): the preview leaderboard, World Cup and Hall of Fame show leftover test players from builder testing (e.g. CoinA, TwistA, TwistB, GiftKid, SenderKid, HistKid; "Last week's champion: TwistB"). Remove these test players' entries; keep the seeded bot explorers.

## Round 62 (user request, verbatim)
"can the board go totsl full screen whilst leaving space for the dice and race positions?"
Context: in full screen today the board sits centred at a fixed size with a column on its right (dice on top, race positions below — Round 53). The user wants the board to fill the whole screen (total full screen) as large as possible, while still leaving room for that dice + race positions column so nothing is covered. Board zoom (−/+) and the phone layout should still work.

## Round 63 (user request, verbatim)
"make race position league much larger and more exciting as players change position"
Context: the Race Positions list appears above the Adventure Log on the game page and in the full-screen column under the dice (Round 51/53/62). Today it is a small list with rank, name and square (e.g. "0/100"). In full screen it must still fit beside the board without covering it.

## Round 64 (user request, verbatim)
"tell the player what the ideal dice roll is"
Context: before rolling, the player sees which roll would be best for them on the current board (e.g. which number lands on a ladder or avoids a snake). Dice stay fair and random.
Note: Round 63 (bigger, more exciting Race Positions) was interrupted before finishing — build Round 63 and Round 64 together.

## Round 65 (user request, verbatim)
"show all Online players in the top section of the home page. group anonymous players into one field."
Context: "Explorers Online Now" sits under the hero. Today signed-in viewers see the list of signed-in players (with challenge checkboxes); signed-out viewers see only a count and a sign-in prompt, with no names. "Anonymous players" = visitors who are online but not signed in — shown together as one entry (e.g. a count), not individually.
- (Round 65 decision, user chose) Names of signed-in online players are shown only to signed-in viewers; signed-out visitors see counts only (no names).

## Round 66 (user request, verbatim)
- "Clearer Short Boards: Use fewer snakes and ladders on short boards so they stay easy to read"
- "Live Online Count: Make the online numbers tick up and down as players come and go"
- "Countries Online: Show a row of flags for the countries players are online from right now"
Context: short boards (30–90 squares, Round 48) currently squeeze the full set of snakes and ladders in, so they pile on top of each other and ladders lie flat across rows (seen on 30, 50 and 60-square boards). The online counts are in "Explorers Online Now" (Round 65). Countries come from the flag each signed-in player picked; anonymous visitors have no flag. Names stay private for signed-out viewers (Round 65 decision).

## Round 67 (user request, verbatim — user is frustrated)
"list online players at top of home page!!!!!"
Context: "Explorers Online Now" currently sits BELOW the hero banner and the scrolling strip, so visitors must scroll to see it. It must be the first thing on the home page — directly under the header, above the hero and its two buttons — visible without scrolling on desktop and phone, for signed-in and signed-out visitors.

## Round 68 (user request, verbatim)
"add admin page that shows me who is signed in"
Context: the page is for the site owner only — it must be locked so only the owner's account can open it (kids' site; player details stay private). Owner's sign-in email: noisyboiler@googlemail.com (Google may report the same account as noisyboiler@gmail.com — treat both as the owner).

## Round 69 (user request, verbatim — user is frustrated)
"show online players on home page!!!!!!"
Bug on the LIVE site (https://snakesandladders.world): the online box shows but is EMPTY even though people are online. Works in preview.
User's design change (verbatim): "a descrete list on the right is prefarable. remove the massive and ugly "explorers online now" box"
Context: replace the large "Explorers Online Now" card at the top of the home page with a small, discreet list of online players on the right side of the home page. Keep the existing privacy rule (names only for signed-in viewers; signed-out see counts), the anonymous group, flags and the challenge ability for signed-in players.
- (Round 69, user verbatim) "add top margin to online now modal so it looks better"
Context: the "Online now" panel on the right currently touches the bottom of the header with no gap.

## Round 70 (user request, verbatim)
"show online user count in the header and allow messaging"
Context: online counts come from the "Online now" panel (Round 69). Existing safety rules on this kids' site: Safe Chat in games is preset phrases only, no free typing, with a Parent Controls switch (Round 8); snake gifts go only to known friends (friend code or played before) with preset notes (Round 45). Messaging decision (user chose): "Friendly preset messages only, sent to friends, with the parent switch" — no free typing; recipients are friends only (added with a friend code or played with before); the Parent Controls phrases switch turns messaging off.

## Round 71 (user request, verbatim)
"list the "set names" of signed in players as a right side panel"
Context: the "Online now" right-side panel (Round 69) already lists signed-in players' chosen names, but only to signed-in viewers (Round 65 decision); signed-out viewers see counts only. Clarifying with user what they're seeing.
- (Round 71 decision, user chose) "Show the names to everyone, including visitors who aren't signed in" — this replaces the Round 65 rule. The right-side "Online now" panel lists signed-in players' chosen player names (set names) for ALL visitors. Only chosen player names are shown, never emails or real profile names. Challenging and messaging still require sign-in. Anonymous visitors stay grouped as one count.
- (Round 71, user verbatim) "make the list rectangle"
Context: the right-side "Online now" players list/panel — make it a clean rectangle (square corners) rather than the current rounded card.
- (Round 71, user verbatim) "if no profile name avaiable paste "snake""
Context: in the online players list (and wherever a player's chosen name is shown publicly), if a signed-in player has no chosen player name, show "Snake" instead — never fall back to their real Google/email name.

## Bug (user, verbatim)
"tell player what the best dice roll they need"
User reports: NO best-roll tip appears at all on their turn (built in Round 64 as a "🎯 Best roll" card above the dice).
Expected: on every one of the player's own turns, in every mode (robot games, Instant Game, Play with Friends on This Device, World Match), on the normal page and in full screen, on desktop and phone, a clear tip tells them the best roll they need.

## Bug (user, verbatim)
"online now list is empty when count is greater than zero"
Expected: whenever the online count (header badge or panel) is above zero, the "Online now" list shows an entry for every counted visitor — each signed-in player by chosen name (or "Snake"), the viewer's own row (marked as them), and one grouped line for anonymous guests. Count and list must always match.

## Round 72 (user request, verbatim)
"select players from the online list that are not in games and let me start a game withn them"
Context: group challenges existed in the old big online box (Round 28: tick players, "Challenge them all!", pick a world, busy players greyed out and listed last). Since Round 69 the online list is a small right-side panel. In that panel, signed-in players must be able to tick online players who are NOT in a game (players in a game can't be ticked) and start one game with all of them, clearly and easily.
- (Round 72, user verbatim) "show the name of online players in the list"
Default (user didn't pick between first name / full name / "Snake"): in the online list, show each signed-in player's chosen player name; if they haven't set one, show the FIRST NAME from their signed-in account (e.g. "Emily", never the surname or email); only if no name exists at all, show "Snake". Supersedes the earlier "Snake" fallback.
- (Round 72, user verbatim) "allow world atch to select anyone online. and show their nae and avatar."
Context: in Step 3, the "World Match" game mode should show the online players (name + avatar, same name rule as above) and let the signed-in player pick anyone online who isn't already in a game to play with — alongside the existing random matchmaking.

## Round 73 (user request, verbatim)
"list registered players details in admin"
Context: the owner-only admin page (/admin, Round 68) shows live counts and players online now. This adds a list of ALL registered players and their details. Owner-only rules stay (noisyboiler@googlemail.com / @gmail.com).
- (Round 73, user verbatim) "remove globe icon"
Context (assumed): the 🌍 globe shown in the right-side "Online now" panel — the lone globe in the flags row and the globe under players who have no flag set. Keep real country flags. (The header "Leaderboard" link's globe icon stays unless the user says otherwise.)

## Round 74 (user request, verbatim)
"allow users to watch other players live games"
Context: spectating was built in Round 14 ("Live Games Now" list with 👀 Watch, emoji cheers, watching counter) but the user can't find it now — the online area was redesigned into the small right-side panel (Round 69), where players in a game show as busy. Watching live games must be easy to find and work on desktop and phone, including on the live site.
- (Round 74, user verbatim) "add "voyeur" mode to watch other players games"
Context: a watch/spectator mode for other players' live games (same as above). Mode NAME pending user decision — "voyeur" has a sexual meaning and is unsuitable for a children's site; suggested alternatives offered.
- (Round 74 default, user didn't pick a name) The watch mode is called "Watch Live". The word "voyeur" is not used anywhere.

## Round 75 (user request, verbatim) — build together with Round 74
- "Player Search: Add a search box to the admin list so you can find any player quickly"
- "Rematch Button: After a game, let everyone play the same group again with one tap"
- "Pick a Name Nudge: Remind players without a chosen name to pick a fun player name"
- "Last Seen: Show on the admin page when each registered player was last online"

## Round 76 (user request, verbatim)
"add social media share buttons"
Decision (user chose "Both"): show the share buttons higher up where they're easy to see (e.g. near the play buttons), AND add more networks — Pinterest, Reddit and Telegram — alongside the existing WhatsApp, Facebook, X, Email and Copy Link (footer row from Round 60; personal invite links for signed-in players from Round 61 still apply).

## Round 77 (user request, verbatim)
"add additional sign in options"
Context: current sign-in options are Google (Emergent-managed) and email magic link (Round 13). Decision (user chose): add "Email and password" sign-in, alongside Google and the email magic link. Same grown-up check before sign-in; chosen player names and privacy rules apply as for other accounts.

Note: Rounds 74–75 were interrupted (execution paused) before finishing — check what is already done, then finish 74–75 and build 76–77.

## Round 78 (user request, verbatim)
"add meta sign in"
Context: Facebook/Meta login needs the owner's own Meta developer app (App ID + App Secret). Meta accounts are only for ages 13+. PENDING: user confirmation + keys.

## Round 78 (user request, verbatim)
"put dice underneath online users list"
- The online users list is the right-side "Online now" panel. Put the dice right under that panel, in the same column. If this is unclear for some screens, use your best judgment; the user prefers quick working results. Keep it working on phones too.

## Round 79 (user request, verbatim)
"if a user clicks on the dice, start a random game against robotsd"
- This is the dice placed under the online users list (Round 78). Clicking it starts the same random game as "Instant Game vs Robots" (random world, robot count and board length).

## Round 80 (agreed with user)
Home-page dice is mainly for new visitors as a quick "just play" button. Add a small friendly label such as "Tap to play!" so first-time visitors know they can click it.

## Round 81 (user request, verbatim)
"Meta Sign-in: Add Facebook sign-in for grown-ups and older players once my Meta app is ready"
"Forgot Password: Let password players reset their password with a quick email link"
- Forgot Password: build now, using the existing email sending used by the magic link.
- Meta/Facebook sign-in: the user is creating their own Meta developer app. Keys will be provided as secrets META_APP_ID and META_APP_SECRET. Build the Facebook sign-in option alongside the others (with the same grown-up check); it should only appear/activate when those keys are set. Note Facebook accounts are 13+.

## Round 82 (user request, verbatim)
"remove facebook sign in"
- Remove the Facebook/Meta sign-in button and flow completely. Keep Google, email magic link, and email & password (with forgot password). Existing accounts must keep working.

## Round 83 (user request, verbatim)
"add disclaier that meta sign in/join is not possible because of their riddiculous taxation links to artists and creators"
- Show a small, calm note near the sign-in options. Keep it polite and child-friendly, stated as our choice/opinion. Suggested wording: "Why no Facebook or Instagram sign-in? We've chosen not to offer Meta sign-in because we disagree with how Meta's fees and taxes treat artists and creators."

## Round 84 (user request, verbatim)
"Our Values Page: Add a short page explaining what the game stands for, linked from the sign-in note"
- Short, child-friendly page, based on what the user has said the game stands for: uniting the world / international friendship is the heart of the game ("uniting the world"); real human beings playing together across countries; kept safe for kids (preset safe messages, parent switch, grown-up check, cartoon avatars only); fair play (only robot and World Match wins count for rankings); supporting artists and creators (the reason there's no Meta sign-in).
- Link it from the "Why no Facebook or Instagram sign-in?" note. Add it to the footer and sitemap if that fits.

## Round 85 (user request, verbatim)
"add as many free to use sign in options as possible."
- Keep existing: Google (Emergent-managed), email magic link, email & password. NO Meta/Facebook/Instagram (user removed it on principle).
- Add Passkeys (fingerprint/face/device PIN, WebAuthn) — free, needs no outside account; build and test fully now.
- Add these free sign-ins, each needing the user's own free developer app; build each so its button is hidden until its secrets are set (same pattern used earlier for Facebook): Microsoft (MICROSOFT_CLIENT_ID / MICROSOFT_CLIENT_SECRET), Discord (DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET), GitHub (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET), Twitch (TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET), X (X_CLIENT_ID / X_CLIENT_SECRET).
- Apple sign-in is excluded (needs a paid Apple developer account).
- All keep the same grown-up check. Keep the sign-in area tidy with this many options.
- In your report, list the exact callback URLs for each provider for preview and https://snakesandladders.world.

## Round 86 (user request, verbatim)
underneath "Join the World Expedition" write "To play others, we need just the most basic of your private details. Read our terms, privacy and values to understand better. Contact us too. Thank you if you chose join the fun. You can play robots if you prefer to stay anonymous; no hard feelings."
- Use this text exactly, with one small grammar fix: "Thank you if you choose to join the fun."
- Make "terms", "privacy", "values" and "Contact us" links to the existing pages, and "play robots" start the instant robot game.

## Round 87 (user request, verbatim)
"show list of live games and allow signed in users to voyeur. non signed in players should be prompted to join and watch."
- "Voyeur" = the existing Watch Live spectating (keep the name "Watch Live"; don't use the word voyeur on the site).
- Show the list of live games clearly to everyone. Only signed-in users can actually watch. Signed-out visitors who tap Watch get a friendly prompt to sign in / join, and after joining they go on to watch that game.

## Round 88 (user request, verbatim)
"Watcher Count: Show how many fans are watching each live game, ticking up as they join"
"Game Ended Note: Tell watchers kindly when a game finishes and suggest another live game to watch"

## Round 89 (agreed with user)
On the game-ended note for watchers, the biggest, most prominent button should be "start your own game / play now". The suggestion to watch another live game stays, but as a smaller secondary option.

## Round 90 (user request, verbatim)
underneath the play buttons add "start a game and then spacebar rolls the dice!"
- The play buttons are the home page "Play the World & Friends" and "Instant Game vs Robots" buttons. Use the text exactly.

## Round 91 (user request, verbatim)
replace "start a game and then spacebar rolls the dice!" with "start a game. spacebar rolls the dice. good luck!"
- Use the new text exactly, in the same spot under the home page play buttons.

## Round 92 (user request, verbatim)
"remove "pick your player name" box"
"change "set player name" to "pick a unique name""
- The "pick your player name" box is likely the name nudge added in Round 75; remove that box. Rename every "set player name" button/label to "pick a unique name". Players must still be able to choose/change their name via that button.

## Round 93 (user request, verbatim)
"give anon players a random name and allow anyone to select them and play"
- This changes the earlier rule that anonymous visitors are only shown as a grouped count. Now each anonymous (signed-out) visitor gets a random friendly name and shows as their own row in the Online now list, like signed-in players.
- Anyone (signed in or not) can select free anonymous players and start a game with them, the same way as challenging signed-in players. Busy players still can't be selected.
- Keep existing safety rules: messaging stays preset-only and friends-only; nothing personal is shown for anonymous players.
- Anonymous wins follow the existing reward rules (no account = nothing saved), unless that already works differently.

## Round 94 (agreed with user — supersedes the reward note in Round 93)
Signed-out (anonymous) players earn coins from wins that count under the existing reward rules (robot and online games; nothing for same-device friend games). They keep those coins when they create an account or sign in afterwards on the same device. Leaderboard/World Cup/badges still need an account.

## Round 95 (agreed with user)
Give each guest (anonymous player) a random animal avatar instead of always the fox, so the Online now list is easier to tell apart. Cartoon animals only.

## Round 96 (user request, verbatim)
"tell anon users what their random name is and urge them to create an account or sign in"
- Show each guest their own random name and animal clearly (e.g. "You're playing as Jolly Dragon 27"), with a friendly push to create an account or sign in (e.g. to keep coins, pick a unique name, get on the leaderboard), with a button that goes to the sign-in options. Child-friendly tone; don't block play.

## Round 97 (user request, verbatim)
"on mobile, when shake phone, the dice rolls, and remove the dice image on mobile builds"
- On phones, shaking the phone rolls the dice on the player's turn (like spacebar on desktop: never on a bot's turn, while watching, or typing). Tapping to roll should still work as a backup. iPhones ask permission for motion, so ask in a friendly way once.
- "Remove the dice image on mobile": exact image to be confirmed with the user (see answer below).

## Round 98 (user request, verbatim)
"replace "My Home" with "My Face""
- Rename the "My Home" header link/page title (the player home page) to "My Face" everywhere it shows. Link and page stay the same otherwise.

## Round 99 (user request, verbatim)
"replace "play the world & friends" with "PLay the World""
- Rename the "Play the World & Friends" button to "Play the World" (fixing the capital L typo) everywhere it appears.

## Round 100 (user request, verbatim)
"replace "instant game vs robots" with "Instant Game!""
- Rename the "Instant Game vs Robots" button to "Instant Game!" everywhere it appears.

## Round 101 (user request, verbatim)
"Hide Phone Dice: Hide the dice picture you choose on phones so the screen feels cleaner"
"Shake Rattle Sound: Play a little dice-rattle sound while players shake their phone"
- Decided (user let us choose): on phones only, hide the decorative dice in the big hero board picture at the top of the home page (Round 97 "remove the dice image on mobile"). Keep the "Tap to play!" box and the in-game dice/tap-to-roll.
- Rattle sound plays while shaking, respects mute, stops when the roll happens (no looping).

## Round 102 (user request, verbatim)
"remove the "signed in as" box"
- Remove the "Signed in as ..." box wherever it appears. Sign-out, "My Face" and "Pick a Unique Name" must still be reachable (e.g. from the header).

## Round 103 (user request, verbatim)
replace "spacebar rolls the dice" with "spacebar or a shake rolls the dice"
- The hint under the play buttons becomes: "start a game. spacebar or a shake rolls the dice. good luck!" Same text on desktop and phone.

## Round 104 (user request, verbatim)
"remove the rollover colour from the footer"
"keep the entire site the same width"
- Footer: remove the colour change when hovering over footer links/buttons.
- Every section and page should use one consistent content width (e.g. the hero currently looks narrower than the sign-in section and header). Pick one width and apply it site-wide, on all pages, while staying responsive on phones.

## Round 105 (user request, verbatim)
"create an angry goblin character that pops up and challenges people to a game"
- Keep him child-friendly: a cartoon, grumpy-funny goblin, not scary. He pops up now and then with a cheeky challenge line; players can accept (starts a game against the Goblin as a robot opponent) or dismiss him. He shouldn't pop up mid-game or too often.

## Round 106 (user request, verbatim)
"when a player finds 6 different snakes give them 50 coins"
- Uses the existing snake collection (snakes found/clicked during games). When a player's collection reaches 6 different snake species, award 50 coins once, with a happy celebration. Guests get it too under the guest-coins rule (kept when they sign in on the same device).
- Round 105 addition (user): "bragging rights. count goblins slain." No coins or badge for beating the Goblin; instead keep a "Goblins slain" count for each player and show it (e.g. on My Face / profile, and in the win message).
- Round 105 addition (agreed with user): add a small public "Top Goblin Slayers" list showing the players with the most goblins slain (chosen name, avatar and flag only, never email or surname). Signed-in players only, like the other rankings.
- Round 104 update (user, verbatim): "remove the rollover effect on the footer. shake the footer when rollover instead."
  - Replace all current footer hover effects (colour etc.) with a short, playful shake. Default: the footer link/button being hovered gives a quick wiggle (not continuous, not dizzying). Phones have no hover, so nothing changes there.

## Round 107 (user request, verbatim)
"if a user is in a game, show a giant snake by their nae" (name)
- In the Online now list (and anywhere players are listed with a busy/in-game status), show a big, eye-catching snake icon next to the name of anyone currently in a game. It replaces or sits alongside the existing busy marker; busy players still can't be selected.

## Round 108 (user request, verbatim)
"make the signed in users icon really shiny as it gets lost on the board"
- On the game board, the current player's own token (the person on this device) should be really shiny and easy to spot on every world theme, in light and dark mode, including fullscreen and phones. This builds on the existing bigger, glowing player icon, which isn't standing out enough. Other players' tokens stay as they are.
- Round 108 update (user, verbatim): "make users icon a pentangle and make a noise when the user moves the mouse over it. make it glow and expand. it's hard to see it on the board."
  - The player's own token on the board becomes a five-pointed star shape (their avatar can sit inside it), really shiny, glowing and expanding (pulsing) so it stands out on every board.
  - Hovering the mouse over it plays a short, friendly sound (respects mute, plays once per hover, never loops) and makes it glow and grow a bit more. Phones have no hover, so no sound there.

## Round 109 (user request, verbatim — supersedes Round 103 wording)
replace "spacebar" with "spacebar or a solid shake"
- The hint under the play buttons becomes exactly: "start a game. spacebar or a solid shake rolls the dice. good luck!" Same on desktop and phone.

## Round 110 (user request, verbatim)
"create a Mary Poppins board theme"
- Mary Poppins is a protected Disney/P.L. Travers character and name, so build an inspired original theme instead, without the name, character likeness, songs or quotes: working name "London Rooftops" — Edwardian London rooftops and chimneys, flying umbrellas, kites, chimney sweeps' brushes, a carousel, sugar-spoon sparkles, soft sky blues and pinks. Ladders = flying umbrellas/kite strings feel; snakes stay real snakes like other worlds. Light and dark versions, its own world page, sitemap entry, and part of random instant games like the others. (Final name pending user's pick.)
- Round 110 decision (user): name the new world "Umbrella Skies".

## Round 111 (user request, verbatim)
"put the players name above the footer in bold and brave copy"
- Just above the footer on every page, show the current player's name (chosen name if signed in, random guest name if not) big and bold, with a short brave line around it, e.g. "STELLAR LION 99 — THE WORLD AWAITS YOUR ROLL!". Child-friendly, fits the site style, and works on phones.

## Round 112 (user request, verbatim)
"prefix player name in header with "playing as: ""
- Wherever the player's name shows in the header, show it as "playing as: <name>" (works for signed-in names and guest names; fits on phones).

## Round 113 (user request, verbatim)
"when playing Goblin make sure that the robot is called Goblin"
- In a game started from the Goblin's challenge, the robot opponent's name must show as "Goblin" everywhere (board, turn overlay, race positions, winner screen, history), not a random robot name.

## Round 114 (agreed with user)
Grumple the Goblin should pop up rarely, as a surprise every few visits (not once every visit). Pick a sensible rhythm, e.g. roughly 1 in 3–4 visits, never twice in a row on back-to-back visits.

## Round 115 (user request, verbatim)
""history of snakes and ladders" should just link to wiki"
- Replace the AI-powered history popup in the footer with a plain link to https://en.wikipedia.org/wiki/Snakes_and_ladders (opens in a new tab). Remove the AI popup.

## Round 116 (user request, verbatim — leftover from Round 104)
"the light rollover effect on footer needs to go"
- There is still a light/highlight effect when hovering footer items (background, brightness, underline, opacity or similar). Remove every hover lighting effect in the footer, including the footer share buttons and the dark theme. Keep only the quick wiggle.

## Round 117 (user request, verbatim — refines Round 112)
"player nae should be at the very rop of the page" (player name should be at the very top of the page)
- Show "playing as: <name>" at the very top of every page, above everything else (above or as the first line of the header), clearly visible on desktop and phones, for signed-in players and guests.

## Round 118 (user request, verbatim)
"flash best roll when in full screen"
- In full screen, the existing best-roll hint (the ideal roll needed) should flash / pulse to catch the eye before the player rolls, so it isn't missed. Readable in light and dark mode, on desktop and phone, without covering the board or dice.

## Round 119 (user request, verbatim)
"the game invites need to be massive and in the centre of the screen for 5 seconds"
- When a player receives a game challenge/invite, show it massive in the centre of the screen for 5 seconds (with Accept / Decline usable straight away, plus the inviter's name, avatar and flag). After 5 seconds it shrinks to the current smaller invite box so they can still accept until the existing 60-second expiry. Works on desktop, phone and in full screen; plays the usual invite sound once, respecting mute.

## Round 120 (user request, verbatim)
"when select number of robots, keep that selection highlighted"
"same with squares selection"
- In game setup, the chosen robot count (1–9) and the chosen board length (number of squares, 30–100) must stay clearly highlighted after being picked, so the player can see their choice at a glance. Works in light and dark mode, desktop and phone.

## Round 121 (user request, verbatim)
"keep a record of anon players in the admin"
- In the owner-only /admin page, add a Guests section listing anonymous players: random guest name, animal, first seen, last seen, games played, wins, guest coins, and whether they later signed up (and as whom). Searchable like the registered players list. Keep it minimal: no IP addresses or location tracking beyond what the game already has. Owner-only, as the rest of /admin.

## Round 122 (user report, verbatim — fix to Round 118)
"full screen mode does not clealy tell the player what the best roll is"
- In full screen the best-roll hint is still not clear. Make it big, plain and unmissable before each of the player's rolls, in words a child understands, e.g. "Your best roll: 4 🎯" plus why ("climbs the ladder to 38!" / "dodges the snake!"). High contrast on every world and in dark mode, desktop and phone, never hidden behind the board, dice or standings.

## Round 123 (user, verbatim — TOP PRIORITY, repeated complaint)
"remove the rollever on footer!!!!!"
"dark mode footer rollover needs to go"
- Orchestrator checked preview: hovering a footer share button changes it from white background/dark text to transparent background/white text. Remove ALL hover/focus colour, background, opacity, shadow, underline and brightness changes on EVERY footer element (share buttons row, Copy Link, bottom text links, logo) in light AND dark mode. Keep only the quick wiggle. Verify by comparing computed styles before/after hover on every footer item in both modes.

## Round 124 (user request, verbatim)
"remove the "welcome back" box"
"at the very bottom list all online players"
- Remove the "Welcome back" box wherever it shows.
- At the very bottom of the page (below the footer content, last thing on the page), show a simple list of ALL players online right now: signed-in players and guests, with name, avatar, flag (if known) and the in-game snake marker for busy players. Same privacy rules as the Online now panel (chosen name / first name / "Snake" fallback / guest random name; never email or surname). Updates live; works with the HTTPS fallback; fits on phones.
- Round 124 addition (user, verbatim): "including anon players" — list every guest individually by their random name and animal; do NOT collapse them into a "+N more guests" count.

## Round 125 (user request, verbatim)
"say "hello" to all new players"
- The first time a new player arrives (first visit on that device, guest or new account), greet them once with a friendly, brief "Hello, <their name>! 👋" message (e.g. a small toast or banner that fades away on its own). It must not block play or cover invites, and it never shows again for that player. This is separate from the removed "Welcome back" box, which stays removed.

## Round 126 (user request, verbatim)
"list every user in the footer as a league table with wins"
- In the footer, show a league table of every registered player ranked by wins (position, chosen name / first-name / "Snake" fallback, avatar, flag, wins). Same fair-play rules as the leaderboard: only robot and World Match wins count; same-device friend games don't.
- Real players only (no seeded sample/bot entries). Guests aren't included, since their wins aren't saved to rankings.
- Never show email or surname. Keep it tidy when the list gets long (e.g. a scrollable table), readable in light and dark mode, fits on phones, and no hover colour changes (footer rule).

## Round 127 (user request, verbatim)
"create a list of all the players that have never won a game at the bottom of the home page. let me delete them from the admin."
- Home page bottom: a list of all signed-up players with zero wins, with a kind, child-friendly title such as "Still chasing their first win 🎯" (encouraging, not shaming). Same privacy rules (chosen name / first name / "Snake"; never surname or email); test accounts hidden; readable in light and dark mode; scrollable if long; fits on phones; no hover colour changes.
- Admin (/admin, owner-only): add a Delete button for players (registered players, and guests in the Guests list). Ask "Are you sure?" before deleting. Deleting removes the player's account and their data (profile, coins, history, friends, gifts) and signs them out; they disappear from all public lists. Only the owner can do this (server-side check, 403 for anyone else). Owner account cannot be deleted.
- Round 127 update (user, verbatim): call it the "Loser List". Use exactly "Loser List" as the title of the no-wins list.

## Round 128 (user request, verbatim)
"leave game if only one player left"
- In online games (World Match, challenges, group games): if everyone else leaves or disconnects and only one human player is left, end the game automatically for that player. Show a kind note ("Everyone else has left the game") with a big Play Now button (same as Instant Game!) and a way back home. Watchers see the game has ended too.
- Allow a short grace period for brief connection drops (e.g. ~20–30 s) before deciding a player has left, since the live site uses the slower backup connection.
- Fair play: a game ended this way does not count as a win for rankings or coins.
- Robot games are unaffected (robots aren't "players left").

## Round 129 (user request, verbatim)
"when select "world match" open world map with icons where players not in games are located and let the user select multiple players. if they are then busy in a game, deselect them and let the user know. also tell the busy player that they were asked to play in a game."
- Choosing World Match opens a world map showing icons (avatar + name) for online players who are NOT in a game, placed by their country (the flag they chose / their profile country). Safety: country level only, never a precise location; players without a country go in a "Somewhere in the world 🌍" group beside the map. Same name privacy rules as elsewhere. Guests included.
- The user can select several players on the map and send one group challenge (keep a random World Match option too).
- If a selected player becomes busy (starts a game) before the challenge is sent or accepted, automatically deselect them and tell the user kindly (e.g. "Cosmic Otter just started another game").
- The busy player gets a gentle note (not interrupting their game, e.g. a small toast or a message after their game ends) like "Silent Seal asked you to play while you were busy" with a way to challenge them back.
- Works with the slower backup connection on the live site; works on phones (map can be pinch-zoomed or shown as a country list on small screens).
- Round 129 addition (user, verbatim): "the "play the world" button should open the same map pop up" — the home page "Play the World" button opens the same World Match map pop-up directly.

## Round 130 (user request, verbatim)
"remove the text links to boards as the image icons are perfect"
- Remove plain-text links to the boards/worlds (e.g. world names as text links in the scrolling strip, the footer "Nine worlds" line, or text lists of world links) wherever the picture cards/icons for those boards already exist. Keep the image cards/icons and their links. Keep world pages reachable for search engines via the image links and sitemap.
- Round 130 decision (user): "a" — remove all text links to boards where picture cards exist. Also (user, verbatim): "remove the scrolling script copletly" — remove the scrolling strip (marquee/ticker under the hero) entirely, on every page, desktop and phone.

## Round 131 (agreed with user: "add it")
- Add a quick, friendly "Where are you playing from?" country flag pick so the World Match map fills up. Ask guests and signed-in players who have no country yet, once (e.g. when they first open the world map or first visit), easy to skip; changeable later (My Face for signed-in players). Guests' choice is kept on their device and carries over when they sign up. Country only, never a precise location. Shows their flag in the online lists, league and map.
- Round 131 addition: the World Match pop-up currently uses a dotted backdrop. The user asked for a world map, so use a real, recognisable world map (countries in their true places, child-friendly style, light and dark mode) with player icons on their countries.

## Round 132 (user request, verbatim)
"add coin count league table to home page"
- On the home page, add a league table ranking signed-up players by coin count (position, name, avatar, flag, coins). Same rules as the wins league: name privacy (chosen name / first name / "Snake", never surname or email), test and sample accounts hidden, medals only for players with coins, a friendly empty message if nobody has coins yet. Guests aren't included (their coins only count once they sign up). Readable in light and dark mode, scrollable if long, fits on phones, no hover colour changes.

## Round 133 (user request, verbatim)
"create a shop page where players can spend their coins. the only items they can buy are snakes and ladders. search for all types of snakes with photos and all types of ladders with photos. let me set the price in the admin console."
- Shop page where signed-in players spend coins. Only items: snakes (many species) and ladders (many types, e.g. step ladder, extension ladder, rope ladder, library ladder, fire-escape ladder, loft ladder, ship's ladder, orchard ladder...). Each item has a photo, name and a short kid-friendly fact.
- Owner sets each item's price in /admin (owner-only), can add/hide items.
- Buying deducts coins (server-checked, can't go below zero) and adds the item to the player's collection.
- Photo source and what bought items do: see the user's decisions below.
- Round 133 decisions (user, verbatim): "real photos and add to their My Face with the cost in coins."
  - Photos: real photos from Wikimedia Commons (free licences such as CC BY / CC BY-SA / public domain only). Show a small credit line for each photo (author + licence, linked to the Commons file page), e.g. on the item card or in a credits section. Store/copy the images to our own storage so the shop doesn't depend on hotlinking. Child-friendly photos only.
  - Bought items appear in the player's collection on My Face, each showing the price paid in coins (e.g. "King Cobra — 120 coins").
- Round 133 starting prices (user chose c): mixed — common snakes/ladders cheap (about 10–50 coins), rarer/more spectacular ones expensive (up to ~500 coins). Show a rarity label (Common / Rare / Legendary). Owner can change any price in /admin.
- Round 133 rule (user, verbatim): "store is only for signed in players" — only signed-in players can buy (server-enforced). Guests can look at the shop but see a friendly "Join or Sign in to shop — your guest coins come with you!" prompt instead of Buy buttons.

## Round 134 (user request, verbatim)
"100 coins for every win"
- Every win that already earns coins now gives 100 coins (replaces the current win amount). Same fair-play rules: robot games and online/World Match wins count; same-device friend games give nothing; games ended because everyone else left give nothing. Guests earn it too under the guest-coin rule. Other coin rewards (6-snake bonus, invites, milestones) stay as they are unless the user says otherwise.
- Round 133 starting prices UPDATED (user chose a, to match 100 coins per win): Common 100–300, Rare 500–1,500, Legendary 2,000–5,000 coins. Replaces the earlier 10–500 range. Owner can change any price in /admin.
- Round 133 header link (user, verbatim): "add shop link to header but fade it and inactive for users not signed in" — add a Shop link in the header. Signed-in players: normal, clickable. Not signed in: shown faded and not clickable (a small "Sign in to shop" hint on hover/tap is fine). This replaces the earlier idea of guests browsing the shop: guests cannot open the shop.

## Round 135 (user request: "select online players to challenge" — chose b)
- In the "Online right now" list at the very bottom of the page, let players tick one or more free players and send a challenge (one-to-one or group), working exactly like the Online now panel and world map (same invite flow, busy players with the 🐍 can't be ticked, picked players who become busy are unticked with a kind note, works with the backup connection on the live site, fits on phones).

## Round 136 (user request, verbatim)
"show players wallet in header and in "my face" section"
- Show the player's coin wallet (current coin balance, e.g. "🪙 1,250") in the header for signed-in players, and in their My Face page. It updates straight away after wins, rewards and shop purchases. Guests with guest coins can see their guest balance in the header too, with the existing note that it's kept when they sign up. Fits on phones; no hover colour changes.

## Round 137 (agreed with user: chose "a")
- Add a normal, visible "All kinds of families" section to the bonus video gallery (create the gallery if it doesn't exist yet): age-appropriate YouTube videos for children celebrating all kinds of families and friendships around the world (e.g. different cultures, single parents, grandparents raising kids, adoptive families, families with two mums or two dads), from trusted children's channels such as Sesame Street, PBS Kids, CBeebies/BBC, UNICEF.
- Embed with YouTube's privacy-enhanced mode (youtube-nocookie.com); only videos that allow embedding; check each video is real and plays.
- Owner can add/remove gallery videos in /admin by pasting a YouTube link.
- No hidden or secret modes of any kind. Nothing sexual or adult. Same child-friendly rules as the rest of the site.
- Round 137 placement (user, verbatim): "put the videos at the very bottom of pages" — show the "All kinds of families" video section as the last section at the very bottom of every page (below the "Online right now" list). Load videos only when scrolled into view so pages stay fast; fits on phones.

## Round 138 (user request, verbatim)
"get rewarded five coins once every day a player visits the site"
- Give every player 5 coins once per day on their first visit that day (server-checked so it can't be repeated by refreshing), with a small friendly "+5 daily coins 🪙" note. Guests get it too under the guest-coin rule (kept when they sign up on the same device). Signed-in players get it once per day per account, not per device. This is in addition to the existing daily reward chest unless the user says otherwise. The wallet (Round 136) updates straight away.

## Round 139 (user request, verbatim)
"make the eail and password box full width"
- In the sign-in options, make the "Email & Password" card full width (spanning the whole sign-in area, not sharing a row with other cards). Its email and password fields and buttons stretch to fit. Keep it tidy on phones, in light and dark mode.

## Round 140 (user request, verbatim — repeat of Round 104)
"keep the site a constant width"
- Every section on every page must line up to the same content width as the header (left and right edges match), including newer sections: playing-as strip, Coin League, wins league, Loser List, Online right now strip, family videos gallery, shop, admin, world pages, legal pages, footer content. Stays responsive on phones. Check each page at 1366px and 1920px and compare left/right edges.

## Round 141 (user request, verbatim)
"reduce margin above "The Classic Board Game · World Game Edition""
- On the home page hero, reduce the empty space above the "The Classic Board Game · World Game Edition" line so the hero sits closer to the header. Keep it looking balanced on desktop and phones.

## Round 142 (user request, verbatim)
above the share links add copy "Please share with your friends and family to grow the community"
- Add this exact line just above every row of share buttons (the row under the home hero and the footer "Share the fun" row). Readable in light and dark mode, fits on phones, no hover colour change.

## Round 143 (user request, verbatim)
"highlight the gae mode selected" (game mode)
- In game setup, the chosen game mode (e.g. robots, play with friends on this device, World Match / online) must stay clearly highlighted after it's picked, in the same style as the highlighted robot count and board length (Round 120: emerald glow with a dark ring). Only one mode highlighted at a time. Works in light and dark mode, desktop and phone.

## Round 144 (user request, verbatim)
"left slign " Please share with your friends and family to grow the community""
- Left-align the "Please share with your friends and family to grow the community" line everywhere it appears (above the hero share row and the footer share row), lined up with the share buttons' left edge. Desktop and phone.

## Round 145 (user request, verbatim)
"add to README file instructions to run locally
include detailed command line commands
include how to run the front end once the backend server is running
clearly state what type of javascript project the front end project is built with"
- Update /app/README.md (create it if missing) with a "Run locally" section: prerequisites with versions (Python, Node, Yarn, MongoDB), cloning, backend setup (virtual env, pip install -r requirements.txt, backend .env variables needed — names only, never real values — e.g. MONGO_URL, DB_NAME, and which integration keys are optional), starting MongoDB, starting the backend server (exact uvicorn command and port), then frontend setup and start once the backend is running (exact yarn install / yarn start commands, the frontend .env variable pointing to the backend, e.g. REACT_APP_BACKEND_URL=http://localhost:8001, and the local URL to open).
- Clearly state what the frontend is built with (e.g. "React single-page app created with Create React App / CRACO, JavaScript (not TypeScript), Tailwind CSS" — whatever is actually true; check package.json).
- Mention which features need Emergent-managed services (Google sign-in, email, universal AI key) and won't fully work locally without them. Include troubleshooting tips (ports, CORS, WebSockets).
- Verify the commands against the actual project files.

## Round 146 (user request, verbatim)
"remove the login by passkey"
"put the header on to 2 rows so links do not overlap"
- Remove passkey sign-in completely (card, "Use my passkey" / "Create a passkey" buttons and its server routes). Keep Google, email magic link and email & password (with forgot password). Players who had created a passkey can still sign in another way with the same email. Update the README if it mentions passkeys.
- Header: lay it out in 2 rows so no links or buttons overlap at any screen width (e.g. row 1: logo, wallet, online count, sign-in/account; row 2: nav links such as Leaderboard, Shop, My Face, Pick a Unique Name, dark mode, fullscreen). The "playing as" strip stays at the very top above it. Check at 1920, 1366, 1024, 768, 390 and 360px: nothing overlaps or gets cut off, and no sideways scrolling.

## Round 147 (user request, verbatim)
"create a document for me to download that gives detailed instructions on how to migrate this project to AWS. exclude it from the git commit."
- Write a detailed, beginner-friendly AWS migration guide for this exact project (FastAPI backend + React CRA/CRACO frontend + MongoDB), verified against the real code. Cover: AWS account and IAM basics; recommended architecture with costs roughly estimated (e.g. frontend on S3 + CloudFront, backend on App Runner or ECS Fargate or EC2 with Docker, MongoDB on MongoDB Atlas on AWS or Amazon DocumentDB with compatibility caveats); exporting and importing the existing MongoDB data (mongodump/mongorestore); Dockerfiles and build commands; environment variables/secrets (AWS Secrets Manager), names only never real values; WebSockets support (ALB / App Runner notes) plus the HTTPS polling fallback; file/object storage move to S3 (snake images, avatars); domain move for snakesandladders.world (Route 53, ACM certificates, HTTPS/HSTS, www redirect); email sending replacement (e.g. Amazon SES or Resend with own key); Google sign-in replacement (own Google OAuth client, since Emergent-managed sign-in won't work off Emergent); AI features replacement (own Gemini/OpenAI keys instead of the Emergent universal key); scaling to more than one backend instance (invites already in MongoDB); logging/monitoring (CloudWatch), backups, a step-by-step cut-over checklist with rollback, and troubleshooting. Copy-paste CLI commands (AWS CLI, Docker) throughout.
- Deliver as a downloadable file (Markdown and also PDF if possible) that only the owner can download: add a "Download AWS migration guide" button in the owner-only /admin page (server-checked, 403 for anyone else). Do NOT put it in the public folder or anywhere public.
- Exclude the guide files from git: add their paths to .gitignore and make sure they are not committed.

## Round 148 (agreed with user: chose "a")
User asked: "can github state that it is "Python and React" rather than "Javascript"?"
- Add badges at the very top of /app/README.md: Python, FastAPI, React, MongoDB (e.g. shields.io badges), plus a one-line description "Snakes & Ladders — Uniting the World. Python (FastAPI) backend + React frontend + MongoDB."
- Add a /app/.gitattributes so GitHub's language bar only counts code written for this game: mark generated, third-party and build files as linguist-generated or linguist-vendored (e.g. lock files, build/dist output, minified files, bundled vendor libraries, generated data files, large JSON data). Do NOT hide the real React source code. Keep the existing .gitignore rules (AWS guide stays excluded).
- Report roughly how the language share should look afterwards (e.g. count lines of Python vs JavaScript in the real source).

## Round 149 (user request, verbatim)
"can you create a bash and zsh scripts to execute that will rubn this app locally?"
- Create two scripts in the project root: run-local.sh (bash) and run-local.zsh (zsh), both executable, doing the same thing for Mac/Linux:
  1. Check prerequisites (Python 3, Node, Yarn, MongoDB or Docker) and print friendly instructions if something is missing.
  2. Start MongoDB if it isn't running (local mongod, or a Docker container as fallback).
  3. Backend: create/reuse a Python virtual env, install requirements, create backend/.env from a template if missing (variable names only, placeholder values, never real secrets), start uvicorn on port 8001.
  4. Wait until the backend answers, then frontend: yarn install if needed, create frontend/.env with REACT_APP_BACKEND_URL=http://localhost:8001 if missing, start the React dev server on port 3000.
  5. Print clear progress messages and the URL to open; Ctrl+C stops backend and frontend cleanly (and the Docker Mongo if the script started it). Logs go to a local logs folder.
  6. Handle ports already in use with a clear message.
- Optionally a stop-local.sh to stop everything.
- Add a "Quick start with scripts" section to the README (chmod +x, ./run-local.sh or ./run-local.zsh). These scripts SHOULD be committed to git (unlike the AWS guide). Test run-local.sh and run-local.zsh in the environment as far as possible (syntax check with bash -n / zsh -n and a real dry run if feasible).

## Round 150 (user request, verbatim)
"Hide Self Challenge: Stop players seeing themselves with a challenge button in the Online now list"
"Real Leaderboard: Remove sample and test players from the main Leaderboard so only real players rank"
- Online lists (Online now panel, bottom "Online right now" strip, World Match map): never show the current player as someone they can tick or challenge. Either leave them out of the list or show them as "You" with no checkbox and no challenge button. The online count stays correct.
- Main Leaderboard: remove all seeded sample/bot entries (e.g. "Pharaoh Bot" style names) and test/QA accounts, so only real players rank. Apply the same to the other rankings that used seeded entries (World Cup, Hall of Fame, Top Goblin Slayers) so every ranking is real players only. Show a friendly empty message where nobody has ranked yet. Keep real players' existing wins and coins.
- Also fix: one guest shows as plain "Explorer" instead of a random guest name with a matching animal. Every guest should get a random name.

## Round 151 (user request, verbatim — replaces the guest-coin rule from Round 94)
"only allow coin collection when signed in. when earn coins and not signed in, popup a small message with a link to "sign in to cash in" message and a faded out link to the shop"
- Guests no longer collect or keep coins from anything (wins, daily 5 coins, 6-snake bonus, milestones). Only signed-in players collect coins.
- When a guest does something that would earn coins, show a small popup, e.g. "You'd have won 100 coins! 🪙", with a "Sign in to cash in" link that opens the sign-in options, plus a faded, inactive link to the Shop (same faded style as the header Shop link for guests).
- Remove the guest coin wallet from the header for guests (signed-in wallet stays), and update the guest name card, winner card and Coin Shop lock text so nothing promises guests that their coins are kept.
- Guests who already hold guest coins from before: still move them into their account once when they sign in on that device, then the guest balance is gone.

## Round 152 (user request, verbatim)
"switch out any emergent only dependencies with TIGRIS storage"
"use Googles managed Google OAuth"
"update README"
- First list every Emergent-only dependency in the code (e.g. Emergent object storage, Emergent-managed Google sign-in, Emergent-managed email, Emergent universal LLM key, emergentintegrations package) and report them.
- Storage: replace Emergent object storage with Tigris (S3-compatible) for everything stored (snake/shop photos, uploaded avatars, any other files). Use secrets TIGRIS_ACCESS_KEY_ID, TIGRIS_SECRET_ACCESS_KEY, TIGRIS_BUCKET, TIGRIS_ENDPOINT (default https://t3.storage.dev), region "auto". Copy all existing stored files into the Tigris bucket and update saved links so nothing breaks. Serve images through the backend or signed/public URLs as appropriate (avatars must not be publicly listable).
- Google sign-in: replace Emergent-managed Google login with the owner's own Google OAuth client (Google Identity / OAuth 2.0), secrets GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Existing players who signed in with Google must land in the SAME account (match by verified email). Keep the grown-up check. Keep email magic link and email & password working. Report the exact Authorized JavaScript origins and redirect URIs the owner must add in Google Cloud Console for preview and https://snakesandladders.world (and www if used).
- Only switch each part once its secrets are set; until then keep the current behaviour so the live site never breaks.
- Email and AI: report which Emergent-only pieces remain (e.g. email sending) and what would replace them; don't switch those without the owner's decision.
- Update the README (and run-local scripts' .env templates) with the new variables (names only), Tigris and Google OAuth setup steps, and remove Emergent-only steps that no longer apply.

## Round 153 (user request, verbatim)
"add github badges for different code used and infrastructure"
"add youtube api key"
- README top: add shields.io badges for all code/tools actually used (e.g. Python, FastAPI, Uvicorn, JavaScript, React, Create React App/CRACO, Tailwind CSS, shadcn/ui, Node/Yarn, MongoDB, WebSockets) and infrastructure/services actually used (e.g. Tigris object storage, Google OAuth, YouTube Data API / embeds, Wikimedia Commons photos, Emergent hosting/deploy, Emergent-managed email, custom domain snakesandladders.world). Group them in two labelled rows: "Code" and "Infrastructure". Only include things really in the project (check the code). Keep the existing badges and description.
- YouTube key: the owner is re-entering YOUTUBE_API_KEY. After it's saved, restart and re-test the admin video lookup on the YouTube Data API v3 path; if Google still returns "Permission denied / API not enabled", report the exact message.

## Round 154 (user request, verbatim)
"Finish Google Sign-in: Confirm the full Google sign-in works once my redirect addresses are saved"
"Clear Test Rankings: Remove Coin Champion, Ruby Fox and Guest test entries from every ranking"
"Own Email Sending: Send sign-in and reset emails from my own Resend account"
- Google: re-test the own-OAuth flow on the preview (no redirect_uri_mismatch). If Google still rejects it, report the exact error; the owner may still be saving the addresses.
- Rankings: remove "Coin Champion", "Ruby Fox", "Guest" and any other test/QA/seeded entries from every ranking (League, Coin League, Loser List, World Cup, Hall of Fame, Leaderboard tabs, Top Goblin Slayers, last week's champion). Check which are real accounts before deleting; "Simon" is the owner — keep him. Make sure test runs can't create public ranking entries again (e.g. test accounts flagged hidden).
- Email: switch magic-link, password-reset and any other emails from Emergent-managed email to the owner's own Resend account, using secrets RESEND_API_KEY and SENDER_EMAIL (from address). Only switch when both are set; keep current email until then. Send one real test email and report. Update README and /api/integrations/status.

## Round 155 (user decision: chose "a")
- Switch Google sign-in back to the Emergent-managed Google login for now, even though GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are set, because the owner's Google client still returns redirect_uri_mismatch. Keep the own-OAuth code in place behind a simple on/off setting (e.g. USE_OWN_GOOGLE_OAUTH=false by default) so it can be switched on later once the Google Console addresses work. Existing accounts keep working either way. Update /api/integrations/status and the README to explain the switch.

## Round 156 (user request, verbatim)
"add all code and infrastructure and contributor badges to the README"
- Review and complete the README badge rows so they list ALL code/tools and ALL infrastructure/services actually used today (check the code again — e.g. Tigris storage, Resend (with Emergent email fallback), Google OAuth (Emergent-managed with own-OAuth ready), YouTube Data API, Wikimedia Commons, Emergent hosting, MongoDB, WebSockets + HTTPS polling fallback, custom domain). Keep the "Code" and "Infrastructure" rows.
- Add a third row "Contributors & project" with GitHub badges: contributors, last commit, commit activity, repo size, open issues, stars, license (only if a LICENSE file exists — otherwise leave license out). Find the GitHub owner/repo from the git remote; if there's no remote, ask me for the GitHub repo link rather than guessing.
- Optionally add a contributors image (contrib.rocks) under a "Contributors" section.
- Round 156 answers (user): GitHub repo is https://github.com/noisyboiler/snakesandladders (owner "noisyboiler", repo "snakesandladders"). Add the full "Contributors & project" badge row for it (contributors, last commit, commit activity, repo size, open issues, stars, license) and the contrib.rocks contributors image.
- License: user chose MIT. Add a standard MIT LICENSE file at the project root, year 2027, copyright holder "noisyboiler" (the GitHub account), and the MIT license badge. Mention the license in the README.
- Also double-check the Infrastructure row claims against reality (e.g. only say "MongoDB Atlas" if the database really is Atlas; otherwise just "MongoDB").

## Round 157 (user request, verbatim)
"there should always be a sign in and sign out switch in the header"
- The header must always show one clear sign-in / sign-out button on every page and every screen size (desktop, tablet, phone, including the 2-row header and in games, but not covering the board in full screen). Not signed in: "Sign in" opens the sign-in options (grown-up check first, as now). Signed in: "Sign out" signs the player out straight away and returns them to being a guest. It must never be hidden, cut off or pushed off-screen.
- Also fix while here: the "Hello, <name>! 👋" greeting still overlaps the "You'd have won … / Sign in to cash in" popup for new guests. Show them one after the other.
- Check every page at 1920, 1366, 768, 390 and 360px, signed in and signed out.

## Round 158 (user request, verbatim)
"dynamically switch header to multiple rows when options overlap or do not fit"
- The header must wrap onto as many rows as needed, automatically, whenever its items don't fit on one row — at ANY screen width, not just fixed phone/tablet breakpoints. Nothing may overlap, squash, get cut off or cause sideways scrolling. Items keep a sensible order (logo first; Sign in / Sign out always visible). Works for guests and signed-in players (signed-in headers have more items: wallet, My Face, Pick a Unique Name, Shop, Sign out), in light and dark mode, and with long player names.
- Verify by stepping the width from 1920 down to 320px in small steps (e.g. every 40px), signed in and signed out, checking that no two header items overlap (compare their boxes) and nothing is outside the screen. Report the results.

## Round 159 (user request, verbatim — replaces the open guest challenges from Round 93)
"never allow world games when not signed in"
- Online/world games (World Match, random World Match, challenges from the Online now panel, bottom strip or world map, group challenges, rematches) are for signed-in players only, enforced on the server (reject any guest attempt to challenge, be challenged, accept, join or play an online game).
- Guests: tapping "Play the World" / World Match shows a friendly prompt, e.g. "Sign in to play the world 🌍 — it's free!", with a button to the sign-in options. Instant Game!, robot games and same-device games still work for guests.
- Guests still appear in the online lists with their random names (so the site feels busy) but with no checkbox or challenge button, and signed-in players can't select or invite them. Show a small "guest" tag, e.g. "Guests must sign in to play online".
- Watch Live already needs sign-in; keep it.
- Any online game or invite already in progress when this goes live should end kindly for guests (no crash).
- Verify for guests and signed-in players on desktop and phone, with WebSockets on and blocked.

## Round 160 (user request, verbatim — tightens Round 159)
"trigger sign in pop up with reassoning"
"only allow instant games with robots when not signed in"
- Guests may ONLY play instant games against robots: the "Instant Game!" button, the home "Tap to play!" dice, "play robots" links and the Goblin challenge (all random robot games). Everything else needs sign-in: World Match / online games, Watch Live, custom game setup (choosing world, robot count, board length), "Play with friends on this device", the Shop, gifts and collections. Enforce on the server where a server call is involved.
- When a guest taps anything locked, open a sign-in pop-up (a modal with the sign-in options inside, grown-up check first as now) that explains why in kind, simple words, e.g.: "Signing in keeps everyone safe — we know every online player is a real person, not a stranger hiding behind a guest name. It also lets you collect coins, pick your own name, play people around the world and climb the leaderboards. It's free and takes a moment." Include a "Keep playing robots" button that starts an instant robot game, and a close button.
- Replace the inline "Sign in to play the world" prompt from Round 159 with this pop-up so the message is the same everywhere.

## Round 161 (user request, verbatim)
"tease unsigned in players with global leagues if they sign in"
- For guests, turn the global leagues (wins league, Coin League, Leaderboard, World Cup, Top Goblin Slayers) into a teaser: show the top 3 clearly, blur or fade the rest, and overlay a friendly call to action such as "🌍 Join the global league! Sign in to get your name on the table and race players around the world." with a button that opens the Round 160 sign-in pop-up.
- After a guest wins a robot game, show a short teaser like "That win could have put you on the global league — sign in to start climbing!" (don't stack it on top of other popups; show one at a time).
- Signed-in players see the full leagues as now. Same name privacy rules. Works on phones and in dark mode.

## Round 162 (user request, verbatim — threshold to confirm)
"tease unlock more board games when win more than 100"
- Some board worlds start locked and unlock once a signed-in player passes a threshold (exact meaning of "100" pending user answer: wins or coins). Locked worlds still show their picture cards, greyed with a padlock and a teaser like "🔒 Win more than 100 to unlock Umbrella Skies!" plus a progress bar. Which worlds stay open from the start: default Classic, Egypt, Japan and Brazil; the rest unlock. Guests see the same teaser with the sign-in pop-up (they can't pick worlds anyway).
- Random instant games for guests and new players only use unlocked worlds.

## Round 163 (user request, verbatim)
"add all unsigned in players to the "THE BOARD IS CALLING YOUR NAME!" list and link them directly to a personalised player page with all sign in options"
- In the "THE BOARD IS CALLING YOUR NAME!" section (the big bold name area above the footer), list every guest (not-signed-in player) online right now by their random name and animal. Each name links to a personalised join page for that guest (e.g. /join/<guest-name-slug>) headed like "🦦 Cosmic Otter 12, the board is calling your name!", with all sign-in options (Google, email magic link, email & password — grown-up check first) and the same kind "why sign in" reasons as the Round 160 pop-up.
- If the visitor opening the page IS that guest (same device), offer "Keep the name Cosmic Otter 12" so their account starts with that name (only if no signed-in player already uses it). If someone else opens it, it's simply a normal sign-up page with that greeting — it must never give access to anything of that guest's, and guests have nothing private to leak.
- Names only, no personal data; the page shouldn't be indexed by search engines (noindex, not in the sitemap). Works on phones and in dark mode.
- Round 162 decision (user chose b): the threshold is 100 WINS (counted wins only: robot and online wins by signed-in players). Show progress like "🔒 37 / 100 wins to unlock". Default: unlock one locked world at each step on the way so 100 wins unlocks the last one? NO — keep it simple as the user chose: all locked worlds unlock at more than 100 wins. Owner can change the threshold in /admin.
- Round 160 adjustment (user chose b): guests CAN play "Play with friends on this device" (offline, same device) as well as instant robot games. It still gives no coins or rankings (as before). Everything else in Round 160 stays locked for guests.

## Round 164 (user request, verbatim)
"when inviting others, wait 30 seconds"
"do not allow player to invite others when invitations outstanding"
"allow invited players to cancel invitations"
- Invites now wait 30 seconds (replaces the 60-second expiry). The sender sees a clear countdown ("Waiting for Cosmic Otter… 24s"); the invitee's big-then-small invite shows the same countdown. When time runs out, both see a kind "Invite expired" note.
- While a player has any invite outstanding (sent and not yet accepted, declined, cancelled or expired), they can't send another: challenge buttons, checkboxes, the map and World Match are disabled with a short note "Waiting for your invite to be answered…". Enforce on the server too (reject a second invite). Group invites count as one outstanding invite until everyone has answered or it ends.
- Cancelling: the sender gets a "Cancel invite" button during the wait; the invited player keeps a clear "No thanks" (decline) button. Either one ends the invite straight away for everyone, with a kind note to the other side, and the sender can invite again immediately.
- Works with WebSockets on and blocked, desktop and phone.

## Round 165 (user request, verbatim)
"allow "instant game" to select plaerys on same board and allocate silly names to every player"
- Tapping "Instant Game!" shows a quick picker first: how many people are playing on this device (1–4, default 1), then starts straight away with a random world (unlocked worlds only), random robot count and random board length as now.
- Every player on the board gets a silly random name (e.g. "Wobbly Pickle", "Captain Noodle", "Sir Sneezalot"), including the humans and the robots (robots still clearly labelled as robots 🤖). The signed-in player keeps their chosen name; other humans on the device get silly names, with a "🎲 new name" re-roll button for each before starting. Child-friendly names only.
- Guests can use this (it's an instant game). Rewards: 1 human = normal instant-game rules; 2+ humans on one device = same-device rules (no coins, no rankings).
- The home "Tap to play!" dice and Goblin stay one-tap (1 human, no picker).

## Round 166 (user request, verbatim)
"add countdown timer to games that have no interation of 30 seconds and kill the game then"
"splash an explosion image for all players"
- Online games (World Match, challenges, group games): if the player whose turn it is doesn't roll for a while, show a visible countdown to everyone ("⏳ Cosmic Otter, roll in 10… 9…"), and after 30 seconds with no interaction end the game for all players and watchers.
- When a game ends this way, splash a big cartoon explosion for all players (child-friendly "KA-BOOM! 💥" style, bright, fun, not scary or violent), with a short message like "Game over — nobody rolled for 30 seconds!" and the usual Play Now / Back home buttons. Respect mute for any boom sound.
- Fair play: a game ended this way counts as no win and no coins for anyone.
- Default: apply to online games only (robot and same-device games are not ended for being slow) unless the user says otherwise.
- This must not fire wrongly: base it on the server's turn clock, count any roll/shake/tap as interaction, and make sure it works with the HTTPS polling fallback on the live site. Coordinate with the "everyone else left" ending so only one ending shows.
- Round 166 decision (user chose a): the 30-second no-roll ending applies to online games only.

## Round 167 (user request, verbatim)
"add "Watch a Game" main option"
- Add a third main button "Watch a Game" 👀 alongside "Play the World" and "Instant Game!" on the home page, same size and style.
- Signed-in players: it opens the list of live games to watch (the existing Watch Live list, with fan counts), one tap to start watching. If no games are live, show a friendly "No games on right now — start one!" with Play the World / Instant Game! buttons.
- Guests: it opens the Round 160 sign-in pop-up (watching needs sign-in).
- Fits on phones (buttons stack neatly), light and dark mode, same highlight/hover rules as the other main buttons.

## Round 168 (user request, verbatim)
"add voice command "roll" and "shake""
- Saying "roll" or "shake" rolls the dice on the player's own turn (same rules as spacebar/shake: never on a robot's turn, while watching, or typing). Use the browser's built-in speech recognition (Web Speech API), no paid service or key.
- Kid and parent friendly: OFF by default, switched on with a clear "🎤 Voice rolling" toggle in the game; the browser asks microphone permission; a visible "listening" indicator shows whenever the mic is on; it only listens during the player's own turn and stops when the game ends or the toggle is turned off. Audio is never recorded or stored by us. Add a short note that some browsers process speech on their provider's servers, and mention voice rolling in the privacy page.
- Browsers without support (e.g. Firefox) hide the toggle or show "Voice rolling isn't available in this browser".
- Works on desktop and phones where supported; respects the parent switch if one exists for features like this.

## Round 169 (user request, verbatim)
"show the most recent 3 winners"
- On the home page (near the leagues), show a small "🏆 Latest winners" box with the 3 most recent winners: name, avatar, flag, which world they won on, game type (robots / online) and how long ago ("2 min ago"). Updates by itself.
- Only counted wins by signed-in players (robot and online games; not same-device games, not games ended by leaving or the 30-second timer). Test accounts hidden. Same name privacy rules. Friendly empty message if nobody has won yet. Fits on phones, light and dark mode.

## Round 170 (user request, verbatim)
"show league table of most recent games"
- On the home page near "Latest winners", add a "🎲 Recent games" table of the 10 most recently finished games: when ("3 min ago"), world, game type (robots / online / group), players (names + flags; robots shown as 🤖 with their silly names), winner 🏆, and number of rolls. Updates by itself.
- Include games that involved at least one signed-in player; show signed-in names only (guests shown as "Guest"), test accounts hidden, same name privacy rules. Games ended by leaving or the 30-second timer show "💥 ended" / "🌅 players left" instead of a winner. Same-device games can appear but marked "on one device".
- Scrollable on phones, readable in light and dark mode, no hover colour changes.

## Round 171 (user request, verbatim)
"in dark mode, make text bright white"
- In dark mode, all normal text on dark backgrounds should be bright white (#ffffff) for strong contrast — headings, body text, labels, lists, tables, leagues, footer, popups, invite cards, buttons on dark backgrounds. Keep intentional colour accents (e.g. green/yellow buttons with dark text, coin gold) readable; never white text on a light/white background. Check every page in dark mode.

## Round 172 (user request, verbatim)
"add "fast foward" option for players that are signed in and playing robots"
- In robot games, signed-in players get a "⏩ Fast forward" toggle that speeds up the robots' turns (their dice rolls, moves, snake/ladder slides and turn overlays play much faster, e.g. 3x, with shorter pauses). The player still rolls their own turns as normal. Remembered for next time.
- Guests don't get it: for them the button shows faded and opens the Round 160 sign-in pop-up.
- Not available in online games (other humans), same-device games or while watching. Works in full screen and on phones; sounds stay short and respect mute. Rewards unchanged.

## Round 173 (user request, verbatim)
"add "Challenge Wimp!" button that takes an email address and then challenges them to join game or sign up and rechallenge"
- Add a "Challenge Wimp!" button (signed-in players only; guests get the Round 160 sign-in pop-up). It asks for an email address and sends a fun, friendly challenge email from the site, e.g. "🐍 Cosmic Otter thinks you're a wimp at Snakes & Ladders! Prove them wrong 👉 [Accept the challenge]". Use the challenger's player name only, never their email or surname.
- The link opens a challenge page: if the recipient already has an account, they sign in and can challenge the sender straight back (a normal live invite if the sender is online, otherwise a note "Cosmic Otter isn't online right now — we'll tell them you accepted!" and the sender sees it next visit). If they don't have an account, they see all sign-up options (grown-up check first), then land on the same "challenge them back" step. Challenge links work for 7 days.
- Safety and anti-spam: limit each player to 5 challenge emails per day and 1 per email address per day; don't send to addresses that opted out; every email has a clear "don't send me challenges" opt-out link; store the address only as needed for the challenge and the opt-out; validate the address; add a short line to the privacy page.
- Use the existing email sending (own Resend with Emergent fallback). Show the sender a "Challenge sent! 📨" confirmation and the challenges they've sent on My Face.

## Round 174 (agreed with user: chose "Midnight Lake Splash")
- New reward world "Midnight Lake Splash": a moonlit lake at night with rope swings, inflatable rings, lily pads, frogs, fireflies and a wooden jetty; everyone in normal swimwear/clothes, fully child-friendly. Snakes stay real snakes (e.g. water snakes); ladders can be jetty/pool ladders. Light and dark versions, its own world page, sitemap entry.
- Unlock: signed-in players with more than 1,000 coins earned in total (lifetime earned, so spending coins in the shop never re-locks it). Show it locked with a padlock and progress like "🔒 420 / 1,000 coins to unlock" (same style as the Round 162 locked worlds); guests see the sign-in pop-up. Owner can change the threshold in /admin.
- Once unlocked it joins that player's random instant games too.

## Round 175 (user request, verbatim — changes Round 167)
"only show "watch a game" if there is another game online to watch"
- The "👀 Watch a Game" main button only appears when at least one live online game is in progress that the player isn't in themselves. It hides when there are none, and appears/disappears automatically as games start and end (works with the HTTPS polling fallback on the live site). The other main buttons close the gap neatly when it's hidden.
- Same for guests: show it only when there's a game to watch (tapping it still opens the sign-in pop-up).
- Remove the "No games on right now" empty state from Round 167, as it's no longer needed.
- Round 172 clarification (user, verbatim): "\"Fast Forward\" option only when one human playing robots, as those games can drag on" — show Fast forward only when exactly ONE human is playing against robots. Hide it when 2+ humans share the device (including Instant Game! with 2–4 players), in online games and while watching. Still signed-in players only.

## Round 176 (user request, verbatim)
"create zsh and bsh script that migrates project to AWS"
- Create aws-migrate.sh (bash) and aws-migrate.zsh (zsh) that automate the AWS migration guide (Round 147) for this exact project, with the same recommended setup: frontend build to S3 + CloudFront, backend Docker image to ECR and run on App Runner, secrets in AWS Secrets Manager (names from the README; values read from the owner's local env or prompted, never hard-coded or printed), MongoDB data copy with mongodump/mongorestore to the owner's target MongoDB URI (e.g. MongoDB Atlas, created by the owner), optional Route 53 + ACM certificate steps for snakesandladders.world.
- Safety first: DRY-RUN by default (prints every AWS command it would run and the estimated monthly cost); only creates resources with an explicit --apply flag; asks for confirmation before each billable step; idempotent (safe to re-run, reuses existing resources); checks prerequisites (AWS CLI v2 configured, Docker, Node/Yarn, Python, mongodump/mongorestore) with friendly messages; logs to a local file; never touches the Emergent-hosted live site; DNS switch-over is a separate, last, confirmed step with rollback notes. Include a matching aws-teardown.sh to delete what the script created.
- Exclude these scripts from git like the AWS guide (add to .gitignore) and add them to the owner-only "Download AWS migration guide" area in /admin as downloads. Update the guide to explain how to run them.
- Test with bash -n / zsh -n and a full dry run in the environment.
- Round 176 decision (user chose a): target database is MongoDB Atlas. The script should guide the owner to create a free/starter Atlas cluster on AWS (or use an existing one), ask for the Atlas connection URI (stored in Secrets Manager, never printed), add the App Runner outbound IP/“allow access” note, then copy the data with mongodump/mongorestore. Drop DocumentDB paths from the script.

## Round 177 (user chose "a": "I couldn't find the download, so put the script on GitHub too")
- Include the AWS migration scripts in git so they appear on GitHub: move aws-migrate.zsh, aws-migrate.sh and aws-teardown.sh to a clear place such as /app/scripts/aws/ (keep them executable), remove them from .gitignore, and double-check they contain no secrets, real keys, owner email or internal URLs that shouldn't be public. Keep the /admin downloads working.
- The AWS migration guide document itself stays excluded from git (unchanged), unless the user says otherwise.
- Add a short "Migrating to AWS" section to the README pointing to scripts/aws/ with the dry-run and --apply commands.
