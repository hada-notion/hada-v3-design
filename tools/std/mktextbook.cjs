// 교과서 = 교재 줄 중 유형=교과서만 보는 표준 카드 페이지(메뉴 라이브러리 › 교과서, 대표 261211). 원본은 '교재'(lib 화면) 저장 한 곳 —
// 이 화면은 lib 저장(hada-v3-screen-lib)을 읽고 같은 곳에 씀(자기 저장에는 복사본만). 코드는 lib-block.js 를 그대로 읽어 몇 군데만 바꿈(특수 코드를 따로 두지 않음).
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3], D = __dirname;
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, ia) + rep + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>교과서 — 표준 카드 페이지</title>');
{ const a = 'this.frameInit(3, 2); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(5, 4); }'); }
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', '');
cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
let blk = fs.readFileSync(path.join(D, '../menus/library/lib-block.js'), 'utf8');
const rp = (x, y, all) => { if (!blk.includes(x)) throw new Error('lib-block 에 없음: ' + x.slice(0, 50)); blk = all ? blk.split(x).join(y) : blk.replace(x, () => y); };
rp("noun: '교재', unit: '권', tn: '교재', aside: { label: '교재 상세 서랍'", "noun: '교과서', unit: '권', tn: '교재', aside: { label: '교과서 상세 서랍'");
rp("newRow: () => ({ subject: '', grade: '', pub: '', units: '', cls: '', kind: '', sch: []", "newRow: () => ({ subject: '', grade: '', pub: '', units: '', cls: '', kind: '교과서', sch: []");
rp("t: '유형별', x: '교재 유형'", "t: '학교별', x: '교과서 학교'");   // 교과서는 모두 같은 유형이라 학교별로
rp("t: '교재', unit: '권', rows: () => this.rows()", "t: '교과서', unit: '권', rows: () => this.rows()");
{ // 속성 순서(총괄 261211 눈동자 상한): 교과서는 학교가 셋째 — 목록 3·카드 4에 과목·학년·학교·쓰는 클래스
  const L = blk.split('\n'), i = L.findIndex((l) => l.includes("{ name: '교과서 학교'")), j = L.findIndex((l) => l.includes("{ name: '쓰는 클래스'"));
  if (i < 0 || j < 0) throw new Error('교과서 칸 순서: 줄을 못 찾음');
  const [x] = L.splice(i, 1); L.splice(L.findIndex((l) => l.includes("{ name: '쓰는 클래스'")), 0, x); blk = L.join('\n'); }
rp("view: '교재', label", "view: '교과서', label");
rp("'새 교재 '", "'새 교과서 '");
rp("libData() { return this.libDataX(this.state.lx || {}); }", "libData() { return this.tbRows(); }");
rp("S.lx || {}", "this.tbLx()", true);
rp("교재 추가", "교과서 추가", true);
blk = blk.replace('  // ●라이브러리', `  // ── 교과서 = 교재 저장(lib)의 한 부분 보기: 읽기 · 쓰기 모두 lib 화면 저장 한 곳 ──
  tbLx() { let raw = ''; try { raw = localStorage.getItem('hada-v3-screen-lib') || ''; } catch (e) { } if (this._tbRaw !== raw || !this._tbObj) { this._tbRaw = raw; this._tbObj = this.calLx('lib'); } return this._tbObj; }   /* 같은 저장이면 같은 값(그리기마다 새로 풀지 않음) */
  tbRows() { if (!this._tbL) { this._tbL = 1; window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-lib') this.setState({ tbv: Date.now() }); }); } const X = this.tbLx(); if (this._tbRowsX !== X) { this._tbRowsX = X; this._tbRows = this.libDataX(X).filter((r) => r.kind === '교과서'); } return this._tbRows; }
  tbSet(LX) { try { const k = 'hada-v3-screen-lib', o = JSON.parse(localStorage.getItem(k) || '{}') || {}; o.v = o.v || 2; o.s = Object.assign({}, o.s || {}, { lx: LX }); localStorage.setItem(k, JSON.stringify(o)); this._tbRaw = null; } catch (e) { } }
  setState(o, ...a) { if (o && o.lx !== undefined) this.tbSet(o.lx); return super.setState(o, ...a); }
  // ●라이브러리`);
s = s.slice(0, a) + fs.readFileSync(path.join(D, 'lib-seed.js'), 'utf8') + blk + s.slice(be);
fs.writeFileSync(OUT, s); console.log('ok', s.length);
