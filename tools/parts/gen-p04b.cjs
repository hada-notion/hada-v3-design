// node gen-p04b.cjs <out> [높이] — C-P04b 화면 도구 팝오버 부품 (대표 261213 "손그림이 아니라 실제 부품으로")
// 앱의 도구 줄 · 설정 줄 · 팝오버(필터 · 정렬 · 눈 · 묶음)를 그리는 엔진 마크업을 **복사하지 않고 읽어서** 예시 값으로 그린다.
//   읽는 원본 = tools/parts/tpl/tool-filter · tool-sort · tool-eye · tool-group · tool-sbrow(.html, 엔진 core/02-markup 의 같은 구간 · 앱에 끼우지 않음) + tools/menus/parts/title-row.html(도구 줄 · 검색 · 탭)
//   그리는 법 = gen-p07과 같음: 산출물 .dc.html 안에 템플릿 글을 싣고(생성할 때 읽음) renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 sc-for · sc-if · {{값}}을 펼침.
//   값 이름 · 꼴 = 엔진 core/06-js 가 만드는 값(fRules · sRows · eRows · gOpts · sbTools · tools) 그대로. 색 = values.json 이름. 아이콘 경로 · 배지 색 = 엔진 소스(core/05-js)에서 읽음.
//   앱에 아직 없는 그림(검색 속성 제안 · 필터 그룹 · 걸린 조건 칩 줄 · 캘린더 눈 블록 크기 시험)은 옛 손그림 project/Tools.dc.html 에서 그 조각을 읽어 '앱에 아직 없음' 표지를 달아 그대로 싣는다(추측으로 새로 그리지 않음).
//   보기 방식 팝오버는 C-P43(gen-p43.cjs)이 view-pop-lib로 그림 → 06 · 07 카드는 그쪽으로 넘김.
//   이전 손그림 판 = project/Tools.dc.html(보관, 고치지 않음 · 부품 보기 '이전' 탭).
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..", "..");
const T = path.join(__dirname, "tpl"), rd = (n) => fs.readFileSync(path.join(T, n + ".html"), "utf8");
const VJ = require("./values/values.json"), V = VJ.색, ACC = VJ.강조.강조;
const C = (n) => { if (!V[n]) throw new Error("값 이름 없음: " + n); return V[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ── 엔진 소스에서 읽는 값(아이콘 경로 · 배지 색 — 앱이 바뀌면 따라옴) ──
const E05 = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/05-js.txt"), "utf8");
const E06 = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/06-js.txt"), "utf8");
const pick1 = (src, re, what) => { const m = src.match(re); if (!m) throw new Error("엔진 소스에서 못 읽음: " + what); return m[1]; };
const IC = {
  filter: pick1(E05, /label: '필터', i: 1, icon: '([^']+)'/, "필터 아이콘"), sort: pick1(E05, /label: '정렬', i: 2, icon: '([^']+)'/, "정렬 아이콘"),
  group: pick1(E05, /label: '그룹화', i: 6, icon: '([^']+)'/, "그룹화 아이콘"), eye: pick1(E05, /label: '숨기기', i: 3, icon: '([^']+)'/, "숨기기 아이콘"),
  tbl: pick1(E05, /icn\(\) \{[^}]*?tbl: '([^']+)'/, "표 아이콘"), gear: pick1(E05, /label: nd \? [^,]+, icon: '([^']+)'/, "보기 설정 아이콘"), print: pick1(E05, /label: '인쇄', icon: '([^']+)'/, "인쇄 아이콘"),
  eyeOn: pick1(E06, /d: isOn2\(id\) \? '([^']+)'/, "눈 켜짐 경로"), eyeOff: pick1(E06, /d: isOn2\(id\) \? '[^']+' : '([^']+)'/, "눈 꺼짐 경로"),
};
const BADGE = pick1(E05, /bc: '(#[0-9A-Fa-f]{6})'/, "배지 색");   // 바뀐 도구 개수 배지(주황) — 값 이름이 아직 없어 엔진 값을 읽음
const FDBARE = pick1(fs.readFileSync(path.join(ROOT, "tools/menus/parts/field-lib.js"), "utf8"), /fieldBareCss\(\) \{ return '([^']+)'/, "fieldBareCss");
const FN = () => {};   // 누르면 하는 일(엔진 메서드) 자리 — 그림에서는 안 씀

// ── 템플릿 읽기 · 놓는 법 ──
const TPL = { filter: rd("tool-filter"), sort: rd("tool-sort"), eye: rd("tool-eye"), group: rd("tool-group"), sbrow: rd("tool-sbrow"), titlerow: fs.readFileSync(path.join(ROOT, "tools/menus/parts/title-row.html"), "utf8") };
// 팝오버는 앱에서 설정 줄 단추 아래 position:absolute — 이 장에서는 그림이 흐름 안에 놓이게 position:relative로만 바꿈(글은 그대로 읽음)
const POPABS = /position:absolute;z-index:100;right:\{\{popRightX\}\}px;top:\{\{popTopY\}\}px;max-height:calc\(100vh - \{\{popTopY\}\}px - 12px\);/;
const popFix = (t) => { if (!POPABS.test(t)) throw new Error("팝오버 자리 글을 못 찾음(엔진 마크업이 바뀜)"); return t.replace(POPABS, "position:relative;"); };
let seq = 0; const VALS = {}, SPEC = {};
const inst = (name, vals, fix) => {
  const L = "i" + (++seq) + "_"; let t = TPL[name]; if (fix) t = fix(t);
  const keys = new Set(Object.keys(vals));
  t = t.replace(/\{\{(\w+)\}\}/g, (m, n) => keys.has(n) ? "{{" + L + n + "}}" : m);
  for (const k of keys) VALS[L + k] = vals[k];
  (SPEC[name] = SPEC[name] || []).push(vals);
  return t;
};

// ── 예시 값(엔진 core/06-js 가 만드는 모양 · 색은 values.json 이름) ──
const INK = C("회색-9"), SUB = C("회색-6"), PH = C("회색-4"), SEL = C("회색-1.6"), WHITE = C("회색-1"), BORD = C("회색-3");
const opt = (label, on, extra) => Object.assign({ label, on, bg: on ? SEL : "transparent", ink: on ? ACC : INK, wt: on ? 700 : 400, pick: FN }, extra || {});
const TY = { text: "글자", num: "숫자", date: "날짜", sel: "선택" };
const AT = [["이름", "text"], ["학교", "sel"], ["학년", "sel"], ["상태", "sel"], ["수업", "sel"], ["이번 주 출석", "num"], ["입학일", "date"], ["메모", "text"]];
const aOpts = (cur) => AT.map(([n, t]) => opt(n, n === cur, { ty: TY[t] }));
const oOpts = (list, cur) => list.map((o) => opt(o, o === cur));
const rule = (o) => Object.assign({ zi: 1, mA: false, mO: false, mV: false, tA: FN, tO: FN, tV: FN, isSel: false, isTxt: false, isNum: false, isDate: false, isNone: false, two: false, vInk: INK, vLab: "값 고르기", v1: "", v2: "", ph1: "값 입력", nw: 196, dw: 196, in1: FN, in2: FN, del: FN, aOpts: [], oOpts: [], vOpts: [] }, o);
const popBase = { popRightX: 0, popTopY: 0 };
const CHIP = { 재원: [C("초록-2"), C("초록-6")], 신규문의: [C("파랑-2"), C("파랑-7")], 휴원: [C("주황-2"), C("주황-7")] };
const vOpt = (label, on, chip) => Object.assign(opt(label, on, { line: on ? ACC : PH, fill: on ? ACC : WHITE, mk: on ? "M5 12l5 5 9-10" : "", gbg: chip ? chip[0] : "transparent", gink: chip ? chip[1] : "inherit", gpad: chip ? "1px 6px" : "0", mOn: !!chip, more: FN }), {});

// 필터 팝오버(tool-filter) 네 모양
const fBase = Object.assign({}, popBase, { pF: true, fmClose: FN, fOvY: "auto", fFootD: "flex", cycM: FN, fMode: "모두 만족", fRules: [], fEmpty: false, fPick: [], addF: FN, clrF: FN, dF: false, dFWhy: [] });
const F_A = Object.assign({}, fBase, { dF: true, dFWhy: [{ t: "필터 조건이 변경되었습니다" }], fRules: [
  rule({ a: "학년", op: "이다", isSel: true, vLab: "고1", aOpts: aOpts("학년"), oOpts: oOpts(["이다", "아님", "비어 있음"], "이다") }),
  rule({ a: "상태", op: "이다", isSel: true, vLab: "재원", aOpts: aOpts("상태"), oOpts: oOpts(["이다", "아님", "비어 있음"], "이다") }),
  rule({ a: "이름", op: "포함", isTxt: true, v1: "예시", aOpts: aOpts("이름"), oOpts: oOpts(["포함", "포함 안 함", "비어 있음"], "포함") })] });
