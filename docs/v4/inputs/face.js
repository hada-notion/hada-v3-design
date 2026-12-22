// 닫힌 입력기 얼굴이 같이 쓰는 모양 — 초점 · 열림 고리, 한 줄 말줄임(색 · 고르기 판)
import { css } from "../core/dom.js?v=680cef95";

export const faceCss = css`
.in-c.open,.pk.on{background:var(--회색-1)}
.in-c.open,.pk.on:not(.sz-cell){box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.in-c-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
`;
