// node gen-p09.cjs <out> [높이] — C-P09 대시 부품 (현황 머리 · 차트 카드 · 차트 설정 팝오버) (261213 "손그림이 아니라 실제 앱 부품에서 그리기")
// 그리는 부품 원본 = tools/parts/tpl/dash-head.html(개요 머리 · 현황 종류 알약) · dash-tool.html(기간 · 편집 도구 줄 — 새로 뜬 원본) · card-frame · card-rows · card-chart · chart-note(.html, DC 템플릿)을 **복사하지 않고 읽어서** 그린다.
// 값 만드는 엔진 = tools/menus/parts/chartfeed-lib.js(chartCard · chPAL · chRanks) · dash-lib.js(dashView · dashDef · numCalc …) (sheet-parts.json C-P09 줄). 클래스 메서드 조각이라 코어 js 조각(core/04~06)과 이어 임시 클래스로 만들고
//   **dashView를 실제로 불러** 카드 값(chCards)을 받음 — 예시 학생 줄 + 학생 현황 명세(students/stu-block.js stuDash)와 같은 꼴의 카드 선언을 넣음. 날짜는 고정(2026-12-13)이라 결과가 날마다 안 바뀜.
// C-P07이 이미 다룬 카드 부품(카드 머리 · 숫자 카드 · 가로 막대 · 카드 편집 · 끝 상태)은 'C-P07 참고' 한 줄 카드로 넘기고 다시 그리지 않음. 알림톡 · 발송 결과 · 다중 대상 선택기 · 권한 매트릭스는 옛 판에 같이 있었지만 다른 장(C-P23 · C-P22 · C-P38)으로 옮겨 가 있음.
// 그리는 법 = gen-p07과 같음(산출물 .dc.html 안에 템플릿 글을 싣고 renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 펼침). 이전 손그림 판 = project/WorkParts1.dc.html (지우지 않음 · 부품 보기 '이전' 탭).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const VC = require("./values/values.json").색, C = (n) => { if (!VC[n]) throw new Error("값 이름 없음: " + n); return VC[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\{\{/g, "{&#8203;{");
const T = path.join(__dirname, "tpl"), rd = (n) => fs.readFileSync(path.join(T, n + ".html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, k) => C(k));
const FR = rd("card-frame"), ED = rd("card-edit"), NU = rd("card-num"), RO = rd("card-rows"), CH = rd("card-chart"), HEAD = rd("dash-head"), TOOL = rd("dash-tool"), NOTE = rd("chart-note");
const BODY = FR + ED + NU + RO + CH, CLOSE = "</section></sc-for></div>";
const ENG_DIR = path.join(__dirname, "../menus/parts"), ROOT = path.join(__dirname, "../..");
const ACC = C("파랑-7"), INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2.2"), OFFW = C("회색-2");

// ── 엔진 조각으로 임시 클래스(lib-bridge와 같은 방법 + 코어 js 조각) · 날짜 고정 ──
const RD = Date;
class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(2026, 11, 13, 12, 0, 0); } static now() { return new RD(2026, 11, 13, 12).getTime(); } }
let src = "";
for (const f of ["core/04-js.txt", "core/05-js.txt", "core/06-js.txt"]) src += "\n" + fs.readFileSync(path.join(ENG_DIR, f), "utf8");
for (const f of fs.readdirSync(ENG_DIR).filter((x) => x.endsWith("-lib.js")).sort()) src += "\n" + fs.readFileSync(path.join(ENG_DIR, f), "utf8");
const Eng = new Function("return (class {" + src + "\n})")();
const mkEng = (state, rowsFn) => {
  const o = new Eng(), SPEC = { noun: "학생", unit: "명", cols: [], dash: null }; o.state = Object.assign({}, state);
  Object.assign(o, { SPEC: () => SPEC, cfgOf: () => ({ vw: {} }), setCfg() {}, gradesOf: () => [], josa: (w, a, b) => w + b, chipFill: () => "", weekStart: (d) => d, ovOn: () => false, today: () => "2026-12-13", TL: () => [], nwPh: () => "새 학생", coverOf: () => [C("회색-2"), C("회색-6")], dParse(t) { const m = String(t || "").match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; } });
  return new Proxy(o, { get(t, k) { if (k in t) return t[k]; if (typeof k === "symbol") return undefined; return () => ""; } });
};

// ── 예시 학생 줄(사람 이름 없음) + 학생 현황과 같은 꼴의 대시 명세(stuDash) ──
const MON = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
const mkRows = () => { const rows = []; for (let i = 0; i < 42; i++) { const st = i % 3 === 2 ? "퇴원" : i % 13 === 12 ? "신규문의" : "재원", s = (i % 12) - 8, out = Math.floor(i / 3) % 6, on = []; if (st !== "신규문의") { const end = st === "퇴원" ? out : 5; for (let m = Math.max(s, 0); m <= end; m++) on.push(MON[m]); }
  rows.push({ name: "예시 학생 " + (i + 1), status: st, 학교: i < 22 ? "예시중" : i < 34 ? "예시고" : i < 40 ? "예시초" : "기타", 학년: ["중1", "중2", "중3"][i % 3], 문의: MON[(i * 5 + 3) % 6], 시작: s >= 0 && st !== "신규문의" ? MON[s] : "", 퇴원: st === "퇴원" ? MON[out] : "", on, 반: i % 2 ? ["중등 수학 A", "초등 영어"] : ["중등 수학 A"] }); } return rows; };
