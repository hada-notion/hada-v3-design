// 매뉴얼 화면 값(gen-manual-vals.js)에 갈래 목록을 채워 돌려줌. 그리기 메서드는 공용 읽기 화면 부품(parts/read-vals.cjs — 매니페스트 methods 에 따로)
const fs = require('fs'), path = require('path');
module.exports = () => { const SUBM = require('../../parts/p21-menu.json').manual;
  return fs.readFileSync(path.join(__dirname, 'gen-manual-vals.js'), 'utf8').replace('__MENU__', JSON.stringify(SUBM.map(([n, d]) => [n, d]))) + '\n'; };
