// 숫자 카드 한 벌 — 작은 이름 · 큰 수 + 단위 · 아랫줄. 대시보드의 숫자 카드(dash/draw.js) · 학원현황(view/cards.js) · 목록 위의 숫자 줄(view/page.js)이 같이 쓴다.
//   numBody(수 글, 아랫줄) → HTML. 수 글 = "1,200명"처럼 단위까지 붙은 글(단위는 작게) · 아랫줄 = { t 글, up 1 늘어남 | -1 줄어듦 | 없음 } 또는 null
//   numCards([{ label, text 수 글, first 큰 카드, hot 눈에 띄게, key 누르면 부를 이름(data-k — 없으면 못 누름), soon 수 대신 놓을 글 }]) → 카드 격자 HTML
// 규칙: 서버 저장소 docs/기준/화면/조립/레이아웃-확정-261215.md 5장(숫자)
import { css, esc } from "../core/dom.js?v=49b9779d";
export const numCss = css`
.nu-t{color:var(--회색-6);font-size:var(--글자-14);font-weight:var(--굵기-400);line-height:1.3}
.nu-n{margin-top:auto;font-size:var(--글자-32);font-weight:var(--굵기-700);line-height:1;color:var(--회색-9);white-space:nowrap}
.nu-n.big{font-size:var(--글자-48)}
.nu-n>small{margin-left:var(--간격-붙임);font-size:var(--글자-14);font-weight:var(--굵기-500);color:var(--회색-6)}
.nu-n.big>small{font-size:var(--글자-18)}
.nu-s{height:var(--크기-18);margin-top:var(--간격-붙임);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--글자-12);font-weight:var(--굵기-600);line-height:1.5;color:var(--회색-6)}
.nu-s.up{color:var(--초록-6)}
.nu-s.dn{color:var(--빨강-7)}
.nc{padding:var(--간격-틀);display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--크기-220),1fr));gap:var(--간격-묶음)}
.nc-c{box-sizing:border-box;height:var(--크기-130);padding:var(--간격-묶음) var(--간격-틀);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);color:var(--회색-6);display:flex;flex-direction:column;align-items:flex-start;font:inherit;font-size:var(--글자-14);text-align:left}
.nc-c.hot .nu-n{color:var(--주황-7)}
button.nc-c{cursor:pointer}
button.nc-c:hover{background:var(--바탕-종이)}
button.nc-c:focus-visible{outline:none;border-color:var(--강조)}
.nc-c>:last-child:not(.nu-s){margin-top:auto}
`;
const LONG = 6;   /* 이보다 긴 수(금액)는 첫 카드라도 작은 크기 */
export function numBody(text, sub, first) {
  const m = /^([-\d,.]+)(.*)$/.exec(text) || ["", text, ""], s = sub || { t: "" };
  return '<div class="nu-n' + (first && m[1].length <= LONG ? " big" : "") + '">' + esc(m[1]) + (m[2] ? "<small>" + esc(m[2].trim()) + "</small>" : "") + '</div><div class="nu-s' + (s.up > 0 ? " up" : s.up < 0 ? " dn" : "") + '">' + esc(s.t) + "</div>";
}
export const numCards = (L) => '<div class="nc" data-part="숫자 카드">' + L.map((c) => { const tag = c.key ? "button" : "div"; return "<" + tag + (c.key ? ' type="button" data-pg="card" data-k="' + esc(c.key) + '"' : "") + ' class="nc-c' + (c.hot ? " hot" : "") + '"><span class="nu-t">' + esc(c.label) + "</span>" + (c.soon ? "<span>" + esc(c.soon) + "</span>" : numBody(c.text, null, c.first)) + "</" + tag + ">"; }).join("") + "</div>";
