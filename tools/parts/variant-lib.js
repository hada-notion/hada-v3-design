// 갈래(variant) 부품 — 시트 C-P57 · 시험이 부르는 연결(원본 = tools/menus/parts/variant-lib.js 클래스 메서드 모음, 화면에 실리는 것도 그 파일). 대표 261213 · 메뉴 요청 ⑨ — 같은 화면 틀을 갈래(반 종류 · 과목별 …)마다 조금씩 다르게: 기본 명세 위에 갈래 몫만 덮어 "갈래 적용된 명세"를 돌려줌.
//   화면 연결 = 일반 표 화면은 매니페스트 variant(갈래 이름) 한 줄 + 명세 variant 칸 → 조립(options.json variant)이 SPEC() 끝에서 variantSpec(명세, 이름)을 부름. 코어는 안 건드림.
//   ※ 갈래가 화면 상태(탭 · 고른 값)에 따라 바뀌면 _spec에 담지 말고 부를 때마다:  VARIANT.resolve(기본명세, 갈래)  — 같은 (명세, 갈래)는 같은 결과 물건을 돌려줌(덮은 열 · 탭 물건이 그림마다 새로 안 생김).
// 갈래는 화면(메뉴) 단위 — 같은 블록을 여러 화면이 쓰고, 화면이 이름(조립 domains의 variant 이름)으로 고름: VARIANT.resolve(명세, '교과서')
// 명세 칸 `variant` = 이름으로 담은 객체 { '교과서': { noun?, unit?, view?, newRow?, rowsWhere?, chart?, cols?: { move?, drop? }, tabs?, dash? }, … }  (배열 [{ name, … }]도 받음)
//   when   (선택 · 배열/객체 안) (이름표) => 참/거짓 — 있으면 이름 대신 이 판정(기본은 이름)
//   view   명세 view 칸 덮기(객체 · 바꿀 칸만 / 함수 꼴)   rowsWhere  (줄) => 참 — 보는 줄 거르기(명세 rows()가 함수일 때 그 결과를 거름)
//   noun   이름 낱말(명세 noun 자리 — "+ 반 추가" · "아직 반이 없습니다")      unit  단위(명세 unit — "3명 선택" · "한 명 추가")
//   newRow 새 줄 기본값 — 객체 또는 () => 객체. 기본 hooks.newRow() 결과 위에 칸 단위로 덮음
//   chart  그래프 — 객체(kind · split · unit · x · y 중 바꿀 칸만) 또는 (기본 chart) => chart
//   cols   { drop: [열 이름…] 빼기 · move: [[열, 앞에 올 열]…] 또는 [{ name, before? }…] 옮기기(before 없으면 맨 끝) } — drop을 먼저, move를 뒤에
//   tabs   배열(통째로 바꿈) 또는 (기본 tabs) => tabs   ·   dash  객체(바꿀 칸만 덮음) 또는 (기본 dash) => dash
// 규칙: 기본 명세는 고치지 않음(복사본) · 쓰는 갈래가 없으면 기본 명세 그대로(같은 물건) · 모르는 열 이름은 조용히 넘기지 않고 VARIANT.lint가 알림
const fs = require("fs"), path = require("path");
const C = new Function("return (class {" + fs.readFileSync(path.join(__dirname, "../menus/parts/variant-lib.js"), "utf8") + "\n})")();
const o = new C();
module.exports = { resolve: (spec, tag) => o.variantResolve(spec, tag), which: (spec, tag) => o.variantWhich(spec, tag), lint: (spec) => o.variantLint(spec), KEYS: o.variantKeys() };
