// 칸 테두리 — 값 칸 안쪽에 얹는 테두리 하나(표 칸 · 정보 줄 값 칸이 같이 씀). 칸 선과 겹치지 않게 안쪽에 그린다.
//   ring(꼴 …) → 글(HTML). 꼴: ok 저장됨(초록 — 잠깐 떴다 사라짐) · est 추정 값(주황 점선 — 평소에도 보임) · here 여기 있음(파랑 + 연한 바탕이 잠깐 깜빡인 뒤 테두리만)
//   자리(칸 상자)는 position:relative. 언제 켜고 끄는지는 자리 몫 — 여기는 모양만.
// 규칙: 서버 저장소 docs/기준/화면/상태.md 2장(저장됨 · 추정 값 · 표시) — 뜻은 테두리 색으로만
// 모양 원본: tools/menus/parts/info-lib.js(ring = 안쪽 2 굵기 · 저장됨 초록-6 · 표시 강조 · est = 1 점선 주황-7) · tools/parts/tpl/info-rows.html(테두리 바뀜 시간-빠름 · 점선 안쪽 3 · infBlink 연한 바탕 → 없음)
import { css } from "./dom.js?v=51371a7e";

export const ringCss = css`
.kr{position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;pointer-events:none;transition:box-shadow var(--시간-빠름)}
.kr.est{outline:var(--선-1) dashed var(--주황-7);outline-offset:calc(var(--크기-3) * -1)}
.kr.here{box-shadow:inset 0 0 0 var(--선-굵게) var(--강조);mix-blend-mode:multiply;animation:kr-here var(--시간-깜빡) var(--시간-곡선) 1}
.kr.ok{box-shadow:inset 0 0 0 var(--선-굵게) var(--초록-6)}
@keyframes kr-here{0%,40%{background:var(--강조-연한바탕)}100%{background:transparent}}
`;
export const ring = (...kinds) => '<span class="kr ' + kinds.filter(Boolean).join(" ") + '" aria-hidden="true"></span>';
