/* ==========================================================================
   KidsWonderLabs — Shared Navigation, Footer, Stars, Sound & Utilities
   ========================================================================== */

(function () {
  const STORAGE_KEY = "kwl_profile_v1";

  const CATEGORIES = {
    chemistry: { name: "Chemistry", icon: "🧪", color: "#ff6b6b", bg: "#ffefef" },
    physics:   { name: "Physics",   icon: "🚀", color: "#4d96ff", bg: "#ebf4ff" },
    biology:   { name: "Biology",   icon: "🌱", color: "#2ec492", bg: "#e7faf3" },
    math:      { name: "Math",      icon: "🔢", color: "#ffaa2b", bg: "#fff5e2" },
    coding:    { name: "Coding",    icon: "🤖", color: "#7b5cff", bg: "#f2eeff" },
    puzzle:    { name: "Puzzle",    icon: "🧩", color: "#e85aad", bg: "#ffedf7" }
  };

  function getProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          stars: parsed.stars || 0,
          completedExperiments: parsed.completedExperiments || [],
          bestQuizScore: parsed.bestQuizScore || 0,
          gameScores: parsed.gameScores || {},
          favoriteFacts: parsed.favoriteFacts || [],
          soundOn: parsed.soundOn !== false
        };
      }
    } catch (e) {}
    return {
      stars: 0,
      completedExperiments: [],
      bestQuizScore: 0,
      gameScores: {},
      favoriteFacts: [],
      soundOn: true
    };
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {}
    updateStarBadge(profile.stars);
  }

  function addStars(amount, reason) {
    const p = getProfile();
    p.stars += amount;
    saveProfile(p);
    if (reason) {
      showToast(`⭐ +${amount} Lab Stars! ${reason}`);
    }
    playTone("sparkle");
    return p.stars;
  }

  function updateStarBadge(count) {
    document.querySelectorAll("[data-star-count]").forEach((el) => {
      el.textContent = count;
    });
  }

  /* Lightweight Web Audio Synthesizer (100% offline, gentle kid-safe tones) */
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(type) {
    const p = getProfile();
    if (!p.soundOn) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const playNote = (freq, start, dur, wave = "sine", gainVal = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    if (type === "pop") {
      playNote(520, now, 0.08, "sine", 0.07);
      playNote(680, now + 0.04, 0.07, "sine", 0.05);
    } else if (type === "success") {
      playNote(523.25, now, 0.12, "triangle", 0.09);
      playNote(659.25, now + 0.09, 0.12, "triangle", 0.09);
      playNote(783.99, now + 0.18, 0.22, "triangle", 0.1);
    } else if (type === "sparkle") {
      [587.3, 783.99, 987.77, 1174.66].forEach((f, i) => {
        playNote(f, now + i * 0.06, 0.15, "sine", 0.07);
      });
    } else if (type === "boing") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === "oops") {
      playNote(310, now, 0.13, "triangle", 0.07);
      playNote(240, now + 0.11, 0.18, "triangle", 0.07);
    }
  }

  /* Toast notifications */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("kwl-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "kwl-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* Confetti Burst Canvas Overlay */
  function burstConfetti() {
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:999;";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const colors = ["#ff6b6b", "#ffc93c", "#3ccf9f", "#7b5cff", "#4d96ff", "#e85aad"];
    const pieces = Array.from({ length: 70 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -6 - Math.random() * 9,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frames = 0;
    function tick() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.vy += 0.32;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      if (frames < 95) {
        requestAnimationFrame(tick);
      } else {
        canvas.remove();
      }
    }
    requestAnimationFrame(tick);
  }

  /* Shared Header & Footer Injection */
  function renderChrome() {
    const activePage = document.body.dataset.page || "home";
    const profile = getProfile();

    const navItems = [
      { id: "home",        href: "index.html",       label: "Home" },
      { id: "experiments", href: "experiments.html", label: "Experiments" },
      { id: "games",       href: "games.html",       label: "HTML5 Games" },
      { id: "facts",       href: "facts.html",       label: "Science Facts" },
      { id: "quiz",        href: "quiz.html",        label: "Quiz" },
      { id: "blog",        href: "blog.html",        label: "Blog" },
      { id: "about",       href: "about.html",       label: "About" },
      { id: "contact",     href: "contact.html",     label: "Contact" }
    ];

    const headerTarget = document.getElementById("site-header");
    if (headerTarget) {
      headerTarget.className = "site-header";
      headerTarget.innerHTML = `
        <div class="wrap nav-bar">
          <a class="logo" href="index.html" aria-label="KidsWonderLabs Home">
            <span class="logo-icon" aria-hidden="true">🔬</span>
            Kids<span>Wonder</span>Labs
          </a>
          <nav aria-label="Main navigation">
            <ul class="nav-links" id="main-nav-list">
              ${navItems
                .map(
                  (item) =>
                    `<li><a href="${item.href}" class="${
                      activePage === item.id ? "active" : ""
                    }">${item.label}</a></li>`
                )
                .join("")}
            </ul>
          </nav>
          <div class="nav-right">
            <div class="star-pill" title="Your earned Lab Stars">
              ⭐ <span data-star-count>${profile.stars}</span> <span class="star-label">Stars</span>
            </div>
            <button class="nav-toggle" id="nav-toggle-btn" aria-label="Toggle menu" aria-expanded="false">☰</button>
          </div>
        </div>
      `;

      const toggleBtn = document.getElementById("nav-toggle-btn");
      const navList = document.getElementById("main-nav-list");
      toggleBtn.addEventListener("click", () => {
        const open = navList.classList.toggle("open");
        toggleBtn.setAttribute("aria-expanded", String(open));
        toggleBtn.textContent = open ? "✕" : "☰";
      });
    }

    const footerTarget = document.getElementById("site-footer");
    if (footerTarget) {
      footerTarget.className = "site-footer";
      footerTarget.innerHTML = `
        <div class="wrap">
          <div class="footer-grid">
            <div class="footer-brand">
              <a class="logo" href="index.html">
                <span class="logo-icon" aria-hidden="true">🔬</span>
                Kids<span>Wonder</span>Labs
              </a>
              <p>Bright, safe, kid-friendly science experiments, fun facts, interactive quizzes, and HTML5 learning games for curious minds from Pre-K to Grade 4.</p>
            </div>
            <div class="footer-col">
              <h4>Explore Labs</h4>
              <ul>
                <li><a href="experiments.html">All Lab Experiments</a></li>
                <li><a href="experiments.html?home=1">Experiments at Home</a></li>
                <li><a href="games.html">Play HTML5 Games</a></li>
                <li><a href="facts.html">Science &amp; Fun Facts</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Categories</h4>
              <ul>
                <li><a href="experiments.html?cat=chemistry">🧪 Chemistry</a></li>
                <li><a href="experiments.html?cat=physics">🚀 Physics</a></li>
                <li><a href="experiments.html?cat=biology">🌱 Biology</a></li>
                <li><a href="experiments.html?cat=math">🔢 Math &amp; Coding</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Connect</h4>
              <ul>
                <li><a href="quiz.html">Science Quiz</a></li>
                <li><a href="blog.html">Wonder Blog</a></li>
                <li><a href="about.html">About Us</a></li>
                <li><a href="contact.html">Contact Us</a></li>
                <li><a href="https://www.youtube.com/@KidsWonderLabs" target="_blank" rel="noopener noreferrer">▶ YouTube @KidsWonderLabs</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <div>© ${new Date().getFullYear()} KidsWonderLabs · Made with care for curious kids</div>
            <div>🚫 Ad-Free · 🔒 Kid-Safe · 🌈 Learning Through Play</div>
          </div>
        </div>
      `;
    }
  }

  function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  }

  window.KWL = {
    CATEGORIES,
    getProfile,
    saveProfile,
    addStars,
    playTone,
    showToast,
    burstConfetti,
    getQueryParam,
    YOUTUBE_CHANNEL: "https://www.youtube.com/@KidsWonderLabs"
  };

  document.addEventListener("DOMContentLoaded", renderChrome);
})();
