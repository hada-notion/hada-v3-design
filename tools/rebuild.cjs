// node tools/rebuild.cjs            — 부품을 고친 뒤 화면을 전부 다시 만든다(정해진 순서 한 번에, 대표 261213 "한 명령")
// node tools/rebuild.cjs --no-sheets — 부품 시트(project/C-P* · FeedParts · docs/parts)를 만들지도 검사하지도 않음(환경변수 HADA_SHEETS=0도 같음). 화면만 볼 때 빠르게 — 배포 검사(--check --deploy)는 늘 켬
// node tools/rebuild.cjs --check    — 아무것도 쓰지 않고 같은지만 검사(어긋나면 종료 1) — 작업 트리 대조(rebuild 뒤 통과)
// node tools/rebuild.cjs --check --deploy — 배포용: 부품 시트 산출물을 git 인덱스(커밋된 것)와 대조(작업 트리에 만든 것이 아니라 올라가는 것)
// node tools/rebuild.cjs --where <매니페스트 id>   — 그 화면이 어느 부품에서 몇 줄씩 왔는지(출처 표). id 없이 부르면 id 목록
// node tools/rebuild.cjs --sync-src — 원본 사본 구역만 맞춤(원본을 고치는 유일한 길): 틀 머리 강조 변수(Full) · 주별 캘린더 부품 · 옵션 처음 값(OPTD) · 엔진 조각 안 부품 구역(▼부품). 맞춘 뒤 원본 변경을 커밋(대표 261214 ⑦)
//   rebuild(인자 없음)는 생성물(docs/app · project/*.dc.html · docs/parts)에만 쓰고 원본은 안 고침 — 원본 사본이 다르면 끝 검사에서 ✗ + 위 명령을 알림(원본 안에 rebuild가 몰래 쓴 줄이 커밋에 섞이던 것, 7차-e · g).
// 순서(틀리면 화면이 비거나 검사가 깨짐 — 그래서 이 파일이 한 곳):
//   (① 주별 캘린더 부품 생성 · ② 엔진 조각 안 부품 구역(▼부품:…) 갱신은 --sync-src 몫 — rebuild는 안 함) ③ assemble --write(조각 + 블록 + 틀 Full → Screens)
//   ④ 표준 화면 다시 추가(parts-check --std --write) ⑤ 설정 · 매뉴얼 · 대시 생성기 ⑥ 표 구역 복사(table-sync) ⑦ 틀 구역 복사(frame-sync) ⑧ 앱 추가(build-app) ⑨ 보기 산출물(ignored-out → docs/range · editor · parts, 추적 안 함 — merge-in도 병합 뒤 메인 폴더에서 같은 것을 부름)
//   끝에 같음 검사(assemble · tpl-sync · form-sync · frame-sync · table-sync · 부품 생성기 gen-p* ↔ project/C-P* · 출처 검사)를 한 번 더 돌림.
//   부품 생성기(gen-p*)는 rebuild(인자 없음)가 gen-p-check --all로 돌려 project/C-P*를 채움(높이는 있던 값 유지 · 원본만 커밋하는 가지용, 261213) — 검사 설명은 tools/parts/gen-p-check.cjs 머리
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), T = (f) => path.join(__dirname, f), argv = process.argv.slice(2);
const MAN = T("std/manifest"), SC = require("./sync-core.cjs");
if (argv[0] === "--where") {
  const ids = fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
  if (!argv[1]) { console.log("매니페스트 " + ids.length + "개:\n  " + ids.join(" ")); process.exit(0); }
  if (!ids.includes(argv[1])) { console.error("없는 매니페스트: " + argv[1] + " (id 목록: node tools/rebuild.cjs --where)"); process.exit(1); }
  process.exit(cp.spawnSync(process.execPath, [T("std/build-std.cjs"), "--origin", argv[1]], { stdio: "inherit", env: Object.assign({}, process.env, { NODE_OPTIONS: ((process.env.NODE_OPTIONS || "") + " --require " + T("parts/values/inject-hook.cjs")).trim() }) }).status || 0);
}
const CHECK = argv.includes("--check"), DEPLOY = CHECK && argv.includes("--deploy"); let bad = 0;
const SHEETS = DEPLOY || !(argv.includes("--no-sheets") || process.env.HADA_SHEETS === "0");   /* 부품 시트 켬/끔(지우지 않음) — 끄면 시트 만들기 · 시트 검사만 건너뜀, 배포 검사는 늘 켬 */
/* 값 층 2단계: 자식 프로세스가 원본을 읽을 때 한 곳(inject-hook)에서 ⟦값:이름⟧ → 값. 수정 원본을 다시 쓰는 rebuild 자신에는 안 건다 */
const CENV = Object.assign({}, process.env, { NODE_OPTIONS: ((process.env.NODE_OPTIONS || "") + " --require " + T("parts/values/inject-hook.cjs")).trim() });
const run = (label, file, args, soft) => { const t0 = Date.now(), r = cp.spawnSync(process.execPath, [T(file)].concat(args || []), { cwd: ROOT, encoding: "utf8", env: CENV }), ok = r.status === 0;
  console.log((ok ? "✓ " : "✗ ") + label + " (" + ((Date.now() - t0) / 1000).toFixed(1) + "초)");
  if (ok) { let w = false; (r.stdout || "").split("\n").forEach((l) => { if (l.startsWith("△")) w = true; else if (!/^\s/.test(l)) w = false; if (w && l.trim()) console.log("    " + l); }); }   /* 통과해도 경고(△) 줄과 그 아래 들여쓴 줄은 보임(261221) */
  if (!ok) { bad++; const tail = ((r.stdout || "") + (r.stderr || "")).trim().split("\n").slice(-6).join("\n"); console.log(tail.replace(/^/gm, "    ")); if (!soft) process.exit(1); } return r; };
