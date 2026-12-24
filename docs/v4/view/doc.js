// 문서 화면 — 메뉴 하나가 글 한 장(매뉴얼). 어느 문서인지는 메뉴 구성의 doc(문서 key)이 정하고, 글은 서버가 준다. viewSet 과 같은 약속(show · left · editing · back · destroy)
//   docView(host, spec, env): spec = { group, doc: { m 메뉴 구성, call 창구 } }
import { css, on, put, style } from "../core/dom.js?v=1bb946b6";
import { docOf, docRead } from "../inputs/doc/read.js?v=1bb946b6";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=1bb946b6";
import { loadingBox, stateBox, stateCss } from "../page/state.js?v=1bb946b6";

const docCss = css`
.dv-w{position:absolute;inset:0;overflow:auto}
.dv{box-sizing:border-box;max-width:var(--창폭-넓은);padding:var(--간격-묶음) var(--간격-틀)}
.dv-d{padding-top:var(--간격-묶음);font-size:var(--글자-12);color:var(--회색-6)}
`;
export function docView(host, spec) {
  [pageCss, stateCss, docCss].forEach(style); const { m, call } = spec.doc; let fold = false, dead = false;
  host.innerHTML = '<div class="vs">' + pageFrame() + "</div>"; const body = host.querySelector(".pg-body"), head = () => put(host.querySelector('[data-pslot="head"]'), pageHead({ path: [{ label: spec.group, up: true }, { label: m.name }], fold, icon: m.icon, tone: m.tone || ["강조-연함", "강조-진함"], title: m.name, help: m.help, row: "" }));
  async function load() {
    if (!body.firstChild) body.innerHTML = loadingBox(); const D = await docOf(call, m.doc); if (dead) return;
    if (!D || D.why) { body.innerHTML = '<div role="status">' + stateBox(D ? { icon: "info", title: "글을 읽지 못했습니다", sub: D.why, act: { do: "again", label: "다시 읽기" } } : { icon: m.icon, title: "아직 글이 없습니다" }) + "</div>"; return; }
    body.innerHTML = '<div class="dv-w"><div class="dv"><div></div><div class="dv-d"></div></div></div>'; const [text, foot] = body.querySelector(".dv").children; docRead(text, D.blocks); foot.textContent = D.revised ? "고친 날 " + D.revised.replace(/-/g, ".") : "";
  }
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); }, help: (el) => helpPop(el, m.help), again: load }); head();
  return { show() { load(); }, left: () => 0, editing: () => false, back() {}, destroy() { dead = true; host.innerHTML = ""; } };
}
