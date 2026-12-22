// 채팅 칸(오른쪽) — 접힘 = 아이콘 줄, 펴짐 = 지금 화면의 스레드(머리 · 대화 자리 · 입력 칸). chat({ open, nar, name, path, icon }) → 글 · nar = 좁은 꼴(접힘 줄 없음 — 상단바 채팅 아이콘으로 엶)
//   눌림 이름(data-act): chat(펴기 · 접기)
// 원본: project/Full.dc.html ▼틀:채팅 227~346줄 — 접힘 줄 337~344 · 스레드 머리 243~249 · 대화 자리 254~256 · 입력 칸 294~303
// 지금 없는 것(모양만 · 눌러도 일 없음): 채팅 목록 · 대화 안 검색 · 알림 끄기 · 입력 도구 · 화면 가리키기 · 발송 · 폭 끌기 — 채팅 데이터를 서버에 붙이는 판에서 채움
import { css, esc } from "../core/dom.js?v=9da8862e";
import { icon } from "../icons/icon.js?v=9da8862e";
export const chatCss = css`
@keyframes chatfade{from{opacity:0}to{opacity:1}}
.ch{grid-column:3;grid-row:2;display:flex;min-height:0;min-width:0}
.ch aside{animation:chatfade var(--시간-빠름) ease-out;flex:none;box-sizing:border-box;display:flex;flex-direction:column;background:var(--회색-1);border-left:var(--선-구분)}
@media (prefers-reduced-motion:reduce){.ch aside{animation:none}}
.ch-rail{width:var(--크기-64);align-items:center;gap:var(--간격-10);padding:var(--간격-칸여백) 0;overflow:hidden}
.ch-all{width:var(--크기-40);height:var(--크기-40);border:var(--선-점선);border-radius:var(--모서리-큰);background:transparent;cursor:pointer;color:var(--회색-6);font-size:var(--글자-13);line-height:1;font-family:inherit}
.ch-open{position:relative;width:100%;min-height:0}
.ch-head{position:relative;z-index:var(--층-채팅-머리);padding:var(--간격-칸여백) var(--간격-20) var(--간격-기본);background:var(--회색-1);display:flex;flex-direction:column;gap:var(--간격-기본);border-bottom:var(--선-구분)}
.ch-top{display:flex;align-items:center;justify-content:space-between;height:var(--크기-36)}
.ch-top .tbn{margin-right:calc(var(--간격-6) * -1)}
.ch-back{height:var(--크기-36);padding:0 var(--간격-기본) 0 0;border:0;border-radius:var(--모서리-기본);background:transparent;cursor:pointer;font-family:inherit;font-size:var(--글자-14);font-weight:var(--굵기-500);color:var(--회색-8);display:flex;align-items:center;gap:var(--간격-2)}
.ch-th{display:flex;align-items:center;gap:var(--간격-10)}
.ch-ic{width:var(--크기-36);height:var(--크기-36);flex:none;border-radius:var(--모서리-10);background:var(--강조-연함);color:var(--강조-진함);display:flex;align-items:center;justify-content:center}
.ch-nm{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.35}
.ch-go{align-self:flex-start;max-width:100%;min-width:0;display:inline-flex;align-items:center;gap:var(--간격-붙임);padding:0;border:0;background:transparent;font-family:inherit;font-size:var(--글자-14);font-weight:var(--굵기-700);color:var(--회색-9);cursor:pointer;text-align:left}
.ch-go span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-go svg{flex:none;color:var(--회색-6)}
.ch-path{font-size:var(--글자-12);color:var(--회색-6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-ib{width:var(--크기-36);height:var(--크기-36);flex:none;border:0;border-radius:var(--모서리-기본);background:transparent;cursor:pointer;color:var(--회색-8);display:flex;align-items:center;justify-content:center}
.ch-scroll{scrollbar-gutter:stable;flex:1;min-height:0;overflow:auto;padding:var(--간격-칸여백) var(--간격-묶음);display:flex;flex-direction:column;gap:var(--간격-10)}
.ch-none{border:var(--선-점선);border-radius:var(--모서리-큰);padding:var(--간격-틀) var(--간격-묶음);text-align:center;font-size:var(--글자-13);line-height:1.7;color:var(--회색-6)}
.ch-none b{display:block;font-size:var(--글자-14);font-weight:var(--굵기-700);color:var(--회색-9);margin-bottom:var(--간격-붙임)}
.ch-write{position:relative;z-index:var(--층-고정);padding:var(--간격-칸여백) var(--간격-묶음) var(--간격-묶음);border-top:var(--선-구분);background:var(--회색-1);display:flex;flex-direction:column;gap:var(--간격-기본)}
.ch-box{position:relative;box-sizing:border-box;border:var(--선-테두리);border-radius:var(--모서리-큰);background:var(--회색-1);display:flex;flex-direction:column}
.ch-in{width:100%;height:var(--크기-44);box-sizing:border-box;border:0;outline:none;background:transparent;border-radius:var(--모서리-큰) var(--모서리-큰) 0 0;padding:var(--간격-10) var(--간격-칸여백) var(--간격-기본);font-size:var(--글자-14);line-height:var(--줄-21);font-family:inherit;resize:none;overflow-y:auto;display:block}
.ch-tools{display:flex;align-items:center;gap:var(--간격-2);padding:0 var(--간격-기본) var(--간격-기본) var(--간격-3)}
.ch-tools i{flex:1}
.ch-point{white-space:nowrap;flex:none;height:var(--크기-28);display:flex;align-items:center;gap:var(--간격-붙임);padding:0 var(--간격-9) 0 var(--간격-7);border:0;border-radius:var(--모서리-14);background:var(--강조-연한바탕);color:var(--강조);font-family:inherit;font-size:var(--글자-12);font-weight:var(--굵기-500);cursor:pointer}
.ch-point svg{flex:none;position:relative;top:var(--간격-1)}
.ch-send{flex:none;width:var(--크기-40);height:var(--크기-40);border:0;border-radius:var(--모서리-둥근);background:var(--틀-고리);color:var(--채팅-발송-꺼짐);cursor:default;display:flex;align-items:center;justify-content:center}
[data-root][data-nar="1"] .ch-open{position:fixed;inset:0;width:auto;border-left:0;z-index:var(--층-시트)}
`;
const rail = () => '<aside class="ch-rail" aria-label="채팅 스레드 목록 (접힘)"><button type="button" class="tbn mid" data-act="chat" aria-label="채팅 펴기" title="채팅 펴기 (Alt+\\)">' + icon("unfold", 18, 2) + '</button><button type="button" class="ch-all" aria-label="전체 스레드 보기">전체</button></aside>';
const open = (o) => '<aside class="ch-open" aria-label="채팅 · 항목별 스레드"><div class="ch-head"><div class="ch-top"><button type="button" class="ch-back">' + icon("left", 18, 2) + '채팅 목록</button><button type="button" class="tbn mid" data-act="chat" aria-label="채팅 접기" title="채팅 접기 (Alt+\\)">' + icon("fold", 18, 2) + "</button></div>" +
  '<div class="ch-th"><span class="ch-ic">' + icon(o.icon, 18) + '</span><span class="ch-nm"><button type="button" class="ch-go" aria-label="' + esc(o.name) + ' 열기"><span>' + esc(o.name) + "</span>" + icon("open", 12, 2.2) + '</button><span class="ch-path">' + esc(o.path) + "</span></span>" +
  '<button type="button" class="ch-ib" aria-pressed="false" aria-label="대화 안 검색" title="대화 안 검색">' + icon("search", 18, 2) + '</button><button type="button" class="ch-ib" aria-pressed="false" aria-label="이 스레드 알림 켜짐 (누르면 끄기)">' + icon("sound", 18) + "</button></div></div>" +
  '<div class="ch-scroll"><div class="ch-none"><b>아직 대화가 없습니다</b>첫 댓글을 남겨 보세요.<br>@로 사람이나 정보를 연결할 수 있습니다.</div></div>' +
  '<div class="ch-write"><div class="ch-box">' + '<textarea class="ch-in" aria-label="댓글 입력" placeholder="댓글 작성…"></textarea>' +
  '<div class="ch-tools"><button type="button" class="ch-ib" aria-haspopup="menu" aria-expanded="false" aria-label="입력 도구 (사진·파일·멘션)">' + icon("plus", 18, 2) + '</button><button type="button" class="ch-point">' + icon("target", 14, 2) + '화면 가리키기</button><i></i><button type="button" class="ch-send" disabled aria-label="발송">' + icon("up", 18, 2) + "</button></div></div></div></aside>";
export const chat = (o) => '<div class="ch" data-part="채팅 칸">' + (o.open ? open(o) : o.nar ? "" : rail()) + "</div>";
