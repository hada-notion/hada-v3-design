// 메뉴의 본문 부품(part) → 격자 · 교차표 한 장. 모양은 마스터(cross/draw.js 교차표)가, 여기는 어느 열이 어느 자리인지만.
//   GRIDS[part](h) → (줄들, 탭이 거는 값) → 글 또는 ""(그릴 것이 없음). h = { val(줄, 열) 보이는 글, id(줄, 열) 서버가 준 값, names(줄, 열) → [이름] 여럿이 든 칸, tone(열, 값, 색 이름(있으면 이 색)) → [바탕, 글자, 띠], opts(열) → [값], lists(보기 이름) → 읽어 둔 줄 [{ row, cells }], at(줄, 칸), twins([학생 id]) → 이름이 같은 학생을 가르는 글(id → 글), face(열, 값) → 표지 + 이름, makes() 더할 수 있는가, day() 보고 있는 주의 첫날(없으면 날짜 없는 한 주), today() }
//   PICKS[part] = 같이 읽어 둘 보기 · LINK[part] = 고른 칸을 한 번 더 누르면 그 자료로 가는 열
import { style } from "../core/dom.js?v=db92ca2f";
import { blank, card, crossCss, crossHtml, mark } from "../cross/draw.js?v=db92ca2f";
import { STUDENTS } from "./twins.mjs?v=db92ca2f";
const DAYS = ["월", "화", "수", "목", "금", "토", "일"], uniq = (L) => [...new Set(L)];
export const PICKS = { "주간시간표": ["직원목록"], "과목지도": ["코스목록", "단계목록", "과목목록"], "출석부": [STUDENTS] }, LINK = { "과목지도": "라이브러리" };
export const GRIDS = {
  /* 과목마다 지도 하나: 줄 = 코스 · 열 = 단계 · 칸 = 교재 한 권 */
  "과목지도": (h) => (rows, cut) => {
    style(crossCss);
    const own = h.branch(), free = h.edits && !!cut && !!own;   /* 지도는 관 × 과목마다 하나 — 고치기도 그 하나를 볼 때만 */
    const axis = (view, no) => h.lists(view).filter((x) => (!cut || h.at(x, "과목") === cut) && (!own || h.at(x, "관id") === own)).sort((a, b) => h.at(a, "순서") - h.at(b, "순서")).map((x, i) => ({ k: x.row, t: (no ? i + 1 + ". " : "") + h.at(x, "이름"), s: cut ? "" : h.at(x, "과목") }));
    const ys = axis("코스목록"), xs = axis("단계목록", true), at = new Map(rows.map((row) => [h.id(row, "코스id") + "|" + h.id(row, "단계id"), row])); if (!free && (!ys.length || !xs.length)) return "";
    return crossHtml({ more: free ? { x: "+ 단계", y: "+ 코스" } : null, name: "과목 지도", wide: true, corner: "코스", say: [cut && cut + " 지도", "코스 " + ys.length, "단계 " + xs.length, ys.length && xs.length ? "칸 " + ys.reduce((n, y) => n + xs.filter((x) => at.has(y.k + "|" + x.k)).length, 0) + "/" + ys.length * xs.length + " 채움" : "코스와 단계를 추가하면 칸에 교재를 넣을 수 있습니다"].filter(Boolean).join(" · "), ys, xs, cell: (y, x) => { const row = at.get(y.k + "|" + x.k); return row ? card(row, h.val(row, "라이브러리"), [h.val(row, "전체단원") && h.val(row, "전체단원") + h.val(row, "단위"), "클래스 " + (h.val(row, "클래스수") || 0) + "곳"].filter(Boolean).join(" · ")) : free ? blank(y.k + "|" + x.k, "+ 교재") : ""; } });
  },
  /* 줄 = 학생 · 열 = 수업이 있는 날 · 칸 = 결과 첫 글자(하루 여럿이면 여럿) · 끝 열과 끝 줄 = 결과마다 센 수 */
  "출석부": (h) => (rows) => {
    style(crossCss);
    if (!rows.length) return ""; const C = new Map(), key = (y, x) => y + "|" + x, day = (d) => d.replace(/\D/g, ""), who = (r) => h.id(r, "학생id") || h.val(r, "학생"), hue = (d) => ["sun", , , , , , "sat"][new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6, 8)).getDay()];
    rows.forEach((row) => { const k = key(who(row), day(h.val(row, "날짜"))); C.set(k, (C.get(k) || []).concat(row)); });
    const res = uniq(h.opts("결과").concat(rows.map((r) => h.val(r, "결과")))).filter(Boolean), n = (L, v) => L.filter((r) => h.val(r, "결과") === v).length || "", T = h.twins(uniq(rows.map(who))), ys = [...new Map(rows.map((r) => [who(r), h.val(r, "학생") + (T.has(who(r)) ? " · " + T.get(who(r)) : "")]))].map(([k, t]) => ({ k, t })).sort((a, b) => a.t.localeCompare(b.t, "ko")), days = uniq(rows.map((r) => day(h.val(r, "날짜")))).sort();
    return crossHtml({ name: "출석부", corner: "학생", ys, xs: days.map((d) => ({ k: d, t: String(+d.slice(6, 8)), s: DAYS[(new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6, 8)).getDay() + 6) % 7], hue: hue(d) ? " " + hue(d) : "" })),
      cell: (y, x) => (C.get(key(y.k, x.k)) || []).map((r) => { const v = h.val(r, "결과"); return mark(v ? v[0] : "–", h.tone("결과", v), [h.val(r, "수업"), v || "아직 없음"].filter(Boolean).join(" · ")); }).join(""),
      ends: res.map((v) => ({ t: v, at: (y) => n(rows.filter((r) => who(r) === y.k), v) })), foot: res.map((v) => ({ t: v, at: (x) => n(rows.filter((r) => day(h.val(r, "날짜")) === x.k), v) })) });
  },
};
