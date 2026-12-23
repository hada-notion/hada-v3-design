// 사이드 메뉴 — 메인 메뉴 줄(레일) + 서브 메뉴 칸. sidebar({ rail, subs, head, base, prog }) → 글
//   rail = [{ i, label, icon, cur, dot }] · subs = [{ j, label, icon, cur, grp, num, mark, markIcon, tip }] · base = 시작하기 묶음인지 · prog = { now, max, text } 또는 없음
//   눌림 이름(data-act): rail(data-i) · sub(data-j) · menuedit · drawerx(좁은 꼴 서랍 바깥)
// 원본: project/Full.dc.html ▼틀:위 144~164줄(서랍 바깥 · 사이드 칸 · 메인 메뉴 · 서브 메뉴 · 메뉴 편집) · ▼틀:css 69~80줄(좁은 꼴 서랍)
// 지금 없는 것: 서브 메뉴 줄 오른쪽 '처리할 것 n건' 표시(메뉴 화면이 세는 값 — 그 화면을 붙일 때) · 메뉴 편집(누르면 준비 중 안내)
import { css, esc } from "../core/dom.js?v=18c94596";
import { icon } from "../icons/icon.js?v=18c94596";
export const sidebarCss = css`
.sd{grid-column:1;grid-row:2;box-sizing:border-box;display:flex;min-height:0;border-right:var(--선-구분);overflow:hidden}
.sd-rail{width:var(--크기-80);flex:none;box-sizing:border-box;padding:var(--간격-칸여백) var(--간격-기본) var(--간격-기본);display:flex;flex-direction:column;gap:var(--간격-붙임);background:var(--회색-1);border-right:var(--선-1) solid var(--틀-고리);overflow-y:auto}
[data-root][data-side="fold"]:not([data-nar="1"]) .sd-rail{border-right:0}
.sd-r{position:relative;flex:none;border:0;font-family:inherit;cursor:pointer;height:var(--크기-56);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--간격-붙임);border-radius:var(--모서리-4);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);font-weight:var(--굵기-500);color:var(--회색-8);background:transparent;white-space:nowrap}
.sd-r[aria-current="page"]{font-weight:var(--굵기-700);color:var(--강조);background:var(--강조-연한바탕)}
.sd-dot{position:absolute;top:var(--간격-기본);right:var(--간격-칸여백);width:var(--크기-6);height:var(--크기-6);border-radius:var(--모서리-둥근);background:var(--강조)}
.sd-sub{width:var(--크기-200);flex:none;display:flex;flex-direction:column;box-sizing:border-box;padding:var(--간격-묶음) var(--간격-칸여백) var(--간격-칸여백);background:var(--바탕-종이)}
[data-root][data-side="fold"]:not([data-nar="1"]) .sd .sd-sub{display:none}
.sd-head{padding:var(--간격-붙임) var(--간격-칸여백) var(--간격-칸여백);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-6);white-space:nowrap}
.sd-prog{flex:none;display:flex;align-items:center;gap:var(--간격-기본);padding:0 var(--간격-칸여백) var(--간격-칸여백)}
.sd-prog div{flex:1;min-width:0;height:var(--크기-4);border-radius:var(--모서리-작은);background:var(--회색-2);overflow:hidden}
.sd-prog div i{display:block;width:var(--w);height:100%;border-radius:var(--모서리-작은);background:var(--초록-6)}
.sd-prog span{flex:none;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--초록-6)}
.sd-list{display:flex;flex-direction:column;gap:var(--간격-붙임);flex:1;min-height:0;overflow-y:auto}
.sd-grp{flex:none;padding:var(--간격-10) var(--간격-칸여백) var(--간격-2);font-size:var(--글자-11);font-weight:var(--굵기-700);color:var(--회색-5);white-space:nowrap}
.sd-s{width:100%;flex:none;border:0;font-family:inherit;color:inherit;cursor:pointer;text-align:left;height:var(--크기-40);display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-칸여백);border-radius:var(--모서리-4);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);font-weight:var(--굵기-500);background:transparent;white-space:nowrap}
.sd-s[aria-current="page"]{font-weight:var(--굵기-700);background:var(--틀-고리)}
.sd-s>svg{flex:none;display:block}
.sd-s>b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:inherit}
.sd-num{min-width:var(--크기-18);box-sizing:border-box;padding:0 var(--간격-붙임);height:var(--크기-18);flex:none;border-radius:var(--모서리-작은);background:var(--회색-2);color:var(--회색-6);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);display:flex;align-items:center;justify-content:center}
.sd-s[aria-current="page"] .sd-num{background:var(--강조);color:var(--회색-1)}
.sd-mark{flex:none;font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6);display:inline-flex;align-items:center}
.sd-tip{flex:none;margin:var(--간격-칸여백) var(--간격-기본) 0 var(--간격-칸여백);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);line-height:1.5;color:var(--회색-5);white-space:nowrap;letter-spacing:var(--자간-좁힘)}
.sd-edit{border:0;background:transparent;font-family:inherit;cursor:pointer;width:100%;text-align:left;height:var(--크기-40);display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-칸여백);border-radius:var(--모서리-4);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6);white-space:nowrap}
.sd-edit svg{flex:none}
.sd-out{display:none}
[data-root][data-nar="1"] .sd{top:var(--틀-상단);bottom:0;background:var(--회색-1)}
[data-root][data-nar="1"] .sd-sub{flex:1;min-width:0}
[data-root][data-nar="1"][data-drawer="1"] .sd-out{display:block;position:fixed;inset:0;z-index:var(--층-서랍-밑);border:0;background:var(--그림자-회색9-32);cursor:default}
`;
const railBtn = (m) => '<button type="button" class="sd-r" data-act="rail" data-i="' + m.i + '" aria-current="' + (m.cur ? "page" : "false") + '">' + icon(m.icon, 20) + esc(m.label) + (m.dot ? '<span class="sd-dot" aria-hidden="true"></span>' : "") + "</button>";
const subBtn = (s) => (s.grp ? '<div class="sd-grp">' + esc(s.grp) + "</div>" : "") + '<button type="button" class="sd-s" data-act="sub" data-j="' + s.j + '" aria-current="' + (s.cur ? "page" : "false") + '" title="' + esc(s.tip || "") + '">' +
  (s.num ? '<span class="sd-num" aria-hidden="true">' + s.num + "</span>" : icon(s.icon, 18)) + "<b>" + esc(s.label) + "</b>" +
  (s.markIcon ? '<span class="sd-mark" title="' + esc(s.mark) + '" aria-label="' + esc(s.mark) + '">' + icon(s.markIcon, 14, 2) + "</span>" : "") + "</button>";
export const sidebar = (o) => '<button type="button" class="sd-out" data-part="서랍 바깥" data-act="drawerx" aria-label="메뉴 닫기" tabindex="-1"></button>' +
  '<aside class="sd drawer" data-part="사이드 칸" aria-label="사이드 메뉴"><nav class="sd-rail" aria-label="메인 메뉴">' + o.rail.map(railBtn).join("") + "</nav>" +
  '<div class="sd-sub" aria-label="서브 메뉴"><div class="sd-head">' + esc(o.head) + "</div>" +
  (o.prog ? '<div class="sd-prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + o.prog.max + '" aria-valuenow="' + o.prog.now + '" aria-label="' + esc(o.prog.text) + '"><div><i style="--w:' + (o.prog.max ? Math.round(o.prog.now / o.prog.max * 100) : 0) + '%"></i></div><span>' + esc(o.prog.text) + "</span></div>" : "") +
  '<div class="sd-list">' + o.subs.map(subBtn).join("") + (o.base ? '<div class="sd-tip">1번부터 순서대로 진행</div>' : "") + "</div>" +
  '<button type="button" class="sd-edit" data-act="menuedit" data-wait="메뉴 편집">' + icon("edit", 18) + "메뉴 편집</button></div></aside>";
