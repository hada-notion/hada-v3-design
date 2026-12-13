# 하다 학원관리 v3 디자인

- `project/` — 디자인 원본(.dc.html 화면·부품, `canvas.json` 배치). 캔버스(Claude Design)에 올리는 판.
- `docs/index.html` — 프로토타입: 공용 로그인·관 선택(C-S01·C-S02) + 공용 틀·학생 표(C-S04 Screens.dc.html 그대로 실행, 화면 상태는 브라우저 저장). `node tools/build-app.cjs`로 만든다. 본문은 화면별로 하나씩 채운다.
- `docs/manual/` — 매뉴얼 원본(마크다운). `README.md`가 목차(갈래 · 매뉴얼 · 파일 · 보는 사람), 앱 **매뉴얼** 메뉴와 로그인 전 처음 설정 화면이 이 파일들을 그대로 읽어 그린다(`tools/menus/man/gen-manual.cjs` · `tools/parts/md-blocks.js`). 사람도 AI도 여기부터 읽는다.
- 옛 입구(`build-proto`)·`docs/design.html`·`docs/screens/`·`docs/draft-all.html`·시안 파일은 261213에 제거했다(복원 = 이력, 제거 직전 sha는 과제 log).
- `docs/parts/`(부품 넘겨 보기)·`docs/range/`·`docs/editor/`는 만들어지는 폴더라 추적하지 않는다: `node tools/parts/build-viewer.cjs` · `node tools/build-app.cjs`.
- `tools/` — 만들기·검사 도구(node).
  - `live.cjs <in.dc.html> <out.html>` — 화면 하나를 단독 HTML로
  - `chk.cjs <file>` — 문법·태그·이모지 검사
  - `vsim.cjs <file> <setup.cjs>` — renderVals 모의
  - `render.cjs <file> <out.png>` — 정지 화면 그림(Edge headless)
  - `gen-table.cjs` — 표 부품 시트(TableParts) 생성

예시 데이터만 쓴다(실제 학원·학생 이름, 실제 연락처 없음).
