// 많이 고르기의 계산 — 줄 하나에 이어진 것을 수십 개까지 고름(시간표의 학생). 묶음으로 나눈 체크 목록 + 묶음이나 하나를 찾아 넣기. 무엇을 고르는지 모른다(모두 구성의 many).
//   P(구성) = { name, unit, from { view 고를 자료, id, name, end 이 날까지만(없어도 됨), branch 관 열(group 이 없을 때), tag { 열: 덧붙일 글 } 값이 참이면 }, group { by 고를 자료의 열, view, name, branch }(없으면 묶지 않음), … }
//   R(읽은 값) = { list [{ k, name, g 묶음 id }], groups Map(id → 고르기 선택지), on Set 고른 것, seen Set 고르지 않았어도 보일 것, own Set 먼저 놓을 묶음(없어도 됨), lock }
//   pool(P, 줄들, { groups, at(줄, 열), day, branch, face }) → list · cells(R) → 칸(cells/draw.js) · adds(P, R, 칸들) → 찾기 선택지 · took(R, 고른 값) → 켤 k 들(보이게도 함) · regrow(R, 칸들) → 다시 센 칸(켜고 끈 것은 그대로) · edits(칸들, k 들) → 켤 것만 · apply(칸들, 바뀐 것) · picked(칸들) → k 들
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 202 · docs/결정/화면/많이-고르는-연결.md
export const ON = "체크";
const byName = (x, y) => x.localeCompare(y, "ko", { numeric: true });
export function pool(P, rows, { groups, at, day, branch, face }) {
  const F = P.from, G = P.group;
  return rows.map((x) => ({ k: at(x, F.id), name: at(x, F.name), g: G ? at(x, G.by) : "", end: F.end ? at(x, F.end).slice(0, 10) : "", hall: F.branch ? at(x, F.branch) : "", more: Object.entries(F.tag || {}).filter(([c]) => at(x, c) === "true").map(([, t]) => " · " + t).join(""), face: G ? null : face(F.view, x) }))
    .filter((x) => x.k && (!x.end || x.end >= day) && (G ? groups.has(x.g) : !x.hall || x.hall.includes(branch)));
}
export const cells = (R) => R.list.filter((x) => R.on.has(x.k) || R.seen.has(x.k))   /* 처음에는 고른 것만(대표 261224), 나머지는 찾아서 */
  .sort((x, y) => (R.own ? R.own.has(y.g) - R.own.has(x.g) : 0) || (x.g && byName(R.groups.get(x.g).t, R.groups.get(y.g).t)) || byName(x.g, y.g) || byName(x.name, y.name))
  .map((x) => ({ k: x.k, t: "", ...(x.g ? { g: x.g, head: R.groups.get(x.g), all: R.list.filter((y) => y.g === x.g).length } : {}), name: x.name + x.more, state: R.on.has(x.k) ? ON : "", tip: x.name, lock: R.lock || "" }));
export const picked = (D) => D.filter((c) => c.state).map((c) => c.k);
export function adds(P, R, D) {
  const on = new Set(picked(D)), L = R.list.filter((x) => !on.has(x.k)).sort((x, y) => byName(x.name, y.name));
  const heads = [...R.groups.values()].map((c) => Object.assign({}, c, { n: L.filter((x) => x.g === c.v).length })).filter((c) => c.n).sort((x, y) => byName(x.t, y.t)).map((c) => Object.assign(c, { group: P.group.name, meta: c.n + P.unit }));
  return heads.concat(L.map((x) => { const f = x.g ? R.groups.get(x.g) : x.face; return { v: x.k, t: x.name, c: f.c, mark: f.mark, group: P.name, meta: x.g ? f.t : "" }; }));   /* 이름이 같아도 어느 묶음인지 아이콘 · 색으로(대표 261224) */
}
export function took(R, v) { const L = R.list.filter((x) => (x.g && x.g === v) || x.k === v); L.forEach((x) => R.seen.add(x.k)); return L.map((x) => x.k); }
export const regrow = (R, D) => { const was = new Map(D.map((c) => [c.k, c.state])); return cells(R).map((c) => (was.has(c.k) ? Object.assign(c, { state: was.get(c.k) }) : c)); };
export const edits = (D, ks) => D.filter((c) => ks.includes(c.k) && c.state !== ON).map((c) => ({ k: c.k, was: c.state, v: ON }));
export const apply = (D, E) => { const V = new Map(E.map((x) => [x.k, x.v])); return D.map((c) => (V.has(c.k) ? Object.assign({}, c, { state: V.get(c.k) }) : c)); };
