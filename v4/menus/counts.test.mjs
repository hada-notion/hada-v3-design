import assert from 'node:assert/strict'; import { test } from 'node:test'; import { counts } from './counts.mjs';
test('탭 숫자: 새로 생긴 탭도 똑같이 · 끝난 것과 쌓이는 기록 · 설정에는 없음', () => {
  for (const [m, t] of [['학생/학생 목록', '신규문의'], ['학생/학생 목록', '등록'], ['직원/휴가', '신청'], ['운영/할 일', '할 일'], ['클래스/시즌', '준비 중'], ['학교/학교 목록', '중학교'], ['전체 관/학생', '재원'], ['새 메뉴/새 목록', '새 탭']]) assert.equal(counts(m, t), true, t);
  for (const [m, t] of [['학생/학생 목록', '퇴원'], ['클래스/클래스 목록', '종강'], ['직원/휴가', '승인'], ['학생/상담', '정규상담'], ['학교/시험성적', '모의고사'], ['설정/메뉴', '숨김']]) assert.equal(counts(m, t), false, t);
});
