// node tools/parts/values/hex-to-name.cjs [--dry] [--list] [--left] [--show <색,…|rgb>] [--only <묶음,…>] [--with <묶음,…>] [--without <묶음,…>]
//   화면 원본에 남은 날 값을 값 이름표 ⟦값:이름⟧로 바꾼다(대표 261221 '색 값 정리도 같이'). 다시 돌려도 같은 결과(이미 바뀐 곳은 날 값이 없으므로 0곳).
//   본체 = 이 도구 + 대응표 hex-to-name.json(날 값 → 이름, 묶음마다 켬 · 끔). 다른 가지를 합친 뒤 다시 돌리면 새로 들어온 날 값도 같은 규칙으로 바뀐다.
//     기본(인자 없음)  — 대응표에서 켠 묶음을 파일에 씀. 그 뒤 node tools/rebuild.cjs --sync-src --no-sheets → node tools/rebuild.cjs
//     --dry            — 바뀔 곳 수만(파일 안 씀)          --list — 파일별 수도 같이
//     --left           — 대응이 없거나 꺼져 있어 남는 날 색 목록(색 · 곳 수 · 파일)
//     --show E3E1DC,…  — 그 색이 바뀔 자리를 한 줄씩(파일:줄 · 앞뒤 글 · 들어갈 이름표). rgb = rgb()/rgba() 전부. 쓰지 않음
//     --only a,b       — 그 묶음만 / --with a — 꺼 둔 묶음을 더 켬 / --without a — 켠 묶음을 뺌
//   묶음 두 가지:
//     색 묶음('색') — 날 hex(#RRGGBB · #RGB) · rgb()/rgba() 한 덩이 → 이름. CSS 선언 자리(color:… · background:… 처럼 '속성:' 바로 뒤)는 ⟦값:이름⟧, 그 밖(JS 글자 값 · svg 속성 · var() 기본값)은 ⟦값:이름|글자⟧
//       — 강조 계열 이름은 ⟦값:이름⟧이 var(--강조…, 기본값)로 풀리므로 CSS 선언이 아닌 자리는 hex 그대로 풀리는 |글자 꼴이어야 함(inject-hook.cjs).
//     글 묶음('규칙') — 색 묶음을 지난 글에서 정규식으로 찾아 표의 이름으로(굵기 · 모서리 · 글자꼴 짝 · 선 · 그림자). 표에 없는 값은 그대로.
//   바꾸지 않는 자리(--dry가 수를 알림):
//     주석(/* */ · <!-- --> · // 줄 끝) · 틀 머리 강조 변수 구역(▼값:강조 ~ ▲값:강조, skin-css가 씀) · 대응표 '건너뛸 줄'(팔레트 원본 정의 등)
//     팔레트 이름(옵션- · 고르기- · 아바타-)에 맞는 색이 글자 값 자리에 있을 때(= 데이터)
//     '같은값' 묶음에서 적힌 꼴이 이름 값과 다른 것(#fff · 소문자 · rgba(…,.16))이 CSS 선언 밖에 있을 때 — 풀린 글자가 달라져(#fff → #FFFFFF) 글자 비교가 있을 수 있음. CSS 선언 자리는 그려지는 색이 같으므로 바꿈
//   대상 파일 = value-check와 같은 원본 목록에서 대응표 '뺌'(검사 도구 · 인쇄 후순위)을 뺀 것. 생성물(docs/ · project/*.dc.html 중 Full 말고) · drafts · fixtures · 부품 카드 사본은 처음부터 목록에 없음.
//   같음 확인: '같은값' 묶음은 쓰기 전에 (옛 글, 새 글) 짝을 모두 inject-hook으로 풀어 견준다 — 풀린 글이 다르면(값 표가 바뀌었거나 대응표가 틀림) ✗로 알리고 아무 파일도 안 씀.
//     색 = 강조 var(--강조…, 값) 감싸기 · hex 대소문자 · 3자리 · rgba 숫자 꼴만 빼고 같아야 함 / 글 묶음 = 한 글자도 안 달라야 함.
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
const ROOT = path.join(__dirname, "../../.."), CONF = JSON.parse(fs.readFileSync(path.join(__dirname, "hex-to-name.json"), "utf8")), V = JSON.parse(fs.readFileSync(path.join(__dirname, "values.json"), "utf8"));
const A = process.argv.slice(2), has = (k) => A.includes(k), arg = (k) => { const i = A.indexOf(k); return i >= 0 && A[i + 1] ? A[i + 1].split(",") : null; };
const SHOW = (arg("--show") || []).map((h) => h.replace("#", "").toUpperCase()), DRY = has("--dry") || has("--left") || SHOW.length > 0, LIST = has("--list"), LEFT = has("--left"), ONLY = arg("--only"), WITH = arg("--with") || [], WITHOUT = arg("--without") || [];
const isRgb = (k) => /^rgba?\(/.test(k);
const normRgb = (h) => h.replace(/\s+/g, "").replace(/(^|[,(])\./g, "$10.").replace(/(\.\d*?)0+(?=[,)])/g, "$1").replace(/\.(?=[,)])/g, "");   /* 빈칸 · 앞 0 · 끝 0을 뗀 꼴(.16 = 0.16 = 0.160) */
const norm = (h) => { if (isRgb(h)) return normRgb(h); h = h.toUpperCase(); return h.length === 3 ? h.replace(/./g, "$&$&") : h; };
const RAWV = {}; for (const [n, v] of Object.entries(V.투명 || {})) if (n[0] !== "_" && typeof v === "string" && /^rgba?\([^()]*\)$/.test(v)) RAWV[n] = v;   /* 투명 묶음 = rgba 글자 */
const NAMES = Object.keys(CONF.묶음).filter((x) => x[0] !== "_");
for (const g of (ONLY || []).concat(WITH, WITHOUT)) if (!NAMES.includes(g)) { console.log("✗ 그런 묶음 없음: " + g + " (있는 묶음: " + NAMES.join(" · ") + ")"); process.exit(2); }
const GROUPS = NAMES.map((g) => [g, CONF.묶음[g]]).filter(([g, d]) => (ONLY ? ONLY.includes(g) : (d.켬 || WITH.includes(g)) && !WITHOUT.includes(g)));
const wrong = [], MAPS = [], RULES = [];
for (const [g, d] of GROUPS) {
  if (d.색) { const m = {}; for (const [h, n] of Object.entries(d.색)) { if (h !== norm(h)) wrong.push(g + " · " + h + " (열쇠는 대문자 6자리 · rgba는 빈칸 없이 0.16 꼴로)"); else m[h] = n; } MAPS.push({ g, m, same: !!d.같은값 }); }
  for (const r of d.규칙 || []) RULES.push({ g, same: !!d.같은값, re: new RegExp(r.찾기, "gm"), key: r.열쇠, tab: r.표, put: r.넣기 });
}
const PAL = new RegExp(CONF["팔레트 이름"]), SKIPF = CONF.대상.뺌.map(([re, why]) => [new RegExp(re), why]), SKIPL = CONF["건너뛸 줄"].map(([f, l, why]) => [new RegExp(f), new RegExp(l), why]);
const files = cp.execSync("git -c core.quotepath=off ls-files tools project/Full.dc.html", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean)
  .filter((f) => /\.(js|cjs|html|txt|css)$/.test(f) && !/(drafts|fixtures)\//.test(f) && !/^tools\/(editor|range)\//.test(f) && !/^tools\/parts\/(values\/|p\d|preal\/|fixtures|view-sheets\/frag\/)/.test(f) && !/^tools\/(value-check|spacing-check|value-name-tag)\.cjs$/.test(f));   /* value-check와 같은 목록 */
const HEX = /(?<![&\w#-])#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b(?![-\w])|rgba?\([^()⟦⟧]*\)/g;   /* 날 hex(value-check와 같은 꼴) 또는 rgb()/rgba() 한 덩이 */
const DECL = /(?:^|[;"'`\s{(>])-{0,2}[a-z][a-z-]*\s*:\s*[^;:"'`{}<>=]*$/, INVAR = /var\(\s*--[^()]*$/, TOK = /⟦값:[^⟦⟧]*⟧/g;
// 바꾸지 않는 구간 [시작, 끝) — 주석 · 강조 변수 구역
const ranges = (s) => { const R = [], add = (re, why) => { for (const m of s.matchAll(re)) R.push([m.index, m.index + m[0].length, why]); };
  add(/\/\*[\s\S]*?\*\//g, "주석"); add(/<!--[\s\S]*?-->/g, "주석"); add(/▼값:강조[\s\S]*?▲값:강조/g, "강조 변수 구역");
  let o = 0; for (const l of s.split("\n")) { const re = /(?:^|\s)\/\/(?=[\s가-힣A-Za-z(\[▼▲①-⑳]|$)/g; let m;   /* // 줄 끝 주석: 앞이 줄 처음 · 빈칸이고, 그 앞 글의 따옴표가 짝이 맞을 때만 */
      while ((m = re.exec(l))) { const pre = l.slice(0, m.index).replace(/\\./g, ""); if ([/'/g, /"/g, /`/g].every((q) => (pre.match(q) || []).length % 2 === 0)) { R.push([o + m.index, o + l.length, "주석"]); break; } }
      o += l.length + 1; }
  return R; };
const stat = { by: {}, files: {}, skip: {}, left: {}, rgbLeft: 0 }, pairs = new Map(), outs = []; let total = 0;
const bump = (o, k, n) => { o[k] = (o[k] || 0) + (n || 1); };
const pair = (from, to, strict, g) => { if (!pairs.has(from + "\u0000" + to)) pairs.set(from + "\u0000" + to, { from, to, strict, g }); };
for (const f of files) {
  const out = SKIPF.find(([re]) => re.test(f)), s = fs.readFileSync(path.join(ROOT, f), "utf8");
  if (out) { const n = (s.match(HEX) || []).length; if (n) bump(stat.skip, "뺀 파일 — " + out[1], n); continue; }
  const R = ranges(s), SL = SKIPL.filter(([fr]) => fr.test(f)); let fc = 0;
  let t = s.replace(HEX, (all, h, at) => { h = h || all;   /* ① 색 */
    const r = R.find((x) => at >= x[0] && at < x[1]); if (r) { bump(stat.skip, r[2]); return all; }
    const k0 = norm(h), hit = MAPS.find((x) => k0 in x.m); if (!hit) { if (isRgb(h)) stat.rgbLeft++; else (stat.left[k0] = stat.left[k0] || {})[f] = ((stat.left[k0] || {})[f] || 0) + 1; return all; }
    const ls = s.lastIndexOf("\n", at) + 1, le = s.indexOf("\n", at), line = s.slice(ls, le < 0 ? s.length : le), sl = SL.find(([, lr]) => lr.test(line)); if (sl) { bump(stat.skip, "건너뛸 줄 — " + sl[2]); return all; }
    const pre = s.slice(Math.max(ls, at - 400), at).replace(TOK, "T"), decl = DECL.test(pre), name = hit.m[k0];
    if (!decl && PAL.test(name)) { bump(stat.skip, "팔레트 색이 글자 값 자리(데이터)"); return all; }
    if (!decl && hit.same && (isRgb(h) ? all !== RAWV[name] : h !== k0)) { bump(stat.skip, "글자가 달라지는 꼴이 CSS 선언 밖"); return all; }
    const tok = "⟦값:" + name + (decl && !INVAR.test(pre) ? "" : "|글자") + "⟧";
    if (SHOW.includes(k0) || (SHOW.includes("RGB") && isRgb(h))) console.log("  " + f + ":" + s.slice(0, at).split("\n").length + "  …" + s.slice(Math.max(ls, at - 60), at) + "【" + all + " → " + tok + "】" + s.slice(at + all.length, Math.min(le < 0 ? s.length : le, at + all.length + 30)));
    if (hit.same) pair(all, tok, false, hit.g);
    fc++; bump(stat.by, hit.g); return tok; });
  for (const ru of RULES) { const R2 = ranges(t);   /* ② 글 규칙 — 앞 단계가 바꾼 글 위에서 */
    t = t.replace(ru.re, (...a) => { const all = a[0], at = a[a.length - 2], cap = a.slice(1, a.length - 2);
      if (R2.find((x) => at >= x[0] && at < x[1])) { bump(stat.skip, "주석"); return all; }
      const name = ru.tab[ru.key.replace(/\$(\d)/g, (m, i) => cap[i - 1] || "")]; if (!name) return all;
      const to = ru.put.replace("{이름}", name); if (ru.same) pair(all, to, true, ru.g);
      fc++; bump(stat.by, ru.g); return to; }); }
  if (fc) { total += fc; stat.files[f] = fc; outs.push([f, t]); }
}
// 같음 확인 — 이름표를 inject-hook으로 풀어 옛 글과 견줌
const loose = (x) => normRgbAll(x.replace(/var\(--강조(?:-[가-힣]+)?, (#[0-9A-Fa-f]{6})\)/g, "$1").replace(/(?<![&\w#-])#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b(?![-\w])/g, (m, h) => "#" + norm(h)));
function normRgbAll(x) { return x.replace(/rgba?\([^()]*\)/g, normRgb); }
if (pairs.size) {
  const P = [...pairs.values()], tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "hada-h2n-")), "p.json");
  fs.writeFileSync(tmp, JSON.stringify(P.map((p) => [p.from, p.to])));
  const r = cp.spawnSync(process.execPath, ["-r", path.join(__dirname, "inject-hook.cjs"), "-e", "process.stdout.write(require('fs').readFileSync(process.argv[1],'utf8'))", tmp], { encoding: "utf8", maxBuffer: 1 << 28, env: Object.assign({}, process.env, { NODE_OPTIONS: "" }) });
  fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
  if (r.status !== 0) { console.log("✗ 이름표 풀기 실패: " + (r.stderr || "").slice(0, 300)); process.exit(1); }
  JSON.parse(r.stdout).forEach(([a, b], i) => { const p = P[i]; if (p.strict ? a !== b : loose(a) !== loose(b)) wrong.push(p.g + " · " + p.from + " → " + p.to + " (풀면 " + b + " — 같은 값이 아님)"); });
}
const kv = (o) => Object.entries(o).map(([k, n]) => k + " " + n).join(" · ") || "없음";
if (wrong.length) { console.log("✗ 대응표가 값 표와 어긋남 — 아무 파일도 안 씀:"); wrong.slice(0, 20).forEach((w) => console.log("    " + w)); process.exit(1); }
if (!DRY) for (const [f, t] of outs) fs.writeFileSync(path.join(ROOT, f), t);
console.log((DRY ? "바뀔 곳(쓰지 않음) " : "바꿈 ") + total + "곳 · " + Object.keys(stat.files).length + "개 파일 — 묶음: " + kv(stat.by) + (pairs.size ? " · 같음 확인 " + pairs.size + "짝 통과" : ""));
console.log("  안 바꾼 자리: " + kv(stat.skip));
const leftN = Object.values(stat.left).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y, 0), 0);
console.log("  남는 날 색(대응 없음 · 꺼 둔 묶음): hex " + leftN + "곳 · " + Object.keys(stat.left).length + "가지" + (LEFT ? "" : " → --left") + " · rgb()/rgba() " + stat.rgbLeft + "곳");
if (LIST) Object.entries(stat.files).sort((a, b) => b[1] - a[1]).forEach(([f, c]) => console.log("  " + String(c).padStart(4) + " " + f));
if (LEFT) Object.entries(stat.left).map(([h, o]) => [h, Object.values(o).reduce((x, y) => x + y, 0), o]).sort((a, b) => b[1] - a[1]).forEach(([h, n, o]) => console.log("  " + h + " " + String(n).padStart(4) + "  " + Object.entries(o).map(([f, c]) => f.replace(/^tools\//, "") + ":" + c).join(" ")));
