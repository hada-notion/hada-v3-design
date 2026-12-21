// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "lib-kind-move", "screen": "lib", "t": "종류를 교재↔프로그램으로 바꾸면 줄이 교재 목록↔프로그램 목록으로 옮겨 감", "src": "서버", "at": "library/lib-extra.js:36"},
  {"id": "lib-units", "screen": "lib", "t": "단원 목록은 진도 단위가 '단원'일 때만. 줄 수=전체 분량 숫자(서로 따라 늘고 줄음), 이름 1~100자", "src": "서버", "at": "library/lib-extra.js:159"},
  {"id": "lib-price", "screen": "lib", "t": "교재비는 교재비 항목 금액을 읽기만 함. 금액을 바꾸면 확정 전 달부터 바뀌고 확정한 달은 그대로", "src": "서버", "at": "library/lib-extra.js:42"},
  {"id": "lib-classes", "screen": "lib", "t": "교재를 사용 클래스=교재에 적은 클래스+반 교재+진도 줄의 클래스(개별 학생 줄 포함)", "src": "서버", "at": "library/lib-extra.js:164"},
  {"id": "lib-publisher", "screen": "lib", "t": "교재에 새로 적은 출판사는 저장 때 출판사 옵션 목록에 자동 추가", "src": "서버", "at": "library/lib-extra.js:171"},
  {"id": "prog-rate", "screen": "prog", "t": "progress = least(1, round(현재/전체, 4)) 0~1(서버 계산). ×100 표시는 화면", "src": "서버", "at": "library/prog-extra.js:8"},
];
