  // ── 기록장 = 탭 없음, 피드(최신순 · 공지는 위 고정) + 종류 · 업무/시설은 칸 · 필터(대표 261211 · 운영 기획서 1-4) ──
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.tabs = []; s.noAll = false; return (this._spX = s); }
