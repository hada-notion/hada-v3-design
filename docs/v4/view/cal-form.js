// 캘린더에서 일정 하나를 더하거나 고치는 작은 창 — 그 자료의 메뉴 구성(칸 · 저장 길)을 그대로 쓴다(창 = sub-win.js). 어느 메뉴인지 모른다.
//   addWin(home, from, { form 명세(server-list.js), day 처음 값 { 칸: 글 }, notice, done(새 줄 id), at0 더 채울 값, seat 달력에서 고른 빈 칸 { day, s, e }, who 주인 이름(위에 「대상」으로 보임), flat 창틀 없이 그 자리에, seatAt 날짜 · 시각을 적을 칸 { date, s, e }(없으면 달력 모양의 것), side 갈리는 목록에서 고른 쪽, over 닫힌 뒤 }) · editWin(home, from, { form, row 줄 열쇠, notice, done(), gone() 지운 뒤 }) → Promise(연 창 또는 null)
//   더하기 = 꼭 적는 칸을 모두 적고 [추가]를 눌러야 서버로 감(바깥을 눌러도 닫히지 않음) · 고치기 = 칸마다 바로 저장
import { clock } from "../cal/logic.mjs?v=7feb70e2";
import { condOf } from "../core/cond.mjs?v=7feb70e2";
import { ask } from "../core/ask.js?v=7feb70e2";
import { josa } from "../core/josa.mjs?v=7feb70e2";
import { subWin } from "./sub-win.js?v=7feb70e2";

/* 이 칸을 보일 때인가 — 표 · 보조창과 같은 조건(form.pull = 자기 칸이 없는 조건 값을 고른 줄에서) */
const fits = (F, c, get) => condOf(c.when)(F.pull ? F.pull(get) : get);
async function read(o) { const r = await o.form.load(); if (!r.ok) { o.notice(r.why); return null; } return r.cols.filter((c) => !c.ro && !o.form.aside.hide.includes(c.key)); }
/* 달력의 빈 칸 { day, s, e 분 } → 그 메뉴의 날짜 · 시각 칸 값 { 칸: 글 }. col(칸) → 적을 수 있는 열 선언(없으면 그 칸은 뺌), was = 처음 값(시각을 안 고른 날짜시각은 처음 값의 시각 그대로) */
export function seatIn(H, col, z, was = {}) {
  const V = {}, C = H && H.date && col(H.date); if (!C) return V; const d = z.day.replace(/-/g, "."), t = z.s != null ? clock(z.s) : (/\d{1,2}:\d{2}/.exec(was[H.date] || "") || ["00:00"])[0];
  V[H.date] = d + (C.kind === "날짜시각" ? " " + t : ""); if (z.s != null) [[H.s, z.s], [H.e, z.e]].forEach(([k, m]) => { if (k && m != null && col(k)) V[k] = clock(m); }); return V;
}
export async function addWin(home, from, o) {
  const F = o.form, no = F.make ? F.make.why() : "여기서는 추가할 수 없습니다"; if (no) { o.notice(no); return null; }
  const all = await read(o); if (!all || !from.isConnected) return null; const Q = F.make.ask, cols = Q ? Q.concat(F.make.need).filter((k, i, A) => A.indexOf(k) === i).map((k) => all.find((c) => c.key === k)).filter(Boolean) : all.slice(), SEAT = o.seat ? seatIn(o.seatAt || F.hint.cal, (k) => all.find((c) => c.key === k), o.seat, F.make.fit()) : {}, V = Object.assign(F.make.fit(), o.day, o.at0, ...Object.entries(o.at0 || {}).map(([k, v]) => (F.make.fills ? F.make.fills(k, v) : {})), SEAT, Object.fromEntries(Object.entries(F.make.follow || {}).filter(([k, of]) => SEAT[of] && !SEAT[k]).map(([k, of]) => [k, SEAT[of]]))), empty = (k) => V[k] == null || String(V[k]).trim() === "", on = (c) => fits(F, c, (x) => V[x]), off = (k) => { const c = all.find((x) => x.key === k); return !!c && !on(c); };   /* off = 감춘 칸 — 묻지도 보내지도 않음 */
  cols.forEach((c, n) => { if (c.split || o.side != null) cols[n] = Object.assign({}, c, F.narrow(null, c.key, (k) => V[k], o.side)); }); let busy = false;
  const w = subWin(home, { title: F.make.name || F.noun + " 추가", note: o.who && "대상 · " + o.who, flat: o.flat, stay: true, rows: cols, value: (k) => (V[k] == null ? "" : V[k]), shows: on, save: (k, v) => { const old = V[k], G = F.make.follow || {}; V[k] = v; if (F.make.fills) Object.assign(V, F.make.fills(k, v)); Object.keys(G).forEach((x) => { if (G[x] === k && (empty(x) || V[x] === old)) V[x] = v; }); w.refresh(); }, notice: o.notice, over: o.over || (() => {}), done: { label: "추가", run() {
    const miss = F.make.need.filter((k) => empty(k) && !off(k)).map((k) => cols.find((c) => c.key === k).label); if (busy) return; if (miss.length) return o.notice(miss.join(" · ") + josa(miss[miss.length - 1], "을", "를") + " 적어야 추가할 수 있습니다");
    busy = true; F.make.add([Object.fromEntries(Object.entries(V).filter(([k]) => !empty(k) && !off(k)))]).then(async (r) => {
      busy = false; if (!r.ok) return o.notice(r.why); const { row, left } = r.rows[0]; w.close();
      if (left && left.length) { const z = await F.save(left.map((col) => ({ row, col, v: V[col] }))); if (!z.ok) o.notice(z.why); }
      o.notice(F.noun + josa(F.noun, "을", "를") + " 추가했습니다" + ((t) => (t ? " · " + t : ""))(F.make.twin && F.make.twin(row))); o.done(row);
    });
  } } }); w.at(from); return w;
}
export async function editWin(home, from, o) {
  const F = o.form, cols = await read(o); if (!cols || !from.isConnected) return null;
  const drop = async () => { let r = await F.trash([o.row]); if (r.ask && (await ask(r.ask))) r = await F.trash([o.row], true); else if (r.ask) return; if (!r.ok) return o.notice(r.why); o.notice(F.drop.done); o.gone(); };
  const w = subWin(home, { title: F.noun + " 고치기", rows: cols.map((c) => (c.split ? Object.assign({}, c, F.narrow(o.row, c.key, (k) => F.value(o.row, k))) : c)), shows: (c) => fits(F, c, (k) => F.value(o.row, k)), value: (k) => F.value(o.row, k), save: (k, v) => F.save([{ row: o.row, col: k, v }]).then((r) => { if (!r.ok) o.notice(r.why); w.refresh(); o.done(); }), notice: o.notice, over() {}, drop }); w.at(from); return w;
}
