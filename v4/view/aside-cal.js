// 보조창의 정보 옆 탭 — 본문 자리에 얹는 것 둘. 둘 다 { back() 안에서 한 단계 물러났으면 true, adds() 여기서 추가해 되돌릴 수 있는 것들, pull() 다시 읽음, day() 보던 날, hist(), undo(k), save(), editing(), left(), destroy() } 를 돌려줌. 어느 메뉴인지 모른다.
//   asidePart(body, D, o) = 딸린 목록 · 칸 격자 하나(view/sub-list.js 의 선언 D · o 그대로)
//   asidePage(body, open, hk) = 개별 페이지의 그 탭 그대로 — open(놓을 자리, hk) → 좁은 페이지(view/page.js). 보기 · 저장한 설정이 개별 페이지와 같고, 설정 · 추가 단추는 없음(기간 넘기기와 보기 바꾸기만 — 추가는 그 보기의 빈자리에서)
//     그 안에서 줄을 열면 그 줄의 보조창이 이 보조창을 통째로 덮음(돌아가기 = 탭으로)
// 규칙: 서버 저장소 docs/결정/화면/개별페이지-탭-설정.md(보조창의 탭 = 개별 페이지의 탭)
import { css, style } from "../core/dom.js";
import { docInput } from "../inputs/doc/draw.js";
import { subList } from "./sub-list.js";

const sideCss = css`
.as-body.side{padding:0;overflow:hidden}
.as-body.side>:not(.sc){display:none}
.sc{height:100%;display:flex;flex-direction:column}
.sc>.sc-i{flex:1;min-height:0;overflow-y:auto;padding:var(--간격-틀)}
.sc.doc>.sc-t{padding:var(--간격-기본) var(--간격-틀);border-bottom:var(--선-구분);font-size:var(--글자-12);color:var(--회색-6)}
.sc.doc>.sc-i{cursor:text}
.sc.pages :is(.pg,.pg-main){position:static}
.sc.pages :is(.pv,.pg){height:100%}
.sc.pages .pg-body{isolation:isolate}   /* 본문의 붙박이 줄(달력 요일 · 목록 머리)이 그 위에 덮는 안쪽 보조창 위로 비치지 않게 */
.as:has(>.as-body>.sc.pages){clip-path:inset(0 0 0 calc(var(--간격-9) * -1))}   /* 안쪽 보조창이 드나들 때 이 보조창 밖으로 나가지 않게(왼쪽 폭 조절 자리는 남김) */
.sc.pages :is(.pg-path,.pg-title,.pg-head .pt,.as-rs){display:none}   /* 그 안에서 연 보조창의 탭은 그대로 보임 */
.sc.pages .pg-head{padding:var(--간격-기본) var(--간격-칸여백);gap:0}
.sc.pages .pg-head:not(:has(.pd,.pl-b,.pl-c,.pl-find,.ps)){display:none}
.sc.pages .pg-row{margin:0;height:auto}
.sc.pages .pl{flex:1 1 100%;flex-wrap:wrap;justify-content:flex-end}   /* 칩이 자리에 안 들어가면 다음 줄로 */
.sc.pages .pl>.pd{margin-right:auto}
.sc.pages .pl>.sg{margin-right:0}
.sc.pages .pd-t{min-width:var(--크기-120);padding:0 var(--간격-붙임)}
@container (width < 30em){.sc.pages .pd{gap:0}.sc.pages .pd-t{font-size:var(--글자-14);padding:0}.sc.pages .pd .pg-pb{width:var(--크기-28)}.sc.pages .pd .st-b{padding:0 var(--간격-기본)}.sc.pages .pl>.sg{flex:1 0 100%}.sc.pages .pl>.sg>button{flex:1}}   /* 좁은 보조창 = 보기 단추를 아랫줄에 꽉 차게 */
.sc.pages .pv-tab.list{padding-left:0}
.sc.pages .bd-in{padding-inline:var(--간격-칸여백);box-sizing:border-box}
.sc.pages .bd.gal:not(.tall) .bd-gr{grid-template-columns:repeat(2,minmax(0,1fr))}
.sc.pages .bd.gal.tall .bd-gr{grid-template-columns:repeat(auto-fill,minmax(var(--크기-130),var(--크기-160)));justify-content:start}   /* 표지 갤러리(tall — 진도 교재)는 페이지에서와 같은 크기 그대로(대표 261226) */
.sc.pages .pv-tab .cx{padding-right:0}
.sc.pages .cx-ev.cx-b{padding:0 var(--간격-붙임) 0 var(--간격-6)}
.sc.pages .as{position:absolute;inset:0;z-index:var(--층-겹침);width:auto;border-left:0}
`;
export function asidePart(body, D, o) {
  style(sideCss); const el = document.createElement("div"); el.className = "sc"; el.innerHTML = '<div class="sc-i"><div></div></div>'; body.appendChild(el); const L = [].concat(D).map((d) => subList(el.firstChild.firstChild.appendChild(document.createElement("div")), d, o));   /* 부품 여럿 = 위에서 아래로 이어 놓음 */
  return { back: () => false, spot: () => null, seat() {}, day: () => "", hist: () => null, undo() {}, save() {}, left: () => 0, editing: () => L.some((v) => v.editing && v.editing()), destroy() { L.forEach((v) => v.destroy()); el.remove(); } };
}
/* 본문 하나(공용 편집기) — 글만. 블록은 / 로 고르고 글자 꾸미기는 글자를 고르면 뜨는 막대(대표 261225). 멈추면 · 벗어나면 저장. o = { value(), save(글), ro 못 고치는 까닭, label } */
export function asideDoc(body, o) {
  style(sideCss); const el = document.createElement("div"); el.className = "sc doc"; el.innerHTML = (o.ro ? '<div class="sc-t"></div>' : "") + '<div class="sc-i"></div>'; body.appendChild(el);
  const I = docInput(el.lastChild, { v: o.value(), label: o.label, ro: o.ro, ph: o.ro ? "적은 기록이 없습니다" : "" }, (f) => { if (f.t === "save") o.save(f.v); });
  if (o.ro) el.firstChild.textContent = o.ro; else el.lastChild.addEventListener("click", (e) => { if (e.target === el.lastChild) I.el.focus(); });
  return { back: () => false, spot: () => null, seat() {}, day: () => "", hist: () => null, undo() {}, save() {}, left: () => 0, editing: () => I.view().mode === "edit", again: () => I.send({ type: "set", v: o.value() }), focus: () => I.el.focus(), destroy() { I.destroy(); el.remove(); } };
}
export function asidePage(body, open, hk) {
  style(sideCss); const el = document.createElement("div"); el.className = "sc pages"; body.appendChild(el); el.addEventListener("click", (e) => e.stopPropagation());   /* 이 안의 단추(추가 · 돌아가기 · 닫기)는 이 안의 페이지만 받음 — 바깥 페이지도 같은 이름표를 들음 */
  const { pg, off, day } = open(el, hk);
  return { back: () => pg.asideOpen() && (pg.asideBack(), true), spot: () => (pg.asideOpen() ? pg.spot() : null), seat: (p) => pg.ready(pg.tab()).then(() => pg.seat(p)), day, hist: () => pg.hist(), bar: pg.bar, barable: pg.barable, finding: (on) => pg.finding(on), adds: pg.adds, pull: pg.pull, undo: pg.back, save: pg.saveView, left: pg.left, editing: pg.editing, here: pg.here, hide() { el.remove(); }, peers: pg.peers, destroy() { off(); pg.destroy(); el.remove(); } };
}
