// 대시보드의 작동 층 — 카드 목록을 다듬고, 처음 카드를 고르고, 줄을 세는 계산만(그리기 없음).
//   카드 = { t 종류(TYPES), w 폭 1~4칸, h 높이(HEIGHTS), name 적은 이름(없으면 nameOf), by 나눌 열, agg 셈("" 줄 수 | "합계" | "평균" | "비율" 거르기 전의 줄에서 차지하는 몫 — 숫자 카드만), num 셀 숫자 열, on 이번 달만 셀 날짜 열(숫자 카드) · term "올해" = 달 대신 해, filter 필터 값, sort [[열, 차례]], slots 줄 보기의 자리 }
//   clean(카드들, 열들) → 없는 종류 · 열은 버리고 최소 크기를 지킨 카드들 · firstCards(열들, 힌트) → 저장한 적 없을 때의 카드
//   tally(줄들, 카드, 값(줄, 열), 열, 이 날의 달까지만) → [{ k 값, n }] · calc(줄들, 카드, 값) → 수(셀 것이 없으면 null) · monthly(줄들, 카드, 값, 오늘) → { now, was } 이번 달 · 지난달(올해 · 지난해) · scale(가장 큰 값, 정수인가, 가장 작은 값) → 눈금들(작은 값이 음수면 0 아래로도) · tones(값들, 옵션들, 색 이름 → 값 이름) → { 값: 색 값 이름 }
//   열 = { key, label, by 나눌 수 있음, num 숫자, time 날짜, opts 고르기 }
// 규칙: 서버 저장소 docs/결정/화면/격자-카드-최소-크기.md · 레이아웃-이름.md · docs/기준/화면/조립/레이아웃-확정-261215.md 5장
import { KINDS } from "../board/logic.mjs?v=b0b59544";
export const RATIO = "비율", YEAR = "올해";
export const DASH = "대시보드", COLS = 4, HEIGHTS = ["작게", "보통", "크게"];
export const TYPES = { "숫자": { w: 1, h: "작게" }, "원": { w: 1, h: "보통" }, "막대": { w: 2, h: "보통" }, "선": { w: 2, h: "보통" }, "목록": { w: 1, h: "보통" }, "카드": { w: 2, h: "보통" }, "갤러리": { w: 2, h: "보통" }, "피드": { w: 2, h: "보통" }, "표": { w: 2, h: "보통" }, "월간": { w: 2, h: "크게" }, "주간": { w: 2, h: "크게" } };
export const isRows = (t) => !!KINDS[t] || t === "표", isCal = (t) => t === "월간" || t === "주간", isChart = (t) => ["원", "막대", "선"].includes(t);
export const fits = (c) => { const m = TYPES[c.t], at = (h) => Math.max(HEIGHTS.indexOf(m.h), HEIGHTS.indexOf(h)); return Object.assign({}, c, { w: Math.min(COLS, Math.max(m.w, c.w || 0)), h: HEIGHTS[at(c.h)] }); };
export function clean(cards, cols) {
  const has = (k, what) => cols.some((c) => c.key === k && c[what]);
  return (Array.isArray(cards) ? cards : []).filter((c) => c && TYPES[c.t]).map((c) => {
    const x = fits(c); if (x.agg && !(x.agg === RATIO && x.t === "숫자") && !has(x.num, "num")) { delete x.agg; delete x.num; } if (x.on && !has(x.on, "time")) delete x.on;
    if (isChart(x.t) && !has(x.by, "by")) { const c0 = byOf(cols); if (!c0) return null; x.by = c0.key; } return x;
  }).filter(Boolean);
}
const byOf = (cols) => cols.find((c) => c.by && c.opts) || cols.find((c) => c.by);
export function firstCards(cols, hint) {
  const st = cols.find((c) => c.key === hint.state && c.by) || cols.find((c) => c.by && c.opts), num = cols.find((c) => c.num && c.won), day = cols.find((c) => c.key === hint.date && c.by);
  const N = [{}].concat(day ? { on: day.key } : [], num ? { agg: "합계", num: num.key } : [], day && num ? { agg: "합계", num: num.key, on: day.key } : []);
  const L = N.map((x) => Object.assign({ t: "숫자", w: N.length > 1 ? COLS / N.length : 1 }, x)).concat(st ? { t: "원", by: st.key } : [], day ? { t: "선", w: st ? COLS - 1 : COLS, by: day.key } : []).map(fits), used = L.reduce((a, c) => a + c.w, 0) % COLS;
  return L.concat(fits({ t: "목록", w: COLS - used, ...(hint.date ? { sort: [[hint.date, "desc"]] } : {}) }));   /* 목록이 남은 폭을 채움 */
}
export function calc(rows, c, value) {
  if (!c.agg) return rows.length;
  const V = rows.map((r) => value(r, c.num)).filter((v) => v != null && v !== "").map(Number).filter((n) => !isNaN(n)); if (!V.length) return null;
  const sum = V.reduce((a, b) => a + b, 0); return Math.round((c.agg === "평균" ? sum / V.length : sum) * 100) / 100;
}
/* 이번 달과 지난달(오늘 = 'YYYY-MM-DD') */
export function monthly(rows, c, value, today) {
  const Y = c.term === YEAR, now = Y ? today.slice(0, 4) : month(today), at = (r) => month(value(r, c.on)), of = (k) => calc(rows.filter((r) => (Y ? at(r).slice(0, 4) : at(r)) === k), c, value) || 0;
  return { now: of(now), was: of(Y ? String(now - 1) : prev(now)) };
}
/* 세로 눈금 넷 안팎: 1 · 2 · 5 의 배수, 세는 것이 줄이면 1 아래로 나누지 않음 */
export function scale(max, whole, min = 0) {
  const raw = (Math.max(0, max) - Math.min(0, min)) / 4, p = 10 ** Math.floor(Math.log10(raw)), s = Math.max(whole ? 1 : 0, [1, 2, 5, 10].find((n) => n * p >= raw) * p);
  const lo = Math.floor(Math.min(0, min) / s + 1e-9), hi = Math.ceil(Math.max(0, max) / s - 1e-9); return Array.from({ length: hi - lo + 1 }, (_, i) => Math.round((lo + i) * s * 100) / 100 || 0);
}
/* 날짜는 달로 묶고 사이의 빈 달도 채움(끝에서 여섯 달은 늘, 많아도 열두 달) */
const month = (v) => { const d = String(v || "").replace(/\D/g, ""); return d.length >= 6 ? d.slice(0, 4) + "." + d.slice(4, 6) : ""; };
export const HALF = 6;
const prev = (m) => { const [y, n] = m.split(".").map(Number); return n === 1 ? y - 1 + ".12" : y + "." + String(n - 1).padStart(2, "0"); };
const next = (m) => { const [y, n] = m.split(".").map(Number); return n === 12 ? y + 1 + ".01" : y + "." + String(n + 1).padStart(2, "0"); };
export function tally(rows, c, value, col, until) {
  const G = new Map(); rows.forEach((r) => { const v = value(r, c.by); (Array.isArray(v) && v.length ? v : [v]).forEach((x) => { const k = col.time ? month(x) : x == null || Array.isArray(x) ? "" : String(x); if (!G.has(k)) G.set(k, []); G.get(k).push(r); }); });
  if (col.time) { G.delete(""); if (until && G.size) { const m = month(until); if (!G.has(m)) G.set(m, []); G.forEach((_, k) => k > m && G.delete(k)); } const K = [...G.keys()].sort(); if (!K.length) return []; let from = K[K.length - 1]; for (let i = 1; i < HALF; i++) from = prev(from); for (let m = from < K[0] ? from : K[0]; m < K[K.length - 1]; m = next(m)) if (!G.has(m)) G.set(m, []); return [...G.keys()].sort().slice(-12).map((k) => ({ k, n: calc(G.get(k), c, value) || 0 })); }
  const L = [...G].map(([k, R]) => ({ k, n: calc(R, c, value) || 0 })), at = (k) => { const i = (col.opts || []).findIndex((o) => o.v === k); return i < 0 ? 1e6 : i; };
  return L.sort((a, b) => at(a.k) - at(b.k) || b.n - a.n);
}
/* 원 조각의 색: 옵션마다 제 색이 다르면 그 색, 아니면 정한 차례(색각 검사를 통과한 다섯) — 값에 매인 색이라 거르거나 차례가 바뀌어도 그대로 */
export const ORDER = ["파랑-5", "초록-5", "고르기-보라-점", "주황-5", "고르기-분홍-점"];
export const REST = "회색-4";
export function tones(keys, opts, dot) {
  const own = opts && opts.map((o) => dot(o.c)), K = opts ? opts.map((o) => o.v) : keys.slice().sort(), use = own && new Set(own).size === own.length ? own : ORDER;
  return Object.fromEntries(K.map((k, i) => [k, use[i] || REST]));
}
/* 원에는 다섯 조각까지, 나머지는 '그 밖' 하나로 */
export const slices = (L) => { const S = L.filter((x) => x.n > 0).sort((a, b) => b.n - a.n), r = S.slice(5).reduce((a, x) => a + x.n, 0); return S.slice(0, 5).concat(r ? { k: null, n: r } : []); };
