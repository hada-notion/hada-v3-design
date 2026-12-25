// 입력기 ④ 날짜 판 — 그리기 층. 작동 층(logic.mjs)과 판 부품(<hada-range>)을 자리(표 칸 · 정보 줄)가 쓰는 입력기 꼴로 잇는다.
//   dateInput(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(position:relative). o = { v 값 글, kind 날짜 | 날짜시각 | 달 | 시각, end(날짜 · 날짜시각에 종료일을 더할 수 있음) · min · max · step, week(날짜에서 한 주를 한 번에 고름 — 값은 그 주의 첫날), ro(true | 이유 글), size('칸' = 표 칸에 꼭 맞춤), el(자리가 이미 가진 키 받는 요소 — 표 칸), ph, label,
//       mate() → { side 이 칸이 '시작' | '종료' | '날짜' | '시각', v 다른 칸의 값 글, go 옮겨 갈 수 있음 } 짝이 되는 칸(열 때 읽음) }
//     cb(효과) = 자리가 받을 것: save{v} · enter(넣고 닫힘) · cancel(버리고 닫힘) · next · prev · mate(넣고 닫힘 — 짝 칸을 열어 달라) · drop(고름 풀림) · hold(틀린 글 붙잡음) · notice
//     send(ev) = 자리가 넣는 것: press(한 번 = 고름 · 한 번 더 = 판) · focus · blur · open{text? — 숫자면 그 글로 시작} · compose · set{v}
// 칸은 값 글 + 요일을 보여 주기만 하고, 입력 줄 · 달력 · 시각 목록은 판 부품이 그린다(대표 261223, 고르기 판과 같은 꼴).
import { css, esc, style } from "../../core/dom.js?v=8aa6d65f";
import * as L from "./logic.mjs?v=8aa6d65f";
import "./hada-range.js?v=8aa6d65f";

export const dateCss = css`
.dt{box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-6);min-width:0;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);border-radius:var(--모서리-4);outline:none;cursor:pointer;white-space:nowrap;overflow:hidden;color:var(--ink)}
.dt.sz-m{min-height:var(--크기-36)}
.dt.sz-cell{padding-left:var(--칸-왼,var(--간격-묶음));position:absolute;left:0;top:0;width:100%;height:100%;border-radius:0}
.dt.on{background:var(--회색-1)}
.dt.on.sz-m{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.dt-wd{color:var(--회색-6)}
`;
const lockOf = (ro) => (ro ? (typeof ro === "string" ? ro : "바꿀 수 없는 값입니다") : "");
const state = (o, v) => L.init({ kind: o.kind, v, end: o.end, min: o.min, max: o.max, step: o.step, lock: lockOf(o.ro), mate: o.mate && o.mate() });

