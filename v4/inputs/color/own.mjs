// 학원이 더한 색 — 한 곳에 들고, 색을 고르거나 그리는 모든 자리가 여기를 읽는다. 서버에서 받는 일은 server/options.mjs.
//   takeOwn([{ id 서버 번호, n 이름, hex 색코드, off 사용 중지 }], add) 받은 목록으로 바꿈 · add(이름, 색코드) → Promise{ ok, why } 새 색(없으면 권한 없음)
//   own() → 목록 · adder() → add · ownOf(번호 또는 이름) → 그 색 · byName = 저장은 번호, 보이기는 이름({ as, to } — server/rows.mjs 의 as)
let MINE = [], ADD = null;
export const takeOwn = (list, add) => { MINE = list; ADD = add || null; };
export const own = () => MINE;
export const adder = () => ADD;
export const ownOf = (c) => MINE.find((x) => x.id === c || x.n === c);
export const byName = { as: (t) => (ownOf(t) || { n: t }).n, to: (t) => ({ v: (ownOf(t) || { id: t }).id }) };
