// node p37-card-redesign.cjs <out.html> — 공용 표 카드(책 표지 꼴)를 처음 부품(CardParts 교재 · 학생 카드, C-P0A · C-P0B · C-P04a) 결로 맞춘 시안.
// 왼쪽 = 지금 앱에서 뜬 카드(p37 조각), 가운데 A = 흰 테두리 상자 안에 표지, 오른쪽 B = 테두리 없이 납작한 표지. 기능 · 자리 · 글은 그대로(표 보정 261209 결정 1~5).
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "p37");
const snap = (n) => fs.readFileSync(path.join(D, n + ".html"), "utf8");
const G = "#6B6962", BD = "#E3E1DC", LN = "#EFEEEB", INK = "#1F1E1B", AC = "#2F4FA8";
const books = [
  { t: "문제집 중등 수학 2-1", sub: "수학", bot: "중2", bg: "#E1EAFB", ink: "#2349A3", p: [["봄내출판 나"], ["10단원", 50], ["중등 수학 B"]] },
  { t: "영어 교과서 중2", sub: "영어", bot: "중2", bg: "#FDEBD9", ink: "#8A4A0B", p: [["봄내출판 라"], ["8단원", 40], ["중등 영어 A"]] },
];
const bar = (w, c) => `<span style="flex:1;min-width:24px;height:6px;border-radius:3px;background:rgba(31,30,27,0.08);overflow:hidden"><i style="display:block;height:100%;width:${w}%;border-radius:3px;background:${c}"></i></span>`;
const lines = (b, col) => b.p.map(([t, w]) => `<span style="display:flex;align-items:center;gap:6px;font-size:12px;line-height:17px;color:${col}"><span style="white-space:nowrap">${t}</span>${w ? bar(w, b.ink) : ""}</span>`).join("");
const chip = (t, b) => `<span style="align-self:flex-start;height:22px;box-sizing:border-box;padding:0 8px;border-radius:6px;display:inline-flex;align-items:center;font-size:12px;font-weight:500;background:rgba(255,255,255,0.7);color:${b.ink}">${t}</span>`;
const glass = `<span style="position:absolute;top:8px;left:8px;width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,0.55);backdrop-filter:blur(8px);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.9);display:flex;align-items:center;justify-content:center"><span style="width:14px;height:14px;border-radius:4px;box-shadow:inset 0 0 0 1.5px #6B6962"></span></span><span style="position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,0.55);backdrop-filter:blur(8px);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.9);display:flex;align-items:center;justify-content:center;font-size:16px;color:#2E2D29;letter-spacing:1px">···</span>`;
// 표지(책 꼴): ar = "3 / 4" | "16 / 9"
const cover = (b, ar, o) => `<div style="position:relative;aspect-ratio:${ar};border-radius:8px;background:${b.bg};overflow:hidden;${o.shadow ? "box-shadow:0 1px 3px rgba(31,30,27,0.12)" : ""}">
<div style="position:absolute;inset:0;box-sizing:border-box;padding:${o.pad}px;display:flex;flex-direction:column;gap:${ar === "16 / 9" ? 4 : 8}px">
${ar === "16 / 9" ? "" : chip(b.sub, b)}<span style="font-size:${o.ts}px;font-weight:700;line-height:1.4;color:${INK};word-break:keep-all">${b.t}</span><span style="flex:1"></span>
<div style="display:flex;flex-direction:column;gap:3px;min-height:0;overflow:hidden">${lines(ar === "16 / 9" ? { ...b, p: b.p.slice(0, 1) } : b, b.ink)}</div>
<span style="font-size:12px;color:${b.ink};opacity:0.85">${b.bot}</span></div>${o.hover ? glass : ""}</div>`;
const cardA = (b, ar, st = {}) => `<div style="width:190px;box-sizing:border-box;padding:8px;border-radius:12px;background:#FFFFFF;box-shadow:${st.sel ? `inset 0 0 0 2px ${AC}` : `inset 0 0 0 1px ${BD}`}">${cover(b, ar, { pad: 12, ts: 14, hover: st.hover })}</div>`;
const cardB = (b, ar, st = {}) => `<div style="width:190px;box-sizing:border-box;padding:0;border-radius:10px;${st.sel ? `box-shadow:0 0 0 2px ${AC}` : ""}">${cover(b, ar, { pad: 14, ts: 14, hover: st.hover })}</div>`;
// 정사각 1:1 = 흰 상자 하나(첫 글자 동그라미 + 글) — 처음 학생 카드 꼴
const sq = (b, framed) => `<div style="width:190px;height:190px;box-sizing:border-box;padding:16px;border-radius:12px;background:#FFFFFF;box-shadow:inset 0 0 0 1px ${BD};display:flex;flex-direction:column;gap:10px">
<div style="display:flex;align-items:center;gap:10px"><span style="width:36px;height:36px;border-radius:50%;background:${b.bg};color:${b.ink};display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex:none">${b.t[0]}</span><span style="font-size:14px;font-weight:700;line-height:1.4;color:${INK};word-break:keep-all">${b.t}</span></div>
<span style="font-size:12px;color:${G}">${b.sub} · ${b.bot}</span><span style="flex:1"></span><div style="display:flex;flex-direction:column;gap:3px">${lines(b, "#2E2D29")}</div></div>`;
// 그림 표지(그림이 있으면 제목 · 속성은 카드 아래)
const img = (framed) => `<div style="width:190px;box-sizing:border-box;padding:${framed ? 8 : 0}px;border-radius:12px;background:${framed ? "#FFFFFF" : "transparent"};${framed ? `box-shadow:inset 0 0 0 1px ${BD};` : ""}display:flex;flex-direction:column;gap:10px">
<div style="aspect-ratio:3 / 4;border-radius:8px;background:linear-gradient(135deg,#3E6FD8,#9BC0F0);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.92);font-size:22px;font-weight:700">예시 표지</div>
<div style="display:flex;flex-direction:column;gap:4px;padding:0 ${framed ? 4 : 0}px 4px"><span style="font-size:14px;font-weight:700;color:${INK}">개념서 중등 수학 1-2</span><span style="font-size:12px;color:${G}">봄내출판 가 · 중등 수학 A</span><span style="display:flex;align-items:center;gap:6px;font-size:12px;color:${G}">12단원${bar(60, "#2349A3")}</span></div></div>`;

