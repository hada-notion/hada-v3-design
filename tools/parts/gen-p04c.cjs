// node gen-p04c.cjs <out> [높이] — C-P04c 공용 표 부품: 열 · 체크박스 · 너비 · 순서 (대표 261213 "손그림이 아니라 실제 부품으로")
// 옛 손그림 판 = project/TableParts.dc.html (보관 · 옛 생성기 tools/gen-table.cjs — 둘 다 고치지 않음, 부품 보기 '이전' 탭).
// 그리는 길 (복사 없음 — 읽어서 그림):
//   ① 표 마크업 = tools/parts/tpl/table-grid.html 을 읽어 산출물에 싣고(live.cjs가 sc-for · sc-if · {{값}}을 펼침) 한 장면마다 값 이름 앞에 g<번호>_ 를 붙여 따로 그림.
//   ② 값 = 엔진이 만드는 그대로 — project/Screens.dc.html 의 엔진(tblVals · hmItems · amVals)을 화면 없이 불러(예시 학생 줄을 넣고 상태 · 보기 설정만 장면대로 둠) 나온 값을 싣는다.
//      색 · 칸 폭 · 칩 모양은 엔진이 정한 값 그대로. 칸 종류(valMake · colDef · colFit)도 엔진 함수를 부름.
//   ③ 선택 막대 · 추가 버튼 마크업은 tpl이 아니라 엔진 조각(core/02-markup.txt)에 박혀 있어 거기서 그 구역만 읽어 그림(새 tpl 없음 — 앱 바이트 그대로).
//   ④ 앱에 아직 없는 그림(기획만 있음)은 '앱에 아직 없음' 표지를 달고 옛 TableParts.dc.html 의 해당 카드 HTML을 읽어 싣는다(추측으로 새로 그리지 않음).
// 끝 카드 둘(쓰는 곳 · 입력 값 규격)은 sheet-parts.json · 매니페스트 출처 표 · 엔진 소스에서 이 생성기가 같이 만든다.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const L = require("./parts-lib2.cjs");
const { ul, tbl } = L;
const ROOT = path.join(__dirname, "..", "..");
const VAL = JSON.parse(fs.readFileSync(path.join(__dirname, "values/values.json"), "utf8"));
const c = (n) => { const v = VAL.색[n]; if (!v) throw new Error("값 이름 없음: " + n); return v; };
const rd = (...p) => fs.readFileSync(path.join(...p), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ────────────────────────────────────────────────────────────────────────────
// 엔진 불러오기 (화면 없이): project/Screens.dc.html 의 Component 클래스
// ────────────────────────────────────────────────────────────────────────────
function loadEngine() {
  const src = rd(ROOT, "project/Screens.dc.html"), m = src.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error("Screens.dc.html 스크립트 없음");
  class D { constructor(p) { this.props = p || {}; this.state = {}; } setState(o) { this.state = Object.assign({}, this.state, typeof o === "function" ? o(this.state) : o); } }
  const store = () => ({ getItem() { return null; }, setItem() { }, removeItem() { } });
  global.window = { innerWidth: 1920, addEventListener() { }, removeEventListener() { }, getSelection() { return null; } };
  global.document = { addEventListener() { }, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; } };
  global.localStorage = store(); global.sessionStorage = store();
  const C = new Function("DCLogic", m[1] + ";return Component")(D);
  const e = new C({}); e.flash = () => { };
  return e;
}
const E = loadEngine();
// 예시 학생 줄 (실제 학원 · 학생 이름 아님)
const ROWS = [
  { name: "예시 학생 A", nid: "ea", school: "예시중", grade: "중2", status: "재원", _e: ["여", "2012/03/14"] },
  { name: "예시 학생 B", nid: "eb", school: "예시중", grade: "중2", status: "재원", _e: ["남", "2012/07/02"] },
  { name: "예시 학생 C", nid: "ec", school: "예시중", grade: "중3", status: "재원", _e: ["여", "2011/11/09"] },
  { name: "예시 학생 D", nid: "ed", school: "샘플중", grade: "중2", status: "재원", _e: ["남", "2012/01/21"] },
  { name: "예시 학생 E", nid: "ee", school: "샘플중", grade: "중2", status: "재원", _e: ["여", "2012/05/30"] },
  { name: "예시 학생 F", nid: "ef", school: "샘플중", grade: "중3", status: "재원", _e: ["남", "2011/09/17"] },
];
function resetEngine(ss, cfg, state) {
  E.state = { ss: ss, stab: 0 }; E._spec = null; E._flat = null; E._fwC = null;
  const P = E.SPEC(); P.rows = () => ROWS; P.extra = (r) => r._e || null; E.rows = (j) => ROWS;
  if (cfg) { const T = {}; T[E.cfgKeyOf()] = cfg; E.state.cfgT = T; }
  Object.assign(E.state, state || {});
  return P;
}
const AT = () => E.AT();
// 보이는 칸 + 순서 + 칸 폭 → 보기 설정(cfgT) 한 벌
function cfgOf(names, o) {
  o = o || {}; const A = AT(), id = (n) => (n === "이름" ? -1 : A.indexOf(n));
  if (names.some((n) => id(n) === -2 || (n !== "이름" && id(n) < 0))) throw new Error("없는 칸 이름: " + names);
  const rest = A.map((n, i) => i).filter((i) => !names.includes(A[i]));
  const ord = [-1].concat(names.filter((n) => n !== "이름").map(id), rest);
  const cfg = { ordE: ord, onE: A.map((n, i) => names.includes(n)), colW: {} };
  Object.keys(o.w || {}).forEach((n) => { cfg.colW[id(n)] = o.w[n]; });
  if (o.gr) cfg.gr = o.gr.map(id);
  return cfg;
}

// 표 한 장면 → 엔진이 만든 값(함수 뺌) + 템플릿이 읽는 바깥 값
function gridScene(o) {
  const P = resetEngine(o.ss || 5, cfgOf(o.cols, { w: o.w, gr: o.gr }), o.state);
  const saved = P.cols.map((col) => col.chip); if (o.patchCols) o.patchCols(P);
  const rows = ROWS.slice(0, o.n || 3);
  if (o.sel) E.state.sel = Object.fromEntries(o.sel.map((i) => [E.sk(ROWS[i]), true]));
  if (o.act != null) { E.state.row = o.act; E.state.none = false; }
  if (o.colDrag != null) { E.state.colDrag = AT().indexOf(o.colDrag); E.state.colDx = o.dx; E.state.colB = o.b; }
  if (o.hm != null) E.state.hm = o.hm === "이름" ? -1 : AT().indexOf(o.hm);
  if (o.colRs != null) E.state.colRs = o.colRs === "이름" ? -1 : AT().indexOf(o.colRs);
  const TB = E.tblVals(rows, E.stC()), v = JSON.parse(JSON.stringify(TB.vals));
  P.cols.forEach((col, i) => { if (saved[i] === undefined) delete col.chip; else col.chip = saved[i]; });   // 장면마다 열 명세를 원래대로
  Object.assign(v, { tblMb: 0, noun: "학생", emLineOn: false, rowAddOn: false, rowGoOn: false });
  if (o.hover != null) { const r = v.trows[o.hover]; r.bgv = c("회색-1.3"); }
  return v;
}

// ────────────────────────────────────────────────────────────────────────────
// 템플릿 · 엔진 조각 읽기
// ────────────────────────────────────────────────────────────────────────────
const GRID = rd(__dirname, "tpl/table-grid.html");
const CORE2 = rd(ROOT, "tools/menus/parts/core/02-markup.txt"), CORE1 = rd(ROOT, "tools/menus/parts/core/01-markup.txt"), CORE4 = rd(ROOT, "tools/menus/parts/core/04-js.txt");
const balanced = (t, i, tag) => { const re = new RegExp("<(/?)" + tag + "(?=[\\s>])", "g"); re.lastIndex = i; let d = 0, m; while ((m = re.exec(t))) { d += m[1] ? -1 : 1; if (d === 0) return t.slice(i, t.indexOf(">", m.index) + 1); } throw new Error("닫는 표지 없음: " + tag); };
const ADDW = balanced(CORE2, CORE2.indexOf('<span class="addw"'), "span");
const BARX = balanced(CORE2, CORE2.indexOf('<sc-if value="{{barOn}}"'), "sc-if");
// 앱 CSS (표 · 줄 메뉴 · 추가 버튼 · 선택 막대에 쓰이는 줄만 엔진 조각에서 읽음)
const APPCSS = CORE1.split("\n").filter((l) => !/^\s*</.test(l) && /tbx-|\.lbm|\.lbb|\.lbnew|\.addtip|\.amr|\.amx|\.lbmi|\.lbc-cb/.test(l)).join("\n");
const cssDecl = (sel) => { const m = APPCSS.match(new RegExp(sel.replace(/[.\[\]()]/g, "\\$&") + "\\{([^}]*)\\}")); if (!m) throw new Error("앱 CSS 없음: " + sel); return m[1]; };

