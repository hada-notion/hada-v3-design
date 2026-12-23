// 캘린더 메뉴 한 장 — 페이지 틀(경로 · 제목 · 기간 전환 + [주간|월간] · 필터 칩)에 월간 · 주간과 공통 일정 보조창을 엮는다. viewSet 과 같은 약속(show · left · editing · back · destroy)이라 앱은 구별하지 않는다.
//   calView(host, spec, env): spec.cal = { m 메뉴 구성, at(메뉴 key) → 메뉴 구성, now 다른 메뉴에 다녀와도 남길 것 { day, mode, top, sub } } · env = 보기 묶음(set.js)과 같음
//   표도 있는 메뉴(수업일정 · 근무일정)는 [표]를 누르거나 개별 페이지로 가면 같은 명세의 보기 묶음(set.js)이 그 자리에 뜬다 — 달력은 뒤에 그대로
//   필터 칩 = 어느 캘린더든 분류 · 세부(분류를 풀면 전체 일정, 처음 켜진 분류만 메뉴마다 다름 — 서버 저장소 docs/결정/화면/캘린더-단계-통합과-개별.md). 고른 것 · 보기는 계정마다 저장(자리 = 메뉴 key/캘린더)
//   색 = 필터 칩 1단계 → 왼쪽 띠, 2단계 → 바탕(보기-색-규칙.md — 대표 261223). 휴강은 회색 · 일정을 누르면 어느 캘린더든 공통 일정 보조창 먼저(캘린더-한-모델과-단면.md) — 보기만, 고치는 것은 [이동]한 원본에서
// 지금 없는 것: 추가 · 끌어 옮기기 · 연간 · 목록
import { css, on, put, style } from "../core/dom.js?v=ea4b673c";
import { place, unplace } from "../core/pop.js?v=ea4b673c";
import { calViews, drawable, pages, way } from "../menus/fields.mjs?v=ea4b673c";
import { span, step, ymd } from "../core/span.mjs?v=ea4b673c";
import { DAY, HOUR, clock, onDay } from "../cal/logic.mjs?v=ea4b673c";
import { TAG, TOP, WHOLE, editor, events, homes, needs, subsOf, tones, tops } from "../cal/source.mjs?v=ea4b673c";
import { calCss, dayName, listHtml, monthHtml, weekHtml } from "../cal/draw.js?v=ea4b673c";
import { pickCell, pickInput, toneOf } from "../inputs/pick-board/draw.js?v=ea4b673c";
import { infoRows } from "../info/rows.js?v=ea4b673c";
import { pageCss, pageFrame, pageHead } from "../page/frame.js?v=ea4b673c";
import { asideCss, asideFrame, asideGrip, asideHead, asideMove } from "../page/aside.js?v=ea4b673c";
import { spanCss, spanNav } from "../page/span.js?v=ea4b673c";
import { toolsCss, toolBtns } from "../page/tools.js?v=ea4b673c";
import { tabsCss } from "../page/tabs.js?v=ea4b673c";
import { stateBox } from "../page/state.js?v=ea4b673c";
import { N } from "../values/values.js?v=ea4b673c";
import { BRANCH } from "../server/branch.js?v=ea4b673c";
import { optionLists } from "../server/options.mjs?v=ea4b673c";
import { say } from "../server/rows.mjs?v=ea4b673c";
import { SRV } from "../server/server.js?v=ea4b673c";
import { inputOf } from "./inputs.js?v=ea4b673c";
import { viewPageCss } from "./page.js?v=ea4b673c";
import { viewSet, viewSetCss } from "./set.js?v=ea4b673c";

export const calViewCss = css`
.cv-go{margin:var(--간격-칸여백) 0 0;font-size:var(--글자-14)}
`;
const WEEK = "주간", TABLE = "표", UNIT = { "주간": "week", "월간": "month" }, RENEW_MS = 10000, ALL = { v: "전체", t: "전체" }, LOCK = "원본 화면에서 바꿉니다";
const ROWS = [["top", "1차 구분"], ["sub", "2차 구분"], ["title", "제목"], ["when", "날짜"], ["sum", "요약"]].map(([key, label]) => ({ key, label, input: "글", ro: LOCK })), CHIP = ["top", "sub"];
const dot = (d) => d.replace(/-/g, ".");

