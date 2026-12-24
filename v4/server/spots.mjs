// 같은 표를 보는 직원이 지금 있는 칸 — 표마다 통로 하나로 줄 · 열 · 입력 중인지만 주고받는다. 보여 주기만 하고 저장 · 잠금에는 쓰지 않는다.
//   spots(room, paint, alive(로그인 id) 지금 접속해 있는 남인가) → { enter(통로 이름, 내 이름) 앞 통로에서 나가고 들어감("" = 나가기만), at({ row, col, edit } 또는 null) 내 칸을 알림, of(줄, 열) → [{ name, edit }] 그 칸에 있는 남들 }
//     room(통로 이름, null, 받는 함수) → { send(값), stop() } = server/server.js. 받는 값 null = 통로에 들어감(내 칸을 알리고 남들 칸을 물음), 값의 by = 보낸 로그인 id
// 결정: 서버 저장소 docs/결정/화면/칸에-보이는-접속자.md
const GAP = 300;   /* 방향키로 빨리 옮겨도 이 간격(ms)에 한 번만 알림 */
export function spots(room, paint, alive) {
  const P = new Map(); let R = null, topic = "", me = "", mine = null, sent = "", last = 0, wait = 0;
  const say = (ask) => { last = Date.now(); sent = JSON.stringify(mine); R.send(Object.assign({ name: me, row: null }, mine, ask && { ask: true })); };
  const flush = () => { wait = 0; if (R && JSON.stringify(mine) !== sent) say(); };
  function hear(m) {
    if (!m) { P.clear(); say(true); return paint(); }
    if (m.row && m.name) P.set(m.by, { name: String(m.name), row: m.row, col: m.col, edit: !!m.edit }); else P.delete(m.by);
    if (m.ask && mine) say(); paint();
  }
  return {
    enter(to, name) {
      me = name || ""; if (to === topic) return; if (R) { if (mine) { mine = null; say(); } R.stop(); }
      clearTimeout(wait); wait = 0; P.clear(); topic = to; mine = null; sent = "null"; R = null; if (!to) return;
      const r = R = room(to, null, (m) => { if (R === r) hear(m); });
    },
    at(o) { mine = R ? o : null; if (R && !wait && JSON.stringify(mine) !== sent) wait = setTimeout(flush, Math.max(0, last + GAP - Date.now())); },
    of: (row, col) => [...P].filter(([by, x]) => x.row === row && x.col === col && alive(by)).map(([, x]) => ({ name: x.name, edit: x.edit })).sort((a, b) => b.edit - a.edit || a.name.localeCompare(b.name, "ko")),
  };
}