const runS = (label, file, args, soft) => (SHEETS ? run(label, file, args, soft) : (console.log("– " + label + " (건너뜀: 부품 시트 끔)"), null));
// ② 엔진 조각 안 부품 구역 갱신: 표지 ▼부품:<이름> 원본 <경로> · … ~ ▲부품:<이름> 사이를 원본 파일 내용으로 덮음
function coreParts(dry) {   /* dry = 쓰지 않고 다른 곳만 셈(--check, 대표 작업 261213 ①) */
  const CD = T("menus/parts/core/"); let n = 0;
  /* 부품 파일 안의 표지도 같은 방법으로 먼저 채움(원본 하나: lk-btns → title-row · head-links, 대표 작업 261213 ④). 그 뒤 코어 조각 */
  const PF = ["parts/tpl/pick-rows.html", "parts/tpl/table-grid.html", "parts/tpl/info-rows.html", "menus/parts/title-row.html", "parts/head-links.html", "parts/tpl/confirm-box.html"].map((x) => T(x)), FL = PF.concat(fs.readdirSync(CD).filter((x) => x.endsWith(".txt")).map((x) => CD + x));
  for (const F of FL) { const f = path.relative(ROOT, F);
    let s = fs.readFileSync(F, "utf8"), t = s;
    const RE = /(?:<!--|\/\*) ▼부품:(\S+) 원본 (\S+)(?: 값 (\S+))? ·[^\n]*?(?:-->|\*\/)/g; let m; const hits = [];   /* "값 <이름>" = 같은 부품을 다른 값 이름으로(pn → recPn) 붙임 */
    while ((m = RE.exec(s))) hits.push({ name: m[1], src: m[2], pre: m[3], end: m.index + m[0].length });
    for (const h of hits.reverse()) {
      const srcF = path.join(ROOT, h.src); if (!fs.existsSync(srcF)) { console.log("✗ 부품 원본 없음: " + h.src + " (" + f + ")"); bad++; process.exit(1); }
      const raw = fs.readFileSync(srcF, "utf8").replace(/\n$/, ""), body = h.pre ? raw.split("{{pn.").join("{{" + h.pre + ".") : raw, close = t.indexOf("▲부품:" + h.name + " ", h.end) >= 0 ? t.indexOf("▲부품:" + h.name + " ", h.end) : t.indexOf("▲부품:" + h.name, h.end);
      if (close < 0) { console.log("✗ 끝 표지 없음: ▲부품:" + h.name + " (" + f + ")"); bad++; process.exit(1); }
      const a = t.lastIndexOf("\n", close) + 1 === 0 ? close : (t.lastIndexOf("<!--", close) >= 0 && t.lastIndexOf("<!--", close) >= h.end ? t.lastIndexOf("<!--", close) : t.lastIndexOf("/*", close));
      const keep = SC.holes(t.slice(h.end, a)), body2 = body.replace(SC.HOLE, (all, n, b) => n in keep ? all.slice(0, all.length - b.length) + keep[n] : all);   /* ○자리 ~ ●자리 안은 조각에 있던 글을 그대로 둠(대표 261213 view-pop-slot) */
      const next = t.slice(0, h.end) + "\n" + body2 + "\n" + t.slice(a); if (next !== t) { t = next; n++; } }
    if (t !== s && !dry) fs.writeFileSync(F, t); }
  if (dry) { console.log((n ? "✗ " : "✓ ") + "엔진 조각 부품 구역 " + (n ? n + "곳이 원본과 다름(▼부품 원본 파일을 고친 뒤 사본을 안 맞춤 → node tools/rebuild.cjs --sync-src)" : "원본과 같음")); if (n) bad++; return; }
  console.log("✓ 엔진 조각 부품 구역 " + (n ? n + "곳 갱신" : "이미 같음")); }
