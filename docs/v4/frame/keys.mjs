// 하단바에 보일 키 — 지금 누른 자리에 맞는 한 벌만(대표 261225: 평소 = 일반, 표의 칸 · 달력의 일정 · 카드를 고르면 그 보기의 키, 글을 쓰면 편집기의 키).
//   whereOf(문서) → 자리 이름 · KEYS[자리] = [[키, 하는 일], …] — 그 부품이 실제로 받는 것만(기준: 서버 저장소 docs/기준/화면/단축키.md)
//   watch(문서, 바뀌면 부를 것) → 끄기. 원본 결정: docs/결정/화면/하단바.md
const ASIDE = ["Space", "보조창"], DEL = ["Delete", "삭제"], UNDO = ["Ctrl+Z", "되돌리기"], FREE = ["Esc", "고름 풀기"];
const EDIT = [["/", "블록 고르기"], ["#  -  []", "제목 · 목록 · 체크"], ["Ctrl+B · I · U", "굵게 · 기울임 · 밑줄"], ["Ctrl+K", "링크"], ["Ctrl+Shift+↑↓", "블록 옮기기"], ["Ctrl+/", "모두 보기"]];
export const KEYS = {
  일반: [["Alt+←", "뒤로"], ["Alt+[", "메뉴"], ["Alt+]", "보조창"], ["Alt+\\", "채팅"], UNDO, ["Ctrl+K", "찾기"], ["Esc", "닫기"]],
  표: [["←→ ↑↓", "칸 이동"], ["Enter", "입력"], ASIDE, ["Shift+↑↓", "여러 칸"], ["Ctrl+C · V", "복사 · 붙여넣기"], ["Delete", "비우기"], UNDO, ["Esc", "줄 고르기"]],
  줄: [["↑↓", "줄 이동"], ["Shift+↑↓", "여러 줄"], DEL, UNDO, FREE],
  목록: [["↑↓", "이동"], ASIDE, DEL, UNDO, FREE],
  체크: [["↑↓", "이동"], ["1 · 2 · 3", "차례대로 체크"], ["0", "비우기"], ASIDE, UNDO, FREE],
  일정: [["←→", "앞뒤 일정"], ["PgUp · PgDn", "한 달"], ["T", "오늘"], ["Alt+휠", "확대"], UNDO, ["Esc", "닫기"]],
  블록: [["←→", "앞뒤 일정"], ASIDE, DEL, UNDO, FREE],
  날짜: [["←→", "하루"], ["↑↓", "한 주"], ["PgUp · PgDn", "한 달"], ["Enter", "하루 보기"], ["T", "오늘"], ["Alt+휠", "확대"]],
  정보: [["↑↓", "항목 이동"], ["Enter", "입력"], UNDO, FREE],
  입력: [["Enter", "저장"], ["Tab", "다음 칸"], ["Esc", "취소"]],
  기록: EDIT.concat([["Ctrl+Enter", "저장"]]),
  피드: EDIT.concat([["Ctrl+Enter", "게시"]]),
};
const seen = (e) => !!e && e.getClientRects().length > 0, find = (root, q) => [...root.querySelectorAll(q)].find(seen);
export function whereOf(doc) {
  const a = doc.activeElement || doc.body, up = (q) => a.closest && a.closest(q);
  if (a.tagName === "HADA-DOC") return a.hasAttribute("readonly") ? "일반" : up(".bw") ? "피드" : "기록";
  const typing = /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(checkbox|radio|range|file)$/.test(a.type) && !a.classList.contains("idle"), info = up(".if-r"), cell = up(".tb-c");
  if (typing) return info || cell ? "입력" : "일반";
  if (info && info.classList.contains("on")) return "정보";
  const grid = up(".tbx"); if (grid) return find(grid, '.tb-row[aria-selected="true"]') ? "줄" : find(grid, ".tb-c.sel") ? "표" : "일반";
  const list = up(".bd"), row = list && find(list, ".bd-r.on"); if (row) return row.querySelector(".bd-sg") ? "체크" : "목록";
  const own = up(".pn"); if (own) return find(own, ".on[data-id]") ? "블록" : "일반";
  if (a !== doc.body && up(".as,.fr-side,.sw,.ak")) return "일반";
  return find(doc, ".cx-ev.on") ? "일정" : find(doc, ".cx .at") ? "날짜" : "일반";
}
const HEAR = ["focusin", "focusout", "pointerup", "keyup"];
export function watch(doc, turn) {
  let was = "일반", t = 0; const look = () => { t = 0; const k = whereOf(doc); if (k !== was) { was = k; turn(k); } }, soon = () => { if (!t) t = setTimeout(look, 60); };   /* 누른 부품이 고른 표시를 다 바꾼 뒤에 봄 */
  HEAR.forEach((k) => doc.addEventListener(k, soon, true)); return () => { clearTimeout(t); HEAR.forEach((k) => doc.removeEventListener(k, soon, true)); };
}
