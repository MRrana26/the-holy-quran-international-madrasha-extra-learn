if (requireProfile()) {
  renderHeader("result");

  let result = null;
  try {
    result = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.LAST_RESULT) || "null");
  } catch (_) {}

  if (!result) {
    location.replace("dashboard.html");
  } else {
    document.getElementById("resultBadge").textContent =
      result.score >= 70 ? "চমৎকার স্কোর!" : "প্র্যাকটিস চালিয়ে যাও!";
    document.getElementById("resultTitle").textContent = `${result.pattern} — ফলাফল`;
    document.getElementById("resultReason").textContent = result.reason;
    document.getElementById("finalScoreText").textContent = `${result.score} pts`;
    document.getElementById("correctCountText").textContent = `${result.correctCount} / ${result.total}`;
    document.getElementById("newRankText").textContent = result.rank ? `#${result.rank}` : "#1";
    document.getElementById("replayLevelBtn").href = `quiz.html?level=${result.levelNumber}`;
  }
}