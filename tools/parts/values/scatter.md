# 흩어진 색 값 — 자리 분석 (scatter.cjs가 만듦, 목록만 · 원본은 안 고침)

흩어진 값 126개(가까운 기둥 없음 · ΔE ≥ 5) · 자리 3075곳 → (가) 부품 호출로 바꿀 곳 16 · (나) 새 부품 후보 87 · (다) 그대로 2972
분류는 CSS 꼴(색을 뺀 것) 비교로 추정 — 사람이 확인. 자리 전부는 scatter.json.

## (가) 이미 있는 부품과 같은 꼴을 손으로 그린 자리 — 부품 호출로 바꿀 곳

| 파일(영역) | 곳 | 부품(같은 꼴이 있는 곳) | 그리는 것 예 | 화면 |
|---|---|---|---|---|
| tools/menus/students/stu-block.js (메뉴/students) | 3 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 이 클래스 시간표 | 메뉴 students |
| tools/menus/class/enr-extra.js (메뉴/class) | 2 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 이 일이 일으키는 것 | enr |
| tools/menus/library/lib-block.js (메뉴/library) | 2 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 개 반에 배정 | 메뉴 library |
| tools/gen-dash-vals.js (메뉴) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 우선순위 | 메뉴 |
| tools/menus/class/class-block.js (메뉴/class) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 이 클래스 시간표 | 메뉴 class |
| tools/menus/home/homecal-extra.js (메뉴/home) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 휴가 | 메뉴 home |
| tools/menus/lesson/att-block.js (메뉴/lesson) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 출석 | 메뉴 lesson |
| tools/menus/ops/sched-block.js (메뉴/ops) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 날짜 | 메뉴 ops |
| tools/menus/parts/core/02-markup.txt (보기(core)) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | font-size:13px;colorC;backgroundC;border | 엔진 전 화면(core) |
| tools/menus/parts/core/05-js.txt (보기(core)) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 보기 설정 | 엔진 전 화면(core) |
| tools/menus/parts/core/06-js.txt (보기(core)) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | C | 엔진 전 화면(core) |
| tools/std/plain-block.js (메뉴) | 1 | 옵션 10색 — OPTPAL0() 호출(core 04-js · color-pick-lib.js) · 값 = 옵션 색 번호 | 초록 | 메뉴 |

## (나) 2곳 이상 되풀이되는데 부품이 없음 — 새 부품 후보(CSS 꼴로 묶음)

