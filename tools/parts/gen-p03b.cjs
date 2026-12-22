// node gen-p03b.cjs <out> [높이] — C-P03b 틀 부품 · 헤드 · 보조창 (261213 "부품 장을 실제 코드에서 그리기" 묶음 C)
// 앱이 쓰는 원본을 **복사하지 않고 읽어** 예시 값으로 그린다 — 원본이 바뀌면 이 생성기를 다시 돌리면 장이 따라옴.
//  · 보조창 = project/Full.dc.html 틀:본문의 <aside> 껍데기 + tools/parts/tpl/aside-head · aside-props · aside-media · aside-embed · aside-feed · aside-foot
//  · 화면 머리 = Full 틀:타이틀 + tools/menus/parts/title-row.html(+ lk-btns) + 엔진 02-markup의 설정 줄(sbOn, 템플릿 없이 엔진에 박힌 마크업을 표지로 읽음)
//  · 예시 값 = 엔진 lib(tools/menus/parts/aside-lib.js · card-lib.js · confirm-lib.js · core 05-js headTools/sbTools)의 실제 함수를 불러 만듦(lib-bridge) — 모양을 추측하지 않음
// 그리는 법: 산출물 안에 템플릿 글을 싣고 renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 sc-if · sc-for · {{값}}을 펼침. 한 템플릿을 여러 번 쓰므로 값 이름 앞에 접두(c01_a_ …)를 붙임.
// 이전 손그림 판 = tools/parts/p03/old/C-P03b-01~08.html (앱에 아직 없는 칸은 그대로 두고 '앱에 아직 없음' 표시).
const fs = require("fs"), path = require("path");
const L = require("./p03-lib.cjs");
const LB = require("./lib-bridge.cjs");
const { C, esc, card, stage, cap, notYet, specCard, usesCard, page, names, SUB, MID, INK, LINE, OFFW, ACC } = L;

// ── 엔진 부품을 불러 쓰기 위한 받침(엔진 본체가 하는 일 가운데 값 만들기에 필요한 것만 가짜로) ──
/* accRes(학원 색 변수 → hex)도 core/04-js.txt 원본 그대로 뜸(gen-a-lib과 같은 길) */
const ACCM = fs.readFileSync(path.join(__dirname, "../menus/parts/core/04-js.txt"), "utf8").match(/^  (accRes\(c\) \{.*\})[ \t]*(?:\/\*.*)?$/m);
LB.accRes = ACCM ? new (new Function("return (class{" + ACCM[1] + "})")())().accRes : (c) => c;
const CFG = { fl: { rules: [] }, so: [], gr: [], vw: { mode: 0 } };
let COLSV = [];
const MOCK = { state: {}, cfgOf: () => CFG, COLS: () => COLSV, SPEC: () => ({}), lnkCol: () => null, stuColQ: () => false, rowKey: () => "k", sk: () => "k", staffCol: () => false, refColQ: () => false, optMArm() {}, hlpTog() {}, ieGo() {}, setState() {}, flash() {}, today: () => "2026-12-13", optCur: () => null, optChip: () => null };
for (const k in MOCK) if (!(k in LB)) LB[k] = MOCK[k];
const ENG = "tools/menus/parts/core/02-markup.txt", E05 = "tools/menus/parts/core/05-js.txt";
const ENGC = new (new Function("return (class{" + L.block(E05, "  headTools(accent)", "  // 설정 줄 버튼") + L.block(E05, "  sbTools(accent)", "  sbOn()") + L.block(E05, "  icn() {", "\n") + "})")())();
const GA = require("./gen-a-lib.cjs");   /* OPTPAL0(옵션 색 목록)는 core/04-js.txt에 있음(261214 위치 바뀜) — gen-a-lib이 뜬 글을 그대로 씀 */
Object.assign(ENGC, { OPTPAL0: () => eval(GA.OPTPAL0), state: { stab: 0, pop: null }, dirtyOf: () => ({}), sbOn: () => false, sbToggle() {}, openPrint() {}, cfgOf: () => CFG, nvw: (x) => x, ckIcon: LB.ckIcon, isChart: () => false, popFrom() {}, segMake: LB.segMake, flash() {}, manyTool: () => [] });   /* segMake = 설정 줄 첫 묶음(sbLy)의 회색 틀 묶음 값 */

