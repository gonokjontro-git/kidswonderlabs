/* ==========================================================================
   KidsWonderLabs — Experiments Page & Interactive Animated Video Demo Modal
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("experiments-grid");
  const catPills = document.getElementById("exp-category-pills");
  const searchInput = document.getElementById("exp-search");
  const scopeBtns = document.querySelectorAll("[data-scope]");
  const countLabel = document.getElementById("exp-count-label");
  const modal = document.getElementById("exp-modal");
  const modalContent = document.getElementById("exp-modal-body");

  let activeCat = window.KWL.getQueryParam("cat") || "all";
  let activeScope = window.KWL.getQueryParam("home") === "1" ? "home" : "all";
  let searchQuery = "";
  let demoRaf = null;

  function syncControls() {
    catPills.querySelectorAll(".filter-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.cat === activeCat);
    });
    scopeBtns.forEach((b) => {
      b.classList.toggle("active", b.dataset.scope === activeScope);
    });
  }

  function renderGrid() {
    const profile = window.KWL.getProfile();
    const list = window.KWL_EXPERIMENTS.filter((e) => {
      if (activeCat !== "all" && e.category !== activeCat) return false;
      if (activeScope === "home" && !e.atHome) return false;
      if (searchQuery) {
        const hay = `${e.title} ${e.description} ${e.category} ${e.materials.join(" ")}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });

    countLabel.textContent = `Showing ${list.length} experiment${list.length === 1 ? "" : "s"}`;

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="card" style="grid-column:1/-1;text-align:center;padding:42px;">
          <div style="font-size:2.6rem;margin-bottom:8px;">🔍</div>
          <h3>No matching experiments yet!</h3>
          <p>Try clearing the search box or choosing another science category.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = list
      .map((e) => {
        const cat = window.KWL.CATEGORIES[e.category];
        const done = profile.completedExperiments.includes(e.id);
        return `
          <article class="card card-hover" style="${done ? "border:2px solid var(--mint);" : ""}">
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <span class="badge badge-${e.category}">${cat.icon} ${cat.name}</span>
              <div style="display:flex;gap:6px;">
                ${e.atHome ? `<span class="badge badge-home">🏠 At Home</span>` : `<span class="badge badge-coding">🔬 Lab Demo</span>`}
                ${done ? `<span class="badge badge-safe">✅ Done</span>` : ""}
              </div>
            </div>
            <div class="card-icon" style="background:${cat.bg};">${e.emoji}</div>
            <h3>${e.title}</h3>
            <p>${e.description}</p>
            <div style="display:flex;gap:12px;margin-top:12px;font-size:.84rem;font-weight:700;color:var(--ink-muted);">
              <span>⏱ ${e.duration}</span>
              <span>🎒 ${e.ageRange}</span>
              <span>🧰 ${e.materials.length} items</span>
            </div>
            <div class="card-footer">
              <button class="btn btn-sm" data-open-exp="${e.id}">▶ Watch &amp; Try Lab</button>
              <span style="font-size:.82rem;font-weight:800;color:var(--coral-dark);">🦺 Safety Guide</span>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-open-exp]").forEach((btn) => {
      btn.addEventListener("click", () => openExperimentModal(btn.dataset.openExp));
    });
  }

  /* Animated Interactive Science Demo Canvas (shown when youtubeId is empty) */
  function startDemoCanvas(canvas, exp) {
    cancelAnimationFrame(demoRaf);
    const ctx = canvas.getContext("2d");
    const cat = window.KWL.CATEGORIES[exp.category];
    const bubbles = Array.from({ length: 26 }, () => ({
      x: 160 + Math.random() * 440,
      y: 120 + Math.random() * 240,
      r: 5 + Math.random() * 14,
      vy: 0.7 + Math.random() * 1.8,
      color: ["#ff6b6b", "#ffc93c", "#3ccf9f", "#7b5cff", "#4d96ff"][Math.floor(Math.random() * 5)]
    }));

    function drawFrame(now) {
      const t = now / 600;
      const w = canvas.width;
      const h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#1f2954");
      grad.addColorStop(1, "#3d337c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated particles
      bubbles.forEach((b) => {
        b.y -= b.vy;
        if (b.y < -20) {
          b.y = h + 20;
          b.x = 120 + Math.random() * (w - 240);
        }
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(b.x + Math.sin(t + b.r) * 14, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Center stage badge
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 22, 66 + Math.sin(t * 2) * 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "68px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(exp.emoji, w / 2, h / 2 - 22 + Math.sin(t * 2) * 6);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px 'Fredoka', sans-serif";
      ctx.fillText(exp.title, w / 2, h / 2 + 72);

      ctx.fillStyle = "#ffc93c";
      ctx.font = "bold 14px 'Nunito', sans-serif";
      ctx.fillText(`${cat.icon} ${cat.name.toUpperCase()} VIDEO LAB DEMO · @KidsWonderLabs`, w / 2, h / 2 + 102);

      demoRaf = requestAnimationFrame(drawFrame);
    }

    demoRaf = requestAnimationFrame(drawFrame);
  }

  function openExperimentModal(expId) {
    const exp = window.KWL_EXPERIMENTS.find((e) => e.id === expId);
    if (!exp) return;

    const cat = window.KWL.CATEGORIES[exp.category];
    const profile = window.KWL.getProfile();
    const isDone = profile.completedExperiments.includes(exp.id);

    const videoMarkup = exp.youtubeId
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${exp.youtubeId}?rel=0" title="${exp.title} Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
      : `
        <canvas id="exp-demo-canvas" class="demo-video-canvas" width="760" height="428"></canvas>
        <div class="video-overlay-bar">
          <span>🎬 ${exp.videoTitle}</span>
          <a class="btn btn-coral btn-sm" href="${window.KWL.YOUTUBE_CHANNEL}" target="_blank" rel="noopener noreferrer">
            ▶ Watch on @KidsWonderLabs
          </a>
        </div>
      `;

    modalContent.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
        <span class="badge badge-${exp.category}">${cat.icon} ${cat.name}</span>
        ${exp.atHome ? `<span class="badge badge-home">🏠 Science at Home</span>` : `<span class="badge badge-coding">🔬 Lab Demo</span>`}
        <span class="badge badge-safe">🎒 ${exp.ageRange}</span>
        <span class="badge" style="background:var(--sky);color:var(--ink);">⏱ ${exp.duration}</span>
      </div>

      <h2 style="margin-bottom:6px;">${exp.emoji} ${exp.title}</h2>
      <p style="color:var(--ink-soft);font-size:1.02rem;">${exp.description}</p>

      <div class="video-box">${videoMarkup}</div>

      <div style="background:var(--pastel-lavender);border-radius:16px;padding:16px 18px;margin-bottom:18px;">
        <h4 style="color:var(--violet-dark);margin-bottom:6px;">💡 The Science Behind It</h4>
        <p style="color:var(--ink-soft);font-size:.95rem;">${exp.scienceBehind}</p>
      </div>

      <div class="grid-2" style="margin-bottom:18px;align-items:start;">
        <div>
          <h3 style="margin-bottom:10px;">🧰 Materials Needed</h3>
          <ul class="checklist">
            ${exp.materials
              .map(
                (m) => `<li><label><input type="checkbox"> <span>${m}</span></label></li>`
              )
              .join("")}
          </ul>
        </div>
        <div>
          <h3 style="margin-bottom:10px;">📋 Step-by-Step Instructions</h3>
          <ol class="nice-list" style="gap:10px;">
            ${exp.steps.map((s) => `<li>${s}</li>`).join("")}
          </ol>
        </div>
      </div>

      <div class="safety-box" style="margin-bottom:20px;">
        <h4>🦺 Safety Precautions</h4>
        <ul>
          ${exp.safety.map((s) => `<li>${s}</li>`).join("")}
        </ul>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;">
        <button id="btn-complete-exp" class="btn ${isDone ? "btn-mint" : ""}">
          ${isDone ? "✅ Completed! (+10 Stars Earned)" : "⭐ Mark Experiment Complete (+10 Stars)"}
        </button>
        <a class="btn btn-white btn-sm" href="games.html?game=${exp.category}">
          🎮 Play ${cat.name} HTML5 Game →
        </a>
      </div>
    `;

    modal.classList.add("open");
    document.body.style.overflow = "hidden";

    if (!exp.youtubeId) {
      const demoCanvas = document.getElementById("exp-demo-canvas");
      if (demoCanvas) startDemoCanvas(demoCanvas, exp);
    }

    const doneBtn = document.getElementById("btn-complete-exp");
    doneBtn.addEventListener("click", () => {
      const p = window.KWL.getProfile();
      if (!p.completedExperiments.includes(exp.id)) {
        p.completedExperiments.push(exp.id);
        window.KWL.saveProfile(p);
        window.KWL.addStars(10, `Finished ${exp.title}!`);
        window.KWL.burstConfetti();
        doneBtn.className = "btn btn-mint";
        doneBtn.textContent = "✅ Completed! (+10 Stars Earned)";
        renderGrid();
      } else {
        window.KWL.showToast("⭐ Already completed! Try another experiment to earn more stars!");
      }
    });
  }

  function closeModal() {
    cancelAnimationFrame(demoRaf);
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.getElementById("exp-modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  catPills.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCat = pill.dataset.cat;
      syncControls();
      renderGrid();
      window.KWL.playTone("pop");
    });
  });

  scopeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeScope = btn.dataset.scope;
      syncControls();
      renderGrid();
      window.KWL.playTone("pop");
    });
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderGrid();
  });

  syncControls();
  renderGrid();

  // Support direct experiment deep-link ?id=chem-rainbow-volcano
  const openId = window.KWL.getQueryParam("id");
  if (openId) openExperimentModal(openId);
});
