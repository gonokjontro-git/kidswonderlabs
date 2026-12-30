/* ==========================================================================
   KidsWonderLabs — Home Page Dynamic Widgets
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Highlighted HTML5 Games (show 3 featured + link to all 6)
  const gamesGrid = document.getElementById("home-featured-games");
  if (gamesGrid && window.KWL_GAMES) {
    gamesGrid.innerHTML = window.KWL_GAMES.map((g) => {
      const cat = window.KWL.CATEGORIES[g.category];
      return `
        <article class="card card-hover">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="badge badge-${g.category}">${cat.icon} ${cat.name}</span>
            <span class="badge badge-safe">HTML5</span>
          </div>
          <div class="card-icon" style="background:${cat.bg};">${g.emoji}</div>
          <h3>${g.title}</h3>
          <p>${g.tagline}</p>
          <div class="card-footer">
            <a class="btn btn-sm" href="games.html?game=${g.id}">▶ Play Now</a>
            <small style="color:var(--ink-muted);font-weight:700;">${g.ageRange}</small>
          </div>
        </article>
      `;
    }).join("");
  }

  // 2. Featured Experiments at Home (1 per category)
  const expGrid = document.getElementById("home-featured-experiments");
  if (expGrid && window.KWL_EXPERIMENTS) {
    const picks = ["chemistry", "physics", "biology", "math", "coding", "puzzle"]
      .map((c) => window.KWL_EXPERIMENTS.find((e) => e.category === c))
      .filter(Boolean);

    expGrid.innerHTML = picks
      .map((e) => {
        const cat = window.KWL.CATEGORIES[e.category];
        return `
          <article class="card card-hover">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span class="badge badge-${e.category}">${cat.icon} ${cat.name}</span>
              ${e.atHome ? `<span class="badge badge-home">🏠 Try at Home</span>` : ""}
            </div>
            <div class="card-icon" style="background:${cat.bg};">${e.emoji}</div>
            <h3>${e.title}</h3>
            <p>${e.description}</p>
            <div class="card-footer">
              <a class="btn btn-sm btn-mint" href="experiments.html?id=${e.id}">🔬 Open Lab</a>
              <small style="color:var(--ink-muted);font-weight:700;">⏱ ${e.duration}</small>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // 3. Interactive Fun Fact Spinner on Home
  const factEmoji = document.getElementById("home-fact-emoji");
  const factText = document.getElementById("home-fact-text");
  const factWhy = document.getElementById("home-fact-why");
  const spinBtn = document.getElementById("home-fact-spin");
  let factIdx = 0;

  function showHomeFact(idx) {
    if (!window.KWL_FUN_FACTS || !factText) return;
    const f = window.KWL_FUN_FACTS[idx % window.KWL_FUN_FACTS.length];
    factEmoji.textContent = f.emoji;
    factText.textContent = f.fact;
    factWhy.textContent = `Why? ${f.why}`;
  }

  if (spinBtn && window.KWL_FUN_FACTS) {
    factIdx = Math.floor(Math.random() * window.KWL_FUN_FACTS.length);
    showHomeFact(factIdx);
    spinBtn.addEventListener("click", () => {
      factIdx = (factIdx + 1) % window.KWL_FUN_FACTS.length;
      showHomeFact(factIdx);
      window.KWL.playTone("sparkle");
    });
  }

  // 4. Latest Blog Teasers (first 3)
  const blogGrid = document.getElementById("home-blog-grid");
  if (blogGrid && window.KWL_BLOG_POSTS) {
    blogGrid.innerHTML = window.KWL_BLOG_POSTS.slice(0, 3)
      .map(
        (post) => `
        <article class="card card-hover">
          <span class="badge badge-coding" style="align-self:flex-start;margin-bottom:10px;">${post.emoji} ${post.category}</span>
          <h3>${post.title}</h3>
          <p style="margin-top:6px;">${post.excerpt}</p>
          <div class="card-footer">
            <a class="btn btn-sm btn-white" href="blog.html?post=${post.id}">Read Article →</a>
            <small style="color:var(--ink-muted);font-weight:700;">${post.readTime}</small>
          </div>
        </article>
      `
      )
      .join("");
  }
});
