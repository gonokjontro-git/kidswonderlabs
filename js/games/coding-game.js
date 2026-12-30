/* ==========================================================================
   Coding HTML5 Game: Bot Maze Coder
   Visual Scratch-style block coding game across 6 progressive grid mazes!
   ========================================================================== */

window.KWL_GAME_CODING = {
  mount(container) {
    // Directions: 0=Right, 1=Down, 2=Left, 3=Up
    const DIRS = [
      { dx: 1, dy: 0, arrow: "➡️" },
      { dx: 0, dy: 1, arrow: "⬇️" },
      { dx: -1, dy: 0, arrow: "⬅️" },
      { dx: 0, dy: -1, arrow: "⬆️" }
    ];

    const LEVELS = [
      {
        name: "Level 1: First Steps",
        cols: 5, rows: 5,
        start: { x: 0, y: 2, dir: 0 },
        goal: { x: 4, y: 2 },
        crystals: [{ x: 2, y: 2 }],
        walls: [[1, 1], [2, 1], [3, 1], [1, 3], [2, 3], [3, 3]]
      },
      {
        name: "Level 2: Corner Turn",
        cols: 5, rows: 5,
        start: { x: 0, y: 4, dir: 0 },
        goal: { x: 3, y: 1 },
        crystals: [{ x: 3, y: 4 }],
        walls: [[1, 2], [2, 2], [1, 3], [2, 3]]
      },
      {
        name: "Level 3: Zig-Zag Lab",
        cols: 5, rows: 5,
        start: { x: 0, y: 0, dir: 0 },
        goal: { x: 4, y: 4 },
        crystals: [{ x: 2, y: 0 }, { x: 2, y: 2 }],
        walls: [[0, 1], [1, 1], [3, 2], [4, 2], [1, 4], [2, 4]]
      },
      {
        name: "Level 4: Crystal Loop",
        cols: 5, rows: 5,
        start: { x: 0, y: 2, dir: 0 },
        goal: { x: 4, y: 2 },
        crystals: [{ x: 2, y: 0 }, { x: 4, y: 0 }],
        walls: [[1, 2], [2, 2], [3, 2], [2, 3], [2, 4]]
      },
      {
        name: "Level 5: The Bridge",
        cols: 5, rows: 5,
        start: { x: 0, y: 4, dir: 3 },
        goal: { x: 4, y: 0 },
        crystals: [{ x: 0, y: 1 }, { x: 2, y: 1 }, { x: 4, y: 2 }],
        walls: [[1, 2], [1, 3], [1, 4], [3, 0], [3, 1], [3, 3]]
      },
      {
        name: "Level 6: Master Algorithm",
        cols: 5, rows: 5,
        start: { x: 0, y: 0, dir: 1 },
        goal: { x: 4, y: 4 },
        crystals: [{ x: 0, y: 4 }, { x: 2, y: 2 }, { x: 4, y: 0 }],
        walls: [[1, 0], [1, 1], [1, 2], [3, 2], [3, 3], [3, 4]]
      }
    ];

    const BLOCKS = [
      { id: "F",  label: "⬆️ Forward",    color: "#3ccf9f" },
      { id: "L",  label: "↩️ Turn Left",  color: "#4d96ff" },
      { id: "R",  label: "↪️ Turn Right", color: "#ffc93c" },
      { id: "F2", label: "🔁 Forward ×2", color: "#7b5cff" }
    ];

    let levelIdx = 0;
    let program = [];
    let bot = null;
    let collected = new Set();
    let running = false;
    let activeStepIdx = -1;
    let runTimer = null;

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
        <strong id="code-level-label" style="font-size:1.05rem;"></strong>
        <div style="display:flex;gap:8px;">
          <button id="code-prev-btn" class="btn btn-white btn-sm">◀ Prev</button>
          <button id="code-next-btn" class="btn btn-white btn-sm">Next ▶</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start;" class="code-layout">
        <div>
          <canvas id="code-canvas" class="game-canvas" width="400" height="400" style="background:#eef6ff;border:2px solid #d3e9ff;"></canvas>
        </div>
        <div style="background:#fff;border-radius:18px;padding:16px;border:2px solid #d3e9ff;">
          <h4 style="margin-bottom:8px;">1. Click Blocks to Build Code</h4>
          <div id="code-palette" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;"></div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h4 style="margin:0;">2. Your Program <small style="color:var(--ink-muted);">(click block to remove)</small></h4>
            <span class="badge badge-coding" id="code-count-badge">0 blocks</span>
          </div>
          <div id="code-queue" style="min-height:110px;background:var(--pastel-sky);border:2px dashed #bdd7fb;border-radius:14px;padding:10px;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;margin-bottom:14px;"></div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="code-run-btn" class="btn btn-mint btn-sm" style="flex:1;">▶ Run Program</button>
            <button id="code-reset-btn" class="btn btn-white btn-sm">↺ Reset Bot</button>
            <button id="code-clear-btn" class="btn btn-coral btn-sm">🗑 Clear</button>
          </div>
          <p id="code-status" style="margin-top:10px;font-weight:800;font-size:.9rem;color:var(--ink-soft);">
            🤖 Add blocks to guide Sparky to the ⭐ Portal!
          </p>
        </div>
      </div>
      <style>
        @media(max-width:780px){.code-layout{grid-template-columns:1fr !important;}}
      </style>
    `;

    const canvas = container.querySelector("#code-canvas");
    const ctx = canvas.getContext("2d");
    const paletteEl = container.querySelector("#code-palette");
    const queueEl = container.querySelector("#code-queue");
    const countBadge = container.querySelector("#code-count-badge");
    const statusEl = container.querySelector("#code-status");
    const levelLabel = container.querySelector("#code-level-label");

    function resetBot() {
      clearTimeout(runTimer);
      running = false;
      activeStepIdx = -1;
      const lv = LEVELS[levelIdx];
      bot = { x: lv.start.x, y: lv.start.y, dir: lv.start.dir };
      collected = new Set();
      renderQueue();
      drawBoard();
    }

    function setLevel(idx) {
      levelIdx = (idx + LEVELS.length) % LEVELS.length;
      program = [];
      levelLabel.textContent = `🤖 ${LEVELS[levelIdx].name} (${levelIdx + 1}/${LEVELS.length})`;
      statusEl.textContent = "🤖 Collect the 💎 crystals and reach the ⭐ portal!";
      resetBot();
    }

    function renderPalette() {
      paletteEl.innerHTML = BLOCKS.map(
        (b) => `
          <button data-block="${b.id}" style="
            padding:10px;border-radius:12px;border:none;background:${b.color};
            color:${b.id === "R" || b.id === "F" ? "#1d2547" : "#fff"};
            font-weight:800;font-size:.88rem;box-shadow:0 3px 0 rgba(29,37,71,0.2);
          ">${b.label}</button>
        `
      ).join("");
      paletteEl.querySelectorAll("[data-block]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (running) return;
          if (program.length >= 18) {
            window.KWL.showToast("Max 18 blocks—try using 🔁 Forward ×2!");
            return;
          }
          program.push(btn.dataset.block);
          renderQueue();
          window.KWL.playTone("pop");
        });
      });
    }

    function renderQueue() {
      countBadge.textContent = `${program.length} block${program.length === 1 ? "" : "s"}`;
      if (program.length === 0) {
        queueEl.innerHTML = `<span style="color:var(--ink-muted);font-weight:700;font-size:.88rem;">Your code blocks will appear here...</span>`;
        return;
      }
      queueEl.innerHTML = program
        .map((id, idx) => {
          const def = BLOCKS.find((b) => b.id === id);
          const hi = idx === activeStepIdx;
          return `
            <button data-rem="${idx}" style="
              padding:6px 10px;border-radius:10px;border:2px solid ${hi ? "#1d2547" : "transparent"};
              background:${def.color};color:${id === "R" || id === "F" ? "#1d2547" : "#fff"};
              font-weight:800;font-size:.82rem;transform:${hi ? "scale(1.08)" : "none"};
            ">${idx + 1}. ${def.label}</button>
          `;
        })
        .join("");

      queueEl.querySelectorAll("[data-rem]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (running) return;
          program.splice(Number(btn.dataset.rem), 1);
          renderQueue();
          window.KWL.playTone("pop");
        });
      });
    }

    function drawBoard() {
      const lv = LEVELS[levelIdx];
      const cell = canvas.width / lv.cols;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let r = 0; r < lv.rows; r++) {
        for (let c = 0; c < lv.cols; c++) {
          const x = c * cell;
          const y = r * cell;
          ctx.fillStyle = (r + c) % 2 === 0 ? "#f4f9ff" : "#e6f2ff";
          ctx.fillRect(x, y, cell, cell);
          ctx.strokeStyle = "#cfe2fb";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, cell, cell);
        }
      }

      // Walls
      lv.walls.forEach(([wx, wy]) => {
        ctx.fillStyle = "#5b6994";
        ctx.beginPath();
        ctx.roundRect(wx * cell + 6, wy * cell + 6, cell - 12, cell - 12, 12);
        ctx.fill();
        ctx.font = "26px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🧱", wx * cell + cell / 2, wy * cell + cell / 2);
      });

      // Crystals
      lv.crystals.forEach((cr, i) => {
        if (collected.has(i)) return;
        ctx.font = "30px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("💎", cr.x * cell + cell / 2, cr.y * cell + cell / 2);
      });

      // Goal Portal
      const gx = lv.goal.x * cell + cell / 2;
      const gy = lv.goal.y * cell + cell / 2;
      ctx.fillStyle = "rgba(255,201,60,0.35)";
      ctx.beginPath();
      ctx.arc(gx, gy, cell * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "32px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⭐", gx, gy);

      // Bot Sparky
      const bx = bot.x * cell + cell / 2;
      const by = bot.y * cell + cell / 2;
      ctx.fillStyle = "#7b5cff";
      ctx.beginPath();
      ctx.roundRect(bx - 26, by - 26, 52, 52, 14);
      ctx.fill();
      ctx.font = "28px sans-serif";
      ctx.fillText("🤖", bx, by - 3);
      ctx.font = "15px sans-serif";
      ctx.fillText(DIRS[bot.dir].arrow, bx, by + 20);
    }

    function isBlocked(x, y) {
      const lv = LEVELS[levelIdx];
      if (x < 0 || y < 0 || x >= lv.cols || y >= lv.rows) return true;
      return lv.walls.some(([wx, wy]) => wx === x && wy === y);
    }

    function runProgram() {
      if (running) return;
      if (program.length === 0) {
        statusEl.textContent = "🧩 Add at least one code block before pressing Run!";
        window.KWL.playTone("oops");
        return;
      }
      resetBot();
      running = true;

      // Expand F2 into two sub-moves tagged with their original program index
      const steps = [];
      program.forEach((cmd, idx) => {
        if (cmd === "F2") {
          steps.push({ cmd: "F", idx });
          steps.push({ cmd: "F", idx });
        } else {
          steps.push({ cmd, idx });
        }
      });

      let s = 0;
      const lv = LEVELS[levelIdx];

      function execNext() {
        if (s >= steps.length) {
          running = false;
          activeStepIdx = -1;
          renderQueue();
          if (bot.x === lv.goal.x && bot.y === lv.goal.y) {
            statusEl.textContent = "🎉 Mission Complete! Awesome algorithm!";
            window.KWL.burstConfetti();
            window.KWL.addStars(6, `Coded ${lv.name}!`);
            setTimeout(() => {
              if (levelIdx < LEVELS.length - 1) setLevel(levelIdx + 1);
            }, 1500);
          } else {
            statusEl.textContent = "🐞 Almost! Sparky stopped short—debug your blocks and try again!";
            window.KWL.playTone("oops");
          }
          return;
        }

        const step = steps[s++];
        activeStepIdx = step.idx;
        renderQueue();

        if (step.cmd === "L") {
          bot.dir = (bot.dir + 3) % 4;
          window.KWL.playTone("pop");
        } else if (step.cmd === "R") {
          bot.dir = (bot.dir + 1) % 4;
          window.KWL.playTone("pop");
        } else if (step.cmd === "F") {
          const nx = bot.x + DIRS[bot.dir].dx;
          const ny = bot.y + DIRS[bot.dir].dy;
          if (isBlocked(nx, ny)) {
            running = false;
            statusEl.textContent = "💥 Bonk! Sparky bumped a wall—click a block to debug your path!";
            window.KWL.playTone("oops");
            drawBoard();
            return;
          }
          bot.x = nx;
          bot.y = ny;
          window.KWL.playTone("pop");

          // Check crystal pickup
          lv.crystals.forEach((cr, idx) => {
            if (cr.x === bot.x && cr.y === bot.y && !collected.has(idx)) {
              collected.add(idx);
              window.KWL.playTone("sparkle");
            }
          });
        }

        drawBoard();
        runTimer = setTimeout(execNext, 360);
      }

      execNext();
    }

    container.querySelector("#code-run-btn").addEventListener("click", runProgram);
    container.querySelector("#code-reset-btn").addEventListener("click", () => {
      resetBot();
      statusEl.textContent = "🤖 Sparky reset to start!";
    });
    container.querySelector("#code-clear-btn").addEventListener("click", () => {
      if (running) return;
      program = [];
      resetBot();
      statusEl.textContent = "🧹 Program cleared—ready for a fresh algorithm!";
    });
    container.querySelector("#code-prev-btn").addEventListener("click", () => setLevel(levelIdx - 1));
    container.querySelector("#code-next-btn").addEventListener("click", () => setLevel(levelIdx + 1));

    renderPalette();
    setLevel(0);

    return {
      unmount() {
        clearTimeout(runTimer);
      }
    };
  }
};
