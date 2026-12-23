// 칸 표기의 계산 — 고른 칸들을 무엇으로 바꾸고 어떻게 되돌릴지. 칸 = { k 번호 또는 id, state 표기("" = 빈 칸), lock 고칠 수 없는 까닭 }
//   next(칸, 켜는 표기) → 한 번 눌렀을 때의 표기(켜져 있으면 풀기)
//   plan([칸], 표기) → { edits [{ k, was, v }] 바뀌는 칸만, locked 고칠 수 없어 뺀 칸의 까닭(없으면 "") }
//   runs([{ k 번호, v }]) → [{ from, to, v }] 이어진 번호 · 같은 표기를 한 묶음으로
export const next = (c, on) => (c.state === on ? "" : on);
export function plan(cells, v) {
  const L = cells.filter((c) => c.state !== v), stop = L.filter((c) => c.lock);
  return { edits: L.filter((c) => !c.lock).map((c) => ({ k: c.k, was: c.state, v })), locked: stop.length ? stop[0].lock : "" };
}
export function runs(list) {
  const out = []; [...list].sort((a, b) => a.k - b.k).forEach((x) => { const l = out[out.length - 1]; if (l && l.v === x.v && l.to === x.k - 1) l.to = x.k; else out.push({ from: x.k, to: x.k, v: x.v }); });
  return out;
}
