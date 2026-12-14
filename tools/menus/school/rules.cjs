// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "sch-edit-admin", "screen": "slstd", "t": "학교 추가·수정·사용 중지는 관리자만(원장 불가) — 모든 관이 함께 쓰는 표", "src": "서버", "at": "school/school-extra.js:14", "who": "관리자"},
  {"id": "sch-cal-import", "screen": "slstd", "t": "학사일정 가져오기는 원장·실장·관리자만. 범위는 이번 학년도 3/1 ~ 다음 해 2월 말", "src": "서버", "at": "school/school-extra.js:87", "who": "원장 · 실장 · 관리자"},
  {"id": "sch-nice-key", "screen": "slstd", "t": "나이스 키가 없으면 가져오기를 거절하고 설정 › 연동으로 가는 단추를 보임", "src": "서버", "at": "school/school-extra.js:96"},
  {"id": "sch-logo", "screen": "slstd", "t": "학교 아이콘·로고는 관리자만 고침(원장 보기엔 고르는 창 없음)", "src": "서버 확인 필요", "at": "school/school-extra.js:81", "who": "관리자"},
  {"id": "sch-exam-auto", "screen": "schexam", "t": "시험 줄은 학사일정 시험 줄과 학생의 학교·학년으로 저절로 생김. 직접 추가·수정·삭제 불가", "src": "서버 확인 필요", "at": "school/exam-extra.js:31"},
  {"id": "sch-cal-readonly", "screen": "schcal", "t": "학사일정은 읽기만(학교 메뉴에서 가져오기로만 생김)", "src": "서버", "at": "school/schcal-extra.js:4"},
];
