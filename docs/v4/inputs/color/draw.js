// 입력기 ⑥ 색 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 닫힌 칸(색 점 + 이름)과 색 판(격자 + 색 더하기)으로 그리고, DOM 일을 이벤트로 넣고, 효과를 처리한다.
//   colorInput(host, o, cb) → { send(ev), value(), view(), el, open(), close(), destroy() }
//     host = 자리가 주는 상자(위치 · 크기는 자리 몫 — position:relative 인 상자. 색 판이 그 아래 · 자리가 없으면 위에 뜬다). o = 작동 층 init 에 넘기는 값 그대로 + label(칸 이름)
//     cb(효과) = 자리가 받을 것: save{v} · addColor{n, hex} · notice{text} · close(판이 닫힘) · drop(고름이 풀림) · next · prev(Tab). focus 는 여기서 바로 처리한다
//   판을 여닫는 것은 이 층의 일이다: 고른 칸을 한 번 더 누르거나 Enter · Space = 열기(누름은 자리가 press 로 넣음 — 고르기 판과 같음), 색을 고르면(누름 · Enter · Space) 저장하고 닫힘, Esc · 칸 밖 누름 = 닫기만.
//   못 고치는 칸은 판이 열리지 않는다 — 한 번 누름은 고르기만, 두 번 누름 · Enter · Space 는 이유 한 줄(notice), 자물쇠 · 계산 아이콘은 칸을 골랐을 때만 보인다.
// 정해진 10색은 값 이름(TONE)으로만 그린다. 색코드는 학원이 더한 색 · 추천 색처럼 자리가 넘긴 자료에만 있다.
// 모양 원본: tools/parts/color-pick-lib.js(색 점 · 고른 색 테두리 · #코드 칸 · RGB 고르기 · 안내 한 줄) · 서버 저장소 시안 Inputs.dc.html ⑥(닫힌 칸 · 다섯 칸 격자 · 점선 +)
import { css, style, esc, put, on } from "../../core/dom.js?v=b88b6305";
import { icon } from "../../icons/icon.js?v=b88b6305";
import { faceCss } from "../face.js?v=b88b6305";
import * as L from "./logic.mjs?v=b88b6305";

