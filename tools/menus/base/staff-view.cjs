// 기준정보 › 직원 = 직원 화면(staffstd)의 줄·저장을 그대로 쓰는 '직원 한 보기'(대표 261212 "복사 방식, 탭은 바꿔"). 현황·대시보드·주간 근무표 없음, 상태(재직·입사 예정·휴직·퇴사)는 칩 — 처음엔 전부 보임.
// 직원 덧붙임(서버 읽기 · 근무 · 휴가 판정 · 줄을 hada-v3-staff에 남김)은 직원 화면 것을 그대로 읽고, 보기만 바꿈.
const fs = require('fs'), path = require('path');
module.exports = (P0) => {
  const D = path.join(__dirname, '..');
  const srv = fs.readFileSync(path.join(D, '../srv-rows.js'), 'utf8');
  let st = fs.readFileSync(path.join(D, 'staff/staff-extra.js'), 'utf8');
  if (st.split('  SPEC() {').length !== 2) throw new Error('staff-extra SPEC 못 찾음');
  st = st.replace('  SPEC() {', '  SPECB() {');
  const wrap = "\n  SPEC() { if (this._spBase) return this._spBase; const s = this.SPECB(); s.chartTab = undefined; s.dash = undefined; s.strip = undefined; s.matrix = undefined; s.noAll = false; s.stChips = Object.assign({}, s.stChips, { now: s.stChips.vals.slice() }); return (this._spBase = s); }\n";
  return '\n' + srv + '\n' + st + wrap;
};
