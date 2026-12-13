// node gen-p21.cjs <out> [높이] — C-P21 메뉴 아이콘 (대표 261213 "부품 집중" · 부품 장 22장 중 마지막 — 손그림이 아니라 실제 코드에서)
// 부품 원본 = tools/parts/p21-menu.json(메뉴 레일 12 · 칸 아이콘 · 매뉴얼 갈래) + 실제 레일 코드(project/Full.dc.html 의 ▼틀:위 사이드 칸 마크업 · frSide · frSubOrder). 파일은 읽기만 한다(복사 없음, p21-menu.json 은 고치지 않음).
//  · 그리는 법 = gen-p03c 와 같음: 틀 마크업 글을 실어 두고 renderVals()가 예시 값을 돌려주면 tools/live.cjs 가 sc-for · sc-if · {{값}}을 펼침. 값은 Full 의 frSide 를 p21-menu.json 으로 직접 불러 만든 것(보임 · 숨김 · 순서 · 역할이 못 보는 칸 · 전체 관).
//  · 확인용: P21_MENU=<다른 p21-menu.json 경로> 로 돌리면 그 파일로 그림(예: 대표 작업 가지 icon-color-option 판을 `git show`로 임시 파일에 받아 캡처만 — 산출물은 커밋하지 않음).
//  · 앱에 없는 칸 없음 — 옛 손그림 판의 비교 그림(지금 앱 · 이전 로컬 판 · 이번 안)은 이전 탭 '12-13 실제 부품 전 b'에 그대로.
const fs = require("fs"), path = require("path");
const L = require("./p03-lib.cjs");
const { C, esc, card, stage, cap, specCard, usesCard, page, tbl, INK, SUB, MID, LINE, OFFW } = L;
const MENU_FILE = process.env.P21_MENU ? path.resolve(process.env.P21_MENU) : path.join(__dirname, "p21-menu.json");
const J = JSON.parse(fs.readFileSync(MENU_FILE, "utf8")), MENU = J.menu, RAIL = J.rail, MANUAL = J.manual || [];
const ACCENT = require("./values/values.json").강조.강조;

