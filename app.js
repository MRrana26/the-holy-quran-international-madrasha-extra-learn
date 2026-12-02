const STORAGE_KEYS = {
  PROFILE: "eq_student_profile_v1",
  PROGRESS: "eq_student_progress_v1"
};

// Optional MongoDB API endpoint (used in Step 4 when deployed on Vercel/Netlify)
const API_ENDPOINT = "/api/leaderboard";

const QUIZ_CONFIG = {
  questionsPerLevel: 10,
  durationSeconds: 90,
  pointsPerCorrect: 10,
  maxTabSwitchesAllowed: 2
};

const state = {
  profile: null,
  progress: {
    levelBestScores: {}, // { "1": 80, "2": 90 }
    dailyActivity: {}   // { "2026-12-01": [1, 2] }
  },
  leaderboard: [],
  activeQuiz: null,
  timerInterval: null
};

// DOM Elements
const screens = {
  onboarding: document.getElementById("onboardingScreen"),
  hub: document.getElementById("hubScreen"),
  quiz: document.getElementById("quizScreen"),
  result: document.getElementById("resultScreen")
};

const el = {
  userChip: document.getElementById("userChip"),
  chipName: document.getElementById("chipName"),
  chipInfo: document.getElementById("chipInfo"),
  editProfileBtn: document.getElementById("editProfileBtn"),
  profileForm: document.getElementById("profileForm"),
  studentName: document.getElementById("studentName"),
  studentAge: document.getElementById("studentAge"),
  studentClass: document.getElementById("studentClass"),
  totalScoreDisplay: document.getElementById("totalScoreDisplay"),
  rankDisplay: document.getElementById("rankDisplay"),
  completedLevelsDisplay: document.getElementById("completedLevelsDisplay"),
  todayProgressDisplay: document.getElementById("todayProgressDisplay"),
  todayProgressBar: document.getElementById("todayProgressBar"),
  syncStatus: document.getElementById("syncStatus"),
  levelsGrid: document.getElementById("levelsGrid"),
  leaderboardList: document.getElementById("leaderboardList"),
  refreshLeaderboardBtn: document.getElementById("refreshLeaderboardBtn"),
  quizLevelBadge: document.getElementById("quizLevelBadge"),
  quizQuestionCounter: document.getElementById("quizQuestionCounter"),
  timerBox: document.getElementById("timerBox"),
  timerText: document.getElementById("timerText"),
  quizProgressFill: document.getElementById("quizProgressFill"),
  securityWarningBanner: document.getElementById("securityWarningBanner"),
  questionTypeTag: document.getElementById("questionTypeTag"),
  questionPrompt: document.getElementById("questionPrompt"),
  optionsContainer: document.getElementById("optionsContainer"),
  liveQuizScore: document.getElementById("liveQuizScore"),
  quitQuizBtn: document.getElementById("quitQuizBtn"),
  resultBadge: document.getElementById("resultBadge"),
  resultTitle: document.getElementById("resultTitle"),
  resultReason: document.getElementById("resultReason"),
  finalScoreText: document.getElementById("finalScoreText"),
  correctCountText: document.getElementById("correctCountText"),
  newRankText: document.getElementById("newRankText"),
  replayLevelBtn: document.getElementById("replayLevelBtn"),
  backToHubBtn: document.getElementById("backToHubBtn")
};

// Utility functions
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function showScreen(screenName) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[screenName].classList.add("active");
}

function loadLocalData() {
  const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
  if (savedProfile) {
    state.profile = JSON.parse(savedProfile);
  }

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRESS) || "null");
    state.progress = {
      levelBestScores: saved?.levelBestScores || {},
      dailyActivity: saved?.dailyActivity || {}
    };
  } catch (_) {
    state.progress = { levelBestScores: {}, dailyActivity: {} };
  }
  state.leaderboard = [];
}

function saveLocalData() {
  if (state.profile) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
  }
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(state.progress));
}

