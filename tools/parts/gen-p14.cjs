// node gen-p14.cjs <out.dc.html>  — C-P14 학생 추가 부품 시트 생성
const fs = require("fs");
const { KS } = require("./kbd.cjs");
/* 시트 공용 바탕 글(스크롤 줄 · 흔들림 막기) = parts-lib.cjs page()의 <style> 그대로(사본 없음, 261213 — 산출물만 손으로 받고 생성기는 빠져 있던 것) */
const PL_CSS = (fs.readFileSync(require("path").join(__dirname, "parts-lib.cjs"), "utf8").replace(/\r/g, "").match(/<style>\n([\s\S]*?)<\/style>/) || [, ""])[1];
if (!PL_CSS.includes("scrollbar-gutter")) throw new Error("parts-lib.cjs page() <style>을 못 찾음 — gen-p14 PL_CSS도 맞출 것");
const A = "⟦값:파랑-7|글자⟧", INK = "⟦값:회색-9|글자⟧", G = "⟦값:회색-6|글자⟧", BD = "⟦값:회색-3|글자⟧", LBD = "#E3E1DC", LN = "⟦값:회색-2|글자⟧", BG = "#F7F7F5", SEL = "⟦값:파랑-2|글자⟧", PH = "⟦값:회색-4|글자⟧", RING = "#DCE5F8";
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
const card = (no, title, where, rule, body, span) => `<section style="${span ? "grid-column:1 / -1;" : "width:auto;"}box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:16px;padding:22px 24px 24px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:12px;font-weight:700;color:${A}">${no}</span><span style="font-size:17px;font-weight:700">${title}</span></div><div style="display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.7;color:⟦값:회색-8⟧"><div style="display:flex;gap:10px"><span style="width:44px;flex:none;font-weight:700;color:${G}">쓰는 곳</span><span style="flex:1">${where}</span></div><div style="display:flex;gap:10px"><span style="width:44px;flex:none;font-weight:700;color:${G}">규칙</span><span style="flex:1">${rule}</span></div></div>${body}</section>`;
const ul = (items) => `<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.75;color:⟦값:회색-8⟧">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const well = (inner, col) => `<div style="margin-top:4px;background:${BG};border-radius:12px;padding:16px;display:flex;${col ? "flex-direction:column;" : "flex-wrap:wrap;"}gap:16px;align-items:flex-start">${inner}</div>`;
const st = (name, inner, w) => `<div style="display:flex;flex-direction:column;gap:6px;${w ? `width:${w}px;` : ""}min-width:0"><span style="font-size:12px;font-weight:700;color:⟦값:회색-8⟧">${name}</span>${inner}</div>`;
const note = (t) => `<span style="font-size:12px;color:${G};line-height:1.6">${t}</span>`;
const label = (t, req) => `<span style="font-size:12px;font-weight:500;color:${G}">${t}${req ? ` <span style="font-weight:400">· 필수</span>` : ""}</span>`;
const errLine = (t) => `<span style="display:flex;align-items:center;gap:4px;font-size:12px;color:${ERR};line-height:1.5">${ic("alert", 14)}${t}</span>`;

// 이름 입력(제목 자리)
const nameIn = (v, mode, w = 240) => {
  const line = { empty: `2px solid ${A}`, typing: `2px solid ${A}`, rest: `1px solid ${LBD}`, hover: `1px solid ${BD}`, err: `2px solid ${ERR}` }[mode];
  const caret = mode === "empty" || mode === "typing" ? `<span style="display:inline-block;width:1.5px;height:22px;background:${INK};vertical-align:middle;margin-left:1px"></span>` : "";
  const txt = v ? `<span style="color:${INK}">${v}</span>${caret}` : `${caret}<span style="color:${PH}">새 학생</span>`;
  return `<div style="width:${w}px;background:⟦값:회색-1⟧;padding:12px 14px;border-radius:8px;border:1px solid ${LBD}"><div style="height:32px;box-sizing:border-box;font-size:20px;font-weight:700;line-height:30px;border-bottom:${line};white-space:nowrap;overflow:hidden">${txt}</div><div style="font-size:13px;color:${G};margin-top:2px">학생 · 새 학생 · 저장 전</div>${mode === "err" ? `<div style="margin-top:6px">${errLine("이름을 적어야 저장됩니다.")}</div>` : ""}</div>`;
};
// 44px 입력칸
const box = (v, mode, opt = {}) => {
  const bd = { rest: BD, hover: "⟦값:회색-5|글자⟧", focus: A, err: ERR, lock: LBD }[mode];
  const ring = mode === "focus" ? `box-shadow:0 0 0 3px ${RING};` : "";
  const bg = mode === "lock" ? BG : "⟦값:회색-1|글자⟧";
  const t = v ? `<span style="color:${mode === "lock" ? G : INK}">${v}</span>` : `<span style="color:${PH}">${opt.ph || "예: 010-0000-0000"}</span>`;
  const caret = mode === "focus" ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : "";
  const right = opt.right || "";
  return `<div style="width:${opt.w || 240}px;height:44px;box-sizing:border-box;border:1px solid ${bd};${ring}background:${bg};border-radius:8px;padding:0 12px;display:flex;align-items:center;gap:8px;font-size:14px"><span style="flex:1;min-width:0;display:flex;align-items:center;white-space:nowrap;overflow:hidden">${t}${caret}</span>${right}</div>`;
};
const field = (lab, inner, req, err) => `<div style="display:flex;flex-direction:column;gap:6px">${label(lab, req)}${inner}${err ? errLine(err) : ""}</div>`;
// 고르기 칩
const chip = (t, mode, dot) => {
  const s = {
    rest: [`1px solid ${BD}`, "⟦값:회색-1|글자⟧", "⟦값:회색-8|글자⟧", 400, ""],
    hover: [`1px solid ⟦값:회색-5⟧`, BG, INK, 400, ""],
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
const toast = (t, act, bg = "⟦값:회색-9|글자⟧", actInk = "⟦값:회색-1|글자⟧") => `<div style="width:340px;box-sizing:border-box;display:flex;align-items:center;gap:12px;height:40px;padding:0 6px 0 16px;border-radius:8px;background:${bg};color:⟦값:회색-1⟧;font-size:13px;font-weight:400"><span style="flex:1">${t}</span>${act ? `<span style="display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:6px;background:rgba(255,255,255,.12);font-weight:700;color:${actInk}">${act}</span>` : ""}</div>`;
const foot = (iconName, color, t, act, w = 380) => `<div style="width:${w}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:14px 24px;border-top:1px solid ${LN};background:⟦값:회색-1⟧;font-size:13px;color:${G}">${ic(iconName, 16, color, 2)}<span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span>${act ? `<span style="font-weight:700;color:${A};white-space:nowrap">${act}</span>` : ""}</div>`;
// 새 학생 저장 줄(앱 db83e3b): 안내 글 + [취소] [임시 저장] [저장]
const sfoot = (iconName, color, t, w = 380, o = {}) => `<div style="width:${w}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:12px 24px;border-top:1px solid ${LN};background:⟦값:회색-1⟧;font-size:13px;color:${G}">${ic(iconName, 16, color, 2)}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span><span style="height:36px;padding:0 10px;display:inline-flex;align-items:center;font-size:14px;font-weight:500;color:⟦값:회색-7⟧">취소</span><span style="height:36px;box-sizing:border-box;padding:0 12px;display:inline-flex;align-items:center;border:1px solid ${BD};border-radius:8px;background:⟦값:회색-1⟧;font-size:14px;font-weight:500;color:${INK}">임시 저장</span><span style="height:36px;padding:0 16px;display:inline-flex;align-items:center;border-radius:8px;background:${o.off ? LN : A};color:${o.off ? G : "⟦값:회색-1|글자⟧"};font-size:14px;font-weight:700">저장</span></div>`;
const band = (bg, ink, iconName, t, extra) => `<div style="box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:8px;background:${bg};color:${ink};font-size:12px;line-height:1.5"><div style="display:flex;align-items:center;gap:8px;font-weight:500">${ic(iconName, 14)}<span style="flex:1">${t}</span></div>${extra || ""}</div>`;
const sameRow = (ini, nm, sub, stInk, stT) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;background:⟦값:회색-1⟧;color:${INK}"><span style="width:24px;height:24px;flex:none;border-radius:50%;background:${INFOB};color:${INFO};font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center">${ini}</span><span style="font-size:13px;font-weight:500">${nm}</span><span style="font-size:12px;color:${G};flex:1">${sub}</span><span style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:500;color:${stInk}"><span style="width:7px;height:7px;border-radius:50%;background:${stInk}"></span>${stT}</span></div>`;
const smallBtn = (t, primary) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:6px;border:1px solid ${primary ? A : BD};background:${primary ? A : "⟦값:회색-1|글자⟧"};color:${primary ? "⟦값:회색-1|글자⟧" : INK};font-size:13px;font-weight:500;display:inline-flex;align-items:center;white-space:nowrap">${t}</span>`;
const textBtn = (t, c = A) => `<span style="height:32px;padding:0 8px;display:inline-flex;align-items:center;font-size:13px;font-weight:500;color:${c};white-space:nowrap">${t}</span>`;

