// 메뉴의 본문 부품(part) → 격자 · 교차표 한 장. 모양은 마스터(cross/draw.js 교차표)가, 여기는 어느 열이 어느 자리인지만.
//   GRIDS[part](h) → (줄들, 탭이 거는 값) → 글 또는 ""(그릴 것이 없음). h = { val(줄, 열) 보이는 글, id(줄, 열) 서버가 준 값, names(줄, 열) → [이름] 여럿이 든 칸, tone(열, 값, 색 이름(있으면 이 색)) → [바탕, 글자, 띠], opts(열) → [값], lists(보기 이름) → 읽어 둔 줄 [{ row, cells }], at(줄, 칸), face(열, 값) → 표지 + 이름, makes() 더할 수 있는가, day() 보고 있는 주의 첫날(없으면 날짜 없는 한 주), today() }
//   줄 · 칸 모양을 고르는 부품은 셋째로 { icon 아이콘으로, icons { 값: 아이콘 } }를 받음(FACE[part] = { col 어느 열의 값, icons 처음 아이콘 }) · 여러 부로 나뉘는 부품은 parts(줄들, 모양) → [{ t 부 이름, s 작은 글, html }](인쇄는 부마다 새 장)
//   PICKS[part] = 같이 읽어 둘 보기 · LINK[part] = 고른 칸을 한 번 더 누르면 그 자료로 가는 열
import { style } from "../core/dom.js?v=fabfdf4e";
import { blank, book, card, crossCss, crossHtml, keys, mark } from "../cross/draw.js?v=fabfdf4e";
import { twins } from "./twins.mjs?v=fabfdf4e";
const DAYS = ["월", "화", "수", "목", "금", "토", "일"], uniq = (L) => [...new Set(L)];
export const PICKS = { "주간시간표": ["직원목록"], "과목지도": ["코스목록", "단계목록", "과목목록"] }, LINK = { "과목지도": "라이브러리" };
/* 출결 결과의 처음 아이콘(대표 261225 — 서버 저장소 docs/기준/화면/보기-어긋남-261219.md 14장 #14). 출석부는 처음부터 아이콘, 출결의 교차표는 숨기기에서 아이콘을 고르면 이 그림부터 */
const CAME = { col: "결과", icons: { "출석": "check", "지각": "clock", "결석": "x" } };
export const FACE = { "월간출석부": Object.assign({ on: true }, CAME), "출석목록": CAME };
export const GRIDS = {
  /* 과목마다 지도 하나: 줄 = 코스 · 열 = 단계 · 칸 = 교재 한 권 */
  "과목지도": (h) => (rows, cut) => {
    style(crossCss);
    const own = h.branch(), free = h.edits && !!cut && !!own;   /* 지도는 관 × 과목마다 하나 — 고치기도 그 하나를 볼 때만 */
    const axis = (view, no) => h.lists(view).filter((x) => (!cut || h.at(x, "과목") === cut) && (!own || h.at(x, "관id") === own)).sort((a, b) => h.at(a, "순서") - h.at(b, "순서")).map((x, i) => ({ k: x.row, t: (no ? i + 1 + ". " : "") + h.at(x, "이름"), s: cut ? "" : h.at(x, "과목") }));
    const ys = axis("코스목록"), xs = axis("단계목록", true), at = new Map(rows.map((row) => [h.id(row, "코스id") + "|" + h.id(row, "단계id"), row])); if (!free && (!ys.length || !xs.length)) return "";
    return crossHtml({ more: free ? { x: "+ 단계", y: "+ 코스" } : null, name: "과목 지도", live: true, wide: true, frame: true, corner: "코스", say: [cut && cut + " 지도", "코스 " + ys.length, "단계 " + xs.length, ys.length && xs.length ? "칸 " + ys.reduce((n, y) => n + xs.filter((x) => at.has(y.k + "|" + x.k)).length, 0) + "/" + ys.length * xs.length + " 채움" : "코스와 단계를 추가하면 칸에 교재를 넣을 수 있습니다"].filter(Boolean).join(" · "), ys, xs, cell: (y, x) => { const row = at.get(y.k + "|" + x.k); return row ? card(row, h.val(row, "라이브러리"), [h.val(row, "전체단원") && h.val(row, "전체단원") + h.val(row, "단위"), "클래스 " + (h.val(row, "클래스수") || 0) + "곳"].filter(Boolean).join(" · ")) : free ? blank(y.k + "|" + x.k, "+ 교재") : ""; } });
  },
  /* 클래스마다 한 부(대표 261225 "클래스별로 한부씩"). 줄 = 학생(id로 — 이름이 같은 다른 학생은 따로, 이름 옆에 학년 · 학교) · 열 = 그 클래스의 수업이 있는 날 · 칸 = 결과의 아이콘 또는 첫 글자(하루 여럿이면 여럿) · 끝 열과 끝 줄 = 결과마다 센 수 */
  "출석부": (h) => {
    const day = (d) => d.replace(/\D/g, ""), date = (d) => new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6, 8)).getDay(), hue = (d) => ({ 0: " sun", 6: " sat" })[date(d)] || "", who = (row) => h.id(row, "학생id") || h.val(row, "학생");
    const all = (rows) => uniq(h.opts("결과").concat(rows.map((r) => h.val(r, "결과")))).filter(Boolean), face = (v, tip, K) => mark(v ? v[0] : "–", h.tone("결과", v), tip, K && K.icon && K.icons[v]);
    function sheet(rows, res, tw, K) {
      const C = new Map(), key = (y, x) => y + "|" + x, Y = new Map(rows.map((row) => [who(row), h.val(row, "학생")])); rows.forEach((row) => { const k = key(who(row), day(h.val(row, "날짜"))); C.set(k, (C.get(k) || []).concat(row)); });
      const n = (L, v) => L.filter((r) => h.val(r, "결과") === v).length || "", ys = [...Y].map(([k, name]) => ({ k, t: name + (tw.has(k) ? " · " + tw.get(k) : "") })).sort((a, b) => a.t.localeCompare(b.t, "ko")), days = uniq(rows.map((r) => day(h.val(r, "날짜")))).sort();
      return { n: ys.length, html: crossHtml({ name: "출석부", live: true, low: true, corner: "학생", ys, xs: days.map((d) => ({ k: d, t: String(+d.slice(6, 8)), s: DAYS[(date(d) + 6) % 7], hue: hue(d) })),
        cell: (y, x) => (C.get(key(y.k, x.k)) || []).map((r) => { const v = h.val(r, "결과"); return face(v, [h.val(r, "수업"), v || "아직 없음"].filter(Boolean).join(" · "), K); }).join(""),
        ends: res.map((v) => ({ t: v, at: (y) => n(rows.filter((r) => who(r) === y.k), v) })), foot: res.map((v) => ({ t: v, at: (x) => n(rows.filter((r) => day(h.val(r, "날짜")) === x.k), v) })) }) };
    }
    const legend = (rows, K, act) => keys(all(rows).map((v) => [face(v, v, K), v]), act);
    function parts(rows, K) {
      style(crossCss); const res = all(rows), tw = twins([...new Map(rows.map((row) => [who(row), { id: who(row), name: h.val(row, "학생"), say: ["학년", "학교"].map((k) => h.id(row, k)) }])).values()]), M = new Map();
      rows.forEach((row) => { const t = h.val(row, "수업"), k = h.id(row, "클래스id") || t; if (!M.has(k)) M.set(k, { t: t || "클래스 없음", none: !t, L: [] }); M.get(k).L.push(row); });
      return [...M.values()].sort((a, b) => a.none - b.none || a.t.localeCompare(b.t, "ko", { numeric: true })).map((g) => { const one = sheet(g.L, res, tw, K); return { t: g.t, s: "학생 " + one.n + "명", html: one.html, key: legend(rows, K) }; });
    }
    return Object.assign((rows, cut, K) => (rows.length ? legend(rows, K, "아이콘 바꾸기") + book(parts(rows, K)) : ""), { parts });
  },
};
