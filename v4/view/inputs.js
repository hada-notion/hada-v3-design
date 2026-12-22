// 입력기 이름표 한 곳 — 열 선언의 input(입력기 이름)으로 어느 입력기를 열지 정한다. 표 칸 · 보조창 정보 줄 · 개별 페이지 정보 줄이 모두 이 표로 연다.
//   INPUTS[이름] = { open(값 자리, 넘길 값, 효과 받는 함수) → { send, value, view, el, destroy }, check(열 선언, 값) → { v, err }(붙여넣기 꼴 검사) }
//   idle(이름) = 표가 고른 칸에 놓고 키만 듣는 쉬는 입력 요소
// 지금 그리기 층이 있는 입력기는 글 하나다. 다른 입력기의 그리기 층이 생기면 여기에 한 줄 더하고, 화면 명세의 열 선언에서 input 만 바꾼다.
import { textInput, blank } from "../inputs/text/draw.js";
import { check } from "../inputs/text/logic.mjs";
export const INPUTS = {
  "글": { open: textInput, check },
};
export const inputOf = (c) => INPUTS[c.input || "글"];
export const idle = blank;