export function calView(host, spec, env) {
  [pageCss, tabsCss, toolsCss, spanCss, asideCss, viewPageCss, viewSetCss, calCss, calViewCss].forEach(style);
  const { m, at, now } = spec.cal, V = calViews(m), tone = m.tone || ["파랑-1", "파랑-7-2"], prefAt = m.key + "/캘린더", HOME = homes(m), ITEMS = optionLists((q) => SRV.call(q));
  host.innerHTML = '<div class="vs"><div class="vs-pg" data-part="캘린더 페이지">' + pageFrame() + '</div><div class="vs-pg" hidden></div></div>';
  const calEl = host.firstChild.firstChild, listEl = host.firstChild.lastChild, headEl = calEl.querySelector('[data-pslot="head"]'), body = calEl.querySelector(".pg-body"), asideEl = calEl.querySelector('[data-pslot="aside"]');
  const flEl = document.createElement("div"), box = document.createElement("div"); flEl.className = "pv-fl"; headEl.after(flEl); box.className = "pv-tab list"; body.appendChild(box); asideGrip(asideEl);
  if (!now.day) Object.assign(now, { day: ymd(new Date()), mode: V[0], cal: V[0], top: HOME, sub: [] });
  let fold = false, got = {}, E = [], shown = [], cur = null, info = null, table = null, FC = null, pop = null, dead = false, turn = 0, read = 0, why = "";

  // ── 읽기 ──
  const today = () => ymd(new Date()), unit = () => UNIT[now.cal];
  const range = () => { const s = span(unit(), now.day); return { from: span("week", s.from).from, to: span("week", s.to).to }; };
  function load() {
    const n = ++turn, r = range(), branch = (window.hadaMe.branches[BRANCH.cur()] || {}).id; read = Date.now();
    return Promise.all(needs().map((name) => SRV.call(Object.assign({ op: "slice", name }, name === "옵션항목" ? {} : { range: r, month: r.from.slice(0, 7), branch })).then((x) => [name, x || {}], () => [name, { ok: false, why: "net" }]))).then((L) => {
      if (dead || n !== turn) return; got = Object.fromEntries(L); ITEMS.take(got["옵션항목"].ok ? got["옵션항목"].rows : []); const main = got["통합캘린더"]; why = main.ok ? "" : say(main.why);
      E = main.ok ? events(m, got, ITEMS) : []; if (cur) cur = E.find((e) => e.id === cur.id) || null; draw(); if (asideOn()) aside();
    });
  }
  const renew = () => { if (now.mode !== TABLE && Date.now() - read > RENEW_MS) load(); };

  // ── 거르기 · 색 ──
  const inTop = (e) => !now.top.length || now.top.includes(e.top), inSub = (e) => !now.sub.length || now.sub.includes(e.sub);
  function sift() {
    const L = E.filter(inTop), color = tones(ITEMS, E); shown = L.filter(inSub).map((e) => { const t = toneOf(color(e)); return Object.assign({}, e, { tone: [t[0], t[1], toneOf(color(e, true))[2]] }); });
  }
  /* 순서 · 색은 옵션 한 곳 — 바꾸면 보이는 차례(우선순위)와 색이 바로 따라감 */
  const changed = () => { if (dead) return; E = events(m, got, ITEMS); draw(); if (asideOn()) aside(); };
  const CHIPS = () => [{ k: "top", name: "분류", opts: () => tops(ITEMS), edit: () => editor(ITEMS, [TOP], changed) }].concat(now.top.length ? { k: "sub", name: "세부", opts: () => subsOf(ITEMS, E.filter(inTop), now.top), edit: () => editor(ITEMS, now.top.map((t) => TAG[t]), changed) } : []);
  let seenY = false;

  // ── 그리기 ──
  function head() {
    const seg = { list: V.concat(spec.tabs ? TABLE : []), cur: now.mode }, L = CHIPS();
    put(headEl, pageHead({ path: [{ label: spec.group }, { label: m.name }], fold, icon: m.icon, tone, title: m.name, row: spanNav({ unit: unit(), label: span(unit(), now.day).label, seg }) + toolBtns({ keys: [], on: {}, chips: L.map((c, i) => {
      const on = now[c.k], one = on.length ? c.opts().find((o) => o.v === on[0]) || { v: on[0], t: on[0] } : ALL; return { i, name: c.name, t: c.name + " " + (on.join(", ") || ALL.t), face: pickCell({ opts: [one] }, one.v), more: on.length > 1 ? on.length - 1 : 0 }; }) }) }));
    if (FC) { const b = headEl.querySelector('[data-pg="fchip"][data-i="' + FC.i + '"]'); if (b) over(FC.el, b); }
  }
  function draw() {
    sift(); head(); popOff();
    if (why) { box.innerHTML = '<div role="status">' + stateBox({ icon: "info", title: "일정을 읽지 못했습니다", sub: why, act: { do: "again", label: "다시 읽기" } }) + "</div>"; return; }
    const r = range(), has = (L) => L.some((e) => e.to >= r.from && e.from <= r.to), t = new Date(), o = { day: now.day, today: today(), now: t.getHours() * HOUR + t.getMinutes(), E: shown, none: !got["통합캘린더"] || has(shown) ? "" : has(E) ? "조건에 맞는 일정이 없습니다 · 필터를 바꿔 보세요" : span(unit(), now.day).label + " 일정이 없습니다", join: (e) => e.top === "수업" && !HOME.includes(e.top), name: "수업", mix: toneOf("기본") };
    if (now.cal === WEEK) { const was = box.querySelector(".cx.week"), y = was && seenY ? was.scrollTop : null, first = Math.min(...shown.filter((e) => e.s != null).map((e) => e.s)); put(box, weekHtml(Object.assign(o, { max: 5 })));
      const w = box.firstChild; seenY = E.length > 0; w.scrollTop = y ?? (first < Infinity ? (first / DAY) * w.lastChild.offsetHeight - N["크기-20"] : 0); }   /* 처음에는 첫 일정이 보이게 */
    else { put(box, monthHtml(Object.assign(o, { max: fit() }))); }
    mark();
  }
  /* 한 칸에 들어가는 줄 수 = 실제로 놓인 한 주의 높이로 */
  function fit() {
    if (!box.querySelector('[data-part="월간"]')) box.innerHTML = monthHtml({ day: now.day, today: "", E: [], max: 1 });
    const w = box.querySelector(".cx-w"), c = getComputedStyle(w), px = (s) => parseFloat(s), one = N["크기-20"] + N["간격-2"], n = box.querySelectorAll(".cx-w").length, all = box.clientHeight - px(getComputedStyle(w.parentElement).paddingBottom) - w.parentElement.firstChild.offsetHeight;
    return Math.max(2, Math.floor((Math.max(all / n, px(c.minHeight)) - N["크기-32"]) / one));
  }
  const mark = () => box.querySelectorAll(".cx-ev").forEach((b) => b.classList.toggle("on", !!cur && b.dataset.id.split(",").includes(cur.id)));

  // ── 공통 일정 보조창 ──
  const asideOn = () => !!asideEl.firstChild;
  /* 원본이 있는 곳: { to 갈 자리, name 메뉴 이름, icon 그 자료의 메뉴 아이콘 } 또는 null */
  function source(e) {
    const row = "srv:" + e.src.id, from = (m.go || {}).from || {};
    if (e.src.t === m.table) { const to = !e.plan && way(m, at, row, e.cell); return to ? { to: Object.assign(to, { day: e.from }), name: to.key === m.key ? m.noun + " 페이지" : at(to.key).name } : null; }
    const T = at(from[e.top] || from[e.sub] || (((at(WHOLE) || {}).go || {}).from || {})[e.top]); return T && T.key !== m.key ? { to: { key: T.key, row: T.table === e.src.t && !calViews(T).length && drawable(T) && pages(T, at).length ? row : null, day: e.from }, name: T.name, icon: T.icon } : null;
  }
  function aside() {
    if (!cur) return asideOff(); const e = cur, first = !asideOn(), src = source(e); if (first) asideEl.innerHTML = asideFrame();
    const time = clock(e.s) + (e.e != null ? " ~ " + clock(e.e) : ""), val = { top: e.top, sub: e.sub, title: e.title, when: [dot(e.from) + (e.to > e.from ? " ~ " + dot(e.to) : ""), time].filter(Boolean).join(" "), sum: e.sum || (e.plan ? "예정 회차" : "") }, el = asideEl.querySelector(".as-body");
    put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: e.title, sub: [e.sub, dayName(e.from)].filter(Boolean).map((label) => ({ label })), icon: (src && src.icon) || m.icon, tone: toneOf(tones(ITEMS, E)(e)), expand: !!src && !!src.to.row, tab: "정보" }));
    if (info) info.destroy(); el.innerHTML = "<div></div>" + (src ? '<button type="button" class="st-b cv-go" data-pg="expand"></button>' : ""); if (src) el.lastChild.textContent = src.name + " 열기";
    info = infoRows(el.firstChild, { nar: true, groups: [{ title: "", rows: ROWS.map((r) => (CHIP.includes(r.key) && e[r.key] ? Object.assign({}, r, { input: "고르기", opts: [{ v: e[r.key], t: e[r.key], c: tones(ITEMS, E)(e, r.key === "top") }] }) : r)), subs: [] }], value: (k) => val[k], est: () => "", bad: () => null, fix() {}, save() {}, notice: env.notice, input: (h, io, cb) => inputOf(io).open(h, io, cb) });
    if (first) asideMove(asideEl, "in");
  }
  function asideOff() { if (!asideOn()) return; asideMove(asideEl, "out"); if (info) info.destroy(); info = null; cur = null; asideEl.innerHTML = ""; mark(); }
  function open(id) { cur = shown.find((e) => e.id === id) || null; popOff(); aside(); mark(); }

  // ── 더보기 · 묶음 판, 필터 칩 ──
  function popOff() { if (!pop) return; unplace(pop); pop.remove(); pop = null; }
  function popOn(from, title, L) { const again = pop && pop.from === from; popOff(); if (again) return; pop = document.createElement("div"); pop.from = from; pop.className = "cx-p"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", title); pop.innerHTML = listHtml(title, L); calEl.appendChild(pop); place(from, pop); mark(); }
  function over(el, to) { const b = to.getBoundingClientRect(), L = flEl.getBoundingClientRect(); el.style.setProperty("--pop-x", L.right - b.right + "px"); el.style.setProperty("--pop-y", b.top - L.top + "px"); el.style.setProperty("--w", b.width + "px"); }
  function chipOff() { const c = FC; if (!c) return; FC = null; c.inp.destroy(); c.el.remove(); }
  function chipOn(i, from) {
    chipOff(); const c = CHIPS()[i], el = document.createElement("div"); el.className = "pv-fc"; el.innerHTML = '<div class="pv-fp"></div>'; el.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); }); flEl.appendChild(el);
    const inp = pickInput(el.firstChild, { v: now[c.k], opts: c.opts, edit: c.edit() && c.edit, find: true, multi: true, all: true, size: "칸", ph: c.name, label: c.name + " 필터" }, (f) => { if (f.t === "save") { now[c.k] = f.v ? f.v.split(", ") : []; if (c.k === "top") now.sub = []; now.kept = true; keep(); draw(); } else if (f.t !== "notice") setTimeout(chipOff, 0); });
    FC = { i, el, inp }; over(el, from); inp.send({ type: "focus" }); inp.el.focus({ preventScroll: true }); inp.send({ type: "open" });
  }

  // ── 보기 · 기간 ──
  const keep = () => env.prefs.set(prefAt, { cal: now.cal, tops: now.top, sub: now.sub }).catch(() => {});   /* 못 남겨도 지금은 그대로 */
  function mode(k) {
    if (k === now.mode) return; const was = now.mode, n = was === TABLE && table.left(); if (n) return env.notice("저장 안 된 것이 " + n + "개 있어 옮기지 않았습니다");
    asideOff(); popOff(); now.mode = k; if (k === TABLE) return face({ day: now.day });
    if (was === TABLE) { const s = spec.span.now(); if (now.day < s.from || now.day > s.to) now.day = s.from; }
    now.cal = k; now.kept = true; keep(); box.innerHTML = ""; draw(); face({}); if (was !== TABLE) load();
  }
  /* 달력과 표 · 개별 페이지 가운데 하나만 보임 */
  function face(loc) {
    const list = now.mode === TABLE || loc.row != null, was = !listEl.hidden; calEl.classList.toggle("off", list);
    if (!list) { if (was) { table.show({ row: null }); listEl.hidden = true; env.hist({}); load(); } return; }
    listEl.hidden = false; spec.span.seg = { list: V.concat(TABLE), cur: TABLE, pick: mode }; if (!table) { spec.span.go(now.day); table = viewSet(listEl, spec, env); } table.show(loc);
  }
  function move(n) { now.day = typeof n === "string" ? n : n ? step(unit(), now.day, n) : today(); asideOff(); box.querySelectorAll(".cx-ev,.cx-m").forEach((e) => e.remove()); E = []; draw(); load(); }

  on(calEl, "click", "data-pg", {
    fold: () => { fold = !fold; head(); }, span: (el) => move(+el.dataset.d), seg: (el) => mode(el.dataset.k), fchip: (el) => chipOn(+el.dataset.i, el), again: load,
    ev: (el) => open(el.dataset.id), day: (el) => { now.day = el.dataset.day; mode(WEEK); }, more: (el) => popOn(el, dayName(el.dataset.day), onDay(shown, el.dataset.day)),
    bundle: (el) => { const L = el.dataset.id.split(",").map((id) => shown.find((e) => e.id === id)); popOn(el, dayName(L[0].from), L); },
    asidex: asideOff, expand: () => { const s = source(cur); if (s) env.go(s.to); },
  });
  const away = (e) => { if (pop && !pop.contains(e.target) && !pop.from.contains(e.target)) popOff(); };
  /* 보조창이 열려 있으면 화살표로 앞뒤 일정(기획 §17) */
  function turnTo(e) {
    const n = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]; if (!n || !cur || pop || FC || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !calEl.getClientRects().length || calEl.classList.contains("off") || e.target.closest("input,textarea,.as")) return;
    const s = span(unit(), now.day), L = shown.filter((x) => x.to >= s.from && x.from <= s.to).sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : (a.s ?? -1) - (b.s ?? -1) || a.pri - b.pri)), x = L[L.findIndex((y) => y.id === cur.id) + n]; if (!x) return; e.preventDefault(); open(x.id);
  }
  const key = (e) => { turnTo(e); if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || !calEl.getClientRects().length || calEl.classList.contains("off") || !(pop || asideOn())) return; e.preventDefault(); if (pop) popOff(); else asideOff(); };
  const size = new ResizeObserver(() => { if (!dead && read && now.cal !== WEEK && !why) draw(); }); size.observe(box);
  window.addEventListener("pointerdown", away, true); window.addEventListener("keydown", key); window.addEventListener("focus", renew);
  head(); box.innerHTML = "";
  const ready = env.prefs.get(prefAt).catch(() => null).then((v) => { if (dead || !v || now.kept) return; now.kept = true; if (V.includes(v.cal)) { if (now.mode === now.cal) now.mode = v.cal; now.cal = v.cal; } if (v.tops) { now.top = v.tops; now.sub = now.top.length ? v.sub : []; }   /* 세부는 분류를 골랐을 때만 */ }).then(() => { if (!dead) { draw(); return load(); } });
  return {
    show(loc) { if (loc.row == null && loc.day && loc.day !== now.day) { now.day = loc.day; if (now.mode === TABLE) now.mode = now.cal; ready.then(() => move(now.day)); } face(loc); },
    left: () => (table ? table.left() : 0), editing: () => !!FC || (!listEl.hidden && table.editing()), back: (k) => { if (!listEl.hidden) table.back(k); },
    destroy() { dead = true; popOff(); chipOff(); size.disconnect(); window.removeEventListener("pointerdown", away, true); window.removeEventListener("keydown", key); window.removeEventListener("focus", renew); if (info) info.destroy(); if (table) table.destroy(); host.innerHTML = ""; },
  };
}
