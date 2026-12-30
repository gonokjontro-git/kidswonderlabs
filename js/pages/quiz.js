/* ==========================================================================
   KidsWonderLabs — Interactive Science & Lab Quiz Controller
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const setupView = document.getElementById("quiz-setup-view");
  const playView = document.getElementById("quiz-play-view");
  const resultView = document.getElementById("quiz-result-view");

  const catSelect = document.getElementById("quiz-cat-select");
  const diffSelect = document.getElementById("quiz-diff-select");
  const bestScoreEl = document.getElementById("quiz-best-score");

  let questions = [];
  let current = 0;
  let score = 0;
  let answered = false;

  function updateBestDisplay() {
    const p = window.KWL.getProfile();
    if (bestScoreEl) bestScoreEl.textContent = `🏆 Best Quiz Score: ${p.bestQuizScore}%`;
  }

  function startQuiz() {
    const cat = catSelect.value;
    const diff = diffSelect.value;

    let pool = window.KWL_QUIZ.filter((q) => {
      if (cat !== "all" && q.category !== cat) return false;
      if (diff !== "all" && q.difficulty !== diff) return false;
      return true;
    });

    // Fallback if filtered combo has fewer than 5 questions
    if (pool.length < 5 && cat !== "all") {
      pool = window.KWL_QUIZ.filter((q) => q.category === cat);
    }

    questions = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(8, pool.length));
    current = 0;
    score = 0;
    answered = false;

    setupView.style.display = "none";
    resultView.style.display = "none";
    playView.style.display = "block";
    renderQuestion();
    window.KWL.playTone("pop");
  }

  function renderQuestion() {
    const q = questions[current];
    const cat = window.KWL.CATEGORIES[q.category];
    answered = false;

    document.getElementById("quiz-progress-text").textContent = `Question ${current + 1} of ${questions.length}`;
    document.getElementById("quiz-score-live").textContent = `⭐ Correct: ${score}`;
    document.getElementById("quiz-progress-fill").style.width = `${((current + 1) / questions.length) * 100}%`;

    const badge = document.getElementById("quiz-q-badge");
    badge.className = `badge badge-${q.category}`;
    badge.textContent = `${cat.icon} ${cat.name}`;

    document.getElementById("quiz-q-emoji").textContent = q.emoji;
    document.getElementById("quiz-q-text").textContent = q.q;

    const feedbackBox = document.getElementById("quiz-feedback-box");
    feedbackBox.style.display = "none";
    document.getElementById("quiz-next-btn").style.display = "none";

    const optsEl = document.getElementById("quiz-options-list");
    const letters = ["A", "B", "C", "D"];
    optsEl.innerHTML = q.options
      .map(
        (opt, idx) => `
        <button class="quiz-opt" data-opt="${idx}">
          <span style="width:30px;height:30px;border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;flex-shrink:0;">${letters[idx]}</span>
          <span>${opt}</span>
        </button>
      `
      )
      .join("");

    optsEl.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => handleAnswer(Number(btn.dataset.opt)));
    });
  }

  function handleAnswer(chosenIdx) {
    if (answered) return;
    answered = true;

    const q = questions[current];
    const buttons = document.querySelectorAll("#quiz-options-list .quiz-opt");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.answer) btn.classList.add("correct");
      else if (idx === chosenIdx) btn.classList.add("wrong");
    });

    const isRight = chosenIdx === q.answer;
    if (isRight) {
      score++;
      document.getElementById("quiz-score-live").textContent = `⭐ Correct: ${score}`;
      window.KWL.playTone("success");
    } else {
      window.KWL.playTone("oops");
    }

    const feedbackBox = document.getElementById("quiz-feedback-box");
    feedbackBox.style.display = "block";
    feedbackBox.style.background = isRight ? "var(--pastel-mint)" : "var(--pastel-sun)";
    feedbackBox.innerHTML = `
      <strong>${isRight ? "🎉 Spot on, Scientist!" : "💡 Great try! Here's the science:"}</strong>
      <p style="margin-top:4px;color:var(--ink-soft);">${q.explain}</p>
    `;

    const nextBtn = document.getElementById("quiz-next-btn");
    nextBtn.style.display = "inline-flex";
    nextBtn.textContent = current === questions.length - 1 ? "🏆 See My Science Rank!" : "Next Question →";
  }

  function finishQuiz() {
    playView.style.display = "none";
    resultView.style.display = "block";

    const pct = Math.round((score / questions.length) * 100);
    const p = window.KWL.getProfile();
    if (pct > p.bestQuizScore) {
      p.bestQuizScore = pct;
      window.KWL.saveProfile(p);
    }
    updateBestDisplay();

    let rank = "🌱 Curious Explorer";
    let msg = "Awesome curiosity! Keep exploring our Fun Facts and try another round!";
    if (pct >= 90) {
      rank = "🏆 Grand Wonder Scientist";
      msg = "Incredible brainpower! You aced the KidsWonderLabs Science Quiz!";
    } else if (pct >= 70) {
      rank = "🚀 Junior Lab Inventor";
      msg = "Super work! You really know your science and logic!";
    } else if (pct >= 50) {
      rank = "🧪 Rising Chemist";
      msg = "Nice job! Every quiz makes your science superpowers stronger!";
    }

    const earnedStars = Math.max(3, score * 2);
    window.KWL.addStars(earnedStars, `Completed Quiz (${pct}%)!`);
    if (pct >= 70) window.KWL.burstConfetti();

    document.getElementById("quiz-res-rank").textContent = rank;
    document.getElementById("quiz-res-score").textContent = `${score} / ${questions.length} Correct (${pct}%)`;
    document.getElementById("quiz-res-msg").textContent = msg;
    document.getElementById("quiz-res-stars").textContent = `+${earnedStars} Lab Stars Earned!`;
  }

  document.getElementById("quiz-start-btn").addEventListener("click", startQuiz);
  document.getElementById("quiz-next-btn").addEventListener("click", () => {
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  });
  document.getElementById("quiz-retry-btn").addEventListener("click", () => {
    resultView.style.display = "none";
    setupView.style.display = "block";
  });

  updateBestDisplay();
});