// 값 이름 앞에 장면 번호를 붙여 한 산출물에 여러 장면을 싣는다 (장면 안 반복 변수 c · r · m · p … 는 그대로)
const VALS = {}; let nInst = 0;
function inst(tpl, vals) {
  const pf = "g" + nInst++ + "_", scope = new Set([...tpl.matchAll(/\bas="(\w+)"/g)].map((m) => m[1]));
  const txt = tpl.replace(/\{\{(\s*)([A-Za-z_]\w*)((?:\.\w+)*)(\s*)\}\}/g, (m, a, n, rest, b) => (scope.has(n) || n === "true" || n === "false" || n === "null" ? m : "{{" + a + pf + n + rest + b + "}}"));
  Object.keys(vals).forEach((k) => { VALS[pf + k] = vals[k]; });
  return txt;
}
// 검사표 → 보이는 줄에 '선택됨' 표시가 되도록 checked 속성도 같이(앱은 06-js sync가 data-on을 checked로 옮김)
const GRIDX = GRID.replace(/data-on="\{\{r\.chk\}\}"/, 'data-on="{{r.chk}}" checked="{{r.chk}}"').replace(/data-on="\{\{allChk\}\}"/, 'data-on="{{allChk}}" checked="{{allChk}}"');
const grid = (o, patch) => { const v = gridScene(o); let t = GRIDX; if (patch) t = patch(t); return inst(t, v); };

// ────────────────────────────────────────────────────────────────────────────
// 카드 틀 (옛 TableParts 꼴 — 번호 · 제목 · 쓰는 곳 · 규칙 · 본문)
// ────────────────────────────────────────────────────────────────────────────
const { A, INK, G, LBD, BG } = L;
const sec = (no, title, rows, body) => `<section style="grid-column:1 / -1;box-sizing:border-box;background:${c("회색-1")};border:1px solid ${c("회색-2.2")};border-radius:16px;padding:22px 24px 24px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:12px;font-weight:700;color:${A}">${no}</span><span style="font-size:17px;font-weight:700">${title}</span></div>${rows && rows.length ? `<div style="display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.7;color:${c("회색-8")}">${rows.map(([k, v]) => `<div style="display:flex;gap:10px"><span style="width:44px;flex:none;font-weight:700;color:${G}">${k}</span><span style="flex:1">${v}</span></div>`).join("")}</div>` : ""}${body}</section>`;
const stage = (inner) => `<div style="margin-top:4px;background:${BG};border-radius:12px;padding:16px;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">${inner}</div>`;
const stageCol = (inner) => `<div style="margin-top:4px;background:${BG};border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:16px;align-items:flex-start">${inner}</div>`;
const st = (name, inner, w) => `<div style="display:flex;flex-direction:column;gap:6px;${w ? `width:${w}px;` : ""}min-width:0"><span style="font-size:12px;font-weight:700;color:${c("회색-8")}">${name}</span>${inner}</div>`;
const cap = (t) => `<span style="font-size:12px;color:${G};line-height:1.6">${t}</span>`;
const tag = (t, tone) => `<span style="display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:4px;background:${tone === "warn" ? c("주황-2") : c("회색-2")};color:${tone === "warn" ? c("주황-7") : c("회색-7")};font-size:11px;font-weight:700;white-space:nowrap;flex:none">${t}</span>`;
const noApp = (inner, why) => `<div style="display:flex;flex-direction:column;gap:6px;border:1px dashed ${c("회색-3")};border-radius:10px;padding:10px 12px;min-width:0"><div style="display:flex;align-items:center;gap:8px">${tag("앱에 아직 없음", "warn")}<span style="font-size:12px;color:${G}">${why}</span></div>${inner}</div>`;
const oldDraw = (inner, why) => `<div style="display:flex;flex-direction:column;gap:6px;border:1px dashed ${c("회색-3")};border-radius:10px;padding:10px 12px;min-width:0"><div style="display:flex;align-items:center;gap:8px">${tag("옛 그림 그대로")}<span style="font-size:12px;color:${G}">${why}</span></div>${inner}</div>`;
const wrapH = (h, inner, cls) => `<div class="${cls || ""}" style="display:flex;flex-direction:column;${h ? `height:${h}px;` : ""}align-items:flex-start;min-width:0">${inner}</div>`;

// 옛 TableParts.dc.html 읽기(앱에 없는 그림 · 옛 그림 그대로 싣는 곳 전용)
const OLD = rd(ROOT, "project/TableParts.dc.html");
const oldSection = (no) => { const i = OLD.indexOf(`font-weight:700;color:#2F4FA8">${no}</span>`); if (i < 0) throw new Error("옛 카드 없음 " + no); const s = OLD.lastIndexOf("<section", i); return balanced(OLD, s, "section"); };
const LAB = '<div style="display:flex;flex-direction:column;gap:6px;min-width:0"><span style="font-size:12px;font-weight:700;color:#2E2D29">';
const oldStage = (sectionHtml, labelStart) => { const i = sectionHtml.indexOf(LAB + labelStart); if (i < 0) throw new Error("옛 그림 없음: " + labelStart); const blk = balanced(sectionHtml, i, "div"), j = blk.indexOf("</span>") + 7; return { label: blk.slice(LAB.length, blk.indexOf("</span>")), inner: blk.slice(j, blk.lastIndexOf("</div>")) }; };

// ────────────────────────────────────────────────────────────────────────────
// 앱 CSS를 정지 모양(호버 · 끌기)으로 붙잡기 — 규칙 값은 앱 CSS에서 읽음
// ────────────────────────────────────────────────────────────────────────────
const FORCE = [
  `.p04c-hov [data-rn="예시 학생 A"] .tbx-cb input{opacity:1}`,
  `.p04c-rs .tbx-hc[data-colid="0"] .tbx-rs{opacity:1}`,
  `.p04c-tip .addtip{opacity:1;visibility:visible}`,
  `.p04c-hbar [title="메시지 발송"]{${cssDecl(".lbb:hover")}}`,
  `.p04c-hbar [title="메시지 발송"]{background:${c("회색-2")}!important}`,
].join("\n");

// ────────────────────────────────────────────────────────────────────────────
// 카드 01 — 표 한 개 = 한 종류의 정보
// ────────────────────────────────────────────────────────────────────────────
const COLS5 = ["이름", "학교", "학년", "성별", "생년월일"], W5 = { 이름: 120, 학교: 100, 학년: 80, 성별: 80, 생년월일: 110 };
const c01 = sec("01", "표 한 개 = 한 종류의 정보", null,
  ul([
    "표 한 개에는 <b>한 종류의 기록</b>만 담습니다. 학생 표의 줄은 학생이고, 열도 학생 정보(학교·학년·성별·생년월일·상태·연락처 …)만 둡니다.",
    "다른 종류(등록·출결·성적·일정)는 이 표에 섞지 않고, 그 정보의 표 또는 개별 페이지에서 봅니다.",
    "모든 공용 표가 이 규칙을 따릅니다. 어떤 열이 이 표의 정보인지는 그 메뉴의 DB 기준으로 정합니다(관계 열은 제외).",
    "열 머리 라벨은 한 단어(학교, 학년, 문의일)로 짧게. 값은 줄변경 없이 한 줄(\"긴 글\"을 줄변경으로 바꿀 때만 두 줄).",
  ]) + stage(st("학생 표 — 열은 학생 정보만", wrapH(0, grid({ cols: COLS5, w: W5, n: 2 })) + cap("앞 체크박스 칸(48px) · 끝 칸(48px, ··· 열 표시 · 숨기기) 사이에만 열이 놓입니다. 부품 = table-grid.html"))));

// ────────────────────────────────────────────────────────────────────────────
// 카드 02 — 열 순서
// ────────────────────────────────────────────────────────────────────────────
{ // 학교(id 0) 열을 끌어 학년 열 자리를 넘는 순간: 끄는 열 = 포인터를 따라(colDx), 지나가는 열 = 끄는 열 폭만큼 비켜 감
  const P0 = resetEngine(5, cfgOf(COLS5, { w: W5 })); var WD = (n) => E.cw(E.cfgOf(), n === "이름" ? -1 : AT().indexOf(n));
}
const c02 = sec("02", "열 순서 — 열 머리를 끌어서 바꾼다", null,
  ul([
    "<b>이름 열도 다른 열과 같이</b> 옮길 수 있습니다. 숨길 수만 없습니다(항상 표시).",
    "끄는 열은 머리와 모든 칸이 <b>포인터를 따라</b> 움직이고(머리 연한 파랑 = 파랑-2, 칸 = 회색-1.6), 지나가는 열은 끄는 열의 폭만큼 0.16초 동안 비켜 갑니다.",
    "끄는 열의 <b>가운데</b>가 옆 열을 넘으면 자리가 바뀝니다(별도 걸림 없음).",
    "<b>앞 체크박스 칸과 끝 여백 칸 위로는 나가지 않습니다.</b> 첫 열 왼쪽 끝 ~ 마지막 열 오른쪽 끝 사이에서만 움직입니다.",
    "끌다가 표 가장자리 56px 안으로 가면 <b>자동 가로 스크롤</b>(가까울수록 빠름, 프레임당 최대 18px).",
    "놓으면 끄는 열이 제 자리로 0.16초 미끄러진 뒤 순서가 확정됩니다. 시스템 \"동작 줄이기\"에서는 전환을 끕니다. 눈동자 팝오버 목록도 같은 방식(줄 38px).",
  ]) + stage(
    st("끌고 있는 한 순간 — 학교 열이 학년 열을 넘는 중", wrapH(0, grid({ cols: COLS5, w: W5, n: 3, colDrag: "학교", dx: WD("학년"), b: 2 })) + cap("끄는 열(파랑)은 포인터를 따라오고, 지나간 열이 비켜 간 모습 · 값 = colDrag · colDx · colB(엔진 상태)")) +
    st("놓은 뒤 — 순서 확정", wrapH(0, grid({ cols: ["이름", "학년", "학교", "성별", "생년월일"], w: W5, n: 3 })) + cap("보기 설정 ordE가 바뀌어 저장됨 → 값 입력 규격의 ordE")),
  ));

