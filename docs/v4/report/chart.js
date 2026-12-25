// 학부모 보고서의 그래프 하나 — 테스트 점수 · 과제 이행 · 교재 진도가 같이 쓴다. 막대(나란히) 또는 선, 값이 없는 칸은 비움.
//   chart({ title, sub, x [아래 글], S [{ name, tone 색 이름, n [수 | null] }], line 선으로, hide(이름) → 숨겼나, tools 머리 오른쪽 HTML }) → HTML. 여럿이면 마지막 값은 범례에 · 범례 누름 = data-a="tog" data-v="범례:이름"
import { css, esc } from "../core/dom.js?v=d7a417d5";
import { line } from "../icons/icon.js?v=d7a417d5";
import { scale } from "../dash/logic.mjs?v=d7a417d5";
export const chartCss = css`
.rc{break-inside:avoid}
.rc-h{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--간격-칸여백);margin-bottom:var(--간격-칸여백)}
.rc-h small{display:block;margin-top:var(--간격-2);font-size:var(--글자-13);font-weight:var(--굵기-400);color:var(--회색-6)}
.rc-h h2{margin:0;font-size:var(--글자-17);font-weight:var(--굵기-700);line-height:1.4}
.rc-l{display:flex;flex-wrap:wrap;gap:0 var(--간격-묶음)}
.rc-l>button{min-height:var(--크기-44);padding:0;border:0;background:transparent;display:flex;align-items:center;gap:var(--간격-6);font:inherit;font-size:var(--글자-14);color:var(--회색-7);text-align:left;cursor:pointer}
.rc-l>[aria-pressed="false"]{color:var(--회색-4);text-decoration:line-through}
.rc-l i{flex:none;width:var(--크기-10);height:var(--크기-10);border-radius:var(--모서리-2);background:var(--c)}
.rc-l>[aria-pressed="false"] i{background:var(--회색-3)}
.rc-p{position:relative;height:var(--크기-160);margin:var(--간격-20) 0 0 var(--크기-32)}
.rc-p>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;color:var(--c)}
.rc-g{position:absolute;left:0;right:0;bottom:var(--h);border-bottom:var(--선-구분)}
.rc-g>span{position:absolute;right:100%;bottom:0;padding-right:var(--간격-기본);transform:translateY(50%);font-size:var(--글자-12);color:var(--회색-6)}
.rc-c{position:absolute;inset:0;display:flex}
.rc-c>div{position:relative;flex:1;min-width:0;display:flex;align-items:flex-end;justify-content:center;gap:var(--간격-3)}
.rc-c i{position:relative;width:var(--크기-14);height:var(--h);border-radius:var(--모서리-2) var(--모서리-2) 0 0;background:var(--c);opacity:.4}
.rc-c>:last-child i{opacity:1}
.rc-c b{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);font-size:var(--글자-12);font-style:normal;color:var(--회색-9)}
.rc-c.dot i{position:absolute;left:50%;bottom:var(--h);width:var(--크기-8);height:var(--크기-8);border-radius:var(--모서리-원);transform:translate(-50%,50%);opacity:1}
.rc-c.dot b{padding-bottom:var(--간격-붙임)}
.rc-x{display:flex;margin:var(--간격-기본) 0 0 var(--크기-32);font-size:var(--글자-12);color:var(--회색-6);text-align:center}
.rc-x>span{flex:1;min-width:0;white-space:nowrap}
.rc-x>:last-child{font-weight:var(--굵기-700);color:var(--회색-9)}
`;
export function chart(o) {
  const S = o.S.filter((s) => !o.hide(s.name)), last = o.x.length - 1, T = scale(Math.max(1, ...o.S.flatMap((s) => s.n.map((n) => n || 0))), true), pct = (n) => ((n / T.at(-1)) * 100).toFixed(1), tone = (s) => "var(--" + s.tone + ")";
  const runs = (s) => s.n.reduce((R, n, i) => { if (n == null) R.push([]); else R.at(-1).push([(((i + 0.5) / o.x.length) * 100).toFixed(2), 100 - pct(n)]); return R; }, [[]]).filter((P) => P.length > 1).map((P) => line(P, tone(s))).join("");
  return '<section class="rc"><div class="rc-h"><h2>' + esc(o.title) + "<small>" + esc(o.sub) + "</small></h2>" + (o.tools || "") + '</div><div class="rc-l">' + o.S.map((s) => '<button type="button" data-a="tog" data-v="' + esc("범례:" + s.name) + '" aria-pressed="' + !o.hide(s.name) + '"><i style="--c:' + tone(s) + '"></i>' + esc(s.name) + (o.S.length > 1 && s.n[last] != null ? "<b>" + s.n[last] + "</b>" : "") + "</button>").join("") + '</div><div class="rc-p" role="img" aria-label="' + esc(o.title + " — " + S.map((s) => s.name + " " + o.x.map((x, i) => (s.n[i] == null ? "" : x + " " + s.n[i])).filter(Boolean).join(", ")).join(" / ")) + '">' +
    T.map((n) => '<div class="rc-g" style="--h:' + pct(n) + '%"><span>' + n + "</span></div>").join("") + (o.line ? S.map(runs).join("") : "") +
    '<div class="rc-c' + (o.line ? " dot" : "") + '">' + o.x.map((x, i) => "<div>" + S.map((s, k) => (s.n[i] == null ? "" : '<i style="--c:' + tone(s) + ";--h:" + pct(s.n[i]) + '%">' + (i === last && !k ? "<b>" + s.n[i] + "</b>" : "") + "</i>")).join("") + "</div>").join("") + '</div></div><div class="rc-x" aria-hidden="true">' + o.x.map((x) => "<span>" + esc(x) + "</span>").join("") + "</div></section>";
}
