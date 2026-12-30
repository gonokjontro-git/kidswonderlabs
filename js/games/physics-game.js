/* ==========================================================================
   Physics HTML5 Game: Gravity Marble Launcher
   6 progressive Canvas levels teaching gravity, trajectory & elastic bounce!
   ========================================================================== */

window.KWL_GAME_PHYSICS = {
  mount(container) {
    const LEVELS = [
      {
        name: "Level 1: First Arc",
        launcher: { x: 85, y: 310 },
        goal: { x: 640, y: 270, r: 26 },
        blocks: [],
        pads: []
      },
      {
        name: "Level 2: Over the Wall",
        launcher: { x: 85, y: 320 },
        goal: { x: 650, y: 290, r: 25 },
        blocks: [{ x: 350, y: 215, w: 34, h: 155 }],
        pads: []
      },
      {
        name: "Level 3: Trampoline Bounce!",
        launcher: { x: 85, y: 290 },
        goal: { x: 650, y: 120, r: 25 },
        blocks: [{ x: 280, y: 0, w: 34, h: 195 }],
        pads: [{ x: 370, y: 342, w: 135, h: 18 }]
      },
      {
        name: "Level 4: Twin Towers",
        launcher: { x: 85, y: 315 },
        goal: { x: 660, y: 255, r: 24 },
        blocks: [
          { x: 260, y: 225, w: 30, h: 145 },
          { x: 470, y: 190, w: 30, h: 180 }
        ],
        pads: [{ x: 335, y: 344, w: 100, h: 16 }]
      },
      {
        name: "Level 5: Sky Portal",
        launcher: { x: 85, y: 325 },
        goal: { x: 645, y: 95, r: 24 },
        blocks: [
          { x: 490, y: 175, w: 130, h: 24 }
        ],
        pads: [{ x: 290, y: 342, w: 140, h: 18 }]
      },
      {
        name: "Level 6: Lab Master Trickshot",
        launcher: { x: 85, y: 315 },
        goal: { x: 670, y: 290, r: 23 },
        blocks: [
          { x: 250, y: 185, w: 28, h: 185 },
          { x: 440, y: 0, w: 28, h: 215 }
        ],
        pads: [
          { x: 310, y: 344, w: 105, h: 16 },
          { x: 505, y: 344, w: 95, h: 16 }
        ]
      }
    ];

    let levelIdx = 0;
    let angleDeg = 46;
    let power = 13.5;
    let marble = null;
    let trail = [];
    let shots = 0;
    let wonLevel = false;
    let rafId = null;

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <strong id="phys-level-label" style="font-size:1.05rem;color:var(--ink);"></strong>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="badge badge-physics" id="phys-shots-badge">Shots: 0</span>
          <button id="phys-prev-btn" class="btn btn-white btn-sm">◀ Prev</button>
          <button id="phys-next-btn" class="btn btn-white btn-sm">Next ▶</button>
        </div>
      </div>
      <canvas id="phys-canvas" class="game-canvas" width="760" height="380" style="background:#1c254b;"></canvas>
      <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:14px;background:#fff;padding:14px 18px;border-radius:16px;border:2px solid #d3e9ff;">
        <label style="flex:1;min-width:170px;font-weight:800;font-size:.9rem;">
          🎯 Launch Angle: <span id="phys-ang-val">46°</span>
          <input id="phys-ang-slider" type="range" min="10" max="82" value="46" style="width:100%;accent-color:var(--violet);">
        </label>
        <label style="flex:1;min-width:170px;font-weight:800;font-size:.9rem;">
          ⚡ Launch Power: <span id="phys-pow-val">13.5</span>
          <input id="phys-pow-slider" type="range" min="7" max="19" step="0.5" value="13.5" style="width:100%;accent-color:var(--coral);">
        </label>
        <button id="phys-launch-btn" class="btn btn-coral">🚀 Launch Marble!</button>
      </div>
    `;

    const canvas = container.querySelector("#phys-canvas");
    const ctx = canvas.getContext("2d");
    const angSlider = container.querySelector("#phys-ang-slider");
    const powSlider = container.querySelector("#phys-pow-slider");
    const angVal = container.querySelector("#phys-ang-val");
    const powVal = container.querySelector("#phys-pow-val");
    const levelLabel = container.querySelector("#phys-level-label");
    const shotsBadge = container.querySelector("#phys-shots-badge");

    function setLevel(idx) {
      levelIdx = (idx + LEVELS.length) % LEVELS.length;
      marble = null;
      trail = [];
      wonLevel = false;
      shots = 0;
      levelLabel.textContent = `🚀 ${LEVELS[levelIdx].name} (${levelIdx + 1}/${LEVELS.length})`;
      shotsBadge.textContent = `Shots: 0`;
    }

    function launch() {
      const lv = LEVELS[levelIdx];
      const rad = (angleDeg * Math.PI) / 180;
      marble = {
        x: lv.launcher.x,
        y: lv.launcher.y,
        vx: Math.cos(rad) * power,
        vy: -Math.sin(rad) * power,
        r: 12
      };
      trail = [];
      wonLevel = false;
      shots++;
      shotsBadge.textContent = `Shots: ${shots}`;
      window.KWL.playTone("boing");
    }

    angSlider.addEventListener("input", () => {
      angleDeg = Number(angSlider.value);
      angVal.textContent = `${angleDeg}°`;
    });
    powSlider.addEventListener("input", () => {
      power = Number(powSlider.value);
      powVal.textContent = power.toFixed(1);
    });
    container.querySelector("#phys-launch-btn").addEventListener("click", launch);
    container.querySelector("#phys-prev-btn").addEventListener("click", () => setLevel(levelIdx - 1));
    container.querySelector("#phys-next-btn").addEventListener("click", () => setLevel(levelIdx + 1));

    // Direct canvas click-to-aim convenience
    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
      const lv = LEVELS[levelIdx];
      const dx = Math.max(10, px - lv.launcher.x);
      const dy = Math.max(10, lv.launcher.y - py);
      angleDeg = Math.max(10, Math.min(82, Math.round((Math.atan2(dy, dx) * 180) / Math.PI)));
      const dist = Math.hypot(dx, dy);
      power = Math.max(7, Math.min(19, Math.round((dist / 16) * 2) / 2));
      angSlider.value = angleDeg;
      powSlider.value = power;
      angVal.textContent = `${angleDeg}°`;
      powVal.textContent = power.toFixed(1);
      window.KWL.playTone("pop");
    });

    function stepPhysics() {
      if (!marble || wonLevel) return;
      const lv = LEVELS[levelIdx];
      const G = 0.34;

      marble.vy += G;
      marble.x += marble.vx;
      marble.y += marble.vy;

      trail.push({ x: marble.x, y: marble.y });
      if (trail.length > 48) trail.shift();

      // Floor / walls
      if (marble.y + marble.r > 362) {
        marble.y = 362 - marble.r;
        marble.vy = -marble.vy * 0.62;
        marble.vx *= 0.88;
        if (Math.abs(marble.vy) < 1.2) marble.vy = 0;
      }
      if (marble.x - marble.r < 0 || marble.x + marble.r > canvas.width) {
        marble.vx = -marble.vx * 0.7;
        marble.x = Math.max(marble.r, Math.min(canvas.width - marble.r, marble.x));
      }

      // Trampoline pads (extra bouncy!)
      lv.pads.forEach((pad) => {
        if (
          marble.x + marble.r > pad.x &&
          marble.x - marble.r < pad.x + pad.w &&
          marble.y + marble.r >= pad.y &&
          marble.y - marble.r <= pad.y + pad.h &&
          marble.vy > 0
        ) {
          marble.y = pad.y - marble.r;
          marble.vy = -Math.max(11.8, Math.abs(marble.vy) * 1.15);
          window.KWL.playTone("boing");
        }
      });

      // Solid obstacle blocks
      lv.blocks.forEach((b) => {
        const nearestX = Math.max(b.x, Math.min(marble.x, b.x + b.w));
        const nearestY = Math.max(b.y, Math.min(marble.y, b.y + b.h));
        const dx = marble.x - nearestX;
        const dy = marble.y - nearestY;
        const dist = Math.hypot(dx, dy);
        if (dist < marble.r) {
          if (Math.abs(dx) > Math.abs(dy)) {
            marble.vx = -marble.vx * 0.72;
            marble.x = dx > 0 ? b.x + b.w + marble.r : b.x - marble.r;
          } else {
            marble.vy = -marble.vy * 0.72;
            marble.y = dy > 0 ? b.y + b.h + marble.r : b.y - marble.r;
          }
          window.KWL.playTone("pop");
        }
      });

      // Goal check
      const gd = Math.hypot(marble.x - lv.goal.x, marble.y - lv.goal.y);
      if (gd < marble.r + lv.goal.r) {
        wonLevel = true;
        window.KWL.burstConfetti();
        window.KWL.addStars(6, `Cleared ${lv.name}!`);
        setTimeout(() => {
          if (levelIdx < LEVELS.length - 1) {
            setLevel(levelIdx + 1);
          }
        }, 1600);
      }
    }

    function draw() {
      stepPhysics();
      const lv = LEVELS[levelIdx];
      const t = performance.now() / 500;

      // Sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, "#1d2547");
      grad.addColorStop(1, "#32437d");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars in sky
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        ctx.arc((i * 97) % 740, (i * 53) % 240, (i % 2) + 1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground strip
      ctx.fillStyle = "#3ccf9f";
      ctx.fillRect(0, 362, canvas.width, 18);

      // Dotted trajectory preview
      const rad = (angleDeg * Math.PI) / 180;
      let px = lv.launcher.x;
      let py = lv.launcher.y;
      let pvx = Math.cos(rad) * power;
      let pvy = -Math.sin(rad) * power;
      ctx.fillStyle = "rgba(255,201,60,0.65)";
      for (let step = 0; step < 26; step++) {
        pvy += 0.34;
        px += pvx;
        py += pvy;
        if (step % 2 === 0 && py < 360) {
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Blocks
      lv.blocks.forEach((b) => {
        ctx.fillStyle = "#ff9f5a";
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 8);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Trampoline pads
      lv.pads.forEach((pad) => {
        ctx.fillStyle = "#3ccf9f";
        ctx.beginPath();
        ctx.roundRect(pad.x, pad.y, pad.w, pad.h, 9);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("BOUNCE!", pad.x + pad.w / 2, pad.y + 13);
      });

      // Goal Star Portal
      ctx.save();
      ctx.translate(lv.goal.x, lv.goal.y);
      ctx.rotate(t);
      ctx.strokeStyle = "#ffc93c";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, lv.goal.r + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "rgba(255,201,60,0.22)";
      ctx.beginPath();
      ctx.arc(lv.goal.x, lv.goal.y, lv.goal.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "26px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⭐", lv.goal.x, lv.goal.y + 1);

      // Cannon / Launcher
      ctx.save();
      ctx.translate(lv.launcher.x, lv.launcher.y);
      ctx.rotate(-rad);
      ctx.fillStyle = "#7b5cff";
      ctx.beginPath();
      ctx.roundRect(-8, -12, 46, 24, 10);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "#ffc93c";
      ctx.beginPath();
      ctx.arc(lv.launcher.x, lv.launcher.y, 16, 0, Math.PI * 2);
      ctx.fill();

      // Marble Trail
      trail.forEach((pt, idx) => {
        ctx.fillStyle = `rgba(255,107,107,${(idx / trail.length) * 0.55})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Active Marble
      if (marble) {
        ctx.fillStyle = "#ff6b6b";
        ctx.beginPath();
        ctx.arc(marble.x, marble.y, marble.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.beginPath();
        ctx.arc(marble.x - 4, marble.y - 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Win Banner
      if (wonLevel) {
        ctx.fillStyle = "rgba(29,37,71,0.78)";
        ctx.beginPath();
        ctx.roundRect(210, 145, 340, 82, 20);
        ctx.fill();
        ctx.fillStyle = "#ffc93c";
        ctx.font = "bold 24px 'Fredoka', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🎉 Bullseye! Portal Hit!", 380, 180);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px 'Nunito', sans-serif";
        ctx.fillText("Loading next gravity challenge...", 380, 208);
      }

      rafId = requestAnimationFrame(draw);
    }

    setLevel(0);
    draw();

    return {
      unmount() {
        cancelAnimationFrame(rafId);
      }
    };
  }
};
