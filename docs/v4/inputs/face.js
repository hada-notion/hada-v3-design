// 닫힌 입력기 얼굴이 같이 쓰는 모양 — 초점 · 열림 고리, 한 줄 말줄임(색 · 고르기 판 · 시간 격자 · 주간 시각 틀)
import { css } from "../core/dom.js?v=a913827e";

export const faceCss = css`
.in-pf:focus-visible,.in-pf.on,.in-c:focus-visible,.in-c.open,.pk.on{background:var(--회색-1)}
.in-pf:focus-visible,.in-pf.on,.in-c:focus-visible,.in-c.open,.pk.on:not(.sz-cell){box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.in-pf-t,.in-c-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
`;
