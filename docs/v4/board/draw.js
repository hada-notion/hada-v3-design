// 줄 보기 — 그리기 층. 목록 · 카드 · 갤러리 · 피드 네 보기를 이 부품 하나가 그린다(보기마다 다른 것은 줄 하나의 모양뿐). 표(table/draw.js)와 같은 이음새라 페이지는 어느 쪽인지 몰라도 된다.
//   board(box, o) → { send(ev), redraw(), focus(), show(줄), state(), chips(), destroy() } — 상태(정렬 · 필터 · 묶음 · 자리 · 고른 줄)는 표의 작동 층(table/logic.mjs)
//     o = { kind 보기 이름(logic.mjs KINDS), rows, cols(표에 넘기는 것과 같은 꼴 + 열 선언), noun, unit 세는 말, hint 처음 자리의 힌트(logic.mjs slotsOf),
//       links(줄, 열) → 그 칸의 이름마다 갈 자리, go(자리) 그리로 감, title(줄), badge(줄) → 이름 옆 배지(그린 글, 없으면 빈 글), icon(줄) → { icon, tone }, note(줄) → 아직 저장 안 된 까닭 글, off(줄) → 취소된 줄인가, say(줄, 열) → 보이는 글, value(줄, 열), html(줄, 열) → 표 칸과 같은 모습, opts(열) → [{ v, t, c }], cover(줄) → 표지 그림 주소,
//       set([줄], 열, 값) 값 바꾸기, open(req) 그 자리에 입력기 열기(표와 같은 req), write(놓을 자리) → { destroy } 피드 맨 위 쓰기 상자(추가할 수 있을 때만), talk(놓을 자리, 줄) → { destroy } | null 피드의 글 밑 댓글(댓글이 있는 자료만 · 저장 안 된 줄은 null), add 끝에 '+ 추가'를 둘지, none() 줄이 없을 때의 글, onSel(고른 것), fx(효과, 일) }
//   누름: 줄 어디든 한 번 = 보조창 · 뒷 칸의 단추 · 체크 = 바로 바뀜 · 칩 = 고르는 목록. 키: 방향키 = 줄 옮김 · Space · Enter = 보조창 · Delete = 지우기 물음 · Ctrl+Z · Ctrl+Y · 메뉴 키 = 줄 메뉴 · 숫자 = 뒷 칸 1 의 단추를 차례대로(0 = 비움) · Esc = 고른 줄 풀기
//   묶음 머리 = 값 · n건 + 뒷 칸 1 이 단추 · 체크면 모두 바꾸는 단추(목록 = 오른쪽 끝, 카드 = 글 바로 옆 · 갤러리는 없음)
// 규칙 · 모양 원본: 서버 저장소 docs/기준/화면/조립-넘김-목록-카드-261219.md · 보기-어긋남-261219.md 15 · 16 · 19장 · 시안/보기-시안-41판.html
//   피드의 틀(한 판 안에 선으로 이어짐)은 이전 보드 · 갤러리의 표지 아래 줄(이름 + 값)도 이전 보드(대표 261223)
import { css, esc, put, style } from "../core/dom.js?v=fabfdf4e";
import { docCss, docHtml } from "../report/doc.js?v=fabfdf4e";
import "../inputs/doc/card.js?v=fabfdf4e";
import { fromMd, isCard } from "../inputs/doc/logic.mjs?v=fabfdf4e";
/* 피드 글 아래에 작게 — 앞의 넷, 나머지는 개수 */
const CUT = 4, cardsOf = (L) => (L.length ? '<div class="bd-cd">' + L.slice(0, CUT).map((b) => "<hada-card small" + ["t", "f", "n", "u", "d", "g"].map((k) => (b[k] ? " data-" + k + '="' + esc(b[k]) + '"' : "")).join("") + "></hada-card>").join("") + (L.length > CUT ? "<span>+" + (L.length - CUT) + "</span>" : "") + "</div>" : "");
import { linkAt, linkWords } from "../core/links.js?v=fabfdf4e";
import { icon } from "../icons/icon.js?v=fabfdf4e";
import { people } from "../icons/avatar.js?v=fabfdf4e";
import { rowIcon, rowIconCss } from "../icons/rowicon.js?v=fabfdf4e";
import { toneOf } from "../inputs/pick-board/draw.js?v=fabfdf4e";
import { checkCell } from "../inputs/check/draw.js?v=fabfdf4e";
import * as T from "../table/logic.mjs?v=fabfdf4e";
import { ICON, KINDS, bar, ratioOf, sizeOf, shape, slotsOf, thin, when } from "./logic.mjs?v=fabfdf4e";