| 곳 | 파일(곳) | 그리는 것 예 | 꼴(색 뺌) |
|---|---|---|---|
| 7 | menus/home/today-extra.js, menus/parts/cal-lib.js, menus/report/letter-extra.js, menus/report/report-extra.js | 클래스 | `값 #C9831A 되풀이` |
| 5 | menus/class/enr-extra.js, menus/students/stu-block.js×4 | 정원이 찼습니다 | `값 #2F8F5B 되풀이` |
| 5 | menus/parts/cal-lib.js×3, menus/parts/chartfeed-lib.js×2 | C | `값 #E58C82 되풀이` |
| 5 | menus/parts/cal-lib.js×2, menus/parts/chartfeed-lib.js×2, menus/parts/core/01-markup.txt | C | `값 #B7B5AE 되풀이` |
| 5 | menus/parts/core/02-markup.txt×5 | position:relative;top:1px;width:6px;heig | `position:relative;top:1px;width:6px;height:6px;border-radius:50%;backg` |
| 4 | build-app.cjs×4 | position:absolute;inset:0;background:lin | `position:absolute;inset:0;background:linear-gradient(90deg,C0%,C30%,C5` |
| 3 | menus/class/index.cjs, menus/home/homecal-extra.js, menus/ops/sched-block.js | 적용 중 | `값 #9A4A0A 되풀이` |
| 3 | menus/home/branch-extra.js, menus/home/today-extra.js, menus/report/report-extra.js | 오늘 수업 | `값 #B9B6AC 되풀이` |
| 3 | menus/home/homecal-extra.js, menus/ops/sched-block.js×2 | 테스트 | `값 #5B3A8C 되풀이` |
| 3 | menus/home/homecal-extra.js, menus/ops/sched-block.js, menus/parts/cal-lib.js | 월간 | `값 #8C9BE0 되풀이` |
| 3 | menus/ops/sched-block.js×2, menus/parts/cal-lib.js | 학원 행사 | `값 #7A5B00 되풀이` |
| 3 | menus/parts/cal-lib.js×2, menus/parts/core/06-js.txt | C | `값 #B5B2AA 되풀이` |
| 3 | menus/parts/card-lib.js, menus/parts/core/02-markup.txt×2 | 월 | `값 #24408A 되풀이` |
| 2 | build-app.cjs×2 | display:flex;align-items:center;gap:10px | `display:flex;align-items:center;gap:10px;font-size:12px;font-weight:50` |
| 2 | editor/hada-doc.js, mode.js | position:fixed;z-index:60;width:236px;pa | `값 #000000/0.12 되풀이` |
| 2 | menus/home/homecal-extra.js, menus/ops/sched-block.js | 할일 | `값 #A3265E 되풀이` |
| 2 | menus/parts/aside-lib.js, menus/parts/core/01-markup.txt | 0002pxC | `값 #C9D6F2 되풀이` |
| 2 | menus/parts/cal-lib.js, menus/parts/chartfeed-lib.js | C | `값 #7BC495 되풀이` |
| 2 | menus/parts/cal-lib.js, menus/parts/chartfeed-lib.js | C | `값 #E9A663 되풀이` |
| 2 | menus/parts/cal-lib.js, menus/parts/chartfeed-lib.js | C | `값 #B79BE2 되풀이` |
| 2 | menus/parts/cal-lib.js×2 | C | `값 #6FC2BB 되풀이` |
| 2 | menus/parts/card-lib.js, menus/parts/dash-lib.js | 월 | `값 #B9B6AE 되풀이` |
| 2 | menus/parts/grid-lib.js, menus/students/stu-block.js | C | `값 #B7B4AD 되풀이` |
| 2 | menus/report/index.cjs, menus/report/report-extra.js | 수료 현황 | `값 #9B5A00 되풀이` |
| 1 | menus/parts/cal-lib.js | 휴가 | `값 #6B4A2B 되풀이` |
| 1 | menus/parts/chartfeed-lib.js | 파랑 | `값 #E58AB0 되풀이` |
| 1 | menus/parts/chartfeed-lib.js | 파랑 | `값 #E3C65C 되풀이` |
| 1 | menus/parts/chartfeed-lib.js | 파랑 | `값 #B79A7C 되풀이` |
| 1 | menus/parts/core/01-markup.txt | colorC!important;opacity:1!important;tex | `값 #000000/0.35 되풀이` |
| 1 | menus/parts/core/01-markup.txt | 미리 보기 = 진짜 일정 모양 · 그림자만 | `값 #171614/0.22 되풀이` |
| 1 | menus/parts/core/01-markup.txt | position:fixed;z-index:9998;pointer-even | `값 #171614/0.16 되풀이` |
| 1 | menus/parts/core/02-markup.txt | width:6px;height:6px;border-radius:50%;b | `width:6px;height:6px;border-radius:50%;backgroundC;flex:none` |
| 1 | menus/parts/core/02-markup.txt | position:absolute;top:2px;left:2px;width | `값 #000000/0.2 되풀이` |
| 1 | menus/parts/core/03-js.txt | C | `값 #2F5FD0 되풀이` |
| 1 | menus/parts/core/03-js.txt | C | `값 #7A3FB0 되풀이` |
| 1 | menus/parts/core/05-js.txt | C | `값 #B8B5AD 되풀이` |
| 1 | menus/parts/grid-lib.js | linear-gradient(totop,#000,C),linear-gra | `값 #000000/0 되풀이` |

## 영역별 곳 수

- (가) 메뉴/students 3 · 메뉴/class 3 · 보기(core) 3 · 메뉴/library 2 · 메뉴 2 · 메뉴/home 1 · 메뉴/lesson 1 · 메뉴/ops 1
- (나) 보기 32 · 보기(core) 18 · 메뉴/ops 7 · 기본틀 7 · 메뉴/home 7 · 메뉴/students 5 · 메뉴/report 5 · 메뉴/staff 3 · 메뉴/class 2 · 값·부품 1
- (다) 2972곳(시트 · 부품 안 값 · 한 곳뿐)
