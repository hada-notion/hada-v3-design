require("./values/inject-hook.cjs");   /* 부품 원본의 ⟦값:이름⟧을 읽을 때 값으로(rebuild 밖에서 혼자 돌아도 안 샘 — 값 층 2단계) */
const fs = require("fs");
const A = "⟦값:파랑-7|글자⟧", INK = "⟦값:회색-9|글자⟧", G = "⟦값:회색-6|글자⟧", BD = "⟦값:회색-3|글자⟧", LBD = "#E3E1DC", LN = "⟦값:회색-2|글자⟧", BG = "#F7F7F5", SEL = "⟦값:강조-연한바탕|글자⟧", PH = "⟦값:회색-4|글자⟧", RING = "#DCE5F8";
const ERR = "⟦값:빨강-7|글자⟧", ERRB = "⟦값:빨강-2|글자⟧", OK = "⟦값:초록-6|글자⟧", OKB = "⟦값:초록-2|글자⟧", WARN = "⟦값:주황-7|글자⟧", WARNB = "⟦값:주황-2|글자⟧", INFO = "⟦값:파랑-7.2|글자⟧", INFOB = "⟦값:파랑-1|글자⟧";
const P = {
  check: "M20 6 9 17l-5-5", x: "M18 6 6 18M6 6l12 12", cal: "M3 4h18v18H3zM16 2v4M8 2v4M3 10h18",
  spin: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5", alert: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01", search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  plus: "M12 5v14M5 12h14", off: "M1 1l22 22M16.7 11a11 11 0 0 1 4.8 2.3M5 12.5a11 11 0 0 1 5.2-2.4M12 20h.01",
  user: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", left: "m15 18-6-6 6-6", right: "m9 18 6-6-6-6",
};
const ic = (d, s = 16, c = "currentColor", w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="${P[d]}"></path></svg>`;

// 카드(TableParts 꼴)
const card = (no, title, where, rule, body, span) => `<section style="${span ? "grid-column:1 / -1;" : "width:auto;"}box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:16px;padding:22px 24px 24px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:${A}">${no}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${title}</span></div><div style="display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.7;color:⟦값:회색-8⟧"><div style="display:flex;gap:10px"><span style="width:44px;flex:none;font-weight:⟦값:굵기-700⟧;color:${G}">쓰는 곳</span><span style="flex:1">${where}</span></div><div style="display:flex;gap:10px"><span style="width:44px;flex:none;font-weight:⟦값:굵기-700⟧;color:${G}">규칙</span><span style="flex:1">${rule}</span></div></div>${body}</section>`;
const ul = (items) => `<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.75;color:⟦값:회색-8⟧">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const well = (inner, col) => `<div style="margin-top:4px;background:${BG};border-radius:⟦값:모서리-큰⟧px;padding:16px;display:flex;${col ? "flex-direction:column;" : "flex-wrap:wrap;"}gap:16px;align-items:flex-start">${inner}</div>`;
const st = (name, inner, w) => `<div style="display:flex;flex-direction:column;gap:6px;${w ? `width:${w}px;` : ""}min-width:0"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">${name}</span>${inner}</div>`;
const note = (t) => `<span style="font-size:12px;color:${G};line-height:1.6">${t}</span>`;
const label = (t, req) => `<span style="font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">${t}${req ? ` <span style="font-weight:⟦값:굵기-400⟧">· 필수</span>` : ""}</span>`;
const errLine = (t) => `<span style="display:flex;align-items:center;gap:4px;font-size:12px;color:${ERR};line-height:1.5">${ic("alert", 14)}${t}</span>`;

// 이름 입력(제목 자리)
const nameIn = (v, mode, w = 240) => {
  const line = { empty: `2px solid ${A}`, typing: `2px solid ${A}`, rest: `1px solid ${LBD}`, hover: `1px solid ${BD}`, err: `2px solid ${ERR}` }[mode];
  const caret = mode === "empty" || mode === "typing" ? `<span style="display:inline-block;width:1.5px;height:22px;background:${INK};vertical-align:middle;margin-left:1px"></span>` : "";
  const txt = v ? `<span style="color:${INK}">${v}</span>${caret}` : `${caret}<span style="color:${PH}">새 학생</span>`;
  return `<div style="width:${w}px;background:⟦값:회색-1⟧;padding:12px 14px;border-radius:⟦값:모서리-기본⟧px;border:1px solid ${LBD}"><div style="height:32px;box-sizing:border-box;⟦값:글자꼴-제목⟧;line-height:30px;border-bottom:${line};white-space:nowrap;overflow:hidden">${txt}</div><div style="font-size:13px;color:${G};margin-top:2px">학생 · 새 항목</div>${mode === "err" ? `<div style="margin-top:6px">${errLine("이름을 적어야 저장됩니다.")}</div>` : ""}</div>`;
};
// 44px 입력칸
const box = (v, mode, opt = {}) => {
  const bd = { rest: BD, hover: "⟦값:회색-5|글자⟧", focus: A, err: ERR, lock: LBD }[mode];
  const ring = mode === "focus" ? `box-shadow:0 0 0 3px ${RING};` : "";
  const bg = mode === "lock" ? BG : "⟦값:회색-1|글자⟧";
  const t = v ? `<span style="color:${mode === "lock" ? G : INK}">${v}</span>` : `<span style="color:${PH}">${opt.ph || "예: 010-0000-0000"}</span>`;
  const caret = mode === "focus" ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : "";
  const right = opt.right || "";
  return `<div style="width:${opt.w || 240}px;height:44px;box-sizing:border-box;border:1px solid ${bd};${ring}background:${bg};border-radius:⟦값:모서리-기본⟧px;padding:0 12px;display:flex;align-items:center;gap:8px;font-size:14px"><span style="flex:1;min-width:0;display:flex;align-items:center;white-space:nowrap;overflow:hidden">${t}${caret}</span>${right}</div>`;
};
const field = (lab, inner, req, err) => `<div style="display:flex;flex-direction:column;gap:6px">${label(lab, req)}${inner}${err ? errLine(err) : ""}</div>`;
// 고르기 칩
const chip = (t, mode, dot) => {
  const s = {
    rest: [`1px solid ${BD}`, "⟦값:회색-1|글자⟧", "⟦값:회색-8|글자⟧", 400, ""],
    hover: [`1px solid ⟦값:회색-5|글자⟧`, BG, INK, 400, ""],
    on: [`1px solid ${A}`, SEL, A, 700, ""],
    focus: [`1px solid ${BD}`, "⟦값:회색-1|글자⟧", "⟦값:회색-8|글자⟧", 400, `box-shadow:0 0 0 3px ${RING};outline:2px solid ${A};outline-offset:-1px;`],
    off: [`1px solid ${LN}`, LN, G, 400, ""],
    more: [`1px dashed ${BD}`, "⟦값:회색-1|글자⟧", G, 500, ""],
  }[mode];
  const d = dot ? `<span style="width:7px;height:7px;border-radius:50%;background:${dot};flex:none"></span>` : "";
  return `<span style="height:32px;box-sizing:border-box;padding:0 10px;border-radius:6px;border:${s[0]};background:${s[1]};color:${s[2]};font-size:13px;font-weight:${s[3]};display:inline-flex;align-items:center;gap:5px;white-space:nowrap;${s[4]}">${d}${t}</span>`;
};
const chips = (list) => `<div style="display:flex;flex-wrap:wrap;gap:6px">${list.join("")}</div>`;
// 토스트 한 모양(대표 261208): 높이 40 · 0 6 0 16 · 둥글기 8 · #1F1E1B · 13/400 · 간격 12 · 되돌리기 칩 28h 0 10 radius 6 rgba(255,255,255,.12) 700
const toast = (t, act, bg = "⟦값:회색-9|글자⟧", actInk = "⟦값:회색-1|글자⟧") => `<div style="width:340px;box-sizing:border-box;display:flex;align-items:center;gap:12px;height:40px;padding:0 6px 0 16px;border-radius:⟦값:모서리-기본⟧px;background:${bg};color:⟦값:회색-1⟧;font-size:13px;font-weight:⟦값:굵기-400⟧"><span style="flex:1">${t}</span>${act ? `<span style="display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:6px;background:rgba(255,255,255,.12);font-weight:⟦값:굵기-700⟧;color:${actInk}">${act}</span>` : ""}</div>`;
const foot = (iconName, color, t, act, w = 380) => `<div style="width:${w}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:14px 24px;border-top:1px solid ${LN};background:⟦값:회색-1⟧;font-size:13px;color:${G}">${ic(iconName, 16, color, 2)}<span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span>${act ? `<span style="font-weight:⟦값:굵기-700⟧;color:${A};white-space:nowrap">${act}</span>` : ""}</div>`;
const band = (bg, ink, iconName, t, extra) => `<div style="box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:⟦값:모서리-기본⟧px;background:${bg};color:${ink};font-size:12px;line-height:1.5"><div style="display:flex;align-items:center;gap:8px;font-weight:⟦값:굵기-500⟧">${ic(iconName, 14)}<span style="flex:1">${t}</span></div>${extra || ""}</div>`;
const sameRow = (ini, nm, sub, stInk, stT) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;background:⟦값:회색-1⟧;color:${INK}"><span style="width:24px;height:24px;flex:none;border-radius:50%;background:${INFOB};color:${INFO};font-size:11px;font-weight:⟦값:굵기-700⟧;display:flex;align-items:center;justify-content:center">${ini}</span><span style="font-size:13px;font-weight:⟦값:굵기-500⟧">${nm}</span><span style="font-size:12px;color:${G};flex:1">${sub}</span><span style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${stInk}"><span style="width:7px;height:7px;border-radius:50%;background:${stInk}"></span>${stT}</span></div>`;
const smallBtn = (t, primary) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:6px;border:1px solid ${primary ? A : BD};background:${primary ? A : "⟦값:회색-1|글자⟧"};color:${primary ? "⟦값:회색-1|글자⟧" : INK};font-size:13px;font-weight:⟦값:굵기-500⟧;display:inline-flex;align-items:center;white-space:nowrap">${t}</span>`;
const textBtn = (t, c = A) => `<span style="height:32px;padding:0 8px;display:inline-flex;align-items:center;font-size:13px;font-weight:⟦값:굵기-500⟧;color:${c};white-space:nowrap">${t}</span>`;

const SC = { 재원: OK, 신규문의: INFO, "수강 예정": INFO, "등록 보류": WARN, 퇴원: "⟦값:회색-7|글자⟧" };

const page = (title, head, sub, cardsHtml, height) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
body{margin:0}
html,body,*{scrollbar-width:thin;scrollbar-color:transparent transparent}
/* 스크롤이 생겼다 없어져도 안 흔들리게: 스크롤 되는 칸(overflow auto·scroll)만 자리를 비워 둠 — 가려 두는 칸(hidden)에 걸면 오른쪽이 비어 정렬이 어긋남(261211) */
[style*="overflow:auto"],[style*="overflow-y:auto"],[style*="overflow: auto"],[style*="overflow-y: auto"],[style*="overflow:scroll"],[style*="overflow-y:scroll"]{scrollbar-gutter:stable}
*:hover{scrollbar-color:⟦값:회색-3⟧ transparent}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${BG};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">${head}</span><span style="font-size:14px;color:${G};line-height:1.7">${sub}</span></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px;align-items:start">
${cardsHtml}
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"⟦값:파랑-7|글자⟧","options":["⟦값:파랑-7|글자⟧"]},"$preview":{"width":1440,"height":${height || 2000}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;
// 부품 안내 시트(gen-p05·p06·p08·p09) 공용 — 값 종류 글 · 예시 글 · 부품 제목(manifest)
const typeOf = (v) => v === undefined ? "—" : typeof v === "function" ? "함수" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : Array.isArray(v) ? "목록" : v === null ? "null" : typeof v === "object" ? "묶음" : "글";
const exOf = (v) => v === undefined ? "" : typeof v === "function" ? "(콜백)" : Array.isArray(v) ? "목록 " + v.length + "개" : typeof v === "object" ? "묶음 " + Object.keys(v).slice(0, 3).join(" · ") + "…" : String(v).length > 34 ? String(v).slice(0, 32) + "…" : String(v);
const kind = (v) => v === undefined ? "—" : typeof v === "function" ? "콜백" : Array.isArray(v) ? "목록" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : typeof v === "object" ? "묶음" : "글";
const nameOf = (id) => { try { const m = JSON.parse(fs.readFileSync(require("path").join(__dirname, "../..", "tools/std/manifest", id + ".json"), "utf8")); return String(m.title || "").replace(/\s*—.*$/, "").replace(/^@title$/, "").trim(); } catch (e) { return ""; } };
module.exports = { fs, typeOf, exOf, kind, nameOf, A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, P, ic, card, ul, well, st, note, label, errLine, nameIn, box, field, chip, chips, toast, foot, band, sameRow, smallBtn, textBtn, page };
