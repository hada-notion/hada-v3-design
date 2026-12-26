// 빈 표 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 표로 그리고, DOM 일(누름 · 키 · 끌기 · 열 구분선 · 열 머리 · 굴림)을 이벤트로 넣고, 효과를 처리한다.
//   table(box, o) → { send(ev), redraw(), focus(), show(줄, 열) 그 칸이 보이게 굴림, state(), chips() 켜진 것 칩(정렬 · 필터 · 그룹화 · 숨김) }
//     box = 표가 들어갈 상자(크기는 자리 몫). o = { rows [줄 열쇠], cols [작동 층 cols + label 열 이름 · align '오른쪽' · lead 이름 열(조금 굵게)], sel, multiCol, linkGo,
//       text(줄 열쇠, 열 열쇠) → 칸에 보일 글, html(줄 열쇠, 열 열쇠) → 칸에 그릴 글(HTML — 입력기의 닫힌 모습) 또는 null(= text 그대로), keys = 키를 받을 요소(입력기가 만든 쉬는 입력 요소 — 표는 고른 칸에 놓고 키만 듣는다),
//       peer(줄 열쇠, 열 열쇠) → 그 칸에 있는 다른 직원 표시(HTML — icons/peer.js. 없으면 표시 없음), none() = 줄이 하나도 없을 때 머리 아래 한 덩이(HTML — 그릴 때마다 물음), sum(열 열쇠, [줄]) → 머리 아래에 붙는 합계 줄의 글(없으면 합계 줄 없음), add = 표 끝에 '+ 추가' 한 줄을 둘지(누름 = 효과 addRow),
//       open(req) = 입력기 여는 함수, onSel(고른 칸) = 고른 칸이 바뀔 때, keep(누른 요소) → 표 밖이어도 고름을 풀지 않을 자리인가(보조창 · 떠 있는 판), fx(효과, 브라우저 이벤트) = 자리가 받을 효과(복사 · 붙여넣기는 그 이벤트의 clipboardData 를 씀 · aside · copy · paste · clear · fill · undo · redo · notice · addRow · rowMenu · filterCol · colWidth · colOrder …) }
//     req = { row, col, how, text?, rows?, host 그 칸 상자, el 키 받는 요소, close(how: enter | tab | shift-tab | esc | blur) }
//   표는 입력기를 모른다. 값도 모른다(글은 text 로 물어 그리기만 하고, 바꾸는 일은 효과로 알린다).
// 모양 원본: tools/parts/tpl/table-grid.html(머리 줄 · 줄 · 칸) · tools/menus/parts/core/01-markup.txt(.tbx-* 모양) · tools/menus/parts/grid-lib.js(줄 높이 · 고정 열 선)
//   원본과 다르게 한 곳(대표 261222 "규칙은 공용표 규칙, 화면은 설정 표처럼"): 머리 글자 = 글자-12 · 굵기-500 · 머리 바탕 없음 · 윗선은 자리가 그음(대표 261223) · 아래 선(선-구분) · 줄마다 아래 가로선(선-구분) · 고칠 수 있는 칸에 올리면 그 칸 바탕만 바탕-종이(테두리 없음 · 못 고치는 칸은 올려도 그대로). 높이(머리 44 · 줄 45) · 머리 칸의 열 구분 세로선은 그대로
//   열 머리 메뉴 = tools/parts/tpl/table-grid.html 의 열 머리 메뉴(판 모양 = core/menu.js) — 필터 줄 · 막대 줄은 아직 없음(필터는 보기 설정 줄에서)
//   표 끝 '+ 추가' 한 줄 = table-grid.html 의 rowAddOn 줄(아이콘 16 · 옆으로 굴려도 왼쪽에 남음) — 높이 40 은 서버 저장소 docs/기준/화면/표-기준-261220.md
//   묶음 = tools/menus/parts/grid-lib.js 줄 세우기(묶은 열 맨 앞 · 묶음 첫 줄에만 값 · 묶음 사이 진한 선 · 보조창에 연 줄의 묶음만 줄마다 펼침) · core/01-markup.txt(data-gh 올리면 보임 · data-gx)
// DOM 일 원본: tools/menus/parts/grid-lib.js csPtr(끌기 4 문턱 · 끈 직후 누름 무시 · 채우기 손잡이) · colResize(두 번 누르기 450ms · 내용 맞춤 폭) · colDown(열 끌어 옮기기 미리 보기 · 가장자리 굴림) · csFocus(키 받는 입력)
import { css, esc, style } from "../core/dom.js";
import { together } from "../core/once.mjs";
import { menuCss, menuHtml } from "../core/menu.js";
import { icon } from "../icons/icon.js";
import { N } from "../values/values.js";
import * as L from "./logic.mjs";

