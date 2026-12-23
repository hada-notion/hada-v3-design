// 학부모 보고서의 모양 — 화면 넷(pages.js)이 같이 쓰는 덩이. 값을 받아 글(HTML)을 돌려줌.
//   sec(제목, 옆 글, 안) 구역 · li({ icon, tone, title, sub, right, more, act, v }) 줄 · mark(색, 그림, 글) 꼬리표 · nums([{ label, text, unit, sub, up }]) 숫자 셋 · note(누구, 글) · blank(없음, 언제) · go(글, 누름, 값) 이어 보기
//   누름 이름 = data-a(값 data-v). 크기는 손가락 기준(누르는 칸 44), post({ av, title, sub, big 크게 보일 글, body 이어지는 글, facts [작은 줄], id }) 소식의 게시물 하나 · 구역 사이는 넓게 · 구역 안은 선 하나로 나눔(상자 없음)
// 규칙: 서버 저장소 docs/결정/화면/학부모-보고서-HTML-작업.md · 학부모-보고서-말투-날짜-단추.md. 모양 원본: docs/report
import { css, esc } from "../core/dom.js?v=7184d346";
import { icon } from "../icons/icon.js?v=7184d346";
import { segCss } from "../page/seg.js?v=7184d346";
import { tabsCss } from "../page/tabs.js?v=7184d346";
import { stateCss } from "../page/state.js?v=7184d346";
import { docCss } from "./doc.js?v=7184d346";
import { chartCss } from "./chart.js?v=7184d346";
export const fontCss = '@import url("https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap")';
export const reportCss = segCss + tabsCss + stateCss + docCss + chartCss + css`
body{margin:0;background:var(--회색-1);color:var(--회색-9);font-family:var(--글꼴-기본);font-size:var(--글자-16);-webkit-text-size-adjust:100%}
.rp{min-height:100dvh;padding-bottom:var(--간격-60)}
.rp.in{padding-bottom:calc(var(--간격-88) + env(safe-area-inset-bottom))}
.rp button{font-family:inherit;color:inherit}
.rp :is(button,a):focus-visible{outline:var(--선-초점);outline-offset:calc(var(--선-굵게) * -1)}
.rp-hd{position:sticky;top:0;z-index:var(--층-고정-위);height:var(--틀-상단);box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-붙임);padding:0 var(--간격-기본);border-bottom:var(--선-구분);background:var(--회색-1);font-size:var(--글자-16)}
.rp-ib{flex:none;width:var(--크기-44);height:var(--크기-44);padding:0;border:0;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer}
.rp-ib:disabled{color:var(--회색-3);cursor:default}
.rp-hd>:is(span,b){flex:none;padding:0 var(--간격-기본);font-weight:var(--굵기-400);color:var(--회색-6)}
.rp-hd>b{flex:0 1 auto;min-width:0;font-weight:var(--굵기-700);color:var(--회색-9);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rp-nav{position:fixed;left:0;right:0;bottom:0;z-index:var(--층-고정);display:flex;padding:var(--간격-붙임) var(--간격-붙임) calc(var(--간격-붙임) + env(safe-area-inset-bottom));border-top:var(--선-구분);background:var(--회색-1)}
.rp-nav>*{flex:1;min-width:0;height:var(--크기-52);padding:0;border:0;border-radius:var(--모서리-4);background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--간격-붙임);font-size:var(--글자-12);font-weight:var(--굵기-500);color:var(--회색-6)!important;white-space:nowrap;text-decoration:none;cursor:pointer}
.rp-nav>[aria-current="page"]{font-weight:var(--굵기-700);color:var(--강조)!important}
.rp-m{max-width:var(--창폭-넓은);margin:0 auto;padding:var(--간격-틀)}
.rp h1{margin:0;font-size:var(--글자꼴-큰제목-크기);font-weight:var(--글자꼴-큰제목-굵기);line-height:1.3}
.rp-s1{margin:var(--간격-붙임) 0 var(--간격-묶음);font-size:var(--글자-14);color:var(--회색-6)}
.rp .pt{margin:0 calc(var(--간격-틀) * -1);padding:0 var(--간격-칸여백);border-bottom:var(--선-구분);overflow-x:auto;scrollbar-width:none}
.rp .pt+.rp-s1{margin:var(--간격-묶음) 0 0}
.rp .pt-b{font-size:var(--글자-16)}
.rp .pt-b:disabled{color:var(--회색-3);cursor:default}
.rp-pm{display:flex;align-items:center;justify-content:space-between;margin:var(--간격-기본) calc(var(--간격-칸여백) * -1) 0;font-size:var(--글자-17);font-weight:var(--굵기-700);text-align:center}
.rp-at{margin:0;font-size:var(--글자-13);text-align:center;color:var(--회색-6)}
.rp-s{margin-top:var(--간격-42)}
.rp-s>h2{margin:0;padding-bottom:var(--간격-칸여백);border-bottom:var(--선-구분);display:flex;align-items:baseline;justify-content:space-between;gap:var(--간격-칸여백);font-size:var(--글자-17);font-weight:var(--굵기-700);line-height:1.4;break-after:avoid}
.rp-s>h2>small{font-size:var(--글자-13);font-weight:var(--굵기-400);color:var(--회색-6);text-align:right}
.rp-l{width:100%;box-sizing:border-box;min-height:var(--크기-64);padding:var(--간격-묶음) 0;border:0;border-bottom:var(--선-구분);background:transparent;display:flex;align-items:center;gap:var(--간격-칸여백);font-size:var(--글자-16);text-align:left;break-inside:avoid}
button.rp-l{cursor:pointer}
.rp-i{flex:none;align-self:flex-start;width:var(--크기-36);height:var(--크기-36);border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:var(--글자-13);font-weight:var(--굵기-700)}
.rp-x{flex:1;min-width:0}
.rp-x>b{display:block;font-weight:var(--굵기-600);line-height:1.5;overflow-wrap:anywhere}
.rp-x>span{display:block;margin-top:var(--간격-2);font-size:var(--글자-14);line-height:1.5;color:var(--회색-6);overflow-wrap:anywhere}
.rp-r{flex:none;display:flex;align-items:center;gap:var(--간격-6);white-space:nowrap}
.rp-r:has(>strong){align-self:flex-start;min-height:var(--크기-36)}
.rp-r>strong{font-size:var(--글자-20)}
.rp-r>strong>small,.rp-n small{margin-left:var(--간격-1);font-size:var(--글자-13);font-weight:var(--굵기-500);color:var(--회색-6)}
.rp-r>svg{color:var(--회색-4)}
.rp-tg{flex:none;height:var(--크기-26);padding:0 var(--간격-기본);border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:inline-flex;align-items:center;gap:var(--간격-붙임);font-size:var(--글자-14);font-weight:var(--굵기-600);white-space:nowrap}
.rp-ns{margin-top:var(--간격-틀);padding:var(--간격-20) 0;border:var(--선-구분);border-width:var(--선-1) 0;display:flex;break-inside:avoid}
.rp-s>.rp-ns{margin-top:0;border-top:0}
.rp-n{flex:1;min-width:0;padding-left:var(--간격-묶음);border-left:var(--선-구분)}
.rp-n:first-child{padding-left:0;border-left:0}
.rp-n>*{display:block}
.rp-n>span{font-size:var(--글자-14);color:var(--회색-6)}
.rp-n>b{height:var(--크기-34);margin:var(--간격-6) 0;display:flex;align-items:center;font-size:var(--글자꼴-큰제목-크기);line-height:1;white-space:nowrap}
.rp-n>b.no{font-size:var(--글자-16);font-weight:var(--굵기-500);color:var(--회색-5)}
.rp-n>b>small{align-self:flex-end;padding-bottom:var(--간격-5)}
.rp-n>em{font-size:var(--글자-13);font-style:normal;line-height:1.4;color:var(--회색-6);word-break:keep-all}
.rp-n>em.up{color:var(--초록-6)}
.rp-n>em.dn{color:var(--빨강-7)}
.rp-w{padding:var(--간격-20) 0;border-bottom:var(--선-구분)}
.rp-w>.rp-tg{margin-bottom:var(--간격-칸여백)}
.rp-w>b{display:block;margin-bottom:var(--간격-붙임);font-size:var(--글자-15);font-weight:var(--굵기-600)}
.rp-cut{max-height:calc(var(--글자-16) * 1.7 * 5);overflow:hidden}
.rp-q{margin-top:var(--간격-칸여백);padding:var(--간격-칸여백) var(--간격-묶음);border-radius:var(--모서리-4);background:var(--바탕-종이);line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
.rp-q>small{display:block;font-size:var(--글자-13);color:var(--회색-6)}
.rp-e{padding:var(--간격-20) 0;border-bottom:var(--선-구분);line-height:1.5;color:var(--회색-7)}
.rp-e>small{display:block;font-size:var(--글자-14);color:var(--회색-6)}
.rp-go{min-height:var(--크기-44);padding:0;border:0;background:transparent;display:flex;align-items:center;gap:var(--간격-2);font-size:var(--글자-14);font-weight:var(--굵기-600);color:var(--강조)!important;cursor:pointer}
.rp-bt{width:100%;height:var(--크기-48);margin-top:var(--간격-42);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);display:flex;align-items:center;justify-content:center;gap:var(--간격-기본);font-size:var(--글자-16);font-weight:var(--굵기-600);cursor:pointer}
.rp-d{display:flex;align-items:center;justify-content:space-between;min-height:var(--크기-30);margin-top:var(--간격-틀);font-size:var(--글자-14);font-weight:var(--굵기-600);color:var(--회색-7);break-after:avoid}
.rp-d+.rp-l,.rp-d+.rp-e{border-top:var(--선-구분);margin-top:var(--간격-기본)}
.rp-ch{display:flex;flex-wrap:wrap;gap:var(--간격-기본);padding:var(--간격-칸여백) 0}
.rp-ch>button{height:var(--크기-44);padding:0 var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font-size:var(--글자-14);font-weight:var(--굵기-600);cursor:pointer}
.rp-ch>[aria-pressed="true"]{border-color:var(--강조);background:var(--강조-연함);color:var(--강조)}
/* 점수 견줌 · 진도 막대 */
.rp-b{margin-top:var(--간격-기본);display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:var(--간격-6) var(--간격-칸여백);font-size:var(--글자-13);color:var(--회색-6)}
.rp-b>i{height:var(--크기-8);border-radius:var(--모서리-4);background:linear-gradient(var(--c),var(--c)) 0/var(--w) 100% no-repeat var(--회색-2)}
.rp-b>b{color:var(--회색-9)}
/* 표지 */
.rp-cv{flex:none;width:var(--크기-48);height:var(--크기-64);box-sizing:border-box;border:var(--선-구분);border-radius:var(--모서리-4);background:var(--강조-연함);color:var(--강조-진함);display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:var(--글자-13);font-weight:var(--굵기-700)}
.rp-cv>img{width:100%;height:100%;object-fit:cover}
/* 달력 */
.rp-lg{display:flex;flex-wrap:wrap;gap:var(--간격-칸여백);padding:var(--간격-묶음) 0 var(--간격-칸여백);font-size:var(--글자-13);color:var(--회색-7)}
.rp-lg>span{display:flex;align-items:center;gap:var(--간격-6)}
.rp-lg i{width:var(--크기-8);height:var(--크기-8);border-radius:var(--모서리-원);background:var(--c)}
.rp-c7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center}
.rp-c7.h{padding-bottom:var(--간격-기본);border-bottom:var(--선-구분);font-size:var(--글자-13);color:var(--회색-6)}
.rp-c7 .sun{color:var(--빨강-7)}
.rp-c7 .sat{color:var(--요일-토)}
.rp-c{position:relative;height:var(--크기-52);padding:0;border:0;background:transparent;display:flex;align-items:center;justify-content:center;font-size:var(--글자-15)}
button.rp-c{cursor:pointer}
.rp-c.out{color:var(--회색-3)!important}
.rp-c>b{width:var(--크기-36);height:var(--크기-36);border-radius:var(--모서리-4);background:var(--bg);display:flex;align-items:center;justify-content:center;font-weight:inherit}
.rp-c.has>b{font-weight:var(--굵기-700);color:var(--ink)}
.rp-c.now>b{box-shadow:inset 0 0 0 var(--선-1-5) var(--강조)}
.rp-c[aria-pressed="true"]>b{background:var(--강조);color:var(--회색-1)}
.rp-wk{padding:var(--간격-붙임) 0 var(--간격-기본);border-bottom:var(--선-구분)}
.rp-wk .rp-c{height:var(--크기-34)}
.rp-br{height:var(--크기-20);margin:var(--간격-1) var(--간격-1) 0;padding:0 var(--간격-5);border-radius:var(--모서리-2);background:var(--bg);color:var(--ink);font-size:var(--글자-11);font-weight:var(--굵기-600);line-height:var(--크기-20);text-align:left;overflow:hidden;white-space:nowrap;grid-column:var(--s)/span var(--n)}
/* 소식 — 받은 보고서마다 게시물 하나(대표 261224 "SNS 피드 같은 느낌") */
.rp-fd{max-width:var(--창폭-작은);margin:0 auto}
.rp-av{flex:none;width:var(--크기-36);height:var(--크기-36);border-radius:var(--모서리-원);background:var(--강조-연함);color:var(--강조-진함);display:flex;align-items:center;justify-content:center;font-size:var(--글자-13);font-weight:var(--굵기-700)}
.rp-ft,.rp-p>header{display:flex;align-items:center;gap:var(--간격-칸여백)}
.rp-ft{padding-bottom:var(--간격-틀)}
.rp-ft>.rp-av{width:var(--크기-64);height:var(--크기-64);font-size:var(--글자-20)}
.rp-ft h1{font-size:var(--글자-20)}
.rp-ft .rp-s1{margin-bottom:0}
.rp-p{margin:0 calc(var(--간격-틀) * -1);padding:var(--간격-묶음) var(--간격-틀) var(--간격-기본);border-top:var(--선-구분)}
.rp-p>header>div{min-width:0}
.rp-p>header b{display:block;font-size:var(--글자-15);font-weight:var(--굵기-600);line-height:1.5;overflow-wrap:anywhere}
.rp-p>header small{display:block;font-size:var(--글자-13);color:var(--회색-6)}
.rp-pq{margin:var(--간격-칸여백) calc(var(--간격-틀) * -1) 0;padding:var(--간격-42) var(--간격-틀);background:var(--바탕-종이)}
.rp-pq .rd{font-size:var(--글자-20);font-weight:var(--굵기-500);line-height:1.6}
.rp-pt{margin-top:var(--간격-칸여백)}
.rp-pt>small{display:block;font-size:var(--글자-14);line-height:1.7;color:var(--회색-6)}
/* 대문 */
.rp-hm{margin:calc(var(--간격-틀) * -1) calc(var(--간격-틀) * -1) 0;padding:var(--간격-56) var(--간격-틀) var(--간격-42);background:var(--바탕-종이);border-bottom:var(--선-구분)}
.rp-hm>small{font-size:var(--글자-14);font-weight:var(--굵기-600);color:var(--강조)}
.rp-hm>h1{margin:var(--간격-칸여백) 0;font-size:var(--글자꼴-타이틀-크기);line-height:1.4;word-break:keep-all}
.rp-hm>p{margin:0;font-size:var(--글자-15);line-height:1.6;color:var(--회색-7);word-break:keep-all}
.rp-pr{display:none}
.rp>.st{max-width:var(--창폭-작은);margin:0 auto;padding:var(--간격-88) var(--간격-틀)}
/* 넓은 꼴(폰보다 넓음): 왼쪽 세로 탭 · 가운데 본문 · 대문은 두 단 */
[data-wide="1"] .rp.in{padding:0 0 var(--간격-60) var(--크기-200)}
[data-wide="1"] .in>.rp-hd{margin-left:calc(var(--크기-200) * -1)}
[data-wide="1"] .rp-nav{right:auto;top:var(--틀-상단);width:var(--크기-200);box-sizing:border-box;flex-direction:column;padding:var(--간격-묶음) var(--간격-칸여백);border-top:0;border-right:var(--선-구분)}
[data-wide="1"] .rp-nav>*{flex:none;height:var(--크기-48);flex-direction:row;justify-content:flex-start;gap:var(--간격-칸여백);padding:0 var(--간격-칸여백);font-size:var(--글자-15)}
[data-wide="1"] .rp-nav>[aria-current="page"]{background:var(--강조-연함)}
[data-wide="1"] .rp-m{padding:var(--간격-42) var(--간격-42)}
[data-wide="1"] .rp-hm{margin:0;padding:var(--간격-56) var(--간격-42);border:0;border-radius:var(--모서리-4)}
[data-wide="1"] .rp-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--간격-56);align-items:start}
[data-wide="1"] .rp-c7:not(.h)>.rp-c{height:var(--크기-60)}
@media print{
.rp-hd,.rp-nav,.rp-bt,.rp-go,.rp .pt,.rp-pm,.rp .sg,.rp-at,.rp-m>h1,.rp-s1{display:none!important}
.rp.rp,[data-wide="1"] .rp.in{padding:0}
[data-wide="1"] .rp-m,.rp-m{max-width:none;padding:0}
.rp-cut{max-height:none}
.rp-pr{display:block;padding-bottom:var(--간격-묶음);border-bottom:var(--선-굵게) solid var(--회색-9);line-height:1.6}
.rp-pr>b{display:block;font-size:var(--글자꼴-큰제목-크기)}
*{print-color-adjust:exact;-webkit-print-color-adjust:exact}
}
`;
export const TONE = { good: ["초록-2", "초록-6"], late: ["주황-2", "주황-7"], bad: ["빨강-2", "빨강-7"], plain: ["회색-2", "회색-7"], blue: ["강조-연함", "강조-진함"], violet: ["보라-2", "보라-7"] };
export const tone = (k, more) => ' style="--bg:var(--' + TONE[k][0] + ");--ink:var(--" + TONE[k][1] + ")" + (more || "") + '"';
export const mark = (k, ic, t) => '<span class="rp-tg"' + tone(k) + ">" + (ic ? icon(ic, 14, 2.4) : "") + esc(t) + "</span>";
const STATE = { 출석: ["good", "check", "출석"], 보강: ["good", "check", "보강 출석"], 지각: ["late", "", "지각"], 결석: ["bad", "x", "결석"] };
export const stateWord = (s, raw) => (STATE[s] ? STATE[s][2] : raw || "기록 없음");
export const stateMark = (s, raw) => mark(...(STATE[s] || ["plain", "", raw || "기록 없음"]));
export const sec = (title, side, body) => '<section class="rp-s"><h2>' + esc(title) + (side ? "<small>" + esc(side) + "</small>" : "") + "</h2>" + body + "</section>";
export const li = (o) => { const tag = o.act ? "button" : "div"; return "<" + tag + ' class="rp-l"' + (o.act ? ' type="button" data-a="' + o.act + '" data-v="' + esc(o.v) + '"' + (o.open == null ? "" : ' aria-expanded="' + o.open + '"') : "") + ">" + (o.lead || (o.tone ? '<span class="rp-i"' + tone(o.tone) + ">" + (o.no ? esc(o.no) : icon(o.icon, 20, 1.8)) + "</span>" : "")) + '<div class="rp-x"><b>' + esc(o.title) + "</b>" + (o.sub ? "<span>" + esc(o.sub) + "</span>" : "") + (o.more || "") + "</div>" + (o.right || o.act ? '<div class="rp-r">' + (o.right || "") + (o.act ? icon(o.open == null ? "right" : o.open ? "chevup" : "down", 18, 2) : "") + "</div>" : "") + "</" + tag + ">"; };
export const score = (n) => "<strong>" + (n == null ? "–" : esc(n) + "<small>점</small>") + "</strong>";
export const nums = (L) => (L.length ? '<div class="rp-ns">' + L.map((c) => '<div class="rp-n"><span>' + esc(c.label) + "</span>" + (c.text == null ? '<b class="no">없음</b>' : "<b>" + esc(c.text) + (c.unit ? "<small>" + esc(c.unit) + "</small>" : "") + "</b>") + "<em" + (c.up ? ' class="' + (c.up > 0 ? "up" : "dn") + '"' : "") + ">" + esc(c.sub || "") + "</em></div>").join("") + "</div>" : "");
export const say = (who, t) => (t ? '<div class="rp-q"><small>' + esc(who) + "</small>" + esc(t) + "</div>" : "");
export const blank = (t, sub) => '<div class="rp-e">' + esc(t) + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>";
export const go = (t, act, v) => '<button type="button" class="rp-go" data-a="' + act + '" data-v="' + esc(v) + '">' + esc(t) + icon("right", 16, 2) + "</button>";
export const bars = (L) => '<div class="rp-b">' + L.map(([name, pct, text, c]) => "<span>" + esc(name) + '</span><i style="--w:' + Math.max(0, Math.min(100, pct)) + "%;--c:var(--" + c + ')"></i><b>' + esc(text) + "</b>").join("") + "</div>";
export const pager = (label, prev, next, act) => { const b = (v, ic, tip) => '<button type="button" class="rp-ib" data-a="' + act + '" data-v="' + esc(v || "") + '" aria-label="' + tip + '"' + (v ? "" : " disabled") + ">" + icon(ic, 22, 2) + "</button>"; return '<div class="rp-pm">' + b(prev, "left", "이전") + '<span aria-live="polite">' + esc(label) + "</span>" + b(next, "right", "다음") + "</div>"; };
/* 탭 — L = [{ k, label, n 수, off }] · 누름 pick(data-k = 어느 것, data-v = 값) */
export const pickTabs = (key, L, cur, act = "pick") => '<div class="pt" role="tablist">' + L.map((t) => '<button type="button" class="pt-b" role="tab" data-a="' + act + '" data-k="' + key + '" data-v="' + esc(t.k) + '" aria-selected="' + (t.k === cur) + '"' + (t.off ? " disabled" : "") + ">" + esc(t.label) + (t.n == null ? "" : '<span class="pt-n">' + t.n + "</span>") + "</button>").join("") + "</div>";
const face = (av) => '<span class="rp-av" aria-hidden="true">' + esc(av) + "</span>";
export const feedTop = (av, title, sub) => '<div class="rp-ft">' + face(av) + "<div><h1>" + esc(title) + '</h1><p class="rp-s1">' + esc(sub) + "</p></div></div>";
export const post = (o) => '<article class="rp-p"><header>' + face(o.av) + "<div><b>" + esc(o.title) + "</b><small>" + esc(o.sub) + "</small></div></header>" + (o.big ? '<div class="rp-pq">' + o.big + "</div>" : "") + (o.body ? '<div class="rp-pt">' + o.body + "</div>" : "") + (o.facts.length ? '<div class="rp-pt">' + o.facts.map((t) => "<small>" + esc(t) + "</small>").join("") + "</div>" : "") + go("자세히 보기", "open", o.id) + "</article>";
