function renderHubStats() {
  const todayLevels = state.progress.dailyActivity?.[getTodayKey()] || [];
  const todayPercent = Math.min(100, Math.round((todayLevels.length / quizData.length) * 100));
  const rank = getMyRank();

  document.getElementById("totalScoreDisplay").textContent = getTotalScore();
  document.getElementById("completedLevelsDisplay").textContent =
    `${getCompletedCount()} / ${quizData.length}`;
  document.getElementById("todayProgressDisplay").textContent = `${todayPercent}%`;
  document.getElementById("todayProgressBar").style.width = `${todayPercent}%`;
  document.getElementById("rankDisplay").textContent = rank ? `#${rank}` : "#1";
}

function renderLevelsGrid() {
  const grid = document.getElementById("levelsGrid");
  grid.innerHTML = "";

  quizData.forEach((lvl) => {
    const best = Number(state.progress.levelBestScores?.[lvl.level] || 0);

    const tile = document.createElement("a");
    tile.href = `quiz.html?level=${lvl.level}`;
    tile.className = `level-tile ${best > 0 ? "completed" : ""}`;
    tile.innerHTML = `
      <div class="level-top">
        <span class="level-num">LEVEL ${lvl.level}</span>
        <span class="level-best">সেরা: ${best}</span>
      </div>
      <div>
        <div class="level-pattern">${lvl.pattern}</div>
        <div class="level-bn">${lvl.title.split("(")[1]?.replace(")", "") || ""}</div>
      </div>
    `;
    grid.appendChild(tile);
  });
}

function renderAll() {
  renderHubStats();
  renderLevelsGrid();
}

if (requireProfile()) {
  renderHeader("dashboard");
  syncCurrentUserToLeaderboard();
  renderAll();
  fetchRemoteLeaderboard().then((ok) => {
    if (ok) renderAll();
  });
}