// 뜨는 메뉴의 공통 겉(닫기 바탕 · 메뉴 상자 · 구분선) — 학원 · 관 메뉴와 프로필 메뉴가 같이 부른다.
//   shut(눌림 이름) · box(이름표, 속, 자기 class, data-part) · line()
// 원본: project/Full.dc.html ▼틀:위 127~128줄(프로필 메뉴 겉) · ▼틀:채팅 364~365줄(학원 · 관 메뉴 겉) — 두 곳이 같은 겉을 따로 적던 것을 한 부품으로
import { css, esc } from "../core/dom.js?v=d50dcda6";
export const popoverCss = css`
.pop-shut{position:absolute;inset:0;z-index:var(--층-팝오버-밑);border:0;background:transparent;cursor:default}
.pop{position:absolute;z-index:var(--층-팝오버);box-sizing:border-box;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-메뉴);padding:var(--간격-기본);display:flex;flex-direction:column}
.pop-line{height:var(--선-1);background:var(--회색-2);margin:var(--간격-기본) var(--간격-붙임)}
`;
export const shut = (act) => '<button type="button" class="pop-shut" data-act="' + act + '" aria-label="메뉴 닫기"></button>';
export const box = (label, inner, cls, part) => '<div role="menu" aria-label="' + esc(label) + '"' + (part ? ' data-part="' + part + '"' : "") + ' class="pop ' + cls + '">' + inner + "</div>";
export const line = () => '<span class="pop-line"></span>';
