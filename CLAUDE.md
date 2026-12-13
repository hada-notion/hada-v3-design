# 하다 학원관리 v3 화면 저장소 — 세션 규칙

> 대표 결정 261213. 이 저장소에서 일하는 모든 세션(로컬·클라우드)이 따른다.

## 가지·커밋
- 새 일은 `cal-std`에서 자기 가지를 따서 한다(가지 이름 = 일 이름, 영문). `main` · `cal-std` · `preview-*`에 직접 커밋하지 않는다.
- 판 하나 = 커밋 하나. 메시지 첫 줄은 무엇을 했는지(한국어).
- 생성물(`docs/app/*.html`, `project/*.dc.html`)은 `node tools/rebuild.cjs`로 다시 만든 것만 넣는다. 손으로 고치지 않는다.

## 검사
- 커밋 전에 `node tools/rebuild.cjs --check`가 "모두 맞음"이어야 한다. 화면을 바꿨으면 그 화면 regress도 돌린다.

## 합치기
- 자기 가지를 cal-std에 합칠 때: `node tools/merge-in.cjs <가지> --sync --wait`(오래 걸리니 백그라운드).
- 다른 세션의 가지·작업 폴더·커밋 안 한 파일은 건드리지 않는다.

## push
- 자기 가지만 push한다.
- `main`·`preview-*` 가지 push, GitHub Pages 설정 바꾸기는 대표 승인 뒤에만. 강제 push 금지.

## 기준
- 서버 이름·값은 바꾸지 않는다. 서버 저장소(academy-management-v3) 문서가 기준이다.
- 비밀값은 어디에도 쓰지 않는다. 예시 데이터만 쓴다(실제 학원·학생 이름 금지).

## 끝 보고
- 병합 sha · 시험 결과 · push 했는지를 한 덩이로 알린다.
