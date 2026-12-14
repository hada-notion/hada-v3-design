// node gen-p14.cjs <out.dc.html>  — C-P14 학생 추가 부품 시트 생성
const fs = require("fs");
const { KS } = require("./kbd.cjs");
/* 시트 공용 바탕 글(스크롤 줄 · 흔들림 막기) = parts-lib.cjs page()의 <style> 그대로(사본 없음, 261213 — 산출물만 손으로 받고 생성기는 빠져 있던 것) */
const PL_CSS = (fs.readFileSync(require("path").join(__dirname, "parts-lib.cjs"), "utf8").replace(/\r/g, "").match(/<style>\n([\s\S]*?)<\/style>/) || [, ""])[1];
if (!PL_CSS.includes("scrollbar-gutter")) throw new Error("parts-lib.cjs page() <style>을 못 찾음 — gen-p14 PL_CSS도 맞출 것");
const A = "⟦값:파랑-7|글자⟧", INK = "⟦값:회색-9|글자⟧", G = "⟦값:회색-6|글자⟧", BD = "#CFCCC5", LBD = "#E3E1DC", LN = "#EFEEEB", BG = "#F7F7F5", SEL = "#E8EDF8", PH = "⟦값:회색-4|글자⟧", RING = "#DCE5F8";
const ERR = "⟦값:빨강-7|글자⟧", ERRB = "#FBE4E1", OK = "⟦값:초록-6|글자⟧", OKB = "⟦값:초록-2|글자⟧", WARN = "⟦값:주황-7|글자⟧", WARNB = "⟦값:주황-2|글자⟧", INFO = "⟦값:파랑-7.2|글자⟧", INFOB = "⟦값:파랑-1|글자⟧";
const P = {
  check: "M20 6 9 17l-5-5", x: "M18 6 6 18M6 6l12 12", cal: "M3 4h18v18H3zM16 2v4M8 2v4M3 10h18",
  spin: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5", alert: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01", search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  plus: "M12 5v14M5 12h14", off: "M1 1l22 22M16.7 11a11 11 0 0 1 4.8 2.3M5 12.5a11 11 0 0 1 5.2-2.4M12 20h.01",
  user: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", left: "m15 18-6-6 6-6", right: "m9 18 6-6-6-6",
};
const ic = (d, s = 16, c = "currentColor", w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="${P[d]}"></path></svg>`;

// 카드(TableParts 꼴)
const card = (no, title, where, rule, body, span) => `<section style="${span ? "grid-column:1 / -1;" : "width:auto;"}box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:16px;padding:22px 24px 24px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:12px;font-weight:700;color:${A}">${no}</span><span style="font-size:17px;font-weight:700">${title}</span></div><div style="display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.7;color:⟦값:회색-8⟧"><div style="display:flex;gap:10px"><span style="width:44px;flex:none;font-weight:700;color:${G}">쓰는 곳</span><span style="flex:1">${where}</span></div><div style="display:flex;gap:10px"><span style="width:44px;flex:none;font-weight:700;color:${G}">규칙</span><span style="flex:1">${rule}</span></div></div>${body}</section>`;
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
  return `<div style="width:${w}px;background:#FFFFFF;padding:12px 14px;border-radius:8px;border:1px solid ${LBD}"><div style="height:32px;box-sizing:border-box;font-size:20px;font-weight:700;line-height:30px;border-bottom:${line};white-space:nowrap;overflow:hidden">${txt}</div><div style="font-size:13px;color:${G};margin-top:2px">학생 · 새 학생 · 저장 전</div>${mode === "err" ? `<div style="margin-top:6px">${errLine("이름을 적어야 저장됩니다.")}</div>` : ""}</div>`;
};
// 44px 입력칸
const box = (v, mode, opt = {}) => {
  const bd = { rest: BD, hover: "#8A877F", focus: A, err: ERR, lock: LBD }[mode];
  const ring = mode === "focus" ? `box-shadow:0 0 0 3px ${RING};` : "";
  const bg = mode === "lock" ? BG : "#FFFFFF";
  const t = v ? `<span style="color:${mode === "lock" ? G : INK}">${v}</span>` : `<span style="color:${PH}">${opt.ph || "예: 010-0000-0000"}</span>`;
  const caret = mode === "focus" ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : "";
  const right = opt.right || "";
  return `<div style="width:${opt.w || 240}px;height:44px;box-sizing:border-box;border:1px solid ${bd};${ring}background:${bg};border-radius:8px;padding:0 12px;display:flex;align-items:center;gap:8px;font-size:14px"><span style="flex:1;min-width:0;display:flex;align-items:center;white-space:nowrap;overflow:hidden">${t}${caret}</span>${right}</div>`;
};
const field = (lab, inner, req, err) => `<div style="display:flex;flex-direction:column;gap:6px">${label(lab, req)}${inner}${err ? errLine(err) : ""}</div>`;
// 고르기 칩
const chip = (t, mode, dot) => {
  const s = {
    rest: [`1px solid ${BD}`, "#FFFFFF", "⟦값:회색-8|글자⟧", 400, ""],
    hover: [`1px solid #8A877F`, BG, INK, 400, ""],
    on: [`1px solid ${A}`, SEL, A, 700, ""],
    focus: [`1px solid ${BD}`, "#FFFFFF", "⟦값:회색-8|글자⟧", 400, `box-shadow:0 0 0 3px ${RING};outline:2px solid ${A};outline-offset:-1px;`],
    off: [`1px solid ${LN}`, LN, G, 400, ""],
    more: [`1px dashed ${BD}`, "#FFFFFF", G, 500, ""],
  }[mode];
  const d = dot ? `<span style="width:7px;height:7px;border-radius:50%;background:${dot};flex:none"></span>` : "";
  return `<span style="height:32px;box-sizing:border-box;padding:0 10px;border-radius:6px;border:${s[0]};background:${s[1]};color:${s[2]};font-size:13px;font-weight:${s[3]};display:inline-flex;align-items:center;gap:5px;white-space:nowrap;${s[4]}">${d}${t}</span>`;
};
const chips = (list) => `<div style="display:flex;flex-wrap:wrap;gap:6px">${list.join("")}</div>`;
// 토스트 한 모양(대표 261208): 높이 40 · 0 6 0 16 · 둥글기 8 · #1F1E1B · 13/400 · 간격 12 · 되돌리기 칩 28h 0 10 radius 6 rgba(255,255,255,.12) 700
const toast = (t, act, bg = "⟦값:회색-9|글자⟧", actInk = "#FFFFFF") => `<div style="width:340px;box-sizing:border-box;display:flex;align-items:center;gap:12px;height:40px;padding:0 6px 0 16px;border-radius:8px;background:${bg};color:#FFFFFF;font-size:13px;font-weight:400"><span style="flex:1">${t}</span>${act ? `<span style="display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:6px;background:rgba(255,255,255,.12);font-weight:700;color:${actInk}">${act}</span>` : ""}</div>`;
const foot = (iconName, color, t, act, w = 380) => `<div style="width:${w}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:14px 24px;border-top:1px solid ${LN};background:#FFFFFF;font-size:13px;color:${G}">${ic(iconName, 16, color, 2)}<span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span>${act ? `<span style="font-weight:700;color:${A};white-space:nowrap">${act}</span>` : ""}</div>`;
// 새 학생 저장 줄(앱 db83e3b): 안내 글 + [취소] [임시 저장] [저장]
const sfoot = (iconName, color, t, w = 380, o = {}) => `<div style="width:${w}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:12px 24px;border-top:1px solid ${LN};background:#FFFFFF;font-size:13px;color:${G}">${ic(iconName, 16, color, 2)}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span><span style="height:36px;padding:0 10px;display:inline-flex;align-items:center;font-size:14px;font-weight:500;color:⟦값:회색-7⟧">취소</span><span style="height:36px;box-sizing:border-box;padding:0 12px;display:inline-flex;align-items:center;border:1px solid ${BD};border-radius:8px;background:#FFFFFF;font-size:14px;font-weight:500;color:${INK}">임시 저장</span><span style="height:36px;padding:0 16px;display:inline-flex;align-items:center;border-radius:8px;background:${o.off ? LN : A};color:${o.off ? G : "#FFFFFF"};font-size:14px;font-weight:700">저장</span></div>`;
const band = (bg, ink, iconName, t, extra) => `<div style="box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:8px;background:${bg};color:${ink};font-size:12px;line-height:1.5"><div style="display:flex;align-items:center;gap:8px;font-weight:500">${ic(iconName, 14)}<span style="flex:1">${t}</span></div>${extra || ""}</div>`;
const sameRow = (ini, nm, sub, stInk, stT) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;background:#FFFFFF;color:${INK}"><span style="width:24px;height:24px;flex:none;border-radius:50%;background:${INFOB};color:${INFO};font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center">${ini}</span><span style="font-size:13px;font-weight:500">${nm}</span><span style="font-size:12px;color:${G};flex:1">${sub}</span><span style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:500;color:${stInk}"><span style="width:7px;height:7px;border-radius:50%;background:${stInk}"></span>${stT}</span></div>`;
const smallBtn = (t, primary) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:6px;border:1px solid ${primary ? A : BD};background:${primary ? A : "#FFFFFF"};color:${primary ? "#FFFFFF" : INK};font-size:13px;font-weight:500;display:inline-flex;align-items:center;white-space:nowrap">${t}</span>`;
const textBtn = (t, c = A) => `<span style="height:32px;padding:0 8px;display:inline-flex;align-items:center;font-size:13px;font-weight:500;color:${c};white-space:nowrap">${t}</span>`;

