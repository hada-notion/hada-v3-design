// 그리기 도구 한 곳 — 부품은 값을 받아 글(HTML)을 돌려주고, 여기 도구로 자리에 놓는다.
//   esc(값) 글자 안전하게 · css`…` 부품 모양 글 · style(css) 모양을 문서에 한 번만 넣음 · put(자리, 글) · on(자리, 일, 'data-act', 받는 함수 표)
export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const css = (s, ...v) => s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ""), "");
const seen = new Set();
export function style(text) { if (seen.has(text)) return; seen.add(text); const el = document.createElement("style"); el.textContent = text; document.head.appendChild(el); }
export function put(el, html) { if (el && el.innerHTML !== html) el.innerHTML = html; }
// 눌림 · 입력을 자리 하나에서 받음: 가장 가까운 [attr] 의 값으로 표(map)에서 함수를 찾아 부름(함수는 (그 요소, 일)을 받음)
export function on(el, type, attr, map) { el.addEventListener(type, (e) => { const t = e.target && e.target.closest ? e.target.closest("[" + attr + "]") : null; if (!t || !el.contains(t)) return; const fn = map[t.getAttribute(attr)]; if (fn) fn(t, e); }); }
