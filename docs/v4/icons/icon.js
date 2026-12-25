// 아이콘 부품 — 선 아이콘(svg)은 이 파일만 그린다. icon(길, 크기, 굵기) · 길은 PATH 이름 또는 path d 글.
// 원본: 틀(project/Full.dc.html ▼틀:위 · ▼틀:채팅)과 입구(tools/build-app.cjs SI · I_LOCK · I_BOOK · I_BACK, tools/app/gate-parts.js)의 아이콘 길
import { esc } from "../core/dom.js?v=70982e8b";
export const PATH = {
  side: "M3 3h18v18H3zM9 3v18", back: "M19 12H5M12 19l-7-7 7-7", fwd: "M5 12h14M12 5l7 7-7 7",
  undo: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11", redo: "m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", talk: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z", down: "m6 9 6 6 6-6", updown: "m7 15 5 5 5-5M7 9l5-5 5 5",
  smile: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14a4.2 4.2 0 0 0 7 0M9 10h.01M15 10h.01",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",
  out: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  cam: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  right: "m9 18 6-6-6-6",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", check: "M20 6 9 17l-5-5", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", plus: "M12 5v14M5 12h14",
  flag: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7", list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  left: "m15 18-6-6 6-6", fold: "m6 17 5-5-5-5M13 17l5-5-5-5", unfold: "m18 17-5-5 5-5M11 17l-5-5 5-5", search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
  sound: "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13", open: "M7 17 17 7M8 7h9v9", up: "M12 19V5M5 12l7-7 7 7", target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4", grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  cal: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4", pages: "M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z",
  calc: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01",   /* 자동(계산) 값 표지 — 원본: tools/parts/tpl 정보 줄 틀의 계산 표지 */
  go: "M7 17 17 7M8 7h9v9",   /* ↗ 값 열기 */
  sync: "M20 11a8 8 0 0 0-14.3-4L3 9.5M3 4v5.5h5.5M4 13a8 8 0 0 0 14.3 4l2.7-2.5M21 20v-5.5h-5.5",   /* 맞추기 — 원본: 서버 저장소 test/screen/student-link.html */
  edit3: "M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
  /* 페이지 머리 · 도구 줄 · 탭 · 보조창 머리 — 원본: tools/menus/parts/title-row.html(경로 줄 · 머리 접기 · 도구 단추) · tools/parts/tpl/tool-sbrow.html 에 넣는 도구 그림(core/04-js.txt) · tools/parts/tpl/aside-head.html · 값 표 도움말-아이콘 */
  sliders: "M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4", print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  panel: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM15 3v18", filter: "M22 3H2l8 9.5V19l4 2v-8.5z", sort: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4",
  /* 열 머리 메뉴 · 보기 설정 판 — 원본: tools/menus/parts/core/05-js.txt hmItems(정렬 · 여기까지 고정 · 이 열 숨기기) · tools/parts/tpl/tool-eye.html(끄는 손잡이) */
  swap: "M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3", pin: "M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
  eyeoff: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49M14.084 14.158a3 3 0 0 1-4.242-4.242M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143M2 2l20 20",
  /* 줄 메뉴 — 원본: tools/menus/parts/core/06-js.txt 줄 메뉴(열기 · 삭제) */
  openout: "M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", trash: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6",
  layers: "M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", table: "M3 5h18v14H3zM3 10h18M9 5v14",
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8", chevup: "M18 15l-6-6-6 6", x: "M18 6 6 18M6 6l12 12", expand: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  grip: "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01",   /* 끌어 옮기는 손잡이 — 원본: 시안 Inputs ③ */
  more: "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z", help: "M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01",
  info: "M22 12a10 10 0 1 1-20 0a10 10 0 0 1 20 0z M12 16v-4 M12 8h.01", drop: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z", tag: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z M7 7h.01",
  /* 공용 편집기(v4/inputs/doc) — 원본: tools/editor/hada-doc.js 의 블록 메뉴 · 서식 막대 · 손잡이 아이콘 길 */
  docText: "M4 6h16M4 12h16M4 18h10", docH1: "M4 6v12M12 6v12M4 12h8M17 10l3-2v10", docH2: "M4 6v12M12 6v12M4 12h8M16 10a2 2 0 1 1 4 0c0 2-4 3-4 6h4",
  docDots: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01", docNums: "M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1", docTodo: "M3 5h4v4H3zM3 15h4v4H3zM10 7h11M10 17h11",
  docQuote: "M6 17h3l2-4V7H5v6h3zM14 17h3l2-4V7h-6v6h3z", docCall: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z", docLine: "M3 12h18",
  docBraces: "M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1",
  docBold: "M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z", docItalic: "M19 4h-9M14 20H5M15 4 9 20", docUnder: "M6 3v7a6 6 0 0 0 12 0V3M4 21h16", docStrike: "M16 4H9a3 3 0 0 0-2.8 4M14 12a4 4 0 0 1 0 8H6M4 12h16",
  docLink: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7", docColor: "M6 16 12 4l6 12M8.5 11h7", docColorBar: "M5.25 20.25h13.5",
  docGrip: "M8.25 4.5h.01M15.75 4.5h.01M8.25 12h.01M15.75 12h.01M8.25 19.5h.01M15.75 19.5h.01",   /* 점 여섯(굵기 4.2 로 그림 — 16 크기에서 지름 2.8 점) */
  /* 학부모 보고서(v4/report) — 원본: docs/report 의 줄 아이콘 · 아래 탭 */
  book: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z", mail: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3.5 6.5 12 13l8.5-6.5", card: "M5 6h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3 10h18M7 15h4", star: "m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z", ring: "M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14z",
  play: "M8 5v14l11-7z", upload: "M12 16V5M7 10l5-5 5 5M5 19h14", image: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 8.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M21 15l-5-5L5 21", file: "M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM13 2v7h7",   /* 파일 · 사진 입력기(v4/inputs/file): 올리기 · 그림 파일 · 그 밖 파일 */
};
export function icon(d, size, stroke, cls) {
  return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (stroke || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + esc(PATH[d] || d) + '"></path></svg>';
}
/* 차트의 선 — 점들은 상자의 0~100(왼쪽 · 위에서) · ink = 선 색(값으로 건넴 --c) */
export const line = (P, ink) => '<svg aria-hidden="true"' + (ink ? ' style="--c:' + ink + '"' : "") + ' viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="' + P.map((p) => p.join(",")).join(" ") + '" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>';
