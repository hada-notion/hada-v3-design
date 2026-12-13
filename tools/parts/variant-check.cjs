// 갈래(variant) 부품 시험(메뉴 요청 ⑨): node tools/parts/variant-check.cjs
//   ① 부품 단독 — 낱말 · 단위 · 새 줄 기본값 · 그래프 · 열 빼기/옮기기 · 탭 · 대시 덮어쓰기, 기본 명세 불변, 같은 물건, lint
//   ② 실제 화면(ClassStd)의 명세를 읽어 갈래를 메모리에서만 끼워 대조 — 메뉴 파일은 고치지 않음. 갈래 없을 때 = 원래 화면과 같음, 있을 때 = 덮은 값만 달라짐(엔진이 낱말 · 열 · 단위를 새 명세로 읽음)
const fs = require("fs"), path = require("path"), V = require("./variant-lib.js");
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log("✗ " + t); } else console.log("✓ " + t); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ① 부품 단독
{
  const cols = ["이름", "과목", "강사", "정원", "메모"].map((n) => ({ name: n }));
  const base = { noun: "반", unit: "개", cols, chart: { kind: "bar", x: "과목", y: "정원", unit: "명" }, hooks: { newRow: () => ({ 상태: "개강 예정", 정원: 10 }), addRow: () => 1 },
    tabs: [{ label: "운영 중" }, { label: "종강" }], dash: { kpi: [1, 2], grid: 2, t: "대시" },
    view: { label: "반" }, rows: () => [{ k: "수학" }, { k: "영어" }],
    variant: { 수학: { noun: "수학반", unit: "명", view: { label: "수학" }, rowsWhere: (r) => r.k === "수학", newRow: { 정원: 6 }, chart: { kind: "line" }, cols: { drop: ["메모"], move: [["정원", "과목"], { name: "이름" }] }, tabs: [{ label: "수학 전체" }], dash: { grid: 3 } },
      영어: { tabs: (b) => b.concat({ label: "보충" }), dash: (b) => Object.assign({}, b, { kpi: [] }) } } };
  const snap = JSON.stringify(base, (k, v) => (typeof v === "function" ? "fn" : v));
  const r = V.resolve(base, "수학");
  ok(r.noun === "수학반" && r.unit === "명", "낱말 · 단위를 덮음");
  ok(eq(r.hooks.newRow(), { 상태: "개강 예정", 정원: 6 }) && r.hooks.addRow === base.hooks.addRow, "새 줄 기본값 = 기본 값 위에 칸 단위로 덮음 · 다른 훅 그대로");
  ok(eq(r.chart, { kind: "line", x: "과목", y: "정원", unit: "명" }), "그래프 = 바꿀 칸만 덮음");
  ok(eq(r.cols.map((c) => c.name), ["정원", "과목", "강사", "이름"]), "열 빼기 → 옮기기(before 앞으로 · 없으면 맨 끝)");
  ok(r.cols[0] === cols[3], "옮긴 열은 같은 물건(복사 아님)");
  ok(eq(r.tabs, [{ label: "수학 전체" }]) && eq(r.dash, { kpi: [1, 2], grid: 3, t: "대시" }), "탭 통째 바꿈 · 대시 칸 덮음");
  ok(r.view.label === "수학" && eq(r.rows(), [{ k: "수학" }]) && base.rows().length === 2, "view 덮기 · 보는 줄 거르기(rowsWhere) · 기본 rows 불변");
  { const b2 = { cols, view: 0, cardAr: 1, cardLnOut: false, variant: { 큰: { view: 2, spec: { cardAr: 3, cardLnOut: true } }, 함수: { spec: (b) => ({ cardAr: b.cardAr + 1 }) } } }, a = V.resolve(b2, "큰");
    ok(a.view === 2 && a.cardAr === 3 && a.cardLnOut === true && b2.cardAr === 1, "view(숫자) 바꿈 · spec = 명세 칸 얕게 덮음(기본 불변)"); ok(V.resolve(b2, "함수").cardAr === 2 && V.lint(b2).length === 0 && V.lint({ cols, variant: { x: { spec: 5 } } }).length === 1, "spec 함수 꼴 · lint"); }
  const w = V.resolve({ cols, variant: [{ name: "w", when: (t) => t > 1, noun: "x" }] }, 2);
  ok(w.noun === "x", "when 판정도 받음(배열 꼴)");
  const e = V.resolve(base, "영어");
  ok(e.tabs.length === 3 && e.tabs[2].label === "보충" && e.noun === "반" && e.dash.kpi.length === 0, "함수 꼴 탭 · 대시 + 안 쓴 칸은 기본 그대로");
  ok(JSON.stringify(base, (k, v) => (typeof v === "function" ? "fn" : v)) === snap, "기본 명세는 고치지 않음");
  ok(V.resolve(base, "수학") === r && V.resolve(base, "영어") === e, "같은 (명세, 갈래)는 같은 물건");
  const n = V.resolve(base, "과학");
  ok(!("variant" in n) && n.noun === "반" && n.cols === cols && V.resolve(base, "과학") === n, "맞는 갈래 없음 = 기본 그대로(variant 칸만 뺌) · 같은 물건");
  ok(V.resolve({ noun: "반" }, "x").noun === "반" && V.resolve(null, "x") === null, "갈래 없는 명세는 그대로 통과");
  ok(V.lint(base).length === 0, "정상 명세 lint 통과");
  const badSp = { cols, variant: [{ name: "a", cols: { drop: ["없는열"], move: [{ name: "이름", before: "없음" }], zz: 1 }, foo: 1 }, { name: "a" }, { when: () => 1 }] };
  const L = V.lint(badSp);
  ok(L.length === 6 && L.some((x) => /없는열/.test(x)) && L.some((x) => /겹침/.test(x)) && L.some((x) => /name 없음/.test(x)) && L.some((x) => /`foo`/.test(x)), "잘못된 명세를 lint가 잡음(" + L.length + "건)");
}

