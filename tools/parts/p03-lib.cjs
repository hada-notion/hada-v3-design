// C-P03b · C-P03c · C-P03d(틀 부품 3장) 생성기 공용 도우미 (261213 "부품 장을 실제 코드에서 그리기" 묶음 C)
// 쓰는 법: const L = require("./p03-lib.cjs"); 장마다 gen-p03b/c/d.cjs가 부름 — 본보기 gen-p07 · gen-p10 꼴(복사 없이 앱 원본을 읽어 예시 값으로 그림).
//  · tpl(이름)        tools/parts/tpl/<이름>.html (값 이름표는 그릴 때 값으로)
//  · frame(이름)      project/Full.dc.html의 틀 구역(`▼틀:<이름>` ~ `▲틀:<이름>`) 마크업 — 파일은 고치지 않고 읽기만
//  · frameCss()       Full 머리 CSS(▼틀:css 구역) — 틀 마크업이 쓰는 클래스(.chatfade · .awh …)
//  · block(file,a,b)  엔진 lib 파일의 표지(주석) 사이 글
//  · old(sheet, n)    옛 손그림 카드 n번째(tools/parts/p03/old/<장>-NN.html, 옛 판 그대로 — '앱에 아직 없음' 칸에 씀)
//  · card · tbl · specCard · usesCard · page   장 껍데기
const fs = require("fs"), path = require("path"), cp = require("child_process");
require("./values/inject-hook.cjs");
const HERE = __dirname, ROOT = path.join(HERE, "..", "..");
const VAL = JSON.parse(fs.readFileSync(path.join(HERE, "values/values.json"), "utf8"));
VAL.강조 = Object.assign({}, VAL.강조, require("./values/accent-lib.cjs").accent(VAL));   /* 묶음 hex = 뜻 → 색(accent-lib) */
const C = (n) => { const v = VAL.색[n]; if (!v) throw new Error("값 이름 없음: " + n); return v; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const named = (s) => s.replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));
const tpl = (name) => named(fs.readFileSync(path.join(HERE, "tpl", name + ".html"), "utf8"));
const FULL = fs.readFileSync(path.join(ROOT, "project", "Full.dc.html"), "utf8");
const frame = (name) => { const a = FULL.indexOf("<!-- ▼틀:" + name + " "), b = FULL.indexOf("<!-- ▲틀:" + name + " -->"); if (a < 0 || b < a) throw new Error("틀 구역 없음: " + name); return named(FULL.slice(FULL.indexOf("\n", a) + 1, b)); };
const frameCss = () => { const a = FULL.indexOf("/* ▼틀:css "), b = FULL.indexOf("/* ▲틀:css */"); return named(FULL.slice(FULL.indexOf("\n", a) + 1, b)); };
const block = (file, from, to) => { const s = fs.readFileSync(path.join(ROOT, file), "utf8"), a = s.indexOf(from), b = to ? s.indexOf(to, a + from.length) : s.length; if (a < 0 || b < a) throw new Error("표지 없음: " + file + " " + from); return s.slice(a, b); };
const old = (sheet, n) => fs.readFileSync(path.join(HERE, "p03", "old", sheet + "-" + String(n).padStart(2, "0") + ".html"), "utf8").replace(/\n+$/, "");
const names = (text) => { const s = new Set(); for (const m of text.matchAll(/\{\{\s*([A-Za-z_][\w.]*)/g)) s.add(m[1]); return [...s]; };   // 템플릿이 받는 값 이름({{이름}})

const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2.2"), OFFW = C("회색-1.2"), ACC = C("파랑-7"), MID = C("회색-8");
const prev = (v) => v === undefined ? "" : typeof v === "function" ? "함수(누름)" : typeof v === "object" && v ? (Array.isArray(v) ? "목록 " + v.length + "개" : "묶음") : String(v);

// 표: 이름 · 형 · 예 · 뜻 (gen-p44 '부품 입력 약속' 꼴) — head = 열 이름, rows = 줄, w = 열 너비(px, 0 = 남는 칸)
const tbl = (head, rows, w) => { w = w || head.map((h, i) => i ? 0 : 150); const cell = (i, inner, pad) => `<span style="${w[i] ? "width:" + w[i] + "px;flex:none" : "flex:1;min-width:0"};padding:${pad};word-break:break-all">${inner}</span>`;
  return `<div style="border:1px solid ${LINE};border-radius:8px;overflow:hidden;background:#FFFFFF"><div style="display:flex;background:${OFFW};font-size:12px;font-weight:700;color:${MID}">${head.map((h, i) => cell(i, esc(h), "6px 10px")).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${C("회색-1.4")};font-size:12px;line-height:1.5">${r.map((v, i) => cell(i, i === 0 ? `<span style="font-family:ui-monospace,Consolas,monospace;color:${C("회색-9")}">${esc(v)}</span>` : esc(v), "5px 10px")).join("")}</div>`).join("")}</div>`; };

// 카드(장의 한 칸): no · 제목 · 설명 · 본문(그림). 본문은 호출하는 쪽이 만든 HTML
const card = (no, title, about, body, o) => { o = o || {}; return `<section style="width:100%;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:700">${title}</span>${o.tag ? `<span style="font-size:12px;font-weight:700;color:${C("주황-7")};background:${C("주황-2")};border-radius:6px;padding:2px 8px">${esc(o.tag)}</span>` : ""}</div>${about ? `<div style="font-size:13px;line-height:1.7;color:${MID}">${about}</div>` : ""}${body}</section>`; };
// 그림 자리: 회색 바탕 판 위에 부품을 놓음(w 없으면 내용 폭)
const stage = (inner, o) => { o = o || {}; return `<div style="background:${OFFW};border-radius:12px;padding:${o.pad || "16px"};box-sizing:border-box;display:flex;flex-wrap:wrap;gap:${o.gap || 16}px;align-items:${o.align || "flex-start"};${o.style || ""}">${inner}</div>`; };
const cap = (t, inner) => `<div style="display:flex;flex-direction:column;gap:8px"><div style="font-size:12px;font-weight:700;color:${C("회색-8")}">${t}</div>${inner}</div>`;
// 옛 손그림 카드를 '앱에 아직 없음' 표시와 함께 그대로 둠 — 안쪽 section을 카드 모양으로 감쌈
const notYet = (sheet, n, no, title, why) => card(no, title, `<b>앱에 아직 없음</b> — ${esc(why)} 옛 손그림 판 그대로 둠(추측으로 새로 그리지 않음).`, old(sheet, n), { tag: "앱에 아직 없음" });

// 끝 카드 ①: 입력 값 규격(표) — rows = [이름, 형, 예, 뜻]
const specCard = (no, intro, rows, more) => card(no, "입력 값 규격", intro, tbl(["이름", "형", "예", "뜻"], rows, [200, 90, 220, 0]) + (more || ""));
// 끝 카드 ②: 쓰는 곳 — sheet-parts.json 그 장 줄 + 그 부품 원본이 들어간 화면 이름(rebuild --where 출처 표와 같은 길)
const uses = (sheetId) => {
  const MAN = path.join(ROOT, "tools/std/manifest"), by = {}, engine = [], all = [];
  for (const f of fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).sort()) {
    const id = f.replace(/\.json$/, ""), r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/std/build-std.cjs"), "--origin", id], { encoding: "utf8", maxBuffer: 1 << 28 });
    if (r.status !== 0) continue; all.push(id);
    for (const l of r.stdout.split("\n")) { const m = l.match(/^\s*\d+줄\s+\d+자\s+(.+?)\s*$/); if (!m) continue; const k = m[1].replace(/^(블록|부품|틀 원본) /, "").replace(/\s*\[.*\]$/, ""); if (k === "core/01-markup.txt" && !engine.includes(id)) engine.push(id); (by[k] = by[k] || new Set()).add(id); }
  }
  const keys = JSON.parse(fs.readFileSync(path.join(HERE, "sheet-parts.json"), "utf8"))[sheetId] || [], ids = new Set(), notes = [];
  { const Rz = require("./screen-views.cjs").resolve(keys, { all, engine, uses: by }); Rz.ids.forEach((x) => ids.add(x)); Rz.notes.forEach((n) => notes.push(n)); }   /* 키 뒤 ":cal" 등 = 그 보기 종류가 켜지는 화면만(screen-views.cjs) */
  const list = all.filter((x) => ids.has(x));
  return { keys, list, notes, all: all.length, scope: list.length === all.length ? "전부" : "" };
};
const usesCard = (no, sheetId, about) => { const u = uses(sheetId), chip = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:12px;background:${OFFW};border:1px solid ${LINE};border-radius:6px;padding:2px 8px;white-space:nowrap">${esc(t)}</span>`;
  return card(no, "쓰는 곳", about || "", `<div style="display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.7;color:${INK}"><div><b>부품 원본(sheet-parts.json ${esc(sheetId)} 줄)</b> · ${u.keys.map(chip).join(" ")}</div><div><b>쓰는 화면</b> · ${u.scope === "전부" ? `모든 화면(${u.all}개 — 틀은 엔진 조각에도 펼쳐져 들어감)` : u.list.length ? `${u.list.length}개 — ` : "연결 안 적힘"}</div>${u.scope === "전부" ? "" : `<div style="display:flex;flex-wrap:wrap;gap:6px">${u.list.map(chip).join("")}</div>`}${u.notes.length ? `<div style="color:${SUB}">${u.notes.map(esc).join(" · ")}</div>` : ""}<div style="color:${SUB}">찾는 법: <code>node tools/rebuild.cjs --where &lt;화면&gt;</code> (출처 표에 이 원본이 나오는 화면이 쓰는 곳)</div></div>`); };

