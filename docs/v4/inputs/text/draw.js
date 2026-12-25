// 입력기 ① 글 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 입력칸 하나로 그리고, DOM 일을 이벤트로 넣고, 효과를 처리한다.
//   textInput(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     o.secret = 비밀값(키)을 적는 칸 — 적은 글을 가림. 자리가 이미 가진 el 에는 쓰지 않음
//     host = 자리가 주는 상자(위치 · 크기는 자리 몫 — position:relative 인 상자). o = 작동 층 init 에 넘기는 값 그대로 + el(자리가 이미 가진 입력 요소 — 있으면 그것을 쓰고, 없으면 만든다)
//     cb(효과) = 자리가 받을 것: save · cancel · enter · next · prev · drop · hold · undo · notice. focus · select · caret · eat 는 여기서 바로 처리한다
//   textCell(o, 값) → 표 칸의 닫힌 모습 글(HTML) · textSay(o, 값) → 그 글(HTML 아님) · textAlign(o) → '왼쪽' | '오른쪽' — 입력기를 열지 않고 보이는 꼴만
//   errNote(글) → 칸 아래 오류 한 줄의 글(HTML) — 입력기를 열지 않은 표 칸이 까닭을 보일 때도 같은 꼴
//   blank(이름) → 쉬는 입력 요소(보이지 않게 키만 받는 꼴). 자리가 받아 두었다가 el 로 넘기면 포커스 · 한글 조합이 끊기지 않고 그대로 입력으로 이어진다
// 자리가 무엇인지 모른다. 자리마다 다른 것은 넘겨받는 값(size · el · 상자)뿐이다.
// 모양 원본: tools/menus/parts/grid-lib.js ceCellE(칸 안 입력 — 안쪽 2 굵기 테두리 · 흰 바탕 · 왼쪽 16 · 오른쪽 12) · tools/parts/tpl/table-grid.html 오류 한 줄(role=alert)
import { place } from "../../core/pop.js?v=4afc802b";
import { css, esc, style } from "../../core/dom.js?v=4afc802b";
import * as L from "./logic.mjs?v=4afc802b";

export const textCss = css`
.in-t{border-radius:var(--모서리-4);box-sizing:border-box;display:block;width:100%;min-width:0;margin:0;border:0;outline:none;font:inherit;color:var(--ink);background:var(--bg);padding:0 var(--간격-칸여백) 0 var(--간격-묶음)}
.in-t::placeholder{color:var(--회색-6);opacity:1}
.in-t.sz-s{height:var(--크기-32)}
.in-t.sz-m{height:var(--크기-36)}
.in-t.sz-l{height:var(--크기-44)}
.in-t.sz-cell{padding-left:var(--칸-왼,var(--간격-묶음));border-radius:0;position:absolute;left:0;top:0;height:100%}
textarea.in-t{resize:none;overflow:hidden;white-space:pre;line-height:calc(var(--간격-칸여백) * 2 + var(--줄-21))}
.in-t.right{text-align:right}
.in-t.frame{box-shadow:inset 0 0 0 var(--선-1) var(--회색-3)}
.in-t.on,.in-t.err{caret-color:var(--강조)}
.in-t.on:not(.sz-cell){box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.in-t.err:not(.sz-cell){box-shadow:inset 0 0 0 var(--선-1) var(--빨강-7)}
.in-t.idle{position:absolute;left:0;top:0;height:100%;padding:0;background:transparent;color:transparent;caret-color:transparent;box-shadow:none;pointer-events:none}
.in-t-unit{position:absolute;left:var(--간격-묶음);right:var(--간격-칸여백);top:0;height:100%;display:flex;align-items:center;overflow:hidden;white-space:pre;color:var(--회색-6);pointer-events:none}
.in-t-unit.right{justify-content:flex-end}
.in-t-unit i{visibility:hidden}
.in-t-err{position:absolute;left:0;top:calc(100% + var(--간격-6));z-index:var(--층-팝오버);max-width:var(--크기-320);box-sizing:border-box;padding:var(--간격-붙임) var(--간격-기본);border-radius:var(--모서리-4);background:var(--회색-1);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);line-height:var(--글자꼴-세부설명-줄높이);color:var(--빨강-7);white-space:nowrap;cursor:default}
`;
const SZ = { "작게": "sz-s", "기본": "sz-m", "크게": "sz-l", "칸": "sz-cell" };
const IDLE = "in-t idle";
const tone = (name) => (name === "없음" ? "transparent" : "var(--" + name + ")");

/* 표 칸의 닫힌 모습 = 이 입력기가 보이는 꼴 그대로(쉼표 · 전화 하이픈 · 금액 '원' · 단위 글) — 표가 따로 꾸미지 않는다. textAlign = 그 칸의 정렬(숫자 · 금액 · 단위 = 오른쪽) */
export const textSay = (o, v) => L.view(L.init(Object.assign({}, o, { v, size: "칸" }))).text;
export const textCell = (o, v) => esc(textSay(o, v));
export const textAlign = (o) => L.init(Object.assign({}, o, { size: "칸" })).align;

export function errNote(text) { style(textCss); return '<div class="in-t-err" role="alert">' + esc(text) + "</div>"; }

