# Changelog

## 1.2.0 — 20-Level Polish, Modular Architecture & Tests
- **Frontend UX & Audio**: Added operator callsign input, `localStorage` best-stage tracking, active gravity edge indicator, imminent shift trail warning, territory progress bar, muteable Web Audio synth cues, and `R` / `Enter` keyboard shortcuts.
- **Accessibility**: Added ARIA live regions, modal dialog semantics, focus management, and `:focus-visible` outlines.
- **Modular Codebase**: Shared `public/levels.js` and `public/mechanics.js` between client and server; extracted `lib/scores.js` with malformed-JSON handling and control-character sanitization; added `GET /api/levels`.
- **Testing & CI**: Added 10 `node:test` unit and integration tests covering levels, board mechanics, score validation, and HTTP endpoints.

## 1.1.0 — 20-Level Campaign Expansion
- Expanded gameplay from 2 stages to 20 named foundry levels (`Calm Furnace` through `Grand Planimeter`), scaling target territory from 35% to 80% and gravity rotation from 5 moves down to 2 moves.
- Added stage-clear bonuses, milestone bonus lives every 5 levels, and start-stage selection.

## 1.0.0 — Initial Prototype
- Initial two-stage HTML5 Canvas + Node.js/Express game with persistent leaderboard.
