// 메뉴얼 메뉴 폴더 — 메뉴얼(man, 레일 11 · 4갈래는 화면 안 탭).
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 생성기 = 이 폴더의 gen-manual.cjs(+ gen-manual-vals.js, 글 블록은 공용 tools/parts/md-blocks.js) → project/Manual.dc.html. 원본 글 = docs/manual/*.md
module.exports = {
  menu: "man",
  screens: [
    { id: "man", file: "Manual.dc.html", menus: [[11, 0], [11, 1], [11, 2], [11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [11, 8]], after: "set" },   // 매뉴얼 4갈래 — docs/manual/*.md를 읽어 그림 (과제 261208-v3매뉴얼메뉴)
  ],
  specs: [],
  gens: [],
  extra: {},
};
