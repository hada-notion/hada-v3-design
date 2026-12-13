// 기준정보 메뉴 폴더(레일 0) — 입력 전용 자체 페이지(대표 261211 밤 "링크 방식 → 자체 페이지, 현황 없음, 표로 빠르게, 옵션 값도 같은 자리"). 설계: 과제 261208-v3공통틀표\결과\기준정보-화면설계-261211.md
// 원본 데이터는 기존 메뉴와 같은 저장 열쇠를 읽고 씀 — 화면 선언 store:'<원본 화면 id>'(복사 없음).
module.exports = {
  menu: "base",
  screens: [
    { id: "basecolor", file: "BaseColor.dc.html", menus: [[0, 1]], after: "optstd" },   // (아래 baseopt 옵션 = 설정 › 옵션과 같은 화면 · 저장 공유)
    // 옵션 칸([0,2])은 자기 화면 없음 — 설정 › 옵션(optstd)을 링크로 엶(tools/base-links.cjs · 대표 261212 "설정에서 옵션 만들고 시작하기는 링크로만")
    { id: "basebranch", file: "BaseBranch.dc.html", menus: [[0, 0]], after: "optstd", store: "set" },   // 학원정보 = 설정 › 학원정보와 같은 폼(설정 저장 공유)
  ],
  specs: [
    { id: "color", std: true, file: "Colors.dc.html", m: [0, 1], title: "색 설정", tn: "이름", noun: "색", unit: "개",
      // 처음 보기 = 표(대표 261212 "시작하기 8칸은 전부 표") — 카드 보기 코드(color-extra cover)는 레이아웃 선택으로 남김
      tabs: ["사용", "사용 중지"], cols: ["색", "기본 색"], ro: { "기본 색": "기본 색은 정해져 있습니다(체크 = 서버 고정 10색, 삭제하거나 수정할 수 없음)." },
      rows: [] },
  ],
  gens: [
    { out: "BaseColor", gen: "build-std", args: ["color"], after: "BaseBranch" },
    { out: "BaseBranch", gen: "build-std", args: ["std-basebranch"], after: "Library" },
  ],
  extra: { color: { wrap: true, files: ["../menus/base/color-extra.js", "../menus/base/color-pick-glue.cjs"], src: false } },
};
