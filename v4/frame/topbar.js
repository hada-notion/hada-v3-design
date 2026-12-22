// 상단바 — 사이드 메뉴 접기 · 뒤로 · 앞으로 · 되돌리기 · (좁은 꼴) 채팅 아이콘 · 프로필 단추. topbar({ sideOn, sideLabel, prof }) → 글
//   눌림 이름(data-act): side · back · fwd · undo · redo · chat · prof(프로필 부품)
// 원본: project/Full.dc.html ▼틀:위 114~123줄(상단 바) · ▼틀:css 82~85줄(.tbn 올림 · 눌림)
// 지금 없는 것: '지금 작업 중' 단추와 그 창(접속자가 없으면 원본도 숨김 — 접속자 표시는 다음 판)
import { css } from "../core/dom.js";
import { icon } from "../icons/icon.js";
import { profileBtn } from "./profile.js";
export const topbarCss = css`
.tb{grid-column:2 / 4;grid-row:1;box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-기본);padding:0 var(--간격-틀) 0 var(--간격-칸여백);border-bottom:var(--선-구분);background:var(--회색-1)}
.tbn{flex:none;border:0;border-radius:var(--모서리-기본);background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--회색-8);transition:background var(--시간-빠름),transform var(--시간-빠름)}
.tbn.big{width:var(--크기-40);height:var(--크기-40)}
.tbn.mid{width:var(--크기-36);height:var(--크기-36)}
.tbn.flat{padding:0}
.tbn:hover{background:var(--회색-2)}
.tbn:active{background:var(--회색-3);transform:scale(.92)}
.tbn[aria-disabled="true"]{opacity:.35;cursor:default}
.tbn[aria-disabled="true"]:hover,.tbn[aria-disabled="true"]:active{background:transparent;transform:none}
.tb-grp{display:flex;align-items:center;gap:var(--간격-붙임);flex:none}
.tb-bar{width:var(--선-1);height:var(--크기-20);flex:none;background:var(--회색-2-2);margin:0 var(--간격-붙임)}
.tb-bar.tall{flex:0 1 auto;height:var(--크기-24);margin:0;background:var(--틀-고리)}
.tb-gap{flex:1;min-width:0}
.tb .nar-only{display:none;position:relative}
[data-root][data-nar="1"] .tb .nar-only{display:flex}
`;
const btn = (size, act, ic, isz, label, tip, more) => '<button type="button" class="tbn ' + size + '" data-act="' + act + '" aria-label="' + label + '" title="' + tip + '"' + (more || "") + ">" + icon(ic, isz) + "</button>";
export const topbar = (o) => '<header class="tb" data-part="상단 바" aria-label="상단 바 · 이동 경로">' +
  btn("big", "side", "side", 20, o.sideLabel, o.sideLabel + " (Alt+[)", ' aria-pressed="' + (o.sideOn ? "true" : "false") + '"') +
  '<span class="tb-grp" data-part="페이지 이동">' + btn("mid flat", "back", "back", 18, "뒤로", "뒤로 (Alt+←)") + btn("mid flat", "fwd", "fwd", 18, "앞으로", "앞으로 (Alt+→)") + "</span>" +
  '<span class="tb-bar" aria-hidden="true"></span>' +
  '<span class="tb-grp" data-part="되돌리기">' + btn("mid flat", "undo", "undo", 18, "실행 취소", "실행 취소 (Ctrl+Z)", ' aria-disabled="true"') + btn("mid flat", "redo", "redo", 18, "다시 실행", "다시 실행 (Ctrl+Y)", ' aria-disabled="true"') + "</span>" +
  '<span class="tb-gap"></span>' +
  btn("big nar-only", "chat", "chat", 20, "채팅 열기", "채팅 열기 (Alt+\\)", ' data-part="채팅 아이콘"') +
  '<span class="tb-bar tall"></span>' + profileBtn(o.prof) + "</header>";
