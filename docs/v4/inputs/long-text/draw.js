// 입력기 ② 긴 글 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 보기 글 + 여러 줄 입력칸으로 그리고, DOM 일을 이벤트로 넣고, 효과를 처리한다.
//   longText(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(위치 · 크기는 자리 몫 — position:relative 인 상자). o = 작동 층 init 에 넘기는 값 그대로(fills 를 주면 채움 칸 꼴)
//       size '칸' = 표 칸: 보기는 한 줄 말줄임, 입력칸은 칸 위에 떠서 열림 / 그 밖 = 줄 안: 보기는 3줄까지 + 더 보기, 입력칸은 그 자리에서 열림
//     cb(효과) = 자리가 받을 것: save · cancel · enter · next · prev · drop · hold · undo · notice · height(끈 높이 — 기억은 자리 몫). focus · select · caret · eat 는 여기서 바로 처리한다
//   보기 글과 입력칸은 따로다: 입력 전에는 입력칸이 보이지 않게 키만 받고(포커스 = 고름), 입력을 열면 입력칸이 보인다. 조합 중에는 입력칸 값을 다시 쓰지 않는다.
// 자리가 무엇인지 모른다. 자리마다 다른 것은 넘겨받는 값(size · 상자)뿐이다.
// 모양 원본: tools/parts/tpl/long-text.html(보기 = 줄 바꿈 그대로 · 더 보기 단추 / 입력칸) · tools/menus/parts/prop-lib.js propLongCss(흰 바탕 · 세로 손잡이)
//   · propLongFit(글 높이와 기억한 높이 중 큰 쪽) · propLongBind(손잡이를 끈 뒤 높이 기억) · tools/parts/gen-p23.cjs(채움 칸 자리 표시 · 글자 수 '24/50')
import { css, esc, style } from "../../core/dom.js?v=b88b6305";
import { textCss } from "../text/draw.js?v=b88b6305";   /* 오류 한 줄(.in-t-err)은 ① 글의 모양을 같이 쓴다 */
import * as L from "./logic.mjs?v=b88b6305";

export const longCss = css`
.in-lt{position:relative;min-width:0;color:var(--ink)}
.in-lt-v,.in-lt-a{border-radius:var(--모서리-4)}
.in-lt-v{box-sizing:border-box;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:var(--간격-붙임);min-width:0;min-height:var(--크기-36);padding:var(--간격-5) var(--간격-칸여백) var(--간격-5) var(--간격-묶음);background:var(--bg)}
.in-lt-v.frame{box-shadow:inset 0 0 0 var(--선-1) var(--회색-3)}
.in-lt-t{display:block;max-width:100%;white-space:pre-wrap;word-break:break-all;line-height:var(--줄높이-긴글)}
.in-lt.sz-cell{position:absolute;left:0;top:0;width:100%;height:100%}
.in-lt.sz-cell .in-lt-v,.in-lt.sz-cell .in-lt-a{border-radius:0}
.in-lt.sz-cell .in-lt-v{height:100%;min-height:0;padding-top:0;padding-bottom:0}
.in-lt.sz-cell .in-lt-t{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.in-lt-fill{border-radius:var(--모서리-작은);background:var(--bg);color:var(--ink)}
.in-lt-more{padding:0;border:0;background:transparent;color:var(--강조);font-family:inherit;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);cursor:pointer}
.in-lt-e{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.in-lt-a{display:block;box-sizing:border-box;width:100%;height:100%;margin:0;padding:0;border:0;outline:none;resize:none;overflow:hidden;font:inherit;background:transparent;color:transparent;caret-color:transparent}
.in-lt.ed .in-lt-v{display:none}
.in-lt.ed .in-lt-e{position:relative;height:auto;pointer-events:auto}
.in-lt.ed.sz-cell .in-lt-e{position:absolute;left:var(--칸선-왼);right:0;top:var(--칸선-위);width:auto;z-index:var(--층-팝오버);min-width:var(--크기-240);background:var(--회색-1);box-shadow:var(--그림자-팝오버)}
.in-lt.ed .in-lt-a{height:auto;padding:0 var(--간격-칸여백);box-shadow:inset 0 0 0 var(--선-1) var(--강조);background:var(--회색-1);color:var(--회색-9);caret-color:var(--강조);line-height:var(--줄높이-긴글);word-break:break-all;resize:vertical}
.in-lt.ed.err .in-lt-a{box-shadow:inset 0 0 0 var(--선-1) var(--빨강-7)}
.in-lt-foot{display:none;align-items:center;gap:var(--간격-기본);padding:var(--간격-붙임) 0 0}
.in-lt.ed .in-lt-foot.on{display:flex}
.in-lt.ed.sz-cell .in-lt-foot{padding:var(--간격-붙임) var(--간격-기본) var(--간격-기본)}
.in-lt-fs{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:var(--간격-붙임)}
.in-lt-f{box-sizing:border-box;height:var(--크기-24);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:inset 0 0 0 var(--선-1) var(--회색-3);color:var(--강조-진함);font-family:inherit;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);line-height:1;white-space:nowrap;cursor:pointer}
.in-lt-n{flex:none;margin-left:auto;font-size:var(--글자-11);color:var(--회색-6)}
`;
const tone = (name) => (name === "없음" ? "transparent" : "var(--" + name + ")");