// ── 템플릿 글 · 값 이름 접두 붙이기 ──
const TP = {}; for (const n of ["head", "props", "foot", "embed", "feed", "media"]) TP[n] = L.tpl("aside-" + n);
const TR = fs.readFileSync(path.join(L.ROOT, "tools/menus/parts/title-row.html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));
const SBROW = L.block(ENG, '<sc-if value="{{sbOn}}"', "<!-- ▲표:타이틀 -->");
const FB = L.frame("본문"), ASIDE_OPEN = FB.slice(FB.indexOf("<aside"), FB.indexOf("<!-- ○자리:보조창"));
const ASPB = L.block(ENG, '<div class="aspb"', "<!-- ○자리:보조창-위");
const FT = L.frame("타이틀");
const loopVars = (t) => new Set([...t.matchAll(/\bas="([^"]+)"/g)].map((m) => m[1]));
const pre = (t, P) => { const lv = loopVars(t); return t.replace(/\{\{\s*([A-Za-z_]\w*)((?:\.\w+)*)\s*\}\}/g, (m, a, b) => (a === "true" || a === "false" || a === "null" || lv.has(a)) ? m : "{{" + P + "_" + a + b + "}}"); };
const vals = {};
const give = (P, obj) => { for (const k in obj) vals[P + "_" + k] = obj[k]; };
const base = (text, P, obj) => { const lv = loopVars(text), top = names(text).filter((n) => !n.includes(".") && n !== "true" && n !== "false" && !lv.has(n)); const d = {}; top.forEach((n) => { d[n] = ""; }); give(P, d); give(P, obj); };   // 템플릿이 받는 값 이름마다 값을 줌(안 쓰는 상태는 빈 값)

// ── 보조창 한 개: 틀 <aside> + 머리 + 몸통(그림 · 속성 · 끼움) + 바닥 ──
const acc = C("파랑-7");
const asideFrame = { asPg: "0", asPgDr: "0", asideCls: "", asideLabel: "보조창", asPgW: 0, asideW: 380, asideDisp: "flex" };
const TABS = ["정보", "기록", "등록", "알림톡"];
const ahBase = (o) => Object.assign({ actsOn: false, actsRowOn: false, acts: [], pgOn: false, pgBackT: "학생 목록", pgBtnOn: true, label: "학생 보조창", title: "예시 학생 A",
  tView: true, tEdOn: false, tV: "", tCur: "default", tTip: "", nwOn: false, nwV: "", nwPh: "이름", nwErr: "0", nwLine: "1px solid " + C("회색-3"), errOn: false, errT: "",
  bOn: true, bT: "재원", bBg: C("초록-6") + "1F", bInk: C("초록-6"), bTip: "", info: "예시중학교 · 중2",
  tabsOn: true, lineOn: false, tabs: TABS.map((label, i) => ({ label, on: i === 0, line: i === 0 ? acc : "transparent", ink: i === 0 ? C("회색-9") : C("회색-6"), weight: i === 0 ? 700 : 500 })),
  mOn: true, cmX: "false", cmBg: "transparent", mtOn: false, ftOn: false, ftInk: C("빨강-7"), ftErr: "0" }, o || {});
const icoStu = { cls: "", bg: C("파랑-2"), ink: C("파랑-7"), t: "예", tOn: true, dOn: false, imgOn: false, can: false, cur: "default", tip: "" };
const secs = (G, S, mode, from) => { LB.state = S || {}; CFG.vw.mode = mode || 0; return LB.asSecs(G, { S: LB.state, sel0: { name: "예시 학생 A" }, accent: acc }, from || 0); };
const chipCols = { 수업: [C("초록-2"), C("초록-6")], 재무: [C("주황-2"), C("주황-7")] };
const asideHtml = (P, o) => {   // o = { parts: ["head","media","props","embed","foot"], ah, em, aIco, top(추가 값), h }
  const parts = o.parts, tx = [];
  let html = ASIDE_OPEN;
  if (parts.includes("head")) html += o.headFix ? TP.head.replace("position:fixed;left:{{cmX}}px;top:{{cmY}}px", o.headFix) : TP.head;   /* headFix = ⋯ 메뉴(원본은 position:fixed)를 그림 안 자리에 앉히는 글 바꿈 — 그림에서만 */
  html += ASPB; if (parts.includes("media")) html += TP.media; if (parts.includes("props")) html += TP.props; if (parts.includes("embed")) html += TP.embed; if (o.extraBody) html += o.extraBody; html += "</div>";
  if (parts.includes("foot")) html += TP.foot;
  html += "</aside>";
  base(html, P, Object.assign({ accent: acc, aIco: o.aIco || icoStu, ah: o.ah || ahBase(), em: o.em || { on: false }, fdInE: LB.fieldEditCss(), fdInL: LB.fieldInCss("L"), fdInC: LB.fieldCellCss(), fdBare: LB.fieldBareCss(), fdBox: LB.fieldBoxCss(), chipM: LB.optChipCss("M"), asRowOn: true, chgBack: false }, asideFrame, o.top || {}));
  return `<div style="display:flex;width:380px;height:${o.h || 560}px;flex:none;box-shadow:0 0 0 1px ${LINE}">${pre(html, P)}</div>`;
};
const panel = (t, inner) => `<div style="display:flex;flex-direction:column;gap:8px;flex:none"><div style="font-size:12px;font-weight:700;color:${C("회색-8")}">${t}</div>${inner}</div>`;
const row3 = (...p) => stage(p.join(""), { gap: 24 });

// ── 화면 머리: 틀:타이틀 + title-row(+ 설정 줄) ──
const IC = ENGC.icn();
const TIC = "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75";
const CHARTIC = "M18 20V10M12 20V4M6 20v-6", SHAREIC = TIC;
const tabsOf = (L0) => L0.map(([label, ip, on, extra]) => Object.assign({ label, ip, on, k: label, disp: "inline-flex", line: on ? acc : "transparent", ink: on ? C("회색-9") : C("회색-6"), weight: on ? 700 : 500 }, extra || {}));   // line: 움직이는 밑줄 막대는 JS(tabsFit)가 놓음 — 그림에서는 같은 자리에 밑줄을 줌
const headVals = (o) => Object.assign({ accent: acc, pgMain: "0", titleIcCls: "", titleIcTip: "", titleIcCur: "default", titleIcCan: false, titleIcon: TIC, titleText: "학생", helpBg: "transparent", helpOn: false, helpT: "", pgSubD: "none", pgSubL: "", pgSubV: "", nextD: "none", nextL: "", nextTip: "", stepD: "none", stepT: "",
  uvIs: false, uvPlusOn: true, uvOpen: false, tmOn: false, tsIcOn: true, tsIcC: C("회색-6"), tsOn: false, chDash: false, pmOn: false, scOn: false, lkBtns: [], addDisp: "flex", amHas: "false", amExp: "false", addBusyA: "false", addBusyTip: "", addCur: "pointer", addOp: "1", addBg: acc, addInk: C("회색-1"), addSh: "none", addBtnT: "+ 학생 추가", addTipOn: false, amOn: false, sbOn: false, sbTools: [], sbLy: [], dAny: false }, o || {});
const toolsOf = (S, chart, cfg, dirty, sbOn) => { ENGC.state = Object.assign({ stab: 0, pop: null }, S || {}); ENGC.isChart = () => !!chart; ENGC.dirtyOf = () => dirty || {}; ENGC.sbOn = () => !!sbOn; Object.assign(CFG, { fl: { rules: [] }, so: [], gr: [], vw: { mode: 0 } }, cfg || {}); return { tools: ENGC.headTools(acc), sbTools: ENGC.sbTools(acc), sbLy: ENGC.sbLy() }; };
const titleHtml = (P, o, sb) => {
  const inner = TR + (sb ? SBROW : "");
  const html = FT.replace(/<!-- ○자리:타이틀[^\n]*\n<!-- ●자리:타이틀 -->/, inner);
  if (html === FT) throw new Error("틀:타이틀 자리를 못 찾음");
  base(html, P, headVals(o));
  return `<div style="width:${o.w || 1180}px;flex:none;background:${C("회색-1")};box-shadow:0 0 0 1px ${LINE};position:relative;${o.minh ? "min-height:" + o.minh + "px;" : ""}">${pre(html, P)}</div>`;
};
const tabsStd = (cardAt) => tabsOf([["재원생 4", cardAt === 0 ? IC.card : IC.tbl, true], ["신규문의 1", IC.tbl, false], ["수강 예정 1", IC.tbl, false], ["등록 보류 1", IC.tbl, false], ["퇴원 1", IC.tbl, false], ["학생 현황", CHARTIC, false], ["전체 8", IC.tbl, false]]);

// ═════════ 카드 ═════════
const OLD = (n) => L.old("C-P03b", n);
const oldAbout = (n) => { const m = OLD(n).match(/line-height:1\.6;margin-top:2px[^"]*">([\s\S]*?)<\/div>/); return m ? m[1] : ""; };   // 옛 카드 설명 글(규칙 글은 지우지 않음)
const cards = [];
const hd = (P, o, sb) => titleHtml(P, o, sb);
const hdr = (P, tabs, o, sb) => hd(P, Object.assign({ tabs }, o || {}), sb);

// 01 헤드 · 화면 머리
{ const t = toolsOf({ stab: 0 });
  cards.push(card("01", "헤드 · 화면 머리", oldAbout(1) + `<br><b>앱 원본</b> · 제목 줄 = project/Full.dc.html 틀:타이틀(제목 · 아이콘 · (?) 안내) · 탭 · 도구 줄 · 주 버튼 = tools/menus/parts/title-row.html(엔진 머리 줄) · 머리 단추 = tools/parts/lk-btns.html. 앱의 탭 밑줄은 JS가 탭 폭을 재어 놓는 막대(tabsFit)이고, 이 장에서는 같은 자리에 밑줄로 보임.`,
    stage(hdr("c01", tabsOf([["전체 8", IC.tbl, true], ["재원 5", IC.tbl, false], ["등록 보류 2", IC.tbl, false], ["퇴원 1", IC.tbl, false]]), { tools: t.tools }, false)))); }

// 02 보조창 틀 · 기준 (보기 · 칸 하나 고치는 중 · 새 줄 쓰는 중 · 경고 말풍선)
{ COLSV = [{ name: "수업", chip: () => chipCols.수업 }, { name: "재무", chip: () => chipCols.재무 }];
  const G = [{ title: "기본 정보", rows: [{ id: "school", k: "학교", v: "예시중학교" }, { id: "grade", k: "학년", v: "중2" }, { id: "ph", k: "연락처", v: "010-0000-0001" }] }, { title: "관련 항목", rows: [{ id: "cls", k: "수업", v: "수학 A반 · 월·수 16:00" }, { id: "fin", k: "재무", v: "12월 수강료 미납 1건" }] }];
  const sv = secs(G, {}, 0), sEd = secs(G, { ie: "ph", ed: { ph: "010-0000-00" } }, 1);
  const bad = sEd[0].rows.find((r) => r.id === "ph"); bad.errOn = true; bad.errT = "번호가 짧아요. 010-0000-0000 꼴로 적어 주세요.";   // 문구 = core 06-js phErr(번호가 짧을 때) · 표시 칸 r.errOn/r.errT는 템플릿이 받는 값
  const a1 = asideHtml("c02_a", { parts: ["head", "props"], ah: ahBase({ tabsOn: false, lineOn: true, secs: sv, propsOn: true }) });
  const a2 = asideHtml("c02_b", { parts: ["head", "props"], ah: ahBase({ tabsOn: false, lineOn: true, secs: sEd, propsOn: true, bT: "재원" }) });
  const a3 = asideHtml("c02_c", { extraBody: `<div style="font-size:12px;line-height:1.6;color:${SUB}">이름 아래 입력 칸 줄(학교 · 연락처 …)은 엔진 마크업(02-markup 표:보조창 새 줄 칸)이 그림 — 이 장의 부품 밖.</div>`, parts: ["head", "props", "foot"], ah: ahBase({ tabsOn: false, lineOn: true, bOn: false, tView: false, nwOn: true, nwErr: "1", nwLine: "1px solid " + C("빨강-6"), errOn: true, errT: "필수 항목입니다. 값을 입력해 주세요.", info: "새 학생", mOn: false, pgBtnOn: false, secs: [], propsOn: false, ftOn: true, ftTempOn: true, ftMsg: "", ftErr: "1" }) });
  const t = OLD(2), i3 = t.indexOf('<div style="display:flex;flex-direction:column;gap:8px"><div style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">3) '); let d = 0, e = i3; for (let k = i3; k < t.length; k++) { if (t.startsWith("<div", k)) d++; else if (t.startsWith("</div>", k)) { d--; if (d === 0) { e = k + 6; break; } } }
  const warn = t.slice(i3, e).replace(/\{\{accent\}\}/g, acc);
  base(warn, "c02_w", { accent: acc });
  cards.push(card("02", "보조창(서랍) 틀 · 기준", oldAbout(2) + `<br><b>앱 원본</b> · 껍데기 = project/Full.dc.html 틀:본문의 &lt;aside&gt;(기준 폭 380, 폭 조절 손잡이) · 머리 = tools/parts/tpl/aside-head.html · 칸 줄 = aside-props.html(값 asSecs) · 바닥 = aside-foot.html. 앱은 보기 → 칸을 누르면 그 줄만 입력칸(저장은 Enter · 바깥 누르기, 따로 [편집] 단추 없음), 새 줄은 이름 칸 + 바닥 [취소 · 임시 저장 · 저장]. 오른쪽 끝 4)는 앱에 아직 없는 '저장 안 됨 경고 말풍선'이라 옛 판 그대로 둠.`,
    row3(panel("1) 보기 — 값은 글, 칸을 누르면 입력칸으로", a1), panel("2) 칸 하나 고치는 중 — 파란 테두리 입력 · 오류 안내", a2), panel("3) 새 줄 쓰는 중 — 이름 칸 + 바닥 취소 · 저장", a3), panel("4) 저장 안 됨 경고 말풍선 — 앱에 아직 없음(옛 판)", warn.replace(/^<div[^>]*><div[^>]*>[^<]*<\/div>/, "").replace(/<\/div>$/, "")))));
}

// 03 상태 뱃지 · 알약 — 앱에 4가지 알약(읽기 · 저장됨 · 편집 중 · 저장 안 됨) 없음
cards.push(notYet("C-P03b", 3, "03", "상태 뱃지 · 알약", "앱 보조창 머리의 배지(aside-head ah.bOn · 모서리 4px 사각 점 + 글)는 줄 자체의 상태(재원 · 퇴원 등)를 보이는 것이고, 읽기 · 저장됨 · 편집 중 · 저장 안 됨 4가지 999px 알약은 aside-lib · tpl · Full 틀 어디에도 없음(실제 배지는 04번에서 보임)."));

// 04 보조창 머리 한 모양 · 학생 보조창
{ COLSV = [];
  const G = [{ title: "기본 정보", rows: [{ id: "school", k: "학교", v: "예시중학교" }, { id: "grade", k: "학년", v: "중2" }, { id: "ph", k: "연락처", v: "010-0000-0001" }] }];
  LB.state = {};
  const EN = { id: "enr", t: "수강", unit: "건", kinds: ["list"], rows: () => [{ k: "a", name: "수학 A반", st: "수강 중" }, { k: "b", name: "영어 B반", st: "수강 중" }], key: (x) => x.k, line: (x) => ({ t: x.name, s: "12월 1일 - 2월 28일 · 월·수 16:00", b: x.st, bBg: C("초록-2"), bInk: C("초록-6") }), none: "수강이 없습니다", perm: { add: true, edit: true }, add: { t: "수강등록", go() {} } };
  const em = LB.embedVals(EN, {});
  const tabsAt = (i) => TABS.map((label, j) => ({ label, on: j === i, line: j === i ? acc : "transparent", ink: j === i ? C("회색-9") : C("회색-6"), weight: j === i ? 700 : 500 }));
  const a1 = asideHtml("c04_a", { h: 440, parts: ["head", "props"], ah: ahBase({ secs: secs(G, {}, 0), propsOn: true }) });
  const a2 = asideHtml("c04_b", { h: 440, parts: ["head", "props"], ah: ahBase({ tView: false, tEdOn: true, tV: "예시 학생 A", tabs: tabsAt(0), secs: secs(G, {}, 0), propsOn: true }) });
  const a3 = asideHtml("c04_c", { h: 440, parts: ["head", "embed"], ah: ahBase({ tabs: tabsAt(2), propsOn: false }), em });
  cards.push(card("04", "보조창 머리 한 모양 · 학생 보조창", oldAbout(4) + `<br><b>앱 원본</b> · 머리(아이콘 · 이름 20/700 · 상태 배지 · 정보 줄 · ⋯ · 확대) + 탭줄 = tools/parts/tpl/aside-head.html. 등록 탭의 수강 목록 = aside-embed.html(값 embedVals, card-lib.js). 옛 판의 '뒤로 없음 · 밑줄형 탭줄'이 앱의 aside-head 탭줄이고, 상태는 점 + 글이 아니라 모서리 4px 사각 점 배지(03번 참고).`,
    row3(panel("정보 탭 — 머리 + 칸 줄", a1), panel("이름을 눌러 고치는 중(tEdOn)", a2), panel("등록 탭 — 수강 2건 + 수강등록(끼움 목록)", a3))));
}

// 04b 머리 동작 — 보조창 머리 동작 줄은 끔 · 선언한 동작은 모두 ⋯ 메뉴로 (aside-head-acts · page-aside 261214 · 대표 261214 "머리 단추 없음")
{ const IC2 = { chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", plus: "M12 5v14M5 12h14", trash: "M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" };
  const items = [{ label: "상담 잡기", d: IC2.chat, sub: "", ink: C("회색-9"), pick: () => {} }, { label: "수강등록", d: IC2.plus, sub: "", ink: C("회색-9"), pick: () => {} }, { label: "삭제", sep: true, d: IC2.trash, sub: "", ink: C("빨강-7"), pick: () => {} }];
  const top = { cmOn: true, cmX: 0, cmY: 0, cmT: "학생 보조창", cmItems: items };
  const sh = asideHtml("c04b_a", { h: 360, parts: ["head"], headFix: "position:absolute;right:56px;top:52px", ah: ahBase({ tabsOn: false, cmBg: C("회색-2"), cmX: "true" }), top });
  const sh0 = asideHtml("c04b_b", { h: 360, parts: ["head"], ah: ahBase({ tabsOn: false, mOn: false }) });
  cards.push(card("04b", "머리 동작 — 머리 단추 없음 · 선언한 동작은 모두 ⋯ 메뉴로", `보조창 머리에는 동작 단추 줄이 <b>없음</b>(대표 261214 "머리 단추 없음") — 명세 <code>aside.head.actions</code>로 선언한 동작(주 · 보조 · 더보기)은 <b>모두 ⋯ 메뉴</b>에 한 줄씩 나오고, 개별 페이지(⤢)도 같음. 동작 한 개 = <code>{ label, go }</code> 또는 <code>{ label, winOpen: '창 키', ctx(줄) }</code>(공용 창 consult · enroll · makeup · sendCheck를 엶, C-P51). 선언이 없으면 ⋯도 없음.<br><b>앱 원본</b> · 머리 = tools/parts/tpl/aside-head.html(⋯ = <code>mOn</code> · 메뉴 = <code>cmOn · cmItems</code>) · 값 = tools/menus/parts/aside-lib.js(actRead · 동작 줄 끔 <code>ah.actsOn = false</code>).`,
    row3(panel("동작을 선언한 보조창 — ⋯ 누른 모양(메뉴는 앱에서 화면에 뜸 · 여기선 머리 아래)", sh), panel("동작 선언이 없을 때 — ⋯ 없음", sh0))));
}

// 05 도구 줄 — 앱은 머리 오른쪽에 검색 · 보기 설정 · 인쇄 · 주 버튼, '보기 설정'을 켜면 아래 설정 줄(필터 · 정렬 · 그룹화 · 숨기기 · 레이아웃)
{ const tb = tabsOf([["재원생 4", IC.tbl, true], ["신규문의 1", IC.tbl, false], ["학생 현황", CHARTIC, false], ["전체 8", IC.tbl, false]]);
  const A = toolsOf({ stab: 0 }, false, null, null, false);
  const B = toolsOf({ stab: 0, pop: "t1" }, false, { fl: { rules: [1] }, so: [1], gr: [] }, { t1: true }, true);
  cards.push(card("05", "도구 줄 · 앱 머리 오른쪽", oldAbout(5) + `<br><b>앱 원본</b> · 머리 오른쪽 = title-row.html의 tools(headTools: 검색 · 보기 설정 · 인쇄 · core 05-js) + 주 버튼 · 설정 줄 = 엔진 02-markup 표:타이틀의 sbOn 줄(템플릿 없이 엔진에 박힌 마크업, 초기화 · 저장 / 켜진 조건 칩 tonL / sbTools: 필터 · 정렬 · 그룹화 · 숨기기 · 레이아웃 아이콘만 · 개수 배지 — 데이터베이스 · 대시보드 세그먼트는 레이아웃 창 맨 위로, 대표 261221). 앱은 옛 글의 도구 7개를 이렇게 나눠 두었음 — 켜진 도구는 강조 색 글자 · 개수는 그룹화에만, 바뀐 뒤 저장 안 한 도구는 주황 + 초기화 · 저장 단추.`,
    stage(panel("기본 — 검색 · 보기 설정 · 인쇄 · + 추가", hdr("c05_a", tb, { tools: A.tools }, false)) + panel("보기 설정을 켠 설정 줄 — 필터 · 정렬 걸림(강조 색 글자), 필터는 저장 안 한 변경(주황)", hdr("c05_b", tb, { tools: B.tools, sbOn: true, sbTools: B.sbTools, sbLy: B.sbLy, dAny: true }, true)), { gap: 28 })));
}

// 06 탭 · 학생 메뉴 탭 순서
cards.push(card("06", "탭 · 학생 메뉴 탭 순서", oldAbout(6) + `<br><b>앱 원본</b> · title-row.html의 tabs(값 t.label · t.ip(앞 아이콘 경로) · t.on · t.line · t.ink · t.weight, core 06-js가 만듦). 표 아이콘 = IC.tbl · 카드 아이콘 = IC.card(core 05-js icn()).`,
  stage(panel("1) 모두 표", hdr("c06_a", tabsStd(-1), { tools: toolsOf().tools }, false)) + panel("2) 재원생만 보기를 카드로 바꾼 모양(다른 탭은 그대로 표)", hdr("c06_b", tabsStd(0), { tools: toolsOf().tools }, false)), { gap: 28 })));

// 07 탭 · '… n개 더' 메뉴
{ const all = tabsStd(-1).map((t, i) => (i >= 4 ? Object.assign(t, { disp: "none" }) : t)), hid = all.slice(4);
  cards.push(card("07", "탭 · '… n개 더' 메뉴", oldAbout(7) + `<br><b>앱 원본</b> · title-row.html의 tmOn · tmN · tmOpen · tmItems(감춘 탭을 메뉴로) — 값은 core 06-js가 만들고 감추기(tHide)는 tabsFit이 탭 폭을 재어 정함.`,
    stage(hdr("c07", all, { tools: toolsOf().tools, tmOn: true, tmN: hid.length, tmOpen: true, tmExp: "true", tmItems: hid.map((t) => ({ label: t.label, ip: t.ip })), minh: 300 }, false))));
}

// 08 차트 탭의 도구 줄
{ const tb = tabsOf([["재원생 4", IC.tbl, true], ["학생 현황", CHARTIC, false], ["전체 8", IC.tbl, false]]), tc = tabsOf([["재원생 4", IC.tbl, false], ["학생 현황", CHARTIC, true], ["전체 8", IC.tbl, false]]);
  const A = toolsOf({ stab: 0 }, false, null, null, true), B = toolsOf({ stab: 1 }, true, null, null, true);
  cards.push(card("08", "차트 탭의 도구 줄", oldAbout(8) + `<br><b>앱 원본</b> · 같은 title-row.html — 차트 탭이면 검색 아이콘(tsIcOn)이 빠지고, 설정 줄(sbTools)에는 필터만 남음(core 05-js sbTools: 차트이면 필터만).`,
    stage(panel("표 탭 — 검색 · 보기 설정 · 인쇄 / 설정 줄 5개", hdr("c08_a", tb, { tools: A.tools, sbOn: true, sbTools: A.sbTools, sbLy: A.sbLy }, true)) + panel("차트 탭 — 보기 설정 · 인쇄 / 설정 줄 필터만", hdr("c08_b", tc, { tools: B.tools, tsIcOn: false, sbOn: true, sbTools: B.sbTools, sbLy: B.sbLy }, true)), { gap: 28 })));
}

// 09 사진 칸 · 기록 편집기 (aside-media)
{ LB.state = {}; COLSV = [];
  const img = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="${C("파랑-2")}"/><path d="M0 170l90-70 60 50 50-40 120 90z" fill="${C("파랑-4")}"/><circle cx="240" cy="55" r="22" fill="${C("회색-1")}"/></svg>`);
  const media = (o) => Object.assign({ imgOn: false, imgDov() {}, imgDlv() {}, imgDrop() {}, imgT: "사진", imgHas: false, imgSrc: "", imgAlt: "", imgPick() {}, imgDel() {}, imgNo: false, docOn: false, fdTopOn: false, fdTop: [], docView: false, docEdit() {}, docEdKey() {}, docLb: "기록", docEmpty: false, docPh: "", docV: "[]", docEdOn: false, docEdV: "[]", docDraft() {}, docSave() {} }, o);
  const dv = LB.asDocMode({ v: JSON.stringify([{ t: "p", text: "시험 대비 일정 조율 — 다음 주 월요일 보강 확정." }]), ph: "기록을 남겨 보세요", label: "기록" }, { name: "예시 학생 A" }, "기록");
  const top = LB.asFdRows([[{ key: "kind", nm: "상담 구분", label: "상담", pill: true }, { key: "how", nm: "방식", label: "전화", opts: [{ label: "전화", on: true, bg: C("파랑-2"), ink: C("파랑-7") }, { label: "방문", on: false }], bg: C("파랑-2"), ink: C("파랑-7") }, { key: "stu", nm: "학생", label: "예시 학생 A", link: true }]]);
  const dvE = LB.asDocMode(null, {}, "");
  const a1 = asideHtml("c09_a", { parts: ["media"], h: 250, ah: media({ imgOn: true, imgNo: true }) });
  const a2 = asideHtml("c09_b", { parts: ["media"], h: 330, ah: media({ imgOn: true, imgHas: true, imgSrc: img, imgAlt: "예시 학생 A 사진" }) });
  const a3 = asideHtml("c09_c", { parts: ["media"], h: 260, ah: Object.assign(media({ docOn: true, fdTopOn: true, fdTop: top, docEmpty: false, docPh: "기록을 남겨 보세요", docV: JSON.stringify([{ t: "p", text: "시험 대비 일정 조율 — 다음 주 월요일 보강 확정." }]) }), dv) });
  cards.push(card("09", "사진 칸 · 기록 편집기(보조창 몸통)", `보조창 몸통 위쪽 자리. 그림 칸은 명세 blocks.img, 기록 탭은 명세 blocks.doc(공용 편집기) + 편집기 위 칸 줄(blocks.doc.top, asFdRows). <br><b>앱 원본</b> · tools/parts/tpl/aside-media.html — 값 asideMake의 ah.img* · ah.doc* (aside-lib.js)와 asDocMode · asFdRows. 기록 글 자리(hada-doc)는 웹 부품이라 이 장의 미리보기에서는 비어 보일 수 있음.`,
    row3(panel("그림 칸 — 아직 그림 없음", a1), panel("그림 있음 — 변경 · 제거", a2), panel("기록 탭 — 칸 줄(상담 구분 · 방식 · 학생) + 편집기", a3))));
}

// 10 끼워 넣는 보기(aside-embed) — 목록 · 표 · 상세 · 칩 줄 · 비어 있음
{ const mk = (kind, o) => { LB.state = Object.assign({ emK: { enr: kind } }, o || {}); const E = { id: "enr", t: "수강", unit: "건", kinds: ["list", "table"], pk: "k", rows: () => (o && o.none ? [] : [{ k: "a", name: "수학 A반", st: "수강 중", day: "월·수 16:00" }, { k: "b", name: "영어 B반", st: "종료", day: "화·목 17:00" }]), key: (x) => x.k, line: (x) => ({ t: x.name, s: x.day, b: x.st, bBg: x.st === "종료" ? C("회색-2") : C("초록-2"), bInk: x.st === "종료" ? C("회색-6") : C("초록-6") }), cols: [{ h: "클래스", v: (x) => x.name }, { h: "시간", v: (x) => x.day }, { h: "상태", v: (x) => x.st }], none: "수강이 없습니다", note: "표 · 목록 보기는 위 단추로 바꿈", perm: { add: true, edit: true }, add: { t: "수강등록", go() {} }, zones: o && o.zones }; return LB.embedVals(E, {}); };
  const em1 = mk("list"), em2 = mk("table"), em3 = mk("list", { emDr: { ek: "enr", pk: "k", k: "a" } }), em4 = mk("list", { none: true }), em5 = mk("list", { zones: [{ t: "수업", on: true, pick() {} }, { t: "결제", on: false, pick() {} }] });
  const em = (P, e, h) => asideHtml(P, { parts: ["embed"], h: h || 260, em: e });
  cards.push(card("10", "끼워 넣는 보기(보조창 안 목록 · 표 · 상세)", `보조창 탭 안에 다른 메뉴의 줄을 요약해 끼움(대시보드 카드와 같은 명세 꼴). <br><b>앱 원본</b> · tools/parts/tpl/aside-embed.html — 값 embedVals(card-lib.js). 이 카드는 그중 목록 · 표 · 상세 · 칩 줄 · 비어 있음을 보임(캘린더 · 카드 · 체크 · 차트 · 격자 · 반복 행 편집 · 주간 보기 등 나머지 종류는 같은 템플릿의 다른 sc-if).`,
    stage(panel("목록(list) + 종류 바꾸기 · 추가", em("c10_a", em1)) + panel("표(table)", em("c10_b", em2)) + panel("줄 상세(드로어 · 돌아가기)", em("c10_c", em3)) + panel("칩 줄(zones) — 수업 · 결제", em("c10_d", em5)) + panel("비어 있음", em("c10_e", em4, 200)), { gap: 24 })));
}

// 11 피드 새 글 속성 · 차트 묶음 줄 목록 (aside-feed)
{ const feed = { fdPnOn: true, fdIcBg: C("파랑-2"), fdIcInk: C("파랑-7"), fdIcD: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z", fdPnT: "새 공지", fdMe: "예시 직원", fdAtNow: "2026.12.13 10:30", fdPnClose() {}, fdPnA: [{ label: "상태", cbg: C("초록-2"), cink: C("초록-6"), t: "게시 중" }], fdPnL: [{ label: "대상", selOn: true, inOn: false, set() {}, ty: "text", val: "", opts: [{ t: "", l: "선택 안 함", sel: true }, { t: "전체", l: "전체", sel: false }, { t: "중등", l: "중등", sel: false }] }, { label: "마감일", selOn: false, inOn: true, ty: "date", val: "", set() {}, opts: [] }] };
  const chg = { chgOn: true, chgT: "중2 · 재원", chgN: "3명", chgInfo: "학년 중2 · 재원생 탭", chgClose() {}, chgNone: false, chgHint: "줄을 누르면 그 학생 보조창이 열립니다 · 보조창 위 ‹ 로 이 목록", chgRows: [["A", "예시 학생 A", "예시중학교", "재원", "파랑-2", "파랑-7"], ["B", "예시 학생 B", "예시중학교", "재원", "초록-2", "초록-6"], ["C", "예시 학생 C", "예시고등학교", "재원", "보라-2", "보라-7"]].map(([ini, t, sub, b, bg, ink]) => ({ t, ini, bg: C(bg), ink: C(ink), sub, bOn: true, b, bBg: C("초록-2"), bInk: C("초록-6"), pick() {} })) };
  const fp = (P, o) => { const html = ASIDE_OPEN + TP.feed + "</aside>"; base(html, P, Object.assign({ accent: acc, chgOn: false, fdPnOn: false }, asideFrame, o)); return `<div style="display:flex;width:380px;height:400px;flex:none;box-shadow:0 0 0 1px ${LINE}">${pre(html, P)}</div>`; };
  cards.push(card("11", "피드 새 글 속성 · 차트 묶음 줄 목록", `보조창 전체를 차지하는 두 상태. <br><b>앱 원본</b> · tools/parts/tpl/aside-feed.html — 새 글 속성 칸(fdPn*, 값 chartfeed-lib.js) · 차트에서 누른 묶음의 줄 목록(chg*, 값 chartfeed-lib.js grp).`,
    row3(panel("피드 새 글을 쓰는 중 — 속성 칸", fp("c11_a", feed)), panel("차트 묶음 줄 목록", fp("c11_b", chg)))));
}

// ═════════ 끝 카드 ① 입력 값 규격 ② 쓰는 곳 ═════════
const GR = {
  head: [[/^accent$/, "accent", "색", acc, "강조 색(학원 스킨) — 탭 밑줄 · 묶음 제목 · 저장 단추"], [/^(asRowOn|chgBack|chgBackGo|chgBackT)$/, "asRowOn · chgBack*", "참거짓 · 글", "true", "머리 줄 보임(asRowOn, 뜻 세부 미확인) · 차트 묶음 목록에서 들어왔을 때 ‹ 돌아가기 단추(chgBack*)"], [/^aIco\./, "aIco.*", "묶음", "{ bg, ink, t, tOn }", "머리 아이콘(core 04-js icoVals) — 글자(t) · 그림(img) · 모양(d), 원본 줄이면 can(눌러서 고름)"], [/^ah\.(t(View|Go|Tip|Cur|EdOn|V|In|Key)|title)$/, "ah.title · tView · tEdOn …", "글 · 참거짓", "예시 학생 A", "줄 이름(제목) — 보기(tView) / 눌러서 고치는 중(tEdOn, 입력 글 tV · 입력 tIn · 키 tKey)"], [/^ah\.nw/, "ah.nw*", "글 · 함수", "", "새 줄의 이름 입력칸(nwOn일 때: 값 nwV · 안내 nwPh · 오류 테두리 nwErr · nwLine)"], [/^ah\.b(On|T|Bg|Ink|Tip)$/, "ah.bOn · bT · bBg · bInk · bTip", "참거짓 · 글 · 색", "재원", "상태 배지 — 줄 상태가 탭 상태에 있으면 그 색, 바탕은 같은 색 옅게(aside-lib asideMake)"], [/^ah\.info$/, "ah.info", "글", "예시중학교 · 중2", "제목 아래 정보 줄(명세 head.info를 ' · '로 이음)"], [/^(ah\.acts|a\.)/, "ah.acts · actsOn · actsRowOn", "목록", "[{ label, pick, bg, ink, bd }]", "머리 동작 단추(명세 head.actions) — 개별 페이지는 위 줄, 보조창은 이름 아래 줄"], [/^ah\.err/, "ah.errOn · errT", "참거짓 · 글", "", "머리 아래 오류 안내(새 줄 이름 등)"], [/^(ah\.(pg|m|label|cm)|cm|m\.|closeAside$)/, "ah.pgBtnOn · mOn · cm* · closeAside", "참거짓 · 함수 · 목록", "", "개별 페이지로 확대 · 머리 ⋯ 메뉴(cmItems = 줄 메뉴) · 닫기"], [/^(ah\.(tabs|lineOn)|t\.)/, "ah.tabsOn · tabs · lineOn", "참거짓 · 목록", "[{ label, on, line, ink, weight, pick }]", "탭줄(탭이 둘 이상이면 tabsOn, 하나면 아래 선만 lineOn)"]],
  props: [[/^ah\.(propsOn|secs)$/, "ah.propsOn · ah.secs", "참거짓 · 목록", "[{ title, tc, bt, pt, rows }]", "속성 묶음(값 줄) — aside-lib asSecs(G, c, from)가 만듦"], [/^g\./, "g.*", "묶음", "{ title, tc, bt, pt, rows }", "묶음 하나(제목 · 제목 색 · 위 선 · 위 여백 · 줄들)"], [/^(r\.(id|actS|hiS|go|tip|cur|lkS|k|hlp|view|ink|vS|v|omOn|om|sub|btn|in|hd|act|fl|err)|r\.pp|p\.|fdInE)/, "r.* · p.* · fdInE", "묶음", "{ id, k, v, vS, view, inOn, … }", "값 줄(asSecs): 이름 k · 값 v(칩이면 vS 모양 · 색 바꾸기 om) · 도움말 hlp* · 직접 고치는 입력칸 in*(fdInE = fieldEditCss) · 직원 칸 아바타 pp · 켜짐 스위치 hd* · 오류 errOn/errT"], [/^(f\.|o\.|d\.|s\.|c\.|y\.|fdIn|nwChipKey|nwKey|chipM)/, "f.* · o.* · d.* · s.* · c.* · y.*", "묶음", "", "줄 안 칸(r.fl — 학생 편집 칸: 입력 · 고르기 · 날짜 · 관계 칩 · 생년월일, 학생 stu-block ieSecs가 만듦) — 세부 뜻 미확인"], [/^(ah\.pv|l\.)/, "ah.pvOn · pvT · pvL · pvNote", "참거짓 · 글 · 목록", "", "영향 미리보기 상자(asBtns의 pv)"], [/^(ah\.btns|b\.)/, "ah.btnsOn · btns", "목록", "[{ t, dis, bg, ink, bd, cur, pick, msg }]", "아래 단추 줄(명세 blocks.btns · asBtns, confirm-lib.js)"]],
  foot: [[/^ah\.ft/, "ah.ftOn · ftMsg · ftErr · ftInk · ftCancel · ftTempOn · ftTemp · ftSave · ftKey", "참거짓 · 글 · 함수", "", "바닥 줄(새 줄 쓰는 중 · 기록 편집 중): 안내 글 · 취소 · 임시 저장 · 저장"], [/^ah\.mt/, "ah.mtOn · mt1 · mt2", "참거짓 · 글", "", "하단 메타 줄(명세 meta(r) = 생성 · 최종 편집)"], [/^accent$/, "accent", "색", acc, "저장 단추 바탕"]],
  media: [[/^ah\.img/, "ah.img*", "참거짓 · 글 · 함수", "", "그림 칸(명세 blocks.img): 제목 · 있음/없음 · 주소 · 고르기 · 제거 · 끌어 놓기"], [/^ah\.doc|^ah\.fdTop/, "ah.doc* · ah.fdTop*", "참거짓 · 글 · 함수", "", "기록 편집기(asDocMode) — 읽기 · 편집 · 저장 · 취소 · 빈 글 안내 / 위 칸 줄(asFdRows)"], [/^(fr\.|f\.|o\.|chipM)/, "fr.its · f.* · o.*", "묶음", "", "칸 줄 속 칸: 알약 kPill · 칩 kChip · 글자 단추 kLink · 태그 kTag, 고르기 목록 opts, 날짜 고르기 at*"], [/^accent$/, "accent", "색", acc, "그림 칸 제목 색"]],
  embed: [[/^em\.(on|id|t|n|kOn|ks|k)/, "em.on · id · t · n · ks", "참거짓 · 글 · 목록", "", "끼움 목록의 켜짐 · 제목 · 개수 · 종류 바꾸기(목록 · 카드 · 표 …) (card-lib embedVals0)"], [/^em\.(drOn|back|dr|ck)/, "em.dr* · back", "참거짓 · 글 · 목록", "", "줄 상세(드로어) 머리 · 값 줄 · 단추 · 돌아가기"], [/^em\.(lsOn|ls|tb|gr|cdOn|cd|re|ck|cal|wk|ch|bars)/, "em.ls · tb* · gr* · cd · re* · ck · cal* · wk* · ch*", "목록", "", "보기 종류별 값 — 목록 · 표 · 격자 · 카드 · 반복 행 편집 · 체크 · 캘린더 · 주간 · 차트"], [/^em\.(z|m)/, "em.zOn · zs · mOn …", "참거짓 · 목록", "", "칩 줄(탭 안 칩, embZs) · 다른 메뉴 화면 끼움(mSrc)"], [/^em\.(add|none|note)/, "em.addOn · add · noneOn · note", "참거짓 · 글 · 함수", "", "추가 단추 · 비어 있음 · 아래 글"], [/^[a-z]\w*\./, "r.* · c.* · b.* · d.* · h.* …", "묶음", "", "보기 종류별 줄 안 값(반복 목록의 한 항목) — 세부 뜻 미확인"], [/^(accent|em\.)/, "그 밖 em.*", "—", "", "뜻 미확인"]],
  feed: [[/^fd/, "fdPn*", "참거짓 · 글 · 목록", "", "새 피드 글 속성 칸: 아이콘 · 제목 · 작성자 · 시각 · 자동 칸 fdPnA · 입력 칸 fdPnL (chartfeed-lib.js)"], [/^(chg|g\.)/, "chg*", "참거짓 · 글 · 목록", "", "차트에서 누른 묶음의 줄 목록(제목 · 개수 · 조건 줄 · 줄들 chgRows)"], [/^(a\.|f\.|o\.)/, "a.* · f.* · o.*", "묶음", "", "자동 칸(a) · 입력 칸(f) · 고르기 항목(o)"]],
  "title-row": [[/^(accent|tabs|t\.)/, "accent · tabs", "목록", "[{ label, ip, on, line, ink, weight, disp, pick }]", "탭줄(core 06-js v.tabs)"], [/^(tm|m\.(pick|ip|label))/, "tm*", "참거짓 · 글 · 목록", "", "'… n개 더' 메뉴(감춘 탭)"], [/^(tools|b\.)/, "tools · b.*", "목록", "[{ label, icon, on, bg, ic, bd, bt, pick }]", "머리 도구 아이콘(core 05-js headTools: 보기 설정 · 인쇄)"], [/^(ts|fdBare|typeTs|closeTs)/, "ts* · fdBare", "참거짓 · 함수", "", "검색(아이콘 → 입력칸)"], [/^(uv|h\.|fdBox)/, "uv*", "참거짓 · 글 · 함수", "", "보기(저장된 보기) 추가 · 메뉴 · 이름 짓기"], [/^(pm|m\.(on|bg|ink|wt|t))/, "pm*", "참거짓 · 글 · 함수", "", "기간 고르기"], [/^(sc|c\.)/, "sc*", "참거짓 · 글 · 목록", "", "상태 칩 줄(거르기)"], [/^(chDash|dClock|dAsOf|dPer|dEd|t\.bg)/, "chDash · dClock · dAsOf · dPer* · dEd*", "참거짓 · 글", "", "홈 대시 머리(시계 · 기준 시각 · 기간 · 카드 편집)"], [/^(lkBtns|l\.)/, "lkBtns", "목록", "[{ label, tip, pick }]", "머리 단추(lk-btns.html)"], [/^(add|am|noun|m\.[igd]|m\.ib|m\.ic|m\.s|m\.kOn)/, "add* · am* · noun", "글 · 함수", "+ 학생 추가", "주 버튼(+ 추가) · 추가 메뉴"], [/^(ce|spp|o\.|optM|optN|p\.|chipM|fdInC|tc\.|y\.|d\.)/, "ce* · spp* · opt* …", "참거짓 · 글", "", "칸 편집기 · 값 올리기 · 옵션 색 메뉴 — 표 본문과 같이 쓰는 팝오버(이 장 범위 밖, 세부 뜻 미확인)"]],
  frame: [[/^(titleIc|titleText|titleIcon)/, "titleText · titleIcon · titleIc*", "글 · 경로", "학생", "화면 제목 · 아이콘(경로) · 아이콘 바꾸기(Full mnTitleVals)"], [/^(help)/, "help*", "참거짓 · 글 · 함수", "", "(?) 이 화면 안내"], [/^(pg|next|step)/, "pgMain · pgSub* · next* · stepD · stepT", "글", "", "제목 줄 보조 글 · 다음 · 단계 안내(page.sub · step)"]],
};
const groupRows = (key, text) => { const ns = names(text).filter((n) => !["true", "false", "null"].includes(n)), used = new Set(), rows = []; for (const [re, lab, ty, ex, mean] of (GR[key] || [])) { const m = ns.filter((n) => !used.has(n) && re.test(n)); m.forEach((n) => used.add(n)); if (m.length) rows.push([lab, ty, ex || m.slice(0, 2).join(" · "), `${mean} — ${m.length}개`]); } const rest = ns.filter((n) => !used.has(n)); if (rest.length) rows.push(["그 밖", "—", rest.slice(0, 2).join(" · "), `뜻 미확인 — ${rest.length}개`]); return { rows: rows.map((r) => [(key === "frame" ? "틀 " : "[" + key + "] ") + r[0], r[1], r[2], r[3]]), ns }; };
const SRC = { head: TP.head, props: TP.props, foot: TP.foot, media: TP.media, embed: TP.embed, feed: TP.feed, "title-row": TR, frame: FT };
const all = Object.keys(SRC).map((k) => Object.assign({ k }, groupRows(k, SRC[k])));
const chipTxt = (a) => a.map((n) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px;background:${OFFW};border:1px solid ${LINE};border-radius:⟦값:모서리-작은⟧px;padding:1px 5px;margin:2px 3px 2px 0;display:inline-block;color:${INK}">${esc(n)}</span>`).join("");
const more = `<div style="display:flex;flex-direction:column;gap:10px;font-size:12px;color:${MID};line-height:1.7"><b>템플릿이 받는 값 이름 전부(names)</b>${all.map((a) => `<div><b>${esc(a.k)}</b> · ${a.ns.length}개<br>${chipTxt(a.ns)}</div>`).join("")}<div>값을 만드는 곳 · aside-lib.js(asideMake · asSecs · asFdRows · asDocMode · asBtns는 confirm-lib.js) · card-lib.js(embedVals) · chartfeed-lib.js(fdPn · chg) · core 04-js(icoVals) · core 05-js(headTools · sbTools · icn) · core 06-js(tabs · tm* · addBtn*) · field-lib.js(fieldEditCss …). 이 장은 그 함수를 직접 불러 만든 값으로 그림(생성기 gen-p03b.cjs).</div></div>`;
cards.push(specCard("12", `보조창 · 머리 줄 부품이 받는 값(이름 · 형 · 예 · 뜻). 뜻은 위 lib의 주석 · 코드에서 읽음 — 모르는 것은 '뜻 미확인'. 한 줄 = 같은 종류 값 묶음(개수 표시), 이름 전부는 아래 칩.`, all.flatMap((a) => a.rows), more));
cards.push(usesCard("13", "C-P03b", "이 장의 부품 원본이 어느 화면에 들어가는지(sheet-parts.json 이 장 줄 + rebuild 출처 표)."));

const out = page({ title: "틀 부품 헤드 · 보조창 C-P03b", head: "C-P03b · 틀 부품 — 헤드 · 보조창 (실제 부품 원본)", sub: "화면 머리(제목 · 탭 · 도구 줄)와 보조창(머리 · 칸 줄 · 그림 · 끼움 · 바닥)을 앱이 쓰는 원본에서 읽어 그린 장입니다 — 원본은 project/Full.dc.html 틀 · tools/parts/tpl/aside-*.html · tools/menus/parts/title-row.html, 값은 엔진 lib 함수가 만듭니다. '앱에 아직 없음' 표시가 붙은 칸은 옛 손그림 판 그대로(앱에 마크업이 없음). 원본이 바뀌면 생성기(gen-p03b.cjs)를 다시 돌리면 이 장이 따라옵니다.", secs: cards, vals, H: 4000 });
fs.writeFileSync(process.argv[2], out);
console.log("ok", cards.length + "장", Object.keys(vals).length + "값");
