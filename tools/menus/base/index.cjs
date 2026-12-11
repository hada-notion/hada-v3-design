// 기준정보 메뉴 폴더(레일 0) — 입력 전용 자체 페이지(대표 261211 밤 "링크 방식 → 자체 페이지, 현황 없음, 표로 빠르게, 옵션 값도 같은 자리"). 설계: 과제 261208-v3공통틀표\결과\기준정보-화면설계-261211.md
// 원본 데이터는 기존 메뉴와 같은 저장 열쇠를 읽고 씀 — 화면 선언 store:'<원본 화면 id>'(복사 없음).
module.exports = {
  menu: "base",
  screens: [
    { id: "basecolor", file: "BaseColor.dc.html", menus: [[0, 1]], after: "optstd" },   // 색 = 색 DB 입력(저장 hada-v3-colors)
    { id: "baseschool", file: "BaseSchool.dc.html", menus: [[0, 2]], after: "optstd" },   // 학교 = 학교(학교 저장 어댑터) · 학년(학년 화면 저장 탭 선언)
    { id: "basestaff", file: "BaseStaff.dc.html", menus: [[0, 3]], after: "optstd", store: "staffstd" },   // 직원 = 직원 화면 저장 공유 · 직원 한 보기(상태는 칩)
    { id: "baseclass", file: "BaseClass.dc.html", menus: [[0, 5]], after: "optstd", store: "clsstd" },   // 클래스 = 클래스 화면 저장 공유 · 클래스 한 보기(상태는 칩)
    { id: "basestu", file: "BaseStu.dc.html", menus: [[0, 6]], after: "optstd", store: "stu" },   // 학생 = 학생(stu) 저장 공유 · 전체 한 보기
    { id: "basebranch", file: "BaseBranch.dc.html", menus: [[0, 0]], after: "optstd", store: "set" },   // 학원정보 = 설정 › 학원정보와 같은 폼(설정 저장 공유)
    { id: "basebook", file: "BaseBook.dc.html", menus: [[0, 4]], after: "optstd", store: "lib" },   // 교재 = 교재(lib) 저장을 그대로 · 표
  ],
  specs: [
    Object.assign({}, require('../staff/index.cjs').specs.find((x) => x.id === 'staff'), { id: 'basestaff', std: true, file: 'BaseStaffs.dc.html', m: [0, 3], title: '직원' }),
    { id: "color", std: true, file: "Colors.dc.html", m: [0, 1], title: "색 설정", tn: "이름", noun: "색", unit: "개",
      tabs: ["색"], cols: ["색"], sel: ["색"],
      rows: [] },
  ],
  gens: [
    { out: "BaseColor", gen: "mkplain", args: ["color"], after: "BaseStu" },
    { out: "BaseSchool", gen: "mkplain", args: ["basesch"], after: "BaseColor" },
    { out: "BaseStaff", gen: "mkplain", args: ["basestaff"], after: "BaseSchool" },
    { out: "BaseClass", gen: "mkbaseclass", args: [], after: "BaseStaff" },
    { out: "BaseStu", gen: "mkbasestu", args: [], after: "BaseBranch" },
    { out: "BaseBranch", gen: "mkbasebranch", args: [], after: "BaseBook" },
    { out: "BaseBook", gen: "mkbasebook", args: [], after: "Library" },
  ],
  extra: { basestaff: { wrap: true, files: ["../menus/base/staff-view.cjs"], src: false }, basesch: { files: ["../menus/base/school-extra.js"], src: false }, color: { wrap: true, files: ["../menus/base/color-extra.js"], src: false } },
};
