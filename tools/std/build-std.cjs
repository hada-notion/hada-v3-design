// 부품 연결 조립기(261212 부품 연결 시범 2단계) — 화면 하나를 '매니페스트(값) + 부품 파일'만으로 조립한다. Screens를 복사해 자르고 바꿔 끼우지 않는다.
//   node tools/std/build-std.cjs <매니페스트 id> <Screens(안 읽음 — parts-check 호출 모양 맞춤)> <나올 파일>
//   node tools/std/build-std.cjs --origin <매니페스트 id>   출력의 출처 표 · 100% 설명되는지 검사(모르는 줄이 있으면 종료코드 1)
// 재료: ① tools/menus/parts/core/order.json 순서의 엔진 핵심 조각 + 블록 파일 ② 조각이 선언한 바꿀 자리 tools/menus/parts/core/options.json
//       ③ 이 화면의 값 tools/std/manifest/<id>.json ④ 일반 표 페이지 데이터 블록 tools/std/plain-block.js + 명세(tools/db-specs.cjs)
// 이 파일에는 화면별 · 부품별 코드 조각(HTML · JS 글)이 없다 — 있는 것은 '선언된 자리에 값 채우기' 알고리즘뿐.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), CD = path.join(ROOT, 'tools', 'menus', 'parts', 'core');
const argv = process.argv.slice(2), ORIGIN = argv[0] === '--origin', ID = ORIGIN ? argv[1] : argv[0], OUT = ORIGIN ? null : argv[2];
const man = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest', ID + '.json'), 'utf8'));
const opt = JSON.parse(fs.readFileSync(path.join(CD, 'options.json'), 'utf8')), order = JSON.parse(fs.readFileSync(path.join(CD, 'order.json'), 'utf8')).order;
const blocks = require('../menus/load.cjs').blocks();
const { sp, PS } = man.spec ? require('./plain-spec.cjs')(man.spec) : { sp: { m: man.menu }, PS: null };   // 명세 없는 화면 = 제목 · 메뉴를 매니페스트에 값으로 적음
const EX = man.spec ? require('../menus/load.cjs').extra({})[man.spec] : undefined;
const exFiles = (man.extras || []).map((f) => path.resolve(ROOT, opt.extras.root, f));
if (EX) { const want = (EX.files || []).map((f) => path.resolve(__dirname, f)); if (Object.keys(EX).some((k) => !['files', 'wrap', 'src', 'inj'].includes(k)) || want.join('|') !== exFiles.join('|') || !!EX.wrap !== !!man.wrap || !!EX.inj !== !!man.inj || !!EX.src !== !!man.src) throw new Error(man.spec + ': 화면 덧붙임(EX)이 매니페스트(extras · wrap)와 다르거나 아직 옵션이 없는 종류가 있음'); }
else if (man.wrap || man.inj || man.src) throw new Error(man.spec + ': 명세에 덧붙임이 없는데 매니페스트에 wrap 이 있음');
else if (exFiles.length) throw new Error(man.spec + ': 명세에는 덧붙임이 없는데 매니페스트에 extras 가 있음');
exFiles.forEach((f, i) => { if (!opt.extras.ext.includes(path.extname(f))) throw new Error('extras 종류가 선언에 없음: ' + man.extras[i]); });
if (!!sp.period !== !!man.period) throw new Error(man.spec + ': 명세 period 와 매니페스트 period 가 어긋남');
const val = (v) => String(v).replace(/@(\w+)/g, (_, k) => { const x = k === 'm' ? sp.m : sp[k]; if (x === undefined) throw new Error('명세에 ' + k + ' 없음'); return Array.isArray(x) ? x.join(', ') : x; });   // 매니페스트의 @이름 = 명세 값
const once = (t, find, where) => { const n = t.split(find).length - 1; if (n !== 1) throw new Error(where + ': 선언된 자리 "' + find.slice(0, 40) + '" 가 ' + n + '곳(1곳이어야 함)'); return t.indexOf(find); };
// 부품이 스스로 선언한 변형(<부품>.variants.json) 적용 — 순서대로. 찾는 글이 없으면 조립 실패(optional 제외)
const applyVariant = (t, d) => { const vf = path.join(ROOT, 'tools', d.file.replace(/\.js$/, '.variants.json')), v = JSON.parse(fs.readFileSync(vf, 'utf8'))[d.variant]; if (!v) throw new Error(d.file + ' 에 변형 ' + d.variant + ' 이 선언돼 있지 않음');
  for (const o of v.ops) { const w = d.file + ' [' + d.variant + ']';
    if (o.regex) { const m = new RegExp(o.regex).exec(t); if (!m) throw new Error(w + ': 정규식 자리 못 찾음'); t = t.replace(m[0], () => o.to); }
    else if (o.move) { const L = t.split('\n'), i = L.findIndex((l) => l.includes(o.move)), tg = o.before || o.after, j0 = L.findIndex((l) => l.includes(tg)); if (i < 0 || j0 < 0 || (o.after && i > j0)) throw new Error(w + ': 줄 옮기기 자리 못 찾음'); const [x] = L.splice(i, 1); const j = L.findIndex((l) => l.includes(tg)); L.splice(o.after ? j + 1 : j, 0, x); t = L.join('\n'); }
    else if (o.insertBefore) { once(t, o.insertBefore, w); t = t.replace(o.insertBefore, () => fs.readFileSync(path.join(ROOT, 'tools', o.file), 'utf8') + o.insertBefore); }
    else { if (!t.includes(o.find)) { if (o.optional) continue; throw new Error(w + ': 찾는 글 없음: ' + o.find.slice(0, 50)); } t = o.all ? t.split(o.find).join(o.to) : t.replace(o.find, () => o.to); } }
  return t; };
