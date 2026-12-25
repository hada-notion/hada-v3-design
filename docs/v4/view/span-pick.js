// 기간 글을 누르면 뜨는 날짜 고르기 — 지금 보는 단위로 고른다(대표 261224): 달 · 해 = 한 달, 주 = 한 주 전체, 날 = 하루. 필터 칩과 같은 층(.pv-fl)에 뜨고, 기간 글은 가리지 않는다.
//   spanPick(층, 단위 day · week · weeks · month · year, 날짜 'YYYY-MM-DD', 자리 맞춤(상자), 끝(고른 날 또는 "")) → { i 칩이 아님, el, inp }(부르는 쪽이 필터 칩처럼 걷음)
import { dateInput } from "../inputs/date-board/draw.js?v=2cb66b96";
import { dayOf, span } from "../core/span.mjs?v=2cb66b96";
export function spanPick(layer, unit, day, over, done) {
  const el = document.createElement("div"); const WEEK = unit === "week" || unit === "weeks", MONTH = unit === "month" || unit === "year", v = (WEEK ? span("week", day).from : MONTH ? day.slice(0, 7) : day).replace(/-/g, "."); let got = "", inp = null; el.className = "pv-fc bare"; el.innerHTML = '<div class="pv-fp"></div>'; layer.appendChild(el); over(el);
  el.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); });
  inp = dateInput(el.firstChild, { kind: MONTH ? "달" : "날짜", week: WEEK, v, label: "이 기간으로 가기" }, (f) => { if (f.t === "save") got = dayOf(f.v); else if (f.t !== "notice" && f.t !== "hold") setTimeout(() => done(got), 0); });
  inp.send({ type: "focus" }); inp.send({ type: "open" });
  return { i: -1, el, inp };
}
