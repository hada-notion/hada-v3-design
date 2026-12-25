// 우선연락처 칸 — 그 학생의 보호자 가운데 한 사람을 고르는 칸. 관의 학생 목록과 전체 관의 학생 표가 같이 씀
//   firstContact(H) → { col 칸, narrow(줄, 열) 그 학생의 보호자만, saved(고친 것들, 저장 약속) 함께 바뀐 줄 다시 읽기, relation 보호자 관계 옵션 }. H = server-list.js 의 own 이 받는 것
//   고르면 고른 보호자의 「우선」 칸을 켬 — 나머지를 끄고 「보호자 연락처」를 바꾸는 것은 서버
// 규칙: 서버 저장소 docs/결정/화면/학생-표-우선연락처.md
import { contactsOf } from "./contacts.mjs?v=44f78d7d";

export const FIRST = "우선연락";
export function firstContact({ STU, option }) {
  const contacts = (row) => contactsOf((k) => STU.cell(row, k)), relation = option("보호자관계", "guardian_relation");
  return {
    relation,
    col: { opts: relation.opts, edit: null, req: true, mark(row, v) {
      const L = contacts(row), x = L.find((y) => y.v === v); if (!L.length) return { why: "보호자를 먼저 추가해 주세요" }; if (!v) return { why: "우선연락처는 비울 수 없습니다 · 다른 보호자를 골라 주세요" };
      return !x ? { why: "이 학생의 보호자에 없는 값입니다" } : { cell: x.on ? null : x.cell };
    } },
    narrow: (row, col) => (col === FIRST ? { opts: () => contacts(row).map((x) => ({ v: x.v, t: x.t, meta: x.meta, c: (relation.opts().find((o) => o.v === x.v) || {}).c })) } : null),
    /* 형제(와 다른 관의 같은 학생)는 보호자를 같이 씀 → 같이 바뀐 줄을 다시 읽음 */
    saved(list, p) {
      const F = list.filter((x) => x.col === FIRST), G = new Set(F.map((x) => STU.val(x.row, "보호자")).filter(Boolean)); if (!G.size) return;
      p.then(() => { const kin = STU.rows().filter((r) => G.has(STU.val(r, "보호자")) && !F.some((x) => x.row === r)); if (kin.length) STU.sync(kin); });
    },
  };
}
/* 전체 관의 학생 표가 쓰는 부품은 이 칸 하나 */
export function acrossStudents(H) {
  const C = firstContact(H);
  return { cols: { [FIRST]: C.col }, narrow: C.narrow, save: (list, back) => { const p = H.STU.save(list, back); C.saved(list, p); return p; } };
}
