/* ==========================================================================
   KidsWonderLabs — HTML5 Games Registry & Stage Controller
   All 6 categories: Chemistry, Physics, Biology, Math, Coding, Puzzle
   ========================================================================== */

window.KWL_GAMES = [
  {
    id: "chemistry",
    category: "chemistry",
    title: "Potion Lab Mixer",
    emoji: "🧪",
    ageRange: "Ages 4–10",
    tagline: "Mix safe kitchen reagents to discover 6 fizzy, color-changing reactions!",
    description:
      "Step into Pip's bubbling Chemistry Lab! Pick two or three safe virtual ingredients—like Baking Soda, Vinegar, Red Cabbage Juice, Lemon Juice, Dish Soap, or Sugar Crystals—and pour them into the glowing beaker to trigger real-science reactions and fill your Discovery Notebook.",
    instructions: [
      "Click or tap 2 or 3 ingredient flasks on the shelf to pour them into the center beaker.",
      "Press the big 'Mix & React!' button to trigger the chemistry reaction.",
      "Watch the pH color meter, bubbles, foam, or sparkles animate live on the HTML5 canvas!",
      "Try different combinations to unlock all 6 real science recipes and earn Lab Stars.",
      "Press 'Rinse Beaker' anytime to start a fresh experiment."
    ],
    safety: [
      "Virtual mixing is 100% safe, but if you try real kitchen chemistry at home, ALWAYS ask an adult first.",
      "Never mix real household cleaners—stick strictly to kid-safe kitchen ingredients.",
      "Keep screen brightness comfortable and take a 20-second eye break every 20 minutes."
    ],
    factory: () => window.KWL_GAME_CHEMISTRY
  },
  {
    id: "physics",
    category: "physics",
    title: "Gravity Marble Launcher",
    emoji: "🚀",
    ageRange: "Ages 5–10",
    tagline: "Aim, launch & bounce marbles past gravity and trampolines into the Star Portal!",
    description:
      "Master gravity, launch angles, and bouncy momentum across 6 colorful HTML5 physics levels! Adjust your launcher angle and power (or drag directly on the canvas), watch the dotted trajectory preview, and bank your glowing marble off bouncy pads into the spinning Star Goal.",
    instructions: [
      "Drag back from the launcher on the canvas—or use the Angle & Power sliders—to aim your shot.",
      "Watch the helpful dotted arc showing how gravity bends the marble's path.",
      "Release or click 'Launch Marble!' to fire your marble through the course.",
      "Bounce off green trampoline pads and steer around wooden blocks to reach the golden Star Goal!",
      "Clear all 6 levels to earn bonus Physics Lab Stars."
    ],
    safety: [
      "Remember in real life never to launch hard marbles or toys toward people, pets, or windows.",
      "Keep audio volume gentle if playing with headphones.",
      "Sit comfortably with good posture and rest your eyes between levels."
    ],
    factory: () => window.KWL_GAME_PHYSICS
  },
  {
    id: "biology",
    category: "biology",
    title: "Garden Ecosystem Builder",
    emoji: "🌱",
    ageRange: "Ages 4–10",
    tagline: "Grow seeds into blooming flowers using sunlight, rain, bees & ladybugs!",
    description:
      "Become a junior botanist in an interactive HTML5 living garden! Plant seeds in cozy soil plots, give them balanced rain and sunshine so they photosynthesize from Seed → Sprout → Bud → Bloom, invite friendly ladybugs to chase hungry aphids, and guide bees to pollinate flowers!",
    instructions: [
      "Select a tool button: 🌱 Plant Seed, 💧 Water Cloud, ☀️ Sunbeam, 🐞 Ladybug Helper, or 🐝 Pollinator Bee.",
      "Click or tap on soil plots (or the garden sky) to care for your growing plants.",
      "Keep every plant's Water and Sun bars happy so it grows through all 4 life-cycle stages!",
      "If tiny purple aphids appear on a stem, deploy a friendly 🐞 Ladybug to protect your plant.",
      "Once flowers bloom, summon a 🐝 Bee to pollinate them and harvest Wonder Seeds!"
    ],
    safety: [
      "When gardening outdoors in real life, wash hands thoroughly after touching soil.",
      "Admire real bees gently from a respectful distance—they are busy helping flowers grow!",
      "Take short stretch breaks after growing a full garden."
    ],
    factory: () => window.KWL_GAME_BIOLOGY
  },
  {
    id: "math",
    category: "math",
    title: "Number Rocket Blast",
    emoji: "🔢",
    ageRange: "Ages 4–10",
    tagline: "Solve fast, friendly math problems to blast Pip's rocket through space!",
    description:
      "3… 2… 1… Liftoff! Choose your grade level—Counting & Tiny Sums (Pre-K), Add & Subtract (Grades 1–2), or Multiply & Divide (Grades 3–4)—and tap the star-asteroid holding the right answer to power Pip's Wonder Rocket to new planets!",
    instructions: [
      "Choose your level: Explorer (Pre-K), Junior (Grades 1–2), or Star Pilot (Grades 3–4).",
      "Read the math question glowing at the top of the starfield.",
      "Click, tap, or press keys 1, 2, or 3 to blast the matching numbered asteroid!",
      "Chain correct answers to build a Rainbow Rocket Streak and collect Lab Stars.",
      "No stressful failure—if you miss one, Pip cheers you on and lets you keep flying!"
    ],
    safety: [
      "Keep device volume at a safe, gentle level for young ears.",
      "Play in a well-lit room and follow the 20-20-20 eye-rest habit.",
      "Celebrate mistakes as brain-growing moments—take your time!"
    ],
    factory: () => window.KWL_GAME_MATH
  },
  {
    id: "coding",
    category: "coding",
    title: "Bot Maze Coder",
    emoji: "🤖",
    ageRange: "Ages 5–10",
    tagline: "Snap colorful code blocks together to guide Sparky the Lab Bot to the portal!",
    description:
      "Learn real coding logic—sequences, turns, jumps, and debugging—with zero typing required! Build an algorithm by clicking bright visual command blocks to steer Sparky the Lab Bot across 6 grid mazes, collect glowing Energy Crystals, and reach the Teleport Pad.",
    instructions: [
      "Study the grid maze to see where Sparky starts, where the crystals glow, and where the portal sits.",
      "Click command blocks (⬆️ Forward, ↩️ Turn Left, ↪️ Turn Right, 🔁 Repeat ×2) to add them to your Code Program.",
      "Press '▶ Run Program' and watch each block highlight live as Sparky executes your instructions!",
      "If Sparky bumps a wall, click any block in your program to remove it, debug your plan, and try again.",
      "Solve all 6 mazes to become a Certified Junior Coder!"
    ],
    safety: [
      "Take short finger and eye stretches between coding puzzles.",
      "When trying unplugged robot games at home, keep floor spaces clear of hard objects.",
      "Never share personal info online—KidsWonderLabs games run 100% locally in your browser."
    ],
    factory: () => window.KWL_GAME_CODING
  },
  {
    id: "puzzle",
    category: "puzzle",
    title: "Prism Tube Sort",
    emoji: "🧩",
    ageRange: "Ages 5–10",
    tagline: "Pour glowing rainbow lab potions until every test tube holds one pure color!",
    description:
      "Inspired by KidsWonderLabs' signature sorting puzzles! Tap one clear lab tube and tap another to pour matching luminous layers until every filled tube shines with a single pure color. Includes 6 escalating brain-teasing levels, Undo, and Helpful Hints!",
    instructions: [
      "Click or tap a test tube to lift its top glowing liquid layer.",
      "Click or tap a destination tube to pour—you can pour into an EMPTY tube or onto the SAME top color (max 4 layers per tube).",
      "Plan ahead using your empty helper tubes so colors don't get trapped!",
      "Use 'Undo Move' anytime if you want to test a smarter strategy, or 'Restart Level' for a clean slate.",
      "Sort every tube into one pure color to celebrate with confetti and unlock the next level!"
    ],
    safety: [
      "If you recreate sorting puzzles at home with real cups, use unbreakable plastic cups and large blocks or pom-poms.",
      "Rest your eyes regularly and keep screen brightness gentle in dim rooms.",
      "Ask a parent or sibling to team up if a tricky level needs two brains!"
    ],
    factory: () => window.KWL_GAME_PUZZLE
  }
];

