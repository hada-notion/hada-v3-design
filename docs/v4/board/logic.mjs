// 줄 보기(목록 · 카드 · 갤러리 · 피드)의 작동 층 — 어느 열을 어느 자리에 놓는가 · 뒷 칸의 모양 · 날짜 글(계산만, 그리기 없음).
//   정렬 · 필터 · 그룹화 · 고른 줄은 표의 작동 층(table/logic.mjs)을 그대로 쓴다. 여기는 표에 없는 '자리'만 맡는다.
//   KINDS { 보기 이름: { slots [{ k, label, what }], group 묶는 단계 수(0 = 묶지 않음), sort 새 글 먼저로 시작하는가 } } · what = front 앞 칸(아이콘 · 없음도 고름) | info | back
//   slotsOf(보기, 열 선언들, 힌트, 저장한 자리, [묶은 열]) → { 자리: 열 열쇠 | "" 없음 | "*" 아이콘 }. 힌트 = { date, state, sub [열], body, who, kind, lines [이름 + 값 줄로 늘 보일 열 — 카드만], look 서버가 정한 처음 자리 { 보기: { 자리: 열 } } }(menus/fields.mjs look)
//   place(자리들, 자리, 열) → 새 자리들(같은 열은 한 자리에만 — 있던 자리는 비움)
//   shape(열 선언, 옵션 수 · 글 길이) → 뒷 칸 모양 "단추" | "체크" | "막대" | "값"
// 규칙: 서버 저장소 docs/기준/화면/조립-넘김-목록-카드-261219.md · 보기-어긋남-261219.md 15 · 16 · 19장
export const ICON = "*";
const INFO = [["i1", "정보 1"], ["i2", "정보 2"], ["i3", "정보 3"]], BACK = [["b1", "뒷 칸 1"], ["b2", "뒷 칸 2"]];
const S = (what, L) => L.map(([k, label]) => ({ k, label, what }));
const ROWS = S("front", [["fr", "앞 칸"]]).concat(S("info", INFO), S("back", BACK));
export const KINDS = {
  "목록": { slots: ROWS, group: 1 }, "카드": { slots: ROWS, group: 1 },
  "갤러리": { slots: S("info", [["tl", "표지 왼쪽 위"], ["tr", "표지 오른쪽 위"], ["bt", "제목 아래"], ["p1", "표지 아래 1"], ["p2", "표지 아래 2"], ["p3", "표지 아래 3"]]), group: 1 },
  "피드": { slots: S("info", [["x1", "덧붙일 항목 1"], ["x2", "덧붙일 항목 2"]]), group: 0, sort: true },
};
const BIG = ["긴글", "파일", "사진", "색", "편집기"];
export const canPlace = (c) => (c.lead !== true || !!c.owner) && !BIG.includes(c.input);
const isTime = (c) => c.input === "날짜" || c.as === "clock" || c.kind === "날짜";
function first(kind, cols, h) {
  const set = (h.look || {})[kind]; if (set) return Object.fromEntries(KINDS[kind].slots.map(({ k }) => [k, set[k] || ""]));
  const free = cols.filter((c) => canPlace(c) && !c.hidden && !(h.lines || []).includes(c.key)).map((c) => c.key), has = (k) => (free.includes(k) ? k : ""), out = {};
  if (kind === "피드") return { x1: "", x2: "" };
  if (kind === "갤러리") { out.tl = ""; out.tr = has(h.state); out.bt = has(h.date); } else { out.fr = has(h.date) || ICON; out.b1 = has(h.state) || has(h.who); out.b2 = has(h.state) && has(h.who); }
  const used = Object.values(out), rest = [...new Set((h.sub || []).filter(has).concat(free))].filter((k) => !used.includes(k) && ((h.sub || []).includes(k) || !isTime(cols.find((c) => c.key === k))) && cols.find((c) => c.key === k).input !== "체크").filter((k) => (h.sub || []).includes(k) || !cols.some((c) => c.loose || (c.owner && c.key === k)));
  (kind === "갤러리" ? ["p1", "p2", "p3"] : INFO.map(([k]) => k)).forEach((k, i) => { out[k] = rest[i] || ""; });
  return out;
}
export const ratioOf = (slots) => (slots && slots.ratio) || "세로";   /* 표지 비율 — 표지가 있는 자료는 책이라 처음은 세로 */
export const SIZES = ["작게", "보통", "크게"], sizeOf = (slots) => (slots && slots.size) || "보통";   /* 갤러리 카드의 크기 */
export function slotsOf(kind, cols, hint, saved, group) {
  const K = KINDS[kind].slots, base = first(kind, cols, hint || {}), out = {}, seen = new Set(), ok = (k) => cols.some((c) => c.key === k && canPlace(c));
  K.forEach(({ k, what }) => { let v = saved && typeof saved[k] === "string" ? saved[k] : base[k]; if (v === ICON ? what !== "front" : v && !ok(v)) v = ""; if (v && v !== ICON) { if (seen.has(v)) v = ""; else seen.add(v); } out[k] = (group || []).includes(v) ? "" : v; });
  return out;
}
export const place = (now, slot, col) => Object.assign(Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v === col && col !== ICON ? "" : v])), { [slot]: col });

const BTN_MAX = 4, BTN_W = 200, CH = 13, PAD = 20;   /* 단추 = 옵션 4개까지 · 묶음 폭 약 200까지(13 글자 · 단추 하나의 좌우 여백 20) */
export function shape(c, opts) {
  if (c.input === "체크") return "체크";
  if (c.input === "고르기" && !c.multi && !c.ro && opts.length > 1 && opts.length <= BTN_MAX && opts.reduce((a, t) => a + String(t).length * CH + PAD, 0) <= BTN_W) return "단추";
  return (c.input || "글") === "글" && c.kind === "숫자" ? "막대" : "값";
}
/* 막대의 길이(0~100)와 비율 글: 만점(max)이 있으면 값 ÷ 만점, 없으면 보이는 줄 가운데 가장 큰 값 기준 막대만 */
export function bar(v, max, top) {
  const n = Number(v); if (v == null || v === "" || !isFinite(n)) return { w: 0, t: "–", r: "" };
  const all = Number(max) || top || 0, p = all > 0 ? Math.max(0, Math.min(100, Math.round((n / all) * 100))) : 0; return { w: p, t: String(v), r: Number(max) ? p + "%" : "" };
}
const DAY = "일월화수목금토";
/* '2026.12.14 16:00' → { d: '2026.12.14(월)', t: '16:00', now 오늘인가, near 좁은 자리의 날짜(오늘 · 올해면 해를 뺌) } · 날짜가 아니면 d = 글 그대로 */
export function when(text) {
  const m = /^(\d{4})\.(\d{2})\.(\d{2})(?:\s+(.+))?$/.exec(String(text || "")); if (!m) return { d: String(text || ""), t: "", near: String(text || "") };
  const D = new Date(+m[1], m[2] - 1, +m[3]), today = new Date(), day = m[2] + "." + m[3] + "(" + DAY[D.getDay()] + ")", now = D.toDateString() === today.toDateString();
  return { d: m[1] + "." + day, t: m[4] || "", now, near: now ? "오늘" : (+m[1] === today.getFullYear() ? "" : m[1] + ".") + day };
}
/* 좁을 때(목록 폭) 차례로 빠지는 것: 정보 3 → 뒷 칸을 위아래로 → 정보 2 → 뒷 칸 2 → 정보 1 */
const THIN = [600, 560, 500, 380, 340];
export const thin = (w) => (w ? THIN.filter((n) => w < n).length : 0);
