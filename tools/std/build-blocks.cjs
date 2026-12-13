// 블록표 생성기(대표 261213 구조 작업) — 메뉴 → 화면 → 보기 → 부품 연결표를 코드에서 읽어 docs/blocks/index.html 한 장으로 만든다. 읽기 전용(다른 파일은 안 고침).
//   node tools/std/build-blocks.cjs           만들기
//   node tools/std/build-blocks.cjs --check   지금 docs/blocks/index.html 과 같은지만(다르면 종료코드 1)
// 재료(모두 읽기만): 레일 메뉴 tools/parts/p21-menu.json · 칸 → 화면 docs/index.html(OWNER, build-app 결과) · 화면 → 파일 tools/menus/*/index.cjs + build-app 중앙 SCREENS + db-specs
//   화면 파일 → 매니페스트 = 메뉴 gens(build-std args) + gen-*.cjs 의 build-std 호출 · 출처 표 = build-std --origin(= rebuild --where)
//   보기 = 명세 값(tools/db-specs.cjs 의 cal · cardOn · aside …) · 부품 장 = tools/parts/sheet-parts.json 을 거꾸로(부품 파일 → C-P 장) · 장 이름 = docs/parts/index.html
//   손글 = options.json domains(이름 붙은 데이터 블록) · 학생 화면 블록(menus/students blocks) — 부품·명세로 아직 안 짜인 곳
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", ".."), T = (p) => path.join(ROOT, "tools", p), OUT = path.join(ROOT, "docs", "blocks", "index.html");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

// ── 메뉴 · 칸 → 화면 ──
const MENU = require(T("parts/p21-menu.json")).menu;
const app = rd("docs/index.html"), OWNER = JSON.parse(app.match(/OWNER=(\{[^}]*\})/)[1]);
const BASE = MENU[0][1].map((x) => x[0]);   // 0번(시작하기) = 기준정보 링크 칸(tools/base-links.cjs)

// ── 화면 → 파일 → 매니페스트 ──
const L = require(T("menus/load.cjs")).all(), FILE = {};
for (const m of rd("tools/build-app.cjs").matchAll(/^\s*\["(\w+)", "([\w.-]+\.dc\.html)"/gm)) FILE[m[1]] = m[2];   // 중앙 SCREENS
L.screens.forEach((s) => (FILE[s.id] = s.file));
require(T("db-specs.cjs")).forEach((s) => { if (!(s.std === true || s.noScreen) && !FILE[s.id]) FILE[s.id] = s.file; });
const MANOF = {};   // 화면 파일 → 매니페스트 id
L.gens.forEach((g) => { if (g.gen === "build-std") MANOF[g.out + ".dc.html"] = g.args[0]; });
const genFiles = fs.readdirSync(T(".")).filter((f) => /^gen-.*\.cjs$/.test(f)).map((f) => "tools/" + f).concat(fs.readdirSync(T("menus")).flatMap((d) => { const p = T("menus/" + d); return fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter((f) => /^gen-.*\.cjs$/.test(f)).map((f) => "tools/menus/" + d + "/" + f) : []; }));
for (const g of genFiles) for (const m of rd(g).matchAll(/build-std\.cjs"\), "([\w-]+)", "x", path\.join\([^)]*project\/([\w.-]+\.dc\.html)"\)/g)) MANOF[m[2]] = m[1];
const BLOCKOF = {};   // 화면 파일 → 손글 블록(Screens 마커 조립, tools/menus/assemble.cjs)
L.blocks.forEach((b) => { if (b.from !== "parts") (BLOCKOF["Screens.dc.html"] = BLOCKOF["Screens.dc.html"] || []).push("menus/" + b.from + "/" + b.file); });

