// 메뉴 위 탭의 숫자 — 어느 탭에 무엇을 세는지 여기 표 한 곳. 여기 없는 탭은 숫자가 없다(세어도 할 일이 달라지지 않는 탭).
//   countOf(메뉴 key, 탭 이름) → { todo 처리해야 줄어드는 것(배지), lead 숫자 앞 글, hit(오늘) → (열 → 값 글) → 셀 줄인가 } 또는 null. 탭의 조건에 맞는 줄 가운데서만 셈 · 0이면 안 보임(page/tabs.js)
// 기준: 서버 저장소 docs/결정/화면/탭-숫자-없음.md(대표 261223)
import { dayOf, span } from "../core/span.mjs?v=371839d9";
const NOW = {}, TODO = { todo: true };
const month = (from, to = from, not) => ({ lead: "이번 달", hit: (today) => { const m = span("month", today); return (get) => { const a = dayOf(get(from)), b = dayOf(get(to)) || a; return !!a && a <= m.to && b >= m.from && !(not && String(get(not)) === "true"); }; } });
const talk = month("일시", "일시", "취소");
const AT = {
  "학생/학생 목록": { 신규문의: TODO, 등록보류: NOW, 등록예정: NOW, 등록: NOW, 퇴원: month("퇴원일") },
  "직원/직원 목록": { 재직: NOW, "입사 예정": NOW, 휴직: NOW },
  "직원/휴가": { 신청: TODO, 승인: month("시작일", "끝일") },
  "운영/할 일": { "할 일": { todo: true, hit: (today) => (get) => { const d = dayOf(get("날짜")); return !!d && d <= today; } }, 보류: NOW },
  "클래스/클래스 목록": { "운영 중": NOW, "개강 예정": NOW },
  "클래스/수강학생": { 수강: NOW, 수강예정: NOW, 종료: month("끝") },
  "라이브러리/진도": { "진행 중": NOW },
  "운영/공지사항": { "공지 중": NOW },
  "학생/상담": { 등록상담: talk, 정규상담: talk },
};
const every = () => () => true;
export const countOf = (menu, tab) => { const c = (AT[menu] || {})[tab]; return c ? { todo: !!c.todo, lead: c.lead || "", hit: c.hit || every } : null; };
