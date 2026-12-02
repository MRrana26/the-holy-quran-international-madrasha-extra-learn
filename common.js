// ---------- Theme ----------
const THEME_KEY = "eq_theme_v1";

function getTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

applyTheme(getTheme());


const STORAGE_KEYS = {
  PROFILE: "eq_student_profile_v1",
  PROGRESS: "eq_student_progress_v1",
  LAST_RESULT: "eq_last_result_v1"
};

const API_ENDPOINT = "/api/leaderboard";

const QUIZ_CONFIG = {
  questionsPerLevel: 10,
  durationSeconds: 90,
  pointsPerCorrect: 10,
  maxTabSwitchesAllowed: 2
};

const state = {
  profile: null,
  progress: { levelBestScores: {}, dailyActivity: {} },
  leaderboard: []
};

// ---------- Utilities ----------
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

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

// ---------- Local data ----------
function loadLocalData() {
  try {
    state.profile = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE) || "null");
  } catch (_) {
    state.profile = null;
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

// প্রোফাইল না থাকলে index.html এ পাঠায়
function requireProfile() {
  loadLocalData();
  if (!state.profile) {
    location.replace("index.html");
    return false;
  }
  return true;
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

function getTotalScore() {
  return Object.values(state.progress.levelBestScores || {}).reduce(
    (sum, val) => sum + Number(val || 0),
    0
  );
}

function getCompletedCount() {
  return Object.values(state.progress.levelBestScores || {}).filter((v) => Number(v) > 0).length;
}

function syncCurrentUserToLeaderboard() {
  if (!state.profile) return;
  const record = {
    studentId: state.profile.studentId,
    name: state.profile.name,
    age: state.profile.age,
    className: state.profile.className,
    totalScore: getTotalScore(),
    completedLevels: getCompletedCount(),
    updatedAt: new Date().toISOString()
  };

  const idx = state.leaderboard.findIndex((e) => e.studentId === record.studentId);
  if (idx >= 0) state.leaderboard[idx] = record;
  else state.leaderboard.push(record);

  state.leaderboard.sort(
    (a, b) => b.totalScore - a.totalScore || b.completedLevels - a.completedLevels
  );
}

function getMyRank() {
  const idx = state.leaderboard.findIndex((e) => e.studentId === state.profile?.studentId);
  return idx >= 0 ? idx + 1 : null;
}

// ---------- Remote ----------
function setSyncStatus(isLive) {
  const pill = document.getElementById("syncStatus");
  if (!pill) return;
  pill.textContent = isLive ? "Server লাইভ কানেক্টেড" : "সার্ভার সংযোগ পাওয়া যায়নি";
  pill.classList.toggle("live", isLive);
}

async function fetchRemoteLeaderboard() {
  try {
    const url = `${API_ENDPOINT}?studentId=${encodeURIComponent(state.profile?.studentId || "")}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    if (!Array.isArray(data.leaderboard)) throw new Error("Bad response");
    state.leaderboard = data.leaderboard;
    mergeRemoteProgress(data.me);
    setSyncStatus(true);
    return true;
  } catch (_) {
    setSyncStatus(false);
    return false;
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

// ---------- Shared header ----------
function renderHeader(activePage, opts = {}) {
  const host = document.getElementById("appHeader");
  if (!host) return;
  const p = state.profile;
  const showNav = p && !opts.hideNav;
  const isDark = document.documentElement.dataset.theme === "dark";

  const link = (href, key, label) =>
    `<a href="${href}" class="nav-link ${activePage === key ? "active" : ""}">${label}</a>`;

  const tab = (href, key, label, icon) => `
    <a href="${href}" class="tab ${activePage === key ? "active" : ""}">
      <svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>
      <span>${label}</span>
    </a>`;

  host.innerHTML = `
    <header class="topbar">
      <a class="brand" href="${p ? "dashboard.html" : "index.html"}">
        <span class="brand-badge">12 LVL</span>
        <div>
          <h1>English Quest</h1>
          <p class="brand-sub">গেমে গেমে ইংরেজি ও শব্দার্থ চর্চা</p>
        </div>
      </a>
      ${showNav ? `
        <nav class="nav-links">
          ${link("dashboard.html", "dashboard", "ড্যাশবোর্ড")}
          ${link("leaderboard.html", "leaderboard", "লিডারবোর্ড")}
        </nav>` : ""}
      <div class="topbar-right">
        ${showNav ? `
          <div class="user-chip">
            <div class="user-meta">
              <span class="user-name">${escapeHtml(p.name)}</span>
              <span class="user-info">${escapeHtml(p.className)} • ${p.age} বছর</span>
            </div>
            <a class="btn btn-ghost btn-sm" href="index.html?edit=1">প্রোফাইল বদলান</a>
          </div>` : ""}
        <button id="themeToggle" class="icon-btn" type="button" aria-label="থিম বদলান">${isDark ? "☀️" : "🌙"}</button>
      </div>
    </header>
    ${showNav ? `
      <nav class="bottom-nav" aria-label="প্রধান নেভিগেশন">
        ${tab("dashboard.html", "dashboard", "ড্যাশবোর্ড", '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>')}
        ${tab("leaderboard.html", "leaderboard", "লিডারবোর্ড", '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>')}
        ${tab("index.html?edit=1", "profile", "প্রোফাইল", '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}
      </nav>` : ""}`;

  document.body.classList.toggle("has-bottom-nav", Boolean(showNav));

  document.getElementById("themeToggle").addEventListener("click", (e) => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
    e.currentTarget.textContent = next === "dark" ? "☀️" : "🌙";
  });
}