// 입력기 ③ 고르기 판 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 닫힌 칸(칩 · 밑줄 글)과 열린 판(찾기 칸 · 목록)으로 그리고, DOM 일을 이벤트로 넣고, 효과를 처리한다.
//   pickInput(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(position:relative). o = 작동 층 init 에 넘기는 값 그대로 + size('칸' = 표 칸에 꼭 맞춤 · 그 밖 = 줄 높이 36) · el(자리가 이미 가진 키 받는 요소 — 표 칸) · ph(빈 값 흐린 글)
//       opts 는 목록 또는 목록을 돌려주는 함수(열 때마다 다시 읽음) · edit = 옵션을 여기서 고치는 자리(값 또는 돌려주는 함수, 없으면 고르기만): { add(글) 새 값 · order([값]) · move(값, 묶음 이름, 그 묶음의 몇 번째) 묶음 머리 너머로 끌어 다른 묶음으로(없으면 묶음 안에서만 순서) · color(값, 색 이름) · name(값, 새 이름) · off(값) 사용 중지(없어도 됨) · remove(값) 아주 삭제 · check(값) 지울 수 있는지 → Promise{ ok, why }(있으면 지우기 전에 한 번 물음) — add · name · remove 는 셋이 같이 있거나 없음(서버가 정한 목록 = 색 · 순서만) }
//         모두 부르는 즉시 opts 가 바뀌고 Promise{ ok, why } 를 준다. 거절이면 opts 를 되돌려 둔 채 why
//       flat = 칸 없이 목록을 펼친 채로 놓음(옵션 화면의 값 판): 고르지 않고 · 줄을 누르면 ⋯ 판 · 닫히지 않음
//       keep = flat 인데 고르기도 함(필터 판의 속성 목록): 줄을 누르면 고르고 빼며 판은 그대로 · dots: false = ⋯ 를 두지 않음(이름 · 색이 없는 목록)
//     cb(효과) = 자리가 받을 것: save{v 글 — 여럿이면 ', ' 로 이은 글} · enter(고르고 닫힘) · cancel(Esc · 칸 누름으로 판만 닫힘) · next · prev · drop(고름 풀림) · notice · make · recent
//     send(ev) = 자리가 넣는 것: press(한 번 = 고름 · 한 번 더 = 엶) · focus · blur · open{text?} · compose · set{v}
//   pickCell(o, 값) → 닫힌 모습 글(HTML) — 표 칸이 입력기를 열지 않고 그릴 때
//   pickSay(o, 값) → 닫힌 모습의 글만
// 닫힌 모습: 상태(선택지의 dot) = 점 + 글자 · 옵션 = 색 칩(고정 10색 · 색 이름은 선택지의 c · '없음' = 글만) · 이어진 값(kind 나 표지 mark 가 있는 값 — 부르는 쪽이 하나만 줘도) = 표지 + 밑줄 글. 자리가 무엇인지 모른다.
// 모양 원본: tools/parts/tpl/pick-rows.html(줄 높이 32 · 묶음 머리 · 방향키 자리 바탕 · ✓) · tools/menus/parts/opt-lib.js optChipCss(칩 24 · 좌우 8 · 모서리 6 · 12/600) · tools/menus/parts/core/04-js.txt OPTPAL0(10색)
//   · tools/menus/parts/title-row.html 칸 목록 상자(안쪽 4 · 모서리 큰 · 팝오버 그림자 · 폭 320까지) · 찾기 칸 · 손잡이 · ✓ · ⋯ = 시안 Inputs ③(대표 261223). ⋯ 판의 색 줄 = 색 입력기와 같은 것
import { css, esc, style } from "../../core/dom.js";
import { ask } from "../../core/ask.js";
import { place } from "../../core/pop.js";
import { icon } from "../../icons/icon.js";
import { linked } from "../../icons/rowicon.js";
import { SCHOOL } from "../../icons/logos.js";
import { people } from "../../icons/avatar.js";
import { iconBoard } from "../icon-board/draw.js";
import { colorInput } from "../color/draw.js";
import { soft } from "../color/logic.mjs";
import { ownOf } from "../color/own.mjs";
import { faceCss } from "../face.js";
import * as L from "./logic.mjs";

