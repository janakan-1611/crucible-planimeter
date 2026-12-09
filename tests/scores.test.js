const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {
  TOTAL_LEVELS,
  MAX_STORED_SCORES,
  sanitizeName,
  validateScorePayload,
  readScores,
  addScore
} = require("../lib/scores");

test("sanitizeName strips control chars, trims, and defaults to Player", () => {
  assert.equal(sanitizeName("  Ada\n\tLovelace  "), "AdaLovelace");
  assert.equal(sanitizeName("   "), "Player");
  assert.equal(sanitizeName("ABCDEFGHIJKLMNOPQRSTUV"), "ABCDEFGHIJKLMNOPQR");
});

test("validateScorePayload enforces 1..20 level range and finite scores", () => {
  assert.equal(validateScorePayload(null).valid, false);
  assert.equal(validateScorePayload([]).valid, false);
  assert.equal(validateScorePayload({ name: "A", score: -1, level: 1 }).valid, false);
  assert.equal(validateScorePayload({ name: "A", score: 100, level: 0 }).valid, false);
  assert.equal(validateScorePayload({ name: "A", score: 100, level: TOTAL_LEVELS + 1 }).valid, false);

  const ok = validateScorePayload({ name: "Jana", score: 1450.9, level: 20 });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.entry, { name: "Jana", score: 1450, level: 20 });
});

test("addScore sorts descending and caps stored scores at MAX_STORED_SCORES", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "crucible-scores-"));
  const file = path.join(tmpDir, "scores.json");
  try {
    assert.deepEqual(readScores(file), []);
    for (let i = 1; i <= MAX_STORED_SCORES + 5; i++) {
      addScore(file, { name: `P${i}`, score: i * 10, level: (i % 20) + 1 });
    }
    const saved = readScores(file);
    assert.equal(saved.length, MAX_STORED_SCORES);
    assert.equal(saved[0].score, (MAX_STORED_SCORES + 5) * 10);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