const dashSpec = (rows) => { const cnt = (where) => ({ src: "student", where, agg: "count" });
  const src0 = { student: { t: "학생", unit: "명", tbl: true, rows: (d) => d || [], cols: [
    { n: "이름", k: "text", get: (r) => r.name }, { n: "상태", k: "opt", get: (r) => r.status }, { n: "학교", k: "opt", get: (r) => r.학교 }, { n: "학년", k: "opt", get: (r) => r.학년 },
    { n: "문의 달", k: "date", get: (r) => r.문의 }, { n: "시작 달", k: "date", get: (r) => r.시작 }, { n: "퇴원 달", k: "date", get: (r) => r.퇴원 }, { n: "재원 달", k: "date", get: (r) => r.on }, { n: "지난달 말 재원", k: "flag", get: (r) => r.on.includes("2026-11") }, { n: "수강 중 클래스", k: "opt", get: (r) => r.반 }] } };
  return { months: 6, periods: [6, 12], grid: { cols: 4, gap: 16, kpi: "1.3fr 1fr 1fr 1fr", cardH: 300 }, unit: "명", tabL: "학생 현황", groups: ["인원 추이", "구성"], src: src0, fmt: {}, tok: { thisM: () => "2026-12", lastM: () => "2026-11" },
    kpi: [{ t: "현 재원생", now: cnt({ 상태: "재원" }), prev: cnt({ "지난달 말 재원": true }) }, { t: "이번 달 신규문의", now: cnt({ "문의 달": "$thisM" }), prev: cnt({ "문의 달": "$lastM" }) }, { t: "이번 달 수강 시작", now: cnt({ "시작 달": "$thisM" }), prev: cnt({ "시작 달": "$lastM" }) }, { t: "이번 달 퇴원", now: cnt({ "퇴원 달": "$thisM" }), prev: cnt({ "퇴원 달": "$lastM" }) }],
    cards: [
      { id: "c1", grp: 1, span: 2, t: "월별 재원생 수", sub: "월말 기준 · 명", dX: true, kinds: ["line", "bar"], kind: "line", src: "student", pts: { x: "재원 달" } },
      { id: "c2", grp: 1, span: 2, t: "월별 신규문의 · 수강 시작 · 퇴원", sub: "건수 · 명", dX: true, ss: ["신규문의", "수강 시작", "퇴원"], cols: [3, 2, 1], kinds: ["line", "bar"], kind: "line", src: "student", pts: [{ x: "문의 달", s: "신규문의" }, { x: "시작 달", s: "수강 시작" }, { x: "퇴원 달", s: "퇴원" }] },
      { id: "c6", grp: 1, span: 4, t: "월별 순증", sub: "수강 시작 − 퇴원 · 명", dX: true, pn: true, kinds: ["bar", "line"], kind: "bar", src: "student", pts: [{ x: "시작 달", s: "수강 시작", w: 1 }, { x: "퇴원 달", s: "퇴원", w: -1 }] },
      { id: "c3", grp: 2, span: 1, t: "학교별 학생수", sub: "현 재원생 · 명", x: "학교", src: "student", where: { 상태: "재원" }, kinds: ["pie", "hbar"], kind: "pie" },
      { id: "c4", grp: 2, span: 1, t: "학년별 학생수", sub: "현 재원생 · 명", x: "학년", src: "student", where: { 상태: "재원" }, kinds: ["bar", "pie"], kind: "bar" },
      { id: "c5", grp: 2, span: 2, t: "클래스별 학생수", sub: "한 학생이 여러 반을 다니면 각 반에 셈 · 명", x: "클래스", src: "student", where: { 상태: "재원" }, kinds: ["hbar", "bar"], kind: "hbar", pts: { x: "수강 중 클래스" } }] };
};
const ROWS = mkRows();
// dashView를 실제로 부름 — state(팝오버 · 편집 · 끌기)와 보기 설정(vw.dc[카드] = 모양 바꿈)만 바꿔 가며
const dash = (state, vw, spec) => { global.Date = FD; try { const e = mkEng(state || {}); return e.dashView(ROWS, vw || {}, ACC, {}, spec || dashSpec()); } finally { global.Date = RD; } };
const card = (o, id) => o.chCards.find((q) => q.id === id);
const O = dash({});   // 기본
const PAL = (() => { global.Date = FD; try { return mkEng({}).chPAL(); } finally { global.Date = RD; } })();

// ── 장면 값 ──
const vals = {}, BLK = [];
let nGrid = 0;
// 카드 한 장(또는 몇 장)을 템플릿 몸통 + 닫는 글로 — 값 이름은 장면마다 따로
const cardBlock = (qs, w, h) => { const k = "g" + (nGrid++); vals["cs_" + k] = qs.map((q) => Object.assign({}, q, { cs: "height:" + h + "px;min-width:0;" })); vals["gr_" + k] = "display:grid;grid-template-columns:" + qs.map(() => w + "px").join(" ") + ";gap:16px;width:" + (qs.length * w + (qs.length - 1) * 16) + "px;";
  return `<div>${BODY.replace(/\{\{chCards\}\}/g, "{{cs_" + k + "}}").replace(/\{\{chGrid\}\}/g, "{{gr_" + k + "}}") + CLOSE}</div>`; };
