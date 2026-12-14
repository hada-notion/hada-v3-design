// 모바일 1차(과제 261208-v3모바일1차, 대표 261208 "1안으로 시작해") — build-app.cjs 끝에서 부름.
// 다 만든 docs/index.html에 좁은 폭(767 이하) 전용 층만 덧붙인다: viewport 줄 · 공용 부품 CSS(엔진 조각에서, app/mobile-core-css.cjs) · tools/mobile.css · #m 자리 · tools/app/mobile-parts.js(모바일 부품 MP) + tools/mobile.js. 시험 = node tools/mobile-check.cjs.
// 데스크톱(768 이상)에는 걸리는 규칙이 없다(CSS는 모두 @media 안, 스크립트는 좁은 폭에서만 켜짐). 화면 파일(docs/app)은 건드리지 않음.
const fs = require("fs"), path = require("path");
/* 폭 이름(값 파일 폭 묶음, 대표 261214): 폰 층 원본(mobile.css · mobile.js)은 숫자 대신 값 폭 이름표(값:폭-폰-끝 꼴)로 쓰고 여기서 값으로 바꿈 — 끊는 폭 원본 = values.json 폭 */
const WD = require("./parts/values/values.json").폭 || {};
const wsub = (t) => t.replace(/⟦값:((?:본문)?폭-[^⟦⟧|]+)⟧/g, (m, n) => { if (!(n in WD) || n[0] === "_") throw new Error("mobile: 값 파일 폭 묶음에 없는 이름 " + n); return String(WD[n]); });
module.exports = function mobile(OUT, MENU21) {
  let s = fs.readFileSync(OUT, "utf8");
  const css = wsub(fs.readFileSync(path.join(__dirname, "mobile.css"), "utf8"));
  // 공용 부품 모양 원본을 그대로 실음(261213 "막히면 부품으로", 규칙 5-14): 체크 부품 · 체크 줄 · 지금 묶음 · 알림 띠 = 엔진 조각에서 잘라 옴(tools/app/mobile-core-css.cjs). 모바일은 mobile.css에서 터치 높이 · 자리만 덧씀(뒤에 붙어 이김)
  const partCss = require("./app/mobile-core-css.cjs").partCss();
  // 모바일 부품(tools/app/mobile-parts.js, MP) + 모바일 층(mobile.js)을 한 함수 안에 붙임 — MP는 맨 위 문서 전역에 새지 않음
  const parts = fs.readFileSync(path.join(__dirname, "app", "mobile-parts.js"), "utf8");
  const js = "(function(){" + parts + "\n" + wsub(fs.readFileSync(path.join(__dirname, "mobile.js"), "utf8")).replace("__MENU__", () => JSON.stringify(MENU21))
    .replace("__ENTRY__", () => { const B = require("./base-links.cjs"); return JSON.stringify({ group: B.GROUP, links: B.LINKS }); }) + "\n})();";   // 시작하기 입구 칸의 실제 자리 = base-links(PC 레일 링크와 같은 원본)
  const META = '<meta charset="utf-8">';
  if (!s.includes(META) || !/<\/body><\/html>$/.test(s)) throw new Error("mobile: index.html 꼴이 바뀌어 붙일 자리를 못 찾음");
  s = s.replace(META, META + '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
  s = s.replace(/<\/body><\/html>$/, () => '<style id="m-parts">@media (max-width:' + WD["폭-폰-끝"] + 'px){' + partCss + '}</style><style id="m-css">' + css + '</style><div id="m" hidden></div><script>' + js + "</script></body></html>");
  fs.writeFileSync(OUT, s);
  console.log("ok mobile", s.length);
};
