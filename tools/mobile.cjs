// 모바일 1차(과제 261208-v3모바일1차, 대표 261208 "1안으로 시작해") — build-app.cjs 끝에서 부름.
// 다 만든 docs/index.html에 좁은 폭(767 이하) 전용 층만 덧붙인다: viewport 줄 · tools/mobile.css · #m 자리 · tools/mobile.js.
// 데스크톱(768 이상)에는 걸리는 규칙이 없다(CSS는 모두 @media 안, 스크립트는 좁은 폭에서만 켜짐). 화면 파일(docs/app)은 건드리지 않음.
const fs = require("fs"), path = require("path");
module.exports = function mobile(OUT, MENU21) {
  let s = fs.readFileSync(OUT, "utf8");
  const css = fs.readFileSync(path.join(__dirname, "mobile.css"), "utf8");
  const js = fs.readFileSync(path.join(__dirname, "mobile.js"), "utf8").replace("__MENU__", () => JSON.stringify(MENU21));
  const META = '<meta charset="utf-8">';
  if (!s.includes(META) || !/<\/body><\/html>$/.test(s)) throw new Error("mobile: index.html 꼴이 바뀌어 붙일 자리를 못 찾음");
  s = s.replace(META, META + '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
  s = s.replace(/<\/body><\/html>$/, () => '<style id="m-css">' + css + '</style><div id="m" hidden></div><script>' + js + "</script></body></html>");
  fs.writeFileSync(OUT, s);
  console.log("ok mobile", s.length);
};
