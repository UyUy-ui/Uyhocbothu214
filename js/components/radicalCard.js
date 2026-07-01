// ==========================================================================
// RADICALCARD.JS — Component thẻ bộ thủ tái sử dụng giữa nhiều view
// ==========================================================================
import { isFavorite, isLearned } from "../storage.js";

/** Trả về chuỗi HTML cho một thẻ bộ thủ. */
export function radicalCardHTML(r) {
  const fav = isFavorite(r.id);
  const learned = isLearned(r.id);
  return `
    <div class="card card-hover radical-card" data-radical-id="${r.id}" tabindex="0" role="button" aria-label="Bộ thủ ${r.hanviet}, ${r.radical}">
      <span class="seal">${String(r.id).padStart(3, "0")}</span>
      <button class="fav-btn ${fav ? "active" : ""}" data-fav-id="${r.id}" aria-label="Đánh dấu yêu thích" aria-pressed="${fav}">
        <svg viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M12 21s-6.7-4.35-9.3-8.2C1 10 1.7 6.4 4.7 5.1 7 4.1 9.4 5 12 8c2.6-3 5-3.9 7.3-2.9 3 1.3 3.7 4.9 2 7.7C18.7 16.65 12 21 12 21Z"/></svg>
      </button>
      <div class="hanzi">${r.radical}</div>
      <div class="pinyin">${r.pinyin}</div>
      <div class="hanviet">${r.hanviet}</div>
      <div class="meaning">${r.meaning}</div>
      ${learned ? '<span class="learned-dot" title="Đã học"></span>' : ""}
    </div>
  `;
}

export function renderRadicalGrid(container, radicals) {
  if (!container) return;
  if (!radicals.length) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <p>Không tìm thấy bộ thủ phù hợp. Hãy thử từ khoá hoặc bộ lọc khác.</p>
      </div>`;
    return;
  }
  container.innerHTML = radicals.map(radicalCardHTML).join("");
}

/** Gắn sự kiện click (mở chi tiết) và yêu thích cho mọi card trong container. Gọi lại sau mỗi lần render. */
export function attachRadicalCardEvents(container, { onFavToggle } = {}) {
  if (!container) return;
  container.querySelectorAll(".fav-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.favId);
      onFavToggle?.(id, btn);
    });
  });
  container.querySelectorAll(".radical-card").forEach((card) => {
    const go = () => { window.location.hash = `#/detail/${card.dataset.radicalId}`; };
    card.addEventListener("click", go);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
}
