// 학원 칸(왼쪽 위) · 학원 · 관 전환 메뉴. academy({ name, open, fold }) · academyMenu({ list, cur, all }) → 글
//   눌림 이름(data-act): aca(칸) · acax(닫기 바탕) · br(관 줄, data-v = 관 번호 · 전체 관 -1) · addbr(관 추가)
// 원본: project/Full.dc.html ▼틀:위 107~111줄(학원 칸) · ▼틀:채팅 363~379줄(학원 · 관 전환 메뉴)
// 아직 없는 줄(data-wait = 누르면 준비 중 안내): '<관> 외관 사진'(전체 관일 때는 없음) · 관 순서 · 숨김 관리
import { css, esc } from "../core/dom.js?v=0d49a130";
import { icon } from "../icons/icon.js?v=0d49a130";
import { picOf } from "../icons/rowicon.js?v=0d49a130";
import { shut, box, line } from "./popover.js?v=0d49a130";
export const academyCss = css`
.ac{border:0;font-family:inherit;text-align:left;cursor:pointer;grid-column:1;grid-row:1;box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-틀);background:var(--회색-1);border-right:var(--선-구분);border-bottom:var(--선-구분);justify-content:flex-start}
.ac-logo{width:var(--크기-32);height:var(--크기-32);flex:none;box-sizing:border-box;border-radius:var(--모서리-4);background:var(--회색-1)}
.ac-txt{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}
.ac-txt b{font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);white-space:nowrap}
.ac-txt span{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
.ac>svg{flex:none;color:var(--회색-6)}
[data-root][data-side="fold"]:not([data-nar="1"]) .fr-slot :is(.ac-txt,.ac>svg){display:none}   /* .fr-slot = 접히는 움직임의 사본은 펴진 모습 그대로 */
.ac-menu{left:var(--간격-칸여백);top:var(--간격-60);width:var(--크기-340);gap:var(--간격-붙임)}
[data-root][data-nar="1"] :is(.ac-menu,.pop-shut){z-index:var(--층-창)}   /* 좁은 꼴에서는 서랍 위에 */
.ac-menu{max-width:calc(100% - 2 * var(--간격-칸여백))}
.ac-cap{padding:var(--간격-기본) var(--간격-칸여백) var(--간격-기본);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-6)}
.ac-br{width:100%;box-sizing:border-box;height:var(--크기-48);display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:transparent;cursor:pointer;text-align:left;color:var(--회색-9);font-family:inherit}
.ac-sub{position:relative;padding-left:var(--틀-가지-들여)}
.ac-sub>i{position:absolute;left:var(--틀-가지-자리);background:var(--틀-가지선)}
.ac-sub>i.v{top:0;height:100%;width:var(--선-1)}
.ac-sub>i.v.end{height:var(--크기-24)}
.ac-sub>i.h{top:var(--크기-24);width:var(--간격-10);height:var(--선-1)}
.ac-br[aria-checked="true"]{background:var(--강조-연한바탕)}
.ac-ini{width:var(--크기-28);height:var(--크기-28);flex:none;box-sizing:border-box;border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기)}
.ac-ini.logo{background:var(--회색-1)}
.ac-nm{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.3}
.ac-nm b{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);font-weight:var(--굵기-500)}
.ac-br[aria-checked="true"] .ac-nm b{font-weight:var(--굵기-700)}
.ac-nm span{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
.ac-br>svg{color:var(--강조)}
.ac-row{height:var(--크기-44);display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:transparent;cursor:pointer;text-align:left;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);color:var(--회색-9);font-family:inherit}
.ac-row.add{color:var(--강조)}
.ac-row i{flex:1}
.ac-row small{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
`;
const LOGO = (o) => (o.logo || o.none ? picOf(o.logo || "assets/academy-logo.svg") : "");   /* 안 올린 것이 확인되면 기본 그림, 아직 모르면 빈 자리(대표 261223) */
const PAL = [["파랑-1", "파랑-7-2"], ["초록-2", "초록-6"], ["주황-2", "주황-7"], ["보라-2", "보라-7"]];
export const academy = (o) => '<button type="button" class="ac drawer" data-part="학원 칸" data-act="aca" aria-haspopup="menu" aria-expanded="' + (o.open ? "true" : "false") + '" aria-label="학원·관 전환"><span class="ac-logo" role="img" aria-label="학원 로고">' + LOGO(o) + '</span><span class="ac-txt"><b>' + esc(o.aca || "학원") + '</b><span>' + esc(o.name) + "</span></span>" + icon("updown", 16, 2) + "</button>";
const br = (act, v, on, ini, name, meta) => '<button type="button" role="menuitemradio" class="ac-br"' + (act ? ' data-act="' + act + '" data-v="' + v + '"' : "") + ' aria-checked="' + (on ? "true" : "false") + '">' + ini + '<span class="ac-nm"><b>' + esc(name) + "</b><span>" + esc(meta) + "</span></span>" + (on ? icon("check", 18, 2.5) : "") + "</button>";
const row = (ic, name, note, act, wait) => '<button type="button" role="menuitem" class="ac-row" data-part="관 메뉴 줄"' + (act ? ' data-act="' + act + '"' : "") + (wait ? ' data-wait="' + esc(name) + '"' : "") + ">" + icon(ic, 18) + esc(name) + (note ? "<i></i><small>" + esc(note) + "</small>" : "") + "</button>";
export const academyMenu = (o) => shut("acax") + box("학원·관 전환", '<div class="ac-cap">' + esc(o.aca || "학원") + ' · 관 ' + o.list.length + "개</div>" +
  (o.list.length < 2 ? "" : br("br", -1, o.all, '<span class="ac-ini logo">' + LOGO(o) + "</span>", "전체 관", o.list.map((b) => b.name).join(" · "))) +
  o.list.map((b, k) => '<div class="ac-sub"><i class="v' + (k === o.list.length - 1 ? " end" : "") + '"></i><i class="h"></i>' + br("br", b.i, !o.all && b.i === o.cur, b.logo ? '<span class="ac-ini logo">' + picOf(b.logo) + '</span>' : '<span class="ac-ini" style="--bg:var(--' + PAL[b.i % PAL.length][0] + ");--ink:var(--" + PAL[b.i % PAL.length][1] + ')">' + esc(b.name.slice(0, 1)) + "</span>", b.name, b.closed ? "휴관" : "") + "</div>").join("") +
  '<button type="button" role="menuitem" class="ac-row add" data-act="addbr">' + icon("plus", 18, 2) + "관 추가</button>" + line() +
  (o.admin ? row("info", "학원 정보", "이름 · 로고", "acainfo") : "") +
  (o.all || o.noInfo ? "" : row("flag", "관 정보", ((o.list.find((b) => b.i === o.cur) || {}).name || "") + " · 전화 · 주소", "brinfo")) +
  (o.all ? "" : row("cam", ((o.list.find((b) => b.i === o.cur) || {}).name || "") + " 외관 사진", "관 선택 화면 바탕", "", true)) +
  (o.list.length ? row("list", "관 순서 · 숨김 관리", "", "", true) : ""), "ac-menu");
