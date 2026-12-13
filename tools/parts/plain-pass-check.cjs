// 일반 표 화면이 명세 값을 그대로 넘기는 길 시험(메뉴 4차): node tools/parts/plain-pass-check.cjs
//   강의실(room) 화면을 임시 매니페스트 없이, 명세에 noBulk · baseOnly · aside · perm · overview · colX(칸 chip · act)를 메모리에서만 끼워 조립 → 화면 SPEC()에 값 그대로 오는지 · 함수 꼴 · findAdd · store는 조립이 멈추는지
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../.."), OUTD = fs.mkdtempSync(path.join(os.tmpdir(), "pp-"));
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log("✗ " + t); } else console.log("✓ " + t); };
const run = (patch, out) => cp.spawnSync("node", ["-e", `const S=require(${JSON.stringify(path.join(ROOT, "tools/db-specs.cjs"))}).concat(require(${JSON.stringify(path.join(ROOT, "tools/std/base-specs.cjs"))})).find(x=>x.id==='room');${patch};process.argv=[process.argv[0],'x','room','x',${JSON.stringify(out)}];require(${JSON.stringify(path.join(ROOT, "tools/std/build-std.cjs"))});`], { encoding: "utf8" });
const spec = (file) => {
  const m = fs.readFileSync(file, "utf8").match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
  class D { constructor(p) { this.props = p || {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
  const store = {}; global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.window = { innerWidth: 1920, addEventListener() {}, hadaGo() {} }; global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; } };
  const c = new (new Function("DCLogic", m[1] + ";return Component")(D))({}); c.flash = c.flash || (() => {}); try { c.renderVals(); } catch (e) {} return { c, sp: c.SPEC() };
};
try {
  const A = path.join(OUTD, "a.html"), B = path.join(OUTD, "b.html");
  let r = run("", A); const t0 = spec(A);
  ok(r.status === 0 && !t0.sp.noBulk && !t0.sp.baseOnly && !t0.sp.overview, "값을 안 준 화면 = noBulk · baseOnly · overview가 비어 있음(그대로)");
  r = run("S.noBulk=true;S.baseOnly=['강의실'];S.aside={label:'방 서랍'};S.perm={make:{v:'불가',why:'시간표에서'}};S.overview={color:{'사용':['x','y']}};S.colX={'정원':{chip:{tone:'수'},act:'열기'}}", B);
  ok(r.status === 0, "값(JSON)만 있는 명세 조립됨" + (r.status ? " — " + (r.stderr || "").slice(0, 300) : ""));
  const t1 = spec(B), s = t1.sp, col = (n) => s.cols.find((c) => c.name === n);
  ok(s.noBulk === true && JSON.stringify(s.baseOnly) === '["강의실"]' && s.overview.color && s.overview.color.사용[0] === "x", "noBulk · baseOnly · overview 값 그대로");
  ok(s.aside.label === "방 서랍" && typeof s.aside.em === "function" && typeof s.aside.blocks === "function", "aside = 값 칸만 덮고 엔진이 만든 em · blocks는 그대로");
  ok(s.perm && s.perm.make && s.perm.make.v === "불가", "perm 값 그대로");
  ok(JSON.stringify(col("정원").chip) === '{"tone":"수"}' && col("정원").act === "열기" && col("층").chip === undefined, "열 하나의 chip · act 값만 그 열에");
  ok(t0.sp.aside.label !== "방 서랍" && !!t0.sp.aside.label, "값 없는 화면의 aside 머리는 기본(" + t0.sp.aside.label + ")");
  for (const [p, re, t] of [["S.aside={em:()=>1}", /aside\.em/, "함수 꼴 aside"], ["S.perm={make:()=>1}", /perm\.make/, "함수 꼴 perm"], ["S.colX={'정원':{act:()=>1}}", /colX\.정원\.act/, "함수 꼴 열 act"], ["S.overview={state:()=>1}", /overview\.state/, "함수 꼴 overview"], ["S.findAdd={src:'screen:x'}", /findAdd/, "findAdd"], ["S.store='x'", /store/, "store"]]) {
    r = run(p, path.join(OUTD, "n.html")); ok(r.status !== 0 && re.test(r.stderr), t + " = 조립이 멈추고 어디가 문제인지 알림");
  }
} finally { fs.rmSync(OUTD, { recursive: true, force: true }); }
console.log(bad ? "\n어긋남 " + bad : "\n값 넘기기 시험 모두 맞음"); process.exit(bad ? 1 : 0);
