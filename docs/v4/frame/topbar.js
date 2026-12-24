// 상단바 — 사이드 메뉴 접기 · 뒤로 · 앞으로 · 되돌리기 · 전체 검색 · (좁은 꼴) 채팅 아이콘 · 접속한 사람 · 프로필 단추. topbar({ sideOn, sideLabel, prof, on { list 접속한 사람들, open }, hist { undo, redo } 되돌릴 것 · 다시 할 것이 있음 }) → 글
//   눌림 이름(data-act): side · back · fwd · undo · redo · chat · find(frame/find.js) · online(frame/online.js) · prof(프로필 부품)
// 원본: project/Full.dc.html ▼틀:위 114~123줄(상단 바) · 아이콘 단추(.tbn) 모양은 core/iconbtn.js
import { css } from "../core/dom.js?v=558ed5f5";
import { icon } from "../icons/icon.js?v=558ed5f5";
import { profileBtn } from "./profile.js?v=558ed5f5";
import { findBtn } from "./find.js?v=558ed5f5";
import { onlineBtn } from "./online.js?v=558ed5f5";
export const topbarCss = css`
.tb{grid-column:2 / 4;grid-row:1;box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-기본);padding:0 var(--간격-틀) 0 var(--간격-칸여백);border-bottom:var(--선-구분);background:var(--회색-1)}
.tb-grp{display:flex;align-items:center;gap:var(--간격-붙임);flex:none}
.tb-bar{width:var(--선-1);height:var(--크기-20);flex:none;background:var(--회색-2-2);margin:0 var(--간격-붙임)}
.tb-bar.tall{flex:0 1 auto;height:var(--크기-24);margin:0;background:var(--틀-고리)}
.tb-gap{flex:1;min-width:0}
[data-vw="phone"] .tb{gap:0}
[data-vw="phone"] .tb-bar{display:none}
.tb .nar-only{display:none;position:relative}
[data-root][data-nar="1"] .tb .nar-only{display:flex}
`;
const btn = (size, act, ic, isz, label, tip, more) => '<button type="button" class="tbn ' + size + '" data-act="' + act + '" aria-label="' + label + '" title="' + tip + '"' + (more || "") + ">" + icon(ic, isz) + "</button>";
const off = (on) => (on ? "" : ' aria-disabled="true"');
export const topbar = (o) => '<header class="tb" data-part="상단 바" aria-label="상단 바 · 이동 경로">' +
  btn("big", "side", "side", 20, o.sideLabel, o.sideLabel + " (Alt+[)", ' aria-pressed="' + (o.sideOn ? "true" : "false") + '"') +
  '<span class="tb-grp" data-part="페이지 이동">' + btn("mid flat", "back", "back", 18, "뒤로", "뒤로 (Alt+←)") + btn("mid flat", "fwd", "fwd", 18, "앞으로", "앞으로 (Alt+→)") + "</span>" +
  '<span class="tb-bar" aria-hidden="true"></span>' +
  '<span class="tb-grp" data-part="되돌리기">' + btn("mid flat", "undo", "undo", 18, "실행 취소", "실행 취소 (Ctrl+Z)", off(o.hist.undo)) + btn("mid flat", "redo", "redo", 18, "다시 실행", "다시 실행 (Ctrl+Y)", off(o.hist.redo)) + "</span>" +
  '<span class="tb-bar" aria-hidden="true"></span>' + findBtn() + '<span class="tb-gap"></span>' +
  btn("big nar-only", "chat", "chat", 20, "채팅 열기", "채팅 열기 (Alt+\\)", ' data-part="채팅 아이콘"') +
  onlineBtn(o.on.list, o.on.open) + '<span class="tb-bar tall"></span>' + profileBtn(o.prof) + "</header>";