export const boardCss = css`
.bd{height:100%;overflow-y:auto;outline:none;font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9);--칸-왼:0}
.bd-in{min-height:100%;box-sizing:border-box;padding-bottom:var(--간격-틀)}
.bd .ri.pic{width:var(--크기-40);height:var(--크기-40)}
.bd .ri>svg{width:var(--크기-20);height:var(--크기-20)}
.bd-r{position:relative;display:flex;box-sizing:border-box;cursor:pointer}
.bd-r.dm{opacity:.5}
.bd-m,.bw-f{flex:1;min-width:0;display:flex;flex-direction:column;gap:var(--간격-붙임)}   /* .bw-f = 피드 쓰기 상자(write.js)의 같은 칸 */
.bd-lk{display:contents}
.bd [data-ln]{text-decoration:none}
.bd-r [data-ln]:hover{text-decoration:underline;text-underline-offset:var(--간격-2)}
.bd-t,.bd-i{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bd-tl{display:flex;align-items:center;gap:var(--간격-기본);min-width:0;font-size:var(--글자-13)}
.bd-tl>:not(.bd-t){flex:none}
.bd-t{font-size:var(--글자-15);font-weight:var(--굵기-600)}
.bd-n{margin-left:var(--간격-6);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-7)}
.bd-r.no .bd-t{text-decoration:line-through;color:var(--회색-6)}
.bd-i{color:var(--회색-6)}
.bd-i:empty{display:none}   /* 놓인 것이 없는 정보 줄은 자리도 없음 — 이름 줄이 줄 가운데에 */
.bd-i>span+span::before{content:" · "}
.bd-i .bad{color:var(--빨강-7)}
.bd-fr{font-size:var(--글자-13);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bd-fr small{display:block;font-size:var(--글자-12);color:var(--회색-6)}
.bd-bk{flex:none;display:flex;flex-direction:row-reverse;align-items:center;gap:var(--간격-묶음)}
.bd-v{position:relative;display:flex;align-items:center;gap:var(--간격-6);min-height:var(--크기-24);max-width:var(--크기-200);font-size:var(--글자-13);white-space:nowrap}
.bd-v.ed{width:var(--크기-160);height:var(--크기-32)}
.bd-v.ed>.bd-vv{visibility:hidden}
.bd-vv{min-width:0;display:flex;align-items:center;gap:var(--간격-붙임);overflow:hidden;text-overflow:ellipsis}
.bd-v[data-ed]:hover,.bd-ck[data-bk]:hover{background:var(--회색-2);border-radius:var(--모서리-4)}
.bd-ck{display:flex;align-items:center;gap:var(--간격-6);height:var(--크기-32);padding:0 var(--간격-6);font-size:var(--글자-14);font-weight:var(--굵기-400);cursor:pointer}
.bd-ck[aria-disabled]{cursor:default}
.bd-sg{display:flex;flex:none;height:var(--크기-32);box-sizing:border-box;border:var(--선-테두리);border-radius:var(--모서리-4);overflow:hidden}
.bd-sg>button{padding:0 var(--간격-칸여백);border:0;background:var(--회색-1);font-family:inherit;font-size:var(--글자-14);font-weight:var(--굵기-500);color:var(--회색-7);white-space:nowrap;cursor:pointer}
.bd-sg>button+button{border-left:var(--선-구분)}
.bd-sg>button[aria-pressed="true"]{background:var(--bg);color:var(--ink);font-weight:var(--굵기-700)}
.bd-sg>button:hover:not([aria-pressed="true"]){background:var(--바탕-종이)}
.bd-br{width:var(--크기-64);height:var(--크기-6);border-radius:var(--모서리-둥근);background:var(--회색-2);overflow:hidden}
.bd-br::before{content:"";display:block;width:var(--w);height:100%;background:var(--강조)}
.bd-v small{font-size:var(--글자-12);color:var(--회색-6)}
.bd-g{display:flex;align-items:center;gap:var(--간격-기본);padding:var(--간격-붙임) 0 var(--간격-기본);font-weight:var(--굵기-700);color:var(--회색-8)}
[role="group"]+.bd-g{margin-top:var(--간격-묶음)}
.bd-g small{font-size:var(--글자-13);font-weight:var(--굵기-400);color:var(--회색-6)}
.bd-end>span:empty{display:none}
.bd-end>span{display:block;padding:var(--간격-칸여백) var(--간격-틀) var(--간격-칸여백) 0}
.bd-new{box-sizing:border-box;border:0;background:transparent;display:flex;align-items:center;font-family:inherit;font-size:var(--글자-14);cursor:pointer}   /* 끝의 새 줄 · 새 카드 — 서버 저장소 docs/결정/화면/추가-단추-하나.md */
.bd-new:hover{background:var(--갤러리-올림)}
.shut .bd-new{display:none}
.bd-new>svg{flex:none}
.bd.list .bd-in{padding-right:var(--간격-틀)}
.bd.list .bd-new{width:100%;height:var(--크기-64);padding:0 var(--간격-기본);gap:var(--간격-칸여백);font-weight:var(--굵기-500);color:var(--회색-6)}
.bd.list .bd-r{align-items:center;gap:var(--간격-칸여백);min-height:var(--크기-64);padding:var(--간격-칸여백) var(--크기-40) var(--간격-칸여백) var(--간격-기본);border-bottom:var(--선-구분)}
.bd.list .bd-r:hover{background:var(--회색-2)}
.bd-r.on{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}   /* 고른 것의 선 = 표의 고른 칸과 같음 */
.bd.list .bd-fr{flex:none;width:var(--크기-112)}
.bd.list .bd-g{box-sizing:border-box;min-height:var(--크기-44);padding:var(--간격-붙임) var(--크기-40) var(--간격-붙임) var(--간격-기본);background:var(--바탕-종이);border-bottom:var(--선-1) solid var(--틀-고리)}
.bd.list .bd-g>.bd-sg{background:var(--회색-1)}
.bd.list .bd-g>.bd-sg,.bd.list .bd-g>.bd-ck{margin-left:auto}
.bd.t2 .bd-bk{flex-direction:column;align-items:flex-end;gap:0}
.bd.t2 .bd-br,.bd.card .bd-br{width:var(--크기-36)}
.bd-gr{display:grid;gap:var(--간격-칸여백) var(--간격-기본);grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-240)),1fr));padding:var(--간격-붙임) var(--간격-틀) 0 0}
.bd-g+.bd-gr{padding-top:0}
.bd.card .bd-r,.bd-fd:has(>:not(:empty)){border:var(--선-구분);border-radius:var(--모서리-4);background:var(--회색-1)}
.bd.card .bd-r{flex-direction:column;gap:var(--간격-칸여백);min-width:0;padding:var(--간격-칸여백)}
.bd.card .bd-r:hover{border-color:var(--회색-3)}
.bd-gr>.bd-new{min-height:var(--크기-80);justify-content:center;gap:var(--간격-기본);border:var(--선-점선);border-radius:var(--모서리-4);font-weight:var(--굵기-600);color:var(--회색-9)}
.bd.card .bd-fr{font-size:var(--글자-12);color:var(--회색-6)}
.bd-h{display:flex;align-items:center;min-width:0;gap:var(--간격-칸여백)}
.bd.card .bd-bk{flex-direction:row;justify-content:space-between;margin-top:auto;padding-top:var(--간격-기본);border-top:var(--선-구분);min-height:var(--크기-32)}
.bd.card .bd-bk>.bd-v{max-width:50%}
.bd.list.t3 .bd-fr{width:auto}
.bd.list.t3 .bd-r{padding-right:var(--간격-기본)}   /* 좁으면 시각 칸은 글만큼 · 오른쪽 여백도 줄여 이름 자리를 남김 */
.bd.list.t2 .bd-r .bd-sg{height:var(--크기-24)}
.bd.list.t2 .bd-r .bd-sg>button{font-size:var(--글자-12);padding:0 var(--간격-기본)}
.bd.card .bd-g .bd-sg{height:var(--크기-24)}
.bd.card .bd-g .bd-sg>button{font-size:var(--글자-12);padding:0 var(--간격-기본)}
/* 갤러리 폭: 가로형 160 · 200 · 280, 세로형 120 · 160 · 240(대표 261225: 세로형은 그대로, 가로형은 200) */
.bd.gal .bd-gr{grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-200)),1fr))}
.bd.gal.s .bd-gr{grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-160)),1fr))}
.bd.gal.l .bd-gr{grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-280)),1fr))}
.bd.gal.tall .bd-gr{grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-160)),1fr))}
.bd.gal.tall.s .bd-gr{grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-120)),1fr))}
.bd.gal.tall.l .bd-gr{grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-240)),1fr))}
.bd.gal .bd-r{flex-direction:column;gap:var(--간격-칸여백);min-width:0;padding:var(--간격-기본);border-radius:var(--모서리-4)}
.bd.gal .bd-r:hover{background:var(--갤러리-올림)}
.bd-cv{position:relative;box-sizing:border-box;aspect-ratio:16/9;display:flex;flex-direction:column;justify-content:flex-end;gap:var(--간격-붙임);padding:var(--간격-칸여백);border-radius:var(--모서리-4);background:var(--회색-2);box-shadow:var(--그림자-작게);overflow:hidden}
.bd-cv>.bd-t{font-size:var(--글자-16);font-weight:var(--굵기-700);line-height:1.35;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.bd-cv>.bd-i{font-size:var(--글자-12)}
.bd-pl{display:flex;flex-direction:column;gap:var(--간격-붙임);padding-top:var(--간격-붙임);border-top:var(--선-구분);font-size:var(--글자-12);line-height:1.5;color:var(--회색-6)}
.bd-pl>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bd-pl small{margin-right:var(--간격-기본);font-size:inherit}
.bd.card .bd-pl{gap:var(--간격-칸여백);padding-top:var(--간격-칸여백);font-size:var(--글자-14);color:var(--회색-9)}
.bd.card .bd-pl>span{display:flex;justify-content:space-between}
.bd.card .bd-pl small{color:var(--회색-6)}
.bd.gal.tall .bd-cv{aspect-ratio:3/4}
/* 제목 자리 = 표지 아래(대표 261226): 표지에는 배지만 · 제목과 제목 아래 줄은 표지 밑 */
.bd-ut{display:flex;flex-direction:column;gap:var(--간격-붙임);min-width:0}
.bd-ut>.bd-t{font-weight:var(--굵기-500);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bd-ut>.bd-i{font-size:var(--글자-12);color:var(--회색-6)}
.bd.gal.ut .pic>.bd-cv{background:var(--img) center/cover}
.bd.gal .pic>.bd-cv{background:var(--그늘-사진-아래),var(--img) center/cover;color:var(--회색-1)}
.bd.gal .pic>.bd-cv .bd-i{color:var(--회색-1)}
.bd-bg{position:absolute;top:var(--간격-기본);max-width:45%;height:var(--크기-20);box-sizing:border-box;padding:0 var(--간격-6);border-radius:var(--모서리-4);background:var(--회색-1);display:flex;align-items:center;font-size:var(--글자-12);color:var(--회색-9);white-space:nowrap;overflow:hidden}
.bd-bg.tl{left:var(--간격-기본)}
.bd-bg.tr{right:var(--간격-기본)}
.bd.feed .bd-in{padding:0 var(--간격-틀) var(--간격-88) 0}
.bd-fd,.bd.feed .bd-end>span{width:100%;max-width:calc(var(--크기-320) * 2);box-sizing:border-box;margin:0 auto}
.bd.feed .bd-r{flex-direction:column;gap:var(--간격-칸여백);padding:var(--간격-묶음) var(--간격-틀)}
.bd.feed .bd-r+.bd-r,.bd-fd>:not(:empty)+.bd-ls{border-top:var(--선-구분)}
.bd.feed .bd-r:hover{background:var(--편집기-올림)}
.bd.feed .bd-r.on{background:var(--피드-고름);box-shadow:none}
.bd.feed .bd-r:last-child{border-radius:0 0 var(--모서리-4) var(--모서리-4)}
.bd-fc{display:flex;gap:var(--간격-칸여백)}
.bd-fc>.ri:not(.pic){align-self:flex-start;height:var(--크기-24)}   /* 아이콘은 제목 줄 옆(대표 261225) */
.bd-tk{margin-left:calc(var(--크기-20) + var(--간격-칸여백))}
.bd.feed.t5 .bd-tk{margin-left:0}
.bd.feed .bd-t{font-size:var(--글자-16);font-weight:var(--굵기-700);line-height:1.5}
.bd-top{display:flex;align-items:center;gap:var(--간격-칸여백)}
.bd-top>.bd-t{flex:1;min-width:0}
.bd-who{flex:none;display:flex;align-items:center;gap:var(--간격-기본);color:var(--회색-6)}
.bd-meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-붙임) var(--간격-기본);font-size:var(--글자-12);line-height:1.5;color:var(--회색-5)}
.bd-meta b{font-weight:var(--굵기-500);color:var(--회색-9)}
.bd-body.doc{white-space:normal}
.bd-body.doc:has(>.rd:empty){display:none}
.bd-cd{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-기본);margin-top:var(--간격-기본);font-size:var(--글자-13);color:var(--회색-6)}
.bd-body .rd{font-size:inherit;line-height:inherit}
.bd-body .rd>*{margin:0}
.bd-body{line-height:calc(1.7em + var(--간격-붙임));color:var(--회색-8);white-space:pre-line;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.bd.feed.t3 .bd-r{padding:var(--간격-묶음)}
.bd.feed.t3 .bd-who .av-n{display:none}
.bd.feed.t5 .bd-r>.ri{display:none}
`;
const CLS = { "목록": "list", "카드": "card", "갤러리": "gal", "피드": "feed" };
const MOVE = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }, STEP = 40;   /* 한 번에 그리는 줄 수 — 끝이 가까워지면 그만큼 더(표의 40줄과 같은 값) */