// ────────────────────────────────────────────────────────────────────────────
// 카드 03 — 열 너비
// ────────────────────────────────────────────────────────────────────────────
const COLS7 = ["이름", "학교", "학년", "성별", "생년월일", "상태", "문의일"], W7 = { 이름: 120, 학교: 130, 학년: 80, 성별: 80, 생년월일: 120, 상태: 100, 문의일: 120 };
const fadeOn = (side) => (t) => t.replace(side === "r" ? /(data-fr="1" style=")display:none;(position:absolute;right:0;top:0;width:36px;)height:0;/ : /(data-fl="1" style=")display:none;(position:absolute;left:0;top:0;width:36px;)height:0;/, "$1display:block;$2height:" + (41 + 3 * 45) + "px;");
const fadeBoth = (t) => fadeOn("l")(fadeOn("r")(t));
const boxW = (inner, w) => `<div style="width:${w}px;max-width:100%">${inner}</div>`;
const c03 = sec("03", "열 너비 — 핸들로 조절, 두 번 누르면 자동", null,
  ul([
    "열 머리 오른쪽 가장자리에 9px 핸들(세로 막대 2×16px, 회색-3). <b>그 열 머리에 마우스를 올릴 때만</b> 보이고, 끄는 동안은 강조색(파랑-7).",
    "너비 80 ~ 520px. 기본 이름 180px · 나머지 160px(<b>열이 화면을 억지로 채우지 않습니다</b> — 합이 넘으면 표 안에서 가로 스크롤).",
    "핸들을 <b>두 번 누르면</b>(0.45초 안) 그 열 내용에 맞는 너비로 자동 조정됩니다(글자 수로 추정).",
    "너비는 탭마다 따로, 순서·숨김과 함께 저장·초기화됩니다(저장 안내는 C-P04b).",
    "바깥 테두리는 표 너비에 맞춰 닫힙니다(앞 48px 칸과 같은 폭의 끝 여백 칸).",
    "<b>가로로 더 있을 때</b>(열이 표 폭을 넘침): 보이는 쪽 끝 36px를 흰색으로 옅게 지우고(머리줄은 흰색이 아니라 <b>머리줄 회색(회색-1.2)으로</b> 덮어 화살표 밑 글자가 비치지 않게) 머리줄 높이에 작은 화살표(› / ‹, 회색-6)를 둡니다. 오른쪽에 더 있으면 오른쪽에만, 넘긴 뒤 왼쪽에도 남아 있으면 왼쪽에도 나타나고, 끝까지 가면 사라집니다. 화살표를 누르면 표 폭의 60%만큼 부드럽게 넘어갑니다.",
  ]) + stage(
    st("보통 — 핸들 안 보임", grid({ cols: COLS5, w: W5, n: 2 })) +
    st("마우스를 올린 열의 핸들 (파랑은 끄는 중)", wrapH(0, grid({ cols: COLS5, w: W5, n: 2, colRs: "학교" }), "p04c-rs")) +
    st("열이 표 폭을 넘침 — 오른쪽에 더 있음 (오른쪽 화살표)", boxW(grid({ cols: COLS7, w: W7, n: 3 }, fadeOn("r")), 520)) +
    st("가운데로 넘긴 뒤 — 양쪽 화살표", boxW(`<div data-p04c-scroll="260">${grid({ cols: COLS7, w: W7, n: 3 }, fadeBoth)}</div>`, 520)),
  ));

// ────────────────────────────────────────────────────────────────────────────
// 카드 04 — 선택: 체크박스 · 활성 줄 · 키보드
// ────────────────────────────────────────────────────────────────────────────
const COLS3 = ["이름", "학교"], W3 = { 이름: 120, 학교: 100 };
const c04 = sec("04", "선택 — 체크박스, 활성 줄, 키보드", null,
  ul([
    "<b>체크 = 파란색</b>: 체크한 줄은 연한 파랑(파랑-2)으로 칠하고, 묶음 표에서도 줄 전체가 같은 색이 됩니다. 인쇄·발송·삭제처럼 한꺼번에 처리할 때의 대상입니다.",
    "<b>선택(활성 줄) = 테두리</b>: 보조창에 열린 한 줄로, 체크와 상관없이 항상 하나입니다. 줄 전체(체크박스 칸 ~ 끝 열)를 2px 강조색(파랑-7) 테두리로 두릅니다. 줄을 누르거나 방향키로 이동하면 선택이 변경되고 보조창이 따라옵니다.",
    "줄의 체크박스는 <b>그 줄에 마우스를 올릴 때만</b> 보이고, 체크하면 계속 보입니다(테두리는 박스가 숨어 있어도 보임). <b>머리줄 체크박스</b>: 하나도 없으면 빈 박스, 일부만 체크되면 <b>파란 사각형 안에 − 표시</b>(항상 보임), 모두 체크되면 체크 표시. 누르면 하나라도 체크돼 있을 땐 모두 풀고, 없으면 지금 보이는 줄(탭·검색·필터 결과)을 모두 체크합니다.",
    "<b>키보드</b>: 위/아래 = 활성 줄 이동(안 보이면 가까운 위치로 스크롤) · Enter = 활성 줄 체크 켜고 끄기 · Shift+위/아래, Shift+클릭 = 범위 체크 · Ctrl(Cmd)+클릭 = 한 줄씩 추가하거나 제거 · Esc = 체크 모두 풀기. 입력창·버튼에 포커스가 있을 땐 쓰지 않습니다.",
    "<b>되돌리기</b>: 필터·정렬·묶음·열 숨김·열 순서·열 너비를 잘못 변경했다면 <b>Ctrl+Z</b>(Mac은 Cmd+Z)로 한 단계씩 되돌리고, <b>Ctrl+Shift+Z</b> 또는 Ctrl+Y로 다시 실행합니다. 최대 50단계, 열 너비는 끌어서 조절한 한 번을 한 단계로 셉니다. 저장해 둔 기본 보기는 바뀌지 않고 현재 보기만 되돌아갑니다.",
    "<b>파랑은 하나</b>: 체크박스(체크·− 표시)와 활성 테두리 모두 강조색(파랑-7) 한 가지만 씁니다.",
    "묶음 표에서도 <b>묶은 칸(학교·학년 등)을 눌러도 일반 칸과 똑같이</b> 그 줄이 활성(테두리)이 되고 보조창이 열립니다. 묶음 전체가 한꺼번에 체크되지는 않으며, 체크는 Enter·체크박스·Shift/Ctrl 선택으로 합니다.",
    "체크박스 칸은 48px. 줄 높이는 보기 설정(좁게 8 / 보통 12 / 넓게 18px)을 따릅니다.",
  ]) + stage(
    st("체크박스 세 가지 — 줄마다", wrapH(0, grid({ cols: COLS3, w: W3, n: 3, sel: [2], hover: 0 }), "p04c-hov") + cap("예시 학생 A: 마우스를 올린 줄(박스 보임) · B: 보통(박스 숨김) · C: 체크됨(계속 보임)")) +
    st("머리줄 체크박스 — 일부만 체크(− 표시) · 활성 줄 테두리", wrapH(0, grid({ cols: COLS3, w: W3, n: 3, sel: [2], act: 1 })) + cap("머리줄 − = 파란 사각형 · 예시 학생 B = 활성 줄(강조색 2px 테두리, 체크와 별개)")) +
    st("머리줄 체크박스 — 모두 체크", wrapH(0, grid({ cols: COLS3, w: W3, n: 3, sel: [0, 1, 2] })) + cap("머리줄 = 체크 표시 · 누르면 모두 풂")),
  ));

