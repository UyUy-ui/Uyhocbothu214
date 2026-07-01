// ==========================================================================
// STROKEORDER.JS — Bọc thư viện Hanzi Writer (tải qua CDN trong index.html)
// để hiển thị hoạt hình thứ tự nét thật cho từng ký tự bộ thủ.
// ==========================================================================

let writerInstance = null;

/**
 * Khởi tạo / vẽ lại hoạt hình thứ tự nét trong phần tử có id = targetId.
 * @param {string} targetId  id của div chứa animation
 * @param {string} character ký tự Hán cần vẽ
 */
export function renderStrokeOrder(targetId, character) {
  const el = document.getElementById(targetId);
  if (!el) return null;
  el.innerHTML = ""; // xoá hoạt hình cũ nếu có

  if (typeof HanziWriter === "undefined") {
    // Thư viện chưa tải kịp (mất mạng...) — hiển thị chữ tĩnh để không vỡ giao diện.
    el.innerHTML = `<div class="hanzi" style="font-size:5rem;display:flex;align-items:center;justify-content:center;height:100%;">${character}</div>`;
    return null;
  }

  try {
    writerInstance = HanziWriter.create(targetId, character, {
      width: el.clientWidth || 240,
      height: el.clientHeight || 240,
      padding: 16,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 250,
      strokeColor: getComputedStyle(document.documentElement).getPropertyValue("--color-primary-dark") || "#145C39",
      radicalColor: getComputedStyle(document.documentElement).getPropertyValue("--color-accent") || "#C0392B",
      outlineColor: getComputedStyle(document.documentElement).getPropertyValue("--color-border-strong") || "#D2C9AC",
      showOutline: true,
      showCharacter: false,
    });
    writerInstance.animateCharacter();
  } catch (err) {
    // Một số bộ thủ hiếm có thể chưa có dữ liệu nét trong thư viện nguồn mở.
    console.warn(`Không có dữ liệu nét cho "${character}", hiển thị tĩnh.`, err);
    el.innerHTML = `<div class="hanzi" style="font-size:5rem;display:flex;align-items:center;justify-content:center;height:100%;">${character}</div>`;
  }
  return writerInstance;
}

export function replayStrokeOrder() {
  writerInstance?.animateCharacter();
}

export function toggleOutline(show) {
  if (!writerInstance) return;
  show ? writerInstance.showOutline() : writerInstance.hideOutline();
}
