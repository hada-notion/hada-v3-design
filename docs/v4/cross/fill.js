// 채우는 교차표 — 줄 × 열 칸을 눌러 바로 적는 표. 무엇의 표인지 모른다(시험 성적이 씀).
//   fillBoard(host, { name, corner, ys [{ k, t }], xs [{ k, t }], text(y, x) 칸의 글, lock(y, x) 적을 수 없는 까닭(없으면 빈 글), input 글 입력기에 넘길 값(kind · check), put(y, x, 글) 저장, notice }) → { draw(), editing(), destroy() }
//   누름 · Enter = 적기, 적고 Enter = 아래 칸 · Tab = 옆 칸(이어서 적음), Esc = 버림. 화살표로 칸을 옮기고 글자를 치면 바로 적힘
import { css, esc, put, style } from "../core/dom.js?v=a485a5b7";
import { textInput } from "../inputs/text/draw.js?v=a485a5b7";
import { crossCss, crossHtml } from "./draw.js?v=a485a5b7";

const fillCss = css`
.cf{overflow:auto}
.cf .cr{width:100%}
.cf .cr td.x{position:relative;min-width:var(--크기-60)}
.cf .cr tr>th:first-child{min-width:var(--크기-96);padding:0 var(--간격-기본) 0 0}
.cf-c{box-sizing:border-box;width:100%;height:100%;margin:0;padding:0 var(--간격-붙임);border:0;background:transparent;font:inherit;color:inherit;cursor:pointer;outline:none}
.cf-c:hover{background:var(--바탕-종이)}
.cf-c:focus{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.cf-c.no{color:var(--회색-5);cursor:default}
.cf-i{position:absolute;inset:0;background:var(--회색-1)}
`;
const GO = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
export function fillBoard(host, o) {
  style(crossCss); style(fillCss); host.classList.add("cf"); let inp = null, dead = false;
  const cell = (r, c) => host.querySelector('[data-r="' + r + '"][data-c="' + c + '"]'), at = (b) => [+b.dataset.r, +b.dataset.c], ys = () => o.ys(), xs = () => o.xs();
  function draw() {
    if (dead || inp) return; const f = host.contains(document.activeElement) && document.activeElement.dataset.r ? at(document.activeElement) : null;
    put(host, crossHtml({ name: o.name, corner: o.corner, ys: ys().map((y, r) => Object.assign({ r }, y)), xs: xs().map((x, c) => Object.assign({ c }, x)), cell: (y, x) => { const why = o.lock(y.k, x.k); return '<button type="button" class="cf-c' + (why ? " no" : "") + '" data-r="' + y.r + '" data-c="' + x.c + '" aria-label="' + esc(y.t + " " + x.t) + '"' + (why ? ' title="' + esc(why) + '"' : "") + ">" + esc(why ? "–" : o.text(y.k, x.k)) + "</button>"; } }));
    if (f && cell(...f)) cell(...f).focus({ preventScroll: true });
  }
  const move = (r, c) => { const b = cell(r, c); if (b) b.focus(); return b; };
  function open(r, c, text) {
    const b = cell(r, c), y = ys()[r].k, x = xs()[c].k, why = o.lock(y, x); if (why) return o.notice(why);
    const box = document.createElement("div"); box.className = "cf-i"; b.parentNode.appendChild(box); let keep = null;
    const over = (step) => { if (!inp) return; const v = keep; inp.destroy(); inp = null; box.remove(); if (v != null && v !== o.text(y, x)) o.put(y, x, v); draw(); if (step) { const n = move(r + step[0], c + step[1]); if (n && step[2] && !o.lock(ys()[r + step[0]].k, xs()[c + step[1]].k)) open(r + step[0], c + step[1]); else if (!n) move(r, c); } };
    inp = textInput(box, Object.assign({ v: o.text(y, x), size: "칸", label: ys()[r].t + " " + xs()[c].t }, o.input()), (f) => {
      if (f.t === "save") keep = f.v; else if (f.t === "enter") setTimeout(() => over([1, 0, true])); else if (f.t === "next") setTimeout(() => over([0, 1, true])); else if (f.t === "prev") setTimeout(() => over([0, -1, true])); else if (f.t === "drop") setTimeout(() => over()); else if (f.t === "cancel") setTimeout(() => { keep = null; over([0, 0]); }); else if (f.t === "notice") o.notice(f.text);
    });
    inp.send({ type: "open", text });
  }
  const H = {
    click(e) { const b = e.target.closest(".cf-c"); if (b) open(...at(b)); },
    keydown(e) { const b = e.target.closest(".cf-c"); if (!b || e.ctrlKey || e.metaKey || e.altKey) return; const [r, c] = at(b); if (GO[e.key]) { e.preventDefault(); e.stopPropagation(); move(r + GO[e.key][0], c + GO[e.key][1]); } else if (/^\d$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); open(r, c, e.key); } },
  };
  Object.keys(H).forEach((k) => host.addEventListener(k, H[k])); draw();
  return { draw, editing: () => !!inp, destroy() { dead = true; if (inp) inp.destroy(); Object.keys(H).forEach((k) => host.removeEventListener(k, H[k])); } };
}
