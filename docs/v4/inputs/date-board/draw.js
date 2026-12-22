// 입력기 ④ 날짜 판 — 그리기 층. 작동 층(logic.mjs)과 판 부품(<hada-range>)을 자리(표 칸 · 정보 줄)가 쓰는 입력기 꼴로 잇는다.
//   dateInput(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(position:relative). o = { v 값 글, kind 날짜 | 날짜시각 | 기간 | 달 | 시각, time · min · max · step, ro(true | 이유 글), size('칸' = 표 칸에 꼭 맞춤), el(자리가 이미 가진 키 받는 요소 — 표 칸), ph, label }
//     cb(효과) = 자리가 받을 것: save{v} · enter(넣고 닫힘) · cancel(버리고 닫힘) · next · prev · drop(고름 풀림) · hold(틀린 글 붙잡음) · notice
//     send(ev) = 자리가 넣는 것: press(한 번 = 고름 · 한 번 더 = 판) · focus · blur · open{text? — 숫자면 글로 넣기} · compose · set{v}
//   dateCheck(o, 글) → { v, err } — 붙여넣은 글 풀이(글로 넣기와 같은 길)
// 닫힌 모습 = 값 글 + 요일. 판 · 달력 · 시각 목록은 부품이 그린다. 글로 넣는 칸은 글 입력기의 입력칸 모양(text/draw.js)을 그대로 쓴다.
import { css, esc, style } from "../../core/dom.js?v=9da8862e";
import { clipOf } from "../../core/pop.js?v=9da8862e";
import { N } from "../../values/values.js?v=9da8862e";
import { textCss } from "../text/draw.js?v=9da8862e";
import * as L from "./logic.mjs?v=9da8862e";
import "./hada-range.js?v=9da8862e";

export const dateCss = css`
.dt{box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-6);min-width:0;min-height:var(--크기-36);padding:0 var(--간격-칸여백) 0 var(--간격-묶음);outline:none;cursor:pointer;white-space:nowrap;color:var(--ink)}
.dt.off{display:none}
.dt-wd{color:var(--회색-6)}
.dt-r.cell{position:absolute;left:0;top:0;width:100%;height:100%;background:var(--회색-1)}
`;
const TAB_MS = 60, POP_W = N["크기-292"], EDGE = 8;   /* 판 안에서 Tab 으로 나간 것인지 가리는 틈 */
const lockOf = (ro) => (ro ? (typeof ro === "string" ? ro : "바꿀 수 없는 값입니다") : "");
const state = (o, v) => L.init({ kind: o.kind, v, time: o.time, min: o.min, max: o.max, step: o.step, lock: lockOf(o.ro) });

export function dateCheck(o, text) {
  const t = String(text == null ? "" : text).trim(); if (!t) return { v: "", err: "" };
  let s = L.on(state(o || {}, ""), { type: "key", key: "0" }).s;
  s = L.on(L.on(s, { type: "input", text: t }).s, { type: "key", key: "Enter" }).s;
  return s.err ? { v: "", err: s.err } : { v: L.view(s).text, err: "" };
}

