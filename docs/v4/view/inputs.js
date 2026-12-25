// 입력기 이름표 한 곳 — 열 선언의 input(입력기 이름)으로 어느 입력기를 열지 정한다. 표 칸 · 보조창 정보 줄 · 개별 페이지 정보 줄이 모두 이 표로 연다.
//   INPUTS[이름] = { open(값 자리, 넘길 값, 효과 받는 함수) → { send, value, view, el, destroy },
//                   cell(열 선언, 값) → 표 칸의 닫힌 모습 글(HTML) = 그 입력기가 보이는 꼴 — 없으면 표가 글 그대로 그림, say(열 선언, 값) → 그 꼴에 보이는 글(찾기가 봄 — 없으면 글 그대로), align(열 선언) → 그 칸의 정렬 }
//                   keyless = 표 칸에서 글자를 쳐도 열리지 않음(글로 넣는 값이 아님), hold = 고른 칸의 쉬는 입력 요소가 저장된 글을 미리 쥠(한글 조합이 글 끝에서 이어짐)
//                   w = 너비를 정하지 않은 열의 기본 너비(없으면 cell.js 의 기본 너비) — 긴 글 = 열었을 때 뜨는 입력창의 최소 너비와 같음
//   표 칸을 조립하는 곳은 cell.js(닫힌 모습 + 줄 아이콘)
//   idle(이름) = 표가 고른 칸에 놓고 키만 듣는 쉬는 입력 요소
// 다른 입력기의 그리기 층이 생기면 여기에 한 줄 더하고, 화면 명세의 열 선언에서 input 만 바꾼다.
import { N } from "../values/values.js?v=c144a2f2";
import { textInput, blank, textCell, textSay, textAlign } from "../inputs/text/draw.js?v=c144a2f2";
import { pickInput, pickCell, pickSay } from "../inputs/pick-board/draw.js?v=c144a2f2";
import { checkInput, checkCell } from "../inputs/check/draw.js?v=c144a2f2";
import { dateInput } from "../inputs/date-board/draw.js?v=c144a2f2";
import { textMax } from "../inputs/date-board/logic.mjs?v=c144a2f2";
import { longText, longCell } from "../inputs/long-text/draw.js?v=c144a2f2";
import { docCell, docInput } from "../inputs/doc/draw.js?v=c144a2f2";
import { colorInput, colorCell } from "../inputs/color/draw.js?v=c144a2f2";
import { fileInput, fileCell, fileSay } from "../inputs/file/draw.js?v=c144a2f2";
import { crop } from "../inputs/file/crop.js?v=c144a2f2";
/* 파일 · 사진: 받은 파일을 열 선언의 up(파일, { photo, shrink, pct(0~100) }) → Promise{ ok, file 저장할 파일 값(사진 = { src }) | why } 로 올리고 그 답을 입력기에 돌려줌. 틀이 있는 사진(round · square)은 올리기 전에 자르기 창에서 맞춤 — 취소하면 앞 사진 그대로 */
const WHOLE = new Map();   /* 잘라 올린 사진의 주소 → 고른 원래 그림 — 이 창을 닫기 전까지는 잘린 바깥까지 다시 맞출 수 있게(서버에는 자른 것만) */
const files = (kind) => ({
  open(host, o, cb) {
    const framed = kind === "사진" && (o.round || o.square), cut = (file) => (framed ? crop(file, { round: !!o.round }) : Promise.resolve(file)), BAD = "읽을 수 없는 그림입니다";
    const inp = fileInput(host, Object.assign({}, o, { kind }), (f) => {
      if (f.t === "fit") return (WHOLE.has(f.src) ? Promise.resolve(WHOLE.get(f.src)) : fetch(f.src, { cache: "no-store" }).then((r) => (r.ok ? r.blob() : Promise.reject(r)))).then((b) => inp.send({ type: "drop", files: [new File([b], "사진.jpg", { type: b.type })] }), () => cb({ t: "notice", text: "사진을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요" }));
      if (f.t !== "upload") return cb(f);
      f.files.forEach((file, i) => { const id = f.ids[i], no = (text) => inp.send({ type: "failed", id, text });
        cut(file).then((pic) => (!pic ? inp.send({ type: "remove", id }) : o.up(pic, { photo: f.photo, shrink: f.shrink, pct: (pct) => inp.send({ type: "progress", id, pct }) }).then((r) => { if (!r.ok) return no(r.why); if (framed) WHOLE.set(r.file.src, file); inp.send({ type: "uploaded", id, file: r.file }); }, () => no())), () => no(BAD)); });
    });
    return inp;
  },
  cell: (c, v) => fileCell(Object.assign({}, c, { kind }), v), say: (c, v) => fileSay({ kind }, v), keyless: true,
});
export const INPUTS = {
  "글": { open: textInput, cell: textCell, say: textSay, align: textAlign },
  "고르기": { open: pickInput, cell: pickCell, say: pickSay },
  "체크": { open: checkInput, cell: checkCell, say: () => "", keyless: true },
  "날짜": { open: dateInput, minW: (c) => textMax(c) * N["간격-8"] + N["간격-묶음"] * 2 },
  "긴글": { open: longText, cell: longCell, hold: true, w: N["크기-240"] },
  "색": { open: colorInput, cell: colorCell, keyless: true },
  "파일": files("파일"),
  "사진": files("사진"),
};
/* 긴 글 가운데 본문(열 선언의 doc) = 공용 편집기. 저장 값은 같은 글(마크다운) */
const DOC = { open: docInput, cell: (c, v) => longCell(c, docCell(v)), say: (c, v) => docCell(v), w: N["크기-240"] };
export const inputOf = (c) => (c.doc && c.input === "긴글" ? DOC : INPUTS[c.input || "글"]);
export const idle = blank;
