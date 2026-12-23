// 읽는 보기 — 격자 · 교차표처럼 글로 다 그려 넣는 보기를 표(table/draw.js)와 같은 이음새로 감싼다. 어느 메뉴 · 어떤 모양인지 모른다.
//   plain(box, o) → { send, redraw, focus, show, state, slots, chips, destroy } · o = { rows, cols, noun, name 보기 이름, lead 줄을 고를 때의 열, draw(줄들, 보기 상태) → 글(줄 하나 = data-id · 누르면 더할 빈 곳 = data-add), add(열쇠) 그 빈 곳을 누름, groupMax 묶을 수 있는 단계(없으면 0), axis(보기 상태) → 모양 이름(바뀌면 처음 자리부터), top(box) 처음 한 번 굴릴 자리, after() 그릴 때마다, link 다른 자료를 가리키는 열, drag 끌기(cal/drag.js dragOn 의 것 — over 는 여기서) 있으면, tool(box) → { destroy } 그 보기만의 고치기 있으면, onSel, fx }
//   누름 = 고르고 보조창 · 한 번 더 = 그 자료로(link) · 방향키 = 앞 · 뒤 줄 · Enter · Space = 보조창 · Esc = 풂 · Ctrl+Z · Ctrl+Y · 우클릭 = 줄 메뉴
import { dragOn } from "../cal/drag.js?v=a6ba3613";
import * as T from "../table/logic.mjs?v=a6ba3613";
import { css, put, style } from "../core/dom.js?v=a6ba3613";
const plainCss = css`
.pn{height:100%;box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;outline:none}
`;
const STEP = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };
export function plain(box, o) {
  style(plainCss); let s = T.init({ rows: o.rows, cols: o.cols, groupMax: o.groupMax || 0 }), seen = false, kind = ""; box.className += " pn"; box.tabIndex = 0; box.setAttribute("role", "group"); box.setAttribute("aria-label", o.noun + " " + o.name);
  const all = () => [...box.querySelectorAll("[data-id]")], show = (row) => { const el = all().find((x) => x.dataset.id === row); if (el) el.scrollIntoView({ block: "nearest", inline: "nearest" }); };
  let late = false; const drag = o.drag && dragOn(box, Object.assign({}, o.drag, { over() { if (late) draw(); } }));
  function draw() { if (drag && drag.busy()) { late = true; return; } late = false; const k = o.axis ? o.axis(s) : "", was = kind === k && box.firstElementChild, y = was ? was.scrollTop : 0; if (kind !== k) { kind = k; seen = false; box.scrollTop = box.scrollLeft = 0; } put(box, o.draw(s.rows, s)); if (y && box.firstElementChild) box.firstElementChild.scrollTop = y;   /* 굴린 자리는 그대로 */ if (o.after) o.after(); all().forEach((el) => el.classList.toggle("on", !!s.sel && el.dataset.id.split(",").includes(s.sel.row))); if (!seen && s.rows.length) { seen = true; if (o.top) o.top(box); } }
  function send(ev, e) {
    const a = s.sel, r = T.on(s, ev); s = r.s; draw(); for (const f of r.fx) { if (f.t === "eat") { if (e) e.preventDefault(); } else if (f.t === "scrollTo") show(f.row); else if (f.t !== "open") o.fx(f, e); }
    if (a ? !s.sel || a.row !== s.sel.row : !!s.sel) o.onSel(s.sel); return r.fx;
  }
  const pick = (row) => send({ type: "pick", row, col: o.lead }), aside = (row) => { pick(row); o.fx({ t: "aside", row, col: o.lead }); }, idOf = (e) => { const b = e.target.closest("[data-id]"); return b && s.rows.includes(b.dataset.id) ? b.dataset.id : null; };
  const H = {
    click(e) { const row = idOf(e); e.stopPropagation(); box.focus({ preventScroll: true }); if (row && o.link && s.sel && s.sel.row === row) o.fx({ t: "go", row, col: o.link }, e); else if (row) aside(row); else { const to = o.add && e.target.closest("[data-add]"); send({ type: "away" }); if (to) o.add(to.dataset.add); } },
    contextmenu(e) { const row = idOf(e); if (!row) return; e.preventDefault(); pick(row); o.fx({ t: "rowMenu", row, col: o.lead, x: e.clientX, y: e.clientY }); },
    keydown(e) {
      const mod = e.ctrlKey || e.metaKey; if (mod && /^[zZyY]$/.test(e.key)) return send({ type: "key", key: e.key, ctrl: true, shift: e.shiftKey }, e); if (mod || e.altKey) return;
      if (e.key === "Escape" && s.sel) { e.preventDefault(); return send({ type: "away" }); }
      if (STEP[e.key]) { const L = all().map((x) => x.dataset.id).filter((id) => s.rows.includes(id)), i = s.sel ? L.indexOf(s.sel.row) : -1, row = L[i < 0 ? 0 : i + STEP[e.key]]; e.preventDefault(); if (row) { pick(row); show(row); } return; }
      if (s.sel && (e.key === " " || e.key === "Enter")) { e.preventDefault(); aside(s.sel.row); } else if (s.sel && e.key === "Delete") { e.preventDefault(); o.fx({ t: "rowDelete", rows: [s.sel.row] }); }
    },
  };
  Object.keys(H).forEach((k) => box.addEventListener(k, H[k])); const tool = o.tool && o.tool(box); draw();
  return { el: box, send, redraw: draw, focus: () => { if (!box.contains(document.activeElement)) box.focus({ preventScroll: true }); }, show, state: () => s, slots: () => ({}), chips: () => T.chips(s, (k) => o.cols.find((c) => c.key === k).label).filter((c) => c.k === "group"), destroy() { if (drag) drag.destroy(); if (tool) tool.destroy(); Object.keys(H).forEach((k) => box.removeEventListener(k, H[k])); } };
}
