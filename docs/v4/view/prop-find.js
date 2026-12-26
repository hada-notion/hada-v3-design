// 판 맨 위의 속성 찾기 칸 — 필터 · 정렬 · 그룹화 · 보이기 숨기기 판이 같이 쓴다(대표 261223). 어느 판인지 모른다.
//   propFind(판, 닫기) → { run() 판을 다시 그린 뒤 지금 글로 다시 거름, show(보임) 줄 목록이 있을 때만 보임, focus(), typed() 글이 있나 }
//   판 안의 약속: data-n="속성 이름" = 거를 줄 · data-nf = 찾는 동안 숨길 것(모두 보이기 · 그룹화 없음처럼 한 속성의 줄이 아닌 것)
//   Enter = 남은 첫 줄을 누름 · Esc = 글 지움 → 한 번 더 = 닫기. 초성 · 띄어쓰기 없이도 찾음
import { css, style } from "../core/dom.js?v=1d6f6522";
import { findInput } from "../inputs/find/draw.js?v=1d6f6522";
import { findTest } from "../table/filter.mjs?v=1d6f6522";
export const propFindCss = css`
.vp [hidden]{display:none}
.vp-f{height:var(--크기-36);flex:none;box-sizing:border-box;border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);display:flex;align-items:center;font-size:var(--글자-14)}
.vp-f>.in-fd{padding-left:var(--간격-칸여백)}
.vp-f:focus-within{border-color:var(--강조)}
`;
export function propFind(vp, close) {
  style(propFindCss);
  const el = document.createElement("div"), none = document.createElement("div"); let v = "", typing = false;
  el.className = "vp-f"; none.className = "vp-say"; none.textContent = "찾는 속성이 없습니다."; vp.prepend(el, none);
  const rows = () => [...vp.querySelectorAll("[data-n]")];
  function run() {
    const q = findTest(v, typing), L = rows();
    L.forEach((r) => { const t = r.dataset.n; r.hidden = !!q && !q([t, t.replace(/\s/g, "")].map((x) => ({ t: x, name: true }))); });
    vp.querySelectorAll("[data-nf]").forEach((x) => { x.hidden = !!q; }); none.hidden = !q || L.some((r) => !r.hidden);
  }
  const I = findInput(el, { v: "", label: "속성 검색", ph: "속성 검색" }, (f) => { if (f.t === "close") return close(); v = f.v; typing = f.typing; run(); });
  el.addEventListener("keydown", (e) => { if (e.key !== "Enter" || e.isComposing || e.keyCode === 229 || !v.trim()) return; e.preventDefault(); const r = rows().find((x) => !x.hidden), b = r && (r.matches("button") ? r : r.querySelector("button")); if (b) b.click(); });
  run();
  return { run, show(on) { el.hidden = !on; if (!on) { I.set(""); v = ""; } run(); }, typed: () => !!v, focus() { if (matchMedia("(hover:hover)").matches) I.focus(); } };   /* 손가락 화면에서는 자판이 저절로 올라오지 않게 */
}