const SC = { 재원: OK, 신규문의: INFO, "수강 예정": INFO, "등록 보류": WARN, 퇴원: "⟦값:회색-7|글자⟧" };

const roState = () => `<span style="display:inline-flex;align-items:center;gap:6px;font-size:14px;color:${INK}"><span style="width:7px;height:7px;border-radius:50%;background:${INFO}"></span>신규문의<span style="font-size:12px;color:${G}">· 자동</span></span>`;
// ---------- 카드 ----------
const c01 = card("01", "이름 입력 — 보조창 제목 자리", "학생 추가 보조창 머리. 제목 자리가 곧 이름 칸입니다.", "20px·700 글자, 상자 없이 밑줄로만 칸을 알림. 열리면 바로 커서, Enter = 다음 칸(학교).",
  well([
    st("비어 있음 · 막 열림", nameIn("", "empty")),
    st("입력 중", nameIn("김하늘", "typing")),
    st("기본 · 다른 칸으로 옮긴 뒤", nameIn("김하늘", "rest")),
    st("마우스 올림", nameIn("김하늘", "hover")),
    st("비어 있음 · 오류 (칸을 떠날 때)", nameIn("", "err")),
  ].join("")) + ul([
    "밑줄: 입력 중 2px 파랑 · 기본 1px #E3E1DC · 마우스 올림 1px #CFCCC5 · 오류 2px ⟦값:빨강-7⟧. 자리 글자 \"새 학생\"은 ⟦값:회색-4⟧.",
    "학생 추가에서 <b>필수는 이름 하나</b>입니다. 20자까지, 앞뒤 빈칸은 지웁니다. 한글 조합 중에는 표를 다시 그리지 않습니다.",
  ]));

