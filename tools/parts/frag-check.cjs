// node tools/parts/frag-check.cjs — 조립 조각이 조용히 빠지지 않게(261213 대표 작업: library x: subj-pick.cjs가 한 번도 안 들어갔던 일)
//   조각을 붙이는 원본은 하나: 매니페스트 tools/std/manifest/<id>.json 의 extras · inj · render · methods, 그리고 core/options.json domains.
//   ① 메뉴 명세(menus/<메뉴>/index.cjs specs)에 x: 칸 금지 — 옛 생성기(gen-db, 261210 은퇴)만 읽던 칸이라 적어도 아무도 안 읽음
//   ② tools 안 .js 조각 중 어디서도 경로로 부르지 않는 파일 = 실패(고쳐도 화면에 안 들어감). 부르는 곳 = 조립 선언 json(매니페스트 · options · *.variants · std-gens) · .cjs 코드(주석 줄 · x: 칸 · 자기 파일 빼고)
//      예외: seed*.js(menus/seed.cjs가 폴더를 훑어 모음) · range/ · editor/(보기 산출물이 통째 복사) · parts/core/(read-core) · 아래 KNOWN
const fs = require("fs"), path = require("path"), T = path.join(__dirname, ".."), rel = (f) => path.relative(T, f).replace(/\\/g, "/");
// 알려진 안 붙은 조각: 경로 → 까닭 · 맡은 곳. 정리되면 지울 것(붙으면 '지워도 됨'으로 알림)
const KNOWN = {
  "parts/clip-lib.js": "새 공용 부품 말줄임(261214, 가지 new-parts-4) — 모듈 2-04 작업이 끼울 때까지 · 맡은 곳: 모듈 세션 · 지킴이(공용 부품 페이지)",
  "parts/more-chip-lib.js": "새 공용 부품 +n 접기(261214, new-parts-4) — 모듈 2-05 작업이 끼울 때까지",
  "parts/win-rows-lib.js": "새 공용 부품 나눠 그리기(261214, new-parts-4) — 모듈 2-05 · 5-04 작업이 끼울 때까지",
  "parts/pop-shell-lib.js": "새 공용 부품 팝오버 껍데기(261214, new-parts-4) — 모듈 4-01 작업이 끼울 때까지",
};   /* 261213 비어 있음 — srv-staff.js는 직원 a90a0aa5b에서 지움 */
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (/^(node_modules|\.)/.test(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]);
const all = walk(T), bad = [];
// ①
for (const dir of fs.readdirSync(path.join(T, "menus"), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_"))) {
  const ix = path.join(T, "menus", dir.name, "index.cjs"); if (!fs.existsSync(ix)) continue;
  const M = require(ix);
  for (const sp of [].concat(M.specs || [])) if (sp && sp.x) bad.push("✗ menus/" + dir.name + "/index.cjs " + sp.id + ": x: " + JSON.stringify(sp.x) + " — 이 칸은 아무도 안 읽음. 붙일 조각은 매니페스트 tools/std/manifest/*.json extras(표 페이지) 또는 core/options.json domains(카드 · 이름 붙은 묶음)에");
}
// ②
const isDecl = (r) => /^std\/manifest\/[^/]+\.json$/.test(r) || r === "menus/parts/core/options.json" || /\.variants\.json$/.test(r) || r === "parts/std-gens.json";   // 조립 선언 json만(예외 목록 *-ok.json · spec-keys 등은 부르는 곳 아님)
const src = all.filter((f) => f !== __filename && (/\.cjs$/.test(f) || /\.json$/.test(f) && isDecl(rel(f)))).map((f) => [rel(f), fs.readFileSync(f, "utf8").replace(/\bx:\s*\[[^\]]*\]/g, "").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n")]);   // 주석 줄은 부르는 곳 아님
const frags = all.filter((f) => /\.js$/.test(f) || /[\\/]menus[\\/](?!parts[\\/])[^\\/]+[\\/](?!index\.cjs$)[^\\/]+\.cjs$/.test(f))   // .js 조각 + 메뉴 폴더 .cjs 조각(주입 · 값 — index.cjs 빼고)
 .map(rel).filter((r) => !/(^|\/)seed[^/]*\.js$/.test(r) && !/^(range|editor|menus\/parts\/core)\//.test(r));
let known = 0;
for (const r of frags) {
  const b = path.basename(r), hit = src.some(([g, t]) => g !== r && (t.includes(r) || t.includes('"' + b + '"') || t.includes("'" + b + "'") || t.includes("/" + b + '"') || t.includes("/" + b + "'")));   // 자기 파일 글은 빼고
  if (KNOWN[r]) { if (hit) bad.push("✗ " + r + ": KNOWN에 있는데 이제 붙음 — KNOWN 줄 지울 것"); else known++; continue; }
  if (!hit) bad.push("✗ " + r + ": 어디서도 안 부르는 조각 — 매니페스트 extras / options.json domains에 넣거나, 안 쓰면 휴지통");
}
bad.forEach((x) => console.log(x));
console.log("조각 검사: 조각 " + frags.length + "개 · 알려진 안 붙음 " + known + " · 어긋남 " + bad.length);
process.exit(bad.length ? 1 : 0);
