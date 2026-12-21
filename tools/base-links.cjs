// main edit
// 시작하기 바로가기(사이드 큰 메뉴 0) — 기본틀 소유. 학원정보·색 설정은 자기 화면(tools/menus/base), 나머지 8칸(옵션·학교·직원·라이브러리·커리큘럼·클래스·시간표·학생)은 실제 메뉴 화면을 그대로 여는 링크(대표 261212 "입구만 다르고 같은 화면").
// 링크 칸 = 그 칸의 이름 → [큰 메뉴 이름, 칸 이름](실제 자리). 이름은 tools/parts/p21-menu.json 기준. 대상 화면이 없으면 빌드가 멈춘다.
// build-app.cjs 가 OWNER 를 만든 직후 apply(MENU21, OWNER) 를 부르고, 링크 대상 화면 id 목록은 LINKED(화면이 두 곳에서 열려 메뉴 자리를 저장하면 안 되는 화면)에 쓰임.
module.exports = {
  GROUP: "시작하기",
  LINKS: { 옵션: ["설정", "옵션"], 학교: ["학교", "학교"], 직원: ["직원", "직원"], 라이브러리: ["라이브러리", "교재"], 커리큘럼: ["라이브러리", "커리큘럼"], 클래스: ["클래스", "클래스"], 시간표: ["클래스", "시즌"], 학생: ["학생", "학생 목록"] },
  // 한 칸 안 탭이 두 화면에서 오는 칸(대표 261213): 시간표 = 탭 시즌 · 시간표, 라이브러리 = 탭 교재 · 프로그램. 칸 이름 → [첫 탭 화면(칸을 누르면 열림 = LINKS 쪽), 둘째 탭 화면]. 두 화면은 이 칸에서 서로 탭으로 넘김(Screens baseAltTab).
  ALT: { 시간표: ["seasonstd", "ttstd"], 라이브러리: ["lib", "pgmstd"] },
  // 주소 탭 번호(?stab=, 대표 261213): 탭 줄 순서대로 — 첫 화면의 자기 탭 수(N0)만큼이 0..N0-1, 둘째 화면 탭이 N0(그 화면 안 탭은 N0 + 번호). 시즌 화면 탭 = 시즌 · 운영 중 · 종료 · 전체(4), 교재 화면 탭 = 교재(1).
  ALT_N0: { 시간표: 4, 라이브러리: 1 },
  apply(MENU21, OWNER) {
    const BI = MENU21.findIndex(([g]) => g === this.GROUP);
    if (BI < 0) return [];
    const broken = [];
    this.linked = [];
    MENU21[BI][1].forEach(([nm], j) => {
      if (OWNER[BI + "," + j]) return;   // 자기 화면을 가진 칸(tools/menus/base)은 링크하지 않음
      const L = this.LINKS[nm];
      const i = L ? MENU21.findIndex(([g]) => g === L[0]) : -1, k = i < 0 ? -1 : MENU21[i][1].findIndex(([x]) => x === L[1]);
      if (k < 0 || !OWNER[i + "," + k]) { broken.push(BI + "," + j + " " + nm); return; }
      OWNER[BI + "," + j] = OWNER[i + "," + k];
      this.linked.push(OWNER[i + "," + k]);
    });
    Object.keys(this.ALT).forEach((nm) => { const j = MENU21[BI][1].findIndex(([n]) => n === nm); if (j < 0) return; this.ALT[nm].forEach((id) => { if (!this.linked.includes(id)) this.linked.push(id); }); });   // 탭으로 넘기는 두 화면 모두 '두 곳에서 열림'으로 셈
    return broken;
  },
};