function mergeRemoteProgress(remote) {
  if (!remote) return;
  const scores = state.progress.levelBestScores;
  Object.entries(remote.levelBestScores || {}).forEach(([lvl, val]) => {
    scores[lvl] = Math.max(Number(scores[lvl] || 0), Number(val || 0));
  });
  const daily = state.progress.dailyActivity;
  Object.entries(remote.dailyActivity || {}).forEach(([day, levels]) => {
    daily[day] = [...new Set([...(daily[day] || []), ...levels])];
  });
  saveLocalData();
}

function getTotalScore(progressObj = state.progress) {
  const scores = Object.values(progressObj.levelBestScores || {});
  return scores.reduce((sum, val) => sum + Number(val || 0), 0);
}

function getCompletedCount(progressObj = state.progress) {
  const scores = progressObj.levelBestScores || {};
  return Object.values(scores).filter((val) => Number(val) > 0).length;
}

function syncCurrentUserToLeaderboard() {
  if (!state.profile) return;
  const totalScore = getTotalScore();
  const completedLevels = getCompletedCount();

  const existingIndex = state.leaderboard.findIndex(
    (entry) => entry.studentId === state.profile.studentId
  );

  const record = {
    studentId: state.profile.studentId,
    name: state.profile.name,
    age: state.profile.age,
    className: state.profile.className,
    totalScore,
    completedLevels,
    updatedAt: new Date().toISOString()
  };

  if (existingIndex >= 0) {
    state.leaderboard[existingIndex] = record;
  } else {
    state.leaderboard.push(record);
  }

  state.leaderboard.sort((a, b) => b.totalScore - a.totalScore || b.completedLevels - a.completedLevels);
}