export function dateInput(host, o, cb) {
  style(dateCss);
  o = o || {};
  const own = !o.el, cell = o.size === "칸", box = document.createElement("div"), el = o.el || box, say = (f) => { if (cb) cb(f); };
  let s = state(o, o.v), sel = false, dead = false, rng = null;
  if (own) box.tabIndex = 0;
  if (o.label) box.setAttribute("aria-label", o.label);
  host.appendChild(box);

  const mode = () => (s.open ? "edit" : sel ? "sel" : "");
  function mount(a) {
    const me = rng = document.createElement("hada-range"); me.className = "dt-r";
    Object.keys(a).forEach((k) => { if (k !== "value") me.setAttribute(k, a[k]); }); if (o.week) me.setAttribute("week", "1"); me.value = JSON.parse(a.value);
    /* 걷어 낸 부품이 뒤늦게 내는 사건은 받지 않음 */
    const hear = (name, of) => me.addEventListener(name, (e) => { if (rng === me) step(of(e.detail)); });
    host.appendChild(me); me.addEventListener("click", (e) => e.stopPropagation());   /* 창 안의 누름이 정보 줄까지 가면 "고른 줄을 한 번 더 누름"이 되어 다시 열림 */
    hear("range-change", (d) => ({ type: "change", value: d.value })); hear("range-done", (d) => ({ type: "done", kind: d.kind, part: d.part, value: d.value })); hear("range-hold", (d) => ({ type: "hold", text: d.text }));
  }
  function paint() {
    if (dead) return;
    const v = L.view(s);
    if (v.open) { if (!rng) mount(v.attrs); } else if (rng) { const r = rng; rng = null; r.remove(); }
    box.className = "dt " + (cell ? "sz-cell" : "sz-m") + (v.open ? " on" : ""); box.style.setProperty("--ink", "var(--" + v.ink + ")");
    box.innerHTML = v.text ? "<span>" + esc(v.text) + "</span>" + (v.wd && !cell ? '<span class="dt-wd">' + esc(v.wd) + "</span>" : "") : "<span>" + esc(o.ph || "") + "</span>";
  }
  /* 효과: 저장 · 알림은 자리로 넘기고, 닫힘은 까닭에 따라 한 가지로 알린다(넣고 닫힘 enter · 버림 cancel · 옆 칸 next/prev · 칸 밖 drop) */
  function step(ev) {
    if (dead) return;
    if (!s.open) s = state(o, L.view(s).text);   /* 열 때마다 짝 칸의 값을 다시 읽음 */
    const r = L.on(s, ev); s = r.s; paint();
    let shut = false, undo = false;
    for (const f of r.fx) {
      if (f.t === "save") say({ t: "save", v: f.v });
      else if (f.t === "close") shut = true;
      else if (f.t === "cancel") undo = true;
      else if (f.t === "focus") rng.start(f.text);
      else if (f.t === "notice" || f.t === "hold") say(f);
    }
    if (!shut) return;
    const go = ["next", "prev", "mate"].includes(ev.kind) ? ev.kind : ev.kind === "blur" ? "drop" : "";
    sel = !go; paint();
    if (sel && own) box.focus({ preventScroll: true });
    say({ t: go || (undo ? "cancel" : "enter") });
  }
  function key(e) {
    if (dead || e.isComposing || e.keyCode === 229 || s.open || !sel || e.ctrlKey || e.metaKey || e.altKey) return;   /* 판이 열려 있는 동안의 키는 부품이 받음 */
    const K = e.key;
    if (K === "Escape") { e.preventDefault(); sel = false; paint(); say({ t: "drop" }); }
    else if (K === "Tab") { e.preventDefault(); sel = false; paint(); say({ t: e.shiftKey ? "prev" : "next" }); }
    else if (K === "F2") { e.preventDefault(); step({ type: "open" }); }
    else if (K === "Enter" || K === "Delete" || K === "Backspace" || /^[0-9]$/.test(K)) { e.preventDefault(); step({ type: "key", key: K }); }
  }
  function out() { setTimeout(() => { if (dead || s.open || document.activeElement === el) return; send({ type: "blur" }); }, 0); }
  const hold = (e) => { if (s.open) e.preventDefault(); };   /* 열린 칸을 다시 눌러도 판 · 초점은 그대로 */
  const H = [[el, "keydown", key], [el, "focusout", out], [box, "mousedown", hold]];
  H.forEach((h) => h[0].addEventListener(h[1], h[2]));

  function send(ev) {
    if (dead || !ev) return;
    const T = ev.type;
    if (T === "set") { if (!s.open) { s = state(o, ev.v); paint(); } }
    else if (T === "focus") { if (!mode()) { sel = true; paint(); } }
    else if (T === "press") { if (s.open) return; if (!sel) { sel = true; paint(); if (own) box.focus({ preventScroll: true }); } else step({ type: "open" }); }
    else if (T === "open") step({ type: "open", text: /^[0-9]$/.test(ev.text || "") ? ev.text : "" });
    else if (T === "compose") step({ type: "open" });
    else if (T === "blur") { if (s.open) { rng.commit(); step({ type: "done", kind: "blur" }); } else if (sel) { sel = false; paint(); say({ t: "drop" }); } }
  }
  paint();

  return {
    el, send, value: () => L.view(s).text, view: () => Object.assign(L.view(s), { mode: mode() }),
    destroy() { if (dead) return; dead = true; H.forEach((h) => h[0].removeEventListener(h[1], h[2])); if (rng) rng.remove(); box.remove(); },
  };
}