const F_B = Object.assign({}, fBase, { fOvY: "visible", fMode: "하나라도 만족", fRules: [
  rule({ a: "상태", op: "이다", isSel: true, mV: true, zi: 3, vLab: "재원, 신규문의", aOpts: aOpts("상태"), oOpts: oOpts(["이다", "아님", "비어 있음"], "이다"),
    vOpts: [vOpt("재원", true, CHIP.재원), vOpt("신규문의", true, CHIP.신규문의), vOpt("휴원", false, CHIP.휴원)] }),
  rule({ a: "학년", op: "이다", isSel: true, vLab: "값 고르기", vInk: PH, aOpts: aOpts("학년"), oOpts: oOpts(["이다", "아님", "비어 있음"], "이다") })] });
const F_C = Object.assign({}, fBase, { fRules: [
  rule({ a: "이번 주 출석", op: "사이", isNum: true, two: true, ph1: "최소", nw: 92, v1: "2", v2: "3", aOpts: aOpts("이번 주 출석"), oOpts: oOpts(["=", "이상", "이하", "사이"], "사이") }),
  rule({ a: "입학일", op: "기간", isDate: true, two: true, ph1: "시작 날짜", dw: 118, v1: "2026-03-01", v2: "2026-12-31", aOpts: aOpts("입학일"), oOpts: oOpts(["날짜", "이전", "이후", "기간"], "기간") }),
  rule({ a: "메모", op: "비어 있음", isNone: true, aOpts: aOpts("메모"), oOpts: oOpts(["포함", "포함 안 함", "비어 있음"], "비어 있음") })] });
const F_D = Object.assign({}, fBase, { fEmpty: true, fFootD: "none", fPick: AT.slice(0, 5).map(([n, t]) => ({ label: n, ty: TY[t], pick: FN })) });
// 정렬 팝오버(tool-sort)
const sBase = Object.assign({}, popBase, { pS: true, sRows: [], sEmpty: false, sEmptyT: "", sPick: [], sFootD: "flex", addS: FN, clrS: FN, dS: false, dSWhy: [] });
const S_A = Object.assign({}, sBase, { dS: true, dSWhy: [{ t: "정렬 기준이 변경되었습니다" }], sRows: [{ n: 1, a: "학년", dir: "내림차순", cyc: FN, flip: FN, del: FN }, { n: 2, a: "이름", dir: "오름차순", cyc: FN, flip: FN, del: FN }] });
const S_B = Object.assign({}, sBase, { sEmpty: true, sFootD: "none", sEmptyT: "기본 순서입니다. 정렬이 없을 때 카드·줄을 끌어 순서를 바꿉니다.", sPick: ["이름", "학교", "학년", "상태", "수업"].map((n) => ({ label: n, ty: "", pick: FN })) });
const S_C = Object.assign({}, sBase, { dS: true, dSWhy: [{ t: "정렬 기준이 변경되었습니다" }, { t: "끌어서 바꾼 순서가 있습니다" }], sRows: [{ n: 1, a: "상태", dir: "오름차순", cyc: FN, flip: FN, del: FN }] });
// 눈 팝오버(tool-eye)
const eRow = (id, label, o) => Object.assign({ id, rbg: "transparent", zi: 0, ty: 0, tr: "none", dn: FN, hcur: "grab", ink: INK, label, fixed: false, fixT: "", calHide: false, bOn: false, bPick: FN, bBg: C("회색-1.4"), bInk: PH, hOn: false, hPick: FN, hBg: C("회색-1.4"), hInk: PH, eyeOn: true, on: true, pick: FN, tip: label + " 숨기기", eye: INK, d: IC.eyeOn }, o);
const off = (label) => ({ label, on: false, ink: PH, eye: PH, d: IC.eyeOff, hcur: "default", tip: label + " 표시" });
const eBase = Object.assign({}, popBase, { pE: true, eHead: "표와 카드에 함께 적용", allShow: FN, allHide: FN, eAllD: "inline-block", dE: false, dEWhy: [] });
const E_A = Object.assign({}, eBase, { dE: true, dEWhy: [{ t: "열 표시가 변경되었습니다" }], eRows: [
  eRow(-1, "이름", { fixed: true, fixT: "항상 표시", eyeOn: false }), eRow(0, "학교 · 학년"), eRow(1, "수강 클래스"), eRow(2, "이번 주 출석"), eRow(3, "상태"),
  eRow(4, "연락처", off("연락처")), eRow(5, "입학일", off("입학일"))] });
const E_B = Object.assign({}, eBase, { dE: true, dEWhy: [{ t: "열 순서가 변경되었습니다" }], eRows: [
  eRow(-1, "이름", { fixed: true, fixT: "항상 표시", eyeOn: false }), eRow(0, "학교 · 학년"), eRow(1, "수강 클래스"),
  eRow(2, "이번 주 출석", { ty: 38, tr: "transform 160ms cubic-bezier(.2,.8,.2,1)" }), eRow(3, "상태", { rbg: C("파랑-2"), zi: 3, ty: -38, tr: "none" }),
  eRow(4, "연락처", off("연락처")), eRow(5, "입학일", off("입학일"))] });
const pill = (on) => ({ bBg: on ? C("파랑-2") : C("회색-1.4"), bInk: on ? ACC : PH });
const pillH = (on) => ({ hBg: on ? C("파랑-2") : C("회색-1.4"), hInk: on ? ACC : PH });
const calRow = (id, label, b, h, fx) => eRow(id, label, Object.assign({ calHide: true, eyeOn: false, bOn: b, hOn: h }, pill(b), pillH(h), fx || {}));
const E_C = Object.assign({}, eBase, { eHead: "캘린더: 블록에 표시 · 마우스 올리면 표시", eAllD: "none", eRows: [
  eRow(-1, "제목", { fixed: true, fixT: "항상 표시", eyeOn: false }), eRow(-2, "시간", { fixed: true, fixT: "레이아웃 › 시간 표기", eyeOn: false }),
  calRow(0, "강사", true, false), calRow(1, "장소", true, true), calRow(2, "반 인원", false, true)] });
