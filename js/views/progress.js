// ==========================================================================
// VIEWS/PROGRESS.JS — Theo dõi XP, cấp độ, chuỗi ngày học, huy hiệu
// ==========================================================================
import { getAllRadicals } from "../data.js";
import { getProgress, getLearnedCount } from "../storage.js";
import { computeLevel, BADGES } from "../xpEngine.js";

const container = () => document.getElementById("progress-content");

const BADGE_ICON_PATHS = {
  seedling: `<path d="M12 22V12"/><path d="M12 12C6 12 4 8 4 4c6 0 8 3 8 8Z"/><path d="M12 12c6 0 8-4 8-8-6 0-8 3-8 8Z"/>`,
  book: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>`,
  flame: `<path d="M12 2c1 3-2 4-2 7a4 4 0 0 0 8 0c1.5 1.5 2 3.5 2 5.5A8 8 0 1 1 8 6.5C9.5 5 10.5 4 12 2Z"/>`,
  medal: `<circle cx="12" cy="15" r="6"/><path d="m9 10-3-7M15 10l3-7M9 15l1.5 1.5L15 13"/>`,
  crown: `<path d="m2 18 2-11 5 5 3-7 3 7 5-5 2 11Z"/><path d="M2 22h20"/>`,
  calendar: `<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>`,
  "calendar-star": `<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m12 13 1.2 2.4 2.6.4-1.9 1.9.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.9 2.6-.4Z"/>`,
  target: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>`,
  sword: `<path d="m14.5 3.5 6 6L12 18l-4-1-1-4Z"/><path d="M2 22l6-6"/>`,
  star: `<path d="m12 2 3 7 7 1-5 5 1.5 7L12 18l-6.5 4L7 15 2 10l7-1Z"/>`,
};

function renderLevelCard() {
  const progress = getProgress();
  const { level, xpIntoLevel, xpNeeded, percent } = computeLevel(progress.xp);
  return `
    <div class="card level-card">
      <div class="level-ring-wrap">
        <div class="level-badge"><span class="lv-num">${level}</span><span class="lv-label">CẤP ĐỘ</span></div>
        <div class="level-info" style="flex:1;">
          <h3 style="margin-bottom:4px;">Tổng ${progress.xp} XP</h3>
          <div class="xp-text">${xpIntoLevel}/${xpNeeded} XP để lên cấp ${level + 1}</div>
          <div class="progress-bar"><div class="progress-bar-fill gold" style="width:${percent}%"></div></div>
        </div>
      </div>
    </div>`;
}

function renderStreakCard() {
  const progress = getProgress();
  return `
    <div class="card streak-card">
      <svg class="streak-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2c1 3-2 4-2 7a4 4 0 0 0 8 0c1.5 1.5 2 3.5 2 5.5A8 8 0 1 1 8 6.5C9.5 5 10.5 4 12 2Z"/></svg>
      <div>
        <div class="streak-num">${progress.streak}</div>
        <div class="stat-label">Ngày liên tục · Kỷ lục: ${progress.longestStreak}</div>
      </div>
    </div>`;
}

function renderOverallStats() {
  const total = getAllRadicals().length || 214;
  const learned = getLearnedCount();
  const progress = getProgress();
  const percent = Math.round((learned / total) * 100);

  return `
    <div class="card" style="padding:var(--sp-5);margin-bottom:var(--sp-6);">
      <div class="section-title-row" style="margin-bottom:var(--sp-3);">
        <h2 style="font-size:var(--fs-md);margin:0;">Tổng quan 214 bộ thủ</h2>
        <span class="mono" style="font-weight:700;color:var(--color-primary);">${learned}/${total} (${percent}%)</span>
      </div>
      <div class="progress-bar" style="margin-bottom:var(--sp-4);"><div class="progress-bar-fill" style="width:${percent}%"></div></div>
      <div class="icon-row" style="gap:var(--sp-5);flex-wrap:wrap;color:var(--color-text-soft);font-size:var(--fs-sm);">
        <span>📝 ${progress.quizzesTaken} bài kiểm tra đã làm</span>
        <span>🎯 ${progress.perfectQuizzes} lần đạt điểm tuyệt đối</span>
        <span>★ ${progress.favorites.length} bộ yêu thích</span>
      </div>
    </div>`;
}

function renderChart() {
  const progress = getProgress();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    days.push({ label: d.getDate(), active: progress.studyDates.includes(key) });
  }
  return `
    <div class="card chart-card">
      <h3 style="font-size:var(--fs-md);margin:0;">Hoạt động 14 ngày gần nhất</h3>
      <div class="mini-chart">
        ${days
          .map(
            (d) => `
          <div class="bar-col">
            <div class="bar" style="height:${d.active ? 100 : 8}%; background:${d.active ? "var(--color-primary)" : "var(--color-border-strong)"};"></div>
            <span class="bar-label">${d.label}</span>
          </div>`
          )
          .join("")}
      </div>
    </div>`;
}

function renderBadges() {
  const progress = getProgress();
  const cards = BADGES.map((b) => {
    const unlocked = progress.badges.includes(b.id);
    return `
      <div class="card badge-card ${unlocked ? "unlocked" : ""}">
        <div class="badge-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${BADGE_ICON_PATHS[b.icon] ?? BADGE_ICON_PATHS.star}</svg>
        </div>
        <h4>${b.title}</h4>
        <p>${b.desc}</p>
      </div>`;
  }).join("");

  return `
    <div class="section-title-row"><h2>Huy hiệu thành tựu</h2><span class="mono" style="color:var(--color-text-faint);">${progress.badges.length}/${BADGES.length}</span></div>
    <div class="badge-grid">${cards}</div>`;
}

export async function init() {
  container().innerHTML = `
    <div class="progress-overview">
      ${renderLevelCard()}
      ${renderStreakCard()}
    </div>
    ${renderOverallStats()}
    ${renderChart()}
    ${renderBadges()}
  `;
}
