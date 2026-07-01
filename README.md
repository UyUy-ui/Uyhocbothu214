# 部首 214 — Học 214 Bộ Thủ Tiếng Trung

Ứng dụng web học 214 bộ thủ Khang Hi (Kangxi Radicals), xây dựng thuần
HTML5 · CSS3 · JavaScript ES6 (không framework). Dữ liệu bộ thủ đọc từ
`data/radicals.json`, tiến độ học lưu tại `localStorage` của trình duyệt.

## Ý tưởng thiết kế

Chủ đề **"con dấu triện thư pháp"**: nền giấy dó ấm (`#F7F5EF`) / mực đêm
(`#0E1712` ở Dark Mode), điểm nhấn xanh lá ngọc bích `#1F7A4D` theo đúng yêu
cầu, cùng đỏ son `#C0392B` gợi dấu triện. Chữ Hán lớn dùng `Noto Serif SC`
(nét bút lông), giao diện dùng `Be Vietnam Pro`, pinyin/số liệu dùng
`JetBrains Mono`. Mỗi thẻ bộ thủ có một "dấu triện đỏ" nhỏ ở góc hiển thị số
thứ tự — và khi đánh dấu "Đã học", nút biến thành hiệu ứng đóng dấu.

Thứ tự nét chữ được hiển thị bằng thư viện **Hanzi Writer** (tải qua CDN,
chạy hoàn toàn phía trình duyệt người dùng, không cần backend) — vẽ hoạt hình
nét bút thật cho từng ký tự thay vì ảnh GIF tĩnh.

## Cấu trúc thư mục

```
radicals-app/
├── index.html              # Shell chính (SPA, điều hướng bằng hash-router)
├── css/
│   ├── variables.css        # Design tokens: màu, font, spacing, bo góc
│   ├── base.css              # Reset, typography cơ bản
│   ├── components.css        # Button, card, badge, modal, toast...
│   ├── layout.css            # Header, nav, grid trang chủ/danh sách
│   ├── views.css              # Style riêng từng view (flashcard, quiz, progress...)
│   ├── animations.css         # Keyframes, transitions, confetti
│   └── responsive.css         # Breakpoints mobile/tablet
├── js/
│   ├── app.js                 # Điểm khởi động, gắn router, init toàn cục
│   ├── router.js              # Hash-based SPA router
│   ├── data.js                 # Nạp & cache radicals.json
│   ├── storage.js              # Lớp truy xuất localStorage (progress, settings...)
│   ├── xpEngine.js             # Tính XP, level, streak, badge
│   ├── toast.js                # Thông báo dạng toast
│   ├── confetti.js             # Hiệu ứng confetti khi hoàn thành
│   ├── strokeOrder.js          # Wrapper cho Hanzi Writer
│   └── views/
│       ├── home.js
│       ├── list.js
│       ├── detail.js
│       ├── flashcard.js
│       ├── quiz.js
│       ├── progress.js
│       └── settings.js
├── data/
│   └── radicals.json         # 214 bộ thủ (id, radical, pinyin, hanviet, meaning, strokes, examples, memory_tip, related, themes)
└── README.md
```

## Mô hình dữ liệu (`radicals.json`)

```json
{
  "id": 9,
  "radical": "人",
  "pinyin": "rén",
  "hanviet": "Nhân",
  "meaning": "người",
  "strokes": 2,
  "examples": [{ "char": "你", "pinyin": "nǐ", "meaning": "bạn" }],
  "memory_tip": "Mẹo ghi nhớ bằng hình ảnh...",
  "related": [10, 11, 44, 61, 64, 74],
  "themes": ["con-nguoi"]
}
```

`themes` phục vụ bộ lọc theo chủ đề trên trang danh sách (con người, động vật,
thực vật, thiên nhiên, đồ vật/phương tiện, ngôn ngữ/âm thanh...).
`related` phục vụ mục "Bộ thủ liên quan" ở trang chi tiết.

## Dữ liệu localStorage

| Khoá | Nội dung |
|---|---|
| `radicals214_progress` | `{ learned: {id: {status, box, lastReview}}, favorites: [id], xp, level, streak, lastStudyDate, badges: [] }` |
| `radicals214_settings` | `{ theme: 'light'|'dark', sound: true|false }` |
| `radicals214_quizHistory` | Mảng kết quả các lần làm quiz |

## Các phần sẽ bàn giao tiếp theo

1. ✅ **Phần 1** — `radicals.json` + README (đã xong, đang chờ bạn xác nhận)
2. **Phần 2** — CSS đầy đủ (variables, base, components, layout, animations, responsive) + `index.html`
3. **Phần 3** — Lõi JS: router, data loader, storage, xpEngine, toast, confetti
4. **Phần 4** — View Trang chủ + Danh sách 214 bộ thủ (tìm kiếm/lọc/yêu thích)
5. **Phần 5** — View Chi tiết bộ thủ (kèm Hanzi Writer stroke order)
6. **Phần 6** — Flashcard
7. **Phần 7** — Quiz (5 dạng câu hỏi)
8. **Phần 8** — Trang Tiến độ/Thành tựu + Cài đặt + hoàn thiện, kiểm thử

Bạn xác nhận cấu trúc dữ liệu và kế hoạch trên để tôi tiếp tục **Phần 2** nhé?