const segs = [];   // { src, text } — 출력은 이 조각들을 이은 것
const push = (src, text) => { if (text) segs.push({ src, text }); };
// 틀 원본(Full)을 기반으로 하는 화면: 자리에 부품 목록을 채우고 선언된 자리만 바꿈
if (man.base) {
  const bo = opt.bases[man.base]; if (!bo) throw new Error('base 가 선언에 없음: ' + man.base);
  const T = fs.readFileSync(path.join(ROOT, bo.file), 'utf8'), regs = [];   // regs = { a, b, segs } — 원본 글의 [a, b) 를 segs 로 바꿈
  const itemSegs = (list, who) => (list || []).map((d) => { if (d.nl) return { src: '매니페스트 ' + ID + ' (줄바꿈)', text: '\n' }; if (d.gen) return { src: '부품 ' + d.gen, text: require(path.join(ROOT, 'tools', d.gen))(path.join(ROOT, 'project') + '/') }; let t = fs.readFileSync(path.join(ROOT, 'tools', d.file), 'utf8'); if (d.chomp) t = t.replace(/\n$/, ''); return { src: '부품 ' + d.file, text: t }; });
  for (const [name, list] of Object.entries(man.slots || {})) { if (!bo.slotNames.includes(name)) throw new Error('자리 이름이 선언에 없음: ' + name); const op = bo.slotOpen.replace('{name}', name), cl = bo.slotClose.replace('{name}', name), i = T.indexOf(op), j = T.indexOf(cl, i + 1); if (i < 0 || j < 0) throw new Error(man.base + ' 자리 ' + name + ' 못 찾음'); regs.push({ a: T.indexOf('\n', i) + 1, b: j, segs: itemSegs(list) }); }
  if (man.css) { const i = T.lastIndexOf(bo.cssBeforeLast); if (i < 0) throw new Error(bo.cssBeforeLast + ' 못 찾음'); regs.push({ a: i, b: i, segs: itemSegs(man.css) }); }
  if (man.methods) { const i = T.indexOf(bo.methodsBefore); if (i < 0) throw new Error('methodsBefore 못 찾음'); regs.push({ a: i, b: i, segs: itemSegs(man.methods) }); }
  { const f = bo.init.find; once(T, f, man.base + ' init'); const i = T.indexOf(f); regs.push({ a: i, b: i + f.length, segs: [{ src: '매니페스트 ' + ID, text: bo.init.to.replace('{state}', man.state).replace('{m0}', man.menu[0]).replace('{m1}', man.menu[1]) }] }); }
  if (man.render) { const i = T.indexOf(bo.render.from), j = T.indexOf(bo.render.to, i); if (i < 0 || j < 0) throw new Error('renderVals 못 찾음'); regs.push({ a: i, b: j, segs: [{ src: '부품 ' + man.render, text: fs.readFileSync(path.join(ROOT, 'tools', man.render), 'utf8') }] }); }
  { const m = new RegExp(bo.title.regex).exec(T); if (!m) throw new Error('title 못 찾음'); regs.push({ a: m.index, b: m.index + m[0].length, segs: [{ src: '매니페스트 ' + ID, text: bo.title.to.replace('{value}', man.title) }] }); }
  if (man.vals) { const vo = bo.vals; if (!vo) throw new Error(man.base + ' 에 vals 자리가 선언돼 있지 않음'); for (const k of Object.keys(man.vals)) if (!vo.keys.includes(k)) throw new Error('vals 키가 선언에 없음: ' + k);   /* 틀 shellVals 값 덮기(선언 bases.<base>.vals) */
    const i = T.indexOf(bo.methodsBefore); if (i < 0) throw new Error('methodsBefore 못 찾음'); regs.push({ a: i, b: i, segs: [{ src: '매니페스트 ' + ID + ' (vals)', text: '  manifestVals() { return ' + JSON.stringify(man.vals) + '; }   /* 매니페스트 vals(선언 bases.' + man.base + '.vals) — 렌더가 틀 값 위에 덮음 */\n' }] }); }
  regs.sort((x, y) => x.a - y.a); let pos = 0; for (const r of regs) { if (r.a < pos) throw new Error('기반 화면의 바꿀 자리가 겹침'); push('틀 원본 ' + bo.file.replace(/^project\//, ''), T.slice(pos, r.a)); r.segs.forEach((s) => push(s.src, s.text)); pos = r.b; } push('틀 원본 ' + bo.file.replace(/^project\//, ''), T.slice(pos));
}
for (const it of (man.base ? [] : order)) {
  if (it.block) {
    if (it.block === opt.domain.block) {   // 학생 묶음 자리 = 데이터 블록 선택(값 plain)
      if (man.domain !== 'plain') {   // 이름 붙은 부품 목록(options.json domains) — 목록의 글을 그대로 이어 붙임(줄바꿈 · 주입 · 감싸기도 목록 항목)
        const dl = opt.domains[man.domain]; if (!dl) throw new Error('domain 값이 선언에 없음: ' + man.domain);
        for (const d of dl) { if (d.nl) push('매니페스트 ' + ID + ' (줄바꿈)', '\n'); else if (d.inj) push('부품 ' + d.inj, require(path.join(ROOT, 'tools', d.inj))(path.join(ROOT, 'project') + '/')); else { let t = fs.readFileSync(path.join(ROOT, 'tools', d.file), 'utf8'); if (d.variant) t = applyVariant(t, d); if (d.wrap) { once(t, opt.wrap.from, d.file + ' wrap'); t = t.replace(opt.wrap.from, opt.wrap.to); } push('부품 ' + d.file + (d.variant ? ' [' + d.variant + ']' : ''), t); } }
        continue; }
      if (!opt.domain.values.includes(man.domain)) throw new Error('domain 값이 선언에 없음: ' + man.domain);
      let bt = require('./plain-spec.cjs').block(sp, PS);
      if (man.period || man.wrap) { once(bt, opt.wrap.from, 'plain-block wrap'); bt = bt.replace(opt.wrap.from, opt.wrap.to); }   // 선언된 감싸기 자리
      if (man.variant) { const vo = opt.variant; if (!vo) throw new Error('options.json 에 variant 선언이 없음'); if (!sp.variant || !Object.prototype.hasOwnProperty.call(sp.variant, man.variant)) throw new Error(man.spec + ': 명세 variant 에 갈래 ' + man.variant + ' 이 없음');   /* 갈래(메뉴 요청 ⑨): 선언된 세 자리 바꿈 + 갈래 부품 싣기 */
        for (const e of vo.edits) { once(bt, e.find, 'plain-block variant'); bt = bt.replace(e.find, () => e.to.replace('{name}', JSON.stringify(man.variant))); } }
      push('tools/std/plain-block.js + 명세 ' + man.spec + (man.variant ? ' [갈래 ' + man.variant + ']' : ''), bt);
      if (man.variant) push('부품 ' + opt.variant.lib, '\n' + fs.readFileSync(path.join(ROOT, 'tools', opt.variant.lib), 'utf8'));
      const srcRen = (t) => { if (!man.src) return t; const to = opt.src.values[man.src]; if (!to) throw new Error('src 값이 선언에 없음: ' + man.src); return t.split(opt.src.find).join(to); };   // 선언된 원본 이름 바꿈
      if (man.inj) push('부품 ' + opt.inj.file, srcRen('\n' + require(path.join(ROOT, 'tools', opt.inj.file))(path.join(ROOT, 'project') + '/')));
      exFiles.forEach((f, i) => push('부품 ' + man.extras[i], srcRen('\n' + (f.endsWith('.cjs') ? require(f)(path.join(ROOT, 'project') + '/') : fs.readFileSync(f, 'utf8')))));
      if (man.period) push('매니페스트 ' + ID + ' (period)', '\n' + opt.period.tpl.replace('{json}', JSON.stringify(sp.period)));
      push('매니페스트 ' + ID + ' (줄바꿈)', '\n'); continue; }
    const b = blocks.find((x) => x.marker === it.block); push('블록 ' + b.from + '/' + b.file, fs.readFileSync(b.abs, 'utf8')); continue; }
  let t = require('../menus/parts/core/read-core.cjs').readCore(path.join(CD, it.core)); const src = 'core/' + it.core, parts = [{ src, text: t }];
  for (const [name, o] of Object.entries(opt.replace)) {   // 선언된 바꿀 자리(제목 · 메뉴 위치)
    if (o.file !== it.core) continue;
    if (man[name] === undefined) throw new Error('매니페스트에 ' + name + ' 값이 없음');
    once(parts.map((p) => p.text).join(''), o.find, it.core + ' ' + name);
    const v = name === 'menu' ? { m0: sp.m[0], m1: sp.m[1] } : { value: val(man[name]) }, to = o.to.replace(/\{(\w+)\}/g, (_, k) => v[k]);
    const k = parts.findIndex((p) => p.src === src && p.text.includes(o.find)); if (k < 0) throw new Error(it.core + ' ' + name + ' 자리 못 찾음');
    const p = parts[k], i = p.text.indexOf(o.find); parts.splice(k, 1, { src, text: p.text.slice(0, i) }, { src: '매니페스트 ' + ID, text: to }, { src, text: p.text.slice(i + o.find.length) }); }
  if (opt.slots.file === it.core) {   // 비울 자리: ○자리 줄 아래 ~ ●자리 표시 앞(표시 줄은 남김)
    for (const name of opt.slots.names) { const v = (man.slots || {})[name]; if (v === undefined) continue; if (!opt.slots.values.includes(v)) throw new Error('slots 값이 선언에 없음: ' + v);
      const open = opt.slots.open.replace('{name}', name), close = opt.slots.close.replace('{name}', name), k = parts.findIndex((p) => p.src === src && p.text.includes(open) && p.text.includes(close, p.text.indexOf(open)));
      if (k < 0) throw new Error(it.core + ' 자리 ' + name + ' 못 찾음'); const p = parts[k], i = p.text.indexOf(open), j = p.text.indexOf(close, i), ia = p.text.indexOf('\n', i) + 1;
      parts.splice(k, 1, { src, text: p.text.slice(0, ia) }, { src, text: p.text.slice(j) }); } }
  parts.forEach((p) => push(p.src, p.text));
}
const out = segs.map((s) => s.text).join('');
if (ORIGIN) {
  const by = {}; segs.forEach((s) => { const k = s.src.replace(/ — .*/, ''); by[k] = by[k] || { n: 0, c: 0, lines: 0 }; by[k].n++; by[k].c += s.text.length; by[k].lines += s.text.split('\n').length - 1; });
  const tot = segs.reduce((a, s) => a + s.text.length, 0), allowed = (k) => /^(core\/|틀 원본 |블록 |부품 |tools\/std\/plain-block\.js|매니페스트 )/.test(k);
  console.log('출처 표 — ' + ID + ' (출력 ' + out.length + '자 · ' + out.split('\n').length + '줄)');
  Object.entries(by).forEach(([k, v]) => console.log('  ' + String(v.lines).padStart(5) + '줄 ' + String(v.c).padStart(8) + '자  ' + k + (allowed(k) ? '' : '   ← 허용 안 된 출처')));
  const unk = Object.keys(by).filter((k) => !allowed(k)); console.log(tot === out.length && !unk.length ? '모르는 줄 0 — 출력 전부가 부품 · 명세 · 매니페스트 값에서 옴' : '모르는 출처 있음'); process.exit(unk.length || tot !== out.length ? 1 : 0);
}
fs.writeFileSync(OUT, out); console.log('ok', OUT, out.length);
