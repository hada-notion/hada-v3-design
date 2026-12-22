// node gen-p19.cjs <out> [height] — C-P19 날짜 고르기 팝오버 (공용 — C-P14 06 생년월일 달력에서 뗌)
const L = require("./parts-lib.cjs");
const { K } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ic, card, ul, well, st, note, errLine, box, chip, chips, smallBtn, textBtn, page } = L;
const BLUE = "⟦값:파랑-7.2|글자⟧", RED = "⟦값:빨강-7|글자⟧", HOV = "#F1F4FB", TODAY = "⟦값:강조-연한바탕|글자⟧", BAND = "⟦값:파랑-1|글자⟧";
const HOL = { "2026-12-25": "성탄절" };
const TODAY_KEY = "2026-12-08"; // 예시 기준일
const key = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

// 팝오버 껍데기 — z-index 100, 폭 252, 모서리 10, 그림자 + 1px 테두리
const shell = (inner, w = 252, extra = "") => `<div role="dialog" aria-label="날짜 고르기" style="position:relative;z-index:⟦값:층-팝오버⟧;width:${w}px;box-sizing:border-box;background:⟦값:회색-1⟧;border-radius:10px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px ${LBD};padding:10px;${extra}">${inner}</div>`;
const navBtn = (d, dim) => `<span style="width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:${dim ? PH : G}">${ic(d, 16)}</span>`;
const head = (label, open) => `<div style="display:flex;align-items:center;gap:4px;margin-bottom:6px"><span style="flex:1;display:flex;align-items:center;gap:4px;font-size:14px;font-weight:⟦값:굵기-700⟧;padding:4px 6px;border-radius:6px;${open ? `background:${SEL};color:${A}` : ""}">${label}<span style="font-size:10px;color:${open ? A : G}">${open ? "▴" : "▾"}</span></span>${navBtn("left")}${navBtn("right")}</div>`;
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
    if (on) { bg = A; ink = "⟦값:회색-1|글자⟧"; fw = 700; }
    if (off) { ink = PH; bg = "transparent"; deco = "text-decoration:line-through;text-decoration-color:⟦값:회색-3⟧;"; }
    if (foc) bd += `box-shadow:0 0 0 2px ${A} inset;`;
    const radius = r && (inR || preview) ? "0" : "6px";
    cells += `<span title="${hol || ""}" style="height:30px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:${radius};font-size:13px;line-height:1;background:${bg};color:${ink};font-weight:${fw};${deco}${bd}">${d}${hol ? `<span style="width:4px;height:4px;border-radius:50%;background:${on ? "⟦값:회색-1|글자⟧" : RED};margin-top:2px"></span>` : ""}</span>`;
  }
  return `<div style="display:grid;grid-template-columns:repeat(7,1fr);row-gap:2px">${cells}</div>`;
};
const cal = (y, m, o = {}) => shell(head(o.label || `${y}년 ${m + 1}월`) + grid(y, m, o) + (o.foot === false ? "" : foot(o.footL, o.footR)) + (o.after || ""), o.w);

// 연도 · 월 목록
const yearList = (from, to, sel, cur) => {
  let c = "";
  for (let y = from; y <= to; y++) {
    const on = y === sel, now = y === cur;
    c += `<span style="height:32px;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:13px;${on ? `background:${A};color:⟦값:회색-1⟧;font-weight:⟦값:굵기-700⟧` : now ? `background:${TODAY};color:${A};font-weight:⟦값:굵기-700⟧` : `color:${INK}`}">${y}</span>`;
  }
  return shell(head(`${sel}년`, true) + `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-height:200px;overflow:hidden;position:relative">${c}<span style="position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(rgba(255,255,255,0),⟦값:회색-1⟧)"></span></div>`);
};
const monthList = (y, sel, cur) => shell(head(`${y}년`, true) + `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">${Array.from({ length: 12 }, (_, i) => { const on = i === sel, now = i === cur; return `<span style="height:40px;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:13px;${on ? `background:${A};color:⟦값:회색-1⟧;font-weight:⟦값:굵기-700⟧` : now ? `background:${TODAY};color:${A};font-weight:⟦값:굵기-700⟧` : `color:${INK}`}">${i + 1}월</span>`; }).join("")}</div>`);

