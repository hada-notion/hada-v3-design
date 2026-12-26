// 딸린 목록 — 정보 줄 사이에 끼우는 두 줄 리스트(그 줄에 딸린 것: 학적 · 보호자 · 형제 …)와 그 줄을 더하고 고치는 작은 창(view/sub-win.js). 폭은 놓인 자리를 따라간다. 어느 메뉴인지 모른다.
//   subList(host, D, { row 주인 줄, first 묶음의 첫 것인가, run(일) 일을 메뉴 표의 되돌리기 한 줄로 보냄(view/page.js runJob), notice, go(줄 열쇠) 다른 줄로(개별 페이지에서는 그 개별 페이지 · 보조창에서는 한 단계 들어감), goText 그 단추 글(없으면 선언의 label), pane 있으면 [추가]를 보조창에서 적음(view/page.js pane) }) → { editing(), destroy() }
//     D(딸린 목록 선언) = { key 이름표, title 작은 제목(없어도 됨), noun 줄 이름, cols [작은 창의 열 선언], live(주인 줄) → { m, off() } }
//     m(살아 있는 값) = { state(), load(), watch(fn) — server/side-rows.mjs · rows() [줄], line(줄) → { t 첫 줄, s 둘째 줄(빈 글이면 없음), c 오른쪽 꼬리표, on 강조색 꼬리표, state { t, c } 오른쪽 상태(점 + 글자), mark 글 앞 표지 HTML(rowicon.js linkMark) },
//                       cols(줄) 그 줄에만 쓰는 열 선언(없으면 cols 대로), go(줄) → { label, row } 작은 창 맨 아래 단추와 그것이 여는 개별 페이지의 줄 열쇠 · 다른 메뉴의 자료면 { label, to 갈 자리 } · 없으면 null(없으면 함수도 없음), now(줄) 저장되어 바뀐 지금 열쇠, value(줄, 칸), opts(줄, 칸) → 그 칸의 선택지(없으면 열 선언대로),
//                       add() → 아직 목록에 없는 새 줄, change(줄, 칸, 값, run) → 창을 닫을 일이면 true, leave(줄) 창을 닫음 → 저장 안 하고 버렸으면 그 까닭, drop(줄, run) 없으면 삭제 단추 없음, start(누른 단추, run) 있으면 [추가]가 새 줄 창 대신 이것을 부름(add 도 없으면 추가 단추 없음), tap(줄) 있으면 줄을 누를 때 작은 창 대신 부름(파일 열기), none 줄이 없을 때의 글, out { tip, run(줄, run) } 줄 끝 ×(묻지 않고 바로 빼기 — 없으면 단추 없음) }
//                       kids(줄) → [{ D 딸린 목록 선언, row 그 줄 열쇠 }] 있으면 작은 창의 칸 아래에 그 목록을 놓음
//   줄을 빨리 넘기는 동안에는 읽지 않게 잠깐 머문 뒤에 읽음
//   D 에 draw(놓을 자리, o) 가 있으면 그것이 그림(o.row 주인 줄 · o.me 내 이름 · o.notice) → { editing(), destroy() }
// 모양 원본: 서버 저장소 test/screen/aside-window.html(대표 261223 — 결정 정보-탭-학적-가족은-목록과-작은창)
import { stay } from "../core/stay.mjs";
import { READ } from "../info/modes.js";
import { stepIn } from "./sub-win.js";
import { MODE } from "../info/mode.mjs";
import { css, esc, put, style } from "../core/dom.js";
import { icon } from "../icons/icon.js";
import { pickCell } from "../inputs/pick-board/draw.js";
import { LATE, subWin } from "./sub-win.js";

