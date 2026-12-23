// 자리 상태 — 내용 대신 놓는 한 덩이: 비었음 · 조건에 맞는 것 없음 · 못 읽음(stateBox), 불러오는 중(loadingBox). 무엇의 목록인지 모른다(글은 부르는 쪽).
//   stateBox({ icon, title, sub 없어도 됨, act { do 눌림 이름(data-pg), label } 없어도 됨 }) → 글 · loadingBox() → 글(줄 자리 막대). 잠깐이면 안 보이고 늦어질 때만 나타남
// 규칙 원본: 서버 저장소 docs/기준/화면/모듈기획/2-01-자리상태.md · 문구 꼴 = docs/결정/화면/빈-화면-문구-틀.md. 옆으로 굴리는 표 안에서도 보이게 왼쪽에 맞춤
import { css, esc } from "../core/dom.js?v=c509080b";
import { icon } from "../icons/icon.js?v=c509080b";
export const stateCss = css`
.st{display:flex;align-items:center;gap:var(--간격-칸여백);padding:var(--간격-틀) 0;color:var(--회색-9);font-size:var(--글자-14)}
.st-i{width:var(--크기-40);height:var(--크기-40);flex:none;border-radius:var(--모서리-4);background:var(--회색-2);color:var(--회색-6);display:flex;align-items:center;justify-content:center}
.soon{padding:0 var(--간격-틀)}
.st-t{font-weight:var(--굵기-600)}
.st-s{padding-top:var(--간격-붙임);font-size:var(--글자-13);color:var(--회색-6)}
.st-b{height:var(--크기-32);flex:none;margin-left:var(--간격-기본);padding:0 var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);color:var(--회색-9);font:inherit;cursor:pointer}
.st-b:hover{background:var(--회색-2)}
.st-b:focus-visible{border-color:var(--강조);outline:none}
@keyframes st-late{from{opacity:0}to{opacity:1}}
.st-l{flex:1;align-self:flex-start;animation:st-late var(--시간-느림) var(--시간-느림) both}
.st-r{height:var(--크기-44);display:flex;align-items:center;gap:var(--간격-틀);padding:0 var(--간격-묶음);border-bottom:var(--선-구분)}
.st-r>i{height:var(--간격-12);flex:2;border-radius:var(--모서리-4);background:var(--회색-2)}
.st-r>i:first-child{flex:1}
`;
export const SOON = "준비 중";   /* 서버 구성에는 있는데 아직 그릴 수 없는 메뉴 · 부품의 자리 */
export const stateBox = (o) => '<div class="st"><span class="st-i">' + icon(o.icon, 20, 2) + '</span><div><div class="st-t">' + esc(o.title) + "</div>" + (o.sub ? '<div class="st-s">' + esc(o.sub) + "</div>" : "") + "</div>" + (o.act ? '<button type="button" class="st-b" data-pg="' + esc(o.act.do) + '">' + esc(o.act.label) + "</button>" : "") + "</div>";
export const loadingBox = () => '<div class="st-l" role="status" aria-label="불러오는 중">' + ('<div class="st-r">' + "<i></i>".repeat(4) + "</div>").repeat(8) + "</div>";
