// node gen-p07.cjs <out> [높이] — C-P07 정보 카드 부품 (261213 "손그림이 아니라 실제 부품 템플릿으로")
// 앱 카드를 그리는 엔진 부품 원본 tools/parts/tpl/card-frame · card-edit · card-num · card-rows · card-chart · card-end(.html, DC 템플릿)를
// **복사하지 않고 읽어서** 예시 값으로 그린다 — 템플릿이 바뀌면 이 생성기를 다시 돌리면 장이 따라옴(rebuild --check의 gen-p-check가 대조).
// 그리는 법: 산출물 .dc.html 안에 템플릿 글을 그대로 싣고(생성할 때 읽음) renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 sc-for · sc-if · {{값}}을 펼쳐 그림(앱과 같은 펼침).
// 이전 손그림 판 = project/CardParts.dc.html(보관, 부품 보기 '이전' 탭).
const fs = require("fs"), path = require("path");
const T = path.join(__dirname, "tpl"), rd = (n) => fs.readFileSync(path.join(T, "card-" + n + ".html"), "utf8");
const V = require("./values/values.json").색, C = (n) => { if (!V[n]) throw new Error("값 이름 없음: " + n); return V[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const FR = rd("frame"), ED = rd("edit"), NU = rd("num"), RO = rd("rows"), CH = rd("chart"), EN = rd("end");
// 앱 몸통과 같은 이은 순서(Screens: frame → edit → num → rows → chart → end). 끝 부품은 `</section></sc-for>`로 시작 — 카드를 닫고 그 뒤(카드 추가 · 빈 상태)가 이어짐
const BODY = FR + ED + NU + RO + CH, CLOSE = "</section></sc-for></div>";
const FRAME_PIECES = { frame: FR, edit: ED, num: NU, rows: RO, chart: CH };

// ── 예시 값 (색은 values.json 이름) ──
const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2.2"), OFFW = C("회색-1.2"), ACC = C("파랑-7"), ACCB = C("파랑-2");
const card0 = { id: "c", dk: "", dsp: "", cs: "", numOn: false, numOff: true, chPop: false, chGearOn: false, chGear: null, chGearBg: C("회색-1"), chVsOn: false, chVs: [], chVwOn: false, chVw: "", chVsPOn: false, chVsPT: "", chLeg: [], chSub: "", chT: "", edOn: false };
const leg = (c, t, tip) => ({ c, t, on: true, cur: "pointer", op: 1, td: "none", tip: tip || t + " 보이기·감추기" });
const seg = (f, c, rad, tip) => ({ f, c, bt: "0", rad, tip });
const pk = (t) => ({ label: t, on: false, bg: C("회색-1"), ink: C("회색-8") });
const on = (t) => ({ label: t, on: true, bg: ACCB, ink: ACC });
const stu = (ini, t, s, o = {}) => Object.assign({ cbOn: false, done: false, cbLine: C("회색-3"), cbBg: C("회색-1"), cbTick: "", sqOn: true, ini, sqBg: o.sq || ACCB, dot: o.dot || C("초록-5"), dotD: o.dot === null ? "none" : "block", ink: INK, strike: "none", t, s, bOn: !!o.b, b: o.b || "", bBg: o.bBg || C("초록-2"), bInk: o.bInk || C("초록-6") });

const cNum = Object.assign({}, card0, { id: "n1", numOn: true, numOff: false, nCur: "default", nFsC: "40px", nUe: 0.5, nInk: INK, nT: "이번 달 평균 출석률", nV: "94", nU: "%", nDc: C("초록-6"), nD: "▲ 전월 대비 +2%", nGear: false, nOpen: false });
const cNumUp = Object.assign({}, cNum, { id: "n2", nT: "결석 많은 반", nV: "3", nU: "개", nInk: C("빨강-7"), nDc: C("빨강-7"), nD: "▲ 전월 대비 +1개" });
const cHead = Object.assign({}, card0, { id: "h1", chT: "반별 출석", chSub: "이번 달", chLeg: [leg(C("파랑-4"), "출석"), leg(C("회색-4"), "결석")], chVsOn: true, chVs: [on("막대"), pk("가로"), pk("선")], chGearOn: true });
const cList = Object.assign({}, card0, { id: "l1", chT: "오늘 수업 학생", chSub: "5명", lsOn: true, ls: [stu("A", "예시 학생 A", "중등 수학 · 오후 4시", { b: "출석" }), stu("B", "예시 학생 B", "중등 수학 · 오후 4시", { b: "지각", bBg: C("주황-2"), bInk: C("주황-7"), dot: C("주황-7"), sq: C("주황-2") }), stu("C", "예시 학생 C", "초등 영어 · 오후 5시", { b: "결석", bBg: C("빨강-2"), bInk: C("빨강-7"), dot: C("빨강-5"), sq: C("빨강-2") })], moreOn: true, moreT: "2명 더 보기" });
const cTbl = Object.assign({}, card0, { id: "t1", chT: "반 현황", chSub: "예시 표", tbOn: true, tbCols: "1.4fr 1fr 1fr", tbH: [{ h: "반" }, { h: "인원" }, { h: "출석률" }], tbR: [["중등 수학", "12명", "96%"], ["초등 영어", "9명", "91%"], ["고등 국어", "7명", "88%"]].map((r) => ({ c: r.map((v, i) => ({ v, fw: i ? 400 : 700 })) })) });
const cWk = Object.assign({}, card0, { id: "w1", chT: "이번 주", chSub: "일정 4건", wkOn: true, wkT: "화요일 · 12월 16일", wkDays: ["월", "화", "수", "목", "금", "토", "일"].map((w, i) => ({ w, n: 15 + i, on: i === 1, line: i === 1 ? ACC : "transparent", bg: i === 1 ? ACCB : "transparent", lk: i === 1 ? ACC : SUB, dots: i % 3 === 1 ? [{ c: ACC }] : [] })), wkItems: [{ t: "중등 수학 수업", s: "오후 4시 · 301호", dot: C("파랑-4") }, { t: "상담", s: "오후 6시 · 상담실", dot: C("보라-7") }], wkOutOn: false });
cWk.wkDays.forEach((d) => { d.dots = d.dots.map((x) => ({ c: x.c })); });
cWk.wkDays.forEach((d) => { d.line = d.line; });
cWk.wkItems.forEach((r) => { r.sqBg = r.dot; });
const col = (i, n, hs, cs, lab) => ({ x0: (i * 100) / n, w: 100 / n, ct: 10, cb: 0, al: "flex-end", labOn: true, lab, lbs: "calc(" + hs.reduce((a, b) => a + b, 0) + "% + 4px)", bars: [{ h: hs.reduce((a, b) => a + b, 0), fd: "column-reverse", op: 1, segs: hs.map((h, k) => Object.assign(seg(h, cs[k], k === hs.length - 1 ? "4px 4px 0 0" : "0", lab + " " + (k ? "결석" : "출석") + " " + h), {})) }] });
const MON = ["9월", "10월", "11월", "12월"];
const cChart = Object.assign({}, card0, { id: "c1", chT: "월별 출석 · 결석", chSub: "최근 4달", chLeg: [leg(C("파랑-4"), "출석"), leg(C("회색-4"), "결석")], chVsOn: true, chVs: [on("막대"), pk("가로"), pk("선")], chGearOn: true, chIsCol: true, chBw: "56%", chTicks: [{ t: "100", b: 100, c: LINE }, { t: "50", b: 50, c: LINE }, { t: "0", b: 0, c: C("회색-3") }], chCols: [[78, 12], [84, 9], [80, 11], [88, 6]].map((h, i) => col(i, 4, h, [C("파랑-4"), C("회색-4")], MON[i])), chX: MON.map((t) => ({ on: true, t })), chLines: [], chDots: [], chLabs: [] });
const cHbar = Object.assign({}, card0, { id: "c2", chT: "반별 출석률", chSub: "이번 달", chVsOn: true, chVs: [pk("막대"), on("가로"), pk("선")], chGearOn: true, chIsH: true, chH: [["중등 수학", "12명", "96%", 96], ["초등 영어", "9명", "91%", 91], ["고등 국어", "7명", "88%", 88]].map(([t, v, p, w]) => ({ t, v, p, op: 1, tip: t + " " + p, segs: [{ w, c: C("파랑-4") }] })) });
const cEdit = Object.assign({}, cNum, { id: "e1", edOn: true, edLine: ACC, edBg: ACCB, edSpT: "한 칸", edSpOpen: false, edSp: [], edHOn: true, edHT: "보통", edHOpen: false, edH: [], edGearOn: false, edDupOn: true, edDelT: "이 카드 빼기", chGearBg: C("회색-1"), nT: "이번 달 평균 출석률" });
const cEditOpen = Object.assign({}, cEdit, { id: "e2", edSpOpen: true, edSp: [{ label: "한 칸", on: true, bg: ACCB, ink: ACC, wt: 700 }, { label: "두 칸", on: false, bg: C("회색-1"), ink: C("회색-8"), wt: 400 }, { label: "한 줄 전체", on: false, bg: C("회색-1"), ink: C("회색-8"), wt: 400 }] });

const SPEC = [
  { id: "head", no: "01", t: "카드 머리 — 제목 · 보조 글 · 범례 · 모양 고르기 · 설정", pieces: ["frame", "num", "rows"], cards: [cHead], tpl: BODY, w: 480, where: "오늘(today) 현황 · 출석(std-att) · 할 일(std-todo) 등 카드를 쓰는 화면 — 엔진 card-lib.js 블록이 값 q를 만듦(rebuild --where today). 머리는 numOff일 때 숫자 대신 나옴." },
  { id: "num", no: "02", t: "숫자 카드 — 이름 · 큰 숫자 · 단위 · 지난달 대비", pieces: ["frame", "num"], cards: [cNum, cNumUp], tpl: BODY, w: 280, where: "오늘(today) 현황 위쪽 숫자 줄 · 출석(std-att) 요약 — 계산(합계·평균·개수)은 ⚙ 팝오버(nOpen)에서 고름." },
  { id: "rows", no: "03", t: "줄 목록 카드 — 학생 줄 · 표 · 이번 주", pieces: ["frame", "rows"], cards: [cList, cTbl, cWk], tpl: BODY, w: 400, where: "오늘(today) 수업 목록 · 출석(std-att) · 할 일(std-todo) — 줄 카드는 lsOn · 표는 tbOn · 주간은 wkOn 한 가지만 켜짐." },
  { id: "chart", no: "04", t: "차트 카드 — 막대 · 가로 막대", pieces: ["frame", "num", "rows", "chart"], cards: [cChart, cHbar], tpl: BODY, w: 440, where: "오늘(today) 차트 탭 · 공용 표의 '차트' 보기(모든 표 화면) — 막대 높이는 % · 색은 값 이름(파랑-4 · 회색-4)." },
  { id: "edit", no: "05", t: "카드 편집 — 끌기 막대 · 크기 · 높이 · 복제 · 빼기", pieces: ["frame", "edit"], cards: [cEdit, cEditOpen], tpl: BODY, w: 320, where: "오늘(today) 현황 '카드 편집' 켠 상태 — 카드 위에 윤곽(edLine)과 도구 줄이 얹힘(edOn)." },
];
const emDat = { emptyOn: true, emIc: "M3 3h18v18H3zM3 9h18M9 21V9", emTitle: "보여 줄 카드가 없습니다", emSub: "카드를 추가해 현황을 채워 보세요.", emBtnOn: true, emBtn: "카드 추가", emBd: "1px solid " + ACC, emBg: ACC, emInk: C("회색-1"), emGo: [{ t: "설정으로 가기", d: "M5 12h14M13 6l6 6-6 6" }], dAddOn: true, dAddPop: true, dAddNone: false, dAddMsg: "", dAddL: [{ k: "숫", t: "숫자 카드", s: "합계 · 평균 · 개수 한 숫자" }, { k: "줄", t: "줄 목록 카드", s: "학생 · 일정 줄" }, { k: "차", t: "차트 카드", s: "막대 · 가로 막대" }] };
const endTpl = FR.replace("{{chCards}}", "{{endCards}}") + EN;   // 카드는 0장 — 끝 상태(카드 추가 · 빈 화면)만

// 입력 값 이름 표(자동): 그 장이 쓰는 템플릿 조각에서 q.* 이름을 읽어 예시 값과 함께
const used = (pieces) => { const s = new Set(); for (const p of pieces) for (const m of FRAME_PIECES[p].matchAll(/\bq\.([A-Za-z0-9]+)/g)) s.add(m[1]); return [...s]; };
const SKIP = new Set(["id", "dk", "dsp", "cs", "chT", "chSub", "chLeg", "chGear", "chPop", "chGearBg"]);
const prev = (v) => v === undefined ? "" : typeof v === "object" ? (Array.isArray(v) ? "목록 " + v.length + "개" : "묶음") : String(v);
const tbl = (rows) => `<div style="border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:⟦값:회색-1⟧"><div style="display:flex;background:#F7F7F5;font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-7⟧"><span style="width:130px;padding:6px 10px;flex:none">이름(q.)</span><span style="flex:1;padding:6px 10px">예시 값</span></div>${rows.map(([k, v]) => `<div style="display:flex;border-top:⟦값:선-구분⟧;font-size:12px"><span style="width:130px;padding:5px 10px;flex:none;font-family:ui-monospace,Consolas,monospace;color:⟦값:회색-8⟧">${esc(k)}</span><span style="flex:1;padding:5px 10px;color:⟦값:회색-6⟧;word-break:break-all">${esc(v)}</span></div>`).join("")}</div>`;
const section = (no, title, listNames, tplText, w, where, rows, pad = 16, mh = 0) => `<section style="width:100%;box-sizing:border-box;background:⟦값:회색-1⟧;border:⟦값:선-구분⟧;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:⟦값:파랑-7⟧">${no}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${title}</span></div>
<div style="display:flex;flex-wrap:wrap;gap:32px;align-items:flex-start"><div style="flex:none;max-width:100%;background:#F7F7F5;border-radius:⟦값:모서리-큰⟧px;padding:${pad}px 16px 16px;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;max-width:1120px;min-height:${mh}px">${tplText}</div>
<div style="flex:1;min-width:340px;display:flex;flex-direction:column;gap:12px"><div style="font-size:13px;line-height:1.7;color:⟦값:회색-8⟧"><b>쓰는 곳</b> · ${esc(where)}</div>${tbl(rows)}</div></div></section>`;

const secs = [], vals = {};
SPEC.forEach((S, i) => {
  const out = [];
  S.cards.forEach((c, j) => { const L = "cs_" + S.id + "_" + j, G = "gr_" + S.id; vals[L] = [c]; vals[G] = "display:grid;grid-template-columns:" + S.w + "px;width:" + S.w + "px;"; out.push(`<div style="width:${S.w}px">${S.tpl.replace(/\{\{chCards\}\}/g, "{{" + L + "}}").replace(/\{\{chGrid\}\}/g, "{{" + G + "}}") + CLOSE}</div>`); });
  const q0 = S.cards[0];
  secs.push(section(S.no, S.t, [], out.join(""), S.w, S.where, used(S.pieces).filter((k) => q0[k] !== undefined && q0[k] !== "" && !SKIP.has(k)).map((k) => [k, prev(q0[k])]), S.id === "edit" ? 60 : 16, S.id === "edit" ? 260 : 0));
});
// 06 끝 상태
vals.endCards = []; vals.chGrid_end = "display:grid;grid-template-columns:480px;width:480px;"; Object.assign(vals, emDat);
secs.push(section("06", "끝 상태 — 카드 추가 단추 · 빈 화면 안내", [], `<div style="width:480px">${endTpl.replace(/\{\{chGrid\}\}/g, "{{chGrid_end}}")}</div>`, 480, "오늘(today) 현황 맨 아래 '카드 추가'(dAdd…) · 카드가 하나도 없을 때의 빈 화면(emptyOn — 표 · 카드 · 체크 · 차트 공통 빈 상태 E3).",
  Object.keys(emDat).filter((k) => emDat[k] !== "").map((k) => [k, prev(emDat[k])]), 170, 0));
// 07 · 08 끝 카드 둘(쓰는 곳 · 입력 값 규격) — sheet-tail.cjs. 이름은 tpl/card-*.html 에서 읽음(check가 확인), 예 = 위 예시 값
const ST = require("./sheet-tail.cjs");
const tail = ST.tail({ id: "C-P07", no: ["07", "08"], title: "카드 값 q (card-frame · edit · num · rows · chart · end)",
  sources: ["tools/parts/tpl/card-frame.html · card-edit.html · card-num.html · card-rows.html · card-chart.html · card-end.html", "tools/menus/parts/card-lib.js — 엔진이 카드마다 값 q를 만듦(rebuild가 모든 표 화면 엔진에 펼침)"],
  check: [{ file: "tools/parts/tpl/card-frame.html" }, { file: "tools/parts/tpl/card-edit.html" }, { file: "tools/parts/tpl/card-num.html" }, { file: "tools/parts/tpl/card-rows.html" }, { file: "tools/parts/tpl/card-chart.html" }, { file: "tools/parts/tpl/card-end.html" }],
  note: "카드 한 장 = 값 하나 <b>q</b>(템플릿 안 q.이름). 카드 목록 <b>chCards</b>의 한 칸이 q. 앱 몸통과 같은 이은 순서: frame → edit → num → rows → chart → end. 한 카드에서 numOn · lsOn · tbOn · wkOn · chIsCol · chIsH 중 한 가지 몸통만 켜짐. 아래는 부품마다 핵심 값(전부는 01~06 카드 오른쪽 표 = 템플릿에서 읽은 이름 · 예시 값).",
  vals: [
    ["chCards", "목록", "[카드 q] × 1", "frame — 카드 한 장마다 q 하나. 카드를 그리는 목록"],
    ["chGrid", "글", "display:grid;grid-template-columns:480px", "frame — 카드 격자 style(칸 수 · 폭)"],
    ["q.id", "글", "n1", "frame — 카드 열쇠(data-chcard). 편집 · 끌기가 이 이름으로 카드를 찾음"],
    ["q.dk · q.dsp", "글", "\"\"", "frame — 카드 종류(data-k) · 칸 폭(data-sp)"],
    ["q.cs", "글", "\"\"", "frame — 카드 바깥 style 덧붙임(칸 걸침 등)"],
    ["q.chT · q.chSub", "글", "반별 출석 · 이번 달", "카드 제목 · 보조 글"],
    ["q.chLeg", "목록", "[{ c, t, on, cur, op, td, tip }] × 2", "num — 범례 칸(색 c · 이름 t · 켜짐 on · 감춘 모양 op · td · 도움말 tip)"],
    ["q.numOn · q.numOff", "참/거짓", "true · false", "num — 숫자 카드 몸통을 그릴지 · 숫자 없을 때 안내"],
    ["q.nT · q.nV · q.nU", "글", "이번 달 평균 출석률 · 94 · %", "num — 숫자 이름 · 큰 숫자 · 단위"],
    ["q.nD · q.nDc · q.nInk", "글", "▲ 2% 지난달보다", "num — 지난달 대비 글 · 그 글 색 · 큰 숫자 색(값 이름에서 온 색)"],
    ["q.nFsC · q.nUe · q.nCur", "글 · 숫자", "40px · 0.5 · default", "num — 큰 숫자 글자 크기 · 단위 글 비율 · 마우스 모양"],
    ["q.nGear · q.nOpen", "참/거짓", "false · false", "num — ⚙ 계산 팝오버 단추 보임 · 열림(nAgg 계산 목록 · nCols 칸 고르기가 이어짐)"],
    ["q.chVsOn · q.chVs", "참/거짓 · 목록", "true · [{ label, on, bg, ink }] × 3", "rows — 모양 고르기(막대 · 가로 · 선) 보임 · 칩 목록"],
    ["q.chGearOn · q.chGear · q.chGearBg · q.chPop", "참/거짓 · 묶음", "true", "rows — ⚙ 설정 단추 보임 · 단추 · 바탕 · 팝오버"],
    ["q.lsOn · q.ls", "참/거짓 · 목록", "true · [{ ini, t, s, b, dot, … }] × 5", "rows — 줄 목록 몸통 · 줄(머리글자 ini · 이름 t · 보조 s · 상태 칩 b · 점 dot)"],
    ["q.tbOn · q.tbCols · q.tbH · q.tbR", "참/거짓 · 글 · 목록", "true · 1.4fr 1fr 1fr · [{ h }] × 3 · [{ c }] × 3", "rows — 표 몸통 · 열 폭(grid) · 머리 · 줄(칸 c)"],
    ["q.wkOn · q.wkT · q.wkDays · q.wkItems", "참/거짓 · 글 · 목록", "true · 화요일 · 12월 16일 · 7일 · 4건", "rows — 이번 주 몸통 · 고른 날 글 · 요일 칸(dots) · 그날 일정 줄"],
    ["q.chIsCol · q.chIsH", "참/거짓", "true · false", "chart — 막대(세로) · 가로 막대 몸통을 그릴지"],
    ["q.chBw · q.chTicks · q.chX · q.chLabs", "글 · 목록", "56% · [{ t, b, c }] × 3 · 4칸", "chart — 막대 폭 · 눈금 · 가로 칸 · 이름표"],
    ["q.chCols · q.chH", "목록", "4칸 · 3줄", "chart — 세로 막대 열(bars → segs 쌓은 막대) · 가로 막대 줄"],
    ["q.edOn · q.edLine · q.edBg", "참/거짓 · 글", "true · 파랑-7 · 파랑-2", "edit — 카드 편집 켬 · 윤곽 색 · 도구 줄 바탕"],
    ["q.edSpT · q.edSpOpen · q.edSp", "글 · 참/거짓 · 목록", "한 칸 · false · [{ label, on, bg, ink, wt }] × 3", "edit — 크기(한 칸 · 두 칸 · 한 줄 전체) 현재 글 · 열림 · 칩"],
    ["q.edHOn · q.edHT · q.edHOpen · q.edH", "참/거짓 · 글 · 목록", "true · 보통 · false · 목록", "edit — 높이 고르기 보임 · 현재 글 · 열림 · 칩"],
    ["q.edDupOn · q.edDelT", "참/거짓 · 글", "true · 이 카드 빼기", "edit — 복제 단추 보임 · 빼기 단추 글"],
    ["emptyOn", "참/거짓", "true", "end — 카드가 하나도 없을 때 빈 화면 안내를 그릴지"],
    ["emIc · emTitle · emSub", "글", "M3 3h18v18H3z… · 보여 줄 카드가 없습니다 · 카드를 추가해 현황을 채워 보세요.", "end — 빈 화면 아이콘(Feather 경로) · 제목 · 보조 글"],
    ["emBtnOn · emBtn · emBd · emBg · emInk", "참/거짓 · 글", "true · 카드 추가", "end — 안내 단추 보임 · 글 · 테두리 · 바탕 · 글자 색"],
    ["emGo", "목록", "[{ t, d, … }] × 1", "end — 안내 아래 이동 링크(글 t · 아이콘 경로 d)"],
    ["dAddOn · dAddL · dAddGo · dAddMsg · dAddNone · dAddPop", "참/거짓 · 목록 · 글", "—", "end — 맨 아래 '카드 추가' 단추 · 팝오버 목록 · 이동 · 안내(엔진이 채움 — 이 시트에서는 비움)"],
  ] });
const cardsHtml = secs.join("\n") + "\n" + tail;

const H = parseInt(process.argv[3]) || 4200;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>정보 카드 부품 (실제 부품)</title>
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
*:hover{scrollbar-color:⟦값:회색-3⟧ transparent}
button,input,select,textarea{font-family:inherit}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:#F7F7F5;color:⟦값:회색-9⟧;font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">C-P07 · 정보 카드 부품 (실제 부품 템플릿)</span><span style="font-size:14px;color:⟦값:회색-6⟧;line-height:1.7">앱 카드를 그리는 부품 원본 tools/parts/tpl/card-frame · card-edit · card-num · card-rows · card-chart · card-end 를 생성기(gen-p07.cjs)가 읽어 예시 값으로 그린 장입니다 — 손으로 그린 옛 판은 부품 보기 '이전' 탭. 템플릿이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.</span></div>
${cardsHtml}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"⟦값:파랑-7|글자⟧","options":["⟦값:파랑-7|글자⟧"]},"$preview":{"width":1440,"height":${H}}}'>
const VALS = ${JSON.stringify(vals).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(process.argv[2], dc);
console.log("ok");
