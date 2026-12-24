// 굴린 자리 — 다른 메뉴로 갔다가 뒤로 돌아오면 보던 높이 그대로(대표 261225 「돌아오기 = 보던 자리 그대로」)
//   rolled(화면) → [[부품 이름, 몇 번째, 위, 왼쪽]] 앱이 떠나는 주소에 적어 둠 · rollTo(화면, 그것) = 목록을 다 읽어 높이가 생길 때까지 맞춤. 사용자가 굴리거나 누르면 그만둠
const EACH = 50, TRY = 50, STILL = 4;   /* 50ms 마다 · 가장 오래 2.5초 · 네 번 그대로면 끝 */
const nameOf = (el) => el.classList[0] || "", same = (root, name) => [...root.getElementsByClassName(name)];
export function rolled(root) {
  return [...root.querySelectorAll("*")].filter((el) => (el.scrollTop || el.scrollLeft) && nameOf(el)).map((el) => [nameOf(el), same(root, nameOf(el)).indexOf(el), Math.round(el.scrollTop), Math.round(el.scrollLeft)]);
}
let stop = () => {};
export function rollTo(root, L) {
  stop(); if (!L || !L.length) return; let n = 0, still = 0, off = false; const OFF = ["wheel", "pointerdown", "keydown", "touchstart"], end = () => { off = true; OFF.forEach((k) => window.removeEventListener(k, end, true)); }; stop = end; OFF.forEach((k) => window.addEventListener(k, end, true));
  const step = () => {
    if (off) return; let ok = true; L.forEach(([name, i, y, x]) => { const el = same(root, name)[i]; if (!el) { ok = false; return; } if (Math.abs(el.scrollTop - y) > 1 || Math.abs(el.scrollLeft - x) > 1) { ok = false; el.scrollTop = y; el.scrollLeft = x; } });
    still = ok ? still + 1 : 0; if (still >= STILL || ++n >= TRY) return end(); setTimeout(step, EACH);
  };
  step();
}
