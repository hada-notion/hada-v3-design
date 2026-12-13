  renderVals() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.setVals(v.accent));
    v.page = { title: v.setTitle, count: v.headNote, sub: v.frmHeadOn ? { label: v.frmHeadL, value: v.frmHeadV } : null, aside: { on: false } };   /* 관 이름 줄은 본문 폼이 아니라 제목 옆(대표 261213) */
    v.frmHeadOn = false;   /* 제목 · 개수는 틀이 그림 */
    this.frameApply(v);
    v.bgClick = () => {};
    v.exB = 24; v.exText = this.state.ex || '';   /* 공용 알림(flash) = 다른 화면과 같은 아래 가운데(표 화면은 선택 줄이 없을 때 24) · 글 그대로(틀 Full 시연용 ' 눌림' 꼬리를 뗌) — 자리 값이 비면 알림이 위로 떴음 */
    return v;
  }