/* 넘겨받은 요소를 받은 꼴(쉬는 꼴)로 돌려 둠 */
export function rest(el) {
  el.className = IDLE; el.value = ""; el.readOnly = false; el.placeholder = ""; el.inputMode = "text"; el.removeAttribute("style");
  el.removeAttribute("maxlength"); el.removeAttribute("aria-invalid");
}
export function blank(label) {
  style(textCss);
  const el = document.createElement("textarea");   /* 여러 줄도 받는 요소 — 긴 글 칸에서도 한글 조합이 같은 요소에서 이어짐 */
  el.rows = 1; el.className = IDLE; el.autocomplete = "off"; el.spellcheck = false;
  if (label) el.setAttribute("aria-label", label);
  return el;
}

export function textInput(host, o, cb) {
  style(textCss);
  o = o || {};
  const own = !o.el, el = o.el || document.createElement("input");
  let s = L.init(o), composing = false, dead = false, errEl = null, unitEl = null;
  if (own) { el.type = o.secret ? "password" : "text"; el.autocomplete = o.secret ? "new-password" : "off"; el.spellcheck = false; host.appendChild(el); }

  function paint() {
    const v = L.view(s), edit = v.mode === "edit";
    el.className = "in-t " + SZ[s.size] + (v.align === "오른쪽" ? " right" : "") + (v.invalid ? " err" : v.border === "강조" ? " on" : v.border === "없음" ? "" : " frame");
    el.style.setProperty("--bg", tone(v.bg)); el.style.setProperty("--ink", tone(v.ink));
    if (!composing && (edit || own) && el.value !== v.text) el.value = v.text;   /* 한글 조합 중에는 입력칸 값을 다시 쓰지 않는다 */
    el.readOnly = v.readOnly; el.inputMode = v.inputMode; el.placeholder = v.ph || "";
    if (v.max) el.maxLength = v.max; else el.removeAttribute("maxlength");
    if (v.label) el.setAttribute("aria-label", v.label);
    if (v.invalid) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    if (v.errOn) { if (!errEl) { host.insertAdjacentHTML("beforeend", errNote("")); errEl = host.lastElementChild; } errEl.textContent = v.err; place(host, errEl); }
    else if (errEl) { errEl.remove(); errEl = null; }
    if (unitEl) { unitEl.remove(); unitEl = null; el.style.removeProperty("padding-left"); el.style.removeProperty("padding-right"); }
    if (v.unitOn && edit) {   /* 앞 글 · (숨은 친 글) · 뒤 글을 한 줄로 겹쳐 놓아 보일 때와 같은 자리에 서게 하고, 정렬 쪽 글 폭만큼 입력칸 안쪽을 민다 */
      const right = v.align === "오른쪽"; host.insertAdjacentHTML("beforeend", '<span class="in-t-unit' + (right ? " right" : "") + '" aria-hidden="true"><span>' + esc(v.unit[0]) + "</span><i>" + esc(v.text || v.ph) + "</i><span>" + esc(v.unit[1]) + "</span></span>"); unitEl = host.lastElementChild;
      el.style.setProperty(right ? "padding-right" : "padding-left", "calc(var(--간격-" + (right ? "칸여백" : "묶음") + ") + " + (right ? unitEl.lastElementChild : unitEl.firstElementChild).getBoundingClientRect().width + "px)");
    }
  }
  const focus = () => { if (!dead && document.activeElement !== el) el.focus({ preventScroll: true }); };
  const caret = (at) => { try { el.setSelectionRange(at, at); } catch (e) { /* 글 칸이 아닌 꼴은 커서 자리를 못 정함 */ } };
  function run(fx, e) {
    for (const f of fx) {
      if (f.t === "eat") { if (e && e.preventDefault) e.preventDefault(); continue; }
      if (dead) continue;
      if (f.t === "focus") { focus(); if (f.caret === "end") caret(el.value.length); }
      else if (f.t === "select") { if (f.how === "all") el.select(); else caret(el.value.length); }
      else if (f.t === "caret") caret(f.at);
      else { if (f.t === "hold") setTimeout(focus, 0);   /* 틀린 꼴로 붙잡음: 칸 밖 누름이 포커스를 가져간 뒤에도 다시 입력칸으로 */ if (cb) cb(f); }
    }
  }
  function send(ev, e) {
    if (dead || !ev) return;
    if (ev.type === "compose") composing = true;
    const r = L.on(s, ev); s = r.s; paint(); run(r.fx, e);
  }
  const H = {
    input: (e) => send({ type: "input", text: el.value.replace(/[\r\n]+/g, ""), caret: el.selectionStart, composing: composing || !!e.isComposing }, e),
    compositionstart: (e) => send({ type: "compose" }, e),
    compositionend: (e) => { composing = false; send({ type: "input", text: el.value, caret: el.selectionStart }, e); },
    keydown: (e) => send({ type: "key", key: e.key, ctrl: e.ctrlKey || e.metaKey, shift: e.shiftKey, alt: e.altKey, composing: composing || !!e.isComposing || e.keyCode === 229 }, e),
    focus: (e) => send({ type: "focus" }, e),
    blur: (e) => { if (document.activeElement === el) return;   /* 창이 뒤로 간 것은 칸 밖이 아니다 */ composing = false; send({ type: "blur" }, e); },
  };
  Object.keys(H).forEach((k) => el.addEventListener(k, H[k]));
  paint();

  return {
    el, send, value: () => s.v, view: () => L.view(s),
    destroy() {
      if (dead) return; dead = true;
      Object.keys(H).forEach((k) => el.removeEventListener(k, H[k]));
      if (errEl) errEl.remove(); if (unitEl) { unitEl.remove(); el.style.removeProperty("padding-left"); el.style.removeProperty("padding-right"); }
      if (own) el.remove(); else rest(el);
    },
  };
}
