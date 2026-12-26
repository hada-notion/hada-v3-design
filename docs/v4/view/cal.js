// 캘린더 메뉴 한 장 — 페이지 틀(경로 · 제목 · 기간 전환 + [주간|월간] · 필터 칩)에 월간 · 주간과 공통 일정 보조창을 엮는다. viewSet 과 같은 약속(show · left · editing · back · destroy)이라 앱은 구별하지 않는다.
//   calView(host, spec, env): spec.cal = { m 메뉴 구성, at(메뉴 key) → 메뉴 구성, form(메뉴 key) → 더하고 고칠 명세, twin 제목 스위치의 짝 메뉴(그 구성의 weekly.twin 이 여기), now 다른 메뉴에 다녀와도 남길 것 { day, look 보기 설정(cal/look.mjs), saved 저장한 보기 설정 } } · env = 보기 묶음(set.js)과 같음 · 답의 keys = 하단바에 보일 키
//   보기는 구성의 views 에 적힌 것만(주간 · 월간, 학사일정은 목록 · 연간도). 개별 페이지로 가면 같은 명세의 보기 묶음(set.js)이 그 자리에 뜬다 — 달력은 뒤에 그대로
//   도구 단추 = 찾기(보이는 기간에서 거름 · Enter = 다음 것, 없으면 앞뒤 석 달에서) · 보기 설정(필터 · 정렬 = 겹칠 때 차례 · 그룹화 = 시각이 겹치는 같은 값끼리 한 블록 · 숨기기 = 마우스를 올렸을 때의 미리보기 · 레이아웃 — cal-tools.js) · 인쇄(보이는 한 장) · 추가(이 메뉴, 없으면 일정이 사는 메뉴 가운데 고름) · 보조창
//   필터 칩 = 어느 캘린더든 분류 · 세부(분류를 풀면 전체 일정, 처음 켜진 분류만 메뉴마다 다름 — 서버 저장소 docs/결정/화면/캘린더-단계-통합과-개별.md). 고른 것은 보는 동안만이라 저장 단추가 없고, 보기 설정만 [저장]을 누르면 계정마다 남음(자리 = 메뉴 key/캘린더)
//   색 = 필터 칩 1단계 → 왼쪽 띠, 2단계 → 바탕(보기-색-규칙.md — 대표 261223). 휴강은 회색 · 일정을 누르면 어느 캘린더든 공통 일정 보조창 먼저(캘린더-한-모델과-단면.md) — 보기만, 고치는 것은 [이동]한 원본에서
// 키: 화살표 = 하루 · 한 주(보조창이 열려 있으면 앞뒤 일정) · PageUp · PageDown = 한 달 · 숫자 = 보이는 요일 · Alt+휠 = 확대 · 축소 · Ctrl+F = 찾기 · Alt+] = 보조창 · Esc = 가장 안쪽 겹 하나(서버 저장소 docs/기준/화면/단축키.md)
// 자기 일정 = 끌어 옮기기 · 끝을 끌어 늘리기 · 우클릭 메뉴 · Ctrl+Z(cal-do.js). 빈 곳을 끌거나 두 번 누르면 그 자리가 채워진 추가 창
import { css, on, put, style } from "../core/dom.js?v=5666e7e4";
import { place, unplace } from "../core/pop.js?v=5666e7e4";
import { calViews, homeOf, originOf } from "../menus/fields.mjs?v=5666e7e4";
import { once, pieces, span, step, ymd } from "../core/span.mjs?v=5666e7e4";
import { HOUR, bundle, clock, onDay, weekOf } from "../cal/logic.mjs?v=5666e7e4";
import { CREW, STAFF, rosterOf } from "../cal/roster.mjs?v=5666e7e4";
import { AGENDA, MONTH, ROW_MAX, VIEWS, WEEK, YEAR, YEAR_MAX, clean, frame, isTable, parts, rowName, turn, walk } from "../cal/look.mjs?v=5666e7e4";
import { card, columns, kind, ranked, sift, toolChips, valueOf } from "../cal/props.mjs?v=5666e7e4";
import { tipOn } from "../cal/tip.js?v=5666e7e4";
import { CREW_LIST, ONCE, PEOPLE, STUDENTS, TAG, TOP, WHOLE, artOf, crewOf, editor, events, homes, namedIn, needs, seats, studentsOf, subList, subsOf, tints, tones, painter, tops, withClasses } from "../cal/source.mjs?v=5666e7e4";
import { weekTable } from "../cal/week-table.js?v=5666e7e4";
import { agendaHtml, band, tall, calCss, capOf, dayName, hourPos, listHtml, monthHtml, weekHtml, yearHtml } from "../cal/draw.js?v=5666e7e4";
import { findInput } from "../inputs/find/draw.js?v=5666e7e4";
import { PERSON, blockTone, pickCell, pickInput, toneOf } from "../inputs/pick-board/draw.js?v=5666e7e4";
import { infoRows } from "../info/rows.js?v=5666e7e4";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=5666e7e4";
import { asideCss, asideFrame, asideGrip, asideHead, asideMove } from "../page/aside.js?v=5666e7e4";
import { spanCss, spanNav } from "../page/span.js?v=5666e7e4";
import { toolsCss, toolBtns, toolRow } from "../page/tools.js?v=5666e7e4";
import { optPop, viewPopCss } from "../page/viewpop.js?v=5666e7e4";
import { tabsCss } from "../page/tabs.js?v=5666e7e4";
import { stateBox } from "../page/state.js?v=5666e7e4";
import { N } from "../values/values.js?v=5666e7e4";
import { BRANCH } from "../server/branch.js?v=5666e7e4";
import { optionLists } from "../server/options.mjs?v=5666e7e4";
import { say } from "../server/rows.mjs?v=5666e7e4";
import { chipVals, findIn, isChip, live, withVals, ymd as dayNum } from "../table/filter.mjs?v=5666e7e4";
import { SRV } from "../server/server.js?v=5666e7e4";
import { addWin } from "./cal-form.js?v=5666e7e4";
import { addSteps, calAddCss, kindsOf } from "./cal-add.js?v=5666e7e4";
import { dragOn } from "../cal/drag.js?v=5666e7e4";
import { calDo } from "./cal-do.js?v=5666e7e4";
import { typing as inked, word } from "./look-steps.mjs?v=5666e7e4";
import { dayClick } from "./day-click.js?v=5666e7e4";
import { isToday, lookDigit, lookWheel } from "./look-keys.js?v=5666e7e4";
import { calTools } from "./cal-tools.js?v=5666e7e4";
import { carried, named } from "../menus/weekly.mjs?v=5666e7e4";
import { inputOf } from "./inputs.js?v=5666e7e4";
import { viewPageCss } from "./page.js?v=5666e7e4";
import { printOut } from "./print.js?v=5666e7e4";
import { spanPick } from "./span-pick.js?v=5666e7e4";
import { asideDoc, asidePage, asidePart } from "./aside-cal.js?v=5666e7e4";
import { boxOf, viewSet, viewSetCss } from "./set.js?v=5666e7e4";

export const calViewCss = css`
.cv-l{position:absolute;z-index:var(--층-고정-위);top:50%;left:50%;transform:translateX(-50%);padding:var(--간격-6) var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);color:var(--회색-7);font-size:var(--글자-13);pointer-events:none;animation:st-late var(--시간-느림) var(--시간-느림) both}   /* 잠깐이면 안 보이고 늦어질 때만 */
.cv-l[hidden]{display:none}
.cv-go{margin:var(--간격-칸여백) 0 0;font-size:var(--글자-14)}
`;
const FRESH = "hada-fresh", RENEW_MS = 10000, ALL = { v: "전체", t: "전체" }, LOCK = "원본 화면에서 바꿉니다";
const ROWS = [["top", "1차 구분"], ["sub", "2차 구분"], ["title", "일정명"], ["when", "날짜"], ["sum", "요약"]].map(([key, label]) => ({ key, label, input: "글", ro: LOCK })), CHIP = ["top", "sub"], FAR = 3;
const dot = (d) => d.replace(/-/g, ".");

