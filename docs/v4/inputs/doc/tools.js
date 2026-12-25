// 편집 도구 — 공용 편집기(hada-doc.js) 하나에 블록 고르기 · 글자 꾸미기 단추를 붙임. 누르는 동안 편집기의 커서는 그대로.
//   docTools(host, ed <hada-doc>) → { destroy() } — 피드에서 쓰는 동안 보조창을 통째로 씀. 「기록」 탭에는 없음(/ 로 고름)
// 규칙: 서버 저장소 docs/결정/화면/보조창이-편집-도구.md
import { css, esc, on, style } from "../../core/dom.js?v=2cb66b96";
import { icon } from "../../icons/icon.js?v=2cb66b96";
import { HANDS } from "./hands.mjs?v=2cb66b96";
import { BLOCKS, COLORS, PUTS, inkCss } from "./logic.mjs?v=2cb66b96";
const toolCss = css`
.dk{display:flex;flex-flow:row wrap;gap:var(--간격-붙임)}
.dk button{display:flex;align-items:center;justify-content:center;gap:var(--간격-기본);width:var(--크기-28);height:var(--크기-28);padding:0;border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:var(--회색-8);cursor:pointer}
.dk button:hover{background:var(--회색-2)}
.dk button[aria-pressed="true"]{background:var(--강조-연함);color:var(--강조-진함)}
.dk button:disabled{cursor:default}
.dk button:disabled:not(.c){color:var(--회색-4);background:transparent}
.dk b{flex:1 0 100%;margin-top:var(--간격-묶음);font-size:var(--글자-12);font-weight:var(--굵기-600);color:var(--회색-6)}
.dk b:first-child{margin-top:0}
.dk .w{flex:1 1 40%;justify-content:flex-start;width:auto;height:var(--크기-36);padding:0 var(--간격-기본);font-size:var(--글자-13)}
.dk .c{font-size:var(--글자-13);font-weight:var(--굵기-600)}
.dk p{flex:1 0 100%;margin:var(--간격-묶음) 0 0;font-size:var(--글자-12);line-height:1.7;color:var(--회색-6)}
`;
const MARKS = [["bold", "docBold", "굵게"], ["italic", "docItalic", "기울임"], ["underline", "docUnder", "밑줄"], ["strikeThrough", "docStrike", "취소선"]];
export function docTools(host, ed) {
  style(toolCss); style(inkCss(".dk button"));
  const b = (k, v, ic, t, more = "") => '<button type="button" data-dk="' + k + '" data-v="' + v + '" title="' + esc(t) + '" aria-label="' + esc(t) + '"' + more + ">" + (ic ? icon(ic, 16) : "A") + (k === "color" ? "" : esc(t)) + "</button>", w = ' class="w"';
  const turns = BLOCKS.map(([t, n, , ic]) => b("turn", t, ic, n, w)).join(""), marks = MARKS.map(([m, ic, n]) => b("mark", m, ic, n, w)).join("") + b("link", "", "docLink", "링크", w), ink = (kind, say) => [["", "기본"]].concat(COLORS).map(([k, n]) => b("color", k, "", say + " " + n, ' class="c" data-kind="' + kind + '"' + (k ? " data-" + kind + '="' + k + '"' : ""))).join("");
  host.innerHTML = '<div class="dk" role="toolbar" aria-label="편집 도구">' + "<b>블록</b>" + turns + (HANDS.on() ? "<b>넣기</b>" + PUTS.map(([k, n, , ic]) => b("put", k, ic, n, w)).join("") : "") + "<b>글자</b>" + marks + "<b>글자색</b>" + ink("fc", "글자색") + "<b>배경색</b>" + ink("bc", "배경색") + "<p>글자를 고른 뒤 색 · 링크를 누릅니다<br>/ 블록 고르기 · Ctrl+/ 단축키 안내 · Ctrl+Enter 게시</p></div>";
  const el = host.lastElementChild, B = [...el.querySelectorAll("button")];
  el.addEventListener("mousedown", (e) => e.preventDefault());   /* 편집기의 커서 · 고른 글자를 그대로 둠 */
  on(el, "click", "data-dk", { turn: (x) => ed.run({ cmd: "turn", t: x.dataset.v }), put: (x) => ed.run({ cmd: "put", k: x.dataset.v }), mark: (x) => ed.run({ cmd: "mark", mark: x.dataset.v }), link: () => ed.run({ cmd: "link" }), color: (x) => ed.run({ cmd: "color", kind: x.dataset.kind, k: x.dataset.v }) });
  const paint = (e) => { const d = (e && e.detail) || { t: "", marks: [], sel: false }; B.forEach((x) => { const { dk, v } = x.dataset; if (dk === "turn") x.setAttribute("aria-pressed", String(d.t === v)); else if (dk === "mark") x.setAttribute("aria-pressed", String(d.marks.includes(v))); else if (dk !== "put") x.disabled = !d.sel; }); };
  ed.addEventListener("doc-caret", paint); paint();
  return { destroy() { ed.removeEventListener("doc-caret", paint); el.remove(); } };
}
