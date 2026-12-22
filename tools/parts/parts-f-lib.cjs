// 묶음 F(C-P11 편집기 · C-P12 인쇄 · C-P13 상태) 장 생성기 공용 — 261213 "부품 장을 실제 코드에서 그리기"
// 쓰는 법: gen-p11·p12·p13이 부른다. 템플릿을 읽어 {{값}} 이름을 뽑고(입력 값 규격 표), 장 바닥(page) · 칸(section) · 끝 카드 둘(쓰는 곳 · 입력 값 규격)을 같은 꼴로 만든다.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../.."), VAL = require("./values/values.json");
VAL.강조 = Object.assign({}, VAL.강조, require("./values/accent-lib.cjs").accent(VAL));   /* 묶음 hex = 뜻 → 색(accent-lib) */
const C = (n) => { if (!VAL.색[n]) throw new Error("값 이름 없음: " + n); return VAL.색[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2.2"), BAR = C("회색-2"), ACC = C("파랑-7"), WHITE = C("회색-1"), BG = C("회색-2"), HEAD = C("회색-8"), MUTE = C("회색-4");
// 템플릿 읽기: 값 이름표 ⟦값:이름⟧는 그릴 때 값으로(결과에 이름표를 남기지 않음)
const tpl = (name) => fs.readFileSync(path.join(__dirname, name.startsWith(".") ? "" : "tpl", name + ".html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));
// 템플릿이 받는 값 이름(앞 접두 prefix 뺌): {{이름}} · {{a.b}}(첫 마디만) · sc-for list/as 안쪽 이름은 목록 이름 아래로 묶음
const names = (t) => { const set = new Map(); for (const m of t.replace(/\bhint-[\w-]+="[^"]*"/g, "").matchAll(/\{\{\s*([A-Za-z_][\w]*)((?:\.[\w]+)*)\s*\}\}/g)) { if (m[1] === "true" || m[1] === "false") continue; set.set(m[1], (set.get(m[1]) || new Set()).add(m[2].replace(/^\./, ""))); } return set; };
const asVars = (t) => new Set([...t.matchAll(/<sc-for[^>]*\bas="(\w+)"/g)].map((m) => m[1]));
const prev = (v) => v === undefined ? "" : typeof v === "function" ? "함수(누르면 부르는 일)" : typeof v === "object" && v ? (Array.isArray(v) ? "목록 " + v.length + "개" : "묶음") : typeof v === "string" ? '"' + (/^M[\d.\-]+[ ,][\d.\-]/.test(v) && v.length > 24 ? v.slice(0, 20) + "…" : v) + '"' : String(v);
const typ = (v) => v === undefined ? "—" : typeof v === "function" ? "함수" : Array.isArray(v) ? "목록" : v === null ? "없음" : typeof v === "object" ? "묶음" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : "글";
// 쓰는 화면: sheet-parts.json 그 장 줄 × build-std --origin 출처 표(build-viewer와 같은 길)
function usedBy(id) {
  const SP = require("./sheet-parts.json")[id] || [], MAN = path.join(ROOT, "tools/std/manifest"), uses = {}, engine = [], all = [];
  for (const f of fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).sort()) {
    const mid = f.replace(/\.json$/, ""), r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/std/build-std.cjs"), "--origin", mid], { encoding: "utf8" });
    if (r.status !== 0) continue; all.push(mid);
    for (const l of r.stdout.split("\n")) { const m = l.match(/^\s*\d+줄\s+\d+자\s+(.+?)\s*$/); if (!m) continue; const k = m[1].replace(/^(블록|부품|틀 원본) /, "").replace(/\s*\[.*\]$/, ""); if (k === "core/01-markup.txt" && !engine.includes(mid)) engine.push(mid); (uses[k] = uses[k] || new Set()).add(mid); }
  }
  const ids = new Set(), notes = [];
  { const Rz = require("./screen-views.cjs").resolve(SP, { all, engine, uses: uses }); Rz.ids.forEach((x) => ids.add(x)); Rz.notes.forEach((n) => notes.push(n)); }   /* 키 뒤 ":cal" 등 = 그 보기 종류가 켜지는 화면만(screen-views.cjs) */
  const list = all.filter((x) => ids.has(x));
  return { keys: SP.filter((k) => !k.startsWith("=")), list, notes, scope: list.length === all.length ? "전부" : (list.length && list.length === engine.length && list.every((x) => engine.includes(x)) ? "엔진" : "") };
}
const card = (no, title, body, o = {}) => `<section style="width:100%;box-sizing:border-box;background:${WHITE};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${esc(title)}</span>${o.tag ? `<span style="margin-left:auto;font-size:12px;font-weight:⟦값:굵기-700⟧;color:${C("주황-7")};background:${C("주황-2")};padding:3px 10px;border-radius:6px">${esc(o.tag)}</span>` : ""}</div>${o.sub ? `<div style="font-size:13px;line-height:1.7;color:${HEAD}">${o.sub}</div>` : ""}${body}</section>`;
const tbl = (head, rows, ws) => `<div style="border:1px solid ${LINE};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:${WHITE}"><div style="display:flex;background:${WHITE};border-bottom:1px solid ${LINE};font-size:12px;font-weight:⟦값:굵기-700⟧;color:${HEAD}">${head.map((h, i) => `<span style="${ws[i] ? "width:" + ws[i] + "px;flex:none" : "flex:1;min-width:0"};padding:6px 10px">${esc(h)}</span>`).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${BAR};font-size:12px;line-height:1.6">${r.map((c, i) => `<span style="${ws[i] ? "width:" + ws[i] + "px;flex:none" : "flex:1;min-width:0"};padding:5px 10px;${i === 0 ? "font-family:ui-monospace,Consolas,monospace;color:" + HEAD : "color:" + SUB};word-break:break-all">${esc(c)}</span>`).join("")}</div>`).join("")}</div>`;
// 끝 카드 ① 쓰는 곳 · ② 입력 값 규격. spec = { id, no(번호 두 칸), sources:[글], notAvail:[글], vals:[[이름,형,예,뜻]…], valsNote }
function endCards(o) {
  const U = usedBy(o.id), uses = `<div style="font-size:13px;line-height:1.8;color:${HEAD}"><b>부품 원본</b> · ${o.sources.map(esc).join("<br>")}<br><b>sheet-parts.json</b> · ${U.keys.concat(U.notes.map((n) => "=" + n)).map(esc).join(" · ") || "연결 안 적힘"}<br><b>쓰는 화면</b> (rebuild --where 출처 표) · ${U.scope === "전부" ? "모든 화면 " : U.scope === "엔진" ? "엔진 바탕 화면 전부 " : ""}${U.list.length}개${U.list.length ? "<br><span style=\"color:" + SUB + ";line-height:2\">" + U.list.map(esc).join(" · ") + "</span>" : ""}${U.notes.length ? "<br><b>화면 연결 아닌 곳</b> · " + U.notes.map(esc).join(" · ") : ""}</div>`;
  const notice = o.notAvail && o.notAvail.length ? `<div style="font-size:13px;line-height:1.8;color:${HEAD}"><b>앱에 아직 없음</b> (옛 그림 그대로 둠 · 추측으로 새로 그리지 않음) · ${o.notAvail.map(esc).join(" · ")}</div>` : "";
  return card(o.no[0], "쓰는 곳", uses + notice) + "\n" + card(o.no[1], "입력 값 규격", (o.valsNote ? `<div style="font-size:13px;line-height:1.7;color:${HEAD}">${o.valsNote}</div>` : "") + tbl(["이름", "형", "예", "뜻"], o.vals.map(([a, b, c, d]) => [a, b, c, d]), [200, 80, 260, 0]));
}
// 이름 표 자동: 템플릿이 받는 이름 + 예시 값에서 형 · 예를 뽑고, 뜻은 MEAN에서(없으면 만들기를 멈춤 — 새 값이 생기면 뜻을 적게)
function valRows(t, V, MEAN, o = {}) {
  const A = asVars(t), out = [], skip = o.skip || (() => false), pre = o.prefix || "";
  for (const [k, subs] of names(t)) { if (A.has(k) || skip(k)) continue; const key = pre && k.startsWith(pre) ? k.slice(pre.length) : k, v = V[key]; if (!(key in MEAN)) throw new Error("뜻 없음: " + key + " (MEAN에 적을 것)"); const fn = v === undefined && /함수/.test(MEAN[key]); out.push([pre + key.replace(pre, ""), fn ? "함수" : typ(v), fn ? "함수(누르면 부르는 일)" : prev(v) + (subs.size && [...subs][0] ? " ← ." + [...subs].filter(Boolean).join(" · .") : ""), MEAN[key]]); }
  return out;
}
const page = (o) => `<!doctype html>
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
body{margin:0}
html,body,*{scrollbar-width:thin;scrollbar-color:transparent transparent}
*:hover{scrollbar-color:${C("회색-3")} transparent}
button,input,select,textarea{font-family:inherit}
${o.css || ""}
</style>
${o.helmet || ""}
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${BG};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">${esc(o.head)}</span><span style="font-size:14px;color:${SUB};line-height:1.7">${o.lead}</span></div>
${o.body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"${VAL.강조.강조}","options":["${VAL.강조.강조}"]},"$preview":{"width":1440,"height":${o.H}}}'>
const VALS = ${JSON.stringify(o.vals).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`;
module.exports = { C, esc, INK, SUB, LINE, BAR, ACC, WHITE, BG, HEAD, MUTE, tpl, names, asVars, prev, typ, usedBy, card, tbl, endCards, valRows, page, VAL };
