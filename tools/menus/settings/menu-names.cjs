// 화면 열쇠 → 메뉴 이름 '큰 메뉴 › 메뉴'(대표 261213 교차 검수 ③⑤ — 손으로 적은 이름표 대신 레일 정의에서). 설정 › 휴지통 · DB 관리가 같이 읽음.
//   화면 선언(tools/menus/<메뉴>/index.cjs screens[].menus 첫 칸) → 사이드 메뉴(tools/parts/p21-menu.json). 저장 열쇠 별칭(store)도 같은 이름. 학생(stu) · 홈(dash)은 build-app 안의 화면이라 큰 메뉴만.
module.exports = () => {
  const fs = require('fs'), path = require('path'), M = require('../../parts/p21-menu.json').menu, ST = require('../load.cjs').stores(), at = { stu: [3, -1], dash: [1, -1] }, dir = path.join(__dirname, '..');
  fs.readdirSync(dir).forEach((d) => { const f = path.join(dir, d, 'index.cjs'); if (!fs.existsSync(f)) return; (require(f).screens || []).forEach((x) => { if (x.menus && x.menus.length && !at[x.id]) at[x.id] = x.menus[0]; }); });
  const N = {}; Object.keys(at).forEach((id) => { const [a, b] = at[id], g = M[a]; if (!g) return; const it = b < 0 ? null : g[1][b]; if (b >= 0 && !it) return; const nm = it ? g[0] + ' › ' + it[0] : g[0]; if (!N[id]) N[id] = nm; const k = ST[id]; if (k && !N[k]) N[k] = nm; });
  return N;
};
