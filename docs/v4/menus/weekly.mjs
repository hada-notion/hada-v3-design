// 탭 대신 한 주씩 넘기는 메뉴(구성의 weekly) — 그 주에 걸친 줄만 · 제목 스위치의 짝(처음 필터 칩은 두지 않음 — 대표 261224). 계산만 하고 그리지 않는다. 줄은 한 번에 다 받아 두고 여기서 거른다.
//   weekly(W, h) → { test(줄, [필터가 걸린 열]) 그 주에 걸쳤는가, day(열, [값]) → 고르면 갈 날짜(시즌의 시작일 — 그 밖은 "") }
//   linked(h, 필터) → 다른 보기로 이어진 열 { key, name, opts(), ids(줄) 값, names(줄) 보이는 글 }
//   W.dated === false = 날짜 없는 한 주(시간표): 모든 줄이 제 요일에 놓이고 주를 넘기지 않음. 끝난 줄(W.past { 열: [값] })은 그 열을 필터에서 켜기 전에는 안 보임 · 이어진 것은 지금부터 이어질 것
//   daysOn(W, val, 줄, { from, to }) → 요일만 있는 줄이 그 기간에 놓이는 날짜들(적용 기간 안)
//     W = 구성의 weekly { period [시작 열, 끝 열], twin, filters [열 | { name, view, row, by }] } · h = { val(줄, 열) 보이는 글, id(줄) → 서버 id, at(받아 둔 줄, 칸), all(보기) → 받아 둔 줄들, field(열) → 항목 구성, week() → { from, to } }
//   carried(W, field, 짝 메뉴의 항목들) → [{ key 이쪽 열, col 짝의 열, name, from 이어진 것이면 그 필터 }] — 제목 스위치로 오갈 때 고른 값이 따라갈 칩
// 정한 것: 서버 저장소 docs/결정/화면/시간표-한-주-캘린더.md
import { dayOf, step, weekday, ymd } from "../core/span.mjs?v=1d6f6522";
const DAYS = "일월화수목금토", SEASON = "시즌목록", OF = { "직원/직원 목록": "직원목록" }, viewOf = (f) => f.pick || OF[f.link];   /* 읽기만 하는 칸(강사)은 가리키는 메뉴의 보기에서 고름 */
const over = (a, b, w) => (!a || a <= w.to) && (!b || b >= w.from);
export function daysOn(W, val, row, w) {
  const [a, b] = W.period.map((k) => dayOf(val(row, k))); if (W.live && b && b < ymd(new Date())) return [];   /* live = 끝난 연결은 안 보임(수강의 시간표) */
  const i = DAYS.indexOf(val(row, "요일") || "-"), L = []; if (i < 0) return L;
  for (let d = step("day", w.from, (i - weekday(w.from) + 7) % 7); d <= w.to; d = step("day", d, 7)) if (W.dated === false || over(a, b, { from: d, to: d })) L.push(d);
  return L;
}
/* 다른 보기로 이어진 것(수강학생)을 이 메뉴의 열로: 그 주에 이어져 있는 것만. 이름이 같아도 섞이지 않게 값 = id(by) · 보이는 글 = 이름 */
export function linked(h, f) {
  const who = f.by.replace(/id$/, ""), all = () => h.all(f.view); let memo = {};
  function map() {
    const w = h.week(), L = all(), k = w.from + w.to; if (memo.L === L && memo.k === k) return memo.M; const M = new Map();
    L.filter((x) => h.at(x, f.by) && over(dayOf(h.at(x, "연결시작")), dayOf(h.at(x, "연결끝")), w)).forEach((x) => { const id = h.at(x, f.row); M.set(id, (M.get(id) || new Map()).set(h.at(x, f.by), h.at(x, who))); });
    memo = { L, k, M }; return M;
  }
  const of = (row) => [...(map().get(h.id(row)) || new Map())];
  return { key: f.name, name: f.name, opts: () => named(all().filter((x) => !h.has || h.has(h.at(x, f.row))).map((x) => [h.at(x, f.by), h.at(x, who)])).map((o) => Object.assign(o, (h.more && h.more(f, o.v)) || {})),   /* face = 그 보기의 표지 · 흐린 글(학생 = 학교 학년) */ ids: (row) => of(row).map((x) => x[0]).join(", "), names: (row) => of(row).map((x) => x[1]).join(", ") };
}
/* [[id, 이름]] → 이름 차례의 선택지 */
export const named = (L) => [...new Map(L)].filter((x) => x[0]).sort((a, b) => a[1].localeCompare(b[1], "ko")).map(([v, t]) => ({ v, t, c: "없음" }));
export function weekly(W, h) {
  /* 요일이 있으면 그 주의 그 날짜로 따짐(수요일에 시작한 줄은 그 주 월요일에 안 보임) */
  const free = W.dated === false, past = Object.entries(W.past || {}), test = (row, on = []) => (free ? past.every(([k, V]) => on.includes(k) || !V.includes(h.val(row, k))) : h.val(row, "요일") ? daysOn(W, h.val, row, h.week()).length > 0 : over(...W.period.map((k) => dayOf(h.val(row, k))), h.week()));
  return { free, test,
    day(k, V) { const x = V.length && (h.field(k) || {}).pick === SEASON && h.all(SEASON).find((q) => h.at(q, "이름") === V[0]); return x ? dayOf(h.at(x, "시작")) : ""; } };
}
/* 짝 메뉴(캘린더)의 칩: 같은 열 → 같은 보기에서 고르는 열. 이어진 것(수강학생)은 그대로 */
export function carried(W, field, fields) {
  const like = (f) => fields.find((x) => x.key === f) || fields.find((x) => viewOf(x) && viewOf(x) === viewOf(field(f)));
  return W.filters.map((f) => (typeof f !== "string" ? { key: f.name, col: f.name, name: f.name, from: f } : field(f) && like(f) ? { key: f, col: like(f).key, name: field(f).name } : null)).filter(Boolean);
}
