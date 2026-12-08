// node p37-banner.cjs — 공용 표 단계에서 모양이 바뀐 옛 시트 머리에 "최신 = C-P37" 띠를 넣음(한 번만)
const fs = require("fs"), path = require("path");
const M = {
  "C-P08-gallery-parts": "카드 표지 세 모양(정사각 1:1 · 가로 16:9 · 세로 3:4) · 카드 그림 넣기 · 목록 보기",
  "C-P13-states-parts": "공용 표 빈 보기(빈 줄 안내 · 하러 갈 일 단추 · 새로 만들기)",
  "CalParts": "캘린더 네 모양(목록 · 주간 · 월간 · 연간) · 캘린더 위 줄 · 보기 설정 캘린더 칸",
  "TableParts": "레이아웃 단추 · 탭 아이콘 · 보기 설정(표 · 카드 · 목록) · 목록 다섯 모양 · 줄 아이콘 고르기",
};
for (const [f, t] of Object.entries(M)) {
  const p = path.join(__dirname, "../../project", f + ".dc.html");
  let s = fs.readFileSync(p, "utf8");
  if (s.includes("C-P37이 기준")) continue;
  const i = s.indexOf('<div style="display:grid', s.indexOf("</helmet>"));
  const ban = `<div style="display:flex;gap:10px;align-items:flex-start;padding:12px 16px;border-radius:10px;background:#E8EDF8;color:#2349A3;font-size:13px;line-height:1.7"><span style="font-weight:700;flex:none">261209 앱 최신</span><span>${t}은 C-P37이 기준(앱에서 그대로 뜬 모양). 이 시트와 다르면 C-P37을 따릅니다.</span></div>\n`;
  fs.writeFileSync(p, s.slice(0, i) + ban + s.slice(i));
  console.log("ok", f);
}
