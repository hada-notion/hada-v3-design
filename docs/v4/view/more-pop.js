// 한 자리에 겹친 줄들의 목록 판 — 달력의 '+n개 더보기'와 교차표의 여럿 든 칸이 같이 쓴다.
//   morePop(box, 고름(줄)) → { open(누른 단추, 제목, 일정들), on() 열려 있는가, off(), destroy() } · 같은 단추를 다시 누르거나 바깥을 누르거나 Esc면 닫힘. box 옆에 놓임
import { place, unplace } from "../core/pop.js?v=774a0cb4";
import { listHtml } from "../cal/draw.js?v=774a0cb4";
export function morePop(box, pick) {
  let pop = null; const seat = box.parentNode;
  function off() { if (!pop) return; unplace(pop); pop.remove(); pop = null; }
  const away = (e) => { if (pop && !pop.contains(e.target) && !pop.from.contains(e.target)) off(); };
  const inside = (e) => { const b = pop && pop.contains(e.target) && e.target.closest("[data-pg]"); if (!b) return; e.stopPropagation(); const row = b.dataset.id, ok = b.dataset.pg !== "popx"; off(); if (ok) pick(row); };
  const esc = (e) => { if (!pop || e.key !== "Escape" || e.isComposing) return; e.preventDefault(); e.stopPropagation(); off(); };   /* 이 판만 닫음 — 뒤의 보조창은 그대로 */
  seat.addEventListener("click", inside, true); window.addEventListener("pointerdown", away, true); window.addEventListener("keydown", esc, true);
  return { off, on: () => !!pop, open(b, title, E) { const again = pop && pop.from === b; off(); if (again) return; pop = document.createElement("div"); pop.from = b; pop.className = "cx-p"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", title); pop.innerHTML = listHtml(title, E); seat.append(pop); place(b, pop); },
    destroy() { off(); seat.removeEventListener("click", inside, true); window.removeEventListener("pointerdown", away, true); window.removeEventListener("keydown", esc, true); } };
}
