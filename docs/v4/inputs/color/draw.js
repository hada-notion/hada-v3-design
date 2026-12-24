// 입력기 ⑥ 색 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 닫힌 칸(색 점 + 이름)과 색 판(색 줄 목록 + 새 색)으로 그리고, DOM 일을 이벤트로 넣고, 효과를 처리한다.
//   colorInput(host, o, cb) → { send(ev), value(), view(), el, open(), close(), destroy() }
//     o.more 가 없으면 학원이 더한 색(own.mjs)과 그 저장을 씀 · flat = 닫힌 칸 없이 색 판만 펼쳐 둠(고르기 판의 ⋯ · 옵션 화면) · grow() = 색 추가가 열리고 닫혀 크기가 바뀜
//     o.solid = 견본을 연한 바탕이 아니라 그 색 그대로(more 만 쓰는 자리 — 학원 색)
//   colorCell(o, 값) → 표 칸의 닫힌 모습(색 점 + 이름)
//     host = 자리가 주는 상자(위치 · 크기는 자리 몫 — position:relative 인 상자. 색 판이 그 아래 · 자리가 없으면 위에 뜬다). o = 작동 층 init 에 넘기는 값 그대로 + label(칸 이름)
//     cb(효과) = 자리가 받을 것: save{v} · addColor{n, hex} · notice{text} · enter(고르고 닫힘) · cancel(판만 닫힘) · drop(칸 밖 · 고름이 풀림) · next · prev(Tab). focus 는 여기서 바로 처리한다
//   판을 여닫는 것은 이 층의 일이다: 고른 칸을 한 번 더 누르거나 Enter · Space = 열기(누름은 자리가 press 로 넣음 — 고르기 판과 같음), 색을 고르면(누름 · Enter · Space) 저장하고 닫힘, Esc · 칸 밖 누름 = 닫기만.
//   못 고치는 칸은 판이 열리지 않는다 — 한 번 누름은 고르기만, 두 번 누름 · Enter · Space 는 이유 한 줄(notice), 자물쇠 · 계산 아이콘은 칸을 골랐을 때만 보인다.
// 정해진 10색은 값 이름(TONE)으로만 그린다. 색코드는 학원이 더한 색 · 추천 색처럼 자리가 넘긴 자료에만 있다.
// 모양 원본: tools/parts/color-pick-lib.js(색 점 · 고른 색 테두리 · #코드 칸 · RGB 고르기 · 안내 한 줄) · 서버 저장소 시안 Inputs.dc.html ⑥(닫힌 칸) · 색 줄 목록과 + 새 색 = 대표가 고른 모양(261223)
import { css, style, esc, put, on } from "../../core/dom.js?v=ef49b7b5";
import { place } from "../../core/pop.js?v=ef49b7b5";
import { icon } from "../../icons/icon.js?v=ef49b7b5";
import { faceCss } from "../face.js?v=ef49b7b5";
import { toneOf } from "../pick-board/draw.js?v=ef49b7b5";
import { colorArea } from "./area.js?v=ef49b7b5";
import * as L from "./logic.mjs?v=ef49b7b5";
import { adder, own } from "./own.mjs?v=ef49b7b5";