export const pickCss = css`
.pk{border-radius:var(--모서리-4);box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-붙임);min-width:0;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);outline:none;cursor:pointer;font-size:var(--글자-14);color:var(--회색-9)}
.pk.sz-m{min-height:var(--크기-36)}
.pk.sz-cell{padding-left:var(--칸-왼,var(--간격-묶음));border-radius:0;position:absolute;left:0;top:0;width:100%;height:100%}
.pk-vals{flex:1;min-width:0;display:flex;align-items:center;gap:var(--간격-붙임);overflow:hidden}
.pk-ph{color:var(--회색-6);white-space:nowrap}
.pk-ic{flex:none;display:inline-flex;color:var(--회색-6)}
.pk-chip{display:inline-flex;align-items:center;box-sizing:border-box;flex:0 1 auto;min-width:0;height:var(--크기-24);padding:0 var(--간격-기본);border-radius:var(--모서리-4);font-size:var(--글자-12);font-weight:var(--굵기-400);line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--bg);color:var(--ink)}
.pk-chip>svg{flex:none;margin-right:var(--간격-붙임)}
.pk-link{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pk.many .pk-vals>*{cursor:pointer}
@media (hover:hover){.pk.many .pk-vals>:not(.pk-ph):hover,.pk.many .pk-vals>:hover .pk-link{text-decoration:line-through}}   /* 누르면 빠짐 */
.pk-link[data-ln]{text-decoration:underline;text-underline-offset:var(--간격-2)}
.pk.flat{display:none}
.pk-pop.flat{position:relative;width:auto;max-width:none;max-height:none;padding:0;background:transparent;box-shadow:none}
.flat>.pk-list{overflow:visible}
/* 정보 줄처럼 높이가 늘어나는 자리 · 펼친 목록: 긴 이름을 자르지 않고 줄바꿈(대표 261223). 표 칸은 줄 높이가 정해져 있어 한 줄 */
.pk.sz-m{padding-block:var(--간격-6)}
.sz-m .pk-vals{flex-wrap:wrap}
.pk.tight .av-n{position:absolute;width:var(--크기-1);height:var(--크기-1);overflow:hidden;clip-path:inset(50%)}
.pk.tight .av-p:has(+.av-p){margin-right:var(--간격-붙임)}   /* 사람이 여럿이라 한 줄에 다 안 들어가면 동그라미만(대표 261225) — 이름은 올리면 보임, 고르는 동안은 이름 */
.sz-m .pk-link,.pk-row .pk-link{white-space:normal;overflow-wrap:anywhere}
.pk-pic{position:absolute;left:100%;top:0;margin-left:var(--간격-붙임);width:var(--크기-120);height:auto;border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버);background:var(--회색-1)}
.pk-pic[hidden]{display:none}
.pk-pop{line-height:1.5;box-sizing:border-box;min-width:var(--pop-w);width:max-content;max-width:var(--크기-320);max-height:var(--크기-320);display:flex;flex-direction:column;gap:var(--간격-붙임);padding:var(--간격-붙임);background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-9);cursor:default}
.pk-find{flex:none;box-sizing:border-box;width:100%;height:var(--크기-32);margin:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);outline:none;background:var(--바탕-종이);font:inherit;color:var(--회색-9);caret-color:var(--강조)}
.pk-list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:var(--간격-붙임)}
.pk-hd{flex:none;padding:var(--간격-기본) var(--간격-칸여백) var(--간격-붙임);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-6)}
.pk-row{flex:none;display:flex;align-items:center;gap:var(--간격-기본);box-sizing:border-box;min-height:var(--크기-32);padding:var(--간격-붙임) var(--간격-기본);border-radius:var(--모서리-4);white-space:nowrap;color:var(--ink);background:var(--bg);cursor:pointer}
.pk-row.off{cursor:default}
.pk-st{display:inline-flex;align-items:center;gap:var(--간격-6);min-width:0}
.pk-dot{flex:none;width:var(--간격-기본);height:var(--간격-기본);border-radius:var(--모서리-둥근);background:var(--bg)}
.pk-note{flex:none;white-space:nowrap;color:var(--회색-7);margin-right:var(--간격-6)}
.pk-t{min-width:0;overflow:hidden;text-overflow:ellipsis}
.pk-meta{flex:none;font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
.pk-ck{flex:none;margin-left:auto;display:inline-flex;color:var(--강조)}
.pk-pop.ed{min-width:max(var(--pop-w),var(--크기-240))}
.pk-grip{flex:none;display:inline-flex;margin-left:calc(var(--간격-붙임) * -1);color:var(--회색-5);cursor:grab;touch-action:none}
.pk-more{flex:none;display:inline-flex;align-items:center;justify-content:center;width:var(--크기-24);height:var(--크기-24);margin:0 calc(var(--간격-붙임) * -1) 0 auto;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);cursor:pointer}
.pk-ck+.pk-more{margin-left:0}
.pk-more:hover,.pk-more[aria-expanded="true"]{background:var(--회색-3)}
.pk-row.mv{position:relative;z-index:var(--층-겹침);background:var(--강조-연한바탕);box-shadow:var(--그림자-작게)}
.pk-list.dg .pk-row:not(.mv){transition:transform var(--시간-빠름) var(--시간-곡선)}   /* 끄는 동안 비켜남 · 놓은 뒤 제자리로 */
.pk-list.dg .pk-grip{cursor:grabbing}
@media (prefers-reduced-motion:reduce){.pk-list.dg .pk-row:not(.mv){transition:none}}
.pk-menu{box-sizing:border-box;width:var(--크기-200);display:flex;flex-direction:column;gap:var(--간격-6);padding:var(--간격-6);border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:var(--그림자-팝오버)}
.pk-name{box-sizing:border-box;width:100%;height:var(--크기-32);margin:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);outline:none;background:var(--회색-1);box-shadow:inset 0 0 0 var(--선-1) var(--회색-3);font:inherit;color:var(--회색-9)}
.pk-del{height:var(--크기-32);margin:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:var(--회색-9);display:flex;align-items:center;gap:var(--간격-10);cursor:pointer}
.pk-del:hover{background:var(--회색-2)}
.pk-del+.in-c-grid{padding-top:var(--간격-6);border-top:var(--선-구분)}
.pk-pic{display:inline-flex}
.pk-name:focus{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.pk-none,.pk-cnt{flex:none;padding:var(--간격-기본);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
`;
/* 고정 10색 = [칩 바탕, 칩 글자, 점] 값 이름. 목록에 없는 색 이름 · 색 없는 값은 기본 */
const TONE = { "기본": ["회색-2", "회색-7", "회색-5", "회색-7"], "회색": ["칩-회색-바탕", "칩-회색-글자", "회색-5", "칩글-회색"], "갈색": ["칩-갈색-바탕", "고르기-갈색-글자", "고르기-갈색-점", "칩글-갈색"], "주황": ["칩-주황-바탕", "주황-7", "주황-5", "칩글-주황"], "노랑": ["고르기-노랑-바탕", "고르기-노랑-글자", "노랑-5", "칩글-노랑"],
  "초록": ["초록-2", "초록-6", "초록-5", "칩글-초록"], "파랑": ["파랑-1", "파랑-7-2", "파랑-5", "칩글-파랑"], "보라": ["칩-보라-바탕", "편집기-칩-글", "고르기-보라-점", "칩글-보라"], "분홍": ["칩-분홍-바탕", "고르기-분홍-글자", "고르기-분홍-점", "칩글-분홍"], "빨강": ["칩-빨강-바탕", "빨강-6", "빨강-5", "칩글-빨강"] };
