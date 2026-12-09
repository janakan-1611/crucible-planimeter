const test = require("node:test");
const assert = require("node:assert/strict");
const {
  SAFE,
  TRAIL,
  CRUST,
  EMPTY,
  createFreshGrid,
  captureTerritory,
  nextGravity,
  driftCrusts
} = require("../public/mechanics");

test("createFreshGrid initializes 44 safe border tiles", () => {
  const grid = createFreshGrid();
  const safeCount = grid.flat().filter((v) => v === SAFE).length;
  assert.equal(safeCount, 44);
});

test("captureTerritory captures empty pocket without crusts and skips pocket with crust", () => {
  const grid = createFreshGrid();
  grid[5][8] = CRUST;

  // Draw vertical divider at x=3 from y=1..8
  const trail = [];
  for (let y = 1; y <= 8; y++) {
    grid[y][3] = TRAIL;
    trail.push({ x: 3, y });
  }

  const captured = captureTerritory(grid, trail);
  // Left pocket (x=1..2, y=1..8 = 16 cells) + 8 trail cells = 24 cells
  assert.equal(captured, 24);
  assert.equal(grid[2][2], SAFE);
  assert.equal(grid[5][8], CRUST);
  assert.equal(grid[4][8], EMPTY);
});

test("nextGravity rotates clockwise and driftCrusts detects trail collisions", () => {
  assert.equal(nextGravity("down"), "left");
  assert.equal(nextGravity("left"), "up");
  assert.equal(nextGravity("up"), "right");
  assert.equal(nextGravity("right"), "down");

  const grid = createFreshGrid();
  const crusts = [{ x: 5, y: 5 }];
  grid[5][5] = CRUST;
  const trail = [{ x: 4, y: 5 }];
  grid[5][4] = TRAIL;

  const hit = driftCrusts(grid, crusts, "left", trail);
  assert.equal(hit, true);
  assert.deepEqual(crusts[0], { x: 4, y: 5 });
  assert.equal(grid[5][4], CRUST);
});