// ── 부품 장(C-P) ──
const SP = require(T("parts/sheet-parts.json")), SHEETS = {}, NAME = {};
for (const [id, ks] of Object.entries(SP)) if (id.startsWith("C-P")) ks.forEach((k) => (SHEETS[k] = SHEETS[k] || []).push(id));
{ const m = rd("docs/parts/index.html").match(/const ITEMS = (\[[\s\S]*?\]), META = /); if (m) JSON.parse(m[1]).forEach((x) => { if (x.tab === "new" && !NAME[x.id]) NAME[x.id] = x.name; }); }
const ALLW = Object.keys(SP).filter((id) => id.startsWith("C-P") && (SP[id] || []).includes("*전부")), ENGW = Object.keys(SP).filter((id) => id.startsWith("C-P") && (SP[id] || []).includes("*엔진"));

// ── 보기(명세 값 → 보기 부품 파일) ──
const VIEWS = [
  { name: "표", lib: "parts/grid-lib.js", on: () => true },
  { name: "카드", lib: "parts/card-lib.js", on: (s) => s.cardOn || s.cover || s.cardImg },
  { name: "목록", sheets: ["C-P37"], on: (s) => s.listOn || s.list },
  { name: "체크", sheets: ["C-P37"], on: (s) => s.checkOn || s.check },
  { name: "캘린더", lib: "parts/cal-lib.js", on: (s) => s.cal },
  { name: "차트·피드", lib: "parts/chartfeed-lib.js", on: (s) => s.chart || s.feed || s.feedOn },
  { name: "대시", lib: "parts/dash-lib.js", on: (s) => s.dash },
  { name: "보조창", lib: "parts/aside-lib.js", on: (s) => s.aside },
];
const VIEWLIB = new Set(VIEWS.map((v) => v.lib).filter(Boolean));
const OPT = require(T("menus/parts/core/options.json")), DOM = OPT.domains;

// ── 매니페스트마다 출처 표 ──
const MAN = {};
for (const f of fs.readdirSync(T("std/manifest")).filter((f) => f.endsWith(".json")).sort()) {
  const id = f.slice(0, -5), man = JSON.parse(rd("tools/std/manifest/" + f));
  const r = cp.spawnSync(process.execPath, [T("std/build-std.cjs"), "--origin", id], { encoding: "utf8" });
  const src = [];
  for (const l of (r.stdout || "").split("\n")) { const m = l.match(/^\s*(\d+)줄\s+(\d+)자\s+(.+?)\s*$/); if (m) src.push({ n: +m[1], k: m[3] }); }
  let sp = null; if (man.spec) try { sp = require(T("std/plain-spec.cjs"))(man.spec).sp; } catch (e) { sp = null; }
  MAN[id] = { id, man, src, sp, ok: r.status === 0 };
}

