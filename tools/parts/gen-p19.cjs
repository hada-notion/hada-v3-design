// node gen-p19.cjs <out> [height] — C-P19 날짜 고르기 팝오버 (공용 — C-P14 06 생년월일 달력에서 뗌)
const L = require("./parts-lib.cjs");
const { K } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ic, card, ul, well, st, note, errLine, box, chip, chips, smallBtn, textBtn, page } = L;
const BLUE = "⟦값:파랑-7.2|글자⟧", RED = "⟦값:빨강-7|글자⟧", HOV = "#F1F4FB", TODAY = "#E8EDF8", BAND = "⟦값:파랑-1|글자⟧";
const HOL = { "2026-12-25": "성탄절" };
const TODAY_KEY = "2026-12-08"; // 예시 기준일
const key = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

// 팝오버 껍데기 — z-index 100, 폭 252, 모서리 10, 그림자 + 1px 테두리
const shell = (inner, w = 252, extra = "") => `<div role="dialog" aria-label="날짜 고르기" style="position:relative;z-index:100;width:${w}px;box-sizing:border-box;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px ${LBD};padding:10px;${extra}">${inner}</div>`;
const navBtn = (d, dim) => `<span style="width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:${dim ? PH : G}">${ic(d, 16)}</span>`;
const head = (label, open) => `<div style="display:flex;align-items:center;gap:4px;margin-bottom:6px"><span style="flex:1;display:flex;align-items:center;gap:4px;font-size:14px;font-weight:700;padding:4px 6px;border-radius:6px;${open ? `background:${SEL};color:${A}` : ""}">${label}<span style="font-size:10px;color:${open ? A : G}">${open ? "▴" : "▾"}</span></span>${navBtn("left")}${navBtn("right")}</div>`;
const foot = (left = "오늘", right = "초기화") => `<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;padding-top:6px;border-top:1px solid ${LN}">${textBtn(left)}${right ? textBtn(right, G) : ""}</div>`;

// 한 달 격자. o: sel(일), range [a,b](일), hover(일), off(일=>bool), focus(일), other(앞뒤 달 날짜 보이기)
const grid = (y, m, o = {}) => {
  let cells = DAYS.map((d, i) => `<span style="height:24px;display:flex;align-items:center;justify-content:center;font-size:11px;color:${i === 0 ? RED : i === 6 ? BLUE : G}">${d}</span>`).join("");
  const lead = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), prevN = new Date(y, m, 0).getDate();
  const total = Math.ceil((lead + n) / 7) * 7;
  for (let i = 0; i < total; i++) {
    const d = i - lead + 1, dow = i % 7;
    if (d < 1 || d > n) {
      const od = d < 1 ? prevN + d : d - n;
      cells += o.other === false ? "<span></span>" : `<span style="height:30px;display:flex;align-items:center;justify-content:center;font-size:13px;color:${PH}">${od}</span>`;
      continue;
    }
    const k = key(y, m, d), hol = HOL[k], isToday = k === TODAY_KEY;
    const r = o.range, inR = r && d > r[0] && d < (r[1] || o.hover || 0), isEnd = r && (d === r[0] || d === r[1]);
    const preview = r && !r[1] && o.hover && d > r[0] && d <= o.hover;
    const on = d === o.sel || isEnd, off = o.off && o.off(d, dow), foc = d === o.focus, hv = d === o.hover && !on;
    let bg = "transparent", ink = dow === 0 || hol ? RED : dow === 6 ? BLUE : INK, fw = 400, deco = "", bd = "";
    if (isToday) { bg = TODAY; fw = 700; ink = A; }
    if (inR) bg = BAND;
    if (preview) bg = HOV;
    if (preview && d === o.hover) bd = `border:1.5px dashed ${A};border-radius:6px;`;
    if (hv && !preview) bg = HOV;
    if (o.band && d > o.band[0] && d < o.band[1]) bg = BAND;
    if (d === o.mark) { bd += `box-shadow:0 0 0 1.5px ${A} inset;`; ink = A; fw = 700; }
    if (on) { bg = A; ink = "#FFFFFF"; fw = 700; }
    if (off) { ink = PH; bg = "transparent"; deco = "text-decoration:line-through;text-decoration-color:#CFCCC5;"; }
    if (foc) bd += `box-shadow:0 0 0 2px ${A} inset;`;
    const radius = r && (inR || preview) ? "0" : "6px";
    cells += `<span title="${hol || ""}" style="height:30px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:${radius};font-size:13px;line-height:1;background:${bg};color:${ink};font-weight:${fw};${deco}${bd}">${d}${hol ? `<span style="width:4px;height:4px;border-radius:50%;background:${on ? "#FFFFFF" : RED};margin-top:2px"></span>` : ""}</span>`;
  }
  return `<div style="display:grid;grid-template-columns:repeat(7,1fr);row-gap:2px">${cells}</div>`;
};
const cal = (y, m, o = {}) => shell(head(o.label || `${y}년 ${m + 1}월`) + grid(y, m, o) + (o.foot === false ? "" : foot(o.footL, o.footR)) + (o.after || ""), o.w);

