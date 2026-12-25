// 프로필 단추 · 프로필 메뉴 — 상단바 오른쪽 끝과 입구(관 선택) 머리줄이 같이 부른다.
//   profileBtn({ name, init, img, open }) · profileMenu({ name, init, img, mail, role, tone, where }) → 글
//   눌림 이름(data-act): prof(단추) · profx(닫기 바탕 · 내 프로필 · 내 알림 설정 · 하다에 문의하기) · logout
// 원본: project/Full.dc.html ▼틀:위 122줄(prof-btn) · 126~141줄(prof-menu)
import { css, esc } from "../core/dom.js?v=5a13299d";
import { icon } from "../icons/icon.js?v=5a13299d";
import { shut, box, line } from "./popover.js?v=5a13299d";
export const profileCss = css`
.pf-btn{height:var(--크기-44);display:flex;align-items:center;gap:var(--간격-기본);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;cursor:pointer;font-family:inherit}
.pf-btn[aria-expanded="true"]{background:var(--회색-2)}
.pf-btn>svg{color:var(--회색-6)}
.pf-face{--img:none;width:var(--크기-32);height:var(--크기-32);border-radius:var(--모서리-둥근);background:var(--강조);background-image:var(--img);background-size:cover;background-position:center;color:var(--회색-1);display:flex;align-items:center;justify-content:center;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기)}
.pf-name{font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);white-space:nowrap}
[data-vw="phone"] .pf-btn{padding:0 var(--간격-붙임)}
[data-vw="phone"] .pf-btn>:is(.pf-name,svg){display:none}
.pf-menu{right:var(--간격-묶음);top:var(--틀-상단);width:var(--크기-280);color:var(--회색-9);font-family:var(--글꼴-기본)}
.pf-who{display:flex;align-items:center;gap:var(--간격-칸여백);padding:var(--간격-칸여백) var(--간격-칸여백) var(--간격-칸여백)}
.pf-who .pf-face{--img:none;width:var(--크기-44);height:var(--크기-44);flex:none;font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기)}
.pf-id{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4}
.pf-id b{font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기)}
.pf-id span{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-role{padding:var(--간격-붙임) var(--간격-기본);border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기)}
.pf-where{margin:0 var(--간격-칸여백) var(--간격-기본);padding:var(--간격-기본) var(--간격-칸여백);border-radius:var(--모서리-4);background:var(--바탕-종이);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6);line-height:1.5}
.pf-item{box-sizing:border-box;width:100%;height:var(--크기-40);display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:inherit;text-align:left;cursor:pointer}
.pf-item i{flex:1}
.pf-item small{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
`;
const face = (o) => '<span class="pf-face"' + (o.img ? ' style="--img:url(&quot;' + esc(o.img) + '&quot;)"' : "") + ">" + (o.img ? "" : esc(o.init)) + "</span>";
export const profileBtn = (o) => '<button type="button" class="pf-btn" data-part="프로필 단추" data-act="prof" aria-haspopup="menu" aria-expanded="' + (o.open ? "true" : "false") + '" aria-label="내 프로필 메뉴">' + face(o) + '<span class="pf-name">' + esc(o.name) + "</span>" + icon("down", 16, 2) + "</button>";
const item = (act, ic, label, note, wait) => '<button type="button" role="menuitem" class="pf-item" data-act="' + act + '"' + (wait ? ' data-wait="' + label + '"' : "") + ">" + icon(ic, 18) + label + (note ? "<i></i><small>" + note + "</small>" : "") + "</button>";
export const profileMenu = (o) => shut("profx") + box("내 프로필", '<div class="pf-who">' + face(o) + '<span class="pf-id"><b>' + esc(o.name) + "</b><span>" + esc(o.mail) + '</span></span><span class="pf-role" style="--bg:var(--' + o.tone[0] + ");--ink:var(--" + o.tone[1] + ')">' + esc(o.role) + "</span></div>" +
  '<div class="pf-where">' + esc((o.aca || "학원") + " · " + o.where) + "<br>Google 계정으로 로그인됨</div>" +
  item("profx", "user", "내 프로필", "", true) + item("profx", "bell", "내 알림 설정", "나에게 오는 알림", true) + item("profx", "chat", "하다에 문의하기", "", true) +
  line() + item("logout", "out", "로그아웃"), "pf-menu", "프로필 메뉴");
