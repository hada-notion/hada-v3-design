// 머문 줄만 읽기 — stay(f) → 그만두기(). 처음 연 것은 f 를 바로 부르고, 줄을 빠르게 옮겨 다니는 동안(앞 것을 연 지 STAY 안)에는 멈춘 줄만 STAY 뒤에 부름. 보조창 하나에 여럿이면(같은 때 부름) 모두 같은 대접
// 까닭: 보조창을 열 때마다 0.2초를 기다리지 않게(서버 저장소 넘김 261225 뒤 122)
const STAY = 200;
export function stays(now = () => performance.now(), later = setTimeout, off = clearTimeout) {
  let at = -STAY, same = false, quick = false;
  return (f) => {
    if (!same) { const n = now(); quick = n - at < STAY; at = n; same = true; later(() => { same = false; }, 0); }
    if (!quick) { f(); return () => {}; } const t = later(f, STAY); return () => off(t);
  };
}
export const stay = stays();
