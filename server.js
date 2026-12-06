const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");
const SCORES_FILE = path.join(DATA_DIR, "scores.json");

app.use(express.json({ limit: "20kb" }));
app.use(express.static(PUBLIC_DIR));

function readScores() {
  try {
    if (!fs.existsSync(SCORES_FILE)) return [];
    const data = JSON.parse(fs.readFileSync(SCORES_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Could not read scores:", error.message);
    return [];
  }
}

function writeScores(scores) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2), "utf8");
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, game: "Crucible Planimeter", timestamp: new Date().toISOString() });
});

app.get("/api/scores", (_req, res) => {
  res.json(readScores().sort((a, b) => b.score - a.score).slice(0, 10));
});

app.post("/api/scores", (req, res) => {
  const name = String(req.body?.name || "Player").trim().slice(0, 18);
  const score = Number(req.body?.score);
  const level = Number(req.body?.level);

  if (!Number.isFinite(score) || score < 0 || score > 1000000 ||
      !Number.isInteger(level) || level < 1 || level > 20) {
    return res.status(400).json({ error: "Invalid score data." });
  }

  const scores = readScores();
  scores.push({
    name: name || "Player",
    score: Math.floor(score),
    level,
    date: new Date().toISOString()
  });
  scores.sort((a, b) => b.score - a.score);
  writeScores(scores.slice(0, 50));
  res.status(201).json({ saved: true });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Crucible Planimeter is running at http://localhost:${PORT}`);
});
