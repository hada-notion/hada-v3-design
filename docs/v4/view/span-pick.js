// 기간 글을 누르면 뜨는 날짜 고르기 — 고른 날이 든 기간으로 옮긴다. 필터 칩과 같은 층(.pv-fl)에 뜬다.
//   spanPick(층, 날짜 'YYYY-MM-DD', 자리 맞춤(상자), 끝(고른 날 또는 "")) → { i 칩이 아님, el, inp }(부르는 쪽이 필터 칩처럼 걷음)
import { dateInput } from "../inputs/date-board/draw.js?v=0ed956f4";
import { dayOf } from "../core/span.mjs?v=0ed956f4";
export function spanPick(layer, day, over, done) {
  const el = document.createElement("div"); let got = "", inp = null; el.className = "pv-fc bare"; el.innerHTML = '<div class="pv-fp"></div>'; layer.appendChild(el); over(el);
  el.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); });
  inp = dateInput(el.firstChild, { kind: "날짜", v: day.replace(/-/g, "."), label: "이 날짜로 가기" }, (f) => { if (f.t === "save") got = dayOf(f.v); else if (f.t !== "notice" && f.t !== "hold") setTimeout(() => done(got), 0); });
  inp.send({ type: "focus" }); inp.send({ type: "open" });
  return { i: -1, el, inp };
}
