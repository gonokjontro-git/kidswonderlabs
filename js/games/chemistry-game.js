/* ==========================================================================
   Chemistry HTML5 Game: Potion Lab Mixer
   Mix safe kitchen ingredients on an animated bubbling HTML5 Canvas!
   ========================================================================== */

window.KWL_GAME_CHEMISTRY = {
  mount(container) {
    const INGREDIENTS = [
      { id: "soda",    name: "Baking Soda",   emoji: "🧂", color: "#f5f7ff" },
      { id: "vinegar", name: "Vinegar",       emoji: "🍶", color: "#fff1c9" },
      { id: "cabbage", name: "Cabbage Juice", emoji: "🟣", color: "#8d5cff" },
      { id: "lemon",   name: "Lemon Juice",   emoji: "🍋", color: "#ffe259" },
      { id: "soap",    name: "Dish Soap",     emoji: "🫧", color: "#4de3b2" },
      { id: "sugar",   name: "Sugar Crystals",emoji: "✨", color: "#ff9de2" }
    ];

    const RECIPES = [
      {
        id: "volcano",
        needs: ["soda", "vinegar"],
        title: "Fizzing Rainbow Volcano!",
        color: "#ff6b6b",
        effect: "foam",
        ph: "Neutralizing Fizz (CO₂ Gas!)",
        fact: "Baking soda (base) + vinegar (acid) releases thousands of carbon dioxide bubbles!"
      },
      {
        id: "elephant",
        needs: ["soda", "vinegar", "soap"],
        title: "Mega Bubble Volcano Foam!",
        color: "#3ccf9f",
        effect: "megafoam",
        ph: "Super Foamy Reaction!",
        fact: "Dish soap traps the carbon dioxide gas inside giant shimmering foam bubbles!"
      },
      {
        id: "pinkph",
        needs: ["cabbage", "lemon"],
        title: "Magic Pink Acid Potion!",
        color: "#ff4f9a",
        effect: "sparkle",
        ph: "Acidic (pH ~3) — Bright Pink!",
        fact: "Red cabbage pigment detects citric acid in lemon juice and turns dazzling pink!"
      },
      {
        id: "tealph",
        needs: ["cabbage", "soda"],
        title: "Ocean Teal Base Potion!",
        color: "#22c7b8",
        effect: "sparkle",
        ph: "Basic (pH ~9) — Cool Teal!",
        fact: "Baking soda is a gentle base, turning purple cabbage water into ocean teal!"
      },
      {
        id: "lemonfizz",
        needs: ["lemon", "soda"],
        title: "Citrus Lemonade Fizz!",
        color: "#ffc93c",
        effect: "foam",
        ph: "Zesty Citrus Reaction!",
        fact: "Citric acid in lemons reacts with baking soda just like vinegar—with a sunny scent!"
      },
      {
        id: "crystal",
        needs: ["sugar", "soap"],
        title: "Shimmering Bubble Crystals!",
        color: "#9a7bff",
        effect: "rainbow",
        ph: "Surface Tension Sparkle!",
        fact: "Sugar thickens soap film so bubbles last way longer and shimmer with rainbow light!"
      }
    ];

    let inBeaker = [];
    let discovered = new Set();
    let liquidColor = "#d9ecff";
    let targetColor = "#d9ecff";
    let activeEffect = "idle";
    let effectTimer = 0;
    let particles = [];
    let rafId = null;

    container.innerHTML = `
      <div style="display:grid;grid-template-columns:1.15fr .85fr;gap:18px;align-items:start;" class="chem-layout">
        <div>
          <canvas id="chem-canvas" class="game-canvas" width="560" height="360" style="background:#f4f9ff;border:2px solid #d3e9ff;"></canvas>
          <div id="chem-result-banner" style="margin-top:12px;padding:14px 16px;border-radius:16px;background:#fff;border:2px solid #d3e9ff;min-height:76px;">
            <strong id="chem-result-title" style="color:var(--violet);font-size:1.05rem;">🧪 Ready to Experiment!</strong>
            <p id="chem-result-text" style="color:var(--ink-soft);font-size:.93rem;margin-top:4px;">Pick 2 or 3 flasks on the right, then click <b>Mix &amp; React!</b></p>
          </div>
        </div>
        <div style="background:#fff;border-radius:18px;padding:16px;border:2px solid #d3e9ff;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4 style="margin:0;">Lab Shelf</h4>
            <span class="badge badge-chemistry" id="chem-disc-count">0 / ${RECIPES.length} Discovered</span>
          </div>
          <div id="chem-shelf" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button id="chem-mix-btn" class="btn btn-coral btn-sm" style="flex:1;">✨ Mix &amp; React!</button>
            <button id="chem-clear-btn" class="btn btn-white btn-sm">🚿 Rinse</button>
          </div>
          <div style="border-top:2px dashed #e5eefc;padding-top:12px;">
            <strong style="font-size:.88rem;color:var(--ink-muted);">DISCOVERY NOTEBOOK</strong>
            <div id="chem-notebook" style="display:grid;gap:6px;margin-top:8px;font-size:.85rem;"></div>
          </div>
        </div>
      </div>
      <style>
        @media(max-width:780px){.chem-layout{grid-template-columns:1fr !important;}}
      </style>
    `;

    const canvas = container.querySelector("#chem-canvas");
    const ctx = canvas.getContext("2d");
    const shelfEl = container.querySelector("#chem-shelf");
    const notebookEl = container.querySelector("#chem-notebook");
    const discCountEl = container.querySelector("#chem-disc-count");
    const titleEl = container.querySelector("#chem-result-title");
    const textEl = container.querySelector("#chem-result-text");

    function renderShelf() {
      shelfEl.innerHTML = INGREDIENTS.map((ing) => {
        const selected = inBeaker.includes(ing.id);
        return `
          <button data-ing="${ing.id}" style="
            display:flex;align-items:center;gap:8px;padding:10px;border-radius:14px;
            border:2px solid ${selected ? "var(--violet)" : "#d8e7fb"};
            background:${selected ? "var(--pastel-lavender)" : "#f8fbff"};
            font-weight:800;font-size:.86rem;text-align:left;transition:transform .1s;
          ">
            <span style="font-size:1.3rem;">${ing.emoji}</span>
            <span>${ing.name}</span>
          </button>
        `;
      }).join("");

      shelfEl.querySelectorAll("[data-ing]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.ing;
          if (inBeaker.includes(id)) {
            inBeaker = inBeaker.filter((x) => x !== id);
          } else {
            if (inBeaker.length >= 3) {
              window.KWL.showToast("Beaker holds up to 3 ingredients! Rinse or Mix.");
              return;
            }
            inBeaker.push(id);
            spawnDrops(INGREDIENTS.find((i) => i.id === id).color);
            window.KWL.playTone("pop");
          }
          renderShelf();
        });
      });
    }

    function renderNotebook() {
      discCountEl.textContent = `${discovered.size} / ${RECIPES.length} Discovered`;
      notebookEl.innerHTML = RECIPES.map((r) => {
        const found = discovered.has(r.id);
        return `
          <div style="padding:7px 10px;border-radius:10px;background:${
            found ? "#e8fbf4" : "#f5f7fc"
          };color:${found ? "#126b4e" : "#8b95b2"};font-weight:700;">
            ${found ? "✅ " + r.title : "❓ Mystery Reaction (" + r.needs.length + " ingredients)"}
          </div>
        `;
      }).join("");
    }

    function spawnDrops(color) {
      for (let i = 0; i < 12; i++) {
        particles.push({
          x: 280 + (Math.random() - 0.5) * 40,
          y: 70 + Math.random() * 20,
          vx: (Math.random() - 0.5) * 1.5,
          vy: 3 + Math.random() * 3,
          r: 4 + Math.random() * 4,
          color,
          life: 45,
          kind: "drop"
        });
      }
    }

    function spawnReactionParticles(effect, color) {
      const count = effect === "megafoam" ? 65 : 38;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: 280 + (Math.random() - 0.5) * 110,
          y: 230 + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * (effect === "megafoam" ? 5 : 3),
          vy: -2 - Math.random() * (effect === "megafoam" ? 6.5 : 4.2),
          r: effect === "sparkle" ? 5 : 6 + Math.random() * 11,
          color: effect === "rainbow"
            ? ["#ff6b6b", "#ffc93c", "#3ccf9f", "#7b5cff", "#4d96ff"][i % 5]
            : color,
          life: 70 + Math.random() * 40,
          kind: effect
        });
      }
    }

    function mixNow() {
      if (inBeaker.length < 2) {
        window.KWL.showToast("Add at least 2 ingredients to the beaker first!");
        window.KWL.playTone("oops");
        return;
      }

      // Exact match check (check 3-ingredient recipes before 2-ingredient)
      const sorted = [...inBeaker].sort();
      let match = RECIPES.find(
        (r) => r.needs.length === sorted.length && [...r.needs].sort().every((v, idx) => v === sorted[idx])
      );
      if (!match) {
        // Fallback subset match for 3 ingredients containing a known 2-ingredient recipe
        match = RECIPES.find((r) => r.needs.every((n) => sorted.includes(n)));
      }

      if (match) {
        targetColor = match.color;
        activeEffect = match.effect;
        effectTimer = 140;
        spawnReactionParticles(match.effect, match.color);
        titleEl.textContent = `🎉 ${match.title} — ${match.ph}`;
        textEl.textContent = match.fact;

        if (!discovered.has(match.id)) {
          discovered.add(match.id);
          renderNotebook();
          window.KWL.addStars(5, `Discovered ${match.title}`);
          if (discovered.size === RECIPES.length) {
            window.KWL.burstConfetti();
            window.KWL.showToast("🏆 Amazing Chemist! You discovered ALL 6 reactions!");
          }
        } else {
          window.KWL.playTone("success");
        }
      } else {
        targetColor = "#9bb8ff";
        activeEffect = "gentle";
        effectTimer = 60;
        spawnReactionParticles("sparkle", "#a7c5ff");
        titleEl.textContent = "🌀 Gentle Swirl Mixture!";
        textEl.textContent =
          "These ingredients mixed smoothly without fizzing! Try combining an acid (Vinegar or Lemon) with Baking Soda, or test Cabbage Juice!";
        window.KWL.playTone("boing");
      }
    }

    container.querySelector("#chem-mix-btn").addEventListener("click", mixNow);
    container.querySelector("#chem-clear-btn").addEventListener("click", () => {
      inBeaker = [];
      targetColor = "#d9ecff";
      liquidColor = "#d9ecff";
      activeEffect = "idle";
      particles = [];
      titleEl.textContent = "🚿 Sparkling Clean Beaker!";
      textEl.textContent = "Pick 2 or 3 ingredients to start your next chemistry experiment.";
      renderShelf();
      window.KWL.playTone("pop");
    });

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Lab bench background
      ctx.fillStyle = "#eef6ff";
      ctx.fillRect(0, 0, canvas.width, 285);
      ctx.fillStyle = "#d9e9ff";
      ctx.fillRect(0, 285, canvas.width, 75);

      // Soft decorative bubbles in background
      ctx.fillStyle = "rgba(123,92,255,0.06)";
      ctx.beginPath(); ctx.arc(90, 80, 44, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(470, 95, 56, 0, Math.PI * 2); ctx.fill();

      // Beaker liquid level
      const level = Math.min(130, 32 + inBeaker.length * 32);
      liquidColor = targetColor;

      // Liquid inside beaker
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(195, 130, 170, 170, [8, 8, 28, 28]);
      ctx.clip();

      const liquidTop = 300 - level;
      ctx.fillStyle = inBeaker.length ? liquidColor : "#e3f0ff";
      ctx.fillRect(195, liquidTop, 170, level + 10);

      // Animated surface wave
      const t = performance.now() / 320;
      ctx.beginPath();
      ctx.moveTo(195, liquidTop);
      for (let x = 195; x <= 365; x += 10) {
        ctx.lineTo(x, liquidTop + Math.sin(x * 0.05 + t) * 4);
      }
      ctx.lineTo(365, 310);
      ctx.lineTo(195, 310);
      ctx.closePath();
      ctx.fillStyle = inBeaker.length ? liquidColor : "#d4e8ff";
      ctx.fill();
      ctx.restore();

      // Particles (drops, foam, sparkles)
      if (effectTimer > 0) {
        effectTimer--;
        if (effectTimer % 5 === 0 && (activeEffect === "foam" || activeEffect === "megafoam")) {
          particles.push({
            x: 280 + (Math.random() - 0.5) * 115,
            y: 230,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -2.4 - Math.random() * 2.8,
            r: 7 + Math.random() * 9,
            color: targetColor,
            life: 65,
            kind: activeEffect
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === "drop") p.vy += 0.25;
        p.life--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 35));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.75)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        if (p.life <= 0) particles.splice(i, 1);
      }

      // Glass Beaker Outline & Markings
      ctx.strokeStyle = "#1d2547";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(195, 130, 170, 170, [8, 8, 28, 28]);
      ctx.stroke();

      // Rim
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1d2547";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(184, 118, 192, 16, 8);
      ctx.fill();
      ctx.stroke();

      // Graduation ticks
      ctx.strokeStyle = "rgba(29,37,71,0.35)";
      ctx.lineWidth = 2;
      [170, 205, 240, 275].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(205, y);
        ctx.lineTo(222, y);
        ctx.stroke();
      });

      // Selected ingredient chips floating above beaker
      ctx.font = "bold 14px 'Nunito', sans-serif";
      ctx.textAlign = "center";
      if (inBeaker.length === 0) {
        ctx.fillStyle = "#6c7698";
        ctx.fillText("Select 2–3 flasks to pour into the beaker!", 280, 44);
      } else {
        const label = inBeaker
          .map((id) => {
            const o = INGREDIENTS.find((i) => i.id === id);
            return `${o.emoji} ${o.name}`;
          })
          .join("  +  ");
        ctx.fillStyle = "#1d2547";
        ctx.fillText(label, 280, 44);
      }

      rafId = requestAnimationFrame(draw);
    }

    renderShelf();
    renderNotebook();
    draw();

    return {
      unmount() {
        cancelAnimationFrame(rafId);
      }
    };
  }
};