// ────────────────────────────────────────────────────────────────────────────
// 카드 05 — 예시: 학생 표의 열 (옛 글 그대로 — DB 기준 표, 앱 부품 아님)
// ────────────────────────────────────────────────────────────────────────────
const rowsDb = [["이름", "표 줄의 제목(항상 표시)", "학생이름"], ["학교", "학교(1개)", "학교"], ["학년", "학년(1개)", "학년"], ["성별", "여학생 / 남학생", "성별"], ["생년월일", "날짜", "생년월일"], ["상태", "재원·신규문의·수강 예정·등록 보류·퇴원", "(등록 보류 + 등록에서 계산)"], ["학생 연락처", "전화", "학생 연락처"], ["보호자 연락처", "우선 연락 대상의 번호", "어머니·아버지·기타 연락처"], ["우선 연락 대상", "어머니 / 아버지 / 기타 보호자", "우선 연락 대상"], ["문의일 · 문의 경로 · 희망 시작일", "날짜 · 지인소개·인스타그램·블로그·기타 · 날짜", "문의일 · 문의 경로 · 희망 시작일"], ["주소 · 형제/자매", "글자 · 형제/자매(있음·없음)", "주소 · 형제/자매"]];
const c05 = sec("05", "예시: 학생 표의 열 (학생(v3) DB 기준)", null,
  `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1;min-width:560px;display:flex;flex-direction:column;gap:12px"><div style="border:1px solid ${c("회색-2.2")};border-radius:8px;font-size:12.5px;line-height:1.6">${rowsDb.map((r, i) => `<div style="display:flex;gap:10px;padding:7px 12px;${i ? `border-top:1px solid ${c("회색-2")};` : `background:${BG};`}"><span style="width:128px;flex:none;font-weight:700;color:${c("회색-8")}">${r[0]}</span><span style="flex:1;color:${c("회색-8")}">${r[1]}</span><span style="width:150px;flex:none;color:${G}">${r[2]}</span></div>`).join("")}</div>` +
  ul(["학생 표의 열은 위 13개(이름 포함)가 전부입니다. 등록·성적·학원일정은 다른 종류의 정보라 추가하지 않습니다.", "처음에는 모두 보이게 두고, 화면마다 눈동자에서 줄여 씁니다. 연락처·주소는 예시 번호(010-0000-000n)·예시 주소로만 적습니다."]) +
  `</div><div style="flex:none;display:flex;flex-direction:column;gap:6px">${tag("기획 표")}<span style="font-size:12px;color:${G};line-height:1.6;max-width:260px">DB 칸 대응 표(옛 글 그대로)입니다. 화면에 그려지는 부품이 아니라 열 명세를 정하는 기준 — 실제 표 모양은 위 01~04 · 아래 06~08.</span></div></div>`);

// ────────────────────────────────────────────────────────────────────────────
// 카드 06 — 값 칸 모양
// ────────────────────────────────────────────────────────────────────────────
const patchChip = (P) => { P.cols.forEach((col) => { if (col.name === "학년") col.chip = (r, t) => [c("파랑-2.2"), c("파랑-7.2")]; }); };
const c06 = sec("06", "값 칸 모양", null,
  ul([
    "<b>학년</b>: 칩(높이 24px · 모서리 4px · 12px · 500, 바탕 + 글자색 한 쌍 — 엔진 valMake('chip')). <b>상태</b>: 8px 색 네모 + 글자(13px · 500, 재원 초록 · 등록 보류 주황 · 퇴원 회색 — 색은 탭 상태 색 stC, 엔진이 정함).",
    "그 밖의 값(학교·성별·생년월일·연락처·날짜·주소)은 보조 글자색(회색-6)의 한 줄 글자. 넘치면 말줄임.",
    "머리 라벨: 13px · 500 · 회색-6. 이름 칸: 14px · 500 · 회색-9.",
    "행 줄선 회색-2(표 양 끝까지 — 앞 체크박스 칸·끝 여백 칸 포함. 묶음 표에서는 묶은 칸 안에는 긋지 않는 규칙 유지), 머리 바탕 회색-1.2, 선택 줄 바탕 파랑-2, 바깥은 열린 사각형(머리 줄 위 선 회색-2.2만, 옆 선·둥글기 없음 — 화면 본문을 차지하는 보기는 모두 같음, 카드·팝오버만 둥글기 8~12px).",
  ]) + stage(st("값 칸 한 벌 — 이름 · 학교 · 학년(칩) · 상태 · 생년월일",
    wrapH(0, grid({ cols: ["이름", "학교", "학년", "상태", "생년월일"], w: { 이름: 120, 학교: 100, 학년: 90, 상태: 110, 생년월일: 120 }, n: 2, patchCols: patchChip })) +
    cap("학생 표의 학년 열은 지금 앱에서 글자로 그려집니다(chip 선언 없음) — 위 학년 칩은 열 명세에 chip을 줄 때의 모양. 상태 열은 badge 칸"))));

// ────────────────────────────────────────────────────────────────────────────
// 카드 07 — 묶음
// ────────────────────────────────────────────────────────────────────────────
const COLS_G = ["이름", "학교", "학년", "성별", "생년월일"], W_G = { 이름: 120, 학교: 100, 학년: 80, 성별: 80, 생년월일: 110 };
const c07 = sec("07", "묶음 — 여러 단계, 묶인 열은 맨 왼쪽", null,
  ul([
    "묶음 팝오버에서 열을 <b>고른 순서대로 1~3단계</b>로 묶습니다(학교·학년·성별처럼). 다시 누르면 빠지고, 4단계는 생성하지 않습니다.",
    "<b>묶인 열은 열 순서와 상관없이 항상 맨 왼쪽</b>에 놓이고, 앞 단계일수록 더 왼쪽입니다. 눈동자에서 숨긴 열이어도 묶으면 보입니다.",
    "묶은 칸은 <b>병합하지 않지만 병합된 것처럼</b> 보입니다. 평소: 묶음의 첫 줄에만 값(글자는 굵고 진하게, 칩은 그대로)이 있고 아래 줄의 묶은 칸은 비어 있으며 그 칸 안에는 줄선이 없습니다. <b>마우스를 올리면</b> 줄은 호버 색(회색-1.3, 체크 파랑-2보다 연함)이 되고, 그 줄에 값이 나타나며(첫 줄 값은 사라짐) 묶음의 묶은 칸 전체가 흰 틈 없이 한 칸처럼 같은 색으로 칠해집니다. 가로줄은 그대로 둡니다. <b>줄을 선택(활성)하거나 체크하면</b> 병합이 풀린 것처럼 그 묶음의 모든 줄에 값이 나타나고 칸 안의 가로줄도 모두 나타납니다. 이때 <b>진하게 보이는 것은 체크·선택된 줄과 마우스를 올린 줄의 값뿐</b>이고 나머지 줄의 값은 연하게(투명도 .45) 남습니다. 체크와 선택은 같은 동작이며, 차이는 파란 바탕(체크)과 파란 테두리(선택)뿐입니다.",
    "세로선이나 줄 왼쪽 띠는 쓰지 않고 가로줄만으로 묶음을 나타냅니다. <b>묶음이 바뀌는 줄의 가로줄은 진하게</b>(회색-2.3, 같은 묶음 안 줄은 회색-2) 바뀐 단계의 칸부터 끝까지(1단계가 바뀌면 처음부터, 2단계가 바뀌면 2단계 칸부터) 그어 한 덩어리임을 나타냅니다. 묶음 전체는 같은 바탕색(묶음마다 흰색 / 연한 파랑 번갈아)을 쓰고, 묶음 안 줄 순서는 정렬 기준을 따릅니다.",
  ]) + stage(
    st("평소 — 학교 > 학년 > 성별 3단계로 묶음", wrapH(0, grid({ cols: COLS_G, w: W_G, n: 6, gr: ["학교", "학년", "성별"] })) + cap("묶인 열(학교 · 학년 · 성별)이 맨 왼쪽 · 첫 줄에만 값 · 묶음이 바뀌는 줄의 가로줄만 진함")) +
    st("줄을 선택(체크)하면 — 병합이 풀림", wrapH(0, grid({ cols: COLS_G, w: W_G, n: 6, gr: ["학교", "학년", "성별"], sel: [0], act: 0 })) + cap("예시 학생 A 줄: 그 묶음의 모든 줄에 값이 나타나고(선택 줄만 진하게), 가로줄도 모두 나타남")),
  ));

// ────────────────────────────────────────────────────────────────────────────
// 카드 08 — 열 머리 메뉴
// ────────────────────────────────────────────────────────────────────────────
const c08 = sec("08", "열 머리 메뉴 — 열 머리를 누르면", null,
  ul([
    "열 머리를 <b>누르면</b>(끌지 않고) 그 열 아래에 메뉴가 열립니다: <b>필터 · 정렬 · 숨기기 · 그룹화</b>. 끌면 열 순서가 바뀝니다.",
    "<b>필터</b>: 그 열로 새 조건 한 줄을 생성하고 필터 팝오버를 엽니다. <b>정렬</b>: 누를 때마다 오름차순 → 내림차순 → 해제(지금 상태는 오른쪽 글자로 표시).",
    "<b>숨기기</b>: 그 열을 끕니다(눈동자에서 다시 켬). 이름 열은 항상 표시라 숨기기가 회색. <b>그룹화</b>: 묶음 단계에 추가·제거(최대 3단계, 오른쪽에 단계 표시).",
    "항목을 눌러도 메뉴는 닫히지 않고(정렬을 돌려 보거나 필터·그룹화를 켜고 끄기 쉽게), 바깥을 누르거나 다른 열 머리를 누르면 닫힙니다. 필터는 다시 누르면 그 열의 조건이 지워집니다. 이름 열 메뉴에는 정렬·숨기기(회색)만 보입니다. 메뉴 폭 200px, 줄 높이 36px.",
  ]) + stage(
    st("학교 열 머리를 누름", wrapH(260, grid({ cols: COLS5, w: W5, n: 3, hm: "학교" })) + cap("메뉴 항목 = 엔진 hmItems(열) — 아이콘은 필터 · 정렬 · 눈 꺼짐 · 층 모양")) +
    st("이름 열 머리를 누름 — 정렬 · 숨기기(회색)만", wrapH(260, grid({ cols: COLS5, w: W5, n: 3, hm: "이름" }))),
  ));

