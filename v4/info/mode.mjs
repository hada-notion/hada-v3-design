// 읽기 모드 · 편집 모드 한 곳 — 표 · 보조창 · 개별 페이지가 같은 모드를 쓴다(대표 261227 "모든 수정은 … 편집 버튼을 눌러야만 · 어떤 페이지로 들어오든 동일").
//   MODE.on() 지금 편집 모드인가 · set(켬) · watch(fn) → 끊기 · touch() 다시 그리게 알림
//   join(ed) → 빠지기 — 모아 두었다가 저장하는 곳(보조창 · 개별 페이지의 정보). ed = { count() 바꾼 값 수, save() → Promise 모두 저장, drop() 모두 버림 }
//   count() 모아 둔 값 수 · save() 모두 저장하고 읽기 모드로 · cancel() 모두 버리고 읽기 모드로
// 기준: 서버 저장소 docs/결정/화면/읽기-모드와-편집-모드.md
let on = false, saving = false;
const subs = new Set(), eds = new Set(), tell = () => [...subs].forEach((f) => f());
export const MODE = {
  on: () => on,
  set(v) { if (!!v !== on) { on = !!v; tell(); } },
  watch(f) { subs.add(f); return () => subs.delete(f); },
  touch: tell,
  join(ed) { eds.add(ed); return () => { eds.delete(ed); }; },
  count: () => [...eds].reduce((a, e) => a + e.count(), 0),
  saving: () => saving,   /* [저장]이 도는 중 — 이때 나가는 값은 다시 모아 두지 않고 바로 보냄(정보 줄의 값이 표의 모아 두기로 들어가 버려지지 않게) */
  async save() { saving = true; try { for (const e of [...eds]) await e.save(); } finally { saving = false; } on = false; tell(); },
  cancel() { [...eds].forEach((e) => e.drop()); on = false; tell(); },
};
