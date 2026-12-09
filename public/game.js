(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayMessage = document.getElementById("overlayMessage");
  const startButton = document.getElementById("startButton");
  const levelPicker = document.getElementById("levelPicker");
  const playerNameInput = document.getElementById("playerNameInput");
  const startLevelSelect = document.getElementById("startLevelSelect");
  const fieldBadge = document.getElementById("fieldBadge");
  const soundButton = document.getElementById("soundButton");
  const areaProgressFill = document.getElementById("areaProgressFill");

  const COLS = 14;
  const ROWS = 10;
  const CELL = 50;
  const W = COLS * CELL;
  const H = ROWS * CELL;
  const EMPTY = 0, SAFE = 1, TRAIL = 2, CRUST = 3;
  const DIRECTIONS = {
    up: { x: 0, y: -1, label: "↑ UP" },
    right: { x: 1, y: 0, label: "→ RIGHT" },
    down: { x: 0, y: 1, label: "↓ DOWN" },
    left: { x: -1, y: 0, label: "← LEFT" }
  };

  const LEVELS = [
    {
      title: "Calm Furnace",
      target: 0.35,
      gravityEvery: 5,
      crusts: [[4,2],[9,3],[7,7]]
    },
    {
      title: "Split-Lane Foundry",
      target: 0.55,
      gravityEvery: 4,
      crusts: [[3,2],[5,3],[8,2],[10,4],[4,7],[8,7]]
    },
    {
      title: "Cross-Draft Bay",
      target: 0.57,
      gravityEvery: 4,
      crusts: [[3,3],[6,2],[9,3],[4,6],[7,7],[10,6]]
    },
    {
      title: "Tapping Spout",
      target: 0.59,
      gravityEvery: 4,
      crusts: [[2,2],[5,4],[8,2],[11,3],[4,7],[7,5],[10,7]]
    },
    {
      title: "Thermal Eddy",
      target: 0.60,
      gravityEvery: 3,
      crusts: [[3,2],[6,4],[9,2],[11,5],[3,7],[6,6],[9,7]]
    },
    {
      title: "Slag Channel",
      target: 0.62,
      gravityEvery: 4,
      crusts: [[2,3],[4,2],[7,3],[10,2],[3,6],[6,7],[9,6],[11,7]]
    },
    {
      title: "Baffle Chamber",
      target: 0.64,
      gravityEvery: 3,
      crusts: [[3,2],[5,5],[7,2],[10,4],[2,7],[5,7],[8,6],[11,3]]
    },
    {
      title: "Vortex Hearth",
      target: 0.65,
      gravityEvery: 3,
      crusts: [[5,3],[8,3],[5,6],[8,6],[3,4],[10,5],[6,2],[7,7]]
    },
    {
      title: "Dross Trench",
      target: 0.67,
      gravityEvery: 3,
      crusts: [[2,2],[5,3],[8,2],[11,3],[4,5],[7,5],[10,5],[3,7],[9,7]]
    },
    {
      title: "Twin Crucibles",
      target: 0.68,
      gravityEvery: 3,
      crusts: [[3,2],[4,4],[3,6],[6,3],[7,6],[9,2],[10,4],[9,7],[11,6]]
    },
    {
      title: "Cinder Lattice",
      target: 0.70,
      gravityEvery: 3,
      crusts: [[2,2],[5,2],[8,2],[11,2],[3,5],[6,5],[9,5],[4,7],[7,7],[10,7]]
    },
    {
      title: "Kiln Labyrinth",
      target: 0.71,
      gravityEvery: 3,
      crusts: [[2,3],[4,2],[6,4],[8,2],[10,3],[3,6],[5,7],[7,5],[9,7],[11,6]]
    },
    {
      title: "Shear Valve",
      target: 0.72,
      gravityEvery: 2,
      crusts: [[3,2],[6,3],[9,2],[11,4],[2,5],[5,5],[8,5],[4,7],[7,7],[10,6]]
    },
    {
      title: "Pouring Floor",
      target: 0.73,
      gravityEvery: 3,
      crusts: [[2,2],[4,4],[6,2],[8,4],[10,2],[11,5],[3,6],[5,7],[7,6],[9,7],[11,7]]
    },
    {
      title: "Magma Sluice",
      target: 0.74,
      gravityEvery: 2,
      crusts: [[2,3],[4,2],[6,3],[8,2],[10,3],[3,5],[6,5],[9,5],[4,7],[7,7],[10,7]]
    },
    {
      title: "Ingot Press",
      target: 0.75,
      gravityEvery: 2,
      crusts: [[3,2],[5,3],[7,2],[9,3],[11,2],[2,5],[5,6],[8,5],[11,6],[4,7],[9,7]]
    },
    {
      title: "Refining Well",
      target: 0.76,
      gravityEvery: 3,
      crusts: [[2,2],[4,3],[6,2],[8,3],[10,2],[11,4],[2,6],[4,7],[6,6],[8,7],[10,6],[7,4]]
    },
    {
      title: "Blast Tuyere",
      target: 0.77,
      gravityEvery: 2,
      crusts: [[2,2],[5,2],[8,2],[11,2],[3,4],[6,4],[9,4],[2,6],[5,6],[8,6],[11,6],[7,7]]
    },
    {
      title: "White-Heat Core",
      target: 0.78,
      gravityEvery: 2,
      crusts: [[2,2],[4,2],[6,3],[8,2],[10,2],[11,4],[3,5],[5,5],[7,5],[9,5],[2,7],[6,7],[10,7]]
    },
    {
      title: "Grand Planimeter",
      target: 0.80,
      gravityEvery: 2,
      crusts: [[2,2],[4,3],[6,2],[8,3],[10,2],[11,3],[3,5],[5,4],[7,5],[9,4],[11,6],[2,7],[5,7],[8,7]]
    }
  ];

  const TOTAL_LEVELS = LEVELS.length;

  let grid, player, trail, crusts, level, score, lives, actions, gravity;
  let running = false, paused = false, finished = false;
  let bestLevel = Math.max(1, Math.min(TOTAL_LEVELS, Number(localStorage.getItem("crucible_best_level")) || 1));
  let currentName = localStorage.getItem("crucible_player_name") || "Player";
  playerNameInput.value = currentName === "Player" ? "" : currentName;

  let soundEnabled = localStorage.getItem("crucible_sound") !== "off";
  let audioCtx = null;

  function playTone(freq, duration = 0.08, type = "sine", gainVal = 0.06) {
    if (!soundEnabled || typeof window === "undefined") return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_err) {
      // Ignore audio autoplay errors
    }
  }

  function updateSoundButton() {
    if (!soundButton) return;
    soundButton.textContent = soundEnabled ? "SOUND: ON" : "SOUND: OFF";
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
  }

  function updateBestBadge() {
    if (fieldBadge) {
      fieldBadge.textContent = bestLevel > 1 ? `BEST STAGE · LV ${bestLevel}` : "FIELD TEST · 01";
    }
  }

  function getStageConfig(stage) {
    return LEVELS[Math.max(0, Math.min(TOTAL_LEVELS - 1, stage - 1))];
  }

  function populateLevelSelect() {
    startLevelSelect.innerHTML = "";
    LEVELS.forEach((cfg, index) => {
      const opt = document.createElement("option");
      const num = index + 1;
      opt.value = String(num);
      opt.textContent = `Lv ${num} · ${cfg.title} (${Math.round(cfg.target * 100)}%)`;
      startLevelSelect.appendChild(opt);
    });
  }

  function freshGrid() {
    const g = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
    for (let x = 0; x < COLS; x++) { g[0][x] = SAFE; g[ROWS - 1][x] = SAFE; }
    for (let y = 0; y < ROWS; y++) { g[y][0] = SAFE; g[y][COLS - 1] = SAFE; }
    return g;
  }

  function setupStage(stage) {
    const cfg = getStageConfig(stage);
    level = stage;
    if (stage > bestLevel) {
      bestLevel = stage;
      localStorage.setItem("crucible_best_level", String(bestLevel));
      updateBestBadge();
    }
    grid = freshGrid();
    trail = [];
    actions = 0;
    gravity = "down";
    crusts = cfg.crusts.map(([x, y]) => {
      grid[y][x] = CRUST;
      return { x, y };
    });
    player = { x: 0, y: Math.floor(ROWS / 2) };
    running = true; paused = false; finished = false;
    document.getElementById("stageTitle").textContent = cfg.title;
    document.getElementById("stageText").textContent =
      `Secure ${Math.round(cfg.target * 100)}% of the foundry · Gravity shifts every ${cfg.gravityEvery} moves.`;
    overlay.classList.add("hidden");
    updateHud();
    draw();
  }

  function updateHud() {
    const cfg = getStageConfig(level || 1);
    const safe = grid.flat().filter(v => v === SAFE).length;
    const total = COLS * ROWS;
    const percent = Math.floor((safe / total) * 100);
    const targetPercent = Math.round(cfg.target * 100);
    const movesLeft = cfg.gravityEvery - (actions % cfg.gravityEvery);
    document.getElementById("levelValue").textContent = `${level || 1} / ${TOTAL_LEVELS}`;
    const areaEl = document.getElementById("areaValue");
    areaEl.textContent = `${percent}% / ${targetPercent}%`;
    areaEl.classList.toggle("ok", safe / total >= cfg.target);
    if (areaProgressFill) {
      const ratio = Math.min(100, Math.round(((safe / total) / cfg.target) * 100));
      areaProgressFill.style.width = `${ratio}%`;
    }
    document.getElementById("scoreValue").textContent = score.toLocaleString();
    document.getElementById("livesValue").textContent = lives;
    document.getElementById("gravityValue").textContent = `${DIRECTIONS[gravity].label} · ${movesLeft}`;
  }

  function draw() {
    const cfg = getStageConfig(level || 1);
    const shiftImminent = (cfg.gravityEvery - (actions % cfg.gravityEvery)) === 1;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#10151c";
    ctx.fillRect(0, 0, W, H);

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * CELL, py = y * CELL;
        const value = grid[y][x];
        if (value === SAFE) {
          ctx.fillStyle = "#174c5b";
          ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
          ctx.fillStyle = "#62dce9";
          ctx.fillRect(px + 3, py + 3, CELL - 6, 3);
        } else if (value === TRAIL) {
          ctx.fillStyle = shiftImminent ? "#ffad59" : "#f5e6a4";
          ctx.fillRect(px + 8, py + 8, CELL - 16, CELL - 16);
          if (shiftImminent) {
            ctx.strokeStyle = "#ffe6b3";
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 6, py + 6, CELL - 12, CELL - 12);
          }
        } else if (value === CRUST) {
          ctx.fillStyle = "#773b24";
          ctx.beginPath();
          ctx.arc(px + CELL/2, py + CELL/2, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffad59";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(px + 17, py + 31); ctx.lineTo(px + 32, py + 17);
          ctx.moveTo(px + 18, py + 17); ctx.lineTo(px + 32, py + 32);
          ctx.stroke();
        } else {
          ctx.fillStyle = "#151b23";
          ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
        }
        ctx.strokeStyle = "#27313d";
        ctx.lineWidth = 1;
        ctx.strokeRect(px + .5, py + .5, CELL, CELL);
      }
    }

    // Active gravity edge indicator
    ctx.fillStyle = "rgba(255, 155, 72, 0.72)";
    if (gravity === "down") ctx.fillRect(0, H - 4, W, 4);
    else if (gravity === "up") ctx.fillRect(0, 0, W, 4);
    else if (gravity === "left") ctx.fillRect(0, 0, 4, H);
    else if (gravity === "right") ctx.fillRect(W - 4, 0, 4, H);

    // Player marker
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(player.x * CELL + CELL/2, player.y * CELL + CELL/2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#55dbe8";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#13212a";
    ctx.beginPath();
    ctx.arc(player.x * CELL + CELL/2, player.y * CELL + CELL/2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function isInside(x, y) { return x >= 0 && x < COLS && y >= 0 && y < ROWS; }
  function isSafe(x, y) { return isInside(x, y) && grid[y][x] === SAFE; }

  function move(dirName) {
    if (!running || paused || finished) return;
    const d = DIRECTIONS[dirName];
    if (!d) return;
    const nx = player.x + d.x, ny = player.y + d.y;
    if (!isInside(nx, ny)) return;

    const target = grid[ny][nx];
    if (target === CRUST) { loseLife(); return; }

    // Moving along the safe boundary is allowed; entering empty space starts a trail.
    if (target === EMPTY) {
      if (!trail.length) {
        if (isSafe(player.x, player.y)) {
          trail.push({ x: nx, y: ny });
          grid[ny][nx] = TRAIL;
        } else {
          return;
        }
      } else {
        trail.push({ x: nx, y: ny });
        grid[ny][nx] = TRAIL;
      }
      player = { x: nx, y: ny };
    } else if (target === TRAIL) {
      return; // do not let the player cross their own line
    } else if (target === SAFE) {
      player = { x: nx, y: ny };
      if (trail.length) closeTerritory();
    }

    const cfg = getStageConfig(level);
    actions++;
    if (actions % cfg.gravityEvery === 0) rotateGravity();
    updateHud();
    draw();
    checkProgress();
  }

  function closeTerritory() {
    // Flood-fill all empty regions. Regions without a crust are captured.
    const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    let captured = 0;
    for (let sy = 0; sy < ROWS; sy++) {
      for (let sx = 0; sx < COLS; sx++) {
        if (grid[sy][sx] !== EMPTY || visited[sy][sx]) continue;
        const queue = [[sx, sy]], region = [];
        visited[sy][sx] = true;
        let hasCrust = false;
        for (let i = 0; i < queue.length; i++) {
          const [x,y] = queue[i];
          region.push([x,y]);
          for (const d of Object.values(DIRECTIONS)) {
            const ax = x + d.x, ay = y + d.y;
            if (!isInside(ax, ay) || visited[ay][ax]) continue;
            if (grid[ay][ax] === CRUST) { hasCrust = true; continue; }
            if (grid[ay][ax] === EMPTY) {
              visited[ay][ax] = true;
              queue.push([ax,ay]);
            }
          }
        }
        if (!hasCrust) {
          region.forEach(([x,y]) => { grid[y][x] = SAFE; captured++; });
        }
      }
    }
    trail.forEach(({x,y}) => { grid[y][x] = SAFE; captured++; });
    trail = [];
    score += captured * 10;
    playTone(520, 0.11, "triangle", 0.07);
  }

  function rotateGravity() {
    const order = ["down", "left", "up", "right"]; // clockwise turn from down is left in screen coordinates
    gravity = order[(order.indexOf(gravity) + 1) % order.length];
    const d = DIRECTIONS[gravity];
    let hitTrail = false;
    // Each crust attempts to drift one tile with gravity; blocked crusts remain in place.
    crusts.forEach(c => {
      const nx = c.x + d.x, ny = c.y + d.y;
      if (!isInside(nx, ny)) return;
      const cell = grid[ny][nx];
      if (cell === EMPTY || cell === TRAIL) {
        if (cell === TRAIL) hitTrail = true;
        grid[c.y][c.x] = EMPTY;
        c.x = nx; c.y = ny;
        grid[c.y][c.x] = CRUST;
      }
    });
    if (hitTrail || trail.some(t => crusts.some(c => c.x === t.x && c.y === t.y))) {
      loseLife();
    } else {
      playTone(220, 0.07, "sine", 0.04);
    }
  }

  function loseLife() {
    lives--;
    playTone(130, 0.22, "sawtooth", 0.07);
    trail.forEach(({x,y}) => { if (grid[y][x] === TRAIL) grid[y][x] = EMPTY; });
    trail = [];
    if (lives <= 0) {
      running = false;
      showOverlay("FOUNDRY LOST", `Reached Level ${level} · Final score: ${score}. Select a stage or restart to try again.`, "TRY AGAIN", true);
      startButton.onclick = defaultStart;
      saveScore();
    } else {
      player = { x: 0, y: Math.floor(ROWS / 2) };
      updateHud();
      draw();
    }
  }

  function checkProgress() {
    const cfg = getStageConfig(level);
    const secured = grid.flat().filter(v => v === SAFE).length / (COLS * ROWS);
    if (secured >= cfg.target) {
      if (level < TOTAL_LEVELS) {
        running = false;
        const nextLevel = level + 1;
        const nextCfg = getStageConfig(nextLevel);
        const stageBonus = level * 50;
        score += stageBonus;
        let bonusText = `+${stageBonus} stage bonus.`;
        if (level % 5 === 0 && lives < 5) {
          lives++;
          bonusText += " +1 bonus life awarded!";
        }
        updateHud();
        showOverlay(
          `LEVEL ${level} COMPLETE`,
          `${cfg.title} secured! ${bonusText} Score: ${score.toLocaleString()} · Lives: ${lives}. Next: ${nextCfg.title} (${Math.round(nextCfg.target * 100)}% target, shift every ${nextCfg.gravityEvery} moves).`,
          `START LEVEL ${nextLevel}`,
          false
        );
        startButton.onclick = () => {
          startLevelSelect.value = String(nextLevel);
          setupStage(nextLevel);
          startButton.onclick = defaultStart;
        };
      } else {
        running = false;
        finished = true;
        score += 1000;
        updateHud();
        showOverlay("FOUNDRY MASTERED", `All ${TOTAL_LEVELS} stages complete! Final score: ${score}.`, "PLAY AGAIN", true);
        saveScore();
        startButton.onclick = defaultStart;
      }
    }
  }

  function showOverlay(title, message, buttonText, showPicker = false) {
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    startButton.textContent = buttonText;
    levelPicker.classList.toggle("hidden", !showPicker);
    overlay.classList.remove("hidden");
  }

  async function saveScore() {
    try {
      await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: currentName, score, level })
      });
      loadScores();
    } catch (error) {
      console.warn("Score could not be saved:", error);
    }
  }

  async function loadScores() {
    const list = document.getElementById("scoreList");
    try {
      const response = await fetch("/api/scores");
      const scores = await response.json();
      list.innerHTML = "";
      if (!scores.length) {
        list.innerHTML = "<li>No scores yet — finish a run to be first.</li>";
        return;
      }
      scores.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `${item.name} — ${item.score} pts (Lv ${item.level})`;
        list.appendChild(li);
      });
    } catch (_error) {
      list.innerHTML = "<li>Leaderboard is available when the server is running.</li>";
    }
  }

  function defaultStart() {
    const entered = (playerNameInput.value || "").trim().slice(0, 18);
    currentName = entered || "Player";
    localStorage.setItem("crucible_player_name", currentName);
    const chosenLevel = Math.max(1, Math.min(TOTAL_LEVELS, Number(startLevelSelect.value) || 1));
    score = 0; lives = 3;
    setupStage(chosenLevel);
    startButton.onclick = defaultStart;
  }

  function togglePause() {
    if (!running || finished) return;
    paused = !paused;
    if (paused) {
      showOverlay("PAUSED", "Take a moment to plan your next boundary.", "RESUME", false);
      startButton.onclick = () => {
        paused = false;
        overlay.classList.add("hidden");
        startButton.onclick = defaultStart;
      };
    } else {
      overlay.classList.add("hidden");
      startButton.onclick = defaultStart;
    }
  }

  document.addEventListener("keydown", event => {
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
      if (event.key === "Enter" && !overlay.classList.contains("hidden")) {
        event.preventDefault();
        startButton.click();
      }
      return;
    }
    const keyMap = {
      ArrowUp:"up", w:"up", W:"up",
      ArrowRight:"right", d:"right", D:"right",
      ArrowDown:"down", s:"down", S:"down",
      ArrowLeft:"left", a:"left", A:"left"
    };
    if (event.key === "Enter" && !overlay.classList.contains("hidden")) {
      event.preventDefault();
      startButton.click();
      return;
    }
    if (event.key === "r" || event.key === "R") { event.preventDefault(); defaultStart(); return; }
    if (event.code === "Space") { event.preventDefault(); togglePause(); return; }
    if (keyMap[event.key]) { event.preventDefault(); move(keyMap[event.key]); }
  });

  document.querySelectorAll("[data-dir]").forEach(button => {
    const direction = button.dataset.dir;
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      move(direction);
    });
  });

  // Swipe controls make the board playable on touchscreens.
  let touchStart = null;
  canvas.addEventListener("pointerdown", event => {
    touchStart = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointerup", event => {
    if (!touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  });

  startLevelSelect.addEventListener("change", () => {
    const chosen = Number(startLevelSelect.value) || 1;
    startButton.textContent = `START LEVEL ${chosen}`;
    setupStage(chosen);
    running = false;
    showOverlay(
      "Secure the foundry",
      "Move from the blue boundary, draw a trail through open cells, then reconnect to claim territory. Avoid the orange slag crusts.",
      `START LEVEL ${chosen}`,
      true
    );
  });

  if (soundButton) {
    soundButton.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem("crucible_sound", soundEnabled ? "on" : "off");
      updateSoundButton();
      if (soundEnabled) playTone(440, 0.07, "sine", 0.05);
    });
  }
  document.getElementById("pauseButton").addEventListener("click", togglePause);
  document.getElementById("restartButton").addEventListener("click", defaultStart);
  startButton.onclick = defaultStart;

  // Draw a preview board before the first run.
  updateSoundButton();
  updateBestBadge();
  populateLevelSelect();
  score = 0; lives = 3; setupStage(1);
  running = false;
  showOverlay(
    "Secure the foundry",
    "Move from the blue boundary, draw a trail through open cells, then reconnect to claim territory. Avoid the orange slag crusts.",
    "START LEVEL 1",
    true
  );
  loadScores();
})();