// ── 틀 구역 읽기(파일은 읽기만) ──
const UP = L.frame("위");
const seg = (t, a, b, incl) => { const i = t.indexOf(a); if (i < 0) throw new Error("표지 없음: " + a); const j = t.indexOf(b, i + a.length); if (j < 0) throw new Error("표지 없음: " + b); return t.slice(i, incl ? j + b.length : j); };
const SIDE = seg(UP, "<!-- 3) 좌:", "</aside>", true);
const NAV = seg(SIDE, "<nav ", "</nav>", true);
const put = (t, K) => { const lv = new Set([...t.matchAll(/\bas="(\w+)"/g)].map((m) => m[1])); return t.replace(/\{\{(\s*)(\w+)/g, (m, sp, n) => (lv.has(n) || n === "true" || n === "false") ? m : "{{" + sp + K + "." + n); };

// ── 값: Full 틀 코드(frSide · frSubOrder)를 그대로 불러 만듦 ──
const FULL = fs.readFileSync(path.join(L.ROOT, "project", "Full.dc.html"), "utf8");
const sa = FULL.indexOf('<script type="text/x-dc" data-dc-script'), s0 = FULL.indexOf("\n", sa) + 1, s1 = FULL.indexOf("</script>", s0);
class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(o) { Object.assign(this.state, typeof o === "function" ? o(this.state) : o); } }
const Comp = new Function("DCLogic", FULL.slice(s0, s1) + "\nreturn Component;")(DCLogic);
const store = {};
const mkWin = (role) => {   // 앱 밖에서 오는 값(관 목록 · 저장소 · 역할) — 예시 · 역할은 실제 tools/role.js
  const win = { addEventListener() {}, dispatchEvent() {}, hadaBranch: { list: () => [{ name: "본관" }, { name: "2관" }], has: () => false, cur: () => 0, set() {} } };
  global.window = win; global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.parent = { hadaSrv: {}, hadaMe: { name: "예시 사용자", role, email: "user@example.com" }, addEventListener() {} }; win.parent = global.parent;
  global.Event = global.Event || function () {};
  new Function("window", "localStorage", fs.readFileSync(path.join(L.ROOT, "tools", "role.js"), "utf8"))(win, global.localStorage);
};
// 한 상태의 값 = frSide(메뉴, 레일 아이콘, 큰 메뉴, 칸, 강조색) + 틀이 따로 만드는 레일 선 · 서브 칸 보임
const mk = (st, role) => { mkWin(role || "원장"); const c = new Comp({}); Object.assign(c.state, { cur: 0, wide: true }, st); const v = c.frSide(MENU, RAIL, c.state.rs, c.state.ss, ACCENT, false); v.railLine = "1px solid " + C("회색-2.2"); v.panel = "flex"; return v; };
const GROUPS = MENU.map(([g]) => g);
const VARS = {};   // 상태 이름 → 값
GROUPS.forEach((g, i) => { VARS["g" + i] = mk({ rs: i, ss: 0 }); });
VARS.all = mk({ rs: 1, ss: 0, cur: -1 });
VARS.t1 = mk({ rs: 3, ss: 0 }, "강사");
VARS.t2 = mk({ rs: GROUPS.indexOf("설정"), ss: 0 }, "강사");
VARS.nav = mk({ rs: 3, ss: 0 });
const ALLM = SIDE + NAV;
const LOOP = {}; for (const m of ALLM.matchAll(/list="\{\{(\w+)\}\}"\s+as="(\w+)"/g)) LOOP[m[2]] = m[1];
const NAMES = L.names(ALLM).filter((n) => n !== "true" && n !== "false");
const TOP = new Set(NAMES.map((n) => { const f = n.split(".")[0]; return LOOP[f] || f; }));
const VALS = {}; for (const K of Object.keys(VARS)) { const o = {}; for (const k of TOP) if (k in VARS[K]) o[k] = VARS[K][k]; VALS["v_" + K] = o; }
const need = [...TOP].filter((k) => !(k in VARS.g0));
if (need.length) console.log("값 없는 이름(틀이 따로 채움):", need.join(" "));

// ── 그림 상자 ──
const sideBox = (K, h) => `<div style="width:281px;height:${h}px;box-sizing:border-box;display:grid;grid-template-columns:281px;grid-template-rows:0 minmax(0,1fr) 0;position:relative;background:${C("회색-1")};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;overflow:hidden;box-shadow:0 0 0 1px ${C("회색-3")};transform:translateZ(0)">${put(SIDE, "v_" + K)}</div>`;
const navBox = (K, h) => `<div style="width:80px;height:${h}px;box-sizing:border-box;display:flex;position:relative;background:${C("회색-1")};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;overflow:hidden;box-shadow:0 0 0 1px ${C("회색-3")};transform:translateZ(0)">${put(NAV, "v_" + K)}</div>`;
const shown = (K) => VARS[K].subs.length;
const hBox = (K) => Math.max(VARS[K].rail.length * 58 + 24, 56 + 30 + (VARS[K].progOn ? 28 : 0) + shown(K) * 44 + (VARS[K].baseOn ? 40 : 0) + 64);
const railH = 12 * 58 + 24;

// ── 아이콘 겹침(같은 path가 둘 이상) ──
const uses = new Map();   // path → [자리]
const add = (p, who) => { if (!uses.has(p)) uses.set(p, []); uses.get(p).push(who); };
RAIL.forEach((p, i) => add(p, { kind: "레일", g: MENU[i] ? MENU[i][0] : "?", n: "" }));
MENU.forEach(([g, its]) => its.forEach((it) => add(it[1], { kind: "칸", g, n: it[0] })));
MANUAL.forEach(([n, p]) => add(p, { kind: "매뉴얼", g: "설정 › 매뉴얼", n }));
const who = (w) => w.kind === "레일" ? "큰 메뉴 " + w.g : w.kind === "매뉴얼" ? "매뉴얼 갈래 " + w.n : w.g + " › " + w.n;
const dups = [...uses].filter(([, v]) => v.length > 1);
const entryOf = (v) => v.some((w) => w.g === "시작하기");   // 시작하기 입구 = 원래 칸으로 가는 길(같은 화면의 다른 입구라 같은 아이콘이 맞음 — Full frSide LINKN)
const dupOf = (p) => uses.get(p).length > 1;
const total = RAIL.length + MENU.reduce((a, [, its]) => a + its.length, 0) + MANUAL.length;

const svg = (d, sz, col) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${col || "currentColor"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="${d}"></path></svg>`;
const cell = (d, name, sub, mark) => `<div style="width:150px;display:flex;align-items:center;gap:8px;padding:6px 8px;box-sizing:border-box;border-radius:8px;background:${mark ? C("주황-2") : C("회색-1")};border:1px solid ${LINE};color:${INK}">${svg(d, 20)}<span style="display:flex;flex-direction:column;min-width:0"><span style="font-size:13px;white-space:nowrap">${esc(name)}</span>${sub ? `<span style="font-size:11px;color:${SUB};white-space:nowrap">${esc(sub)}</span>` : ""}</span></div>`;
const optT = (o) => !o ? "" : Object.entries(o).map(([k, v]) => k + (k === "hide" ? "" : " " + v)).join(" · ");

// ── 카드 ──
const s01 = card("01", `왼쪽 큰 메뉴 ${RAIL.length}개 — 실제 크기(아이콘 20px · 칸 높이 56)`, `틀 원본(<code>project/Full.dc.html</code> 사이드 칸 · 큰 메뉴 nav)이 <code>p21-menu.json</code> 의 <code>rail</code> 아이콘 ${RAIL.length}개를 위에서 아래로 그림. 고른 메뉴는 연한 파랑 바탕 + 강조색 글자 · 굵게. 가운데 = 역할이 강사일 때(역할이 아무 칸도 못 보는 큰 메뉴는 레일에서도 빠짐 — frSubOrder · 설정 › 권한).`,
  stage(cap("원장 · 학생을 고른 모양", navBox("nav", railH)) + cap("강사로 보기 · 학생을 고른 모양", navBox("t1", railH)) + `<div style="width:520px;font-size:12px;line-height:1.8;color:${MID}">${RAIL.map((p, i) => `<div style="display:flex;align-items:center;gap:10px">${svg(p, 20, INK)}<b style="width:90px">${esc(MENU[i][0])}</b><span style="color:${SUB}">${MENU[i][1].length}칸</span></div>`).join("")}</div>`, { gap: 32 }));

const s02 = card("02", "하위 메뉴 — 큰 메뉴마다 서브 칸(아이콘 18px · 글자 14px)", `큰 메뉴를 고르면 서브 칸이 frSubOrder 순서로 나옴. 칸 세 번째 값 <code>{ hide: 1 }</code> = 사이드 · 검색에서 숨김(예: 학생 추가 · 커리큘럼 — 아래에 안 나옴), <code>{ ord: n }</code> = 보이는 순서(없으면 자기 번호 · 예: 학생현황이 맨 앞 · 교과서 · 자료가 교재 곁), <code>{ only: 'all' }</code> = 전체 관일 때만(홈 › ${esc((MENU.flatMap(([g, its]) => its.filter((x) => x[2] && x[2].only === "all").map((x) => x[0])))[0] || "")}). 시작하기는 번호 동그라미(입구 — 아이콘은 원래 칸의 것을 씀).`,
  stage(GROUPS.map((g, i) => cap(g + " — " + shown("g" + i) + "칸 보임" + (MENU[i][1].length - shown("g" + i) ? " · " + (MENU[i][1].length - shown("g" + i)) + "칸 숨김" : ""), sideBox("g" + i, hBox("g" + i)))).join(""), { gap: 20 }));

const s03 = card("03", "관 · 역할에 따라 달라지는 모양", `같은 <code>menu</code> 가 상태에 따라 다르게 보임 — 틀이 정함(p21-menu.json 은 그대로). 전체 관(관이 둘 이상)이면 홈은 <code>only: 'all'</code> 칸만 · 큰 메뉴는 홈 · 설정만. 강사는 설정 › 권한 표의 기본값(<code>tools/role.js</code>)대로 재무 · 설정 일부가 빠짐.`,
  stage(cap("전체 관 — 홈", sideBox("all", hBox("all"))) + cap("강사 — 학생", sideBox("t1", hBox("t1"))) + cap("강사 — 설정(매뉴얼만 보임)", sideBox("t2", hBox("t2"))), { gap: 24 }));

const sheet = [["큰 메뉴(레일)", RAIL.map((p, i) => [p, MENU[i][0], ""])]].concat(MENU.map(([g, its]) => [g, its.map((it) => [it[1], it[0], optT(it[2])])])).concat(MANUAL.length ? [["매뉴얼 갈래(설정 › 매뉴얼)", MANUAL.map(([n, p]) => [p, n, ""])]] : []);
const s04 = card("04", `아이콘 한눈에 — 큰 메뉴 ${RAIL.length} · 칸 ${total - RAIL.length - MANUAL.length} · 매뉴얼 갈래 ${MANUAL.length}`, `아이콘은 Feather 선(24칸 · 굵기 1.8 · 둥근 끝)이고 색은 곁 글자색 · 이름으로(동그란 면 없음). 주황 칸 = 같은 path 를 둘 이상 자리가 씀(05). 칸 아래 작은 글 = 칸 옵션(hide · ord · only).`,
  `<div style="display:flex;flex-direction:column;gap:16px">${sheet.map(([g, items]) => `<div><div style="font-size:12px;font-weight:700;color:${C("회색-8")};margin-bottom:6px">${esc(g)}</div>${stage(items.map(([p, n, o]) => cell(p, n, o, dupOf(p))).join(""), { pad: "12px", gap: 8 })}</div>`).join("")}</div>`);

const s05 = card("05", `겹쳐 쓰인 아이콘 — 같은 path ${dups.length}묶음`, `같은 모양을 서로 다른 자리가 쓰고 있는 것(p21-menu.json 한 곳을 읽어 자동으로 셈 — 아이콘을 고치면 목록이 따라옴). <b>시작하기 입구</b>는 원래 칸과 같은 화면의 다른 입구라 같은 아이콘이 맞음(틀이 원래 칸의 아이콘을 따라감). 그 밖의 겹침은 서로 다른 화면이 같은 모양을 쓴 것 — <b>학생 › 학생현황 = 큰 메뉴 재무</b>와 같은 path(강사 성과 아이콘 보고)가 그 하나.`,
  tbl(["같은 path", "쓰는 자리", "종류"], dups.map(([p, v]) => [p.length > 34 ? p.slice(0, 32) + "…" : p, v.map(who).join("  =  "), entryOf(v) ? "시작하기 입구" : "다른 화면끼리 겹침"]), [260, 0, 160]));

const rows = [
  ["rail[i]", "글", "'M3 9l9-7 9 7v11…'", "큰 메뉴 i번째의 아이콘 path(24칸 선, d 하나). menu[i]와 같은 순서 · 개수"],
  ["menu[i][0]", "글", "'운영' · '학생' · '설정'", "큰 메뉴 이름 — 화면 선언의 메뉴 첫 칸(menu-names)이 이 이름으로 자리를 찾음"],
  ["menu[i][1][j][0]", "글", "'재원생' · '출결'", "칸(하위 메뉴) 이름 — 사이드 · 검색 · 권한 표가 같은 이름을 씀. 서버 이름은 바꾸지 않음"],
  ["menu[i][1][j][1]", "글", "'M17 21v-2a4…'", "칸 아이콘 path. 설정 › 메뉴 편집에서 고른 아이콘이 있으면 그것이 먼저(hada-v3-menuic)"],
  ["menu[i][1][j][2].hide", "수", "1", "있으면 사이드 · 검색에서 숨김(주소 · 화면 · 저장은 그대로). 권한이 못 보게 하는 것과 별개"],
  ["menu[i][1][j][2].ord", "수", "-1 · 0.4", "보이는 순서(작을수록 앞). 없으면 칸 번호 — 번호(자리)는 그대로, 사이드에서만 순서가 바뀜"],
  ["menu[i][1][j][2].only", "글", "'all'", "'all' = 전체 관에서만 보임(개별 관에선 숨김 · 관이 하나뿐이면 항상 숨김)"],
  ["manual[k][0]", "글", "'처음 쓰기'", "설정 › 매뉴얼 갈래 이름"],
  ["manual[k][1]", "글", "'M15 3h4a2 2 0…'", "매뉴얼 갈래 아이콘 path"],
];
const tag = (k, h) => h.replace(/^<section /, `<section data-tail="${k}" `);   // 끝 카드 표지(tail-check.cjs가 셈 — sheet-tail.cjs와 같은 꼴)
const s06 = tag("입력 값 규격", specCard("06", `부품 원본 <code>tools/parts/p21-menu.json</code>(손으로 고침 · 고친 뒤 <code>node tools/rebuild.cjs</code>) 한 파일의 칸입니다. 이 장은 읽기만 하고 고치지 않음. 지금 판: 큰 메뉴 ${RAIL.length} · 칸 ${total - RAIL.length - MANUAL.length} · 매뉴얼 갈래 ${MANUAL.length}. 아이콘은 Feather 선만 · 색은 곁 글자색(이름으로).`, rows));
const s07 = tag("쓰는 곳", usesCard("07", "C-P21", "메뉴 이름 · 아이콘 한 곳 = p21-menu.json. 사이드(틀 원본 project/Full.dc.html 의 frSide) · 화면 이름표(build-app MENU21) · 설정 › 메뉴 · 권한 · 매뉴얼 · 모바일 메뉴 자리 검사가 이 파일을 읽음."));

const H = parseInt(process.argv[3]) || 8000;
fs.writeFileSync(process.argv[2], page({ title: "메뉴 아이콘 (실제 레일)", H,
  head: "C-P21 · 메뉴 아이콘 — 큰 메뉴 " + RAIL.length + "개 · 하위 메뉴 " + (total - RAIL.length - MANUAL.length) + "개 (실제 레일 코드에서 그림)",
  sub: "메뉴 원본 tools/parts/p21-menu.json 과 틀 원본 project/Full.dc.html 의 사이드 칸(큰 메뉴 · 서브 칸 마크업 · frSide · frSubOrder)을 생성기(gen-p21.cjs)가 읽어 그린 장입니다 — 아이콘을 고치면 생성기를 다시 돌려 따라옵니다. 손으로 그린 옛 판(지금 앱 · 이전 로컬 판 · 이번 안 비교)은 부품 보기 '이전' 탭.",
  secs: [s01, s02, s03, s04, s05, s06, s07], vals: VALS }));
console.log("ok", RAIL.length, "rail", total, "icons", dups.length, "dups");
