// 메뉴 구성의 실행(acts) → 줄 메뉴의 일(view/page.js jobs). 어느 메뉴인지 모른다.
//   actJobs(L, { STU 줄(server/rows.mjs), call 창구, H 물을 창의 재료(form.js), branch() 지금 관 }) → [일]. 일 = page.js 의 일 + { fits(줄) 그 줄에 맞는가, many 여러 줄도, danger 빨간 글, more 목록이 바뀔 수 있어 뒤에 다시 읽음, open(o) 물을 칸이 있으면 창을 엶 }
//     하는 일은 하나: set 칸 값(되돌리기 됨) · turn 후보 가운데 다음 값(되돌리기 됨) · op 창구 말(줄마다 한 번 · 되돌리기 없음 — make { table, as, set } 가 있으면 물은 값으로 그 표에 하나를 먼저 만들어 그 id 를 as 로 같이 보냄) · add 딸린 줄 추가(되돌리기 = 휴지통) · drop 딸린 줄 휴지통(되돌리기 됨) · blocks 수강의 시간표 블록을 캘린더 창에서 고름 · copy [열] 그 열들을 그대로 옮긴 새 줄(물은 칸이 덮어씀 · 되돌리기 = 휴지통)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 160 · 161
import { condOf } from "../core/cond.mjs?v=5666e7e4";
import { ymd } from "../core/span.mjs?v=5666e7e4";
import { cellText, idsOf, say } from "../server/rows.mjs?v=5666e7e4";
import { askForm } from "./form.js?v=5666e7e4";
import { blockWin } from "./block-win.js?v=5666e7e4";