// ② 실제 화면 대조(ClassStd 명세를 읽어 메모리에서만 갈래를 끼움)
{
  const file = path.join(__dirname, "../../project/ClassStd.dc.html"), m = fs.readFileSync(file, "utf8").match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
  class D { constructor(p) { this.props = p || {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
  const store = {};
  global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.window = { innerWidth: 1920, addEventListener() {}, hadaGo() {} };
  global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; } };
  const mk = () => { const C = new Function("DCLogic", m[1] + ";return Component")(D), c = new C({}); c.flash = c.flash || (() => {}); return c; };
  const names = (c) => c.COLS(0).map((x) => x.name);
  const c0 = mk(), v0 = c0.renderVals(), sp0 = c0.SPEC(), n0 = names(c0), orig = c0.SPEC.bind(c0);
  const c1 = mk(); let tag = null; const o1 = c1.SPEC.bind(c1), baseSp = o1();
  const vsp = Object.assign({}, baseSp, { variant: { 특강: { noun: "특강", unit: "명", newRow: { 정원: 8 }, chart: { kind: "line" }, cols: { drop: ["교재", "색"], move: [["정원", "담당 강사"]] }, dash: { grid: baseSp.dash.grid } } } });
  c1.SPEC = () => V.resolve(vsp, tag);
  ok(V.lint(vsp).length === 0, "ClassStd 갈래 명세 lint 통과");
  const v1 = c1.renderVals();
  ok(eq(names(c1), n0) && v1.addLabel === v0.addLabel && v1.addTile === v0.addTile, "갈래 없음(tag 없음) = 원래 화면과 같음(열 · 추가 글)");
  tag = "특강"; const v2 = c1.renderVals(), n2 = names(c1);
  ok(v2.addLabel === "+ 특강 추가" && v2.addTile === "새 특강", "낱말을 엔진이 새 명세로 읽음(+ 특강 추가)");
  ok(!n2.includes("교재") && !n2.includes("색") && n2.indexOf("정원") === n2.indexOf("담당 강사") - 1, "열 빼기 · 옮기기가 표 열에 반영: " + n2.join(","));
  ok(c1.SPEC().hooks.newRow().정원 === 8 && c1.SPEC().chart.kind === "line" && c1.SPEC().unit === "명", "새 줄 기본값 · 그래프 · 단위");
  ok(c1.SPEC().aside === baseSp.aside && c1.SPEC().tabs === baseSp.tabs, "덮지 않은 칸은 같은 물건(보조창 · 탭)");
  tag = null; const v3 = c1.renderVals(); ok(v3.addLabel === v0.addLabel && eq(names(c1), n0), "갈래를 풀면 다시 원래대로");
}
console.log(bad ? "\n어긋남 " + bad : "\n갈래 시험 모두 맞음"); process.exit(bad ? 1 : 0);
