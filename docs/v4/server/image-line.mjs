// 그림 주소 받기 — imageLine(call)({ t, id, col }) → Promise{ ok, url, expiresIn }. 그림 칸 · 직원 사진 · 로고가 모두 이 줄로 물음
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 창구 판 227(imageUrls)
/* 같은 때 부른 그림 주소를 모아 한 번에 — 목록이 한 장마다 서버를 부르면 서버가 밀림. 나란히 둘까지만 */
const MANY = 60, WAIT = 20, LANES = 2, LINES = new WeakMap(), nameOf = (a) => a.t + "/" + (a.id || "") + "/" + a.col;
export function imageLine(call) {
  if (LINES.has(call)) return LINES.get(call); let Q = new Map(), busy = 0, soon = 0;   /* Q = 이름 → { a, eyes } */
  const run = () => { soon = 0; while (Q.size && busy < LANES) { const A = [...Q.values()].slice(0, MANY); A.forEach((x) => Q.delete(nameOf(x.a))); busy++;
    Promise.resolve(call({ op: "imageUrls", items: A.map((x) => x.a) })).catch(() => null).then((r) => { const ok = r && r.ok; A.forEach((x) => { const url = ok && r.images[nameOf(x.a)]; x.eyes.forEach((f) => f(url ? { ok: true, url, expiresIn: r.expiresIn } : { ok: false })); }); busy--; run(); }); } };
  const line = (a) => new Promise((res) => { const k = nameOf(a), x = Q.get(k) || { a, eyes: [] }; x.eyes.push(res); Q.set(k, x); if (!soon) soon = setTimeout(run, WAIT); }); LINES.set(call, line); return line;
}
