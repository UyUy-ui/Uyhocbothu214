// ==========================================================================
// VIEWS/SETTINGS.JS — Cài đặt giao diện, âm thanh, quản lý dữ liệu
// ==========================================================================
import { getSettings, updateSetting, resetAllData, exportAllData, importAllData } from "../storage.js";
import { showToast } from "../toast.js";
import { openModal, closeModal } from "../ui.js";

const container = () => document.getElementById("settings-content");

function row({ title, desc, controlHTML, danger = false }) {
  return `
    <div class="card settings-row ${danger ? "danger-row" : ""}">
      <div class="settings-row-text">
        <h3>${title}</h3>
        <p>${desc}</p>
      </div>
      ${controlHTML}
    </div>`;
}

function render() {
  const settings = getSettings();
  const isDark = settings.theme === "dark";

  container().innerHTML = `
    <div class="settings-list">
      <div class="settings-group-title">Giao diện</div>
      ${row({
        title: "Chế độ tối (Dark Mode)",
        desc: "Chuyển giữa giao diện sáng và tối, giúp học buổi tối đỡ chói mắt.",
        controlHTML: `<button class="switch ${isDark ? "on" : ""}" id="toggle-dark-mode" role="switch" aria-checked="${isDark}"></button>`,
      })}
      ${row({
        title: "Âm thanh hiệu ứng",
        desc: "Bật/tắt âm thanh khi trả lời đúng/sai và hoàn thành bài học.",
        controlHTML: `<button class="switch ${settings.sound ? "on" : ""}" id="toggle-sound" role="switch" aria-checked="${settings.sound}"></button>`,
      })}

      <div class="settings-group-title">Dữ liệu học tập</div>
      ${row({
        title: "Xuất dữ liệu",
        desc: "Tải về file JSON chứa toàn bộ tiến độ học của bạn để sao lưu.",
        controlHTML: `<button class="btn btn-outline" id="btn-export">Xuất file</button>`,
      })}
      ${row({
        title: "Nhập dữ liệu",
        desc: "Khôi phục tiến độ học từ file JSON đã xuất trước đó.",
        controlHTML: `<label class="btn btn-outline" style="cursor:pointer;">Chọn file<input type="file" id="input-import" accept="application/json" style="display:none;"></label>`,
      })}
      ${row({
        title: "Đặt lại toàn bộ dữ liệu",
        desc: "Xoá vĩnh viễn XP, cấp độ, streak, huy hiệu và trạng thái đã học. Không thể hoàn tác.",
        controlHTML: `<button class="btn btn-accent" id="btn-reset">Đặt lại</button>`,
        danger: true,
      })}
    </div>

    <div style="text-align:center;margin-top:var(--sp-6);color:var(--color-text-faint);font-size:var(--fs-xs);">
      部首214 · Học 214 bộ thủ tiếng Trung · Dữ liệu được lưu cục bộ trên trình duyệt của bạn
    </div>
  `;

  wireEvents();
}

function wireEvents() {
  document.getElementById("toggle-dark-mode").addEventListener("click", (e) => {
    const nowDark = !e.currentTarget.classList.contains("on");
    e.currentTarget.classList.toggle("on", nowDark);
    e.currentTarget.setAttribute("aria-checked", String(nowDark));
    const theme = nowDark ? "dark" : "light";
    window.__applyTheme(theme);
    updateSetting("theme", theme);
  });

  document.getElementById("toggle-sound").addEventListener("click", (e) => {
    const on = !e.currentTarget.classList.contains("on");
    e.currentTarget.classList.toggle("on", on);
    e.currentTarget.setAttribute("aria-checked", String(on));
    updateSetting("sound", on);
  });

  document.getElementById("btn-export").addEventListener("click", () => {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bothu214-tien-do-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ type: "success", title: "Đã xuất dữ liệu", message: "File JSON đã được tải về máy của bạn." });
  });

  document.getElementById("input-import").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      importAllData(payload);
      showToast({ type: "success", title: "Nhập dữ liệu thành công", message: "Đang tải lại trang..." });
      setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      console.error(err);
      showToast({ type: "error", title: "File không hợp lệ", message: "Vui lòng chọn đúng file JSON đã xuất từ ứng dụng này." });
    }
    e.target.value = "";
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    openModal(`
      <div style="text-align:center;">
        <h2 style="color:var(--color-accent);">Xác nhận đặt lại dữ liệu?</h2>
        <p>Toàn bộ XP, cấp độ, chuỗi ngày học, huy hiệu và trạng thái đã học sẽ bị xoá vĩnh viễn. Hành động này không thể hoàn tác.</p>
        <div class="hero-actions" style="justify-content:center;margin-top:var(--sp-4);">
          <button class="btn btn-outline" data-close-modal>Huỷ</button>
          <button class="btn btn-accent" id="btn-confirm-reset">Đặt lại ngay</button>
        </div>
      </div>
    `);
    document.getElementById("btn-confirm-reset").addEventListener("click", () => {
      resetAllData();
      closeModal();
      showToast({ type: "success", title: "Đã đặt lại dữ liệu", message: "Đang tải lại trang..." });
      setTimeout(() => window.location.reload(), 1000);
    });
  });
}

export async function init() {
  render();
}
