# 입력기 ⑦ 파일 · 사진 (file) — 작동 층

- 받는 것 `init(o)`: `kind`('사진' | '파일') · `v`(사진 = 그림 주소 글 · 파일 = `{ n, s }` 목록 또는 이름 글) · `accept [확장자…]` · `many` · `maxMB`(기본 사진 5 · 파일 20) · `square` · `name`
- 이벤트 `on(s, ev)`: `drop` · `choose` · `paste`(모두 `{ files }` — 같은 길) · `open` · `key`(Enter/Space = 고르기 창) · `dragover` · `dragleave` · `remove { id }`(×) · `progress { id, pct }` · `uploaded { id, file }` · `failed { id, text }`
- 효과 `fx`: `browse { accept, multiple }`(고르기 창 열기) · `upload { files, ids, photo, shrink }`(실제 올리기는 자리) · `cancelUpload { id }` · `save { v }`(다 올라온 뒤 · ×로 뺀 뒤 바로) · `notice { text }`
- `view(s)`: `drop { text, over, bg, line }` · `rows [{ id, t, size, icon, src, upOn, up, bar, ink }]` · `pic { has, src, ini, alt, square, busy }`(사진일 때) · `empty`
- 자리는 `upload`를 받아 올리고, 진행은 `progress`, 끝나면 `uploaded`(사진은 `file.src`), 실패는 `failed`로 돌려준다.
- 색은 값 이름(`강조` · `강조-연한바탕` · `회색-6`)으로만 낸다.
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ⑦. 계산 원본: `tools/menus/parts/prop-lib.js`(사진 · 파일) · `field-lib.js`(fileOk) · `tools/parts/tpl/file-cell.html`
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
