// 한 번 그리는 동안만 기억 — 칸마다 같은 것(고를 목록 · 색)을 다시 만들지 않게. 그리기가 끝나면 잊으므로 옛 값이 남지 않는다.
//   together(그리기) → 그리기의 답 · 그 안에서 once(집, 열쇠, 만들기) = 처음 한 번만 만듦(밖에서는 늘 새로 만듦). 집 = 부르는 쪽의 객체(열쇠가 섞이지 않게)
let M = null;
export function together(f) { if (M) return f(); M = new Map(); try { return f(); } finally { M = null; } }
export function once(home, key, make) {
  if (!M) return make(); let H = M.get(home); if (!H) M.set(home, H = new Map()); if (!H.has(key)) H.set(key, make()); return H.get(key);
}
