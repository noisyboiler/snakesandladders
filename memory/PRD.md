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

## Verified
- curl: leaderboard (all/week/today), win post, auth/me 401 unauthenticated
- WS test script: matchmaking, turn enforcement, updates broadcast to both, opponent_left
- Screenshots: 375/768/1366 layouts, theme pick, game start, dice roll with log + board movement, leaderboard tabs
- NOT verified: real Google OAuth round trip in this environment (requires interactive Google account)

## Backlog (prioritized)
- P0: none blocking
- P1: Player profile page (trophy history, avatar pick, country flag pick so leaderboard shows real flags)
- P1: Online rematch button + in-game emotes for World Match
- P2: More themes (Arctic, Space, Safari) + unlockable board badges
- P2: Weekly tournament events
- P2: Parental dashboard / safe chat preset phrases for online mode

## Next Tasks
1. Country flag picker at setup so leaderboard entries show real flags
2. Online rematch flow
3. Profile page with per-user stats
