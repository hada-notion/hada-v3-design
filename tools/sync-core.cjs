// 구역 복사 공통(frame-sync · table-sync가 씀): 원본 파일의 표시 구역(▼ ~ ▲)을 대상 파일에 그대로 복사하되,
// 구역 안 "자리"(<!-- ○자리:이름 --> ~ <!-- ●자리:이름 -->)는 대상 파일 내용을 그대로 둔다(화면 몫).
const fs = require("fs");
const HOLE = /<!-- ○자리:([^ —>]+)[^>]*-->\n?([\s\S]*?)(?=<!-- ●자리:\1 -->)/g;
const holes = (t) => { const o = {}; for (const m of t.matchAll(HOLE)) o[m[1]] = m[2]; return o; };
const get = (s, r, f, what) => { const i = s.indexOf(r.a), j = s.indexOf(r.b); if (i < 0 || j < i) throw new Error(f + ": " + what + " 구역 표시 없음 — " + r.k); return [i, j + r.b.length]; };
const fill = (srcReg, tgtReg, f, k) => { const H = holes(tgtReg), need = Object.keys(holes(srcReg)); for (const n of need) if (!(n in H)) throw new Error(f + ": " + k + " 구역에 자리 없음 — " + n);
  return srcReg.replace(HOLE, (all, n, body) => all.slice(0, all.length - body.length) + H[n]); };
// o = { dir, src, targets, regions, what('틀'·'표'), tool(안내에 쓸 명령), check }
function run(o) {
  const src = fs.readFileSync(o.dir + o.src, "utf8"); let bad = 0;
  for (const f of o.targets) {
    const t0 = fs.readFileSync(o.dir + f, "utf8"); let t = t0;
    for (const r of o.regions) { const [i, j] = get(src, r, o.src, o.what), [x, y] = get(t, r, f, o.what); t = t.slice(0, x) + fill(src.slice(i, j), t.slice(x, y), f, r.k) + t.slice(y); }
    if (t === t0) { if (!o.check) console.log("같음", f); continue; }
    if (o.check) { bad++; console.log("✗ " + o.what + "가 원본과 다름:", f, "— node " + o.tool); continue; }
    fs.writeFileSync(o.dir + f, t); console.log("복사함", f);
  }
  return bad;
}
module.exports = { run, holes, HOLE, fill, get };