export function longText(host, o, cb) {
  style(textCss); style(longCss);
  o = o || {};
  const box = document.createElement("div");
  box.innerHTML = '<div class="in-lt-v"><span class="in-lt-t"></span></div><div class="in-lt-e"><textarea class="in-lt-a" rows="1" autocomplete="off" spellcheck="false"></textarea><div class="in-lt-foot"><span class="in-lt-fs"></span><span class="in-lt-n" aria-hidden="true"></span></div></div>';
  const vw = box.firstChild, tx = vw.firstChild, ed = box.lastChild, el = ed.firstChild, foot = ed.lastChild, fs = foot.firstChild, cnt = foot.lastChild;
  let s = L.init(o), composing = false, dead = false, errEl = null, moreEl = null, was = false, fillSig = null;
  host.appendChild(box);

  /* 높이 맞춤: 글 높이와 끌어 둔 높이 중 큰 쪽 */
  function fit() { el.style.height = "auto"; el.style.height = Math.max(s.h, el.scrollHeight + (el.offsetHeight - el.clientHeight)) + "px"; }
  function paint() {
    const v = L.view(s), edit = v.mode === "edit";
    const at = edit && !was ? tx.getBoundingClientRect() : null;   /* 열기 직전 보기 글의 자리 */
    box.className = "in-lt" + (o.size === "칸" ? " sz-cell" : "") + (edit ? " ed" : "") + (v.invalid ? " err" : "");
    box.style.setProperty("--ink", tone(v.ink));
    vw.className = "in-lt-v" + (v.border === "회색-3" ? " frame" : ""); vw.style.setProperty("--bg", tone(v.bg));
    if (!edit) {
      tx.innerHTML = v.empty ? esc(v.ph) : v.parts.map((p) => (p.fill ? '<span class="in-lt-fill" style="--bg:' + tone(p.bg) + ";--ink:" + tone(p.ink) + '">' + esc(p.t) + "</span>" : esc(p.t))).join("");
      if (v.moreOn && o.size !== "칸") { if (!moreEl) { moreEl = document.createElement("button"); moreEl.type = "button"; moreEl.className = "in-lt-more"; vw.appendChild(moreEl); } moreEl.textContent = v.moreT; moreEl.setAttribute("aria-expanded", String(!v.clip)); }
      else if (moreEl) { moreEl.remove(); moreEl = null; }
    }
    const t = edit ? v.text : s.v;   /* 입력 전에도 입력칸은 저장된 글을 쥐고 있다(한글 조합이 끝에서 이어지게) */
    if (!composing && el.value !== t) el.value = t;
    el.readOnly = v.readOnly; el.placeholder = edit ? v.ph : "";
    if (v.max) el.maxLength = v.max; else el.removeAttribute("maxlength");
    if (v.label) el.setAttribute("aria-label", v.label);
    if (v.invalid) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    if (at) { const b = ed.getBoundingClientRect(), y = at.top - b.top + "px"; el.style.paddingTop = el.style.paddingBottom = y; el.style.paddingLeft = at.left - b.left + "px"; }   /* 글이 그 자리에서 열린다 — 여백을 따로 정하지 않고 보기 글 자리에 맞춤(대표 261223) */
    if (edit) fit(); else if (was) el.style.cssText = "";
    was = edit;
    const sig = v.fills.map((f) => f.k + "\n" + f.t).join("\n");
    if (sig !== fillSig) { fillSig = sig; fs.innerHTML = v.fills.map((f) => '<button type="button" class="in-lt-f" tabindex="-1" data-k="' + esc(f.k) + '" title="#{' + esc(f.k) + '} 넣기">' + esc(f.t) + "</button>").join(""); }
    foot.className = "in-lt-foot" + (v.fillOn || v.countOn ? " on" : ""); cnt.textContent = v.countT;
    if (v.errOn) { if (!errEl) { errEl = document.createElement("div"); errEl.className = "in-t-err"; errEl.setAttribute("role", "alert"); ed.appendChild(errEl); } errEl.textContent = v.err; }
    else if (errEl) { errEl.remove(); errEl = null; }
  }
  const focus = () => { if (!dead && document.activeElement !== el) el.focus({ preventScroll: true }); };
  const caret = (at) => el.setSelectionRange(at, at);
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
  /* 손잡이를 끈 뒤: 글 높이보다 크게 늘려 둔 높이만 기억할 값으로 알린다(글 높이로 돌아오면 0) */
  const grown = () => { if (s.mode !== "edit") return; const h = el.offsetHeight; el.style.height = "auto"; const need = el.scrollHeight; el.style.height = h + "px";
    const keep = h > need + 4 ? h : 0; if (keep !== s.h) send({ type: "grip", h: keep }); else fit(); };
  const H = {
    input: (e) => send({ type: "input", text: el.value, caret: el.selectionStart, composing: composing || !!e.isComposing }, e),
    compositionstart: (e) => send({ type: "compose" }, e),
    compositionend: (e) => { composing = false; send({ type: "input", text: el.value, caret: el.selectionStart }, e); },
    keydown: (e) => send({ type: "key", key: e.key, ctrl: e.ctrlKey || e.metaKey, shift: e.shiftKey, alt: e.altKey, composing: composing || !!e.isComposing || e.keyCode === 229 }, e),
    focus: (e) => { if (s.mode !== "edit") caret(el.value.length); send({ type: "focus" }, e); },
    blur: (e) => { if (document.activeElement === el) return;   /* 창이 뒤로 간 것은 칸 밖이 아니다 */ composing = false; send({ type: "blur" }, e); },
    mouseup: grown, touchend: grown,
  };
  Object.keys(H).forEach((k) => el.addEventListener(k, H[k]));
  /* 채움 칸 단추 · 더 보기: 누름이 입력칸의 포커스를 가져가지 않게(칸 밖 = 저장이 되지 않게) */
  const B = {
    mousedown: (e) => { if (e.target.closest("button")) e.preventDefault(); },
    click: (e) => { const b = e.target.closest("button"); if (!b) return;
      e.stopPropagation();   /* 자리(줄 · 칸)의 누름으로 번지지 않게 */
      if (b === moreEl) send({ type: "more" }, e); else send({ type: "fill", k: b.dataset.k, at: el.selectionStart, end: el.selectionEnd }, e); },
  };
  Object.keys(B).forEach((k) => box.addEventListener(k, B[k]));
  paint();

  return {
    el, send, value: () => s.v, view: () => L.view(s),
    destroy() { if (dead) return; dead = true; box.remove(); },
  };
}