// ────────────────────────────────────────────────────────────────────────────
// 카드 09 — 추가 버튼
// ────────────────────────────────────────────────────────────────────────────
const addVals = (o) => { // 추가 버튼 값: 엔진 amVals 호출
  resetEngine(o.ss, null, Object.assign({ am: !!o.am }, o.state || {}));
  const v = { accent: c("파랑-7"), addDisp: "flex" }; E.amVals(v);
  const out = JSON.parse(JSON.stringify(v)); if (o.tip) { out.addTipOn = true; } else out.addTipOn = false;
  out.noun = "학생"; return out;
};
const addBtn = (o, cls) => `<div class="${cls || ""}" style="display:flex;justify-content:flex-end;align-items:flex-start;width:${o.w || 320}px;height:${o.h || 56}px;position:relative">${inst(ADDW, addVals(o))}</div>`;
const old09 = oldSection("09");
const c09 = sec("09", "추가 버튼 — 모든 탭 같은 자리, 추가할 곳으로 옮겨 감",
  [["쓰는 곳", "모든 표 화면의 도구 줄 맨 오른쪽(\"+ 학생 추가\" 등)."], ["규칙", "버튼은 <b>모든 탭에 같은 자리 · 같은 글자</b>로 둔다(탭을 바꿔도 도구 아이콘이 움직이지 않게). 누르면 먼저 <b>한 명 / 여러 명 메뉴</b>(C-P20). 한 명을 고르면, 추가할 수 있는 탭에서는 그 자리에서 보조창, 아닌 탭에서는 <b>추가할 수 있는 탭으로 옮겨 가서</b> 보조창. 옮겨 갔다는 것은 경로 줄 · 탭 밑줄 · 토스트로 알림."], ["지금 앱", "추가할 수 없는 메뉴(예: 학생 › 재원생)는 버튼이 '읽기 전용'으로 바뀌고 마우스를 올리면 가야 할 곳을 알립니다 — 아래 앱 부품 그림은 지금 앱 그대로, '옛 그림' 칸은 기획 때 그림입니다."]],
  stage(
    st("1 추가할 수 있는 화면 — 보통", addBtn({ ss: 5 })) +
    st("2 누르면 먼저 한 명 / 여러 명 메뉴 (C-P20 01)", addBtn({ ss: 5, am: true, h: 190, w: 320 })) +
    st("3 추가할 수 없는 화면 — 읽기 전용 · 마우스를 올리면 안내(addtip)", addBtn({ ss: 2, tip: true, h: 100, w: 420 }, "p04c-tip")) +
    st("4 새 줄을 쓰는 중 — 흐리게 · 누르면 [저장]을 깜빡임", addBtn({ ss: 5, state: { nwId: "nw1", aside: true, none: false, lx: { add: [{ nid: "nw1", name: "" }] } } }))) +
  stage(
    st(oldStage(old09, "1 재원생 탭").label.replace(/^1 /, "5 옛 그림 · "), oldDraw(oldStage(old09, "1 재원생 탭").inner, "화면 흐름 예시(경로 줄 · 탭 줄 · 도구 줄) — 부품 그림 아님")) +
    st(oldStage(old09, "2 한 명 추가를 고른 뒤").label.replace(/^2 /, "6 옛 그림 · "), oldDraw(oldStage(old09, "2 한 명 추가를 고른 뒤").inner, "화면 흐름 예시")) +
    st(oldStage(old09, "3 같은 때").label.replace(/^3 /, "7 옛 그림 · "), oldDraw(oldStage(old09, "3 같은 때").inner, "토스트 — 앱의 토스트(되돌리기 줄)와 같은 모양"))) +
  stageCol(
    st("탭마다 버튼이 하는 일 (학생 화면) — 옛 글 그대로", oldDraw(oldStage(old09, "탭마다 버튼이 하는 일").inner, "기획 표 — 지금 앱은 상태 메뉴마다 따로(위 '지금 앱')")) +
    st("비활성 — 지금만 못 할 때 (바탕 회색-2 · 글자 회색-6 + 마우스 올리면 이유)", noApp(oldStage(old09, "비활성").inner, "앱의 추가 중(흐리게) · 읽기 전용(투명 바탕)과 다른 기획 그림 — 권한 없음 · 마감 · 연결 끊김 3칸"))) +
  ul([
    "경로 줄: 마지막 칸 = 지금 탭(\"학생 › 재원생\" → \"학생 › 신규문의\"). 탭을 그냥 눌러 옮길 때도 같음. 바뀐 칸은 1초 옅은 파랑(파랑-2) 바탕 후 사라짐. 큰 제목(\"학생\")은 화면 이름이라 그대로.",
    "탭 밑줄은 재원생 → 신규문의로 0.2초 미끄러짐. 탭 옮기기는 메뉴에서 한 명을 고른 뒤에만 — 메뉴만 열고 닫으면 탭은 그대로. 단축키 N은 메뉴를 건너뛰고 한 명 추가.",
    "마우스를 올리면: 신규문의 · 전체 탭이 아닌 탭(재원생 · 수강 예정 · 등록 보류 · 퇴원 · 학생 현황)의 버튼에는 검정(회색-9) 말풍선 — 버튼 아래 6px · 오른쪽 맞춤 · 12px · 모서리 6px · 안쪽 6 10px, 메뉴가 열리면 숨김(앱 stu addtip, 점검 261208 B16).",
    "비활성은 \"지금만 못 함\"(권한 · 마감 · 연결 끊김)일 때만. 옮겨 갈 곳조차 없는 화면(지난 기록 보기 등)만 버튼을 뺀다 — 이때는 다른 화면이라 아이콘 위치가 달라도 됨.",
    "새 줄은 늘 지금 보이는 탭(신규문의)에 생기므로, 필터·탭에 안 맞아 흐리게 남는 경우는 탭 때문에는 생기지 않음(필터 때문일 때만 C-P14 09).",
  ]));

// ────────────────────────────────────────────────────────────────────────────
// 카드 10 — 선택 막대
// ────────────────────────────────────────────────────────────────────────────
const BARICON = (label) => { const m = CORE4.match(new RegExp("label: '" + label + "', d: '([^']+)'")); if (!m) throw new Error("선택 막대 아이콘 없음: " + label); return m[1]; };
const barVals = () => ({ barOn: true, noun: "학생", accent: c("파랑-7"), barText: "2명 선택", barActs: [["인쇄", "인쇄"], ["메시지 발송", "메시지 발송"], ["휴지통", "휴지통"]].map(([label, tip]) => ({ label, tip, d: BARICON(label) })) });
const barStage = (cls, rowsOpt) => `<div class="${cls || ""}" style="position:relative;width:500px;height:250px;box-sizing:border-box;background:${c("회색-1")};border:1px solid ${c("회색-2.2")};border-radius:10px;overflow:hidden">${grid({ cols: COLS3, w: { 이름: 120, 학교: 100 }, n: 3, sel: [0, 2] })}${inst(BARX, barVals())}</div>`;
const c10 = sec("10", "선택 막대 — 체크한 줄에 한꺼번에 하는 일",
  [["쓰는 곳", "표 화면(학생부터). 줄을 하나 이상 체크하면 화면 아래 가운데에 떠오름."], ["규칙", "높이 44px · 모서리 10px · 흰 바탕 + 그림자(0 8px 28px, 1px 회색-2.2 테두리 선). 왼쪽부터 <b>\"n명 선택\"</b>(13px · 700 · 강조색, 오른쪽에 세로선) → 도구 → 세로선 → <b>✕ 선택 해제</b>."]],
  stage(
    st("2명 선택 — 기본", barStage("")) +
    st("도구에 마우스를 올림 — 바탕 회색-2", barStage("p04c-hbar"))) +
  ul([
    "도구 단추: 높이 32px · 모서리 6px · 안쪽 0 10px · 글자 13px 회색-8 + 16px 아이콘(선 1.8) · 사이 2px. 마지막 ✕는 32 × 32px, 회색(회색-6), 마우스 올리면 같은 회색-2. 학생 화면의 도구 = 인쇄 · 메시지 발송 · 휴지통.",
    "막대가 뜨면 표 · 카드 아래 여백을 24px에서 84px로 늘려 마지막 줄이 가려지지 않게 하고(값 tblMb), 그 위에 뜨는 토스트(되돌리기 등)도 같이 84px 위로 올라감.",
    "체크가 0이 되면 사라짐. 선택 해제(✕ · Esc)는 체크를 모두 풂 — 활성 줄(보조창에 열린 줄)은 그대로. 차트 탭(학생 현황)에서는 뜨지 않음.",
    "\"메시지 발송\"는 보내는 단추가 아니라 다음 화면으로 가는 입구(예시 앱은 \"실제로 보내지 않습니다\" 알림만). \"휴지통\"은 영구 삭제가 아님(되돌리기 토스트). 앱 stu 값, 점검 261208 B15.",
  ]));

