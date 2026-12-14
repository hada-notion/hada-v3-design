// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "stf-shift-check", "screen": "shift", "t": "근무 줄 검사: 적용 기간 시작>끝, 끝 시각≤시작 시각, 같은 직원·요일에 기간과 시각이 겹치면 거부(끝=다음 시작은 허용)", "src": "서버", "at": "staff/shift-rule.js:17"},
  {"id": "stf-shift-full", "screen": "shift", "t": "근무 줄: 직원·요일·시작·끝 모두 필수(덜 찬 줄은 DB 거절), '끝 시각이 시작 시각보다 늦어야 함', '직원의 출근 요일에 없는 요일…'", "src": "서버", "at": "staff/shift-rule.js:22"},
  {"id": "stf-leave-days", "screen": "leave", "t": "휴가 일수: 휴가 종류의 기본 단위가 반차면 0.5, 그 밖은 시작~끝 중 그 직원의 근무 요일에 해당하는 날 수(근무 요일이 없으면 월~금)", "src": "서버", "at": "staff/shift-rule.js:8"},
  {"id": "stf-leave-decide", "screen": "leave", "t": "승인·반려는 결재 창으로만, 상태가 '신청'인 줄에만. 반려는 사유 필수. 결재자=현재 사용자, 결재한 때=오늘", "src": "서버", "at": "staff/leave-extra.js:26"},
  {"id": "stf-leave-new", "screen": "leave", "t": "새 휴가 줄 기본 상태 '신청', 상태 직접 변경 거절 — '결재 · 취소는 decideLeave · cancelLeave로'", "src": "서버", "at": "staff/leave-extra.js:36"},
  {"id": "stf-leave-dash", "screen": "leave", "t": "휴가 대시보드(오늘·이번 주·이번 달·일수 합)는 상태 '승인' 건만 집계", "src": "화면", "at": "staff/leave-extra.js:5"},
  {"id": "stf-today", "screen": "staff", "t": "직원 오늘 상태: 재직이 아니면 '-', 휴가 중이면 '휴가', 근무 요일이면 '근무', 아니면 '쉼'", "src": "화면", "at": "staff/staff-extra.js:36"},
  {"id": "stf-perf-scope", "screen": "tperf", "t": "강사 성과 보기 범위는 모두·자기 것만·없음(없음이면 탭 숨김). 매출 숫자는 원장(마스터)만", "src": "서버", "at": "staff/perf-extra.js:17", "who": "원장"},
];
