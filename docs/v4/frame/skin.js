// 학원 스킨 — 학원 색 하나를 화면 전체의 강조 자리(--강조 묶음 · 로그인 화면의 --브랜드)에 입힌다. 뜻이 있는 색(상태 칩 · 차트 · 분류 · 토요일)은 그대로.
//   skin.start() 이 기기에 둔 마지막 색으로 먼저 입힘(로그인 화면부터) · read(창구) 서버의 색으로 · put(창구, 색코드 또는 '') → Promise{ ok, why } 바로 입히고 저장, 거절이면 되돌림
//   skin.now() → 지금 색코드('' = 기본) · base() → 하다 기본의 색코드 · was() → 읽히게 진하게 고쳤으면 그 색 · ten() → 고를 색 [{ n 이름, hex }]
// 규칙: 서버 저장소 docs/결정/화면/학원-스킨.md
import { skinOf } from "../core/skin.mjs?v=2cb66b96";
import { FIXED, hex } from "../inputs/color/logic.mjs?v=2cb66b96";
import { toneOf } from "../inputs/pick-board/draw.js?v=2cb66b96";

const KEEP = "hada-v4-skin", ROOT = document.documentElement;
const val = (name) => hex(getComputedStyle(ROOT).getPropertyValue("--" + name));
let cur = "", made = null;
const base = () => val("파랑-7"), ten = () => FIXED.map((n) => ({ n, hex: val(toneOf(n)[1]), bg: val(toneOf(n)[0]) }));
function wear(v) {
  cur = hex(v); const x = ten().find((y) => y.hex === cur); made = cur ? skinOf(cur, x ? x.bg : "", { 강조: val("파랑-7"), 진함: val("파랑-7-2"), 중간: val("파랑-4"), 연함: val("파랑-1") }) : null;
  const S = made || {}; Object.entries({ "강조": S.강조, "강조-연한바탕": S.연한바탕, "강조-누름": S.누름, "강조-진함": S.진함, "강조-중간": S.중간, "강조-연함": S.연함, "브랜드": S.강조, "브랜드-진함": S.누름 }).forEach(([k, c]) => (c ? ROOT.style.setProperty("--" + k, c) : ROOT.style.removeProperty("--" + k)));
  if (cur) localStorage.setItem(KEEP, cur); else localStorage.removeItem(KEEP);
}
export const skin = {
  base, ten, now: () => cur, was: () => (made && made.was ? made : null),
  start: () => wear(localStorage.getItem(KEEP)),
  read: (call) => call({ op: "academyInfo" }).then((r) => { if (r.ok) wear(r.accent_color); }),
  put(call, v) { const old = cur; wear(v); return call({ op: "setAcademyAccent", accent_color: cur || null }).catch(() => ({ ok: false, why: "net" })).then((r) => { if (!r.ok) wear(old); return r; }); },
};