export const listCss = css`
.sl-h{padding:var(--간격-칸여백) 0 var(--간격-기본);color:var(--회색-6)}
.sl-h.top{padding-top:0}
.sl-r{border-bottom:var(--선-구분);display:flex;align-items:center;gap:var(--간격-붙임)}
.sl-b{flex:1;min-width:0;min-height:var(--크기-56);margin:0;padding:0;border:0;background:transparent;font:inherit;color:inherit;text-align:left;display:flex;align-items:center;gap:var(--간격-기본);cursor:pointer;outline:none}
.sl-x{width:var(--크기-28);height:var(--크기-28);flex:none;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-5);display:flex;align-items:center;justify-content:center;cursor:pointer}
.sl-x:hover,.sl-x:focus-visible{background:var(--회색-2);color:var(--회색-9);outline:none}
.sl-r:first-child{border-top:var(--선-구분)}
.sl-r:hover,.sl-r:focus-within:has(:focus-visible){background:var(--바탕-종이);box-shadow:calc(var(--간격-기본) * -1) 0 0 var(--바탕-종이),var(--간격-기본) 0 0 var(--바탕-종이)}   /* 바탕만 양옆으로 넓힘 = 정보 줄의 고른 바탕과 같은 폭 */
.sl-r.on{background:var(--강조-연한바탕);box-shadow:calc(var(--간격-기본) * -1) 0 0 var(--강조-연한바탕),var(--간격-기본) 0 0 var(--강조-연한바탕)}
.sl-m{flex:1;min-width:0}
.sl-1,.sl-2{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sl-1{font-weight:var(--굵기-500)}
.sl-2{padding-top:var(--간격-붙임);font-size:var(--글자-12);color:var(--회색-6)}
.sl-s{flex:none;display:inline-flex}
.sl-c{flex:none;height:var(--크기-24);padding:0 var(--간격-기본);display:inline-flex;align-items:center;border-radius:var(--모서리-4);background:var(--회색-2);font-size:var(--글자-12);font-weight:var(--굵기-500)}
.sl-c.on{background:var(--강조-연한바탕);color:var(--강조)}
.sl-r.on .sl-c{background:var(--회색-1)}
.sl-no{box-sizing:border-box;width:100%;height:var(--크기-40);margin:0;padding:0;display:flex;align-items:center;gap:var(--간격-기본);color:var(--회색-6)}
.sl-add{width:fit-content;height:var(--크기-28);margin:var(--간격-6) calc(var(--간격-기본) * -1);padding:0 var(--간격-기본);display:flex;align-items:center;gap:var(--간격-붙임);border:0;border-radius:var(--모서리-4);background:none;color:var(--강조);font:inherit;font-size:var(--글자-13);font-weight:var(--굵기-500);cursor:pointer}   /* 바탕 없이 글자색만, 줄 글과 왼쪽을 맞춤(대표 261224) */
.sl-add:hover,.sl-add.on{background:var(--강조-연한바탕)}
.sl-add:focus-visible{outline:var(--선-굵게) solid var(--브랜드)}
`;
export const rowHtml = (k, x, on, out) => '<div class="sl-r' + (on ? " on" : "") + '" data-k="' + esc(k) + '"><button type="button" class="sl-b">' + (x.mark || "") + '<span class="sl-m"><span class="sl-1">' + esc(x.t) + "</span>" + (x.s ? '<span class="sl-2">' + esc(x.s) + "</span>" : "") + "</span>" + (x.state ? '<span class="sl-s">' + pickCell({ opts: [{ v: x.state.t, t: x.state.t, c: x.state.c, dot: true }] }, x.state.t) + "</span>" : "") + (x.c ? '<span class="sl-c' + (x.on ? " on" : "") + '">' + esc(x.c) + "</span>" : "") + "</button>" + (out ? '<button type="button" class="sl-x" aria-label="' + esc(x.t + " " + out.tip) + '" title="' + esc(out.tip) + '">' + icon("x", 14, 2) + "</button>" : "") + "</div>";

