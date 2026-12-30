/* ==========================================================================
   Biology HTML5 Game: Garden Ecosystem Builder
   Grow seeds through Photosynthesis stages + Bees & Ladybugs!
   ========================================================================== */

window.KWL_GAME_BIOLOGY = {
  mount(container) {
    const TOOLS = [
      { id: "seed",    label: "🌱 Plant Seed",     hint: "Click an empty soil patch to plant a flower seed." },
      { id: "water",   label: "💧 Rain Cloud",     hint: "Water growing plants to boost hydration!" },
      { id: "sun",     label: "☀️ Sunbeam",        hint: "Give sunlight for photosynthesis energy!" },
      { id: "ladybug", label: "🐞 Ladybug",        hint: "Send a friendly ladybug to eat hungry aphids!" },
      { id: "bee",     label: "🐝 Pollinator Bee", hint: "Pollinate blooming flowers to harvest Wonder Seeds!" }
    ];

    const FLOWER_COLORS = ["#ff6b6b", "#ffc93c", "#7b5cff", "#e85aad", "#4d96ff"];
    let selectedTool = "seed";
    let harvested = 0;
    let tipText = "Select 🌱 Plant Seed and click any cozy soil mound below!";

    const plots = Array.from({ length: 5 }, (_, i) => ({
      x: 110 + i * 135,
      y: 295,
      stage: 0, // 0 empty, 1 seed, 2 sprout, 3 bud, 4 bloom
      water: 0,
      sun: 0,
      aphids: false,
      pollinated: false,
      color: FLOWER_COLORS[i]
    }));

    let critters = []; // floating animated bees, ladybugs, raindrops, sunbeams
    let tickCounter = 0;
    let rafId = null;

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <div id="bio-tools" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
        <span class="badge badge-biology" id="bio-harvest-badge">🌻 Pollinated Blooms: 0</span>
      </div>
      <canvas id="bio-canvas" class="game-canvas" width="760" height="360" style="background:#dff4ff;"></canvas>
      <div id="bio-tip" style="margin-top:10px;padding:12px 16px;background:#fff;border-radius:14px;border:2px solid #d3e9ff;font-weight:700;color:var(--ink-soft);">
        💡 ${tipText}
      </div>
    `;

    const canvas = container.querySelector("#bio-canvas");
    const ctx = canvas.getContext("2d");
    const toolsEl = container.querySelector("#bio-tools");
    const badgeEl = container.querySelector("#bio-harvest-badge");
    const tipEl = container.querySelector("#bio-tip");

    function setTip(msg) {
      tipText = msg;
      tipEl.textContent = `💡 ${msg}`;
    }

    function renderTools() {
      toolsEl.innerHTML = TOOLS.map(
        (t) => `
          <button data-tool="${t.id}" class="filter-pill ${selectedTool === t.id ? "active" : ""}" style="padding:8px 14px;font-size:.88rem;">
            ${t.label}
          </button>
        `
      ).join("");
      toolsEl.querySelectorAll("[data-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedTool = btn.dataset.tool;
          const info = TOOLS.find((t) => t.id === selectedTool);
          setTip(info.hint);
          renderTools();
          window.KWL.playTone("pop");
        });
      });
    }

    function spawnEffect(x, y, emoji) {
      for (let i = 0; i < 4; i++) {
        critters.push({
          x: x + (Math.random() - 0.5) * 40,
          y: y - 40 - Math.random() * 25,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -0.6 - Math.random() * 0.8,
          emoji,
          life: 65
        });
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * canvas.height;

      // Find nearest plot
      let bestPlot = null;
      let bestDist = 72;
      plots.forEach((p) => {
        const d = Math.hypot(mx - p.x, my - (p.y - 35));
        if (d < bestDist) {
          bestDist = d;
          bestPlot = p;
        }
      });
      if (!bestPlot) return;

      if (selectedTool === "seed") {
        if (bestPlot.stage === 0) {
          bestPlot.stage = 1;
          bestPlot.water = 35;
          bestPlot.sun = 35;
          bestPlot.pollinated = false;
          spawnEffect(bestPlot.x, bestPlot.y, "🌱");
          setTip("Seed planted! Now give it 💧 Rain and ☀️ Sunbeam to start photosynthesis!");
          window.KWL.playTone("pop");
        } else {
          setTip("Something is already growing in this plot! Try watering or giving it sunshine.");
        }
      } else if (selectedTool === "water") {
        if (bestPlot.stage === 0) {
          setTip("Plant a 🌱 Seed here first before watering!");
          return;
        }
        bestPlot.water = Math.min(100, bestPlot.water + 40);
        spawnEffect(bestPlot.x, bestPlot.y - 20, "💧");
        checkGrowth(bestPlot);
        window.KWL.playTone("pop");
      } else if (selectedTool === "sun") {
        if (bestPlot.stage === 0) {
          setTip("Plant a 🌱 Seed here first so leaves can soak up sunshine!");
          return;
        }
        bestPlot.sun = Math.min(100, bestPlot.sun + 40);
        spawnEffect(bestPlot.x, bestPlot.y - 30, "☀️");
        checkGrowth(bestPlot);
        window.KWL.playTone("pop");
      } else if (selectedTool === "ladybug") {
        if (bestPlot.aphids) {
          bestPlot.aphids = false;
          spawnEffect(bestPlot.x, bestPlot.y - 30, "🐞");
          setTip("Yay! Friendly ladybugs protected your plant naturally—no harsh sprays needed!");
          window.KWL.addStars(2, "Saved a plant with Ladybugs!");
        } else {
          spawnEffect(bestPlot.x, bestPlot.y - 30, "🐞");
          setTip("This plant has no aphids right now—your ladybug did a friendly safety patrol!");
        }
      } else if (selectedTool === "bee") {
        if (bestPlot.stage === 4 && !bestPlot.pollinated) {
          bestPlot.pollinated = true;
          harvested++;
          badgeEl.textContent = `🌻 Pollinated Blooms: ${harvested}`;
          spawnEffect(bestPlot.x, bestPlot.y - 70, "🐝");
          setTip("Bzzzz! Pollination complete! This flower can now grow brand-new seeds!");
          window.KWL.addStars(4, "Pollinated a blooming flower!");
          if (harvested % 3 === 0) window.KWL.burstConfetti();
        } else if (bestPlot.stage < 4) {
          setTip("Bees love open flowers! Grow this plant to Stage 4 (Full Bloom) first.");
          window.KWL.playTone("oops");
        } else {
          setTip("Already pollinated! Plant & bloom another plot!");
        }
      }
    });

    function checkGrowth(plot) {
      if (plot.aphids) {
        setTip("Oh no! Tiny purple aphids are nibbling this plant! Use 🐞 Ladybug to help!");
        return;
      }
      if (plot.stage > 0 && plot.stage < 4 && plot.water >= 70 && plot.sun >= 70) {
        plot.stage++;
        plot.water = 35;
        plot.sun = 35;
        const stages = ["", "Seed", "Sprout 🌿", "Flower Bud 🌷", "Full Bloom 🌸"];
        setTip(`Hooray! Photosynthesis leveled your plant up to: ${stages[plot.stage]}!`);
        window.KWL.playTone("success");
        if (plot.stage === 4) {
          setTip("🌸 Full Bloom! Select 🐝 Pollinator Bee and tap the flower to complete the cycle!");
        }
      }
    }

    function draw() {
      tickCounter++;
      // Occasional gentle aphid event on growing plants
      if (tickCounter % 320 === 0) {
        const candidates = plots.filter((p) => p.stage >= 2 && p.stage <= 3 && !p.aphids);
        if (candidates.length > 0 && Math.random() < 0.55) {
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          pick.aphids = true;
          setTip("🐛 Aphids spotted on a sprout! Select 🐞 Ladybug to rescue your plant!");
        }
      }

      // Sky & Sun
      const sky = ctx.createLinearGradient(0, 0, 0, 275);
      sky.addColorStop(0, "#cdeaff");
      sky.addColorStop(1, "#eff9ff");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, canvas.width, 275);

      // Smiling Sun
      ctx.fillStyle = "#ffc93c";
      ctx.beginPath();
      ctx.arc(680, 62, 34, 0, Math.PI * 2);
      ctx.fill();

      // Clouds
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      [120, 340, 520].forEach((cx, i) => {
        const shift = ((tickCounter * 0.15 + cx) % 820) - 40;
        ctx.beginPath();
        ctx.arc(shift, 55 + (i % 2) * 20, 22, 0, Math.PI * 2);
        ctx.arc(shift + 22, 48 + (i % 2) * 20, 26, 0, Math.PI * 2);
        ctx.arc(shift + 46, 55 + (i % 2) * 20, 20, 0, Math.PI * 2);
        ctx.fill();
      });

      // Rolling hill & soil ground
      ctx.fillStyle = "#7be0a7";
      ctx.fillRect(0, 255, canvas.width, 105);
      ctx.fillStyle = "#a3704d";
      ctx.fillRect(0, 290, canvas.width, 70);

      // Draw each plot
      plots.forEach((p) => {
        // Soil mound
        ctx.fillStyle = "#7b4f32";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 46, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Plant stages
        if (p.stage === 0) {
          ctx.fillStyle = "rgba(255,255,255,0.75)";
          ctx.font = "bold 12px 'Nunito', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Tap to plant", p.x, p.y + 4);
        } else if (p.stage === 1) {
          ctx.fillStyle = "#f2c879";
          ctx.beginPath();
          ctx.ellipse(p.x, p.y - 4, 8, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.stage >= 2) {
          const stemH = p.stage === 2 ? 42 : p.stage === 3 ? 76 : 108;
          ctx.strokeStyle = "#26a96c";
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 4);
          ctx.lineTo(p.x, p.y - stemH);
          ctx.stroke();

          // Leaves
          ctx.fillStyle = "#3ccf9f";
          ctx.beginPath();
          ctx.ellipse(p.x - 16, p.y - stemH * 0.5, 16, 8, -0.4, 0, Math.PI * 2);
          ctx.ellipse(p.x + 16, p.y - stemH * 0.5, 16, 8, 0.4, 0, Math.PI * 2);
          ctx.fill();

          if (p.stage === 3) {
            // Bud
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y - stemH - 6, 12, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.stage === 4) {
            // Full Flower
            const fy = p.y - stemH - 8;
            ctx.fillStyle = p.color;
            for (let a = 0; a < 6; a++) {
              const ang = (a * Math.PI) / 3 + tickCounter * 0.008;
              ctx.beginPath();
              ctx.arc(p.x + Math.cos(ang) * 16, fy + Math.sin(ang) * 16, 12, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = "#ffc93c";
            ctx.beginPath();
            ctx.arc(p.x, fy, 11, 0, Math.PI * 2);
            ctx.fill();
            if (p.pollinated) {
              ctx.font = "18px sans-serif";
              ctx.textAlign = "center";
              ctx.fillText("✨", p.x + 26, fy - 18);
            }
          }
        }

        // Aphids indicator
        if (p.aphids) {
          ctx.fillStyle = "#6c2bd9";
          for (let k = 0; k < 4; k++) {
            ctx.beginPath();
            ctx.arc(p.x - 8 + k * 5, p.y - 35 + Math.sin(tickCounter * 0.1 + k) * 4, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Mini Water & Sun bars below mound
        if (p.stage > 0 && p.stage < 4) {
          // Water bar
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          ctx.fillRect(p.x - 36, p.y + 22, 72, 7);
          ctx.fillStyle = "#4d96ff";
          ctx.fillRect(p.x - 36, p.y + 22, (72 * p.water) / 100, 7);

          // Sun bar
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          ctx.fillRect(p.x - 36, p.y + 33, 72, 7);
          ctx.fillStyle = "#ffc93c";
          ctx.fillRect(p.x - 36, p.y + 33, (72 * p.sun) / 100, 7);
        }
      });

      // Floating animated critters & droplets
      for (let i = critters.length - 1; i >= 0; i--) {
        const c = critters[i];
        c.x += c.vx;
        c.y += c.vy;
        c.life--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.life / 45);
        ctx.font = "22px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(c.emoji, c.x, c.y);
        ctx.restore();
        if (c.life <= 0) critters.splice(i, 1);
      }

      rafId = requestAnimationFrame(draw);
    }

    renderTools();
    draw();

    return {
      unmount() {
        cancelAnimationFrame(rafId);
      }
    };
  }
};
