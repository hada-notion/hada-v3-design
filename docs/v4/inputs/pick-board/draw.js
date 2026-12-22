// 입력기 ③ 고르기 판 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 닫힌 칸(칩 · 밑줄 글)과 열린 판(찾기 칸 · 목록)으로 그리고, DOM 일을 이벤트로 넣고, 효과를 처리한다.
//   pickInput(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(position:relative). o = 작동 층 init 에 넘기는 값 그대로 + size('칸' = 표 칸에 꼭 맞춤 · 그 밖 = 줄 높이 36) · el(자리가 이미 가진 키 받는 요소 — 표 칸) · ph(빈 값 흐린 글)
//       opts 는 목록 또는 목록을 돌려주는 함수(열 때마다 다시 읽음) · add 가 함수면 새 값을 더할 때 그 글로 부른다(목록에 넣는 일은 자리 몫)
//     cb(효과) = 자리가 받을 것: save{v 글 — 여럿이면 ', ' 로 이은 글} · enter(고르고 닫힘) · cancel(Esc · 칸 누름으로 판만 닫힘) · next · prev · drop(고름 풀림) · notice · add · make · recent · reorder · more
//     send(ev) = 자리가 넣는 것: press(한 번 = 고름 · 한 번 더 = 엶) · focus · blur · open{text?} · compose · set{v}
//   pickCell(o, 값) → 닫힌 모습 글(HTML) — 표 칸이 입력기를 열지 않고 그릴 때
//   pickCheck(o, 글) → { v, err } — 붙여넣은 글이 고를 수 있는 값인지
// 닫힌 모습: 옵션 = 색 칩(고정 10색 · 색 이름은 선택지의 c) · 이어진 값(kind 가 있는 값) = 밑줄 글. 자리가 무엇인지 모른다.
// 모양 원본: tools/parts/tpl/pick-rows.html(줄 높이 32 · 묶음 머리 · 방향키 자리 바탕 · ✓) · tools/menus/parts/opt-lib.js optChipCss(칩 24 · 좌우 8 · 모서리 6 · 12/600) · tools/menus/parts/core/04-js.txt OPTPAL0(10색)
//   · tools/menus/parts/title-row.html 칸 목록 상자(안쪽 4 · 모서리 큰 · 팝오버 그림자 · 폭 320까지) · 찾기 칸 = 시안 Inputs ③(높이 32 · 종이 바탕)
import { css, esc, style } from "../../core/dom.js?v=a7788542";
import { clipOf } from "../../core/pop.js?v=a7788542";
import { icon } from "../../icons/icon.js?v=a7788542";
import { faceCss } from "../face.js?v=a7788542";
import * as L from "./logic.mjs?v=a7788542";

export const pickCss = css`
.pk{box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-붙임);min-width:0;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);border-radius:var(--모서리-8);outline:none;cursor:pointer;font-size:var(--글자-14);color:var(--회색-9)}
.pk.sz-m{min-height:var(--크기-36)}
.pk.sz-cell{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:0}
.pk.on.link{box-shadow:inset 0 0 0 var(--선-굵게) var(--회색-6)}
.pk-vals{flex:1;min-width:0;display:flex;align-items:center;gap:var(--간격-붙임);overflow:hidden}
.pk-ph{color:var(--회색-5);white-space:nowrap}
.pk-ic{flex:none;display:inline-flex;color:var(--회색-6)}
.pk-chip{display:inline-flex;align-items:center;box-sizing:border-box;flex:0 1 auto;min-width:0;height:var(--크기-24);padding:0 var(--간격-기본);border-radius:var(--모서리-6);font-size:var(--글자-12);font-weight:var(--굵기-600);line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--bg);color:var(--ink)}
.pk-link{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-decoration:underline;text-underline-offset:var(--간격-2)}
.pk-pop{position:absolute;left:var(--pop-x,0);top:calc(100% + var(--간격-붙임));z-index:var(--층-팝오버);box-sizing:border-box;min-width:100%;width:max-content;max-width:var(--크기-320);max-height:var(--크기-320);display:flex;flex-direction:column;gap:var(--간격-붙임);padding:var(--간격-붙임);background:var(--회색-1);border-radius:var(--모서리-큰);box-shadow:var(--그림자-팝오버);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-9);cursor:default}
.pk-pop.up{top:auto;bottom:calc(100% + var(--간격-붙임))}
.pk-find{flex:none;box-sizing:border-box;width:100%;height:var(--크기-32);margin:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-기본);outline:none;background:var(--바탕-종이);font:inherit;color:var(--회색-9);caret-color:var(--강조)}
.pk-list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:var(--간격-붙임)}
.pk-hd{flex:none;padding:var(--간격-기본) var(--간격-칸여백) var(--간격-붙임);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-6)}
.pk-row{flex:none;display:flex;align-items:center;gap:var(--간격-기본);height:var(--크기-32);padding:0 var(--간격-기본);border-radius:var(--모서리-기본);white-space:nowrap;color:var(--ink);background:var(--bg);cursor:pointer}
.pk-row.off{cursor:default}
.pk-dot{flex:none;width:var(--간격-10);height:var(--간격-10);border-radius:var(--모서리-둥근);background:var(--bg)}
.pk-t{min-width:0;overflow:hidden;text-overflow:ellipsis}
.pk-meta{flex:none;font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
.pk-ck{flex:none;margin-left:auto;display:inline-flex;color:var(--강조)}
.pk-none,.pk-cnt{flex:none;padding:var(--간격-기본);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
`;
/* 고정 10색 칩 = [바탕, 글자] 값 이름. 목록에 없는 색 이름 · 색 없는 값은 기본 */
const TONE = { "기본": ["회색-2", "회색-7"], "회색": ["칩-회색-바탕", "칩-회색-글자"], "갈색": ["칩-갈색-바탕", "고르기-갈색-글자"], "주황": ["칩-주황-바탕", "주황-7"], "노랑": ["고르기-노랑-바탕", "고르기-노랑-글자"],
  "초록": ["초록-2", "초록-6"], "파랑": ["파랑-1", "파랑-7-2"], "보라": ["칩-보라-바탕", "편집기-칩-글"], "분홍": ["칩-분홍-바탕", "고르기-분홍-글자"], "빨강": ["칩-빨강-바탕", "빨강-6"] };
