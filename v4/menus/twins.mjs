// 이름이 같은 다른 사람을 가르는 글(계산만). twins([{ id, name, say [가를 글 — 앞의 것부터] }]) → Map(id → 글). 같은 이름이 없으면 비어 있음
//   한 가지로 모두 갈리면 그것만(학년 → 학교 차례), 아니면 있는 글을 모두
export const STUDENTS = "학생목록";
/* 학생이 나오는 곳마다 붙는 흐린 글 = 학교 학년(대표 261225 "어디든 학생이 나올 때는 … 학교학년 같이") — 이름이 같지 않아도 모두. say = [학년, 학교] */
export function said(L) { const out = new Map(); L.forEach((x) => { const t = x && x.id ? [x.say[1], x.say[0]].filter(Boolean).join(" ") : ""; if (t) out.set(x.id, t); }); return out; }
export function twins(L) {
  const M = new Map(), out = new Map(); L.forEach((x) => { if (x.id && x.name) M.set(x.name, (M.get(x.name) || new Map()).set(x.id, x)); });
  M.forEach((G) => {
    if (G.size < 2) return; const g = [...G.values()], n = g[0].say.findIndex((_, i) => g.every((x) => x.say[i]) && new Set(g.map((x) => x.say[i])).size === g.length);
    g.forEach((x) => { const t = n < 0 ? x.say.filter(Boolean).join(" · ") : x.say[n]; if (t) out.set(x.id, t); });
  });
  return out;
}
