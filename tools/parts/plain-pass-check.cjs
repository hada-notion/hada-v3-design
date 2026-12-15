// 일반 표 화면이 명세 값을 그대로 넘기는 길 시험(메뉴 4차): node tools/parts/plain-pass-check.cjs
//   강의실(room) 화면을 임시 매니페스트 없이, 명세에 noBulk · baseOnly · aside · perm · overview · colX(칸 chip · act)를 메모리에서만 끼워 조립 → 화면 SPEC()에 값 그대로 오는지 · 함수 꼴 · findAdd · store는 조립이 멈추는지
require("./values/inject-hook.cjs");   /* 값 이름표 ⟦값:…⟧ 풀기 — 혼자 돌려도 SyntaxError 없이(rebuild 안에서는 NODE_OPTIONS로 이미 걸려 있어 같은 모듈이라 한 번만) */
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
  { const r2 = run("S.colX={'정원':{roll:{from:'목록',agg:'count'},upload:{accept:['pdf'],maxMB:5}}};S.store={key:'hada-test-store',wrap:'L',seed:[{name:'가',c0:'1'}],undoKey:'__zz',mask:{fields:['정원'],roles:['강사'],keep:2}}", path.join(OUTD, "c.html")); const t2 = spec(path.join(OUTD, "c.html")), c2 = t2.sp.cols.find((c) => c.name === "정원");
    ok(r2.status === 0 && JSON.stringify(c2.upload) === '{"accept":["pdf"],"maxMB":5}' && typeof c2.get === "function", "열 roll · upload 값이 SPEC 열까지" + (r2.status ? " — " + (r2.stderr || "").slice(0, 200) : ""));
    ok(t2.sp.store && t2.sp.store.key === "hada-test-store" && t2.sp.store.undoKey === "__zz", "store 값(JSON)이 SPEC까지 · rows는 저장 한 길(stoRows)");
    const rows2 = t2.c.SPEC().rows(); ok(Array.isArray(rows2) && rows2.length === 1 && rows2[0].name === "가", "store.seed 줄이 표 줄로 읽힘(stoRows)");
    const E = t2.c.embedDecl({ src: "own:목록", line: { t: "{name}" }, add: { label: "항목 추가", go: "zzGo" } }, { nid: "z1", 목록: [{ name: "나" }, { name: "다" }] }); let hit = null; t2.c.zzGo = (r) => { hit = r.nid; };
    ok(E.add && E.add.t === "항목 추가" && E.perm.add === true && E.perm.edit === false && E.rows().length === 2 && E.rows()[0].name === "나", "끼워 보기 own:<칸> = 줄 자기 목록 · add 단추 선언"); E.add.go(); ok(hit === "z1", "add.go 이름의 엔진 메서드를 (이 줄)로 부름");
    { let tg = null; t2.c.TL = () => [["다른", 0], ["법정 서류", 1]]; t2.c.tabGo = (j) => { tg = j; }; t2.c.dashGo({ go: "법정 서류" })({ stopPropagation() {} }); ok(tg === 1, "대시 카드 go:'탭 이름'(문자열) = 같은 메뉴 탭 이동(String.at이 goF 길로 새지 않음)"); }
    { const W = global.window, HS = {}, W0 = [W.addEventListener, W.removeEventListener]; W.addEventListener = (n, f) => { HS[n] = f; }; W.removeEventListener = () => {}; global.document.body = global.document.body || { style: {} }; let got = null, put = null; const TR = { put: (k) => { put = k; }, open: (k) => { got = k; } };
      t2.c.calTrayDown({ button: 0, clientX: 5, clientY: 5, preventDefault() {} }, { key: "k1", t: "x" }, TR); HS.pointerup && HS.pointerup(); ok(got === "k1" && put === null, "트레이 칩 움직임 없이 뗌 = tray.open(key) 호출 · 끌기(put)는 안 부름"); got = null;
      t2.c.calTrayDown({ button: 0, clientX: 5, clientY: 5, preventDefault() {} }, { key: "k2", t: "x" }, { put() {} }); HS.pointerup && HS.pointerup(); ok(got === null, "open이 없으면 지금 동작 그대로(뗌 = 아무 일 없음)"); W.addEventListener = W0[0]; W.removeEventListener = W0[1]; }
    { const CL = fs.readFileSync(path.join(ROOT, "tools/menus/parts/cal-lib.js"), "utf8"), TP = (f) => fs.readFileSync(path.join(ROOT, "tools/parts/tpl", f), "utf8");
      ok(!/\b(?:td|today\(d\)|o === 0|ymd\(d\) === T) \? '(?:#E8EDF8|var\(--강조-연한바탕[^']*)'/i.test(CL), "캘린더 오늘 칸 · 머리 · 목록 · 근무표 머리에 배경색 없음(오늘 = 날짜 숫자만 · 대표 261215)");
      ok(["cal-month.html", "cal-week.html"].every((f) => /border-radius:999px[^"]*background:\{\{(?:c|col)\.dbg\}\}/.test(TP(f))) && /dbg: td \? accent/.test(CL), "캘린더 오늘 날짜 숫자 = 강조색 채운 원(모서리-둥근 + dbg)"); }
      { const C6 = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/06-js.txt"), "utf8"), M2 = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/02-markup.txt"), "utf8"), P5 = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/05-js.txt"), "utf8");   /* 보기 설정 팝오버 = 한 설정 한 곳(대표 261215) */
        ok(!/aria-label="캘린더 모양" style="[^"]*"><sc-for list="\{\{vCv\}\}"/.test(M2) && !/v\.vCv\b/.test(fs.readFileSync(path.join(ROOT, "tools/menus/parts/cal-lib.js"), "utf8")), "보기 설정 팝오버에 '캘린더 모양' 칸 없음(세부 칩 한 곳)");
        ok(!/\{\{vArOn\}\}|\{\{vAr\}\}/.test(M2) && !/v\.vAr\b/.test(C6) && /g === '갤러리' \? \{ mode: 8, ar: 1 \}/.test(P5), "갤러리 = 가로 하나(표지 모양 칸 없음 · 세로 세부 없음)");
        ok(/vIsGal/.test(M2) && /v\.vCiOn = IC2\.length > 0 && NV\.mode === 8/.test(C6) && fs.existsSync(path.join(ROOT, "tools/parts/tpl/info-card.html")), "목록>카드 = 정보 카드 부품(info-card) · 표지 설정은 갤러리만"); }
    let msg = null; t2.c.flash = (m) => { msg = m; }; t2.c.embedDecl({ src: "own:목록", add: { go: "없는메서드" } }, { nid: "z1", 목록: [] }).add.go(); ok(/없는메서드/.test(msg || ""), "없는 이름 = 안내 글(조용히 안 넘어감)"); }
  { const r3 = run("S.colX={'정원':{readOnly:{why:'서버 값 — 고칠 수 없음'}}}", path.join(OUTD, "d.html")), t3 = spec(path.join(OUTD, "d.html")), c3 = t3.sp.cols.find((c) => c.name === "정원");
    ok(r3.status === 0 && c3.readOnly && c3.readOnly.why === "서버 값 — 고칠 수 없음" && t3.c.roColNo(c3) === "서버 값 — 고칠 수 없음", "열 readOnly{why} 값이 SPEC 열까지 · 이유 글로 막음(roColNo)"); }
  ok(t0.sp.aside.label !== "방 서랍" && !!t0.sp.aside.label, "값 없는 화면의 aside 머리는 기본(" + t0.sp.aside.label + ")");
  for (const [p, re, t] of [["S.aside={em:()=>1}", /aside\.em/, "함수 꼴 aside"], ["S.perm={make:()=>1}", /perm\.make/, "함수 꼴 perm"], ["S.colX={'정원':{act:()=>1}}", /colX\.정원\.act/, "함수 꼴 열 act"], ["S.overview={state:()=>1}", /overview\.state/, "함수 꼴 overview"], ["S.findAdd={src:'screen:x'}", /findAdd/, "findAdd"], ["S.store={key:'k',srv:{row:()=>1}}", /store\.srv\.row/, "함수 꼴 store(srv.row)"], ["S.colX={'정원':{derive:()=>1}}", /colX\.정원\.derive/, "함수 꼴 열 derive"]]) {
    r = run(p, path.join(OUTD, "n.html")); ok(r.status !== 0 && re.test(r.stderr), t + " = 조립이 멈추고 어디가 문제인지 알림");
  }
} finally { fs.rmSync(OUTD, { recursive: true, force: true }); }
console.log(bad ? "\n어긋남 " + bad : "\n값 넘기기 시험 모두 맞음"); process.exit(bad ? 1 : 0);
