const el = {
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
  quitQuizBtn: document.getElementById("quitQuizBtn")
};

let activeQuiz = null;
let timerInterval = null;

// ---------- Question generator ----------
function buildQuestionsForLevel(levelNumber) {
  const currentLevel = quizData.find((l) => l.level === levelNumber);
  const allSentences = quizData.flatMap((l) => l.sentences);
  const allVocab = quizData.flatMap((l) => l.vocab);
  const pool = [];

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

// ---------- Quiz flow ----------
function startLevelQuiz(levelNumber) {
  const levelObj = quizData.find((l) => l.level === levelNumber);
  activeQuiz = {
    levelNumber,
    levelObj,
    questions: buildQuestionsForLevel(levelNumber),
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    timeLeft: QUIZ_CONFIG.durationSeconds,
    tabSwitches: 0,
    answeredCurrent: false,
    finished: false
  };

  renderQuestion();
  startTimer();
}

function startTimer() {
  clearInterval(timerInterval);
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    if (!activeQuiz || activeQuiz.finished) {
      clearInterval(timerInterval);
      return;
    }
    activeQuiz.timeLeft -= 1;
    updateTimerDisplay();

    if (activeQuiz.timeLeft <= 0) {
      finishQuiz("সময় শেষ হয়ে যাওয়ায় কুইজ জমা দেওয়া হয়েছে।");
    }
  }, 1000);
}

function updateTimerDisplay() {
  const sec = Math.max(0, activeQuiz.timeLeft);
  const mins = String(Math.floor(sec / 60)).padStart(2, "0");
  const rem = String(sec % 60).padStart(2, "0");
  el.timerText.textContent = `${mins}:${rem}`;
  el.timerBox.classList.toggle("danger", sec <= 15);
}

function renderQuestion() {
  const qz = activeQuiz;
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
  const qz = activeQuiz;
  if (!qz || qz.finished || qz.answeredCurrent) return;
  qz.answeredCurrent = true;

  el.optionsContainer.querySelectorAll(".option-btn").forEach((b) => {
    b.disabled = true;
    if (b.textContent === correctText) b.classList.add("correct");
  });

  if (chosenText === correctText) {
    qz.score += QUIZ_CONFIG.pointsPerCorrect;
    qz.correctCount += 1;
    el.liveQuizScore.textContent = `বর্তমান স্কোর: ${qz.score}`;
  } else {
    clickedBtn.classList.add("wrong");
  }

  setTimeout(() => {
    if (qz.finished) return;
    if (qz.currentIndex + 1 < qz.questions.length) {
      qz.currentIndex += 1;
      renderQuestion();
    } else {
      finishQuiz("সব প্রশ্নের উত্তর সম্পন্ন হয়েছে!");
    }
  }, 750);
}

async function finishQuiz(reasonMessage) {
  const qz = activeQuiz;
  if (!qz || qz.finished) return;
  qz.finished = true;
  clearInterval(timerInterval);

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

  sessionStorage.setItem(
    STORAGE_KEYS.LAST_RESULT,
    JSON.stringify({
      levelNumber: qz.levelNumber,
      pattern: qz.levelObj.pattern,
      score: qz.score,
      correctCount: qz.correctCount,
      total: qz.questions.length,
      rank: getMyRank(),
      reason: reasonMessage
    })
  );

  location.replace("result.html");
}

// ---------- Anti-cheat ----------
document.addEventListener("visibilitychange", () => {
  const qz = activeQuiz;
  if (!qz || qz.finished || !document.hidden) return;

  qz.tabSwitches += 1;
  if (qz.tabSwitches >= QUIZ_CONFIG.maxTabSwitchesAllowed) {
    finishQuiz("এক্সাম চলাকালীন একাধিকবার ট্যাব বা স্ক্রিন ছাড়ায় এক্সাম স্বয়ংক্রিয়ভাবে জমা হয়েছে।");
  } else {
    el.securityWarningBanner.classList.remove("hidden");
    el.securityWarningBanner.textContent =
      `⚠️ সতর্কতা (${qz.tabSwitches}/${QUIZ_CONFIG.maxTabSwitchesAllowed}): এক্সাম চলাকালীন বের হলে পরের বার এক্সাম অটো-সাবমিট হয়ে যাবে!`;
  }
});

el.quitQuizBtn.addEventListener("click", () => {
  if (activeQuiz) activeQuiz.finished = true;
  clearInterval(timerInterval);
  location.replace("dashboard.html");
});

// ---------- Init ----------
if (requireProfile()) {
  const level = Number(new URLSearchParams(location.search).get("level"));
  if (quizData.some((l) => l.level === level)) {
    startLevelQuiz(level);
  } else {
    location.replace("dashboard.html");
  }
}