// 캘린더 일정의 속성 — 거르기 · 겹칠 때 차례 · 묶기 · 미리보기가 같이 쓴다. 어느 메뉴인지 · 어떻게 그리는지는 모른다.
//   일정의 속성 값 = source.mjs 가 준 것(분류 · 세부 · 제목 · 날짜 · 시각 + info { 담당 · 클래스 · 영역 · 수업종류 · 강의실 · 학교 · 장소 · 메모 } — 서버가 준 칸만, 없으면 "")
//   ROWS = 주간 「표」의 줄 기준(빈 값 = 요일별) · SORTS · GROUPS · CARDS = 정렬 · 그룹화 · 미리보기에 고를 수 있는 속성 이름 · columns(일정들) → 필터 판의 열 선언(고르기의 선택지 = 지금 읽은 일정에 있는 값)
//   sift(필터 값, 오늘) → (일정들 → 맞는 일정들) · ranked(일정들, 정렬, { 분류, 세부 옵션 순서 }) → 정렬 차례가 pri 에 든 일정들(정렬이 없으면 옵션 순서 그대로 · 같은 값끼리는 옵션 순서)
//   card(일정, 숨긴 속성들) → { title, rows [[이름, 값]] } · toolChips(보기 설정, 필터 값) → 설정 줄의 켜진 것 칩
import { arrange } from "../table/logic.mjs?v=1d6f6522";
import { filterTest, live, sayRule } from "../table/filter.mjs?v=1d6f6522";
import { clock, order } from "./logic.mjs?v=1d6f6522";

export const STUDENT = "수강학생";   /* 값 = 학생 id(이름이 같아도 섞이지 않게) — 보이는 이름은 부르는 쪽이 앎 */
const OF_LESSON = ["구분", "수업종류", "영역"];   /* 수업에만 있는 속성 — 수업이 없는 캘린더의 그룹화에는 안 나옴 */
const PICKS = ["담당", "클래스", "영역", "수업종류", "강의실", "학교"], WORDS = ["제목", "장소", "메모"];
export const GROUPS = ["분류", "세부", "담당"].concat(OF_LESSON), ROWS = [""].concat(PICKS), SORTS = ["제목", "시각", "분류", "세부"].concat(PICKS, "장소"), CARDS = ["날짜", "분류", "세부", "구분"].concat(PICKS, "장소", "메모");
export const groupKeys = (lesson) => GROUPS.filter((k) => lesson || !OF_LESSON.includes(k));
export const propName = (k) => ({ 제목: "일정명", 구분: "수업구분" })[k] || k;   /* 화면에 보이는 이름(대표 261224) — 열쇠는 그대로라 저장한 보기 설정이 이어짐 */
const dot = (d) => d.replace(/-/g, "."), when = (e) => dot(e.from) + (e.open ? " –" : e.to > e.from ? " – " + dot(e.to) : "") + (e.s == null ? "" : " · " + clock(e.s) + (e.e == null ? "" : "–" + clock(e.e)));
export const valueOf = (e, k) => ({ 분류: e.top, 세부: e.sub, 구분: e.made, 제목: e.title, 날짜: when(e), 시각: clock(e.s), [STUDENT]: (e.who || []).join(", ") })[k] ?? (e.info[k] || "");
/* more = { 속성: [늘 고를 수 있는 값] } — 지금 보이는 일정에 없어도 나옴 */
export const columns = (E, more = {}) => PICKS.map((key) => ({ key, label: key, input: "고르기", opts: [...new Set((more[key] || []).concat(E.flatMap((e) => valueOf(e, key).split(/, | · /))).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ko", { numeric: true })).map((v) => ({ v, t: v, c: "없음" })) })).concat(WORDS.map((key) => ({ key, label: propName(key), input: "글" })));
export const kind = (k) => (PICKS.includes(k) || k === STUDENT ? "sel" : "text");
export const sift = (f, now) => { const ok = filterTest(f, kind, valueOf, now); return (E) => (ok ? E.filter(ok) : E); };
export function ranked(E, sort, opts) {
  if (!sort.length) return E; const cols = Object.fromEntries(Object.entries(opts).map(([k, L]) => [k, { opts: L }]));
  return arrange(E.slice().sort(order), { sort, text: valueOf, cols }).rows.map((e, pri) => Object.assign({}, e, { pri }));
}
export const card = (e, hide) => ({ title: e.title, rows: e.list ? e.list.map((x) => [clock(x.s), x.title + (x.subs && x.title !== x.sub ? " · " + x.sub : "")]) : CARDS.filter((k) => !hide.includes(k)).map((k) => [k, valueOf(e, k)]).filter(([k, v]) => v && !(k === "클래스" && e.subs)).map(([k, v]) => [propName(k), v]) });   /* 수업은 세부가 곧 클래스 */
export const toolChips = (L, f, name = (k, v) => v, label = propName) => [L.sort.length && { k: "sort", t: "정렬 · " + L.sort.map(([k, dir]) => propName(k) + (dir === "asc" ? " ↑" : " ↓")).join(" › ") }].concat(f.rules.map((r, i) => live(r) && { k: "filter", i, t: "필터 · " + sayRule(Array.isArray(r[2]) ? [r[0], r[1], r[2].map((v) => name(r[0], v))] : r, kind(r[0]), propName(r[0])) }), L.group && { k: "group", t: "그룹화 · " + label(L.group) }, L.hide.length && { k: "hide", t: "숨김 " + L.hide.length }).filter(Boolean);
