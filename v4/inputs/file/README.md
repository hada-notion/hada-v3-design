# 입력기 ⑦ 파일 · 사진 (file) — 작동 층

- 받는 것 `init(o)`: `kind`('사진' | '파일') · `v`(사진 = 그림 주소 글 · 파일 = `{ n, s }` 목록 또는 이름 글) · `accept [확장자…]` · `many` · `maxMB`(기본 사진 5 · 파일 20) · `square` · `name`
- 이벤트 `on(s, ev)`: `drop` · `choose` · `paste`(모두 `{ files }` — 같은 길) · `open` · `key`(Enter/Space = 고르기 창) · `dragover` · `dragleave` · `remove { id }`(×) · `progress { id, pct }` · `uploaded { id, file }` · `failed { id, text }`
- 효과 `fx`: `browse { accept, multiple }`(고르기 창 열기) · `upload { files, ids, photo, shrink }`(실제 올리기는 자리) · `cancelUpload { id }` · `save { v }`(다 올라온 뒤 · ×로 뺀 뒤 바로) · `notice { text }`
- `view(s)`: `drop { text, over, bg, line }` · `rows [{ id, t, size, icon, src, upOn, up, bar, ink }]` · `pic { has, src, ini, alt, square, busy }`(사진일 때) · `empty`
- 자리는 `upload`를 받아 올리고, 진행은 `progress`, 끝나면 `uploaded`(사진은 `file.src`), 실패는 `failed`로 돌려준다.
- 색은 값 이름(`강조` · `강조-연한바탕` · `회색-6`)으로만 낸다.
- 못 고치는 칸(결정표 B14): `ro`(true | 이유 글) + `roKind`('자동' | '고정', 기본 '고정') — 올리거나 빼려 하면 `notice` 이유 한 줄, 값은 그대로. `view`: `readOnly` · `icon`('계산' | '자물쇠') · `iconTitle`(아이콘은 칸을 골랐을 때만 그림). 대표 261222 확정: 하나만 받는 칸은 새 파일이 다 올라온 순간 앞 줄을 바꿈.
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ⑦. 계산 원본: `tools/menus/parts/prop-lib.js`(사진 · 파일) · `field-lib.js`(fileOk) · `tools/parts/tpl/file-cell.html` 시험: `node --test "v4/inputs/**/*.test.mjs"`
- 그리기 층 `draw.js`: `fileInput(host, o, cb)` → `{ send, value, view, el, destroy }`(o = 위 받는 것 + `label`). 사진 = 미리보기(160×90 · `square` 는 96 네모 · `round` 는 96 동그라미 · 그림이 없으면 이름 첫 글자) + 사진 업로드/사진 바꾸기 · 사진 지우기 단추, 파일 = 놓는 자리(점선) + 줄(아이콘 · 이름 · 크기 · 올리는 중 막대 · ×). `browse` 는 그리기 층이 고르기 창을 열고, `upload` · `cancelUpload` · `save` 는 `cb` 로 넘긴다 — 올리기는 자리가 하고 `send({type:'progress'|'uploaded'|'failed', id, …})` 로 돌려준다. 거른 파일 · 올리지 못한 파일의 이유는 칸 아래 한 줄(자리에 안 넘김), 못 고치는 칸의 이유만 `notice` 로 넘긴다
- 유형 보기 `demo.html` · 키 시험 쪽 `keys/demo.html`(서버 없는 가짜 처리기) · 브라우저 시험 `node v4/inputs/file/file.browser.mjs`
- 자르기 창 `crop.js`(셈 `crop.mjs`): 틀이 있는 사진(`round` 사람 · `square` 로고 · 도장)은 자리(view/inputs.js)가 올리기 전에 띄워 위치 · 크기를 맞춘다. 올려 둔 사진은 `fit { src }` 효과로 다시 맞춘다 — 취소하면 앞 사진 그대로.
