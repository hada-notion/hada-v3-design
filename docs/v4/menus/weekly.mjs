// 탭 대신 한 주씩 넘기는 메뉴(구성의 weekly) — 그 주에 걸친 줄만 · 머리의 필터 칩 · 제목 스위치의 짝. 계산만 하고 그리지 않는다. 줄은 한 번에 다 받아 두고 여기서 거른다.
//   weekly(W, h) → { chips [{ key, name, opts() → 선택지, hit([값]) → (줄 → 남는가), auto() 고르기 전에 저절로 걸리는 값들, day([값]) → 고르면 갈 날짜 }], test({ 칩 열쇠: [값] }) → (줄 → 남는가), atDay(요일) → 그 자리에 더할 때의 처음 값 }
//     W = 구성의 weekly { period [시작 열, 끝 열], twin, filters [열 | { name, view, row, by }] } · h = { val(줄, 열) 보이는 글, id(줄) → 서버 id, at(받아 둔 줄, 칸), all(보기) → 받아 둔 줄들, opts(보기) → 선택지, field(열) → 항목 구성, week() → { from, to }, today() }
//   carried(W, h, 짝 메뉴의 항목들) → { chips, test } 같은 꼴 — 들고 간 필터 중 짝에도 있는 것(같은 열 · 같은 보기에서 고르는 열). 짝은 캘린더(view/cal.js)라 h.val(일정, 칸) · h.opts(보기, 칸)
// 정한 것: 서버 저장소 docs/결정/화면/시간표-한-주-캘린더.md
import { dayOf, step, weekday } from "../core/span.mjs?v=f52dfe26";
const DAYS = "일월화수목금토", NAME = { "강사": "담당강사" }, SEASON = "시즌목록", OF = { "직원/직원 목록": "직원목록" }, viewOf = (f) => f.pick || OF[f.link];   /* 읽기만 하는 칸(강사)은 가리키는 메뉴의 보기에서 고름 */
const over = (a, b, w) => (!a || a <= w.to) && (!b || b >= w.from), dayIn = (w, name) => { for (let i = 0, d = w.from; i < 7; i++, d = step("day", d, 1)) if (DAYS[weekday(d)] === name) return d; return ""; };
/* 여럿이 이어진 글이면 하나라도 맞을 때(화면이 이은 것은 쉼표 · 서버가 이은 것은 가운뎃점) */
const has = (t, v) => [", ", " · "].some((s) => (s + t + s).includes(s + v + s));
const one = (h, key, col, view) => ({ key, name: NAME[key] || h.field(key).name, opts: () => h.opts(view, col), hit: (V) => (row) => V.some((v) => has(h.val(row, col), v)) });
const joined = (chips, five) => chips.map((c) => ((five[c.key] || []).length ? c.hit(five[c.key]) : c.auto ? c.free() : null)).filter(Boolean);
/* 시즌: 고르기 전에는 그 주에 걸친 시즌이 저절로 — 시즌이 빈 줄도 보임 */
function season(h, key, col) {
  const auto = () => h.all(SEASON).filter((x) => over(dayOf(h.at(x, "시작")), dayOf(h.at(x, "끝")), h.week())).map((x) => h.at(x, "이름"));
  return Object.assign(one(h, key, col, SEASON), { auto, free: () => { const A = auto(); return (row) => !h.val(row, col) || A.includes(h.val(row, col)); }, day: (V) => { const x = h.all(SEASON).find((q) => h.at(q, "이름") === V[0]); return x ? dayOf(h.at(x, "시작")) : ""; } });
}
/* 다른 보기로 이어진 것(수강학생): 이름이 같아도 섞이지 않게 id(by)로 고르고, 고른 것의 줄이 그 주에 걸쳐 있으면 그 줄이 가리키는 id */
function linked(h, f) {
  const who = f.by.replace(/id$/, ""), list = () => [...new Map(h.all(f.view).map((x) => [h.at(x, f.by), h.at(x, who)]))].filter((x) => x[0]).sort((a, b) => a[1].localeCompare(b[1], "ko"));
  return { key: f.name, name: f.name, opts: () => list().map(([v, t]) => ({ v, t, c: "없음" })), hit: (V) => { const S = new Set(h.all(f.view).filter((x) => V.includes(h.at(x, f.by)) && over(dayOf(h.at(x, "연결시작")), dayOf(h.at(x, "연결끝")), h.week())).map((x) => h.at(x, f.row))); return (row) => S.has(h.id(row)); } };
}
export function weekly(W, h) {
  const chips = W.filters.filter((f) => typeof f !== "string" || h.field(f)).map((f) => (typeof f !== "string" ? linked(h, f) : viewOf(h.field(f)) === SEASON ? season(h, f, f) : one(h, f, f, viewOf(h.field(f)))));
  /* 요일이 있으면 그 주의 그 날짜로 따짐(수요일에 시작한 줄은 그 주 월요일에 안 보임) */
  const inWeek = (row) => { const w = h.week(), [a, b] = W.period.map((k) => dayOf(h.val(row, k))), d = dayIn(w, h.val(row, "요일")); return over(a, b, d ? { from: d, to: d } : w); };
  return { chips, test: (five) => { const L = joined(chips, five); return (row) => inWeek(row) && L.every((hit) => hit(row)); },
    atDay: (day) => { const w = h.week(); return { 요일: day, [W.period[0]]: (w.to < h.today() ? h.today() : dayIn(w, day)).replace(/-/g, ".") }; } };
}
export function carried(W, h, fields) {
  const like = (f) => fields.find((x) => x.key === f) || fields.find((x) => x.pick && x.pick === viewOf(h.field(f)));
  const chips = W.filters.filter((f) => typeof f === "string" && h.field(f) && like(f)).map((f) => one(h, f, like(f).key, viewOf(h.field(f))));
  return { chips, test: (five) => { const L = joined(chips, five); return L.length ? (row) => L.every((hit) => hit(row)) : null; } };
}
