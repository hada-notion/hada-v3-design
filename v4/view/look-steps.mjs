// 보기 설정(필터 · 정렬 · 그룹화 · 보이기 · 레이아웃)도 값과 같은 되돌리기 줄에 놓는다 — 앞뒤 꼴을 견줘 한 걸음을 만드는 순수 계산(대표 261224 "초기화 안눌러도 빠르게 보고 돌아올 수 있도록").
//   parts = { 이름: 글로 바꾼 값 }. differ(앞, 뒤) → 달라진 이름들 · typing(앞 필터, 뒤 필터) → 같은 조건의 글자만 이어 친 것인가 · word(이름들) → 알림에 적을 이름
//   opening(앞 필터, 뒤 필터) → 빈 글 조건 하나를 더한 것인가(여기서부터 친 글이 한 걸음)
//   join(되돌리기 줄, 걸음, 이어 친 것인가, 새로 시작인가) → 앞 걸음에 합치거나 새로 놓음(다시 할 것은 부르는 쪽이 비움)
export const NAMES = { filter: "필터", sort: "정렬", group: "그룹화", hide: "보이는 정보", layout: "레이아웃", width: "열 너비", order: "열 순서" };
export const differ = (a, b) => [...new Set(Object.keys(a).concat(Object.keys(b)))].filter((k) => a[k] !== b[k]);
export const word = (L) => [...new Set(L.map((k) => NAMES[k] || "보기 설정"))].join(" · ");
export function typing(a, b) {
  const A = (a && a.rules) || [], B = (b && b.rules) || []; if (A.length !== B.length || !!(a || {}).any !== !!(b || {}).any) return false;
  const D = A.map((r, i) => [r, B[i]]).filter(([x, y]) => JSON.stringify(x) !== JSON.stringify(y));
  return D.length === 1 && D[0].every((r) => typeof r[2] === "string") && D[0][0][0] === D[0][1][0] && D[0][0][1] === D[0][1][1];
}
export function opening(a, b) { const A = (a && a.rules) || [], B = (b && b.rules) || []; return B.length === A.length + 1 && B[A.length][2] === "" && JSON.stringify(A) === JSON.stringify(B.slice(0, -1)); }
export function join(list, step, on, fresh) { const last = list[list.length - 1], x = last && last[0] && last[0].look; if (on && !fresh && x && x.on === on) { x.now = step.now; return; } list.push([{ look: Object.assign({ on }, step) }]); }
