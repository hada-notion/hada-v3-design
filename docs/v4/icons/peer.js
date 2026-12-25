// 칸에 있는 다른 직원 — 그 사람 색 테두리와 모서리의 얼굴(상단바 얼굴과 같은 색), 입력 중이면 연한 바탕과 얼굴 옆 「입력 중」. 표 칸과 정보 줄이 같이 씀(놓는 자리가 position 을 가짐)
//   peerHtml([{ name, edit }] 입력 중인 사람 먼저) → 글(없으면 "")
// 결정: 서버 저장소 docs/결정/화면/칸에-보이는-접속자.md
import { css, style } from "../core/dom.js?v=2cb66b96";
import { avatar, hueOf } from "./avatar.js?v=2cb66b96";
const peerCss = css`
.pr{position:absolute;inset:var(--칸선,0);z-index:var(--층-겹침);box-shadow:inset 0 0 0 var(--선-1) var(--bg);pointer-events:none}
.pr.on{background:color-mix(in srgb,var(--bg) 7%,transparent)}
.pr-f{position:absolute;right:calc((var(--선-1) - var(--크기-20)) / 2);top:calc((var(--선-1) - var(--크기-20)) / 2);display:flex}   /* 얼굴 한가운데 = 테두리의 오른쪽 위 모서리(대표 261224) */
.pr-f>*{box-shadow:0 0 0 var(--선-1) var(--회색-1)}
.pr-f .av+.av{margin-left:calc(var(--간격-붙임) * -1)}
.pr-w{margin-right:calc(var(--간격-10) * -1);padding:0 calc(var(--간격-10) + var(--간격-6)) 0 var(--간격-기본);border-radius:var(--모서리-둥근);background:var(--bg);color:var(--회색-1);font-size:var(--글자-11);font-weight:var(--굵기-500);line-height:var(--크기-20);white-space:nowrap}
[data-vw="phone"] .pr-w{display:none}
`;
export function peerHtml(L) {
  if (!L.length) return ""; style(peerCss); const on = L[0].edit;
  return '<span class="pr' + (on ? " on" : "") + '" style="--bg:var(--' + hueOf(L[0].name) + ')"><span class="pr-f">' + (on ? '<span class="pr-w">입력 중</span>' : "") + L.map((p) => avatar(p.name)).join("") + "</span></span>";
}
