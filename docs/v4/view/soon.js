// 아직 그릴 수 없는 메뉴의 자리 — 경로 · 제목은 다른 메뉴와 같고 본문에 한 줄(page/state.js SOON). viewSet 과 같은 약속(show · left · editing · back · destroy)이라 앱은 구별하지 않는다.
//   soonView(host, m 메뉴 구성, group 큰 메뉴 이름)
import { css, put, on, style } from "../core/dom.js?v=a1a53e4b";
import { pageCss, pageFrame, pageHead } from "../page/frame.js?v=a1a53e4b";
import { SOON, stateBox } from "../page/state.js?v=a1a53e4b";
const soonCss = css`.pg-body.soon{padding:0 var(--간격-틀)}`;
export function soonView(host, m, group) {
  style(pageCss); style(soonCss); let fold = false; host.innerHTML = '<div class="vs">' + pageFrame() + "</div>";
  const tone = m.tone || ["파랑-1", "파랑-7-2"], body = host.querySelector(".pg-body"), head = () => put(host.querySelector('[data-pslot="head"]'), pageHead({ path: [{ label: group, icon: m.icon }, { label: m.name }], fold, icon: m.icon, tone, title: m.name, row: "" }));
  head(); body.classList.add("soon"); body.innerHTML = stateBox({ icon: m.icon, title: SOON + "입니다", sub: m.wait || "" });
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); } });
  return { show() {}, left: () => 0, editing: () => false, back() {}, destroy() { host.innerHTML = ""; } };
}