async function fetchRemoteLeaderboard() {
  try {
    const url = `${API_ENDPOINT}?studentId=${encodeURIComponent(state.profile?.studentId || "")}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    if (Array.isArray(data.leaderboard)) {
      state.leaderboard = data.leaderboard;
      mergeRemoteProgress(data.me);
      el.syncStatus.textContent = "Server লাইভ কানেক্টেড";
      el.syncStatus.classList.add("live");
      renderLeaderboard();
      renderHubStats();
      renderLevelsGrid();
    }
  } catch (_) {
    el.syncStatus.textContent = "সার্ভার সংযোগ পাওয়া যায়নি";
    el.syncStatus.classList.remove("live");
  }
}

async function pushScoreToRemote() {
  if (!state.profile) return;
  try {
    const res = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: state.profile.studentId,
        name: state.profile.name,
        age: state.profile.age,
        className: state.profile.className,
        levelBestScores: state.progress.levelBestScores,
        dailyActivity: state.progress.dailyActivity
      })
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.leaderboard)) {
        state.leaderboard = data.leaderboard;
        mergeRemoteProgress(data.me);
      }
    }
  } catch (_) {
    // নেটওয়ার্ক না থাকলে প্রগ্রেস লোকালে সেভ থাকে, পরের কুইজ শেষে আবার সিঙ্ক হবে
  }
}

// Rendering UI
function renderUserChip() {
  if (!state.profile) {
    el.userChip.classList.add("hidden");
    return;
  }
  el.userChip.classList.remove("hidden");
  el.chipName.textContent = state.profile.name;
  el.chipInfo.textContent = `${state.profile.className} • ${state.profile.age} বছর`;
}

function renderHubStats() {
  const totalScore = getTotalScore();
  const completed = getCompletedCount();
  const todayKey = getTodayKey();
  const todayLevels = state.progress.dailyActivity?.[todayKey] || [];
  const todayPercent = Math.min(100, Math.round((todayLevels.length / 12) * 100));

  el.totalScoreDisplay.textContent = totalScore;
  el.completedLevelsDisplay.textContent = `${completed} / ${quizData.length}`;
  el.todayProgressDisplay.textContent = `${todayPercent}%`;
  el.todayProgressBar.style.width = `${todayPercent}%`;

  const myIndex = state.leaderboard.findIndex(
    (item) => item.studentId === state.profile?.studentId
  );
  el.rankDisplay.textContent = myIndex >= 0 ? `#${myIndex + 1}` : "#1";
}

function renderLevelsGrid() {
  el.levelsGrid.innerHTML = "";
  quizData.forEach((lvl) => {
    const best = Number(state.progress.levelBestScores?.[lvl.level] || 0);
    const isCompleted = best > 0;

    const tile = document.createElement("div");
    tile.className = `level-tile ${isCompleted ? "completed" : ""}`;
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
    tile.addEventListener("click", () => startLevelQuiz(lvl.level));
    el.levelsGrid.appendChild(tile);
  });
}

function renderLeaderboard() {
  el.leaderboardList.innerHTML = "";
  if (!state.leaderboard.length) {
    el.leaderboardList.innerHTML = `<p class="muted">এখনো কোনো স্কোর জমা হয়নি। প্রথম কুইজ খেলে শীর্ষে ওঠো!</p>`;
    return;
  }

  state.leaderboard.slice(0, 15).forEach((entry, idx) => {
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
    el.leaderboardList.appendChild(row);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function openHub() {
  renderUserChip();
  syncCurrentUserToLeaderboard();
  renderHubStats();
  renderLevelsGrid();
  renderLeaderboard();
  showScreen("hub");
  fetchRemoteLeaderboard();
}

// Question Generator
function buildQuestionsForLevel(levelNumber) {
  const currentLevel = quizData.find((l) => l.level === levelNumber);
  const allSentences = quizData.flatMap((l) => l.sentences);
  const allVocab = quizData.flatMap((l) => l.vocab);

  const pool = [];

  // 1. Bangla -> English sentence questions
  currentLevel.sentences.forEach((item) => {
    const distractors = shuffleArray(
      allSentences.filter((s) => s.en !== item.en).map((s) => s.en)
    ).slice(0, 3);
    pool.push({
      type: "বাংলা থেকে ইংরেজি বাক্য",
      prompt: item.bn,
      correct: item.en,
      options: shuffleArray([item.en, ...distractors])
    });
  });

  // 2. English -> Bangla sentence questions
  currentLevel.sentences.forEach((item) => {
    const distractors = shuffleArray(
      allSentences.filter((s) => s.bn !== item.bn).map((s) => s.bn)
    ).slice(0, 3);
    pool.push({
      type: "ইংরেজি থেকে বাংলা অর্থ",
      prompt: item.en,
      correct: item.bn,
      options: shuffleArray([item.bn, ...distractors])
    });
  });

  // 3. Vocabulary questions (both directions)
  currentLevel.vocab.forEach((v) => {
    const bnDistractors = shuffleArray(
      allVocab.filter((x) => x.meaning !== v.meaning).map((x) => x.meaning)
    ).slice(0, 3);
    pool.push({
      type: "শব্দার্থ (English → বাংলা)",
      prompt: v.word,
      correct: v.meaning,
      options: shuffleArray([v.meaning, ...bnDistractors])
    });

    const enDistractors = shuffleArray(
      allVocab.filter((x) => x.word !== v.word).map((x) => x.word)
    ).slice(0, 3);
    pool.push({
      type: "শব্দার্থ (বাংলা → English)",
      prompt: v.meaning,
      correct: v.word,
      options: shuffleArray([v.word, ...enDistractors])
    });
  });

  return shuffleArray(pool).slice(0, QUIZ_CONFIG.questionsPerLevel);
}

// Quiz Execution & Anti-Cheat
function requestFullscreenSafe() {
  const elem = document.documentElement;
  if (elem.requestFullscreen && !document.fullscreenElement) {
    elem.requestFullscreen().catch(() => {});
  }
}

function exitFullscreenSafe() {
  if (document.exitFullscreen && document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

function startLevelQuiz(levelNumber) {
  const levelObj = quizData.find((l) => l.level === levelNumber);
  if (!levelObj) return;

  const questions = buildQuestionsForLevel(levelNumber);
  state.activeQuiz = {
    levelNumber,
    levelObj,
    questions,
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    timeLeft: QUIZ_CONFIG.durationSeconds,
    tabSwitches: 0,
    answeredCurrent: false,
    finished: false
  };

  el.securityWarningBanner.classList.add("hidden");
  showScreen("quiz");
  requestFullscreenSafe();
  renderQuestion();
  startTimer();
}

function startTimer() {
  clearInterval(state.timerInterval);
  updateTimerDisplay();

  state.timerInterval = setInterval(() => {
    if (!state.activeQuiz || state.activeQuiz.finished) {
      clearInterval(state.timerInterval);
      return;
    }
    state.activeQuiz.timeLeft -= 1;
    updateTimerDisplay();

    if (state.activeQuiz.timeLeft <= 0) {
      finishQuiz("সময় শেষ হয়ে যাওয়ায় কুইজ জমা দেওয়া হয়েছে।");
    }
  }, 1000);
}

function updateTimerDisplay() {
  if (!state.activeQuiz) return;
  const sec = Math.max(0, state.activeQuiz.timeLeft);
  const mins = String(Math.floor(sec / 60)).padStart(2, "0");
  const rem = String(sec % 60).padStart(2, "0");
  el.timerText.textContent = `${mins}:${rem}`;
  el.timerBox.classList.toggle("danger", sec <= 15);
}

function renderQuestion() {
  const qz = state.activeQuiz;
  const q = qz.questions[qz.currentIndex];
  qz.answeredCurrent = false;

  el.quizLevelBadge.textContent = `Level ${qz.levelNumber} • ${qz.levelObj.pattern}`;
  el.quizQuestionCounter.textContent = `প্রশ্ন ${qz.currentIndex + 1} / ${qz.questions.length}`;
  el.quizProgressFill.style.width = `${((qz.currentIndex + 1) / qz.questions.length) * 100}%`;
  el.questionTypeTag.textContent = q.type;
  el.questionPrompt.textContent = q.prompt;
  el.liveQuizScore.textContent = `বর্তমান স্কোর: ${qz.score}`;

  el.optionsContainer.innerHTML = "";
  q.options.forEach((optText) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = optText;
    btn.addEventListener("click", () => handleSelectOption(btn, optText, q.correct));
    el.optionsContainer.appendChild(btn);
  });
}

function handleSelectOption(clickedBtn, chosenText, correctText) {
  const qz = state.activeQuiz;
  if (!qz || qz.finished || qz.answeredCurrent) return;
  qz.answeredCurrent = true;

  const allBtns = el.optionsContainer.querySelectorAll(".option-btn");
  allBtns.forEach((b) => {
    b.disabled = true;
    if (b.textContent === correctText) {
      b.classList.add("correct");
    }
  });

  if (chosenText === correctText) {
    qz.score += QUIZ_CONFIG.pointsPerCorrect;
    qz.correctCount += 1;
    el.liveQuizScore.textContent = `বর্তমান স্কোর: ${qz.score}`;
  } else {
    clickedBtn.classList.add("wrong");
  }

  setTimeout(() => {
    if (!qz || qz.finished) return;
    if (qz.currentIndex + 1 < qz.questions.length) {
      qz.currentIndex += 1;
      renderQuestion();
    } else {
      finishQuiz("সব প্রশ্নের উত্তর সম্পন্ন হয়েছে!");
    }
  }, 750);
}

async function finishQuiz(reasonMessage) {
  const qz = state.activeQuiz;
  if (!qz || qz.finished) return;
  qz.finished = true;
  clearInterval(state.timerInterval);
  exitFullscreenSafe();

  const lvlKey = String(qz.levelNumber);
  const prevBest = Number(state.progress.levelBestScores[lvlKey] || 0);
  if (qz.score > prevBest) {
    state.progress.levelBestScores[lvlKey] = qz.score;
  }

  const todayKey = getTodayKey();
  if (!state.progress.dailyActivity[todayKey]) {
    state.progress.dailyActivity[todayKey] = [];
  }
  if (!state.progress.dailyActivity[todayKey].includes(qz.levelNumber)) {
    state.progress.dailyActivity[todayKey].push(qz.levelNumber);
  }

  saveLocalData();
  syncCurrentUserToLeaderboard();
  await pushScoreToRemote();

  const myRankIndex = state.leaderboard.findIndex(
    (entry) => entry.studentId === state.profile.studentId
  );

  el.resultBadge.textContent = qz.score >= 70 ? "চমৎকার স্কোর!" : "প্র্যাকটিস চালিয়ে যাও!";
  el.resultTitle.textContent = `${qz.levelObj.pattern} — ফলাফল`;
  el.resultReason.textContent = reasonMessage;
  el.finalScoreText.textContent = `${qz.score} pts`;
  el.correctCountText.textContent = `${qz.correctCount} / ${qz.questions.length}`;
  el.newRankText.textContent = myRankIndex >= 0 ? `#${myRankIndex + 1}` : "#1";

  showScreen("result");
}

// Anti-cheat listener when user leaves tab/window during active quiz
document.addEventListener("visibilitychange", () => {
  const qz = state.activeQuiz;
  if (!qz || qz.finished) return;

  if (document.hidden) {
    qz.tabSwitches += 1;
    if (qz.tabSwitches >= QUIZ_CONFIG.maxTabSwitchesAllowed) {
      finishQuiz("এক্সাম চলাকালীন একাধিকবার ট্যাব বা স্ক্রিন ছাড়ায় এক্সাম স্বয়ংক্রিয়ভাবে জমা হয়েছে।");
    } else {
      el.securityWarningBanner.classList.remove("hidden");
      el.securityWarningBanner.textContent = `⚠️ সতর্কতা (${qz.tabSwitches}/${QUIZ_CONFIG.maxTabSwitchesAllowed}): এক্সাম চলাকালীন বের হলে পরের বার এক্সাম অটো-সাবমিট হয়ে যাবে!`;
    }
  }
});

// Event Listeners
el.profileForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = el.studentName.value.trim();
  const age = Number(el.studentAge.value);
  const className = el.studentClass.value.trim();

  if (!name || !age || !className) return;

  const existingId = state.profile?.studentId || `stu_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  state.profile = {
    studentId: existingId,
    name,
    age,
    className
  };

  saveLocalData();
  openHub();
});

el.editProfileBtn.addEventListener("click", () => {
  if (state.profile) {
    el.studentName.value = state.profile.name;
    el.studentAge.value = state.profile.age;
    el.studentClass.value = state.profile.className;
  }
  showScreen("onboarding");
});

el.quitQuizBtn.addEventListener("click", () => {
  if (!state.activeQuiz || state.activeQuiz.finished) return;
  state.activeQuiz.finished = true;
  clearInterval(state.timerInterval);
  exitFullscreenSafe();
  openHub();
});

el.replayLevelBtn.addEventListener("click", () => {
  if (!state.activeQuiz) return;
  startLevelQuiz(state.activeQuiz.levelNumber);
});

el.backToHubBtn.addEventListener("click", () => {
  openHub();
});

el.refreshLeaderboardBtn.addEventListener("click", () => {
  syncCurrentUserToLeaderboard();
  renderHubStats();
  renderLeaderboard();
  fetchRemoteLeaderboard();
});

// Initialize App
(function init() {
  loadLocalData();
  if (state.profile) {
    openHub();
  } else {
    showScreen("onboarding");
  }
})();