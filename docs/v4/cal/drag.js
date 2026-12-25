// 달력 판에서 끌기: 일정을 옮기고 · 끝을 끌어 늘리고 · 빈 곳을 끌거나 두 번 눌러 자리를 고른다. 무엇의 일정인지 · 어떻게 저장하는지는 모른다.
//   dragOn(box, { find(id, 잡은 날) → 옮길 수 있는 일정 { from, to, s, e, tone, title } 또는 null, gap() 눈금 분, makes() 빈 곳에 더할 수 있는가, move(일정, 새 자리), make({ day, s, e }, 점 { x, y }, 놓아줌), over() 끌기가 끝남(미뤄 둔 다시 그리기) }) → { busy(), again() 판을 다시 그린 뒤, destroy() }
//   고른 빈 자리의 잔상은 추가 창이 닫히거나 저장될 때까지 남음(대표 261225) — 받은 쪽이 놓아줌()을 부를 때까지. 그사이 판을 다시 그리면 again() 이 다시 놓음
//   따라다니는 복제는 없고 놓을 자리 하나만 보인다(대표 261210): 시간 칸 = 그 자리의 블록 · 날짜 칸 = 바탕. Esc · 창을 벗어남 = 옮기지 않음 · 5px 안에서 떼면 그냥 누름
import { esc, css, style } from "../core/dom.js?v=7feb70e2";
import { N } from "../values/values.js?v=7feb70e2";
import { hourIn, hourPos } from "./draw.js?v=7feb70e2";
import { clock } from "./logic.mjs?v=7feb70e2";
import { moved, room } from "./drag.mjs?v=7feb70e2";

const dragCss = css`
.cx-ev.gone{opacity:.4}
.cx-ev>.cx-z{display:block;margin:0;position:absolute;z-index:var(--층-겹침)}
.cx-k>.cx-z{left:0;right:0;height:var(--간격-6);cursor:ns-resize}
.cx-k>.cx-z[data-z="s"]{top:0}
.cx-k>.cx-z[data-z="e"]{bottom:0}
.cx-b>.cx-z{top:0;bottom:0;width:var(--간격-6);cursor:ew-resize}
.cx-b>.cx-z[data-z="s"]{left:0}
.cx-b>.cx-z[data-z="e"]{right:0}
.cx-k.cx-gh{z-index:var(--층-겹침);box-shadow:inset 0 0 0 var(--선-1) var(--강조);pointer-events:none}
.cx-c.drop{background:var(--강조-연함)}
`;
const NEAR = 5, ROLL = 12;   /* 끌기로 볼 거리 · 끝에서 한 번에 굴릴 거리(px) */

