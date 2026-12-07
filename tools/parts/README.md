# 공용 부품 (parts)

- 부품 시트 원본: `project/C-P*.dc.html` 등 (canvas.json의 common-parts + C-P14 이후 새 시트)
- 넘겨 보기 페이지: `docs/parts/index.html` → https://hada-notion.github.io/hada-v3-design/parts/ (← → 넘기기, F 크기)
- 다시 묶기: `node tools/parts/build-viewer.cjs` (시트를 단독 HTML로 바꿔 docs/parts/p/에 넣음)
- 새 시트 생성기: `gen-p14.cjs`·`gen-p15.cjs`·`gen-p16.cjs` (공통 모양 `parts-lib.cjs`) — `node tools/parts/gen-p15.cjs project/C-P15-live-edit-parts.dc.html <높이>`
- 로컬 보기: `node tools/parts/serve.cjs docs 5177` → http://localhost:5177/parts/
- 디자인은 클로드 디자인 캔버스에 올리지 않고 여기서 HTML로 관리한다(261208).
