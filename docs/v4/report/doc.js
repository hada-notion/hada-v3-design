// 선생님이 쓴 글(공용 편집기 값)을 학부모에게 읽기로 보여 줌 — 블록 배열 [{ t, h, c }] 또는 마크다운 글.
//   docHtml(값) → HTML. 허용한 서식(굵게 · 기울임 · 밑줄 · 취소선 · 정해 둔 색 · https 링크)만 남기고 나머지는 모두 글자로(로그인 없는 화면이라 서버 글도 믿지 않음)
import { css, esc } from "../core/dom.js?v=c7252a1a";
import { icon } from "../icons/icon.js?v=c7252a1a";
import { cardOf, colorOk, hostOf, inkCss, isCard } from "../inputs/doc/logic.mjs?v=c7252a1a";
export const docCss = css`
.rd{font-size:var(--글자-16);line-height:1.7;overflow-wrap:anywhere;word-break:keep-all}
.rd>*{margin:0 0 var(--간격-기본)}
.rd>:last-child{margin-bottom:0}
.rd h3{font-size:var(--글자-17);line-height:1.5}
.rd :is(ul,ol){padding-left:var(--간격-20)}
.rd-t{display:flex;align-items:flex-start;gap:var(--간격-기본)}
.rd-t>svg{flex:none;margin-top:var(--간격-5);color:var(--회색-4)}
.rd-t.on>svg{color:var(--초록-6)}
.rd blockquote{padding-left:var(--간격-칸여백);border-left:var(--선-3) solid var(--회색-3);color:var(--회색-7)}
.rd-c{padding:var(--간격-칸여백);border-radius:var(--모서리-4);background:var(--바탕-종이)}
.rd hr{border:0;border-top:var(--선-구분)}
.rd a{color:var(--강조)}
` + inkCss(".rd span");
const KEEP = { B: "b", STRONG: "b", I: "i", EM: "i", U: "u", S: "s", DEL: "s", STRIKE: "s" };
function clean(html) {
  const t = document.createElement("template"); t.innerHTML = html == null ? "" : String(html);
  const walk = (n) => [...n.childNodes].map((c) => {
    if (c.nodeType === 3) return esc(c.nodeValue); if (c.nodeType !== 1 || ["SCRIPT", "STYLE", "TEMPLATE"].includes(c.tagName)) return "";
    if (c.tagName === "BR") return "<br>"; const k = KEEP[c.tagName], u = c.tagName === "A" && c.getAttribute("href") || "";
    const ink = c.tagName === "SPAN" ? ["fc", "bc"].filter((x) => colorOk(c.dataset[x])).map((x) => " data-" + x + '="' + c.dataset[x] + '"').join("") : ""; if (ink) return "<span" + ink + ">" + walk(c) + "</span>";
    return k ? "<" + k + ">" + walk(c) + "</" + k + ">" : /^https:\/\//i.test(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + walk(c) + "</a>" : walk(c);
  }).join("");
  return walk(t.content);
}
const MD = [[/^#{2,3} (.*)$/, "h2"], [/^# (.*)$/, "h1"], [/^[-*] (.*)$/, "ul"], [/^\d+[.)] (.*)$/, "ol"], [/^> (.*)$/, "quote"]];
const fromMd = (s) => s.split("\n").map((l) => {
  const x = l.trimEnd(), h = (v) => esc(v).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"), todo = /^\[( |x|X)?\] (.*)$/.exec(x); if (/^---+$/.test(x.trim())) return { t: "hr" };
  const card = cardOf(x); if (card) return card; if (todo) return { t: "todo", h: h(todo[2]), c: /x/i.test(todo[1] || "") }; for (const [re, t] of MD) { const m = re.exec(x); if (m) return { t, h: h(m[1]) }; } return { t: "p", h: h(x) };
});
export function docHtml(v) {
  if (v == null || v === "") return ""; const B = Array.isArray(v) ? v.filter((b) => b && typeof b === "object") : fromMd(String(v)); let out = "", list = "";
  for (const x of B) { const b = !isCard(x.t) ? x : { t: "p", h: x.t === "embed" ? '<a href="' + esc(x.u) + '">' + esc(x.n || hostOf(x.u)) + "</a>" : "첨부 · " + esc(x.n || "파일") };   /* 카드는 글 한 줄로(학부모 화면은 파일 주소를 받지 못함) */
    const h = clean(b.h), L = b.t === "ul" || b.t === "ol" ? b.t : ""; if (list !== L) { out += (list ? "</" + list + ">" : "") + (L ? "<" + L + ">" : ""); list = L; }
    out += L ? "<li>" + h + "</li>" : b.t === "h1" || b.t === "h2" ? "<h3>" + h + "</h3>" : b.t === "todo" ? '<div class="rd-t' + (b.c ? " on" : "") + '">' + icon(b.c ? "check" : "ring", 16, 2) + "<span>" + h + "</span></div>" : b.t === "quote" ? "<blockquote>" + h + "</blockquote>" : b.t === "call" ? '<div class="rd-c">' + h + "</div>" : b.t === "hr" ? "<hr>" : h ? "<p>" + h + "</p>" : "";
  }
  return '<div class="rd">' + out + (list ? "</" + list + ">" : "") + "</div>";
}
