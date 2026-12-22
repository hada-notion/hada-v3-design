// 입력기 ⑨ 주간 시각 틀 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 닫힌 모습(요약 한 줄) + 판(요일 머리 · 요일 × 시간 그림 · 고른 구간의 딸린 값 · 경고 · 안내 줄)으로 그린다.
//   weekFrame(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(position:relative). o = 작동 층 init 에 넘기는 값 그대로 + label · ph · ro(true | 못 고치는 까닭 글) · note(안내 줄)
//       + label2(줄) → 구간 안 셋째 줄 글 · color(줄) → [바탕 값 이름, 글자 값 이름] · warn(줄들) → 경고 글 · detail(고른 줄) → { t, label, chips:[{ t, on, bg, ink, patch }] }(bg · ink = 값 이름)
//     cb(효과) = 자리가 받을 것: save{v:[{d, s, e, …}]} · open · close · notice{text}
//   빈 곳 끌기 = 새 구간 · 구간 끌기 = 옮기기 · 위 · 아래 끝 끌기 = 늘이기 · 구간 누르기 = 고름(× 로 지움). 좌표 → 칸 번호(c) · 시(h)는 여기서 바꿔 넘긴다.
// 모양 원본: tools/parts/tpl/aside-embed.html 주간 시각 틀(data-wkgrid) · tools/menus/parts/cal-lib.js wkVals
import { css, style, esc, put } from "../../core/dom.js?v=51371a7e";
import { icon } from "../../icons/icon.js?v=51371a7e";
import { popFace } from "../slot-grid/pop.js?v=51371a7e";
import * as L from "./logic.mjs?v=51371a7e";

export const weekCss = css`
.in-wf{width:var(--크기-440)}
.in-wf-box{display:flex;flex-direction:column;gap:var(--간격-기본)}
.in-wf-hd{position:relative;height:var(--크기-18);margin-left:var(--크기-34)}
.in-wf-d{position:absolute;top:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:var(--글자-12);font-weight:var(--굵기-700);color:var(--ink)}
.in-wf-grid{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}
.in-wf-area{position:absolute;left:var(--크기-34);right:0;top:0;bottom:0}
.in-wf-col{position:absolute;top:0;bottom:0;width:0;border-left:var(--선-1) solid var(--회색-2);pointer-events:none}
.in-wf-ln{position:absolute;left:0;right:0;height:0;border-top:var(--선-1) solid var(--회색-2);pointer-events:none}
.in-wf-hr{position:absolute;left:0;width:var(--크기-30);text-align:right;font-size:var(--글자-10);color:var(--회색-5);pointer-events:none}
.in-wf-bg{position:absolute;box-sizing:border-box;min-height:var(--크기-8);overflow:hidden;pointer-events:none;padding:var(--간격-붙임);border-radius:var(--모서리-작은);background:var(--회색-2);background-image:repeating-linear-gradient(135deg,transparent 0 var(--간격-5),var(--그림자-검정-08) var(--간격-5) var(--간격-8));font-size:var(--글자꼴-꼬리표-크기);font-weight:var(--글자꼴-꼬리표-굵기);line-height:1.2;color:var(--회색-5)}
.in-wf-bl{position:absolute;box-sizing:border-box;min-height:var(--크기-8);overflow:hidden;cursor:grab;padding:var(--간격-붙임) var(--간격-붙임) var(--간격-붙임) var(--간격-기본);border-radius:var(--모서리-작은);background:var(--bg,var(--초록-2));color:var(--ink,var(--초록-6));box-shadow:inset var(--선-3) 0 0 var(--ink,var(--초록-5));font-size:var(--글자-10);font-weight:var(--굵기-600);line-height:1.25;white-space:pre-line}
.in-wf-bl.sel{box-shadow:inset 0 0 0 var(--선-굵게) var(--ink,var(--초록-5))}
.in-wf-bl>span{pointer-events:none}
.in-wf-bl>.in-wf-e{pointer-events:auto;position:absolute;left:0;right:0;height:var(--간격-6);cursor:ns-resize}
.in-wf-e.t{top:0}
.in-wf-e.u{bottom:0}
.in-wf-bl>.in-wf-x{pointer-events:auto;position:absolute;right:var(--선-1);top:var(--선-1);width:var(--크기-16);height:var(--크기-16);display:flex;align-items:center;justify-content:center;border-radius:var(--모서리-둥근);background:var(--회색-1);color:var(--빨강-7);cursor:pointer}
.in-wf-pn{display:flex;flex-direction:column;gap:var(--간격-기본);padding:var(--간격-기본) var(--간격-칸여백);border-radius:var(--모서리-기본);background:var(--회색-2)}
.in-wf-pt{font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-8)}
.in-wf-pr{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-기본)}
.in-wf-chip{height:var(--크기-24);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-기본);background:var(--bg,var(--회색-1));color:var(--ink,var(--회색-7));font-family:inherit;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);cursor:pointer}
.in-wf-chip[aria-pressed="true"]{box-shadow:inset 0 0 0 var(--선-굵게) var(--ink,var(--회색-7))}
.in-wf-s{font-size:var(--글자꼴-세부설명-크기);line-height:1.5;color:var(--회색-6)}
.in-wf-s.warn{color:var(--빨강-7)}
`;
const NOTE = "빈 곳을 끌어 근무 구간을 추가하고, 구간을 끌어 옮기고, 위 · 아래 끝을 끌어 늘입니다. 구간을 눌러 고르면 × 로 삭제합니다.";
const tones = (c) => (c ? ' style="--bg:var(--' + c[0] + ");--ink:var(--" + c[1] + ')"' : "");

