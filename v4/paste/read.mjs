// 붙여 넣은 글 읽기 — 표(줄 × 칸 글)로만 바꾼다. 화면 · 메뉴를 모른다.
//   textRows(글) → [[칸 글 …] …] · 칸은 탭으로 나눔 · 따옴표로 묶은 칸(줄 바꿈 · 탭이 든 칸)도 한 칸 · 맨 끝의 빈 줄 하나는 뺌
const QUOTED = /"([^"]*(?:""[^"]*)*)"(?=[\t\r\n]|$)/y, PLAIN = /[^\t\r\n]*/y;
export function textRows(text) {
  const s = String(text == null ? "" : text).replace(/^\ufeff/, ""), rows = []; if (s === "") return rows;
  let row = [], i = 0;
  for (;;) {
    QUOTED.lastIndex = PLAIN.lastIndex = i; const q = s[i] === '"' ? QUOTED.exec(s) : null, m = q || PLAIN.exec(s);
    row.push(q ? q[1].replace(/""/g, '"').replace(/\r\n?/g, "\n") : m[0]); i += m[0].length;
    if (s[i] === "\t") { i++; continue; }
    rows.push(row); row = []; if (i >= s.length) return rows;
    i += s[i] === "\r" && s[i + 1] === "\n" ? 2 : 1; if (i >= s.length) return rows;
  }
}
