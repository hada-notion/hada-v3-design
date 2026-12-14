// 긴 글 단위 시험(속성 모듈 긴 글, prop-lib propLong*): 보기 3줄 · 키 · 높이 기억(localStorage try/catch) · 자동 높이 · 손잡이로 늘린 높이 기억 — 화면 없이 돎
//   node tools/longtext-check.cjs  → 어긋나면 종료 1
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'menus', 'parts', 'prop-lib.js'), 'utf8').replace(/⟦값:([^⟧|]*)(\|글자)?⟧/g, '#v');
const P = new (eval('(class{' + src + '})'))();
let bad = 0; const ok = (c, m) => { if (!c) { console.error('✗ ' + m); bad++; } };
// 선언
{ const c = { name: '특이사항', prop: '긴 글' }; P.propDecl(c); ok(c.long === true && c.type === 'text' && P.propOf(c) === '긴 글', '선언 prop 긴 글 → long · text · 이름표'); }
// 보기
{ const v = P.propLongView('가\n나\n다\n라\n마'); ok(v.clip && v.moreOn && v.t === '가\n나\n다' && v.moreT === '더 보기', '3줄 넘으면 잘리고 더 보기');
  const e = P.propLongView('가\n나\n다\n라\n마', true); ok(!e.clip && e.t.split('\n').length === 5 && e.moreT === '접기', '펼치면 전체 + 접기');
  const s = P.propLongView('가\n나\n다'); ok(!s.moreOn && !s.clip, '3줄 이하는 더 보기 없음'); ok(P.propLongView('  \n ').empty, '공백뿐이면 빈 값'); ok(P.propLongView('가\r\n나').t === '가\n나', 'CRLF를 줄바꿈 하나로'); }
// 키
ok(P.propLongKey({ key: 'Enter', ctrlKey: true }) === 'save' && P.propLongKey({ key: 'Enter', metaKey: true }) === 'save', 'Ctrl/⌘+Enter = 저장');
ok(P.propLongKey({ key: 'Escape' }) === 'cancel', 'Esc = 취소');
ok(P.propLongKey({ key: 'Enter' }) === '' && P.propLongKey({ key: 'Enter', shiftKey: true }) === '', 'Enter · Shift+Enter = 줄바꿈(저장 아님)');
ok(P.propLongKey({ key: 'Enter', ctrlKey: true, isComposing: true }) === '', '글자 조합 중에는 저장 안 함');
// 높이 기억: localStorage 없음 · 던짐에도 안 죽음
ok(P.propLongHGet('stu', '특이사항') === 0, 'localStorage 없을 때 0');
const mem = {}; global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
P.propLongHSet('stu', '특이사항', 140.4); ok(P.propLongHGet('stu', '특이사항') === 140, '높이 기억 쓰기 · 읽기(반올림)'); ok(P.propLongHGet('stu', '비고') === 0 && P.propLongHGet('cls', '특이사항') === 0, '열쇠 = 메뉴 + 칸 이름(다른 칸 · 메뉴와 안 섞임)');
P.propLongHSet('stu', '특이사항', 0); ok(P.propLongHGet('stu', '특이사항') === 0, '0으로 쓰면 기억 지움');
global.localStorage = { getItem() { throw new Error('막힘'); }, setItem() { throw new Error('막힘'); }, removeItem() { throw new Error('막힘'); } };
try { P.propLongHSet('a', 'b', 100); ok(P.propLongHGet('a', 'b') === 0, '막힌 환경에서도 0'); } catch (e) { ok(false, '막힌 localStorage에서 던짐'); }
global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
// 높이 맞춤 · 바인딩(가짜 입력칸)
const mk = (sh) => { const L = {}; return { style: {}, scrollHeight: sh, offsetHeight: 0, get clientHeight() { return this.offsetHeight; }, addEventListener: (t, f) => { (L[t] = L[t] || []).push(f); }, removeEventListener: (t, f) => { L[t] = (L[t] || []).filter((x) => x !== f); }, fire: (t) => (L[t] || []).forEach((f) => f()), L }; };
{ const el = mk(60); P.propLongFit(el, 88, 0); ok(el.style.height === '88px', '짧은 글 = 최소 3줄(88px)'); el.scrollHeight = 200; P.propLongFit(el, 88, 0); ok(el.style.height === '200px', '긴 글 = 글 높이(자동 높이)'); el.scrollHeight = 100; P.propLongFit(el, 88, 150); ok(el.style.height === '150px', '기억한 높이가 더 크면 그 높이'); }
{ const el = mk(60), off = P.propLongBind(el, { menu: 'stu', col: '특이사항', min: 88 }); ok(el.style.height === '88px', '붙이면 처음 높이');
  el.offsetHeight = 220; el.fire('mouseup'); ok(P.propLongHGet('stu', '특이사항') === 220, '손잡이로 늘린 높이를 기억');
  el.scrollHeight = 40; el.offsetHeight = 220; el.fire('input'); ok(el.style.height === '220px', '글이 짧아도 늘린 높이 유지');
  el.offsetHeight = 88; el.fire('mouseup'); ok(P.propLongHGet('stu', '특이사항') === 0, '다시 최소로 줄이면 기억 지움');
  const el2 = mk(60); P.propLongHSet('stu', '특이사항', 180); P.propLongBind(el2, { menu: 'stu', col: '특이사항', min: 88 }); ok(el2.style.height === '180px', '다음에 열면 기억한 높이로 시작');
  off(); ok(!el.L.input.length, '떼면 이벤트 풀림'); const el3 = mk(60); P.propLongBind(el3, {}); ok(true); }
// 조각 값
{ const v = P.propLongVals('가\n나\n다\n라', { editing: false, expanded: false, label: '특이사항' }); ok(v.view && !v.edit && v.moreOn && v.hasT && v.css.indexOf('resize:vertical') >= 0 && v.css.indexOf('min-height:88px') >= 0, '조각 값: 보기 · 세로 손잡이 · 최소 3줄'); const e = P.propLongVals('x', { editing: true }); ok(e.edit && !e.view, '조각 값: 편집'); }
console.log(bad ? '긴 글 시험 어긋남 ' + bad : '긴 글 시험 통과'); process.exit(bad ? 1 : 0);
