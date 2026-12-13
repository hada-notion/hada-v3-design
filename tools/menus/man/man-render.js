  renderVals() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.manVals(v.accent));
    v.page = { title: v.mTitle, count: v.whoText, aside: { on: false } };   /* 제목 · 보는 사람은 틀이 그림 */
    this.frameApply(v);
    v.bgClick = () => {};
    return v;
  }