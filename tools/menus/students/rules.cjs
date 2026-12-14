// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "stu-hold-move", "t": "서버 on_hold는 수강 유무를 검사하지 않음 — 수강 줄이 없는 학생만 등록 보류로 옮기기·신규문의로 되돌리기는 화면 규칙", "src": "화면", "at": "students/stu-block.js:135"},
  {"id": "stu-status-auto", "t": "student_status는 on_hold를 먼저 봄(수강이 있어도 보류면 '등록 보류'), 그 뒤 재원→휴원→수강 예정→다른 관 재원→신규문의/문의 종료→퇴원", "src": "서버", "diff": "화면은 수강이 있으면 수강 날짜로 자동 결정하고 수강이 없을 때만 등록 보류 토글", "at": "students/stu-block.js:234"},
  {"id": "stu-status-judge", "t": "학생 상태=수강들의 enrState(휴원 포함)를 합친 stuState. 그날 재원 여부는 날짜를 넘겨 판정", "src": "서버", "at": "students/stu-block.js:243"},
  {"id": "stu-dates", "t": "서버에 학생의 수강 시작·퇴원 날짜 계산 칸이 없음(수강 starts_on·ends_on만) — 화면이 가장 이른 수강 시작일(≤오늘)·모든 수강에 종료일이 있을 때 가장 늦은 종료일(≤오늘)로 셈", "src": "화면", "at": "students/stu-block.js:27"},
  {"id": "stu-withdraw", "t": "서버에 학생 퇴원일·사유 칸이 없음(사유는 수강 end_reason) — 화면이 가장 늦은 수강 종료일과 그 수강의 사유를 학생 퇴원일·사유로 보임", "src": "화면", "at": "students/stu-block.js:209"},
  {"id": "stu-aside-tabs", "t": "강사 재무 차단은 같음. 조교: 서버는 수강(관 전체, 수강료 칸만 숨김)·학교 성적(배정 반 학생)·상담(자기가 쓴 것)·메모를 보여 줌", "src": "서버", "diff": "화면은 조교에게 수강학생·성적·상담·재무 탭을 모두 숨겨 서버보다 더 좁힘", "at": "students/stu-block.js:242", "who": "강사 · 조교"},
  {"id": "stu-other-branch", "t": "'다른 관 재원' 탭은 원장·실장만 봄", "src": "서버", "at": "students/stu-block.js:171", "who": "원장 · 실장"},
  {"id": "stu-consult-who", "screen": "cnstd", "t": "상담 기록은 원장·실장만 봄(강사·조교는 상담 줄이 안 옴)", "src": "서버", "at": "students/consult-extra.js:24", "who": "원장 · 실장"},
];