// ────────────────────────────────────────────────────────────────────────────
// 카드 11 — 쓰는 곳
// ────────────────────────────────────────────────────────────────────────────
const SP = JSON.parse(rd(__dirname, "sheet-parts.json")), MAN = path.join(ROOT, "tools/std/manifest");
const ids = fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, "")).sort();
const users = [];
for (const id of ids) {
  const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/std/build-std.cjs"), "--origin", id], { cwd: ROOT, encoding: "utf8" });
  const t = (r.stdout || "");
  const g = t.match(/(\d+)줄\s+\d+자\s+블록 parts\/grid-lib\.js/);
  if (g) { let title = id; try { const t0 = JSON.parse(rd(MAN, id + ".json")).title || ""; title = t0.startsWith("@") ? "" : t0.split(" — ")[0]; } catch (e) { } users.push([id, title, +g[1]]); }
}
const c11 = sec("11", "쓰는 곳 — 이 시트의 부품이 들어가는 화면",
  [["부품", "sheet-parts.json의 C-P04c = " + SP["C-P04c"].map((x) => "tools/menus/" + x).join(" · ") + " (표 칸 엔진: 열 순서 · 너비 · 체크 · 활성 줄 · 열 명세 colDef · colFit) + 마크업 tools/parts/tpl/table-grid.html (공용 표). 같은 계열 마크업 table-cards · table-cf · table-matrix = 카드 · 목록 · 계산 띠 · 교차표 → C-P37 참고."],
   ["출처", "node tools/rebuild.cjs --where &lt;화면 id&gt; (= build-std --origin)의 출처 표에 블록 parts/grid-lib.js 가 있는 화면 " + users.length + "개 — 모든 공용 표 화면이 같은 부품을 받습니다."]],
  `<div style="display:flex;flex-wrap:wrap;gap:6px 8px">${users.map(([id, t]) => `<span style="display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:6px;background:${BG};border:1px solid ${c("회색-2.2")};font-size:12px;color:${c("회색-8")}">${t ? `<b style="font-weight:700">${esc(t)}</b>` : ""}<span style="color:${G}">${esc(id)}</span></span>`).join("")}</div>` +
  `<span style="font-size:12px;color:${G};line-height:1.6">화면 목록은 부품 보기(build-viewer)가 '쓰는 화면' 줄로도 자동으로 붙입니다. 학생 표는 엔진 본체(project/Screens.dc.html)에서 직접 같은 부품을 씁니다.</span>`);

