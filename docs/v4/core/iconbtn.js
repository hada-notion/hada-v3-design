// 아이콘 단추(.tbn) 모양 한 곳 — 상단바 · 채팅창 머리 · 페이지 도구 단추가 같이 쓴다. 크기: big 40 · mid 36, flat = 안 여백 없음
// 원본: project/Full.dc.html ▼틀:위(상단 바 단추) · ▼틀:css 82~85줄(.tbn 올림 · 눌림)
import { css } from "./dom.js?v=8b5d25c7";
export const iconBtnCss = css`
.tbn{flex:none;border:0;border-radius:var(--모서리-기본);background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--회색-8);transition:background var(--시간-빠름),transform var(--시간-빠름)}
.tbn.big{width:var(--크기-40);height:var(--크기-40)}
.tbn.mid{width:var(--크기-36);height:var(--크기-36)}
.tbn.flat{padding:0}
.tbn:hover{background:var(--회색-2)}
.tbn:active{background:var(--회색-3);transform:scale(.92)}
.tbn[aria-disabled="true"]{opacity:.35;cursor:default}
.tbn[aria-disabled="true"]:hover,.tbn[aria-disabled="true"]:active{background:transparent;transform:none}
`;