/* 보기만 하는 목록(D.lock = 까닭): 추가 · 삭제 · 빼기 없음, 줄을 열면 값만 */
const sealed = (m, D) => Object.assign({}, m, { add: null, start: null, drop: null, out: null, change: () => false, cols: (k) => ((m.cols && m.cols(k)) || D.cols).map((c) => (c.ro ? c : Object.assign({}, c, { ro: D.lock, edit: null }))) });
export function subList(host, D, o) {
  if (D.draw) return D.draw(host, o);   /* 목록이 아닌 부품(댓글)은 스스로 그림 */
  style(listCss);
  const live = D.live(o.row), m = D.lock ? sealed(live.m, D) : live.m; let win = null, dead = false;   /* win = { k 줄, fresh 새 줄로 열었나, w 작은 창 } */
  host.innerHTML = (D.title ? '<div class="sl-h' + (o.first ? " top" : "") + '">' + esc(D.title) + "</div>" : "") + '<div data-part="' + esc(D.key) + ' 리스트"></div>';
  const box = host.lastElementChild, seat = () => [...box.children].find((b) => win && b.dataset.k === win.k) || box.lastElementChild;
  function draw() {
    if (dead) return;
    if (m.state() !== "ok") { put(box, '<div class="sl-no" role="status">' + (m.state() === "no" ? "읽지 못했습니다" : "") + "</div>"); return; }
    if (win && !win.w) win = null;   /* 보조창을 여는 중에 그만둠 */
    if (win) win.k = m.now(win.k);
    const R = m.rows(), k = win && win.k;
    put(box, (!R.length && m.none && !(m.add || m.start) /* 추가할 수 있는 빈 목록 = 안내 글 없이 추가 단추만(대표 261226) */ ? '<div class="sl-no">' + esc(m.none) + "</div>" : "") + R.map((r) => rowHtml(r, m.line(r), r === k, m.out)).join("") + (m.add || m.start ? '<button type="button" class="sl-add' + (win && !R.includes(k) ? " on" : "") + '">' + icon("plus", 14, 2) + "추가</button>" : ""));
    if (!win) return;
    if (!win.fresh && !R.includes(k)) return win.w.close();   /* 되돌리기 · 다른 곳에서 지움 */
    win.w.refresh(); win.w.at(seat());
  }
  /* 이어 적는 목록(m.next — 학생별 점수): Enter = 다음 줄의 같은 칸. 끝 줄이면 그대로 */
  function next(k, c) { const R = m.rows(), to = R[R.indexOf(k) + 1]; if (to === undefined || dead) return; if (win) win.w.close(); open(to, c); }
  /* 이미 있는 줄의 창 = 읽기 모드로 열림: 적힌 칸만 보이고 눌러도 안 고쳐짐 · 머리의 「편집」을 누르면 고치는 창으로 다시 열림(대표 261227 "삭제 옆에 편집 버튼") */
  /* 보조창 안의 [추가] = 가운데 창 없이 한 단계 들어가 적음(대표 261227 "새로운 보조창에서 하는게 아니라 팝업으로 나와") — 개별 페이지 본문의 o.pane 과 같은 약속 */
  const stepPane = (H, go) => { let w = null; const st = stepIn(host, { title: H.title, back: () => (w ? w.close() : st.close()) }); return Promise.resolve(go({ flat: true, home: st.home, at: st.home, over: () => st.close() })).then((x) => { w = x; if (!x) st.close(); }); };
  function open(k, start, ed) {
    const fresh = k == null, look = !fresh && !ed, filled = (c) => { const v = m.value(k, c.key); return !(v == null || v === "" || v === false); }, goes = !fresh && m.go && m.go(k), me = (win = { k: fresh ? m.add() : k, fresh, w: null });
    const W = { twice: fresh ? null : () => jump(me.k) /* 가운데 창이 뒤를 가려도 줄을 두 번 누른 것은 그대로 */, start, enter: m.next && !fresh ? (c) => setTimeout(() => { if (win === me) next(me.k, c); }, 0) : null, notice: o.notice, title: D.noun + (fresh ? " 추가" : ""), value: (c) => m.value(me.k, c), rows: (m.cols && m.cols(me.k) || D.cols).filter((c) => fresh || (look || c.ro ? filled(c) : true) /* 못 고치는 빈 칸은 편집 모드에서도 숨김 */).map((c) => Object.assign({}, c, m.opts(me.k, c.key) ? { opts: () => m.opts(me.k, c.key) } : {}, look || c.ro ? { ro: c.ro || READ, hush: true, edit: null } : {})),
      edit: look && !D.lock && (m.cols && m.cols(me.k) || D.cols).some((c) => !c.ro) ? () => { const at = me.k; me.w.close(); setTimeout(() => { if (!dead && m.rows().includes(at)) open(at, start, true); }, 0); } : null,
      save: (c, v) => { if (m.change(me.k, c, v, o.run)) setTimeout(me.w.close, 0); else if (!dead) setTimeout(() => { if (win === me) me.w.refresh(); }, 0); },
      side: { title: D.noun, note: "지금 적힌 것", plain: true /* 상자 · 회색 바탕 없이(대표 261227) */, draw(at) { const l = Object.assign(document.createElement("div"), { className: box.className, inert: true }), re = () => { const R = m.rows(); put(l, R.length ? R.map((r) => rowHtml(r, m.line(r), r === me.k, m.out)).join("") : m.none ? '<div class="sl-no">' + esc(m.none) + "</div>" : ""); }; at.append(l); re(); return { refresh: re }; } },   /* 오른쪽 = 더하는 목록의 지금 모습(대표 261226) */
      link: goes ? { label: goes.to ? goes.label : o.goText || goes.label, run: () => o.go(goes.to || goes.row) } : null,
      subs: !fresh && m.kids ? m.kids(me.k).map((K) => ({ key: K.D.key, draw: (h, x) => subList(h, K.D, { row: K.row, first: x.first, run: o.run, notice: o.notice, go: o.go, goText: o.goText }) })) : [],   /* 그 줄에 딸린 목록(묶음 › 학생마다) */
      drop: !fresh && m.drop ? () => m.drop(me.k, o.run, o.notice) : null,
      over() { const why = m.leave(me.k); if (win === me) win = null; if (why) o.notice(why); const back = host.contains(document.activeElement) || document.activeElement === document.body; if (dead) return; draw(); const at = [...box.children].find((b) => b.dataset.k === me.k); if (back) (at ? at.firstElementChild : box.querySelector("button") || document.body).focus({ preventScroll: true }); } };
    /* 열 자리: 보조창 안 = 한 단계 들어감 · 개별 페이지 본문 = 보조창을 열어 그 안에(o.pane) · 둘 다 없으면 가운데 창 */
    const title = W.title, stepped = (from, done) => { const st = stepIn(from, { title: W.title, go: W.link && W.link.run, back: () => me.w.close(), edit: W.edit, drop: W.drop && (() => { W.drop(); me.w.close(); }) }), over = W.over; return subWin(st.home, Object.assign(W, { flat: true, step: true, over() { st.close(); if (done) done(); over(); } })); };
    if (host.closest(".as-body")) me.w = stepped(host);
    else if (o.pane) return void o.pane({ title }, (b) => { if (dead || win !== me) return null; W.title = "";   /* 제목은 보조창 머리에 */ me.w = stepped(b.home, b.over); draw(); return me.w; });
    else me.w = subWin(host, W);
    draw();
  }
  /* 두 번 누름 = 작은 창의 [페이지 열기]와 같은 곳(대표 261224) */
  function jump(k) { const g = m.go && m.rows().includes(k) && m.go(k); if (!g) return false; if (win) win.w.close(); o.go(g.to || g.row); return true; }
  let was = null;   /* 누르기 시작할 때 열려 있던 줄: 같은 줄을 다시 누르면 닫히기만 함 */
  box.addEventListener("pointerdown", () => { was = win && (win.fresh && !m.rows().includes(win.k) ? "" : win.k); });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const r = b.closest(".sl-r"), k = r ? r.dataset.k : null; if (b.matches(".sl-x")) return m.out.run(k, o.run); const same = was === (k == null ? "" : k), wait = was != null; was = null;
    if (k == null ? m.start : m.tap) return k == null ? ((had) => m.start(b, o.run, o.notice, o.pane || (host.closest(".as-body") ? stepPane : undefined), () => setTimeout(() => { if (dead || win) return; const N = m.rows().filter((r) => !had.has(r)); if (N.length !== 1) return; if (!(m.go && !MODE.on() && jump(N[0]))) open(N[0]); }, LATE + 200)))(new Set(m.rows())) /* 추가를 끝내면 방금 생긴 줄 안으로 — 학생 여럿에게 적어도 목록에 생긴 줄은 하나(대표 261227) */ : m.tap(k, o.notice);
    if ((e.detail > 1 || m.direct || !MODE.on()) && k != null && jump(k)) return;   /* 읽기 모드 = 제 메뉴가 있는 자료는 한 번에 그 자료의 보조창으로(시간표 블록처럼 탭째 — 대표 261227) · 편집 모드 = 이 목록의 칸을 고치는 단계 */   /* 고칠 것이 없는 줄(m.direct)은 한 번에 그 자료로 */
    if (same) return;
    if (wait) setTimeout(() => { if (!dead && !win) open(k); }, LATE + 10); else open(k);   /* 앞 창이 저장하고 닫힌 뒤에 */
  });
  const off = m.watch(draw); draw(); const rest = stay(() => m.load());
  return { editing: () => !!win && win.w.editing(), destroy() { rest(); dead = true; if (win) win.w.close(); off(); live.off(); } };
}