/* Games Page Controller (runs only on games.html) */
(function () {
  if (document.body.dataset.page !== "games") return;

  let activeGameInstance = null;
  let activeGameId = null;

  function renderGameSelector(filterCat) {
    const grid = document.getElementById("games-catalog-grid");
    if (!grid) return;

    const list =
      !filterCat || filterCat === "all"
        ? window.KWL_GAMES
        : window.KWL_GAMES.filter((g) => g.category === filterCat);

    grid.innerHTML = list
      .map((g) => {
        const cat = window.KWL.CATEGORIES[g.category];
        const isCurrent = g.id === activeGameId;
        return `
          <article class="card card-hover" style="${
            isCurrent ? "border:3px solid var(--violet);background:var(--pastel-lavender);" : ""
          }">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
              <span class="badge badge-${g.category}">${cat.icon} ${cat.name} Game</span>
              <span class="badge badge-safe">${g.ageRange}</span>
            </div>
            <div class="card-icon" style="background:${cat.bg};">${g.emoji}</div>
            <h3>${g.title}</h3>
            <p>${g.tagline}</p>
            <div class="card-footer">
              <button class="btn btn-sm ${isCurrent ? "btn-mint" : ""}" data-launch-game="${g.id}">
                ${isCurrent ? "▶ Playing Now" : "▶ Play HTML5 Game"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-launch-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        loadGame(btn.dataset.launchGame, true);
      });
    });
  }

  function loadGame(gameId, shouldScroll) {
    const gameDef = window.KWL_GAMES.find((g) => g.id === gameId) || window.KWL_GAMES[0];
    if (!gameDef) return;

    if (activeGameInstance && typeof activeGameInstance.unmount === "function") {
      activeGameInstance.unmount();
      activeGameInstance = null;
    }

    activeGameId = gameDef.id;
    const cat = window.KWL.CATEGORIES[gameDef.category];

    document.getElementById("stage-game-badge").className = `badge badge-${gameDef.category}`;
    document.getElementById("stage-game-badge").textContent = `${cat.icon} ${cat.name} Game`;
    document.getElementById("stage-game-title").textContent = `${gameDef.emoji} ${gameDef.title}`;
    document.getElementById("stage-game-desc").textContent = gameDef.description;

    document.getElementById("stage-game-instructions").innerHTML = gameDef.instructions
      .map((step) => `<li>${step}</li>`)
      .join("");

    document.getElementById("stage-game-safety").innerHTML = gameDef.safety
      .map((tip) => `<li>${tip}</li>`)
      .join("");

    const mountTarget = document.getElementById("game-stage-mount");
    mountTarget.innerHTML = "";

    const mod = gameDef.factory();
    if (mod && typeof mod.mount === "function") {
      activeGameInstance = mod.mount(mountTarget);
    }

    // Update URL query cleanly without reloading
    const url = new URL(window.location.href);
    url.searchParams.set("game", gameDef.id);
    window.history.replaceState({}, "", url.toString());

    const activeFilter = document.querySelector("#game-category-pills .filter-pill.active");
    renderGameSelector(activeFilter ? activeFilter.dataset.cat : "all");

    if (shouldScroll) {
      document.getElementById("game-stage-section").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Category filter pills
    const pills = document.getElementById("game-category-pills");
    if (pills) {
      pills.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          pills.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
          pill.classList.add("active");
          const cat = pill.dataset.cat;
          renderGameSelector(cat);
          if (cat !== "all") {
            loadGame(cat, false);
          }
        });
      });
    }

    // Sound toggle button
    const soundBtn = document.getElementById("btn-sound-toggle");
    function syncSoundBtn() {
      const on = window.KWL.getProfile().soundOn;
      soundBtn.textContent = on ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    }
    if (soundBtn) {
      syncSoundBtn();
      soundBtn.addEventListener("click", () => {
        const p = window.KWL.getProfile();
        p.soundOn = !p.soundOn;
        window.KWL.saveProfile(p);
        syncSoundBtn();
        if (p.soundOn) window.KWL.playTone("pop");
      });
    }

    // Restart active game
    const restartBtn = document.getElementById("btn-game-restart");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        if (activeGameId) loadGame(activeGameId, false);
      });
    }

    // Initial game from URL (?game=physics or ?cat=coding)
    const initial = window.KWL.getQueryParam("game") || window.KWL.getQueryParam("cat") || "chemistry";
    loadGame(initial, false);
  });
})();
