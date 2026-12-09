const express = require("express");
const path = require("path");
const { readScores, validateScorePayload, addScore } = require("./lib/scores");
const LEVELS = require("./public/levels");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const DEFAULT_SCORES_FILE = path.join(__dirname, "data", "scores.json");

function createApp(options = {}) {
  const scoresFile = options.scoresFile || DEFAULT_SCORES_FILE;
  const app = express();

  app.use(express.json({ limit: "20kb" }));
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Malformed JSON body." });
    }
    next(err);
  });
  app.use(express.static(PUBLIC_DIR));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, game: "Crucible Planimeter", totalLevels: LEVELS.length, timestamp: new Date().toISOString() });
  });

  app.get("/api/levels", (_req, res) => {
    res.json(LEVELS.map((lvl, idx) => ({
      level: idx + 1,
      title: lvl.title,
      targetPercent: Math.round(lvl.target * 100),
      gravityEvery: lvl.gravityEvery,
      crustCount: lvl.crusts.length
    })));
  });

  app.get("/api/scores", (_req, res) => {
    res.json(readScores(scoresFile).sort((a, b) => b.score - a.score).slice(0, 10));
  });

  app.post("/api/scores", (req, res) => {
    const check = validateScorePayload(req.body);
    if (!check.valid) {
      return res.status(400).json({ error: check.error });
    }
    addScore(scoresFile, check.entry);
    res.status(201).json({ saved: true });
  });

  app.get("*", (_req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, "index.html"));
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Crucible Planimeter is running at http://localhost:${PORT}`);
  });
}

module.exports = { createApp };
