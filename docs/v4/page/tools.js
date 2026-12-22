// 도구 단추(탭 줄 오른쪽) + 보기 설정 줄(탭 줄 아래 — 설정 단추로 여닫음).
//   toolBtns({ keys [단추 이름 …], on { settings, aside }, add 추가 단추 이름표 }) → 글 · 단추 이름: search · settings · print · add · more · aside(늘 맨 끝)
//   toolRow() → 보기 설정 줄 글: 초기화 · 저장 | 필터 · 정렬 · 그룹화 · 숨기기 · 레이아웃(글자 없이 아이콘만 — 레이아웃 고르기는 레이아웃 단추 안)
//   눌림 이름(data-pg): tool(data-k = 단추 이름) · view(data-k = reset · save · filter · sort · group · hide · layout)
// 원본: tools/menus/parts/title-row.html 도구 단추(36 · 아이콘 18 · 사이 4 · 눌린 꼴 = 강조 연한 바탕 + 강조 글자) · tools/parts/tpl/tool-sbrow.html(보기 설정 줄 높이 42 · 단추 32 · 아이콘 16 · 초기화 · 저장 · 가름선)
// 자리 기준: 서버 저장소 docs/결정/화면/머리접기-보조창-단추.md(보조창 단추 = 도구 단추 맨 끝) · 보기설정-줄-아이콘.md(아이콘만 · 초기화 · 저장과 도구 단추가 한 줄)
// 지금 일이 있는 단추: settings(보기 설정 줄 여닫기) · aside(보조창 여닫기). 나머지는 단추만 제자리에 있다.
import { css, esc } from "../core/dom.js";
import { icon } from "../icons/icon.js";
export const toolsCss = css`
.pl{flex:none;margin-left:auto;display:flex;align-items:center;gap:var(--간격-붙임);padding-bottom:var(--간격-붙임)}
.pl-b[aria-pressed="true"],.pl-b[aria-pressed="true"]:hover{background:var(--강조-연한바탕);color:var(--강조)}
.ps{height:var(--크기-42);box-sizing:border-box;margin:calc(var(--간격-20) * -1) calc(var(--간격-틀) * -1) 0;padding:0 var(--간격-틀);border-top:var(--선-구분);display:flex;align-items:center;justify-content:flex-end;gap:var(--간격-붙임)}
.ps-b{width:var(--크기-32);height:var(--크기-32);flex:none;padding:0;border:0;border-radius:var(--모서리-8);background:transparent;color:var(--회색-8);display:flex;align-items:center;justify-content:center;cursor:pointer}
.ps-t{height:var(--크기-32);box-sizing:border-box;padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-8);background:transparent;font-family:inherit;font-size:var(--글자-13);color:var(--회색-6);white-space:nowrap;cursor:pointer}
.ps-t.main{background:var(--강조);font-weight:var(--굵기-500);color:var(--회색-1)}
.ps-bar{width:var(--선-1);height:var(--크기-20);flex:none;background:var(--틀-고리);margin:0 var(--간격-기본)}
`;
const BTN = {
  search: (o) => ["search", "검색 (Ctrl+F)", ""],
  settings: (o) => ["sliders", "보기 설정", o.on.settings],
  print: (o) => ["print", "인쇄", ""],
  add: (o) => ["plus", o.add || "추가", ""],
  more: (o) => ["more", "더 보기", ""],
  aside: (o) => ["panel", (o.on.aside ? "보조창 닫기" : "보조창 열기") + " (Alt+])", o.on.aside],
};
export const toolBtns = (o) => '<div class="pl" data-part="도구 단추">' + o.keys.map((k) => { const [ic, label, on] = BTN[k](o);
  return '<button type="button" class="tbn mid pl-b" data-pg="tool" data-k="' + k + '" aria-label="' + esc(label) + '" title="' + esc(label) + '"' + (on === "" ? "" : ' aria-pressed="' + (on ? "true" : "false") + '"') + ">" + icon(ic, 18) + "</button>"; }).join("") + "</div>";
const VIEW = [["filter", "filter", "필터"], ["sort", "sort", "정렬"], ["group", "layers", "그룹화"], ["hide", "eye", "숨기기"], ["layout", "table", "레이아웃"]];
export const toolRow = () => '<div class="ps" role="toolbar" aria-label="보기 설정">' +
  '<button type="button" class="ps-t" data-pg="view" data-k="reset" aria-label="변경된 도구 모두 초기화">초기화</button><button type="button" class="ps-t main" data-pg="view" data-k="save" aria-label="변경된 도구 모두 저장">저장</button><span class="ps-bar" aria-hidden="true"></span>' +
  VIEW.map(([k, ic, label]) => '<button type="button" class="ps-b" data-pg="view" data-k="' + k + '" aria-label="' + label + '" title="' + label + '" aria-pressed="false">' + icon(ic, 16) + "</button>").join("") + "</div>";