const c02 = card("02", "필수 칸 표시 · 빠졌을 때 안내", "모든 입력 칸의 라벨. 학생 추가에서는 이름만 필수.", "필수는 라벨 뒤 \"· 필수\" 회색 글자. 별표·빨강은 쓰지 않고, 빠졌을 때만 빨강(새 학생은 [저장]을 누를 때 빠진 칸을 엶) (앱 db83e3b·d517964에 맞춤, 261208).",
  well([
    st("선택 칸 라벨", field("학교", box("", "rest", { ph: "고르거나 직접 입력", w: 240 }))),
    st("필수 칸 라벨", field("이름", box("김하늘", "rest", { w: 240 }), true)),
    st("빠졌을 때", field("이름", box("", "err", { ph: "이름", w: 240 }), true, "이름을 적어야 저장됩니다.")),
    st("맨 위 안내 띠 (처음 한 번)", `<div style="width:240px">${band(BG, "⟦값:회색-8|글자⟧", "info", "이름만 적고 [저장]을 누르면 추가됩니다. 나머지는 나중에 채워도 됩니다.")}</div>`),
  ].join("")) + ul([
    "빠짐 안내는 <b>칸을 떠나거나 보조창을 닫을 때</b> 한 번만. 글자를 치는 동안에는 띄우지 않습니다.",
    "오류 문구는 \"무엇을 하면 되는지\"로 씁니다(C-P13 문구 규칙). 색만으로 알리지 않고 아이콘 + 글자를 함께.",
  ]));

const c03 = card("03", "고르기 칩 — 하나 고름", "학교 · 학년 · 성별 · 상태처럼 정해진 값 중 하나를 고르는 칸.", "32px · 모서리 6px · 13px. 고른 칩만 연한 파랑 바탕 + 파랑 테두리 + 굵게. 고른 칩을 다시 누르면 풀림.",
  well([
    st("기본", chip("서현중", "rest")),
    st("마우스 올림", chip("서현중", "hover")),
    st("고름", chip("서현중", "on")),
    st("키보드 포커스", chip("서현중", "focus")),
    st("쓸 수 없음", chip("서현중", "off")),
  ].join("")) + well([
    st("상태 — 읽기 전용 (칩으로 고르지 않음)", roState()),
    st("성별 · 학년", chips([chip("여학생", "on"), chip("남학생", "rest")]) + chips([chip("중1", "rest"), chip("중2", "on"), chip("중3", "rest")])),
  ].join(""), true) + ul([
    "고른 것은 색만이 아니라 <b>굵기·테두리</b>로도 구분합니다. 칩 사이 6px, 줄 높이는 위아래 여백을 넣어 44px(누르는 영역).",
    "새 학생 보조창의 칸은 처음에 \"비어 있음\" 속성 줄(C-P27 07)이고, 줄을 눌러야 이 칩 줄·목록이 열립니다(학교·학년 = 목록, 성별 = 칩 두 개). 칩 줄 안에서 ← → 로 옮기고 Space로 고릅니다.",
    "상태는 칩으로 고르지 않습니다 — 읽기 전용 \"신규문의 · 자동\"(점 7px + 상태 색, C-P27 07·C-P14 11). 등록이 없으면 C-P27 03 스위치로 등록 보류.",
  ]));

