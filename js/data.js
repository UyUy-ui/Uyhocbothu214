// ==========================================================================
// DATA.JS — Nạp radicals.json một lần duy nhất và cung cấp các hàm truy vấn.
// ==========================================================================

let cache = null;

export async function loadRadicals() {
  if (cache) return cache;
  const res = await fetch("data/radicals.json");
  if (!res.ok) throw new Error(`Không thể tải radicals.json (${res.status})`);
  cache = await res.json();
  return cache;
}

/** Trả về mảng đã nạp — chỉ gọi sau khi loadRadicals() đã resolve ít nhất 1 lần. */
export function getAllRadicals() {
  return cache ?? [];
}

export function getRadicalById(id) {
  return (cache ?? []).find((r) => r.id === Number(id));
}

export function getRadicalsByIds(ids) {
  const set = new Set(ids.map(Number));
  return (cache ?? []).filter((r) => set.has(r.id));
}

/** Tìm kiếm theo chữ Hán, pinyin, Hán Việt hoặc nghĩa (không phân biệt hoa/thường, dấu). */
export function searchRadicals(query) {
  if (!query || !query.trim()) return cache ?? [];
  const q = normalize(query);
  return (cache ?? []).filter((r) =>
    normalize(r.radical).includes(q) ||
    normalize(r.pinyin).includes(q) ||
    normalize(r.hanviet).includes(q) ||
    normalize(r.meaning).includes(q) ||
    String(r.id) === q
  );
}

export function normalize(str) {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // bỏ dấu tiếng Việt/pinyin để tìm kiếm linh hoạt
}

export const THEME_LABELS = {
  "con-nguoi": "Con người",
  "dong-vat": "Động vật",
  "thuc-vat": "Thực vật",
  "thien-nhien": "Thiên nhiên",
  "do-vat-phuong-tien": "Đồ vật & phương tiện",
  "ngon-ngu-am-thanh": "Ngôn ngữ & âm thanh",
  "khac": "Khác",
};

export function getAllThemes() {
  const set = new Set();
  (cache ?? []).forEach((r) => r.themes.forEach((t) => set.add(t)));
  return Array.from(set);
}

export function getAllStrokeCounts() {
  const set = new Set((cache ?? []).map((r) => r.strokes));
  return Array.from(set).sort((a, b) => a - b);
}
