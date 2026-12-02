function renderLeaderboard() {
  const list = document.getElementById("leaderboardList");
  list.innerHTML = "";

  if (!state.leaderboard.length) {
    list.innerHTML = `<p class="muted">এখনো কোনো স্কোর জমা হয়নি। প্রথম কুইজ খেলে শীর্ষে ওঠো!</p>`;
    return;
  }

  state.leaderboard.slice(0, 50).forEach((entry, idx) => {
    const isMe = entry.studentId === state.profile?.studentId;
    const row = document.createElement("div");
    row.className = `lb-row ${isMe ? "me" : ""}`;
    row.innerHTML = `
      <div class="lb-left">
        <div class="lb-rank">${idx + 1}</div>
        <div>
          <div class="lb-name">${escapeHtml(entry.name)} ${isMe ? "(আপনি)" : ""}</div>
          <div class="lb-sub">${escapeHtml(entry.className)} • ${entry.completedLevels}/12 লেভেল</div>
        </div>
      </div>
      <div class="lb-score">${entry.totalScore} pts</div>
    `;
    list.appendChild(row);
  });
}

async function loadLeaderboard() {
  syncCurrentUserToLeaderboard();
  renderLeaderboard();
  if (await fetchRemoteLeaderboard()) renderLeaderboard();
}

if (requireProfile()) {
  renderHeader("leaderboard");
  loadLeaderboard();
  document.getElementById("refreshLeaderboardBtn").addEventListener("click", loadLeaderboard);
}