// 묶음 팝오버(tool-group)
const gBase = Object.assign({}, popBase, { pG: true, dG: false, dGWhy: [] });
const GN = ["학교", "학년", "상태", "수업"];
const gOpts = (sel) => [{ label: "묶음 없음", on: sel.length === 0, lv: "" }].concat(GN.map((n) => { const p = sel.indexOf(n); return { label: n, on: p >= 0, lv: p >= 0 ? (p + 1) + "단계" : "" }; })).map((o) => Object.assign(o, { pick: FN, bg: o.on ? SEL : "transparent", line: o.on ? ACC : BORD, fill: o.on ? ACC : WHITE }));
const G = (sel) => Object.assign({}, gBase, { gOpts: gOpts(sel), dG: sel.length > 0, dGWhy: [{ t: "묶음 기준이 변경되었습니다" }] });
// 설정 줄(tool-sbrow)
const sbBtn = (k, label, icon, o) => Object.assign({ k: "t" + k, dty: "0", on: "false", bg: "transparent", ink: C("회색-8"), icon, label, cOn: false, cnt: "0", pick: FN }, o);
const cntBtn = (k, label, icon, n) => sbBtn(k, label, icon, { ink: ACC, cOn: true, cnt: String(n) });
const dirtyBtn = (k, label, icon, n) => sbBtn(k, label, icon, { dty: "1", bg: C("주황-2"), ink: C("주황-7"), cOn: true, cnt: String(n) });
const openBtn = (k, label, icon, n) => sbBtn(k, label, icon, { on: "true", bg: C("파랑-2"), ink: ACC, cOn: n > 0, cnt: String(n || 0) });
const sbrow = (btns, dAny) => ({ sbOn: true, dAny: !!dAny, dirtyResetAll: FN, dirtySaveAll: FN, sbTools: btns });
const SB_PLAIN = sbrow([sbBtn(1, "필터", IC.filter), sbBtn(2, "정렬", IC.sort), sbBtn(6, "그룹화", IC.group), sbBtn(3, "숨기기", IC.eye), sbBtn(4, "레이아웃", IC.tbl)]);
const SB_COUNT = sbrow([cntBtn(1, "필터", IC.filter, 3), cntBtn(2, "정렬", IC.sort, 2), sbBtn(6, "그룹화", IC.group), sbBtn(3, "숨기기", IC.eye), sbBtn(4, "레이아웃", IC.tbl)]);
const SB_OPEN = sbrow([cntBtn(1, "필터", IC.filter, 3), cntBtn(2, "정렬", IC.sort, 2), sbBtn(6, "그룹화", IC.group), openBtn(3, "숨기기", IC.eye, 0), sbBtn(4, "레이아웃", IC.tbl)]);
const SB_DIRTY = sbrow([sbBtn(1, "필터", IC.filter), dirtyBtn(2, "정렬", IC.sort, 1), dirtyBtn(6, "그룹화", IC.group, 1), sbBtn(3, "숨기기", IC.eye), sbBtn(4, "레이아웃", IC.tbl)], true);
const SB_TAB2 = sbrow([sbBtn(1, "필터", IC.filter), sbBtn(2, "정렬", IC.sort), sbBtn(6, "그룹화", IC.group), sbBtn(3, "숨기기", IC.eye), sbBtn(4, "레이아웃", IC.tbl)]);
const SB_TAB1 = sbrow([cntBtn(1, "필터", IC.filter, 1), sbBtn(2, "정렬", IC.sort), sbBtn(6, "그룹화", IC.group), sbBtn(3, "숨기기", IC.eye), sbBtn(4, "레이아웃", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z")]);
// 도구 줄(title-row.html — 탭 · 검색 · 돋보기 · 설정 · 인쇄 · 추가)
const CARD_IC = SB_TAB1.sbTools[4].icon;
const tab = (label, on, ip) => ({ label, ip: ip || "", on, k: "0", disp: "inline-flex", line: on ? ACC : "transparent", ink: on ? INK : SUB, weight: on ? 700 : 500, pick: FN });
const tools = (open, nd) => [{ label: nd ? "보기 설정 (변경된 도구 " + nd + "개)" : "보기 설정", icon: IC.gear, i: "s", on: open ? "true" : "false", bg: nd ? C("주황-2") : (open ? C("파랑-2") : "transparent"), ic: nd ? C("주황-7") : (open ? ACC : C("회색-8")), bd: nd > 0, bt: String(nd), bc: BADGE, pick: FN },
  { label: "인쇄", icon: IC.print, i: 5, on: "false", bg: "transparent", ic: C("회색-8"), bd: false, bt: "", bc: "", pick: FN }];
const TR = (o) => Object.assign({ accent: ACC, tabs: [tab("재원생 4", true), tab("신규문의 4", false), tab("수강 예정 1", false), tab("퇴원 1", false)], tools: tools(false, 0), tsIcOn: true, tsOn: false, tsq: "", tsIcC: SUB, tsOpen: FN, typeTs: FN, tsKey: FN, closeTs: FN, fdBare: FDBARE,
  addDisp: "block", addBtnT: "+ 학생 추가", addBg: ACC, addInk: WHITE, addSh: "none", addCur: "pointer", addOp: "1", addPick: FN, amHas: "false", amExp: "false", addBusyA: "false", addBusyTip: "" }, o || {});
// 도구 줄 + 설정 줄 한 덩이(앱 제목 줄 바로 아래 — 설정 줄은 위 −20px · 좌우 −28px로 줄 바깥까지 폭을 채움)
const bar = (tr, sb, below) => `<div style="width:1040px;box-sizing:border-box;background:${WHITE};border:1px solid ${C("회색-2.2")};border-radius:10px;padding:0 28px;display:flex;flex-direction:column;gap:20px;overflow:hidden">${inst("titlerow", TR(tr))}${sb ? inst("sbrow", sb) : ""}${below ? `<div style="font-size:12px;color:${SUB};padding-bottom:12px;margin-top:-6px">${below}</div>` : `<div style="height:0"></div>`}</div>`;

// ── 앱에 아직 없는 그림 = 옛 손그림에서 조각을 읽어 그대로(옛 시트의 자체 렌더 값을 그 시트 스크립트로 돌려 ov_ 이름으로 실음) ──
const OLD = fs.readFileSync(path.join(ROOT, "project/Tools.dc.html"), "utf8");
const oldScript = (OLD.match(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/) || [])[1];
if (!oldScript) throw new Error("옛 시트 스크립트를 못 읽음");
const NAMES = { "김서연": "예시 학생 A", "윤민준": "예시 학생 B", "권지우": "예시 학생 C", "고하준": "예시 학생 D", "노서윤": "예시 학생 E", "남궁도윤": "예시 학생 F", "강하은": "예시 학생 G", "서시우": "예시 학생 H", "홍지민": "예시 학생 I", "양가윤": "예시 강사 A" };
const oldVals = JSON.parse(Object.keys(NAMES).reduce((s, k) => s.split(k).join(NAMES[k]), JSON.stringify(vm.runInNewContext("class DCLogic{constructor(p){this.props=p||{};this.state={}}setState(){}}\n" + oldScript + "\n;new Component({}).renderVals()"))));
oldVals.noG = true;   // '그룹 추가' 단추 자리를 보이게
const cut = (a, b) => { const i = OLD.indexOf(a); if (i < 0) throw new Error("옛 시트에서 못 찾음: " + a.slice(0, 50)); const j = OLD.indexOf(b, i); if (j < 0) throw new Error("옛 시트에서 끝을 못 찾음: " + b.slice(0, 50)); return OLD.slice(i, j + b.length); };
const oldKeys = new Set(Object.keys(oldVals)); for (const k of oldKeys) VALS["ov_" + k] = oldVals[k];
const oldPiece = (t) => t.replace(/\{\{(\w+)\}\}/g, (m, n) => oldKeys.has(n) ? "{{ov_" + n + "}}" : m);
const OLD_SEARCH_IN = oldPiece(cut('<sc-if value="{{o1}}"', "</sc-if>")), OLD_SEARCH_SG = oldPiece(cut('<sc-if value="{{sg1On}}"', "</sc-if>"));
const OLD_GROUP = oldPiece(cut('<sc-if value="{{hasG}}"', "</sc-if>")), OLD_GROUPADD = oldPiece(cut('<sc-if value="{{noG}}"', "</sc-if>"));
const OLD_CHIPS = oldPiece(cut('<div style="margin:12px 4px 0;display:flex;gap:6px;flex-wrap:wrap;align-items:center">', "</sc-if></div>"));
const OLD_BLOCK = oldPiece(cut('<span style="font-size:12px;font-weight:700;color:#6B6962">블록 크기</span>', "{{t}}</span></sc-for></div>"));
let NOAPP = 0;   // '앱에 아직 없음' 칸 수

// ── 쪽 틀 ──
const tag = (t, bg, ink) => `<span style="display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:4px;background:${bg};color:${ink};font-size:11px;font-weight:700;white-space:nowrap">${t}</span>`;
const noApp = (what, n) => { NOAPP += n; return `<div style="display:flex;align-items:center;gap:8px">${tag("앱에 아직 없음 · 옛 그림 그대로", C("주황-2"), C("주황-7"))}<span style="font-size:12px;color:${SUB};line-height:1.6">${what}</span></div>`; };
const ul = (items) => `<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.75;color:${C("회색-8")}">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const stage = (items, o = {}) => `<div style="background:${C("회색-1.2")};border-radius:12px;padding:16px;display:flex;flex-wrap:wrap;gap:${o.gap || 24}px;align-items:flex-start;min-width:0;${o.col ? "flex-direction:column;" : ""}">${items.map(([label, html, w]) => `<div style="display:flex;flex-direction:column;gap:6px;min-width:0;${w ? `width:${w}px;` : ""}"><span style="font-size:12px;font-weight:700;color:${C("회색-8")}">${label}</span>${html}</div>`).join("")}</div>`;
const section = (no, title, bullets, body, o = {}) => `<section style="width:100%;box-sizing:border-box;background:${WHITE};border:1px solid ${C("회색-2.2")};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:700">${title}</span></div><div style="display:flex;flex-wrap:wrap;gap:32px;align-items:flex-start"><div style="width:${o.lw || 460}px;flex:none;display:flex;flex-direction:column;gap:10px">${ul(bullets)}${o.src ? `<div style="font-size:12px;line-height:1.7;color:${SUB}"><b>그리는 원본</b> · ${o.src}</div>` : ""}</div><div style="flex:1 1 100%;min-width:0;display:flex;flex-direction:column;gap:12px">${body}</div></div></section>`;

// ── 카드 01 검색 ──
const c01 = section("01", "검색 — 돋보기가 그 자리에서 칸으로 펼쳐진다", [
  "도구 줄의 돋보기 아이콘(Ctrl+F)을 누르면 그 자리에서 폭 200 입력창이 펼쳐지고(0.15초) 바로 입력합니다. 칸 안 왼쪽 돋보기 · 오른쪽 ×. 비어 있는 채로 바깥을 누르거나 Esc · ×면 다시 아이콘으로 접힙니다.",
  "검색어가 있으면 펼친 채 두고 돋보기 아이콘이 주황이 됩니다(바뀐 도구와 같은 표시). 글자를 치는 대로 '이 화면 목록'이 걸러지고, 이름뿐 아니라 모든 속성에서 찾습니다.",
  "탭과 도구 줄이 한 줄에 다 안 들어가면 오른쪽 끝 탭부터 '… n개 더' 안으로 들어갑니다 — 검색 칸 · 도구는 줄지 않습니다(261208 대표).",
  "옛 장의 '속성으로 좁히기' 제안 · 맞는 글자 노랑 표시 · 입력창 안 개수 · 낱말을 띄어 쓰면 모두 맞는 것만(고1 수학)은 앱에 아직 없습니다 — 아래 옛 그림 그대로(앱 검색은 입력한 글이 한 덩이로 들어 있는 줄을 찾음)."],
  stage([["닫힘 — 돋보기 아이콘", bar({}, null), 1040], ["펼침 — 비어 있음(돋보기를 누른 직후 · Ctrl+F)", bar({ tsIcOn: false, tsOn: true }, null), 1040], ["입력 중 — 돋보기 주황", bar({ tsIcOn: false, tsOn: true, tsq: "예시 학생 A", tsIcC: BADGE }, null), 1040]], { col: true })
  + `<div style="display:flex;flex-direction:column;gap:8px">${noApp("속성으로 좁히기 제안 · 입력창 안 개수 · 노랑 표시(앱의 검색에는 이 제안이 없음)", 2)}${stage([["옛 그림 — 입력창(개수 표시)", `<div style="display:flex;justify-content:flex-end;width:340px">${OLD_SEARCH_IN}</div>`, 340], ["옛 그림 — 속성으로 좁히기 제안", `<div style="width:340px">${OLD_SEARCH_SG}</div>`, 340]])}</div>`,
  { src: "tools/menus/parts/title-row.html(도구 줄 · 검색 칸 · 탭 · 추가 단추 — 엔진 core/02-markup 에 ▼부품 복사). 값 = tsIcOn · tsOn · tsq · tsIcC · typeTs · closeTs · tsKey(core/06-js)." });

// ── 카드 02 필터 ──
const c02 = section("02", "필터 — 조건을 만들어 거른다", [
  "설정 줄의 [필터] 단추 아래 팝오버(폭 540). 한 줄 = [칸] [조건] [값] [×]. 칸 · 조건 · 값은 단추를 누르면 목록이 열려 고르고, 선택 칸의 값은 여러 개를 고를 수 있습니다(옵션 칸은 칩 색 그대로 · ⋯로 색 바꾸기).",
  "맨 위 줄 '다음을 [모두 만족 / 하나라도 만족] 만족하는 항목'이 줄 사이 관계입니다. 조건은 칸 종류를 따라 글자(포함 · 비어 있음) · 숫자(사이 = 최소 ~ 최대) · 날짜(기간 = 시작 ~ 끝) · 선택으로 나뉩니다.",
  "조건이 없으면 바로 '거를 칸 고르기' 목록이 나오고, 고르면 줄이 생기며 선택 칸은 값 목록까지 열립니다(노션 · 261209-5). 아래 [+ 조건 추가] · [전체 해제].",
  "조건이 걸리면 설정 줄 필터 단추에 개수(파랑)가 뜹니다. 바뀐(미저장) 조건이면 단추가 주황이 되고 팝오버 맨 아래에 '필터 조건이 변경되었습니다'가 나옵니다. 탭(재원 · 신규문의…)은 빠른 상태 필터이고 함께 적용됩니다.",
  "옛 장의 그룹(조건 묶음 · 그룹 안 그룹) · 왼쪽 손잡이로 순서 바꾸기 · 걸린 조건 칩 줄은 앱에 아직 없습니다 — 아래 옛 그림 그대로(앱에는 헤드 아래 칩 줄이 없고 설정 줄 배지로 대신함, 점검 261208 B6)."],
  stage([["기본 — 조건 3줄 · 바뀐 까닭", inst("filter", F_A, popFix), 540], ["값 고르기 열림 — 선택 칸은 여러 개(칩 색)", inst("filter", F_B, popFix), 540], ["숫자 사이 · 날짜 기간 · 비어 있음", inst("filter", F_C, popFix), 540], ["조건이 없을 때 — 거를 칸 고르기", inst("filter", F_D, popFix), 540]])
  + `<div style="display:flex;flex-direction:column;gap:8px">${noApp("조건 그룹(그룹 안 조건 · 하나라도/모두 만족) · [그룹 추가] · 걸린 조건 칩 줄", 2)}${stage([["옛 그림 — 그룹", `<div style="width:540px;background:${WHITE};border-radius:12px;box-shadow:0 0 0 1px ${C("회색-2.2")};padding:14px 16px;display:flex;flex-direction:column;gap:10px;box-sizing:border-box">${OLD_GROUP}<div style="display:flex">${OLD_GROUPADD}</div></div>`, 540], ["옛 그림 — 걸린 조건 칩 줄", `<div style="width:540px">${OLD_CHIPS}</div>`, 540]])}</div>`,
  { src: "tools/parts/tpl/tool-filter.html(엔진 core/02-markup pF 구간 · 새 tpl). 값 fRules · fMode · fEmpty · fPick · dF(core/06-js)." });

// ── 카드 03 정렬 ──
const c03 = section("03", "정렬 — 순서를 정해 우선순위를 둔다", [
  "설정 줄의 [정렬] 단추 아래 팝오버(폭 320). 한 줄 = [번호] [칸 ▾] [오름차순 / 내림차순] [×]. 위쪽 줄이 1순위입니다. 칸 단추를 누르면 다음 칸으로 바뀌고, 방향 단추를 누르면 뒤집힙니다.",
  "[+ 정렬 추가]로 2순위 · 3순위를 더하고 [초기화]로 정렬을 비웁니다. 정렬이 없으면 '기본 순서입니다…' 안내와 함께 바로 칸 고르기 목록이 나옵니다(261209-5). 카드 · 줄을 끌어 바꾼 순서가 있으면 안내가 '끌어서 바꾼 순서입니다…'로 바뀝니다.",
  "표 화면은 열 머리를 눌러 빠른 정렬(▲▼ 표시)도 됩니다(표 부품 table-grid). 걸린 정렬은 설정 줄 단추의 배지로 개수를 보여 줍니다.",
  "옛 그림의 왼쪽 손잡이와 [오름] [내림] 두 칸 버튼은 앱에 없습니다 — 이 장은 앱 그대로(방향 단추 하나)."],
  stage([["기본 — 정렬 2줄 · 바뀐 까닭", inst("sort", S_A, popFix), 320], ["정렬이 없을 때 — 칸 고르기", inst("sort", S_B, popFix), 320], ["끌어서 바꾼 순서도 바뀐 까닭에 나옴", inst("sort", S_C, popFix), 320]]),
  { src: "tools/parts/tpl/tool-sort.html(엔진 core/02-markup pS 구간 · 새 tpl). 값 sRows · sEmpty · sEmptyT · sPick · dS(core/06-js)." });

// ── 카드 04 눈 ──
const c04 = section("04", "눈 — 표 · 카드에 보일 정보를 켜고 끈다", [
  "설정 줄의 [숨기기] 단추 아래 팝오버(폭 300). 한 줄 = [손잡이] [속성 이름] [눈 / 눈 꺼짐 아이콘]. 켜진 열은 눈, 끈 열은 눈 꺼짐 아이콘과 회색 글자이고 끈 열은 목록 맨 아래로 내려갑니다(다시 켜면 원래 자리로).",
  "팝오버 맨 위 왼쪽 '표와 카드에 함께 적용'(12px 회색) — 표 보기와 카드 보기가 같은 설정을 씁니다(점검 261208 B12). 오른쪽 [모두 보이기] · [모두 숨기기] 글자 버튼. 이름 열은 '항상 표시'라 눈이 없고 모두 숨겨도 남습니다.",
  "손잡이를 잡고 끌어서 순서를 바꿉니다. 끄는 줄은 포인터를 따라오고(연한 파랑 바탕) 지나가는 자리의 줄은 38px씩 0.16초 동안 비켜 갑니다. 첫 줄 위 · 끝 줄 아래로는 나가지 않고, 놓으면 제자리로 0.16초 미끄러진 뒤 확정됩니다. 끈 열은 끌 수 없습니다. 이름 줄도 다른 열과 똑같이 옮길 수 있습니다(숨길 수만 없음).",
  "표가 아닌 보기(카드 · 목록…)는 켠 속성이 그 보기의 상한을 넘으면 '이 보기는 속성을 최대 n개까지 보입니다 · 하나를 먼저 끄세요'로 막습니다. '기본값으로' 단추는 두지 않습니다 — 되돌리기는 저장 · 초기화(설정 줄)로.",
  "끈 속성도 검색 · 필터 · 정렬에는 쓸 수 있고, 인쇄 미리보기의 기본 열은 이 설정을 따릅니다. 바뀌면 팝오버 맨 아래에 까닭(열 순서가 변경되었습니다 · 열 표시가 변경되었습니다 · 열 너비가 조정되었습니다)이 나옵니다."],
  stage([["기본 — 켠 열 · 끈 열(아래로)", inst("eye", E_A, popFix), 300], ["끄는 중 — 끄는 줄 연한 파랑 · 지나는 줄 38px 비킴", inst("eye", E_B, popFix), 300]]),
  { src: "tools/parts/tpl/tool-eye.html(엔진 core/02-markup pE 구간 · 새 tpl). 값 eHead · eRows · eAllD · dE(core/06-js · 끌기 eDown은 grid-lib)." });

// ── 카드 05 눈(캘린더) ──
const c05 = section("05", "눈 (캘린더) — 블록 안 정보 · 마우스 올리면 보이는 정보", [
  "캘린더에서는 눈이 일정 블록 안에 넣을 정보를 정합니다. 칸마다 [블록] [마우스] 두 단추 — 블록 = 일정 블록 안에 늘 표시, 마우스 = 마우스를 올리면 표시. 제목은 맨 위 고정('항상 표시'), 시간은 '레이아웃 › 시간 표기'에서 정합니다.",
  "블록 안에 켤 수 있는 속성은 최대 개수가 있어 넘기면 '칸 안에는 제목 · 시간 말고 속성을 n개까지 켤 수 있습니다 — 최대'로 막습니다. 캘린더는 [모두 보이기] · [모두 숨기기]가 없고 눈 아이콘도 없습니다.",
  "목록의 위쪽일수록 우선순위가 높고, 블록이 작아지면 아래쪽 정보부터 사라집니다(손잡이를 끌어 바꿉니다).",
  "옛 장의 '블록 크기 시험'(크기를 바꿔 줄어드는 순서를 직접 확인)은 앱에 아직 없습니다 — 아래 옛 그림 그대로."],
  stage([["캘린더 — 블록 · 마우스 두 단추", inst("eye", E_C, popFix), 300]])
  + `<div style="display:flex;flex-direction:column;gap:8px">${noApp("블록 크기 시험(크기별로 아래 정보부터 사라지는 모습) — 옛 장의 설명용 그림", 1)}${stage([["옛 그림 — 블록 크기", `<div style="width:300px;display:flex;flex-direction:column;gap:8px">${OLD_BLOCK}</div>`, 300]])}</div>`,
  { src: "tools/parts/tpl/tool-eye.html(위와 같은 틀 — 값만 다름: calHide · bOn · hOn · eAllD none · 고정 줄 fixed/fixT)." });

// ── 카드 06 · 07 보기(C-P43으로) ──
const viewNote = (what) => `<div style="background:${C("파랑-2")};border-radius:10px;padding:14px 16px;font-size:13px;line-height:1.7;color:${C("회색-8")}"><b style="color:${ACC}">보기 방식 → C-P43 참고</b><br>${what} 보기 방식 팝오버의 그림(묶음 6개 · 세부 · 옵션 자리)은 실제 부품 tools/parts/view-pop-lib.js · tpl/view-pop.html 로 C-P43 장이 그립니다 — 이 장에서는 겹쳐 그리지 않습니다.</div>`;
const c06 = section("06", "보기 (표 화면) — 보기 방식과 세부", [
  "설정 줄의 [레이아웃] 단추(지금 보기 방식 모양 아이콘 — 표 · 카드 · 목록…) 아래 팝오버. 위쪽은 보기 방식, 아래는 그 방식의 세부 설정입니다. 이전의 슬라이더(⚙) 아이콘은 이 단추로 합쳤습니다 — 정보 선택은 숨기기(눈), 보는 모양은 레이아웃입니다.",
  "표 화면의 세부는 행 높이(좁게 · 보통 · 넓게), 긴 글(한 줄로 자르기 · 줄변경) 등 화면마다 필요한 것만 둡니다. 보기(표/카드) 변경은 바로 적용되며 바뀐 까닭 줄은 '보기 방식이 변경되었습니다' 등으로 나옵니다.",
  "묶음을 바꿔도 필터 · 정렬 · 표시할 정보는 유지됩니다."], viewNote("표 · 목록 · 갤러리 · 캘린더 · 피드 · 요약 묶음과 세부(표/교차표 · 목록/카드 …)·"), { src: "tools/parts/gen-p43.cjs → project/C-P43-view-pop-parts.dc.html(view-pop-lib VIEWPOP.render). 앱의 지금 팝오버 마크업은 core/02-markup pV 구간." });
const c07 = section("07", "보기 (캘린더) — 목록 · 주간 · 월간 · 연간 + 세부", [
  "캘린더의 목록 · 주간 · 월간 · 연간도 '보여지는 모양'이라 같은 아이콘, 같은 자리에 둡니다. 위쪽 보기 방식에서 고르면 아래 세부가 그 방식에 맞게 바뀝니다.",
  "세부(보기별): 주간 = 보이는 요일(1일 · 5일 · 7일) · 시간 단위, 월간 = 보이는 요일(5일 · 7일) · 보이는 주, 연간 = 보이는 달. 한 주 시작은 전체 설정입니다.",
  "자주 바꾸는 화면이라 단축키는 그대로 둡니다(숫자 키 · Ctrl+스크롤). 캘린더 보기에는 정렬 · 그룹화 단추가 없습니다(261209)."], viewNote("캘린더 묶음의 세부(목록 · 주간 · 월간 · 연간) ·"), { src: "C-P43 + 캘린더 세부 옵션은 cal-lib(엔진 블록 parts/cal-lib.js)가 옵션 자리에 끼움." });

// ── 카드 08 도구 줄 순서와 상태 ──
const c08 = section("08", "도구 줄 순서와 상태 표시", [
  "도구 줄 = 돋보기 · 설정 · 인쇄 아이콘 3개 + [+ 추가](1-3 확정, 대표 261208). 설정 아이콘을 누르면 탭 줄 바로 아래에 오른쪽 정렬 설정 줄(높이 42, 본문을 아래로 밀어냄)이 열리고, 순서는 필터 → 정렬 → 그룹화 → 숨기기 → 레이아웃(아이콘 + 글자 버튼)입니다. 해당 없는 도구는 빠집니다(캘린더는 정렬 · 그룹화 없음, 차트 탭은 필터만).",
  "열려 있는 설정 아이콘 · 도구 단추는 옅은 파란 바탕, 조건이 걸린 도구 단추는 파란 글자 + 개수. 바뀐(미저장) 도구는 단추가 주황 바탕 + 주황 글자 + 개수이고 설정 아이콘은 주황 + 변경된 도구 수 배지(주황, 흰 글자)입니다.",
  "설정 줄은 저절로 열리지 않습니다 — 열 너비 · 열 순서처럼 표에서 바로 바꾼 것도 줄을 열지 않아 표 위가 밀리지 않습니다(261208). 열어 둔 상태는 탭마다 기억합니다.",
  "팝오버는 한 번에 하나만 열립니다. 바깥 클릭 · Esc로 닫고, 값은 바로 적용됩니다(적용 버튼 없음). 설정은 사람별로 저장합니다."],
  stage([["닫힘 — 변경된 것 없음", bar({}, null), 1040], ["설정 줄 열림 — 조건이 걸린 단추는 파란 글자 + 개수(필터 3 · 정렬 2)", bar({ tools: tools(true, 0) }, SB_COUNT), 1040], ["열린 도구 — [숨기기] 단추를 눌러 팝오버가 열린 상태(연한 파랑 바탕)", bar({ tools: tools(true, 0) }, SB_OPEN), 1040],
    ["변경된 도구가 있음 — 설정 아이콘 주황 + 배지 2, 줄 맨 앞에 [초기화] [저장]", bar({ tools: tools(true, 2) }, SB_DIRTY), 1040], ["설정 줄을 닫았지만 변경된 도구가 있을 때 — 아이콘만 주황 + 배지(줄은 저절로 열리지 않음)", bar({ tools: tools(false, 2) }, null), 1040]], { col: true }),
  { src: "tools/parts/tpl/tool-sbrow.html(엔진 core/02-markup sbOn 설정 줄 · 새 tpl) + title-row.html(도구 줄). 값 sbTools · dAny · tools(core/05-js sbTools · headTools)." });

// ── 카드 09 묶음 ──
const c09 = section("09", "묶음 — 속성으로 나누어 묶어 본다(1~3단계)", [
  "설정 줄의 [그룹화] 단추 팝오버. 목록을 속성으로 나누어 묶어 보여 줍니다. 폭 280px, 제목 '묶을 기준 (고른 순서대로 1~3단계)' 13px 700, 선택지는 라디오 모양 36px 줄(묶음 없음 / 묶을 수 있는 속성들 — 선택 칸만).",
  "속성을 누른 순서가 1단계 · 2단계 · 3단계이고(줄 오른쪽 파랑 12px 'n단계'), 고른 속성을 다시 누르면 빠지며 뒤 단계가 앞으로 당겨집니다. 3단계가 차면 더 고를 수 없고, '묶음 없음'을 누르면 모두 풀립니다. 고르면 바로 적용되고 저장 전이면 아래에 '묶음 기준이 변경되었습니다'가 나옵니다(저장 · 초기화는 설정 줄).",
  "캘린더 · 차트 보기에는 그룹화 단추가 없습니다. 표에서의 모양은 표 부품(C-P37). 메뉴마다 쓰는 속성 이름이 다릅니다(앱 stu 값, 점검 261208 B10)."],
  stage([["1) 묶음 없음 (기본)", inst("group", G([]), popFix), 280], ["2) 학년으로 1단계", inst("group", G(["학년"]), popFix), 280], ["3) 학년 → 수업 (2단계)", inst("group", G(["학년", "수업"]), popFix), 280], ["4) 3단계가 찬 모습 — 학년 → 수업 → 학교 (더 고를 수 없음)", inst("group", G(["학년", "수업", "학교"]), popFix), 280]]),
  { src: "tools/parts/tpl/tool-group.html(엔진 core/02-markup pG 구간 · 새 tpl). 값 gOpts · dG · dGWhy(core/06-js)." });

// ── 카드 10 탭별 독립 설정 ──
const c10 = section("10", "탭별 독립 설정", [
  "보기(표/카드) · 필터 · 정렬 · 묶음 · 표시할 정보는 메뉴마다, 탭마다 따로 가집니다. 한 탭에서 변경해도 다른 탭은 그대로이고, 돌아오면 그 탭이 바꿔 둔 상태로 남아 있습니다.",
  "예: 재원생 탭에 필터 1개와 카드 보기를 걸어도 신규문의 탭은 표 보기 · 필터 없음. 이 장의 도구 팝오버는 모두 '지금 연 탭'의 설정만 다룹니다. 설정 줄을 열어 둔 상태도 탭마다 기억합니다."],
  stage([["재원생 탭 (필터 1 · 카드 보기)", bar({ tools: tools(true, 0) }, SB_TAB1), 1040], ["신규문의 탭 (설정 없음 · 표 보기) — 재원생 탭 설정이 따라오지 않음", bar({ tabs: [tab("재원생 4", false), tab("신규문의 4", true), tab("수강 예정 1", false), tab("퇴원 1", false)], tools: tools(true, 0) }, SB_TAB2), 1040]], { col: true }),
  { src: "title-row.html(탭 줄) + tool-sbrow.html. 탭마다 값이 다름: 필터 단추 개수 · 레이아웃 아이콘(표 ↔ 카드)." });

// ── 카드 11 저장 · 초기화 규칙 ──
const RULES = [["변경하면", "해당 도구 단추 주황 + 배지(주황) · 설정 아이콘 주황 + 변경된 도구 수 배지 · 그 팝오버 맨 아래에 주황 점 + 바뀐 까닭 줄 · 설정 줄 맨 앞에 [초기화] [저장]"], ["설정 줄 [저장]", "변경된 도구 전부를 한 번에 저장(저장 기준이 됨 · 주황 사라짐 · 보기 포함)"], ["설정 줄 [초기화]", "변경된 도구 전부를 마지막 저장 상태로(저장한 적이 없으면 처음 상태)"], ["팝오버 아래 줄", "바뀐 까닭만 보임(버튼 없음) — 필터 조건 · 정렬 기준 · 묶음 기준 · 열 순서 · 열 표시 · 열 너비 · 끌어서 바꾼 순서"], ["다른 탭", "저장 여부도 탭마다 따로"], ["되돌리기", "Ctrl+Z로도 됨"]];
const ruleTbl = `<div style="border:1px solid ${C("회색-2.2")};border-radius:8px;overflow:hidden;background:${WHITE};width:760px">${RULES.map((r, i) => `<div style="display:flex;${i ? `border-top:1px solid ${C("회색-2")};` : ""}font-size:13px;line-height:1.7"><span style="width:140px;flex:none;padding:8px 12px;font-weight:700;background:${C("회색-1.2")}">${r[0]}</span><span style="flex:1;padding:8px 12px">${r[1]}</span></div>`).join("")}</div>`;
const c11 = section("11", "저장 · 초기화 규칙 (노션식)", [
  "대상: 필터 · 정렬 · 묶음 · 표시할 정보(+ 보기). 변경하면 ① 변경된 도구 단추가 주황(바탕 · 글자 · 배지) ② 그 팝오버 맨 아래에 얇은 구분선과 주황 점 + 바뀐 까닭 줄 ③ 설정 아이콘에 주황 + 변경된 도구 수 배지 ④ 설정 줄을 열면 맨 앞에 [초기화] [저장]이 나타납니다. 주황 상자 안에 버튼을 넣지 않고, 헤드에 따로 떠 있는 안내 줄은 두지 않습니다(본문이 밀리지 않게).",
  "[초기화] [저장]은 변경된 도구 전부에 한 번에 적용됩니다(261208 대표). 저장 = 그 상태를 저장 기준으로 삼고 주황이 사라짐, 초기화 = 마지막 저장 상태로 되돌림(저장한 적이 없으면 처음 상태).",
  "옛 장의 '돋보기 왼쪽 [초기화] [보기 저장]'(처음 안)과 팝오버 안 [초기화] [저장] 버튼은 1-3에서 설정 줄 맨 앞 한 곳으로 바뀌어 앱에 없습니다 — 이 장은 앱 그대로."],
  stage([["바뀐 까닭 줄 — 필터", inst("filter", Object.assign({}, F_D, { fEmpty: false, fFootD: "flex", dF: true, dFWhy: [{ t: "필터 조건이 변경되었습니다" }], fRules: [rule({ a: "학년", op: "이다", isSel: true, vLab: "고1", aOpts: aOpts("학년"), oOpts: oOpts(["이다", "아님"], "이다") })] }), popFix), 540], ["바뀐 까닭 줄 — 눈(열 순서 · 열 표시 · 열 너비 중 해당하는 것만)", inst("eye", Object.assign({}, E_A, { dEWhy: [{ t: "열 순서가 변경되었습니다" }, { t: "열 표시가 변경되었습니다" }, { t: "열 너비가 조정되었습니다" }] }), popFix), 300], ["설정 줄 — [초기화] [저장]은 변경된 도구 전부", bar({ tools: tools(true, 2) }, SB_DIRTY), 1040]])
  + `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:700;color:${C("회색-8")}">규칙 한눈에</span>${ruleTbl}</div>`,
  { src: "tool-sbrow.html(dAny · dirtySaveAll · dirtyResetAll) + 팝오버 tpl 아래 줄(dF · dS · dE · dG · dFWhy …). 저장 · 초기화 = 엔진 saveCfg(키들) · resetCfg(키들)(core/06-js)." });

// ── 끝 카드: 쓰는 곳 ──
const SP = JSON.parse(fs.readFileSync(path.join(__dirname, "sheet-parts.json"), "utf8"))["C-P04b"] || [];
const REP = ["std-class", "std-att", "std-sched", "std-school", "today"];   // 대표 화면(전체 목록은 부품 보기가 sheet-parts.json × rebuild --where 출처 표로 자동으로 붙임)
REP.forEach((id) => { if (!fs.existsSync(path.join(ROOT, "tools/std/manifest", id + ".json"))) throw new Error("대표 화면 매니페스트 없음: " + id); });
const kv = (rows) => `<div style="border:1px solid ${C("회색-2.2")};border-radius:8px;overflow:hidden;background:${WHITE}">${rows.map((r, i) => `<div style="display:flex;${i ? `border-top:1px solid ${C("회색-2")};` : ""}font-size:13px;line-height:1.7"><span style="width:200px;flex:none;padding:8px 12px;font-weight:700;background:${C("회색-1.2")}">${r[0]}</span><span style="flex:1;padding:8px 12px">${r[1]}</span></div>`).join("")}</div>`;
const code = (t) => `<code style="font-family:ui-monospace,Consolas,monospace;font-size:12px;background:${C("회색-1.2")};padding:1px 6px;border-radius:4px">${esc(t)}</code>`;
const cUse = section("12", "쓰는 곳", [
  "도구 줄 · 설정 줄 · 팝오버는 엔진(Screens)의 공용 틀이라 엔진 위에 조립되는 모든 표 · 카드 · 캘린더 화면이 같은 순서 · 같은 규칙으로 씁니다. sheet-parts.json 의 C-P04b 줄 = " + SP.map(code).join(" ") + "(엔진 안에 있음).",
  "쓰는 화면 목록은 부품 보기가 이 줄 × rebuild --where 출처 표(build-std --origin)로 자동으로 붙입니다."],
  kv([["부품 원본(마크업)", `${code("tools/menus/parts/core/02-markup.txt")} — 필터 pF · 정렬 pS · 숨기기 pE · 그룹화 pG · 보기 pV · 설정 줄 sbOn · 도구 줄 검색(tsIcOn · tsOn) · 도구 단추(tools)`], ["부품 원본(값)", `${code("tools/menus/parts/core/05-js.txt")} headTools · sbTools · popFrom · tsOpen · ${code("core/06-js.txt")} 필터 · 정렬 · 눈 · 묶음 값(fRules · sRows · eRows · gOpts) · 바뀐 까닭(dFWhy …) · saveCfg · resetCfg`], ["표 칸 · 눈 끌기", `${code("tools/menus/parts/grid-lib.js")}(eDown 끌기 · 열 머리 빠른 정렬)`], ["이 장이 읽는 틀", `${code("tools/parts/tpl/tool-filter · tool-sort · tool-eye · tool-group · tool-sbrow.html")}(새 tpl · 엔진 같은 구간) + ${code("tools/menus/parts/title-row.html")}`], ["보기 방식 팝오버", `${code("tools/parts/view-pop-lib.js")} · ${code("tpl/view-pop.html")} → C-P43`], ["대표 화면", REP.map(code).join(" ") + " … (엔진 화면 전부 — 아래 화면 목록은 자동)"]]));

// ── 끝 카드: 입력 값 규격(템플릿의 {{이름}}을 읽어 표를 채움) ──
const scan = (t) => {   // 템플릿 글 → { top: 이름[], loops: [{ list, as, fields[] }] }
  const top = new Set(), loops = []; for (const m of t.matchAll(/\{\{(\w+)\}\}/g)) top.add(m[1]);
  const stack = [], re = /<sc-for\b[^>]*?list="\{\{([\w.]+)\}\}"[^>]*?as="(\w+)"[^>]*>|<\/sc-for>/g; let m;
  while ((m = re.exec(t))) { if (m[0][1] === "/") { const o = stack.pop(); o.end = m.index; loops.push(o); } else stack.push({ list: m[1], as: m[2], start: m.index + m[0].length }); }
  loops.forEach((o) => { const body = t.slice(o.start, o.end), f = new Set(); for (const x of body.matchAll(new RegExp("\\b" + o.as + "\\.(\\w+)", "g"))) f.add(x[1]); o.fields = [...f]; });
  return { top: [...top], loops };
};
const MEAN = {
  pF: "필터 팝오버를 보임(설정 줄 [필터] 단추가 열 때)", pS: "정렬 팝오버를 보임", pE: "눈(표시할 정보) 팝오버를 보임", pG: "묶음 팝오버를 보임", popRightX: "앱에서 팝오버의 오른쪽 자리(px) — 이 장 그림은 흐름 안에 놓아 안 씀", popTopY: "앱에서 팝오버의 위쪽 자리(px) — 이 장 그림은 안 씀",
  fOvY: "팝오버 세로 넘침('auto' · 칸 · 값 목록이 열린 동안은 'visible')", fmClose: "팝오버 빈 곳을 누르면 열린 목록 닫기", fFootD: "아래 줄(+ 조건 추가 · 전체 해제)을 보일지('flex' · 'none')", cycM: "'모두 만족 / 하나라도 만족' 바꾸기", fMode: "줄 사이 관계 글", fRules: "조건 줄 목록", fEmpty: "조건이 없음 → 칸 고르기 목록을 보임", fPick: "거를 칸 고르기 목록", addF: "+ 조건 추가", clrF: "전체 해제", dF: "필터가 바뀜(미저장) → 까닭 줄을 보임", dFWhy: "바뀐 까닭 줄 목록",
  sRows: "정렬 줄 목록(위가 1순위)", sEmpty: "정렬이 없음 → 안내 + 칸 고르기", sEmptyT: "정렬이 없을 때 안내 글", sPick: "정렬할 칸 고르기 목록", sFootD: "아래 줄(+ 정렬 추가 · 초기화)을 보일지", addS: "+ 정렬 추가", clrS: "정렬 초기화", dS: "정렬이 바뀜 → 까닭 줄을 보임", dSWhy: "바뀐 까닭 줄 목록",
  eHead: "맨 위 왼쪽 글(표 · 카드 = '표와 카드에 함께 적용' / 캘린더 = '캘린더: 블록에 표시 · 마우스 올리면 표시')", allShow: "모두 보이기", eAllD: "모두 보이기 · 숨기기 단추를 보일지('inline-block' · 캘린더는 'none')", allHide: "모두 숨기기", eRows: "속성 줄 목록(켠 열 먼저, 끈 열은 아래)", dE: "눈 설정이 바뀜 → 까닭 줄을 보임", dEWhy: "바뀐 까닭 줄 목록",
  gOpts: "묶음 선택지 목록(묶음 없음 + 묶을 수 있는 속성)", dG: "묶음이 바뀜 → 까닭 줄을 보임", dGWhy: "바뀐 까닭 줄 목록",
  sbOn: "설정 줄을 보일지(탭마다 기억)", dAny: "바뀐 도구가 하나라도 있음 → 줄 맨 앞에 [초기화] [저장]", dirtyResetAll: "[초기화] — 바뀐 도구 전부 마지막 저장 상태로", dirtySaveAll: "[저장] — 바뀐 도구 전부 저장", sbTools: "설정 줄 도구 단추 목록(필터 → 정렬 → 그룹화 → 숨기기 → 레이아웃)",
  tabs: "탭 목록", tools: "도구 줄 아이콘 단추(보기 설정 · 인쇄)", tsIcOn: "접힌 돋보기 아이콘을 보일지", tsOn: "펼친 검색 칸을 보일지", tsq: "검색어", tsIcC: "검색 칸 안 돋보기 색(검색어가 있으면 주황)", tsOpen: "돋보기를 누름 → 칸 펼침 · 포커스", typeTs: "검색어 입력", tsKey: "Esc → 검색어 비우기 · 접기", closeTs: "× → 검색 초기화하고 닫기", fdBare: "검색 칸 입력의 바탕 없는 모양 글(엔진 fieldBareCss)", accent: "강조 색(탭 밑줄 · 추가 단추)",
  addDisp: "추가 단추 영역 display", addBtnT: "추가 단추 글", addBg: "추가 단추 바탕", addInk: "추가 단추 글자색", addSh: "추가 단추 그림자", addCur: "커서", addOp: "투명도", addPick: "추가 단추를 누름", amHas: "aria-haspopup", amExp: "aria-expanded", addBusyA: "aria-disabled", addBusyTip: "title",
  "r.zi": "줄 겹침 순서(목록이 열린 줄이 위로 — 3)", "r.tA": "칸 단추를 누름(목록 열기)", "r.mA": "칸 목록이 열려 있음", "r.a": "칸 이름", "r.tO": "조건 단추를 누름", "r.mO": "조건 목록이 열려 있음", "r.op": "조건 글", "r.isSel": "선택 칸 → 값 단추(여러 개)", "r.tV": "값 단추를 누름", "r.mV": "값 목록이 열려 있음", "r.vInk": "값 글자색(비었으면 연한 회색)", "r.vLab": "값 글(고른 값들 · 없으면 '값 고르기')", "r.isTxt": "글자 입력칸을 보임", "r.v1": "첫째 값 입력", "r.in1": "첫째 값 입력 이벤트", "r.isNum": "숫자 입력칸", "r.ph1": "안내 글(최소 · 숫자 · 시작 날짜 …)", "r.nw": "숫자 칸 폭(사이 = 92, 아니면 196)", "r.two": "'~' 뒤 둘째 칸을 보임(숫자 사이 · 날짜 기간)", "r.v2": "둘째 값", "r.in2": "둘째 값 입력 이벤트", "r.isDate": "날짜 입력칸", "r.dw": "날짜 칸 폭(기간 = 118, 아니면 196)", "r.isNone": "'값을 입력하지 않습니다' 안내(비어 있음)", "r.del": "줄 × 삭제", "r.aOpts": "칸 목록", "r.oOpts": "조건 목록", "r.vOpts": "값 목록",
  "aOpts.ty": "칸 종류 글(글자 · 숫자 · 날짜 · 선택)", "vOpts.line": "체크 칸 테두리색", "vOpts.fill": "체크 칸 채움색(켜면 강조)", "vOpts.mk": "체크 표시 경로(켜면 값, 꺼지면 빈 글)", "vOpts.gpad": "칩 안 여백('1px 6px' · 칩 아니면 '0')", "vOpts.gbg": "옵션 칩 바탕(칸 칩 색)", "vOpts.gink": "옵션 칩 글자색", "vOpts.mOn": "⋯ 색 바꾸기를 보일지", "vOpts.more": "⋯ 색 바꾸기를 누름",
  "o.on": "고른 항목인지", "o.pick": "누름", "o.bg": "바탕(고른 항목 = 연한 파랑)", "o.ink": "글자색(고른 항목 = 강조)", "o.wt": "굵기(고른 항목 700)", "o.label": "글", "o.ty": "종류 글",
  "n": "순위 번호", "cyc": "칸 단추를 누름 → 다음 칸", "dir": "'오름차순' · '내림차순'", "flip": "방향 뒤집기", "del": "줄 삭제",
  "id": "속성 번호(−1 = 이름, −2 = 시간)", "rbg": "줄 바탕(끄는 줄 = 연한 파랑)", "ty": "끌 때 세로 비킴(px · 38 · −38)", "tr": "비킴 transition 글", "dn": "손잡이를 누름(끌기 시작)", "hcur": "손잡이 커서('grab' · 켠 열이 아니면 'default')", "eRows.ink": "글자색(끈 열 = 연한 회색)", "tabs.ink": "탭 글자색(지금 탭 진하게)", "sbTools.ink": "단추 글자색(걸림 = 강조 · 바뀜 = 주황)", "tools.ic": "아이콘 색(열림 = 강조 · 바뀜 = 주황)", "eRows.label": "속성 이름", "label": "글", "fixed": "고정 줄(이름 · 제목 · 시간) → 고정 글", "fixT": "고정 줄 글('항상 표시' · '레이아웃 › 시간 표기')", "calHide": "캘린더 줄 → [블록] [마우스] 두 단추", "bOn": "블록에 표시 켬", "bPick": "[블록]을 누름", "bBg": "[블록] 바탕", "bInk": "[블록] 글자색", "hOn": "마우스 올리면 표시 켬", "hPick": "[마우스]를 누름", "hBg": "[마우스] 바탕", "hInk": "[마우스] 글자색", "eyeOn": "눈 단추를 보일지(이름 · 캘린더는 없음)", "on": "켜짐", "tip": "눈 단추 title · aria-label", "eye": "눈 색", "d": "눈 경로(켜짐 · 꺼짐)",
  "lv": "'1단계' ~ '3단계'(고른 순서) · 안 고르면 빈 글", "gOpts.line": "라디오 테두리색(고르면 강조)", "gOpts.fill": "라디오 채움색", "tabs.line": "탭 밑줄색(지금 탭 = 강조)",
  "t": "글(바뀐 까닭 한 줄)",
  "tabs.k": "탭 번호(글)", "sbTools.k": "도구 키('t1' 필터 · 't2' 정렬 · 't6' 그룹화 · 't3' 숨기기 · 't4' 레이아웃)", "dty": "바뀜 표시('1' · '0')", "bg": "바탕(열림 = 연한 파랑 · 바뀜 = 연한 주황)", "icon": "아이콘 경로", "cOn": "개수를 보일지", "cnt": "개수 글", "bd": "배지를 보일지", "bt": "배지 글(바뀐 도구 수)", "bc": "배지 바탕(주황)", "ic": "아이콘 색", "i": "도구 번호", "pick": "누름",
  "ip": "탭 아이콘 경로(없으면 빈 글)", "disp": "'inline-flex' · '더 보기'로 들어가면 'none'", "weight": "굵기(지금 탭 700)",
};
const typeOf = (v) => typeof v === "function" ? "함수" : Array.isArray(v) ? "목록" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : v && typeof v === "object" ? "묶음" : "글";
const showV = (v) => typeof v === "function" ? "—" : Array.isArray(v) ? "목록 " + v.length + "개" : typeof v === "boolean" ? String(v) : v === "" || v === undefined ? "(빈 글)" : String(v).length > 28 ? String(v).slice(0, 26) + "…" : String(v);
const merge = (list) => { const m = {}; for (const o of list) for (const k of Object.keys(o)) { const v = o[k]; if (!(k in m)) m[k] = Array.isArray(v) ? v.slice() : v; else if (Array.isArray(m[k]) && Array.isArray(v)) m[k] = m[k].concat(v); else if (m[k] === "" || m[k] === false) m[k] = v; } return m; };
const mergeTop = (list) => { const m = {}; for (const o of list) for (const k of Object.keys(o)) { const v = o[k]; if (!(k in m) || m[k] === "" || (Array.isArray(m[k]) && !m[k].length)) m[k] = v; } return m; };
const specTable = (tplName, only) => {
  const text = TPL[tplName], sc = scan(text), ex = mergeTop(SPEC[tplName] || [{}]), exAll = merge(SPEC[tplName] || [{}]), rows = [], missing = [];
  for (const n of sc.top.filter((x) => !only || only.includes(x))) { const m = MEAN[n]; if (m === undefined) missing.push(n); rows.push([n, typeOf(ex[n]), showV(ex[n]), m || ""]); }
  for (const lp of sc.loops) {
    const parts = lp.list.split("."), root = parts[0];
    if (only && !only.includes(root)) continue;
    let items;   // 이 반복이 도는 목록의 예시 항목(합침) — 안쪽 반복(r.aOpts)은 바깥 반복(fRules)의 항목에서
    if (parts.length === 1) items = exAll[root] || [];
    else { const outer = sc.loops.find((l) => l.as === root && l.start < lp.start && l.end > lp.end); items = outer ? (merge(exAll[outer.list] || [])[parts[1]] || []) : []; }
    const first = mergeTop(items), last = parts[parts.length - 1], label = parts.length === 1 ? last : (sc.loops.find((l) => l.as === root && l.start < lp.start && l.end > lp.end) || { list: root }).list + "[]." + last;
    for (const f of lp.fields) { const m = MEAN[last + "." + f] || MEAN[lp.as + "." + f] || MEAN[f]; if (m === undefined) missing.push(last + "." + f); rows.push([(parts.length === 1 ? last : label) + "[]." + f, typeOf(first[f]), showV(first[f]), m || ""]); }
  }
  if (missing.length) throw new Error("값 뜻 글이 없음(" + tplName + "): " + [...new Set(missing)].join(" · "));
  return rows;
};
const specHtml = (title, rows) => `<div style="display:flex;flex-direction:column;gap:6px;min-width:0"><span style="font-size:13px;font-weight:700">${title}</span><div style="border:1px solid ${C("회색-2.2")};border-radius:8px;overflow:hidden;background:${WHITE}"><div style="display:flex;background:${C("회색-1.2")};font-size:12px;font-weight:700;color:${C("회색-8")}"><span style="width:150px;padding:6px 8px;flex:none">이름</span><span style="width:52px;padding:6px 8px;flex:none">형</span><span style="width:120px;padding:6px 8px;flex:none">예</span><span style="flex:1;padding:6px 8px">뜻</span></div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${C("회색-2")};font-size:12px;line-height:1.6"><span style="width:150px;padding:5px 8px;flex:none;font-family:ui-monospace,Consolas,monospace;font-size:11px;word-break:break-all">${esc(r[0])}</span><span style="width:52px;padding:5px 8px;flex:none;color:${SUB}">${r[1]}</span><span style="width:120px;padding:5px 8px;flex:none;color:${SUB};word-break:break-all">${esc(r[2])}</span><span style="flex:1;min-width:0;padding:5px 8px">${esc(r[3])}</span></div>`).join("")}</div></div>`;
const TR_USED = ["tabs", "tools", "tsIcOn", "tsOn", "tsq", "tsIcC", "tsOpen", "typeTs", "tsKey", "closeTs", "fdBare", "accent", "addDisp", "addBtnT", "addBg", "addInk", "addSh", "addCur", "addOp", "addPick", "amHas", "amExp", "addBusyA", "addBusyTip"];
const cSpec = section("13", "입력 값 규격 — 템플릿이 받는 값", [
  "이 장의 모든 그림은 템플릿(tool-filter · tool-sort · tool-eye · tool-group · tool-sbrow · title-row)에 값을 넣어 그린 것입니다. 표는 템플릿의 값 이름과 sc-for 안 항목 이름을 생성기가 읽어 채운 것이고, 예 칸은 이 장이 쓴 첫 예시 값입니다.",
  "값을 만드는 쪽 = 엔진 core/06-js(fRules · sRows · eRows · gOpts · tools · sbTools · dFWhy …). 누르면 하는 일(함수)은 엔진 메서드가 끼웁니다. 색은 값 이름표(values.json) · 강조 묶음 CSS 변수. 새 tpl 5개는 엔진 마크업과 같은 글이고 앱에는 끼우지 않았습니다(앱 바이트 그대로).",
  "함수 항목은 예 칸이 '—'입니다. 그림에서는 안 씀: popRightX · popTopY(앱에서 팝오버를 설정 줄 단추 아래에 놓는 자리 — 이 장은 흐름 안에 놓음)."],
  `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start">${specHtml("필터 팝오버 — tool-filter.html", specTable("filter"))}${specHtml("정렬 팝오버 — tool-sort.html", specTable("sort"))}${specHtml("눈(표시할 정보) 팝오버 — tool-eye.html", specTable("eye"))}${specHtml("묶음 팝오버 — tool-group.html", specTable("group"))}${specHtml("설정 줄 — tool-sbrow.html", specTable("sbrow"))}${specHtml("도구 줄(검색 · 도구 단추 · 탭 · 추가) — title-row.html 중 이 장이 쓰는 값(나머지 기간 · 보기 메뉴 · 추가 메뉴 · 칸 편집기 값은 해당 장)", specTable("titlerow", TR_USED))}</div>`, { lw: 380 });