const calIc = `<span style="color:${G};display:flex">${ic("cal", 18)}</span>`;
const calIcOn = `<span style="color:${A};display:flex">${ic("cal", 18)}</span>`;
const col = (inner, gap = 4) => `<div style="display:flex;flex-direction:column;gap:${gap}px">${inner}</div>`;
const tbl = (hd, rows, ws) => `<div style="background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:10px;overflow:hidden;display:inline-flex;flex-direction:column"><div style="display:flex;background:${BG}">${hd.map((h, i) => `<div style="width:${ws[i]}px;box-sizing:border-box;padding:8px 12px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">${h}</div>`).join("")}</div>${rows.map((r) => `<div style="display:flex;align-items:center;border-top:1px solid ${LN}">${r.map((c, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:9px 12px;font-size:13px;line-height:1.5">${c}</div>`).join("")}</div>`).join("")}</div>`;

// 01 생김새
const cell = (t, s) => `<span style="width:30px;height:30px;box-sizing:border-box;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;border-radius:6px;font-size:13px;line-height:1;${s}">${t}</span>`;
const variants = [
  ["기본", cell("9", `color:${INK}`)],
  ["마우스 올림", cell("9", `color:${INK};background:${HOV}`)],
  ["오늘", cell("8", `color:${A};font-weight:⟦값:굵기-700⟧;background:${TODAY}`)],
  ["고른 날", cell("14", `color:⟦값:회색-1⟧;font-weight:⟦값:굵기-700⟧;background:${A}`)],
  ["오늘 = 고른 날", cell("8", `color:⟦값:회색-1⟧;font-weight:⟦값:굵기-700⟧;background:${A}`)],
  ["키보드 포커스", cell("10", `color:${INK};box-shadow:0 0 0 2px ${A} inset`)],
  ["토요일", cell("12", `color:${BLUE}`)],
  ["일요일", cell("13", `color:${RED}`)],
  ["공휴일", cell(`25<span style="width:4px;height:4px;border-radius:50%;background:${RED};margin-top:2px"></span>`, `color:${RED}`)],
  ["다른 달", cell("1", `color:${PH}`)],
  ["고를 수 없음", cell("20", `color:${PH};text-decoration:line-through;text-decoration-color:⟦값:회색-3⟧`)],
];
const c01 = card("01", "날짜 고르기 팝오버 — 생김새와 날짜 칸", "날짜를 받는 모든 칸(생년월일·수강 시작일·상담일·보강 날짜·휴원 기간 등)과 화면 머리의 날짜 이동. C-P14 06 생년월일 달력을 공용으로 뗀 것.", "폭 252px · 안쪽 10px · 모서리 10px · 그림자 + 1px 테두리 · z-index 100. 머리(연월 ▾ · ← →) · 요일 줄 · 날짜 칸 30px · 아래 줄(오늘 · 초기화).",
  well([
    st("기본 — 12월, 오늘 8일, 고른 날 14일", cal(2026, 11, { sel: 14 })),
    st("날짜 칸 변형 11가지", `<div style="display:grid;grid-template-columns:repeat(4,30px 110px);gap:10px 10px;align-items:center;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:10px;padding:12px 14px">${variants.map(([n, c]) => `${c}<span style="font-size:12px;color:⟦값:회색-8⟧;align-self:center">${n}</span>`).join("")}</div>`),
  ].join("")) + ul([
    "캘린더 부품(CalParts) 날짜 칸 규칙을 작게 줄인 것: 오늘 = 옅은 바탕 ⟦값:강조-연한바탕|글자⟧ + 파랑 굵은 글자, 토 파랑 ⟦값:파랑-7.2⟧, 일·공휴일 빨강 ⟦값:빨강-7⟧(공휴일은 아래 4px 점 + 마우스 올리면 이름).",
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

// 04~08 옛 손그림 카드는 아래 "앱 실제 화면" 카드(02~08)로 바꿈(대표 261214). 옛 장은 부품 보기 '이전' 탭.
// 09 날짜 입력창 <hada-range> — 앱이 쓰는 공용 입력창 (261213: 옛 Tab=시각·Shift=기간 방식을 대체)
const kb = K; const kbd = K;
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
    "종료가 시작보다 앞이면 오류 없이 앞뒤를 바꿈(05). 이 입력창의 키는 칸 이동 키(표 키)로 새지 않음.",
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

// ── 01~05 = 앱에서 그대로 뜬 조각(06~08 = 앱 코드 기준 글·표 카드)(tools/parts/p19/p19-*.html, 대표 261214 "실제 화면 그대로"): 학생(재원생) 보조창 · 표 칸의 날짜 입력창 <hada-range> + 달력. 뜨는 법 = tools/parts/p19-capture.cjs. 옛 손그림 01~08은 부품 보기 '이전' 탭.
const css19 = new Map();
const S19 = (n) => {
  const h = L.fs.readFileSync(require("path").join(__dirname, "p19", "p19-" + n + ".html"), "utf8");
  return `<div class="p19" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css19.has(s2)) css19.set(s2, "q19-" + css19.size.toString(36)); return ` class="${css19.get(s2)}"`; }) + `</div>`;
};
const pair19 = (a, b) => `<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">${a}${b}</div>`;
const r01 = card("01", "날짜 입력창 + 달력 — 실제 화면", "날짜를 받는 모든 칸(학생 보조창 생년월일 · 표 칸 등). 앱 코드 tools/range/hada-range.js(&lt;hada-range&gt;).",
  "칸에 날짜를 치면 되고(숫자만 쳐도 점이 붙음), 칸 아래에 달력이 보조로 열림. 달력 머리는 가운데 'YYYY년 M월' + 양옆 화살표(연도 · 월 목록은 없음), 고른 날은 파란 동그라미, 앞뒤 달 날은 흐림. 달력은 화면 아래가 모자라면 위로 뒤집힘.",
  well([
    st("보조창 칸 — 누르면 입력 모드(글자 전체 골라짐)로 달력이 열림", pair19(S19("single-row"), S19("single-pop"))),
    st("표 칸 — 같은 입력창이 칸 안에 맞게", pair19(S19("cell-row"), S19("cell-pop"))),
    st("쓰는 중 — 없는 날(2월 31일)은 달력이 따라가지 않음", S19("typed-row")),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(예시 학생). 없는 날을 쳐서 Enter하면 받지 않고 원래 날짜로 돌아감.",
    "표 칸 · 보조창 · 새 줄 폼은 모두 같은 입력창 — 한 곳에서 고치면 모두 바뀜(09 · 값 표).",
  ]), true);
const note19 = (t) => `<div style="font-size:12px;color:⟦값:회색-6⟧;line-height:1.5;margin-top:4px">${t}</div>`;
const stk = (...a) => `<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">${a.join("")}</div>`;
const r02 = card("02", "기간 — 시작일 · 종료일 두 줄 입력창", "기간을 받는 칸 — 앱에서는 운영일정 표(보기 방식 > 표)의 일시 칸. 같은 입력창이 한 줄(날짜 + 시각)씩 두 줄. 앱 코드 tools/range/hada-range.js.",
  "시작일 줄과 종료일 줄이 위아래로, 줄마다 날짜 칸 + 시각 칸(비우면 종일). 어느 줄에 커서가 있든 달력은 하나이고, 달력에서 그냥 누르면 시작일 · Shift+누르면 종료일. 두 날짜 사이는 옅은 파랑 띠, 달력 아래 왼쪽에 '시작일만 · Shift+클릭 = 종료일' · '3일간' 같은 안내.",
  well([
    st("시작일만 있을 때 — 달력 아래 안내가 종료일 넣는 법을 알려 줌", pair19(S19("range-s-rows"), S19("range-s-pop"))),
    st("시작 · 종료 둘 다 — 띠 + 일수 (여기서는 Shift+클릭으로 12월 18일)", pair19(S19("range-se-rows"), S19("range-se-pop"))),
    st("종료일을 시작일보다 앞 날짜로 치고 Enter — 오류 줄 없이 앞뒤를 바꿔 넣음 (12.16 시작 · 12.10 종료 → 12.10 ~ 12.16)", S19("range-swap-rows")),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(예시 일정). 칸 이름(시작 · 종료)은 표 칸에서는 줄이고, 보조창에서는 줄 앞에 보임.",
    "날짜만 쳐도 되고 종일(시각 비움)이면 종료일은 시작일과 같은 날로 채움. 오른쪽 × 로 그 줄을 비움.",
    "기간 칸은 한 칸에 \"2026.12.14 – 12.18\"로 보이고, 저장은 입력을 마칠 때(Enter · 밖 누름) 한 번.",
  ]), true);
const r03 = card("03", "시각 고르기 — 시 · 분 목록", "시각 칸에 들어가면 달력 자리가 시 · 분 목록으로 바뀜(날짜 + 시각을 받는 칸 · 일정 일시).",
  "시 목록(00~23시)과 분 목록(5분 단위)이 나란히, 고른 값은 파랑 채움. 칸에 직접 치기(1500 → 15:00)가 먼저이고 목록은 보조. 아래 안내는 '시작 시각을 고르세요 · 비우면 종일'.",
  well(st("시작 시각 칸 — 달력이 시 · 분 목록으로", S19("time-pop")), true) + ul([
    "앱이 지금 그리는 모습 그대로. 시각은 5분 단위로 맞춤(10:32 → 10:30). 시각을 비워 두면 종일.",
    "날짜 칸이 비었는데 시각만 고르면 날짜를 채움(시작 = 오늘, 종료 = 시작일).",
  ]), true);
const r04 = card("04", "화면 머리의 날짜 이동 — 실제 화면", "출결(수업 > 출결)의 날짜 이동과 운영일정의 달 이동. 앱 화면 머리에 있는 그대로.",
  "출결은 ‹ 날짜 › 한 덩이(테두리 단추) — 화살표는 하루씩, 날짜 글자를 누르면 월 고르기. 운영일정은 ‹ 2026년 12월 › 와 옆의 [오늘] — 보기 단위(달)씩 이동, 달 글자를 누르면 월 고르기. 월을 고르면 그 달 1일로(출결) · 그 달로(일정) 이동.",
  well([
    st("출결 머리 — 닫힘", S19("nav-day")),
    st("출결 머리 — 날짜 글자를 누르면: 연도 ‹ › 와 12개 월", S19("nav-day-pop")),
    st("운영일정 머리 — 닫힘 ([오늘] 단추가 옆에)", S19("nav-month")),
    st("운영일정 머리 — 달 글자를 누르면 같은 월 고르기", S19("nav-month-pop")),
  ].join(""), true) + ul([
    "월 고르기는 날짜 입력창(01)의 달력과 달리 연도 화살표 + 월 12칸. 고른 달은 파랑 채움.",
    "출결 머리에는 [오늘] 단추가 없음(앱 그대로). 주 보기 · 달 보기를 바꾸는 단추는 운영일정의 [주간] [월간].",
  ]), true);
const r05 = card("05", "잘못 친 날짜 — 입력창이 하는 일", "날짜 칸에 없는 날 · 순서가 어긋난 기간을 쳤을 때.",
  "앱에는 칸 아래 빨간 오류 줄이 없음. 없는 날(2월 31일)은 달력이 따라가지 않고, Enter하면 받지 않고 원래 날짜로 돌아가며 칸은 선택 모드(파란 틀)로 남음. 기간의 앞뒤가 바뀌면 오류 없이 자리를 바꿈(02).",
  well([
    st("치는 중 — 없는 날 2012.02.31", S19("typed-row")),
    st("Enter 뒤 — 원래 날짜(2012/07/02)로 돌아감", S19("revert-row")),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(예시 학생 생년월일, 칸 오른쪽 '만 14세' 보조 글자는 칸이 보여 줌).",
    "숫자만 쳐도 점이 붙음(20261214 → 2026.12.14). 받지 못하는 글자는 값으로 넣지 않음.",
  ]), true);
const r06 = card("06", "키보드", "날짜 입력창(&lt;hada-range&gt;)에 커서가 있을 때. 입력 모드 ⇄ 선택 모드.",
  "치는 동안은 입력 모드(아래 달력 보조창). Enter로 마치면 선택 모드(칸만 선택, 파란 틀), 선택 모드에서 Enter는 다시 입력, Esc는 입력창을 떠남.",
  well(tbl(["키", "하는 일"], [
    [`${kbd("←")} ${kbd("→")}`, "날짜 칸에서 하루 앞뒤(선택 모드에서는 날짜 ⇄ 시각 칸 이동)"],
    [`${kbd("↑")} ${kbd("↓")}`, "날짜 칸에서 한 주(7일) 앞뒤(선택 모드에서는 시작 ⇄ 종료 줄 이동)"],
    [`${kbd("Shift")} + ${kbd("←")} ${kbd("→")} ${kbd("↑")} ${kbd("↓")}`, "날짜를 늘려 기간으로 고름 · 시각 칸에서는 시각 이동"],
    [`${kbd("Enter")}`, "입력 완료 → 선택 모드. 날짜 줄에서는 시각으로 이어 가고, 빈 날짜면 오늘(종료는 시작일)"],
    [`${kbd("Shift")} + ${kbd("Enter")}`, "시작 ⇄ 종료 뒤집기(한쪽만 있을 때)"],
    [`${kbd("Esc")}`, "입력 모드 → 선택 모드 → 입력창 떠남(표 칸 편집이면 취소)"],
    [`${kbd("Tab")}`, "시작일 → 시작 시각 → 종료일 → 종료 시각 → 다음 칸"],
    [`${kbd("Delete")} ${kbd("Backspace")}`, "Delete = 칸 비움 · 선택 모드 Backspace = 그 칸 비움 · Shift+Delete = 그 줄(날짜 + 시각) 비움"],
  ], [250, 480])) + ul([
    "PgUp · PgDn · Home · End · T(오늘) 키는 앱 입력창에 없음 — 달 이동은 달력 머리의 ‹ › 단추.",
    "숫자만 쳐도 됨: 날짜 YYYYMMDD, 시각 HHmm. 이 입력창의 키는 표의 칸 이동 키로 새지 않음.",
  ]), true);
const r07 = card("07", "쓰는 곳 · 입력창 모양", "앱 화면을 만들 때 고르는 법. 입력창은 하나, 속성으로 모양만 달라짐(09 속성 표).",
  "한 날짜(single) / 날짜 + 시각 / 기간(시작일 · 종료일 두 줄) · 시각 칸 있음 · 없음(notime) · 칸 안에 꼭 맞게(nolabel boxed).",
  well(tbl(["쓰는 곳", "고를 것", "입력창 모양"], [
    ["학생 보조창 날짜 칸(생년월일 등)", "한 날짜", "single · boxed — 01"],
    ["표의 날짜 칸(모든 표, 칸을 두 번 누름)", "한 날짜(날짜 + 시각 칸이면 시각까지)", "single · boxed — 01"],
    ["운영일정 표의 일시 칸", "기간: 시작일 · 종료일 + 시각", "두 줄 · boxed — 02 · 03"],
    ["보조창 속성 줄의 날짜 시간 고르기", "날짜 + 시각(값 YYYY-MM-DDTHH:mm)", "single"],
    ["새 줄 폼의 날짜 칸", "한 날짜", "single · boxed"],
    ["출결 · 운영일정 머리", "날짜 한 칸 / 달", "입력창이 아닌 월 고르기 — 04"],
    ["청구 달 · 안내 달 · 통신문 달", "달 하나", "월 선택기 hada-month — 10"],
  ], [270, 250, 210])) + ul([
    "달력 아래 줄은 [초기화] [확인] 과 왼쪽 안내(하루 · N일간 · 시작일만 …). [오늘] 단추 · 공휴일 표시 · 고를 수 없는 날은 앱에 없음(08).",
    "쓰는 법: 속성 이름 · 사건 이름은 09 표 그대로. 칸 이름(시작 · 종료)은 labels 속성.",
  ]), true);
const r08 = card("08", "앱에 없음 — 옛 설계에 있던 것", "이 장을 앱 화면으로 바꾸며 뺀 그림. 앱이 기준이라 다시 그리지 않음(옛 장은 부품 보기 '이전' 탭).",
  "옛 손그림 설계에만 있고 지금 앱 입력창 · 화면 머리에는 없는 것 모음.",
  well(`<div style="font-size:14px;line-height:1.8;color:#47453F">· 입력창 달력 머리의 '2026년 12월 ▾' 눌러 연도 목록 → 월 목록으로 가는 고르기(입력창 달력은 화살표로 한 달씩 · 칸에 직접 입력. 월 고르기는 화면 머리에만 있음 — 04)<br>· 날짜 칸 옆 달력 아이콘 단추로 열기(앱은 칸을 누르면 바로 열림)<br>· 달력 아래의 [오늘] 단추 · 토요일 파랑 · 일요일 빨강 · 공휴일 점과 이름 · 오늘 칸 옅은 바탕(앱은 오늘 날짜에 파랑 테두리만)<br>· 고를 수 없는 날(줄긋기) · 마우스 올림 바탕 · 키보드 포커스 링 날<br>· 기간을 시작일 칸 · 종료일 칸 두 입력칸으로 따로(앱은 입력창 하나의 두 줄 — 02) · 순서가 어긋나면 칸 아래 오류 줄(앱은 앞뒤를 바꿔 넣음)<br>· 칸 아래 빨간 오류 문구 · 칸 안 오른쪽 요일 글자<br>· 화면 머리 주 보기 팝오버(주 줄 전체를 고르는 띠) · 달력 팝오버의 [이번 주] 단추 · 머리 날짜 [오늘] [←] [→] 세 단추 한 묶음(출결은 ‹ 날짜 › 한 덩이)<br>· 단축키 T(오늘) · PgUp · PgDn · Home · End</div>`, true), true);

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

let out19 = page("C-P19 · 날짜 고르기 팝오버", "C-P19 · 날짜 고르기 팝오버 — 한 날짜 · 연도/월 · 기간 · 날짜 이동", "날짜를 받는 모든 칸과 화면 머리 날짜 이동이 함께 쓰는 공용 팝오버(C-P14 06 생년월일 달력에서 뗌). 날짜 칸 색 규칙은 CalParts, 입력칸은 C-P04a, 선은 C-P17, 팝오버 층 z-index 100. 예시 데이터만 사용(기준일 2026.12.08).", [r01, r02, r03, r04, r05, r06, r07, r08, c09, c10, tl].join("\n"), process.argv[3] || 3200);
const RESET19 = ":where(.p19) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
out19 = out19.replace("</style>\n</helmet>", RESET19 + "\n" + [...css19].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
L.fs.writeFileSync(process.argv[2], out19);
console.log("ok");