// 04 칩이 많을 때
const pop = `<div role="dialog" aria-label="학교 고르기" style="position:relative;z-index:100;width:260px;box-sizing:border-box;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px ${LBD};padding:6px;font-size:14px">
<div style="height:36px;box-sizing:border-box;border:1px solid ${A};box-shadow:0 0 0 3px ${RING};border-radius:6px;padding:0 10px;display:flex;align-items:center;gap:8px;color:${INK};margin-bottom:4px">${ic("search", 16, G)}<span>한솔</span><span style="display:inline-block;width:1.5px;height:16px;background:${INK}"></span></div>
<div style="height:34px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:6px;background:#F1F4FB"><span style="flex:1">한솔고</span></div>
<div style="height:34px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:6px"><span style="flex:1">한솔초</span></div>
<div style="height:1px;background:${LN};margin:4px 0"></div>
<div style="height:34px;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:6px;color:${A};font-weight:500">${ic("plus", 16, A)}<span>'한솔중' 새로 추가</span></div></div>`;
const inlineAdd = `<div style="display:flex;align-items:center;gap:6px">${chip("서현중", "rest")}<span style="height:32px;width:120px;box-sizing:border-box;padding:0 10px;border-radius:6px;border:1px solid ${A};box-shadow:0 0 0 3px ${RING};background:#FFFFFF;font-size:13px;display:inline-flex;align-items:center;color:${INK}">한솔중<span style="display:inline-block;width:1.5px;height:15px;background:${INK};margin-left:1px"></span></span></div>${note("Enter = 추가하고 고름 · Esc = 취소")}`;
const c04 = card("04", "칩이 많을 때 · 직접 입력", "학교(학원마다 다름), 학년(학교급에 따라).", "칩은 6개까지 보이고, 넘치면 \"+ n\" 칩 → 검색 팝오버(z-index 100). 목록에 없으면 팝오버 맨 아래 \"새로 추가\".",
  well([
    st("6개 + 더 보기", `<div style="width:250px">${chips([chip("서현중", "on"), chip("한빛고", "rest"), chip("새솔초", "rest"), chip("가람중", "rest"), chip("누리고", "rest"), chip("바다초", "rest"), chip("+ 4", "more")])}</div>`),
    st("검색 팝오버 · 없을 때 새로 추가", pop),
    st("목록이 짧을 때 · 직접 입력 칩", `<div style="display:flex;flex-direction:column;gap:6px;width:250px">${chips([chip("서현중", "rest"), chip("+ 직접 입력", "more")])}${note("누르면 그 자리가 입력칸으로 ↓")}${inlineAdd}</div>`),
  ].join("")) + ul([
    "칩 순서는 <b>많이 고른 순</b>. 고른 값이 7번째 이후라면 앞으로 끌어와 보이게 합니다.",
    "새로 추가한 학교는 학교 목록에 바로 들어가 다른 학생에게도 칩으로 보입니다. 같은 이름이 이미 있으면 새로 만들지 않고 그것을 고릅니다.",
    "학년은 학교를 먼저 고르면 그 학교급 학년만 보입니다(중학교 → 중1·중2·중3). 학교가 비어 있으면 초1~고3 전체.",
    "팝오버: 폭 260px · 줄 34px · 모서리 10px, 마우스 올린 줄 #F1F4FB. 바깥을 누르거나 Esc로 닫힘.",
    "새 학생 보조창에서는 \"비어 있음\" 줄을 누르면 이 칩 줄·검색 팝오버가 그 자리에 열립니다(앞서 칩이 보이지 않음, 조립 견본 12).",
  ]));

// 05 연락처
const relChips = chips([chip("어머니", "on"), chip("아버지", "rest"), chip("기타", "rest")]);
const c05 = card("05", "연락처 입력", "학생 연락처 · 보호자 연락처(+ 우선 연락 대상).", "44px · 모서리 8px. 숫자만 받고 하이픈은 자동(010-0000-0000). 형식 오류는 칸을 떠날 때 알림.",
  well([
    st("비어 있음", box("", "rest")),
    st("마우스 올림", box("", "hover")),
    st("입력 중 (하이픈 자동)", box("010-0000-00", "focus")),
    st("채움", box("010-0000-0012", "rest")),
    st("형식 오류", `<div style="display:flex;flex-direction:column;gap:6px;width:240px">${box("010-0000", "err")}${errLine("번호가 짧습니다. 010-0000-0000 꼴로 적어 주세요.")}</div>`),
    st("보호자 연락처 · 우선 연락 대상", `<div style="display:flex;flex-direction:column;gap:8px;width:240px">${relChips}${box("010-0000-0013", "rest")}</div>`),
  ].join("")) + ul([
    "숫자 외 글자는 무시합니다. 붙여 넣은 \"+82 10-…\"은 010으로 바꿉니다. 비워 두어도 저장됩니다(필수 아님).",
    "포커스: 테두리 파랑 + 바깥 3px #DCE5F8 링. 마우스 올림 테두리 #8A877F. 오류 1px ⟦값:빨강-7⟧ + 아래 12px 안내.",
    "보호자 연락처 위에 우선 연락 대상 칩(어머니·아버지·기타)을 둡니다. 표의 \"보호자 연락처\" 열은 고른 대상의 번호입니다.",
  ]));

