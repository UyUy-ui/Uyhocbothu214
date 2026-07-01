// ==========================================================================
// VIEWS/LIST.JS — Danh sách 214 bộ thủ có tìm kiếm & lọc
// ==========================================================================
import { getAllRadicals, searchRadicals, getAllStrokeCounts, getAllThemes, THEME_LABELS, normalize } from "../data.js";
import { isFavorite, isLearned, toggleFavorite } from "../storage.js";
import { renderRadicalGrid, attachRadicalCardEvents } from "../components/radicalCard.js";

const PAGE_SIZE = 24;

const state = {
  query: "",
  strokeFilter: null,   // number | null
  themeFilter: null,    // string | null
  onlyFav: false,
  onlyLearned: false,
  sortBy: "id",
  page: 1,
};

let wired = false; // đảm bảo chỉ gắn sự kiện 1 lần, tránh nhân đôi listener khi quay lại view

function applyFilters() {
  let list = state.query ? searchRadicals(state.query) : getAllRadicals();

  if (state.strokeFilter != null) list = list.filter((r) => r.strokes === state.strokeFilter);
  if (state.themeFilter) list = list.filter((r) => r.themes.includes(state.themeFilter));
  if (state.onlyFav) list = list.filter((r) => isFavorite(r.id));
  if (state.onlyLearned) list = list.filter((r) => isLearned(r.id));

  list = [...list].sort((a, b) => {
    if (state.sortBy === "strokes") return a.strokes - b.strokes || a.id - b.id;
    if (state.sortBy === "hanviet") return normalize(a.hanviet).localeCompare(normalize(b.hanviet));
    return a.id - b.id;
  });

  return list;
}

function renderFilterChips() {
  const strokeRow = document.getElementById("stroke-filter-row");
  const themeRow = document.getElementById("theme-filter-row");

  const strokeChips = [`<button class="chip ${state.strokeFilter == null ? "active" : ""}" data-stroke="all">Tất cả số nét</button>`]
    .concat(
      getAllStrokeCounts().map(
        (n) => `<button class="chip ${state.strokeFilter === n ? "active" : ""}" data-stroke="${n}">${n} nét</button>`
      )
    )
    .join("");
  strokeRow.innerHTML = strokeChips;

  const themeChips = [`<button class="chip ${state.themeFilter == null ? "active" : ""}" data-theme-filter="all">Tất cả chủ đề</button>`]
    .concat(
      getAllThemes().map(
        (t) => `<button class="chip ${state.themeFilter === t ? "active" : ""}" data-theme-filter="${t}">${THEME_LABELS[t] ?? t}</button>`
      )
    )
    .join("");
  themeRow.innerHTML = themeChips;

  strokeRow.querySelectorAll("[data-stroke]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.strokeFilter = btn.dataset.stroke === "all" ? null : Number(btn.dataset.stroke);
      state.page = 1;
      renderAll();
    });
  });
  themeRow.querySelectorAll("[data-theme-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.themeFilter = btn.dataset.themeFilter === "all" ? null : btn.dataset.themeFilter;
      state.page = 1;
      renderAll();
    });
  });
}

function renderPagination(totalItems) {
  const el = document.getElementById("list-pagination");
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  if (state.page > totalPages) state.page = totalPages;

  if (totalPages <= 1) { el.innerHTML = ""; return; }

  let buttons = "";
  for (let i = 1; i <= totalPages; i++) {
    // Rút gọn nếu quá nhiều trang: luôn hiện trang đầu/cuối + lân cận trang hiện tại
    if (totalPages > 7 && i !== 1 && i !== totalPages && Math.abs(i - state.page) > 1) {
      if (i === 2 || i === totalPages - 1) buttons += `<span style="align-self:center;color:var(--color-text-faint);">…</span>`;
      continue;
    }
    buttons += `<button class="${i === state.page ? "active" : ""}" data-page="${i}">${i}</button>`;
  }
  el.innerHTML = buttons;
  el.querySelectorAll("[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.page = Number(btn.dataset.page);
      renderGridOnly();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function renderGridOnly() {
  const grid = document.getElementById("radical-list-grid");
  const countEl = document.getElementById("list-result-count");
  const filtered = applyFilters();

  countEl.textContent = `${filtered.length} bộ thủ`;

  const start = (state.page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);
  renderRadicalGrid(grid, pageItems);
  attachRadicalCardEvents(grid, {
    onFavToggle: (id, btn) => {
      const active = toggleFavorite(id);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.querySelector("svg").setAttribute("fill", active ? "currentColor" : "none");
    },
  });
  renderPagination(filtered.length);
}

function renderAll() {
  renderFilterChips();
  renderGridOnly();
}

function wireStaticControls() {
  if (wired) return;
  wired = true;

  const searchInput = document.getElementById("list-search-input");
  let debounce = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      state.query = searchInput.value.trim();
      state.page = 1;
      renderGridOnly();
    }, 250);
  });

  document.getElementById("fav-filter-toggle").addEventListener("click", (e) => {
    state.onlyFav = !state.onlyFav;
    e.currentTarget.classList.toggle("active", state.onlyFav);
    e.currentTarget.setAttribute("aria-pressed", String(state.onlyFav));
    state.page = 1;
    renderGridOnly();
  });

  document.getElementById("learned-filter-toggle").addEventListener("click", (e) => {
    state.onlyLearned = !state.onlyLearned;
    e.currentTarget.classList.toggle("active", state.onlyLearned);
    e.currentTarget.setAttribute("aria-pressed", String(state.onlyLearned));
    state.page = 1;
    renderGridOnly();
  });

  document.getElementById("list-sort-select").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderGridOnly();
  });
}

export async function init() {
  wireStaticControls();

  // Nếu người dùng vừa gõ tìm kiếm ở header, áp dụng từ khoá đó rồi xoá đi.
  const pending = sessionStorage.getItem("radicals214_pendingSearch");
  if (pending) {
    document.getElementById("list-search-input").value = pending;
    state.query = pending;
    sessionStorage.removeItem("radicals214_pendingSearch");
  }

  state.page = 1;
  renderAll();
}
