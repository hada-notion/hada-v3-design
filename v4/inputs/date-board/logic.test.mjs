// 입력기 ④ 날짜 판 — 풀이 · 효과 시험(node --test). 판 자체(부품)는 board.browser.mjs 가 브라우저로 눌러 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { init, on, view, attrs, dayNorm, dayErr, monthNorm, monthTyping, timeNorm, rngParse, rngJoin, rngCheck, toValue, toText, weekday, fieldErr } from './logic.mjs';

const run = (s, evs) => { let r = { s, fx: [] }; evs.forEach((e) => { r = on(r.s, e); }); return r; };
const ts = (fx) => fx.map((f) => f.t);

test('숫자 20270104 → 2027.01.04', () => { assert.equal(dayNorm('20270104'), '2027.01.04'); });
test('글로 친 날짜: 줄표 · 빗금 · 점 · 한 자리 · 요일 붙은 꼴 · 띄어 쓴 꼴', () => {
  for (const t of ['2027-1-4', '2027/1/4', '2027.1.4', '2027.01.04', '2027.01.04(월)', '2027.01.04 (월)', '2027 1 4', '2027. 1. 4', '2027.01.04.']) assert.equal(dayNorm(t), '2027.01.04', t);
});
test('날짜 + 시각: 202701041430 · 2027.1.4 14:30 · 2027-01-04T14:30', () => {
  assert.equal(dayNorm('202701041430', true), '2027.01.04 14:30'); assert.equal(dayNorm('2027.1.4 9:05', true), '2027.01.04 09:05'); assert.equal(dayNorm('2027-01-04T14:30', true), '2027.01.04 14:30');
  assert.equal(dayNorm('202701041430', false), '2027.01.04');
});
test('못 읽는 글은 그대로 두고 오류로 막음 · 없는 날짜도 막음', () => {
  assert.equal(dayNorm('내일'), '내일'); assert.equal(dayErr('내일'), '예: 2026.12.08 14:30 꼴로 적어 주세요');
  assert.equal(dayErr('2027.02.30'), '없는 날짜·시각이에요'); assert.equal(dayErr('2027.01.04 25:00'), '없는 날짜·시각이에요'); assert.equal(dayErr('2027.01.04'), ''); assert.equal(dayErr(''), '');
});
test('달: 202701 · 2027-1 → 2027.01 / 치는 동안 점이 붙음', () => {
  assert.equal(monthNorm('202701'), '2027.01'); assert.equal(monthNorm('2027-1'), '2027.01'); assert.equal(monthNorm('2027.13'), '');
  assert.equal(monthTyping('2027'), '2027'); assert.equal(monthTyping('20271'), '2027.1'); assert.equal(monthTyping('20273'), '2027.03'); assert.equal(monthTyping('202712'), '2027.12'); assert.equal(monthTyping('202713'), '2027.1');
});
test('시각: 1430 · 9:05 → HH:mm, 분은 단위에 가장 가까운 값', () => {
  assert.equal(timeNorm('1430'), '14:30'); assert.equal(timeNorm('9:05'), '09:05'); assert.equal(timeNorm('14:32'), '14:30'); assert.equal(timeNorm('14:58'), '14:55'); assert.equal(timeNorm('14:36', 10), '14:40'); assert.equal(timeNorm('2460'), ''); assert.equal(timeNorm('두시'), '');
});
test('기간 풀이: 글 → 묶음', () => {
  assert.deepEqual(rngParse('2027.01.04 ~ 2027.01.08'), { s: '2027.01.04', ts: '', e: '2027.01.08', te: '' });
  assert.deepEqual(rngParse('2027.01.04 09:00 ~ 2027.01.05 18:00'), { s: '2027.01.04', ts: '09:00', e: '2027.01.05', te: '18:00' });
  assert.deepEqual(rngParse('2027.01.04 10:00–11:00'), { s: '2027.01.04', ts: '10:00', e: '2027.01.04', te: '11:00' });
  assert.deepEqual(rngParse('20270104'), { s: '2027.01.04', ts: '', e: '', te: '' });
});
test('기간 풀이: 묶음 → 글(같은 날이면 끝 날짜 줄임)', () => {
  assert.equal(rngJoin({ s: '2027.01.04', ts: '', e: '2027.01.08', te: '' }), '2027.01.04 ~ 2027.01.08');
  assert.equal(rngJoin({ s: '2027.01.04', ts: '09:00', e: '2027.01.04', te: '10:00' }), '2027.01.04 09:00 ~ 10:00');
  assert.equal(rngJoin({ s: '2027.01.04', ts: '', e: '2027.01.04', te: '' }), '2027.01.04'); assert.equal(rngJoin({ s: '2027.01.04', ts: '09:00', e: '', te: '' }), '2027.01.04 09:00');
});
test('기간 확인: 시작 없음 · 끝이 앞 = 오류', () => {
  assert.deepEqual(rngCheck(''), { v: '', err: '' }); assert.equal(rngCheck('~ 2027.01.08').err, '시작 날짜를 적어 주세요 (예 2026.12.12)');
  assert.equal(rngCheck('2027.01.08 ~ 2027.01.04').err, '끝이 시작보다 앞입니다'); assert.equal(rngCheck('2027.01.04 10:00 ~ 09:00').err, '끝이 시작보다 앞입니다');
  assert.deepEqual(rngCheck('20270104~20270108'), { v: '2027.01.04 ~ 2027.01.08', err: '' });
});
test('글 ↔ 묶음: 꼴 다섯', () => {
  assert.deepEqual(toValue('date', '2027.01.04'), { s: '2027-01-04', ts: '', e: '', te: '' }); assert.deepEqual(toValue('datetime', '2027.01.04 14:30'), { s: '2027-01-04', ts: '14:30', e: '', te: '' });
  assert.deepEqual(toValue('range', '2027.01.04 ~ 2027.01.08'), { s: '2027-01-04', ts: '', e: '2027-01-08', te: '' }); assert.deepEqual(toValue('month', '2027.01'), { s: '2027-01', ts: '', e: '', te: '' });
  assert.deepEqual(toValue('time', '14:30'), { s: '', ts: '14:30', e: '', te: '' }); assert.deepEqual(toValue('date', ''), { s: '', ts: '', e: '', te: '' }); assert.deepEqual(toValue('date', '엉뚱'), { s: '', ts: '', e: '', te: '' });
  assert.equal(toText('date', { s: '2027-01-04', ts: '09:00' }), '2027.01.04'); assert.equal(toText('datetime', { s: '2027-01-04', ts: '14:30' }), '2027.01.04 14:30'); assert.equal(toText('month', { s: '2027-01' }), '2027.01');
  assert.equal(toText('time', { ts: '14:30' }), '14:30'); assert.equal(toText('range', { s: '2027-01-04', ts: '09:00', e: '2027-01-08', te: '' }, false), '2027.01.04 ~ 2027.01.08'); assert.equal(toText('range', { s: '2027-01-04', ts: '09:00', e: '2027-01-04', te: '10:00' }, true), '2027.01.04 09:00 ~ 10:00');
  assert.equal(weekday('2027-01-04'), '(월)');
});
test('꼴 → 부품 속성 한 벌(한글 꼴 이름도 받음)', () => {
  assert.deepEqual(attrs(init({ kind: 'date', v: '2027.01.04', min: '2027.01.01', max: '2027/12/31' })), { kind: 'date', notime: '1', step: '5', min: '2027-01-01', max: '2027-12-31', value: '{"s":"2027-01-04","ts":"","e":"","te":""}' });
  assert.equal(attrs(init({ kind: '날짜시각' })).notime, '0'); assert.equal(attrs(init({ kind: '기간' })).notime, '1'); assert.equal(attrs(init({ kind: 'range', time: true })).notime, '0');
  assert.equal(attrs(init({ kind: '달' })).kind, 'month'); assert.deepEqual([attrs(init({ kind: '시각', step: 10 })).kind, attrs(init({ kind: 'time', step: 10 })).step], ['time', '10']);
});
test('Enter = 판 열기', () => {
  const r = on(init({ kind: 'date', v: '2027.01.04' }), { type: 'key', key: 'Enter' }); assert.deepEqual(ts(r.fx), ['focus']); const v = view(r.s); assert.equal(v.open, true); assert.equal(v.ring, '강조'); assert.equal(v.attrs.kind, 'date');
  assert.equal(view(init({ kind: 'date' })).attrs, null);
});
test('다 넣으면 저장: 날짜 꼴은 날짜 칸 Enter = 저장 + 닫음 + 다음', () => {
  const r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'open' }, { type: 'done', kind: 'enter', part: 'd', value: { s: '2027-01-11', ts: '', e: '', te: '' } }]);
  assert.deepEqual(r.fx, [{ t: 'save', v: '2027.01.11', value: { s: '2027-01-11', ts: '', e: '', te: '' } }, { t: 'close' }, { t: 'next' }]); assert.equal(view(r.s).open, false); assert.equal(view(r.s).text, '2027.01.11'); assert.equal(view(r.s).wd, '(월)');
});
test('날짜 + 시각: 날짜 칸 Enter 는 저장하지 않고 이어 감 · 시각 칸 Enter 가 저장', () => {
  let r = run(init({ kind: 'datetime', v: '2027.01.04 14:30' }), [{ type: 'open' }, { type: 'done', kind: 'enter', part: 'd', value: { s: '2027-01-05', ts: '14:30', e: '', te: '' } }]);
  assert.deepEqual(r.fx, []); assert.equal(r.s.open, true);
  r = on(r.s, { type: 'done', kind: 'enter', part: 't', value: { s: '2027-01-05', ts: '15:00', e: '', te: '' } }); assert.deepEqual(ts(r.fx), ['save', 'close', 'next']); assert.equal(r.fx[0].v, '2027.01.05 15:00');
});
test('시각 꼴 · 달 꼴: Enter = 저장 / 달 판에서 고름(pick) = 저장 + 닫음', () => {
  let r = run(init({ kind: 'time', v: '14:30' }), [{ type: 'open' }, { type: 'done', kind: 'enter', part: 't', value: { s: '', ts: '15:00', e: '', te: '' } }]); assert.equal(r.fx[0].v, '15:00');
  r = run(init({ kind: 'month', v: '2027.01' }), [{ type: 'open' }, { type: 'done', kind: 'pick', part: 'd', value: { s: '2027-03', ts: '', e: '', te: '' } }]); assert.deepEqual(r.fx, [{ t: 'save', v: '2027.03', value: { s: '2027-03', ts: '', e: '', te: '' } }, { t: 'close' }]);
});
test('칸 밖 누름(blur) = 저장 + 닫음(다음 칸으로 안 감) · 바뀐 것이 없으면 저장 없이 닫음', () => {
  let r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'open' }, { type: 'done', kind: 'blur', value: { s: '2027-01-06', ts: '', e: '', te: '' } }]); assert.deepEqual(ts(r.fx), ['save', 'close']);
  r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'open' }, { type: 'done', kind: 'enter', part: 'd', value: { s: '2027-01-04', ts: '', e: '', te: '' } }]); assert.deepEqual(ts(r.fx), ['close', 'next']);
});
test('고르는 동안(change) = 값만 따라감 · 저장 아님', () => {
  const r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'open' }, { type: 'change', value: { s: '2027-01-09', ts: '', e: '', te: '' } }]);
  assert.deepEqual(r.fx, [{ t: 'live', v: '2027.01.09', value: { s: '2027-01-09', ts: '', e: '', te: '' } }]); assert.equal(r.s.open, true);
});
test('[취소] = 열기 전 값으로 닫음', () => {
  const r = run(init({ kind: 'range', v: '2027.01.04 ~ 2027.01.08' }), [{ type: 'open' }, { type: 'change', value: { s: '2027-02-01', ts: '', e: '2027-02-03', te: '' } }, { type: 'done', kind: 'cancel', value: { s: '2027-01-04', ts: '', e: '2027-01-08', te: '' } }]);
  assert.deepEqual(r.fx, [{ t: 'cancel' }, { t: 'close' }]); assert.equal(view(r.s).text, '2027.01.04 ~ 2027.01.08'); assert.equal(view(r.s).open, false);
});
test('✕ = 그 줄 값 비우기(판이 열려 있으면 값만, 닫혀 있으면 바로 저장)', () => {
  let r = run(init({ kind: 'range', v: '2027.01.04 ~ 2027.01.08' }), [{ type: 'open' }, { type: 'clear', row: 2 }]); assert.deepEqual(ts(r.fx), ['clear', 'live']); assert.equal(r.fx[1].v, '2027.01.04');
  r = on(init({ kind: 'range', v: '2027.01.04 ~ 2027.01.08' }), { type: 'clear', row: 1 }); assert.deepEqual(r.s.val, { s: '', ts: '', e: '2027-01-08', te: '' });
  r = on(init({ kind: 'datetime', v: '2027.01.04 14:30' }), { type: 'clear', row: 1 }); assert.deepEqual(r.fx, [{ t: 'clear', row: 1 }, { t: 'save', v: '', value: { s: '', ts: '', e: '', te: '' } }]); assert.equal(view(r.s).empty, true); assert.equal(view(r.s).clearOn, false);
});
test('고른 채 Delete = 비우고 저장', () => { const r = on(init({ kind: 'date', v: '2027.01.04' }), { type: 'key', key: 'Delete' }); assert.deepEqual(ts(r.fx), ['clear', 'save']); assert.equal(r.fx[1].v, ''); });
test('기간: 끝이 시작보다 앞이면 붙잡고 경고(저장 안 함)', () => {
  const r = run(init({ kind: 'range', time: true, v: '2027.01.04 09:00 ~ 10:00' }), [{ type: 'open' }, { type: 'done', kind: 'blur', value: { s: '2027-01-04', ts: '11:00', e: '2027-01-04', te: '10:00' } }]);
  assert.deepEqual(r.fx, [{ t: 'notice', text: '끝이 시작보다 앞입니다' }, { t: 'focus' }]); assert.equal(r.s.open, true); assert.equal(view(r.s).ring, '빨강-7'); assert.equal(view(r.s).errOn, true);
});
test('고른 채 숫자를 침 = 글로 넣기 → Enter = 다듬어 저장 + 다음', () => {
  let r = on(init({ kind: 'date', v: '2027.01.04' }), { type: 'key', key: '2' }); assert.equal(view(r.s).typing, true); assert.equal(view(r.s).input, '2'); assert.equal(view(r.s).attrs, null);
  r = run(r.s, [{ type: 'input', text: '20270111' }, { type: 'key', key: 'Enter' }]); assert.deepEqual(r.fx, [{ t: 'save', v: '2027.01.11', value: { s: '2027-01-11', ts: '', e: '', te: '' } }, { t: 'close' }, { t: 'next' }]);
});
test('글로 넣기: Tab = 저장하고 다음 · Shift+Tab = 앞 · 칸 밖 = 저장만 · 글자 조합 중 Enter 는 무시', () => {
  const t = (evs) => run(init({ kind: 'datetime' }), [{ type: 'key', key: '2' }, { type: 'input', text: '202701041430' }].concat(evs));
  assert.deepEqual(ts(t([{ type: 'key', key: 'Tab' }]).fx), ['save', 'close', 'next']); assert.deepEqual(ts(t([{ type: 'key', key: 'Tab', shift: true }]).fx), ['save', 'close', 'prev']);
  assert.deepEqual(ts(t([{ type: 'blur' }]).fx), ['save', 'close']); assert.equal(t([{ type: 'blur' }]).fx[0].v, '2027.01.04 14:30'); assert.deepEqual(t([{ type: 'key', key: 'Enter', composing: true }]).fx, []);
});
test('글로 넣기: 틀린 꼴 = 붙잡고 경고 유지(칸 밖을 눌러도), Esc 로만 버림', () => {
  let r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'key', key: '2' }, { type: 'input', text: '2027' }, { type: 'key', key: 'Enter' }]);
  assert.deepEqual(r.fx, [{ t: 'notice', text: '예: 2026.12.08 꼴로 적어 주세요' }, { t: 'focus' }]); assert.equal(view(r.s).typing, true); assert.equal(view(r.s).err, '예: 2026.12.08 꼴로 적어 주세요');
  r = on(r.s, { type: 'blur' }); assert.equal(view(r.s).typing, true); assert.deepEqual(ts(r.fx), ['notice', 'focus']);
  r = on(r.s, { type: 'input', text: '20270230' }); assert.equal(view(r.s).errOn, false); r = on(r.s, { type: 'key', key: 'Enter' }); assert.equal(view(r.s).err, '없는 날짜·시각이에요');
  r = on(r.s, { type: 'key', key: 'Escape' }); assert.deepEqual(r.fx, [{ t: 'cancel' }, { t: 'close' }]); assert.equal(view(r.s).text, '2027.01.04'); assert.equal(view(r.s).typing, false);
});
test('글로 넣기: 달 · 시각 · 기간 꼴', () => {
  let r = run(init({ kind: 'month' }), [{ type: 'key', key: '2' }, { type: 'input', text: '20273' }]); assert.equal(view(r.s).input, '2027.03'); r = on(r.s, { type: 'key', key: 'Enter' }); assert.equal(r.fx[0].v, '2027.03');
  r = run(init({ kind: 'time', step: 10 }), [{ type: 'key', key: '1' }, { type: 'input', text: '1436' }, { type: 'key', key: 'Enter' }]); assert.equal(r.fx[0].v, '14:40');
  r = run(init({ kind: 'range' }), [{ type: 'key', key: '2' }, { type: 'input', text: '20270104~20270108' }, { type: 'key', key: 'Enter' }]); assert.equal(r.fx[0].v, '2027.01.04 ~ 2027.01.08');
  r = run(init({ kind: 'range' }), [{ type: 'key', key: '2' }, { type: 'input', text: '20270108~20270104' }, { type: 'key', key: 'Enter' }]); assert.equal(r.fx[0].text, '끝이 시작보다 앞입니다');
  r = run(init({ kind: 'time' }), [{ type: 'key', key: '9' }, { type: 'input', text: '99' }, { type: 'key', key: 'Enter' }]); assert.equal(r.fx[0].text, '예: 14:30 꼴로 적어 주세요');
});
test('글로 넣기: min · max 밖의 날은 막음 · 다 지우고 Enter = 비움 저장', () => {
  let r = run(init({ kind: 'date', min: '2027.01.01', max: '2027.12.31' }), [{ type: 'key', key: '2' }, { type: 'input', text: '20280101' }, { type: 'key', key: 'Enter' }]); assert.equal(r.fx[0].text, '고를 수 없는 날짜입니다');
  r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'key', key: '2' }, { type: 'input', text: '' }, { type: 'key', key: 'Enter' }]); assert.equal(r.fx[0].v, '');
});
test('못 고치는 칸(lock): Enter · 숫자 · ✕ = 까닭 한 줄만, 열리지 않음', () => {
  const s = init({ kind: 'date', v: '2027.01.04', lock: '원본에서 고칩니다' });
  for (const ev of [{ type: 'key', key: 'Enter' }, { type: 'key', key: '2' }, { type: 'clear' }, { type: 'open' }]) { const r = on(s, ev); assert.deepEqual(r.fx, [{ t: 'notice', text: '원본에서 고칩니다' }]); assert.equal(r.s, s); }
  assert.equal(view(s).locked, true);
});
test('판이 열린 동안의 키는 부품 몫 — 작동 층은 아무 것도 안 함', () => { const s = on(init({ kind: 'date' }), { type: 'open' }).s; for (const key of ['Enter', 'Escape', '2', 'Delete']) assert.equal(on(s, { type: 'key', key }).s, s); });