export const colorCss = css`
.in-c{border-radius:var(--모서리-4);box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-6);width:100%;min-height:var(--크기-36);margin:0;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);border:0;background:transparent;font:inherit;color:var(--회색-9);text-align:left;cursor:pointer;outline:none}
.in-c.sz-cell{padding-left:var(--칸-왼,var(--간격-묶음));position:absolute;left:0;top:0;height:100%;min-height:0;border-radius:0;background:var(--회색-1);box-shadow:none}
.in-c-cell{display:flex;align-items:center;gap:var(--간격-6);min-width:0}
.in-c.none{color:var(--회색-6)}
.in-c-dot{flex:none;box-sizing:border-box;width:var(--크기-18);height:var(--크기-18);border-radius:var(--모서리-4);background:var(--bg);box-shadow:inset 0 0 0 var(--선-1) var(--그림자-검정-08)}
.in-c-dot.none{background:transparent;box-shadow:none;border:var(--선-점선)}
.in-c-ro{flex:none;display:none;color:var(--회색-6)}
.in-c:focus .in-c-ro{display:flex}
.in-c-pop{box-sizing:border-box;width:var(--pop-w);min-width:var(--크기-240);max-width:var(--크기-300);padding:var(--간격-10);border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:var(--그림자-팝오버);display:flex;flex-direction:column;gap:var(--간격-10);cursor:default}
.in-c-pop.flat{width:auto;min-width:0;max-width:none;padding:0;box-shadow:none}
.in-c-pop.flat .in-c-pre{gap:0;justify-content:space-between}
.in-c-grid{display:flex;flex-direction:column;max-height:var(--크기-380);overflow-y:auto;scroll-padding-bottom:var(--크기-32)}
.in-c-gh{padding:var(--간격-4) var(--간격-기본);font-size:var(--글자-12);font-weight:var(--굵기-600);color:var(--회색-6)}
.in-c-sw{flex:none;box-sizing:border-box;height:var(--크기-32);margin:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:var(--회색-9);display:flex;align-items:center;gap:var(--간격-10);text-align:left;cursor:pointer;outline:none}
.in-c-sw:hover,.in-c-sw:focus{background:var(--회색-2)}
.in-c-ck{display:inline-flex;margin-left:auto;color:var(--강조)}
.in-c-pre button.on{box-shadow:inset 0 0 0 var(--선-1) var(--그림자-검정-08),0 0 0 var(--선-굵게) var(--회색-1),0 0 0 calc(var(--선-굵게) * 2) var(--강조)}
.in-c-sw.add{position:sticky;bottom:0;gap:var(--간격-10);background:var(--회색-1);color:var(--회색-7)}
.in-c-sw.add:hover,.in-c-sw.add:focus{background:var(--회색-2)}
.in-c-form{display:flex;flex-direction:column;gap:var(--간격-10);white-space:normal}
.in-c-h{font-weight:var(--굵기-600)}
.in-c-see{display:flex;align-items:center;gap:var(--간격-8);font-size:var(--글자-12);color:var(--회색-6)}
.in-c-chip{max-width:100%;box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:var(--간격-붙임) var(--간격-기본);border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);font-weight:var(--굵기-400)}
.in-c-grid[hidden],.in-c-see[hidden]{display:none}
.in-c-pre{display:flex;flex-wrap:wrap;gap:var(--간격-4)}
.in-c-pre:empty{display:none}
.in-c-pre button{box-sizing:border-box;width:var(--크기-22);height:var(--크기-22);margin:0;padding:0;border:0;border-radius:var(--모서리-4);background:var(--bg);box-shadow:inset 0 0 0 var(--선-1) var(--그림자-검정-08);cursor:pointer}
.in-c-in{box-sizing:border-box;min-width:0;height:var(--크기-32);margin:0;padding:0 var(--간격-10);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;font-size:var(--글자-13);color:var(--회색-9);outline:none}
.in-c-in:focus{border-color:var(--강조)}
.in-c-row{display:flex;align-items:center;gap:var(--간격-8)}
.in-c-row .in-c-in{flex:1}
.in-c-row.end{justify-content:flex-end}
.in-c-err{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);line-height:var(--글자꼴-세부설명-줄높이);color:var(--ink)}
.in-c-err:empty{display:none}
.in-c-do{height:var(--크기-32);margin:0;padding:0 var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;font-size:var(--글자-13);font-weight:var(--굵기-600);color:var(--회색-8);cursor:pointer}
.in-c-do.go{border-color:transparent;background:var(--강조);color:var(--강조-위글자)}
`;
const ref = (name) => "var(--" + String(name).split(".").join("-") + ")";   /* 값 이름 → 변수(점은 - 로: 회색-2.2 → --회색-2-2) */
const bgOf = (x, solid) => (solid ? x.hex : x.fixed ? ref(toneOf(x.tone)[0]) : L.soft(x.hex).bg);   /* 견본 = 칩의 연한 바탕 그대로(시안 Inputs ⑥) */
const RO = { "계산": "calc", "자물쇠": "lock" };
const T = { name: "색 이름", hex: "#RRGGBB", hexL: "색코드 직접 입력(#RRGGBB)", head: "새 색", list: "색", pre: "추천 색", see: "미리 보기", add: "새 색", ok: "추가", pick: "선택", no: "취소", pop: "색 고르기" };

