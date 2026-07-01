// ==========================================================================
// STORAGE.JS — Lớp duy nhất được phép đọc/ghi localStorage trong toàn app.
// Mọi module khác PHẢI thao tác dữ liệu qua các hàm ở đây, không tự ý
// gọi localStorage trực tiếp — giúp dễ bảo trì & đổi nơi lưu trữ sau này.
// ==========================================================================

const KEY_PROGRESS = "radicals214_progress";
const KEY_SETTINGS = "radicals214_settings";
const KEY_QUIZ_HISTORY = "radicals214_quizHistory";

const DEFAULT_PROGRESS = {
  learned: {},        // { [id]: { status: 'learning'|'known', box, lastReview, reviewCount } }
  favorites: [],       // [id, id, ...]
  xp: 0,
  streak: 0,
  longestStreak: 0,
  lastStudyDate: null, // 'YYYY-MM-DD'
  studyDates: [],       // lịch sử các ngày có học, dùng vẽ biểu đồ
  badges: [],           // ['ten_radicals', ...]
  quizzesTaken: 0,
  perfectQuizzes: 0,
};

const DEFAULT_SETTINGS = {
  theme: "light",
  sound: true,
};

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function safeParse(raw, fallback) {
  if (!raw) return structuredClone(fallback);
  try {
    const parsed = JSON.parse(raw);
    return { ...structuredClone(fallback), ...parsed };
  } catch (e) {
    console.error("Lỗi đọc dữ liệu localStorage, dùng giá trị mặc định:", e);
    return structuredClone(fallback);
  }
}

// ---------------------------------------------------------------------
// PROGRESS
// ---------------------------------------------------------------------
export function getProgress() {
  return safeParse(localStorage.getItem(KEY_PROGRESS), DEFAULT_PROGRESS);
}

export function saveProgress(progress) {
  localStorage.setItem(KEY_PROGRESS, JSON.stringify(progress));
  return progress;
}

/** Đánh dấu trạng thái học một bộ thủ (dùng cho flashcard / trang chi tiết). */
export function markLearned(id, status = "known") {
  const p = getProgress();
  const prev = p.learned[id];
  p.learned[id] = {
    status,
    box: status === "known" ? Math.min((prev?.box ?? 0) + 1, 5) : Math.max((prev?.box ?? 1) - 1, 0),
    lastReview: new Date().toISOString(),
    reviewCount: (prev?.reviewCount ?? 0) + 1,
  };
  recordStudyToday(p);
  return saveProgress(p);
}

export function isLearned(id) {
  const p = getProgress();
  return p.learned[id]?.status === "known";
}

export function getLearnedCount() {
  const p = getProgress();
  return Object.values(p.learned).filter((v) => v.status === "known").length;
}

export function toggleFavorite(id) {
  const p = getProgress();
  const idx = p.favorites.indexOf(id);
  if (idx === -1) p.favorites.push(id);
  else p.favorites.splice(idx, 1);
  saveProgress(p);
  return p.favorites.includes(id);
}

export function isFavorite(id) {
  return getProgress().favorites.includes(id);
}

/** Cập nhật streak (chuỗi ngày học liên tục) — gọi mỗi khi có hoạt động học. */
export function recordStudyToday(progressRef = null) {
  const p = progressRef ?? getProgress();
  const today = todayStr();
  if (p.lastStudyDate === today) {
    if (!progressRef) saveProgress(p);
    return p;
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  p.streak = p.lastStudyDate === yStr ? p.streak + 1 : 1;
  p.longestStreak = Math.max(p.longestStreak, p.streak);
  p.lastStudyDate = today;
  p.studyDates.push(today);
  if (p.studyDates.length > 60) p.studyDates = p.studyDates.slice(-60);

  if (!progressRef) saveProgress(p);
  return p;
}

export function addXP(amount) {
  const p = getProgress();
  p.xp += amount;
  saveProgress(p);
  return p.xp;
}

export function unlockBadge(badgeId) {
  const p = getProgress();
  if (p.badges.includes(badgeId)) return false;
  p.badges.push(badgeId);
  saveProgress(p);
  return true;
}

export function recordQuizResult(result) {
  const p = getProgress();
  p.quizzesTaken += 1;
  if (result.score === result.total) p.perfectQuizzes += 1;
  recordStudyToday(p);
  saveProgress(p);

  const history = getQuizHistory();
  history.push({ ...result, date: new Date().toISOString() });
  localStorage.setItem(KEY_QUIZ_HISTORY, JSON.stringify(history.slice(-50)));
}

export function getQuizHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY_QUIZ_HISTORY)) || [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------
// SETTINGS
// ---------------------------------------------------------------------
export function getSettings() {
  return safeParse(localStorage.getItem(KEY_SETTINGS), DEFAULT_SETTINGS);
}

export function saveSettings(settings) {
  localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
  return settings;
}

export function updateSetting(key, value) {
  const s = getSettings();
  s[key] = value;
  return saveSettings(s);
}

// ---------------------------------------------------------------------
// RESET / EXPORT / IMPORT
// ---------------------------------------------------------------------
export function resetAllData() {
  localStorage.removeItem(KEY_PROGRESS);
  localStorage.removeItem(KEY_QUIZ_HISTORY);
  // Giữ nguyên cài đặt giao diện (theme, âm thanh) để không gây khó chịu.
}

export function exportAllData() {
  return {
    progress: getProgress(),
    settings: getSettings(),
    quizHistory: getQuizHistory(),
    exportedAt: new Date().toISOString(),
    version: 1,
  };
}

export function importAllData(payload) {
  if (!payload || typeof payload !== "object") throw new Error("Dữ liệu không hợp lệ");
  if (payload.progress) saveProgress({ ...structuredClone(DEFAULT_PROGRESS), ...payload.progress });
  if (payload.settings) saveSettings({ ...structuredClone(DEFAULT_SETTINGS), ...payload.settings });
  if (payload.quizHistory) localStorage.setItem(KEY_QUIZ_HISTORY, JSON.stringify(payload.quizHistory));
}
