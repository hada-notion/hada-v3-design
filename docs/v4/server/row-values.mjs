// 따로 표를 가진 목록(영역 · 과목 …)을 옵션 목록처럼 다룸 — 값 판(고르기 판을 펼친 것)이 쓰는 말을 창구 말로 바꾼다. 어느 메뉴인지 모른다(무엇을 읽는지는 구성의 lists).
//   rowValues(call, P { view, table, up { col 위 목록의 열, c 저장 칸 } }) → { load() → Promise(됐나), of(위) → [{ v 이름, t, c, id, icon · art }] 쓰는 값만 순서대로, off(위) → 사용 중지한 값, edit(위, 바뀜, bare 줄이 아직 없어도 추가할 수 있음) → 고르기 판의 edit 또는 null(고칠 권한이 없음) }
//     위 = 위 목록의 줄 id(없으면 모두). 새 값은 그 아래에 추가. 순서는 전체 차례에서 그 값들의 자리만 서로 바꿈
//   약속은 server/options.mjs 의 edit 와 같음: 부르면 바로 바뀌고, 거절이면 되돌리고 { ok: false, why }
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 창구 판 223
import { byName } from "../inputs/color/own.mjs?v=4afc802b";
import { glyph } from "../icons/glyphs.mjs?v=4afc802b";
import { cellText, say } from "./rows.mjs?v=4afc802b";
import { rowLooks } from "./row-looks.mjs?v=4afc802b";

export function rowValues(call, P) {
  let L = [], tail = Promise.resolve(); const up = P.up || {};
  const at = (x, k) => cellText(x.cells[k]), ask = (op) => Promise.resolve(call(op)).then((r) => r || { ok: false, why: "net" }, () => ({ ok: false, why: "net" })), line = (job) => { const p = tail.then(job); tail = p.catch(() => {}); return p; };
  async function load() { const r = await ask({ op: "slice", name: P.view }); if (r.ok) L = r.rows.slice().sort((a, b) => at(a, "순서") - at(b, "순서") || at(a, "이름").localeCompare(at(b, "이름"), "ko", { numeric: true })); return !!r.ok; }
  const under = (to) => L.filter((x) => !to || !up.col || at(x, up.col) === to), used = (x) => at(x, "사용") !== "false", find = (v) => L.find((x) => at(x, "이름") === v), bad = async (r) => { await load(); return { ok: false, why: say(r.why) }; };
  const face = (x) => { const i = at(x, "아이콘"); return { v: at(x, "이름"), t: at(x, "이름"), c: byName.as(at(x, "색") || at(x, "영역색")), id: x.row, ...(i && { icon: i, art: glyph(i) }) }; };
  /* 한 칸: 화면을 먼저 바꾸고 보냄 */
  function put(v, k, to) {
    const x = find(v), c = x && x.cells[k]; if (!c || !c.src) return Promise.resolve({ ok: false, why: "이미 없는 값입니다" }); x.cells[k] = Object.assign({}, c, { v: to, text: undefined });
    return line(async () => { const r = await ask({ op: "edits", items: [{ src: c.src, value: to, expect: cellText(c) }] }); return r.ok ? { ok: true } : bad(r); });
  }
  const told = (p, done) => p.then((r) => { if (r.ok) done(); return r; });
  function add(to, name, done) {
    const was = find(name); if (was && !used(was) && (!to || !up.col || at(was, up.col) === to)) return told(put(name, "사용", "true"), done);
    if (was) return Promise.resolve({ ok: false, why: "같은 이름이 이미 있습니다" });
    const ord = String(L.reduce((m, x) => Math.max(m, +at(x, "순서") || 0), 0) + 1); L = L.concat({ row: "", cells: { 이름: { v: name }, 순서: { v: ord }, 사용: { v: "true" }, ...(up.col && { [up.col]: { v: to } }) } });
    return told(line(async () => { const r = await ask({ op: "create", items: [{ t: P.table, values: Object.assign({ name, ord }, up.c && { [up.c]: to }) }] }); if (!r.ok) return bad(r); await load(); return { ok: true }; }), done);
  }
  const drop = (v, check) => { const x = find(v); return !x ? Promise.resolve({ ok: false, why: "이미 없는 값입니다" }) : (check || (L = L.filter((y) => y !== x)), line(async () => { const r = await ask({ op: "dropOption", t: P.table, id: x.row, ...(check && { check: true }) }); if (r.ok) return { ok: true }; if (!check) L = L.concat(x); return { ok: false, why: say(r.why) }; })); };
  function edit(to, done, bare) {
    const E = rowLooks(call, L, done) || (bare && !L.length ? {} : null); if (!E) return null;
    return Object.assign(E, { add: (t) => add(to, t, done), name: (v, t) => told(put(v, "이름", t), done), off: (v) => told(put(v, "사용", "false"), done), check: (v) => drop(v, true), remove: (v) => told(drop(v), done) });
  }
  return { load, edit, of: (to) => under(to).filter(used).map(face), off: (to) => under(to).filter((x) => !used(x)).map(face) };
}
