// 표에 붙여넣기 — 작동 층(그리기 없음). 붙인 글(줄 × 칸)을 보고 '있는 줄의 어느 칸을 무엇으로 · 새 줄은 무엇으로'만 정한다. 묻기 · 저장은 부르는 쪽(view/cell-fx.js). 어느 메뉴인지 모른다.
//   plan([[칸]], o) → { set [{ row, col, v }], add [{ 열: v }], dup 이미 있어 뺀 새 줄 수, pick 고르는 칸이라 뺀 값 수, ro 못 고치는 칸이라 뺀 값 수, skip [넣지 않은 머리글], clash 이름이 달라지는 줄 수, why 넣을 수 없는 까닭 }
//     칸 = 글(밖에서 온 것) 또는 { t, k, v }(우리 표에서 복사한 것 — own.mjs). 밖에서 온 것은 직접 적는 칸만 받고, 고르는 칸(고르기 · 체크)은 우리 표의 같은 종류 칸에서만 받음
//     v = 값 그대로 또는 틀린 값 { t 적힌 글, err 까닭 }(버리지 않고 그 칸에 빨강으로 남길 것)
//     o = { cols [열 선언 — 숨긴 열까지], order [보이는 열], rows [보이는 줄], at { row, col } 고른 칸(없으면 모두 새 줄 · 첫 보이는 열부터), fresh 고른 칸이 있어도 모두 새 줄로, one 값 하나를 고른 범위에 모두 넣는 중(머리글 · 이름 달라짐을 보지 않음),
//           need [꼭 넣는 열], value(줄, 열), check(열 선언, 글) → { v, err } 꼴 검사, keys(값) → [같은 줄로 볼 글], have [이미 있는 줄들의 것] }
//   머리글까지 복사한 것(첫 줄의 글이 열 이름과 맞음) = 열 이름으로 맞추고 모두 새 줄. 이름표(label) · 다른 이름(names) 모두 봄 — 이름표가 먼저
// 짝 짓기 원본 = tools/menus/students/stu-block.js bkAutoMap
import { CHECK, GUESS, kindOf, take } from "./own.mjs?v=5d0384d5";
import { tidy } from "./values.mjs?v=5d0384d5";

export const MAX = 1000;   /* 한 번에 받는 줄 수 */
const norm = (s) => String(s || "").replace(/[\s_\-·().*]/g, "").toLowerCase(), blank = (t) => String(t || "").trim() === "", none = (x) => blank(x.t) && x.v !== "true";
export const empty = (v) => v == null || v === false || (typeof v !== "object" && String(v).trim() === "");

export function plan(cells, o) {
  const own = typeof cells[0][0] !== "string", g = own ? cells : cells.map((r) => r.map((t) => ({ t, k: "", v: "" })));
  const colOf = Object.fromEntries(o.cols.map((c) => [c.key, c])), nameOf = {}, seen = new Map();
  o.cols.forEach((c) => (c.names || []).forEach((n) => { nameOf[norm(n)] = c.key; })); o.cols.forEach((c) => { nameOf[norm(c.label)] = c.key; });
  const out = { set: [], add: [], dup: 0, pick: 0, ro: 0, skip: [], clash: 0, why: "" };
  /* 글 → 값 또는 { t, err }. 같은 글은 한 번만 살핌 */
  function look(c, t) {
    const id = c.key + "|" + t; if (seen.has(id)) return seen.get(id);
    const z = tidy(c, t), r = z.err ? z : o.check(c, z.t), v = r.err ? { t: String(t).trim(), err: r.err } : r.v; seen.set(id, v); return v;
  }
  /* 칸 하나 → 넣을 것, 받지 않는 값이면 undefined(셈) */
  function get(c, x) {
    if (c.ro) { if (!blank(x.t)) out.ro++; return undefined; }
    const v = kindOf(c) || (c.input === "날짜" && x.k === GUESS) ? take(c, x) : x.k === CHECK ? undefined : look(c, x.t);   /* 고르는 값을 글 칸에 = 이름 글자 · 체크는 이름이 없음 */
    if (v === undefined && !none(x)) out.pick++;
    return v;
  }
  const heads = g[0].map((x) => x.t), first = heads.filter((t) => !blank(t)), hit = first.filter((t) => nameOf[norm(t)]), head = !own && !o.one && (hit.length > 1 || (g.length > 1 && hit.length === 1 && (first.length === 1 || o.need.includes(nameOf[norm(hit[0])]))));
  if (head && !g.slice(1).some((r) => !r.every(none))) return Object.assign(out, { why: "머리글만 있고 넣을 줄이 없습니다" });
  if (g.length > MAX + 1) return Object.assign(out, { why: "한 번에 " + MAX + "줄까지 넣을 수 있습니다 · 지금 " + g.length + "줄 — 나누어 넣어 주세요" });

  const at = head || o.fresh ? null : o.at, r0 = at ? o.rows.indexOf(at.row) : o.rows.length, c0 = o.at && !head ? o.order.indexOf(o.at.col) : 0, used = new Set();
  const map = head ? heads.map((t) => { const k = nameOf[norm(t)]; if (blank(t)) return ""; if (!k || used.has(k) || colOf[k].ro) { out.skip.push(String(t).trim()); return ""; } used.add(k); return k; }) : o.order.slice(c0);
  const lines = g.slice(head ? 1 : 0), over = lines.slice(o.rows.length - r0).filter((r) => !r.every(none));

  // ── 있는 줄에 겹치는 부분 ──
  lines.slice(0, o.rows.length - r0).forEach((line, a) => line.forEach((x, b) => {
    const row = o.rows[r0 + a], c = colOf[map[b]], v = c && get(c, x), t = x.t; if (v === undefined) return; out.set.push({ row, col: c.key, v });
    if (c.key === o.need[0] && lines.length > 1 && !o.one && !blank(t) && !empty(o.value(row, c.key)) && String(o.value(row, c.key)).trim() !== t.trim()) out.clash++;
  }));

  // ── 새 줄(이미 있는 줄 · 앞서 붙인 줄과 같은 것은 뺌) ──
  const old = new Set(o.have);
  over.forEach((line) => {
    const v = {}, good = {};
    line.forEach((x, b) => { const c = colOf[map[b]], z = c && !none(x) ? get(c, x) : undefined; if (empty(z)) return; v[c.key] = z; if (typeof z !== "object") good[c.key] = z; });
    if (!Object.keys(v).length) return;
    const K = o.keys ? o.keys(good) : []; if (K.some((k) => old.has(k))) { out.dup++; return; } K.forEach((k) => old.add(k));
    out.add.push(v);
  });
  return out;
}
