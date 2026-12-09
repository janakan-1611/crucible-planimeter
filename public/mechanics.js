(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.CRUCIBLE_MECHANICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const COLS = 14;
  const ROWS = 10;
  const EMPTY = 0;
  const SAFE = 1;
  const TRAIL = 2;
  const CRUST = 3;

  const DIRECTIONS = {
    up: { x: 0, y: -1, label: "↑ UP" },
    right: { x: 1, y: 0, label: "→ RIGHT" },
    down: { x: 0, y: 1, label: "↓ DOWN" },
    left: { x: -1, y: 0, label: "← LEFT" }
  };

  const GRAVITY_ORDER = ["down", "left", "up", "right"];

  function isInside(x, y) {
    return x >= 0 && x < COLS && y >= 0 && y < ROWS;
  }

  function createFreshGrid() {
    const g = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
    for (let x = 0; x < COLS; x++) {
      g[0][x] = SAFE;
      g[ROWS - 1][x] = SAFE;
    }
    for (let y = 0; y < ROWS; y++) {
      g[y][0] = SAFE;
      g[y][COLS - 1] = SAFE;
    }
    return g;
  }

  function captureTerritory(grid, trail) {
    const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    let captured = 0;
    for (let sy = 0; sy < ROWS; sy++) {
      for (let sx = 0; sx < COLS; sx++) {
        if (grid[sy][sx] !== EMPTY || visited[sy][sx]) continue;
        const queue = [[sx, sy]];
        const region = [];
        visited[sy][sx] = true;
        let hasCrust = false;
        for (let i = 0; i < queue.length; i++) {
          const [x, y] = queue[i];
          region.push([x, y]);
          for (const d of Object.values(DIRECTIONS)) {
            const ax = x + d.x;
            const ay = y + d.y;
            if (!isInside(ax, ay) || visited[ay][ax]) continue;
            if (grid[ay][ax] === CRUST) {
              hasCrust = true;
              continue;
            }
            if (grid[ay][ax] === EMPTY) {
              visited[ay][ax] = true;
              queue.push([ax, ay]);
            }
          }
        }
        if (!hasCrust) {
          region.forEach(([x, y]) => {
            grid[y][x] = SAFE;
            captured++;
          });
        }
      }
    }
    trail.forEach(({ x, y }) => {
      grid[y][x] = SAFE;
      captured++;
    });
    return captured;
  }

  function nextGravity(current) {
    return GRAVITY_ORDER[(GRAVITY_ORDER.indexOf(current) + 1) % GRAVITY_ORDER.length];
  }

  function driftCrusts(grid, crusts, gravityDir, trail) {
    const d = DIRECTIONS[gravityDir];
    let hitTrail = false;
    crusts.forEach((c) => {
      const nx = c.x + d.x;
      const ny = c.y + d.y;
      if (!isInside(nx, ny)) return;
      const cell = grid[ny][nx];
      if (cell === EMPTY || cell === TRAIL) {
        if (cell === TRAIL) hitTrail = true;
        grid[c.y][c.x] = EMPTY;
        c.x = nx;
        c.y = ny;
        grid[c.y][c.x] = CRUST;
      }
    });
    const trailTouched = hitTrail || trail.some((t) => crusts.some((c) => c.x === t.x && c.y === t.y));
    return trailTouched;
  }

  return {
    COLS,
    ROWS,
    EMPTY,
    SAFE,
    TRAIL,
    CRUST,
    DIRECTIONS,
    GRAVITY_ORDER,
    isInside,
    createFreshGrid,
    captureTerritory,
    nextGravity,
    driftCrusts
  };
});
