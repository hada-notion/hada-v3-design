// 교차표로 세우기 — 줄 목록을 '줄 축 × 열 축'으로 모으는 계산만(그리기 없음). 어느 메뉴인지 모른다.
//   열 선언 = 표의 열 { key, label, input, kind, multi, link, who, lead, owner(첫 열이 다른 자료인가) … }
//   isDay(열) · canAxis(열) 줄 · 열에 놓을 수 있는가(고르기 · 이어진 값 · 사람 · 날짜, 글로 적는 제목은 뺌 — 첫 열이 이어진 값(출결의 학생)이면 됨) · canValue(열) 칸 값에 놓을 수 있는가(값 하나 고르기 · 숫자 · 체크)
//   axesOf(열들, 힌트(cut = 탭이 이미 거른 열 — 처음 값에서 뺌), 저장한 것, 기간이 있는가) → { y, x, v 칸 값(없으면 "" = 개수), unit 일 · 주 · 달, blank 빈 날도 보임, sum 합계 } — 저장한 것이 틀리면 처음 값. 줄 · 열이 될 것이 둘이 안 되면 null
//   term(단위, 날, n) → { unit, from, to, label } 메뉴에 기간이 없을 때 스스로 넘기는 기간(n = 몇 기간 앞뒤)
//   put(지금, 자리, 열) → 새 자리(줄 · 열에 같은 열을 고르면 서로 맞바꿈)
//   tally(줄들, 자리, { days(줄) 날짜 축의 날, vals(줄, 열) → [값], order(열) → [옵션 차례], span { from, to } }) → { ys [값], xs [값], at(y, x) → [줄] } · "" = 비어 있음(맨 끝)
//   sums(칸 값 열) → [[열쇠, 이름]] 고를 수 있는 합계(맨 앞 = 처음 값) · ends(칸 값 열, 옵션들, 합계) → [{ k, t, v 옵션, of(줄들, 값 읽기) → 글, n(…) → 견줄 수 }] 끝 열 · foot(칸 값 열, 합계) → of 끝 줄
//   ranked(줄 값들, 차례 [[열쇠("" = 줄 값), asc | desc]], 견줄 수(줄 값, 열쇠)) → 줄 값들(같으면 받은 차례, 비어 있음은 맨 끝)
//   solo(줄들, 줄의 축 값들(줄), 글(줄)) → Map(줄 값 → 글) 또는 null(줄 하나에 값이 여럿 = 그 속성으로는 못 묶음)
// 규칙: 서버 저장소 docs/기준/화면/조립/레이아웃-확정-261215.md 3-1 · 보기-어긋남-261219.md 14장
import { span, step } from "../core/span.mjs?v=8aa6d65f";
const NUM = ["숫자", "금액", "단위"];
export const isDay = (c) => (c.input === "날짜" || String(c.kind || "").startsWith("날짜")) && c.kind !== "시각", isNum = (c) => (c.input || "글") === "글" && NUM.includes(c.kind);
export const canAxis = (c) => !c.loose && !c.extra && (c.lead === true ? !!c.owner || !!c.link || !!c.who : c.input === "고르기" || !!c.link || !!c.who || isDay(c)), canValue = (c) => c.lead !== true && ((c.input === "고르기" && !c.multi && !c.link && !c.who) || isNum(c) || c.input === "체크");
/* 메뉴가 기간을 넘기지 않을 때 교차표가 스스로 넘기는 기간: 일 = 한 달 · 주 = 한 분기 · 달 = 한 해 */
export function term(unit, day, n = 0) {
  if (unit === "달") { const r = span("year", step("year", day, n)); return Object.assign({ unit: "year" }, r, { label: r.from.slice(0, 4) + "년" }); }
  if (unit === "일") { const r = span("month", n ? step("month", day, n) : day); return Object.assign({ unit: "month" }, r, { label: r.from.slice(0, 4) + "년 " + +r.from.slice(5, 7) + "월" }); }
  const m = +day.slice(5, 7) - 1, from = step("month", day, n * 3 - (m % 3)), q = span("month", from).from; return { unit: "weeks", from: q, to: span("month", step("month", q, 2)).to, label: q.slice(0, 4) + "년 " + ((+q.slice(5, 7) + 2) / 3) + "분기" };
}
export const UNITS = ["일", "주", "달"], SLOTS = [["y", "줄"], ["x", "열"], ["v", "칸 값"]].map(([k, label]) => ({ k, label, what: "axis", must: k !== "v", can: k === "v" ? canValue : canAxis }));
export function axesOf(cols, h, saved, term) {
  const A = cols.filter(canAxis), key = (c) => (c ? c.key : ""), S = saved || {}, ok = (k, L) => L.some((c) => c.key === k); if (A.length < 2) return null;
  const day = A.find((c) => isDay(c) && h.cal && c.key === h.cal.date), who = A.find((c) => c.owner) || A.find((c) => c.who) || A.find((c) => c.link), B = A.filter((c) => c.key !== h.cut), state = B.find((c) => c.key === h.state), sel = B.find((c) => !isDay(c) && c !== state && !c.multi) || B.find((c) => !isDay(c) && c !== state);
  const L0 = (h.look || {})["교차"] || {};   /* 서버가 정한 처음 줄 · 열(출결 = 수강학생) */
  let y = ok(S.y, A) ? S.y : ok(L0.y, A) ? L0.y : key(term && day && who ? who : sel || A[0]), x = ok(S.x, A) ? S.x : ok(L0.x, A) && L0.x !== y ? L0.x : key(term && day ? day : state || B.find((c) => c.key !== y && !isDay(c)) || day);
  if (y === x) { const o = key(A.find((c) => c.key !== y && !isDay(c)) || A.find((c) => c.key !== y)); if (ok(S.x, A)) y = o; else x = o; }
  const V = cols.filter((c) => canValue(c) && c.key !== y && c.key !== x), v = S.v === "" || ok(S.v, V) ? S.v : key(isDay(A.find((c) => c.key === x)) && V.find((c) => c.key === h.state));
  return { y, x, v, unit: UNITS.includes(S.unit) ? S.unit : "일", blank: S.blank !== false, sum: (sums(cols.find((c) => c.key === v)).find(([k]) => k === S.sum) || sums(cols.find((c) => c.key === v))[0])[0] };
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
const say = (n) => n.toLocaleString("ko-KR", { maximumFractionDigits: 1 }), nums = (R, get) => R.map(get).filter((v) => v != null && v !== "").map((v) => Number(String(v).replace(/,/g, ""))).filter(isFinite), sum = (L) => L.reduce((a, b) => a + b, 0), pct = (n, all) => (all ? Math.round((n / all) * 100) : -1);
const NO = ["none", "없음"], CNT = ["cnt", "개수"], PCT = ["pct", "%"], SUM = ["sum", "합"], AVG = ["avg", "평균"];
export const sums = (c) => (!c ? [CNT, NO] : c.input === "체크" ? [CNT, PCT, NO] : isNum(c) ? (c.kind === "금액" ? [SUM, AVG, NO] : [AVG, SUM, NO]) : [["opt", "옵션별 개수"], ["pct", "옵션별 %"], CNT, NO]);
const line = (k, t, n, v, per) => ({ k, t, v, n, of: (R, get) => { const x = n(R, get); return x < 0 || x == null ? "" : say(x) + (per ? "%" : ""); } });
export function ends(c, opts, how) {
  if (how === "none") return []; if (!c || (how === "cnt" && c.input !== "체크")) return [line("cnt", "합계", (R) => R.length)];
  if (c.input === "체크") { const n = (R, get) => R.filter((r) => get(r) === true).length; return [how === "pct" ? line("pct", c.label + " %", (R, get) => pct(n(R, get), R.length), "", true) : line("cnt", c.label, n)]; }
  if (isNum(c)) return [line(how, how === "sum" ? "합" : "평균", (R, get) => { const L = nums(R, get); return !L.length ? null : how === "sum" ? sum(L) : sum(L) / L.length; })];
  return opts.map((v) => { const n = (R, get) => R.filter((r) => get(r) === v).length; return how === "pct" ? line("o:" + v, v, (R, get) => pct(n(R, get), R.length), v, true) : line("o:" + v, v, n, v); });
}
export function foot(c, how) { if (how === "none") return null; const e = c && (c.input === "체크" || isNum(c)) ? ends(c, [], how)[0] : ends(null, [], "cnt")[0]; return (R, get) => (R.length && e.n(R, get) ? e.of(R, get) : ""); }
export function ranked(ys, order, n) { const L = ys.filter(Boolean), at = new Map(L.map((y, i) => [y, i])), val = (y, k) => (k ? n(y, k) ?? -1 : at.get(y)); return L.sort((a, b) => { for (const [k, dir] of order) { const d = val(a, k) - val(b, k); if (d) return dir === "desc" ? -d : d; } return at.get(a) - at.get(b); }).concat(ys.filter((y) => !y)); }
export function solo(rows, yOf, text) { const M = new Map(); for (const row of rows) for (const y of yOf(row)) { const t = text(row); if (M.has(y) && M.get(y) !== t) return null; M.set(y, t); } return M; }
/* 좁은 칸의 글: 첫 글자 — 다른 옵션과 겹치면 두 글자 */
export const short = (v, opts) => { const near = (n) => opts.filter((x) => x !== v && x.slice(0, n) === v.slice(0, n)); return !near(1).length ? v[0] : !near(2).length ? v.slice(0, 2) : [...v.slice(2)].find((c, i) => near(2).every((x) => x[i + 2] !== c)) || v.slice(0, 2); };
