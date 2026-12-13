// 설정 화면 값(gen-settings-vals.js)에 설정 메뉴 · 전체 메뉴 이름을 채워 돌려줌 — gen-settings.cjs 에서 옮김(261213)
const fs = require('fs'), path = require('path');
module.exports = () => { const MENU = require('../../parts/p21-menu.json').menu, SET = MENU.find(([g]) => g === '설정')[1];
  return fs.readFileSync(path.join(__dirname, '../../gen-settings-vals.js'), 'utf8').replace('__SET__', JSON.stringify(SET)).split('__MENU__').join(JSON.stringify(MENU.map(([g, it]) => [g, it.map(([n]) => n)]))).replace(/\n?$/, '\n') + ACCENT() + JOSA(); };
/* 조사 josa: 원본 core/06-js.txt 한 곳(josa-copy-check) — 설정 틀(설정 · 시작하기 › 학원정보)은 엔진을 안 읽으므로 원본 메서드 글을 그대로 잘라 붙임(사본 없음, build-app PICK_JS와 같은 방식 · 261213) */
const JOSA = () => { const T = fs.readFileSync(path.join(__dirname, '../parts/core/06-js.txt'), 'utf8'), a = T.indexOf('  // 조사 한 곳'), b = T.indexOf('  josa(w, a, b) {', a), c = T.indexOf('\n  //', b);
  if (a < 0 || b < a || c < b) throw new Error('core/06 josa(조사 한 곳) 구역을 못 찾음 — set-vals JOSA도 맞출 것'); return T.slice(a, c + 1); };
/* 학원 색(대표 261213): 설정 › 환경 설정 학원 색 줄이 부르는 메서드 모음(accent.js) + 공용 부품 원문(accent-libs.cjs) — 틀 쪽 화면은 엔진을 안 읽으므로 글로 끼움 */
const ACCENT = () => fs.readFileSync(path.join(__dirname, 'accent.js'), 'utf8').replace('__ACC_LIBS__', () => require('./accent-libs.cjs')()).replace(/\n?$/, '\n');