export function weekFrame(host, o, cb) {
  style(weekCss);
  o = o || {};
  let s = L.init(o), dead = false, chips = [];
  const pf = popFace(host, { label: o.label, ph: o.ph, ro: o.ro, kind: "in-wf" }, (f) => {
    if (f.t === "open") paint();
    if (f.t === "close" && (s.dg || s.sel != null)) { stopDrag(); s = Object.assign({}, s, { dg: null, sel: null }); }   /* 닫히면 끌던 것 · 고름을 내려놓음 */
    if (cb) cb(f);
  });
  const warnOf = () => (o.warn ? o.warn(s.rows.map((x) => Object.assign({}, x))) || "" : "");

  function paint() {
    const v = L.view(s), wn = warnOf(), n = v.days.length;
    pf.face(v.sumT, wn);
    if (!pf.isOpen()) return;
    const rowOf = (b) => (b.i >= 0 ? s.rows[b.i] : { d: b.d, s: b.sT, e: b.eT });
    const dt = v.sel && o.detail ? o.detail(v.sel) : null; chips = dt ? dt.chips || [] : [];
    put(pf.body, '<div class="in-wf-box">'
      + '<div class="in-wf-hd">' + v.days.map((d) => '<span class="in-wf-d" data-c="' + d.c + '" style="--ink:var(--' + d.ink + ')">' + esc(d.t) + "</span>").join("") + "</div>"
      + '<div class="in-wf-grid" data-hours="' + v.hours + '">'
      + v.lines.map((h) => '<div class="in-wf-ln" data-top="' + h.top + '"></div><span class="in-wf-hr" data-lab="' + h.top + '">' + (h.hour % 2 === 0 || v.hours <= 8 ? h.t : "") + "</span>").join("")
      + '<div class="in-wf-area">'
      + v.days.map((d) => '<div class="in-wf-col" data-col="' + d.c + '"></div>').join("")
      + v.bg.map((b) => '<div class="in-wf-bg" data-c="' + b.c + '" data-top="' + b.top + '" data-h="' + b.h + '" title="' + esc(b.tip) + '">' + esc(b.t) + "</div>").join("")
      + v.blocks.map((b) => { const lb = o.label2 ? o.label2(rowOf(b)) || "" : "";
        return '<div class="in-wf-bl' + (b.sel ? " sel" : "") + '" data-wk="b" data-wki="' + b.i + '" data-c="' + b.c + '" data-top="' + b.top + '" data-h="' + b.h + '" title="' + esc(b.tip + (lb ? " · " + lb : "")) + '"' + tones(o.color ? o.color(rowOf(b)) : null) + ">"
          + '<span class="in-wf-e t" data-wk="t" data-wki="' + b.i + '"></span><span class="in-wf-e u" data-wk="u" data-wki="' + b.i + '"></span>'
          + "<span>" + esc(b.sT + "\n" + b.eT + (lb ? "\n" + lb : "")) + "</span>"
          + (b.xOn ? '<span class="in-wf-x" data-wk="x" data-wki="' + b.i + '" role="button" aria-label="' + esc(b.tip) + ' 지우기" title="지우기">' + icon("x", 12, 2.4) + "</span>" : "") + "</div>"; }).join("")
      + "</div></div>"
      + (dt ? '<div class="in-wf-pn"><span class="in-wf-pt">' + esc(dt.t) + '</span><div class="in-wf-pr"><span class="in-wf-s">' + esc(dt.label) + "</span>"
        + chips.map((c, i) => '<button type="button" class="in-wf-chip" data-chip="' + i + '" aria-pressed="' + !!c.on + '"' + tones(c.bg ? [c.bg, c.ink] : null) + ">" + esc(c.t) + "</button>").join("") + "</div></div>" : "")
      + (wn ? '<span class="in-wf-s warn" role="alert">' + esc(wn) + "</span>" : "")
      + '<span class="in-wf-s">' + esc(o.note || NOTE) + "</span></div>");
    /* 자리 · 크기: 세로 = 시 단위를 틀 높이의 몫으로, 가로 = 요일 칸의 몫으로(칸 사이 간격은 값 이름) */
    const H = v.hours, pct = (x, t) => (x / t) * 100 + "%", q = (sel, fn) => pf.body.querySelectorAll(sel).forEach(fn);
    pf.body.querySelector(".in-wf-grid").style.height = "calc(var(--크기-28) * " + H + ")";
    q("[data-top]", (el) => { el.style.top = pct(+el.dataset.top, H); });
    q("[data-h]", (el) => { el.style.height = "calc(" + pct(+el.dataset.h, H) + " - var(--선-1))"; });
    q("[data-lab]", (el) => { el.style.top = "max(0%, calc(" + pct(+el.dataset.lab, H) + " - var(--간격-6)))"; });
    q("[data-col]", (el) => { el.style.left = pct(+el.dataset.col, n); });
    q("[data-c]", (el) => { el.style.left = "calc(" + pct(+el.dataset.c, n) + " + var(--간격-붙임))"; el.style.width = "calc(" + pct(1, n) + " - var(--간격-기본))"; });
  }
  function send(ev) {
    if (dead || !ev) return;
    const r = L.on(s, ev); s = r.s; paint();
    if (cb) r.fx.forEach((f) => cb(f));
  }
  /* 끌기: 누른 곳의 종류(data-wk)와 좌표를 칸 번호 · 시로 바꿔 넘기고, 손을 뗄 때까지 창 전체에서 따라간다 */
  let pos = null;
  const mv = (e) => send(Object.assign({ type: "move" }, pos(e))), up = () => { stopDrag(); send({ type: "up" }); };
  function stopDrag() { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); }
  pf.body.addEventListener("pointerdown", (e) => {
    const g = e.target.closest(".in-wf-grid"); if (!g || (e.button != null && e.button !== 0)) return;
    e.preventDefault();
    const R = g.querySelector(".in-wf-area").getBoundingClientRect(), n = s.days.length, el = e.target.closest("[data-wk]");
    pos = (ev) => ({ c: Math.max(0, Math.min(n - 1, Math.floor((ev.clientX - R.left) / (R.width / n)))), h: s.from + ((ev.clientY - R.top) / R.height) * (s.to - s.from) });
    const part = el ? el.dataset.wk : "g";
    send(Object.assign({ type: "down", part, i: el ? +el.dataset.wki : -1 }, pos(e)));
    if (part !== "x" && s.dg) { window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); }
  });
  pf.body.addEventListener("click", (e) => { const t = e.target.closest("[data-chip]"), c = t ? chips[+t.dataset.chip] : null; if (c) send({ type: "patch", patch: c.patch }); });
  paint();

  return { el: host.querySelector(".in-pf"), send, value: () => s.rows.map((x) => Object.assign({}, x)), view: () => L.view(s),
    destroy() { if (dead) return; dead = true; stopDrag(); pf.destroy(); } };
}
