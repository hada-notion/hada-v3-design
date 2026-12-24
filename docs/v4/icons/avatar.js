// 사람 동그라미 — 직원 이름 앞의 첫 글자. 색은 이름으로 정해져 어디서나 같다(학생은 둥근 사각 rowicon.js).
//   사진이 있는 직원은 글자 대신 사진(icons/faces.js 가 이름으로 입힘) · avatar(이름, 연하게, 크기 클래스) → 글 · people(이름 글 'ㄱ, ㄴ', 연하게) → 사람마다 동그라미 + 이름. 연하게 = 피드 · 댓글의 얼굴(22 · 연한 바탕 + 진한 글자)
// 규칙: 서버 저장소 docs/기준/화면/보기-어긋남-261219.md 19장(직원 = 동그라미 · 첫 글자) · 색 셈 원본: tools/menus/parts/chartfeed-lib.js
import { css, esc, style } from "../core/dom.js?v=ef49b7b5";
const avatarCss = css`
.av{flex:none;box-sizing:border-box;width:var(--크기-20);height:var(--크기-20);display:inline-flex;align-items:center;justify-content:center;border-radius:var(--모서리-원);background:var(--bg);color:var(--회색-1);font-size:var(--글자-11);font-weight:var(--굵기-600);line-height:1}
.av.soft{width:var(--크기-22);height:var(--크기-22);color:var(--ink);font-size:var(--글자-12)}
.av.big{width:var(--크기-40);height:var(--크기-40);font-size:var(--글자-16)}
.av.soft+.av-n{margin-left:var(--간격-붙임)}
.av-p{display:inline-flex;align-items:center;gap:var(--간격-붙임);min-width:0}
.av-p:has(+.av-p){margin-right:var(--간격-칸여백)}
.av-n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
`;
/* 파랑은 내가 고른 칸의 색이라 사람 색으로 쓰지 않음(대표 261224) */
const TONE = [["고르기-갈색-점", "칩-갈색-바탕", "고르기-갈색-글자"], ["주황-5", "칩-주황-바탕", "주황-7"], ["초록-6", "초록-2", "초록-6"], ["고르기-보라-점", "칩-보라-바탕", "보라-7"], ["고르기-분홍-점", "칩-분홍-바탕", "고르기-분홍-글자"]];   /* 진한 바탕 · 연한 바탕 · 그 글자 */
const toneOf = (name) => TONE[[...String(name)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 0) % TONE.length];
export const hueOf = (name) => toneOf(name)[0];   /* 그 사람의 진한 색 이름 */
export function avatar(name, soft, size) {
  style(avatarCss); const t = toneOf(name);
  return '<span class="av' + (soft ? " soft" : "") + (size ? " " + size : "") + '" data-p="' + esc(name) + '" aria-hidden="true" style="--bg:var(--' + (soft ? t[1] + ");--ink:var(--" + t[2] : t[0]) + ')">' + esc(String(name).slice(0, 1)) + "</span>";
}
export const people = (text, soft) => String(text).split(", ").filter(Boolean).map((n, i) => '<span class="av-p" data-ln="' + i + '">' + avatar(n, soft) + '<span class="av-n">' + esc(n) + "</span></span>").join("");