export const toneOf = (c) => TONE[c] || TONE["기본"];   /* 색 이름 → [바탕, 글자] 값 이름(줄 아이콘처럼 같은 뜻 색을 쓰는 자리가 가져다 씀) */
const tone = (name) => (name === "없음" ? "transparent" : "var(--" + name + ")");
const IC = 16, IC_S = 14, CK_W = 2.6, EDGE = 8;   /* 아이콘 크기 · ✓ 굵기 · 판과 가장자리 사이 */
const list = (o) => (typeof o.opts === "function" ? o.opts() : o.opts) || [];
const state = (o, v) => L.init(Object.assign({}, o, { v, opts: list(o) }));
const join = (v) => (Array.isArray(v) ? v.join(", ") : v);

/* 값 하나: 이어진 값 = 밑줄 글 · 옵션 = 색 칩 */
function one(p) {
  if (p.kind) return '<span class="pk-link">' + esc(p.t) + "</span>";
  const c = TONE[p.c] || TONE["기본"];
  return '<span class="pk-chip" style="--bg:' + tone(c[0]) + ";--ink:" + tone(c[1]) + '">' + esc(p.t) + "</span>";
}
const many = (picked) => picked.map(one).join("");
export function pickCell(o, v) { style(faceCss); style(pickCss); return many(L.view(state(o || {}, v)).picked); }
export function pickCheck(o, text) {
  const s = state(o || {}, ""), hit = (t) => s.opts.find((x) => x.v === t) || s.opts.find((x) => x.t === t);
  const parts = s.multi ? String(text == null ? "" : text).split(/\s*,\s*/).map((t) => t.trim()).filter(Boolean) : [String(text == null ? "" : text).trim()].filter(Boolean);
  const out = parts.map((t) => { const x = hit(t); return x ? (x.off ? null : x.v) : s.add ? t : null; });
  return out.includes(null) ? { v: "", err: "고를 수 없는 값입니다" } : { v: out.join(", "), err: "" };
}

