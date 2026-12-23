// 사람 동그라미 — 직원 이름 앞의 첫 글자. 색은 이름으로 정해져 어디서나 같다(학생은 둥근 사각 rowicon.js).
//   avatar(이름) → 글 · people(이름 글 'ㄱ, ㄴ') → 사람마다 동그라미 + 이름
// 규칙: 서버 저장소 docs/기준/화면/보기-어긋남-261219.md 19장(직원 = 동그라미 · 첫 글자) · 색 셈 원본: tools/menus/parts/chartfeed-lib.js
import { css, esc, style } from "../core/dom.js?v=2fefe405";
const avatarCss = css`
.av{flex:none;box-sizing:border-box;width:var(--크기-20);height:var(--크기-20);display:inline-flex;align-items:center;justify-content:center;border-radius:var(--모서리-원);background:var(--bg);color:var(--회색-1);font-size:var(--글자-11);font-weight:var(--굵기-600);line-height:1}
.av-p{display:inline-flex;align-items:center;gap:var(--간격-5);min-width:0}
.av-p+.av-p{margin-left:var(--간격-기본)}
.av-n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
`;
const TONE = ["파랑-7", "주황-5", "초록-6", "고르기-보라-점", "고르기-분홍-점"];
export function avatar(name) {
  style(avatarCss); const h = [...String(name)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 0);
  return '<span class="av" aria-hidden="true" style="--bg:var(--' + TONE[h % TONE.length] + ')">' + esc(String(name).slice(0, 1)) + "</span>";
}
export const people = (text) => String(text).split(", ").filter(Boolean).map((n) => '<span class="av-p">' + avatar(n) + '<span class="av-n">' + esc(n) + "</span></span>").join("");
