  renderVals() {
    const v = Object.assign({}, this.shellVals(), this.manifestVals());   /* manifestVals = 매니페스트 vals(std-dash.json: 공용 머리 줄의 표 도구 · 바로가기 · 추가 끔) */
    Object.assign(v, this.dashVals(v.accent));
    Object.assign(v, this.dashView([], this.cfgOf().vw, v.accent, {}, this.SPEC().dash));   /* 홈 · 손익 = 대시보드 공용틀(▼대시) */
    v.page = { title: v.dTitle, count: v.dNote, aside: { on: !!v.chgOn, label: '묶음 줄', close: () => { if (v.chgClose) v.chgClose(); } } };   /* 제목 · 날짜 메모는 틀이 그림 */
    this.frameApply(v);
    this.tabFit();   /* 탭 줄 = 공용 머리 줄 부품(밑줄 미끄러짐) */
    v.bgClick = () => {};
    return v;
  }