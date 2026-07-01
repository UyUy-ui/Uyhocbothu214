// ==========================================================================
// VIEWS/QUIZ.JS — Bài kiểm tra trắc nghiệm với 5 dạng câu hỏi
// ==========================================================================
import { getAllRadicals, normalize } from "../data.js";
import { recordQuizResult } from "../storage.js";
import { grantXP, XP_REWARDS, checkAndUnlockBadges } from "../xpEngine.js";
import { celebrateIfNeeded } from "../ui.js";
import { fireConfetti } from "../confetti.js";

const container = () => document.getElementById("quiz-content");

const QUESTION_TYPES = [
  { key: "chon-nghia", label: "Chọn nghĩa" },
  { key: "chon-bothu", label: "Chọn bộ thủ" },
  { key: "chon-so-net", label: "Chọn số nét" },
  { key: "ghep-cap", label: "Ghép bộ thủ với nghĩa" },
  { key: "dien-dap-an", label: "Điền đáp án (Hán Việt)" },
];

const quiz = {
  questions: [],
  index: 0,
  score: 0,
  total: 0,
  answered: false,
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sample(arr, n) { return shuffle(arr).slice(0, n); }

// ------------------------------------------------------------------
// MÀN THIẾT LẬP
// ------------------------------------------------------------------
function renderSetup() {
  container().innerHTML = `
    <div class="card quiz-setup">
      <div class="feature-icon" style="margin:0 auto var(--sp-4);">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 9a3 3 0 1 1 4 2.8c-.8.4-1.3 1.1-1.3 2.2"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg>
      </div>
      <h2>Sẵn sàng kiểm tra kiến thức?</h2>
      <p>Chọn số câu hỏi và các dạng bài bạn muốn luyện tập.</p>

      <div style="max-width:280px;margin:0 auto;">
        <label style="font-size:var(--fs-sm);font-weight:700;display:block;margin-bottom:8px;">Số câu hỏi</label>
        <select id="quiz-count-select" style="width:100%;padding:12px;border-radius:var(--radius-md);border:1.5px solid var(--color-border);background:var(--color-bg-elevated);">
          <option value="10">10 câu</option>
          <option value="15" selected>15 câu</option>
          <option value="20">20 câu</option>
          <option value="30">30 câu</option>
        </select>
      </div>

      <div class="quiz-type-grid">
        ${QUESTION_TYPES.map(
          (t) => `
          <label class="quiz-type-opt">
            <input type="checkbox" value="${t.key}" checked> ${t.label}
          </label>`
        ).join("")}
      </div>

      <button class="btn btn-primary btn-lg" id="btn-start-quiz">Bắt đầu kiểm tra</button>
    </div>
  `;

  document.getElementById("btn-start-quiz").addEventListener("click", () => {
    const count = Number(document.getElementById("quiz-count-select").value);
    const types = Array.from(container().querySelectorAll(".quiz-type-opt input:checked")).map((i) => i.value);
    if (!types.length) {
      alert("Vui lòng chọn ít nhất một dạng câu hỏi.");
      return;
    }
    startQuiz(count, types);
  });
}

// ------------------------------------------------------------------
// SINH CÂU HỎI
// ------------------------------------------------------------------
function buildQuestion(type, all) {
  const radical = sample(all, 1)[0];

  if (type === "chon-nghia") {
    const distractors = sample(all.filter((r) => r.id !== radical.id && r.meaning !== radical.meaning), 3);
    const options = shuffle([radical, ...distractors]);
    return {
      type, points: 1, radical,
      prompt: "Bộ thủ này có nghĩa là gì?",
      showHanzi: true,
      options: options.map((o) => ({ label: o.meaning, correct: o.id === radical.id })),
      explanation: `${radical.radical} (${radical.pinyin}) — ${radical.hanviet}: nghĩa là "${radical.meaning}".`,
    };
  }

  if (type === "chon-bothu") {
    const distractors = sample(all.filter((r) => r.id !== radical.id), 3);
    const options = shuffle([radical, ...distractors]);
    return {
      type, points: 1, radical,
      prompt: `Đâu là bộ thủ có nghĩa "${radical.meaning}" (${radical.hanviet})?`,
      showHanzi: false,
      options: options.map((o) => ({ label: o.radical, sub: o.pinyin, correct: o.id === radical.id })),
      explanation: `Đáp án đúng là ${radical.radical} (${radical.pinyin} — ${radical.hanviet}).`,
    };
  }

  if (type === "chon-so-net") {
    const strokeSet = new Set([radical.strokes]);
    const candidates = shuffle(all.map((r) => r.strokes).filter((s) => s !== radical.strokes));
    for (const s of candidates) {
      if (strokeSet.size >= 4) break;
      strokeSet.add(s);
    }
    const options = shuffle(Array.from(strokeSet)).map((s) => ({ label: `${s} nét`, correct: s === radical.strokes }));
    return {
      type, points: 1, radical,
      prompt: "Bộ thủ này có bao nhiêu nét?",
      showHanzi: true,
      options,
      explanation: `${radical.radical} (${radical.hanviet}) có ${radical.strokes} nét.`,
    };
  }

  if (type === "dien-dap-an") {
    return {
      type, points: 1, radical,
      prompt: "Gõ âm Hán Việt của bộ thủ sau:",
      showHanzi: true,
      answer: radical.hanviet,
      explanation: `Đáp án đúng: ${radical.hanviet} (${radical.pinyin}) — ${radical.meaning}.`,
    };
  }

  if (type === "ghep-cap") {
    const group = sample(all.filter((r) => r.id !== radical.id), 3).concat(radical);
    const pairs = group.map((r) => ({ id: r.id, radical: r.radical, meaning: r.meaning }));
    return {
      type, points: pairs.length, radical: null,
      prompt: "Ghép mỗi bộ thủ với đúng nghĩa của nó:",
      pairs,
      leftOrder: shuffle(pairs.map((p) => p.id)),
      rightOrder: shuffle(pairs.map((p) => p.id)),
      explanation: `Đáp án: ${pairs.map((p) => `${p.radical} = ${p.meaning}`).join(" · ")}`,
    };
  }
}

function startQuiz(count, types) {
  const all = getAllRadicals();
  quiz.questions = Array.from({ length: count }, () => buildQuestion(types[Math.floor(Math.random() * types.length)], all));
  quiz.index = 0;
  quiz.score = 0;
  quiz.total = quiz.questions.reduce((sum, q) => sum + q.points, 0);
  quiz.answered = false;
  quiz.log = []; // lưu lại từng câu để hiện ở màn kết quả

  renderQuestion();
}

// ------------------------------------------------------------------
// HIỂN THỊ CÂU HỎI
// ------------------------------------------------------------------
function renderHeader() {
  const percent = Math.round((quiz.index / quiz.questions.length) * 100);
  return `
    <div class="quiz-header">
      <div class="quiz-progress-track">
        <div class="progress-bar"><div class="progress-bar-fill" style="width:${percent}%"></div></div>
      </div>
      <span class="quiz-score-pill mono">Câu ${quiz.index + 1}/${quiz.questions.length} · ${quiz.score} điểm</span>
    </div>`;
}

function renderQuestion() {
  const q = quiz.questions[quiz.index];
  quiz.answered = false;
  let body = "";

  if (q.type === "ghep-cap") {
    body = renderMatchingBody(q);
  } else if (q.type === "dien-dap-an") {
    body = `
      <div class="quiz-question-main">
        <div class="hanzi">${q.radical.radical}</div>
        <div class="prompt-text">${q.prompt}</div>
      </div>
      <div class="quiz-fill-row">
        <input type="text" id="quiz-fill-input" placeholder="Nhập âm Hán Việt..." autocomplete="off" autofocus>
        <button class="btn btn-primary" id="btn-submit-fill">Trả lời</button>
      </div>
    `;
  } else {
    body = `
      <div class="quiz-question-main">
        ${q.showHanzi ? `<div class="hanzi">${q.radical.radical}</div>` : ""}
        <div class="prompt-text">${q.prompt}</div>
      </div>
      <div class="quiz-options">
        ${q.options
          .map(
            (o, i) => `
          <button class="quiz-option" data-idx="${i}">
            ${o.label.length <= 2 ? `<span class="opt-hanzi">${o.label}</span>` : `<span>${o.label}</span>`}
            ${o.sub ? `<span class="mono" style="color:var(--color-text-faint);font-weight:400;">${o.sub}</span>` : ""}
          </button>`
          )
          .join("")}
      </div>
    `;
  }

  container().innerHTML = `
    ${renderHeader()}
    <div class="card quiz-card">
      <div class="quiz-question-label">Câu hỏi ${quiz.index + 1}</div>
      ${body}
      <div class="quiz-explain" id="quiz-explain">${q.explanation}</div>
    </div>
    <div class="quiz-footer">
      <button class="btn btn-primary" id="btn-next-question" style="display:none;">
        ${quiz.index === quiz.questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo →"}
      </button>
    </div>
  `;

  wireQuestionEvents(q);
}

function renderMatchingBody(q) {
  const leftItems = q.leftOrder.map((id) => q.pairs.find((p) => p.id === id));
  const rightItems = shuffle(q.rightOrder.map((id) => q.pairs.find((p) => p.id === id)));
  return `
    <div class="prompt-text" style="margin-bottom:var(--sp-4);">${q.prompt}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4);" id="matching-wrap">
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${leftItems.map((p) => `<button class="quiz-option match-left" data-id="${p.id}"><span class="opt-hanzi">${p.radical}</span></button>`).join("")}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${rightItems.map((p) => `<button class="quiz-option match-right" data-id="${p.id}"><span>${p.meaning}</span></button>`).join("")}
      </div>
    </div>
  `;
}

function wireQuestionEvents(q) {
  const explainEl = document.getElementById("quiz-explain");
  const nextBtn = document.getElementById("btn-next-question");
  nextBtn.addEventListener("click", () => {
    quiz.index++;
    if (quiz.index >= quiz.questions.length) renderResult();
    else renderQuestion();
  });

  const finishQuestion = (earned) => {
    quiz.answered = true;
    quiz.score += earned;
    quiz.log.push({ q, earned });
    explainEl.classList.add("show");
    nextBtn.style.display = "inline-flex";
  };

  if (q.type === "ghep-cap") {
    let selectedLeft = null;
    let matchedCount = 0;
    let mistakeMade = false;
    const wrap = document.getElementById("matching-wrap");

    wrap.querySelectorAll(".match-left").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (quiz.answered || btn.disabled) return;
        wrap.querySelectorAll(".match-left").forEach((b) => b.style.outline = "none");
        selectedLeft = btn;
        btn.style.outline = `2px solid var(--color-primary)`;
      })
    );
    wrap.querySelectorAll(".match-right").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (quiz.answered || btn.disabled || !selectedLeft) return;
        const correct = selectedLeft.dataset.id === btn.dataset.id;
        if (correct) {
          selectedLeft.classList.add("correct");
          btn.classList.add("correct");
          selectedLeft.disabled = true;
          btn.disabled = true;
          matchedCount++;
        } else {
          selectedLeft.classList.add("wrong");
          btn.classList.add("wrong");
          mistakeMade = true;
          setTimeout(() => {
            selectedLeft.classList.remove("wrong");
            btn.classList.remove("wrong");
          }, 500);
        }
        selectedLeft.style.outline = "none";
        selectedLeft = null;

        if (matchedCount === q.pairs.length) {
          finishQuestion(mistakeMade ? Math.max(1, q.pairs.length - 1) : q.pairs.length);
        }
      })
    );
  } else if (q.type === "dien-dap-an") {
    const input = document.getElementById("quiz-fill-input");
    const submit = () => {
      if (quiz.answered) return;
      const correct = normalize(input.value) === normalize(q.answer);
      input.classList.add(correct ? "correct" : "wrong");
      input.disabled = true;
      finishQuestion(correct ? 1 : 0);
    };
    document.getElementById("btn-submit-fill").addEventListener("click", submit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
  } else {
    container().querySelectorAll(".quiz-option[data-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quiz.answered) return;
        const idx = Number(btn.dataset.idx);
        const correct = q.options[idx].correct;
        container().querySelectorAll(".quiz-option[data-idx]").forEach((b, i) => {
          b.disabled = true;
          if (q.options[i].correct) b.classList.add("correct");
          else if (i === idx) b.classList.add("wrong");
        });
        finishQuestion(correct ? 1 : 0);
      });
    });
  }
}

