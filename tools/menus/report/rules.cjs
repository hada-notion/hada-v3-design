// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "rep-sends-hide", "screen": "sends", "t": "강사·조교는 수강료 안내·월간 일정 안내(가정통신문) 발송 기록이 목록에서 빠짐(보고서 계열·기타만 보임)", "src": "서버", "at": "report/sends-extra.js:39", "who": "강사 · 조교"},
  {"id": "rep-sends-fixed", "screen": "sends", "t": "발송 기록은 고정: 생성·수정·삭제 불가, 재발송은 새 줄을 덧쌓음", "src": "서버", "at": "report/sends-extra.js:2"},
  {"id": "rep-cert-send", "screen": "cert", "t": "수료보고서 단계는 전송 전·오류·발송 완료뿐(수료 대상·작성 중 없음), 수료일이 있는 진도마다 바로 발송 가능. 거절 '발송할 수 없는 보고서 — …'·'이미 발송됨'", "src": "서버", "diff": "화면은 수료 대상·작성 중 단계를 두고 확인 대기로 옮긴 뒤에만 발송", "at": "report/cert-extra.js:9"},
  {"id": "rep-cert-bulk", "screen": "cert", "t": "확인 대기 일괄 발송은 한 번에 최대 100건", "src": "서버", "at": "report/cert-extra.js:1"},
  {"id": "rep-letter-send", "screen": "letter", "t": "가정통신문 공개 칸 없음: 발송=줄이 생김(학생×관×달 한 번), 학부모는 발송한 것만 봄. 켜고 끄는 공개는 일정 events.guardian_open뿐. 알림톡은 sendLetters 클릭으로만 (화면: 공개 단추 없앰, 발송하면 발송됨 · 공개일=오늘, 이름 발송 전 · 발송됨)", "src": "서버", "at": "report/letter-extra.js:13"},
  {"id": "rep-notify-switch", "t": "알림 스위치: 키가 없거나 on에 없는 구분은 켜진 것으로 봄. 구분 여러 개면 하나라도 켜지면 켜짐", "src": "화면", "at": "report/send-lib.js:3"},
];