export const colorCss = css`
.in-c{border-radius:var(--모서리-4);box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-6);width:100%;min-height:var(--크기-36);margin:0;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);border:0;background:transparent;font:inherit;color:var(--회색-9);text-align:left;cursor:pointer;outline:none}
.in-c.none{color:var(--회색-6)}
.in-c-dot{flex:none;box-sizing:border-box;width:var(--크기-18);height:var(--크기-18);border-radius:var(--모서리-4);background:var(--bg);box-shadow:inset 0 0 0 var(--선-1) var(--그림자-검정-08)}
.in-c-dot.none{background:transparent;box-shadow:none;border:var(--선-점선)}
.in-c-ro{flex:none;display:none;color:var(--회색-6)}
.in-c:focus .in-c-ro{display:flex}
.in-c-pop{position:absolute;left:0;top:calc(100% + var(--간격-6));z-index:var(--층-팝오버);box-sizing:border-box;width:var(--크기-240);padding:var(--간격-10);border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:var(--그림자-팝오버);display:flex;flex-direction:column;gap:var(--간격-10)}
.in-c-pop.up{top:auto;bottom:calc(100% + var(--간격-6))}
.in-c-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:var(--간격-8)}
.in-c-sw{box-sizing:border-box;height:var(--크기-30);margin:0;padding:0;border:0;border-radius:var(--모서리-4);background:var(--bg);box-shadow:inset 0 0 0 var(--선-1) var(--ink);color:var(--회색-1);display:flex;align-items:center;justify-content:center;cursor:pointer;outline:none}
.in-c-sw.on{box-shadow:inset 0 0 0 var(--선-굵게) var(--ink),inset 0 0 0 var(--간격-4) var(--회색-1)}
.in-c-sw:focus-visible{outline:var(--선-초점);outline-offset:var(--간격-2)}
.in-c-sw.add{background:transparent;box-shadow:none;border:var(--선-점선);color:var(--회색-6)}
.in-c-form{display:flex;flex-direction:column;gap:var(--간격-8);padding-top:var(--간격-10);border-top:var(--선-구분)}
.in-c-pre{display:flex;flex-wrap:wrap;gap:var(--간격-4)}
.in-c-pre:empty{display:none}
.in-c-pre button{box-sizing:border-box;width:var(--크기-22);height:var(--크기-22);margin:0;padding:0;border:0;border-radius:var(--모서리-4);background:var(--bg);box-shadow:inset 0 0 0 var(--선-1) var(--그림자-검정-08);cursor:pointer}
.in-c-in{box-sizing:border-box;min-width:0;height:var(--크기-32);margin:0;padding:0 var(--간격-10);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;font-size:var(--글자-13);color:var(--회색-9);outline:none}
.in-c-in:focus{border-color:var(--강조)}
.in-c-row{display:flex;align-items:center;gap:var(--간격-8)}
.in-c-row .in-c-in{flex:1}
.in-c-rgb{flex:none;width:var(--크기-32);height:var(--크기-32);margin:0;padding:0;border:0;background:transparent;cursor:pointer}
.in-c-err{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);line-height:var(--글자꼴-세부설명-줄높이);color:var(--ink)}
.in-c-err:empty{display:none}
.in-c-do{flex:1;height:var(--크기-32);margin:0;padding:0 var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;font-size:var(--글자-13);font-weight:var(--굵기-600);color:var(--회색-8);cursor:pointer}
.in-c-do.go{border-color:transparent;background:var(--강조);color:var(--강조-위글자)}
`;
/* 정해진 10색의 색 = 값 이름(옛 고정 10색의 점 색 — tools/menus/parts/core/04-js.txt OPTPAL0 여섯째 값) */
const TONE = { "기본": "회색-5", "회색": "상태-비활성", "갈색": "고르기-갈색-점", "주황": "상태-경고", "노랑": "상태-새로움", "초록": "상태-정상", "파랑": "상태-완료", "보라": "고르기-보라-점", "분홍": "고르기-분홍-점", "빨강": "상태-끝" };
const ref = (name) => "var(--" + String(name).split(".").join("-") + ")";   /* 값 이름 → 변수(점은 - 로: 회색-2.2 → --회색-2-2) */
const bgOf = (x) => (x.fixed ? ref(TONE[x.tone] || TONE["기본"]) : x.hex);
const RO = { "계산": "calc", "자물쇠": "lock" };
const T = { name: "색 이름", hex: "#RRGGBB", hexL: "색코드 직접 입력(#RRGGBB)", rgb: "RGB 직접 고르기", add: "색 더하기", ok: "더하기", no: "취소", pop: "색 고르기" };

