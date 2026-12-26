// 표 칸의 닫힌 모습 한 곳 — 입력기가 보이는 꼴(inputs.js 의 cell)에 줄 아이콘 · 추정 값을 얹어 표에 넘길 글(HTML)을 만든다. 표는 이 글을 그리기만 한다.
//   cellAlign(열 선언) → 표 열의 정렬(열 선언의 align 이 먼저, 없으면 입력기가 정한 것 — 숫자 · 금액 · 단위 = 오른쪽)
//   cellHtml(열 선언, 값, { text 글로 본 값, icon 줄 아이콘 { icon, tone }(이름 열에만), mark 이어진 값의 표지 { icon, tone }, links 갈 수 있는 자료 수(이어진 값 = 밑줄 · 0 이면 글자만), est 추정 값 글(있으면 값 대신 흐린 글 '…(추정)'), bad 틀린 값 { t 적힌 글, err 까닭, on 고른 칸 }(적힌 글 그대로 + 빨간 테두리 · 고르면 아래에 까닭) }) → 글(HTML) 또는 null(= 표가 글 그대로)
//   cellWidth(열 선언, 글로 본 값들) → 너비를 정한 열 선언 · cellOpen(열 선언, 표가 준 req, { value 지금 값, of(열) 그 줄의 다른 칸 값, put(값) 저장(범위면 범위의 줄 모두 — req.rows), notice, over(닫힘), esc(버리고 닫힘) }) = 그 칸의 입력기를 열어 표와 이음
// 규칙: 서버 저장소 docs/기준/화면/상태.md 2장(추정 값 = 흐린 글 '(추정)') · docs/결정/화면/줄-아이콘.md
// 모양 원본: tools/parts/tpl/table-grid.html(이름 칸 = 아이콘 상자 + 간격-기본 + 이름) · tools/menus/parts/info-lib.js(ivDim 흐린 글 회색-5)
import { css, esc, style } from "../core/dom.js";
import { rateParts } from "../core/rate.mjs";
import { chips } from "../inputs/pick-board/draw.js";
import { linkWords } from "../core/links.js";
import { people } from "../icons/avatar.js";
import { linked, rowIconCss, rowIcon } from "../icons/rowicon.js";
import { errNote } from "../inputs/text/draw.js";
import { mateOf } from "../inputs/date-board/logic.mjs";
import { EST } from "../paste/own.mjs";
import { inputOf } from "./inputs.js";
import { N } from "../values/values.js";

