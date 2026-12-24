// 보조창의 일정 탭 — 날짜 줄 목록 하나(menus/day-list.js 의 명세)를 보조창 안에 달력으로. 개별 페이지의 일정 탭과 같은 달력(cal-part.js)이고, 기간 전환만 본문 맨 위에 놓는다. 어느 메뉴인지 모른다.
//   asideCal(body, X, o) → { el, at() 열어 본 일정의 보조창 머리 { title, sub, icon, tone, go } 또는 null, back() 달력으로, day() 보던 날, destroy() }
//     X = 명세(load · text · value · hint.cal · span · rowIcon · goTo · about) · o = { day 처음 볼 날(없으면 오늘), changed() 머리를 다시 그려 달라, pick(단추, 날, 끝(날)) 날짜 고르기, notice }
//   일정을 누름 = 보조창 안에서 한 단계(그 일정의 정보, 보기만 — 돌아가기로 달력). 원본으로 가는 것은 머리의 ⤢
// 규칙: 서버 저장소 docs/결정/화면/학생-페이지-일정-탭.md · 캘린더-한-모델과-단면.md(일정을 누르면 정보 먼저)
import { css, on, put, style } from "../core/dom.js?v=11c67308";
import { dayOf } from "../core/span.mjs?v=11c67308";
import { minutes } from "../cal/logic.mjs?v=11c67308";
import { infoRows } from "../info/rows.js?v=11c67308";
import { spanCss, spanNav } from "../page/span.js?v=11c67308";
import { loadingBox, stateBox } from "../page/state.js?v=11c67308";
import { calPart } from "./cal-part.js?v=11c67308";
import { inputOf } from "./inputs.js?v=11c67308";
import { subList } from "./sub-list.js?v=11c67308";

const sideCss = css`
.as-body.side{padding:0;overflow:hidden}
.as-body.side>:not(.sc){display:none}
.sc{height:100%;display:flex;flex-direction:column}
.sc .pd{margin:0;padding:var(--간격-기본) var(--간격-칸여백)}
.sc>.sc-b{flex:1;min-height:0;position:relative}
.sc-b>.cp{position:absolute;inset:0}
.sc-b>.st{padding-left:var(--간격-틀)}
.sc>.sc-i{flex:1;min-height:0;overflow-y:auto;padding:var(--간격-틀)}
.sc.in>:not(.sc-i){display:none}
`;
/* 보조창의 부품 탭 — 딸린 목록 · 칸 격자 하나(view/sub-list.js 의 선언 D · o 그대로)를 정보 자리에 */
export function asidePart(body, D, o) {
  style(sideCss); const el = document.createElement("div"); el.className = "sc"; el.innerHTML = '<div class="sc-i"><div></div></div>'; body.appendChild(el); const v = subList(el.firstChild.firstChild, D, o);
  return { at: () => null, day: () => "", editing: v.editing, destroy() { v.destroy(); el.remove(); } };
}
export function asideCal(body, X, o) {
  [spanCss, sideCss].forEach(style); const el = document.createElement("div"), H = X.hint.cal; el.className = "sc"; el.innerHTML = '<div data-pslot="nav"></div><div class="sc-b"></div>'; body.appendChild(el);
  const box = el.lastChild; let cal = null, cols = [], row = null, info = null, dead = false, seq = 0; if (o.day) X.span.go(o.day);
  const at = (r, k) => (k ? String(X.text(r, k)) : ""), nav = () => put(el.firstChild, spanNav({ unit: X.span.unit, label: X.span.label() })), calOff = () => { if (cal) cal.destroy(); cal = null; };
  function event(r) { const from = dayOf(at(r, H.date)), to = dayOf(at(r, H.to)), s = minutes(at(r, H.s)); return from ? { id: r, from, to: to > from ? to : from, s, e: s == null ? null : minutes(at(r, H.e)), title: at(r, H.title), more: at(r, H.more), pri: 0, off: false, tone: X.rowIcon(r).tone, ...X.about(r) } : null; }
  async function load() {
    const n = ++seq; nav(); if (!cal) box.innerHTML = loadingBox(); const r = await X.load(); if (dead || n !== seq) return; calOff(); if (!r.ok) { box.innerHTML = stateBox({ icon: "info", title: "일정을 읽지 못했습니다", sub: r.why, act: { do: "again", label: "다시 읽기" } }); return; }
    cols = r.cols; box.innerHTML = "<div></div>"; cal = calPart(box.firstChild, { rows: r.rows, cols, noun: X.noun, kind: "월간", lead: cols[0].key, day: X.span.day, event, onSel() {}, fx: (f) => { if (f.t === "aside") open(f.row); } });
  }
  function shut() { if (info) { info.destroy(); el.lastChild.remove(); } info = row = null; el.classList.remove("in"); }
  function open(r) {
    shut(); row = r; el.classList.add("in"); const d = document.createElement("div"); d.className = "sc-i"; el.appendChild(d);
    info = infoRows(d, { nar: true, groups: [{ title: "정보", rows: cols.filter((c) => at(r, c.key)), subs: [] }], value: (k) => X.value(r, k), input: (h, io, cb) => inputOf(io).open(h, io, cb), notice: o.notice, save() {} }); o.changed("deep");
  }
  const go = (n) => { X.span.go(n); load(); };
  const off = (e) => { if (e.target.closest("[data-pg]")) e.stopPropagation(); };   /* 바깥 페이지의 같은 이름 단추로 새지 않게 */
  on(el, "click", "data-pg", { span: (b) => go(+b.dataset.d), spanpick: (b) => o.pick(b, X.span.unit, X.span.day(), go), again: load }); el.addEventListener("click", off); load();
  return { el, day: X.span.day, back() { shut(); o.changed("back"); }, at: () => (row == null ? null : Object.assign({ title: at(row, "title"), sub: at(row, "day"), go: X.goTo(row) }, X.rowIcon(row))), destroy() { dead = true; shut(); calOff(); el.remove(); } };
}
