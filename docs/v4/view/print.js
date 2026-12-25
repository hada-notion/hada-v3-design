// 인쇄 — 미리보기 창 하나(보이는 종이 = 인쇄되는 종이). 무엇의 목록인지 모른다(제목 · 열 · 글은 부르는 쪽).
//   printOut({ title, sub 흐린 글, sign { place 관 이름, name 인쇄한 사람 },
//              table { cols [{ label, right 오른쪽 맞춤, fix 줄을 바꾸지 않을 칸, tel 연락처 칸, on 처음에 켤 것인가 }], rows [[글]], sum [글] 합계 줄(없어도 됨) }
//              또는 sheet 그린 글(캘린더 한 장 — A4 가로)
//              또는 sheets [{ title, name 고르는 이름, sub, html }] 부마다 새 장(A4 가로 — 인쇄할 부를 고를 수 있음)
//              또는 card [{ title, rows [[이름, 글]] }] }) — 표 = A4 가로(열을 고를 수 있음), card = 한 줄의 정보(A4 세로)
//   인쇄 · PDF 는 브라우저의 인쇄 창이 함(그 창의 '대상'에서 PDF 저장). 인쇄할 때는 종이만 남기고 화면의 나머지를 숨김 · 표 머리는 쪽마다 되풀이
// 모양 · 규칙 원본: tools/parts/tpl/print-dialog.html · tools/menus/parts/core/06-js.txt prVals(표에 표시할 열 · 머리글 · 쪽 번호 · 연락처 알림). 대상 = 지금 보이는 전체 — 서버 저장소 docs/결정/화면/표-체크-없음.md
import { askCss } from "../core/ask.js?v=381ec3a4";
import { css, esc, style } from "../core/dom.js?v=381ec3a4";
import { icon } from "../icons/icon.js?v=381ec3a4";
import { N } from "../values/values.js?v=381ec3a4";
import { checkCell } from "../inputs/check/draw.js?v=381ec3a4";

