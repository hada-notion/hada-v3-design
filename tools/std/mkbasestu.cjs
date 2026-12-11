// 기준정보 › 학생 = 학생 화면(Screens.dc.html의 학생 구역)을 '전체' 한 보기로만 — 현황·신규문의·수강 예정·퇴원 분류 탭 없음, 줄줄이 등록(대표 261211 밤).
// 원본 저장은 학생(hada-v3-screen-stu) 한 곳 — 화면 선언 store:'stu'(tools/menus/base/index.cjs). 보기 선언은 학생 구역의 stuMenuSpec 변형 9(여기서만 덧붙임, 학생 화면 자체는 그대로).
const fs = require('fs'), SC = process.argv[2], OUT = process.argv[3];
let s = fs.readFileSync(SC, 'utf8');
const rp = (a, b) => { if (s.split(a).length !== 2) throw new Error('못 찾음/중복: ' + a.slice(0, 50)); s = s.replace(a, () => b); };
rp('this.frameInit(3, 2); }', 'this.frameInit(0, 6); }');
rp('<title>학생 목록 시험 화면</title>', '<title>기준정보 › 학생</title>');
rp("const k = this.state && this.state.ss != null ? this.state.ss : 2; if (this._spec && this._speck === k) return this._spec;", "const k = 9; if (this._spec && this._speck === k) return this._spec;");
rp("if (![0, 1, 2, 3, 4].includes(k)) return B;", "if (![0, 1, 2, 3, 4, 9].includes(k)) return B;");
rp("    if (k === 4) return N({ tabs: [], view: 0", "    if (k === 9) return N({ tabs: [], view: 0, noAll: false, chartTab: undefined, dash: undefined, strip: undefined, stChips: undefined, noAdd: undefined, group: undefined, cal: undefined, feed: undefined });   /* 기준정보 › 학생: 전체 한 보기 · 현황 없음 */\n    if (k === 4) return N({ tabs: [], view: 0");
fs.writeFileSync(OUT, s); console.log('ok', s.length);