const SC = { 재원: OK, 신규문의: INFO, "수강 예정": INFO, "등록 보류": WARN, 퇴원: "⟦값:회색-7|글자⟧" };

const roState = () => `<span style="display:inline-flex;align-items:center;gap:6px;font-size:14px;color:${INK}"><span style="width:7px;height:7px;border-radius:50%;background:${INFO}"></span>신규문의<span style="font-size:12px;color:${G}">· 자동</span></span>`;
// ---------- 카드 ----------

// ── 새 학생 보조창 = 앱에서 그대로 뜬 조각(tools/parts/p14/p14-*.html, 대표 261214 "앱의 실제 모습이 최신"): 학생 › 신규문의 › 전체 › [+ 학생 추가] › 한 명 추가(docs/app/stu.html). 뜨는 법 = tools/parts/p14-capture.cjs. 장에서 손으로 따로 그리지 않음. 옛 손그림은 부품 보기 '이전' 탭.
const css14 = new Map();
const S14 = (n) => {
  const h = fs.readFileSync(require("path").join(__dirname, "p14", "p14-" + n + ".html"), "utf8");
  return `<div class="p14" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css14.has(s2)) css14.set(s2, "q14-" + css14.size.toString(36)); return ` class="${css14.get(s2)}"`; }) + `</div>`;
};
const SRC = "근거: tools/menus/students/stu-block.js(nwFields · nwSave · nwTemp · nwCancel). 앱이 지금 그리는 모습 그대로(예시 데이터).";
const c01 = card("01", "열었을 때 — 실제 화면(이름 · 상태 점 · 안내)", "학생 › 신규문의 › 전체 탭 오른쪽 위 [+ 학생 추가] › '한 명 추가'(또는 N 키). 오른쪽에 열리는 새 학생 보조창.",
  "머리 = 이름 칸(제목 자리) · 오른쪽 상태 점 · 아래 '학생 · 새 학생 · 저장 전'. 칸 순서는 연락처 → 문의(등록 보류 포함) → 기본. 모든 칸이 처음엔 '비어 있음'이고, 눌러서 값 자리에 입력 칸이 열림. 이름만 필수.",
  well([
    st("처음 — 이름 비어 있음 · 파랑 안내 띠", S14("empty")),
    st("이름을 비운 채 다른 칸으로 — 머리 아래 빨강 안내 · 아래 줄 '고칠 칸 1개'", S14("nameerr")),
    st("같은 이름 학생이 있음 — 막지 않고 알리는 띠", S14("dup")),
  ].join("")) + ul([
    "상태는 머리 오른쪽 점 한 개(처음 '신규문의', 등록 보류를 켜면 '등록 보류'). 고르는 칸이 아니라 읽기만 하는 값.",
    "같은 이름 띠: 이름을 다 적고 칸을 떠날 때 한 번. [그 학생 열기]면 새 학생을 지우고 그 학생을 열고, [다른 학생입니다]면 띠만 닫음. " + SRC,
  ]), true);
const c02 = card("02", "연락처 — 입력 중 · 모양 오류 · 기타 보호자", "보조창 '연락처' 묶음: 학생 · 어머니 · 아버지 · 기타 · 우선 연락.",
  "숫자만 쳐도 010-0000-0000 꼴로 저절로 바뀜. 모양이 안 맞으면 칸을 떠날 때 칸 테두리와 아래 글이 빨강. 번호를 처음 적은 보호자가 우선 연락으로 저절로 들어감. 기타를 누르면 관계 고르기(직접 입력도 됨)가 열림.",
  well([
    st("학생 칸을 누름 — 입력 중(숫자만 쳐도 하이픈이 붙음)", S14("ph-edit")),
    st("어머니 번호가 짧음 — 칸을 떠난 뒤 오류", S14("ph-bad")),
    st("기타 — 관계 목록(찾기 · 직접 입력)이 열림", S14("etc")),
  ].join("")) + ul(["우선 연락 칸 옆 ? 에 '알림톡·연락을 이 보호자 번호로 먼저 발송합니다. 번호를 적은 보호자만 고를 수 있습니다.' 안내가 뜸. " + SRC]), true);
const c03 = card("03", "고르기 — 학교 · 학년 · 성별", "보조창 '기본' 묶음. 칩이 아니라 칸을 누르면 아래로 펼쳐지는 목록.",
  "학교는 찾기 칸이 있고 없는 학교는 \"'…' 새로 추가\"로 넣음. 학년은 고른 학교의 학교급에 맞는 학년만, 성별은 여학생 · 남학생. 고르면 목록이 닫히고 값이 그 자리에 보임.",
  well([
    st("학교 — 찾기 칸에 글자를 침", S14("dd-school")),
    st("학년 — 학교급(초등학교)에 맞는 학년만", S14("dd-grade")),
    st("성별 — 칩 모양 값 2개", S14("dd-gender")),
    st("셋을 다 고른 뒤", S14("after-dd")),
  ].join("")) + ul(["학교를 먼저 고르면 학년 목록이, 학년을 먼저 고르면 학교 목록이 그 학교급으로 걸러짐. " + SRC]), true);
const c04 = card("04", "생년월일 — 입력 중(달력) · 입력한 뒤", "보조창 '기본' 묶음의 생년월일.",
  "20120314처럼 숫자만 치면 2012/03/14로 바뀌고 만 나이가 옆에 작게 붙음. 칸을 누르면 달력 팝오버가 같이 펼쳐짐. 비워도 저장됨.",
  well([
    st("입력 중 — 달력이 아래로 펼쳐짐", S14("bd-cal")),
    st("Enter 뒤 — 2012/03/14 · 만 14세", S14("bd-ok")),
  ].join("")) + ul([SRC]), true);
const c05 = card("05", "문의 경로 · 등록 보류", "보조창 '문의' 묶음: 문의 일시(처음엔 지금 시각) · 문의 경로 · 희망 시작일 · 등록 보류.",
  "문의 경로는 목록에서 고르거나 직접 입력(칩 모양으로 보임). 등록 보류 스위치를 켜면 머리의 상태 점이 '등록 보류'로 바뀜(수강 등록이 없을 때만 있는 칸).",
  well([
    st("문의 경로 — 목록이 펼쳐짐(찾기 · 직접 입력)", S14("src")),
    st("등록 보류를 켬 — 머리 점이 바뀜", S14("hold")),
  ].join("")) + ul([SRC]), true);
const c06 = card("06", "다 채운 모습 · 저장 · 임시 저장", "보조창 아래 줄 [취소] [임시 저장] [저장] 과 그 뒤에 뜨는 알림.",
  "새 학생은 [저장]을 눌러야만 학생 표에 들어감(저장 전에는 표에 없음). 저장하면 표 맨 아래에 줄이 생기고 보조창은 그 학생의 정보 창으로 바뀌며, 아래에 알림이 뜸. [임시 저장]은 표에 넣지 않고 따로 둠.",
  well([
    st("모든 칸을 채운 모습", S14("filled")),
    '<div style="display:flex;flex-direction:column;gap:20px">' + st("[저장] 뒤 알림", S14("toast-save")) + st("[임시 저장] 뒤 알림", S14("toast-temp")) + "</div>",
  ].join("")) + ul(["닫을 때(✕ · Esc · 다른 줄 누름) 적은 것이 있으면 저절로 임시 저장, 없으면 그냥 닫힘. " + SRC]), true);
const r07 = card("07", "앱에 없음 — 옛 설계에 있던 것", "이 장을 앱 화면으로 바꾸며 뺀 그림(앱에 없는 그림은 새로 만들지 않음).",
  "앱의 실제 모습이 최신(대표 261214). 아래는 앱에 없어 장에서 뺀 것.",
  ul([
    "학교 · 학년 · 성별 · 상태를 칩 한 줄로 고르는 그림, 칩이 6개까지 보이고 넘치면 \"+ n\" 칩이 되는 그림. 앱은 칸을 누르면 목록이 펼쳐지는 방식(03).",
    "상태를 고르는 칩 · 이름 칸 아래 상태 줄. 앱은 머리 오른쪽에 점 하나로만 보이고 고르지 않음(01).",
    "라벨 뒤 \"· 필수\" 표시, 학교부터 시작하는 칸 순서 · 칸 순서 표. 앱은 연락처 → 문의 → 기본 순이고 이름만 필수라 빈 이름을 오류 안내로 알림(01).",
    "저장하면 표 맨 위에 파랑 테두리 새 줄이 생기는 그림. 앱은 표 맨 아래에 줄이 생기고 보조창이 정보 창으로 바뀜(06).",
    "손으로 쌓은 조립 견본. 앱 실제 화면(01 ~ 06)으로 바뀜.",
  ]), true);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P14", no: ["08", "09"], title: "학생 추가 보조창 칸 — 앱 stu-block.js nwFields",
  sources: ["tools/menus/students/stu-block.js — nwFields(r, accent, cur): 칸 만들기 ch(고르기 칩) · tx(글 입력) · 상태 줄 · 보호자 연락처 줄", "tools/menus/parts/grid-lib.js — nwDd(드롭다운: 학교 · 학년 · 성별 · 문의 경로 · 관계) · nwSet(값 넣기)", "tools/menus/parts/core/06-js.txt — fmtPh · fmtBd · bdInfo(전화 · 생년월일 자동 모양)", "tools/parts/tpl/aside-props.html · aside-head.html · aside-foot.html — 마크업 {{f.*}} · {{ah.*}}"],
  check: [{ file: "tools/menus/students/stu-block.js" }, { file: "tools/menus/parts/grid-lib.js" }, { file: "tools/menus/parts/core/06-js.txt" }],
  note: "이 장의 칸 부품은 앱에서 한 곳(nwFields)이 칸 목록을 만들고 aside-props.html이 그림 — 값은 r(새 학생 한 줄 값) 쪽 이름과 칸 만드는 함수 인자. 학생 메뉴는 아직 어느 화면 출처 표에도 안 들어 있어 쓰는 곳 연결은 form-tpl 쪽만 적힘.",
  vals: [
    ["ch(label, key, opts, cur, dots)", "함수", "ch('성별', 'gender', ['여학생', '남학생'], r.gender)", "고르기 칩 칸. opts 중 cur 하나가 켜짐, 같은 칩을 다시 누르면 비움. dots 참이면 칩 앞 점 색 = 상태 색(stC)"],
    ["tx(label, key, ph, kind)", "함수", "tx('생년월일', 'bd', '예: 2012.03.14', 'bd')", "글 입력 칸. ph = 비었을 때 안내. 칸을 떠날 때 nwBlur(key, kind)가 형식을 검사해 errT를 보임"],
    ["kind", "글", "'ph' | 'bd' | 'dt' | 'day' | 'txt'", "ph 전화(숫자만, 010-0000-0000 자동 fmtPh) · bd 생년월일(20120314 → 2012.03.14 fmtBd, 만 나이 bdInfo) · dt 문의 일시 · day 희망 시작일 · txt 글(주소)"],
    ["nwDd(key, label, list, cur, o, accent)", "함수", "nwDd('school', '학교', [{ x:'예시중', lv:'중학교' }], r.school, { search:true }, accent)", "드롭다운 칸(학교 · 학년 · 성별 · 문의 경로 · 학생과의 관계 · 우선 연락). list = [{ x 이름, lv 작은 글(학교급), off 사용 중지 }]"],
    ["o.search · o.ph · o.empty", "참거짓 · 글", "{ search:true, ph:'학교 이름', empty:'학교 고르기' }", "찾기 칸 켜기 · 찾기 안내 글 · 값이 없을 때 단추에 보이는 글"],
    ["o.allowNew · o.chip · o.right · o.hint · o.lv", "참거짓 · 글", "{ allowNew:true, chip:true }", "없는 값 직접 넣기 · 고른 값을 칩 색으로 · 팝업을 오른쪽 맞춤 · 위 안내 글 · 고른 값 옆 작은 글"],
    ["r.name · r.school · r.grade · r.gender", "글", "'예시이름' · '예시중' · '중2' · '여학생'", "새 학생 한 줄 값(nwSet(k, val)로 들어감): 이름 · 학교 · 학년 · 성별"],
    ["r.bd · r.sp · r.iq · r.want · r.addr", "글", "'2012.03.14' · '010-0000-0012'", "생년월일 · 학생 연락처 · 문의 일시 · 희망 시작일 · 주소"],
    ["r.gp · r.ge · r.rel · r.pr", "묶음 · 글", "{ 어머니:'010-0000-0013' } · '어머니'", "보호자 번호 묶음(어머니 · 아버지 · 기타) · 지금 고른 보호자 칩 · 기타일 때 관계 · 우선 연락 보호자. GK() = 어머니 · 아버지 · 기타"],
    ["r.hold · r.src · r.sib", "참거짓 · 글 · 목록", "false · '지인 소개' · ['학생키']", "등록 보류 스위치(수강 전일 때만) · 문의 경로 · 형제/자매로 이은 학생 키"],
    ["errOn · errT · hintOn · hintT", "참거짓 · 글", "errT: '날짜 모양이 아닙니다'", "칸 아래 빨강 오류 글 · 파랑 안내 글(문의 일시 기본 안내). 판정은 nwBlur → errOf(kind, 값)"],
  ] });

const body = `<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${BG};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P14 · 학생 추가 부품 — 이름 · 연락처 · 생년월일 · 저장</span><span style="font-size:14px;color:${G};line-height:1.7">학생 > 학생 > "+ 학생 추가"의 오른쪽 보조창과 표의 새 줄에 쓰는 부품. 입력 기본 모양은 C-P04a(FormParts), 보조창 틀은 C-P03b, 표 규칙은 C-P04(TableParts), 토스트·연결 끊김은 C-P13. 팝오버·메뉴는 z-index 100, 전체 덮개는 200. 예시 데이터만 씁니다.</span></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px;align-items:start">
${[c01, c02, c03, c04, c05, c06, r07].join("\n")}
${tl}
</div>
</div>`;

const out = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>C-P14 · 학생 추가 부품</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
${PL_CSS}</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"⟦값:파랑-7|글자⟧","options":["⟦값:파랑-7|글자⟧"]},"$preview":{"width":1440,"height":${process.argv[3] || 4200}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;
const RESET14 = ":where(.p14) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
const out14 = out.replace("</style>\n</helmet>", RESET14 + "\n" + [...css14].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
fs.writeFileSync(process.argv[2], out14);
console.log("written", out14.length);
