// 한 주인의 일정 — 항목 없이 통합캘린더를 읽는 메뉴(학생일정)를 그 주인 하나의 것으로 거른, 보기와 추가만 하는 목록 명세(server-list.js 와 같은 꼴). 개별 페이지의 일정 탭이 쓴다.
//   dayList(m 메뉴 구성, SPEC, { by 주인 id 가 든 열, id, adds [{ key, label, icon, form() → 추가할 메뉴의 명세 }] }, { call 창구, branch() 지금 관 id }) → 명세
//   일정으로 바꾸는 것 · 옵션 색 = cal/source.mjs, 원본으로 가는 길 = menus/fields.mjs originOf — 캘린더 메뉴와 같은 것
//   제목이 그 학생 이름인 줄(문의 · 수강 · 결제)은 이름 대신 무슨 일정인지 보임 — 주인은 페이지 머리에 이미 있음. 수강은 어느 클래스인지도
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 통합캘린더의 student(학생 id 하나 또는 목록)
import { ONCE, WHOLE, artOf, events, needs, tones, withClasses } from "../cal/source.mjs?v=dd1b7c71";
import { clock } from "../cal/logic.mjs?v=dd1b7c71";
import { AGENDA, MONTH, WEEK, YEAR, frame, lookOf, turn } from "../cal/look.mjs?v=dd1b7c71";
import { dayOf, once, pieces, span, step, ymd } from "../core/span.mjs?v=dd1b7c71";
import { blockTone, toneOf } from "../inputs/pick-board/draw.js?v=dd1b7c71";
import { optionLists } from "../server/options.mjs?v=dd1b7c71";
import { plainText, say } from "../server/rows.mjs?v=dd1b7c71";
import { homeOf, originOf, rowDays } from "./fields.mjs?v=dd1b7c71";
import { HOME } from "./hues.mjs?v=dd1b7c71";
import { addWin } from "../view/cal-form.js?v=dd1b7c71";
import { boxes } from "./server-list.js?v=dd1b7c71";