const col = (h, sub, body) => `<div style="display:flex;flex-direction:column;gap:12px;min-width:0"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:15px;font-weight:700">${h}</span><span style="font-size:12px;color:${G};line-height:1.6">${sub}</span></div>${body}</div>`;
const row = (...a) => `<div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">${a.join("")}</div>`;
const lab = (t, x) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:700;color:#2349A3">${t}</span>${x}</div>`;
const sec = (t, a, b, c) => `<section style="background:#FFFFFF;border-radius:14px;box-shadow:inset 0 0 0 1px ${BD};padding:20px 24px;display:flex;flex-direction:column;gap:16px"><span style="font-size:17px;font-weight:700">${t}</span><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">${a}${b}${c}</div></section>`;
const S = (n) => `<div class="p37" style="width:190px">${snap(n)}</div>`;
const RESET = ":where(.p37) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;white-space:nowrap}.p37>*{position:static!important}";

const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>카드 디자인 맞춤 시안 v1</title><style>body{margin:0;background:#F7F7F5;font-family:'Noto Sans KR','Malgun Gothic',sans-serif;color:${INK}}${RESET}</style></head><body>
<div style="width:1440px;margin:0 auto;padding:32px;display:flex;flex-direction:column;gap:20px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">카드 디자인 맞춤 시안 v1 — 공용 표 카드를 처음 부품 결로</span><span style="font-size:14px;color:${G};line-height:1.7">왼쪽 = 지금 앱(표 보정 9253a76까지, 보통 190), 가운데 A · 오른쪽 B = 고친 안. 표 보정 결정(제목 위 · 속성 아래쪽부터 · 값 막대 · 속성 3개 · 유리 단추 · 폭 고정)은 그대로, 상자 · 글 크기 · 위 글 모양만. 예시 데이터.</span></div>
<div style="display:flex;gap:10px;padding:12px 16px;border-radius:10px;background:#E8EDF8;color:#2349A3;font-size:13px;line-height:1.7"><span style="font-weight:700;flex:none">처음 부품 결</span><span>CardParts 교재 · 학생 카드 = 흰 상자 · 1px #E3E1DC · 둥글기 12 · 안쪽 16 / 제목 14 · 700 / 보조 12 #6B6962 · '·'로 잇기 / 작은 칩 22 · 둥글기 6 · 12px / 고른 것 = 파랑 2px 테두리(번지는 빛 없음) / 그림자 없음.</span></div>
${sec("세로 3:4 · 그림 없음",
  col("지금", "표지만 떠 있음(그림자) · 제목 15 · 위 글 = 옅은 글", row(S("card-34-a"), S("card-34-b"))),
  col("A — 흰 상자 안에 표지", "처음 교재 카드처럼 흰 상자 · 1px 테두리 · 둥글기 12, 표지는 납작(그림자 없음) · 위 글 = 칩 · 제목 14", row(cardA(books[0], "3 / 4"), cardA(books[1], "3 / 4"))),
  col("B — 상자 없이 납작한 표지", "표지만 두되 그림자 없음 · 위 글 = 칩 · 제목 14 · 안쪽 14", row(cardB(books[0], "3 / 4"), cardB(books[1], "3 / 4"))))}
${sec("가로 16:9 · 그림 없음",
  col("지금", "보통 폭에서 속성 1줄", row(S("card-169-a"), S("card-169-b"))),
  col("A", "낮은 표지는 위 칩을 빼고 제목 · 속성 1줄 · 아래 글", row(cardA(books[0], "16 / 9"), cardA(books[1], "16 / 9"))),
  col("B", "", row(cardB(books[0], "16 / 9"), cardB(books[1], "16 / 9"))))}
${sec("고른 것 · 마우스 올림(유리 단추)",
  col("지금", "", S("card-34-open-hover")),
  col("A", "고른 것 = 상자 테두리가 파랑 2px", cardA(books[0], "3 / 4", { sel: 1, hover: 1 })),
  col("B", "고른 것 = 표지 둘레 파랑 2px", cardB(books[0], "3 / 4", { sel: 1, hover: 1 })))}
${sec("그림 표지 · 정사각 1:1",
  col("지금", "", row(S("card-34-img"), S("card-11-a"))),
  col("A", "그림 카드도 같은 흰 상자 · 아래 글은 처음 카드처럼 '·'로 한 줄 · 정사각 = 처음 학생 카드 꼴", row(img(true), sq(books[0], true))),
  col("B", "그림 카드는 상자 없이", row(img(false), sq(books[0], true))))}
<div style="font-size:13px;color:${G};line-height:1.8">고르면 공용 표 원본(Screens.dc.html ▼표:css · ▼표:본문)의 카드 상자 · 표지 그림자 · 위 글 · 제목 크기만 고치고, 라이브러리 · 학생에 복사해 다시 뜸. 기능 · 자리 · 글은 그대로.</div>
</div></body></html>`;
fs.writeFileSync(process.argv[2], html);
console.log("ok", Math.round(html.length / 1024) + "KB");
