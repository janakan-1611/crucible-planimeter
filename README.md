# Crucible Planimeter

A mobile-friendly, 20-level territory-capture game built with HTML5 Canvas, vanilla JavaScript, Node.js and Express.

## Requirements
- Node.js 18 or newer
- npm
- A modern browser (Chrome, Edge, Firefox, Safari)

## Run locally
1. Extract the ZIP folder.
2. Open the folder in Antigravity, VS Code, or another editor.
3. Open the integrated terminal in the project folder.
4. Run `npm install`.
5. Run `npm start`.
6. Open `http://localhost:3000` in your browser.

The server binds to `0.0.0.0`, so another device on the same Wi-Fi can open `http://YOUR-COMPUTER-LAN-IP:3000`. Allow Node.js through the computer firewall if prompted. Both devices must be on the same network.

## Controls
- Desktop: Arrow keys or W/A/S/D to move, `Space` (or `PAUSE`) to pause, `R` (or `RESTART`) to reset, `Enter` to confirm overlays.
- Audio: toggle Web Audio sound cues via `SOUND: ON / OFF`.
- Operator & Stage: set an operator callsign and choose any starting stage (1–20) from the start overlay.
- Phone/tablet: tap the directional pad or swipe on the game board.

## Game objective
- 20 progressive levels: targets scale from 35% (Level 1) up to 80% (Level 20).
- Move out from the blue safe boundary, trace through open cells, and reconnect to a safe tile.
- Open regions without a slag crust are claimed.
- Touching a slag crust costs one life; a bonus life is awarded every 5 levels (up to 5 lives).
- Gravity rotates clockwise every 5 moves in Level 1, tightening to every 4, 3, and 2 moves in deeper levels. Slag crusts drift one tile in the current gravity direction.

## Backend API
- `GET /api/health` — server health check and level count.
- `GET /api/levels` — metadata for all 20 foundry stages.
- `GET /api/scores` — top ten scores.
- `POST /api/scores` — save a score. JSON body: `{ "name": "Player", "score": 1200, "level": 20 }`.

Scores are stored in `data/scores.json`, created automatically when the first score is submitted.

## Tests
Run the built-in Node test suite (covers 20-level definitions, board mechanics, score sanitization/persistence, and Express API endpoints):
```
npm test
```

## Git / Antigravity
1. Open this extracted folder in Antigravity.
2. Use its terminal and run:
   ```
   git init
   git add .
   git commit -m "Initial Crucible Planimeter game"
   ```
3. Create an empty repository on GitHub.
4. Connect and push (replace the URL with your own repository URL):
   ```
   git branch -M main
   git remote add origin YOUR_GITHUB_REPOSITORY_URL
   git push -u origin main
   ```

## Phone access
For same-Wi-Fi testing, find your computer's LAN IPv4 address and open `http://LAN-IP:3000` on the phone. For access from anywhere, deploy the Node project to a Node.js hosting service; local Wi-Fi addresses are not public internet addresses.

## Project structure
```
crucible-planimeter/
├── lib/
│   └── scores.js
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── levels.js
│   ├── mechanics.js
│   └── game.js
├── tests/
│   ├── api.test.js
│   ├── levels.test.js
│   ├── mechanics.test.js
│   └── scores.test.js
├── data/               # created automatically
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Notes
This is a complete playable prototype. The game is designed for modern mobile and desktop browsers. The score API validates basic input, but this prototype does not include accounts, anti-cheat verification, or a production database.
