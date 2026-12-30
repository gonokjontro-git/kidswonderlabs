/* ==========================================================================
   KidsWonderLabs — Science Fact Learning & Fun Facts Explorer
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const topicsGrid = document.getElementById("science-topics-grid");
  const factsGrid = document.getElementById("fun-facts-grid");
  const factPills = document.getElementById("facts-category-pills");

  const spotEmoji = document.getElementById("spot-emoji");
  const spotText = document.getElementById("spot-text");
  const spotWhy = document.getElementById("spot-why");
  const btnRandomFact = document.getElementById("btn-random-fact");
  const btnSpeakFact = document.getElementById("btn-speak-fact");

  let activeCat = "all";
  let currentSpotlight = window.KWL_FUN_FACTS[0];

  /* 1. Render Structured Science Fact Learning Modules */
  if (topicsGrid && window.KWL_SCIENCE_TOPICS) {
    topicsGrid.innerHTML = window.KWL_SCIENCE_TOPICS.map((t) => {
      const cat = window.KWL.CATEGORIES[t.category] || window.KWL.CATEGORIES.physics;
      return `
        <article class="card card-hover">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="badge badge-${t.category}">${cat.icon} ${cat.name}</span>
            <span class="badge badge-safe">📚 Learn</span>
          </div>
          <div class="card-icon" style="background:${cat.bg};">${t.emoji}</div>
          <h3>${t.title}</h3>
          <p style="margin-bottom:12px;">${t.summary}</p>
          <ul class="nice-list" style="margin-bottom:14px;">
            ${t.keyPoints.map((kp) => `<li>${kp}</li>`).join("")}
          </ul>
          <div style="background:var(--pastel-sun);border-radius:12px;padding:10px 12px;font-size:.88rem;margin-bottom:14px;">
            <strong>🌟 Wonder Word — ${t.vocab.word}:</strong> ${t.vocab.meaning}
          </div>
          <div class="card-footer">
            <a class="btn btn-sm btn-mint" href="${t.tryLink}">${t.tryLabel} →</a>
          </div>
        </article>
      `;
    }).join("");
  }

  /* 2. Spotlight Fun Fact + Read-Aloud */
  function setSpotlight(factObj) {
    currentSpotlight = factObj;
    spotEmoji.textContent = factObj.emoji;
    spotText.textContent = factObj.fact;
    spotWhy.textContent = `Why? ${factObj.why}`;
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      window.KWL.showToast("Read-aloud isn't supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.pitch = 1.08;
    window.speechSynthesis.speak(utter);
  }

  if (btnRandomFact) {
    setSpotlight(window.KWL_FUN_FACTS[Math.floor(Math.random() * window.KWL_FUN_FACTS.length)]);
    btnRandomFact.addEventListener("click", () => {
      const idx = Math.floor(Math.random() * window.KWL_FUN_FACTS.length);
      setSpotlight(window.KWL_FUN_FACTS[idx]);
      window.KWL.playTone("sparkle");
    });
  }

  if (btnSpeakFact) {
    btnSpeakFact.addEventListener("click", () => {
      speakText(`Fun Science Fact! ${currentSpotlight.fact} ${currentSpotlight.why}`);
    });
  }

  /* 3. Render Fun Facts Cards */
  function renderFacts() {
    const profile = window.KWL.getProfile();
    const list =
      activeCat === "all"
        ? window.KWL_FUN_FACTS
        : activeCat === "favorites"
        ? window.KWL_FUN_FACTS.filter((f) => profile.favoriteFacts.includes(f.id))
        : window.KWL_FUN_FACTS.filter((f) => f.category === activeCat);

    if (list.length === 0) {
      factsGrid.innerHTML = `
        <div class="card" style="grid-column:1/-1;text-align:center;padding:36px;">
          <h3>No saved favorite facts yet! 💛</h3>
          <p>Tap the heart button on any Fun Fact to save it to your collection.</p>
        </div>
      `;
      return;
    }

    factsGrid.innerHTML = list
      .map((f) => {
        const cat = window.KWL.CATEGORIES[f.category];
        const isFav = profile.favoriteFacts.includes(f.id);
        return `
          <article class="fact-card" style="border-top-color:${cat.color};">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-${f.category}">${cat.icon} ${cat.name}</span>
              <div style="display:flex;gap:6px;">
                <button data-speak="${f.id}" title="Read aloud" style="border:none;background:var(--sky);border-radius:10px;padding:6px 9px;font-size:.9rem;">🔊</button>
                <button data-fav="${f.id}" title="Save favorite" style="border:none;background:${
                  isFav ? "var(--pastel-coral)" : "var(--sky)"
                };border-radius:10px;padding:6px 9px;font-size:.9rem;">${isFav ? "❤️" : "🤍"}</button>
              </div>
            </div>
            <div style="font-size:2.1rem;">${f.emoji}</div>
            <h3 style="font-size:1.1rem;">${f.fact}</h3>
            <details style="background:var(--pastel-sky);border-radius:12px;padding:10px 12px;">
              <summary style="font-weight:800;cursor:pointer;color:var(--violet-dark);">🔍 Tap to see WHY!</summary>
              <p style="margin-top:6px;font-size:.92rem;color:var(--ink-soft);">${f.why}</p>
            </details>
          </article>
        `;
      })
      .join("");

    factsGrid.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const f = window.KWL_FUN_FACTS.find((x) => x.id === btn.dataset.speak);
        if (f) speakText(`${f.fact} ${f.why}`);
      });
    });

    factsGrid.querySelectorAll("[data-fav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.fav;
        const p = window.KWL.getProfile();
        if (p.favoriteFacts.includes(id)) {
          p.favoriteFacts = p.favoriteFacts.filter((x) => x !== id);
        } else {
          p.favoriteFacts.push(id);
          window.KWL.playTone("pop");
        }
        window.KWL.saveProfile(p);
        renderFacts();
      });
    });
  }

  factPills.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      factPills.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCat = pill.dataset.cat;
      renderFacts();
      window.KWL.playTone("pop");
    });
  });

  renderFacts();
});
