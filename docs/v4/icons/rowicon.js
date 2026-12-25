// 줄 아이콘 — 줄의 얼굴(메뉴 모양 · 바탕 없이 주인 색 선만). 표 첫 칸 · 목록 · 카드 앞에 놓는다. 이어진 값의 표지와 같은 꼴(대표 261224 — 상자 바탕은 페이지 · 보조창 머리뿐).
//   rowIcon({ icon 아이콘 이름, tone [바탕, 글자] 값 이름 }) → 글(HTML). 어떤 모양 · 어떤 색인지는 부르는 쪽(명세)이 건넨다 — 여기는 메뉴 · 상태를 모른다.
//   linked(같은 꼴, 이름 글) → 칸 안 이어진 값 = 표지 16(바탕 없이 색 선만) + 이름 · linkMark(같은 꼴) → 그 표지만
// 규칙: docs/기준/화면/아이콘-제목-경로.md 2장(크기 넷) · 서버 저장소 docs/결정/화면/줄-아이콘.md(모양 = 그 메뉴 사이드 아이콘 · 색 = 보기 색, 학생 줄만 상태 색)
import { css, esc, style } from "../core/dom.js?v=f557a0ac";
import { icon } from "./icon.js?v=f557a0ac";
import { avatar } from "./avatar.js?v=f557a0ac";

export const rowIconCss = css`
.ri{flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--ink)}
.ri.pic{box-sizing:border-box;width:var(--크기-20);height:var(--크기-20);overflow:hidden;border-radius:var(--모서리-작은)}
`;
const picCss = css`.lg-pic{display:block;width:100%;height:100%;border-radius:inherit;object-fit:cover}`;
const markCss = css`
.lk-m{flex:none;display:inline-flex;color:var(--ink)}
.lk-m[data-b]:not([data-b^="학교/"]){box-sizing:border-box;width:var(--크기-20);height:var(--크기-20);align-items:center;justify-content:center;border-radius:var(--모서리-4)}
.lk{display:inline-flex;min-width:0;align-items:center;gap:var(--간격-붙임)}
.lk:has(+.lk){margin-right:var(--간격-칸여백)}   /* 표지와 이름 4 · 항목 사이 16(놓이는 자리의 칸 사이 4 + 12, 대표 261223) — 뒤에 두어 줄이 바뀌어도 들여지지 않음 */
`;
/* 이어진 값(학생 · 학교 · 클래스 · 교재)의 앞 표지 — 바탕 없이 주인 색 선만. 뒤에 올 이름 글을 받아 한 덩이로. logo = 관 이름(학교는 "학교/이름")이면 그곳이 올린 로고(logos.js 가 입힘 · 상자 20 = 직원 동그라미와 같음) */
export const linkMark = (o) => { style(markCss); return '<span class="lk-m" aria-hidden="true" style="--ink:var(--' + o.tone[1] + ')"' + (o.logo ? ' data-b="' + esc(o.logo) + '"' : "") + ">" + icon(o.icon, 16, 2) + "</span>"; };
export const linked = (o, name) => '<span class="lk">' + linkMark(o) + name + "</span>";
/* face = 직원 이름: 둥근 사각 대신 사람 동그라미 */
/* pic = 올린 로고(학원 · 관): 상자를 빈 곳 없이 채움 · 모서리는 상자 것(4) · 테두리 없음(대표 261223). 로고 자리는 모두 이것 하나 */
export const picOf = (url) => { style(picCss); return '<img src="' + esc(url) + '" alt="" class="lg-pic">'; };
export const rowIcon = (o) => o.face ? avatar(o.face) : o.pic ? '<span class="ri pic" aria-hidden="true">' + picOf(o.pic) + "</span>" : '<span class="ri" aria-hidden="true" style="--ink:var(--' + o.tone[1] + ')">' + icon(o.icon, 16, 2) + "</span>";
