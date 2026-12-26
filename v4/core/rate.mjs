// 비율 색 규칙 — 높을수록 좋은 비율 · 점수의 숫자에 색을 정한다(대표 261227). 그리기와 무관한 순수 계산.
//   rateTone(숫자 0 ~ 100) → 옵션 색 이름 · rateParts(글) → [{ t 조각 글, c 색 이름(숫자가 없는 조각은 없음) }] — 조각은 가운뎃점( · )으로 나뉜 것, 숫자는 그 조각의 첫 "N%" · "N점"
// 정한 것: 서버 저장소 docs/결정/화면/비율-색-규칙.md
export const RATE = [[90, "파랑"], [80, "초록"], [70, "노랑"], [60, "주황"], [0, "빨강"]];
export const rateTone = (n) => (RATE.find(([m]) => n >= m) || RATE[RATE.length - 1])[1];
export const rateParts = (text) => String(text == null ? "" : text).split(" · ").filter(Boolean).map((t) => { const m = /(\d+(?:\.\d+)?)\s*(?:%|점)/.exec(t); return m ? { t, c: rateTone(Number(m[1])) } : { t, c: "없음" }; });
