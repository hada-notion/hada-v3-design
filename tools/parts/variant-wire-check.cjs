// 갈래 연결 시험(메뉴 요청 ⑨ 연결): node tools/parts/variant-wire-check.cjs
//   일반 표 화면(room)을 ① 갈래 없이 ② 매니페스트에 variant를 임시로 더해 조립하고(명세에 갈래는 이 시험이 메모리에서만 끼움 — 메뉴 파일 · 매니페스트 원본은 안 고침, 임시 매니페스트는 끝에 지움)
//   그 화면을 읽어 대조: 갈래 없는 화면 = 갈래 글이 안 실림 · (글자까지 같음은 rebuild 뒤 git status 깨끗으로 봄) 갈래 있음 = 덮은 값만 달라지고 낱말이 화면 글에도 나옴 · 없는 갈래 이름 = 조립이 멈춤
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../.."), MAN = path.join(ROOT, "tools/std/manifest"), TMP = path.join(MAN, "zz-variant-tmp.json"), OUTD = fs.mkdtempSync(path.join(os.tmpdir(), "vw-"));
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log("✗ " + t); } else console.log("✓ " + t); };
const base = JSON.parse(fs.readFileSync(path.join(MAN, "room.json"), "utf8"));
// 조립은 자식 프로세스 한 번씩(조립기는 읽을 때 바로 돌아 한 프로세스에 한 화면) — 명세에 갈래를 끼우는 것은 자식 쪽 require 훅(메모리만)
const run = (id, out, variantInSpec) => {
  const code = `const S=require(${JSON.stringify(path.join(ROOT, "tools/db-specs.cjs"))}).concat(require(${JSON.stringify(path.join(ROOT, "tools/std/base-specs.cjs"))})).find(x=>x.id==='room');` +
    (variantInSpec ? `S.variant={ 시험:{ noun:'시험실', unit:'곳', cols:{ drop:['색'], move:[['층','정원']] } } };` : "") +
    `process.argv=[process.argv[0],'x',${JSON.stringify(id)},'x',${JSON.stringify(out)}];require(${JSON.stringify(path.join(ROOT, "tools/std/build-std.cjs"))});`;
  return cp.spawnSync("node", ["-e", code], { encoding: "utf8" });
};
const spec = (file) => {
  const m = fs.readFileSync(file, "utf8").match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
  class D { constructor(p) { this.props = p || {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
  const store = {}; global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.window = { innerWidth: 1920, addEventListener() {}, hadaGo() {} }; global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; } };
  const c = new (new Function("DCLogic", m[1] + ";return Component")(D))({}); c.flash = c.flash || (() => {}); try { c.renderVals(); } catch (e) {} return { c, sp: c.SPEC(), v: (() => { try { return c.renderVals(); } catch (e) { return {}; } })() };
};
try {
  const A = path.join(OUTD, "a.html"), B = path.join(OUTD, "b.html"), N = path.join(OUTD, "n.html");
  let r = run("room", A, false); ok(r.status === 0 && !/variantSpec|variantResolve/.test(fs.readFileSync(A, "utf8")), "① 갈래 없는 화면은 조립되고 갈래 글(variantSpec · 부품)이 안 실림" + (r.status ? " — " + (r.stderr || "").slice(0, 200) : ""));
  fs.writeFileSync(TMP, JSON.stringify(Object.assign({}, base, { variant: "시험" })));
  r = run("zz-variant-tmp", B, true); ok(r.status === 0, "② 매니페스트 variant 시험 → 조립됨" + (r.status ? " — " + (r.stderr || "").slice(0, 300) : ""));
  r = run("room", path.join(OUTD, "a2.html"), true); const t00 = spec(path.join(OUTD, "a2.html")); ok(r.status === 0 && t00.sp.noun === "강의실" && !t00.c.COLS(0).every((c) => c.name !== "색"), "명세에 갈래가 있어도 매니페스트에 variant가 없으면 안 덮임(연결은 매니페스트가 켬)");
  const t0 = spec(A), t1 = spec(B), names = (x) => x.c.COLS(0).map((c) => c.name);
  ok(t0.sp.noun === "강의실" && t1.sp.noun === "시험실" && t1.sp.unit === "곳", "갈래 적용: 낱말 · 단위가 바뀜(" + t0.sp.noun + " → " + t1.sp.noun + ")");
  ok(!names(t1).includes("색") && names(t0).includes("색") && names(t1).indexOf("층") < names(t1).indexOf("정원"), "열 빼기 · 옮기기가 표 열에 반영: " + names(t0).join(",") + " → " + names(t1).join(","));
  ok(t1.v.addLabel === "+ 시험실 추가" && t0.v.addLabel === "+ 강의실 추가", "엔진이 새 명세로 읽음(추가 단추 글)");
  ok(t1.sp.aside && t0.sp.aside && JSON.stringify(Object.keys(t0.sp).sort()) === JSON.stringify(Object.keys(t1.sp).sort()), "덮지 않은 칸은 그대로(명세 칸 이름 같음)");
  fs.writeFileSync(TMP, JSON.stringify(Object.assign({}, base, { variant: "없는갈래" })));
  r = run("zz-variant-tmp", N, true); ok(r.status !== 0 && /없음|갈래/.test(r.stderr), "명세에 없는 갈래 이름 = 조립이 멈춤");
  fs.writeFileSync(TMP, JSON.stringify(Object.assign({}, base, { variant: "시험" })));
  r = run("zz-variant-tmp", N, false); ok(r.status !== 0 && /갈래/.test(r.stderr), "명세에 갈래가 아예 없는데 매니페스트만 variant = 조립이 멈춤");
} finally { try { fs.unlinkSync(TMP); } catch (e) {} fs.rmSync(OUTD, { recursive: true, force: true }); }
console.log(bad ? "\n어긋남 " + bad : "\n갈래 연결 시험 모두 맞음"); process.exit(bad ? 1 : 0);