// 06 생년월일
const calPop = (() => {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  let cells = days.map((d) => `<span style="height:24px;display:flex;align-items:center;justify-content:center;font-size:11px;color:${G}">${d}</span>`).join("");
  const lead = 4; // 2012-03-01 = 목
  for (let i = 0; i < lead; i++) cells += "<span></span>";
  for (let d = 1; d <= 31; d++) {
    const on = d === 14;
    cells += `<span style="height:30px;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:13px;${on ? `background:${A};color:#FFFFFF;font-weight:700` : `color:${INK}`}">${d}</span>`;
  }
  return `<div role="dialog" aria-label="날짜 고르기" style="position:relative;z-index:100;width:252px;box-sizing:border-box;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px ${LBD};padding:10px"><div style="display:flex;align-items:center;gap:4px;margin-bottom:6px"><span style="flex:1;font-size:14px;font-weight:700;padding-left:4px">2012년 3월 ▾</span><span style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;color:${G}">${ic("left", 16)}</span><span style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;color:${G}">${ic("right", 16)}</span></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px">${cells}</div></div>`;
})();
const calIc = `<span style="color:${G};display:flex">${ic("cal", 18)}</span>`;
const c06 = card("06", "생년월일 입력", "학생 추가 · 학생 정보 보조창.", "직접 입력이 먼저(20120314 → 2012.03.14), 입력칸을 누르면 달력 팝오버가 바로 펼쳐짐(z-index 100, 규칙은 C-P19 02). 비워도 저장됨.",
  well([
    st("비어 있음", box("", "rest", { ph: "예: 2012.03.14", right: calIc })),
    st("입력 중 (점 자동)", box("2012.03", "focus", { right: calIc })),
    st("채움 · 나이 표시", box("2012.03.14", "rest", { right: `<span style="font-size:12px;color:${G};white-space:nowrap">만 14세</span>${calIc}` })),
    st("없는 날짜", `<div style="display:flex;flex-direction:column;gap:6px;width:240px">${box("2012.02.30", "err", { right: calIc })}${errLine("없는 날짜입니다. 2월은 29일까지입니다.")}</div>`),
    st("달력 팝오버", calPop),
  ].join("")) + ul([
    "학생 생년월일은 달력보다 입력이 빠르므로 <b>입력칸이 기본</b>, 달력은 보조입니다. 달력 머리(\"2012년 3월 ▾\")를 누르면 연도 목록부터 고릅니다.",
    "고른 날: 파랑 바탕 흰 글자 · 칸 30px · 모서리 6px. 나이는 오늘 기준 만 나이를 회색 12px로 칸 안 오른쪽에.",
  ]));

// 07 같은 이름
const c07 = card("07", "같은 이름 학생이 있을 때", "이름 칸 바로 아래. 이름을 다 적고 칸을 떠날 때 한 번.", "막지 않고 알리기만(파랑 정보 띠). 같은 학생이면 \"그 학생 열기\", 아니면 \"다른 학생입니다\"로 닫음.",
  well([
    st("1명 있을 때", `<div style="width:332px">${band(INFOB, INFO, "info", "같은 이름 학생이 1명 있습니다.", sameRow("김", "김서연", "서현중 · 중2", OK, "재원") + `<div style="display:flex;gap:6px;justify-content:flex-end">${textBtn("다른 학생입니다", G)}${smallBtn("그 학생 열기")}</div>`)}</div>`),
    st("여러 명 · 퇴원생 포함", `<div style="width:332px">${band(INFOB, INFO, "info", "같은 이름 학생이 2명 있습니다.", sameRow("김", "김서연", "서현중 · 중2", OK, "재원") + sameRow("김", "김서연", "한빛고 · 고1", "⟦값:회색-7|글자⟧", "퇴원") + `<div style="display:flex;gap:6px;justify-content:flex-end">${textBtn("다른 학생입니다", G)}</div>`)}</div>`),
    st("닫은 뒤 · 남는 한 줄", `<div style="width:240px">${note("같은 이름 1명 있음 · 다른 학생으로 저장합니다")}</div>`),
  ].join("")) + ul([
    "여러 명이면 줄마다 눌러서 엽니다(줄 전체가 단추). 퇴원생도 찾습니다 — 다시 등록하러 온 학생일 수 있습니다.",
    "\"그 학생 열기\"를 누르면 빈 새 줄을 지우고 그 학생 보조창으로 갑니다. 토스트: \"새 학생을 지우고 김서연을 열었습니다 · 되돌리기\".",
    "같은 이름이라도 저장은 막지 않습니다. 띠는 그 이름에 대해 한 번만 띄웁니다.",
  ]));

