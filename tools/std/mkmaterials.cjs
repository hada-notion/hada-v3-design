// 자료 = 라이브러리 › 자료(구분 '학습 자료'만 보는 표준 표 페이지, 대표 261211 — 운영 › 자료의 '학습 자료'가 이사 옴).
// 저장은 자료실과 같은 한 곳(hada-v3-files) · 코드는 tools/menus/ops/files-block.js 를 그대로 읽어 탭 · 구분 몇 군데만 고정(특수 코드를 따로 두지 않음).
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3], D = __dirname;
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, ia) + rep + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>자료 — 표준 표 페이지</title>');
{ const a = 'this.frameInit(3, 2); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(5, 5); }'); }
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', '');
cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
let blk = fs.readFileSync(path.join(D, '../menus/ops/files-block.js'), 'utf8');
const rp = (x, y, opt) => { if (opt && !blk.includes(x)) return; if (!blk.includes(x)) throw new Error('files-block 에 없음: ' + x.slice(0, 50)); blk = blk.replace(x, () => y); };
{ const m = /    tabs: \[[\s\S]*?\],\n    perm:/.exec(blk); if (!m) throw new Error('files-block 탭 줄을 못 찾음'); blk = blk.replace(m[0], () => "    tabs: [\n      { label: '학습 자료', status: '학습 자료', color: '#1E6B3A', empty: { add: true } }],\n    perm:"); }   /* 탭 = 학습 자료 하나 고정(운영 쪽 탭 목록이 바뀌어도 영향 없음) */
rp("opts: ['운영 자료', '학습 자료'], ph: '운영 자료 · 학습 자료'", "opts: ['학습 자료'], ph: '학습 자료'", 1);
rp("manual: { label: '자료실 매뉴얼'", "manual: { label: '자료 매뉴얼'");
rp("  mtRows() { this.mtUndoIn();", "  mtRows() { if (!this._mtL) { this._mtL = 1; window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-files') this.setState({ mtv: Date.now() }); }); } this.mtUndoIn();");
// 현황 탭(총괄 261211): 이 화면만의 현황 — 구분 '학습 자료' 줄만 · 최근 올린 것 · 올린 사람별. 자료실(운영)은 이 블록을 그대로 쓰므로 여기서만 얹는다.
{ // 속성 순서(총괄 261211): 구분은 이 화면에서 늘 '학습 자료'라 업로드자 뒤로 — 목록 3·카드 4 = 태그·파일·업로드자(·구분). 운영 자료(files)는 원래 순서(구분 앞) 그대로
  const L = blk.split('\n'), i = L.findIndex((l) => l.includes("{ name: '구분'")), j = L.findIndex((l) => l.includes("{ name: '업로드자'"));
  if (i < 0 || j < 0 || i > j) throw new Error('자료 칸 순서: 줄을 못 찾음');
  const [x] = L.splice(i, 1); L.splice(L.findIndex((l) => l.includes("{ name: '업로드자'")) + 1, 0, x); blk = L.join('\n'); }
rp("SPEC() { return this._spec || (this._spec = {", "SPEC() { return this._spec || (this._spec = this.dashOn({");
rp("    list: { pre: '', badge: (r) => (r.files.length ? null : ['파일 없음', (this.optClr('기본') || ['#EFEEEB'])[0]]) }\n  }); }",
"    list: { pre: '', badge: (r) => (r.files.length ? null : ['파일 없음', (this.optClr('기본') || ['#EFEEEB'])[0]]) }\n  }, this.mtDash(), { rows: () => this.mtRows().filter((r) => !r.draft && r.kind === '학습 자료'), t: '자료', unit: '건' })); }\n"
 + "  mtDash() { return { first: true, t: '현황', line: { t: '{name}', s: '{태그} · {업로드자}', b: '{파일}' },\n    kpi: [\n      { t: '자료', u: '건', ink: '#1E6B3A', now: { src: 'self', agg: 'count' }, sub: '올려 둔 학습 자료' },\n      { t: '파일 없음', u: '건', ink: '#8A4A0B', now: { src: 'self', agg: 'count', where: { 파일: '' } }, sub: '파일을 올려야 합니다', subZero: '모두 파일이 있습니다' }],\n    cards: [\n      { id: 'lb-m1', type: 'list', grp: 0, span: 2, t: '최근 올린 자료', sub: '{n}건', max: 8, none: '올린 자료가 없습니다', src: 'self', sort: ['-업로드일시'] },\n      { id: 'lb-m2', type: 'chart', grp: 0, span: 2, t: '올린 사람별', x: '업로드자', src: 'self', kinds: ['hbar', 'pie'], kind: 'hbar' }] }; }\n");
s = s.slice(0, a) + fs.readFileSync(path.join(D, '../rec-store.js'), 'utf8') + blk + s.slice(be);
fs.writeFileSync(OUT, s); console.log('ok', s.length);