const printCss = css`
.pr{padding:var(--간격-틀);box-sizing:border-box;font-size:var(--글자-14)}
.pr-w{width:100%;height:100%;box-sizing:border-box;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-창);display:flex;flex-direction:column;overflow:hidden}
.pr-h{height:var(--크기-56);flex:none;padding:0 var(--간격-틀);display:flex;align-items:center;border-bottom:var(--선-구분);font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기)}
.pr-m{flex:1;min-height:0;display:flex}
.pr-v{flex:1;min-width:0;overflow:auto;background:var(--회색-2);padding:var(--간격-틀)}
.pr-p{box-sizing:border-box;width:297mm;min-height:210mm;margin:0 auto;padding:12mm;background:var(--회색-1)}
.pr-p>.cx{display:block;overflow:visible}
.pr-p .cx-t{height:calc(var(--크기-20) * 24)}
.pr-b+.pr-b{margin-top:var(--간격-틀);padding-top:var(--간격-틀);border-top:var(--선-점선);break-before:page}
.pr-b thead,.pr-p .cr thead{display:table-header-group}
.pr-p .cr :is(th,td){position:static;height:auto;padding:var(--간격-붙임);text-align:center;vertical-align:middle}
.pr-p .cr tr>th:first-child{text-align:left}
.pr-p.card{width:210mm;min-height:297mm}
.pr-g{display:flex;justify-content:space-between;padding-bottom:var(--간격-기본);border-bottom:var(--선-테두리);font-size:var(--글자-11);color:var(--회색-6)}
.pr-t{padding:var(--간격-칸여백) 0;font-size:var(--글자-20);font-weight:var(--굵기-700)}
.pr-t>span{margin-left:var(--간격-기본);font-size:var(--글자-11);font-weight:var(--굵기-500);color:var(--회색-6)}
.pr-p table{width:100%;border-collapse:collapse;font-size:var(--글자-12)}
.pr-p.many table{font-size:var(--글자-10)}
.pr-p th,.pr-p td{padding:var(--간격-붙임) var(--간격-기본);border:var(--선-테두리);text-align:left;vertical-align:top;word-break:keep-all;overflow-wrap:break-word;white-space:pre-line}
.pr-p th{background:var(--바탕-종이);font-weight:var(--굵기-600)}
.pr-p .r{text-align:right}
.pr-p td.f{white-space:nowrap}
.pr-p tr{break-inside:avoid}
.pr-p tr.s td{font-weight:var(--굵기-700)}
.pr-p h2{margin:var(--간격-묶음) 0 var(--간격-기본);font-size:var(--글자-13);font-weight:var(--굵기-700);break-after:avoid}
.pr-p.card th{width:30%}
.pr-o{width:var(--크기-280);flex:none;box-sizing:border-box;overflow-y:auto;padding:var(--간격-묶음) var(--간격-틀);border-left:var(--선-구분)}
.pr-l{padding:var(--간격-기본) 0;font-size:var(--글자-13);font-weight:var(--굵기-700)}
.pr-c{min-height:var(--크기-32);display:flex;align-items:center;gap:var(--간격-기본);cursor:pointer}
.pr-c:focus-visible{outline:none;background:var(--회색-2)}
.pr-n{margin:var(--간격-기본) 0;padding:var(--간격-칸여백);border-radius:var(--모서리-4);background:var(--주황-2);color:var(--주황-7);font-size:var(--글자-12)}
.pr-n[hidden]{display:none}
.pr-f{flex:none;padding:var(--간격-칸여백) var(--간격-틀);display:flex;justify-content:flex-end;gap:var(--간격-기본);border-top:var(--선-구분)}
@media print{
.pr-b+.pr-b{margin-top:0;padding-top:0;border-top:0}
html,body{height:auto;overflow:visible}
body>:not(.pr){display:none}
.pr,.pr-w,.pr-m,.pr-v,.pr-p,.pr-p.card{display:block;position:static;width:auto;max-width:none;height:auto;min-height:0;padding:0;overflow:visible;background:transparent;box-shadow:none;border-radius:0}
.pr-p{zoom:1!important}
.pr-h,.pr-o,.pr-f{display:none}
.pr{print-color-adjust:exact;-webkit-print-color-adjust:exact}
}
`;
const MANY = 8;   /* 이보다 열이 많으면 작은 글자 */
const day = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }).replace(/-/g, ".");