/* 추천 색 = 값 표에 있는 이름 여덟(옛 화면의 견본) */
const HINT = ["연두", "하늘", "라벤더", "자주", "살구", "베이지", "민트", "은색"];
export const hint = () => { const C = getComputedStyle(document.documentElement); return HINT.map((n) => ({ n, hex: C.getPropertyValue("--고르기-" + n).trim() })); };
const from = (o, v) => L.init(Object.assign(o.more ? {} : { more: own(), addable: !!adder(), presets: hint() }, o, { v }));
const colorRow = (name, bg, on, at) => '<button type="button" class="in-c-sw" role="radio" aria-checked="' + !!on + '" ' + at + '><span class="in-c-dot" style="--bg:' + esc(bg) + '"></span>' + esc(name) + (on ? '<span class="in-c-ck">' + icon("check", 14, 2.6) + "</span>" : "") + "</button>";
const colorHead = '<div class="in-c-gh" aria-hidden="true">' + T.list + "</div>";
const curOf = (v) => (v.hex ? { now: v.hex } : v.swatches.find((x) => x.on));   /* 직접 고른 색은 그 색 그대로 */
const dot = (x, solid) => (x ? '<span class="in-c-dot" style="--bg:' + esc(x.now || bgOf(x, solid)) + '"></span>' : '<span class="in-c-dot none"></span>');
/* 표 칸의 닫힌 모습 = 색 점 + 이름(빈 칸은 비워 둠) */
export function colorCell(o, v) { if (v == null || v === "") return ""; style(faceCss); style(colorCss); const w = L.view(from(o, v)); return '<span class="in-c-cell">' + dot(curOf(w)) + '<span class="in-c-name">' + esc(w.text) + "</span></span>"; }

