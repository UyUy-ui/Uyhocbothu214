// ==========================================================================
// UI.JS — Tiện ích giao diện dùng chung giữa nhiều view (modal, header...)
// ==========================================================================
import { getProgress } from "./storage.js";
import { fireConfetti } from "./confetti.js";

export function refreshHeaderStreak() {
  const el = document.getElementById("header-streak-count");
  if (el) el.textContent = getProgress().streak;
}

export function openModal(html) {
  const overlay = document.getElementById("global-modal");
  const box = document.getElementById("global-modal-box");
  box.innerHTML = html;
  overlay.classList.add("open");

  overlay.addEventListener("click", function onOverlayClick(e) {
    if (e.target === overlay) closeModal();
  });
  box.querySelectorAll("[data-close-modal]").forEach((btn) =>
    btn.addEventListener("click", closeModal)
  );
}

export function closeModal() {
  document.getElementById("global-modal")?.classList.remove("open");
}

export function showLevelUpModal(level) {
  fireConfetti(90);
  openModal(`
    <div style="text-align:center;">
      <div style="width:88px;height:88px;margin:0 auto 16px;border-radius:50%;background:linear-gradient(135deg,var(--color-gold),#A97B1F);display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-md);">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2 15 9l7 1-5 5 1.5 7L12 18l-6.5 4L7 15 2 10l7-1 3-7Z"/></svg>
      </div>
      <h2 style="margin-bottom:6px;">Lên cấp ${level}!</h2>
      <p style="margin-bottom:20px;">Bạn đang tiến bộ rất tốt. Tiếp tục ôn tập để lên cấp cao hơn nhé!</p>
      <button class="btn btn-primary btn-block" data-close-modal>Tuyệt vời!</button>
    </div>
  `);
}

export function showBadgeModal(badges) {
  if (!badges.length) return;
  fireConfetti(90);
  const items = badges
    .map(
      (b) => `
      <div style="display:flex;align-items:center;gap:14px;padding:12px;border-radius:14px;background:var(--color-gold-light);margin-bottom:10px;">
        <div style="width:44px;height:44px;border-radius:50%;background:var(--color-gold);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 15 9l7 1-5 5 1.5 7L12 18l-6.5 4L7 15 2 10l7-1 3-7Z"/></svg>
        </div>
        <div style="text-align:left;">
          <div style="font-weight:700;">${b.title}</div>
          <div style="font-size:var(--fs-sm);color:var(--color-text-soft);">${b.desc}</div>
        </div>
      </div>`
    )
    .join("");
  openModal(`
    <div style="text-align:center;">
      <h2 style="margin-bottom:14px;">🎉 Huy hiệu mới!</h2>
      <div>${items}</div>
      <button class="btn btn-primary btn-block" style="margin-top:8px;" data-close-modal>Đã hiểu</button>
    </div>
  `);
}

/** Gọi sau các hành động có thể lên cấp/mở khoá huy hiệu để hiện modal phù hợp. */
export function celebrateIfNeeded({ leveledUp, level, newBadges }) {
  if (newBadges?.length) {
    showBadgeModal(newBadges);
  } else if (leveledUp) {
    showLevelUpModal(level);
  }
  refreshHeaderStreak();
}
