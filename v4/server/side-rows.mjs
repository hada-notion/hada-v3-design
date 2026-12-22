// 한 줄(학생 · 직원 …)에 딸린 목록의 살아 있는 값 한 벌 — 읽기 · 화면 먼저 그리기 · 한 번에 하나씩 보내기의 차례만 안다. 무엇의 목록인지 · 어떤 칸인지 모른다.
//   sideRows({ fetch() → Promise(받은 값 | null 못 읽음), take(받은 값) 서버 값으로 간직, reset() 화면 값 = 서버 값 }) →
//     { state() "" 읽는 중 | "ok" | "no" 못 읽음, busy() 보내는 중인가, load() 처음 읽기(여러 번 불러도 한 번) → Promise, read() 다시 읽어 간직만 → Promise(됐나), again() 다시 읽어 그림(보내는 중이면 보낸 뒤에 맞춰짐),
//       reset() 화면 값 = 서버 값, draw() 화면 값이 바뀜을 알림, watch(fn) → 그만 부르는 함수, commit(run, 일, 뒤) = 일(view/page.js runJob 의 일)을 run 으로 하나씩 보내고, 다 끝나면 서버 값으로 맞춤 }
//   shared(make) → (열쇠) → { m 같은 열쇠면 같은 한 벌, off() 그만 씀 } — 여러 자리가 같은 값을 보게(한쪽에서 고치면 다른 쪽도 바로). m.stop() = 마지막 하나가 그만 쓸 때
export function sideRows(o) {
  let st = "", busy = 0, seq = 0, first = null, chain = Promise.resolve(); const eyes = new Set();
  const draw = () => eyes.forEach((f) => f());
  async function read() {
    const n = ++seq, got = await o.fetch().catch(() => null);
    if (n === seq) { if (got) { o.take(got); st = "ok"; } else if (st !== "ok") st = "no"; }
    return !!got;
  }
  const again = async () => { if (busy) return; const ok = await read(); if (busy) return; if (ok) o.reset(); draw(); };
  return {
    state: () => st, busy: () => busy > 0, read, again, reset: o.reset, draw, load: () => first || (first = again()),
    watch(f) { eyes.add(f); return () => eyes.delete(f); },
    commit(run, job, after) {
      busy++; draw();
      chain = chain.then(() => run(job)).catch(() => {}).then(() => { busy--; if (!busy) { o.reset(); draw(); } if (after) after(); });
      return chain;
    },
  };
}
export function shared(make) {
  const M = new Map();
  return (key) => {
    let x = M.get(key); if (!x) M.set(key, (x = { n: 0, m: make(key) })); x.n++; let on = true;
    return { m: x.m, off() { if (!on) return; on = false; if (!--x.n) { M.delete(key); if (x.m.stop) x.m.stop(); } } };
  };
}
