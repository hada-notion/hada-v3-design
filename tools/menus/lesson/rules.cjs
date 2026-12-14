// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "les-att-edit", "screen": "attck", "t": "출석 고치기: 원장·실장은 관 전체, 강사·조교는 배정 반(보강은 배정 반 학생)만", "src": "서버", "diff": "화면은 그 반 담당 강사·조교만 수정하고(mine===false면 읽기만) 원장·실장 전체 관 수정 규칙은 따로 두지 않음", "at": "lesson/att-extra.js:17"},
  {"id": "les-dash-attrate", "t": "출석률(보고서 요약만): round((출석+지각)×100/(출석+지각+결석)), 미체크 제외, 분모 0이면 null. 서버에 대시보드 집계는 없고 화면이 같은 식으로 셈", "src": "서버", "at": "lesson/dash.cjs:12"},
  {"id": "les-makeup-need", "screen": "makeup", "t": "보강 필요 줄 자동 생성 없음 — 계산 칸 makeup_needed(결석∧보강 필요∧보강 출석 없음)·makeup_waiting(보강 여부 빈 결석 포함), 보강 줄은 assignMakeup", "src": "서버", "diff": "화면은 결석 줄(보강으로 온 줄·삭제 줄 제외)에서 보강 필요(배정 전) 줄을 저절로 만듦", "at": "lesson/mkup-vals.js:15"},
  {"id": "les-makeup-state", "screen": "makeup", "t": "3단계 보강 상태 없음 — 보기 '보강'=보강여부·보강필요·대기·메운결석날", "src": "서버", "diff": "화면은 배정 전·배정됨·완료 3단계로 판정(보강 안 함·끝시각 지남=완료)", "at": "lesson/mkup-vals.js:31"},
  {"id": "les-makeup-assign", "screen": "makeup", "t": "보강 잡기는 원장·실장·관리자만. 과거 날짜는 경고만 하고 막지 않으며 바로 '완료'", "src": "서버", "at": "lesson/mkup-assign.js:5", "who": "원장 · 실장 · 관리자"},
  {"id": "les-cancel", "screen": "lesson", "t": "휴강·휴강 취소는 조교 제외(강사 이상). 예정 수업만 휴강, 휴강 수업만 취소. 입력된 출석은 남기고 학부모 알림은 자동 발송 안 함", "src": "서버", "at": "lesson/lesson-extra.js:15", "who": "원장 · 실장 · 강사"},
  {"id": "les-no-add", "screen": "lesson", "t": "정규 수업은 직접 추가·삭제 불가 — 시간표에서 만들고 끝 날짜로 닫음(보강만 직접 생성)", "src": "서버", "at": "lesson/lesson-extra.js:4"},
  {"id": "les-task-count", "screen": "task", "t": "과제 상태는 제출·일부 제출·미제출(지각 없음), 과제를 만들면 출석마다 미제출 줄이 저절로 생김(입력 전 없음). 과제이행률=제출만", "src": "서버", "diff": "화면은 제출 수=제출+지각, 제출 줄이 없으면 '입력 전'", "at": "lesson/task-aside.js:8"},
];