const cardsHtml = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, cUse, cSpec].join("\n");
const H = parseInt(process.argv[3]) || 9000;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>도구 팝오버 부품 (실제 부품)</title>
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
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-1.2")};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P04b · 도구 팝오버 부품 — 검색 · 필터 · 정렬 · 눈 · 묶음 · 보기 + 저장 · 초기화 (실제 부품)</span><span style="font-size:14px;color:${SUB};line-height:1.7">헤드 오른쪽 도구 줄과 설정 줄을 눌렀을 때 열리는 모양. 앱 마크업(엔진 core/02-markup · title-row.html)을 생성기(gen-p04b.cjs)가 읽어 예시 값으로 그린 장입니다 — 값은 엔진 core/06-js 가 만듭니다. 모든 화면이 같은 순서 · 같은 규칙을 씁니다.<br>필터 · 정렬 · 묶음 · 눈은 바꾼 뒤 저장하지 않으면 해당 도구 단추가 주황으로 바뀌고 설정 줄 맨 앞에 [초기화] [저장]이 나옵니다. 보기 방식 팝오버는 C-P43, 앱에 아직 없는 그림 ${NOAPP}칸(검색 2 · 필터 2 · 캘린더 눈 1)은 '앱에 아직 없음' 표지를 달고 옛 손그림 그대로 싣습니다(손으로 그린 옛 판은 부품 보기 '이전' 탭). 템플릿이 바뀌면 생성기를 다시 돌릴 것.</span></div>
${cardsHtml}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"${ACC}","options":["${ACC}"]},"$preview":{"width":1440,"height":${H}}}'>
const VALS = ${JSON.stringify(VALS).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(process.argv[2], dc.replace(/⟦값:([^⟧]+)⟧/g, (m, n) => { if (!V[n]) throw new Error("값 이름 없음: " + n); return V[n]; }));
console.log("ok · 앱에 아직 없음 " + NOAPP + "칸 · 값 " + Object.keys(VALS).length + "개");
