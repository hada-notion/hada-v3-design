// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "home-branch-count", "screen": "brhome", "t": "관 현황: 재원생은 stuNamesBy('재원', 관), 미납은 청구의 클래스가 속한 관 기준, 결재 대기·관 칸이 빈 기록은 첫 운영 관 몫", "src": "서버 확인 필요", "at": "home/branch-extra.js:13"},
  {"id": "home-today-teacher", "screen": "today", "t": "강사는 맡은 반만 봄(원천 '주인 칸=강사'로 거름)", "src": "서버 확인 필요", "at": "home/today-extra.js:4", "who": "강사"},
  {"id": "home-cal-readonly", "t": "홈 통합 일정은 읽기만(추가·수정·삭제·끌기 없음)", "src": "화면", "at": "home/homecal-extra.js:7"},
];