export const tableCss = css`
.tbx{position:relative;overflow:auto;box-sizing:border-box;font-family:var(--글꼴-기본);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-9);background:var(--회색-1)}
.tb-in{position:relative;width:max-content;min-width:0;padding-right:var(--간격-틀)}   /* 오른쪽 끝까지 밀면 늘 여백이 남음(대표 261223) */
.tb-hr{display:grid;grid-template-columns:var(--w);box-sizing:border-box;height:var(--크기-44);position:sticky;top:0;z-index:var(--층-겹침);background:var(--회색-1);border-bottom:var(--선-구분)}   /* 윗선은 자리(페이지 머리)가 끝까지 긋고 바탕은 없음(대표 261223) */
.tb-hc{position:relative;box-sizing:border-box;display:flex;align-items:center;padding:0 var(--간격-묶음);font-size:var(--글자-12);font-weight:var(--굵기-500);color:var(--회색-6);white-space:nowrap;cursor:pointer;user-select:none;touch-action:none}
.tb-sum{display:grid;grid-template-columns:var(--w);box-sizing:border-box;height:var(--크기-36);position:sticky;top:var(--크기-44);z-index:var(--층-겹침);background:var(--회색-1);border-bottom:var(--선-구분);font-weight:var(--굵기-600)}
.tb-sum[hidden]{display:none}
.tb-hr:has(+.tb-sum){z-index:var(--층-겹침-위)}   /* 열 머리 메뉴가 합계 줄에 가리지 않게 */
.tb-sc{box-sizing:border-box;min-width:0;display:flex;align-items:center;padding:0 var(--간격-묶음);white-space:nowrap;overflow:hidden}
.tb-sc.right{justify-content:flex-end}
.tb-sc.pin,.tb-hc.pin{position:sticky;z-index:var(--층-고정);background:var(--회색-1)}
.tb-hc.hm{z-index:var(--층-고정-위)}
.tb-hc .mn{position:absolute;left:0;top:100%;margin-top:var(--간격-붙임)}
.tb-hc.mv{background:var(--강조-연한바탕);color:var(--회색-9);z-index:var(--층-겹침-위)}
.tb-hc::before,.tb-c::before{content:"";position:absolute;top:0;bottom:0;right:0;width:var(--선-1);background:var(--회색-2);pointer-events:none}
.tb-rs{position:absolute;top:0;right:0;width:var(--간격-9);height:100%;cursor:col-resize;touch-action:none;display:flex;justify-content:center;opacity:0;transition:opacity var(--시간-빠름)}
.tb-hc:hover .tb-rs,.tb-rs.on{opacity:1}
.tb-rs>i{width:var(--선-굵게);height:var(--크기-16);margin-top:var(--간격-칸여백);border-radius:var(--모서리-작은);background:var(--회색-3)}
.tb-rs.on>i{background:var(--강조)}
.tb-body{position:relative;isolation:isolate}
.tb-end{width:100%;height:var(--크기-40);box-sizing:border-box;display:flex;align-items:center;padding:0 var(--간격-묶음);border:0;background:var(--회색-1);color:var(--회색-6);font:inherit}
.tb-add{position:sticky;left:var(--간격-기본);height:var(--크기-32);margin:0 0 0 calc(var(--간격-기본) * -1);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;color:inherit;display:flex;align-items:center;gap:var(--간격-기본);font:inherit;cursor:pointer}   /* 글자 자리만 눌림 — 줄의 빈 곳은 아무 일 없음(대표 261223) */
.tb-add:hover{background:var(--회색-2)}
.tb-end[role="status"]{height:auto}
.tb-end[hidden]{display:none}
.shut .tb-add{display:none}
.tb-end>span{position:sticky;left:var(--간격-묶음);display:flex;align-items:center;gap:var(--간격-기본)}
.tb-gap{grid-column:span var(--w)}
.tb-row{position:absolute;left:0;display:grid;grid-template-columns:var(--w);align-items:center;box-sizing:border-box;height:calc(var(--간격-칸여백) * 2 + var(--줄-21));border-bottom:var(--선-구분);line-height:var(--크기-20);background:var(--회색-1);cursor:pointer}
.tb-c{position:relative;align-self:stretch;box-sizing:border-box;min-width:0;display:flex;align-items:center;padding:0 var(--간격-묶음)}
.tb-c{--칸-왼:var(--간격-묶음);--칸선-위:calc(var(--선-1) * -1);--칸선-아래:calc(var(--선-1) * -1);--칸선-왼:calc(var(--선-1) * -1);--칸선:var(--칸선-위) 0 var(--칸선-아래) var(--칸선-왼)}   /* 입력 중 · 틀림 테두리가 놓이는 자리 = 표의 칸 선 위(옆 칸과 한 줄). 가려지는 쪽(머리 줄 · 고정 열 바로 옆)만 칸 안쪽 */
.tb-row[data-ri="0"] .tb-c{--칸선-위:calc(var(--선-1) * 0)}
.tb-c:first-child,.tb-c.pinl+.tb-c{--칸선-왼:calc(var(--선-1) * 0)}   /* 단위 없는 0 은 calc 안에서 틀린 값이 됨 */
.tb-c.gm:not(.gn){--칸선-아래:calc(var(--선-1) * 0)}
.tb-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tb-t:has(>span){display:flex;align-items:center;gap:var(--간격-붙임)}
.tb-t>.pk-note{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}   /* 칸이 좁으면 흐린 글(학교 학년)이 먼저 줄고 이름이 남음 */
.tb-t:has(>.pk-note)>.lk{flex:0 0 auto;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.tb-hl{display:inline-block;vertical-align:top}
.tb-c.right{justify-content:flex-end}
.tb-c.lead{font-weight:var(--굵기-500);line-height:calc(var(--간격-칸여백) * 2 + var(--줄-21) - var(--선-1))}
.tb-c.pin{position:sticky;z-index:var(--층-고정);background-color:inherit}
.tb-row.gl{border-bottom-color:var(--회색-3)}
.tb-row.go{border-bottom-color:var(--회색-4)}
.tb-c.gm{margin-bottom:calc(var(--선-1) * -1);background-color:inherit}
.tb-c.gn{border-bottom:var(--선-구분)}
.tb-c.gf,.tb-c.ga,.tb-row:hover .tb-c.gx{font-weight:var(--굵기-600);color:var(--회색-8)}
.tb-c.gh>.tb-t{visibility:hidden}
.tb-row:hover .tb-c.gh>.tb-t{visibility:visible}
.tb-c.gx>.tb-t{opacity:.45}
.tb-row:hover .tb-c.gx>.tb-t{opacity:1}
.tb-c.can:hover{background-color:var(--바탕-종이)}
.tb-row.dm .tb-t{opacity:.5}
.tb-row.ls,.tb-row.ls .tb-c.can:hover{background-color:var(--강조-연한바탕)}
.tb-c.pinl,.tb-hc.pinl,.tb-sc.pinl{box-shadow:inset calc(var(--선-1) * -1) 0 0 var(--회색-2-2)}
.tb-c.sel,.tb-c.sel:hover,.tb-c.rg,.tb-c.rg:hover{background:var(--강조-연한바탕)}
.tb-c.rg.rga,.tb-c.rg.rga:hover{background:var(--회색-1)}
.tb-c.sel::before,.tb-c.rg::before{display:none}
.tb-c.r0{z-index:var(--층-겹침-위)}
.tb-c.pin.r0,.tb-c.ed{z-index:var(--층-고정-위)}
.tb-c.ed .tb-fh,[data-vw="phone"] .tb-fh{display:none}
.tb-c.ed::after{content:"";position:absolute;inset:var(--칸선);z-index:var(--층-겹침);box-shadow:inset 0 0 0 var(--선-1) var(--강조);pointer-events:none}   /* 모든 입력 테두리를 같은 방법(안쪽 그림자)으로 그림 — border · outline 은 화면 배율이 100% 가 아닐 때 굵기가 다르게 나옴 */
.tb-c.ed:has([aria-invalid="true"])::after{box-shadow:inset 0 0 0 var(--선-1) var(--빨강-7)}
.tb-c.mv{background:var(--강조-연한바탕);z-index:var(--층-겹침-위)}
.tb-tr{transition:transform var(--시간-빠름) var(--시간-곡선)}
.tb-ring{position:absolute;left:0;top:0;box-sizing:border-box;pointer-events:none}
.tbx:not(.down) .tb-hr:not(:has(.mn))~.tb-body:has([data-ri="0"] .pr){z-index:var(--층-겹침-위)}   /* 첫 줄에 있는 직원의 얼굴이 머리 줄에 가리지 않게 — 굴리면 다시 머리 줄 아래로 */
.tb-ring.many::before{content:"";position:absolute;inset:var(--칸선);box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.tb-c{cursor:default}   /* 커서 = 그 칸에서 지금 할 수 있는 일(대표 261227 "커서로 제대로 표기") — 화살표: 아무것도 안 됨 · 글 커서: 글을 적음 · 손가락: 고르기(드롭다운 · 체크 · 날짜)와 누르면 다른 곳으로 가는 것 */
.tb-c.lead,.tb-c.go,.tb-c [data-ln]{cursor:pointer}
:root[data-mode="edit"] .tb-c.can,.tb-c.can.qk{cursor:pointer}   /* 고르기 · 체크 · 날짜 = 눌러서 고름 */
:root[data-mode="edit"] .tb-c.can.tx,.tb-c.can.qk.tx{cursor:text}   /* 글을 적는 칸 */
:root[data-mode="edit"] .tb-c.via{cursor:pointer}
.tb-fh{position:absolute;right:calc(var(--간격-6) * -1);bottom:calc(var(--간격-6) * -1);width:var(--간격-12);height:var(--간격-12);box-sizing:border-box;background:var(--강조);border:var(--선-굵게) solid var(--회색-1);border-radius:var(--모서리-둥근);cursor:crosshair;pointer-events:auto}
`;
const ROW_H = N["간격-칸여백"] * 2 + N["줄-21"];   /* 줄 높이(값 이름으로 셈 — 모양 글의 줄 높이와 같은 식) */
const PAD_X = N["간격-묶음"];
const HM_ICON = { sort: "swap", filter: "filter", pin: "pin", hide: "eyeoff", group: "layers" };
const DRAG_MIN = 4, COL_MIN = 3, AGAIN_RS = 450, EDGE = 56, EDGE_STEP = 18, SETTLE = 170, HANDLE_HIT = 8;   /* 끌기 문턱 · 구분선 두 번 누르기 · 가장자리 굴림 — 부품 원본 그대로 */

