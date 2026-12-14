// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "fin-bill-state", "screen": "bill", "t": "청구액=수강료−할인. 확정 줄에서 받은돈>0·<청구액=부분 납부, =청구액=완납, >청구액=과오납", "src": "서버", "at": "finance/bill-st.js:3"},
  {"id": "fin-fee-check", "screen": "feerec", "t": "청구 전 줄에 확인사유(일할·월 조정·정정안)가 있고 아직 확인 안 했으면 '확인 필요' — 일괄 확정에서 빠지고, 확인 창에서 체크해야 확정", "src": "서버 확인 필요", "at": "finance/fee-extra.js:44"},
  {"id": "fin-fee-fix-cancel", "screen": "feerec", "t": "청구 정정·취소는 원장·관리자만, 확정·완납 줄만, 이유 필수. 취소는 받은돈>0이면 불가(결제에서 환불 먼저)", "src": "서버", "at": "finance/fee-extra.js:58", "who": "원장 · 관리자"},
  {"id": "fin-fee-fix-amount", "screen": "feerec", "t": "정정 청구액은 0 이상 정수. 정정액<받은돈=과오납(거절 아님), =받은돈=완납, >받은돈=미납", "src": "서버", "at": "finance/fee-extra.js:60"},
  {"id": "fin-bill-pay-from", "screen": "bill", "t": "결제는 청구서의 '미납' 줄에서만 받음(결제 메뉴에서 직접 추가 불가)", "src": "서버", "at": "finance/bill-extra.js:31"},
  {"id": "fin-bill-pay-sum", "screen": "bill", "t": "받은돈 누적합≥청구액=완납(초과 시 과오납), 미만=부분 납부(미납 탭에 남음). 이미 완납이면 거절", "src": "서버 확인 필요", "at": "finance/bill-extra.js:50"},
  {"id": "fin-bill-notice", "screen": "bill", "t": "청구 안내 발송: 미납 줄만, 학생별로 묶어 보호자 한 명에게 한 통, 확인 창에서 직원이 '보내기'를 눌러야 시작", "src": "서버 확인 필요", "at": "finance/bill-extra.js:41"},
  {"id": "fin-bill-memo", "screen": "bill", "t": "청구 메모: 관리자·원장 고침·비움, 실장 고침만, 강사·조교 안 보임. 미납 탭·전체에만 열고 완납은 읽기만", "src": "서버 확인 필요", "at": "finance/index.cjs:22", "who": "관리자 · 원장 · 실장"},
  {"id": "fin-pay-refund", "screen": "pay", "t": "환불은 '결제 완료' 줄만, 원장·관리자만, 이유 필수, 1원~결제액. 환불로 받은돈<청구액이 되면 청구가 다시 '확정'(미납). 환불은 음수 새 줄로 남김", "src": "서버 확인 필요", "at": "finance/pay-extra.js:10", "who": "원장 · 관리자"},
];