// 08 저장 표시
const c08 = card("08", "저장 줄 — 보조창 아래(새 학생)", "학생 추가 보조창 아래 줄. 이미 있는 학생의 정보는 칸마다 바로 저장하므로 이 줄이 없음(C-P27).", "안내 글 한 줄 + [취소] [임시 저장] [저장]. 새 학생은 [저장]을 눌러야만 추가됨. 입력하는 동안은 \"저장 전\"(주황 #C9721A) (앱 db83e3b·d517964에 맞춤, 261208).",
  well([
    st("처음 · 안내", sfoot("info", G, "저장 전 · 이름을 적으세요", 520, { off: false })),
    st("적는 중 · 저장 전", sfoot("info", "#C9721A", `<span style="color:#C9721A">저장 전 · 저장을 눌러야 추가됩니다</span>`, 520)),
    st("저장 중", sfoot("spin", G, "저장 중…", 520, { off: true })),
    st("저장 못 함", sfoot("alert", ERR, `<span style="color:${ERR}">저장하지 못했습니다 · 적은 내용은 그대로 있습니다</span>`, 520)),
    st("연결 끊김", sfoot("off", WARN, `<span style="color:${WARN}">연결이 끊어졌습니다 · 복구되면 저장할 수 있습니다</span>`, 520)),
  ].join(""), true) + ul([
    "[취소] 글자 단추, [임시 저장] 흰 바탕 테두리, [저장] 파랑 채움 · 모두 36px · 모서리 8px. " + KS("Ctrl", "Enter") + " = 저장. [수정] 단추는 없음 — 저장된 학생은 칸을 눌러 그 자리에서 고침(C-P27).",
    "\"저장 중\"은 0.4초가 넘을 때만 보여 깜빡이지 않게 합니다. 저장하지 못하면 칸 값은 그대로 두고 다시 [저장]을 누르게 합니다.",
  ]));

// 09 닫기 · 되돌리기
const xBtn = (hover) => `<span style="width:44px;height:44px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:${hover ? INK : G};background:${hover ? BG : "transparent"}">${ic("x", 20, "currentColor", 2)}</span>`;
const c09 = card("09", "닫기 · 되돌리기", "보조창 ✕ · Esc · 표의 다른 줄 누름.", "새 학생은 닫을 때 적은 것이 있으면 저절로 임시 저장(확인 창 없음), 없으면 그냥 닫힘. [저장]을 누른 직후에는 토스트로 5초간 \"되돌리기\" (앱 db83e3b·d517964에 맞춤, 261208).",
  well([
    st("닫기 단추", `<div style="display:flex;gap:10px;align-items:center">${xBtn(false)}${xBtn(true)}</div>${note("기본 · 마우스 올림 (44px)")}`),
    st("적고 닫음 — 임시 저장", toast("임시 저장했습니다 · + 학생 추가에서 이어 씁니다", "열기")),
    st("[저장]을 누름", toast("김하늘을 추가했습니다", "되돌리기")),
    st("아무것도 안 적고 닫음", toast("빈 새 학생을 지웠습니다", "")),
    st("되돌리기를 누름", toast("김하늘 추가를 취소했습니다", "")),
    st("필터 밖일 때 (닫기 전 미리)", `<div style="width:340px">${band(WARNB, WARN, "alert", "지금 필터에 맞지 않아 닫으면 목록에서 빠집니다.")}</div>`),
  ].join("")) + ul([
    "되돌리기 = 그 학생 줄을 휴지통으로(영구 삭제 아님). " + KS("Ctrl", "Z") + "는 입력 중인 칸 하나만 되돌립니다.",
    "임시 저장한 새 학생은 표·탭 개수에 안 들어가고, \"+ 학생 추가\" 메뉴에서 이어 쓸 수 있습니다. 토스트는 C-P13 작은 알림 모양 그대로.",
  ]));

// 10 표의 새 줄
const row = (cells, mode) => {
  const bg = { rest: "#FFFFFF", fresh: "#FFFFFF", typed: "#FFFFFF", flash: "#F1F4FB", out: "#FFFFFF" }[mode];
  const ring = mode === "fresh" || mode === "typed" ? `box-shadow:inset 0 0 0 2px ${A};` : "";
  const op = mode === "out" ? "opacity:.45;" : "";
  return `<div style="display:flex;align-items:center;border-top:1px solid ${LN};background:${bg};${ring}${op}"><div style="width:40px;flex:none"></div>${cells.map((c, i) => `<div style="width:${[110, 80, 64, 90][i]}px;flex:none;box-sizing:border-box;padding:10px 12px;font-size:13px;white-space:nowrap;overflow:hidden;${i === 0 ? "font-weight:500;" : ""}color:${c.ph ? PH : i === 0 ? INK : G}">${c.t}</div>`).join("")}</div>`;
};
const tHead = `<div style="display:flex;background:${BG}">${["", "이름", "학교", "학년", "상태"].map((h, i) => `<div style="width:${[40, 110, 80, 64, 90][i]}px;flex:none;box-sizing:border-box;padding:9px 12px;font-size:12px;font-weight:500;color:${G}">${h}</div>`).join("")}</div>`;
const miniT = (r) => `<div style="width:384px;background:#FFFFFF;border-top:1px solid ${LBD};overflow:hidden">${tHead}${r}${row([{ t: "김서연" }, { t: "서현중" }, { t: "중2" }, { t: "재원" }], "rest")}</div>`;
const c10 = card("10", "표의 새 줄", "학생 표 — \"+ 학생 추가\"를 누르면 표 맨 위에 생기는 줄.", "[저장]을 누르면 표 맨 위에 활성 테두리(2px 파랑)로 새 줄이 생김. 저장 전(보조창에서 적는 동안)에는 표에 줄이 없음 (앱 db83e3b·d517964에 맞춤, 261208).",
  well([
    st("저장 전 — 표에 줄 없음", miniT("")),
    st("[저장] 누른 직후 — 맨 위에 생김", miniT(row([{ t: "김하늘" }, { t: "서현중" }, { t: "중2" }, { t: "신규문의" }], "typed"))),
    st("닫은 뒤 1.5초 · 연한 파랑으로 자리 알림", miniT(row([{ t: "김하늘" }, { t: "서현중" }, { t: "중2" }, { t: "신규문의" }], "flash"))),
    st("필터 밖 · 닫기 전까지 흐리게 남음", miniT(row([{ t: "김하늘" }, { t: "서현중" }, { t: "중2" }, { t: "신규문의" }], "out"))),
  ].join("")) + ul([
    "보조창이 열려 있는 동안은 정렬·필터로 자리를 옮기지 않고 맨 위에 둡니다. 닫으면 정렬 자리로 가며 1.5초간 #F1F4FB로 칠해 어디 갔는지 알립니다.",
    "새 학생은 늘 신규문의 탭(또는 전체 탭)에서 추가합니다 — 다른 탭에서 \"+ 학생 추가\"를 누르면 신규문의 탭으로 옮겨 감(C-P04c 09). 그래서 탭 때문에 새 줄이 빠지는 일은 없고, <b>필터</b>에 맞지 않을 때만 투명도 .45로 남기고 보조창 위에 09의 주황 띠를 띄웁니다. 바깥은 열린 사각형(표 규칙 06).",
  ]));

