// 부품 장 생성기(gen-p00 · gen-p0A · gen-p0B) 공통 — 값 이름 · 엔진 부품 읽기 · 장 틀 · 끝 카드 둘('쓰는 곳' · '입력 값 규격')
// 규칙(대표 261213 '부품 집중' · 묶음 A): 장은 앱이 실제 쓰는 tools/parts/tpl/*.html · 엔진 lib(tools/menus/parts/*-lib.js)를 복사 없이 읽어 그린다.
//   색은 values.json 이름(장에 hex를 새로 쓰지 않음) · 아이콘 Feather(tools/icons-feather.js)만 · 예시 데이터만.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", "..");
const VAL = JSON.parse(fs.readFileSync(path.join(__dirname, "values/values.json"), "utf8"));
VAL.강조 = Object.assign({}, VAL.강조, require("./values/accent-lib.cjs").accent(VAL));   /* 묶음 hex = 뜻 → 색(accent-lib) */
const C = (n) => { const v = VAL.색[n]; if (!v) throw new Error("값 이름 없음: " + n); return v; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2"), WHITE = C("회색-1"), WELL = C("회색-2"), ACC = C("파랑-7"), BODY = C("회색-8");
// 템플릿 글: ⟦값:이름⟧은 그릴 때 값으로(결과에 이름표를 남기지 않음 · gen-p10과 같음)
const tpl = (name) => fs.readFileSync(path.join(__dirname, "tpl", name + ".html"), "utf8").replace(/\n$/, "").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));
// 엔진 부품: tools/menus/parts/*-lib.js 메서드를 한 클래스로 묶어 실제 인스턴스(state 가진)로 — 엔진 함수를 그대로 부름
const OPTPAL0 = (() => { const m = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/04-js.txt"), "utf8").match(/OPTPAL0\(\) \{ return (\[\[[\s\S]*?\]\]); \}/); return m[1]; })();
const ACCRES = (() => { const m = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/04-js.txt"), "utf8").match(/^  (accRes\(c\) \{.*\})[ \t]*(?:\/\*.*)?$/m); return m ? m[1] : ""; })();   /* 엔진 원본 accRes(학원 색 변수 → hex) 그대로 — 엔진 core에 있어 lib만 묶으면 빠짐(DOM 없으면 var의 기본 hex) */
const engine = (libs, extra) => {
  if (!libs.includes("prop-lib")) libs = libs.concat(["prop-lib"]);   /* 속성 모듈(prop-lib)은 다른 부품 함수가 부르므로 늘 같이(261214) */
  const src = libs.map((f) => fs.readFileSync(path.join(ROOT, "tools/menus/parts", f + ".js"), "utf8")).join("\n") + "\nOPTPAL0() { return " + OPTPAL0 + "; }\n" + ACCRES + "\n" + (extra || "");
  const K = new Function("return (class {" + src + "\n})")();
  const e = new K(); e.state = { cf: null, bto: null }; e.props = { accent: VAL.강조.강조 }; e.setState = (o) => Object.assign(e.state, o); e.rowKey = () => "k"; e.notice = () => {};
  return e;
};
// 쓰는 화면 이름 목록: sheet-parts.json 그 장 줄 × rebuild --where(build-std --origin 출처 표) — build-viewer와 같은 계산
/* 출처 표(화면마다 build-std --origin) — 생성기마다 61번씩 다시 돌던 것을 gen-p-check가 한 번 만들어 둔 파일(GEN_P_ORIGIN)로 나눠 씀(대표 261218 '병목 간소화'). 파일이 없으면 예전처럼 직접 셈 */
const originTable = () => {
  const C0 = process.env.GEN_P_ORIGIN; if (C0 && fs.existsSync(C0)) { const o = JSON.parse(fs.readFileSync(C0, "utf8")); return { all: o.all, engineIds: o.engineIds, uses: Object.fromEntries(Object.entries(o.uses).map(([k, v]) => [k, new Set(v)])) }; }
  const MAN = path.join(ROOT, "tools/std/manifest"), uses = {}, engineIds = [], all = [];
  for (const f of fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).sort()) {
    const sid = f.replace(/\.json$/, ""), r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/std/build-std.cjs"), "--origin", sid], { encoding: "utf8" });
    if (r.status !== 0) continue; all.push(sid);
    for (const l of r.stdout.split("\n")) { const m = l.match(/^\s*\d+줄\s+\d+자\s+(.+?)\s*$/); if (!m) continue; const k = m[1].replace(/^(블록|부품|틀 원본) /, "").replace(/\s*\[.*\]$/, ""); if (k === "core/01-markup.txt" && !engineIds.includes(sid)) engineIds.push(sid); (uses[k] = uses[k] || new Set()).add(sid); }
  }
  if (C0) fs.writeFileSync(C0, JSON.stringify({ all, engineIds, uses: Object.fromEntries(Object.entries(uses).map(([k, v]) => [k, [...v]])) }));
  return { all, engineIds, uses };
};
const usesOf = (id) => {
  const { all, engineIds, uses } = originTable();
  const keys = JSON.parse(fs.readFileSync(path.join(__dirname, "sheet-parts.json"), "utf8"))[id] || [], ids = new Set(), notes = [];
  { const Rz = require("./screen-views.cjs").resolve(keys, { all, engine: engineIds, uses }); Rz.ids.forEach((x) => ids.add(x)); Rz.notes.forEach((n) => notes.push(n)); }   /* 키 뒤 ":cal" 등 = 그 보기 종류가 켜지는 화면만(screen-views.cjs) */
  const list = all.filter((x) => ids.has(x));
  return { keys: keys.filter((k) => !k.startsWith("=")), list, total: all.length, notes, scope: list.length === all.length ? "전부" : list.length && list.length === engineIds.length && list.every((x) => engineIds.includes(x)) ? "엔진" : "" };
};
// ── 장 틀 ──
const tbl = (head, rows, w0 = 190) => `<div style="border:1px solid ${LINE};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:${WHITE}"><div style="display:flex;background:${WELL};font-size:12px;font-weight:⟦값:굵기-700⟧;color:${BODY}">${head.map((h, i) => `<span style="${i ? "flex:1" : "width:" + w0 + "px;flex:none"};padding:6px 10px">${esc(h)}</span>`).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${LINE};font-size:12px">${r.map((c, i) => `<span style="${i ? "flex:1;color:" + SUB : "width:" + w0 + "px;flex:none;font-family:ui-monospace,Consolas,monospace;color:" + C("회색-8")};padding:5px 10px;word-break:break-all;line-height:1.55">${esc(c)}</span>`).join("")}</div>`).join("")}</div>`;
const NA = `<span style="display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:⟦값:모서리-작은⟧px;background:${C("주황-2")};color:${C("주황-7")};font-size:11px;font-weight:⟦값:굵기-700⟧">앱에 아직 없음</span>`;
const section = (no, title, body, where, extra, flag) => `<section style="width:100%;box-sizing:border-box;background:${WHITE};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${title}</span>${flag ? NA : ""}</div>
<div style="display:flex;flex-wrap:wrap;gap:32px;align-items:flex-start"><div style="flex:none;max-width:100%;background:${WELL};border-radius:⟦값:모서리-큰⟧px;padding:16px;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;max-width:1120px">${body}</div>
<div style="flex:1;min-width:340px;display:flex;flex-direction:column;gap:12px"><div style="font-size:13px;line-height:1.7;color:${C("회색-8")}"><b>쓰는 곳</b> · ${where}</div>${extra || ""}</div></div></section>`;
// 입력 값 규격 표는 칸 4개(이름 · 형 · 예 · 뜻) — 이름 칸만 고정 폭
const spec4 = (rows) => { const w = [190, 70, 210]; return `<div style="border:1px solid ${LINE};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:${WHITE}"><div style="display:flex;background:${WELL};font-size:12px;font-weight:⟦값:굵기-700⟧;color:${BODY}">${["이름", "형", "예", "뜻"].map((h, i) => `<span style="${i < 3 ? "width:" + w[i] + "px;flex:none" : "flex:1"};padding:6px 10px">${h}</span>`).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${LINE};font-size:12px">${r.map((c, i) => `<span style="${i < 3 ? "width:" + w[i] + "px;flex:none" : "flex:1"};padding:5px 10px;word-break:break-all;line-height:1.55;${i === 0 ? "font-family:ui-monospace,Consolas,monospace;color:" + C("회색-8") : "color:" + SUB}">${esc(c)}</span>`).join("")}</div>`).join("")}</div>`; };
const specCard = (id, n1, n2, specTitle, rows, specNote) => {
  const u = usesOf(id), code = (k) => `<code style="font-family:ui-monospace,Consolas,monospace;font-size:12px;background:${WELL};padding:1px 5px;border-radius:⟦값:모서리-작은⟧px">${esc(k)}</code>`, shell = (n, t, inner) => `<section style="width:100%;box-sizing:border-box;background:${WHITE};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${ACC}">${n}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${t}</span></div>${inner}</section>`, tx = `font-size:13px;line-height:1.8;color:${C("회색-8")}`;
  return shell(n1, "쓰는 곳", `<div style="${tx}"><b>부품 원본</b> (tools/parts/sheet-parts.json · ${id}) · ${u.keys.length ? u.keys.map(code).join(" ") : "연결 안 적힘"}</div><div style="${tx}"><b>쓰는 화면</b> (node tools/rebuild.cjs --where) · ${u.scope === "전부" ? "모든 화면(" + u.list.length + "개)" : u.scope === "엔진" ? "엔진 바탕 표 화면 전부(" + u.list.length + "개)" : u.list.length + "개"}${u.list.length ? " — " + u.list.map(code).join(" ") : " — 없음"}</div>${u.notes.length ? `<div style="font-size:12px;color:${SUB};line-height:1.7">${u.notes.map(esc).join("<br>")}</div>` : ""}`) + "\n" + shell(n2, "입력 값 규격 — " + esc(specTitle), (specNote ? `<div style="${tx}">${specNote}</div>` : "") + spec4(rows));
};
const page = (o) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${o.title}</title>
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
*:hover{scrollbar-color:⟦값:회색-3⟧ transparent}
button,input,select,textarea{font-family:inherit}
</style>
</helmet>
<div style="width:${o.w || 1440}px;box-sizing:border-box;padding:48px 60px 64px;background:${WHITE};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">${o.head}</span><span style="font-size:14px;color:${SUB};line-height:1.7">${o.sub}</span></div>
${o.body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${o.w || 1440},"height":${o.h || 2000}}}'>
const VALS = ${JSON.stringify(o.vals || {}).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`;

module.exports = { fs, path, VAL, C, esc, INK, SUB, LINE, WHITE, WELL, ACC, BODY, tpl, engine, OPTPAL0, usesOf, tbl, spec4, specCard, section, NA, page };
// 앱에 아직 없는 부품 = 옛 손그림 시트(지우지 않고 project/에 둠)의 그 조각을 그대로 읽어 옴(추측으로 새로 그리지 않음)
const oldPiece = (file, from, to) => { const s = fs.readFileSync(path.join(ROOT, "project", file), "utf8"), a = s.indexOf(from); if (a < 0) throw new Error("옛 조각 없음: " + from); const b = s.indexOf(to, a + from.length); if (b < 0) throw new Error("옛 조각 끝 없음: " + to); return s.slice(a + from.length, b); };
module.exports.oldPiece = oldPiece;
module.exports.originTable = originTable;
