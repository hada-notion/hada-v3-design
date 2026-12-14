  renderVals() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.setVals(v.accent));
    v.page = { title: v.setTitle, count: v.headNote, sub: v.frmHeadOn ? { label: v.frmHeadL, value: v.frmHeadV } : null, aside: { on: false } };   /* 관 이름 줄은 본문 폼이 아니라 제목 옆(대표 261213) */
    v.frmHeadOn = false;   /* 제목 · 개수는 틀이 그림 */
    this.frameApply(v);
    v.bgClick = () => {};
    return v;
  }