export function calView(host, spec, env) {
  [pageCss, tabsCss, toolsCss, spanCss, asideCss, viewPopCss, viewPageCss, viewSetCss, calCss, calViewCss, calAddCss].forEach(style);
  const { m, at, now } = spec.cal, form = (key, day) => { const F = spec.cal.form(key); if (F && F.span && day) F.span.go(day); return F; }, HAS = calViews(m), V = VIEWS.filter((v) => HAS.includes(v[0])), tone = m.tone || ["강조-연함", "강조-진함"], prefAt = m.key + "/캘린더", HOME = homes(m), ITEMS = withClasses(optionLists((q) => SRV.call(q)), (q) => SRV.call(q), spec.cal.classIcon), AS = m.key === WHOLE ? "분류" : "", TINTS = tints(m);   /* 통합일정은 처음부터 분류로 묶음(대표 261223) */
  host.innerHTML = '<div class="vs"><div class="vs-pg" data-part="캘린더 페이지">' + pageFrame() + '</div><div class="vs-pg" hidden></div></div>';
  const calEl = host.firstChild.firstChild, listEl = host.firstChild.lastChild, headEl = calEl.querySelector('[data-pslot="head"]'), body = calEl.querySelector(".pg-body"), asideEl = calEl.querySelector('[data-pslot="aside"]');
  const flEl = document.createElement("div"), box = document.createElement("div"); flEl.className = "pv-fl"; headEl.after(flEl); box.className = "pv-tab list"; body.appendChild(box); asideGrip(asideEl);
  const waitEl = document.createElement("div"); waitEl.className = "cv-l"; waitEl.setAttribute("role", "status"); waitEl.textContent = "불러오는 중"; waitEl.hidden = true; body.appendChild(waitEl);
  if (!now.day) Object.assign(now, { day: ymd(new Date()), look: clean(null, HAS, AS, TINTS), saved: "" });
  /* 처음 칩 = 분류 · 세부 · 담당(담당은 대표 261225 "모든 일정 캘린더에" — 나머지는 필터에서 체크해 꺼냄). 짝 메뉴(시간표)의 칩에서 고른 값이 오가며 따라감(five = 짝의 열 이름으로, 여기 없는 것도 돌아갈 때를 위해 지님) */
  const TWIN = spec.cal.twin, LIKE = TWIN ? carried(TWIN.weekly, (k) => TWIN.fields.find((f) => f.key === k), m.fields) : [];
  const FIRST = { top: HOME, sub: [], filter: { any: false, rules: [["담당", "is", []]] }, five: {} }; Object.assign(now, FIRST);   /* 필터는 보는 동안만 — 캘린더마다 맡은 일이 있어 저장하지 않고, 다시 열면 그 캘린더의 처음 필터(대표 261223). 뒤로 돌아온 것이면 spot 이 되살림 */
  let fold = false, tools = false, finding = false, q = "", typing = false, aim = false, got = {}, E = [], shown = [], cur = null, info = null, table = null, FC = null, pop = null, dead = false, seq = 0, had = "", read = 0, why = "", week = 0;   /* week = 날짜를 눌러 하루만 보는 동안, 그 전에 보이던 요일 수 */

  // ── 읽기 ──
  const today = () => ymd(new Date()), look = () => now.look, groups = () => [WEEK, MONTH].includes(look().cal), term = () => frame(now.look, now.day);
  const range = () => { const s = term(); return look().cal === YEAR ? { from: s.from, to: s.to } : { from: span("week", s.from).from, to: span("week", s.to).to }; };
  const crew = () => m.table === CREW && isTable(look()) && look().row === "담당", WHO = ((m.fields || []).find((f) => f.key === "담당") || { name: "직원" }).name;   /* 직원별 근무 = 적힌 것이 없는 직원 · 날도 보임 */
  /* 읽을 보기 = 보이는 분류의 것만(이미 더 넓게 읽었으면 그대로 — 분류를 끌 때 다시 읽지 않게) */
  let wide = [], wideAt = ""; const wants = () => { const N = needs(now.top, m.view).concat(crew() ? STAFF : [CREW_LIST], LIKE.some((x) => x.from) ? STUDENTS : [], namedIn(now.top) ? PEOPLE : []); return wideAt === JSON.stringify(range()) && N.every((v) => wide.includes(v)) ? wide : N; };   /* 넓게 읽은 것은 그 기간에서만 — 기간을 옮기면 보이는 분류의 것만 */
  const need = () => JSON.stringify([range(), crew(), wants()]);   /* 이미 읽은 것과 다르면 다시 읽음 */
  let have = ""; const waits = () => need() !== have;   /* have = 답이 온 것. 다르면 아직 불러오는 중 — 빈 달력을 「일정 없음」으로 읽지 않게 */
  /* 긴 기간(연간 · 앞뒤 석 달 찾기)은 나눠 읽어 이음. 두 조각에 걸친 일정은 한 번만 */
  function fetchAll(r) {
    const branch = (window.hadaMe.branches[BRANCH.cur()] || {}).id, ask = (q) => SRV.call(Object.assign({ op: "slice" }, q)).then((x) => x || {}, () => ({ ok: false, why: "net" }));
    return Promise.all(wants().map((name) => (name === "옵션항목" || ONCE.concat(STAFF, STUDENTS, PEOPLE).includes(name) ? ask(name === "옵션항목" ? { name } : { name, branch }) : Promise.all(pieces(r).map((range) => ask({ name, range, month: range.from.slice(0, 7), branch }))).then((A) => A.find((x) => !x.ok) || (A.length > 1 ? Object.assign({}, A[0], { rows: once(A.flatMap((x) => x.rows)) }) : A[0]))).then((x) => [name, x]))).then(Object.fromEntries);
  }
  function load() {
    const n = ++seq; read = Date.now(); wide = wants(); wideAt = JSON.stringify(range()); had = need();
    return fetchAll(range()).then((L) => {
      if (dead || n !== seq) return; const last = got["통합캘린더"], fail = !L["통합캘린더"].ok && have === had && last && last.ok; if (fail) return env.notice("일정을 다시 읽지 못했습니다 · " + say(L["통합캘린더"].why));   /* 보던 일정은 그대로 */ have = had; got = L; ITEMS.take(got["옵션항목"].ok ? got["옵션항목"].rows : []); ITEMS.learn(got); const main = got["통합캘린더"]; why = main.ok ? "" : say(main.why);
      E = main.ok ? events(m, got, ITEMS, at) : []; if (cur) cur = E.find((e) => e.id === cur.id) || E.find((e) => !e.plan && !cur.plan && e.src.t === cur.src.t && e.src.id === cur.src.id) || null; /* 날짜를 옮겨도 그 일정 */ draw(); if (asideOn()) aside();
    });
  }
  const renew = (e) => { if (!box.isConnected) { read = 0; return; } if (listEl.hidden && (e.type === FRESH || Date.now() - read > RENEW_MS)) load(); };

  // ── 거르기 · 색 ──
  /* 거를 열 = 읽은 일정의 속성 + 짝 메뉴와 같은 이름의 열 · 수강학생 */
  /* 이어진 값은 여기서도 표와 같은 꼴: 직원 = 동그라미 · 클래스 = 표지 + 밑줄(대표 261224 "동일한 규칙") */
  const CLS = (v) => ITEMS.of(TAG["수업"]).concat(ITEMS.off(TAG["수업"])).find((x) => x.v === v), LOOKS = { 담당: () => ({ mark: PERSON }), 클래스: CLS }, faced = (c) => (LOOKS[c.key] ? Object.assign(c, { opts: c.opts.map((x) => Object.assign({}, x, LOOKS[c.key](x.v))) }) : c);
  const COLS = () => columns(E, { 담당: crewOf(got) }).map(faced).map((c) => { const x = LIKE.find((y) => y.col === c.key); return x ? Object.assign(c, { label: x.name }) : c; }).concat(LIKE.filter((x) => x.from).map((x) => ({ key: x.col, label: x.name, input: "고르기", opts: named(studentsOf(got).map((l) => [l.id, l.name])) }))), sayV = (k, v) => ((((COLS().find((c) => c.key === k) || {}).opts || []).find((o) => o.v === v) || {}).t || v);
  const keep = () => { if (!TWIN) return null; const V = chipVals(now.filter, kind); return { day: now.day, five: Object.assign({}, now.five, Object.fromEntries(LIKE.map((x) => [x.key, V[x.col] || []]))) }; };
  const bring = (five) => { snap = null; now.five = five; now.filter = withVals(now.filter, kind, Object.fromEntries(LIKE.filter((x) => five[x.key]).map((x) => [x.col, five[x.key]]))); };
  const inTop = (e) => !now.top.length || now.top.includes(e.top), inSub = (e) => !now.sub.length || subList(e).some((v) => now.sub.includes(v));
  const cellsOf = (e) => [{ t: e.title, name: true }, { t: dot(e.from), date: true }].concat([e.sub, e.top, e.more, e.sum].filter(Boolean).map((t) => ({ t }))), finds = (L) => { const f = findIn(q, typing, L, cellsOf); return f ? L.filter(f) : L; };
  const fits = (L) => sift(now.filter, dayNum(new Date()))(L.filter(inTop).filter(inSub)), opts = () => { const T = tops(ITEMS), V = (L) => L.map((x) => x.v); return { 분류: V(T), 세부: V(subsOf(ITEMS, E, V(T))) }; };
  const join = (L) => (look().group && groups() ? bundle(L, (e) => (e.src.t === "staff_hours" ? "" : valueOf(e, look().group)), blockTone("기본")) : L);   /* 그룹화를 고른 때만. 표는 칸마다 묶음 · 정해 둔 근무 시각은 적힌 일정이 아니라 묶지 않음 */
  function pickOut() {
    const paint = painter(ITEMS, E), week = look().cal === WEEK; shown = ranked(finds(fits(E)), look().sort, opts()).map((e) => { return Object.assign({}, e, week && e.top === "수업" && !e.more && { more: e.sum }, { card: true, grab: DO.grab(e), tone: blockTone(...paint(e, look())) }); });
    drawn = isTable(look()) ? shown : join(shown);
  }
  /* 순서 · 색은 옵션 한 곳 — 바꾸면 보이는 차례(우선순위)와 색이 바로 따라감 */
  const changed = () => { if (dead) return; E = events(m, got, ITEMS, at); draw(); if (asideOn()) aside(); };
  const CHIPS = () => [{ k: "top", name: "분류", opts: () => tops(ITEMS), edit: () => editor(ITEMS, [TOP], changed) }].concat(now.top.length ? { k: "sub", name: "세부", opts: () => subsOf(ITEMS, E.filter(inTop), now.top), edit: () => editor(ITEMS, now.top.map((t) => TAG[t]), changed) } : [], ruleChips());
  function ruleChips() { const C = COLS(); return now.filter.rules.flatMap((r, i) => { const c = isChip(r, kind) && C.find((x) => x.key === r[0]); return c ? { k: "filter", rule: i, name: c.label, opts: () => c.opts, edit: () => null } : []; }); }
  const picked = (c) => (c.rule != null ? now.filter.rules[c.rule][2] : now[c.k]), offChips = () => toolChips(groups() ? look() : Object.assign({}, look(), { group: "" }), now.filter, sayV, TINTS.name).filter((c) => c.k !== "filter" || !isChip(now.filter.rules[c.i], kind));
  let late = false, seenY = false, drawn = [];   /* drawn = 묶음까지 한, 실제로 그리는 일정들 */

  // ── 그리기 ──
  function head() {
    const L = CHIPS(), t = term(), was = differ(), dirty = Object.values(was).filter(Boolean).length;
    put(headEl, pageHead({ path: [{ label: spec.group, up: true }, { label: m.name }], fold, icon: m.icon, tone, title: m.name, twin: TWIN && TWIN.name, help: m.help, row: spanNav({ unit: t.unit, label: t.label, seg: { list: V, cur: look().cal } }) + toolBtns({ keys: ["search", "settings", "print"].concat(adds().length ? "add" : [], "aside"), add: (m.make || {}).name || (m.noun ? m.noun + " 추가" : ""), on: { settings: tools, aside: asideOn(), search: !!q }, find: finding, dirty, chips: L.map((c, i) => {
      const on = picked(c), one = on.length ? c.opts().find((o) => o.v === on[0]) || { v: on[0], t: on[0] } : ALL; return { i, all: !on.length, dirty: c.rule != null ? on.length > 0 : !same(on, FIRST[c.k]), name: c.name, t: c.name + " " + (on.map((v) => (c.opts().find((o) => o.v === v) || { t: v }).t).join(", ") || ALL.t), face: pickCell({ opts: [one] }, one.v), more: on.length > 1 ? on.length - 1 : 0 }; }) }), under: tools ? toolRow({ icon: "cal", dirty, still: !moved(), chips: offChips(), on: { filter: now.filter.rules.some(live), sort: look().sort.length > 0, group: groups() && !!look().group }, was: Object.assign({}, was, { filter: ruled() }), open: TOOLS.at() }) : "" }));
    const f = headEl.querySelector(".pl-find"); FI.box.hidden = !f; if (f) over(FI.box, f); TOOLS.draw();
    if (FC) { const b = headEl.querySelector('[data-pg="fchip"][data-i="' + FC.i + '"]'); if (b) over(FC.el, b); }
  }
  function draw() {
    if (DRAG && DRAG.busy()) { late = true; return; } late = false; const was = box.querySelector(".cx"), still = was && was.at === sideKey(), side = still ? was.scrollLeft : null, down = still && look().cal !== WEEK ? was.scrollTop : 0; TIP.off(); pickOut();   /* 끄는 동안은 판을 그대로 — 놓으면 다시 그림 */
    noted(); head(); popOff(); waitEl.hidden = !waits(); if (read && need() !== had) load();
    if (why) { box.innerHTML = '<div role="status">' + stateBox({ icon: "info", title: "일정을 읽지 못했습니다", sub: why, act: { do: "again", label: "다시 읽기" } }) + "</div>"; return; }
    const cal = look().cal, r = cal === AGENDA ? term() : range(), has = (L) => L.some((e) => e.to >= r.from && e.from <= r.to), t = new Date(), o = { day: now.day, L: look(), at: aim ? now.day : "", today: today(), now: t.getHours() * HOUR + t.getMinutes(), E: drawn, none: waits() || has(shown) ? "" : q.trim() ? "찾는 일정이 이 기간에 없습니다 · Enter를 누르면 앞뒤 석 달에서 찾습니다" : cal !== AGENDA ? "" : has(E) ? "조건에 맞는 일정이 없습니다 · 필터를 바꿔 보세요" : term().label + " 일정이 없습니다" };
    if (isTable(look())) { const w0 = box.querySelector(".cw-b"), y = w0 ? w0.scrollTop : 0; put(box, table1(o)); if (box.firstChild) box.firstChild.scrollTop = y; }
    else if (cal === WEEK) { const was = box.querySelector(".cx.week"), y = was && seenY ? (was.scrollTop + was.clientHeight / 2) / was.scrollHeight : null, first = Math.min(...shown.filter((e) => e.s != null).map((e) => e.s)); put(box, weekHtml(Object.assign(o, { max: ROW_MAX, cap: capOf(box, look().wd) })));
      const w = box.firstChild; seenY = E.length > 0; band(w); tall(w, look().gap); w.scrollTop = y != null ? Math.round(y * w.scrollHeight - w.clientHeight / 2) : (first < Infinity ? hourPos(w.lastChild, first) * w.lastChild.offsetHeight - N["크기-20"] : 0); }   /* 처음에는 첫 일정이 보이게 */
    else put(box, cal === YEAR ? yearHtml(Object.assign(o, { max: YEAR_MAX })) : cal === AGENDA ? agendaHtml(Object.assign(o, r)) : monthHtml(Object.assign(o, { max: fit() })));
    if (down) box.querySelector(".cx").scrollTop = down; mark(); sideTo(side); if (DRAG) DRAG.again();
  }
  /* 옆으로 밀어 보는 폭(휴대폰): 처음에는 보는 날이 보이게, 다시 그려도 보던 자리 */
  const sideKey = () => look().cal + term().from;
  function sideTo(x) { const el = box.querySelector(".cx"); if (!el) return; el.at = sideKey(); if (el.scrollWidth <= el.clientWidth) return; const d = el.querySelector('.cx-n.now,[data-day="' + now.day + '"]'); el.scrollLeft = x != null ? x : d ? d.getBoundingClientRect().right - el.getBoundingClientRect().right + el.clientWidth / 2 : 0; }
  /* 주간의 「표」 — 담당 · 강의실처럼 여럿이면 줄마다 하나씩 */
  const table1 = (o) => {
    const k = look().row, days = weekOf(now.day, look().wd), of = (e) => valueOf(e, k).split(", "), paint = painter(ITEMS, E), R = crew() ? rosterOf(Object.assign({ days, E }, Object.fromEntries(["staff", "hours", "leaves"].map((n, i) => [n, (got[STAFF[i]] || {}).rows || []])))) : null, all = o.E.concat(R ? finds(fits(R.plans)).map((e) => Object.assign(e, { tone: blockTone(...paint(e, look())) })) : []);
    const whole = R && !q.trim() && !now.sub.length && !now.filter.rules.some(live), names = [...new Set(all.flatMap(of).concat(whole ? R.names : []))].filter(Boolean).sort((a, b) => a.localeCompare(b, "ko", { numeric: true }));
    return weekTable({ name: "주간 표", corner: rowName(k, WHO), days, E: all, of, names, face: k === "담당" ? (v) => pickCell({ opts: [{ v, t: v, kind: "직원", mark: PERSON }] }, v) : null, say: R ? (v) => R.say[v] || "" : null, today: o.today, more: true, join }) || (waits() ? "" : stateBox({ icon: "info", title: term().label + " 일정이 없습니다" }));
  };
  /* 한 칸에 들어가는 줄 수 = 실제로 놓인 한 주의 높이로 */
  function fit() {
    box.innerHTML = monthHtml({ day: now.day, L: look(), today: "", E: [], max: 1 });
    const w = box.querySelector(".cx-w"), c = getComputedStyle(w), px = (s) => parseFloat(s), one = N["크기-26"] + N["간격-붙임"], n = box.querySelectorAll(".cx-w").length, all = box.clientHeight - px(getComputedStyle(w.parentElement).paddingBottom) - w.parentElement.firstChild.offsetHeight;
    return Math.max(2, Math.floor((Math.max(all / n, px(c.minHeight)) - N["크기-32"]) / one));
  }
  const mark = () => box.querySelectorAll(".cx-ev").forEach((b) => b.classList.toggle("on", !!cur && b.dataset.id.split(",").includes(cur.id)));

  // ── 공통 일정 보조창 ──
  const asideOn = () => !!asideEl.firstChild;
  const source = (e) => originOf(m, at, e, WHOLE);
  /* 저장된 일정 = 그 자료의 보조창 그대로(다른 자리와 같은 정보 줄 · 탭 — 대표 261225): 어느 캘린더에서 열어도 여기서 고침(통합일정도 — 대표 261225).
     BX = 끼운 것 { k, el, v } · LK = 그 안에서 누른 이어진 자료들(← 로 한 단계씩) */
  const OPEN = boxOf({ key: m.key, title: m.name, group: spec.group, peek: spec.cal.box.inside }, Object.assign({}, env, { sign: env.sign })); let BX = null, LK = [];
  const home = (e) => homeOf(m, at, e), here = () => LK[LK.length - 1] || (cur && home(cur)), boxEnd = () => { sideEnd(); if (!BX) return; const b = BX; BX = null; b.el.remove(); if (!dead && b.v && (b.v.hist() || {}).undo) { b.kept = true; DO.ride({ hist: () => b.v.hist(), back: (k) => b.v.back(k), destroy: () => b.v.destroy() }); } else if (b.v) b.v.destroy(); };
  let side = "", SD = null, sideIn = null; const sideEnd = () => { const b = SD; SD = null; if (!dead && b && (b.v.hist() || {}).undo) { b.kept = true; b.v.hide(); DO.ride({ hist: () => b.v.hist(), back: (k) => b.v.undo(k), destroy: () => b.v.destroy() }); } else if (b) b.v.destroy(); }, anew = () => { spec.cal.box.stale(); boxEnd(); return load(); };
  const hists = () => [SD && SD.v.hist(), BX && BX.v && BX.v.hist()].map((h) => h || {}), backTo = (k) => { const [a, b] = hists(), on = (h) => (k === "was" ? h.undo : h.redo); if (on(a)) SD.v.undo(k); else if (on(b)) BX.v.back(k); else DO.back(k); };   /* 보던 보조창에서 고친 것 먼저 */
  function linkIn(to) { if (to.run) return to.run(env.notice); if (!spec.cal.box.can(to)) return env.go(to); LK.push(Object.assign({}, to, { from: side })); side = ""; aside(); asideMove(asideEl, "deep"); }
  function asideBack() { if (AF && AF.back) return AF.back(); if ((SD && SD.v.back()) || !LK.length) return; side = LK.pop().from || ""; aside(); asideMove(asideEl, "back"); }
  function boxDraw(to) {
    const body = asideEl.querySelector(".as-body"), k = [to.key, to.row, to.branch, LK.length, to.why].join("|");
    if (!BX || BX.k !== k) {
      boxEnd(); if (info) info.destroy(); info = null; body.innerHTML = ""; const b = BX = { k, el: document.createElement("div"), v: null }; b.el.className = "as-in"; body.appendChild(b.el);
      b.v = OPEN(b.el, to.row, to, { hist: () => DO.hist(), back: (k) => backTo(k), go: linkIn, saved: () => (b.kept ? anew() : load()), ready: (ok) => { if (dead || BX !== b) return; if (!ok && LK.length) { env.notice("여기서 열 수 없는 자료입니다"); return asideBack(); } if (!ok) b.no = true; aside(); } });
    }
    if (BX.no || !BX.v) return false; const v = BX.v, H = v.head(), PN = v.panel, ON = PN.findIndex((p) => p.key === side), sk = k + "|" + side;
    if (SD && (ON < 0 || SD.k !== sk)) sideEnd(); body.classList.toggle("side", ON >= 0);
    if (ON >= 0 && !SD) { const p = PN[ON], run = (job) => v.menu.runJob(0, job, [to.row]), now1 = { k: sk, v: null, kept: false }; SD = now1; now1.v = p.doc ? asideDoc(body, { label: p.label, ro: (v.menu.cols(0).find((c) => c.key === p.doc) || {}).ro, value: () => v.menu.value(0, to.row, p.doc), save: (x) => v.menu.change(0, [{ row: to.row, col: p.doc, v: x }]) }) : p.part ? asidePart(body, p.part, { row: to.row, first: true, me: env.sign().name, notice: env.notice, run, go: (g) => linkIn(g.key ? g : { key: to.key, row: g, tab: "", branch: to.branch }) }) : asidePage(body, p.open(to.row, to.day || cur.from), { hist: () => DO.hist(), go: env.go, saved: () => (now1.kept ? anew() : load()), shut: asideOff, back: (z) => DO.back(z) }); if (sideIn) { const q = sideIn; sideIn = null; SD.v.seat(q); } }
    if (SD && SD.v && SD.v.again) SD.v.again();
    put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead(Object.assign({ title: cur.title, sub: [], icon: m.icon, tone }, H, { state: H && H.state ? pickCell({ opts: [{ v: H.state.t, t: H.state.t, c: H.state.c, dot: true }] }, H.state.t) : "", back: LK.length > 0, expand: v.paged, fix: v.fix, more: !!H, tab: ["정보"].concat(PN.map((p) => p.label)), cur: ON + 1 }))); return true;
  }
  let AF = null; const formEnd = () => { const f = AF; AF = null; if (!f) return; if (f.w) f.w.close(); if (f.step) f.step.destroy(); if (f.free) f.free(); };   /* 보조창에서 적는 추가 { w 연 창, step 분류 · 세부 고르기, back() 앞 단계로, free 끈 자리의 잔상을 놓음 } — 일정을 누르면 닫히고 그 일정이 나옴 */
  function aside() {
    if (AF) { if (!cur) return; formEnd(); }
    if (!cur) return asideOff(); const e = cur, first = !asideOn(), to = here(); if (first) asideEl.innerHTML = asideFrame();
    if (!to || !boxDraw(to)) textDraw(e); if (first) { asideMove(asideEl, "in"); head(); }
  }
  /* 열 자료가 아직 없거나(비용) 볼 수 없는 메뉴의 일정 = 일정의 글만 */
  function textDraw(e) {
    boxEnd(); const src = source(e), time = clock(e.s) + (e.e != null ? " ~ " + clock(e.e) : ""), val = { top: e.top, sub: e.sub, title: e.title, when: [dot(e.from) + (e.open ? " ~" : e.to > e.from ? " ~ " + dot(e.to) : ""), time].filter(Boolean).join(" "), sum: e.sum }, el = asideEl.querySelector(".as-body"); el.classList.remove("side"); side = "";
    const act = src ? src.name + " 열기" : "";
    put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: e.title, sub: [e.sub, dayName(e.from)].filter(Boolean).map((label) => ({ label })), icon: (src && src.icon) || m.icon, tone: toneOf(tones(ITEMS, E)(e)), art: artOf(ITEMS, e), expand: false, tab: ["정보"], cur: 0 }));
    if (info) info.destroy(); el.innerHTML = '<div class="cv-in"><div></div>' + (act ? '<button type="button" class="st-b cv-go" data-pg="origin"></button>' : "") + "</div>"; const hd = el.firstChild; if (act) hd.lastChild.textContent = act;
    info = infoRows(hd.firstChild, { nar: true, groups: [{ title: "", rows: ROWS.map((r) => (CHIP.includes(r.key) && e[r.key] ? Object.assign({}, r, { input: "고르기", opts: [{ v: e[r.key], t: e[r.key], c: tones(ITEMS, E)(e, r.key === "top"), ...(r.key === "sub" && { mark: ITEMS.mark(e.top, e.sub), art: artOf(ITEMS, e) }) }] }) : r)), subs: [] }], value: (k) => val[k], est: () => "", bad: () => null, fix() {}, save() {}, notice: env.notice, input: (h, io, cb) => inputOf(io).open(h, io, cb) });
  }
  function asideOff() { if (!asideOn()) return; formEnd(); asideMove(asideEl, "out"); boxEnd(); LK = []; tell(); side = ""; if (info) info.destroy(); info = null; cur = null; asideEl.innerHTML = ""; mark(); head(); }
  /* 단추 · Alt+] = 여닫기. 고른 일정이 없으면 보던 날부터 가장 가까운 일정 */
  function asideToggle() { if (asideOn()) return asideOff(); const L = inTerm(), e = L.find((x) => x.to >= (aim ? now.day : today())) || L[0]; if (e) open(e.id); else env.notice(term().label + " 일정이 없습니다"); }
  const inTerm = () => { const s = term(); return shown.filter((x) => x.to >= s.from && x.from <= s.to).sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : (a.s ?? -1) - (b.s ?? -1) || a.pri - b.pri)); };
  function open(id) { const was = cur; cur = shown.find((e) => e.id === id) || null; if (cur !== was) { LK = []; if (cur) spec.cal.box.stale(); } popOff(); aside(); mark(); const b = box.querySelector(".cx-t .cx-ev.on"); if (b) { const r = b.getBoundingClientRect(), t = box.querySelector(".cx-s").getBoundingClientRect(); if (r.top < t.bottom || r.bottom > box.getBoundingClientRect().bottom) b.scrollIntoView({ block: "center" }); } }   /* 고른 일정이 머리에 가리거나 화면 밖이면 가운데로 */

  // ── 더보기 · 묶음 판, 필터 칩 ──
  function popOff() { if (!pop) return; unplace(pop); pop.remove(); pop = null; letGo(); }
  function popOn(from, title, L) { const again = pop && pop.from === from; popOff(); if (again) return; pop = document.createElement("div"); pop.from = from; pop.className = "cx-p"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", title); pop.innerHTML = listHtml(title, L); calEl.appendChild(pop); place(from, pop); mark(); }
  function over(el, to) { const b = to.getBoundingClientRect(), L = flEl.getBoundingClientRect(); el.style.setProperty("--pop-x", L.right - b.right + "px"); el.style.setProperty("--pop-y", b.top - L.top + "px"); el.style.setProperty("--w", b.width + "px"); }
  function chipOff() { const c = FC; if (!c) return; FC = null; c.inp.destroy(); c.el.remove(); }
  function chipOn(i, from) {
    chipOff(); const c = CHIPS()[i], el = document.createElement("div"); el.className = "pv-fc"; el.innerHTML = '<div class="pv-fp"></div>'; el.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); }); flEl.appendChild(el);
    const inp = pickInput(el.firstChild, { v: picked(c), opts: c.opts, edit: c.edit() && c.edit, find: true, multi: true, all: true, size: "칸", ph: c.name, label: c.name + " 필터" }, (f) => { if (f.t === "save") { const V = f.v ? f.v.split(", ") : []; if (c.rule != null) now.filter = { any: now.filter.any, rules: now.filter.rules.map((x, n) => (n === c.rule ? [x[0], x[1], V] : x)) }; else now[c.k] = V; if (c.k === "top") now.sub = []; draw(); } else if (f.t !== "notice") setTimeout(chipOff, 0); });
    FC = { i, el, inp }; over(el, from); inp.send({ type: "focus" }); inp.el.focus({ preventScroll: true }); inp.send({ type: "open" });
  }

  // ── 보기 · 기간 ──
  const ruled = () => JSON.stringify(now.filter) !== JSON.stringify(FIRST.filter);
  const same = (a, b) => a.length === b.length && a.every((v) => b.includes(v)), sifted = () => !(same(now.top, FIRST.top) && same(now.sub, FIRST.sub)) || ruled();   /* 필터가 처음과 다름 — 주황 표시와 [초기화]만, [저장]은 없음(대표 261223) */
  /* 처음 · 저장한 꼴에서 바뀐 도구들 */
  function differ() { const w = now.saved ? JSON.parse(now.saved) : look(), { sort, group, hide, band, fill, ...rest } = kept(), off = (k) => JSON.stringify(w[k]) !== JSON.stringify(kept()[k]); return { filter: sifted(), sort: off("sort"), group: off("group"), hide: ["hide", "band", "fill"].some(off), layout: Object.keys(rest).some(off) }; }
  const kept = () => (week ? Object.assign({}, look(), { wd: week }) : look()), moved = () => !!now.saved && JSON.stringify(kept()) !== now.saved;   /* 날짜를 눌러 잠깐 하루만 보는 것은 바꾼 설정으로 치지 않음 */
  function save() { const v = JSON.stringify(kept()); env.prefs.set(prefAt, kept()).then((r) => { if (dead) return; if (!r.ok) return env.notice(r.why); now.saved = v; head(); env.notice("설정 저장"); }, () => env.notice("저장하지 못했어요 · 인터넷 연결을 확인해 주세요")); }
  function reset() { Object.assign(now, FIRST); setLook(JSON.parse(now.saved)); env.notice("설정 초기화"); }
  /* 보기 설정의 되돌리기 — 그릴 때마다 앞 꼴과 견줘 바뀐 것만 한 걸음(날짜 옮기기는 세지 않음 · 날짜를 눌러 하루만 보기는 보던 자리로 돌아가는 한 걸음) */
  let snap = null, back1 = false; const TOOL = (k) => (["top", "sub", "filter"].includes(k) ? "filter" : ["sort", "group"].includes(k) ? k : ["hide", "band", "fill"].includes(k) ? "hide" : "layout");
  const seen = () => Object.fromEntries(Object.entries(Object.assign({}, kept(), { top: now.top, sub: now.sub, filter: now.filter })).map(([k, v]) => [k, JSON.stringify(v)]));
  function noted() {
    const a = snap, b = snap = seen(); if (!a || back1 || !now.saved) return; const D = [...new Set(Object.keys(a).concat(Object.keys(b)))].filter((k) => a[k] !== b[k]); if (!D.length) return;
    const of = (x) => Object.fromEntries(D.map((k) => [k, x[k] === undefined ? undefined : JSON.parse(x[k])])), was = of(a), next = of(b);
    DO.looked({ name: word(D.map(TOOL)), was, now: next, on: D.join() === "gap" ? "확대" : D.join() === "filter" && inked(was.filter, next.filter) ? "글" : "", look: lookBack });
  }
  function lookBack(v) { chipOff(); if (v.at) { now.day = v.at.day; aim = false; if (asideOn()) asideOff(); back1 = true; try { setLook(v.at.look); } finally { back1 = false; } week = v.at.week; snap = seen(); return head(); }
    const L = Object.assign({}, v); back1 = true; try { ["top", "sub", "filter"].forEach((k) => { if (k in L) { now[k] = L[k]; delete L[k]; } }); if (Object.keys(L).length) setLook(L); else draw(); } finally { back1 = false; } TOOLS.draw(); }
  function setLook(v) { if ("wd" in v) week = 0; const cal = look().cal; now.look = Object.assign({}, look(), v); if (look().cal !== cal) { asideOff(); popOff(); box.innerHTML = ""; } draw(); }
  const mode = (k) => { if (k !== look().cal || week) setLook(Object.assign({ cal: k }, week && { wd: week })); };
  /* 날짜 칸 · 날짜 숫자 · 옮긴 날짜에서 Enter = 그 날짜의 주간, 하루만(대표 261224). 보기 단추를 누르면 보이는 요일은 원래대로 */
  const dayGo = (day) => { if (!HAS.includes(WEEK)) return; const wd = week || look().wd, was = spotOf(); now.day = day; aim = false; if (asideOn()) asideOff(); back1 = true; try { setLook({ cal: WEEK, wd: 1 }); } finally { back1 = false; } week = wd; snap = seen(); head(); DO.looked({ name: "하루만 보기", was: { at: was }, now: { at: spotOf() }, look: lookBack }); };
  const spotOf = () => ({ day: now.day, look: look(), week });
  /* 보이는 기간이 그대로면 다시 그리기만 */

  // ── 도구: 보기 설정 판 · 찾기 · 인쇄 · 추가 ──
  const TOOLS = calTools({ root: calEl, layer: flEl, anchor: () => headEl.querySelector('.ps-b[aria-pressed="true"]'), look, set: setLook, filter: () => now.filter, sift: (f) => { now.filter = f; draw(); }, cols: COLS, group: groups, tints: TINTS, head,
    layout: () => optPop({ parts: [{ k: "cal", title: "보기 방식", list: V }].concat(parts(look(), WHO)), now: look(), moved: differ().layout }) });
  const TIP = tipOn(box, (id) => { const e = drawn.find((x) => x.id === id); return e ? card(e, look().hide) : null; });
  const FI = (() => { const el = document.createElement("div"); el.className = "pv-find"; el.dataset.part = "찾기 칸"; flEl.appendChild(el); el.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); seek(e.shiftKey ? -1 : 1); } });
    return Object.assign(findInput(el, { v: "", label: "일정 찾기", ph: "검색", bar: true }, (f) => { if (f.t === "close") return findSet(false); q = f.v; typing = f.typing; draw(); }), { box: el }); })();
  const findAway = (e) => { if (!q && !FI.box.contains(e.target) && !(e.target.closest && e.target.closest('[data-k="search"]'))) setTimeout(() => { if (!dead && finding && !q) findSet(false); }, 0); };
  function findSet(on) { if (finding !== on) window[on ? "addEventListener" : "removeEventListener"]("click", findAway, true); finding = on; head(); if (on) FI.focus(); }
  /* Enter = 찾은 일정을 차례로 고름. 이 기간에 없으면 앞뒤 석 달에서 가장 가까운 것이 있는 날로 */
  async function seek(n) {
    if (!q.trim()) return; const L = inTerm(), i = cur ? L.findIndex((e) => e.id === cur.id) : -1; if (L.length) return open(L[(i < 0 ? (n > 0 ? 0 : L.length - 1) : i + n + L.length) % L.length].id);
    const word = q, r = await fetchAll({ from: step("month", now.day, -FAR), to: step("month", now.day, FAR) }); if (dead || word !== q) return; if (!r["통합캘린더"].ok) return env.notice(say(r["통합캘린더"].why));
    const gap = (e) => Math.abs(new Date(e.from) - new Date(now.day)), A = finds(fits(events(m, r, ITEMS, at))).sort((a, b) => gap(a) - gap(b)); if (!A.length) return env.notice("앞뒤 석 달 안에 찾는 일정이 없습니다");
    now.day = A[0].from; aim = true; draw(); await load(); if (!dead) open(A[0].id);
  }
  function printNow() {
    const s = term(), t = new Date(), o = { day: now.day, L: look(), today: today(), now: t.getHours() * HOUR + t.getMinutes(), E: drawn, max: ROW_MAX }, pick = CHIPS().map((c) => picked(c).length && c.name + " " + picked(c).map((v) => (c.opts().find((o) => o.v === v) || { t: v }).t).join(", ")).concat(offChips().filter((c) => c.k === "filter").map((c) => c.t), q.trim() && "찾는 글 '" + q.trim() + "'").filter(Boolean);
    printOut({ title: m.name, sub: [s.label].concat(pick).join(" · "), sign: env.sign(), sheet: { [WEEK]: isTable(look()) ? table1 : weekHtml, [YEAR]: yearHtml, [AGENDA]: agendaHtml, [MONTH]: monthHtml }[look().cal](look().cal === AGENDA ? Object.assign(o, s) : o) });
  }
  /* 더할 수 있는 메뉴: 이 메뉴, 아니면 여기 보이는 일정이 사는 메뉴들 */
  const canAdd = (key) => { const f = at(key) && at(key).date && form(key); return !!f && !!f.make && f.make.need.includes(at(key).date); };
  const plans = () => (m.adds || []).map((X) => ({ v: X.top, X, L: kindsOf(X, ITEMS).filter((k) => { const F = form(k.menu); return !!F && !!F.make && !F.make.why(); }) })).filter((p) => p.L.length);   /* 분류마다 여기서 추가할 수 있는 세부(메뉴 구성 adds) */
  const adds = () => (m.adds ? plans().map((p) => p.v) : m.readonly ? [] : canAdd(m.key) ? [m.key] : [...new Set(Object.values((m.go || {}).from || {}))].filter(canAdd));
  let slot = null, ghost = null;   /* 빈 곳에서 고른 자리 { day, s, e } · 어느 메뉴인지 고르는 동안 그 자리의 잔상을 놓아줄 함수 */
  const letGo = () => { const f = ghost; ghost = null; if (f) f(); };
  function addNow(from, spot, free) { slot = spot || null; if (m.adds) return steps("", free); const L = adds(); if (L.length === 1) return addAt(L[0], from, free); popOn(from, "어디에 추가할까요?", []); ghost = free || null; if (pop) pop.lastChild.innerHTML = L.map((k) => '<button type="button" class="vp-pb" data-pg="addto" data-k="' + k + '">' + at(k).name + "</button>").join(""); }
  /* 분류 → 세부 → 그 메뉴의 추가 창. 앞 단계로 = 「돌아가기」 */
  function steps(top, free, how) {
    const P = plans(), p = P.find((x) => x.v === top), was = AF, first = !asideOn() || !was; if (was) { AF = null; if (was.w) was.w.close(); if (was.step) was.step.destroy(); } popOff(); if (first) { asideOff(); asideEl.innerHTML = asideFrame(); } if (!P.length) { if (free) free(); return asideOff(); }
    const f = AF = { w: null, free, back: p ? () => steps("", free, "back") : null, step: null }, hue = (v) => (tops(ITEMS).find((o) => o.v === v) || {}).c;
    put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: "일정 추가", state: "", sub: [{ label: p ? p.v : "무엇을 추가할까요?" }], icon: m.icon, tone, tab: "", back: !!p, expand: false, more: false })); asideEl.querySelector(".as-body").innerHTML = ""; asideMove(asideEl, first ? "in" : how || "deep"); head();
    f.step = addSteps(asideEl.querySelector(".as-body"), p ? { label: "세부", icon: m.icon, rows: p.L, pick: (v) => { const k = plans().find((x) => x.v === top).L.find((x) => x.v === v); if (k) addAt(k.menu, null, free, Object.assign({ top, back: () => steps(top, free, "back") }, k)); }, again: () => steps(top, free, "back"),
      more: p.X.grow && { name: "세부 추가 · 편집", opts: () => kindsOf(p.X, ITEMS).map((k) => ({ v: k.v, t: k.v, c: k.c, art: k.art })), edit: () => editor(ITEMS, [p.X.list], () => {}, true) } }
      : { label: "분류", icon: m.icon, rows: P.map((x) => ({ v: x.v, c: hue(x.v), art: x.X.icon || (at(x.L[0].menu) || {}).icon, note: x.L.map((k) => k.v).join(" · ") })), pick: (v) => steps(v, free), again() {} });
  }
  function addAt(key, from, free = () => {}, plan = null) {
    const z = slot, C = seats(at(key)), G = form(key); if (plan) { const was = AF; AF = null; if (was && was.step) was.step.destroy(); } else { popOff(); asideOff(); } const s = term(), t = today(), day = z ? z.day : aim ? now.day : t >= s.from && t <= s.to ? t : s.from;
    const f = AF = { w: null, back: plan && plan.back, free: plan && free }; if (!plan) asideEl.innerHTML = asideFrame(); else asideEl.querySelector(".as-body").innerHTML = ""; put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: G.make.name || G.noun + " 추가", state: "", sub: plan ? [{ label: plan.top }, { label: plan.v }] : [], icon: at(key).icon || m.icon, tone, tab: "", back: !!plan, expand: false, more: false })); asideMove(asideEl, plan ? "deep" : "in"); head();   /* 본문에서 추가 = 보조창(대표 261225) */
    const body = asideEl.querySelector(".as-body"); addWin(body, body, Object.assign({ flat: true, form: form(key, day) }, plan ? { at0: plan.at0, side: plan.side, seat: Object.assign({ day }, z && { s: z.s, e: z.e }), seatAt: plan.seat ? { date: plan.seat } : { date: at(key).date, s: C.s, e: C.e } } : { day: Object.assign({ [at(key).date]: dot(day) }, z && z.s != null ? { [C.s]: clock(z.s), [C.e]: clock(z.e) } : {}) }, { notice: env.notice, over: () => { if (!plan) free(); if (AF === f) { AF = null; asideOff(); } }, done: (row) => { DO.added(row, key, day); if (plan) { free(); if (now.top.length && !now.top.includes(plan.top)) now.top = now.top.concat(plan.top); if (now.sub.length) now.sub = []; } return load().then(() => { const e = E.find((x) => "srv:" + x.src.id === row); if (e && !dead) { cur = e; aside(); mark(); } }); } })).then((w) => { if (AF !== f) { if (w) w.close(); } else if (w) f.w = w; else { free(); asideOff(); } });
  }
  const fixes = (e) => !!(m.go || {}).panel && DO.own(e);   /* 오른쪽 단추 메뉴의 고치기 */

  /* 자기 일정에 바로 하는 일 · 끌기 */
  function pin(at) { let p = flEl.querySelector(".pv-pin"); if (!p) { p = document.createElement("i"); p.className = "pv-pin"; flEl.appendChild(p); } p.style.setProperty("--pop-x", at.x + "px"); p.style.setProperty("--pop-y", at.y + "px"); return p; }
  let did = {}; const tell = () => { const H = hists().concat(did); env.hist({ undo: H.some((h) => h.undo), redo: H.some((h) => h.redo) }); };   /* 되돌리기 단추 = 캘린더에서 한 것 + 보조창의 보던 탭에서 한 것 */
  const DO = calDo({ m, form, env: Object.assign({}, env, { hist: (h) => { did = h; tell(); } }), home: calEl, pin, fixes, park: () => boxEnd(), load: anew, open: (e) => open(e.id), set: (e, z) => { E = E.map((x) => (x.id === e.id ? Object.assign({}, x, z) : x)); draw(); } });
  const DRAG = dragOn(box, { find: (id) => { const e = shown.find((x) => x.id === id); return e && e.grab ? e : null; }, gap: () => look().gap, makes: () => [MONTH, WEEK].includes(look().cal) && !isTable(look()) && adds().length > 0, move: DO.move, make: (z, at, free) => addNow(pin(at), z, free), over() { if (late) draw(); } });
  box.addEventListener("contextmenu", (ev) => { const b = ev.target.closest(".cx-ev"), e = b && shown.find((x) => x.id === b.dataset.id); if (!e || !DO.own(e)) return; ev.preventDefault(); DO.menu(e, { x: ev.clientX, y: ev.clientY }); });

  /* 달력과 개별 페이지 가운데 하나만 보임 */
  /* 그 일정을 펼침(뒤로 돌아옴 · 다른 메뉴의 「○○에서 수정」). ev = 일정 id 또는 줄 열쇠. 필터에 가려져 있으면 처음 필터로 */
  function want(ev, tab, links, deepIn) {
    if (dead) return; const is = (e) => e.id === ev || "srv:" + e.id === ev || (!e.plan && "srv:" + e.src.id === ev && (!m.table || e.src.t === m.table)), e = E.find(is); if (!e) return; if (!shown.some(is)) { Object.assign(now, FIRST); snap = null; draw(); }
    open(e.id); if (!cur) return; LK = (links || []).slice(); side = tab || ""; sideIn = deepIn || null; aside();
  }
  function face(loc) {
    const list = loc.row != null, was = !listEl.hidden; calEl.classList.toggle("off", list);
    if (!list) { if (was) { table.show({ row: null }); listEl.hidden = true; DO.hist(); load(); } return; }
    listEl.hidden = false; if (!table) { spec.span.go(now.day); if (spec.hold) spec.hold(loc.row); table = viewSet(listEl, spec, env); } table.show(loc);
  }
  function move(n) { now.day = typeof n === "string" ? n : n ? turn(look(), now.day, n) : today(); aim = false; asideOff(); box.querySelectorAll(".cx-ev,.cx-m,.cx-r").forEach((e) => e.remove()); E = []; draw(); return load(); }

  on(calEl, "click", "data-pg", {
    help: (el) => helpPop(el, m.help), twin: () => env.go(Object.assign({ key: TWIN.key, row: null, tab: "" }, keep())),
    fold: () => { fold = !fold; head(); }, span: (el) => move(+el.dataset.d), spanpick: (el) => { const again = FC && FC.i < 0; chipOff(); if (!again) FC = spanPick(flEl, term().unit, now.day, (box) => over(box, el), (day) => { chipOff(); if (day) move(day); }); }, seg: (el) => mode(el.dataset.k), fchip: (el) => chipOn(+el.dataset.i, el), again: load, popx: popOff,
    ev: (el) => open(el.dataset.id), day: (el) => dayGo(el.dataset.day), more: (el) => popOn(el, dayName(el.dataset.day), onDay(shown, el.dataset.day)),
    bundle: (el) => { const L = el.dataset.id.split(",").map((id) => shown.find((e) => e.id === id)); popOn(el, dayName(L[0].from), L); },
    tab: (el) => { if (!el.closest(".as-head")) return; const p = ((BX && BX.v && BX.v.panel) || [])[+el.dataset.i - 1]; side = p ? p.key : ""; aside(); }, asidex: asideOff, asideback: asideBack, asidemore: (el) => BX.v.more(el), owner: (el) => linkIn(Object.assign({ branch: here().branch }, BX.v.head().sub[+el.dataset.i].go)), addto: (el) => { const f = ghost || undefined; ghost = null; addAt(el.dataset.k, slot ? flEl.querySelector(".pv-pin") : headEl.querySelector('[data-k="add"]'), f); },
    tool: (el) => ({ search: () => findSet(!finding || !!q), settings: () => { tools = !tools; if (TOOLS.at()) TOOLS.open(null); else head(); }, print: printNow, add: () => addNow(el), aside: asideToggle })[el.dataset.k](),
    view: (el) => { const k = el.dataset.k, own = { save, reset }[k]; if (own) own(); else TOOLS.open(TOOLS.at() === k ? null : k); }, chipx: (el) => TOOLS.clear(el.dataset.k, +el.dataset.i),
    expand: () => { const { from, why, ...to } = here(); env.go(Object.assign(to, { tab: side })); },   /* 개별 페이지 · 고치는 곳 */
    origin: () => { const s = source(cur); if (s) env.go(Object.assign({}, s.to, { row: null, tab: "" })); },
  });
  const undayed = dayClick(box, { quiet: () => !!pop || !!FC || !!TOOLS.at(), twice: () => adds().length > 0, go: dayGo });
  const away = (e) => { if (pop && !pop.contains(e.target) && !pop.from.contains(e.target)) popOff(); };
  /* 보조창이 열려 있으면 화살표로 앞뒤 일정(기획 §17), 닫혀 있으면 날짜를 옮김 */
  function turnTo(e) {
    const v = lookDigit(e, look()); if (v !== undefined) { if (v) setLook(v); return !!v; }
    const n = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]; if (cur && n) { const L = inTerm(), x = L[L.findIndex((y) => y.id === cur.id) + n]; if (x) open(x.id); return true; }
    const d = walk(look(), now.day, e.key); if (isToday(e)) { move(0); return true; } if (aim && !cur && e.key === "Enter" && !e.target.closest("button,a")) { dayGo(now.day); return true; }
    if (d) { now.day = d; aim = true; if (document.activeElement) document.activeElement.blur(); /* 방금 누른 단추가 Enter 를 가져가지 않게 */ if (asideOn()) asideOff(); draw(); return true; }
    return false;
  }
  function key(e) {
    if (e.defaultPrevented || e.isComposing || !calEl.getClientRects().length || calEl.classList.contains("off") || document.querySelector(".ak,.sw")) return; const mod = e.ctrlKey || e.metaKey, eat = () => e.preventDefault();
    if (e.altKey && !mod && !e.shiftKey && e.code === "BracketRight") { eat(); return asideToggle(); }
    if (mod && !e.altKey && !e.shiftKey && e.code === "KeyF") { eat(); return findSet(true); }
    if (mod && !e.altKey && /^[zy]$/i.test(e.key) && !e.target.closest("input,textarea,[contenteditable]")) { eat(); return backTo(e.shiftKey || /y/i.test(e.key) ? "now" : "was"); }
    if (mod || e.altKey || e.shiftKey) return;
    if (e.key === "Escape") { if (BX && BX.v && BX.v.editing()) return; if (pop || asideOn()) { eat(); if (pop) popOff(); else if (!(SD && SD.v.back())) asideOff(); } return; }
    if (!pop && !TOOLS.at() && !FC && !e.target.closest("input,textarea,[contenteditable],.as") && turnTo(e)) eat();
  }
  /* Alt+휠 = 확대 · 축소(위로 = 크게): 주간은 눈금 간격, 월간은 보이는 주 */
  lookWheel(box, look, setLook);
  const size = new ResizeObserver(() => { if (!dead && read && !why) draw(); }); size.observe(box);
  window.addEventListener("pointerdown", away, true); window.addEventListener("keydown", key); window.addEventListener("focus", renew); window.addEventListener(FRESH, renew);
  head(); box.innerHTML = "";
  const ready = env.prefs.get(prefAt).catch(() => null).then((v) => { if (dead || now.saved) return; now.look = clean(v, HAS, AS, TINTS); now.saved = JSON.stringify(now.look); snap = null; }).then(() => { if (!dead) { draw(); return load(); } });
  return {
    save: () => { if (!listEl.hidden) table.save(); else if (moved()) save(); },
    step: () => { if (!listEl.hidden) return table.step(); if (!asideOn()) return false; if (SD && SD.v.back()) return true; if (!LK.length) return false; asideBack(); return true; },
    rest() { if (asideOn()) asideOff(); if (now.day !== today()) move(0); },
    spot: () => ({ top: now.top, sub: now.sub, filter: now.filter, day: now.day, ev: asideOn() && cur ? cur.id : "", side, links: LK, in: SD ? SD.v.spot() : null }), keep,
    show(loc) {
      if (loc.row != null && loc.day && !((spec.item || {}).tabs || []).length) return void Promise.resolve().then(() => { if (!dead) env.go({ row: null, tab: "", day: loc.day, spot: { ev: loc.row } }, true); });   /* 개별 페이지가 없는 일정 = 그날의 그 일정을 펼침 */
      if (loc.five) { bring(loc.five); draw(); } const { ev, side: tab, links, in: deepIn, day: seenDay, ...S } = loc.spot || {}, to = seenDay || loc.day; if (loc.spot) { Object.assign(now, S); snap = null; draw(); }
      let on = ready; if (loc.row == null && to && to !== now.day) { now.day = to; on = ready.then(() => move(now.day)); } if (ev) on.then(() => want(ev, tab, links, deepIn)); face(loc);
    },
    left: () => (table ? table.left() : 0), editing: () => !!FC || !!(BX && BX.v && BX.v.editing()) || !!(AF && AF.w && AF.w.editing()) || (!listEl.hidden && table.editing()), back: (k) => { if (!listEl.hidden) table.back(k); else backTo(k); },
    destroy() { dead = true; DO.destroy(); undayed(); DRAG.destroy(); popOff(); chipOff(); TOOLS.destroy(); TIP.off(); if (finding) findSet(false); formEnd(); size.disconnect(); window.removeEventListener("pointerdown", away, true); window.removeEventListener("keydown", key); window.removeEventListener("focus", renew); window.removeEventListener(FRESH, renew); if (info) info.destroy(); boxEnd(); if (table) table.destroy(); host.innerHTML = ""; },
  };
}
