// 메뉴 업무 규칙 선언(대표 261214 "모듈이 아니라 메뉴에만 있는 규칙을 메뉴 명세에 '업무 규칙' 칸으로") — 값만. 코드는 옮기지 않고 '어디에 있는지'(at)만 잇는다.
// 꼴: { id, screen?(명세 id — 있으면 그 화면 SPEC().rules에 실림), t(규칙 한 줄: 조건→결과), src('서버' | '서버 확인 필요' | '화면'), at('폴더/파일:줄' — tools/menus 기준, 줄이 바뀌면 검사에서 경고만), who?(권한 규칙이면 역할) }
// 근거 표시 '서버' = 코드 주석에 서버 판 번호·답이 적힌 것, '서버 확인 필요' = 그런 근거가 코드에 없는 것(서버 저장소 확인 전). 추측으로 규칙을 만들지 않음.
module.exports = [
  {"id": "set-me-can", "t": "meCan(키): 관리자이거나, 한 관이라도 actions에 그 키가 있거나, legacy(actions 없음)면 직책이 원장일 때 허용", "src": "서버", "at": "settings/me-extra.cjs:3"},
  {"id": "set-me-boss", "screen": "perm", "t": "meBoss=관리자 또는 어느 관이든 원장. 직원 목록 읽기·직원 초대는 이 사람만", "src": "서버", "at": "settings/me-extra.cjs:4", "who": "관리자 · 원장"},
  {"id": "set-invite-roles", "screen": "perm", "t": "초대로 줄 수 있는 역할: 관리자=모든 관에 원장·실장·강사·조교, 원장=그 관에 실장·강사·조교, 그 밖은 없음", "src": "서버", "at": "settings/me-extra.cjs:5", "who": "관리자 · 원장"},
  {"id": "set-perm-default", "screen": "perm", "t": "강사 권한 기본값: 설정·재무 메뉴=안 보임, 직원=보기, 설정›매뉴얼=보기, 그 밖=수정. 원장은 모두 수정(잠김)", "src": "화면", "at": "settings/perm-extra.cjs:29"},
  {"id": "set-perf-view", "screen": "perm", "t": "강사 성과 보기 세 값(모두·자기 것만·없음). 기본 '없음', 원장은 모두", "src": "서버", "at": "settings/perm-extra.cjs:43"},
  {"id": "set-trash", "screen": "trash", "t": "삭제한 줄은 30일 보관 후 자동 영구 삭제. 영구 삭제는 원장만(확인 창 필수), 복원 가능", "src": "서버", "at": "settings/trash-extra.cjs:26", "who": "원장"},
  {"id": "set-integ-key", "screen": "integ", "t": "연동 키(판 43): 관리자·원장만 '연동 키는 관리자 · 원장', 꼴 ^[A-Za-z0-9_-]{16,128}$ '키 꼴이 아님 — …', 비우기만(되살리기 없음, 기록 남음)", "src": "서버", "at": "settings/integ-extra.cjs:48", "who": "관리자 · 원장"},
];
