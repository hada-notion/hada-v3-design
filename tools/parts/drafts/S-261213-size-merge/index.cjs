// summary.json → index.html (시안 전용, make.cjs가 캡처 뒤에 부름)
const fs = require("fs"), path = require("path");
const REC = {   // 추천(눈으로 본 뒤 정함): 묶음 / 보류 + 한 줄 이유
  "fs-11.5": ["묶음", "+0.5px(4%) — 메뉴 부제 한 종류, 줄 바뀜 · 넘침 없음"],
  "fs-12.5": ["묶음", "+0.5px(4%) — 속성 칩 · 보라 태그, 칩 폭 1px 늘 뿐"],
  "fs-9": ["보류", "+1px(11%) — 연간 달력 요일 글자 365칸이 눈에 띄게 커져 칸이 빽빽해짐. 묶는다면 달력 칸 폭부터 확인"],
  "fs-18": ["보류", "−1px(5.6%) — 인쇄 미리보기 제목 한 곳, 폭 6px 줄어듦. 곳이 적어 이름 하나 줄이는 이득도 작음"],
  "sp-11": ["묶음", "−1px, 줄 높이 0.6px 이내 — 보면 앎(줄 사이)이나 어긋남 없음"],
  "sp-13": ["묶음", "−1px, 눈으로 거의 못 가림(뒤에 1칸은 JS가 계산해 넣는 값이라 이 시안에서 안 바뀜)"],
  "rd-2": ["묶음", "+1px, 작은 막대 모서리 — 거의 안 보임"],
  "rd-7": ["묶음", "+1px — 거의 안 보임"],
  "rd-9": ["묶음", "−1px, 켬 스위치(높이 18)가 완전 알약에서 1px 덜 둥글어짐 — 거의 안 보임(확대에서만 보임)"],
  "rd-11": ["묶음", "−1px, 모바일 칩(높이 22). 앱 화면엔 0곳이라 영향 거의 없음"],
  "rd-13": ["묶음", "−1px, 26px 알약 — 확대에서만 보임"],
};
const S = JSON.parse(fs.readFileSync(path.join(__dirname, "summary.json"), "utf8"));
const lvl = (r) => r.diffPct >= 5 ? "눈에 띔" : r.diffPct >= 1 ? "보면 앎" : "거의 안 보임";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
let h = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>크기 값 묶음 앞뒤 시안</title><style>
:root{--bg:#FAFAF8;--card:#fff;--ink:#1F1E1B;--sub:#6B6962;--line:#E3E1DC;--blue:#2F4FA8;--ok:#1E6B3A;--warn:#9B2C20}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 "Noto Sans KR",system-ui,sans-serif;padding:24px 16px 64px}
.w{max-width:1200px;margin:0 auto}h1{font-size:22px;margin:0 0 6px}p.s{color:var(--sub);margin:0 0 20px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 24px}.tags a{padding:2px 10px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-decoration:none;font-size:12px}
section{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px;margin:0 0 20px}h2{font-size:17px;margin:0 0 4px}
.m{color:var(--sub);font-size:13px;margin:0 0 10px}.rec{display:inline-block;padding:1px 8px;border-radius:4px;font-size:12px;font-weight:700;margin-right:6px}.rec.b{background:#E6F2EA;color:var(--ok)}.rec.h{background:#FBE4E1;color:var(--warn)}
.row{border-top:1px solid var(--line);padding-top:12px;margin-top:12px}.row h3{font-size:14px;margin:0 0 2px}.pair{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start;margin-top:8px}
figure{margin:0}figcaption{font-size:12px;color:var(--sub);margin-bottom:4px}figure img{display:block;max-width:100%;border:1px solid var(--line)}.z img{image-rendering:pixelated}
</style></head><body><div class="w"><h1>크기 값 묶음 — 앞/뒤 시안</h1>
<p class="s">대표 눈 확인용. 값 줄이기(value-step3)에서 모양이 바뀌어 미룬 ±0.5~1px 묶음 11개. <b>앞</b> = 지금(docs/app 그대로), <b>뒤</b> = 임시 사본에서만 값을 묶은 값으로 바꾼 것(원본 · 생성물은 그대로). 1440 폭 · 같은 화면 · 같은 눌림 · 같은 자리. 쓰인 곳 = 코드 곳 수(decide.txt) / 화면에 그려진 칸 수. 만든 법: <code>node tools/parts/drafts/S-261213-size-merge/make.cjs</code><br><b>정정(적용 096c004 뒤 실측)</b>: 앞/뒤 빌드를 1440 첫 화면 61장에서 견주면 보이는 칸이 직접 바뀐 곳 7종 + 밀린 화면 1장(관 현황 87칸) = 8곳, 눌러야 보이는 곳 9종 더(모두 약 12~17곳) — '모양 바뀐 화면 3'보다 많음. 자세히 = 시안 S-261213-size-apply.</p>
<div class="tags">${S.map((v) => `<a href="#${v.id}">${esc(v.name.split(" (")[0])}</a>`).join("")}</div>`;
for (const v of S) {
  const [rec, why] = REC[v.id] || ["", ""];
  h += `<section id="${v.id}"><h2>${esc(v.name)}</h2><p class="m"><span class="rec ${rec === "묶음" ? "b" : "h"}">추천: ${rec}</span>${esc(why)}<br>코드 ${v.code}곳 · 고른 화면 ${v.rows.length}곳</p>`;
  for (const r of v.rows) {
    h += `<div class="row"><h3>${esc(r.screen)} — 화면에 ${r.n}칸 · 눈에 띄는 정도: ${lvl(r)} <span style="color:var(--sub);font-weight:400">(그림 다른 점 ${r.diffPct}% · 칸 크기 평균 변화 폭 ${r.dw}px · 높이 ${r.dh}px${r.left ? " · 뒤에 못 바뀐 칸 " + r.left : ""})</span></h3><p class="m">예: ${r.sample.map(esc).join(" · ")}${r.where ? " · " + esc(r.where) : ""}${r.injected ? " · 재현 조각 = 눌러서 여는 부품을 그 화면 CSS · 부품 원본의 같은 스타일 글자로 그려 넣음" : ""}</p>
<div class="pair"><figure><figcaption>앞(지금)</figcaption><img src="${r.key}-앞.png" alt="앞"></figure><figure><figcaption>뒤(묶은 값)</figcaption><img src="${r.key}-뒤.png" alt="뒤"></figure></div>
<div class="pair z"><figure><figcaption>확대 앞 (4배)</figcaption><img src="${r.key}-앞-확대.png" alt="확대 앞"></figure><figure><figcaption>확대 뒤 (4배)</figcaption><img src="${r.key}-뒤-확대.png" alt="확대 뒤"></figure></div></div>`;
  }
  h += `</section>`;
}
h += `<p class="s">기둥 없는 값(글자 22 · 24 · 28 · 간격 18 · 22 · 28 · 32 · 모서리 14 · 16)은 다루지 않음.</p></div><script>document.querySelectorAll("img").forEach(function(i){function f(){i.style.width=(i.naturalWidth/(i.src.indexOf("확대")>0?2:2))+"px"}i.complete?f():i.onload=f});</script></body></html>`;
fs.writeFileSync(path.join(__dirname, "index.html"), h);
console.log("index.html 씀");
