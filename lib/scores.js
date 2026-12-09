const fs = require("fs");
const path = require("path");

const TOTAL_LEVELS = 20;
const MAX_SCORE = 1000000;
const MAX_STORED_SCORES = 50;

function readScores(scoresFile) {
  try {
    if (!fs.existsSync(scoresFile)) return [];
    const data = JSON.parse(fs.readFileSync(scoresFile, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Could not read scores:", error.message);
    return [];
  }
}

function writeScores(scoresFile, scores) {
  fs.mkdirSync(path.dirname(scoresFile), { recursive: true });
  fs.writeFileSync(scoresFile, JSON.stringify(scores, null, 2), "utf8");
}

function sanitizeName(value) {
  return String(value ?? "Player")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 18) || "Player";
}

function validateScorePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Invalid score data." };
  }
  const name = sanitizeName(body.name);
  const score = Number(body.score);
  const level = Number(body.level);

  if (
    !Number.isFinite(score) ||
    score < 0 ||
    score > MAX_SCORE ||
    !Number.isInteger(level) ||
    level < 1 ||
    level > TOTAL_LEVELS
  ) {
    return { valid: false, error: "Invalid score data." };
  }

  return {
    valid: true,
    entry: {
      name,
      score: Math.floor(score),
      level
    }
  };
}

function addScore(scoresFile, entry) {
  const scores = readScores(scoresFile);
  scores.push({
    ...entry,
    date: new Date().toISOString()
  });
  scores.sort((a, b) => b.score - a.score);
  writeScores(scoresFile, scores.slice(0, MAX_STORED_SCORES));
  return scores;
}

module.exports = {
  TOTAL_LEVELS,
  MAX_SCORE,
  MAX_STORED_SCORES,
  readScores,
  writeScores,
  sanitizeName,
  validateScorePayload,
  addScore
};
