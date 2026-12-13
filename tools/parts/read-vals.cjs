// 공용 읽기 화면 부품의 메서드 글 — read-methods.js 에 마크다운 부품(md-blocks.js)을 채워 돌려줌. 매니페스트 methods: { "gen": "parts/read-vals.cjs" }
const fs = require('fs'), path = require('path');
module.exports = () => {
  const MD = fs.readFileSync(path.join(__dirname, 'md-blocks.js'), 'utf8').replace(/^﻿/, '').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
  return fs.readFileSync(path.join(__dirname, 'read-methods.js'), 'utf8').replace('/*__MD__*/', () => MD) + '\n' + coreJosa() + '\n';
};
// 표 엔진 밖 바탕(Full)이라 코어 josa가 없음 → 원본(core/06-js.txt)의 josa 메서드를 그대로 떠 넣음(사본을 두지 않음, josa-copy-check)
function coreJosa() {
  const src = fs.readFileSync(path.join(__dirname, '..', 'menus', 'parts', 'core', '06-js.txt'), 'utf8').replace(/\r/g, '');
  const m = src.match(/\n( {2}josa\(w, a, b\) \{[\s\S]*?\n {4}return [^\n]*\}\n)/);
  if (!m) throw new Error('read-vals: core/06-js.txt에서 josa(w, a, b)를 찾지 못했습니다');
  return m[1];
}
