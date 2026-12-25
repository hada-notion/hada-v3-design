// 교차표 — 줄(Y) × 열(X) 칸을 그리는 마스터 하나. 값을 받아 글만 돌려준다(어느 메뉴인지 모른다). 출석부 · 과목 지도가 같이 쓴다.
//   crossHtml({ name, corner 왼쪽 위 글, say 위의 한 줄, ys [{ k, t, s 작은 글, face 이름 대신 놓을 글(표지 + 이름) }], xs [{ k, t, s, hue 요일 색 }], cell(y, x) → 칸 글, wide 넓은 칸(두 줄 글), full 카드를 쌓는 칸(폭을 고르게 다 씀), live 칸을 고르고 고치는 표(칸마다 data-c="줄,열", 머리마다 data-ax · data-k, 오늘 열 띠, mine(y, x) 칸에 더 붙일 이름) · low 좁은 날짜 칸, ys 의 group = 묶음 머리 줄(접힘 = fold), ends [{ k, t, face 이름 위 표지, at(y) → 글, all 끝 줄의 글 }] 끝 열, foot [{ t, at(x) → 글 }] 끝 줄, more { x · y 더하기 단추 글 } 있으면 머리를 누를 수 있음(data-ax · data-k)과 끝에 더하기 단추(data-more) }) → 글
//   틀 하나: 모든 교차표는 둘레선이 있는 틀(.cr-f) 안에 같은 얼굴(live — 머리 44 · 첫 열 그림자 · 끝 선 없음)로. 종류는 칸 크기만 다름 — low 한 글자(기록형: 줄 = 사람 · 열 = 날짜) · 처음 값 칩 · wide 카드(지도형: 줄 · 열 = 고치는 축 · 칸 = 연결 한 건). frame: true = 틀째로 돌려줌 · framed(글) = 틀만
//   mark(글, [바탕, 글자], 도움말) → 좁은 칸의 한 글자 · card(줄 열쇠, 제목, 작은 글) → 넓은 칸의 두 줄 · blank(열쇠, 글) → 채울 수 있는 빈 칸(data-put)
// 규칙: 서버 저장소 docs/기준/화면/조립/레이아웃-확정-261215.md 3-1(합계 = 끝 열 · 끝 줄, 날짜 열은 좁게 · 옵션은 첫 글자 + 색) · docs/결정/화면/커리큘럼-지도-배치.md(칸 폭 고정 · 왼쪽 정렬)
import { css, esc } from "../core/dom.js?v=5a13299d";
import { icon } from "../icons/icon.js?v=5a13299d";
export const crossCss = css`
.cr{border-collapse:separate;border-spacing:0;font-size:var(--글자-13);color:var(--회색-9)}
.cr th,.cr td{box-sizing:border-box;height:var(--크기-40);padding:0;border-bottom:var(--선-구분);border-right:var(--선-구분);background:var(--회색-1);text-align:center;font-weight:var(--굵기-400);white-space:nowrap}
.cr thead th,.cr thead .n{position:sticky;top:0;z-index:var(--층-고정);background:var(--회색-1);color:var(--회색-6);font-size:var(--글자-12)}
.cr tr>th:first-child{position:sticky;left:0;z-index:var(--층-고정);min-width:var(--크기-160);padding:0 var(--간격-묶음);text-align:left}
.cr thead tr>th:first-child{z-index:calc(var(--층-고정) + 1)}
.cr tbody th{font-weight:var(--굵기-500)}
.cr small{display:block;font-size:var(--글자-11);color:var(--회색-6)}
.cr .x{min-width:var(--크기-28)}
.cr .sun,.cr .sun small{color:var(--빨강-6)}
.cr .sat,.cr .sat small{color:var(--파랑-7)}
.cr .now,.cr .now small{color:var(--강조);font-weight:var(--굵기-700)}
.cr .n{min-width:var(--크기-44);padding:0 var(--간격-기본);background:var(--바탕-종이)}
.cr-m{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:var(--크기-20);height:var(--크기-20);padding:0 var(--간격-2);white-space:nowrap;margin:var(--간격-1);border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);font-size:var(--글자-12);font-weight:var(--굵기-500)}
.cr.full{width:100%;font-size:var(--글자-14)}
.cr.full .x{width:calc(100% / var(--n));min-width:var(--크기-120);padding:var(--간격-기본);white-space:normal}
.cr.full tbody .x:empty::after{content:"—";color:var(--회색-5)}
.cr.full thead th{height:var(--크기-44);font-size:var(--글자-12)}
.cr.full thead .x{font-size:var(--글자-14);font-weight:var(--굵기-700);color:var(--회색-8)}
.cr.full thead .x small{width:fit-content;margin:0 auto;padding:0 var(--간격-붙임);border-radius:var(--모서리-4);font-size:var(--글자-12);font-weight:var(--굵기-400);line-height:var(--크기-24);color:var(--회색-6)}
.cr.full thead .now{color:var(--회색-9)}
.cr.full thead .now small{background:var(--강조);color:var(--강조-위글자)}
.cr.full thead .sun{color:var(--빨강-6)}
.cr.full thead .sat{color:var(--파랑-7)}
.cr.full tbody th{padding:var(--간격-칸여백);vertical-align:top;font-weight:var(--굵기-600);white-space:normal}
.cr.full tbody th small{font-size:var(--글자-12);font-weight:var(--굵기-400)}
.cr.full .n{background:var(--회색-1);font-weight:var(--굵기-600);color:var(--회색-7)}
.cr.live{font-variant-numeric:tabular-nums}
.cr.live tr>:last-child{border-right:0}
.cr.live tbody tr:last-child>*{border-bottom:0}
.cr.live tr>th:first-child{box-shadow:var(--선-1) 0 0 var(--회색-3)}   /* 옆으로 굴려도 첫 열의 경계가 보이게 */
.cr.live .x{min-width:var(--크기-96);padding:0 var(--간격-기본)}
.cr.live tbody .x{position:relative}
.xp .cr.live tbody .x{cursor:cell}
.cr.live.low .x{width:var(--크기-32);min-width:var(--크기-32);padding:0}
.cr.live thead th{height:var(--크기-44);background:var(--회색-1)}
.xp .cr.live thead th,.xp .cr.live tbody th{cursor:pointer}
.cr.live thead .x{font-size:var(--글자-13);font-weight:var(--굵기-600);color:var(--회색-9)}
.cr.live thead .x small{font-weight:var(--굵기-400)}
.cr.live thead .now,.cr.live thead .now small{color:var(--강조)}
.cr.live thead .now{background:var(--강조-연한바탕)}
.cr.live tbody .now{background:color-mix(in srgb,var(--강조-연한바탕) 40%,var(--회색-1));color:inherit;font-weight:inherit}
.cr.live .at{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.cr.live .off>*{opacity:.5}
.cr.live tbody .n{min-width:0;padding:0 var(--간격-2)}
.cr.live thead .n{min-width:var(--크기-52)}
.cr.live .n small{margin-top:var(--간격-2)}
.cr.live tbody :is(.sum,.g) :is(th,td){background:var(--바탕-종이);font-weight:var(--굵기-600);cursor:default}
.cr.live.wide .x{width:var(--크기-200);min-width:var(--크기-200);max-width:var(--크기-200);padding:var(--간격-붙임);text-align:left}
.cr.live.wide thead .x{padding:0 var(--간격-칸여백)}
.cr.live.wide tbody th{vertical-align:middle}
.cr.live.wide .cr-c{min-height:var(--크기-44)}   /* 빈 칸도 교재 든 칸과 같은 높이 */
.cr-f{align-self:flex-start;box-sizing:border-box;max-width:100%;min-height:0;overflow:auto;border:var(--선-구분)}   /* 둘레선은 굴리는 틀에 — 표가 좁으면 표만큼만 */
.cr-b .cr-f{width:fit-content;max-width:none;overflow:visible}   /* 여러 부는 본문이 굴림(머리가 본문 위에 붙음) */
.cr.live tbody .g th{cursor:pointer}
.cr.live tbody .g th small{display:inline;margin-left:var(--간격-붙임);font-size:var(--글자-12);font-weight:var(--굵기-400)}
.cr.live tbody .g th svg{vertical-align:middle;margin-right:var(--간격-붙임)}
.cr.live .cr-m:not(.w),.cr-k .cr-m{min-width:var(--크기-24);height:var(--크기-24);font-weight:var(--굵기-700)}
.cr-m.w{max-width:100%;font-weight:var(--굵기-400);height:var(--크기-24);padding:0 var(--간격-기본);gap:var(--간격-붙임);overflow:hidden;text-overflow:ellipsis}
.cr-u{position:absolute;top:var(--간격-1);right:var(--간격-1);padding:0 var(--간격-1);border-radius:var(--모서리-4);background:var(--회색-1);font-weight:var(--굵기-700);font-size:var(--글자-11);line-height:var(--크기-12);color:var(--회색-7)}
.cr-k{position:sticky;left:0;display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-칸여백);padding:var(--간격-칸여백) 0;font-size:var(--글자-13);color:var(--회색-7)}
.cr-b{width:fit-content;min-width:100%;padding-bottom:var(--간격-틀)}
.cr-h{position:sticky;left:0;width:fit-content;margin:0;padding:var(--간격-기본) 0;font-size:var(--글자-16);font-weight:var(--굵기-600);color:var(--회색-9)}
.cr-h small{display:inline;margin-left:var(--간격-기본);font-size:var(--글자-13);font-weight:var(--굵기-400);color:var(--회색-6)}
.xp-l{height:var(--크기-24);padding:0;border:0;background:none;font:inherit;color:var(--강조);text-decoration:underline;cursor:pointer}
.cr-k>span{display:inline-flex;align-items:center;gap:var(--간격-붙임)}
.cr-c{width:100%;padding:var(--간격-6) var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자-13);color:inherit;text-align:left;cursor:pointer}
.cr-c b,.cr-c small{display:block;overflow:hidden;text-overflow:ellipsis}
.cr-c b{font-weight:var(--굵기-500)}
.cr-c:hover{background:var(--바탕-종이)}
.cr-c.on{background:var(--강조-연한바탕)}
.cr-p{border:var(--선-점선);color:var(--회색-6)}
.cr-a{height:var(--크기-28);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:var(--회색-6);cursor:pointer}
.cr-a:hover,.cr-a:focus-visible{background:var(--바탕-종이);color:var(--회색-9);outline:none}
.cr-s{position:sticky;left:0;padding:var(--간격-칸여백) 0;font-size:var(--글자-13);color:var(--회색-6)}
`;
const small = (s) => (s ? "<small>" + esc(s) + "</small>" : "");
export const mark = (t, tone, tip, pic) => '<span class="cr-m" title="' + esc(tip) + '" style="--bg:var(--' + tone[0] + ");--ink:var(--" + tone[1] + ')"' + (pic ? ' role="img" aria-label="' + esc(tip) + '">' + icon(pic, 14, 2) : ">" + esc(t)) + "</span>";
/* 부마다 이름 한 줄 + 표(출석부 = 클래스마다 한 부) · 칸 표시의 뜻 한 줄 */
export const framed = (html) => '<div class="cr-f">' + html + "</div>";
export const book = (L) => L.map((x) => '<section class="cr-b" aria-label="' + esc(x.t) + '"><h3 class="cr-h">' + esc(x.t) + "<small>" + esc(x.s) + "</small></h3>" + framed(x.html) + "</section>").join("");
export const keys = (L, act) => '<div class="cr-k">' + L.map(([m, t]) => "<span>" + m + esc(t) + "</span>").join("") + (act ? '<button type="button" class="xp-l" data-xp="icons">' + esc(act) + "</button>" : "") + "</div>";
export const card = (id, t, s) => '<button type="button" tabindex="-1" class="cr-c" data-id="' + esc(id) + '" title="' + esc(t) + '"><b>' + esc(t) + "</b>" + small(s) + "</button>";
export const blank = (id, t) => '<button type="button" class="cr-c cr-p" data-put="' + esc(id) + '">' + esc(t) + "</button>";
export function crossHtml(o) {
  const ax = (a, k) => (o.more || o.live ? (o.more ? ' tabindex="0"' : "") + ' data-ax="' + a + '" data-k="' + esc(k) + '"' : ""), more = (a) => '<button type="button" class="cr-a" data-more="' + a + '">' + esc(o.more[a]) + "</button>", last = o.more ? '<td class="x"></td>' : "";
  const E = o.ends || [], th = (x) => '<th class="x' + (x.hue || "") + '" scope="col"' + ax("x", x.k) + ">" + esc(x.t) + small(x.s) + "</th>", n = (t) => '<td class="n">' + esc(t) + "</td>", live = (y, x, i, j) => (o.live ? (/ now/.test(x.hue) ? " now" : "") + (o.mine ? o.mine(y, x) : "") + '" data-c="' + i + "," + j : "");
  return (o.say ? '<div class="cr-s">' + esc(o.say) + "</div>" : "") + (o.frame ? '<div class="cr-f">' : "") + '<table class="cr' + (o.full ? " full" : (o.live ? " live" : "") + (o.low ? " low" : "") + (o.wide ? " wide" : "")) + '" style="--n:' + o.xs.length + '" aria-label="' + esc(o.name) + '"><thead><tr><th scope="col">' + esc(o.corner) + "</th>" + o.xs.map(th).join("") + E.map((x) => '<th class="n" scope="col"' + ax("e", x.k) + ">" + (x.face || esc(x.t)) + small(x.face && x.t) + "</th>").join("") + (o.more ? '<td class="x">' + more("x") + "</td>" : "") + "</tr></thead><tbody>" +
    o.ys.map((y, i) => (y.group ? '<tr class="g"><th scope="row" data-ax="g" data-k="' + esc(y.k) + '" aria-expanded="' + !y.fold + '">' + icon(y.fold ? "right" : "down", 14) + esc(y.t) + small(y.s) + "</th>" + o.xs.map((x) => "<td>" + esc(o.total(y, x)) + "</td>").join("") + E.map((e) => n(e.at(y))).join("") + "</tr>" : '<tr><th scope="row"' + ax("y", y.k) + ">" + (y.face || esc(y.t)) + small(y.s) + "</th>" + o.xs.map((x, j) => '<td class="x' + live(y, x, i, j) + '">' + o.cell(y, x) + "</td>").join("") + E.map((e) => n(e.at(y))).join("") + last + "</tr>")).join("") + (o.more ? '<tr><td class="x" colspan="' + (o.xs.length + 2) + '">' + more("y") + "</td></tr>" : "") +
    (o.foot || []).map((f) => '<tr class="sum"><th scope="row">' + esc(f.t) + "</th>" + o.xs.map((x) => n(f.at(x))).join("") + E.map((e) => n(e.all || "")).join("") + "</tr>").join("") + "</tbody></table>" + (o.frame ? "</div>" : "");
}