export function board(box, o) {
  style(docCss); style(boardCss); style(rowIconCss);
  const K = KINDS[o.kind], C = Object.fromEntries(o.cols.map((c) => [c.key, c])), lead = (o.cols.find((c) => c.lead) || o.cols[0]).key, small = () => o.tight || o.kind === "카드" || size >= 2;
  let s = T.init({ rows: o.rows, cols: o.cols, groupMax: K.group }), size = 0, edit = null, els = new Map(), W = null, sig = "", dead = false, cap = STEP;
  const GRID = o.kind === "카드" || o.kind === "갤러리", plus = (size, w) => '<button type="button" class="bd-new" data-bk="add">' + icon("plus", size, w) + "새 " + esc(o.noun) + "</button>";
  box.className += " bd " + CLS[o.kind]; box.tabIndex = 0; box.setAttribute("role", "listbox"); box.setAttribute("aria-label", o.noun + " " + o.kind);
  box.innerHTML = '<div class="bd-in">' + (o.kind === "피드" ? '<div class="bd-fd"><div></div><div class="bd-ls"></div></div>' : "<div></div>") + '<div class="bd-end"><span role="status"></span>' + (o.add && !GRID ? plus(16, 2) : "") + "</div></div>";
  const body = o.kind === "피드" ? box.querySelector(".bd-fd>.bd-ls") : box.firstChild.firstChild, none = box.querySelector(".bd-end>span");
  if (o.write) W = o.write(body.previousElementSibling);

  // ── 줄 하나 ──
  const slots = (all) => slotsOf(o.kind, o.cols, o.hint, s.slots, all ? [] : s.group);   /* all = 묶는 동안 비운 자리까지 */
  const optsOf = (k) => (C[k].input === "고르기" ? o.opts(k) : []);
  const form = (k) => shape(C[k], optsOf(k).map((x) => x.t));
  const seg = (k, v, at) => '<span class="bd-sg" role="group" aria-label="' + esc(C[k].label) + '">' + optsOf(k).map((x) => { const t = toneOf(x.c); return '<button type="button" tabindex="-1" data-bk="' + at + '" data-c="' + esc(k) + '" data-v="' + esc(x.v) + '" aria-pressed="' + (v === x.v) + '" style="--bg:var(--' + t[0] + ");--ink:var(--" + t[1] + ')">' + esc(x.t) + "</button>"; }).join("") + "</span>";
  /* 상자는 체크 입력기의 닫힌 모습 그대로(안에 단추가 있어 겉은 span) */
  const tick = (k, on, at, ro) => '<span class="bd-ck" role="button"' + (ro ? ' aria-disabled="true"' : ' data-bk="' + at + '"') + ' data-c="' + esc(k) + '" aria-pressed="' + on + '">' + checkCell({}, on) + esc(C[k].label) + "</span>";
  /* 다른 자료의 이름 = 누르면 그 자료로(한 번) */
  /* 날짜는 요일까지(2027.01.01(금)) — 앞 칸 · 피드와 같은 글 */
  const daySay = (k, t) => { if (C[k].input !== "날짜") return t; const d = when(t); return [d.d, d.t].filter(Boolean).join(" "); };
  const lk = (k, h) => '<span class="bd-lk" data-lk="' + esc(k) + '">' + h + "</span>", linked = (row, k) => o.links(row, k).length, name = (row, k) => { const n = linked(row, k), t = daySay(k, o.say(row, k)); return n && t ? lk(k, linkWords(t, n)) : esc(t); };
  const face = (row, k) => { const h = o.html(row, k); return h && linked(row, k) ? lk(k, h) : h; };
  let top = {};   /* 막대의 기준 = 보이는 줄 가운데 가장 큰 값 */
  function back(row, k, first) {
    if (!k) return ""; const c = C[k], f = form(k), v = o.value(row, k);
    if (f === "체크") return '<span class="bd-v">' + tick(k, v === true, "tick", !!c.ro) + "</span>";
    if (f === "단추" && first && (!small() || o.kind === "목록")) return seg(k, v, "pick");   /* 좁은 목록(보조창의 딸린 목록 · 휴대폰)도 한 번에 체크 — 수업 페이지 = 학생 목록에서 출결 바로(대표 261221). 좁으면 작은 단추 */
    if (f === "막대") { const b = bar(v, c.max, top[k]); return '<span class="bd-v" title="' + esc(c.label) + '"><span class="bd-br" style="--w:' + b.w + '%"></span>' + esc(b.t) + (b.r ? "<small>" + b.r + "</small>" : "") + "</span>"; }
    const h = face(row, k), can = !c.ro && c.input === "고르기"; if (!h && !can) return "";
    return '<span class="bd-v" title="' + esc(c.label) + '"' + (can ? ' data-bk="edit" data-ed="' + esc(k) + '"' : "") + '><span class="bd-vv">' + (h || "<small>" + esc(c.label) + "</small>") + "</span></span>";
  }
  const info = (row, L) => { const bad = o.note(row); return '<span class="bd-i">' + (bad ? '<span class="bad">' + esc(bad) + "</span>" : L.map((k) => (k && o.say(row, k) !== o.title(row) /* 타이틀과 같은 말은 한 번만 */ ? (C[k].input === "체크" ? (o.value(row, k) === true ? esc(C[k].label) : "") : name(row, k)) : "")).filter(Boolean).map((h) => "<span>" + h + "</span>").join("")) + "</span>"; };
  const title = (row) => { const n = o.titleNote && o.titleNote(row), t = '<span class="bd-t">' + esc(o.title(row)) + (n ? '<span class="bd-n">' + esc(n) + "</span>" : "") + "</span>", b = o.badge && (o.kind === "카드" || !small()) ? o.badge(row) : "";   /* 좁은 목록은 오른쪽에 상태 글이 있어 한 번만 */ return b ? '<span class="bd-tl">' + t + b + "</span>" : t; }, at = (row, k) => when(o.say(row, k));
  /* 이름 + 값 줄들 — 갤러리의 표지 아래 · 카드의 숫자 줄(힌트 lines) */
  const pairs = (row, L, say) => (L.length ? '<span class="bd-pl">' + L.map((k) => "<span><small>" + esc(C[k].label) + "</small>" + say(row, k) + "</span>").join("") + "</span>" : ""), lines = (o.hint.lines || []).filter((k) => C[k]);
  const DRAW = {
    "목록": (row, P) => { const d = P.fr && P.fr !== ICON ? at(row, P.fr) : null, keep = [P.i1, P.i2, P.i3].slice(0, size >= 5 ? 0 : size >= 3 ? 1 : size >= 1 ? 2 : 3);
      return (d ? '<span class="bd-fr' + (d.now ? " now" : "") + '">' + esc(o.tight ? d.near : d.d) + (d.t ? "<small>" + esc(d.t) + "</small>" : "") + "</span>" : "") + (P.fr ? rowIcon(o.icon(row)) : "") + '<span class="bd-m">' + title(row) + info(row, keep) + '</span><span class="bd-bk">' + back(row, P.b1, true) + (size >= 4 ? "" : back(row, P.b2)) + "</span>"; },
    "카드": (row, P) => { const d = P.fr && P.fr !== ICON ? at(row, P.fr) : null, b = [back(row, P.b1, true), back(row, P.b2)];
      return (d ? '<span class="bd-fr">' + esc([d.d, d.t].filter(Boolean).join(" ") || "–") + "</span>" : "") + '<span class="bd-h">' + (P.fr ? rowIcon(o.icon(row)) : "") + '<span class="bd-m">' + title(row) + info(row, [P.i1, P.i2, P.i3]) + "</span></span>" + pairs(row, lines, face) + (P.b1 || P.b2 ? '<span class="bd-bk">' + b.map((x) => x || "<span></span>").join("") + "</span>" : ""); },
    "갤러리": (row, P) => { const under = (s.slots || {}).titleAt === "아래", tb = title(row) + (P.bt || o.note(row) ? info(row, [P.bt]) : ""); return '<span class="bd-cv">' + ["tl", "tr"].map((k) => { const h = P[k] && (C[P[k]].input === "체크" ? (o.value(row, P[k]) === true ? esc(C[P[k]].label) : "") : face(row, P[k])); return h ? '<span class="bd-bg ' + k + '">' + h + "</span>" : ""; }).join("") + (under ? "" : tb) + "</span>" + (under ? '<span class="bd-ut">' + tb + "</span>" : "") +
      pairs(row, [P.p1, P.p2, P.p3].filter(Boolean), (row, k) => (C[k].input === "체크" ? (o.value(row, k) === true ? "예" : "") : name(row, k)) || "–"); },
    "피드": (row, P) => { const H = o.hint, who = H.who && o.say(row, H.who), d = H.date && at(row, H.date), part = (k) => k && C[k] && face(row, k), X = [P.x1, P.x2].filter(Boolean), text = H.body && C[H.body] ? String(o.value(row, H.body) || "") : "", used = [H.who, H.date, H.kind, H.state];
      const meta = [part(H.kind)].concat((H.sub || []).filter((k) => C[k] && !used.includes(k)).map(part), part(H.state)).filter(Boolean), line = (L) => (L.length ? '<span class="bd-meta">' + L.map((h) => "<span>" + h + "</span>").join("") + "</span>" : "");
      return rowIcon(o.icon(row)) + '<span class="bd-m"><span class="bd-top">' + title(row) + (who ? '<span class="bd-who">' + people(who, true) + "</span>" : "") + "</span>" + line(d && d.d ? [esc([d.d, d.t].filter(Boolean).join(" "))] : []) +
        line(meta.concat(X.map((k) => esc(C[k].label) + " <b>" + (C[k].input === "체크" ? (o.value(row, k) === true ? "예" : "아니오") : name(row, k) || "–") + "</b>"))) + (o.note(row) ? info(row, []) : "") + (text ? '<div class="bd-body' + (C[H.body].doc ? ' doc">' + docHtml(fromMd(text).filter((b) => !isCard(b.t))) : '">' + esc(text)) + "</div>" + cardsOf(C[H.body].doc ? fromMd(text).filter((b) => isCard(b.t)) : []) : "") + "</span>"; },
  };
  /* 묶음 머리: 모두 바꾸기는 바로 바꿀 수 있는 뒷 칸 1 에만 */
  function headHtml(rows, P) {
    const g = s.group[0], k = P.b1, f = k && !C[k].ro && o.kind !== "갤러리" ? form(k) : "", all = (v) => rows.every((row) => o.value(row, k) === v), same = f && optsOf(k).find((x) => all(x.v));
    return '<span title="' + esc(C[g].label) + '">' + (face(rows[0], g) || esc(C[g].label + " 없음")) + "</span><small>· " + rows.length + esc(o.unit) + "</small>" + (f === "단추" ? seg(k, same ? same.v : null, "all") : f === "체크" ? tick(k, all(true), "alltick") : "");
  }

  // ── 그리기: 줄마다 바뀐 것만 다시 ──
  function draw() {
    if (dead) return; const P = slots(), G = s.group.length && s.heads && s.heads[0].length ? s.heads[0] : null, live = new Set();
    if (edit && !s.rows.includes(edit.row)) return close("blur");
    top = {}; [P.b1, P.b2].forEach((k) => { if (k && form(k) === "막대") top[k] = Math.max(0, ...s.rows.map((r) => Number(o.value(r, k)) || 0)); });
    [1, 2, 3, 4, 5].forEach((n) => box.classList.toggle("t" + n, size >= n)); if (o.kind === "갤러리") { const z = sizeOf(s.slots); box.classList.toggle("tall", ratioOf(s.slots) === "세로"); box.classList.toggle("ut", (s.slots || {}).titleAt === "아래"); box.classList.toggle("s", z === "작게"); box.classList.toggle("l", z === "크게"); }
    const parts = !G ? [s.rows] : G.map((first, i) => { const a = s.rows.indexOf(first), b = i + 1 < G.length ? s.rows.indexOf(G[i + 1]) : s.rows.length; return s.rows.slice(a, b); });
    const shapeSig = parts.length + "|" + !!G; if (shapeSig !== sig) { sig = shapeSig; els.forEach((r) => r.el.remove()); body.innerHTML = parts.map(() => (G ? '<div class="bd-g"></div>' : "") + '<div class="' + (GRID ? "bd-gr" : "bd-ls") + '" role="group"></div>').join(""); }
    let seen = 0; parts.forEach((rows, i) => {
      if (G) { const h = body.children[i * 2], t = headHtml(rows, P); h.dataset.g = i; if (h.innerHTML !== t) h.innerHTML = t; }
      const host = body.children[G ? i * 2 + 1 : i];
      rows.forEach((row, n) => {
        if (seen++ >= cap) return;   /* 보이는 만큼만 — 나머지는 끝이 가까워질 때(near) */
        live.add(row); let r = els.get(row);
        if (!r) { r = { el: document.createElement("div"), sig: "" }; r.face = r.el; if (o.kind === "피드") { r.face = document.createElement("div"); r.face.className = "bd-fc"; r.el.append(r.face); } r.el.setAttribute("role", "option"); els.set(row, r); }
        if (host.children[n] !== r.el) host.insertBefore(r.el, host.children[n] || null);
        r.el.dataset.row = row; const on = !!s.sel && s.sel.row === row, img = o.kind === "갤러리" ? o.cover(row) : "";
        r.el.className = "bd-r" + (on ? " on" : "") + (s.dim && s.dim.has(row) ? " dm" : "") + (o.off(row) ? " no" : "") + (img ? " pic" : ""); r.el.setAttribute("aria-selected", String(on)); if (img) r.el.style.setProperty("--img", 'url("' + encodeURI(img) + '")');
        if (edit && edit.row === row) return; const h = DRAW[o.kind](row, P); if (h !== r.sig) { r.sig = h; r.face.innerHTML = h; }
        if (o.talk && !r.talk) { const at = document.createElement("div"); at.className = "bd-tk"; r.el.append(at); r.talk = o.talk(at, row); if (!r.talk) at.remove(); }
      });
    });
    if (o.add && GRID) { const G1 = body.lastElementChild; if (!G1.querySelector(":scope>.bd-new")) G1.insertAdjacentHTML("beforeend", plus(24, 1.6)); }
    els.forEach((r, row) => { if (!live.has(row)) { if (r.talk) r.talk.destroy(); r.el.remove(); els.delete(row); } });
    put(none, s.rows.length ? "" : o.none()); if (cap < s.rows.length) { near.unobserve(none.parentNode); near.observe(none.parentNode); }   /* 다시 봄: 더 그려도 끝이 아직 가까우면 또 */
  }
  /* 줄을 더 그림: 끝이 가까워졌거나(near), 아직 안 그린 줄로 갈 때(reach) */
  const reach = (n) => { if (n >= cap && cap < s.rows.length) { cap = n + STEP; draw(); } };
  const near = new IntersectionObserver((L) => { if (!dead && L.some((x) => x.isIntersecting)) reach(cap); }, { root: box, rootMargin: "0px 0px 800px 0px" });

  // ── 상태 · 효과 ──
  function send(ev, e) {
    const a = s.sel, r = T.on(s, ev); s = r.s;
    if (ev.was) Object.keys(ev.was).forEach((k) => { const x = els.get(k); if (x) { els.delete(k); els.set(ev.was[k], x); } if (edit && edit.row === k) edit.row = ev.was[k]; });
    draw(); for (const f of r.fx) { if (f.t === "eat") { if (e) e.preventDefault(); } else if (f.t === "scrollTo") show(f.row); else if (f.t !== "open") o.fx(f, e); }
    if (o.onSel && (a ? !s.sel || a.row !== s.sel.row : !!s.sel)) o.onSel(s.sel); return r.fx;
  }
  const focus = () => { if (!edit && !box.contains(document.activeElement)) box.focus({ preventScroll: true }); };
  function show(row) { reach(s.rows.indexOf(row)); const r = els.get(row); if (r) r.el.scrollIntoView({ block: "nearest" }); }
  const pick = (row) => send({ type: "pick", row, col: lead }), aside = (row) => { pick(row); o.fx({ t: "aside", row, col: lead }); };
  /* 그 자리에서 고르는 목록 열기 — 표 칸과 같은 약속(req) */
  function openAt(row, col, host) { pick(row); if (edit) return; const r = els.get(row); host = r.el.querySelector('[data-ed="' + CSS.escape(col) + '"]') || host; host.classList.add("ed"); edit = { row, host }; o.open({ row, col, how: "enter", host, close }); }
  function close() { if (!edit) return; const r = els.get(edit.row); edit.host.classList.remove("ed"); edit = null; if (r) r.sig = ""; draw(); focus(); }

  /* 숫자 = 고른 줄의 단추를 놓인 차례대로(1 · 2 · 3 …, 0 = 비움) 누르고 다음 줄로 — 값의 이름이 아니라 차례(대표 261224). 숫자 키패드도 */
  function digitSet(e) {
    const n = (/^(?:Digit|Numpad)([0-9])$/.exec(e.code) || [])[1], k = slots(true).b1; if (n == null || e.shiftKey || !k || k === ICON || C[k].ro || form(k) !== "단추") return false;
    const x = n === "0" ? { v: "" } : optsOf(k)[n - 1], row = s.sel.row, next = s.rows[s.rows.indexOf(row) + 1]; e.preventDefault(); if (!x) return true;
    if (String(o.value(row, k) || "") !== x.v) o.set([row], k, x.v); if (next !== undefined) { pick(next); show(next); o.fx({ t: "follow", row: next, col: lead }); } return true;   /* 열린 보조창도 다음 줄로 */
  }
  const rowAt = (el) => { const r = el.closest && el.closest("[data-row]"); return r ? s.rows.find((k) => k === r.dataset.row) : undefined; };   /* 카드 밖(빈 자리) = 줄 없음 */
  const groupAt = (el) => { const i = +el.closest("[data-g]").dataset.g, G = s.heads[0], a = s.rows.indexOf(G[i]); return s.rows.slice(a, i + 1 < G.length ? s.rows.indexOf(G[i + 1]) : s.rows.length); };
  const ACT = {
    add: () => o.fx({ t: "addRow" }), pick: (b, row) => { pick(row); o.set([row], b.dataset.c, b.dataset.v); }, tick: (b, row) => { pick(row); o.set([row], b.dataset.c, b.getAttribute("aria-pressed") !== "true"); },
    all: (b) => o.set(groupAt(b), b.dataset.c, b.dataset.v, true), alltick: (b) => o.set(groupAt(b), b.dataset.c, b.getAttribute("aria-pressed") !== "true"), edit: (b, row) => openAt(row, b.dataset.ed, b),
  };
  const H = {
    click(e) {
      if (e.target.closest(".bw,.tk")) return; const b = e.target.closest("[data-bk]"), row = rowAt(e.target); if (edit && edit.host.contains(e.target)) return;
      const g = e.target.closest("[data-lk]"), to = g && !(b && b.dataset.bk === "edit") && row !== undefined ? o.links(row, g.dataset.lk)[Math.max(0, linkAt(e.target))] : null; if (to) return o.go(to, row);
      if (b) { if (b.dataset.bk !== "edit") box.focus({ preventScroll: true }); else focus(); return ACT[b.dataset.bk](b, row); } if (row !== undefined) { focus(); if (e.target.closest(".bd-body")) { pick(row); return o.fx({ t: "aside", row, col: o.hint.body }); } return aside(row); } if (!e.target.closest(".bd-g")) send({ type: "away" });
    },
    contextmenu(e) { const row = e.target === box && s.sel ? s.sel.row : rowAt(e.target); if (!els.has(row) || edit || e.target.closest(".tk")) return; e.preventDefault(); pick(row); const q = els.get(row).el.getBoundingClientRect(), key = e.target === box; o.fx({ t: "rowMenu", row, col: lead, x: key ? q.left : e.clientX, y: key ? q.bottom : e.clientY }); },
    keydown(e) {
      if (e.target !== box || edit || e.isComposing) return; const mod = e.ctrlKey || e.metaKey;
      if (mod && /^[zZyY]$/.test(e.key)) return send({ type: "key", key: e.key, ctrl: true, shift: e.shiftKey }, e); if (mod || e.altKey) return;
      if (e.key === "Escape" && s.sel) { e.preventDefault(); return send({ type: "away" }); }
      if (s.sel && digitSet(e)) return;
      if (MOVE[e.key] && s.rows.length) {   /* 목록 · 피드 = 위아래로 한 줄 · 카드 · 갤러리 = 놓인 자리대로 */
        const side = /Left|Right/.test(e.key); if (side && !GRID) return; e.preventDefault(); const i = s.sel ? s.rows.indexOf(s.sel.row) : -1;
        let n = i < 0 ? 0 : i + MOVE[e.key]; if (i >= 0 && GRID && !side) { const q = (k) => { reach(k); return els.get(s.rows[k]).el.getBoundingClientRect(); }, a = q(i); n = i + MOVE[e.key]; while (s.rows[n] !== undefined && (Math.abs(q(n).left - a.left) > 1 || Math.abs(q(n).top - a.top) < 1)) n += MOVE[e.key]; }
        if (s.rows[n] !== undefined) { pick(s.rows[n]); show(s.rows[n]); } return;
      }
      if (!s.sel) return; if (e.key === " " || e.key === "Enter") { e.preventDefault(); aside(s.sel.row); } else if (e.key === "Delete") { e.preventDefault(); o.fx({ t: "rowDelete", rows: [s.sel.row] }); }
    },
  };
  Object.keys(H).forEach((k) => box.addEventListener(k, H[k]));
  const ro = new ResizeObserver(() => { const n = thin(box.clientWidth); if (n !== size) { size = n; draw(); } }); size = thin(box.clientWidth); ro.observe(box); draw();
  return { el: box, send, redraw: draw, focus, show, state: () => s, slots, chips: () => T.chips(s, (k) => C[k].label).filter((c) => c.k !== "hide"), destroy() { dead = true; ro.disconnect(); near.disconnect(); if (W) W.destroy(); els.forEach((r) => { if (r.talk) r.talk.destroy(); }); Object.keys(H).forEach((k) => box.removeEventListener(k, H[k])); } };
}
