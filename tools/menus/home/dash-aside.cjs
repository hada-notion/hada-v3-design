// 대시 보조창 자리 = 묶음 줄 목록(Screens 의 chgOn 블록을 그대로 가져옴 — 서랍을 따로 만들지 않음, 대표 261212). gen-dash.cjs 에서 옮김(261213)
const fs = require('fs');
module.exports = (P) => { const sc = fs.readFileSync(P + 'Screens.dc.html', 'utf8'), i0 = sc.indexOf('<sc-if value="{{chgOn}}"'), j0 = sc.indexOf('\n<sc-if value="{{asRowOn}}"', i0); if (i0 < 0 || j0 < 0) throw new Error('묶음 목록 블록 못 찾음');
  return '<!-- ▼대시:묶음목록 Screens.dc.html의 chgOn 블록 복사(gen-dash가 만듦) -->\n' + sc.slice(i0, j0) + '\n<!-- ▲대시:묶음목록 -->\n'; };
