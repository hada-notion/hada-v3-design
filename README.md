# 하다 학원관리 v3 디자인

- `project/` — 디자인 원본(.dc.html 화면·부품, `canvas.json` 배치). 캔버스(Claude Design)에 올리는 판.
- `docs/index.html` — 프로토타입 앱 한 장(서버 없이 브라우저 저장, 예시 데이터). 직접 고친다.
- `docs/design.html`·`docs/screens/` — 디자인 화면 목차. `node tools/build-proto.cjs`로 다시 만든다.
- `tools/` — 만들기·검사 도구(node).
  - `build-proto.cjs` — project → docs 프로토타입(화면별 JS 오류 검사 포함)
  - `live.cjs <in.dc.html> <out.html>` — 화면 하나를 단독 HTML로
  - `chk.cjs <file>` — 문법·태그·이모지 검사
  - `vsim.cjs <file> <setup.cjs>` — renderVals 모의
  - `render.cjs <file> <out.png>` — 정지 화면 그림(Edge headless)
  - `gen-table.cjs` — 표 부품 시트(TableParts) 생성

예시 데이터만 쓴다(실제 학원·학생 이름, 실제 연락처 없음).
