// 아이콘 부품 — 선 아이콘(svg)은 이 파일만 그린다. icon(길, 크기, 굵기) · 길은 PATH 이름 또는 path d 글.
// 원본: 틀(project/Full.dc.html ▼틀:위 · ▼틀:채팅)과 입구(tools/build-app.cjs SI · I_LOCK · I_BOOK · I_BACK, tools/app/gate-parts.js)의 아이콘 길
import { esc } from "../core/dom.js";
export const PATH = {
  side: "M3 3h18v18H3zM9 3v18", back: "M19 12H5M12 19l-7-7 7-7", fwd: "M5 12h14M12 5l7 7-7 7",
  undo: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11", redo: "m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", down: "m6 9 6 6 6-6", updown: "m7 15 5 5 5-5M7 9l5-5 5 5",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",
  out: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  cam: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  right: "m9 18 6-6-6-6",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", check: "M20 6 9 17l-5-5", plus: "M12 5v14M5 12h14",
  flag: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7", list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  left: "m15 18-6-6 6-6", fold: "m6 17 5-5-5-5M13 17l5-5-5-5", unfold: "m18 17-5-5 5-5M11 17l-5-5 5-5", search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
  sound: "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13", open: "M7 17 17 7M8 7h9v9", up: "M12 19V5M5 12l7-7 7 7", target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4", grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  cal: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4", pages: "M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z",
  calc: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01",   /* 자동(계산) 값 표지 — 원본: tools/parts/tpl 정보 줄 틀의 계산 표지 */
  edit3: "M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
  info: "M22 12a10 10 0 1 1-20 0a10 10 0 0 1 20 0z M12 16v-4 M12 8h.01", drop: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z", tag: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z M7 7h.01",
};
export function icon(d, size, stroke, cls) {
  return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (stroke || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + esc(PATH[d] || d) + '"></path></svg>';
}
