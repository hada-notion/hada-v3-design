// 우리 표에서 복사한 칸 — 글과 함께 클립보드에 담는 표시. 고르는 값 · 체크 · 추정 날짜처럼 글만으로는 옮길 수 없는 것을 칸 종류와 저장 값으로 담는다. 순수 계산.
//   TYPE = 클립보드의 자리 이름(copy · paste 이벤트의 clipboardData 로만 읽고 씀 — 권한 물음이 없고, 다른 글 칸을 거치면 저절로 사라져 밖에서 온 것이 됨)
//   kindOf(열 선언) → 칸 종류 글("" = 직접 적는 칸) · cellFor(열 선언, 값, 보이는 글, 추정 값 글) → 담을 칸 { t 보이는 글, k 종류, v 저장 값 글 }
//   pack([[칸]]) → 글 · unpack(글) → [[칸]] 또는 null(우리 것이 아님 · 꼴이 틀림)
//   take(열 선언, 칸) → 그 열에 넣을 값, 받을 수 없으면 undefined — 표시를 믿지 않고 지금 목록에 있는 값인지 다시 봄
//     고르는 칸은 같은 종류끼리만. 열 선언의 id(값) = 값 대신 견줄 열쇠(같은 이름이 있을 수 있는 이어진 값 — 못 찾으면 "")
//     색 = 받는 열에도 있는 색만 · 파일 · 사진은 옮기지 않음(빈 칸만)
//     추정 날짜 = '2012(추정)' 그대로 값이 되어 추정인 채로 저장됨(열 선언에 추정 표시 칸 also 가 있을 때만)
// 규칙: 서버 저장소 docs/결정/화면/붙여넣기-받는-칸.md
import { names } from "../inputs/color/logic.mjs?v=28ab36ad";
import { own } from "../inputs/color/own.mjs?v=28ab36ad";
export const TYPE = "application/x-hada-cells", CHECK = "체크", GUESS = "추정", EST = "(추정)";
export const kindOf = (c) => (c.input === "고르기" ? "고르기:" + c.key : [CHECK, "색", "파일", "사진"].includes(c.input) ? c.input : "");
const idOf = (c, v) => (c.id ? c.id(v) : String(v));
export function cellFor(c, v, t, est) {
  const k = kindOf(c); if (est) return { t: est + EST, k: GUESS, v: est + EST };
  t = String(t == null ? "" : t); if (!k) return { t, k, v: "" };
  if (k === CHECK) return { t: v === true ? "예" : "", k, v: String(v === true) };
  const none = v == null || v === "", id = none ? "" : idOf(c, v); return { t, k: none || id ? k : "?", v: id };   /* "?" = 어느 값인지 가릴 수 없음 → 받는 쪽이 뺌 */
}
export const pack = (rows) => JSON.stringify({ rows });
export function unpack(text) {
  let o = null; try { o = JSON.parse(text); } catch (e) { return null; }
  const R = o && o.rows, good = (x) => x && ["t", "k", "v"].every((k) => typeof x[k] === "string");
  return Array.isArray(R) && R.length && R.every((r) => Array.isArray(r) && r.length === R[0].length && r.length && r.every(good)) ? R : null;
}
export function take(c, x) {
  if (x.k === GUESS) return c.also && /^(19|20)\d\d\(추정\)$/.test(x.v) ? x.v : undefined;
  if (x.k !== kindOf(c)) return undefined;
  if (x.k === CHECK) return x.v === "true"; if (x.v === "") return "";
  if (x.k === "색") return names(Object.assign({ more: own() }, c)).find((n) => n === x.v);
  const L = ((typeof c.opts === "function" ? c.opts() : c.opts) || []).map((q) => (q && typeof q === "object" ? q.v : q)); return L.find((v) => idOf(c, v) === x.v);
}
