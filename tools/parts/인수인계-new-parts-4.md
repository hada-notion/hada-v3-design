# 인수인계 — 새 공용 부품 4개 (가지 `new-parts-4`, 261214)

## 한눈에
- 가지 `new-parts-4` · 커밋 `e56f33e5`(기준 main `a9e29390`) · push 끝 · **병합 안 함**(배포 세션 몫).
- 기존 코드는 안 고침. 새 파일 7개 + 검사 예외 2곳만.

## 만든 것 (tools/parts/)
| 부품 | 파일 | 쓰는 법 |
|-|-|-|
| 말줄임 clip | `clip-lib.js` · `tpl/clip.html` | `CLIP.html(글,{kind:"line"\|"lines"\|"chips",n})` → `CLIP.sync(root)`가 잘린 것에만 `data-clipped="1"`(칩은 `data-clip-hidden`=가린 수, 칩엔 `data-chip`). 말풍선은 안 만듦 |
| +n 접기 more-chip | `more-chip-lib.js` · `tpl/more-chip.html` | `MORE.fit(칩줄,{max\|auto:true})` → "+n" 칩, 누르면 줄에 `more-toggle`{expanded,count,hidden,anchor}, 펼치면 "접기" |
| 나눠 그리기 win-rows | `win-rows-lib.js` | `WINROWS.create({el,count,rowH,render(i),threshold=500})` → `{update,scrollTo,state}` · `WINROWS.range`는 순수 계산 |
| 팝오버 껍데기 pop-shell | `pop-shell-lib.js` · `tpl/pop-shell.html` | `POPSHELL.open({anchor,html\|el,layer="팝오버",onClose})` · `POPSHELL.place`는 순수 계산 · 층 표 `POPSHELL.LAYER` |
- 엔진 템플릿 길은 각 `*.vals()`가 평평한 값을 돌려줌.

## 정해 둔 것 · 알아둘 것
- **층 숫자**: 4-00 표엔 순서만 있어 pop-shell 안에 0·10·100·200·300·400·500·600(본문<고정머리<보조창<팝오버<선택막대<대화상자<알림<말풍선), 같은 층은 +1씩. 숫자 바뀌면 `LAYER`만 고침.
- **직접 그림 남은 것**: 크기 px(more-chip 높이 20) · 그림자 퍼짐 `0 8px 28px`(색은 값 이름) · 테두리 1px. more-chip 색(회색-2/회색-6)은 "옅은바탕·보조글자" 뜻 이름이 생기면 교체.
- **안 한 것**: 말풍선(tip) · win-rows의 "편집 중 줄 유지"(줄 높이 고정 가정) · 공용 부품 페이지(C-P00 등) 반영(목록: clip · more-chip · win-rows · pop-shell → 지킴이 몫) · 기존 화면에 끼우기(모듈 작업 몫).
- **기존 파일 2곳 고침**(새 조각이 아직 안 붙어 검사가 막음): `tools/parts/frag-check.cjs` KNOWN 4줄 · `tools/tpl-sync.cjs` PENDING에 clip·more-chip·pop-shell. **모듈이 끼울 때 이 줄들을 지울 것.**

## 시험 · 검사
- Playwright 스크래치로 4개 모두 동작·캡처 확인(말줄임 판정 · +n 줄이기/펼침/접기 · 1만 줄 가상 그리기 · 뒤집기/Esc/바깥 누름/앵커 사라짐). 스크래치는 저장소에 안 넣음.
- `node tools/rebuild.cjs --check` → "모두 맞음".
- **main의 기존 문제**: `tools/build-app.cjs`가 "틀 프로필에서 못 찾음: gap:8px;padding:0 6px;border:0;border-radius:8px" 로 이미 실패 → 전체 `rebuild`는 거기서 멈춤(내 변경 무관, 고치지 않음). 그래서 `build-viewer.cjs`만 따로 돌려 `docs/parts/values.html`을 갱신해 --check 통과. 그 파일은 생성물이라 커밋 안 함.

## 열린 일 (이 세션에서 시작 안 함)
- `color-tags`(같은 값 색 약 1,837곳 → `⟦값:색-…⟧` 기계 바꾸기): 화면 작업 세션이 맡겼으나 사용자 확인 전이고, 사용자가 **새 세션에서 다시 열기로 함**. 새 세션에 줄 말:
  > main(최신)에서 가지 `color-tags`. `tools/color-tag.cjs`(다시 돌려도 같은 결과)로 원본(tools/ · project/*.dc.html 원본 · tpl)의 직접 색 중 values.json 색 이름과 값이 같은 것만 `⟦값:색-…⟧`로. 주석 · values.json · 생성물은 건드리지 않음. 이름 없는 색 · 같은 값에 이름 둘 이상은 건너뛰고 `tools/modules/기획/색-이름없음.md`에 목록만. 화면 변화 0(rebuild --check + 생성물 바이트 비교) → push 후 sha · 바꾼 수 · 건너뛴 수 보고. 주의: main에서 build-app이 이미 실패 중이면 같은 방식으로 우회 확인.
