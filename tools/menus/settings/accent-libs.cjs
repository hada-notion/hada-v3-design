// 학원 색 고르기에 쓰는 공용 부품 글 모음(대표 261213) — 설정 › 환경 설정(accent.js) · 시작하기 › 색 설정(color-pick-glue.cjs)이 같은 글을 그대로 끼움(복사 없음, 원본 = tools/parts)
//   color-pick-lib.js(COLORPICK) · values/skin-lib.js(SKIN) 원문 + 값(values.json 색 · 강조) + 옵션 10색(core/04-js OPTPAL0를 읽음)
const fs = require('fs'), path = require('path'), P = path.join(__dirname, '../../parts');
module.exports = () => {
  const VAL = JSON.parse(fs.readFileSync(path.join(P, 'values/values.json'), 'utf8')), T = fs.readFileSync(path.join(P, '../menus/parts/core/04-js.txt'), 'utf8').match(/OPTPAL0\(\) \{ return (\[\[[\s\S]*?\]\]); \}/);
  if (!T) throw new Error('core/04-js OPTPAL0를 못 찾음');
  const pal = eval(T[1]).map((r) => ({ name: r[4], dot: String(r[5]).toUpperCase(), bg: String(r[2]).toUpperCase() }));
  const D = { cp: fs.readFileSync(path.join(P, 'color-pick-lib.js'), 'utf8'), sk: fs.readFileSync(path.join(P, 'values/skin-lib.js'), 'utf8'), V: { 색: VAL.색, 강조: VAL.강조 }, pal };
  return JSON.stringify(D).replace(/\{\{/g, '\\u007b\\u007b').replace(/<\/script/gi, '<\\/script');   // 화면 글 안에서 {{ }} 자리로 읽히지 않게
};
