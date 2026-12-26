// 미리 읽기 — 메뉴에 들어와 읽은 목록 물음(조건 · 기간 없는 slice)을 메뉴마다 적어 두었다가, 그 메뉴에 손을 올리면 먼저 물어 둠. 답은 reads.mjs가 기억하므로 열면 바로 보임.
//   ahead({ call, store, now }) → { enter(menu, all, branch) 메뉴에 들어옴(all = 전체 관 · branch = 지금 관 id), note(op) 읽기를 보냄, warm(menu, branch, all) 손을 올림 → 보낸 물음 수 }
//   적는 것: 들어온 뒤 SPAN 안에 보낸 것 MAX 개까지 · 지금 관 id는 빼고 적어 보낼 때 그때의 관으로(다른 값은 그대로) · 기기에는 물음(보기 이름)만 남기고 답은 남기지 않음
// 기준: 서버 저장소 docs/결정/화면/메뉴에-손을-올리면-미리-읽음.md
const SPAN = 4000, MAX = 10, KEY = "hada-ahead-1", HERE = "@", plain = (op) => !!op && op.op === "slice" && !op.eq && !op.range;
export function ahead({ call, store, now = Date.now }) {
  let M = {}, at = "", mine = "", since = 0, fresh = false, busy = false;
  try { M = JSON.parse(store.getItem(KEY) || "{}") || {}; } catch (e) { M = {}; }
  const save = () => { try { store.setItem(KEY, JSON.stringify(M)); } catch (e) { /* 기기에 못 남겨도 이번에는 씀 */ } };
  const seat = (menu, all) => menu + (all ? "|all" : "");
  return {
    enter(menu, all, branch) { at = menu ? seat(menu, all) : ""; mine = branch || ""; since = now(); fresh = true; },
    note(op) {
      if (busy || !at || !plain(op) || now() - since > SPAN) return;
      if (fresh) { fresh = false; M[at] = []; }
      const k = JSON.stringify(mine && op.branch === mine ? Object.assign({}, op, { branch: HERE }) : op), L = M[at];
      if (L.includes(k) || L.length >= MAX) return; L.push(k); save();
    },
    warm(menu, branch, all) {
      const k = seat(menu, all); if (!menu || k === at) return 0; let n = 0; busy = true;
      try { (M[k] || []).forEach((s) => { const op = JSON.parse(s); if (op.branch === HERE) { if (!branch) return; op.branch = branch; } n++; Promise.resolve(call(op)).catch(() => {}); }); } finally { busy = false; }
      return n;
    },
  };
}
