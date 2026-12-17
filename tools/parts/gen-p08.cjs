// node gen-p08.cjs <out> [높이] — C-P08 카드 부품 (갤러리 카드) (261213 "손그림이 아니라 실제 앱 부품에서 그리기")
// 그리는 부품 원본 = 앱 카드 보기 마크업 tools/parts/tpl/table-cards.html(DC 템플릿)을 **복사하지 않고 읽어서** 예시 값으로 그린다 — 템플릿이 바뀌면 이 생성기를 다시 돌리면 장이 따라옴(rebuild --check의 gen-p-check가 대조).
// 값 만드는 엔진 = tools/menus/parts/core/04-js.txt(boardVals 카드 구역) · core/05-js.txt(cardImgOf · cardBar · lstRow) · core/06-js.txt(menuItems) · card-lib.js(sheet-parts.json C-P08 줄) — 클래스 메서드 조각이라
//   여기서는 조각을 이어 임시 클래스로 만들어 **부를 수 있는 함수는 실제로 부르고**(cardImgOf · cardBar · lstRow · menuItems · acTint), 줄 → 카드 값 이어 붙이기(boardVals 안 한 덩이)는 엔진 코드와 같은 꼴로 여기서 만듦.
// 그리는 법 = gen-p07과 같음(산출물 .dc.html 안에 템플릿 글을 싣고 renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 sc-for · sc-if · {{값}}을 펼침). 한 장에 같은 템플릿을 여러 장면으로 쓰므로 값 이름 앞에 장면 이름(s01a_…)을 붙임.
// 이전 손그림 판 = git show HEAD:project/C-P08-gallery-parts.dc.html (부품 보기 '이전' 탭).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const V = require("./values/values.json"), VC = V.색, C = (n) => { if (!VC[n]) throw new Error("값 이름 없음: " + n); return VC[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\{\{/g, "{&#8203;{");
const TPLF = path.join(__dirname, "tpl", "table-cards.html");
const TPL = fs.readFileSync(TPLF, "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));   // 값 이름표는 그릴 때 값으로(결과에 이름표를 남기지 않음)
const ENG_DIR = path.join(__dirname, "../menus/parts"), ROOT = path.join(__dirname, "../..");

// ── 엔진 조각으로 임시 클래스(lib-bridge와 같은 방법 + 코어 js 조각) · 날짜는 고정(결과가 날마다 안 바뀌게) ──
const RD = Date;
class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(2026, 11, 13, 12, 0, 0); } static now() { return new RD(2026, 11, 13, 12).getTime(); } }
let src = "";
for (const f of ["core/04-js.txt", "core/05-js.txt", "core/06-js.txt"]) src += "\n" + fs.readFileSync(path.join(ENG_DIR, f), "utf8");
for (const f of fs.readdirSync(ENG_DIR).filter((x) => x.endsWith("-lib.js")).sort()) src += "\n" + fs.readFileSync(path.join(ENG_DIR, f), "utf8");
const Eng = new Function("return (class {" + src + "\n})")();
const ACC = C("파랑-7"), SPEC = { noun: "교재", unit: "권", cardLnOut: true, rowMenu: (r) => [{ label: "표지 그림 업로드", sub: "", d: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M8.5 9.5h.01", pick: () => {} }, { label: "보관으로 이동", sub: "", d: "M21 8v13H3V8M1 3h22v5H1zM10 12h4", pick: () => {} }] };
const eng = (() => {
  global.Date = FD;
  const o = new Eng(); o.state = {};
  Object.assign(o, { SPEC: () => SPEC, COLS: () => [{ name: "표지" }, { name: "전체 분량", type: "num" }, { name: "진도율", type: "num", ratio: true, key: "rate" }], attrText: (r, a) => (r && r[a]) || "", imgDrop: () => ({ dov: () => {}, dlv: () => {}, drop: () => {} }), permOf: () => ({ make: { v: "가능" }, trash: { v: "가능" }, trashKind: "" }), cfMenu: () => [], libAct: () => {}, urlCopyHook: undefined });
  return new Proxy(o, { get(t, k) { if (k in t) return t[k]; if (typeof k === "symbol") return undefined; return () => ""; } });
})();
global.Date = RD;

// ── 값: 카드 한 장(boardVals가 cur.cards.push({…})로 만드는 꼴) ──
const SUB = { 수학: ["파랑-2", "파랑-7.2"], 영어: ["초록-2", "초록-6"], 국어: ["주황-2", "주황-7"], 과학: ["보라-2", "보라-7"], 비교과: ["빨강-2", "빨강-7"], 보관: ["회색-2", "회색-6"] };   // 예시 과목색(앱은 옵션 '과목' 색 — 값은 예시)
// 글 속성 한 줄 · 칩 줄 · 숫자 줄(막대) — boardVals의 l0 map 결과 꼴
const lnT = (t, o) => Object.assign({ chipOn: false, txtOn: true, cbg: "", cink: "", hide: false, t, ink: C("회색-6"), inkIn: "inherit", num: false, w: 0, trIn: "transparent", trOut: "transparent" }, o || {});
const lnChip = (t, bg, ink) => lnT(t, { chipOn: true, txtOn: false, cbg: C(bg), cink: C(ink) });
const lnNum = (t, x, mx, p) => { const bar = p ? eng.cardBar({ rate: x }, "진도율", true, x, mx, { lm: "p" }) : eng.cardBar({}, "전체 분량", true, x, mx, { lm: "n" }); return lnT(t, { num: true, w: bar.w, trIn: bar.trIn, trOut: bar.trOut }); };
const lstOff = eng.lstRow(null, {}, 0, 0, () => 0, {});   // 목록 값 자리(카드 보기에서는 모두 꺼짐) — 엔진 lstRow(null)이 돌려주는 그대로
// VW(보기 설정) → 장면 값: 엔진 boardVals 끝의 한 줄과 같은 식
const VWD = { mode: 1, cs: 1, ar: 2, tp: 0, al: 0, gr: 0, bn: 0, fit: 0, ci: "표지" };
const sceneVals = (VW, secs, extra) => {
  const mode = VW.mode, cardBook = VW.ar > 0;
  return Object.assign({
    cardsOn: true, cardsPb: 24, ctOn: false, ctPills: [], ctKeys: "", ctBulkOn: false, cardSecs: secs, cardMin: [150, 190, 250][VW.cs] || 190,
    cardInfo: false, cardCover: true, cardBook, cardBand: !cardBook, cardLst: mode === 2 ? "1" : "0", lstBw: 420, lstPw: 96,
    cardSqS: VW.ar || mode === 2 ? "0" : (VW.gr || VW.bn ? "2" : "1"), cardBn: !VW.ar && mode !== 2 && VW.bn ? "1" : "0", cardCvH: "auto", cardCvAr: ["auto", "16 / 9", "3 / 4"][VW.ar] || "auto", cardFit: VW.fit === 1 ? "contain" : "cover",
    noun: "교재", addLabel: "+ 교재 추가", addTile: "새 교재",
  }, extra || {});
};
// 줄 하나 → 카드(boardVals의 cur.cards.push 꼴 · 값은 예시)
function card(r, VW, o) {
  o = o || {};
  const gc = (SUB[r.sub] || SUB["보관"]).map(C), CI = eng.cardImgOf({ name: r.name, 표지: r.img || "" }, VW), lines = r.lines || [];
  const lnIn = VW.al === 1 ? VW.ar > 0 : VW.al === 2 ? false : (CI.tpIn && !SPEC.cardLnOut), cap = VW.ar === 1 ? [0, 1, 2][VW.cs] : (VW.al === 1 ? 6 : 3), inside = lnIn && lines.length > 0 && lines.length <= cap;
  const rr = { name: r.name, status: "사용 중" }, items = eng.menuItems(rr).map((m) => Object.assign({}, m, { ink: m.ink === "⟦값:회색-9|글자⟧" ? C("회색-9") : m.ink }));
  const chk = !!o.chk, act = !!o.act, mOn = !!o.menu;
  return Object.assign({
    rsk: r.name, name: r.name, nmT: r.name, nInk: C("회색-9"), bg: gc[0], ink: gc[1], ini: Array.from(r.name)[0], aBg: gc[1],
    showTop: !!r.top, top: r.top || "", showBot: !!r.bot, bot: r.bot || "", lines, lnIn: inside, linesOut: lnIn && lines.length <= cap ? [] : lines,
    ck: chk ? "1" : "0", chk, no: !chk, ring: chk ? "0 0 0 1px " + eng.acTint(ACC, 0.35, 1) : "0 1px 3px rgba(31,30,27,0.12)", ob: act ? "inset 0 0 0 2px " + ACC : "none",
    mShow: true, mOn, mOnS: mOn ? "1" : "0", mItems: mOn ? items : [], dg: o.dg ? "1" : "", dpos: o.dpos || "",
  }, lstOff, CI, { img: r.img ? IMG(r.sub) : "", imgOn: !!r.img, imgS: r.img ? "1" : "0" });
}
// 예시 표지 그림(파란 사각 + 글 — 사진 아님). 색은 값 이름
const IMG = (sub) => { const bg = C((SUB[sub] || SUB["수학"])[0]), ink = C((SUB[sub] || SUB["수학"])[1]); return "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'><rect width='300' height='400' fill='" + bg + "'/><rect x='30' y='40' width='240' height='24' rx='4' fill='" + ink + "' opacity='.35'/><rect x='30' y='84' width='160' height='16' rx='4' fill='" + ink + "' opacity='.25'/><text x='30' y='270' font-size='26' font-family='sans-serif' fill='" + ink + "'>예시 표지</text></svg>"); };
const sec = (cards, o) => Object.assign({ heads: [], cards, gby: "", gdrop: "", add: () => {}, addOn: true, gridOn: true, ind: 0, pt: 0, lcOn: false, lcS: "0" }, o || {});

// ── 예시 줄(사람 이름 없음 · 출판사 · 책 이름은 예시) ──
const BOOK = (name, sub, extra) => Object.assign({ name, sub, top: "예시출판 가", bot: "1-2", lines: [lnChip(sub, SUB[sub][0], SUB[sub][1]), lnT("쓰는 학생 14명"), lnNum("12단원", 12, 20)] }, extra || {});
const VW34 = Object.assign({}, VWD), VW11 = Object.assign({}, VWD, { ar: 0 }), VW169 = Object.assign({}, VWD, { ar: 1 });
const R1 = BOOK("예시 개념서 중등 수학 1-2", "수학"), R2 = BOOK("예시 영어 문법 3", "영어", { top: "예시출판 마", bot: "3", lines: [lnChip("영어", SUB["영어"][0], SUB["영어"][1]), lnT("쓰는 학생 19명"), lnNum("24단원", 24, 24)] }),
  R3 = BOOK("예시 과학 탐구 문제집", "과학", { top: "예시출판 아", bot: "탐구", lines: [lnChip("과학", SUB["과학"][0], SUB["과학"][1]), lnT("쓰는 학생 0명"), lnT("사용 안 함", { ink: C("회색-6") })] }),
  R4 = BOOK("예시 미술 기초", "비교과", { top: "비교과", bot: "초등 1 ~ 3", lines: [lnChip("비교과", SUB["비교과"][0], SUB["비교과"][1]), lnT("수강 학생 12명"), lnT("사용 중", { ink: C("초록-6") })] }),
  R5 = BOOK("예시 국어 독해 2", "국어", { top: "예시출판 나", bot: "2", lines: [lnChip("국어", SUB["국어"][0], SUB["국어"][1]), lnT("쓰는 학생 8명"), lnNum("18단원", 18, 24)] });

const scenes = [];   // { id, vals } — 장면마다 값 묶음
const S = (id, VW, secs, extra) => { const v = sceneVals(VW, secs, extra); scenes.push({ id, v }); return id; };
const put = (id) => TPL.replace(/\{\{(\s*)([A-Za-z_]\w*)/g, (m, sp, r) => (LOOP.has(r) || /^(true|false|null)$/.test(r) ? m : "{{" + sp + id + "_" + r));
const LOOP = new Set([...TPL.matchAll(/ as="(\w+)"/g)].map((m) => m[1]));
const well = (id, w, cls, note) => `<div class="${cls || ""}" style="flex:none;width:${w}px;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:12px;padding:6px 14px 14px;display:flex;flex-direction:column;gap:6px">${note ? `<div style="font-size:12px;font-weight:700;color:${C("회색-7")};padding-top:8px">${esc(note)}</div>` : ""}${put(id)}</div>`;
const grid = (...xs) => `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">${xs.join("")}</div>`;

// 01 카드 · 상태: 세로 3:4 기본 모양 — 평소
S("s01", VW34, [sec([card(R1, VW34), card(R2, VW34), card(R3, VW34), card(R4, VW34)], { addOn: false })]);
// 02 상태 한 줄: 마우스 올림 · 고름 · 지금 줄 · ⋯ 메뉴 열림 · 끌어 옮기는 중
S("s02a", VW34, [sec([card(R1, VW34)], { addOn: false })]);
S("s02b", VW34, [sec([card(R1, VW34)], { addOn: false })]);
S("s02c", VW34, [sec([card(R1, VW34, { chk: true })], { addOn: false })]);
S("s02d", VW34, [sec([card(R1, VW34, { act: true })], { addOn: false })]);
S("s02e", VW34, [sec([card(R1, VW34, { menu: true })], { addOn: false })]);
S("s02f", VW34, [sec([card(R1, VW34, { dg: true })], { addOn: false })]);
// 03 표지 세 모양
const sq = (o) => Object.assign({}, o);
S("s03a", VW11, [sec([card(Object.assign({}, R1, { lines: R1.lines.slice(0, 2) }), VW11), card(Object.assign({}, R2, { lines: R2.lines.slice(0, 2) }), VW11)], { addOn: false })]);
S("s03b", VW169, [sec([card(R1, VW169), card(R2, VW169)], { addOn: false })]);
S("s03c", VW34, [sec([card(R1, VW34), card(R2, VW34)], { addOn: false })]);
// 04 표지 그림(그림 넣은 카드 · 맞추기 · 정사각 · 가로)
const IM = (R) => Object.assign({}, R, { img: "1" });
S("s04a", VW34, [sec([card(IM(R1), VW34), card(R5, VW34)], { addOn: false })]);
S("s04b", Object.assign({}, VW34, { fit: 1 }), [sec([card(IM(R2), Object.assign({}, VW34, { fit: 1 })), card(R2, VW34)], { addOn: false })]);
S("s04c", VW11, [sec([card(IM(Object.assign({}, R1, { lines: R1.lines.slice(0, 2) })), VW11)], { addOn: false })]);
S("s04d", VW169, [sec([card(IM(R1), VW169)], { addOn: false })]);
S("s04e", VW34, [sec([card(R5, VW34)], { addOn: false })]);
// 05 제목 자리 · 정보 켜고 끄기
const T0 = Object.assign({}, VW34, { tp: 0 }), T1 = Object.assign({}, VW34, { tp: 1 }), T2 = Object.assign({}, VW34, { tp: 2 });
S("s05a", T0, [sec([card(R1, T0), card(Object.assign({}, R1, { top: "", bot: "" }), T0), card(Object.assign({}, R1, { top: "", bot: "", lines: [] }), T0)], { addOn: false })]);
S("s05b", T1, [sec([card(R1, T1), card(Object.assign({}, R1, { top: "", bot: "" }), T1), card(Object.assign({}, R1, { top: "", bot: "", lines: [] }), T1)], { addOn: false })]);
S("s05c", T2, [sec([card(R1, T2), card(Object.assign({}, R1, { lines: [] }), T2)], { addOn: false })]);
// 06 속성 줄 모양 · 표지 과목색
const LN = [lnT("수학 · 개념서"), lnChip("개념서", "파랑-2", "파랑-7.2"), lnNum("12단원", 12, 20), lnNum("96%", 0.96, 1, true), lnT("사용 중", { ink: C("초록-6") }), lnT("사용 안 함")];
S("s06", VW34, [sec([card(Object.assign({}, R1, { lines: LN }), VW34, {}), card(Object.assign({}, R1, { name: "예시 지남 표시", lines: [lnT("12월 1일")] }), VW34)], { addOn: false })]);
scenes[scenes.length - 1].v.cardSecs[0].cards[1].lateOn = true;
S("s07", VW34, [sec(["수학", "영어", "국어", "과학", "비교과"].map((s) => card({ name: "예시 " + s, sub: s, top: "예시출판 가", bot: "", lines: [] }, VW34)), { addOn: false })]);
// 08 격자 크기
const six = (VW) => [R1, R2, R3, R4, R5, Object.assign({}, R1, { name: "예시 수학 심화" })].map((r) => card(r, VW));
const VS = Object.assign({}, VW34, { cs: 0 }), VM = Object.assign({}, VW34, { cs: 1 }), VL = Object.assign({}, VW34, { cs: 2 });
S("s08a", VS, [sec(six(VS))]);
S("s08b", VM, [sec(six(VM))]);
S("s08c", VL, [sec(six(VL))]);
// 09 묶음 머리 (한 단 · 두 단 · 빈 묶음)
const head = (label, n, lv) => ({ label, n, lv, ind: (lv - 2) * 16, fs: [14, 13, 12][lv - 2], fs2: [14, 13, 12][lv - 2] - 1, pb: lv === 2 ? 8 : 2, line: lv === 2 ? "1px solid " + C("회색-2") : "0" });
S("s09", VW34, [
  sec([card(R1, VW34), card(Object.assign({}, R1, { name: "예시 수학 심화" }), VW34)], { heads: [head("수학", "2권", 2)], pt: 0, addOn: false, gby: '{"과목":"수학"}' }),
  sec([card(R2, VW34), card(R5, VW34)], { heads: [head("영어", "1권 · 최장 3일 경과", 2)], pt: 24, addOn: false, gby: '{"과목":"영어"}' }),
  sec([], { heads: [head("과학", "0권", 2)], pt: 24, gridOn: false, addOn: true, gby: '{"과목":"과학"}' }),
]);
// 10 추가 칸 · 빈 카드 보기
S("s10a", VW34, [sec([card(R1, VW34), card(R2, VW34)], { addOn: true })], { addTile: "책 검색", addLabel: "책 검색" });
S("s10b", VW34, [sec([card(R4, VW34)], { addOn: true })], { addTile: "과정 추가", addLabel: "과정 추가" });
S("s10c", VW34, [sec([], { addOn: true })], { addTile: "책 검색", addLabel: "책 검색" });
// 11 목록 보기(같은 템플릿 — 표지 자리 28px + 줄 · 앞 칸 · 값 막대 · 배지)
const VWL = Object.assign({}, VW34, { mode: 2, ar: 0 });
const lrow = (r, o) => Object.assign(card(Object.assign({}, r, { lines: [lnT(r.sub + " · 개념서")], top: "", bot: "" }), VWL), o);
S("s11", VWL, [sec([
  lrow(R1, { preOn: true, pre: "2026.03.02", mk: "chip", vS: "1", vOn: true, vW: 60, vTr: "transparent", val: "12단원", bdOn: true, bd: "사용 중", bdBg: C("초록-2") }),
  lrow(R2, { preOn: true, pre: "2026.04.10", mk: "chip", vS: "1", vOn: true, vW: 100, vTr: "transparent", val: "24단원", bdOn: false }),
  lrow(R3, { preOn: true, pre: "2026.05.21", mk: "chip", vS: "1", vOn: true, vW: 0, vTr: "transparent", val: "0단원", bdOn: true, bd: "사용 중지", bdBg: C("회색-2") }),
])], { addOn: true }, { cardLst: "1" });
scenes[scenes.length - 1].v.cardLst = "1"; scenes[scenes.length - 1].v.cardMin = 190;

// ── 장 조립 ──
const SPACE = (n) => `<div style="height:${n}px"></div>`;
const th = (s) => `<span style="font-size:12px;font-weight:700;color:${C("회색-7")}">${esc(s)}</span>`;
const secBox = (no, title, body, where, extra) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:700">${esc(title)}</span></div><div style="display:flex;flex-direction:column;gap:14px">${body}</div><div style="display:flex;gap:32px;align-items:flex-start"><div style="flex:1;min-width:0;font-size:13px;line-height:1.7;color:${C("회색-8")}">${where}</div><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:12px">${extra || ""}</div></div></section>`;
const lab = (t, w) => `<div style="display:flex;flex-direction:column;gap:6px;width:${w}px"><span style="font-size:12px;color:${C("회색-6")}">${esc(t)}</span>`;
const st = (t, id, w, cls) => lab(t, w) + well(id, w, cls) + "</div>";
const note = (t) => `<div style="font-size:12px;line-height:1.7;color:${C("회색-6")}">${t}</div>`;
const li = (arr) => `<ul style="margin:0;padding-left:18px;font-size:12px;line-height:1.8;color:${C("회색-8")}">${arr.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const tbl = (head, rows, w) => `<div style="border:1px solid ${C("회색-2.2")};border-radius:8px;overflow:hidden;background:${C("회색-1")}"><div style="display:flex;background:${C("회색-1.2") === C("회색-1") ? C("회색-2") : C("회색-1.2")};font-size:12px;font-weight:700;color:${C("회색-8")}">${head.map((h, i) => `<span style="${i === 0 ? "width:" + w[0] + "px;flex:none" : (w[i] ? "width:" + w[i] + "px;flex:none" : "flex:1")};padding:6px 10px">${esc(h)}</span>`).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${C("회색-2")};font-size:12px">${r.map((c, i) => `<span style="${i === 0 ? "width:" + w[0] + "px;flex:none;font-family:ui-monospace,Consolas,monospace;color:" + C("회색-8") : (w[i] ? "width:" + w[i] + "px;flex:none;" : "flex:1;") + "color:" + C("회색-6")};padding:5px 10px;word-break:break-all">${esc(c)}</span>`).join("")}</div>`).join("")}</div>`;
const where = (s) => `<b>쓰는 곳</b> · ${esc(s)}`;

const W1 = 700;
const cards = [];
cards.push(secBox("01", "카드 한 장 — 세로 3:4 표지(라이브러리 교재 · 프로그램 기본 보기)", well("s01", 760, "", ""), where("공용 표의 '카드' 보기(라이브러리 처음 보기 · 학교 · 클래스 …). 표지 = 과목색 + 위 글(출판사) · 제목 · 아래 글(시리즈) / 카드 아래 = 속성 줄(칩 · 글 · 숫자 막대). 표지 사진 없이 색 + 글자만."),
  li(["표지 비율 3:4 · 모서리 8px · 그림자 0 1px 3px · 카드 둘레 padding 8px(마우스 올림 · 고름 윤곽이 들어갈 자리).", "표지 색 = 명세 cover(줄) = [바탕, 글자] — 앱은 옵션 '과목' 색, 여기는 값 이름(파랑 · 초록 · 주황 · 보라 · 빨강) 예시.", "속성 줄 = 보기 설정 '표시할 정보' 순서대로 최대 4개(카드) · 칩은 표 칸과 같은 색 칩 · 숫자 칸은 값 막대(보이는 줄 중 가장 큰 값 = 100%) · 상태 칸은 상태 색 글자."])));
cards.push(secBox("02", "카드 상태 — 평소 · 마우스 올림 · 고름 · 지금 줄 · ⋯ 메뉴 · 끌어 옮기는 중",
  grid(st("평소", "s02a", 220), st("마우스 올림", "s02b", 220, "fxh"), st("고름(체크)", "s02c", 220), st("지금 줄(보조창에 열림)", "s02d", 220), st("⋯ 메뉴 열림", "s02e", 330), st("끌어 옮기는 중", "s02f", 220)),
  where("카드 위에 마우스를 올리면 왼쪽 위 고르기(체크) · 오른쪽 위 ⋯ 메뉴 단추가 흐린 유리로 뜸(장면 '마우스 올림'은 :hover를 같은 규칙으로 켠 모양). 체크하면 파란 윤곽 + 연한 바탕, 보조창에 열린 줄은 안쪽 2px 강조 테두리."),
  li(["이 상태들은 앱 카드에 실제로 있는 것(옛 손그림 판은 '화면에 없음 · 제안'이라 적었음).", "⋯ 메뉴 항목은 엔진 menuItems가 돌려준 그대로(열기 · 복제 · 화면 전용 줄 · 삭제).", "끌어 옮기는 줄은 흐려지고(0.4) 놓을 자리에 3px 막대(dpos)가 서는데 이 막대는 끌 때만 나타남."])));
cards.push(secBox("03", "표지 세 모양 — 정사각 1:1 · 가로 16:9 · 세로 3:4",
  grid(st("정사각 1:1 (띠 + 글 한 상자)", "s03a", 460), st("가로 16:9 (책 표지 꼴)", "s03b", 440), st("세로 3:4", "s03c", 440)),
  where("보기 설정 '표지 모양'. 1:1 = 흰 상자 하나에 위 띠(첫 글자 + 위·아래 글) + 글, 16:9 · 3:4 = 책 표지 꼴(제목은 표지 안, 속성은 표지 안에 들어가는 만큼 · 낮은 16:9는 작게 0 · 보통 1 · 크게 2줄만 안에 넣고 나머지는 카드 아래)."),
  li(["카드 폭 = 크기 설정에 고정(작게 150 · 보통 190 · 크게 250), 남는 폭은 줄 끝에 비움.", "C-P37 02 '카드 표지 세 모양'은 앱 화면을 그대로 뜬 사진이고, 이 장은 같은 모양을 템플릿(table-cards.html)에서 그린 것 — 어긋나면 템플릿을 따름."])));
cards.push(secBox("04", "표지 그림 넣기 — 채우기 · 맞추기 · 정사각 · 가로",
  grid(st("세로 · 채우기(색 표지 옆)", "s04a", 440), st("세로 · 맞추기", "s04b", 440), st("정사각 1:1", "s04c", 230), st("가로 16:9", "s04d", 440)),
  where("보기 설정 '표지 그림'을 켠 카드(명세 cardImg). 그림 칸이 있는 줄은 표지 = 그림, 없으면 색 표지. 그림이 있으면 표지 위 글자는 어두운 막 + 흰 글자(그림 색과 상관없이 읽힘)."),
  li(["그림 맞춤 = 채우기(꽉 채우고 가장자리 잘림) · 맞추기(그림 전체).", "그림 = 예시 표지(파란 사각 + 글)이며 실제 사진 아님."])));
cards.push(secBox("05", "제목 자리 · 정보 켜고 끄기 — 표지에 · 아래에 · 둘 다",
  grid(st("제목 표지에 — 전부 켬 · 위·아래 끔 · 제목만", "s05a", 640), st("제목 카드 아래에", "s05b", 640), st("둘 다", "s05c", 440)),
  where("보기 설정 '제목 자리' · '표시할 정보'. 표지에 = 책 표지 꼴, 아래에 = 표지는 글 없이 색 + 아래에 제목, 둘 다 = 표지 안과 아래 모두. '표시할 정보'에서 끄면 위 글(출판사) · 아래 글 · 속성 줄이 빠지고 제목만 남음."),
  li(["3칸 = 전부 켬 · 위(출판사) · 아래(시리즈) 끔 · 정보 줄까지 끔(제목만).", "표 보기와 같은 '표시할 정보' 설정을 같이 씀(표에서 끈 칸은 카드에서도 빠짐)."])));
cards.push(secBox("06", "카드 속 정보 줄 — 글 · 칩 · 값 막대 · 퍼센트 막대 · 상태 · 지남",
  grid(st("속성 줄 여섯 가지 + 지남 표시", "s06", 480)),
  where("카드 아래(또는 표지 안) 속성 줄. 칩 = 옵션 칸의 색 칩, 숫자 칸 = 값 막대(숫자는 가장 큰 값이 꽉 참 · 퍼센트(1 = 100%인 칸)는 값 그대로 + 옅은 바탕 막대), 상태(배지) 칸 = 상태 색 글자, 기한 지남 = 빨강 '지남' 칩."),
  li(["줄 사이 2px · 12px 글. 칩은 카드에 따로 그리지 않고 표와 같은 칩 모양을 씀.", "아래 줄 모양: 글(회색-6) · 칩 · 값 막대 · 퍼센트 막대 · 상태 글자(초록) · 사용 안 함(회색)."])));
cards.push(secBox("07", "표지 과목색", grid(st("수학 · 영어 · 국어 · 과학 · 비교과 (예시 색)", "s07", 900)),
  where("표지 색 쌍(바탕 + 글자). 앱은 설정 › 옵션 '과목'의 색을 읽음 — 여기 색은 값 이름(파랑 · 초록 · 주황 · 보라 · 빨강)으로 정한 예시."), li(["칩 모양은 C-P04a 표 보기, 색 칩 규칙은 C-P0A."])));
cards.push(secBox("08", "카드 격자 — 작게 · 보통 · 크게", `<div style="display:flex;flex-direction:column;gap:14px">${st("작게(최소 폭 150)", "s08a", 1000)}${st("보통(최소 폭 190)", "s08b", 1000)}${st("크게(최소 폭 250)", "s08c", 1000)}</div>`,
  where("격자 = 열 수 고정이 아니라 '최소 폭을 지키며 열 수가 맞춰짐'(repeat(auto-fill, 최소폭)) · 가로 간격 8px · 세로 12px. 맨 끝에 추가 칸이 붙음. (옛 손그림 판의 '한 줄에 9 · 7 · 5장 고정'은 앱 규칙이 아니어서 이 장에서 바로잡음 — 같은 폭이면 작게가 더 많이 들어감.)"),
  li(["이 장에서는 격자 폭을 1000px로 잡아 보였음. 화면 폭에 따라 열 수가 바뀜."])));
cards.push(secBox("09", "묶음 머리 — 그룹화를 켠 카드", grid(st("과목별 묶음(수학 · 영어 · 빈 묶음 과학)", "s09", 820)),
  where("보기 설정 '묶음' 칸. 묶음마다 제목(14px 700) + 개수(13px 회색) + 아래 가는 줄, 묶음 안에서 카드 격자. 같은 칸으로 묶은 값이 0건이어도 빈 묶음 칸(추가 칸만)이 남음 — 끌어 넣기 자리. 날짜 칸이 있으면 머리에 '최장 n일 경과' 요약."),
  li(["옛 손그림 판은 '이 화면의 카드 보기는 묶음 머리가 없다 · 제안'이라 적었음 — 앱에 이미 있어 그림.", "2단 · 3단 묶음은 머리 줄이 안쪽으로 16px씩 들어감."])));
cards.push(secBox("10", "추가 칸 · 빈 카드 보기", grid(st("교재 탭 — 책 검색", "s10a", 440), st("프로그램 탭 — 과정 추가", "s10b", 440), st("카드가 없을 때 — 추가 칸만", "s10c", 300)),
  where("격자 맨 끝 점선 칸(표지 상자 높이 64px · 점선 1px · + 24px) + 이름. 교재 탭 '책 검색', 프로그램 탭 '과정 추가'(addTile). 카드가 하나도 없으면 이 칸만 첫 자리에 남음."),
  li(["줄이 0건인 화면 전체의 빈 안내(E3)는 C-P13 상태 부품 — 이 장은 격자 안 추가 칸만.", "추가 칸 글(addTile)은 명세 noun(교재 · 프로그램 …)에서 만듦: '새 ' + noun."])));
cards.push(secBox("11", "목록 보기 — 같은 템플릿의 줄 모양", grid(st("앞 칸(날짜) · 이름 · 값 막대 · 배지", "s11", 900)),
  where("같은 카드 템플릿에 cardLst='1'을 주면 CSS가 줄 모양으로 바꿈(표지 28px · 이름 · 속성 · 오른쪽 끝 값 막대 · 배지). 앱 화면 그대로 뜬 판은 C-P37 03."),
  li(["이 장면은 템플릿이 목록 줄도 같이 그린다는 확인용 — 목록 줄 설정(앞 칸 · 값 · 배지)은 C-P37 · C-P43 참고.", "한 장면 안에서 마우스 올림 · 칸 폭 끌기 손잡이는 마우스가 있을 때만 보임."])));

// 참고 카드(겹치는 부품은 다시 그리지 않음)
const refCard = (no, title, body) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px dashed ${C("회색-3")};border-radius:16px;padding:18px 28px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:15px;font-weight:700">${esc(title)}</span></div><div style="font-size:13px;line-height:1.8;color:${C("회색-8")}">${body}</div></section>`;
cards.push(refCard("12", "보기 바꾸기 · 카드 크기 팝오버 — C-P37 05 · C-P43 참고", "도구 줄 [레이아웃] 팝오버(보기 방식 · 카드 크기 작게/보통/크게 · 표지 모양 · 제목 자리 · 표지 그림 · 그림 맞춤)는 엔진 코드에 박힌 마크업이며 C-P37 05 '보기 설정 — 표 · 카드 · 목록'(앱에서 뜬 판)과 C-P43(보기 방식 팝오버 부품 viewpop)에 이미 있어 여기 다시 그리지 않음. 카드 크기 줄만 보면: 작게 150 · 보통 190 · 크게 250(최소 폭)."));
cards.push(refCard("13", "공통 부품 — 다시 그리지 않음", "조건 · 정렬 · 표시할 정보 팝오버, 조건 추가 단추, 토글, 저장 안내 띠, 입력, 칩 = 공통 부품 C-P0A · C-P04a(표 보기 헤더 · 행 · 칩 칸) · C-P04b. 빈 화면 · 불러오는 중 · 오류 = C-P13. 카드 편집 카드(정보 카드) = C-P07."));
// 앱에 아직 없음
const nox = (no, title, body, place) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px dashed ${C("주황-7")};border-radius:16px;padding:18px 28px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:center;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:15px;font-weight:700">${esc(title)}</span><span style="height:22px;padding:0 8px;border-radius:4px;background:${C("주황-2")};color:${C("주황-7")};font-size:12px;font-weight:700;display:inline-flex;align-items:center">앱에 아직 없음</span></div><div style="font-size:13px;line-height:1.8;color:${C("회색-8")}">${body}</div><div style="font-size:12px;color:${C("회색-6")}">옛 그림 위치 · ${esc(place)}</div></section>`;
const NO = [
  ["이니셜 자리표(그림도 글도 없는 표지)", "세로 3:4 · 가로 16:9 표지에서 그림이 없고 위 · 아래 글과 제목까지 끄면 앱은 색 표지만 남음 — 첫 글자를 큰 글자로 놓는 '이니셜 자리표'는 정사각 1:1 띠(첫 글자 원)와 목록 줄(28px 칸)에만 있고 책 표지 꼴에는 없음. 추측으로 새로 그리지 않음.", "git show HEAD:project/C-P08-gallery-parts.dc.html — '표지 구성 · 정보 켜고 끄기' 마지막 견본('수 · 예시 개념서 · 이니셜 자리표 (제안)')"],
];
NO.forEach((n, i) => cards.push(nox("14", n[0], n[1], n[2])));

// (a) 쓰는 곳 — sheet-parts.json C-P08 줄 + rebuild --where
const SP = JSON.parse(fs.readFileSync(path.join(__dirname, "sheet-parts.json"), "utf8"))["C-P08"] || [];
const ids = (() => { const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/rebuild.cjs"), "--where"], { cwd: ROOT, encoding: "utf8" }); return (r.stdout.trim().split("\n").pop() || "").trim().split(/\s+/).filter(Boolean); })();
const nameOf = (id) => { try { const m = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/std/manifest", id + ".json"), "utf8")); return String(m.title || "").replace(/\s*—.*$/, "").replace(/^@title$/, "").trim(); } catch (e) { return ""; } };
const users = ids.filter((id) => { const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/rebuild.cjs"), "--where", id], { cwd: ROOT, encoding: "utf8" }); const t = r.stdout || ""; return SP.every((f) => t.indexOf(f) >= 0); });
cards.push(secBox("15", "쓰는 곳 — 부품 파일 · 화면", `<div style="display:flex;flex-direction:column;gap:8px;width:420px"><span style="font-size:12px;color:${C("회색-6")}">sheet-parts.json C-P08 줄 (부품 파일)</span>${tbl(["파일", "구실"], SP.map((f) => [f, "카드 이미지 · 막대 · 숫자 · 카드 글(cardT) · 보조창 목록(embedVals)"]).concat([["parts/tpl/table-cards.html", "카드 격자 마크업(이 장이 그리는 템플릿)"]]), [230])}</div>`,
  where("rebuild --where 로 찾은 화면(출처 표에 " + SP.join(" · ") + "가 들어온 화면): 표준 표 화면 전부 — 카드 보기는 공용 표를 쓰는 모든 화면이 가짐(처음 보기가 카드인 화면 = 라이브러리 · 프로그램 …)."),
  `<div style="font-size:12px;line-height:1.9;color:${C("회색-8")}"><b>${users.length}개</b> — ${users.map((id) => esc(id) + (nameOf(id) ? "(" + esc(nameOf(id)) + ")" : "")).join(" · ")}</div>`));

// (b) 입력 값 규격 표 — 템플릿에서 뽑은 이름 + 예시 값(첫 장면 기준)
const MEAN = {
  cardsOn: "카드 보기를 그릴지", cardsPb: "아래 여백(px) — 고르면 일괄 막대 자리만큼 커짐", ctOn: "목록 체크 합계 줄(목록 보기 오른쪽 끝 체크일 때만)", ctPills: "합계 줄의 상태 알약 목록", ctKeys: "합계 줄 안내 글(키)", ctBulkOn: "일괄 단추 보임", ctBulk: "일괄 단추 누름", ctBulkDis: "일괄 단추 꺼짐", ctBulkTip: "일괄 단추 설명", ctBulkCur: "일괄 단추 커서", ctBulkOp: "일괄 단추 투명도", ctBulkT: "일괄 단추 글",
  cardSecs: "묶음 목록(묶음 없으면 한 덩이)", cardLst: "'1' = 목록 줄 모양", lstBw: "목록 값 막대 폭(px)", lstPw: "목록 앞 칸 폭(px)", lstPreDown: "앞 칸 폭 끌기", lstBarDown: "값 막대 폭 끌기", cardMin: "카드 최소 폭(px) — 작게 150 · 보통 190 · 크게 250", cardSqS: "정사각 모양('1' 띠 · '2' 정보만큼 · '0' 아님)", cardBn: "위 이미지 띠 숨김('1')", cardCvH: "표지 높이(auto)", cardCvAr: "표지 비율(auto · 16 / 9 · 3 / 4)", cardBook: "책 표지 꼴(16:9 · 3:4)", cardBand: "정사각 띠 꼴", cardFit: "그림 맞춤(cover 채우기 · contain 맞추기)", noun: "화면 이름말(교재 · 학교 …)", addLabel: "추가 칸 접근성 글", addTile: "추가 칸 글",
  "g.lcS": "날짜 묶음 열('1')", "g.gby": "묶음 값(JSON)", "g.gdrop": "끌어 넣는 중('1' 가능 · '2' 불가)", "g.pt": "묶음 위 여백(px)", "g.heads": "묶음 머리 목록", "g.lcOn": "날짜 묶음 머리 보임", "g.lcInk": "날짜 묶음 머리 글자색", "g.lcT": "날짜 묶음 머리 글", "g.lcSub": "날짜 묶음 머리 작은 글", "g.gridOn": "카드 격자 보임", "g.ind": "묶음 들여쓰기(px)", "g.cards": "카드 목록", "g.addOn": "추가 칸 보임", "g.add": "추가 칸 누름",
  "h.lv": "머리 단계(2~4)", "h.pb": "머리 아래 여백(px)", "h.ind": "머리 들여쓰기(px)", "h.line": "머리 아래 줄(CSS)", "h.fs": "머리 글 크기", "h.label": "머리 글", "h.fs2": "개수 글 크기", "h.n": "개수 글", "h.xSum": "요약 글", "h.xTOn": "머리 알약 보임", "h.xTBg": "머리 알약 바탕", "h.xTInk": "머리 알약 글자", "h.xTT": "머리 알약 글", "h.xBkOn": "일괄 단추 보임", "h.xBk": "일괄 단추 누름", "h.xBkDis": "일괄 단추 꺼짐", "h.xBkTip": "일괄 단추 설명", "h.xBkCur": "커서", "h.xBkOp": "투명도", "h.xBkT": "일괄 단추 글",
  "b.ckn": "체크 표시('1')", "b.imgS": "그림 있음('1')", "b.dov": "파일 끌어 올림", "b.dlv": "파일 끌어 나감", "b.drop": "파일 놓음", "b.mk": "목록 표시 모양(chip · bar)", "b.vS": "값 막대 있음('1')", "b.name": "줄 이름", "b.rsk": "줄 열쇠", "b.ck": "체크('1'/'0')", "b.dg": "끄는 중('1')", "b.dpos": "놓을 자리 막대('l' · 'r')", "b.dn": "끌기 시작", "b.pick": "카드 누름", "b.ob": "지금 줄 윤곽(box-shadow)", "b.aBg": "강조색(표지 글자색)", "b.preOn": "앞 칸 보임", "b.pre": "앞 칸 글", "b.bg": "표지 바탕", "b.ring": "그림자 · 고름 윤곽", "b.ini": "첫 글자", "b.liBg": "목록 아이콘 바탕(상태 색)", "b.liInk": "목록 아이콘 선 색", "b.liD": "목록 아이콘 모양(메뉴 아이콘 경로)", "b.liDOn": "아이콘 모양 있음", "b.liTOn": "모양 없음 = 첫 글자", "b.imgOn": "그림 보임", "b.img": "그림 주소", "b.chk": "고름(참/거짓)", "b.tog": "체크 누름", "b.nmT": "카드 이름(제목)", "b.mShow": "⋯ 단추 보임", "b.mOnS": "메뉴 열림('1')", "b.mTog": "⋯ 누름", "b.mOn": "메뉴 열림", "b.ink": "표지 글자색", "b.showTop": "위 글 보임", "b.top": "위 글(출판사 등)", "b.showBot": "아래 글 보임", "b.bot": "아래 글(시리즈 등)", "b.tpIn": "제목이 표지 안", "b.nInk": "제목 글자색", "b.lnIn": "속성 줄이 표지 안", "b.lines": "속성 줄 목록(표지 안)", "b.linesOut": "속성 줄 목록(카드 아래)", "b.tpOut": "제목이 카드 아래", "b.lateOn": "지남 칩 보임", "b.vOn": "값 막대 보임", "b.vTr": "값 막대 바탕", "b.vW": "값 막대 채움(%)", "b.val": "값 글", "b.bdOn": "배지 보임", "b.bdBg": "배지 바탕", "b.bd": "배지 글", "b.meOn": "메모 입력 보임", "b.meT": "메모 이름", "b.meV": "메모 값", "b.meStop": "메모 누름 막음", "b.meIn": "메모 입력", "b.meKey": "메모 키", "b.meBlur": "메모 나감", "b.meTxOn": "메모 읽기 글 보임", "b.ceOn": "체크 칸 보임", "b.ce": "체크 단추 목록", "b.mItems": "⋯ 메뉴 항목 목록",
  "m.sep": "위에 구분선", "m.pick": "항목 누름", "m.ink": "글자색", "m.d": "아이콘 경로(Feather)", "m.label": "글", "m.sub": "작은 글",
  "l.chipOn": "칩 보임", "l.cbg": "칩 바탕", "l.cink": "칩 글자", "l.t": "글", "l.txtOn": "글 보임", "l.num": "값 막대 보임", "l.trIn": "표지 안 막대 바탕", "l.trOut": "카드 아래 막대 바탕", "l.w": "막대 채움(%)", "l.ink": "카드 아래 글자색", "l.inkIn": "표지 안 글자색",
  "p.on": "고름", "p.pick": "누름", "p.tip": "설명", "p.bg": "바탕", "p.ink": "글자", "p.label": "글", "p.n": "개수", "s.on": "고름", "s.pick": "누름", "s.bg": "바탕", "s.ink": "글자", "s.wt": "굵기", "s.tip": "설명", "s.t": "글",
};
const sample = (nm) => {
  const v0 = scenes.map((s) => s.v), root = nm.split(".")[0], key = nm.split(".").slice(1).join(".");
  if (!nm.includes(".")) { for (const v of v0) if (v[nm] !== undefined) return v[nm]; return undefined; }
  const pool = { g: (v) => v.cardSecs, h: (v) => [].concat(...v.cardSecs.map((g) => g.heads)), b: (v) => [].concat(...v.cardSecs.map((g) => g.cards)), l: (v) => [].concat(...[].concat(...v.cardSecs.map((g) => g.cards)).map((b) => b.lines.concat(b.linesOut))), m: (v) => [].concat(...[].concat(...v.cardSecs.map((g) => g.cards)).map((b) => b.mItems)), p: (v) => v.ctPills }[root];
  if (!pool) return undefined;
  for (const v of v0) { const x = pool(v).find((o) => o && o[key] !== undefined); if (x) return x[key]; }
  return undefined;
};
const kind = (v) => v === undefined ? "—" : typeof v === "function" ? "콜백" : Array.isArray(v) ? "목록" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : typeof v === "object" ? "묶음" : "글";
const prev = (v) => v === undefined ? "(앱에서 줌 · 이 장에서는 비움)" : typeof v === "function" ? "함수" : Array.isArray(v) ? "[" + v.length + "개]" : typeof v === "object" ? "{…}" : typeof v === "string" && v.length > 40 ? v.slice(0, 38) + "…" : String(v);
const names = [...new Set([...TPL.matchAll(/\{\{\s*([A-Za-z_][\w.]*)\s*\}\}/g)].map((m) => m[1]))].filter((n) => !/^(true|false|null)$/.test(n));
const top = names.filter((n) => !n.includes(".")).sort(), dotted = names.filter((n) => n.includes(".")).sort((a, b) => a.localeCompare(b));
const rowsOf = (L) => L.map((n) => { const s = sample(n); return [n, kind(s), prev(s), MEAN[n] || "(뜻 미기재)"]; });
const nMiss = [...top, ...dotted].filter((n) => !MEAN[n]).length;
// 템플릿이 안 읽는데 엔진이 같이 만드는 카드 값
const used = new Set(dotted.filter((n) => n.startsWith("b.")).map((n) => n.slice(2)));
const extraB = Object.keys(card(R1, VW34)).filter((k) => !used.has(k));
cards.push(`<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">16</span><span style="font-size:17px;font-weight:700">입력 값 규격 — 템플릿이 읽는 값 이름</span></div>
<div style="font-size:13px;line-height:1.7;color:${C("회색-8")}">tools/parts/tpl/table-cards.html 에서 읽는 값 이름을 생성기가 정규식으로 뽑은 표(이름 · 형 · 예 · 뜻). 값은 엔진(core/04-js.txt boardVals 카드 구역 · core/05-js.txt cardImgOf · cardBar · lstRow · core/06-js.txt menuItems)이 만듦. 점 앞 글자 = 반복 이름: g 묶음 · h 묶음 머리 · b 카드 · l 속성 줄 · m ⋯ 메뉴 항목 · p 합계 알약 · s 체크 단추. <b>뜻을 못 적은 이름 ${nMiss}개</b>.</div>
${th("① 장면 값(맨 위 이름)")}${tbl(["이름", "형", "예", "뜻"], rowsOf(top), [190, 70, 260])}
${th("② 반복 안 값(g · h · b · l · m · p · s 점 이름)")}${tbl(["이름", "형", "예", "뜻"], rowsOf(dotted), [190, 70, 260])}
${th("③ 엔진이 같이 만들지만 이 템플릿이 읽지 않는 카드 값")}<div style="font-size:12px;line-height:1.9;color:${C("회색-6")};font-family:ui-monospace,Consolas,monospace">${esc(extraB.join(" · "))}</div></section>`);

// 장면 CSS — 엔진 카드 CSS(core/01-markup.txt)에서 카드 관련 줄만 읽음 · :hover · 파일 끌기([data-dov])는 장면용 클래스(fxh · fxd)로 켬
const CSS0 = fs.readFileSync(path.join(ENG_DIR, "core/01-markup.txt"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));
const cssLines = CSS0.split("\n").filter((l) => /\.lbc|\.lbadd|\.lst-|\[data-lst|\[data-lc|\.lbm|\.lbgo|\.lbmi|\[data-dg|\[data-gdrop|\.ck-pill|\.ck-seg|\.ck-memo|\.lbnew|\.lbb:/.test(l) && !/^\s*(<|\{\{)/.test(l) && /[{}]/.test(l) && !/\.tbx-|\.aicw|@keyframes|\.hlp|\.ier|\.nwflash/.test(l.replace(/\.tbx-row:hover \.lbm/g, "")));
const css = cssLines.map((l) => l.replace(/\/\*[\s\S]*?\*\//g, "")).join("\n");
const emu = []; css.replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, body) => { sel.split(",").forEach((s) => { s = s.trim(); if (/:hover/.test(s) && /\.lbc|\.lbm/.test(s) && !/\.tbx-row/.test(s)) emu.push(".fxh " + s.replace(/:hover/g, "").replace(/^\.fxh \.lbc\b/, ".fxh .lbc") + "{" + body + "}"); if (/\[data-dov="1"\]/.test(s)) emu.push(s.replace(/\.lbc\[data-dov="1"\]|\[data-dov="1"\]/, ".fxd .lbc") + "{" + body + "}"); }); return m; });
const CSSALL = css + "\n/* 장면용(마우스 올림 · 파일 끌기를 같은 규칙으로 켬) */\n" + emu.join("\n");

// ── 장 문서 ──
const vals = {}; scenes.forEach((s) => Object.entries(s.v).forEach(([k, v]) => { vals[s.id + "_" + k] = v; }));
const H = parseInt(process.argv[3]) || 9000;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>C-P08 카드 부품</title>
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
${CSSALL}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-1.2") === "#FFFFFF" ? C("회색-2") : C("회색-1.2")};color:${C("회색-9")};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P08 · 카드 부품 (실제 부품 템플릿)</span><span style="font-size:14px;color:${C("회색-6")};line-height:1.7">공용 표의 카드 보기 마크업 tools/parts/tpl/table-cards.html 을 생성기(gen-p08.cjs)가 읽어 예시 값으로 그린 장입니다 — 값 꼴은 엔진(core 04 · 05 · 06 js 조각 · card-lib.js)이 만드는 그대로. 손으로 그린 옛 판은 부품 보기 '이전' 탭. 템플릿이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다. 짝 화면: C-S08.</span></div>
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