/* 학원이 더한 색 = 색코드에서 낸 [바탕, 글자, 점, 칩 글자]를 그 색의 이름표로 걸어 둠 — 쓰는 쪽은 정해진 색과 똑같이 씀 */
function mine(x) {
  const S = soft(x.hex), R = document.documentElement.style; return [S.bg, S.ink, x.hex, S.calm].map((v, i) => { const name = ["own", x.id, i].join("-"); R.setProperty("--" + name, v); return name; });
}
export const toneOf = (c) => { const x = !TONE[c] && ownOf(c); return x ? mine(x) : TONE[c] || TONE["기본"]; };   /* 색 이름 → [바탕, 글자, 점, 칩 글자(가라앉은 색 — 대표 261224)] 값 이름(줄 아이콘처럼 같은 뜻 색을 쓰는 자리가 가져다 씀) */
/* 달력 블록의 [바탕, 글자, 띠]: 띠만 다른 색을 줄 수 있음(대표 261224) */
export const blockTone = (c, band) => { const t = toneOf(c); return [t[0], t[1], band ? toneOf(band)[2] : t[2]]; };
const tone = (name) => (name === "없음" ? "transparent" : "var(--" + name + ")");
const IC = 16, IC_S = 14, CK_W = 2.6, DOT_W = 3, PULL = 12, TWICE = 400;   /* 아이콘 크기 · ✓ 굵기 · 손잡이 점 굵기 · 끄는 줄이 목록 밖일 때 한 번에 굴리는 양 · 두 번 누름으로 보는 사이(ms) */
const list = (o) => (typeof o.opts === "function" ? o.opts() : o.opts) || [];
const editOf = (o) => (typeof o.edit === "function" ? o.edit() : o.edit) || null;
const plain = (Q) => Q.length > 0 && Q.every((x) => x && x.c === "없음");   /* 열 이름 · 조건처럼 옵션이 아닌 목록 */
const state = (o, v) => { const E = editOf(o), Q = list(o); return L.init(Object.assign({}, o, { v, opts: Q, edit: !!E, sys: o.sys == null ? !E && !plain(Q) : o.sys, named: !!(E && E.name), add: !!(E && E.add) })); };   /* 고칠 길(edit)이 없는 옵션 = 시스템이 정한 목록: 검색 · 손잡이 · ⋯ 는 똑같이 보이고, 쓰면 까닭을 알림(대표 261223 "다 동일하게") */
const join = (v) => (Array.isArray(v) ? v.join(", ") : v);