export function pickInput(host, o, cb) {
  style(faceCss); style(pickCss);
  o = o || {};
  const own = !o.el, box = document.createElement("div"), el = o.el || box, say = (f) => { if (cb) cb(f); };
  let val = o.v == null ? "" : o.v, s = state(o, val), sel = false, dead = false, composing = false, pop = null, findEl = null, listEl = null, tail = null;
  box.setAttribute("role", "combobox"); box.setAttribute("aria-haspopup", "listbox");
  if (o.label) box.setAttribute("aria-label", o.label);
  if (own) box.tabIndex = 0;
  host.appendChild(box);

  const mode = () => (s.open ? "edit" : sel ? "sel" : "");
  function rowHtml(r) {
    const mk = r.type === "add" || r.type === "make";
    return (r.head ? '<div class="pk-hd" role="presentation">' + esc(r.head) + "</div>" : "")
      + '<div class="pk-row' + (r.off ? " off" : "") + '" role="option" aria-selected="' + r.on + '" data-pk="' + esc(r.key) + '" title="' + esc(r.tip) + '" style="--bg:' + tone(r.bg) + ";--ink:" + tone(r.ink) + '">'
      + (r.dot ? '<span class="pk-dot" style="--bg:' + tone(r.dot) + '"></span>' : "")
      + (mk ? icon("plus", IC_S) + '<span class="pk-t">' + esc(r.t) + "</span>" : r.type === "all" || r.off ? '<span class="pk-t">' + esc(r.t) + "</span>" : one(r))
      + (r.meta ? '<span class="pk-meta">' + esc(r.meta) + "</span>" : "") + (r.rt ? '<span class="pk-meta">' + esc(r.rt) + "</span>" : "")
      + (r.on ? '<span class="pk-ck">' + icon("check", IC_S, CK_W) + "</span>" : "") + "</div>";
  }
  /* 판 자리: 아래가 모자라고 위가 더 넓으면 위로 · 오른쪽으로 넘치면 왼쪽으로 당김(가장 가까운 굴림 상자 안에서) */
  function place() {
    pop.classList.remove("up"); pop.style.removeProperty("--pop-x");
    const lim = clipOf(host);
    const h = host.getBoundingClientRect(), p = pop.getBoundingClientRect();
    if (p.bottom > lim.bottom - EDGE && h.top - lim.top > lim.bottom - h.bottom) pop.classList.add("up");
    if (p.right > lim.right - EDGE) pop.style.setProperty("--pop-x", Math.round(lim.right - EDGE - p.right) + "px");
  }
  function paint() {
    if (dead) return;
    const v = L.view(s);
    box.className = "pk " + (o.size === "칸" ? "sz-cell" : "sz-m") + (v.open ? " on" + (s.kind ? " link" : "") : "");   /* 판 열림 테두리 = 성격 색(입력 파랑 · 이어진 값 진한 회색 — 상태.md 2장) */
    box.setAttribute("aria-expanded", String(v.open));
    box.innerHTML = '<span class="pk-vals">' + (v.picked.length ? many(v.picked) : '<span class="pk-ph">' + esc(o.ph || "") + "</span>") + "</span>"
      + (v.open ? '<span class="pk-ic">' + icon("down", IC) + "</span>" : sel && v.icon ? '<span class="pk-ic" title="' + esc(v.iconTitle) + '">' + icon(v.icon === "계산" ? "calc" : "lock", IC) + "</span>" : "");
    if (!v.open) { if (pop) { pop.remove(); pop = findEl = listEl = tail = null; } return; }
    if (!pop) {
      pop = document.createElement("div"); pop.className = "pk-pop";
      pop.innerHTML = '<input class="pk-find" type="text" autocomplete="off" spellcheck="false" aria-label="찾기"><div class="pk-list" role="listbox"></div><div class="pk-cnt" role="status"></div>';
      findEl = pop.firstChild; listEl = findEl.nextSibling; tail = pop.lastChild;
      if (s.multi) listEl.setAttribute("aria-multiselectable", "true");
      pop.addEventListener("mousedown", (e) => { if (e.target !== findEl) e.preventDefault(); });   /* 줄을 눌러도 초점이 칸 · 찾기 칸에 남게 */
      pop.addEventListener("click", (e) => { e.stopPropagation(); const r = e.target.closest("[data-pk]"); if (r) step({ type: "pick", key: r.dataset.pk }); });   /* 자리의 누름(고름 · 다시 엶)으로 번지지 않게 */
      findEl.addEventListener("input", (e) => { if (!composing && !e.isComposing) step({ type: "input", text: findEl.value }); });
      findEl.addEventListener("compositionend", () => step({ type: "input", text: findEl.value }));
      findEl.addEventListener("keydown", key); findEl.addEventListener("focusout", out);
      host.appendChild(pop);
    }
    findEl.hidden = !v.find.on; findEl.placeholder = v.find.ph;
    if (document.activeElement !== findEl && findEl.value !== v.find.text) findEl.value = v.find.text;   /* 찾기 칸에서 치는 동안은 다시 쓰지 않음(한글 조합) */
    listEl.innerHTML = v.rows.map(rowHtml).join("") + (v.none.on ? '<div class="pk-none">' + esc(v.none.text) + "</div>" : "");
    tail.hidden = !v.count; tail.textContent = v.count;
    place();
  }
  function see(k) { const r = listEl && [...listEl.querySelectorAll("[data-pk]")].find((x) => x.dataset.pk === k); if (r) r.scrollIntoView({ block: "nearest" }); }
  /* 효과: 저장 · 알림은 자리로 넘기고, 닫힘은 까닭에 따라 한 가지로 알린다(고르고 닫힘 enter · 판만 닫음 cancel · 옆 칸 next/prev · 칸 밖 drop) */
  function run(fx, ev) {
    let shut = false, back = false, go = "";
    for (const f of fx) {
      if (f.t === "save") say({ t: "save", v: join(f.v) });
      else if (f.t === "close") shut = true;
      else if (f.t === "focus") { if (f.to === "find") { if (findEl && !composing) findEl.focus({ preventScroll: true }); } else back = true; }
      else if (f.t === "next" || f.t === "prev") go = f.t;
      else if (f.t === "see") see(f.key);
      else { if (f.t === "add" && typeof o.add === "function") o.add(f.text); say(f); }
    }
    if (!shut) return;
    sel = back && !go; paint();
    if (sel && own) box.focus({ preventScroll: true });
    say({ t: go || (!back ? "drop" : (ev.type === "key" && ev.key === "Escape") || ev.type === "toggle" ? "cancel" : "enter") });
  }
  function step(ev) {
    if (dead) return;
    if (!s.open) s = state(o, val);   /* 열 때마다 선택지를 다시 읽음 */
    const r = L.on(s, ev); s = r.s; val = join(s.val); paint(); run(r.fx, ev);
  }
  function clear() {   /* 고른 채 지우기 = 값 비우기 */
    if (s.ro) { step({ type: "open" }); return; }
    if (val === "") return;
    val = ""; s = state(o, val); paint(); say({ t: "save", v: "" });
  }
  function key(e) {
    if (dead) return;
    const K = e.key, mod = e.ctrlKey || e.metaKey || e.altKey, ch = !!K && K.length === 1 && K !== " " && !mod;
    const ev = { type: "key", key: K, ctrl: e.ctrlKey, meta: e.metaKey, alt: e.altKey, shift: e.shiftKey, composing: composing || e.isComposing || e.keyCode === 229 };
    if (ev.composing) return;
    if (s.open) {
      if (e.target === findEl && ch) return;   /* 찾기 칸 안의 글자는 input 으로 온다 */
      if (ch || K === "ArrowDown" || K === "ArrowUp" || K === "Enter" || K === "Escape" || K === "Tab") { e.preventDefault(); step(ev); }
      return;
    }
    if (!sel || mod) return;
    if (K === "Escape") { e.preventDefault(); sel = false; paint(); say({ t: "drop" }); }
    else if (K === "Tab") { e.preventDefault(); sel = false; paint(); say({ t: e.shiftKey ? "prev" : "next" }); }
    else if (K === "Enter" || ch) { e.preventDefault(); step(ev); }
    else if (K === "F2") { e.preventDefault(); step({ type: "open" }); }
    else if (K === "Delete" || K === "Backspace") { e.preventDefault(); clear(); }
  }
  function out() { setTimeout(() => { if (dead) return; const a = document.activeElement; if (a === el || (pop && pop.contains(a))) return; send({ type: "blur" }); }, 0); }
  /* 키 받는 요소에 키 없이 들어온 글자(화면 자판 · 한글 조합이 끝난 글자) = 그 글자를 친 것으로 */
  const typed = () => { if (own) return; const t = el.value; el.value = ""; for (const c of t) step({ type: "key", key: c }); };
  const H = { keydown: key, focusout: out, input: (e) => { if (!composing && !e.isComposing) typed(); }, compositionstart: () => { composing = true; }, compositionend: () => { composing = false; typed(); } };
  Object.keys(H).forEach((k) => el.addEventListener(k, H[k]));
  const onBox = (e) => { if (s.open) { e.stopPropagation(); step({ type: "toggle" }); } };   /* 열린 칸을 다시 누름 = 판만 닫음 */
  box.addEventListener("click", onBox);

  function send(ev) {
    if (dead || !ev) return;
    const T = ev.type;
    if (T === "set") { val = ev.v == null ? "" : ev.v; if (!s.open) { s = state(o, val); paint(); } }
    else if (T === "focus") { if (!sel && !s.open) { sel = true; paint(); } }
    else if (T === "press") { if (s.open) return; if (!sel) { sel = true; paint(); if (own) box.focus({ preventScroll: true }); } else step({ type: "open" }); }
    else if (T === "open") step({ type: "open", text: ev.text || "" });
    else if (T === "compose") { composing = true; step({ type: "open" }); }   /* 한글 조합이 이미 시작됨: 판만 열어 두고, 조합이 끝난 글자를 찾는 글로 잇는다 */
    else if (T === "blur") { if (s.open) step({ type: "blur" }); else if (sel) { sel = false; paint(); say({ t: "drop" }); } }
  }
  paint();

  return {
    el, send, value: () => val, view: () => Object.assign(L.view(s), { mode: mode() }),
    destroy() {
      if (dead) return; dead = true;
      Object.keys(H).forEach((k) => el.removeEventListener(k, H[k]));
      if (pop) pop.remove(); box.remove();
    },
  };
}
