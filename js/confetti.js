// ==========================================================================
// CONFETTI.JS — Hiệu ứng giấy màu rơi khi hoàn thành mục tiêu học tập
// ==========================================================================

const COLORS = ["#1F7A4D", "#C0392B", "#C9972E", "#3FBE85", "#2E6B8A"];

export function fireConfetti(count = 60) {
  const layer = document.getElementById("confetti-layer");
  if (!layer) return;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const left = Math.random() * 100;
    const duration = 2.2 + Math.random() * 1.6;
    const delay = Math.random() * 0.4;
    const rotate = Math.random() * 360;

    piece.style.left = `${left}vw`;
    piece.style.background = color;
    piece.style.animationDuration = `${duration}s`;
    piece.style.animationDelay = `${delay}s`;
    piece.style.transform = `rotate(${rotate}deg)`;
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";

    layer.appendChild(piece);
    setTimeout(() => piece.remove(), (duration + delay) * 1000 + 100);
  }
}
