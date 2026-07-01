// ==========================================================================
// APP.JS — Điểm khởi động của toàn ứng dụng.
// Thứ tự: nạp dữ liệu -> khởi tạo theme -> đăng ký route -> chạy router.
// ==========================================================================
import { loadRadicals } from "./data.js";
import { getSettings, updateSetting } from "./storage.js";
import { registerRoute, initRouter, navigateTo } from "./router.js";
import { refreshHeaderStreak } from "./ui.js";
import { showToast } from "./toast.js";

import * as HomeView from "./views/home.js";
import * as ListView from "./views/list.js";
import * as DetailView from "./views/detail.js";
import * as FlashcardView from "./views/flashcard.js";
import * as QuizView from "./views/quiz.js";
import * as ProgressView from "./views/progress.js";
import * as SettingsView from "./views/settings.js";

// --------------------------------------------------------------------
// THEME (sáng / tối)
// --------------------------------------------------------------------
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const sunIcon = document.getElementById("theme-icon-sun");
  if (sunIcon) {
    // Đổi icon: mặt trời khi đang sáng, mặt trăng khi đang tối
    sunIcon.innerHTML =
      theme === "dark"
        ? `<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>`
        : `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`;
  }
}

function initTheme() {
  const settings = getSettings();
  // Nếu người dùng chưa từng chọn, tôn trọng prefers-color-scheme của hệ điều hành
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const theme = settings.theme || (prefersDark ? "dark" : "light");
  applyTheme(theme);

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    updateSetting("theme", next);
  });
}

/** Cho phép các view khác (settings.js) đổi theme lập trình được, dùng chung 1 nguồn. */
window.__applyTheme = applyTheme;

// --------------------------------------------------------------------
// TÌM KIẾM TRÊN HEADER — điều hướng sang trang danh sách kèm từ khoá
// --------------------------------------------------------------------
function initHeaderSearch() {
  const input = document.getElementById("header-search-input");
  if (!input) return;
  let timer = null;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const q = input.value.trim();
      if (!q) return;
      sessionStorage.setItem("radicals214_pendingSearch", q);
      navigateTo("/list");
    }, 350);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q) sessionStorage.setItem("radicals214_pendingSearch", q);
      navigateTo("/list");
    }
  });
}

// --------------------------------------------------------------------
// KHỞI ĐỘNG
// --------------------------------------------------------------------
async function bootstrap() {
  initTheme();
  initHeaderSearch();

  try {
    await loadRadicals();
  } catch (err) {
    console.error(err);
    showToast({
      type: "error",
      title: "Không tải được dữ liệu bộ thủ",
      message: "Vui lòng kiểm tra file data/radicals.json và tải lại trang.",
      duration: 6000,
    });
  }

  registerRoute("home", HomeView.init);
  registerRoute("list", ListView.init);
  registerRoute("detail", DetailView.init);
  registerRoute("flashcard", FlashcardView.init);
  registerRoute("quiz", QuizView.init);
  registerRoute("progress", ProgressView.init);
  registerRoute("settings", SettingsView.init);

  initRouter();
  refreshHeaderStreak();

  document.getElementById("app-loading")?.classList.add("hidden");
}

bootstrap();