// ────────────────────────────────────────────────────────────────────────────
// 카드 12 — 입력 값 규격
// ────────────────────────────────────────────────────────────────────────────
// 보기 설정 한 벌 — 엔진 colDef · colFit 호출(예시 칸 이름)
const cfgEx = (() => { resetEngine(5, null); const d = E.colDef(); return { ordE: d.ordE.slice(0, 5), onE: d.onE.slice(0, 5), n: E.AT().length }; })();
const T = (rows, ws) => tbl(["이름", "형", "예", "뜻"], rows, ws || [200, 150, 380, 990]);
const code = (s) => `<code style="font-family:ui-monospace,Consolas,monospace;font-size:12px">${esc(s)}</code>`;
const colSpec = [
  ["name", "text", "'학교'", "열 머리 글자이자 열의 이름 — 정렬 · 거르기 · 묶음 · 보기 설정이 이 이름으로 부름. 이름 열(항상 첫째 · 숨길 수 없음)은 화면 명세의 tn."],
  ["type", "text", "'sel'", "칸 종류 'text' · 'sel'(고르기) · 'msel'(여러 값 칩) · 'num' · 'date' · 'toggle'(스위치) · 'img'. 칸 편집기 · 정렬 · 막대 · 칩이 이것으로 정해짐."],
  ["get", "함수", "(r, e) => e[0]", "줄 r(와 화면 명세 extra(r)의 e)에서 칸 값(글자)을 돌려줌. toggle 칸은 참/거짓."],
  ["set", "함수", "(r, 값) => 저장", "있으면 칸 입력창 확정 · 붙여넣기 · 채우기 · 일괄 편집이 편집 기록(ed) 대신 set을 부르고 다시 그림(toggle 포함). 되돌리기 알림은 set 쪽 몫."],
  ["hide", "참/거짓", "true", "표에 담기 어려운 칸을 처음엔 보기 설정 '표시할 정보'에서 꺼 둠(정보는 그대로). 저장된 사용자 보기가 있으면 그것이 우선, 보기 초기화하면 다시 숨김(colDef · colFit · colHide)."],
  ["key", "text", "'school'", "줄 데이터 키 — 편집 기록 · 보조창과 같은 칸임을 알려 칸 입력창이 같은 길로 저장."],
  ["ro", "참/거짓 · 함수", "(r) => 참", "읽기 전용 칸(toggle은 흐리게, 포커스 안 감)."],
  ["badge", "참/거짓", "true", "상태 배지 칸 — 색 네모 + 글자(isB). 색은 탭 상태 색 stC[r.status]."],
  ["chip", "함수", "(r, 글) => [바탕, 글자] | false", "칩 색 한 쌍(isG). false면 그 줄만 글자로."],
  ["acts", "함수", "(r) => [{ t, go, aria?, tone? }]", "줄 안 작은 단추 묶음(isAc). tone 'danger' = 위험 빨강. 단추를 눌러도 줄 클릭(보조창)으로 올라가지 않음."],
  ["btn", "함수", "(r) => { t, go }", "칸 안 작은 단추 하나(isK)."],
  ["tgText", "함수", "(r, 켜짐) => '글'", "toggle 칸 옆 글."],
  ["picker · toHex · fromHex", "text · 함수", "'color'", "색 고르기 칸 — 칸 아래 색 영역 · 색상 막대 · R G B 창(colPick)."],
  ["opts", "함수 · 배열", "(r) => [{ id, name, inUse, c? }]", "sel · msel 칸에서 고를 값."],
  ["numUnit · ratio", "text · 참/거짓", "'원' · true", "num 칸 표시 단위(쉼표 + 단위) · 0~1 비율 열(숫자 열 막대를 퍼센트로)."],
  ["ph · ref · note", "text · 참/거짓", "'학교 이름'", "칸 입력창 안내 글 · 다른 메뉴 값 참조 칸 · 칸 설명."],
  ["kind · pair · src", "text", "'date' · 'single' · 'input'", "날짜 칸 선언(공통틀표-규칙 5-10)."],
  ["noGroup · noOpts · …", "—", "", "묶음에서 뺌 · 고를 값이 없을 때 알림 글 등 — 등록된 칸 이름 전부는 tools/parts/spec-keys.json 의 cols[]."],
];
const cfgSpec = [
  ["ordE", "[id]", JSON.stringify(cfgEx.ordE), "열 순서(= 끌어서 바꾸는 값). 열 번호는 명세 칸 순서, -1 = 이름 열. colFit이 빠진 열을 뒤에 붙이고 이름 열을 맨 앞에 보정."],
  ["onE", "[참/거짓]", JSON.stringify(cfgEx.onE), "열 표시(눈동자). 열 명세 hide가 처음 값. colDef()가 처음 한 벌을 만듦."],
  ["colW", "{ id: px }", "{ \"0\": 160 }", "열 너비(80 ~ 520). 없으면 이름 180 · 나머지 160. 두 번 누르기 = fitW(글자 수로 추정)."],
  ["gr", "[id]", "[0, 1]", "묶음 열(최대 3단계, 앞 단계일수록 왼쪽)."],
  ["vw", "{ mode, rh, wr, … }", "{ mode: 0, rh: 1, wr: 0 }", "mode 0 = 표(1 카드 · 2 목록 …) · rh 줄 높이 0 좁게 8 / 1 보통 12 / 2 넓게 18px 안쪽 · wr 0 한 줄 / 1 줄변경."],
  ["so · fl", "[[이름, 방향]] · { m, rules }", "[['학교','asc']]", "정렬 · 거르기(열 머리 메뉴가 바꿈)."],
];
// 표 템플릿(table-grid.html)이 받는 값 — 이름은 템플릿에서 읽고(빠지면 이 생성기가 멈춤) 뜻은 아래 사전에서
const D = (k, 형, 예, 뜻) => [k, 형, 예, 뜻];
const GV = {
  tblOn: ["참/거짓", "true", "표 보기(mode 0)이고 차트 탭이 아닐 때만 표를 그림"], tblMb: ["숫자", "24", "표 아래 여백(px) — 선택 막대가 뜨면 84"], scrR: ["함수", "", "오른쪽 열 더 보기 화살표를 누름(표 폭 60% 넘김)"], scrL: ["함수", "", "왼쪽 열 더 보기 화살표를 누름"],
  gcols: ["text", "48px 180px 160px … 48px", "grid-template-columns — 체크 칸 48 · 열마다 폭 · 끝 칸 48"], hrZ: ["숫자", "6", "머리줄 겹침 순서(열 머리 메뉴가 열리면 8 — 오른쪽 끝 흐림 층 위로)"],
  allInp: ["참/거짓", "true", "머리줄 체크박스(빈 · 체크)를 그림 — 일부만 체크일 때는 거짓"], allChk: ["참/거짓", "false", "모두 체크됨"], allMid: ["참/거짓", "false", "일부만 체크 — − 표시 사각형을 그림"], allTog: ["함수", "", "머리줄 체크를 누름(하나라도 있으면 모두 풀고, 없으면 보이는 줄 모두 체크)"],
  tcols: ["목록", "[{ id, label, … }]", "열 머리 하나씩(아래 열 머리 표)"], colsTog: ["함수", "", "머리줄 오른쪽 '···'(열 표시 · 숨기기) 누름"], colsOn: ["참/거짓", "false", "열 표시 팝오버가 열림"], colsOnS: ["text", "'0'", "··· 단추를 보이게 하는 표지('1' = 열림)"], colsStop: ["함수", "", "팝오버 안 누름이 바깥으로 안 퍼지게"], colsHideAll: ["함수", "", "모두 숨기기"], colsShowAll: ["함수", "", "모두 보이기"], colsList: ["목록", "[{ label, sub, ink, d, pick }]", "열 표시 팝오버의 열 목록(눈 아이콘 d · 이름 열은 sub '항상 표시')"],
  vTop: ["숫자", "0", "큰 표(줄 가상화)에서 안 그린 위쪽 줄 높이"], vBot: ["숫자", "0", "안 그린 아래쪽 줄 높이"], trows: ["목록", "[{ isRow, name, cells, … }]", "줄 하나씩(아래 줄 표)"],
  rowHs: ["text", "'45px'", "줄 높이(줄변경이면 'auto')"], rowH: ["숫자", "45", "줄 최소 높이 = 2 × 안쪽 + 21"], rowW: ["숫자", "916", "표 전체 폭 = 96 + 열 폭 합 — 끝 안내 줄 · 활성 줄 테두리 폭"], rhPad: ["text", "'12px 16px'", "칸 안쪽(보기 설정 줄 높이 rh)"], rhCS: ["text", "'padding-top:0;…'", "세로 가운데 맞춤 꾸밈(줄변경이 아닐 때)"], rhCL: ["text", "'padding-top:0;…'", "글자 칸 한 줄 높이 꾸밈(말줄임 유지)"], wrapWs: ["text", "'nowrap'", "white-space(줄변경이면 'normal')"],
  noun: ["text", "'학생'", "줄 메뉴 이름표 등에 쓰는 낱말(화면 명세 noun)"],
  emLineOn: ["참/거짓", "false", "표 끝 안내 줄(줄이 없을 때 · 필터로 다 가려졌을 때)"], emLineT: ["text", "'…'", "안내 글"], emLineX: ["참/거짓", "false", "안내 줄에 [전체 해제] 단추"], emAct: ["함수", "", "전체 해제"],
  rowAddOn: ["참/거짓", "true", "표 맨 아래 '+ 추가' 줄"], addNew: ["함수", "", "추가 줄 누름"], rowGoOn: ["참/거짓", "false", "표 맨 아래 가는 곳 줄"], rowGo: ["목록", "[{ t, d, pick }]", "가는 곳 단추들"],
};
const HC = { // 열 머리 tcols[]
  id: ["숫자", "0", "열 번호(명세 칸 순서, 이름 열 = -1) — data-colid"], gc: ["숫자", "3", "grid-column 번호(체크 칸 다음 = 2)"], label: ["text", "'학교'", "열 이름"], ink: ["색", "회색-6", "머리 글자색(끄는 열 = 회색-9)"], bg: ["색", "transparent", "머리 바탕(끄는 열 = 파랑-2)"], zi: ["숫자", "0", "겹침 순서(끄는 열 3, 메뉴 열린 열 8)"], tx: ["숫자", "0", "가로 이동 px(끌기 · 비켜 감)"], tr: ["text", "'none'", "transition(비켜 가는 열 = transform 160ms)"], down: ["함수", "", "눌러서 끌기 시작(끌지 않고 놓으면 메뉴)"], menu: ["참/거짓", "false", "열 머리 메뉴가 열림"], stop: ["함수", "", "메뉴 안 누름이 머리 끌기로 안 퍼지게"], hmItems: ["목록", "[{ label, sub, on, off?, d, ink, pick }]", "열 머리 메뉴 항목(필터 · 정렬 · 숨기기 · 그룹화 · num 열은 막대) — 엔진 hmItems(열)"], rsDown: ["함수", "", "너비 핸들 누름 · 두 번 누르면 자동 맞춤"], rsBg: ["색", "회색-3", "핸들 막대 색(끄는 동안 파랑-7)"],
};
const RW = { // 줄 trows[]
  isRow: ["참/거짓", "true", "줄(거짓이면 그리지 않음)"], name: ["text", "'예시 학생 A'", "줄 이름(이름 칸 글 · 접근성 글)"], rsk: ["text", "'ea'", "줄 열쇠 sk(r) — 선택 · 활성 줄 비교"], fl: ["text", "'0'", "새 줄 깜빡임 표지"], dg: ["text", "''", "줄 끌기 중 표지"], dposT: ["text", "''", "줄 끌기 놓을 자리('t' 위 · 'b' 아래)"], dn: ["함수", "", "줄 끌기 시작"], pick: ["함수", "", "줄 누름 = 활성 줄 · Shift/Ctrl 선택"], bgv: ["text", "'var(--hb, 줄 바탕)'", "줄 바탕(체크 = 파랑-2, 묶음 번갈음, 호버 변수)"], bi: ["text", "'linear-gradient(…)'", "줄선 그라디언트(묶음이 바뀌는 줄은 진한 선이 시작 칸부터)"], br: ["text", "'no-repeat'", "줄선 반복"], bs: ["text", "'100% 1px'", "줄선 크기"], bp: ["text", "'0 0'", "줄선 위치"], bar: ["text", "'none'", "줄 box-shadow"], act: ["참/거짓", "false", "활성 줄 — 2px 강조색 테두리 그림"], chk: ["참/거짓", "false", "체크됨(input data-on · checked)"], tog: ["함수", "", "체크박스 누름(줄 클릭으로 안 퍼짐)"], cells: ["목록", "[{ id, gc, isX, … }]", "칸 하나씩(아래 칸 표)"], mShow: ["참/거짓", "true", "줄 끝 ⋯ 메뉴 단추(항목이 하나뿐이면 숨김)"], mOn: ["참/거짓", "false", "줄 메뉴가 열림"], mOnS: ["text", "'0'", "⋯ 단추 보임 표지"], mTog: ["함수", "", "⋯ 단추 누름"], mItems: ["목록", "[{ label, sub, d, ink, sep?, pick }]", "줄 메뉴 항목"],
};
const CL = { // 칸 cells[]
  id: ["숫자", "0", "열 번호 — data-colid"], gc: ["숫자", "3", "grid-column"], zi: ["숫자", "0", "겹침 순서"], tx: ["숫자", "0", "가로 이동 px(끄는 열을 따라감)"], ty: ["text", "'0px'", "세로 이동"], tr: ["text", "'none'", "transition"], cbg: ["색", "transparent", "칸 바탕(끄는 열 = 회색-1.6)"], ms: ["text", "''", "묶은 칸 글자 꾸밈(첫 줄만 진하게 · 선택 줄 진하게 · 나머지 .45)"], ml: ["text", "'display:none'", "묶은 칸 줄선 층"], cs: ["text", "''", "칸 선택(엑셀식 한 칸) 표지 '1'"], cr: ["text", "''", "범위 선택 안 칸 표지('x' + t b l r)"], cf: ["text", "''", "채우기 손잡이 표지"], gk: ["text", "''", "묶음 열쇠 '단계:시작줄'"], gf: ["text", "''", "묶음 첫 줄 표지"], gh: ["text", "''", "묶음 안 비워 둔 칸(호버하면 값)"], gl: ["text", "''", "묶음 마지막 줄 표지"], gx: ["text", "''", "묶음 펼침(선택 · 체크) 표지"], pick: ["함수", "", "칸 누름 = 칸 선택 · 두 번 = 칸 편집"],
};
const KD = { // 칸 종류 — 한 칸은 아래 표지 중 하나만 참
  isN: ["이름 칸", "name · nInk · nIcOn · nBg · nIk · nImgOn · nImg · nDOn · nD · nTOn · nT", "이름(14px · 500) + 앞 20px 아이콘(그림 · 아이콘 · 글자 · 클래스 색 점)"],
  isG: ["칩", "text · gbg · gink", "높이 24 · 모서리 4 · 12px · 500, 바탕 + 글자색 한 쌍(valMake('chip'))"],
  isC: ["색 네모 + 글자", "text · cdot", "클래스 · 상태 뜻 4색(valMake('dot'))"],
  isM: ["여러 값 칩", "chips[{ t, bg, ink }]", "msel 칸(valMake('msel'))"],
  isP: ["사람 아바타", "pp[{ t, ini, sz, fs, bg, bgi, ink, cur, tip, go }]", "담당 · 작성자 아바타 + 이름(valMake('av'))"],
  isK: ["칸 안 단추", "text · kt · kgo", "열 명세 btn"],
  isTg: ["스위치", "tgOn · tgAria · tgBg · tgX · tgCur · tgOp · tgDis · tgAd · tgGo · text", "열 명세 type 'toggle'"],
  isAc: ["단추 묶음", "acs[{ label, aria, go, line, bg, ink }]", "열 명세 acts"],
  isB: ["상태 배지", "text · sink", "8px 색 네모 + 글자 — 열 명세 badge"],
  isX: ["글자", "text · meta", "그 밖의 값(보조 글자색 · 말줄임) · meta = 옆 작은 글"],
  isV: ["숫자 막대", "text · vWt · vInk · vW · vTr · vBg", "num 열 막대(열 머리 메뉴 '막대')"],
};
const used = (tpl) => { const top = new Set(), scope = new Set([...tpl.matchAll(/\bas="(\w+)"/g)].map((m) => m[1])); [...tpl.matchAll(/\{\{\s*([A-Za-z_]\w*)((?:\.\w+)*)\s*\}\}/g)].forEach((m) => { if (!scope.has(m[1]) && !["true", "false", "null"].includes(m[1])) top.add(m[1]); }); return [...top]; };
const gridTop = used(GRID), miss = gridTop.filter((k) => !GV[k]);
if (miss.length) throw new Error("table-grid.html 값 뜻이 사전에 없음: " + miss.join(", "));
const objKeys = (tpl, v) => [...new Set([...tpl.matchAll(new RegExp("\\{\\{\\s*" + v + "\\.(\\w+)", "g"))].map((m) => m[1]))];
const hcTpl = GRID.slice(GRID.indexOf('as="c"'), GRID.indexOf("</sc-for>", GRID.indexOf('as="c"'))), hcKeys = objKeys(hcTpl, "c").filter((k) => HC[k]);
const missHc = objKeys(hcTpl, "c").filter((k) => !HC[k] && !CL[k]);
const rowKeys = objKeys(GRID.slice(GRID.indexOf('as="r"')), "r"), missR = rowKeys.filter((k) => !RW[k]);
const cellKeyAll = objKeys(GRID.slice(GRID.indexOf('as="c"', GRID.indexOf('as="r"'))), "c"), kindIs = cellKeyAll.filter((k) => /^is[A-Z]/.test(k)), missK = kindIs.filter((k) => !KD[k]);
const kindFields = new Set(Object.values(KD).flatMap((x) => x[1].split(/\s*·\s*/).map((s) => s.replace(/\[.*$/, "")))), missC = cellKeyAll.filter((k) => !/^is[A-Z]/.test(k) && !CL[k] && !kindFields.has(k));
if (missHc.length || missR.length || missK.length || missC.length) throw new Error("값 뜻 빠짐: 머리 " + missHc + " · 줄 " + missR + " · 종류 " + missK + " · 칸 " + missC);
const tRows = (D0, keys) => keys.map((k) => [code(k), D0[k][0], code(D0[k][1]), D0[k][2]]);
const topOrder = gridTop.filter((k) => !["tcols", "trows"].includes(k));
const others = ["table-cards", "table-cf", "table-matrix"].map((n) => `<b>${n}.html</b> ${used(rd(__dirname, "tpl", n + ".html")).length}개`).join(" · ");
const c12 = sec("12", "입력 값 규격 — 열 명세와 표 템플릿이 받는 값", [["부품", "열 명세 = 화면이 주는 칸 정의(tools/menus/parts/grid-lib.js colDef · colFit · tblVals가 읽음) → 엔진이 값 이름표 한 벌을 만들어 tools/parts/tpl/table-grid.html 에 넘김(live.cjs가 sc-for · sc-if · {{값}}을 펼침). 이 장의 그림은 엔진 값을 그대로 쓴 것."]],
  `<div style="display:flex;flex-direction:column;gap:10px"><span style="font-size:14px;font-weight:700">① 열 명세 — 화면 명세(SPEC().cols[])의 칸 하나: { name, type, get, set, hide, … }</span>${T(colSpec)}` +
  `<span style="font-size:14px;font-weight:700;margin-top:6px">② 보기 설정 — 열 순서 · 표시 · 너비 · 묶음 (cfgOf, 사용자 보기와 같이 저장 · 초기화)</span>${T(cfgSpec)}` +
  `<span style="font-size:14px;font-weight:700;margin-top:6px">③ 표 바깥 값 — table-grid.html 맨 위에서 읽는 이름 ${topOrder.length}개</span>${T(tRows(GV, topOrder))}` +
  `<span style="font-size:14px;font-weight:700;margin-top:6px">④ 열 머리 tcols[] — 한 열에 한 묶음</span>${T(tRows(HC, objKeys(hcTpl, "c").filter((k) => HC[k])))}` +
  `<span style="font-size:14px;font-weight:700;margin-top:6px">⑤ 줄 trows[] — 한 줄에 한 묶음</span>${T(tRows(RW, rowKeys))}` +
  `<span style="font-size:14px;font-weight:700;margin-top:6px">⑥ 칸 cells[] 공통 — 줄 안 칸 하나(열 번호 id로 열 머리와 짝)</span>${T(tRows(CL, Object.keys(CL)))}` +
  `<span style="font-size:14px;font-weight:700;margin-top:6px">⑦ 칸 종류 — 칸 하나는 아래 표지 중 하나만 참(없으면 isX 글자)</span>${tbl(["표지", "칸 종류", "그 칸이 더 받는 값", "뜻"], kindIs.map((k) => [code(k), KD[k][0], code(KD[k][1]), KD[k][2]]), [90, 150, 700, 800])}` +
  `<span style="font-size:13px;color:${G};line-height:1.7">같은 계열 마크업의 값 = ${others} → C-P37(표 보기 · 캘린더 · 체크) 참고. 선택 막대(barOn · barText · barActs[{ label, tip, d, pick }] · barClear · accent)와 추가 버튼(addDisp · addBg · addInk · addSh · addBtnT · addOp · addCur · addBusyA · addBusyTip · addTipOn · addTip · amOn · amItems[{ i, t, s, g, ib, ic, d, kOn, pick }] · amHas · amExp · amKey · addPick)은 표 템플릿이 아니라 엔진 조각(core/02-markup.txt)에 있는 마크업이 받는 값(카드 09 · 10).</span></div>`);

// ────────────────────────────────────────────────────────────────────────────
// 산출물
// ────────────────────────────────────────────────────────────────────────────
const cards = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12].join("\n");
const H = parseInt(process.argv[3]) || 12600;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>공용 표 부품 (실제 부품)</title>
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
*:hover{scrollbar-color:${c("회색-3")} transparent}
button,input,select,textarea{font-family:inherit}
/* 앱 CSS(core/01-markup.txt)에서 표 · 줄 메뉴 · 추가 버튼 · 선택 막대에 쓰이는 줄만 읽어 옴 */
${APPCSS}
/* 정지 모양(호버 · 끌고 있는 한 순간)으로 붙잡기 — 값은 위 앱 CSS 그대로 */
${FORCE}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${BG};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P04c · 공용 표 부품 — 열 · 체크박스 · 너비 · 순서 (실제 부품)</span><span style="font-size:14px;color:${G};line-height:1.7">앱 표를 그리는 부품 원본 tools/parts/tpl/table-grid.html 과 표 엔진(tools/menus/parts/grid-lib.js)이 만드는 값 그대로 생성기(gen-p04c.cjs)가 그린 장입니다 — 손으로 그린 옛 판은 부품 보기 '이전' 탭. 모든 공용 표가 같은 규칙을 씁니다. 도구 줄 팝오버와 저장·초기화 규칙은 C-P04b, 입력·표 기본 모양은 C-P04a, 표 보기(카드 · 캘린더 · 체크)는 C-P37. 예시 학생 이름은 모두 예시입니다.</span></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px;align-items:start">
${cards}
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"#2F4FA8","options":["#2F4FA8"]},"$preview":{"width":1440,"height":${H}}}'>
const VALS = ${JSON.stringify(VALS).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
  componentDidMount() { document.querySelectorAll('[data-p04c-scroll]').forEach((w) => { const b = w.querySelector('[data-tbxbox]'); if (b) b.scrollLeft = +w.getAttribute('data-p04c-scroll') || 0; }); }
}
</script>
</body>
</html>
`;
fs.writeFileSync(process.argv[2], dc);
console.log("ok");
