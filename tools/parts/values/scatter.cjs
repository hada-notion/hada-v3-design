// 흩어진 색 값 분석 (값 층 2단계 · 대표 261213 "해당 부분이 부품이 아니어서 색이 흩어진 걸 수도") — 목록만 만듦, 원본은 안 고침
//   node tools/parts/values/scatter.cjs      → scatter.json(자리 전부) · scatter.md(사람이 읽는 묶음)
// 흩어진 값 = decide.txt '가까운 기둥 없음' + ΔE ≥ 5로 '쓸' 처리된 색 후보(투명도 꼴 포함, 기둥 · 버림 값 제외)
// 자리마다: 파일 · 줄 · 화면(매니페스트 extras에 든 화면, 엔진 조각이면 '엔진 전 화면') · 그리는 것 한 줄 · 분류
//   (가) 이미 있는 부품과 같은 꼴을 손으로 그린 자리 → 부품 호출로 바꿀 곳(어느 부품) — 판정 = 그 자리 CSS 꼴(색 뺀 것)이 부품 원본(tpl · *-lib · tools/parts/*.html)에 있음(추정, 사람이 확인)
//   (나) 같은 꼴이 2곳 이상 되풀이되는데 부품에 없음 → 새 부품 후보(이름 · 쓰는 곳 수)
//   (다) 한 곳뿐 · 시트 · 그림 · 보고서 → 그대로
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../.."), { survey, areaOf } = require("./survey.cjs"), V = require("./values.json");
const D = fs.readFileSync(path.join(__dirname, "decide.txt"), "utf8").split("\n");
// 1) 흩어진 값 모으기
const sc = new Set(); let sec = "";
for (const l of D) { const h = l.match(/^## (\S+)/); if (h) { sec = h[1]; continue; } if (sec !== "색") continue;
  let m = l.match(/^    (#[0-9A-F]{6}(?:\/[\d.]+)?)\s+\(\d+곳[^)]*\)\s*쓸$/); if (m) sc.add(m[1]); }
// 2) 자리 찾기(survey와 같은 규칙으로 값을 읽음)
const all = cp.execSync("git ls-files", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean).filter((f) => /\.(js|cjs|html|css|txt)$/.test(f) && !/^docs\/(app|parts|range|editor)\/|^docs\/index\.html$/.test(f));
const SHEETS = (() => { try { const c = require(ROOT + "/project/canvas.json"); return Object.keys(c.boards).filter((k) => c.boards[k].page === "common-parts"); } catch (e) { return []; } })();
const ZONE = /(?:<!--|\/\*) ▼부품:(\S+) 원본[\s\S]*?(?:<!--|\/\*) ▲부품:\1 ?(?:-->|\*\/)/g;
const COL = /(^|[^&\w])(#[0-9A-Fa-f]{6})(?![0-9A-Za-z_-])|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/g;
const norm = (m) => m[2] ? m[2].toUpperCase() : (() => { const h = "#" + [m[3], m[4], m[5]].map((x) => (+x).toString(16).padStart(2, "0")).join("").toUpperCase(); return m[6] == null || +m[6] === 1 ? h : h + "/" + +m[6]; })();
const sig = (line, idx) => { const a = Math.max(line.lastIndexOf("{", idx), line.lastIndexOf('"', idx), line.lastIndexOf("'", idx), line.lastIndexOf("`", idx), line.lastIndexOf(">", idx)), bs = [line.indexOf("}", idx), line.indexOf('"', idx), line.indexOf("'", idx), line.indexOf("`", idx), line.indexOf("<", idx)].filter((x) => x >= 0), b = bs.length ? Math.min(...bs) : line.length;
  return line.slice(a + 1, b).replace(new RegExp(COL.source, "g"), "C").replace(/\s+/g, "").replace(/⟦값:[^⟧]+⟧/g, "C"); };
const isPartSrc = (f) => /^tools\/parts\/(tpl\/|[^/]+\.html$|[^/]+-lib\.js$|md-blocks\.js|form-methods\.js|read-methods\.js)|^tools\/menus\/parts\/(opt-lib|val-lib|field-lib)\.js$|^tools\/parts\/color-pick-lib\.js$/.test(f) && !/viewer-tpl|build-viewer/.test(f);
const partSig = {}, sites = [];
for (const f of all) { let s = fs.readFileSync(path.join(ROOT, f), "utf8"); const lines = s.replace(ZONE, (m) => m.replace(/[^\n]/g, " ")).split("\n"), area = SHEETS.includes(f.replace(/^project\//, "")) ? "시트" : areaOf(f) || (/^tools\/parts\/(values|drafts)\//.test(f) ? null : "기타"); if (!area) continue;
  if (/^project\/(?!Full)/.test(f) && area !== "시트") continue;
  lines.forEach((line, i) => { COL.lastIndex = 0; let m; while ((m = COL.exec(line))) { const v = norm(m), g = sig(line, m.index + (m[1] ? m[1].length : 0)); if (isPartSrc(f)) { (partSig[g] = partSig[g] || new Set()).add(f); }
      if (sc.has(v)) sites.push({ 값: v, 파일: f, 줄: i + 1, 영역: area, 꼴: g, 글: line.trim().slice(0, 150) }); } }); }
// 3) 화면 · 그리는 것
const MAN = path.join(ROOT, "tools/std/manifest"), man = fs.readdirSync(MAN).filter((x) => x.endsWith(".json")).map((x) => [x.replace(/\.json$/, ""), fs.readFileSync(path.join(MAN, x), "utf8")]);
const screens = (f) => { if (/^tools\/menus\/parts\/core\//.test(f)) return "엔진 전 화면(core)"; if (/^project\/Full/.test(f)) return "틀(모든 화면)"; if (isPartSrc(f)) return "부품 원본"; const rel = f.replace(/^tools\//, ""), L = man.filter(([, t]) => t.includes('"' + rel + '"')).map(([n]) => n); return L.length ? L.slice(0, 5).join(",") + (L.length > 5 ? " 외 " + (L.length - 5) : "") : (/^tools\/menus\/([^/]+)\//.test(f) ? "메뉴 " + f.split("/")[2] : area(f)); };
const area = (f) => areaOf(f) || "기타";
const draws = (x) => { const t = x.글.replace(/<[^>]+>/g, " ").replace(/\{\{[^}]*\}\}/g, " "), k = t.match(/[가-힣][가-힣 ·\d%]{1,24}/g), c = x.글.match(/(?:class|id)="([^"{]{2,24})"/), cm = x.글.match(/\/\/\s*(.{3,40})|\/\*\s*(.{3,40}?)\s*\*\//);
  return (cm ? (cm[1] || cm[2]) : k ? k[0].trim() : c ? c[1] : x.꼴.slice(0, 40)).trim(); };
const byShape = {}; for (const x of sites) (byShape[x.꼴] = byShape[x.꼴] || []).push(x);
for (const x of sites) { x.화면 = screens(x.파일); x.그림 = draws(x); const same = partSig[x.꼴], isPart = isPartSrc(x.파일), rep = byShape[x.꼴].filter((y) => y.파일 !== x.파일 || y.줄 !== x.줄);
  if (x.영역 === "시트" || /^docs\/report|^tools\/parts\/(values|drafts)/.test(x.파일)) { x.분류 = "다"; x.사유 = "시트 · 그림 · 보고서"; }
  else if (isPart) { x.분류 = "다"; x.사유 = "부품 안의 값 — 쓸 값으로 남김(값 이름 받을지는 다음 단계)"; }
  else if (x.꼴.length >= 18 && same && ![...same].every((f) => f === x.파일)) { x.분류 = "가"; x.부품 = [...same].filter((f) => f !== x.파일).slice(0, 3).join(" · "); }
  else if (x.꼴.length >= 18 && rep.length >= 1) { x.분류 = "나"; x.묶음곳수 = byShape[x.꼴].length; }
  else { x.분류 = "다"; x.사유 = x.꼴.length < 18 ? "한 줄 꼴이 짧아 비교 불가(한 곳 색)" : "한 곳뿐"; } }
// 3b) 보충 규칙(꼴 비교가 못 잡는 것): 옵션 10색(엔진 OPTPAL0, 서버 고정) 값을 손으로 다시 쓴 자리 = (가) · 값이 2개 이상 파일에 되풀이 = (나) 후보(그림 글로 이름)
{ const OP = new Set(), src = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/04-js.txt"), "utf8"), m = src.match(/OPTPAL0\(\) \{ return (\[\[[\s\S]*?\]\]); \}/);
  if (m) for (const r of eval(m[1])) for (const k of [2, 3, 5]) if (/^#[0-9A-Fa-f]{6}$/.test(r[k])) OP.add(r[k].toUpperCase());
  const files = {}; for (const x of sites) (files[x.값] = files[x.값] || new Set()).add(x.파일);
  for (const x of sites) { if (x.분류 !== "다" || /시트|보고서|부품 안의/.test(x.사유 || "")) continue;
    if (OP.has(x.값) && !(/core\/04-js\.txt$/.test(x.파일) && x.그림.length <= 4 || /^[가-힣]{2}$/.test(x.그림) && /core\/04-js/.test(x.파일))) { x.분류 = "가"; x.부품 = "옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호"; delete x.사유; }
    else if (OP.has(x.값)) { x.사유 = "옵션 10색 정의 자리(서버 고정 값 — 원본)"; }
    else if (files[x.값].size >= 2 && !/^tools\/(mobile|rec-store|gen-dash|build-app)|server-check|Full\.dc/.test(x.파일)) { x.분류 = "나"; x.묶음곳수 = files[x.값].size; delete x.사유; x.꼴 = "값 " + x.값 + " 되풀이"; } } }
// 4) 묶기
const grp = (cls) => { const M = {}; for (const x of sites.filter((s) => s.분류 === cls)) { const k = cls === "가" ? x.파일 + " → " + x.부품 : x.꼴; const o = (M[k] = M[k] || { 곳: 0, 파일: {}, 화면: new Set(), 값: new Set(), 예: x.그림, 부품: x.부품 }); o.곳++; o.파일[x.파일] = (o.파일[x.파일] || 0) + 1; o.화면.add(x.화면); o.값.add(x.값); } return M; };
const G = { 가: grp("가"), 나: grp("나") }, cnt = (c) => sites.filter((s) => s.분류 === c).length, byFile = (c) => { const M = {}; for (const x of sites.filter((s) => s.분류 === c)) { const k = x.파일; M[k] = (M[k] || 0) + 1; } return Object.entries(M).sort((a, b) => b[1] - a[1]); };
const j = { _설명: "scatter.cjs가 만듦 — 손으로 고치지 말 것. 흩어진 색 값(가까운 기둥 없음 · ΔE ≥ 5로 쓸) 자리 목록. 분류는 CSS 꼴(색 뺀 것) 비교로 추정 — 사람이 확인", 흩어진값: sc.size, 자리: sites.length, 분류별: { 가: cnt("가"), 나: cnt("나"), 다: cnt("다") }, 파일별: { 가: byFile("가"), 나: byFile("나") }, 가: Object.fromEntries(Object.entries(G.가).map(([k, o]) => [k, Object.assign(o, { 화면: [...o.화면], 값: [...o.값] })])), 나: Object.fromEntries(Object.entries(G.나).map(([k, o]) => [k, Object.assign(o, { 화면: [...o.화면].slice(0, 8), 값: [...o.값] })])), 자리목록: sites.map((x) => ({ 값: x.값, 파일: x.파일, 줄: x.줄, 화면: x.화면, 그림: x.그림, 분류: x.분류, 부품: x.부품, 묶음곳수: x.묶음곳수, 사유: x.사유 })) };
fs.writeFileSync(path.join(__dirname, "scatter.json"), JSON.stringify(j, null, 1) + "\n");
const ar = (f) => (areaOf(f) || "기타") + (/^tools\/menus\/([^/]+)\//.test(f) && !/parts/.test(f) ? "/" + f.split("/")[2] : /core\//.test(f) ? "(core)" : "");
const L = ["# 흩어진 색 값 — 자리 분석 (scatter.cjs가 만듦, 목록만 · 원본은 안 고침)", "", "흩어진 값 " + sc.size + "개(가까운 기둥 없음 · ΔE ≥ 5) · 자리 " + sites.length + "곳 → (가) 부품 호출로 바꿀 곳 " + cnt("가") + " · (나) 새 부품 후보 " + cnt("나") + " · (다) 그대로 " + cnt("다"), "분류는 CSS 꼴(색을 뺀 것) 비교로 추정 — 사람이 확인. 자리 전부는 scatter.json.", ""];
L.push("## (가) 이미 있는 부품과 같은 꼴을 손으로 그린 자리 — 부품 호출로 바꿀 곳", "", "| 파일(영역) | 곳 | 부품(같은 꼴이 있는 곳) | 그리는 것 예 | 화면 |", "|---|---|---|---|---|");
for (const [k, o] of Object.entries(G.가).sort((a, b) => b[1].곳 - a[1].곳)) L.push("| " + k.split(" → ")[0] + " (" + ar(k.split(" → ")[0]) + ") | " + o.곳 + " | " + (o.부품 || "") + " | " + o.예 + " | " + [...o.화면].slice(0, 3).join(",") + " |");
L.push("", "## (나) 2곳 이상 되풀이되는데 부품이 없음 — 새 부품 후보(CSS 꼴로 묶음)", "", "| 곳 | 파일(곳) | 그리는 것 예 | 꼴(색 뺌) |", "|---|---|---|---|");
for (const [k, o] of Object.entries(G.나).sort((a, b) => b[1].곳 - a[1].곳).slice(0, 60)) L.push("| " + o.곳 + " | " + Object.entries(o.파일).map(([f, n]) => f.replace(/^tools\//, "") + (n > 1 ? "×" + n : "")).slice(0, 4).join(", ") + " | " + o.예 + " | `" + k.slice(0, 70).replace(/\|/g, "/") + "` |");
const dist = (c) => { const M = {}; for (const [f, n] of byFile(c)) { const a = ar(f); M[a] = (M[a] || 0) + n; } return Object.entries(M).sort((a, b) => b[1] - a[1]).map(([a, n]) => a + " " + n).join(" · "); };
L.push("", "## 영역별 곳 수", "", "- (가) " + dist("가"), "- (나) " + dist("나"), "- (다) " + cnt("다") + "곳(시트 · 부품 안 값 · 한 곳뿐)");
fs.writeFileSync(path.join(__dirname, "scatter.md"), L.join("\n") + "\n");
console.log("흩어진 값 " + sc.size + " · 자리 " + sites.length + " · 가 " + cnt("가") + " · 나 " + cnt("나") + " · 다 " + cnt("다")); console.log("가: " + dist("가")); console.log("나: " + dist("나"));