// 11 칸 순서 · 키보드
const keyRow = (k, t, last) => `<div style="display:flex;gap:12px;font-size:13px;line-height:1.7;padding:8px 0;${last ? "" : `border-bottom:1px solid ${LBD}`}"><span style="width:190px;flex:none;display:flex;align-items:center;gap:6px;font-weight:700">${k}</span><span style="flex:1;color:⟦값:회색-8⟧">${t}</span></div>`;
const c11 = card("11", "칸 순서 · 키보드", "학생 추가 보조창 전체.", "칸 순서 = 학생 표 열 순서(이름 · 학교 · 학년 · 성별 · 생년월일 · 상태 · 학생 연락처 · 보호자 연락처). 새 학생은 [저장]으로만 추가 (앱 db83e3b·d517964에 맞춤, 261208).",
  `<div style="box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:8px 16px;display:flex;flex-direction:column">${[
    [KS("Enter") + `<span style="font-size:12px;font-weight:400;color:${G}">이름 · 입력칸</span>`, "다음 칸으로. 마지막 칸에서는 이름 칸으로 돌아감"],
    [KS("Tab") + `<span style="color:${G}">·</span>` + KS("Shift", "Tab"), "다음 / 앞 칸. 칩 줄은 한 칸으로 셈"],
    [KS("←") + KS("→") + `<span style="color:${G}">·</span>` + KS("Space"), "칩 줄 안에서 옮기기 · 고르기(다시 누르면 풀림)"],
    [KS("Esc"), "팝오버가 열려 있으면 팝오버만, 아니면 보조창 닫기"],
    [KS("Ctrl", "Enter"), "[저장]"],
    [KS("Ctrl", "Z"), "입력 중인 칸 하나 되돌리기(추가 전체 취소는 토스트)", 1],
  ].map((r) => keyRow(r[0], r[1], r[2])).join("")}</div>` + ul([
    "새 학생의 상태는 칩이 아니라 읽기 전용 \"신규문의 · 자동\"(수강 시작일·수강 종료일이 생기면 계산, 등록 없는 학생은 C-P27 스위치로 등록 보류). 학년은 학교를 고른 뒤 그 학교급만.",
    "보조창 폭 380px, 칸 사이 16px, 라벨 12px + 칸(입력 44px / 칩 32px). 머리·안 여백은 C-P03b 보조창 틀 그대로.",
  ]));