// ------------------------------------------------------------------
// MÀN KẾT QUẢ
// ------------------------------------------------------------------
function renderResult() {
  const percent = quiz.total ? Math.round((quiz.score / quiz.total) * 100) : 0;

  recordQuizResult({ score: quiz.score, total: quiz.total });
  const xpResult = grantXP(quiz.score * XP_REWARDS.QUIZ_CORRECT + (percent === 100 ? XP_REWARDS.QUIZ_PERFECT_BONUS : 0));
  const newBadges = checkAndUnlockBadges();

  if (percent >= 80) fireConfetti(100);

  const rows = quiz.log
    .map(({ q, earned }) => {
      const ok = earned >= q.points;
      const label = q.type === "ghep-cap" ? "Ghép cặp bộ thủ" : q.radical ? `${q.radical.radical} — ${q.radical.hanviet}` : "";
      return `
      <div class="quiz-result-row ${ok ? "right-row" : "wrong-row"}">
        <span class="hanzi">${q.radical ? q.radical.radical : "⇄"}</span>
        <span style="flex:1;">${label} <br><span style="color:var(--color-text-faint);font-size:var(--fs-xs);">${q.explanation}</span></span>
        <span class="badge ${ok ? "badge-primary" : "badge-accent"}">${earned}/${q.points}</span>
      </div>`;
    })
    .join("");

  container().innerHTML = `
    <div class="card quiz-result">
      <h2>Kết quả bài kiểm tra</h2>
      <div class="score-ring" style="--pct:${percent};"><span>${percent}%</span></div>
      <p>Bạn đạt <strong>${quiz.score}/${quiz.total}</strong> điểm — nhận <strong>+${quiz.score * XP_REWARDS.QUIZ_CORRECT + (percent === 100 ? XP_REWARDS.QUIZ_PERFECT_BONUS : 0)} XP</strong>${percent === 100 ? " (đã gồm thưởng điểm tuyệt đối!)" : ""}.</p>
      <div class="hero-actions" style="justify-content:center;">
        <button class="btn btn-primary" id="btn-retry-quiz">Làm bài mới</button>
      </div>
      <div class="quiz-result-list">${rows}</div>
    </div>
  `;

  document.getElementById("btn-retry-quiz").addEventListener("click", renderSetup);

  setTimeout(() => {
    celebrateIfNeeded({ leveledUp: xpResult.leveledUp, level: xpResult.level, newBadges });
  }, 500);
}

export async function init() {
  renderSetup();
}
