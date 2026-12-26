// 왼쪽 메뉴의 숫자 배지 — 어느 메뉴에 무엇을 세는지 여기 표 한 곳. 늦음 · 실패 · 대기만 세고 0이면 안 보임.
//   badges({ call 창구, menus() 볼 수 있는 큰 메뉴들, branch() → 관 id(전체 관이면 빈 값), paint() }) → { num(메뉴 key) → 수, read(true 저장 뒤 — 바로 · "soon" 목록이 달라짐 — SOON 안에는 안 셈 · 없으면 REST 안에는 안 셈) }
//   그 메뉴의 탭 · 칩과 같은 조건으로 셈(menus 구성의 tabs · chipIs) — 누르면 나오는 줄 수와 같음
// 기준: 서버 저장소 docs/결정/화면/사이드-배지-여덟.md(대표 261209) · 상담 배지는 상담-진행-상태-빼기.md 로 빠짐
import { condOf, whereOf } from "../core/cond.mjs?v=bb2e82f7";
import { dayOf, span, ymd } from "../core/span.mjs?v=bb2e82f7";
import { cellText } from "../server/rows.mjs?v=bb2e82f7";

const REST = 60000, SOON = 15000;   /* 다시 셀 때까지(ms) · SOON = 목록이 달라졌다는 알림(메뉴를 오갈 때마다 옴)에 다시 세는 사이 */
const due = (today) => (get) => { const d = dayOf(get("날짜")); return !!d && d <= today; }, past = (now) => (get) => !get("결과") && !!get("끝") && get("끝").slice(0, 5) <= now;
/* is = 그 메뉴의 탭 또는 칩 이름 · unit = 세는 기간(그 메뉴가 처음 보이는 기간) · hit(오늘, 지금 시각) = 더 거름 */
const AT = {
  "운영/할 일": { is: "할 일", hit: due },
  "수업/출결": { unit: "day", hit: (today, now) => past(now) },
  "수업/보강": { is: "배정 전", unit: "month" },
  "보고안내/발송기록": { is: "실패", unit: "month" },
  "직원/휴가": { is: "신청" },
};
/* 줄들 가운데 셀 줄의 수. x = AT 의 것 · m = 메뉴 구성 */
export function countIn(m, x, rows, today, now) {
  const tab = x.is && ((m.tabs || []).find((t) => t.name === x.is) || (m.chipIs || {})[x.is]); if (x.is && !tab) return 0;
  const sp = x.unit && span(x.unit, today), hits = [condOf(tab && (tab.col || tab.and) ? tab : null, today), condOf(whereOf(m.where), today), x.hit ? x.hit(today, now) : () => true, (get) => { const d = sp && dayOf(get(m.date)); return !sp || (d >= sp.from && d <= sp.to); }];
  return rows.filter((r) => { const get = (k) => cellText(r.cells[k]); return hits.every((f) => f(get)); }).length;
}
export function badges(H) {
  let N = new Map(), at = 0, of = "", turn = 0;
  return {
    num: (key) => (of === H.branch() && N.get(key)) || 0,
    async read(force) {
      const branch = H.branch(), L = H.menus().flatMap((g) => g.menus).filter((m) => AT[m.key] && m.view); if (!branch || !L.length) return; if (force !== true && of === branch && Date.now() - at < (force ? SOON : REST)) return; if (of !== branch) N = new Map();
      of = branch; at = Date.now(); const my = ++turn, d = new Date(), today = ymd(d), now = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      const got = await Promise.all(L.map(async (m) => { const x = AT[m.key], sp = x.unit && span(x.unit, today), r = await Promise.resolve(H.call(Object.assign({ op: "slice", name: m.view, branch }, sp ? { range: { from: sp.from, to: sp.to }, month: sp.from.slice(0, 7) } : {}))).catch(() => null); return [m.key, r && r.ok && r.rows ? countIn(m, x, r.rows, today, now) : null]; }));
      if (my !== turn) return; const was = JSON.stringify([...N]); N = new Map(got.map(([k, n]) => [k, n == null ? N.get(k) || 0 : n]));   /* 못 읽은 것은 앞 숫자 그대로 */ if (JSON.stringify([...N]) !== was) H.paint();
    },
  };
}
