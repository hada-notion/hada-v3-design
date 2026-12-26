// 추가 창에서 여럿 것을 한 번에 적기 — 메뉴 구성의 add.mates. 어느 메뉴인지 모른다(고를 보기 · 같아야 할 열 · 이미 적은 것을 셀 보기가 모두 구성에 있음).
//   matesOf(M 구성, { id 이 줄, by 주인을 적을 칸, day 이 줄의 날짜, read(보기, 기간) → Promise({ ok, rows }) }) → Promise(null 못 읽음 | { fields 추가 창에 덧붙일 칸, rows(적은 값) → 함께 적을 줄 id들, items(적은 값) → 저장할 값들(이 줄이 먼저) })
//     M = { ask 묶을지 묻는 체크의 이름, name 고르는 칸의 이름, unit, view 고를 보기, face 표지를 가져올 보기, day 날짜 열, label 보일 열, same [열] 이 줄과 값이 같아야 함(첫 열이 비면 묶지 않음), where 조건,
//           own { field 추가 칸, view 그 칸이 고르는 보기, same 열, mine [열], where } = 그 칸을 골랐으면 같은 것을 가진 줄만 · 저장할 때 저마다 제 것으로, done { view, by 줄 열, id 열 } = 이미 적은 것은 뺌 }
//   처음에는 혼자 적음. 묶으면 후보가 모두 골라져 나오고 뺄 것만 뺌. 후보가 없으면 체크도 없음
// 정한 것: 서버 저장소 docs/결정/화면/수업-세션-학습기록.md · 출결에서-학습기록-적기.md
import { condOf } from "../core/cond.mjs";
import { cellText, idsOf } from "../server/rows.mjs";

const at = (x, k) => cellText(x.cells[k]), TOGETHER = "together", MATES = "mates";
export async function matesOf(M, o) {
  const span = { from: o.day, to: o.day }, O = M.own, R = await Promise.all([o.read(M.view, span), o.read(M.done.view, span), o.read(O.view)]); if (R.some((r) => !r.ok)) return null;
  const [all, done, owns] = R.map((r) => r.rows), me = all.find((x) => x.row === o.id), fits = condOf(M.where), okOwn = condOf(O.where), used = new Set(done.map((x) => at(x, M.done.by) + " " + at(x, M.done.id)));
  const near = !me || !at(me, M.same[0]) ? [] : all.filter((x) => x !== me && M.same.every((k) => at(x, k) === at(me, k)) && fits((k) => at(x, k))).sort((a, b) => at(a, M.label).localeCompare(at(b, M.label), "ko"));
  /* 이 줄의 것과 같은 것(교재) 가운데 그 학생의 것 */
  const ownOf = (x, pick) => { const p = owns.find((q) => q.row === pick), col = O.mine.find((k) => at(x, k)); return p && col && owns.find((q) => at(q, O.same) === at(p, O.same) && at(q, col) === at(x, col) && okOwn((k) => at(q, k))); };
  const list = (pick) => (!pick ? near : near.filter((x) => { const q = ownOf(x, pick); return q && !used.has(x.row + " " + q.row); })), of = (get) => list(get(O.field));
  const rows = (v) => (v[TOGETHER] ? idsOf(String(v[MATES] || "")) : []);
  return {
    fields: near.length ? [{ key: TOGETHER, name: M.ask, input: "체크", when: (get) => of(get).length > 0 }, { key: MATES, name: M.name, input: "고르기", pick: M.view, face: M.face, label: M.label, many: true, need: true, check: true, unit: M.unit, rows: of, when: (get) => get(TOGETHER) === true && of(get).length > 0 }] : [],
    rows,
    items(v) { const { [TOGETHER]: a, [MATES]: b, ...body } = v; return [Object.assign({ [o.by]: o.id }, body)].concat(rows(v).map((id) => Object.assign({ [o.by]: id }, body, body[O.field] ? { [O.field]: ownOf(near.find((x) => x.row === id), body[O.field]).row } : {}))); },
  };
}