// 12 조립 견본
const asideW = 380;
const aside = (head, body, ft) => `<aside aria-label="학생 추가 보조창 견본" style="width:${asideW}px;height:860px;box-sizing:border-box;display:flex;flex-direction:column;background:#FFFFFF;border:1px solid ${LBD}"><div style="padding:20px 24px 0;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0">${head}</div>${xBtn(false)}</div><div style="height:1px;background:${LBD}"></div></div><div style="flex:1;min-height:0;overflow:hidden;padding:20px 24px;display:flex;flex-direction:column;gap:16px">${body}</div>${ft}</aside>`;
const hName = (v, mode) => {
  const line = mode === "typing" || mode === "empty" ? `2px solid ${A}` : `1px solid ${LBD}`;
  const t = v ? `<span style="color:${INK}">${v}</span>` : `<span style="display:inline-block;width:1.5px;height:22px;background:${INK};vertical-align:middle"></span><span style="color:${PH}">새 학생</span>`;
  return `<div style="height:32px;box-sizing:border-box;font-size:20px;font-weight:700;line-height:30px;border-bottom:${line}">${t}</div><div style="font-size:13px;color:${G}">학생 · 새 학생 · 저장 전</div>`;
};
const HINT = "#A3A099", HOVER = "#F4F3F0";
// 속성 줄(앱 stu 새 학생 · C-P27 irow): 라벨 98px + 값 / 비어 있음 / 고치는 칸 36px
const inp = (v, o = {}) => `<span style="height:36px;box-sizing:border-box;border:1px solid ${o.err ? ERR : A};${o.err ? "" : `box-shadow:0 0 0 3px ${RING};`}border-radius:6px;padding:0 10px;display:flex;align-items:center;font-size:14px;background:#FFFFFF;color:${INK};min-width:0">${v}${o.caret ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : ""}</span>`;
const prow = (k, v, o = {}) => `<div style="display:flex;align-items:flex-start;gap:12px;min-height:30px;padding:5px 6px;margin:0 -6px;border-radius:6px;font-size:14px;line-height:1.5"><span style="width:98px;flex:none;color:${G};font-size:13px;padding-top:${o.edit ? "10px" : "0"}">${k}</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">${o.node ? o.node : `<span style="color:${v ? INK : HINT}">${v || "비어 있음"}</span>`}${o.err ? errLine(o.err) : ""}</div></div>`;
const fRows = (list) => `<div style="display:flex;flex-direction:column">${list.join("")}</div>`;
const W = 330;
const fsA = [
  band(BG, "⟦값:회색-8|글자⟧", "info", "이름만 적고 [저장]을 누르면 추가됩니다. 나머지는 나중에 채워도 됩니다."),
  fRows([prow("학교", ""), prow("학년", ""), prow("성별", ""), prow("생년월일", ""), prow("상태", "", { node: roState() }), prow("학생 연락처", "")]),
].join("");
const fsB = [
  band(INFOB, INFO, "info", "같은 이름 학생이 1명 있습니다.", sameRow("김", "김서연", "서현중 · 중2", OK, "재원") + `<div style="display:flex;gap:6px;justify-content:flex-end">${textBtn("다른 학생입니다", G)}${smallBtn("그 학생 열기")}</div>`),
  fRows([prow("학교", "서현중"), prow("학년", "중2"), prow("성별", "", { node: chips([chip("여학생", "rest"), chip("남학생", "hover")]) }), prow("생년월일", "", { edit: 1, err: "없는 날짜입니다. 2월은 29일까지입니다.", node: inp("2012.02.30", { err: 1 }) }), prow("상태", "", { node: roState() }), prow("학생 연락처", "", { edit: 1, node: inp("010-0000-00", { caret: 1 }) })]),
].join("");
const fsC = [
  fRows([prow("학교", "서현중"), prow("학년", "중2"), prow("성별", "여학생"), prow("생년월일", "2012.03.14 · 만 14세"), prow("상태", "", { node: roState() }), prow("학생 연락처", "010-0000-0012"), prow("보호자 · 어머니", "010-0000-0013 · 우선")]),
].join("");
const c12 = card("12", "조립 견본 — 학생 추가 보조창", "학생 > 학생 > \"+ 학생 추가\". 위 01~11 부품을 그대로 쌓은 모양.", "머리(이름) → 안내 띠 → 속성 줄(처음엔 \"비어 있음\", 눌러서 고침 · 상태는 읽기 전용) → 아래 [취소] [임시 저장] [저장] 줄 (앱 db83e3b·d517964·C-P27 07에 맞춤, 261208 · 점검 B18·B20).",
  `<div style="margin-top:4px;background:${BG};border-radius:12px;padding:20px;display:flex;gap:32px;align-items:flex-start">${[
    st("1) 막 열림", aside(hName("", "empty"), fsA, sfoot("info", G, "저장 전 · 이름을 적으세요"))),
    st("2) 입력 중 — 같은 이름 안내 · 날짜 오류 · 연락처 입력 중", aside(hName("김서연", "rest"), fsB, sfoot("info", "#C9721A", `<span style="color:#C9721A">저장 전</span>`))),
    st("3) 다 채움 — [저장]만 누르면 끝", aside(hName("김하늘", "rest"), fsC, sfoot("info", "#C9721A", `<span style="color:#C9721A">저장 전</span>`))),
  ].join("")}</div>`, true);


const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P14", no: ["13", "14"], title: "학생 추가 보조창 칸 — 앱 stu-block.js nwFields",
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
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P14 · 학생 추가 부품 — 이름 · 칩 · 연락처 · 생년월일 · 저장</span><span style="font-size:14px;color:${G};line-height:1.7">학생 > 학생 > "+ 학생 추가"의 오른쪽 보조창과 표의 새 줄에 쓰는 부품. 입력 기본 모양은 C-P04a(FormParts), 보조창 틀은 C-P03b, 표 규칙은 C-P04(TableParts), 토스트·연결 끊김은 C-P13. 팝오버·메뉴는 z-index 100, 전체 덮개는 200. 예시 데이터만 씁니다.</span></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px;align-items:start">
${[c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11].join("\n")}
${c12}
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
fs.writeFileSync(process.argv[2], out);
console.log("written", out.length);
