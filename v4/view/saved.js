// 저장됨 표시를 켜는 한 곳 — saved(목록, 칸들)를 부르면 그 칸을 보이는 자리(표 칸 · 보조창 줄 · 개별 페이지 줄)가 초록 테두리를 잠깐 띄운다.
//   지금 부르는 때 = 화면 값이 바뀜(page.js 의 값 바꾸기 · 되돌리기). 서버 저장이 붙으면 부르는 때만 '서버가 받았다'로 옮긴다 — 보이는 쪽은 그대로.
//   saved(list 그 값들의 목록(표 탭 명세), cells [{ row, col }]) · watchSaved(fn(list, cells)) → 듣기 끄는 함수 · savedHold(다시 그리기) → { add(열쇠들), has(열쇠) } 떠 있는 동안만 기억
// 규칙: 서버 저장소 docs/기준/화면/상태.md 2장 · 3장(저장됨 = 초록 테두리 1초쯤). 원본: tools/menus/parts/info-lib.js okFlash
const subs = new Set();
export const watchSaved = (fn) => { subs.add(fn); return () => subs.delete(fn); };
export const saved = (list, cells) => { subs.forEach((fn) => fn(list, cells)); };
/* 떠 있는 시간 = 값 이름 '시간-저장됨' */
export const savedMs = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--시간-저장됨")) * 1000;
export function savedHold(redraw) {
  const on = new Map();
  return { has: (k) => on.has(k),
    add(keys) { const id = {}; keys.forEach((k) => on.set(k, id)); redraw(); setTimeout(() => { keys.forEach((k) => { if (on.get(k) === id) on.delete(k); }); redraw(); }, savedMs()); } };
}
