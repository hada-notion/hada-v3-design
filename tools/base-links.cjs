// main edit
// 기준정보 바로가기(사이드 큰 메뉴 0, 칸 0~5) — 기본틀 소유(대표 261211: 독립 메뉴가 아니라 링크 모음 → 메뉴 폴더·메뉴 세션 없음)
// 규칙: 기준정보 칸은 화면을 갖지 않는다. 같은 이름의 '원래 자리'(다른 메뉴 칸)를 맡은 화면이 그대로 보여 준다(서브 메뉴는 기준정보에 머묾).
// 새 링크를 늘리거나 이름을 바꾸는 일 = 기본틀(이 파일 + tools/parts/p21-menu.json 의 "기준정보" 줄)만. 원래 자리의 화면은 각 메뉴 폴더가 가짐.
// build-app.cjs 가 OWNER 를 만든 직후 apply(MENU21, OWNER) 를 부른다. 끊긴 칸이 있으면 빌드가 멈춘다(링크 대상 화면이 빠졌다는 뜻).
module.exports = {
  GROUP: "기준정보",
  apply(MENU21, OWNER) {
    const BI = MENU21.findIndex(([g]) => g === this.GROUP);
    if (BI < 0) return [];
    const broken = [];
    MENU21[BI][1].forEach(([nm], j) => {
      if (OWNER[BI + "," + j]) return;   // 기준정보가 자체 페이지를 가진 칸(tools/menus/base)은 링크하지 않음
      const hit = MENU21.some(([g, its], i) => {
        if (i === BI) return false;
        const k = its.findIndex(([x]) => x === nm);
        if (k < 0 || !OWNER[i + "," + k]) return false;
        OWNER[BI + "," + j] = OWNER[i + "," + k];
        return true;
      });
      if (!hit) broken.push(BI + "," + j + " " + nm);
    });
    return broken;
  },
};
