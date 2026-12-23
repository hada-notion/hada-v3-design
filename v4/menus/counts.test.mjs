import assert from 'node:assert/strict'; import { test } from 'node:test'; import { countOf } from './counts.mjs';
const T = '2026-12-23', n = (menu, tab, rows) => rows.filter((r) => countOf(menu, tab).hit(T)((k) => r[k])).length;
test('숫자가 없는 탭 · 처리할 탭 · 이번 달만 세는 탭', () => {
  assert.equal(countOf('클래스/클래스 목록', '종강'), null); assert.equal(countOf('학교/학교 목록', '중학교'), null); assert.equal(countOf('학생/학생 목록', '신규문의').todo, true); assert.equal(countOf('학생/학생 목록', '등록').lead, '');
  assert.equal(n('클래스/수강학생', '종료', [{ 끝: '2026.12.01' }, { 끝: '2026.12.31' }, { 끝: '2026.11.30' }, { 끝: '' }, {}]), 2); assert.equal(countOf('클래스/수강학생', '종료').lead, '이번 달');
  assert.equal(n('직원/휴가', '승인', [{ 시작일: '2026.11.28', 끝일: '2026.12.02' }, { 시작일: '2026.12.31', 끝일: '2027.01.03' }, { 시작일: '2027.01.01', 끝일: '2027.01.03' }, { 시작일: '2026.12.05', 끝일: '' }]), 3);
  assert.equal(n('운영/할 일', '할 일', [{ 날짜: '2026.12.23' }, { 날짜: '2026.12.24' }, { 날짜: '2026.12.01' }, { 날짜: '' }]), 2);
  assert.equal(n('학생/상담', '정규상담', [{ 일시: '2026.12.03 10:00', 취소: false }, { 일시: '2026.12.03 10:00', 취소: true }, { 일시: '2026.10.03 10:00' }]), 1);
});
