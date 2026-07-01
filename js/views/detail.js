// ==========================================================================
// VIEWS/DETAIL.JS — Trang chi tiết một bộ thủ
// ==========================================================================
import { getRadicalById, getRadicalsByIds, THEME_LABELS } from "../data.js";
import { isFavorite, isLearned, toggleFavorite, markLearned } from "../storage.js";
import { grantXP, XP_REWARDS, checkAndUnlockBadges } from "../xpEngine.js";
import { celebrateIfNeeded } from "../ui.js";
import { showToast } from "../toast.js";
import { renderStrokeOrder, replayStrokeOrder, toggleOutline } from "../strokeOrder.js";

let outlineVisible = true;

function renderExamples(radical) {
  if (!radical.examples?.length) return "";
  return `
    <div class="card detail-section">
      <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>Ví dụ chữ Hán chứa bộ này</h2>
      <div class="example-grid">
        ${radical.examples
          .map(
            (ex) => `
          <div class="example-item">
            <div class="hanzi">${ex.char}</div>
            <div class="pinyin">${ex.pinyin}</div>
            <div class="meaning">${ex.meaning}</div>
          </div>`
          )
          .join("")}
      </div>
    </div>`;
}

function renderRelated(radical) {
  const related = getRadicalsByIds(radical.related || []);
  if (!related.length) return "";
  return `
    <div class="card detail-section">
      <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.5 8.5 15.5 15.5"/></svg>Bộ thủ liên quan</h2>
      <div class="related-grid">
        ${related
          .map(
            (r) => `
          <a href="#/detail/${r.id}" data-nav class="related-chip">
            <span class="hanzi">${r.radical}</span>
            <span>${r.hanviet} · ${r.meaning}</span>
          </a>`
          )
          .join("")}
      </div>
    </div>`;
}

function renderContent(radical) {
  const fav = isFavorite(radical.id);
  const learned = isLearned(radical.id);
  const themeLabels = radical.themes.map((t) => THEME_LABELS[t] ?? t);

  return `
    <div class="card detail-hero">
      <div class="detail-visual">
        <div class="detail-hanzi-big">
          <span class="seal ${learned ? "seal-stamped" : ""}">${String(radical.id).padStart(3, "0")}</span>
          <div id="stroke-order-target" style="width:100%;height:100%;"></div>
        </div>
        <div class="stroke-controls">
          <button class="btn btn-outline" id="btn-replay-stroke">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 1 3 6.7"/><path d="M3 17v-5h5"/></svg>
            Phát lại nét
          </button>
          <button class="btn btn-outline" id="btn-toggle-outline">Ẩn nét mờ</button>
        </div>
      </div>

      <div class="detail-info">
        <h1><span class="hanzi">${radical.radical}</span> ${radical.hanviet}</h1>
        <span class="detail-pinyin mono">${radical.pinyin}</span>
        <div class="detail-tags">
          <span class="badge badge-primary">${radical.strokes} nét</span>
          <span class="badge">Bộ số ${radical.id}/214</span>
          ${themeLabels.map((t) => `<span class="badge badge-accent">${t}</span>`).join("")}
        </div>
        <p class="detail-meaning">Nghĩa: <strong>${radical.meaning}</strong></p>
        <div class="detail-actions">
          <button class="btn ${learned ? "btn-primary" : "btn-outline"}" id="btn-mark-learned" data-learned="${learned}">
            ${learned ? "✓ Đã học" : "Đánh dấu đã học"}
          </button>
          <button class="btn btn-outline" id="btn-toggle-fav" data-fav="${fav}">
            ${fav ? "★ Đã yêu thích" : "☆ Thêm vào yêu thích"}
          </button>
          <a href="#/flashcard" data-nav class="btn btn-ghost">Luyện Flashcard →</a>
        </div>
      </div>
    </div>

    <div class="card detail-section">
      <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>Mẹo ghi nhớ</h2>
      <div class="memory-tip-box">${radical.memory_tip}</div>
    </div>

    ${renderExamples(radical)}
    ${renderRelated(radical)}
  `;
}

function wireActions(radical) {
  document.getElementById("btn-toggle-fav")?.addEventListener("click", (e) => {
    const active = toggleFavorite(radical.id);
    e.currentTarget.dataset.fav = String(active);
    e.currentTarget.textContent = active ? "★ Đã yêu thích" : "☆ Thêm vào yêu thích";
    showToast({ type: active ? "success" : "info", title: active ? "Đã thêm vào yêu thích" : "Đã bỏ yêu thích" });
  });

  document.getElementById("btn-mark-learned")?.addEventListener("click", (e) => {
    const alreadyLearned = e.currentTarget.dataset.learned === "true";
    if (alreadyLearned) {
      showToast({ type: "info", title: "Bạn đã học bộ thủ này rồi", message: "Hãy ôn tập lại bằng Flashcard nếu cần." });
      return;
    }
    markLearned(radical.id, "known");
    const xpResult = grantXP(XP_REWARDS.LEARN_RADICAL);
    const newBadges = checkAndUnlockBadges();

    e.currentTarget.dataset.learned = "true";
    e.currentTarget.textContent = "✓ Đã học";
    e.currentTarget.classList.add("btn-primary");
    e.currentTarget.classList.remove("btn-outline");
    document.querySelector(".detail-hanzi-big .seal")?.classList.add("seal-stamped");

    showToast({ type: "success", title: `+${XP_REWARDS.LEARN_RADICAL} XP`, message: `Đã ghi nhớ bộ "${radical.hanviet}"!` });
    celebrateIfNeeded({ leveledUp: xpResult.leveledUp, level: xpResult.level, newBadges });
  });

  document.getElementById("btn-replay-stroke")?.addEventListener("click", replayStrokeOrder);

  document.getElementById("btn-toggle-outline")?.addEventListener("click", (e) => {
    outlineVisible = !outlineVisible;
    toggleOutline(outlineVisible);
    e.currentTarget.textContent = outlineVisible ? "Ẩn nét mờ" : "Hiện nét mờ";
  });
}

export async function init(param) {
  const container = document.getElementById("detail-content");
  const id = Number(param);
  const radical = getRadicalById(id);

  if (!radical) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Không tìm thấy bộ thủ này. <a href="#/list" data-nav style="color:var(--color-primary);font-weight:700;">Quay lại danh sách</a></p>
      </div>`;
    return;
  }

  outlineVisible = true;
  container.innerHTML = renderContent(radical);
  wireActions(radical);

  // Đợi 1 khung hình để phần tử có kích thước thực trước khi khởi tạo Hanzi Writer.
  requestAnimationFrame(() => renderStrokeOrder("stroke-order-target", radical.radical));
}
