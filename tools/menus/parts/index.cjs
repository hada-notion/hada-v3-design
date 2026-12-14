// 부품 폴더 — 공용 부품 함수의 소스 파일 모음(메뉴가 아님). 규칙: 결과\입력칸-공용부품-설계-261211.md 4장 · 합치는 곳: tools/menus/load.cjs → assemble.cjs(Screens 의 마커 구간에 조립)
// 이 폴더 파일: field-lib.js(입력 칸 부품 fieldMake) · opt-lib.js(옵션 칩 한 벌 optChipCss). 종류가 늘면 파일을 더 쪼개고 마커를 더한다.
module.exports = {
  menu: "parts",
  blocks: [{ marker: "입력칸", file: "field-lib.js" }, { marker: "옵션칩", file: "opt-lib.js" }, { marker: "값표시", file: "val-lib.js" }, { marker: "속성", file: "prop-lib.js" }, { marker: "필터", file: "filter-lib.js" }, { marker: "보조창", file: "aside-lib.js" }, { marker: "확인창", file: "confirm-lib.js" }, { marker: "캘린더", file: "cal-lib.js" }, { marker: "대시", file: "dash-lib.js" }, { marker: "카드", file: "card-lib.js" }, { marker: "표 칸", file: "grid-lib.js" }, { marker: "차트 피드", file: "chartfeed-lib.js" }, { marker: "엑셀CSV", file: "../../parts/xlsx-lib.js" }, { marker: "여러줄", file: "bulk-lib.js" }, { marker: "찾아추가", file: "find-add-lib.js" }, { marker: "관계", file: "rel-lib.js" }, { marker: "행 합치기", file: "rows-lib.js" }, { marker: "읽기묶음", file: "ro-group-lib.js" }, { marker: "칸 보조", file: "col-aux-lib.js" }, { marker: "계산 칸", file: "calc-lib.js" }, { marker: "공용창", file: "shared-win-lib.js" }],
};
