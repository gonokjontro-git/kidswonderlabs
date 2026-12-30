/* ==========================================================================
   Puzzle HTML5 Game: Prism Tube Sort
   Inspired by KidsWonderLabs' color sorting puzzles! 6 escalating levels.
   ========================================================================== */

window.KWL_GAME_PUZZLE = {
  mount(container) {
    const COLORS = {
      R: { hex: "#ff6b6b", name: "Coral" },
      Y: { hex: "#ffc93c", name: "Sun" },
      M: { hex: "#3ccf9f", name: "Mint" },
      V: { hex: "#7b5cff", name: "Violet" },
      B: { hex: "#4d96ff", name: "Sky" },
      P: { hex: "#e85aad", name: "Berry" }
    };

    const LEVELS = [
      {
        name: "Level 1: Warm-Up Trio",
        tubes: [
          ["R", "Y", "R", "Y"],
          ["Y", "R", "Y", "R"],
          []
        ]
      },
      {
        name: "Level 2: Rainbow Swirl",
        tubes: [
          ["R", "M", "Y", "R"],
          ["Y", "R", "M", "Y"],
          ["M", "Y", "R", "M"],
          [],
          []
        ]
      },
      {
        name: "Level 3: Lab Quartet",
        tubes: [
          ["V", "R", "M", "Y"],
          ["Y", "V", "R", "M"],
          ["M", "Y", "V", "R"],
          ["R", "M", "Y", "V"],
          [],
          []
        ]
      },
      {
        name: "Level 4: Double Mix",
        tubes: [
          ["B", "P", "Y", "M"],
          ["M", "B", "P", "Y"],
          ["Y", "B", "M", "P"],
          ["P", "Y", "B", "M"],
          [],
          []
        ]
      },
      {
        name: "Level 5: Five-Color Prism",
        tubes: [
          ["R", "B", "Y", "V"],
          ["M", "R", "V", "B"],
          ["Y", "M", "B", "R"],
          ["V", "Y", "M", "B"],
          ["R", "V", "Y", "M"],
          [],
          []
        ]
      },
      {
        name: "Level 6: Grand Master Sorter",
        tubes: [
          ["P", "R", "B", "M"],
          ["Y", "V", "P", "R"],
          ["M", "Y", "V", "B"],
          ["B", "M", "R", "Y"],
          ["V", "P", "Y", "M"],
          ["R", "B", "V", "P"],
          [],
          []
        ]
      }
    ];

    let levelIdx = 0;
    let tubes = [];
    let history = [];
    let selectedIdx = -1;
    let moves = 0;
    let won = false;

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
        <strong id="puz-level-label" style="font-size:1.05rem;"></strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="badge badge-puzzle" id="puz-moves-badge">Moves: 0</span>
          <button id="puz-undo-btn" class="btn btn-white btn-sm">↩ Undo</button>
          <button id="puz-hint-btn" class="btn btn-sun btn-sm">💡 Hint</button>
          <button id="puz-prev-btn" class="btn btn-white btn-sm">◀</button>
          <button id="puz-next-btn" class="btn btn-white btn-sm">▶</button>
        </div>
      </div>
      <div id="puz-board" style="
        min-height:310px;background:linear-gradient(180deg,#f5f9ff,#e7f2ff);
        border:2px solid #d3e9ff;border-radius:20px;padding:28px 16px;
        display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:22px;
      "></div>
      <div id="puz-status" style="margin-top:12px;padding:12px 16px;background:#fff;border-radius:14px;border:2px solid #d3e9ff;font-weight:800;color:var(--ink-soft);">
        🧩 Tap a test tube to pick up its top color, then tap another tube to pour!
      </div>
    `;

    const boardEl = container.querySelector("#puz-board");
    const levelLabel = container.querySelector("#puz-level-label");
    const movesBadge = container.querySelector("#puz-moves-badge");
    const statusEl = container.querySelector("#puz-status");

    function cloneTubes(arr) {
      return arr.map((t) => [...t]);
    }

    function isTubeSolved(t) {
      return t.length === 0 || (t.length === 4 && t.every((c) => c === t[0]));
    }

    function canPour(fromIdx, toIdx) {
      if (fromIdx === toIdx) return false;
      const src = tubes[fromIdx];
      const dst = tubes[toIdx];
      if (!src.length || dst.length >= 4) return false;
      if (dst.length === 0) return true;
      return src[src.length - 1] === dst[dst.length - 1];
    }

    function loadLevel(idx) {
      levelIdx = (idx + LEVELS.length) % LEVELS.length;
      tubes = cloneTubes(LEVELS[levelIdx].tubes);
      history = [];
      selectedIdx = -1;
      moves = 0;
      won = false;
      levelLabel.textContent = `🧩 ${LEVELS[levelIdx].name} (${levelIdx + 1}/${LEVELS.length})`;
      movesBadge.textContent = `Moves: 0`;
      statusEl.textContent = "🧩 Sort the layers until every filled tube holds ONE pure color!";
      renderBoard();
    }

    function handleTubeClick(idx) {
      if (won) return;

      if (selectedIdx === -1) {
        if (tubes[idx].length === 0) return;
        selectedIdx = idx;
        window.KWL.playTone("pop");
        renderBoard();
        return;
      }

      if (selectedIdx === idx) {
        selectedIdx = -1;
        renderBoard();
        return;
      }

      if (canPour(selectedIdx, idx)) {
        history.push(cloneTubes(tubes));
        const src = tubes[selectedIdx];
        const dst = tubes[idx];
        const color = src[src.length - 1];
        // Pour all contiguous matching top layers that fit
        while (src.length && src[src.length - 1] === color && dst.length < 4) {
          dst.push(src.pop());
        }
        moves++;
        movesBadge.textContent = `Moves: ${moves}`;
        selectedIdx = -1;
        window.KWL.playTone("boing");
        renderBoard();

        if (tubes.every(isTubeSolved)) {
          won = true;
          statusEl.textContent = `🎉 Brilliant Sorting! Solved in ${moves} moves!`;
          window.KWL.burstConfetti();
          window.KWL.addStars(6, `Solved ${LEVELS[levelIdx].name}!`);
          setTimeout(() => {
            if (levelIdx < LEVELS.length - 1) loadLevel(levelIdx + 1);
          }, 1600);
        }
      } else {
        statusEl.textContent = "💡 You can only pour into an EMPTY tube or on top of the SAME color!";
        selectedIdx = -1;
        window.KWL.playTone("oops");
        renderBoard();
      }
    }

    function showHint() {
      if (won) return;
      for (let i = 0; i < tubes.length; i++) {
        if (tubes[i].length === 0 || (tubes[i].length === 4 && isTubeSolved(tubes[i]))) continue;
        for (let j = 0; j < tubes.length; j++) {
          if (canPour(i, j)) {
            // Avoid pointless pouring a uniform tube into an empty tube
            const uniformSrc = tubes[i].every((c) => c === tubes[i][0]);
            if (uniformSrc && tubes[j].length === 0) continue;
            statusEl.textContent = `💡 Hint: Try pouring Tube #${i + 1} into Tube #${j + 1}!`;
            selectedIdx = i;
            renderBoard();
            window.KWL.playTone("pop");
            return;
          }
        }
      }
      statusEl.textContent = "🤔 Looks tricky! Try tapping Undo or Restarting this level.";
    }

    function renderBoard() {
      boardEl.innerHTML = tubes
        .map((t, idx) => {
          const isSel = idx === selectedIdx;
          const pureFull = t.length === 4 && isTubeSolved(t);
          const layersHtml = t
            .map(
              (c) => `
                <div style="
                  height:38px;width:100%;background:${COLORS[c].hex};
                  border-top:2px solid rgba(255,255,255,0.45);
                  transition:all .18s ease;
                "></div>
              `
            )
            .join("");

          return `
            <button data-tube="${idx}" aria-label="Test Tube ${idx + 1}" style="
              background:none;border:none;display:flex;flex-direction:column;align-items:center;gap:8px;
              transform:${isSel ? "translateY(-16px)" : "translateY(0)"};
              transition:transform .16s ease;
            ">
              <div style="
                width:58px;height:166px;border-radius:10px 10px 28px 28px;
                border:4px solid ${isSel ? "var(--violet)" : pureFull ? "var(--mint)" : "#1d2547"};
                background:rgba(255,255,255,0.75);
                overflow:hidden;display:flex;flex-direction:column-reverse;
                box-shadow:${isSel ? "0 12px 24px rgba(123,92,255,0.28)" : "0 6px 14px rgba(29,37,71,0.1)"};
              ">
                ${layersHtml}
              </div>
              <span style="font-weight:800;font-size:.82rem;color:${pureFull ? "var(--mint-dark)" : "var(--ink-soft)"};">
                ${pureFull ? "✅ Done" : "#" + (idx + 1)}
              </span>
            </button>
          `;
        })
        .join("");

      boardEl.querySelectorAll("[data-tube]").forEach((btn) => {
        btn.addEventListener("click", () => handleTubeClick(Number(btn.dataset.tube)));
      });
    }

    container.querySelector("#puz-undo-btn").addEventListener("click", () => {
      if (!history.length || won) return;
      tubes = history.pop();
      moves = Math.max(0, moves - 1);
      movesBadge.textContent = `Moves: ${moves}`;
      selectedIdx = -1;
      renderBoard();
      window.KWL.playTone("pop");
    });
    container.querySelector("#puz-hint-btn").addEventListener("click", showHint);
    container.querySelector("#puz-prev-btn").addEventListener("click", () => loadLevel(levelIdx - 1));
    container.querySelector("#puz-next-btn").addEventListener("click", () => loadLevel(levelIdx + 1));

    loadLevel(0);

    return {
      unmount() {}
    };
  }
};
