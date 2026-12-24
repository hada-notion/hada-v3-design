// 많이 고르기 부품 — 구성의 many { 부품 이름: P } 를 읽어 딸린 목록 선언으로(그리기 = cells/draw.js, 계산 = many.mjs). 어느 메뉴인지 모른다.
//   manyParts(many, X) → { 부품 이름: 선언 } 있는 줄의 것 — 누르면 바로 저장 · 되돌리기
//   manyNew(P, X, 처음부터 고를 묶음 id(없어도 됨)) → { part 아직 없는 줄의 것(추가 창에 끼움), picked() → [id], save(줄의 칸 값) → 서버 답 }
//     X = { call 창구, id(줄, 열) 서버가 준 값, sync(줄), branch(), lists(보기) → 읽어 둔 줄, face(보기, 줄) → { c, mark } }
//     P(many.mjs 에 더해) = { on { view, by 이 줄의 id 로 거르는 열, id, from, to 이어진 기간(없어도 됨) }, day 이 줄이 시작하는 날의 열, branch 이 줄의 관 열, first 먼저 놓을 묶음 id 들의 열, save { op, by 이 줄의 id, ids 고른 것 모두, day 이날부터, make 새 줄의 칸 값 }, blank 하나도 없어도 됨, none · empty · need · keep(다 뺄 때 덧붙임) · lock 안내 글 }
//     저장은 고른 것 모두를 한 번에(무엇이 늘고 줄었는지는 서버가 셈)
import { cellBoard } from "../cells/draw.js?v=11c67308";
import { dayOf, ymd } from "../core/span.mjs?v=11c67308";
import { cellText, idsOf } from "../server/rows.mjs?v=11c67308";
import { shared, sideRows } from "../server/side-rows.mjs?v=11c67308";
import { boardPart, sender } from "./cell-parts.js?v=11c67308";
import { ON, adds, apply, cells, edits, picked, pool, regrow, took } from "./many.mjs?v=11c67308";

const at = (x, k) => cellText(x.cells[k]), today = () => ymd(new Date());
/* 고를 것 모두 → { list, groups } 또는 null */
const reader = (P, X, send) => async (day, branch) => {
  const r = await send({ op: "slice", name: P.from.view }), G = P.group; if (!r.ok) return null;
  const groups = new Map(G ? X.lists(G.view).filter((x) => !G.branch || at(x, G.branch) === branch).map((x) => [x.row, Object.assign({ v: x.row, t: at(x, "이름") }, X.face(G.view, x))]) : []);
  return { groups, list: pool(P, r.rows, { groups, at, day, branch, face: X.face }) };
};
const texts = (P) => { return { ways: [ON], ph: (P.group ? P.group.name + " 또는 " : "") + P.name + " 추가", none: () => P.none || "", empty: (R) => (!R || R.list.length ? "" : P.empty || "고를 것이 없습니다"), say: (R, D) => picked(D).length + P.unit }; };
export function manyNew(P, X, first) {
  const send = sender(X.call), read = reader(P, X, send), T = texts(P); let D = [];
  const make = () => {
    let R = null; const m = sideRows({ fetch: () => read(today(), X.branch()), take(r) { const ks = () => new Set(first ? r.list.filter((x) => x.g === first).map((x) => x.k) : []); R = Object.assign(r, { on: ks(), seen: ks() }); }, reset() { D = cells(R); } });
    return Object.assign(m, { ways: T.ways, cells: () => D, say: () => T.say(R, D), none: T.none, set(E) { D = apply(D, E); m.draw(); }, adds: { ph: T.ph, empty: () => T.empty(R), opts: () => (R ? adds(P, R, D) : []), pick(v) { const ks = took(R, v); D = regrow(R, D); m.set(edits(D, ks)); } } });
  };
  return { part: { key: "새 줄의 " + P.name, title: P.name, live: shared(make), draw(host, o) { return cellBoard(host, this, o); } }, picked: () => picked(D),
    save: (values) => (picked(D).length || P.blank ? send({ op: P.save.op, [P.save.make]: values, [P.save.ids]: picked(D) }) : Promise.resolve({ ok: false, why: P.need })) };
}
const one = (key, P, X) => {
  const send = sender(X.call), read = reader(P, X, send), T = texts(P), S = P.save, O = P.on;
  return boardPart(X, key, P.name, Object.assign({}, T, {
    word: ["넣음", "뺌"], unit: P.unit, cells, adds: (R, D) => adds(P, R, D), took, regrow,
    async read(row, was) {
      const day = [today(), P.day ? dayOf(X.id(row, P.day)) : ""].sort().pop(), [a, b] = await Promise.all([read(day, (P.branch && X.id(row, P.branch)) || X.branch()), send({ op: "slice", name: O.view, eq: { [O.by]: row.slice(4) } })]); if (!a || !b.ok) return null;   /* 아직 시작하지 않은 줄은 시작하는 날의 것 */
      const till = (x) => (O.to ? dayOf(at(x, O.to)) : ""), on = b.rows.filter((x) => !till(x) || till(x) >= day), has = new Set(on.map((x) => at(x, O.id)));
      return Object.assign(a, { day, on: has, first: was ? was.first : has, seen: new Set(was ? was.first : has) /* 뺀 것은 닫을 때까지 빈 칸으로 남아 다시 켤 수 있음 */, own: was ? was.own : new Set(P.first ? idsOf(X.id(row, P.first)) : []) /* 고르는 동안 묶음의 자리가 움직이지 않게 처음 것 그대로 */, lock: P.lock && on.some((x) => till(x) || (O.from && dayOf(at(x, O.from)) > day)) ? P.lock : "" });
    },
    put(E, row, R) { const on = new Set(R.on); E.forEach((x) => (x.v ? on.add(x.k) : on.delete(x.k))); return on.size || P.blank ? send(Object.assign({ op: S.op, [S.by]: row.slice(4), [S.ids]: [...on] }, S.day && { [S.day]: R.day })) : Promise.resolve({ ok: false, why: [P.need, P.keep].filter(Boolean).join(" · ") }); },
  }));
};
export const manyParts = (many, X) => Object.fromEntries(Object.entries(many || {}).map(([k, P]) => [k, one(k, P, X)]));