export const PERSON = "사람";   /* 선택지의 mark 가 이것이면 아이콘 대신 사람 동그라미 */
export const SLOGO = "학교로고:", LOGO = "로고:";   /* mark 가 이 글로 시작하면(뒤 = 아이콘 이름) 그 관이 올린 로고, 없으면 아이콘 */
/* 값 하나: 이어진 값 = 표지(mark 아이콘 이름 · c 주인 색) + 밑줄 글 · 상태(선택지의 dot) = 점 + 글자(대표 261223) · 옵션 = 색 칩(색 '없음' = 칩 없이 글 — 열 이름 · 조건처럼 옵션이 아닌 목록) */
function one(p, ln) {
  if (p.mark === PERSON) return people(p.t);
  if (p.kind || p.mark) { const name = '<span class="pk-link"' + (ln == null ? "" : ' data-ln="' + ln + '"') + ">" + esc(p.t) + "</span>"; return p.mark ? linked(p.mark.startsWith(LOGO) ? { icon: p.mark.slice(LOGO.length), tone: toneOf(p.c), logo: p.t } : p.mark.startsWith(SLOGO) ? { icon: p.mark.slice(SLOGO.length), tone: toneOf(p.c), logo: SCHOOL + p.t } : { icon: p.mark, tone: toneOf(p.c) }, name) : name; }
  if (p.c === "없음") return '<span class="pk-t">' + esc(p.t) + "</span>";
  const c = toneOf(p.c);
  if (p.dot) return '<span class="pk-st"><span class="pk-dot" style="--bg:' + tone(c[2]) + '"></span><span class="pk-t">' + esc(p.t) + "</span></span>";
  return '<span class="pk-chip" style="--bg:' + tone(c[0]) + ";--ink:" + tone(c[3]) + '">' + (p.art ? icon(p.art, IC_S, 2) : "") + esc(p.t) + "</span>";
}
const many = (picked, link, notes) => picked.map((p, i) => one(p, link ? i : null) + (notes && notes[p.t] ? '<span class="pk-note">' + esc(notes[p.t]) + "</span>" : "")).join("");   /* link = 누르면 갈 자료가 있는 열(밑줄 · 몇째 이름인지) */
/* 닫힌 모습은 고른 값만 있으면 됨 — 목록 전체를 다듬거나 고치는 길(edit)을 만들지 않음 */
/* 값 여럿을 고르기와 같은 꼴로 — 고르기가 아닌 칸(비율 색 규칙)이 같은 점 · 칩을 씀. L = [{ t, c 색 이름('없음' = 글만), dot 상태처럼 점 + 글자 }], sep = 사이 글 */
export function chips(L, sep) { style(pickCss); return L.map((p) => one(p)).join(sep ? '<span class="pk-t">' + esc(sep) + "</span>" : ""); }
export function pickCell(o, v) { style(faceCss); style(pickCss); return many(L.faces(o || {}, list(o || {}), v), o && o.link, o && o.notes); }

export const pickSay = (o, v) => L.view(state(o, v)).text;

