// 편집기가 바깥(서버)에 시키는 일 — 자리(app.js)가 한 번 건넴. 건네지 않으면 사진 · 파일 · 링크 카드를 넣지 못함(학부모 화면 · 견본).
//   HANDS.on() · up(파일) → Promise{ ok, why, id, name, kind "img"|"file" } · look(id) → Promise{ url, name, bytes } | null · open(id) 새 창 → Promise{ ok, why } · link(주소) → Promise{ ok, title, desc, image } · say(글)
export const HANDS = { on: () => false };
export function setHands(h) { Object.assign(HANDS, h, { on: () => true }); }
