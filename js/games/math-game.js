/* ==========================================================================
   Math HTML5 Game: Number Rocket Blast
   Space arcade math game for Pre-K, Grades 1-2, and Grades 3-4!
   ========================================================================== */

window.KWL_GAME_MATH = {
  mount(container) {
    let mode = "easy"; // easy (Pre-K), medium (G1-2), hard (G3-4)
    let score = 0;
    let streak = 0;
    let rocketY = 185;
    let targetRocketY = 185;
    let laser = null;
    let stars = Array.from({ length: 45 }, () => ({
      x: Math.random() * 760,
      y: Math.random() * 360,
      s: 1 + Math.random() * 2.2,
      sp: 0.7 + Math.random() * 2
    }));
    let bursts = [];
    let problem = null;
    let asteroids = [];
    let feedback = "Click or tap the asteroid with the right answer—or press 1, 2, or 3!";
    let rafId = null;

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <div id="math-modes" style="display:flex;gap:8px;flex-wrap:wrap;">
          <button data-mode="easy" class="filter-pill active" style="padding:7px 14px;font-size:.86rem;">🌟 Explorer (Pre-K)</button>
          <button data-mode="medium" class="filter-pill" style="padding:7px 14px;font-size:.86rem;">🚀 Junior (Grades 1–2)</button>
          <button data-mode="hard" class="filter-pill" style="padding:7px 14px;font-size:.86rem;">🪐 Star Pilot (Grades 3–4)</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="badge badge-math" id="math-score-badge">Score: 0</span>
          <span class="badge badge-coding" id="math-streak-badge">🔥 Streak: 0</span>
        </div>
      </div>
      <canvas id="math-canvas" class="game-canvas" width="760" height="360" style="background:#171d3d;"></canvas>
      <div id="math-feedback" style="margin-top:10px;padding:12px 16px;background:#fff;border-radius:14px;border:2px solid #d3e9ff;font-weight:800;color:var(--ink-soft);">
        🚀 ${feedback}
      </div>
    `;

    const canvas = container.querySelector("#math-canvas");
    const ctx = canvas.getContext("2d");
    const scoreBadge = container.querySelector("#math-score-badge");
    const streakBadge = container.querySelector("#math-streak-badge");
    const feedbackEl = container.querySelector("#math-feedback");

    function rand(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function nextProblem() {
      let q = "";
      let ans = 0;

      if (mode === "easy") {
        const a = rand(1, 5);
        const b = rand(1, 5);
        q = `${a} + ${b} = ?`;
        ans = a + b;
      } else if (mode === "medium") {
        if (Math.random() < 0.55) {
          const a = rand(4, 18);
          const b = rand(2, 12);
          q = `${a} + ${b} = ?`;
          ans = a + b;
        } else {
          const a = rand(8, 20);
          const b = rand(2, a - 1);
          q = `${a} − ${b} = ?`;
          ans = a - b;
        }
      } else {
        if (Math.random() < 0.65) {
          const a = rand(2, 9);
          const b = rand(2, 9);
          q = `${a} × ${b} = ?`;
          ans = a * b;
        } else {
          const b = rand(2, 8);
          const ansVal = rand(2, 9);
          q = `${b * ansVal} ÷ ${b} = ?`;
          ans = ansVal;
        }
      }

      const choices = new Set([ans]);
      while (choices.size < 3) {
        const delta = rand(-4, 4);
        const wrong = Math.max(0, ans + (delta === 0 ? 2 : delta));
        choices.add(wrong);
      }
      const shuffled = Array.from(choices).sort(() => Math.random() - 0.5);
      const colors = ["#ff6b6b", "#3ccf9f", "#ffc93c"];
      asteroids = shuffled.map((val, idx) => ({
        val,
        x: 565 + (idx === 1 ? 45 : 0),
        y: 88 + idx * 96,
        r: 36,
        color: colors[idx],
        key: idx + 1,
        shake: 0
      }));
      problem = { q, ans };
    }

    function chooseAsteroid(idx) {
      const a = asteroids[idx];
      if (!a) return;
      targetRocketY = a.y;
      laser = { x1: 155, y1: a.y, x2: a.x - a.r, y2: a.y, life: 16 };

      if (a.val === problem.ans) {
        score += 10;
        streak++;
        scoreBadge.textContent = `Score: ${score}`;
        streakBadge.textContent = `🔥 Streak: ${streak}`;
        feedbackEl.textContent = `🎉 Awesome! ${problem.q.replace("?", a.val)} — Rocket boost!`;
        for (let i = 0; i < 18; i++) {
          bursts.push({
            x: a.x,
            y: a.y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            color: a.color,
            life: 28
          });
        }
        if (streak % 5 === 0) {
          window.KWL.addStars(5, `${streak} Math Streak!`);
          window.KWL.burstConfetti();
        } else {
          window.KWL.playTone("success");
        }
        nextProblem();
      } else {
        streak = 0;
        streakBadge.textContent = `🔥 Streak: 0`;
        a.shake = 18;
        feedbackEl.textContent = `🛸 Almost! ${a.val} isn't it—try another glowing asteroid!`;
        window.KWL.playTone("oops");
      }
    }

    container.querySelectorAll("#math-modes [data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.mode;
        container.querySelectorAll("#math-modes [data-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        nextProblem();
        window.KWL.playTone("pop");
      });
    });

    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * canvas.height;
      asteroids.forEach((a, idx) => {
        if (Math.hypot(mx - a.x, my - a.y) <= a.r + 14) {
          chooseAsteroid(idx);
        }
      });
    });

    function onKeyDown(e) {
      if (["1", "2", "3"].includes(e.key)) {
        chooseAsteroid(Number(e.key) - 1);
      }
    }
    window.addEventListener("keydown", onKeyDown);

    function draw() {
      // Space background
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#171e42");
      grad.addColorStop(1, "#2b255f");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Moving stars
      ctx.fillStyle = "#ffffff";
      stars.forEach((s) => {
        s.x -= s.sp * (1 + Math.min(streak, 8) * 0.12);
        if (s.x < 0) {
          s.x = canvas.width;
          s.y = Math.random() * canvas.height;
        }
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.s, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Top Question Pill
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.beginPath();
      ctx.roundRect(190, 14, 380, 48, 24);
      ctx.fill();
      ctx.strokeStyle = "#ffc93c";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(problem ? problem.q : "", 380, 39);

      // Smooth rocket movement
      rocketY += (targetRocketY - rocketY) * 0.18;

      // Rocket thruster flame
      const flame = 16 + Math.sin(performance.now() / 45) * 6;
      ctx.fillStyle = "#ffc93c";
      ctx.beginPath();
      ctx.moveTo(85, rocketY - 12);
      ctx.lineTo(85 - flame - 18, rocketY);
      ctx.lineTo(85, rocketY + 12);
      ctx.closePath();
      ctx.fill();

      // Rocket body
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(85, rocketY - 22, 68, 44, [12, 26, 26, 12]);
      ctx.fill();
      ctx.fillStyle = "#ff6b6b";
      ctx.beginPath();
      ctx.moveTo(148, rocketY - 20);
      ctx.lineTo(174, rocketY);
      ctx.lineTo(148, rocketY + 20);
      ctx.closePath();
      ctx.fill();

      // Rocket window
      ctx.fillStyle = "#7b5cff";
      ctx.beginPath();
      ctx.arc(122, rocketY, 11, 0, Math.PI * 2);
      ctx.fill();

      // Laser shot
      if (laser && laser.life > 0) {
        laser.life--;
        ctx.strokeStyle = "#3ccf9f";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(laser.x1, laser.y1);
        ctx.lineTo(laser.x2, laser.y2);
        ctx.stroke();
      }

      // Asteroids
      asteroids.forEach((a) => {
        const sx = a.shake > 0 ? Math.sin(a.shake * 2) * 6 : 0;
        if (a.shake > 0) a.shake--;
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x + sx, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#1d2547";
        ctx.font = "bold 24px 'Fredoka', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(a.val), a.x + sx, a.y);

        // Key hint pill
        ctx.fillStyle = "rgba(29,37,71,0.85)";
        ctx.beginPath();
        ctx.arc(a.x + sx - 28, a.y - 26, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(String(a.key), a.x + sx - 28, a.y - 26);
      });

      // Sparkle bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life--;
        ctx.fillStyle = b.color;
        ctx.globalAlpha = b.life / 28;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (b.life <= 0) bursts.splice(i, 1);
      }

      rafId = requestAnimationFrame(draw);
    }

    nextProblem();
    draw();

    return {
      unmount() {
        cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
      }
    };
  }
};