export function dateInput(host, o, cb) {
  [textCss, dateCss].forEach(style);
  o = o || {};
  const own = !o.el, cell = o.size === "칸", box = document.createElement("div"), el = o.el || box, say = (f) => { if (cb) cb(f); };
  const tin = own ? document.createElement("input") : o.el, idle = own ? "" : o.el.className;   /* 글로 넣는 칸 — 표 칸은 넘겨받은 요소를 그대로 씀 */
  let s = state(o, o.v), sel = false, dead = false, rng = null, last = null;
  if (own) { box.tabIndex = 0; tin.type = "text"; tin.autocomplete = "off"; host.appendChild(box); }
  if (o.label) { box.setAttribute("aria-label", o.label); }

  const mode = () => (s.open || s.typing ? "edit" : sel ? "sel" : "");
  function mount(a) {
    const me = rng = document.createElement("hada-range");
    Object.keys(a).forEach((k) => { if (k !== "value") me.setAttribute(k, a[k]); });
    if (s.kind === "range") me.setAttribute("labels", "시작,종료"); else me.setAttribute("nolabel", "");
    me.setAttribute("size", cell ? "cell" : "md"); me.setAttribute("autofocus", ""); me.className = "dt-r" + (cell ? " cell" : "");
    /* 걷어 낸 부품이 뒤늦게 내는 사건은 받지 않음 */
    me.addEventListener("range-change", (e) => { if (rng === me) step({ type: "change", value: e.detail.value }); });
    me.addEventListener("range-done", (e) => { if (rng === me) step({ type: "done", kind: e.detail.kind, part: e.detail.part, value: e.detail.value }); });
    me.addEventListener("range-hold", (e) => { if (rng === me) step({ type: "hold", text: e.detail.text }); });
    me.addEventListener("keydown", (e) => { last = { key: e.key, shift: e.shiftKey, at: Date.now() }; }, true);
    const over = host.getBoundingClientRect().left + POP_W + EDGE - clipOf(host).right;   /* 판이 오른쪽으로 넘치면 그만큼 왼쪽으로 */
    if (over > 0) me.style.setProperty("--pop-x", -Math.round(over) + "px");
    host.appendChild(me); me.value = JSON.parse(a.value);
  }
  function paint() {
    if (dead) return;
    const v = L.view(s);
    if (v.open) { if (!rng) mount(v.attrs); } else if (rng) { const r = rng; rng = null; r.remove(); }
    if (own) {
      box.className = "dt" + (v.open || v.typing ? " off" : "");
      if (v.typing) { if (!tin.isConnected) host.appendChild(tin); } else tin.remove(); box.style.setProperty("--ink", "var(--" + v.ink + ")");
      box.innerHTML = v.text ? "<span>" + esc(v.text) + "</span>" + (v.wd ? '<span class="dt-wd">' + esc(v.wd) + "</span>" : "") : "<span>" + esc(o.ph || "") + "</span>";
    }
    if (v.typing) {
      tin.className = "in-t " + (cell ? "sz-cell" : "sz-m") + (v.errOn ? " err" : " on"); tin.placeholder = v.ph; tin.inputMode = "numeric";
      tin.style.setProperty("--bg", "var(--회색-1)"); tin.style.setProperty("--ink", "var(--회색-9)");
      if (tin.value !== v.input) tin.value = v.input;
      if (v.errOn) tin.setAttribute("aria-invalid", "true"); else tin.removeAttribute("aria-invalid");
    } else if (!own && tin.className !== idle) rest();
  }
  /* 넘겨받은 요소는 받은 꼴(쉬는 꼴)로 돌려 둔다 */
  function rest() { tin.className = idle; tin.value = ""; tin.placeholder = ""; tin.inputMode = "text"; tin.removeAttribute("aria-invalid"); tin.style.removeProperty("--bg"); tin.style.removeProperty("--ink"); }
  const tabbed = () => (last && last.key === "Tab" && Date.now() - last.at < TAB_MS ? (last.shift ? "prev" : "next") : "");
  /* 효과: 저장 · 알림은 자리로 넘기고, 닫힘은 까닭에 따라 한 가지로 알린다(넣고 닫힘 enter · 버림 cancel · 옆 칸 next/prev · 칸 밖 drop) */
  function step(ev) {
    if (dead) return;
    const r = L.on(s, ev); s = r.s; paint();
    let shut = false, undo = false, grab = false;
    for (const f of r.fx) {
      if (f.t === "save") say({ t: "save", v: f.v });
      else if (f.t === "close") shut = true;
      else if (f.t === "cancel") undo = true;
      else if (f.t === "focus") grab = true;
      else if (f.t === "notice" || f.t === "hold") say(f);
    }
    if (grab && s.typing) tin.focus({ preventScroll: true });
    if (!shut) return;
    const away = ev.type === "blur" || (ev.type === "done" && ev.kind === "blur");
    const go = undo ? "" : ev.type === "key" && ev.key === "Tab" ? (ev.shift ? "prev" : "next") : away ? tabbed() || "drop" : "";
    sel = !go; paint();
    if (sel && own) box.focus({ preventScroll: true });
    say({ t: go || (undo ? "cancel" : "enter") });
  }
  function key(e) {
    if (dead || e.isComposing || e.keyCode === 229) return;
    const K = e.key, mod = e.ctrlKey || e.metaKey || e.altKey, ev = { type: "key", key: K, shift: e.shiftKey, ctrl: e.ctrlKey || e.metaKey };
    if (s.typing) { if (K === "Enter" || K === "Tab" || K === "Escape") { e.preventDefault(); step(ev); } return; }
    if (s.open || !sel || mod) return;   /* 판이 열려 있는 동안의 키는 부품이 받음 */
    if (K === "Escape") { e.preventDefault(); sel = false; paint(); say({ t: "drop" }); }
    else if (K === "Tab") { e.preventDefault(); sel = false; paint(); say({ t: e.shiftKey ? "prev" : "next" }); }
    else if (K === "F2") { e.preventDefault(); step({ type: "open" }); }
    else if (K === "Enter" || K === "Delete" || K === "Backspace" || /^[0-9]$/.test(K)) { e.preventDefault(); step(ev); }
  }
  function out() { setTimeout(() => { if (dead) return; const a = document.activeElement; if (a === el || a === tin || a === rng) return; if (s.typing) step({ type: "blur" }); else if (!s.open) send({ type: "blur" }); }, 0); }
  const typing = () => { if (s.typing) step({ type: "input", text: tin.value }); };
  const H = [[el, "keydown", key], [el, "focusout", out], [tin, "input", typing]];
  if (own) H.push([tin, "keydown", key], [tin, "focusout", out]);
  H.forEach((h) => h[0].addEventListener(h[1], h[2]));

  function send(ev) {
    if (dead || !ev) return;
    const T = ev.type;
    if (T === "set") { if (!s.open && !s.typing) { s = state(o, ev.v); paint(); } }
    else if (T === "focus") { if (!mode()) { sel = true; paint(); } }
    else if (T === "press") { if (s.open || s.typing) return; if (!sel) { sel = true; paint(); if (own) box.focus({ preventScroll: true }); } else step({ type: "open" }); }
    else if (T === "open") { if (/^[0-9]$/.test(ev.text || "")) step({ type: "key", key: ev.text }); else step({ type: "open" }); }
    else if (T === "compose") step({ type: "open" });
    else if (T === "blur") { if (s.typing) step({ type: "blur" }); else if (s.open) { const n = L.on(s, { type: "done", kind: "blur" }); s = n.s; n.fx.forEach((f) => { if (f.t === "save") say({ t: "save", v: f.v }); }); sel = false; paint(); say({ t: "drop" }); } else if (sel) { sel = false; paint(); say({ t: "drop" }); } }
  }
  paint();

  return {
    el, send, value: () => L.view(s).text, view: () => Object.assign(L.view(s), { mode: mode() }),
    destroy() {
      if (dead) return; dead = true;
      H.forEach((h) => h[0].removeEventListener(h[1], h[2]));
      if (rng) rng.remove();
      if (own) { box.remove(); tin.remove(); } else if (tin.className !== idle) rest();
    },
  };
}
