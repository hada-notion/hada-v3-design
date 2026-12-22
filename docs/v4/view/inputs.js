// 입력기 이름표 한 곳 — 열 선언의 input(입력기 이름)으로 어느 입력기를 열지 정한다. 표 칸 · 보조창 정보 줄 · 개별 페이지 정보 줄이 모두 이 표로 연다.
//   INPUTS[이름] = { open(값 자리, 넘길 값, 효과 받는 함수) → { send, value, view, el, destroy }, check(열 선언, 값) → { v, err }(붙여넣기 꼴 검사),
//                   cell(열 선언, 값) → 표 칸의 닫힌 모습 글(HTML) = 그 입력기가 보이는 꼴 — 없으면 표가 글 그대로 그림, align(열 선언) → 그 칸의 정렬 }
//   표 칸을 조립하는 곳은 cell.js(닫힌 모습 + 줄 아이콘 + 칸 테두리)
//   idle(이름) = 표가 고른 칸에 놓고 키만 듣는 쉬는 입력 요소
// 다른 입력기의 그리기 층이 생기면 여기에 한 줄 더하고, 화면 명세의 열 선언에서 input 만 바꾼다.
import { textInput, blank, textCell, textAlign } from "../inputs/text/draw.js?v=51371a7e";
import { check } from "../inputs/text/logic.mjs?v=51371a7e";
import { pickInput, pickCheck, pickCell } from "../inputs/pick-board/draw.js?v=51371a7e";
import { checkInput, checkCell } from "../inputs/check/draw.js?v=51371a7e";
import { check as checkCheck } from "../inputs/check/logic.mjs?v=51371a7e";
import { dateInput, dateCheck } from "../inputs/date-board/draw.js?v=51371a7e";
export const INPUTS = {
  "글": { open: textInput, check, cell: textCell, align: textAlign },
  "고르기": { open: pickInput, check: pickCheck, cell: pickCell },
  "체크": { open: checkInput, check: checkCheck, cell: checkCell },
  "날짜": { open: dateInput, check: dateCheck },
};
export const inputOf = (c) => INPUTS[c.input || "글"];
export const idle = blank;