export function actJobs(L, X) {
  const { STU, call } = X, text = (row) => (k) => cellText(STU.cell(row, k)), send = (op) => Promise.resolve(call(op)).then((r) => r || { ok: false, why: "net" }, () => ({ ok: false, why: "net" }));
  const bad = (r) => ({ ok: false, why: say(r.why), net: r.why === "net" }), put = async (op, items) => { const r = await send({ op, items }); return r.ok ? { ok: true } : bad(r); };
  /* 줄마다 한 번씩. 연결이 끊기면 멈추고, 거절된 줄은 까닭을 모음 */
  async function each(rows, one) {
    const items = [], why = []; let n = 0;
    for (const row of rows) { const r = await one(row); if (r.ok) { n++; items.push(...(r.items || [])); } else { why.push(say(r.why)); if (r.net || r.why === "net") break; } }
    return n ? { ok: true, items, n, say: why.length ? "못 한 것 " + (rows.length - n) + " · " + why[0] : "" } : { ok: false, why: why[0] };
  }
  const KIND = {
    set: (a) => ({ icon: "check", numbers: false,
      async run(rows, x) {
        const V = Object.assign({}, a.set, x.t), list = rows.flatMap((row) => Object.entries(V).map(([col, v]) => ({ row, col, was: STU.val(row, col), v: v == null ? "" : v === "true" ? true : v === "false" ? false : v }))), r = await STU.save(list), lost = new Set((r.lost || []).map((n) => list[n].row)), n = rows.length - (r.ok ? 0 : lost.size);
        return n ? { ok: true, items: list.filter((q) => !lost.has(q.row)), n, say: r.ok ? "" : r.why } : r;
      },
      back: (items, rows, undo) => STU.save(items.map((q) => ({ row: q.row, col: q.col, v: undo ? q.was : q.v })), undo) }),
    /* turn { op, by, now, days, col } — 창구가 준 후보(days) 가운데 지금 값(now) 다음 것을 col 에 적음. 끝이면 처음으로(과제 제출일 '조정' — 서버 저장소 docs/결정/제품/과제-제출일-자동-조정.md). 되돌리기 됨 */
    turn: (a) => ({ icon: "check", numbers: false, more: true,
      async run(rows) {
        const T = a.turn, list = [], why = [];
        for (const row of rows) { const r = await send({ op: T.op, [T.by]: row.slice(4) }); if (!r.ok) { why.push(say(r.why)); if (r.why === "net") break; continue; } const D = r[T.days] || [], v = D[(D.indexOf(r[T.now]) + 1) % (D.length || 1)]; if (v) list.push({ row, col: T.col, was: STU.val(row, T.col), v }); else why.push(T.none || "고를 날이 없습니다"); }
        if (!list.length) return { ok: false, why: why[0] };
        const r = await STU.save(list), lost = new Set((r.lost || []).map((n) => list[n].row)), n = list.length - (r.ok ? 0 : lost.size);
        return n ? { ok: true, items: list.filter((q) => !lost.has(q.row)), n, say: r.ok ? (why.length ? "못 한 것 " + (rows.length - n) + " · " + why[0] : "") : r.why } : r;
      },
      back: (items, rows, undo) => STU.save(items.map((q) => ({ row: q.row, col: q.col, v: undo ? q.was : q.v })), undo) }),
    op: (a) => ({ icon: a.make ? "plus" : "check", numbers: true, more: true,
      async run(rows, x) {
        let v = x.v, fresh = null; if (a.make) { const r = await send({ op: "create", branch: X.branch(), items: [{ t: a.make.table, values: Object.assign({}, a.make.set, v) }] }); if (!r.ok) return bad(r); fresh = [{ t: a.make.table, id: r.made[0].id }]; v = { [a.make.as]: fresh[0].id }; }
        const r = await each(rows, (row) => STU.run(([id]) => Object.assign({ op: a.op, [a.by]: id }, a.args, v), [row])); if (fresh && !r.ok) await put("trash", fresh); return r;   /* 한 줄도 못 하면 새로 만든 것을 거둠 */
      } }),
    add: (a) => ({ icon: "plus", more: true,
      run: (rows, x) => each(rows, async (row) => { const r = await send({ op: "create", branch: X.branch(), items: [{ t: a.add.table, values: Object.assign({ [a.add.by]: row.slice(4) }, x.v) }] }); return r.ok ? { ok: true, items: r.made.map((m) => ({ t: a.add.table, id: m.id })) } : r; }),
      back: (items, rows, undo) => put(undo ? "trash" : "restore", items) }),
    drop: (a) => ({ icon: "undo", more: true,
      run: (rows) => each(rows, async (row) => { const items = idsOf(text(row)(a.drop.id)).map((id) => ({ t: a.drop.table, id })), r = await put("trash", items); return r.ok ? { ok: true, items } : r; }),
      back: (items, rows, undo) => put(undo ? "restore" : "trash", items) }),
    /* blocks { op, by, list, mine, eq, cls, name, who, from } — 그 수강이 들어갈 시간표 블록을 가운데 창의 주간 캘린더에서 고르고 한 번에 저장(block-win.js). 저장은 창이 하고, 여기서는 목록을 다시 읽게만 함 */
    blocks: () => ({ icon: "check", numbers: false, more: true, run: async (rows, x) => (x && x.saved ? { ok: true, items: [], n: 1 } : { ok: false, why: "" }) }),
    copy: (a) => ({ icon: "plus", more: true,
      async run(rows, x) { const items = []; for (let n = 0; n < rows.length; n += 9) { const r = await STU.add(rows.slice(n, n + 9).map((row) => Object.assign(Object.fromEntries(a.copy.map((k) => [k, STU.val(row, k)]).filter(([, v]) => v !== "")), x.t))); if (!r.ok) return items.length ? { ok: true, items, n: items.length, say: "못 한 것 " + (rows.length - items.length) + " · " + r.why } : r; items.push(...r.rows.map((q) => q.row)); } return { ok: true, items, n: items.length }; },
      back: (items, rows, undo) => (undo ? STU.trash(items, true) : STU.restore(items)) }),
  };
  return (L || []).map((a) => {
    const kind = Object.keys(KIND).find((k) => a[k]); if (!kind) return null;
    const J = KIND[kind](a), Q = a.ask, ask = Q && !(Q.fields || []).length, hit = (row) => condOf(a.when, ymd(new Date()))(text(row));
    const job = (x) => Object.assign({}, J, { key: a.key, at: a.at || "", label: a.name, done: a.name, many: !!a.many, adds: !!(a.add || a.copy), danger: a.tone === "danger", fits: hit, icon: a.tone === "danger" ? "x" : J.icon,
      run: (rows, sure) => (ask && !sure ? Promise.resolve({ ask: { title: Q.title, sub: Q.note, ok: a.name } }) : J.run(rows, x || { v: {}, t: {} })) });
    return Object.assign(job(), a.blocks ? { first: true /* 새 줄이 저장되면 바로 엶(view/page.js send) */, open: async (rows, o) => { for (let n = 0; n < 4 && !(text(rows[0])(a.blocks.cls) && text(rows[0])(a.blocks.who)) && STU.sync; n++) { if (n) await new Promise((ok) => setTimeout(ok, 500)); await Promise.resolve(STU.sync(rows)).catch(() => {}); }   /* 막 만든 줄은 서버 값이 아직 없음 — 읽힐 때까지 */ return blockWin(X, { home: o.home, at: o.at, notice: o.notice || (() => {}), id: rows[0].slice(4), of: text(rows[0]), cfg: a.blocks, done: () => o.run(job({ saved: true, v: {}, t: {} })) }); } } : Q && !ask ? { open: (rows, o) => askForm(X.H, Object.assign({ fields: Q.fields, title: Q.title || a.name, note: Q.note, label: a.name, numbers: J.numbers, of: text(rows[0]) }, o, { run: (v) => o.run(job(v)) })) } : {});
  }).filter(Boolean);
}