export function colorInput(host, o, cb) {
  style(faceCss); style(colorCss);
  o = o || {};
  let s = L.init(o), open = false, sel = false, dead = false, pop = null, grid = null, form = null;
  const el = document.createElement("button");
  el.type = "button"; el.setAttribute("aria-haspopup", "dialog");
  host.appendChild(el);

  function paintCell(v) {
    const cur = v.swatches.find((x) => x.on);
    el.className = "in-c" + (open ? " open" : "") + (cur ? "" : " none");
    el.setAttribute("aria-expanded", open ? "true" : "false");
    el.setAttribute("aria-label", (o.label ? o.label + " " : "") + v.text);
    if (v.readOnly) el.setAttribute("aria-readonly", "true"); else el.removeAttribute("aria-readonly");
    put(el, (cur ? '<span class="in-c-dot" style="--bg:' + esc(bgOf(cur)) + '"></span>' : '<span class="in-c-dot none"></span>') + '<span class="in-c-name">' + esc(v.text) + "</span>"
      + (v.icon ? '<span class="in-c-ro" title="' + esc(v.iconTitle) + '">' + icon(RO[v.icon], 14) + "</span>" : ""));
  }
  function paintPop(v) {
    if (!open) { if (pop) { pop.remove(); pop = grid = form = null; } return; }
    const fresh = !pop;
    if (fresh) {
      pop = document.createElement("div"); pop.className = "in-c-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", T.pop);
      grid = document.createElement("div"); grid.className = "in-c-grid"; grid.setAttribute("role", "radiogroup"); pop.appendChild(grid);
      pop.addEventListener("keydown", key); pop.addEventListener("click", (e) => e.stopPropagation());   /* 자리의 누름(고름 · 다시 엶)으로 번지지 않게 */
      on(pop, "click", "data-act", {
        pick: (t, e) => send({ type: "pick", v: t.getAttribute("data-v") }, e),
        open: (t, e) => send({ type: "open" }, e),
        preset: (t, e) => send({ type: "preset", n: t.getAttribute("data-v") }, e),
        add: (t, e) => send({ type: "add" }, e),
        cancel: (t, e) => send({ type: "cancel" }, e),
      });
      on(pop, "input", "data-in", { n: (t) => send({ type: "input", field: "n", text: t.value }), hex: (t) => send({ type: "input", field: "hex", text: t.value }), rgb: (t) => send({ type: "input", field: "hex", text: t.value.toUpperCase() }) });
      host.appendChild(pop);
    }
    put(grid, v.swatches.map((x) => '<button type="button" class="in-c-sw' + (x.on ? " on" : "") + '" role="radio" aria-checked="' + x.on + '" tabindex="' + (x.act ? 0 : -1) + '" data-act="pick" data-v="' + esc(x.v) + '" title="' + esc(x.t) + '" aria-label="' + esc(x.t) + '" style="--bg:' + esc(bgOf(x)) + ";--ink:" + ref(x.line) + '">' + (x.on ? icon("check", 16, 2.4) : "") + "</button>").join("")
      + (v.addOn ? '<button type="button" class="in-c-sw add" data-act="open" title="' + T.add + '" aria-label="' + T.add + '">' + icon("plus", 16) + "</button>" : ""));
    const F = v.form;
    if (!F.on) {
      if (form) { form.remove(); form = null; }
      if (fresh) { const r = pop.getBoundingClientRect(); if (r.bottom > window.innerHeight && host.getBoundingClientRect().top - r.height > 0) pop.classList.add("up"); }   /* 열 때: 아래에 자리가 없고 위에 있으면 위로 */
      return;
    }
    if (!form) {
      form = document.createElement("div"); form.className = "in-c-form";
      form.innerHTML = '<div class="in-c-pre"></div><input class="in-c-in" data-in="n" type="text" autocomplete="off" spellcheck="false" placeholder="' + T.name + '" aria-label="' + T.name + '">'
        + '<div class="in-c-row"><input class="in-c-in" data-in="hex" type="text" autocomplete="off" spellcheck="false" maxlength="7" placeholder="' + T.hex + '" aria-label="' + T.hexL + '"><input class="in-c-rgb" data-in="rgb" type="color" aria-label="' + T.rgb + '" title="' + T.rgb + '"></div>'
        + '<div class="in-c-err" role="alert"></div><div class="in-c-row"><button type="button" class="in-c-do" data-act="cancel">' + T.no + '</button><button type="button" class="in-c-do go" data-act="add">' + T.ok + "</button></div>";
      pop.appendChild(form);
    }
    const q = (sel) => form.querySelector(sel), n = q('[data-in="n"]'), h = q('[data-in="hex"]'), err = q(".in-c-err");
    put(q(".in-c-pre"), F.presets.map((p) => '<button type="button" data-act="preset" data-v="' + esc(p.n) + '" title="' + esc(p.n) + '" aria-label="' + esc(p.n) + '" style="--bg:' + esc(p.hex) + '"></button>').join(""));
    if (n.value !== F.n) n.value = F.n;
    if (h.value !== F.hex) h.value = F.hex;
    if (F.hexOk) q('[data-in="rgb"]').value = L.hex(F.hex).toLowerCase();
    err.textContent = F.err; err.style.setProperty("--ink", ref(F.errInk));
  }
  function paint() { const v = L.view(s); paintCell(v); paintPop(v); return v; }
  const focusAct = () => { const b = grid && grid.querySelector('[tabindex="0"]'); if (b) b.focus({ preventScroll: true }); };
  function setOpen(to, back) {
    if (dead || open === to) return;
    open = to; sel = !to && !!back;
    if (!to) s = L.on(s, { type: "close" }).s;   /* 판이 닫히면 옮겨 둔 자리 · 색 더하기를 걷는다 */
    paint();
    if (to) focusAct(); else { if (back) el.focus({ preventScroll: true }); if (cb) cb({ t: back ? "close" : "drop" }); }
  }
  function send(ev, e) {
    if (dead || !ev) return;
    const E = ev.type;   /* 자리가 넣는 것(고르기 판과 같음): press 누름(한 번 = 고름 · 한 번 더 = 엶) · focus 고름 · blur 고름 풀기 */
    if (E === "press") { if (open) return; if (!sel) { sel = true; el.focus({ preventScroll: true }); } else enter(); return; }
    if (E === "focus") { if (!open) sel = true; return; }
    if (E === "blur") { if (open) setOpen(false, false); else if (sel) { sel = false; if (cb) cb({ t: "drop" }); } return; }
    const had = !!s.form, r = L.on(s, ev); s = r.s;
    const v = paint();
    for (const f of r.fx) {
      if (f.t === "focus") { const n = form && form.querySelector('[data-in="n"]'); if (n) n.focus({ preventScroll: true }); }
      else if (f.t === "close") setOpen(false, true);
      else if (cb) cb(f);
    }
    if (!open) return;
    const picked = ev.type === "pick" || (ev.type === "key" && !had && !ev.composing && (ev.key === "Enter" || ev.key === " "));
    if (picked && !v.readOnly) setOpen(false, true);   /* 고르면 저장하고 닫힘(같은 색이면 저장 없이 닫힘) */
    else if (!v.form.on && (ev.type === "key" || had)) focusAct();   /* 방향키로 옮김 · 색 더하기를 마침 = 초점은 활성 색에 */
  }
  function key(e) {
    const inForm = !!s.form, k = e.key;
    if (inForm ? (k !== "Enter" && k !== "Escape") : !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " ", "Escape"].includes(k)) return;
    if (!inForm && (k === "Enter" || k === " ") && e.target.getAttribute("data-act") === "open") return;   /* + 위의 Enter · Space = 색 더하기 열기(단추의 누름으로) */
    if (inForm && k === "Enter" && e.target.getAttribute("data-act") === "cancel") return;
    e.preventDefault(); e.stopPropagation();
    send({ type: "key", key: k, composing: !!e.isComposing || e.keyCode === 229 }, e);
  }
  const enter = () => { if (L.view(s).readOnly) send({ type: "pick", v: s.val }); else setOpen(true); };   /* 못 고치는 칸 = 이유 한 줄 */
  const H = {
    click: (e) => { if (open) { e.stopPropagation(); setOpen(false, true); } },   /* 열린 칸을 다시 누름 = 판만 닫음 */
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
  const away = (e) => { if (open && !host.contains(e.target)) setOpen(false, false); };
  Object.keys(H).forEach((k) => el.addEventListener(k, H[k]));
  document.addEventListener("pointerdown", away, true);
  paint();

  return {
    el, send, value: () => s.val, view: () => Object.assign(L.view(s), { mode: open ? "edit" : sel ? "sel" : "" }),
    open: () => { if (!L.view(s).readOnly) setOpen(true); }, close: () => setOpen(false, true),
    destroy() {
      if (dead) return;
      open = false; paintPop(L.view(s)); dead = true;
      Object.keys(H).forEach((k) => el.removeEventListener(k, H[k])); document.removeEventListener("pointerdown", away, true);
      el.remove();
    },
  };
}