export const cellCss = css`
.cl-lead{min-width:0;display:flex;align-items:center;gap:var(--간격-붙임)}
.cl-t{min-width:0;overflow:hidden;text-overflow:ellipsis}
.cl-n{flex:none;margin-left:var(--간격-6);white-space:nowrap;color:var(--회색-7)}
.cl-hot{color:var(--주황-7)}
.cl-dim{color:var(--회색-5)}
.cl-bad{position:absolute;inset:var(--칸선);z-index:var(--층-겹침-위);box-shadow:inset 0 0 0 var(--선-1) var(--빨강-7);pointer-events:none}
.ed .cl-bad{display:none}
`;
export const cellAlign = (c) => { const I = inputOf(c); return c.align || (I.align ? I.align(c) : ""); };
/* 너비를 정하지 않은 열 = 열 이름이 다 보이는 너비(글자 수 × 글자 크기 + 칸 여백) — 적어도 그 입력기의 기본 너비. 보이는 값이 더 길면 그 값이 다 보이게(끝은 300 · 긴 글은 520). 이름 열은 줄 아이콘과 넓은 왼쪽 여백만큼 더. 더 좁히는 것은 끌어서, 입력기의 최소 너비(minW — 값이 다 보이는 폭)까지 */
const wide = (t) => { const c = N["글자-14"]; return [...String(t)].reduce((a, x) => a + (x > "\u2e80" ? c : c * 0.62), 0); };   /* 한글 한 자 · 영문 숫자 한 자의 폭 */
export function cellWidth(c, texts = []) {
  const mark = c.who ? N["크기-20"] + N["간격-붙임"] + N["간격-칸여백"] : c.kind || c.link ? N["크기-16"] + N["간격-붙임"] + N["간격-칸여백"] : N["간격-묶음"];   /* 여럿일 때 하나 늘 때마다 */
  const most = c.input === "긴글" ? N["크기-520"] : N["크기-300"], said = Math.ceil(Math.min(most, Math.max(0, ...texts.map((t) => wide(t) + (c.multi ? (String(t).split(", ").length - 1) * mark : 0))) + N["간격-묶음"] + N["간격-칸여백"] + ((c.who ? N["크기-20"] + N["간격-붙임"] : c.kind && c.input === "고르기" || c.link ? N["크기-16"] + N["간격-붙임"] : 0)) + (c.input === "고르기" ? N["간격-묶음"] : 0)));
  const I = inputOf(c), minW = I.minW ? I.minW(c) : 0;
  return Object.assign({ minW, w: Math.max(I.w || N["크기-120"], minW, said, String(c.label).length * N["글자-14"] + N["간격-묶음"] * 2 + N["간격-칸여백"]) + (c.lead ? N["크기-20"] + N["간격-기본"] : 0) }, c);
}
export function cellOpen(c, req, x) {
  const I = inputOf(c); let shut = false;
  if (I.keyless && (req.how === "compose" || req.text !== undefined)) { x.over(); req.close("esc"); return; }   /* 글로 넣는 값이 아닌 칸: 친 글자는 버림 */
  const done = (how) => { shut = true; inp.destroy(); x.over(); req.close(how); };
  const end = (how) => { if (req.rows) x.put(inp.value());   /* 범위 = 한꺼번에: 끝날 때 그 값을 범위 안 그 열 칸에 모두 */ done(how); };
  const inp = I.open(req.host, Object.assign({}, c, mateOf(c, x.of, (k) => !req.rows && x.can(k)), { v: x.value, size: "칸", label: c.label + " 수정", el: req.el }), (f) => {
    if (f.t === "save") { if (!req.rows || shut) x.put(f.v); }   /* shut = 닫은 뒤에 다 올라온 파일 */
    else if (f.t === "enter") end("enter");
    else if (f.t === "next") end("tab");
    else if (f.t === "prev") end("shift-tab");
    else if (f.t === "mate") { done("mate"); x.go(c.pair.key); }
    else if (f.t === "drop") end("blur");
    else if (f.t === "cancel") { done("esc"); x.esc(); }
    else if (f.t === "notice") x.notice(f.text);
  });
  if (req.how === "compose") { inp.send({ type: "focus" }); inp.send({ type: "compose" }); }   /* 한글 조합이 이미 시작됨: 같은 요소에서 그대로 이어 받음 */
  else inp.send({ type: "open", text: req.text });
}
export function cellHtml(c, v, x) {
  const I = inputOf(c), est = x.est || "";
  let h = I.cell ? I.cell(x.notes ? Object.assign({}, c, { notes: x.notes }) : c, v) : null;   /* notes = 이름 뒤에 붙는 글 { 이름: 글 } */
  if ((c.rate || c.as === "rate") && !est && !x.bad && x.text) h = chips(rateParts(I.say ? I.say(c, v) : x.text).map((p) => Object.assign({ dot: p.c !== "없음" }, p)), " · ");   /* 비율 색 규칙: 숫자 조각마다 상태처럼 점 + 글자(core/rate.mjs — 대표 261227 "칩 말고 상태 처럼 점으로") */
  if (c.who && !est && !x.bad && x.text) h = people(x.text);
  else if (c.link && c.input !== "고르기" && x.text && !est && !x.bad) { style(cellCss); h = '<span class="cl-t">' + linkWords(c.kind && I.say ? I.say(c, v) : x.text, x.links) + "</span>" + Object.values(x.notes || {}).map((t) => '<span class="cl-n">' + esc(t) + "</span>").join(""); if (x.mark) h = linked(x.mark, h); }
  if (c.warn && Number(v) > 0) { style(cellCss); h = '<span class="cl-hot">' + (h == null ? esc(x.text) : h) + "</span>"; }   /* 0 이 아니면 눈에 띄게(열 선언의 warn) */
  if (!x.icon && !est && !x.bad) return h;
  [rowIconCss, cellCss].forEach(style);
  if (x.bad) h = '<span class="cl-t">' + esc(x.bad.t) + "</span>";
  else if (est) h = '<span class="cl-t cl-dim">' + esc(est + EST) + "</span>";
  else { if (h == null) h = esc(x.text); if (!h.includes("<")) h = '<span class="cl-t">' + h + "</span>"; }
  if (x.icon && !/class="(lk-m|av)[" ]/.test(h)) h = '<span class="cl-lead">' + rowIcon(x.icon) + h + "</span>";   /* 값에 이미 표지가 있으면(이어진 자료가 이름인 표) 하나만 */
  if (x.bad) h += '<span class="cl-bad">' + (x.bad.on ? errNote(x.bad.err) : "") + "</span>";
  return h;
}
