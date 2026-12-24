// 하단바 — 본문 맨 아래 한 줄, 그 자리에서 쓰는 키 안내만(단추 없음). bottombar(keys) → 글 · keys = [[키, 하는 일], …]
// 원본: project/Full.dc.html ▼틀:본문 209줄(하단바 — 기본 묶음 data-bbs="g"). 보기별 묶음(표 · 캘린더 …)은 그 보기 부품이 keys 로 넘김
import { css, esc } from "../core/dom.js?v=558ed5f5";
export const bottombarCss = css`
.bb{flex:none;height:var(--크기-48);box-sizing:border-box;background:var(--회색-1);padding:0 var(--간격-틀);border-top:var(--선-구분);display:flex;align-items:center;justify-content:flex-end;gap:var(--간격-묶음);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-5);white-space:nowrap;overflow:hidden}
[data-vw="phone"] .bb{display:none}   /* 휴대폰에는 자판이 없어 키 안내를 안 둠(대표 261224) */
.bb span{display:inline-flex;align-items:center;gap:var(--간격-붙임)}
.bb kbd{font-family:inherit;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-6)}
`;
export const BASE_KEYS = [["Alt+←", "뒤로"], ["Alt+[", "메뉴"], ["Alt+]", "보조창"], ["Alt+\\", "채팅"], ["Ctrl+Z", "되돌리기"], ["Ctrl+K", "찾기"], ["Esc", "닫기"]];
export const bottombar = (keys) => '<div class="bb" data-part="하단바">' + keys.map((k) => "<span><kbd>" + esc(k[0]) + "</kbd>" + esc(k[1]) + "</span>").join("") + "</div>";