const st = (t, body) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;color:${SUB}">${esc(t)}</span>${body}</div>`;
const well = (body) => `<div style="flex:none;background:${OFFW};border-radius:12px;padding:16px;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">${body}</div>`;
const th = (s) => `<span style="font-size:12px;font-weight:700;color:${C("회색-7")}">${esc(s)}</span>`;
const li = (arr) => `<ul style="margin:0;padding-left:18px;font-size:12px;line-height:1.8;color:${C("회색-8")}">${arr.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const tbl = (head, rows, w) => `<div style="border:1px solid ${LINE};border-radius:8px;overflow:hidden;background:${C("회색-1")}"><div style="display:flex;background:${OFFW};font-size:12px;font-weight:700;color:${C("회색-8")}">${head.map((h, i) => `<span style="${w[i] ? "width:" + w[i] + "px;flex:none" : "flex:1"};padding:6px 10px">${esc(h)}</span>`).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${C("회색-2")};font-size:12px">${r.map((c, i) => `<span style="${w[i] ? "width:" + w[i] + "px;flex:none;" : "flex:1;"}${i === 0 ? "font-family:ui-monospace,Consolas,monospace;color:" + C("회색-8") : "color:" + SUB};padding:5px 10px;word-break:break-all">${esc(c)}</span>`).join("")}</div>`).join("")}</div>`;
const secBox = (no, title, body, where, extra) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:700">${esc(title)}</span></div>${body}<div style="display:flex;gap:32px;align-items:flex-start"><div style="flex:1;min-width:0;font-size:13px;line-height:1.7;color:${C("회색-8")}"><b>쓰는 곳</b> · ${esc(where)}</div><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:12px">${extra || ""}</div></div></section>`;
const refCard = (no, title, body, tone) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px dashed ${tone ? C("주황-7") : C("회색-3")};border-radius:16px;padding:18px 28px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:center;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:15px;font-weight:700">${esc(title)}</span>${tone ? `<span style="height:22px;padding:0 8px;border-radius:4px;background:${C("주황-2")};color:${C("주황-7")};font-size:12px;font-weight:700;display:inline-flex;align-items:center">앱에 아직 없음</span>` : ""}</div><div style="font-size:13px;line-height:1.8;color:${C("회색-8")}">${body}</div></section>`;
const cards = [];

// 01 현황 머리 줄 — 개요 머리 · 종류 알약 · 기간 · 편집
{ const pick = (o) => ["chDash", "dKindOn", "dKinds", "dPerOn", "dPer", "dAsOf", "dEdOn", "dEdOff", "dClock"].forEach((k) => { if (o[k] !== undefined) vals[k] = o[k]; });
  pick(O); vals.chDash = true;
  // 개요 머리(ovHead): dashView 끝의 한 줄 대입과 같은 꼴(명세 D.ovHead = { st, bg, ink, date, next, warn, acts })
  const h = { st: "진행 중", bg: C("초록-2"), ink: C("초록-6"), date: "2026.12.01 ~ 12.31", next: "다음 확정 12월 20일", warn: "미납 2건", acts: [{ t: "확정" }, { t: "내보내기" }] };
  Object.assign(vals, { ovHdOn: true, ovSt: h.st, ovBg: h.bg, ovInk: h.ink, ovDate: h.date, ovDateOn: !!h.date, ovNext: h.next, ovNextOn: !!h.next, ovWarn: h.warn, ovWarnOn: !!h.warn, ovActs: h.acts });
  const OE = dash({ dEd: true });
  vals.dEdOn2 = OE.dEdOn; vals.dEdOff2 = OE.dEdOff; vals.dPer2 = OE.dPer; vals.dPerOn2 = OE.dPerOn; vals.dAsOf2 = OE.dAsOf; vals.chDash2 = true;
  const TOOL2 = TOOL.replace(/\{\{(\s*)(chDash|dPerOn|dPer|dAsOf|dEdOn|dEdOff)\b/g, (m, sp, r) => "{{" + sp + r + "2");
  const toolA = `<div style="display:flex;align-items:center;gap:8px;min-height:36px">${TOOL}</div>`, toolB = `<div style="display:flex;align-items:center;gap:8px;min-height:36px">${TOOL2}</div>`;
  const HL = HEAD.split("\n"), ovOnly = HL[0], kindOnly = HL.slice(1).join("\n");
  cards.push(secBox("01", "현황 머리 줄 — 개요 상태 머리 · 현황 종류 알약 · 기간 · 편집", well(st("개요 머리(상태 알약 · 날짜 · 다음 · 경고 · 단추)", `<div style="width:900px">${ovOnly}</div>`) + st("종류 알약(묶음 이름이 있을 때만) — 전체 · 인원 추이 · 구성", `<div>${kindOnly}</div>`) + st("기간 · 기준일 · 편집(평소)", toolA) + st("편집 중 — 기본 배치로 · 완료", toolB)),
    "현황(차트 탭 · 개요) 맨 위 줄. 학생 현황 · 손익 · 클래스 · 학교 · 라이브러리 등 대시 명세(dash)가 있는 화면. 값은 dashView가 돌려줌(dKinds = 명세 groups, dPer = 명세 periods, 개요 머리 = 명세 ovHead).",
    li(["종류 알약 = 명세 groups(예: 인원 추이 · 구성)를 '전체' 뒤에 붙인 것. 하나도 없으면 줄이 안 보임.", "기간 알약 = 명세 periods(예: 최근 6개월 · 12개월) — 월별 카드(dX)가 하나라도 있을 때만.", "편집을 누르면 카드 끌기 · 크기 · 빼기 · 카드 추가가 켜지고 줄은 '기본 배치로 · 완료'로 바뀜(편집 카드 모양은 C-P07 05).", "개요 머리 알약 모서리 13px(높이 26px의 절반 — 이 템플릿의 알약 모양)."])));
}
// 02 선 차트 — 마지막 점 강조
{ const q = card(O, "c1"); cards.push(secBox("02", "차트 카드 · 선 — 월별 재원생 수(마지막 점 강조)", well(st("선(kind 'line') — 날짜 축은 마지막 점만 진하게 · 값 글자는 마지막 점만", cardBlock([q], 560, 300))),
    "현황 차트 카드(날짜 축 dX). 보기 전환 알약(선 · 막대, 고른 쪽 바탕 회색-2)과 톱니(설정 팝오버)는 카드 머리(C-P07 01). 점 = 누르면 보조창에 그 달 줄 목록.",
    li(["날짜 축: 마지막 달만 진한 색 · 나머지 45%. 값 글자 '기본' = 마지막 점만(없음 · 모두는 팝오버 '값 표시').", "눈금 = 가장 큰 값을 올림해 4칸, 0선만 진한 회색.", "이 장의 값은 모두 예시 학생 줄(42명)에서 dashView가 계산한 것."]))); }
// 03 계열 여러 개 — 선 · 쌓은 막대 · 범례
{ const l = card(O, "c2"), b = card(dash({}, { dc: { c2: { gk: "bar" } } }), "c2");
  cards.push(secBox("03", "차트 카드 · 계열 여러 개 — 선 · 쌓은 막대 + 범례", well(st("선 — 신규문의 · 수강 시작 · 퇴원(계열마다 색)", cardBlock([l], 560, 300)) + st("막대 — 같은 값을 쌓음(합계가 막대 위 숫자)", cardBlock([b], 560, 300))),
    "월별 신규문의 · 수강 시작 · 퇴원. 범례 = 색 + 글자(눌러 숨김 · 보임, 색에만 기대지 않음).",
    li(["앱의 막대는 같은 달 계열을 <b>쌓음</b>(합계 · 개수일 때 · 평균은 나란히). 옛 손그림 판은 3개를 나란히 그렸음 — 앱 모양이 쌓은 막대라 이 장은 앱을 따름.", "막대 모서리는 맨 위 조각만 둥글게(3px), 조각 사이 흰 1px 줄.", "범례에서 끈 계열은 취소선 + 40% 흐림."]))); }
// 04 순증 — 양수 · 음수
{ const b = card(O, "c6"), l = card(dash({}, { dc: { c6: { gk: "line" } } }), "c6");
  cards.push(secBox("04", "차트 카드 · 순증 — 0 기준선 위(증가) · 아래(감소)", well(st("막대 — 양수는 위로 · 음수는 아래로, 값 앞에 +", cardBlock([b], 840, 300)) + st("선(kind 'line')", cardBlock([l], 840, 300))),
    "월별 순증(수강 시작 − 퇴원). 명세 pn 카드는 색 방식이 '양수 · 음수' 하나뿐 — 증가 · 감소 범례, 0선이 가운데.",
    li(["양수 색 = 첫 순위색(파랑), 음수 색 = 갈색 순위(앱 기본 7번) — 팝오버에서 바꿈.", "값 글자는 부호를 붙여 읽음(+2 · 0은 안 보임)."]))); }
// 05 원 · 막대(범주 축)
{ const p = card(O, "c3"), h = card(dash({}, { dc: { c3: { gk: "hbar" } } }), "c3"), b = card(O, "c4");
  cards.push(secBox("05", "차트 카드 · 구성 — 원(도넛) + 범례 · 가로 막대 · 막대", well(st("원(도넛) + 오른쪽 범례(색 · 이름 · 비율)", cardBlock([p], 520, 300)) + st("가로 막대 — C-P07 04와 같은 모양", cardBlock([h], 340, 300)) + st("막대(범주 축)", cardBlock([b], 340, 300))),
    "학교별 · 학년별 학생수(현 재원생). 범주 축은 한 번에 9개까지(넘으면 큰 순 8개 + 그 밖), 색 방식 = 속성색(옵션 색이 있는 칸) 또는 크기순.",
    li(["도넛 가운데 = 합계(42명처럼). 범례는 폭 150 아래로 줄지 않고(좁으면 도넛 아래로 내려가 가운데 정렬) 이름은 한 줄 · 넘치면 …, 비율은 줄어들지 않음.", "'기타'(그 밖)는 항상 회색. 가로 막대 · 막대는 C-P07 04 참고(여기는 같은 값을 모양만 바꿔 놓음)."]))); }
// 06 차트 설정 팝오버
{ const one = card(dash({ chPop: "c1", chSel: "c1:o" }), "c1"), szO = dash({ chPop: "c3" }, { dc: { c3: { gk: "hbar", gc: [0, 1, 9] } } }), sz = card(szO, "c3"), tr = card(dash({ chPop: "c3", chDrag: { cid: "c3", over: "trash" } }, { dc: { c3: { gk: "hbar", gc: [0, 1, 9] } } }), "c3"), pn = card(dash({ chPop: "c6" }), "c6"), ser = card(dash({ chPop: "c2" }), "c2");
  cards.push(secBox("06", "차트 설정 팝오버 — 한 색 · 크기별 · 양수·음수 · 계열 · 순위 삭제",
    well(st("한 색 · 색 칸 열림(팔레트 10색 점)", cardBlock([one], 560, 470)) + st("크기별 · 순위 추가", cardBlock([sz], 480, 600)) + st("크기별 · 순위를 끌어 [순위 삭제] 칸 위", cardBlock([tr], 480, 600)) + st("양수 · 음수(순증 카드)", cardBlock([pn], 560, 470)) + st("계열마다 색(문의 · 시작 · 퇴원)", cardBlock([ser], 560, 520))),
    "카드 머리 톱니 단추를 누르면 카드 오른쪽 위에 뜨는 320px 창(실제 화면은 카드 위에 겹쳐 뜸 — 여기서는 카드 안에서 겹친 그대로). 값 표시(기본 · 없음 · 모두) · '[저장]하면 이 탭 보기 설정에 남습니다' + 기본값.",
    li(["색 방식 알약은 칸에 따라 달라짐: 속성색 · 크기순(범주) · 한 색(날짜 축) · 양수 · 음수(순증) · 계열(여러 계열). 속성색은 옵션 색이 있는 칸에서만 고를 수 있음.", "순위 줄 = 누르면 팔레트 10색 점이 열림, 끌어 순서를 바꾸고 [이 순위 삭제] 또는 끌 때만 나타나는 '순위 삭제' 점선 칸(오른쪽 장면)에 놓아 지움 · 순위는 최대 6개(+ 나머지).", "이 값은 카드마다 저장(vw.dc[카드]) — 현황 카드는 X · Y · 나누기 줄이 없고 모양 · 색 · 값 표시만 고름(공용 표 '차트' 보기는 X · Y · 나누기까지, C-P07 04)."]))); }
// 07 빈 데이터
{ const D0 = dashSpec(); D0.src.student.rows = () => []; D0.cards = [Object.assign({}, D0.cards[0], { none: "아직 집계할 데이터가 없습니다", t: "이번 달 손익", sub: "수강료가 확정되면 여기에 보입니다", src: "student" })];
  const E = dash({}, {}, D0), q = card(E, "c1"); vals.chartNoteOn = true; vals.chartNote = "학생 현황 차트 화면(C-S09)이 이 탭에 연결됩니다."; vals.secOn = false;
  const note = `<div style="width:560px;height:120px;display:flex;flex-direction:column">${NOTE.replace(/<sc-if value="\{\{secOn\}\}"[\s\S]*$/, "")}</div>`;
  cards.push(secBox("07", "빈 데이터 — 차트 자리 안내", well(st("카드 안(데이터 없음)", cardBlock([q], 560, 220)) + st("차트 보기 전체 안내(chartNote)", note)),
    "카드에 줄이 하나도 없을 때(chNone · chNoneT, 명세 none 글 우선) 그림 자리 가운데에 회색 안내 글. 차트 탭이 아직 연결되지 않은 화면은 명세 chartNote 글을 점선 안내 상자로(예: 학생 현황 차트 화면이 이 탭에 연결됩니다).",
    li(["차트 카드의 머리(제목 · 보기 전환 · 톱니)는 데이터가 없어도 그대로 보임.", "공통 빈 화면(E3)은 C-P13 상태 부품."]))); }
// 08 색 팔레트 (엔진 chPAL 그대로)
cards.push(secBox("08", "색 팔레트 — 차트 설정의 색 점 10개 (엔진 chPAL)", `<div style="display:flex;flex-wrap:wrap;gap:10px">${PAL.map((p, i) => `<div style="width:200px;display:flex;align-items:center;gap:8px;border:1px solid ${C("회색-3")};border-radius:8px;padding:6px 8px;box-sizing:border-box"><span style="width:22px;height:22px;border-radius:6px;background:${p[1]};flex:none"></span><span style="font-size:12px;color:${C("회색-8")}">${i + 1} ${esc(p[0])}</span><span style="font-size:11px;color:${SUB};margin-left:auto;font-family:ui-monospace,Consolas,monospace">${p[1]}</span></div>`).join("")}</div>`,
  "엔진 chartfeed-lib.js chPAL()이 돌려주는 10색(파랑 · 주황 · 초록 · 보라 · 분홍 · 노랑 · 빨강 · 갈색 · 회색 · 기본) — 차트 막대 · 선 · 조각 색이 이 값에서 나옴. 이 표의 점은 정사각 모서리(동그란 면 아님).",
  li(["'그 밖 · 비어 있음'은 항상 9번 회색, 기본값 첫 색은 파랑 · 두 번째(크기별)는 갈색(순위 규칙은 chRanks).", "이 10색은 차트 색 전용 팔레트라 values.json 이름이 없음(서버 고정 옵션 10색 OPTPAL과 다른 값)."])));
// 참고 카드(다시 그리지 않음)
cards.push(refCard("09", "카드 머리 · 숫자 카드 · 가로 막대 · 카드 편집 · 끝 상태 — C-P07 참고", "요약 수치 카드(큰 숫자 + 증감 글자) · 카드 머리(제목 · 부제 · 범례 · 보기 전환 알약 · 톱니) · 가로 막대 · 카드 편집(끌기 막대 · 크기 · 높이 · 복제 · 빼기) · 카드 추가 · 빈 화면은 정보 카드 부품 C-P07(card-frame · edit · num · rows · chart · end)이 같은 템플릿으로 그려 둠 — 이 장은 다시 그리지 않고 현황에만 있는 장면(머리 줄 · 선 · 계열 · 순증 · 원 · 팝오버 · 빈 데이터)만 그림."));
cards.push(refCard("10", "알림톡 메시지 미리보기 · 발송 대상 결과 줄 — C-P23 참고", "옛 판(WorkParts1)에 같이 있던 알림톡 미리보기 4종(현재 · 설정 예시 · 발송 당시 · 누락 오류)과 발송 대상 · 결과 줄은 C-P23 알림톡 미리보기 · 발송 확인 · 발송 결과 줄로 옮겨 감."));
cards.push(refCard("11", "다중 대상 선택기 — C-P22 참고", "클래스로 묶어 고르기 · 선택됨 n명은 C-P22 대상 고르기 부품으로 옮겨 감."));
cards.push(refCard("12", "권한 매트릭스 — C-P38 참고", "메뉴 × 관리자 · 강사 · 직원 칸 편집 → 열람 → 없음은 C-P38 권한 설정 보기로 옮겨 감."));
// 앱에 아직 없음 (옛 그림 위치만, 새로 안 그림)
cards.push(refCard("13", "차트 설정 팝오버 · 무작위 · 다시 섞기", "옛 판은 색 방식 '한 색 · 무작위 · 크기별'과 무작위일 때만 나오는 [다시 섞기] 단추를 그렸음. 지금 앱의 색 방식은 속성색 · 크기순 · 한 색 · 양수·음수 · 계열이고 무작위는 없음(chpRand = false 고정, 엔진에 단추 자리만 남음). 추측으로 새로 그리지 않음.<br>옛 그림 위치 · git show HEAD:project/WorkParts1.dc.html — '차트 설정 팝오버 (S09)'의 '무작위 · 다시 섞기' 견본", true));
cards.push(refCard("14", "색 팔레트 · 변수 표(--c1-0 · --k-c3-3 · 고정 색)", "옛 판은 '차트가 읽는 색 변수(카드 바깥에서 한 번 정함)'로 CSS 변수 이름(--c1-0 · --c2-0 · --c6-0 · --k-c3-3 · --la · --lx)과 값 표를 그렸음. 지금 앱 차트는 변수를 쓰지 않고 엔진이 칸마다 색 글자(예: ⟦값:파랑-4⟧)를 값으로 줌(chartCard의 s.c · d.c · l.c) — 변수 표는 앱에 없음. 팔레트 10색은 08에 엔진 값으로 그렸음. 추측으로 새로 그리지 않음.<br>옛 그림 위치 · git show HEAD:project/WorkParts1.dc.html — '색 팔레트 · 변수 (S09)' 아래 두 표('차트가 읽는 색 변수' · '차트 안 고정 색')", true));

cards.push(refCard("15", "순위 색 — 색 코드 입력 · 기타 색", "옛 판은 순위 줄을 누르면 팔레트 10색 점 아래에 '기타 색' 칸(색 코드 ⟦값:파랑-4⟧을 직접 쓰는 입력 · 색 고르기 점)이 같이 열린다고 그렸음. 지금 앱 팝오버는 팔레트 10색 점만 열리고 색 코드 입력은 없음(06 첫 장면). 또 옛 판의 아래 안내 '학원 전체에 적용됩니다.'는 앱에서 '[저장]하면 이 탭 보기 설정에 남습니다.'로 다름(카드마다 보기 설정에 저장). 추측으로 새로 그리지 않음.<br>옛 그림 위치 · git show HEAD:project/WorkParts1.dc.html — '차트 설정 팝오버 (S09)' 첫 견본('한 색 · 색 칸 열림')의 ⟦값:파랑-4⟧ 입력 줄", true));

// (a) 쓰는 곳
const SP = JSON.parse(fs.readFileSync(path.join(__dirname, "sheet-parts.json"), "utf8"))["C-P09"] || [];
const ids = (() => { const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/rebuild.cjs"), "--where"], { cwd: ROOT, encoding: "utf8" }); return (r.stdout.trim().split("\n").pop() || "").trim().split(/\s+/).filter(Boolean); })();
const nameOf = (id) => { try { const m = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/std/manifest", id + ".json"), "utf8")); return String(m.title || "").replace(/\s*—.*$/, "").replace(/^@title$/, "").trim(); } catch (e) { return ""; } };
const users = ids.filter((id) => { const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/rebuild.cjs"), "--where", id], { cwd: ROOT, encoding: "utf8" }); const t = r.stdout || ""; return SP.every((f) => t.indexOf(f) >= 0); });
cards.push(secBox("16", "쓰는 곳 — 부품 파일 · 화면", `<div style="display:flex;flex-direction:column;gap:8px;width:780px"><span style="font-size:12px;color:${SUB}">sheet-parts.json C-P09 줄 (부품 파일) + 이 장이 읽는 템플릿</span>${tbl(["파일", "구실"], SP.map((f) => [f, f.indexOf("chartfeed") >= 0 ? "차트 카드(chartCard) · 색 팔레트(chPAL) · 순위(chRanks) · 차트 보기(chartView)" : "현황 카드 묶음(dashView) · 숫자 계산(numCalc) · 편집(dashEd)"]).concat([["parts/tpl/dash-head.html", "개요 머리 · 현황 종류 알약"], ["parts/tpl/dash-tool.html", "기간 · 편집 도구 줄(새로 뜬 원본)"], ["parts/tpl/card-frame · card-rows · card-chart.html", "카드 틀 · 머리 · 차트 그림 · 설정 팝오버(C-P07과 같은 템플릿)"], ["parts/tpl/chart-note.html", "차트 안내 상자 · 구역(sections)"]]), [330])}</div>`,
  "rebuild --where 로 찾은 화면(출처 표에 " + SP.join(" · ") + "가 모두 들어온 화면) = 공용 표를 쓰는 표준 화면 전부.",
  `<div style="font-size:12px;line-height:1.9;color:${C("회색-8")}"><b>${users.length}개</b> — ${users.map((id) => esc(id) + (nameOf(id) ? "(" + esc(nameOf(id)) + ")" : "")).join(" · ")}</div>`));

// (b) 입력 값 규격
const MEAN = {
  chNone: "그릴 줄이 없음", chNoneT: "빈 안내 글", chIsCol: "막대 · 선 그림", chTicks: "눈금(세로 위치 % · 글 · 선 색)", chCols: "막대 묶음(칸마다 x0 · w · 막대 목록)", chBw: "막대 폭(CSS)", chLines: "선 목록(색 · 점 좌표)", chDots: "점 목록(위치 · 크기 · 색 · 설명)", chLabs: "점 위 값 글", chX: "아래 칸 이름 글(좁으면 건너뜀)", chIsH: "가로 막대 그림", chH: "가로 막대 줄(이름 · 값 · 비율 · 조각)", chIsP: "원 그림", chPieClick: "원 누름(조각 찾기)", chT: "카드 제목", chPieBg: "원 배경(conic-gradient)", chPieT: "원 가운데 합계", chPl: "원 범례 줄(색 · 이름 · 비율)",
  chPop: "설정 팝오버 열림", chPopTop: "팝오버 세로 자리(px)", chpXOn: "X축 줄 보임(공용 표 차트 보기만)", chpX: "X축 · 묶을 칸 고르기", chpDOn: "날짜 단위 줄 보임", chpU: "날짜 단위(일 · 주 · 달 · 해)", chpY: "Y축 · 값 고르기", chpAOn: "합계 · 평균 줄 보임", chpA: "합계 · 평균", chpS: "나누기 고르기", chpSHint: "나누기 설명 글", chpAttr: "속성색 안내 보임", chpMOn: "색 방식 알약 보임", chpM: "색 방식 알약", chpSlots: "순위 · 계열 색 칸(누르면 팔레트 점)", chpTrashOn: "순위 삭제 칸 보임(끌 때만)", chpTrashLine: "삭제 칸 테두리 색", chpTrashBg: "삭제 칸 바탕", chpTrashTf: "삭제 칸 모양 변형", chpRand: "다시 섞기 단추 보임(지금 앱은 항상 꺼짐)", chpShuffle: "다시 섞기 누름", chpAddOn: "순위 추가 단추 보임", chpAdd: "순위 추가 누름", chpLab: "값 표시(기본 · 없음 · 모두)", chpReset: "기본값 누름",
  chSub: "카드 부제", chLeg: "범례(색 · 글 · 보임)", chVs: "보기 전환 알약(막대 · 선 …)", chVsOn: "전환 알약 보임", chGearOn: "톱니 단추 보임", chGear: "톱니 누름", chGearBg: "톱니 바탕",
  chDash: "현황 화면인지", ovHdOn: "개요 머리 보임", ovBg: "상태 알약 바탕", ovInk: "상태 알약 글자", ovSt: "상태 알약 글", ovDateOn: "날짜 보임", ovDate: "날짜 글", ovNextOn: "다음 일 보임", ovNext: "다음 일 글", ovWarnOn: "경고 보임", ovWarn: "경고 글", ovActs: "머리 단추 목록", dKindOn: "종류 알약 보임", dKinds: "종류 알약(전체 + 명세 groups)", dPerOn: "기간 알약 보임", dPer: "기간 알약(명세 periods)", dAsOf: "기준일 글", dClock: "시계 글(있을 때만)", dEdOff: "편집 단추 보임", dEdGo: "편집 시작", dEdOn: "편집 중 단추(기본 배치로 · 완료) 보임", dEdReset: "기본 배치로", dEdEnd: "편집 끝",
  chOn: "차트 영역 보임", chBg: "차트 영역 바탕 누름(고른 묶음 풀기)", chOuter: "차트 영역 바깥 상자 CSS", chartNoteOn: "안내 상자 보임", chartNote: "안내 상자 글", secOn: "구역 보임", secList: "구역 목록(제목 · 펼침 · 줄)",
};
const tplNames = (t, pre) => [...new Set([...t.matchAll(new RegExp("\\b" + pre + "([A-Za-z0-9]+)", "g"))].map((m) => m[1]))];
const qNames = [...new Set([...tplNames(CH, "q\\."), ...tplNames(RO, "q\\.").filter((n) => /^ch/.test(n))])].sort();
const topNames = [...new Set([...HEAD.matchAll(/\{\{\s*([A-Za-z_]\w*)\s*\}\}/g), ...TOOL.matchAll(/\{\{\s*([A-Za-z_]\w*)\s*\}\}/g), ...NOTE.matchAll(/\{\{\s*([A-Za-z_]\w*)\s*\}\}/g)].map((m) => m[1]))].filter((n) => !/^(true|false|null)$/.test(n)).sort();
const pool = Object.keys(O).length ? O.chCards.concat(["c1", "c2", "c3", "c6"].map((id) => card(dash({ chPop: id, chSel: id + ":o" }, id === "c3" ? { dc: { c3: { gc: [0, 1, 9] } } } : {}), id))) : [];
const sampleQ = (n) => { for (const q of pool) if (q[n] !== undefined && q[n] !== "" && !(Array.isArray(q[n]) && !q[n].length)) return q[n]; for (const q of pool) if (q[n] !== undefined) return q[n]; return undefined; };
const sampleTop = (n) => { if (vals[n] !== undefined) return vals[n]; if (O[n] !== undefined) return O[n]; return undefined; };
const kind = (v) => v === undefined ? "—" : typeof v === "function" ? "콜백" : Array.isArray(v) ? "목록" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : typeof v === "object" ? "묶음" : "글";
const prev = (v) => v === undefined ? "(해당 때만 줌)" : typeof v === "function" ? "함수" : Array.isArray(v) ? "[" + v.length + "개]" : typeof v === "object" ? "{…}" : typeof v === "string" && v.length > 44 ? v.slice(0, 42) + "…" : String(v);
const rowsQ = qNames.map((n) => { const s = sampleQ(n); return ["q." + n, kind(s), prev(s), MEAN[n] || "(뜻 미기재)"]; });
const rowsT = topNames.map((n) => { const s = sampleTop(n); return [n, kind(s), prev(s), MEAN[n] || "(뜻 미기재)"]; });
const nMiss = rowsQ.concat(rowsT).filter((r) => r[3] === "(뜻 미기재)").length;
const usedQ = new Set(qNames.concat(tplNames(FR, "q\\."), tplNames(ED, "q\\."), tplNames(NU, "q\\."), tplNames(RO, "q\\.")));
const extra = Object.keys(card(O, "c1")).filter((k) => !usedQ.has(k));
cards.push(`<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">17</span><span style="font-size:17px;font-weight:700">입력 값 규격 — 템플릿이 읽는 값 이름</span></div>
<div style="font-size:13px;line-height:1.7;color:${C("회색-8")}">tools/parts/tpl 의 card-chart · card-rows(차트 머리 쪽) · dash-head · dash-tool · chart-note 에서 읽는 값 이름을 생성기가 정규식으로 뽑은 표(이름 · 형 · 예 · 뜻). 값은 chartfeed-lib.js chartCard(카드 하나) · dash-lib.js dashView(카드 묶음 + 머리 줄)가 만들며 이 장은 그 함수를 실제로 불러 얻음. 카드 틀 · 숫자 · 줄 목록 · 편집 값은 C-P07 규격표. <b>뜻을 못 적은 이름 ${nMiss}개</b>.</div>
${th("① 카드 하나의 값(q.)")}${tbl(["이름", "형", "예", "뜻"], rowsQ, [190, 70, 300])}
${th("② 화면 머리 줄 · 안내 상자 값(맨 위 이름)")}${tbl(["이름", "형", "예", "뜻"], rowsT, [190, 70, 300])}
${th("③ chartCard · dashView가 같이 만들지만 이 장의 템플릿이 읽지 않는 카드 값(C-P07 템플릿이 읽는 것 제외)")}<div style="font-size:12px;line-height:1.9;color:${SUB};font-family:ui-monospace,Consolas,monospace">${esc(extra.join(" · "))}</div></section>`);

const H = parseInt(process.argv[3]) || 9000;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>C-P09 대시 부품</title>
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
*:hover{scrollbar-color:${C("회색-3")} transparent}
button,input,select,textarea{font-family:inherit}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-2")};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P09 · 대시 부품 (실제 부품 템플릿)</span><span style="font-size:14px;color:${SUB};line-height:1.7">현황(대시) 화면의 머리 줄 · 차트 카드 · 차트 설정 팝오버. 부품 원본 tools/parts/tpl/dash-head · dash-tool · card-* · chart-note 를 생성기(gen-p09.cjs)가 읽어, 값은 엔진 dashView · chartCard(chartfeed-lib.js · dash-lib.js)를 실제로 불러 받은 것으로 그린 장입니다. 손으로 그린 옛 판(WorkParts1)은 부품 보기 '이전' 탭. 템플릿이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.</span></div>
${cards.join("\n")}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${H}}}'>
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
