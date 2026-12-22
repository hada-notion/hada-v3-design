// 입력기 이름표 한 곳 — 열 선언의 input(입력기 이름)으로 어느 입력기를 열지 정한다. 표 칸 · 보조창 정보 줄 · 개별 페이지 정보 줄이 모두 이 표로 연다.
//   INPUTS[이름] = { open(값 자리, 넘길 값, 효과 받는 함수) → { send, value, view, el, destroy },
//                   cell(열 선언, 값) → 표 칸의 닫힌 모습 글(HTML) = 그 입력기가 보이는 꼴 — 없으면 표가 글 그대로 그림, say(열 선언, 값) → 그 꼴에 보이는 글(찾기가 봄 — 없으면 글 그대로), align(열 선언) → 그 칸의 정렬 }
//   표 칸을 조립하는 곳은 cell.js(닫힌 모습 + 줄 아이콘)
//   idle(이름) = 표가 고른 칸에 놓고 키만 듣는 쉬는 입력 요소
// 다른 입력기의 그리기 층이 생기면 여기에 한 줄 더하고, 화면 명세의 열 선언에서 input 만 바꾼다.
import { textInput, blank, textCell, textSay, textAlign } from "../inputs/text/draw.js?v=8fbe23f6";
import { pickInput, pickCell, pickSay } from "../inputs/pick-board/draw.js?v=8fbe23f6";
import { checkInput, checkCell } from "../inputs/check/draw.js?v=8fbe23f6";
import { dateInput } from "../inputs/date-board/draw.js?v=8fbe23f6";
export const INPUTS = {
  "글": { open: textInput, cell: textCell, say: textSay, align: textAlign },
  "고르기": { open: pickInput, cell: pickCell, say: pickSay },
  "체크": { open: checkInput, cell: checkCell, say: () => "" },
  "날짜": { open: dateInput },
};
export const inputOf = (c) => INPUTS[c.input || "글"];
export const idle = blank;
