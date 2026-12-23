// 이어진 값의 이름 — 누르면 그 자료로 가는 글. 그리는 쪽은 이름마다 몇째인지만 적고, 누른 쪽은 그 번호로 갈 곳을 고른다.
//   linkWords(글, 갈 수 있는 자료 수) → 글(HTML). 여럿이면 ' · ' 나 쉼표로 이은 이름마다 하나씩, 0 이면 글자만 · linkAt(누른 요소) → 몇째 이름인지 또는 -1
// 규칙: 서버 저장소 docs/결정/화면/모든-관계는-링크.md
import { css, esc, style } from "./dom.js?v=0ed956f4";
const linkCss = css`
.ln{text-decoration:underline;text-underline-offset:var(--간격-2)}
`;
const one = (t, i) => '<span class="ln" data-ln="' + i + '">' + esc(t) + "</span>";
export function linkWords(text, n) {
  if (!n) return esc(text); style(linkCss); if (n === 1) return one(text, 0);
  let i = 0; return String(text).split(/( · |, )/).map((t, k) => (k % 2 ? t : one(t, i++))).join("");
}
export const linkAt = (el) => { const a = el && el.closest && el.closest("[data-ln]"); return a ? +a.dataset.ln : -1; };
