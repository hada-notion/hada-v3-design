// 캘린더 보기 설정의 단축키 — Alt+휠(눈금 · 보이는 주)과 숫자(보이는 요일).
//   lookWheel(box, look(), set(바뀐 설정)) → 떼는 함수 · lookDigit(e, look()) → 바뀐 설정, 숫자가 아니면 undefined · 이 보기에 없는 숫자면 null · isToday(e) → 오늘로 가는 키인가
// 기준: 서버 저장소 docs/기준/화면/단축키.md
import { digit, zoom } from "../cal/look.mjs?v=1d6f6522";
const ROLL_MS = 180;   /* 휠 한 번에 한 단계 */
export function lookWheel(box, look, set) {
  let rolled = 0; const roll = (e) => { if (!e.altKey) return; e.preventDefault(); if (Date.now() - rolled < ROLL_MS) return; rolled = Date.now(); const v = zoom(look(), e.deltaY < 0 ? 1 : -1); if (v) set(v); };
  box.addEventListener("wheel", roll, { passive: false }); return () => box.removeEventListener("wheel", roll);
}
/* 누른 자리로 앎 — 숫자 키패드는 NumLock · 한글 입력 상태에 따라 글자가 달라짐 */
export function lookDigit(e, look) { const num = (/^(?:Digit|Numpad)([1-9])$/.exec(e.code) || /^([1-9])$/.exec(e.key) || [])[1]; return num && digit(look, +num); }
/* T = 오늘로(한글 입력 상태여도 같은 자리의 키) */
export const isToday = (e) => e.code === "KeyT";