/* 삭제 전에 한 번 물음: 쓰는 값이면 까닭만 보이고 단추가 꺼짐(옵션 화면의 사용 중지한 값도 이것) */
export const dropAsk = (E, v) => ask({ title: "「" + v + "」 값을 삭제할까요?", sub: "목록에서 완전히 없어지고 휴지통에 남지 않습니다", ok: "삭제", wait: E.check(v).then((r) => (r.ok ? { ok: true, lines: ["쓰고 있는 곳이 없습니다"] } : r)) });
export function pickInput(host, o, cb) {
  style(faceCss); style(pickCss);
  o = o || {};
  const own = !o.el, box = document.createElement("div"), el = o.el || box, say = (f) => { if (cb) cb(f); };
  let since = 0, hues = null, val = o.v == null ? "" : o.v, s = state(o, val), sel = false, dead = false, composing = false, pop = null, findEl = null, listEl = null, tail = null, menu = null, nameEl = null;
  box.setAttribute("role", "combobox"); box.setAttribute("aria-haspopup", "listbox");
  if (o.label) box.setAttribute("aria-label", o.label);
  if (own) box.tabIndex = 0;
  host.appendChild(box);

  const mode = () => (s.open ? "edit" : sel ? "sel" : "");
  /* 사람들이 한 줄을 넘는가 — 이름을 모두 놓아 보고 정함 */
  function fit() { const P = o.size === "칸" ? [] : [...box.querySelectorAll(".pk-vals>.av-p")]; box.classList.remove("tight"); const on = P.length > 1 && !s.open && P[P.length - 1].offsetTop > P[0].offsetTop; box.classList.toggle("tight", on); P.forEach((p) => { if (on) p.title = p.textContent.slice(p.firstChild.textContent.length); else p.removeAttribute("title"); }); }
  let wide = 0; const sizes = new ResizeObserver(() => { if (box.clientWidth !== wide) { wide = box.clientWidth; fit(); } });
  let PICS = new Map(), picEl = null, picAt = ""; const hidePic = () => { picAt = ""; if (picEl) picEl.hidden = true; };
  function rowHtml(r) {
    const mk = r.type === "add" || r.type === "make";
    return (r.head ? '<div class="pk-hd" role="presentation"' + (r.group ? ' data-g="' + esc(r.head) + '"' : "") + ">" + esc(r.head) + "</div>" : "")
      + '<div class="pk-row' + (r.off ? " off" : "") + '" role="option" aria-selected="' + r.on + '" data-pk="' + esc(r.key) + '" title="' + esc(r.tip) + '" style="--bg:' + tone(r.bg) + ";--ink:" + tone(r.ink) + '">'
      + (r.drag ? '<span class="pk-grip" title="끌어 순서 바꾸기">' + icon("grip", IC_S, DOT_W) + "</span>" : "")
      + (mk ? icon("plus", IC_S) + '<span class="pk-t">' + esc(r.t) + "</span>" : r.type === "all" || (r.off && !r.dot) ? '<span class="pk-t">' + esc(r.t) + "</span>" : one(r))
      + (r.meta ? '<span class="pk-meta">' + esc(r.meta) + "</span>" : "") + (r.rt ? '<span class="pk-meta">' + esc(r.rt) + "</span>" : "")
      + (r.on ? '<span class="pk-ck">' + icon("check", IC_S, CK_W) + "</span>" : "")
      + (r.more && o.dots !== false ? '<button type="button" class="pk-more" tabindex="-1" data-mo="' + esc(r.v) + '" aria-haspopup="dialog" aria-expanded="' + (s.menu === r.v) + '" aria-label="' + esc(r.t) + ' 이름 · 색 바꾸기">' + icon("more", IC) + "</button>" : "") + "</div>";
  }
  if (o.size !== "칸") sizes.observe(box);
  function paint() {
    if (dead) return;
    const v = L.view(s);
    box.className = "pk " + (o.size === "칸" ? "sz-cell" : "sz-m") + (v.open ? " on" : "") + (v.open && s.multi && !s.ro ? " many" : "") + (o.flat ? " flat" : "");
    box.setAttribute("aria-expanded", String(v.open));
    box.innerHTML = '<span class="pk-vals">' + (v.picked.length ? many(v.picked, o.link) : '<span class="pk-ph">' + esc(o.ph || "") + "</span>") + "</span>"
      + (v.open ? '<span class="pk-ic">' + icon("down", IC) + "</span>" : sel && v.icon ? '<span class="pk-ic" title="' + esc(v.iconTitle) + '">' + icon(v.icon === "계산" ? "calc" : "lock", IC) + "</span>" : "");
    if (box.isConnected) fit();
    if (!v.open) { if (pop) { pop.remove(); pop = findEl = listEl = tail = menu = nameEl = picEl = null; } return; }
    if (!pop) {
      since = performance.now(); pop = document.createElement("div"); pop.className = "pk-pop" + (o.flat ? " flat" : "");
      pop.innerHTML = '<input class="pk-find" type="text" autocomplete="off" spellcheck="false" aria-label="찾기"><div class="pk-list" role="listbox"></div><div class="pk-cnt" role="status"></div>';
      findEl = pop.firstChild; listEl = findEl.nextSibling; tail = pop.lastChild;
      if (s.multi) listEl.setAttribute("aria-multiselectable", "true");
      pop.addEventListener("mousedown", (e) => { if (e.target.tagName !== "INPUT") e.preventDefault(); });   /* 줄을 눌러도 초점이 칸 · 찾기 칸에 남게 */
      pop.addEventListener("click", (e) => { e.stopPropagation(); if (menu && menu.contains(e.target)) { const b = e.target.closest(".pk-del"); if (b && b.dataset.do === "icon") return void iconGo(b); if (b) { step({ type: b.dataset.do }); back(); } return; }
        const m = e.target.closest("[data-mo]"), r = e.target.closest("[data-pk]"); if (m || menu) menuGo(m ? m.dataset.mo : null); else if (r && o.flat && r.querySelector(".pk-more")) menuGo(r.querySelector(".pk-more").dataset.mo); else if (r && (!o.flat || o.keep || /^add|^make/.test(r.dataset.pk))) step({ type: "pick", key: r.dataset.pk }); });   /* 자리의 누름(고름 · 다시 엶)으로 번지지 않게 */
      findEl.addEventListener("input", (e) => { if (!composing && !e.isComposing) step({ type: "input", text: findEl.value }); });
      findEl.addEventListener("compositionend", () => step({ type: "input", text: findEl.value }));
      findEl.addEventListener("keydown", key); findEl.addEventListener("focusout", out);
      listEl.addEventListener("pointerdown", drag);
      /* 줄에 마우스를 올리면 그 줄의 그림(교재 표지)을 창 옆에 — 이름이 비슷한 것을 가려 고르게(대표 261227) */
      listEl.addEventListener("mouseover", (e) => { const r = e.target.closest(".pk-row"), f = r && PICS.get(r.dataset.pk); if (!f) return void hidePic(); const my = (picAt = r.dataset.pk); Promise.resolve(f()).then((url) => { if (picAt !== my || !url || !pop) return; if (!picEl) { picEl = document.createElement("img"); picEl.className = "pk-pic"; picEl.alt = ""; pop.appendChild(picEl); } picEl.src = url; picEl.hidden = false; }); });
      listEl.addEventListener("mouseleave", hidePic);
      host.appendChild(pop);
    }
    pop.classList.toggle("ed", v.edit);
    findEl.hidden = !v.find.on; findEl.placeholder = v.find.ph;
    if (document.activeElement !== findEl && findEl.value !== v.find.text) findEl.value = v.find.text;   /* 찾기 칸에서 치는 동안은 다시 쓰지 않음(한글 조합) */
    PICS = new Map(v.rows.filter((r) => r.pic).map((r) => [r.key, r.pic]));
    listEl.innerHTML = v.rows.map(rowHtml).join("") + (v.none.on ? '<div class="pk-none">' + esc(v.none.text) + "</div>" : "");
    tail.hidden = !v.count; tail.textContent = v.count;
    if (!o.flat) place(host, pop); paintMenu(v.menu);
  }
  /* ⋯ 판(모양 = 노션, 대표 261223): 이름 칸 · 삭제(고칠 수 있는 목록만) · 색 판(색 입력기 그대로 — 학원이 더한 색 · + 새 색), 목록 옆에 뜸. 이름은 Enter · 밖을 누름 = 저장, Esc = 버림 · 색은 누르는 즉시 */
  function paintMenu(m) {
    if (!m) { if (menu) { menu.remove(); menu = nameEl = null; } return; }
    const fresh = !menu || menu.dataset.v !== m.v;
    if (fresh) {
      if (menu) menu.remove();
      menu = document.createElement("div"); menu.className = "pk-menu"; menu.dataset.v = m.v; menu.setAttribute("role", "dialog"); menu.setAttribute("aria-label", m.t + " 이름 · 색");
      menu.innerHTML = (m.named ? '<input class="pk-name" type="text" autocomplete="off" spellcheck="false" aria-label="옵션 이름">' + (editOf(o).off ? '<button type="button" class="pk-del" data-do="off" tabindex="-1">' + icon("eyeoff", IC) + "사용 중지</button>" : "") + '<button type="button" class="pk-del" data-do="remove" tabindex="-1">' + icon("trash", IC) + "삭제</button>" : "") + (editOf(o).icon ? '<button type="button" class="pk-del" data-do="icon" tabindex="-1"><span class="pk-pic"></span>아이콘 바꾸기</button>' : "");
      nameEl = menu.querySelector(".pk-name"); pop.appendChild(menu);
      if (nameEl) { nameEl.value = m.t; nameEl.addEventListener("keydown", nameKey); nameEl.addEventListener("focusout", out); }
    }
    const put1 = () => place(pop, menu, [...listEl.querySelectorAll("[data-mo]")].find((b) => b.dataset.mo === m.v) || listEl, true);
    const pic = menu.querySelector(".pk-pic"); if (pic) pic.innerHTML = icon(m.art || "smile", IC); at = m;
    if (fresh && editOf(o).color) hues = colorInput(menu, { flat: true, v: m.c, grow: put1 }, (f) => { if (f.t === "save") step({ type: "color", c: f.v }); else if (f.t === "cancel") menuGo(null); });
    else if (editOf(o).color) hues.send({ type: "set", v: m.c });
    put1();
    if (fresh && nameEl) { nameEl.focus({ preventScroll: true }); nameEl.select(); }
  }
  /* 아이콘 창은 ⋯ 판 안에 두고 옆에 띄움(판이 닫히면 같이 없어짐) */
  let at = null;
  function iconGo(from) { const was = menu.querySelector(".ib"); if (was) return was.remove(); const v = at.v, B = iconBoard(menu, { v: at.icon }, (k) => send1((E) => E.icon(v, k)), () => { B.el.remove(); const b = menu && (nameEl || (findEl.hidden ? el : findEl)); if (b) b.focus({ preventScroll: true }); }); B.el.addEventListener("focusout", out); place(menu, B.el, from, true); B.focus(); }
  const back = () => { if (!menu && s.open) (findEl.hidden ? el : findEl).focus({ preventScroll: true }); };   /* ⋯ 판이 닫히면 초점은 찾기 칸으로 */
  const menuGo = (v, drop) => { const text = nameEl && !drop ? nameEl.value : null; step({ type: "menu", v, text }); back(); };
  function nameKey(e) {
    e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "Enter" || e.key === "Escape" || e.key === "Tab") { e.preventDefault(); menuGo(null, e.key === "Escape"); }
  }
  /* 손잡이를 끌어 순서 바꾸기(대표 261223 — 선 대신 움직임): 잡은 줄이 손을 따라오고 다른 줄은 비켜나 놓일 자리를 비워 둠. 놓을 때 한 번 저장하고, 줄마다 보이던 자리에서 제자리로 미끄러짐(못 바꾸는 목록 · 그만둠이면 처음 자리로) */
  const slide = (x, y) => { x.style.transform = y ? "translateY(" + y + "px)" : ""; };
  function drag(e) {
    const g = e.target.closest(".pk-grip"); if (!g || e.button) return;
    const k = g.closest(".pk-row").dataset.pk; if (menu) menuGo(null);
    const R = [...listEl.querySelectorAll(".pk-row")].filter((x) => x.querySelector(".pk-grip")), i = R.findIndex((x) => x.dataset.pk === k); if (i < 0) return;
    const me = R[i], Y = R.map((x) => x.offsetTop), H = R.map((x) => x.offsetHeight), last = R.length - 1, step1 = H[i] + (last ? Y[1] - Y[0] - H[0] : 0), at0 = (ev) => ev.clientY + listEl.scrollTop, y0 = at0(e); let at = i;
    const move = (ev) => {
      const b = listEl.getBoundingClientRect(); if (ev.clientY < b.top) listEl.scrollTop -= PULL; else if (ev.clientY > b.bottom) listEl.scrollTop += PULL;
      const d = Math.max(Y[0] - Y[i], Math.min(Y[last] + H[last] - H[i] - Y[i], at0(ev) - y0)), top = Y[i] + d, end = top + H[i];
      at = i; while (at < last && end > Y[at + 1] + H[at + 1] / 2) at++; while (at > 0 && at <= i && top < Y[at - 1] + H[at - 1] / 2) at--;
      R.forEach((x, n) => slide(x, n === i ? d : n > i && n <= at ? -step1 : n < i && n >= at ? step1 : 0));
    };
    const end = (ev) => {
      listEl.removeEventListener("pointermove", move); listEl.removeEventListener("pointerup", end); listEl.removeEventListener("pointercancel", end);
      const was = new Map(R.map((x) => [x.dataset.pk, x.getBoundingClientRect().top]));
      /* 묶음 사이로 옮길 수 있는 판(edit.move): 잡은 줄의 가운데가 놓인 묶음 = 그 위의 마지막 묶음 머리 */
      const mid = me.getBoundingClientRect(), G = (editOf(o) || {}).move ? [...listEl.querySelectorAll(".pk-hd[data-g]")] : [], hd = G.filter((h) => h.getBoundingClientRect().top <= mid.top + mid.height / 2).pop() || G[0], group = hd ? hd.dataset.g : undefined;
      if (ev.type === "pointerup" && (at !== i || (group != null && group !== (s.opts.find((x) => x.v === k.slice(2)) || {}).group))) step({ type: "move", v: k.slice(2), to: R[at].dataset.pk.slice(2), group }); else paint();
      if (!listEl) return;
      listEl.classList.remove("dg"); const N = [...listEl.querySelectorAll(".pk-row")].filter((x) => was.has(x.dataset.pk)), D = N.map((x) => was.get(x.dataset.pk) - x.getBoundingClientRect().top);
      N.forEach((x, n) => slide(x, D[n])); listEl.getBoundingClientRect(); listEl.classList.add("dg"); N.forEach((x) => slide(x, 0));
    };
    me.classList.add("mv"); listEl.classList.add("dg");
    listEl.setPointerCapture(e.pointerId); listEl.addEventListener("pointermove", move); listEl.addEventListener("pointerup", end); listEl.addEventListener("pointercancel", end);
  }
  function see(k) { const r = listEl && [...listEl.querySelectorAll("[data-pk]")].find((x) => x.dataset.pk === k); if (r) r.scrollIntoView({ block: "nearest" }); }
  /* 효과: 저장 · 알림은 자리로 넘기고, 닫힘은 까닭에 따라 한 가지로 알린다(고르고 닫힘 enter · 판만 닫음 cancel · 옆 칸 next/prev · 칸 밖 drop) */
  function run(fx, ev) {
    let shut = false, back = false, go = "";
    for (const f of fx) {
      if (f.t === "save") say({ t: "save", v: join(f.v) });
      else if (f.t === "close") shut = true;
      else if (f.t === "go") o.go(f.v);
      else if (f.t === "focus") { if (f.to === "find") { if (findEl && !composing) findEl.focus({ preventScroll: true }); } else back = true; }
      else if (f.t === "next" || f.t === "prev") go = f.t;
      else if (f.t === "see") see(f.key);
      else if (f.t === "add") send1((E) => E.add(f.text));
      else if (f.t === "reorder") send1((E) => E.order(f.order));
      else if (f.t === "shift") send1((E) => E.move(f.v, f.group, f.at));
      else if (f.t === "off") send1((E) => E.off(f.v));
      else if (f.t === "remove") { /* 초점이 판으로 돌아온 뒤에 물음 — 창이 닫히면 그 자리로 */ const E = editOf(o); Promise.resolve().then(() => !E.check || dropAsk(E, f.v)).then((y) => { if (y === true) send1((E) => E.remove(f.v)); }); }
      else if (f.t === "edit") send1((E) => (f.name ? E.name(f.v, f.name) : E.color(f.v, f.c)), f.name && f.v, f.name);
      else if (f.t === "make" && o.make && o.make.run) o.make.run(f.text);   /* 없는 이름 = 그 자리에서 더하고 고름(자리가 함) */
      else if (f.t === "notice") note(f.text);
      else say(f);
    }
    if (!shut) return;
    sel = back && !go; paint();
    if (sel && own) box.focus({ preventScroll: true });
    say({ t: go || (!back ? "drop" : (ev.type === "key" && ev.key === "Escape") || ev.type === "toggle" ? "cancel" : "enter") });
  }
  /* 옵션 고치기를 자리에 넘기고 바뀐 선택지를 다시 읽음. 거절이면 까닭을 알리고 되돌아온 선택지로 */
  function send1(go, from, to) {
    const again = (a, b) => step({ type: "opts", opts: list(o), from: a, to: b }), p = go(editOf(o)); again(from || null, to);
    p.then((r) => { if (r.ok) return; again(to || null, from); note(r.why); });
  }
  /* 까닭 알림: 판이 열려 있으면 판 맨 아래 줄(자리의 알림은 판에 가림 — 다음 동작에 사라짐), 닫혀 있으면 자리에 넘김 */
  function note(text) { if (!pop) return say({ t: "notice", text }); tail.hidden = false; tail.textContent = text; if (!o.flat) place(host, pop); }
  function step(ev) {
    if (dead) return;
    if (!s.open) s = state(o, val);   /* 열 때마다 선택지를 다시 읽음 */
    const r = L.on(s, ev); s = r.s; if (findEl && !composing && s.q === "" && ev.type !== "input") findEl.value = "";   /* 고르면 찾던 글도 비움 */
    if (o.flat && o.keep) { val = join(s.val); if (!s.open) s = L.on(state(o, val), { type: "open" }).s; paint(); return run(r.fx.filter((f) => !["close", "enter"].includes(f.t) && !(ev.type === "open" && f.t === "focus")), ev); }
    if (o.flat) { if (!s.open) s = L.on(state(o, ""), { type: "open" }).s; s = Object.assign({}, s, { val: state(o, "").val }); paint(); return run(r.fx.filter((f) => !["save", "close", "enter"].includes(f.t) && !(ev.type === "open" && f.t === "focus")), ev); }
    val = join(s.val); paint(); run(r.fx, ev);
  }
  function clear() {   /* 고른 채 지우기 = 값 비우기 */
    if (s.ro) { note(typeof s.ro === "string" ? s.ro : L.view(s).iconTitle); return; }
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
  function out() { setTimeout(() => { if (dead) return; const a = document.activeElement; if (a === el || (pop && pop.contains(a)) || (a && a.closest(".ak"))) return;   /* .ak = 삭제를 묻는 창 — 닫히면 초점이 돌아옴 */ send({ type: "blur" }); }, 0); }
  /* 키 받는 요소에 키 없이 들어온 글자(화면 자판 · 한글 조합이 끝난 글자) = 그 글자를 친 것으로 */
  const typed = () => { if (own) return; const t = el.value; el.value = ""; for (const c of t) step({ type: "key", key: c }); };
  const H = { keydown: key, focusout: out, input: (e) => { if (!composing && !e.isComposing) typed(); }, compositionstart: () => { composing = true; }, compositionend: () => { composing = false; typed(); } };
  Object.keys(H).forEach((k) => el.addEventListener(k, H[k]));
  /* 열린 칸을 다시 누름: 고른 값 위(여럿일 때) = 그 값을 뺌 · 빈 곳 = 판만 닫음. 두 번 눌러 연 것이 값을 빼지 않게 연 직후의 누름은 넘김 */
  const onBox = (e) => {
    if (!s.open) return; e.stopPropagation(); if (menu) menuGo(null);
    const vals = box.firstChild, i = s.multi && !s.ro && s.val.length ? [...vals.children].findIndex((x) => x.contains(e.target)) : -1;
    if (i < 0) step({ type: "toggle" }); else if (e.timeStamp - since > TWICE) step({ type: "drop", i });
  };
  box.addEventListener("click", onBox); box.addEventListener("mousedown", (e) => { if (s.open) e.preventDefault(); });   /* 초점은 찾기 칸에 남음 */

  function send(ev) {
    if (dead || !ev) return;
    const T = ev.type;
    if (T === "set") { val = ev.v == null ? "" : ev.v; if (!s.open) { s = state(o, val); paint(); } }
    else if (T === "focus") { if (!sel && !s.open) { sel = true; paint(); } }
    else if (T === "press") { if (s.open) return; if (!sel) { sel = true; paint(); if (own) box.focus({ preventScroll: true }); } else step({ type: "open" }); }
    else if (T === "open") step({ type: "open", text: ev.text || "" });
    else if (T === "compose") { composing = true; step({ type: "open" }); }   /* 한글 조합이 이미 시작됨: 판만 열어 두고, 조합이 끝난 글자를 찾는 글로 잇는다 */
    else if (T === "blur") { if (s.menu != null && nameEl) step({ type: "menu", text: nameEl.value }); if (s.open) step({ type: "blur" }); else if (sel) { sel = false; paint(); say({ t: "drop" }); } }
  }
  if (o.flat) step({ type: "open" }); else paint();

  return {
    el, send, value: () => val, view: () => Object.assign(L.view(s), { mode: mode() }),
    destroy() { sizes.disconnect();
      if (dead) return; dead = true;
      Object.keys(H).forEach((k) => el.removeEventListener(k, H[k]));
      if (pop) pop.remove(); box.remove();
    },
  };
}