export function colorInput(host, o, cb) {
  style(faceCss); style(colorCss);
  o = o || {};
  let s = from(o, o.v), open = false, sel = false, dead = false, pop = null, grid = null, form = null, area = null;
  const el = document.createElement("button");
  el.type = "button"; el.setAttribute("aria-haspopup", "dialog");
  if (!o.flat) host.appendChild(el);

  function paintCell(v) {
    const cur = curOf(v);
    el.className = "in-c" + (o.size === "칸" ? " sz-cell" : "") + (open ? " open" : "") + (cur ? "" : " none");
    el.setAttribute("aria-expanded", open ? "true" : "false");
    el.setAttribute("aria-label", (o.label ? o.label + " " : "") + v.text);
    if (v.readOnly) el.setAttribute("aria-readonly", "true"); else el.removeAttribute("aria-readonly");
    put(el, dot(cur, o.solid) + '<span class="in-c-name">' + esc(v.text) + "</span>"
      + (v.icon ? '<span class="in-c-ro" title="' + esc(v.iconTitle) + '">' + icon(RO[v.icon], 14) + "</span>" : ""));
  }
  function paintPop(v) {
    if (!open) { if (pop) { pop.remove(); pop = grid = form = null; } return; }
    const fresh = !pop;
    if (fresh) {
      pop = document.createElement("div"); pop.className = "in-c-pop" + (o.flat ? " flat" : ""); pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", T.pop);
      grid = document.createElement("div"); grid.className = "in-c-grid"; grid.setAttribute("role", "radiogroup"); pop.appendChild(grid);
      pop.addEventListener("keydown", key); pop.addEventListener("click", (e) => e.stopPropagation());   /* 자리의 누름(고름 · 다시 엶)으로 번지지 않게 */
      on(pop, "click", "data-act", {
        pick: (t, e) => send({ type: "pick", v: t.getAttribute("data-v") }, e),
        open: (t, e) => send({ type: "open" }, e),
        preset: (t, e) => { send({ type: "preset", n: t.getAttribute("data-v") }, e); form.querySelector(".in-c-in").focus({ preventScroll: true }); },   /* 견본이 다시 그려져도 키가 끊기지 않게 */
        add: (t, e) => send({ type: "add" }, e),
        cancel: (t, e) => send({ type: "cancel" }, e),
      });
      on(pop, "input", "data-in", { n: (t) => send({ type: "input", field: "n", text: t.value }), hex: (t) => send({ type: "input", field: "hex", text: t.value }) });
      host.appendChild(pop);
    }
    put(grid, (v.swatches.length ? colorHead : "") + v.swatches.map((x) => colorRow(x.t, bgOf(x, o.solid), x.on, 'tabindex="' + (x.act ? 0 : -1) + '" data-act="pick" data-v="' + esc(x.v) + '"')).join("")
      + (v.addOn ? '<button type="button" class="in-c-sw add" data-act="open">' + icon("plus", 18) + T.add + "</button>" : ""));
    const F = v.form; grid.hidden = F.on;
    if (!F.on) {
      if (form) { form.remove(); form = null; if (o.grow) o.grow(); }
      if (fresh && !o.flat) place(host, pop);
      return;
    }
    if (!form) {
      form = document.createElement("div"); form.className = "in-c-form";
      form.innerHTML = (F.direct ? "" : '<div class="in-c-h">' + T.head + '</div><div class="in-c-pre" aria-label="' + T.pre + '"></div>') + "<div></div>"
        + '<div class="in-c-row">' + '<input class="in-c-in" data-in="n" type="text" autocomplete="off" spellcheck="false" placeholder="' + T.name + '" aria-label="' + T.name + '">'
        + '<input class="in-c-in" data-in="hex" type="text" autocomplete="off" spellcheck="false" maxlength="7" placeholder="' + T.hex + '" aria-label="' + T.hexL + '"></div>'
        + (F.direct ? "" : '<div class="in-c-see">' + T.see + '<span class="in-c-chip"></span></div>')
        + '<div class="in-c-err" role="alert"></div><div class="in-c-row end"><button type="button" class="in-c-do" data-act="cancel">' + T.no + '</button><button type="button" class="in-c-do go" data-act="add">' + (F.direct ? T.pick : T.ok) + "</button></div>";
      area = colorArea(form.children[F.direct ? 0 : 2], (h) => send({ type: "input", field: "hex", text: h }));
      pop.appendChild(form); if (!o.flat) place(host, pop); else if (o.grow) o.grow();
    }
    const q = (sel) => form.querySelector(sel), n = q('[data-in="n"]'), h = q('[data-in="hex"]'), err = q(".in-c-err");
    if (n.value !== F.n) n.value = F.n;
    if (!F.direct) {
      put(q(".in-c-pre"), F.presets.map((p) => '<button type="button"' + (p.hex === L.hex(F.hex) ? ' class="on"' : "") + ' data-act="preset" data-v="' + esc(p.n) + '" title="' + esc(p.n) + '" aria-label="' + esc(p.n) + '" style="--bg:' + esc(p.hex) + '"></button>').join(""));
      const see = q(".in-c-see"), chip = q(".in-c-chip"); see.hidden = !F.soft; chip.textContent = F.n || T.name; if (F.soft) { chip.style.setProperty("--bg", F.soft.bg); chip.style.setProperty("--ink", F.soft.calm); }
    }
    if (h.value !== F.hex) h.value = F.hex;
    if (F.hexOk) area.set(L.hex(F.hex));
    err.textContent = F.err; err.style.setProperty("--ink", ref(F.errInk));
  }
  function paint() { const v = L.view(s); paintCell(v); paintPop(v); return v; }
  const focusAct = () => { const b = grid && grid.querySelector('[tabindex="0"]'); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); } };
  /* 닫힘(to = false): how = 까닭 — enter 고르고 닫힘 · cancel 판만 닫음 · next · prev 옆 칸 · drop 칸 밖(고르기 판과 같음) */
  function setOpen(to, how) {
    if (dead || open === to) return; if (o.flat && !to) { if (cb) cb({ t: how }); return; }
    const back = how === "enter" || how === "cancel"; if (to) s = from(o, s.val);   /* 열 때마다 더한 색을 다시 읽음 */
     open = to; sel = back;
    if (!to) s = L.on(s, { type: "close" }).s;   /* 판이 닫히면 옮겨 둔 자리 · 색 추가를 걷는다 */
    if (to && s.direct) s = L.on(s, { type: "open" }).s;   /* 직접 고르기 = 판이 바로 색 영역 */
    paint();
    if (to) { if (s.direct) form.querySelector(".in-c-in").focus({ preventScroll: true }); else if (!o.flat) focusAct(); } else { if (back) el.focus({ preventScroll: true }); if (cb) cb({ t: how }); }
  }
  function send(ev, e) {
    if (dead || !ev) return;
    const E = ev.type;   /* 자리가 넣는 것(고르기 판과 같음): press 누름(한 번 = 고름 · 한 번 더 = 엶) · focus 고름 · blur 고름 풀기 */
    if (E === "press") { if (open) return; if (!sel) { sel = true; el.focus({ preventScroll: true }); } else enter(); return; }
    if (E === "focus") { if (!open) sel = true; return; }
    if (E === "open" && !open) { sel = true; enter(); return; }
    if (E === "blur") { if (open) setOpen(false, "drop"); else if (sel) { sel = false; if (cb) cb({ t: "drop" }); } return; }
    const had = !!s.form, r = L.on(s, ev); s = r.s;
    const v = paint();
    for (const f of r.fx) {
      if (f.t === "focus") { const n = form && form.querySelector(".in-c-in"); if (n) n.focus({ preventScroll: true }); }
      else if (f.t === "close") setOpen(false, "cancel");
      else if (f.t === "done") setOpen(false, "enter");
      else {
        if (f.t === "addColor") { const add = o.add || (!o.more && adder()), p = add && add(f.n, f.hex); if (!s.direct) Promise.resolve(p || { ok: true }).then((r) => send(r.ok ? { type: "added", n: f.n, hex: f.hex } : { type: "refused", why: r.why })); }
        if (cb) cb(f);
      }
    }
    if (!open) return;
    const picked = ev.type === "pick" || (ev.type === "key" && !had && !ev.composing && (ev.key === "Enter" || ev.key === " "));
    if (picked && !v.readOnly) setOpen(false, "enter");   /* 고르면 저장하고 닫힘(같은 색이면 저장 없이 닫힘) */
    else if (!v.form.on && (ev.type === "key" || had)) focusAct();   /* 방향키로 옮김 · 색 추가를 마침 = 초점은 활성 색에 */
  }
  function key(e) {
    const inForm = !!s.form, k = e.key;
    if (k === "Tab" && !inForm) {   /* 색 ↔ + 사이는 그대로, 판의 끝에서는 닫고 옆 칸으로 */
      const plus = e.target.getAttribute("data-act") === "open"; if (e.shiftKey ? plus : !plus && L.view(s).addOn) return;
      e.preventDefault(); e.stopPropagation(); setOpen(false, e.shiftKey ? "prev" : "next"); return;
    }
    if (inForm ? (k !== "Enter" && k !== "Escape") : !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " ", "Escape"].includes(k)) return;
    if (!inForm && (k === "Enter" || k === " ") && e.target.getAttribute("data-act") === "open") return;   /* + 위의 Enter · Space = 색 추가 열기(단추의 누름으로) */
    if (inForm && k === "Enter" && e.target.getAttribute("data-act") === "cancel") return;
    e.preventDefault(); e.stopPropagation();
    send({ type: "key", key: k, composing: !!e.isComposing || e.keyCode === 229 }, e);
  }
  const enter = () => { if (L.view(s).readOnly) send({ type: "pick", v: s.val }); else setOpen(true); };   /* 못 고치는 칸 = 이유 한 줄 */
  const H = {
    click: (e) => { if (open) { e.stopPropagation(); setOpen(false, "cancel"); } },   /* 열린 칸을 다시 누름 = 판만 닫음 */
    focus: () => { if (!open) sel = true; },
    keydown: (e) => {
      const k = e.key; if (open || !sel || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!["Enter", " ", "F2", "Escape", "Tab", "Delete", "Backspace"].includes(k)) return;
      e.preventDefault();
      if (k === "Escape") { sel = false; if (cb) cb({ t: "drop" }); } else if (k === "Tab") { sel = false; if (cb) cb({ t: e.shiftKey ? "prev" : "next" }); }
      else if (k === "Delete" || k === "Backspace") send({ type: "clear" }); else enter();
    },
    focusout: () => setTimeout(() => { if (!dead && !open && sel && document.activeElement !== el) send({ type: "blur" }); }, 0),
  };
  const away = (e) => { if (open && !host.contains(e.target)) setOpen(false, "drop"); };
  Object.keys(H).forEach((k) => el.addEventListener(k, H[k]));
  if (!o.flat) document.addEventListener("pointerdown", away, true);
  if (o.flat) setOpen(true); else paint();

  return {
    el, send, value: () => s.val, view: () => Object.assign(L.view(s), { mode: open ? "edit" : sel ? "sel" : "" }),
    open: () => { if (!L.view(s).readOnly) setOpen(true); }, close: () => setOpen(false, "cancel"),
    destroy() {
      if (dead) return;
      open = false; paintPop(L.view(s)); dead = true;
      Object.keys(H).forEach((k) => el.removeEventListener(k, H[k])); document.removeEventListener("pointerdown", away, true);
      el.remove();
    },
  };
}
