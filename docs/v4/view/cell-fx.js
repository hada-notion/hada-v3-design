// 표가 내는 '값 묶음' 효과 한 곳 — 복사 · 붙여넣기 · 지우기 · 채우기. 어느 메뉴의 표인지 모른다.
//   cellFx({ tbl() 표, cols() 열 선언들(숨긴 열까지), noun 줄 이름, make 추가할 수 있는 표면(page.js list.make), text(줄, 열), value(줄, 열), est(줄, 열) 추정 값 글, change([{ row, col, v }]) → 바뀐 칸 수, notice,
//            have() → [열쇠 글] 이미 있는 줄 · 저장 안 된 줄의 것, put({ set, add, say }) 붙인 것을 한 묶음으로 넣음(set · add = paste/logic.mjs plan, say = 끝 알림에 덧붙일 글들) }) → (효과, 브라우저 이벤트) → 맡은 효과였나
//   복사 = 글 + 우리 표 표시(paste/own.mjs)를 copy 이벤트에 담음. 붙여넣기 = 그 표시가 있으면 우리 표에서 온 것, 없으면 밖에서 온 글(대표 261223)
//   붙여넣기는 창 없이 표에서 바로: 있는 줄에 겹치면 고치기 · 새 줄이 생기거나 이름이 덮이면 한 번만 물음 · 취소하면 아무것도 넣지 않음
// 원본: tools/menus/parts/grid-lib.js csCopy · csPaste · csClear · csFill
import { ask } from "../core/ask.js?v=309ca3db";
import { check as checkText } from "../inputs/text/logic.mjs?v=309ca3db";
import { plan } from "../paste/logic.mjs?v=309ca3db";
import { cellFor, pack, TYPE, unpack } from "../paste/own.mjs?v=309ca3db";
import { textRows } from "../paste/read.mjs?v=309ca3db";

const SKIP = 3;   /* 뺀 머리글을 이름으로 알리는 수 */
const quote = (t) => (/[\t\n"]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t);
export function cellFx(o) {
  const unit = (o.make && o.make.unit) || "줄", check = (c, t) => (c.input === "날짜" ? { v: t, err: "" } : checkText(c.input === "긴글" ? Object.assign({}, c, { kind: "긴글" }) : c, t));   /* 날짜는 paste/values.mjs 가 이미 봄 */
  /* 끝 알림 · 물음에 덧붙이는 글 */
  const says = (p) => [p.dup && "이미 있는 " + o.noun + " " + p.dup + unit + " 뺌", p.pick && "고르는 칸이라 뺀 값 " + p.pick + "개", p.ro && "못 고치는 칸이라 뺀 값 " + p.ro + "개", p.skip.length && "넣지 않은 열: " + p.skip.slice(0, SKIP).join(", ") + (p.skip.length > SKIP ? " 외 " + (p.skip.length - SKIP) : "")].filter(Boolean);
  /* 고칠 수 있는 칸이 하나도 없으면 몇 칸인지 대신 어디서 고치는지 */
  const shut = (keys) => { const L = o.cols().filter((c) => keys.includes(c.key)), c = L.find((x) => x.ro || x.once); return c && L.every((x) => x.ro || x.once) ? String(c.ro || c.once) : ""; };
  async function paste(f, clip) {
    const g = unpack(clip.getData(TYPE)) || textRows(clip.getData("text/plain")), S = o.tbl().state(); if (!g.length) return o.notice("붙여 넣을 글이 없습니다");
    const one = g.length === 1 && g[0].length === 1 && f.row !== undefined; if (one && shut(f.cols)) return o.notice(shut(f.cols)); if (one) g.splice(0, 1, ...f.rows.map(() => f.cols.map(() => g[0][0])));   /* 값 하나 = 고른 범위에 모두 */
    const make = (fresh) => plan(g, { cols: o.cols(), order: S.order, rows: S.rows, at: f.row === undefined ? null : { row: f.row, col: f.col }, fresh, one, need: o.make ? o.make.need : [], value: o.value, check, keys: o.make && o.make.keys, have: o.have() });
    let p = make(false); if (p.why) return o.notice(p.why);
    const no = !o.make ? "이 표에는 줄을 추가할 수 없습니다" : (o.make.why && o.make.why()) || "", can = (q) => { if (no && q.add.length) Object.assign(q, { add: [], lost: q.add.length }); return q; };
    can(p); let over = true;
    if (p.clash) {   /* 실수로 이름을 덮어쓰지 않게 */
      const q = can(make(true)), a = await ask({ title: p.clash + unit + "의 " + o.noun + " 이름이 바뀝니다", sub: "이미 " + o.noun + " 이름이 있는 줄 위에 붙였습니다", ok: q.add.length ? "새로 추가" : "이 자리에 덮어쓰기", alt: q.add.length ? "이 자리에 덮어쓰기" : "",
        lines: [q.add.length && "새로 추가하면 " + q.add.length + unit + "이 표 아래에 들어갑니다" + (q.dup ? "(" + q.dup + unit + "은 이미 있어 뺌)" : ""), "덮어쓰면 " + p.clash + unit + "의 이름이 바뀝니다" + (p.add.length ? "(넘친 " + p.add.length + unit + "은 새로 추가)" : "")].filter(Boolean) });
      if (!a) return; over = a === "alt" || !q.add.length; if (!over) p = q;
    } else if (p.add.length) {
      const sum = p.set.length ? ["겹치는 줄은 그 자리에서 고칩니다"] : [];
      if (!(await ask({ title: p.add.length + unit + " 새로 추가할까요?", lines: sum.concat(says(p)), ok: "추가" }))) return;
    }
    if (over && !one && p.set.length) o.tbl().send({ type: "pasted", rows: g.length, cols: g[0].length });
    o.put({ set: p.set, add: p.add, say: says(p).concat(p.lost ? p.lost + unit + "은 추가하지 못함 · " + no : []) });
  }
  function copy(f, clip) {
    const C = Object.fromEntries(o.cols().map((c) => [c.key, c])), cells = f.rows.map((r) => f.cols.map((c) => cellFor(C[c], o.value(r, c), o.text(r, c), o.est ? o.est(r, c) : "")));
    clip.setData("text/plain", cells.map((r) => r.map((x) => quote(x.t)).join("\t")).join("\n")); clip.setData(TYPE, pack(cells)); o.notice("복사함 · " + f.n + "칸");
  }
  return (f, e) => {
    if (f.t === "copy") copy(f, e.clipboardData);
    else if (f.t === "paste") paste(f, e.clipboardData);
    else if (f.t === "clear") { const n = o.change(f.rows.flatMap((row) => f.cols.map((col) => ({ row, col, v: "" })))); o.notice((!n && shut(f.cols)) || "지움 · " + n + "칸"); }
    else if (f.t === "fill") { const src = f.from.rows, m = src.length, list = [];   /* 원본 범위의 값을 같은 차례로 되풀이 */
      f.to.rows.forEach((row, a) => f.to.cols.forEach((col) => { const k = f.dir === "down" ? a % m : (m - 1) - ((f.to.rows.length - 1 - a) % m); list.push({ row, col, v: o.value(src[k], col) }); }));
      o.notice("채움 · " + o.change(list) + "칸"); }
    else return false;
    return true;
  };
}