export function table(box, o) {
  style(tableCss); style(menuCss);
  o = o || {};
  const meta = {}; (o.cols || []).forEach((c) => { meta[c.key] = { label: c.label == null ? c.key : c.label, align: c.align || "", lead: !!c.lead, quick: !!c.quick, via: !!c.via, typed: !!c.typed, sub: !!c.sub }; });
  let s = L.init({ rows: o.rows, cols: o.cols, sel: o.sel, multiCol: o.multiCol, linkGo: o.linkGo, leadAside: o.leadAside, rowH: ROW_H });
  let V = null, edit = null, noClick = false, cd = null, lastRs = null, raf = 0, headSig = "", noneSig = "", sumSig = "", hm = null, away = null;   /* hm = 메뉴가 열린 열 */
  const keys = o.keys || null, rowEls = new Map();
  box.classList.add("tbx");   /* 상단바(.tb)와 이름이 겹치지 않게 */
  box.innerHTML = '<div class="tb-in"><div class="tb-hr" role="row"></div>' + (o.sum ? '<div class="tb-sum" role="row"></div>' : "") + '<div class="tb-body" role="rowgroup"></div>' + (o.none ? '<div class="tb-end" role="status" hidden><span></span></div>' : "") +
    (o.add ? '<div class="tb-end"><button type="button" class="tb-add" data-add="1">' + icon("plus", 16, 2) + "<span>추가</span></button></div>" : "") + "</div>";
  const inn = box.firstChild, head = inn.firstChild, body = inn.querySelector(".tb-body"), sumEl = inn.querySelector(".tb-sum"), noneEl = inn.querySelector('.tb-end[role="status"]');
  box.setAttribute("role", "grid");

  // ── 그리기 ──
  const px = (n) => n + "px";
  const riOf = (key) => s.rows.indexOf(key);
  function cellEl(row, col) { const r = rowEls.get(row), ci = V ? V.cols.findIndex((c) => c.key === col) : -1; return r && ci >= 0 ? r.el.querySelector('[data-ci="' + ci + '"]') : null; }
  function headHtml(v) {
    return v.cols.map((c, ci) => '<div class="tb-hc' + (c.pinned ? " pin" : "") + (c.lastPinned ? " pinl" : "") + (hm === c.key ? " hm" : "") + '" role="columnheader" data-ci="' + ci + '" title="누르면 메뉴, 끌어서 열 순서 변경"><span class="tb-hl">' + esc(meta[c.key].label) + "</span>" + (hm === c.key ? headMenuHtml(c.key) : "") + '<span class="tb-rs" data-rs="' + ci + '" title="끌어서 열 너비 변경, 두 번 누르면 자동 맞춤"><i></i></span></div>').join("");
  }
  /* 열 머리 메뉴: 줄은 작동 층(headMenu)이 정함 */
  const headMenuHtml = (key) => menuHtml(meta[key].label + " 열 메뉴", L.headMenu(s, key).map((m) => Object.assign({ icon: HM_ICON[m.k] }, m)));
  function menuOff() { hm = null; if (away) { window.removeEventListener("pointerdown", away, true); away = null; } }
  function menuSet(key) {
    menuOff(); hm = key;
    if (key != null) { away = (e) => { if (!e.target.closest || !e.target.closest(".tb-hc")) menuSet(null); }; window.addEventListener("pointerdown", away, true); }   /* 메뉴 · 열 머리 밖을 누르면 닫힘 */
    draw();
  }
  function menuPick(k) {
    const col = hm, m = L.headMenu(s, col).find((x) => x.k === k); if (!m || m.off) return;
    if (k === "sort") send({ type: "sortCol", col });
    else if (k === "filter") { menuSet(null); apply([{ t: "filterCol", col }]); }   /* 필터 판은 페이지가 띄움 */
    else if (k === "pin") send({ type: "colPin", col: m.on ? null : col });
    else if (k === "hide") send({ type: "colHide", col });
    else if (k === "group") send({ type: "group", col });
  }
  function rowHtml(v, ri, key) {
    const R = v.range, cw = v.win.cols; let h = "";
    /* 열 나눠 그리기: 고정 열은 늘 그리고(왼쪽에 붙어 보임), 창 왼쪽에서 건너뛴 열은 그 열 수만큼 걸친 빈 자리 하나로 메움(--w = 건너뛴 열 수) */
    const np = cw.on ? v.cols.findIndex((c) => !c.pinned) : 0, a = Math.max(cw.a, np < 0 ? 0 : np);
    for (let ci = cw.on ? 0 : cw.a; ci < cw.b; ci++) {
      if (cw.on && ci >= np && ci < a) { if (ci === np) h += '<span class="tb-gap" style="--w:' + (a - np) + '"></span>'; continue; }
      const c = v.cols[ci], m = meta[c.key], q = L.cellAt(v, ri, ci), many = !!q.edge, first = !!R && ri === R.r0 && ci === R.c0;
      const g = q.g, gc = !g ? "" : (g.open ? (g.act ? " ga" : " gx") : (g.first ? " gf" : " gh")) + (g.line === "row" ? "" : g.line === "thin" ? " gm gn" : " gm");   /* 묶은 열 칸: 묶음 첫 줄에만 값 · 묶음 안에는 가로선 없음 · 보조창에 연 줄의 묶음은 줄마다 펼침 */
      const cls = "tb-c" + gc + (c.pinned ? " pin" : "") + (c.lastPinned ? " pinl" : "") + (m.align === "오른쪽" ? " right" : "") + (m.lead ? " lead" : "") + (m.sub ? " go" /* 딸린 목록에서 고치는 칸 = 누르면 보조창의 그 목록으로 */ : c.ro ? (m.via ? " via" : "") : " can" + (m.quick ? " qk" : "") + (m.typed ? " tx" : ""))   /* can = 고칠 수 있는 칸(작동 층의 열 값 ro) — 올림 바탕은 이 칸에만 */
        + (q.sel && !many && v.selBg ? " sel" : "") + (many ? " rg" + (q.sel ? " rga" : "") : "") + (first ? " r0" : "");
      /* 범위 테두리 · 채우기 손잡이는 범위 첫 칸에 얹은 상자 하나(그 칸과 같이 굴러가고, 고정 열이면 같이 붙음) */
      const ring = first && (many || v.handle) ? '<span class="tb-ring' + (many ? " many" : "") + '" data-ring="' + (R.r1 - R.r0) + "x" + (R.c1 - R.c0) + '">' + (v.handle ? '<span class="tb-fh" data-fh="1"></span>' : "") + "</span>" : "";
      const own = o.html ? o.html(key, c.key) : null;   /* 입력기가 그린 닫힌 모습(칩 등) — 없으면 글 */
      h += '<div class="' + cls + '" role="gridcell" data-ci="' + ci + '"><span class="tb-t">' + (own != null ? own : esc(o.text ? o.text(key, c.key) : "")) + "</span>" + ring + (o.peer ? o.peer(key, c.key) : "") + "</div>";
    }
    return h;
  }
  function fitRow(v, r) {   /* 글로 못 넘기는 자리 값(고정 열의 왼쪽 자리 · 범위 상자 크기)을 넣음 */
    r.el.querySelectorAll(".pin").forEach((c) => { c.style.left = px(v.cols[+c.dataset.ci].left || 0); });
    const g = r.el.querySelector("[data-ring]"), R = v.range;
    if (g && R) { let w = 0; for (let ci = R.c0; ci <= R.c1; ci++) w += v.cols[ci].w; g.style.width = px(w); g.style.height = px((R.r1 - R.r0 + 1) * ROW_H - 1); }
  }
  /* scroll = 굴림 · 크기만 바뀜: 이미 그린 줄은 그대로 두고 새로 보이는 줄만 만듦 */
  function draw(scroll) { together(() => paint(scroll === true)); }
  let had0 = null, shown = "";   /* 마지막에 그린 열들의 자리 — 이것이 바뀌면 굴림이어도 다시 그림 */
  function paint(scroll) {
    if (edit && riOf(edit.row) < 0) {   /* 입력 중인 줄이 사라짐: 칸을 먼저 닫고(친 글은 칸 밖을 누른 것처럼 저장 신호로 나감) 그림 — 줄을 걷는 도중에 닫히면 같은 자리를 두 번 옮기게 됨 */
      const at = document.activeElement, on = !!at && edit.host.contains(at);
      if (on) at.blur(); if (edit) close("blur"); else draw(); if (on) focus(); return;
    }
    const had = !!keys && document.activeElement === keys;
    if (hm != null && !s.order.includes(hm)) menuOff();
    const v = V = L.view(s), n = s.rows.length, G = v.group;
    inn.style.setProperty("--w", v.cols.map((c) => px(c.w)).join(" "));
    body.style.height = px(n * ROW_H); if (noneEl) { const h = n ? "" : o.none(); noneEl.hidden = !h; if (h !== noneSig) { noneSig = h; noneEl.firstChild.innerHTML = h; } }   /* 같은 글이면 그대로 — 누르는 동안 단추가 갈리지 않게 */
    /* 그릴 열 범위가 그려 둔 범위 안이면(표가 좁아짐 = 보조창이 열림) 그려 둔 범위 그대로 — 보이는 줄을 전부 다시 만들지 않게. 열 수 · 순서 · 너비가 바뀌면 새로 */
    const cw = v.win.cols, ck = v.cols.map((c) => c.key + ":" + c.w).join(); if (cw.on && had0 && had0.k === ck && cw.a >= had0.a && cw.b <= had0.b) { cw.a = had0.a; cw.b = had0.b; } had0 = cw.on ? { k: ck, a: cw.a, b: cw.b } : null;
    const span = [v.win.cols.a, v.win.cols.b].concat(v.cols.map((c) => c.left)).join(), still = scroll && span === shown; shown = span;
    const hs = still ? headSig : headHtml(v);
    if (hs !== headSig) { headSig = hs; head.innerHTML = hs; }
    head.querySelectorAll(".pin").forEach((c) => { c.style.left = px(v.cols[+c.dataset.ci].left || 0); });
    if (sumEl && !still) {
      const h = v.cols.map((c) => '<div class="tb-sc' + (c.pinned ? " pin" : "") + (c.lastPinned ? " pinl" : "") + (meta[c.key].align === "오른쪽" ? " right" : "") + '" role="gridcell">' + esc(o.sum(c.key, s.rows)) + "</div>").join("");
      sumEl.hidden = !n; if (h !== sumSig) { sumSig = h; sumEl.innerHTML = h; }
      v.cols.forEach((c, i) => { if (c.pinned) sumEl.children[i].style.left = px(c.left || 0); });
    }
    /* 보이는 줄 + 고른 칸의 줄 · 범위 첫 줄 · 입력 중인 줄(굴려서 창 밖으로 나가도 키 받는 요소와 입력칸이 살아 있게) */
    const W = v.win.rows, want = new Set();
    for (let i = W.from; i < W.to; i++) want.add(i);
    if (v.anchor) want.add(v.anchor.ri); if (v.range) want.add(v.range.r0); if (edit && riOf(edit.row) >= 0) want.add(riOf(edit.row));
    const live = new Set();
    want.forEach((ri) => {
      const key = s.rows[ri]; live.add(key);
      let r = rowEls.get(key);
      if (!r) { r = { el: document.createElement("div"), sig: "" }; r.el.className = "tb-row"; r.el.setAttribute("role", "row"); rowEls.set(key, r); body.appendChild(r.el); }
      if (still && r.sig && r.ri === ri) return;
      if (edit && edit.row === key && r.sig) { r.el.style.top = px(ri * ROW_H); r.el.dataset.ri = ri; return; }   /* 입력 중인 줄은 다시 그리지 않음(입력칸 · 조합이 끊기지 않게) — 닫힌 뒤에 그림 */
      const gl = !!G && ri < n - 1 && G.start[G.start.length - 1][ri + 1] === ri + 1;   /* 묶음 끝 줄(어느 단계든) = 아래 선을 진하게 — 바뀌지 않는 바깥 단계의 칸은 그 선을 가림 */
      const go = gl && G.start.length > 1 && G.start[0][ri + 1] === ri + 1;   /* 2단계: 바깥 묶음이 바뀌는 선은 안쪽 묶음 선보다 진하게(대표 261222) */
      const html = rowHtml(v, ri, key), ls = !!v.lines && v.lines.has(key), dm = !!v.dim && v.dim.has(key), sig = ri + "|" + gl + "|" + go + "|" + ls + "|" + dm + "|" + html;
      if (sig === r.sig) return;
      if (keys && r.el.contains(keys)) inn.appendChild(keys);
      r.sig = sig; r.ri = ri; r.el.innerHTML = html; r.el.classList.toggle("gl", gl); r.el.classList.toggle("go", go); r.el.classList.toggle("ls", ls); r.el.classList.toggle("dm", dm); r.el.setAttribute("aria-selected", String(ls)); r.el.style.top = px(ri * ROW_H); r.el.dataset.ri = ri; fitRow(v, r);
    });
    rowEls.forEach((r, key) => { if (live.has(key)) return; if (keys && r.el.contains(keys)) inn.appendChild(keys); r.el.remove(); rowEls.delete(key); });
    if (cd && cd.kind === "col") colPaint();
    placeKeys(had);
  }
  /* 키 받는 요소는 고른 칸 안에 둠(한글 첫 자모가 그 자리에서 이어지게). 고른 칸이 없으면 표 안에 둠 */
  function placeKeys(had) {
    if (!keys || edit) return;
    const to = (s.sel && cellEl(s.sel.row, s.sel.col)) || inn;
    if (keys.parentElement !== to) to.appendChild(keys);
    const t = s.sel && o.hold ? o.hold(s.sel.row, s.sel.col) : ""; if (keys.value !== t) { keys.value = t; keys.setSelectionRange(t.length, t.length); }   /* 이어 쓰는 칸 = 저장된 글을 미리 쥠 */
    if (had && document.activeElement !== keys) keys.focus({ preventScroll: true });
  }
  function focus() { if (keys && !edit && document.activeElement !== keys) keys.focus({ preventScroll: true }); }

  // ── 효과 ──
  const topH = () => head.offsetHeight + (sumEl ? sumEl.offsetHeight : 0);   /* 굴려도 위에 붙어 있는 높이 */
  function viewport() { return { type: "viewport", top: box.scrollTop, left: box.scrollLeft, h: box.clientHeight, w: box.clientWidth, hh: topH() }; }
  function scrollToCell(row, col) {
    const ri = riOf(row), v = V, ci = v.cols.findIndex((c) => c.key === col); if (ri < 0 || ci < 0) return;
    const y = L.rowScroll(ri, ROW_H, { top: box.scrollTop, h: box.clientHeight, hh: topH() }); if (y != null) box.scrollTop = y;
    const c = v.cols[ci];
    if (!c.pinned) {   /* 옆으로: 고정 열에 가리지 않게 · 오른쪽 끝에 잘리지 않게 */
      let x = 0, pw = 0; v.cols.forEach((q, i) => { if (i < ci) x += q.w; if (q.pinned) pw += q.w; });
      if (x - box.scrollLeft < pw) box.scrollLeft = x - pw; else if (x + c.w + HANDLE_HIT - box.scrollLeft > box.clientWidth) box.scrollLeft = x + c.w + HANDLE_HIT - box.clientWidth;   /* 칸 오른쪽 아래 채우기 손잡이까지 보이게 */
    }
    s = L.on(s, viewport()).s; draw();
  }
  function openCell(f) {
    scrollToCell(f.row, f.col);
    const host = cellEl(f.row, f.col); if (!host || !o.open) { send({ type: "closed", how: "esc" }); return; }
    if (keys && keys.parentElement !== host) host.appendChild(keys);
    host.classList.add("ed"); edit = { row: f.row, col: f.col, host };
    const req = { row: f.row, col: f.col, how: f.how, host, el: keys, close };
    if (f.text !== undefined) req.text = f.text; if (f.rows) req.rows = f.rows;
    o.open(req);
  }
  function close(how) {
    if (!edit) return;
    edit.host.classList.remove("ed"); edit = null;
    send({ type: "closed", how }); if (how === "blur" && out) send({ type: "away" }); out = false;
    if (how !== "blur") focus();   /* 칸 밖을 눌러 닫힌 것이면 포커스를 뺏지 않음(표 안 누름이면 그 누름이 다시 줌) */
  }
  function apply(fx, e) {
    for (const f of fx) {
      if (f.t === "eat") { if (e && e.preventDefault) e.preventDefault(); }
      else if (f.t === "scrollTo") scrollToCell(f.row, f.col);
      else if (f.t === "open") openCell(f);
      else if (o.fx) o.fx(f, e);
    }
  }
  function send(ev, e) {
    const a = s.sel, r = L.on(s, ev); s = r.s;
    if (ev.was) Object.keys(ev.was).forEach((k) => { const to = ev.was[k]; if (rowEls.has(k)) { rowEls.set(to, rowEls.get(k)); rowEls.delete(k); } if (edit && edit.row === k) edit.row = to; });   /* 줄 열쇠가 바뀜 = 그린 줄 · 입력 중인 칸은 그대로 */
    draw(); apply(r.fx, e);
    if (o.onSel && (a ? !s.sel || a.row !== s.sel.row || a.col !== s.sel.col : !!s.sel)) o.onSel(s.sel);   /* 고른 칸이 바뀜 — 자리가 따라 할 일(보조창의 같은 칸 줄 고르기) */
    return r.fx;
  }

  // ── 누름 · 끌기 ──
  function hit(el) { const c = el && el.closest ? el.closest(".tb-c") : null; if (!c || !body.contains(c)) return null; const ri = +c.parentElement.dataset.ri, ci = +c.dataset.ci, col = V.cols[ci]; return col && s.rows[ri] !== undefined ? { ri, ci, row: s.rows[ri], col: col.key } : null; }
  /* 누른 자리가 그 칸의 체크 상자 안인가(상자는 inert 라 자리로 잼 — 손가락 · 빗누름을 위해 둘레 6px 까지) */
  function onBox(h, e) { const el = e.detail && cellEl(h.row, h.col), k = el && el.querySelector(".in-k-b"); if (!k) return false; const b = k.getBoundingClientRect(); return e.clientX >= b.left - 6 && e.clientX <= b.right + 6 && e.clientY >= b.top - 6 && e.clientY <= b.bottom + 6; }
  function hitAt(x, y) { for (const el of document.elementsFromPoint(x, y)) { const h = hit(el); if (h) return h; } return null; }
  function track(mv, up) { const end = (ev) => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end); up(ev); }; window.addEventListener("pointermove", mv); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end); }
  function dragged() { noClick = true; setTimeout(() => { noClick = false; }, 0); focus(); }   /* 끈 직후의 누름(click)은 무시 */

  box.addEventListener("mousedown", (e) => { if (!edit && e.button === 0 && e.target.closest && e.target.closest(".tb-row,.tb-hr")) e.preventDefault(); });   /* 키 받는 요소의 포커스 · 글자 고르기가 누름에 풀리지 않게 */
  box.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const t = e.target, rs = t.closest(".tb-rs"), hc = t.closest(".tb-hc");
    if (t.closest(".mn")) return;
    if (rs) return colResize(e, +rs.dataset.rs);
    if (hc) return colDown(e, +hc.dataset.ci);
    if (edit || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const x = e.clientX, y = e.clientY;
    let fill = !!t.closest("[data-fh]");
    if (!fill) { const fh = body.querySelector("[data-fh]"); if (fh && fh.offsetWidth) { const b = fh.parentElement.getBoundingClientRect(); fill = x >= b.right - HANDLE_HIT && x <= b.right + HANDLE_HIT && y >= b.bottom - HANDLE_HIT && y <= b.bottom + HANDLE_HIT; } }
    const st = hitAt(x, y);
    if (!fill && !st) { send({ type: "pressOut" }); return; }
    if (!fill && e.pointerType === "touch") return;   /* 손가락으로 밀면 고르기가 아니라 굴림 */
    cd = { kind: fill ? "fill" : "sel", st, on: false, last: "" };
    if (fill) { e.preventDefault(); e.stopPropagation(); }
    track((ev) => {
      const d = cd; if (!d) return; if (!d.on && Math.hypot(ev.clientX - x, ev.clientY - y) < DRAG_MIN) return;
      const h = hitAt(ev.clientX, ev.clientY); if (!h) return;
      if (d.kind === "sel") { if (!d.on && h.ri === d.st.ri && h.ci === d.st.ci) return; d.on = true; const k = h.ri + ":" + h.ci; if (k !== d.last) { d.last = k; send({ type: "drag", from: { row: d.st.row, col: d.st.col }, to: { row: h.row, col: h.col } }); } return; }
      d.on = true; if (h.row !== d.last) { d.last = h.row; send({ type: "fillDrag", row: h.row }); }
    }, () => {
      const d = cd; cd = null; if (!d || !d.on) return;
      if (d.kind === "fill") send({ type: "fillDrop" });
      dragged();
    });
  });
  /* 줄 밖 아무 데나 누름 = 고름 풀기(대표 261223). 굴림 막대 · keep 자리는 그대로 · 입력 중이면 그 값이 저장되고 닫힌 다음에(틀린 글로 붙잡혀 있으면 안 풀림) */
  let out = false;
  const offPress = (e) => {
    const t = e.target; out = false; if (e.button !== 0 || !s.sel || !box.checkVisibility({ visibilityProperty: true }) || !t.closest || t.closest(".tb-row,.mn") || (o.keep && o.keep(t))) return;
    if (t === box) { const b = box.getBoundingClientRect(); if (e.clientX - b.left > box.clientWidth || e.clientY - b.top > box.clientHeight) return; }
    if (edit) out = true; else send({ type: "away" });
  };
  window.addEventListener("pointerdown", offPress, true);
  /* 칸을 오른쪽 누름(길게 누름) · 메뉴 키 · Shift+F10 = 그 칸을 고르고 줄 메뉴 신호. 입력 중인 칸 안은 브라우저 기본 메뉴 · 열 머리는 줄 메뉴 없음 */
  box.addEventListener("contextmenu", (e) => {
    if (edit) { if (!hit(e.target) || e.target.closest("input,textarea,[contenteditable]")) return; e.preventDefault(); return; }
    const byKey = !!keys && e.target === keys, h = byKey ? s.sel : hit(e.target); if (!h) return; e.preventDefault();
    const b = byKey && cellEl(h.row, h.col) ? cellEl(h.row, h.col).getBoundingClientRect() : null;
    send({ type: "pick", row: h.row, col: h.col }); focus();
    apply([{ t: "rowMenu", row: h.row, col: h.col, x: b ? b.left : e.clientX, y: b ? b.bottom : e.clientY }]);
  });
  box.addEventListener("click", (e) => {
    const mb = e.target.closest("[data-mn]"); if (mb) return menuPick(mb.dataset.mn);
    if (e.target.closest("[data-add]")) { if (!edit) apply([{ t: "addRow" }]); return; }
    if (noClick || edit || e.target.closest(".tb-hr")) return;
    const h = hit(e.target); if (!h) return;
    send({ type: "press", row: h.row, col: h.col, box: onBox(h, e), detail: e.detail, shift: e.shiftKey, ctrl: e.ctrlKey, meta: e.metaKey, alt: e.altKey, touch: e.pointerType === "touch", t: Date.now() }, e);
    focus();
  });

  // ── 열 너비 · 열 옮기기 ──
  /* 내용에 맞춘 폭: 그려진 그 열 칸의 글 · 열 이름 가운데 가장 긴 것(잘리지 않게) */
  function fitW(ci) { let m = 0; inn.querySelectorAll('[data-ci="' + ci + '"]').forEach((c) => { const t = c.querySelector(".tb-t,.tb-hl"); if (t && t.scrollWidth > m) m = t.scrollWidth; }); return m + PAD_X * 2 + 2; }
  function colResize(e, ci) {
    e.stopPropagation(); e.preventDefault();
    const col = V.cols[ci]; if (!col) return;
    const now = Date.now(), last = lastRs; lastRs = { key: col.key, t: now };
    if (last && last.key === col.key && now - last.t < AGAIN_RS) { lastRs = null; send({ type: "colAutoFit", col: col.key, fit: fitW(ci) }); return; }   /* 두 번 누르기 = 내용에 맞춤 */
    const x0 = e.clientX, w0 = col.w, fit = fitW(ci), grip = () => head.querySelector('[data-rs="' + ci + '"]');
    if (grip()) grip().classList.add("on");
    track((ev) => { send({ type: "colResize", col: col.key, w: w0 + ev.clientX - x0, fit, drag: now }); if (grip()) grip().classList.add("on"); }, () => { if (grip()) grip().classList.remove("on"); });
  }
  function colPaint() {   /* 끄는 동안 미리 보기: 끄는 열은 손을 따라가고, 사이의 열은 한 칸씩 비켜 섬 */
    const d = cd;
    inn.querySelectorAll("[data-ci]").forEach((c) => {
      const k = +c.dataset.ci; let tx = 0;
      if (d.moved) { if (k === d.a) tx = d.dx; else if (d.b > d.a && k > d.a && k <= d.b) tx = -d.W[d.a]; else if (d.b < d.a && k >= d.b && k < d.a) tx = d.W[d.a]; }
      c.style.transform = tx ? "translateX(" + px(tx) + ")" : "";
      c.classList.toggle("mv", d.moved && k === d.a); c.classList.toggle("tb-tr", d.moved && (k !== d.a || d.settle));
    });
  }
  function colClear() { inn.querySelectorAll("[data-ci]").forEach((c) => { c.style.transform = ""; c.classList.remove("mv", "tb-tr"); }); }
  function colDown(e, a) {
    e.preventDefault();
    const col = V.cols[a]; if (!col) return;
    const W = V.cols.map((c) => c.w), pre = []; let acc = 0; W.forEach((w) => { pre.push(acc); acc += w; });
    const total = acc, x0 = e.clientX, sc0 = box.scrollLeft, np = V.cols.filter((c) => c.pinned).length, fixed = !col.movable, lo = np && !fixed ? pre[np] - pre[a] : -pre[a];   /* 고정 열은 끌어 옮기지 않음 · 다른 열도 고정 구역 안으로 못 들어감 */
    const d = cd = { kind: "col", a, b: a, dx: 0, W, moved: false, settle: false };
    let lastX = x0, alive = true;
    const calc = () => { const dx = Math.max(lo, Math.min(total - pre[a] - W[a], lastX - x0 + box.scrollLeft - sc0)), mid = pre[a] + dx + W[a] / 2; let b = W.length - 1; for (let k = 0; k < W.length; k++) if (mid < pre[k] + W[k]) { b = k; break; } d.dx = dx; d.b = b; colPaint(); };
    const tick = () => { if (!alive) return; const r = box.getBoundingClientRect(); let q = 0; if (lastX < r.left + EDGE) q = -Math.ceil(EDGE_STEP * Math.min(1, (r.left + EDGE - lastX) / EDGE)); else if (lastX > r.right - EDGE) q = Math.ceil(EDGE_STEP * Math.min(1, (lastX - (r.right - EDGE)) / EDGE)); if (q && d.moved) { const b0 = box.scrollLeft; box.scrollLeft = b0 + q; if (box.scrollLeft !== b0) calc(); } requestAnimationFrame(tick); };   /* 가장자리에 닿으면 표를 옆으로 굴림 */
    requestAnimationFrame(tick);
    track((ev) => { lastX = ev.clientX; if (!fixed && Math.abs(lastX - x0) > COL_MIN) d.moved = true; if (d.moved) calc(); }, () => {
      alive = false;
      if (!d.moved) { cd = null; menuSet(hm === col.key ? null : col.key); return; }   /* 끌지 않고 누름 = 열 머리 메뉴 여닫기 */
      const left = d.b > a ? pre[d.b] + W[d.b] - W[a] : pre[d.b]; d.dx = d.b === a ? 0 : left - pre[a]; d.settle = true; colPaint();   /* 놓으면 제자리로 미끄러진 뒤 순서를 바꿈 */
      setTimeout(() => { cd = null; colClear(); send({ type: "colMove", col: col.key, to: d.b }); }, SETTLE);
    });
  }

  // ── 키 · 굴림 ──
  if (keys) {
    keys.addEventListener("keydown", (e) => { if (edit) return; send({ type: "key", key: e.key, ctrl: e.ctrlKey, meta: e.metaKey, shift: e.shiftKey, alt: e.altKey, composing: e.isComposing || e.keyCode === 229 }, e); });
    keys.addEventListener("compositionstart", (e) => { if (!edit) send({ type: "compose" }, e); });   /* 고른 칸에서 한글을 치기 시작 = 같은 요소가 그대로 입력칸이 됨 */
    keys.addEventListener("input", () => { if (edit) return; const t = keys.value; keys.value = ""; if (t) send({ type: "key", key: t.slice(-1) }); });   /* 키 없이 들어온 글자(화면 자판) */
  }
  ["copy", "paste"].forEach((type) => box.addEventListener(type, (e) => { if (!edit) send({ type }, e); }));   /* 입력 중이면 그 입력창 몫 */
  const onView = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; s = L.on(s, viewport()).s; draw(true); }); };
  box.addEventListener("scroll", () => { box.classList.toggle("down", box.scrollTop > 0); onView(); }, { passive: true });
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onView) : null; if (ro) ro.observe(box);

  s = L.on(s, viewport()).s; draw(); s = L.on(s, viewport()).s; draw(true);   /* 크기부터 재고 그림 — 모든 줄을 한 번 그렸다 걷지 않게 */
  return { el: box, send, redraw: draw, focus, show: scrollToCell, state: () => s, chips: () => L.chips(s, (k) => meta[k].label),
    destroy() { window.removeEventListener("pointerdown", offPress, true); if (ro) ro.disconnect(); box.removeEventListener("scroll", onView); menuOff(); } };
}