// 장 껍데기(gen-p07 · gen-p10 꼴): vals = renderVals가 돌려줄 예시 값(템플릿의 {{이름}}) — tools/live.cjs가 sc-if · sc-for · {{값}}을 펼쳐 그림
const page = (o) => { const H = parseInt(process.argv[3]) || o.H || 4000;
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${esc(o.title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
${frameCss().replace(/body\{margin:0;overflow-x:hidden\}\n?/, "body{margin:0}\n")}
button,input,select,textarea{font-family:inherit}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-1.2")};color:${C("회색-9")};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">${o.head}</span><span style="font-size:14px;color:${SUB};line-height:1.7">${o.sub}</span></div>
${o.secs.join("\n")}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${H}}}'>
const VALS = ${JSON.stringify(o.vals || {}).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`; };
// 부품 템플릿의 {{이름}}을 K. 앞붙이로(gen-p03c · gen-p21 공용)
const put = (t, K) => { const lv = new Set([...t.matchAll(/\bas="(\w+)"/g)].map((m) => m[1])); return t.replace(/\{\{(\s*)(\w+)/g, (m, sp, n) => (lv.has(n) || n === "true" || n === "false") ? m : "{{" + sp + K + "." + n); };
module.exports = { put, C, esc, tpl, frame, frameCss, block, old, names, prev, tbl, card, stage, cap, notYet, specCard, usesCard, uses, page, INK, SUB, LINE, OFFW, ACC, MID, ROOT, HERE };
