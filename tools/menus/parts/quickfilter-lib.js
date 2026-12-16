  // ○거름
  // ── 빠른 거름 모듈(③-02 · 레이아웃-확정 4-1, 대표 261216 '최소판') — 보기 머리 줄 '거름' 자리가 읽는 한 곳.
  //   지금 있는 상태 거름(명세 stChips)을 같은 값으로 이 모듈이 대신 읽는다(회귀 0). 선언 `quick: ['속성 이름', …]`(최대 3)은 3커밋에서 읽는다.
  //   모양 = 값 목록 드롭다운, 여러 값 체크(다중 · 대표 261216 '다중 유지'). 처음 켠 값 = stChips.now(없으면 vals 전부).
  //   각 거름 = { id, attr(칸 이름, 상태 거름은 '상태'), by(줄 → 값), label, vals, now, multi: true }.
  qfMax() { return 3; }
  qfOf() {
    const SP = this.SPEC(), SC = SP.stChips, out = [];
    if (SC) out.push({ id: 'st', attr: '상태', by: (r) => r.status, label: SC.label || '거르기', vals: SC.vals || [], now: SC.now || SC.vals || [], multi: true });
    return out.slice(0, this.qfMax());
  }
  qfSt() { return this.qfOf().find((f) => f.id === 'st') || null; }   /* 상태 거름 하나(없으면 null) — 옛 scView · scSet · scTog가 이 값으로 읽음 */
  qfHit(r, f, set) { return set.has(f.by(r)); }
  // ●거름