export function printOut(o) {
  style(askCss); style(printCss);
  const el = document.createElement("div"), was = document.activeElement, C = o.sheets ? o.sheets.map((x) => ({ label: x.name, on: true })) : o.table ? o.table.cols : [], on = C.map((c) => c.on), opt = { head: true, page: true }; el.className = "ak pr";
  const boxes = (L) => L.map(([k, label, v]) => '<div class="pr-c" role="checkbox" tabindex="0" data-k="' + k + '" aria-checked="' + v + '">' + checkCell({}, v) + esc(label) + "</div>").join("");
  const tr = (tag, L, cls) => "<tr" + (cls ? ' class="' + cls + '"' : "") + ">" + L.map((t, i) => (on[i] ? "<" + tag + ' class="' + (C[i].right ? "r " : "") + (C[i].fix ? "f" : "") + '">' + esc(t) + "</" + tag + ">" : "")).join("") + "</tr>";
  const body = () => (o.table ? "<table><thead>" + tr("th", C.map((c) => c.label)) + "</thead><tbody>" + (o.table.sum ? tr("td", o.table.sum, "s") : "") + o.table.rows.map((r) => tr("td", r)).join("") + "</tbody></table>"
    : o.sheet || o.card.map((g) => "<h2>" + esc(g.title) + "</h2><table>" + g.rows.map(([k, t]) => "<tr><th>" + esc(k) + "</th><td>" + esc(t) + "</td></tr>").join("") + "</table>").join(""));
  el.innerHTML = '<style></style><div class="pr-w" role="dialog" aria-modal="true" aria-label="인쇄 미리보기"><div class="pr-h">인쇄 미리보기</div><div class="pr-m"><div class="pr-v" tabindex="0" aria-label="미리보기"><div class="pr-p"></div></div><div class="pr-o"></div></div><div class="pr-f"><button type="button" class="ak-b">' + icon("x", 16, 2) + '취소</button><button type="button" class="ak-b ok">' + icon("print", 16, 2) + "인쇄</button></div></div>";
  const q = (s) => el.querySelector(s), paper = q(".pr-p"), side = q(".pr-o"), [no, ok] = el.querySelectorAll(".ak-b");
  function draw() {
    const n = on.filter(Boolean).length, at = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    q("style").textContent = "@page{size:A4 " + (o.card ? "portrait" : "landscape") + ";margin:12mm" + (opt.page ? ';@bottom-center{content:counter(page) " / " counter(pages);font:9pt sans-serif}' : "") + "}";
    paper.className = "pr-p" + (o.card ? " card" : !o.sheets && n > MANY ? " many" : "");
    const top = (x) => (opt.head ? '<div class="pr-g"><span>' + esc(o.sign.place) + "</span><span>" + esc(day() + (o.sign.name ? " · " + o.sign.name : "")) + "</span></div>" : "") + '<div class="pr-t">' + esc(x.title) + (x.sub ? "<span>" + esc(x.sub) + "</span>" : "") + "</div>";
    paper.innerHTML = o.sheets ? o.sheets.filter((x, i) => on[i]).map((x) => '<section class="pr-b">' + top(x) + x.html + "</section>").join("") : top(o) + body();
    side.innerHTML = (C.length ? '<div class="pr-l">' + (o.sheets ? "인쇄할 부 · 한 부에 한 장씩" : "표에 넣을 열") + "</div>" + boxes(C.map((c, i) => [i, c.label, on[i]])) + '<div class="pr-n" role="status"' + (C.some((c, i) => c.tel && on[i]) ? "" : " hidden") + ">연락처가 들어 있습니다. 인쇄물을 두는 곳에 주의하세요</div>" : "") + '<div class="pr-l">페이지</div>' + boxes([["head", "머리글(관 · 날짜 · 인쇄한 사람)", opt.head], ["page", "쪽 번호", opt.page]]);
    paper.style.zoom = 1; const room = (paper.querySelector(".pr-t") || paper).offsetWidth; paper.querySelectorAll(o.sheets ? "table" : "table:first-of-type").forEach((tb) => { if (tb.offsetWidth > room) tb.style.zoom = (room / tb.offsetWidth) * 0.98; });   /* 열이 많아 넘치면 표만 줄임(글자 폭 어림의 차이만큼 조금 더) */
    paper.style.zoom = Math.min(1, (paper.parentElement.clientWidth - N["간격-틀"] * 2) / paper.offsetWidth);   /* 종이 폭이 다 보이게 */
    if (at) { const b = side.querySelector('[data-k="' + at + '"]'); if (b) b.focus(); }
    ok.disabled = !!C.length && !n;
  }
  const end = () => { el.remove(); if (was && was.isConnected) was.focus({ preventScroll: true }); };
  const flip = (b) => { if (!b) return; const k = b.dataset.k; if (k in opt) opt[k] = !opt[k]; else on[k] = !on[k]; draw(); };
  side.onclick = (e) => flip(e.target.closest(".pr-c")); no.onclick = end; ok.onclick = () => window.print(); el.onclick = (e) => { if (e.target === el) end(); };
  el.addEventListener("keydown", (e) => {
    e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); end(); return; } if (e.key === " " || (e.key === "Enter" && e.target.closest(".pr-c"))) { const b = e.target.closest(".pr-c"); if (b) { e.preventDefault(); flip(b); } return; }
    if (e.key !== "Tab") return;
    const L = [...el.querySelectorAll(".ak-b:not(:disabled),.pr-c,.pr-v")], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus();
  });
  document.body.appendChild(el); draw(); ok.focus();
}