// 연도 · 월 목록
const yearList = (from, to, sel, cur) => {
  let c = "";
  for (let y = from; y <= to; y++) {
    const on = y === sel, now = y === cur;
    c += `<span style="height:32px;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:13px;${on ? `background:${A};color:#FFFFFF;font-weight:700` : now ? `background:${TODAY};color:${A};font-weight:700` : `color:${INK}`}">${y}</span>`;
  }
  return shell(head(`${sel}년`, true) + `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-height:200px;overflow:hidden;position:relative">${c}<span style="position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(rgba(255,255,255,0),#FFFFFF)"></span></div>`);
};
const monthList = (y, sel, cur) => shell(head(`${y}년`, true) + `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">${Array.from({ length: 12 }, (_, i) => { const on = i === sel, now = i === cur; return `<span style="height:40px;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:13px;${on ? `background:${A};color:#FFFFFF;font-weight:700` : now ? `background:${TODAY};color:${A};font-weight:700` : `color:${INK}`}">${i + 1}월</span>`; }).join("")}</div>`);

const calIc = `<span style="color:${G};display:flex">${ic("cal", 18)}</span>`;
const calIcOn = `<span style="color:${A};display:flex">${ic("cal", 18)}</span>`;
const col = (inner, gap = 4) => `<div style="display:flex;flex-direction:column;gap:${gap}px">${inner}</div>`;
const tbl = (hd, rows, ws) => `<div style="background:#FFFFFF;border:1px solid ${LBD};border-radius:10px;overflow:hidden;display:inline-flex;flex-direction:column"><div style="display:flex;background:${BG}">${hd.map((h, i) => `<div style="width:${ws[i]}px;box-sizing:border-box;padding:8px 12px;font-size:12px;font-weight:500;color:${G}">${h}</div>`).join("")}</div>${rows.map((r) => `<div style="display:flex;align-items:center;border-top:1px solid ${LN}">${r.map((c, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:9px 12px;font-size:13px;line-height:1.5">${c}</div>`).join("")}</div>`).join("")}</div>`;

// 01 생김새
const cell = (t, s) => `<span style="width:30px;height:30px;box-sizing:border-box;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;border-radius:6px;font-size:13px;line-height:1;${s}">${t}</span>`;
const variants = [
  ["기본", cell("9", `color:${INK}`)],
  ["마우스 올림", cell("9", `color:${INK};background:${HOV}`)],
  ["오늘", cell("8", `color:${A};font-weight:700;background:${TODAY}`)],
  ["고른 날", cell("14", `color:#FFFFFF;font-weight:700;background:${A}`)],
  ["오늘 = 고른 날", cell("8", `color:#FFFFFF;font-weight:700;background:${A}`)],
  ["키보드 포커스", cell("10", `color:${INK};box-shadow:0 0 0 2px ${A} inset`)],
  ["토요일", cell("12", `color:${BLUE}`)],
  ["일요일", cell("13", `color:${RED}`)],
  ["공휴일", cell(`25<span style="width:4px;height:4px;border-radius:50%;background:${RED};margin-top:2px"></span>`, `color:${RED}`)],
  ["다른 달", cell("1", `color:${PH}`)],
  ["고를 수 없음", cell("20", `color:${PH};text-decoration:line-through;text-decoration-color:#CFCCC5`)],
];
const c01 = card("01", "날짜 고르기 팝오버 — 생김새와 날짜 칸", "날짜를 받는 모든 칸(생년월일·수강 시작일·상담일·보강 날짜·휴원 기간 등)과 화면 머리의 날짜 이동. C-P14 06 생년월일 달력을 공용으로 뗀 것.", "폭 252px · 안쪽 10px · 모서리 10px · 그림자 + 1px 테두리 · z-index 100. 머리(연월 ▾ · ← →) · 요일 줄 · 날짜 칸 30px · 아래 줄(오늘 · 초기화).",
  well([
    st("기본 — 12월, 오늘 8일, 고른 날 14일", cal(2026, 11, { sel: 14 })),
    st("날짜 칸 변형 11가지", `<div style="display:grid;grid-template-columns:repeat(4,30px 110px);gap:10px 10px;align-items:center;background:#FFFFFF;border:1px solid ${LBD};border-radius:10px;padding:12px 14px">${variants.map(([n, c]) => `${c}<span style="font-size:12px;color:⟦값:회색-8⟧;align-self:center">${n}</span>`).join("")}</div>`),
  ].join("")) + ul([
    "캘린더 부품(CalParts) 날짜 칸 규칙을 작게 줄인 것: 오늘 = 옅은 바탕 #E8EDF8 + 파랑 굵은 글자, 토 파랑 ⟦값:파랑-7.2⟧, 일·공휴일 빨강 ⟦값:빨강-7⟧(공휴일은 아래 4px 점 + 마우스 올리면 이름).",
    "고른 날 = 파랑 채움 흰 글자 하나뿐(번지는 빛 없음). 고를 수 없는 날 = 회색 + 가는 줄, 눌러도 반응 없음.",
    "앞뒤 달 날짜는 회색으로 보이고 누르면 그 달로 넘어가며 고릅니다. 줄 수는 그 달에 맞춰 5-6줄(높이가 바뀌어도 팝오버 위 끝은 고정).",
    "한 주 시작은 전체 설정을 따릅니다(기본 일요일, CalParts와 같음).",
  ]), true);

// 02 열고 닫기 · 자리
const anchorDown = col(box("2026.12.14", "focus", { w: 252, right: calIcOn }) + cal(2026, 11, { sel: 14, foot: false }), 4);
const anchorUp = col(cal(2026, 11, { sel: 14, foot: false }) + box("2026.12.14", "focus", { w: 252, right: calIcOn }), 4);
const c02 = card("02", "열고 닫기 · 놓이는 자리", "날짜 입력칸 · 날짜 이동 단추 아래.", "입력칸을 누르면(포커스) 바로 열림 — 달력 아이콘·날짜 이동 단추로도 열림(대표 261208). 칸 바로 아래 4px, 왼쪽 끝 맞춤. 아래가 모자라면 위로, 오른쪽이 모자라면 오른쪽 끝 맞춤.",
  well([
    st("아래로 (기본)", anchorDown),
    st("위로 (아래 공간 모자람)", anchorUp),
  ].join("")) + ul([
    "열려 있는 동안 입력칸·달력을 눌러도 닫히지 않음(입력칸에 숫자를 치는 중에도 그대로). 닫힘: 날짜를 고름 · 그 밖을 누름 · " + K("Enter") + " · " + K("Esc") + " · 칸에서 " + K("Tab") + "으로 떠남(일정 칸은 첫 " + K("Tab") + "이 시각 넣기 — 09). 닫혀도 커서는 입력칸에 남습니다(" + K("Esc") + "면 고르기 전 값 그대로).",
    "열려 있는 동안 아이콘이 파랑, 입력칸은 포커스 링. 입력칸에 글자를 치면 달력이 그 날짜로 따라 움직입니다(2026.12 → 12월로).",
    "보조창 안에서 열어도 z-index 100 — 보조창(그 아래 층) 위로 뜨고 보조창 밖까지 나와도 잘리지 않습니다. 전체 덮개(200)보다는 아래.",
    "한 화면에 팝오버는 하나만. 다른 팝오버가 열리면 먼저 것은 닫힘.",
  ]));

// 03 연도 · 월 고르기
const c03 = card("03", "연도 · 월 고르기", "머리 \"2026년 12월 ▾\"를 누를 때. 생년월일은 연도 목록부터 열림.", "머리 누름 → 연도 목록(4열, 올해 옅은 바탕) → 연도 누름 → 월 목록(3×4) → 월 누름 → 날짜. 다시 머리를 누르면 날짜로 돌아감.",
  well([
    st("연도 목록", yearList(2008, 2027, 2012, 2026)),
    st("월 목록", monthList(2012, 2, 11)),
    st("날짜 (생년월일)", cal(2012, 2, { sel: 14, label: "2012년 3월", footL: "", footR: "초기화" })),
  ].join("")) + ul([
    "생년월일처럼 몇 해 전 날짜는 연도부터, 그 밖(수강 시작일·상담일·보강 날짜)은 날짜부터 엽니다 — 칸마다 \"시작 보기\"만 다르고 부품은 하나.",
    "연도 목록은 고른 해(없으면 올해)가 가운데 오게 스크롤. 위아래 끝은 흐리게 잘림 표시.",
    "생년월일은 오늘 뒤 날짜를 고를 수 없고 \"오늘\" 단추가 없습니다(아래 줄은 삭제만).",
  ]));

// 04 기간 고르기
// 기간 = 시작일 칸 + 종료일 칸, 따로따로. 한 칸 = 01 한 날짜 팝오버 그대로
const DW = 154; // (보조창 안쪽 332 - 대시 자리 24) / 2
const dIn = (lab, v, mode, err) => `<div style="display:flex;flex-direction:column;gap:6px;width:${DW}px">${L.label(lab)}${box(v, mode, { w: DW, ph: "날짜 없음", right: mode === "focus" ? calIcOn : calIc })}${err ? errLine(err) : ""}</div>`;
const dash = `<span style="width:24px;flex:none;align-self:flex-start;margin-top:30px;text-align:center;color:${G};font-size:14px">-</span>`;
const pair = (a, b, ma = "rest", mb = "rest", errA, errB) => `<div style="display:flex;align-items:flex-start">${dIn("시작일", a, ma, errA)}${dash}${dIn("종료일", b, mb, errB)}</div>`;
// 시작일 칸이 열림: 시작 = 채움, 종료 = 테두리 표시, 종료 뒤는 고를 수 없음
const popFor = (which, s, e, focus) => {
  const o = which === "s" ? { sel: s, mark: e, band: s && e ? [s, e] : null, off: e ? (d) => d > e : null } : { sel: e, mark: s, band: s && e ? [s, e] : null, off: s ? (d) => d < s : null };
  o.focus = focus; o.footR = "초기화";
  return cal(2026, 11, o);
};
const openPair = (which, s, e) => col(pair(s ? `2026.12.${String(s).padStart(2, "0")}` : "", e ? `2026.12.${String(e).padStart(2, "0")}` : "", which === "s" ? "focus" : "rest", which === "e" ? "focus" : "rest") + `<div style="padding-left:${which === "s" ? 0 : DW + 24}px">${popFor(which, s, e)}</div>`, 4);
const c04 = card("04", "기간 — 시작일 칸 · 종료일 칸 따로", "수강료 기간 · 휴원 기간 · 리포트 기간 · 수강 시작/종료 · 출결 기록·지난 기록 거르기.", "기간은 한 칸이 아니라 <b>[시작일] - [종료일] 두 칸</b>. 칸마다 01 한 날짜 팝오버를 따로 엶. 어느 칸이든 비어 있어도 됨(시작일만 · 종료일만). 두 칸은 보조창 폭(안쪽 332)에 한 줄로, 칸 사이는 대시(-). 표에서는 시작일 열 · 종료일 열 따로.",
  well([
    st("둘 다 빔", pair("", "")),
    st("시작일만", pair("2026.12.07", "")),
    st("종료일만", pair("", "2026.12.18")),
    st("둘 다", pair("2026.12.07", "2026.12.18")),
    st("시작일 칸 열림 — 종료일은 테두리, 그 뒤는 고를 수 없음", openPair("s", 7, 18)),
    st("종료일 칸 열림 — 시작일은 테두리, 그 앞은 고를 수 없음", openPair("e", 7, 18)),
    st("종료일만 있을 때 시작일 칸 열림", openPair("s", 0, 18)),
    st("직접 입력이 순서와 어긋남", pair("2026.12.20", "2026.12.18", "err", "rest", "종료일(12.18)보다 뒤입니다.")),
    st("표 — 시작일 열 · 종료일 열", tbl(["이름", "시작일", "종료일"], [["겨울 방학", "2026.12.24", "2027.01.04"], ["수학 A반 수강", "2026.03.02", `<span style="color:${PH}">-</span>`], ["예시 휴원", `<span style="color:${PH}">-</span>`, "2026.12.31"]], [150, 110, 110])),
  ].join("")) + ul([
    "왜 두 칸인가: 시작일만 있거나 종료일만 있는 기간이 있어서, 날짜 하나만 빠르게 적었을 때 그게 시작인지 끝인지 바로 보여야 함(261208 대표). 칸 이름(시작일·종료일)이 늘 보임.",
    "고르면 바로 그 칸에 들어감(\"적용\" 단추 없음). 다른 칸 날짜는 달력에 파랑 테두리로 보이고, 두 날짜 사이는 옅은 파랑 띠(⟦값:파랑-1⟧).",
    "시작일 칸에서는 종료일 뒤, 종료일 칸에서는 시작일 앞을 고를 수 없음(01 \"고를 수 없음\"). 직접 쳐서 어긋나면 바꿔 넣지 않고 칸 아래 오류 줄.",
    "빈 칸은 \"날짜 없음\"(회색). 표의 빈 칸은 회색 대시(-). 빠른 고르기 칩은 쓰지 않음(261208 대표).",
  ]), true);

// 05 화면 머리 날짜 이동
const dateNav = (label, open, w) => `<div style="display:inline-flex;align-items:center;gap:6px">${smallBtn("오늘")}<span style="width:32px;height:32px;box-sizing:border-box;border:1px solid ${BD};border-radius:6px;display:flex;align-items:center;justify-content:center;color:${G}">${ic("left", 16)}</span><span style="width:32px;height:32px;box-sizing:border-box;border:1px solid ${BD};border-radius:6px;display:flex;align-items:center;justify-content:center;color:${G}">${ic("right", 16)}</span><span style="height:32px;padding:0 8px;border-radius:6px;display:inline-flex;align-items:center;gap:4px;font-size:16px;font-weight:700;${open ? `background:${SEL};color:${A}` : `color:${INK}`};white-space:nowrap">${label}<span style="font-size:10px">${open ? "▴" : "▾"}</span></span></div>`;
// 주 보기: 고른 주 줄 전체 띠
const weekCal = () => shell(head("2026년 12월") + grid(2026, 11, { range: [6, 12], hover: 0 }) + foot("이번 주", ""));
const c05 = card("05", "화면 머리의 날짜 이동", "출결(수업 > 출결·보강) · 일정 · 근무 시간표 등 날짜로 넘겨 보는 화면의 머리.", "[오늘] [←] [→] \"12월 8일 (화) ▾\". ← → 는 보기 단위(하루·주·달)만큼 이동, 날짜 글자를 누르면 01 팝오버. 오늘을 보고 있으면 [오늘]은 흐리게.",
  well([
    st("하루 보기 — 닫힘", dateNav("12월 8일 (화)", false)),
    st("하루 보기 — 열림", col(dateNav("12월 8일 (화)", true) + `<div style="padding-left:84px">${cal(2026, 11, { sel: 8 })}</div>`, 4)),
    st("주 보기 — 주 줄 전체를 고름", col(dateNav("12월 6일 - 12일", true) + `<div style="padding-left:84px">${weekCal()}</div>`, 4)),
  ].join("")) + ul([
    "팝오버는 날짜 글자 아래 왼쪽 맞춤. 주 보기에서는 마우스를 올린 주 줄 전체가 옅은 띠, 누르면 그 주로(주 줄 전체를 옅은 파랑 띠로).",
    "달 보기에서는 03 월 목록으로 바로 엽니다.",
    "단축키: T 오늘, ← → 이동(입력칸에 커서가 없을 때만). 머리 글자는 16px·700, 단추는 32px(C-P17 부품 테두리 #CFCCC5).",
  ]), true);

// 06 입력칸과 함께
const c06 = card("06", "입력칸 짝 · 오류", "날짜 입력칸 전부(모양 기본은 C-P04a FormParts 44px).", "직접 입력이 먼저, 달력은 보조. 숫자만 쳐도 점 자동(20261214 → 2026.12.14). 오류는 칸을 떠날 때 알림.",
  well([
    st("비어 있음", box("", "rest", { ph: "예: 2026.12.14", right: calIc })),
    st("입력 중 (점 자동)", box("2026.12", "focus", { right: calIcOn })),
    st("채움 · 요일 함께", box("2026.12.14", "rest", { right: `<span style="font-size:12px;color:${G};white-space:nowrap">월</span>${calIc}` })),
    st("없는 날짜", col(box("2026.02.30", "err", { right: calIc }) + errLine("없는 날짜입니다. 2월은 28일까지입니다."), 6)),
    st("고를 수 없는 범위", col(box("2026.12.03", "err", { right: calIc }) + errLine("시작일(12.07)보다 앞입니다."), 6)),
    st("잠김 (고칠 수 없음)", box("2026.12.07", "lock", { right: `<span style="color:${PH};display:flex">${ic("cal", 18)}</span>` })),
  ].join("")) + ul([
    "칸 안 오른쪽 보조 글자(12px 회색): 생년월일 = 만 나이, 그 밖 = 요일. 하나만.",
    "고를 수 없는 범위는 팝오버에서도 같은 날이 01 \"고를 수 없음\" 모양 — 입력과 달력이 같은 규칙.",
    "\"오늘\"·\"내일\"·\"12/14\"처럼 쳐도 받습니다(올해로 채움). 받지 못하는 글자는 그대로 두고 오류 줄.",
  ]));

// 07 키보드
const kbd = K; // kbd.cjs 꼴(E1·E2, 점검 261208): 20x20 · 0 5 · 둥글기 4 · #D3D1CA · 11/500
const c07 = card("07", "키보드 · 읽기 프로그램", "팝오버가 열려 있을 때.", "열리면 고른 날(없으면 오늘)에 포커스 링. 방향키로 움직이고 " + K("Enter") + "로 고름. 화면 읽기는 \"2026년 12월 14일 월요일, 고름\" 꼴.",
  well(tbl(["키", "하는 일"], [
    [`${kbd("←")} ${kbd("→")}`, "하루 앞뒤"],
    [`${kbd("↑")} ${kbd("↓")}`, "한 주 앞뒤"],
    [`${kbd("PgUp")} ${kbd("PgDn")}`, "한 달 앞뒤 (Shift = 한 해)"],
    [`${kbd("Home")} ${kbd("End")}`, "그 주 처음 · 끝"],
    [`${kbd("Enter")} ${kbd("Space")}`, "포커스 날 고름 → 닫힘(기간은 시작·끝 차례)"],
    [`${kbd("Esc")}`, "닫고 입력칸으로, 값은 그대로"],
    [`${kbd("T")}`, "오늘로"],
    [`${kbd("Tab")}`, "날짜 입력창 안에서는 시작일 → 시각 → 종료일 → 종료 시각 순서(09)"],
  ], [150, 360])) + ul([
    "포커스 링 = 칸 안쪽 2px 파랑(고른 날 채움과 겹쳐도 보임). 고를 수 없는 날은 방향키로 건너뜁니다.",
    "role=dialog · 날짜 칸 role=gridcell, aria-selected·aria-disabled. 공휴일 이름은 읽기 글에 함께.",
  ]));

// 08 쓰는 곳
const c08 = card("08", "쓰는 곳 · 칸마다 다른 것", "앱 화면을 만들 때 이 표대로 고름. 부품은 하나, 칸마다 다른 건 아래 넷뿐.", "고를 것 = 한 날짜 / 기간(칸 둘) · 시작 보기 = 날짜 / 연도 / 월 · 고를 수 없는 날 · 아래 줄(오늘 · 초기화 · 적용).",
  well(tbl(["쓰는 곳", "고를 것", "시작 보기", "고를 수 없는 날", "아래 줄"], [
    ["학생 생년월일 (C-P14 06)", "한 날짜", "연도", "오늘 뒤", "초기화"],
    ["수강 시작일 · 수강 종료일", "한 날짜", "날짜", "없음", "오늘 · 초기화"],
    ["상담일 · 상담 예약", "한 날짜", "날짜", "없음", "오늘 · 초기화"],
    ["보강 날짜 (출결 보강 배정)", "한 날짜", "날짜", "오늘 앞", "오늘"],
    ["수업 일정 옮기기(이번 주만)", "한 날짜", "날짜", "그 주 밖", "오늘"],
    ["휴원 · 방학 기간", "시작일 · 종료일 칸 둘", "날짜", "다른 칸 날짜 너머", "오늘 · 초기화"],
    ["수강료 · 리포트 기간", "시작일 · 종료일 칸 둘", "날짜", "다른 칸 날짜 너머", "오늘 · 초기화"],
    ["일정 · 할 일 (09)", "날짜 입력창: 날짜 · 끝 날 · 시작 · 끝 시각", "날짜", "없음", "오늘 · 초기화"],
    ["출결 · 일정 머리 날짜 이동 (05)", "한 날짜 / 주", "보기 단위", "없음", "오늘 / 이번 주"],
  ], [240, 120, 110, 130, 140])) + ul([
    "<b>261208 대표 결정</b> ① 기간은 [시작일] - [종료일] 독립된 두 칸(표는 두 열) — 시작일만·종료일만 있는 기간이 있어, 날짜 하나만 적어도 어느 쪽인지 바로 보이게. 빠른 고르기 칩 없음. ② 화면 머리 주 보기는 주 줄 전체를 고름. ③ 기간 글자는 물결(~) 대신 대시(-): \"12월 6일 - 12일\".",
    "앱에는 이미 학생 추가 생년월일 달력(층 100, 연도 목록, 바깥 누름 닫힘)이 있음 — 이 시트대로 공용 하나로 바꿔 다른 칸에 그대로 씀.",
  ]), true);

// 09 날짜 입력창 <hada-range> — 앱이 쓰는 공용 입력창 (261213: 옛 Tab=시각·Shift=기간 방식을 대체)
const kb = K;
const c09 = card("09", "날짜 입력창 (hada-range) — 앱 표 칸 · 보조창 · 새 줄 폼 공통", "날짜 · 시각 · 기간을 받는 모든 칸이 쓰는 입력창 하나. 앱 코드 tools/range/hada-range.js, 시험 페이지 docs/range/.", "입력 모드 ⇄ 선택 모드. 치는 동안은 입력 모드(아래에 달력 보조창), Enter로 입력을 마치면 선택 모드. 옛 \"Tab으로 시각 마디 · Shift로 기간\" 방식은 쓰지 않음(대표 261213).",
  well(tbl(["모양", "속성", "쓰는 곳"], [
    ["날짜 · 끝 날 · 시작 · 끝 시각 (네 칸)", "기본", "일정 · 근무일정 · 수강 시간 기간(시각이 필요한 기간)"],
    ["한 줄(날짜 한 칸 + 선택 시각 칸)", `single`, "생년월일 · 문의 일시 · 상담 일시 · 결제일 등 짝이 필요 없는 날짜"],
    ["날짜만(시각 칸 없음)", `notime`, "수강 기간 · 휴원 기간 · 보고서 기간"],
    ["라벨 없는 한 줄", `nolabel boxed`, "표 칸 편집기 · 보조창 속성 줄 · 새 줄 폼(칸 안에 꼭 맞게)"],
  ], [250, 150, 330])) + well(tbl(["키", "하는 일"], [
    [`${kb("Enter")}`, "입력 완료 → 선택 모드. 날짜에서 Enter = 같은 묶음의 시각으로(시각은 시 → 분 차례). 빈 날짜 Enter = 시작일은 오늘 · 종료일은 시작일, 빈 시각 Enter = 지금 시각"],
    [`${kb("Esc")}`, "선택 모드로(보조창 닫힘). 선택 모드에서 Esc = 입력창을 떠남. 값 저장 없이 취소는 표 칸 편집에서 Esc"],
    [`${kb("Tab")}`, "시작일 → 시작 시각 → 종료일 → 종료 시각 → 다음 항목. 일반 입력창처럼"],
    [`${kb("↑")} ${kb("↓")} ${kb("←")} ${kb("→")}`, "선택 모드에서 시작 ⇄ 종료, 날짜 ⇄ 시각 칸 이동"],
    [`${kb("Delete")}`, "선택한 칸 비움"],
    [`${kb("Shift")} <span style=\"font-size:11px;color:#A3A099\">+</span> ${kb("Enter")}`, "한 칸만 뒤집어 고침(시작 ⇄ 종료)"],
  ], [150, 580])) + ul([
    "시각은 5분 단위로 맞춤: 10:32를 치면 10:30. 숫자 네 자리만 쳐도 됨(1500 → 15:00).",
    "시각 둘 다 비움 = 종일, 시작 시각만 = 한 시각짜리(띠 + '16:00 제목'), 끝 시각만 = 종료 글(CalParts 일정 표시 규칙).",
    "종일로 두면 시각 칸은 비어 있음. 날짜를 치면 종료 날은 시작과 같은 날로 자동 채움(고칠 수 있음).",
    "보조창(달력)은 칸 아래에 뜨고, 화면 아래가 모자라면 위로 뒤집힘. 옆으로 잘리지 않게 안쪽으로 밀어 넣음(보조창 오른쪽 끝에서도 보임).",
    "범위 밖(종료가 시작보다 앞) 오류는 06 줄 오류와 같은 규칙. 이 입력창의 키는 칸 이동 키(표 키)로 새지 않음.",
    "표 칸 · 보조창 · 새 줄 폼은 모두 같은 입력창 — 한 곳에서 고치면 모두 바뀜(같은 정체성 · 모든 입구). 시간표 매트릭스의 시각만 입력(15분 칸)은 캘린더 몫으로 따로.",
  ]), true);

// 10 월 선택기 <hada-month> — 달만 고르는 칸 (날짜 결정 5번, 대표 261213)
const c10 = card("10", "월 선택기 (hada-month) — 달만 고르는 칸", "청구 달 · 안내 달 · 통신문 달처럼 일이 필요 없는 칸. 코드 tools/range/hada-month.js, 시험 페이지 docs/range/month.html.", "날짜 입력창과 같은 틀(36px 칸, 파랑 포커스 링, 아래 보조창 232px). 값은 \"YYYY-MM\", 일은 없음.",
  well(tbl(["모양", "하는 일"], [
    ["입력칸 \"2026.12\"", "숫자만 쳐도 점 자동(202612 → 2026.12). 13월 같은 없는 달은 받지 않음"],
    ["보조창 머리 \"2026년\" ‹ ›", "한 해 앞뒤. 12개 달을 3열로 보여 주고 고른 달은 파랑 채움, 이번 달은 옅은 파랑 바탕"],
    ["아래 줄 [이번 달] [초기화]", "누르면 고르고 닫힘"],
  ], [250, 480])) + well(tbl(["키", "하는 일"], [
    [`${kb("Enter")}`, "입력 완료(보조창 닫힘)"],
    [`${kb("Esc")}`, "취소 — 값을 원래대로"],
    [`${kb("↑")} ${kb("↓")}`, "한 달 앞뒤"],
    [`${kb("PgUp")} ${kb("PgDn")}`, "한 해 앞뒤"],
    [`${kb("T")}`, "빈 칸에서 이번 달"],
    [`${kb("Backspace")}`, "빈 입력에서 값 지움"],
  ], [150, 580])) + ul([
    "쓰는 곳: 달 하나를 고르는 칸(청구 달 · 안내 달 · 통신문 달). 시작 달~끝 달 짝(수강료 기간 등)은 칸 둘로 두거나 기간 칸 하나로 묶음 — 짝 선언이 정해지면 반영.",
    "표 칸 · 보조창에 붙이는 일은 월 단위 칸이 서버에 연결될 때(결정 5, 261213). 지금은 부품과 시험 페이지까지.",
    "화면 아래가 모자라면 위로 뒤집히고, 옆이 잘리면 안쪽으로 밀어 넣음(날짜 입력창과 같음). 이벤트 month-change · month-done(enter · cancel · blur).",
  ]), true);

// ── 01~03 = 앱에서 그대로 뜬 조각(tools/parts/p19/p19-*.html, 대표 261214 "실제 화면 그대로"): 학생(재원생) 보조창 · 표 칸의 날짜 입력창 <hada-range> + 달력. 뜨는 법 = tools/parts/p19-capture.cjs. 옛 손그림 01~03(연도 · 월 목록이 있는 팝오버)은 부품 보기 '이전' 탭.
const css19 = new Map();
const S19 = (n) => {
  const h = L.fs.readFileSync(require("path").join(__dirname, "p19", "p19-" + n + ".html"), "utf8");
  return `<div class="p19" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css19.has(s2)) css19.set(s2, "q19-" + css19.size.toString(36)); return ` class="${css19.get(s2)}"`; }) + `</div>`;
};
const pair19 = (a, b) => `<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">${a}${b}</div>`;
const r01 = card("01", "날짜 입력창 + 달력 — 실제 화면", "날짜를 받는 모든 칸(학생 보조창 생년월일 · 표 칸 등). 앱 코드 tools/range/hada-range.js(<hada-range>).",
  "칸에 날짜를 치면 되고(숫자만 쳐도 점이 붙음), 칸 아래에 달력이 보조로 열림. 달력 머리는 가운데 'YYYY년 M월' + 양옆 화살표(연도 · 월 목록은 없음), 고른 날은 파란 동그라미, 앞뒤 달 날은 흐림. 달력은 화면 아래가 모자라면 위로 뒤집힘.",
  well([
    st("보조창 칸 — 누르면 입력 모드(글자 전체 골라짐)로 달력이 열림", pair19(S19("single-row"), S19("single-pop"))),
    st("표 칸 — 같은 입력창이 칸 안에 맞게", pair19(S19("cell-row"), S19("cell-pop"))),
    st("쓰는 중 — 없는 날(2월 31일)은 달력이 따라가지 않음", S19("typed-row")),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(예시 학생). 없는 날을 쳐서 Enter하면 받지 않고 원래 날짜로 돌아감.",
    "표 칸 · 보조창 · 새 줄 폼은 모두 같은 입력창 — 한 곳에서 고치면 모두 바뀜(09 · 값 표).",
  ]), true);
const r02 = card("03", "앱에 없음 — 옛 설계에 있던 것", "이 장을 앱 화면으로 바꾸며 뺀 그림.",
  "옛 손그림 설계에만 있고 지금 앱에는 없는 것. 앱이 기준이라 다시 그리지 않음(옛 장은 부품 보기 '이전' 탭).",
  well(`<div style="font-size:14px;line-height:1.8;color:#47453F">· 달력 머리의 '2026년 12월 ▾' 눌러 연도 목록 → 월 목록으로 가는 고르기(앱은 화살표로 한 달씩 · 칸에 직접 입력)<br>· 날짜 칸 옆 달력 아이콘 단추로 열기(앱은 칸을 누르면 바로 열림)<br>· 04 이후(기간 · 화면 머리 날짜 이동 · 오류 · 키 · 쓰는 곳)는 이번에 앱 화면과 줄 단위로 대조하지 않음 — 그대로 둠</div>`, true), true);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P19", no: ["09", "10"], title: "<hada-range> · <hada-month> 속성 · 값 · 사건",
  sources: ["tools/range/hada-range.js — 날짜 · 시각 · 기간 입력창 <hada-range>(날짜 팝오버 포함)", "tools/range/hada-month.js — 월 선택기 <hada-month>", "tools/menus/parts/field-lib.js — 입력칸 블록(앱 칸에 꽂는 쪽)"],
  check: [{ file: "tools/range/hada-range.js" }, { file: "tools/range/hada-month.js" }],
  note: "01~08 그림은 팝오버 모양 설명이고 받는 값은 09 · 10의 두 웹 부품이 정함. 값 이름 · 속성은 위 두 파일 머리 설명 그대로.",
  vals: [
    ["value (hada-range)", "묶음 · 글", "{ s:\"2026-12-12\", ts:\"09:00\", e:\"2026-12-13\", te:\"\" }", "s 시작 날짜 · ts 시작 시각 · e 종료 날짜 · te 종료 시각. 날짜 YYYY-MM-DD · 시각 HH:mm(5분 단위로 맞춤), 없으면 ''. 객체나 JSON 글로 읽고 씀"],
    ["labels", "글", "\"시작,종료\"", "윗줄 · 아랫줄 이름(쉼표로 잇기)"],
    ["single", "속성", "single", "한 줄 — 시작 값 하나만(생년월일 · 결제일처럼 짝이 필요 없는 날짜)"],
    ["notime", "속성", "notime", "시각 칸 없음(수강 기간 · 휴원 기간). notime=\"0\"이면 켜지 않음"],
    ["nolabel · boxed", "속성", "nolabel boxed", "줄 이름 없음 · 늘 입력 모드 틀(표 칸 편집기 · 보조창 속성 줄 · 새 줄 폼에서 칸 안에 꼭 맞게)"],
    ["autofocus · readonly", "속성", "autofocus", "열릴 때 날짜 칸에 커서 + 보드 열림 · 보기만"],
    ["range-change", "사건", "e.detail.value", "값이 바뀔 때마다. 같은 값이 doc-change 사건으로도 나감"],
    ["range-done", "사건", "e.detail.kind · part", "kind = enter(입력 완료) | cancel(Esc로 나감) | blur(밖을 누름), part = 끝낸 칸"],
    ["value (hada-month)", "글", "\"2026-12\"", "YYYY-MM, 빈 값 = ''. el.value로 읽고 씀. 일은 없음"],
    ["placeholder · autofocus · boxed · readonly", "속성", "placeholder", "hada-month 속성: 비었을 때 안내 글 · 커서 + 보드 열림 · 칸 틀에 맞춤 · 보기만"],
    ["month-change · month-done", "사건", "e.detail.value", "값이 바뀔 때 · 끝났을 때(detail.kind = enter | cancel | blur)"],
  ] });

let out19 = page("C-P19 · 날짜 고르기 팝오버", "C-P19 · 날짜 고르기 팝오버 — 한 날짜 · 연도/월 · 기간 · 날짜 이동", "날짜를 받는 모든 칸과 화면 머리 날짜 이동이 함께 쓰는 공용 팝오버(C-P14 06 생년월일 달력에서 뗌). 날짜 칸 색 규칙은 CalParts, 입력칸은 C-P04a, 선은 C-P17, 팝오버 층 z-index 100. 예시 데이터만 사용(기준일 2026.12.08).", [r01, r02, c04, c09, c10, c05, c06, c07, c08, tl].join("\n"), process.argv[3] || 3200);
const RESET19 = ":where(.p19) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
out19 = out19.replace("</style>\n</helmet>", RESET19 + "\n" + [...css19].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
L.fs.writeFileSync(process.argv[2], out19);
console.log("ok");
