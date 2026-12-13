// 화면별 '보기 종류' 읽기 — 부품 보기 '쓰는 화면'을 보기 종류로 좁힐 때 쓰는 공용 도우미(대표 261213 "부품에 집중")
//   sheet-parts.json 값 뒤에 ":종류"를 붙이면(예 "*엔진:cal" · "parts/cal-lib.js:cal") 그 종류 보기가 켜지는 화면만 남김.
//   종류: cal 캘린더 · feed 피드 · matrix 매트릭스 · chart 차트(고르기·날짜 칸 있음). 표 · 카드 · 목록은 모든 화면에 있어 거를 것이 없음.
//   읽는 곳(엔진 core/06-js vModes · cal-lib calCfg 와 같은 규칙, 화면 명세 = tools/std/plain-spec.cjs):
//     cal = 명세 cal 선언(cal.off 면 끔) 또는 선언이 없고 날짜 칸(type date)이 어느 탭에든 있음 · feed = 명세 feed · matrix = 명세 matrix · chart = 고르기 · 날짜 칸이 있음
//   명세 없는 화면(domain 이 plain 이 아닌 화면 · 대시 · 설정 · 매뉴얼)은 보기 목록이 코드 안에서만 정해져 여기서 읽을 수 없음 → 판정 못 함(unknown). 거를 때 남기지 않고 따로 세어 '판정 못 함' 으로 보임(추측하지 않음).
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
let CACHE = null;
function views() {
  if (CACHE) return CACHE;
  const MAN = path.join(ROOT, "tools/std/manifest"), out = {};
  for (const f of fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).sort()) {
    const id = f.replace(/\.json$/, ""), m = JSON.parse(fs.readFileSync(path.join(MAN, f), "utf8"));
    if (!m.spec) { out[id] = null; continue; }
    const { sp, PS } = require(path.join(ROOT, "tools/std/plain-spec.cjs"))(m.spec), cols = PS.cols.concat(...Object.values(sp.tabCols || {}).map((v) => (Array.isArray(v) ? v : []).map((c) => (typeof c === "string" ? { name: c } : c)))), has = (t) => cols.some((c) => c && c.type === t) || JSON.stringify(sp.tabCols || {}).includes('"type":"' + t + '"');
    const k = new Set();
    if (sp.cal ? !sp.cal.off : has("date")) k.add("cal");
    if (sp.feed) k.add("feed");
    if (sp.matrix) k.add("matrix");
    if (has("date") || has("sel")) k.add("chart");
    out[id] = k;
  }
  return (CACHE = out);
}
// 화면 id 목록을 종류로 거름 → { list(켜지는 화면), unknown(판정 못 한 화면) }
function filter(ids, kind) {
  if (!kind) return { list: ids, unknown: [] };
  const V = views(), list = [], unknown = [];
  for (const id of ids) { const k = V[id]; if (k === undefined || k === null) unknown.push(id); else if (k.has(kind)) list.push(id); }
  return { list, unknown };
}
// sheet-parts.json 한 장의 줄(keys) → 쓰는 화면 — build-viewer와 장의 '쓰는 곳' 카드가 같은 계산을 쓰게 한 곳에 둠
//   ctx = { all: 모든 화면 id, engine: 엔진 바탕 화면 id, uses: { 출처 이름: Set(화면 id) } }
//   결과 = { ids(Set), notes[], unknown[](보기 종류 판정 못 한 화면), before(거르기 전 수, 거른 키가 있을 때만) }
function resolve(keys, ctx) {
  const ids = new Set(), notes = [], unknown = new Set(); let before = 0, narrowed = false;
  for (const raw of keys) {
    const m = /^([^=].*):(cal|feed|matrix|chart)$/.exec(raw), k = m ? m[1] : raw, kind = m ? m[2] : "";
    let got = null;
    if (k === "*전부") got = ctx.all; else if (k === "*엔진") got = ctx.engine; else if (k.startsWith("=")) { notes.push(k.slice(1)); continue; }
    else if (ctx.uses[k]) got = [...ctx.uses[k]]; else { notes.push(k + " — 출처 표에 없음"); continue; }
    if (kind) { const f = filter(got, kind); narrowed = true; before += got.length; f.list.forEach((x) => ids.add(x)); f.unknown.forEach((x) => unknown.add(x)); } else got.forEach((x) => ids.add(x));
  }
  const un = ctx.all.filter((x) => unknown.has(x) && !ids.has(x));
  if (un.length) notes.push("보기 종류를 읽을 수 없어 뺀 화면 " + un.length + "개(명세 없음 — 보기 목록이 코드 안에만 있음): " + un.join(" "));
  return { ids, notes, unknown: un, before: narrowed ? before : 0 };
}
module.exports = { views, filter, resolve };
