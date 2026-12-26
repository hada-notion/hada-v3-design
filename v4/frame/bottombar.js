// 하단바 — 본문 맨 아래 한 줄, 그 자리에서 쓰는 키 안내만(단추 없음). bottombar(keys) → 글 · keys = [[키, 하는 일], …]
// 원본: project/Full.dc.html ▼틀:본문 209줄(하단바 — 기본 묶음 data-bbs="g"). 무엇을 보일지는 지금 누른 자리가 정함(frame/keys.mjs)
import { css, esc } from "../core/dom.js";
export const bottombarCss = css`
.bb{flex:none;height:var(--크기-48);box-sizing:border-box;background:var(--회색-1);padding:0 var(--간격-틀);border-top:var(--선-구분);display:flex;align-items:center;justify-content:flex-end;gap:var(--간격-묶음);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6);white-space:nowrap;overflow:hidden}
[data-vw="phone"] .bb>span{display:none}   /* 휴대폰에는 자판이 없어 키 안내를 안 둠(대표 261224) — 편집 단추는 남음 */
.bb-m{margin-right:auto;display:flex;align-items:center;gap:var(--간격-기본)}
.bb-m .ak-b{height:var(--크기-28);padding:0 var(--간격-칸여백)}
.bb span{display:inline-flex;align-items:center;gap:var(--간격-붙임)}
.bb kbd{font-family:inherit;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기)}
`;
/* mode = { on, n 모아 둔 값 수 } — 편집 단추 한 곳(표 · 보조창 · 개별 페이지가 같이 켜짐). 읽기 모드 = [편집] · 편집 모드 = 바꾼 값 n개 + [취소] + [저장](모아 둔 값이 없으면 [완료]) */
const modeBar = (m) => '<div class="bb-m">' + (m.on ? '<span class="bb-n">' + (m.n ? "바꾼 값 " + m.n + "개" : "편집 중") + '</span>' + (m.n ? '<button type="button" class="ak-b" data-bb="cancel">취소</button>' : "") + '<button type="button" class="ak-b ok" data-bb="save">' + (m.n ? "저장" : "완료") + "</button>" : '<button type="button" class="ak-b" data-bb="edit">편집</button>') + "</div>";
export const bottombar = (keys, mode) => '<div class="bb" data-part="하단바">' + (mode ? modeBar(mode) : "") + keys.map((k) => "<span><kbd>" + esc(k[0]) + "</kbd>" + esc(k[1]) + "</span>").join("") + "</div>";