if (argv.includes("--sync-src")) {   /* 원본 사본 구역만 맞춤 — 생성물은 안 만듦(그건 rebuild) */
  run("틀 머리 강조 변수(값 층 · values.json 강조)", "parts/values/skin-css.cjs");
  run("주별 캘린더 부품", "parts/gen-cal-week-em.cjs");
  run("고르기 줄 사본", "parts/gen-pick-rows.cjs");
  run("옵션 처음 값 생성(설정 opt-spec → 공용 OPTD)", "menus/settings/gen-optd.cjs");
  coreParts();
  { const r = cp.spawnSync(process.execPath, [T("parts/gen-pick-rows.cjs")], { cwd: ROOT, encoding: "utf8" }); console.log((r.status ? "✗ " : "✓ ") + "고르기 줄 사본(이어진 값 틀을 채운 pick-rows로 다시)"); if (r.status) bad++; } coreParts();   /* pick-rows 안 ▼부품:linked-val이 위 coreParts에서 채워지므로 사본을 한 번 더(D3). 원본을 다시 쓰는 일이라 값 풀기(inject-hook) 없이 돌림 */
  console.log("원본 사본 구역을 맞췄습니다 — git diff로 확인하고 원본 변경을 커밋하세요(그다음 node tools/rebuild.cjs).");
  process.exit(bad ? 1 : 0);
}
if (!CHECK) {
  run("엔진 조립 (조각 + 블록 + 틀 Full → Screens)", "menus/assemble.cjs", ["--write"]);
  run("표준 화면 다시 추가", "parts-check.cjs", ["--std", "--write"]);
  run("설정 생성", "gen-settings.cjs"); run("매뉴얼 생성", "menus/man/gen-manual.cjs"); run("대시 생성", "gen-dash.cjs");
  run("표 구역 복사", "table-sync.cjs"); run("틀 구역 복사", "frame-sync.cjs");
  run("앱 추가", "build-app.cjs");
  runS("부품 시트 산출물(project/C-P*) 만들기", "parts/gen-p-check.cjs", ["--all"]);   /* 원본(생성기)만 커밋하는 가지(261213): 작업 트리에 시트를 채워 같음 검사가 작업 트리 대조로 통과 */
  runS("부품 넘겨 보기", "ignored-out.cjs", ["--viewer-only"]);   /* docs/parts/ — 부품 넘겨 보기 페이지(작업 가지는 add 안 함, 배포가 병합·rebuild 뒤 추적 — --check --deploy가 커밋본과 대조), 5192 /parts/ (261213). range · editor는 build-app이 --no-viewer로 */
}
console.log(CHECK ? "— 같음 검사 —" : "— 마무리 검사 —");
coreParts(true);   /* 원본 사본이 다르면 ✗(rebuild는 원본을 안 고침 — node tools/rebuild.cjs --sync-src) */
run("틀 머리 강조 변수 같음", "parts/values/skin-css.cjs", ["--check"], true);
runS("장 본문에 세션 번호 꼴 없음", "parts/session-no-check.cjs", [], true);   /* 공개 장에 내부 번호 새는 것(2-1-65) */
if (CHECK) runS(DEPLOY ? "부품표 생성물 = 커밋본(배포)" : "부품표 생성물 = 지금 원본 결과", "parts/build-viewer.cjs", DEPLOY ? ["--dry", "--deploy"] : ["--dry"], true);   /* docs/parts 빠짐 · 낡음 — 기본은 작업 트리, --deploy는 커밋본(2-1-65) */
run("옵션 처음 값 같음", "menus/settings/gen-optd.cjs", ["--check"], true);
run("엔진 조립 같음", "menus/assemble.cjs", ["--check"], true); run("마크업 부품 같음", "tpl-sync.cjs", ["--check"], true); run("설정 폼 부품 같음", "form-sync.cjs", ["--check"], true);
run("틀 구역 같음", "frame-sync.cjs", ["--check"], true); run("표 구역 같음", "table-sync.cjs", ["--check"], true); run("뽑은 조각 같음", "extract-same-check.cjs", [], true); run("엔진 이름표", "engine-api-check.cjs", [], true); run("표준 화면 어긋남 0", "parts-check.cjs", ["--std"], true); runS("부품 생성기 ↔ 산출물 같음" + (DEPLOY ? "(git 인덱스 · 배포용)" : ""), "parts/gen-p-check.cjs", DEPLOY ? ["--index"] : [], true); runS("피드 장 = 앱 피드 부품", "parts/gen-feed-parts.cjs", CHECK ? ["--check"] : [], true); if (!CHECK) runS("부품 보기 다시 묶기(docs/parts)", "parts/build-viewer.cjs", [], true); run("조립 조각 빠짐 없음", "parts/frag-check.cjs", [], true); run("요약 칸 사본 = 명세", "parts/scrc-check.cjs", [], true);   /* 261213 x: 칸 · 아무도 안 부르는 조각 = 조용히 빠짐 */
{ const ids = fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, "")); let o = 0;
  for (const id of ids) { const r = cp.spawnSync(process.execPath, [T("std/build-std.cjs"), "--origin", id], { encoding: "utf8", env: CENV }); if (r.status) { o++; console.log("  ✗ 출처 검사 실패: " + id); } }
  console.log((o ? "✗ " : "✓ ") + "출처 검사 " + ids.length + "개 " + (o ? o + "개 실패" : "모두 통과")); bad += o; }
{ /* 이름표 샘 0(값 층 2단계): 결과 파일에 ⟦값:이름⟧이 남으면 ✗ — 한 곳(inject-hook)을 안 거친 것 */
  const leak = [], walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "node_modules") walk(f); } else if (/\.(html|js)$/.test(e.name) && !/^Full\.dc\.html$/.test(e.name) && fs.readFileSync(f, "utf8").includes("⟦값:")) leak.push(path.relative(ROOT, f)); } };
  for (const d of ["docs/app", "project"]) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));
  if (fs.existsSync(path.join(ROOT, "docs/index.html")) && fs.readFileSync(path.join(ROOT, "docs/index.html"), "utf8").includes("⟦값:")) leak.push("docs/index.html");
  console.log((leak.length ? "✗ " : "✓ ") + "이름표 샘 0" + (leak.length ? " — ⟦값:이 남은 결과 파일 " + leak.length + "개: " + leak.slice(0, 6).join(" ") : "")); bad += leak.length ? 1 : 0; }
{ /* 원본 안 풀린 흔적 0(대표 261213 검수): 원본(틀 Full · 메뉴 · 부품 · 입구)에 'var(--강조…, #hex)' 글자가 있으면 ⟦값:강조⟧가 풀려 박힌 것 → ✗. 틀 Full은 이름표가 하나도 없어도 ✗(풀려 쓴 것) */
  const SRC = ["project/Full.dc.html", "tools/menus", "tools/parts/tpl", "tools/std", "tools/app", "tools/build-app.cjs", "tools/parts"], TR = /var\(--강조[^)]*,\s*#[0-9A-Fa-f]{6}\)/, hit = [], seen = new Set();
  const scan = (f) => { if (seen.has(f)) return; seen.add(f); if (/drafts|values[\\/]|README|gen-[^\\/]*\.cjs$|\.dc\.html$/.test(f) && !/Full\.dc\.html$/.test(f)) return; if (TR.test(fs.readFileSync(f, "utf8"))) hit.push(path.relative(ROOT, f)); };
  const walk2 = (d) => { const st = fs.statSync(d); if (st.isFile()) return scan(d); for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "node_modules") walk2(f); } else if (/\.(js|cjs|html|txt)$/.test(e.name)) scan(f); } };
  for (const d of SRC) if (fs.existsSync(path.join(ROOT, d))) walk2(path.join(ROOT, d));
  const full = path.join(ROOT, "project/Full.dc.html"); if (fs.existsSync(full) && !fs.readFileSync(full, "utf8").includes("⟦값:")) hit.push("project/Full.dc.html(이름표 0개)");
  console.log((hit.length ? "✗ " : "✓ ") + "원본 풀린 흔적 0" + (hit.length ? " — " + hit.length + "개: " + hit.slice(0, 6).join(" ") : "")); bad += hit.length ? 1 : 0; }
run("메서드 겹침 0", "dup-methods-check.cjs", [], true);
run("받침 계산 사본 0", "josa-copy-check.cjs", [], true); run("숫자 간격 늘지 않음", "spacing-check.cjs", [], true); run("값 연결 시험(강조 한 곳 · 간격)", "value-link-check.cjs", [], true); run("날 값 늘지 않음", "value-check.cjs", [], true);
run("업무 규칙 선언 맞음", "rules-check.cjs", [], true);
run("학생 상태 판정 = 서버 식", "stu-state-check.cjs", [], true);   /* val-lib [학생상태] 사례표 + 판정 사본 0(261213) */   /* 조사 원본 = core josa(261213) */   /* 조립 화면 같은 이름 메서드(261213) */
console.log(bad ? "✗ 문제 " + bad + "건" : "✓ 모두 맞음");
process.exitCode = bad ? 1 : 0;