// ── 틀린 글 붙잡기(결정표 B8) · 날짜 + 시각의 Enter(B9) ──
test('부품이 틀린 글로 붙잡음(hold): 저장 · 닫기 없이 오류 글만, 자리에는 hold 효과', () => {
  let r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'open' }, { type: 'hold', text: '없는 날짜·시각이에요' }]);
  assert.deepEqual(r.fx, [{ t: 'hold', text: '없는 날짜·시각이에요' }]); assert.equal(view(r.s).open, true); assert.equal(view(r.s).err, '없는 날짜·시각이에요'); assert.equal(view(r.s).ring, '빨강-7'); assert.equal(view(r.s).text, '2027.01.04');
  r = on(r.s, { type: 'change', value: { s: '2027-01-05', ts: '', e: '', te: '' } }); assert.equal(view(r.s).err, '');   // 고쳐서 값이 바뀌면 오류 글이 걷힘
});
test('붙잡힌 뒤 Esc 두 번(부품 cancel) = 열기 전 값으로 닫음', () => {
  const r = run(init({ kind: 'date', v: '2027.01.04' }), [{ type: 'open' }, { type: 'hold', text: 'x' }, { type: 'done', kind: 'cancel' }]);
  assert.deepEqual(ts(r.fx), ['cancel', 'close']); assert.equal(view(r.s).text, '2027.01.04'); assert.equal(view(r.s).err, '');
});
test('닫힌 뒤에 온 hold 는 흘려보냄', () => { const r = on(init({ kind: 'date' }), { type: 'hold', text: 'x' }); assert.deepEqual(r.fx, []); assert.equal(view(r.s).err, ''); });
test('칸의 오류 글: 날짜 꼴 · 없는 날 · 범위 밖 · 달 · 시각', () => {
  assert.equal(fieldErr('date', 'd', '2027'), '예: 2026.12.08 꼴로 적어 주세요'); assert.equal(fieldErr('date', 'd', '20271340'), '없는 날짜·시각이에요'); assert.equal(fieldErr('date', 'd', '20270104', true), '고를 수 없는 날짜입니다');
  assert.equal(fieldErr('month', 'd', '2027.0'), '예: 2026.12 꼴로 적어 주세요'); assert.equal(fieldErr('month', 'd', '2027.01', true), '고를 수 없는 달입니다'); assert.equal(fieldErr('datetime', 't', '2575'), '예: 14:30 꼴로 적어 주세요');
});
test('날짜 + 시각: 시각 칸 Enter(part t)만 저장 — 날짜 칸 Enter 는 부품이 시각 칸으로 넘김(작동 층에 사건이 오지 않음)', () => {
  const r = run(init({ kind: 'datetime', v: '2027.01.04 14:30' }), [{ type: 'open' }, { type: 'change', value: { s: '2027-01-15', ts: '14:30', e: '', te: '' } }, { type: 'done', kind: 'enter', part: 't', value: { s: '2027-01-15', ts: '16:05', e: '', te: '' } }]);
  assert.deepEqual(ts(r.fx), ['save', 'close', 'next']); assert.equal(r.fx[0].v, '2027.01.15 16:05');
});
