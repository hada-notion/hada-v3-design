// 교차표로 세우기 — 줄 목록을 '줄 축 × 열 축'으로 모으는 계산만(그리기 없음). 어느 메뉴인지 모른다.
//   열 선언 = 표의 열 { key, label, input, kind, multi, link, who, lead, owner(첫 열이 다른 자료인가) … }
//   isDay(열) · canAxis(열) 줄 · 열에 놓을 수 있는가(고르기 · 이어진 값 · 사람 · 날짜, 제목은 뺌) · canValue(열) 칸 값에 놓을 수 있는가(값 하나 고르기 · 숫자 · 체크)
//   axesOf(열들, 힌트(cut = 탭이 이미 거른 열 — 처음 값에서 뺌), 저장한 것, 기간이 있는가) → { y, x, v 칸 값(없으면 "" = 개수), unit 일 · 주 · 달, blank 빈 날도 보임 } — 저장한 것이 틀리면 처음 값. 줄 · 열이 될 것이 둘이 안 되면 null
//   put(지금, 자리, 열) → 새 자리(줄 · 열에 같은 열을 고르면 서로 맞바꿈)
//   tally(줄들, 자리, { days(줄) 날짜 축의 날, vals(줄, 열) → [값], order(열) → [옵션 차례], span { from, to } }) → { ys [값], xs [값], at(y, x) → [줄] } · "" = 비어 있음(맨 끝)
//   ends(칸 값 열, 옵션들) → [{ t, of(줄들, 값 읽기) → 글 }] 합계 칸: 값 없음 · 체크 = 개수, 고르기 = 옵션마다 개수, 숫자 = 합 · 평균
// 규칙: 서버 저장소 docs/기준/화면/조립/레이아웃-확정-261215.md 3-1 · 보기-어긋남-261219.md 14장
import { span, step } from "../core/span.mjs?v=94ff9348";
const NUM = ["숫자", "금액", "단위"];
export const isDay = (c) => (c.input === "날짜" || String(c.kind || "").startsWith("날짜")) && c.kind !== "시각", isNum = (c) => (c.input || "글") === "글" && NUM.includes(c.kind);
export const canAxis = (c) => !c.loose && (c.lead === true ? !!c.owner : c.input === "고르기" || !!c.link || !!c.who || isDay(c)), canValue = (c) => c.lead !== true && ((c.input === "고르기" && !c.multi && !c.link && !c.who) || isNum(c) || c.input === "체크");
export const UNITS = ["일", "주", "달"], SLOTS = [["y", "줄"], ["x", "열"], ["v", "칸 값"]].map(([k, label]) => ({ k, label, what: "axis", must: k !== "v", can: k === "v" ? canValue : canAxis }));
export function axesOf(cols, h, saved, term) {
  const A = cols.filter(canAxis), key = (c) => (c ? c.key : ""), S = saved || {}, ok = (k, L) => L.some((c) => c.key === k); if (A.length < 2) return null;
  const day = A.find((c) => isDay(c) && h.cal && c.key === h.cal.date), who = A.find((c) => c.owner) || A.find((c) => c.who) || A.find((c) => c.link), B = A.filter((c) => c.key !== h.cut), state = B.find((c) => c.key === h.state), sel = B.find((c) => !isDay(c) && c !== state && !c.multi) || B.find((c) => !isDay(c) && c !== state);
  let y = ok(S.y, A) ? S.y : key(term && day && who ? who : sel || A[0]), x = ok(S.x, A) ? S.x : key(term && day ? day : state || B.find((c) => c.key !== y && !isDay(c)) || day);
  if (y === x) { const o = key(A.find((c) => c.key !== y && !isDay(c)) || A.find((c) => c.key !== y)); if (ok(S.x, A)) y = o; else x = o; }
  const V = cols.filter((c) => canValue(c) && c.key !== y && c.key !== x), v = S.v === "" || ok(S.v, V) ? S.v : key(isDay(A.find((c) => c.key === x)) && V.find((c) => c.key === h.state));
  return { y, x, v, unit: UNITS.includes(S.unit) ? S.unit : term ? "일" : "달", blank: S.blank !== false };
}
export const put = (now, at, col) => { const o = { y: "x", x: "y" }[at], N = Object.assign({}, now, { [at]: col }); if (o && now[o] === col) N[o] = now[at]; if (at !== "v" && N.v === col) N.v = ""; return N; };
const head = { "일": (d) => d, "주": (d) => span("week", d).from, "달": (d) => d.slice(0, 7) };
function filled(A, unit, r) { const L = new Set(A); for (let d = r.from; d <= r.to; d = step("day", d, 1)) L.add(head[unit](d)); return [...L]; }
export function tally(rows, P, o) {
  const M = new Map(), seen = { y: new Set(), x: new Set() }, day = (k) => o.isDay(k), vals = (row, k) => (day(k) ? [o.day(row, k)].map((d) => (d ? head[P.unit](d) : "")) : [...new Set(o.vals(row, k))]);
  rows.forEach((row) => { const Y = vals(row, P.y), X = vals(row, P.x), or = (L) => (L.length ? L : [""]); or(Y).forEach((y) => or(X).forEach((x) => { seen.y.add(y); seen.x.add(x); const k = JSON.stringify([y, x]); M.set(k, (M.get(k) || []).concat(row)); })); });
  const line = (a, k) => { const S = seen[a], L = [...S].filter(Boolean); if (day(k)) return (o.span && P.blank ? filled(L, P.unit, o.span) : L).sort().concat(S.has("") ? "" : []);
    const O = o.order(k); return O.filter((v) => o.whole(k) || S.has(v)).concat(L.filter((v) => !O.includes(v)).sort((a1, b) => a1.localeCompare(b, "ko", { numeric: true })), S.has("") ? "" : []); };
  return { ys: line("y", P.y), xs: line("x", P.x), at: (y, x) => M.get(JSON.stringify([y, x])) || [] };
}
const say = (n) => (n ? n.toLocaleString("ko-KR", { maximumFractionDigits: 1 }) : "");
export function ends(c, opts) {
  if (!c) return [{ t: "합계", of: (R) => say(R.length) }];
  if (c.input === "체크") return [{ t: c.label, of: (R, get) => say(R.filter((r) => get(r) === true).length) }];
  if (isNum(c)) { const N = (R, get) => R.map(get).filter((v) => v != null && v !== "").map((v) => Number(String(v).replace(/,/g, ""))).filter(isFinite), sum = (L) => L.reduce((a, b) => a + b, 0); return [{ t: "합", of: (R, get) => say(sum(N(R, get))) }, { t: "평균", of: (R, get) => { const L = N(R, get); return L.length ? say(sum(L) / L.length) : ""; } }]; }
  return opts.map((v) => ({ t: v, of: (R, get) => say(R.filter((r) => get(r) === v).length) }));
}
/* 좁은 칸의 글: 첫 글자 — 다른 옵션과 겹치면 두 글자 */
export const short = (v, opts) => (opts.filter((x) => x[0] === v[0]).length > 1 ? v.slice(0, 2) : v[0]);
