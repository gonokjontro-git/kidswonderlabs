/* ==========================================================================
   KidsWonderLabs — Blog Page & Full Article Reader Modal
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("blog-grid");
  const pills = document.getElementById("blog-category-pills");
  const modal = document.getElementById("blog-modal");
  const modalBody = document.getElementById("blog-modal-body");

  let activeCat = "all";

  function renderPosts() {
    const list =
      activeCat === "all"
        ? window.KWL_BLOG_POSTS
        : window.KWL_BLOG_POSTS.filter((p) => p.category === activeCat);

    grid.innerHTML = list
      .map(
        (post) => `
        <article class="card card-hover">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="badge badge-coding">${post.emoji} ${post.category}</span>
            <small style="color:var(--ink-muted);font-weight:700;">${post.date} · ${post.readTime}</small>
          </div>
          <h3>${post.title}</h3>
          <p style="margin-top:8px;">${post.excerpt}</p>
          <div class="card-footer">
            <button class="btn btn-sm" data-read-post="${post.id}">📖 Read Full Story</button>
            <small style="color:var(--ink-muted);font-weight:700;">By ${post.author}</small>
          </div>
        </article>
      `
      )
      .join("");

    grid.querySelectorAll("[data-read-post]").forEach((btn) => {
      btn.addEventListener("click", () => openArticle(btn.dataset.readPost));
    });
  }

  function openArticle(postId) {
    const post = window.KWL_BLOG_POSTS.find((p) => p.id === postId);
    if (!post) return;

    modalBody.innerHTML = `
      <span class="badge badge-coding" style="margin-bottom:10px;">${post.emoji} ${post.category}</span>
      <h2 style="margin-bottom:8px;">${post.title}</h2>
      <p style="color:var(--ink-muted);font-weight:700;font-size:.9rem;margin-bottom:20px;">
        By ${post.author} · ${post.date} · ${post.readTime}
      </p>
      <div style="display:grid;gap:14px;font-size:1.03rem;color:var(--ink-soft);line-height:1.72;">
        ${post.content.map((para) => `<p>${para}</p>`).join("")}
      </div>
      <div style="background:var(--pastel-sun);border-radius:16px;padding:16px 18px;margin:22px 0;">
        <strong>🌟 Pip's Wonder Tip:</strong> ${post.tip}
      </div>
      <a class="btn btn-mint" href="${post.relatedHref}">${post.relatedLabel} →</a>
    `;

    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.getElementById("blog-modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  pills.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCat = pill.dataset.cat;
      renderPosts();
      window.KWL.playTone("pop");
    });
  });

  renderPosts();

  const initialPost = window.KWL.getQueryParam("post");
  if (initialPost) openArticle(initialPost);
});