const dot = (d) => d.replace(/-/g, "."), COLS = [["title", "일정명", { lead: true, pinned: true }], ["day", "날짜", { input: "날짜", kind: "날짜" }], ["end", "끝나는 날", { input: "날짜", kind: "날짜", hidden: true }], ["from", "시작"], ["to", "끝"], ["top", "분류", { input: "고르기" }], ["sub", "세부", { input: "고르기" }], ["roll", "출결"], ["sum", "요약"]];
export function dayList(m, SPEC, whose, { call, branch }) {
  const ITEMS = withClasses(optionLists(call), call, SPEC.icon(HOME["클래스목록"])); let day = ymd(new Date()), calL = null, term = wide(day), E = [], M = new Map();
  function wide(d) { if (calL && calL.cal === YEAR) { const y = span("year", d); return { from: y.from, to: y.to, label: y.label }; } const s = span("month", d); return { from: span("week", s.from).from, to: span("week", s.to).to, label: s.label }; }
  const color = (e, top) => tones(ITEMS, E)(e, top), picks = (k) => () => [...new Map(E.map((e) => [e[k], { v: e[k], t: e[k], c: color(e, k === "top"), ...(k !== "top" && (ITEMS.mark(e.top, e.sub) ? { mark: ITEMS.mark(e.top, e.sub) } : { art: ITEMS.art(e.top, e.sub) })) }])).values()].filter((x) => x.v);
  const OF = { title: (e) => (e.src.t === "enrollments" && e.title.includes(" · ") ? e.title.split(" · ").slice(1).join(" · ") + " · " + e.more : "") || (e.src.t !== "records" && ["학생", "재무"].includes(e.top) ? e.more : "") || e.title, day: (e) => dot(e.from), end: (e) => (e.to > e.from && !e.open ? dot(e.to) : ""), from: (e) => clock(e.s), to: (e) => clock(e.e), top: (e) => e.top, sub: (e) => e.sub, sum: (e) => e.sum || "", roll: (e) => e.roll || "" };
  const text = (row, k) => (M.has(row) ? OF[k](M.get(row)) : "");
  /* 이 학생의 출결 줄(저장된 것 + 시간표에서 나올 회차) → 수업 id 또는 「시간표id|날짜」 → 결과. 예정 수업은 통합캘린더에 학생이 없어 여기서 앎(대표 261225 한 학생의 통합 일정) */
  const rolls = (range) => Promise.all(pieces(range).map((r) => call({ op: "slice", name: "출석목록", range: r, eq: { 학생id: whose.id }, branch: branch() }).then((x) => x || {}, () => ({})))).then((A) => {
    if (A.some((r) => !r.ok)) return null; const R = new Map(); A.flatMap((r) => r.rows).forEach((x) => { const at = (k) => plainText(x.cells[k]), v = at("결과"); if (at("수업id")) R.set(at("수업id"), v); if (at("시간표id")) R.set(at("시간표id") + "|" + dayOf(at("날짜")), v); }); return R;
  });
  function load() {
    const range = { from: term.from, to: term.to }, one = (name, r) => call(Object.assign({ op: "slice", name }, name === "옵션항목" ? {} : ONCE.includes(name) ? { branch: branch() } : { range: r, month: r.from.slice(0, 7), branch: branch() })).then((x) => x || {}, () => ({ ok: false, why: "net" })),
      ask = (name) => Promise.all((name === "옵션항목" || ONCE.includes(name) ? [range] : pieces(range)).map((r) => one(name, r))).then((A) => A.find((x) => !x.ok) || (A.length > 1 ? Object.assign({}, A[0], { rows: once(A.flatMap((x) => x.rows)) }) : A[0]));   /* 연간은 나눠 읽어 이음 — 캘린더 메뉴와 같음 */
    return Promise.all([Promise.all(needs().map((name) => ask(name).then((r) => [name, r]))).then(Object.fromEntries), rolls(range)]).then(([got, R]) => {
      const main = got["통합캘린더"]; if (!main.ok) return { ok: false, why: say(main.why) }; if (!R) return { ok: false, why: "출결을 읽지 못했습니다" }; ITEMS.take(got["옵션항목"].ok ? got["옵션항목"].rows : []); ITEMS.learn(got);
      E = events(m, got, ITEMS, SPEC.at).map((e) => { const k = e.top !== "수업" ? "" : e.plan ? e.src.id + "|" + e.from : e.src.id; return k && R.has(k) ? Object.assign({}, e, { who: (e.who || []).concat(whose.id), roll: R.get(k) }) : e; }).filter((e) => (e.who || []).includes(whose.id)); M = new Map(E.map((e) => [e.id, e]));
      return { ok: true, rows: E.map((e) => e.id), cols: COLS.map(([key, label, x]) => Object.assign({ key, label, input: "글", ro: "일정은 원본에서 바꿉니다" }, x, x && x.input === "고르기" && { opts: picks(key) })) };
    });
  }
  /* 보조창 = 그 일정이 처음 생긴 메뉴의 것(보기만 · 「○○에서 수정」). 예정 회차는 줄이 없어 일정의 글만 */
  const goTo = (row) => { if (!M.has(row)) return null; const e = M.get(row), o = originOf(m, SPEC.at, e, WHOLE); return homeOf(m, SPEC.at, e, WHOLE) || (o ? Object.assign({ tab: "" }, o.to, e.plan && { spot: { ev: e.id } }) : null); }, { inside } = boxes(m, SPEC, goTo), paged = (row) => { const o = M.has(row) && originOf(m, SPEC.at, M.get(row), WHOLE); return !!o && (!!o.to.row || M.get(row).plan); };
  /* 추가 = 어느 일정인지 고르고 그 메뉴의 추가 창으로(주인은 저절로) — 고를 것이 하나면 바로 */
  const L = whose.adds || [], adder = L.length ? { name: "일정 추가", why: () => "", menus: L, open: (o) => { const x = o.pick || L[0]; return addWin(o.home, o.at, Object.assign({}, o, { form: x.form() })); } } : null;
  return {
    key: m.key, title: m.name, icon: m.icon, noun: "일정", load, text, value: text, save: () => Promise.resolve({ ok: true }), views: (m.views || []).filter((v) => ["표", "목록", "카드"].includes(v) || rowDays(m).includes(v)), every: true, adder, sort: [{ col: "day" }, { col: "from" }], hint: { sub: ["day", "sub"], date: "day", kind: "sub", state: "", body: "", off: "", lines: [], cal: { date: "day", to: "end", s: "from", e: "to", title: "title", more: "roll", band: "top", fill: "sub" } }, paint: (row, k) => (M.has(row) ? color(M.get(row), k === "top") : ""), loose: [],
    /* 기간 글과 넘기기는 보고 있는 달력을 따름(하루 · 한 주 · 한 달). 읽는 것은 그 달과 앞뒤 주(연간이면 한 해)라 연간을 오갈 때만 다시 읽음 */
    span: { get unit() { return calL ? frame(calL, day).unit : "month"; }, now: () => term, day: () => day, label: () => (calL ? frame(calL, day).label : term.label), fit(v, S) { calL = [WEEK, MONTH, YEAR, AGENDA].includes(v) ? lookOf(v, S) : null; const was = term.from + term.to; term = wide(day); return term.from + term.to !== was; }, go(n) { day = typeof n === "string" ? n : n ? (calL ? turn(calL, day, n) : step("month", day, n)) : ymd(new Date()); term = wide(day); } },
    rowTitle: (row) => text(row, "title"), rowSub: (row) => text(row, "day"), rowIcon: (row) => ({ icon: (M.has(row) && artOf(ITEMS, M.get(row))) || m.icon /* 보조창 머리 = 그 세부의 아이콘(블록에는 없음 — 대표 261224) */, tone: toneOf((M.has(row) && color(M.get(row))) || "회색") }), expand: paged, goTo, inside, about: (row) => { const e = M.get(row); return e && { tone: blockTone(color(e), color(e, true)), top: e.top, sub: e.sub, open: e.open, info: e.info }; }, tabs: [], item: { tabs: [], groups: [{ title: "", cols: COLS.map((c) => c[0]), subs: [] }], hide: [], acts: {} },
  };
}
