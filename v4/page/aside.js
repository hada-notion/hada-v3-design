// 보조창 틀(오른쪽) — 머리(표지 · 제목 두 줄 · ⤢ 크게 보기 · ⋯ · 닫기 X) + 본문 자리. asideFrame() → 뼈대 글(머리 자리 + 본문 자리 .as-body — 본문은 부르는 쪽이 놓는다) · asideHead({ title, sub, icon, tone [바탕, 글자], expand, more }) → 머리 글 · asideFoot() → 등록 바닥 글(안내 글 자리 .as-msg · 취소 · 임시 저장 · 저장 — 새 줄을 등록할 때만)
//   expand = 크게 보기(개별 페이지로) 단추를 둘지. more = ⋯ 단추를 둘지 · 눌림 이름(data-pg): expand · asidemore(줄 메뉴) · asidex · draft(data-k = drop · temp · save)
// 원본: tools/parts/tpl/aside-head.html(보조창 머리 — 여백 16 24 12 · 표지 32 · 제목 16 굵게 줄높이 18 · 소속 12 줄높이 14 · 단추 28 아이콘 16) · tools/parts/tpl/aside-foot.html(바닥 — 여백 12 24 · 단추 36) · tools/menus/parts/core/01-markup.txt nwflash([저장] 깜빡) · tools/menus/parts/aside-lib.js(폭 380 · 왼쪽 선 · 본문 여백 24)
// 자리 기준: 서버 저장소 docs/결정/화면/머리접기-보조창-단추.md(보조창 머리 = ⤢ · ⋯ · X 를 제목 줄 끝)
// 지금 없는 것: 폭 끌기 손잡이 · 보조창 안 탭 줄 · ⋯ 메뉴(단추만)
import { css, esc } from "../core/dom.js";
import { icon } from "../icons/icon.js";
export const asideCss = css`
.as{position:relative;width:var(--보조창-폭-기본);flex:none;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;background:var(--회색-1);border-left:var(--선-구분)}
.as-slot{display:contents}
.as-head{flex:none;padding:var(--간격-묶음) var(--간격-틀) var(--간격-칸여백);display:flex;align-items:center;gap:var(--간격-칸여백)}
.as-ic{width:var(--크기-32);height:var(--크기-32);flex:none;border-radius:var(--모서리-기본);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center}
.as-tt{flex:1;min-width:0;min-height:var(--크기-32);display:flex;flex-direction:column;justify-content:center}
.as-t{font-size:var(--글자-16);font-weight:var(--굵기-700);line-height:var(--크기-18);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.as-sub{font-size:var(--글자-12);line-height:var(--간격-14);color:var(--회색-7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.as-btns{flex:none;display:flex;align-items:center;margin-right:calc(var(--간격-기본) * -1)}
.as-b{width:var(--크기-28);height:var(--크기-28);flex:none;padding:0;border:0;border-radius:var(--모서리-기본);background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center;cursor:pointer}
.as-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-gutter:stable;padding:var(--간격-틀)}
.as-foot{flex:none;display:flex;align-items:center;gap:var(--간격-기본);padding:var(--간격-칸여백) var(--간격-틀);border-top:var(--선-구분)}
.as-msg{flex:1;min-width:0;font-size:var(--글자꼴-세부설명-크기);color:var(--빨강-7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.as-f{height:var(--크기-36);flex:none;box-sizing:border-box;padding:0 var(--간격-묶음);border:0;border-radius:var(--모서리-기본);background:transparent;color:var(--회색-7);font-family:inherit;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);cursor:pointer}
.as-f.drop{padding:0 var(--간격-칸여백)}
.as-f.temp{border:var(--선-테두리);background:var(--회색-1);color:var(--회색-9)}
.as-f.save{background:var(--강조);color:var(--회색-1)}
.as-f.hit{animation:as-hit var(--시간-깜빡) var(--시간-곡선) 1}
@keyframes as-hit{0%,100%{box-shadow:0 0 0 0 transparent}30%,70%{box-shadow:0 0 0 var(--간격-붙임) var(--강조-연한바탕)}}
`;
const btn = (act, ic, label) => '<button type="button" class="as-b" data-pg="' + act + '" aria-label="' + label + '" title="' + label + '">' + icon(ic, 16, 2) + "</button>";
export const asideFrame = () => '<aside class="as" data-part="보조창" aria-label="보조창"><div class="as-slot" data-pslot="ahead"></div><div class="as-body"></div><div class="as-slot" data-pslot="afoot"></div></aside>';
export const asideHead = (o) => '<div class="as-head"><span class="as-ic" style="--bg:var(--' + o.tone[0] + ");--ink:var(--" + o.tone[1] + ')">' + icon(o.icon, 18) + "</span>" +
  '<div class="as-tt"><div class="as-t">' + esc(o.title) + "</div>" + (o.sub ? '<div class="as-sub">' + esc(o.sub) + "</div>" : "") + "</div>" +
  '<div class="as-btns">' + (o.expand ? btn("expand", "expand", "확대 — 개별 페이지로 열기") : "") + (o.more ? btn("asidemore", "more", "더 보기") : "") + btn("asidex", "x", "보조창 닫기 (Esc)") + "</div></div>";
const footBtn = (k, label, tip) => '<button type="button" class="as-f ' + k + '" data-pg="draft" data-k="' + k + '" title="' + tip + '">' + label + "</button>";
export const asideFoot = () => '<div class="as-foot"><span class="as-msg" role="status"></span>' + footBtn("drop", "취소", "취소") + footBtn("temp", "임시 저장", "임시 저장 (Ctrl+S)") + footBtn("save", "저장", "저장 (Ctrl+Enter) · 저장하고 이어서 새 줄 (Ctrl+Shift+Enter)") + "</div>";
