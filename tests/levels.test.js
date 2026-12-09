const test = require("node:test");
const assert = require("node:assert/strict");
const LEVELS = require("../public/levels");

test("contains at least 20 distinct levels", () => {
  assert.ok(Array.isArray(LEVELS));
  assert.equal(LEVELS.length, 20);
  const titles = new Set(LEVELS.map((l) => l.title));
  assert.equal(titles.size, 20);
});

test("every level has valid targets, gravity intervals, and interior crust coordinates", () => {
  let prevTarget = 0;
  LEVELS.forEach((lvl, idx) => {
    const levelNum = idx + 1;
    assert.ok(lvl.target >= prevTarget, `Level ${levelNum} target should not decrease`);
    assert.ok(lvl.target >= 0.35 && lvl.target <= 0.85, `Level ${levelNum} target out of range`);
    prevTarget = lvl.target;

    assert.ok(Number.isInteger(lvl.gravityEvery) && lvl.gravityEvery >= 2 && lvl.gravityEvery <= 5);
    assert.ok(Array.isArray(lvl.crusts) && lvl.crusts.length >= 3);

    const seen = new Set();
    for (const [x, y] of lvl.crusts) {
      assert.ok(Number.isInteger(x) && x >= 1 && x <= 12, `Level ${levelNum} crust x=${x} out of interior`);
      assert.ok(Number.isInteger(y) && y >= 1 && y <= 8, `Level ${levelNum} crust y=${y} out of interior`);
      const key = `${x},${y}`;
      assert.ok(!seen.has(key), `Duplicate crust ${key} on level ${levelNum}`);
      seen.add(key);
    }

    const maxPossible = (140 - lvl.crusts.length) / 140;
    assert.ok(lvl.target <= maxPossible, `Level ${levelNum} target exceeds free cells`);
  });
});