export function dragOn(box, o) {
  style(dragCss); let D = null, roll = 0, KEEP = null;
  const again = () => { if (KEEP && !D) show({ from: KEEP.day, to: KEEP.day, s: KEEP.s, e: KEEP.e }); }, hold = (z, at) => { KEEP = z; again(); o.make(z, at, () => { if (KEEP === z) { KEEP = null; if (!D) wipe(); } }); };
  /* 점 아래의 날짜 칸. fix = 시간 칸만(블록 늘리기 · 빈 곳 끌기) */
  function hit(x, y, fix) {
    const L = [...box.querySelectorAll(fix || ".cx-x[data-day],.cx-c[data-day]")].filter((c) => { const r = c.getBoundingClientRect(); return x >= r.left && x < r.right && y >= r.top && y < r.bottom; }), top = box.querySelector(".week .cx-s"), c = (top && y < top.getBoundingClientRect().bottom && L.find((q) => q.matches(".cx-c"))) || L[0];
    if (!c) return null; const r = c.getBoundingClientRect(), t = c.matches(".cx-x"); return { day: c.dataset.day, min: t ? hourIn(c.parentElement, (y - r.top) / r.height) : null, band: !t && !!c.closest(".week") };
  }
  const wipe = () => { box.querySelectorAll(".cx-gh").forEach((e) => e.remove()); box.querySelectorAll(".drop,.gone").forEach((e) => e.classList.remove("drop", "gone")); };
  function show(z, e) {
    wipe(); if (e) box.querySelectorAll(".cx-ev").forEach((b) => b.classList.toggle("gone", b.dataset.id === e.id));
    const col = z.s != null && z.from === z.to && box.querySelector('.cx-x[data-day="' + z.from + '"]');
    if (!col) return box.querySelectorAll(".cx-c[data-day]").forEach((c) => c.classList.toggle("drop", c.dataset.day >= z.from && c.dataset.day <= z.to));
    const g = document.createElement("div"), end = z.e != null ? z.e : z.s + o.gap(), tone = e ? e.tone : ["강조-연함", "", "강조"]; g.className = "cx-ev cx-k cx-gh";
    Object.entries({ "--s": hourPos(col.parentElement, z.s), "--e": hourPos(col.parentElement, end), "--i": 0, "--n": 1, "--bg": "var(--" + tone[0] + ")", "--ink": "var(--" + tone[2] + ")" }).forEach(([k, v]) => g.style.setProperty(k, v));
    g.innerHTML = "<span><b>" + esc(e ? e.title : "") + "</b> <i>" + clock(z.s) + (z.e != null ? "–" + clock(z.e) : "") + "</i></span>"; col.appendChild(g);
  }
  function step(x, y) {
    if (!D.on && Math.abs(x - D.x) + Math.abs(y - D.y) < NEAR) return; D.on = true; D.px = x; D.py = y;
    const tight = !D.e || (D.kind && D.e.s != null), h = hit(tight ? D.x : x, y, tight ? ".cx-x[data-day]" : ""); if (!h) return;
    D.z = D.e ? moved(D.e, D.g, h, D.kind, o.gap()) : room(D.g.day, D.g.min, h.min, o.gap()); show(D.e ? D.z : { from: D.z.day, to: D.z.day, s: D.z.s, e: D.z.e }, D.e);
  }
  /* 주간의 위 · 아래 끝에 닿으면 굴림 */
  const edge = () => { const w = box.querySelector(".cx.week"); if (!w || !D || !D.on) return; const r = w.getBoundingClientRect(), top = r.top + w.querySelector(".cx-s").offsetHeight, n = D.py > r.bottom - N["크기-20"] ? ROLL : D.py < top + N["크기-20"] && D.py > top && w.scrollTop > 0 ? -ROLL : 0; if (n) { w.scrollTop += n; step(D.px, D.py); } };
  const mv = (e) => { if (e.buttons === 0) return end(false); step(e.clientX, e.clientY); }, up = (e) => { if (D.on) step(e.clientX, e.clientY); end(true); }, no = () => end(false), key = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); end(false); } };
  const ears = (on) => { const f = on ? "addEventListener" : "removeEventListener"; window[f]("pointermove", mv); window[f]("pointerup", up); window[f]("pointercancel", no); window[f]("blur", no); window[f]("keydown", key, true); };
  function end(ok) {
    const d = D; if (!d) return; D = null; ears(false); clearInterval(roll); wipe(); again(); if (!d.on) return o.over();
    const mute = (e) => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener("click", mute, true); setTimeout(() => window.removeEventListener("click", mute, true), 0);   /* 끌고 난 뒤의 누름은 여는 것이 아님 */
    if (ok && d.z) { if (!d.e) hold(d.z, { x: d.px, y: d.py }); else if (["from", "to", "s", "e"].some((k) => d.z[k] !== d.e[k])) o.move(d.e, d.z); } o.over();
  }
  const blank = (e) => !e.target.closest("button") && e.target.closest(".cx-x[data-day],.cx-c[data-day]") && o.makes();
  const down = (e) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.pointerType === "touch" || D) return; const b = e.target.closest(".cx-ev"), g = hit(e.clientX, e.clientY), x = b && box.contains(b) && o.find(b.dataset.id, g ? g.day : ""); if (!g || (!x && (b || !blank(e) || g.min == null))) return;
    if (!x) e.preventDefault(); D = { e: x || null, g, kind: x ? e.target.dataset.z || "" : "", x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, on: false, z: null }; ears(true); roll = setInterval(edge, 40);
  };
  const twice = (e) => { const g = blank(e) && hit(e.clientX, e.clientY); if (g) hold(g.min == null ? { day: g.day, s: null, e: null } : room(g.day, g.min, g.min, o.gap()), { x: e.clientX, y: e.clientY }); };
  box.addEventListener("pointerdown", down); box.addEventListener("dblclick", twice);
  return { busy: () => !!D, again, destroy() { if (D) { D = null; ears(false); clearInterval(roll); } box.removeEventListener("pointerdown", down); box.removeEventListener("dblclick", twice); } };
}
