// 표가 내는 '값 묶음' 효과 한 곳 — 복사 · 붙여넣기 · 지우기 · 채우기. 메뉴의 표와 여러 줄 붙여넣기 창의 표가 같이 쓴다(어느 표인지 모른다).
//   cellFx({ tbl() 표, colOf(열) → 열 선언, text(줄, 열), value(줄, 열), change([{ row, col, v }]) → 바뀐 칸 수, notice, check(열 선언, 글) → { v, err }(없으면 그 칸 입력기의 꼴 검사),
//            over(넘친 줄 [[글 …] …], [열 …]) = 붙여 넣다 표 아래로 넘친 줄을 받음(없으면 넣지 않고 알림에 적음) }) → (효과) → 맡은 효과였나
// 원본: tools/menus/parts/grid-lib.js csCopy · csPaste · csClear · csFill
import { textRows } from "../paste/read.mjs";
import { inputOf } from "./inputs.js";

let clip = "";   /* 브라우저가 클립보드를 읽지 못하게 할 때 쓰는, 이 화면에서 마지막으로 복사한 글 */
export function cellFx(o) {
  const check = o.check || ((c, v) => inputOf(c).check(c, v));
  function paste(f, text) {
    const g = textRows(text), t = o.tbl(), S = t.state(), r0 = S.rows.indexOf(f.row), c0 = S.order.indexOf(f.col); if (!g.length) return;
    const one = g.length === 1 && g[0].length === 1, list = []; let bad = 0;
    const at = (row, col, v) => { if (row === undefined || col === undefined) return; const c = o.colOf(col); if (c.ro) { bad++; return; } const z = check(c, c.input === "긴글" ? v : v.replace(/\s*\n\s*/g, " ")); if (z.err) { bad++; return; } list.push({ row, col, v: z.v }); };
    if (one) f.rows.forEach((row) => f.cols.forEach((col) => at(row, col, g[0][0])));   /* 값 하나 = 고른 범위에 모두 */
    else g.forEach((line, a) => line.forEach((v, b) => at(S.rows[r0 + a], S.order[c0 + b], v)));
    const n = o.change(list), more = one ? [] : g.slice(S.rows.length - r0).filter((l) => l.some((v) => v.trim() !== ""));
    o.notice("붙여넣음 · " + n + "칸" + (bad ? " · 못 넣은 칸 " + bad : "") + (more.length && !o.over ? " · 표 아래로 넘친 " + more.length + "줄은 넣지 않음" : ""));
    if (!one) t.send({ type: "pasted", rows: g.length, cols: g[0].length });
    t.redraw(); if (more.length && o.over) o.over(more, S.order.slice(c0));
  }
  return (f) => {
    if (f.t === "copy") { clip = f.rows.map((r) => f.cols.map((c) => o.text(r, c)).join("\t")).join("\n"); if (navigator.clipboard) navigator.clipboard.writeText(clip).catch(() => {}); o.notice("복사함 · " + f.n + "칸"); }
    else if (f.t === "paste") { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then((x) => paste(f, x || clip), () => paste(f, clip)); else paste(f, clip); }
    else if (f.t === "clear") o.notice("지움 · " + o.change(f.rows.flatMap((row) => f.cols.map((col) => ({ row, col, v: "" })))) + "칸");
    else if (f.t === "fill") { const src = f.from.rows, m = src.length, list = [];   /* 원본 범위의 값을 같은 차례로 되풀이 */
      f.to.rows.forEach((row, a) => f.to.cols.forEach((col) => { const k = f.dir === "down" ? a % m : (m - 1) - ((f.to.rows.length - 1 - a) % m); list.push({ row, col, v: o.value(src[k], col) }); }));
      o.notice("채움 · " + o.change(list) + "칸"); }
    else return false;
    return true;
  };
}
