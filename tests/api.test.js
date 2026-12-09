const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createApp } = require("../server");

async function withServer(run) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "crucible-api-"));
  const scoresFile = path.join(tmpDir, "scores.json");
  const app = createApp({ scoresFile });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test("GET /api/health and GET /api/levels return expected metadata", async () => {
  await withServer(async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.totalLevels, 20);

    const levelsRes = await fetch(`${baseUrl}/api/levels`);
    assert.equal(levelsRes.status, 200);
    const levels = await levelsRes.json();
    assert.equal(levels.length, 20);
    assert.equal(levels[0].title, "Calm Furnace");
    assert.equal(levels[19].title, "Grand Planimeter");
  });
});

test("POST /api/scores validates input, rejects malformed JSON, and persists top 10", async () => {
  await withServer(async (baseUrl) => {
    const malformed = await fetch(`${baseUrl}/api/scores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json"
    });
    assert.equal(malformed.status, 400);

    const invalidLevel = await fetch(`${baseUrl}/api/scores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Tester", score: 500, level: 21 })
    });
    assert.equal(invalidLevel.status, 400);

    const valid = await fetch(`${baseUrl}/api/scores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Jana", score: 2450, level: 20 })
    });
    assert.equal(valid.status, 201);

    const listRes = await fetch(`${baseUrl}/api/scores`);
    assert.equal(listRes.status, 200);
    const scores = await listRes.json();
    assert.equal(scores.length, 1);
    assert.equal(scores[0].name, "Jana");
    assert.equal(scores[0].score, 2450);
    assert.equal(scores[0].level, 20);
  });
});
