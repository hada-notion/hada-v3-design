// 엔진 조각(parts/core/*.txt) 읽기: 조각 안의 틀 구역(▼틀:이름 ~ ▲틀:이름)은 조각에 글을 두지 않고 '자리 조각'만 둔다.
// 읽을 때 틀 원본 project/Full.dc.html 의 그 구역에 조각의 자리(○자리 ~ ●자리) 내용을 채워 펼친다 — 틀 글은 Full 한 곳에만 산다(대표 261213 "틀 통합").
// 자리가 없는 구역(css · 위 · 채팅 · 메뉴 · 코드)은 표시 두 줄만 남음. 쓰는 곳: tools/menus/assemble.cjs · tools/std/build-std.cjs · tools/parts-check.cjs
const fs = require("fs"), path = require("path"), { fill, get } = require("../../../sync-core.cjs");
const NOTE = "원본 Full.dc.html · tools/frame-sync.cjs가 복사 — 여기서 고치지 말 것";
const R = [["css", "/* ▼틀:css " + NOTE + " */", "/* ▲틀:css */"], ["위", "<!-- ▼틀:위 " + NOTE + " -->", "<!-- ▲틀:위 -->"], ["타이틀", "<!-- ▼틀:타이틀 " + NOTE + " -->", "<!-- ▲틀:타이틀 -->"], ["본문", "<!-- ▼틀:본문 " + NOTE + " -->", "<!-- ▲틀:본문 -->"], ["채팅", "<!-- ▼틀:채팅 " + NOTE + " -->", "<!-- ▲틀:채팅 -->"], ["메뉴", "  // ▼틀:메뉴 " + NOTE, "  // ▲틀:메뉴"], ["코드", "  // ▼틀:코드 " + NOTE, "  // ▲틀:코드"]].map(([k, a, b]) => ({ k, a, b }));
const FULL = path.join(__dirname, "..", "..", "..", "..", "project", "Full.dc.html");
let cache = null;
function expand(text, file) {
  if (!text.includes("▼틀:")) return text;
  const src = cache || (cache = fs.readFileSync(FULL, "utf8"));
  for (const r of R) { if (!text.includes(r.a)) continue; if (!text.includes(r.b)) { const [i, j] = get(src, r, "Full.dc.html", "틀"), x = text.indexOf(r.a); text = text.slice(0, x) + src.slice(i, j - r.b.length); continue; } const [i, j] = get(src, r, "Full.dc.html", "틀"), [x, y] = get(text, r, file, "틀"); text = text.slice(0, x) + fill(src.slice(i, j), text.slice(x, y), file, r.k) + text.slice(y); }
  return text;
}
module.exports = { expand, readCore: (file) => expand(fs.readFileSync(file, "utf8"), file), R };
