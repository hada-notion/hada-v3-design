// 대시(홈 · 손익) 화면 값(gen-dash-vals.js)에 명세 요약(DB) · 청구 상태 부품을 채워 돌려줌 — gen-dash.cjs 에서 옮김(261213)
const fs = require('fs'), path = require('path');
module.exports = () => { const T = path.join(__dirname, '../..');
  const DB = Object.fromEntries(require(path.join(T, 'db-specs.cjs')).map((d) => [d.id, { cols: d.cols, rows: d.rows, num: d.num || [], date: d.date || [], sel: d.sel || [], title: d.title, unit: d.unit }]));
  return fs.readFileSync(path.join(T, 'gen-dash-vals.js'), 'utf8').replace('__DB__', JSON.stringify(DB)).replace('  __BILLST__\n', fs.readFileSync(path.join(T, 'menus/finance/bill-st.js'), 'utf8') + fs.readFileSync(path.join(T, 'bill-lib.js'), 'utf8')) + '\n'; };
