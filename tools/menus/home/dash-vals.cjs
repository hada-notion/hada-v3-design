// 대시(홈 · 손익) 화면 값(gen-dash-vals.js)에 명세 요약(DB) · 청구 상태 부품을 채워 돌려줌 — gen-dash.cjs 에서 옮김(261213)
const fs = require('fs'), path = require('path');
module.exports = () => { const T = path.join(__dirname, '../..');
  /* 보강 줄 계산(체험 길)만 떼어 옴: mkup-vals.js 의 '서버 모드' 표지 앞(mkAtt · mkListen · mkNeeds · stuData0) — 뒤쪽은 표 화면 전용(srvWrap)이라 홈에 싣지 않음 */
  const MKV = fs.readFileSync(path.join(T, 'menus/lesson/mkup-vals.js'), 'utf8'), mkCut = MKV.indexOf('  // ── 서버 모드('), MKL = mkCut > 0 ? MKV.slice(0, mkCut) : '';
  if (!/\n  stuData0\(\) \{/.test(MKL) || /\bstatic\b/.test(MKL)) throw new Error('dash-vals: mkup-vals.js 에서 보강 줄 계산(stuData0)을 떼지 못함 — 서버 모드 표지 줄을 확인');
  const DB = Object.fromEntries(require(path.join(T, 'db-specs.cjs')).map((d) => [d.id, { cols: d.cols, rows: d.rows, num: d.num || [], date: d.date || [], sel: d.sel || [], title: d.title, unit: d.unit }]));
  return fs.readFileSync(path.join(T, 'gen-dash-vals.js'), 'utf8').replace('__DB__', JSON.stringify(DB)).replace('  __BILLST__\n', fs.readFileSync(path.join(T, 'menus/finance/bill-st.js'), 'utf8') + fs.readFileSync(path.join(T, 'bill-lib.js'), 'utf8')) + '\n'
    /* 보강 숫자 = 보강 메뉴와 같은 계산(출결 결석 줄 + 배정 저장): 출결 · 시간표 부품(att-inj) + 출결 줄(att-rows) + 보강 줄(mkup-inj · mkup-vals 체험 길)을 실음 */
    + require(path.join(T, 'att-inj.cjs'))() + '\n' + fs.readFileSync(path.join(T, 'std/att-rows.js'), 'utf8') + '\n' + require(path.join(T, 'menus/lesson/mkup-inj.cjs'))() + '\n' + MKL; };
