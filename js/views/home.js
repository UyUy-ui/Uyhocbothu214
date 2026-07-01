// ==========================================================================
// VIEWS/HOME.JS — Trang chủ giới thiệu
// ==========================================================================
import { getAllRadicals } from "../data.js";
import { getProgress, getLearnedCount, toggleFavorite } from "../storage.js";
import { computeLevel } from "../xpEngine.js";
import { renderRadicalGrid, attachRadicalCardEvents } from "../components/radicalCard.js";

const FEATURES = [
  {
    route: "/list",
    title: "214 Bộ Thủ",
    desc: "Duyệt, tìm kiếm và lọc toàn bộ bộ thủ Khang Hi.",
    icon: `<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`,
  },
  {
    route: "/flashcard",
    title: "Flashcard",
    desc: "Lật thẻ ghi nhớ, đánh dấu đã nhớ / chưa nhớ.",
    icon: `<rect x="4" y="5" width="14" height="16" rx="2" transform="rotate(-8 11 13)"/><rect x="6" y="4" width="14" height="16" rx="2"/>`,
  },
  {
    route: "/quiz",
    title: "Kiểm tra",
    desc: "5 dạng câu hỏi trắc nghiệm để tự kiểm tra kiến thức.",
    icon: `<path d="M9 9a3 3 0 1 1 4 2.8c-.8.4-1.3 1.1-1.3 2.2"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/>`,
  },
  {
    route: "/progress",
    title: "Tiến độ & Huy hiệu",
    desc: "Theo dõi XP, cấp độ, chuỗi ngày học và thành tựu.",
    icon: `<path d="M4 20V10M12 20V4M20 20v-7"/>`,
  },
];

function renderStats() {
  const progress = getProgress();
  const total = getAllRadicals().length || 214;
  const learned = getLearnedCount();
  const { level } = computeLevel(progress.xp);

  const stats = [
    { label: "Đã học", value: `${learned}/${total}`, icon: `<path d="M20 6 9 17l-5-5"/>` },
    { label: "XP tích luỹ", value: progress.xp, icon: `<path d="M12 2 15 9l7 1-5 5 1.5 7L12 18l-6.5 4L7 15 2 10l7-1 3-7Z"/>` },
    { label: "Cấp độ", value: level, icon: `<path d="M12 2v20M2 12h20"/>` },
    { label: "Chuỗi ngày", value: `${progress.streak} 🔥`, icon: `<path d="M12 2c1 3-2 4-2 7a4 4 0 0 0 8 0c1.5 1.5 2 3.5 2 5.5A8 8 0 1 1 8 6.5C9.5 5 10.5 4 12 2Z"/>` },
  ];

  return stats
    .map(
      (s) => `
    <div class="card stat-card">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${s.icon}</svg>
      <span class="stat-value">${s.value}</span>
      <span class="stat-label">${s.label}</span>
    </div>`
    )
    .join("");
}

function renderFeatures() {
  return FEATURES.map(
    (f) => `
    <a href="#${f.route}" data-nav class="card card-hover feature-card">
      <div class="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${f.icon}</svg></div>
      <h3>${f.title}</h3>
      <p>${f.desc}</p>
    </a>`
  ).join("");
}

function pickContinueLearning() {
  const all = getAllRadicals();
  const progress = getProgress();
  // Ưu tiên bộ thủ chưa học, theo đúng thứ tự số hiệu — giúp học có hệ thống từ đầu.
  const notLearned = all.filter((r) => progress.learned[r.id]?.status !== "known");
  return (notLearned.length ? notLearned : all).slice(0, 6);
}

export async function init() {
  const statsEl = document.getElementById("home-stats");
  const featuresEl = document.getElementById("home-features");
  const continueEl = document.getElementById("home-continue");

  if (statsEl) statsEl.innerHTML = renderStats();
  if (featuresEl) featuresEl.innerHTML = renderFeatures();

  if (continueEl) {
    renderRadicalGrid(continueEl, pickContinueLearning());
    attachRadicalCardEvents(continueEl, {
      onFavToggle: (id, btn) => {
        const active = toggleFavorite(id);
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.querySelector("svg").setAttribute("fill", active ? "currentColor" : "none");
      },
    });
  }
}
