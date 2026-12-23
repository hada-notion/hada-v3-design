// 줄 아이콘 — 줄의 얼굴(둥근 사각 · 메뉴 모양 · 연한 바탕 + 진한 선). 표 첫 칸 앞에 놓는다.
//   rowIcon({ icon 아이콘 이름, tone [바탕, 글자] 값 이름 }) → 글(HTML). 어떤 모양 · 어떤 색인지는 부르는 쪽(명세)이 건넨다 — 여기는 메뉴 · 상태를 모른다.
//   linked(같은 꼴, 이름 글) → 칸 안 이어진 값 = 표지 16(바탕 없이 색 선만) + 이름 · linkMark(같은 꼴) → 그 표지만
// 규칙: docs/기준/화면/아이콘-제목-경로.md 2장(크기 넷) · 서버 저장소 docs/결정/화면/줄-아이콘.md(모양 = 그 메뉴 사이드 아이콘 · 색 = 보기 색, 학생 줄만 상태 색)
// 모양 원본: tools/parts/tpl/table-grid.html 이름 칸 앞 아이콘 상자 · tools/parts/values/values.json 표지-줄(20 · 모서리-작은) · 표지-줄-그림(12 · 굵기 2)
import { css, style } from "../core/dom.js?v=9db1bbca";
import { icon } from "./icon.js?v=9db1bbca";

export const rowIconCss = css`
.ri{flex:none;box-sizing:border-box;width:var(--크기-20);height:var(--크기-20);display:inline-flex;align-items:center;justify-content:center;overflow:hidden;border-radius:var(--모서리-작은);background:var(--bg);color:var(--ink)}
`;
const markCss = css`
.lk-m{flex:none;display:inline-flex;color:var(--ink)}
.lk{display:inline-flex;min-width:0;align-items:center;gap:var(--간격-붙임)}
.lk:has(+.lk){margin-right:var(--간격-칸여백)}   /* 표지와 이름 4 · 항목 사이 16(놓이는 자리의 칸 사이 4 + 12, 대표 261223) — 뒤에 두어 줄이 바뀌어도 들여지지 않음 */
`;
/* 이어진 값(학생 · 학교 · 클래스 · 교재)의 앞 표지 — 바탕 없이 주인 색 선만. 뒤에 올 이름 글을 받아 한 덩이로 */
export const linkMark = (o) => { style(markCss); return '<span class="lk-m" aria-hidden="true" style="--ink:var(--' + o.tone[1] + ')">' + icon(o.icon, 16, 2) + "</span>"; };
export const linked = (o, name) => '<span class="lk">' + linkMark(o) + name + "</span>";
export const rowIcon = (o) => '<span class="ri" aria-hidden="true" style="--bg:var(--' + o.tone[0] + ");--ink:var(--" + o.tone[1] + ')">' + icon(o.icon, 12, 2) + "</span>";