// 출처 한 줄 → 갈래
const domFiles = (d) => (DOM[d] || []).flatMap((x) => [x.file, x.inj]).filter(Boolean);
function classify(id) {
  const M = MAN[id], dfs = new Set(M.man.domain && M.man.domain !== "plain" ? domFiles(M.man.domain) : []);
  const out = { engine: 0, frame: 0, libs: [], spec: 0, hand: [], extra: [], val: 0 };
  for (const { n, k } of M.src) {
    const key = k.replace(/^(블록|부품|틀 원본) /, "").replace(/\s*\[.*\]$/, "");
    if (/^core\//.test(key)) out.engine += n;
    else if (/^틀 원본 /.test(k)) out.frame += n;
    else if (/^매니페스트 /.test(k)) out.val += n;
    else if (/^tools\/std\/plain-block\.js/.test(key)) out.spec += n;
    else if (/^블록 parts\//.test(k)) out.libs.push(key);
    else if (dfs.has(key)) out.hand.push({ f: key, n });
    else out.extra.push({ f: key, n });
  }
  return out;
}

// 표 엔진 화면이면 모두 들어가는 엔진 부품(입력칸·확인창·옵션·값) — 줄마다 되풀이하지 않고 머리에 한 번
const ENGLIBS = (() => { let a = null; for (const M of Object.values(MAN)) { const c = classify(M.id); if (!c.engine) continue; const l = c.libs.filter((k) => !VIEWLIB.has(k)); a = a ? a.filter((k) => l.includes(k)) : l; } return a || []; })();
// ── HTML ──
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const chip = (id) => `<a class="cp" href="../parts/#${esc(id)}" title="${esc(NAME[id] || "부품 화면에 장 없음")}">${esc(id)}</a>`;
const chips = (ids) => [...new Set(ids)].sort().map(chip).join("");
const fileRow = (x, cls) => { const s = SHEETS[x.f] || []; return `<div class="fr ${cls}"><code>${esc(x.f)}</code><span class="n">${x.n}줄</span>${s.length ? chips(s) : '<span class="no">장 없음</span>'}</div>`; };

function screenCell(sid) {
  const file = FILE[sid], mid = file && MANOF[file], M = mid && MAN[mid];
  const head = `<div class="sc"><a href="../app/${esc(sid)}.html">${esc(sid)}</a><span class="fl">${esc(file || "?")}</span></div>`;
  if (!M) {
    const bl = BLOCKOF[file] || [];
    return { head, mid: "—", view: '<span class="no">명세 없음</span>', parts: bl.length ? "" : '<span class="no">—</span>', hand: bl.map((f) => `<div class="fr hand"><code>${esc(f)}</code><span class="tag">손글</span></div>`).join("") + (bl.length ? "" : '<span class="no">매니페스트 화면 아님</span>'), handN: bl.length };
  }
  const c = classify(mid), sp = M.sp;
  let view;
  if (sp) view = VIEWS.filter((v) => v.on(sp)).map((v) => `<span class="vw">${esc(v.name)}</span>${chips(v.sheets || SHEETS[v.lib] || [])}`).join('<span class="sep"></span>');
  else if (c.hand.length) view = '<span class="no">손글 블록이 정함</span>';
  else if (c.frame) view = '<span class="vw">틀 원본</span>';
  else view = '<span class="no">—</span>';
  const libs = c.libs.filter((k) => !VIEWLIB.has(k) && !ENGLIBS.includes(k));
  const parts = (c.extra.length ? c.extra.map((x) => fileRow(x, "ex")).join("") : "") + (libs.length ? `<div class="fr"><span class="lb">엔진 부품</span>${chips(libs.flatMap((k) => SHEETS[k] || []))}</div>` : "") + (c.frame ? `<div class="fr"><span class="lb">틀 원본 ${c.frame}줄</span></div>` : "");
  const own = (f) => f.startsWith("menus/");   // 메뉴 폴더 안 = 그 메뉴가 손으로 짠 블록 · 밖(rec-store · srv-rows …) = 블록이 쓰는 공용 재료
  const hand = c.hand.map((x) => `<div class="fr hand"><code>${esc(x.f)}</code><span class="n">${x.n}줄</span>${own(x.f) ? '<span class="tag">손글</span>' : '<span class="lb">공용 재료</span>'}${(SHEETS[x.f] || []).length ? chips(SHEETS[x.f]) : ""}</div>`).join("");
  const dom = M.man.domain && M.man.domain !== "plain" ? `<span class="dm">블록 ${esc(M.man.domain)}</span>` : M.man.domain === "plain" ? '<span class="dm sp">명세 ' + (c.spec || 0) + "줄</span>" : M.man.base ? '<span class="dm">틀 ' + esc(M.man.base) + "</span>" : "";
  return { head, mid: `<code>${esc(mid)}</code>${dom}${M.ok ? "" : '<span class="bad">출처 검사 실패</span>'}`, view, parts: parts || '<span class="no">—</span>', hand: hand || '<span class="no">없음</span>', handN: c.hand.length };
}

// 보조창(대표 261213 "같은 학생이라도 신규문의·재원생·퇴원생이면 보조창이 다를 수 있음") — 메뉴 칸마다 따로: 명세 aside 선언 · 없으면 엔진 기본(명세 칸에서 자동) · 손글이면 블록 안
const SHARE = {}; MENU.forEach(([, its], gi) => { if (gi) its.forEach((_, ii) => { const s = OWNER[gi + "," + ii]; if (s) SHARE[s] = (SHARE[s] || 0) + 1; }); });
const ASW = chips(SHEETS["parts/aside-lib.js"] || []);
function asideCell(sid) {
  const file = FILE[sid], mid = file && MANOF[file], M = mid && MAN[mid], sp = M && M.sp, n = SHARE[sid] || 1;
  const share = n > 1 ? `<span class="bad">메뉴별 선언 없음 — 같은 화면 ${n}칸이 한 보조창</span>` : "";
  if (sp && sp.aside) { const a = sp.aside, ks = Object.keys(a).filter((k) => a[k] != null); return `<span class="vw">선언</span>${ASW}<span class="dm">${esc(ks.join(" · "))}</span>`; }
  if (sp) return `<span class="lb">기본(명세 칸 ${(sp.cols || []).length}개에서 자동)</span>${ASW}${(sp.tabs || []).length ? '<span class="dm">탭 ' + esc(sp.tabs.join(" · ")) + "</span>" : ""}`;
  const bl = (BLOCKOF[file] || []).concat(M ? classify(mid).hand.filter((x) => x.f.startsWith("menus/")).map((x) => x.f) : []);
  if (bl.length) return `<span class="tag">손글</span><span class="dm">${esc(bl.join(" · "))} 안</span>${share}`;
  if (M && M.man.base) return `<span class="lb">틀 ${esc(M.man.base)}의 보조창 자리</span>`;
  return '<span class="no">—</span>';
}
let rows = "", nav = "", nHand = 0, nScreens = new Set();
MENU.forEach(([g, its], gi) => {
  nav += `<a href="#m${gi}">${esc(g)}</a>`;
  rows += `<tr class="g" id="m${gi}"><th colspan="7">${gi} · ${esc(g)}${gi === 0 ? ' <span class="sub">기준정보 — 칸마다 원래 자리 화면으로 가는 링크</span>' : ""}</th></tr>`;
  its.forEach((it, ii) => {
    const sid = OWNER[gi + "," + ii], hide = it[2] && it[2].hide;
    const lab = `<td class="mn${hide ? " hid" : ""}">${esc(it[0])}${hide ? '<span class="sub">숨김</span>' : ""}</td>`;
    if (!sid) { rows += `<tr>${lab}<td colspan="6" class="no">화면 없음</td></tr>`; return; }
    if (gi === 0) { rows += `<tr class="lk">${lab}<td colspan="6"><span class="sub">링크 →</span> <a href="../app/${esc(sid)}.html">${esc(sid)}</a></td></tr>`; return; }
    const c = screenCell(sid); nScreens.add(sid); if (c.handN) nHand++;
    rows += `<tr${c.handN ? ' class="h"' : ""}>${lab}<td>${c.head}</td><td>${c.mid}</td><td>${c.view}</td><td>${asideCell(sid)}</td><td>${c.parts}</td><td>${c.hand}</td></tr>`;
  });
});
const orphan = Object.keys(MAN).filter((id) => !Object.values(MANOF).includes(id));
const nDom = Object.keys(DOM).length;
const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>블록표</title>
<style>
:root{--bg:#fff;--fg:#1f2328;--mut:#6e7781;--ln:#d8dee4;--g:#f6f8fa;--cp:#eef2ff;--cpf:#3b4bbf;--hd:#fff4e5;--hdf:#9a4a0a;--vw:#e7f5ec;--vwf:#1a6b3c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0d1117;--fg:#e6edf3;--mut:#8b949e;--ln:#30363d;--g:#161b22;--cp:#1c2240;--cpf:#a5b4ff;--hd:#3a2610;--hdf:#ffb86b;--vw:#12301f;--vwf:#7ee2a8}}
:root[data-theme="dark"]{--bg:#0d1117;--fg:#e6edf3;--mut:#8b949e;--ln:#30363d;--g:#161b22;--cp:#1c2240;--cpf:#a5b4ff;--hd:#3a2610;--hdf:#ffb86b;--vw:#12301f;--vwf:#7ee2a8}
body{margin:0;background:var(--bg);color:var(--fg);font:13px/1.5 -apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
header{padding:16px;border-bottom:1px solid var(--ln)}h1{font-size:18px;margin:0 0 4px}p{margin:4px 0;color:var(--mut)}
nav{position:sticky;top:0;background:var(--bg);padding:8px 16px;border-bottom:1px solid var(--ln);display:flex;flex-wrap:wrap;gap:4px 12px;z-index:2}nav a{color:var(--fg)}
.wrap{overflow-x:auto;padding:0 16px 32px}table{border-collapse:collapse;width:100%;min-width:1180px}
td,th{border-bottom:1px solid var(--ln);padding:6px 8px;vertical-align:top;text-align:left}
thead th{background:var(--g);font-weight:600}
tr.g{scroll-margin-top:40px}tr.g th{background:var(--g);font-size:14px;padding-top:14px}
tr.h td:last-child{background:var(--hd)}
.mn{white-space:nowrap;font-weight:600}.hid{color:var(--mut);font-weight:400}
.sub,.fl,.no,.n,.lb{color:var(--mut);font-size:12px;font-weight:400}.sub{margin-left:6px}.fl{display:block}
.sc a{font-weight:600}code{font-size:12px}
.cp{display:inline-block;margin:1px 2px;padding:0 6px;border-radius:9px;background:var(--cp);color:var(--cpf);text-decoration:none;font-size:12px}
.vw{display:inline-block;padding:0 6px;border-radius:4px;background:var(--vw);color:var(--vwf);font-size:12px;margin-right:2px}
.sep{display:block;height:2px}
.tag{display:inline-block;padding:0 6px;border-radius:4px;background:var(--hdf);color:var(--bg);font-size:11px;margin-left:4px}
.dm{display:block;font-size:12px;color:var(--mut)}.dm.sp{color:var(--vwf)}.bad{color:#cf222e;display:block}
.fr{margin:1px 0}.fr code{margin-right:4px}.fr .n{margin-right:4px}.lb{margin-right:4px}
.all{margin-top:6px}
</style></head><body>
<header><h1>블록표 — 메뉴 → 화면 → 보기 → 부품</h1>
<p>코드에서 자동으로 만든 표(<code>node tools/std/build-blocks.cjs</code>). 부품 칩(C-P○○)을 누르면 <a href="../parts/">부품 화면</a>의 그 장으로 갑니다.</p>
<p>메뉴 ${MENU.length} · 화면 ${nScreens.size} · 손글 블록이 있는 칸 ${nHand}(주황) · 이름 붙은 손글 블록 ${nDom}(options.json domains) — 손글 = 부품·명세로 아직 안 짜인 곳.</p>
<p class="all">모든 화면에 늘 들어감: ${chips(ALLW)} · 표 엔진 화면 전부: ${chips(ENGW.concat(ENGLIBS.flatMap((k) => SHEETS[k] || [])))}</p>
${orphan.length ? `<p>칸에 안 붙은 매니페스트: ${orphan.map((x) => "<code>" + esc(x) + "</code>").join(" ")}</p>` : ""}
</header>
<nav>${nav}</nav>
<div class="wrap"><table><thead><tr><th>메뉴 칸</th><th>화면</th><th>매니페스트</th><th>보기(명세 값)</th><th>보조창(이 메뉴)</th><th>덧붙임 부품</th><th>손글</th></tr></thead><tbody>
${rows}
</tbody></table></div>
</body></html>
`;
if (process.argv.includes("--check")) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  if (cur !== html) { console.log("블록표가 지금 코드와 다름 → node tools/std/build-blocks.cjs"); process.exit(1); }
  console.log("블록표 맞음"); process.exit(0);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, html);
console.log("블록표 ok — 메뉴 " + MENU.length + " · 화면 " + nScreens.size + " · 손글 칸 " + nHand + " · 칸 없는 매니페스트 " + orphan.length + (orphan.length ? " (" + orphan.join(",") + ")" : ""));
