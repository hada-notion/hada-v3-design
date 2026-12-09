  // ── 직원 덧붙임(서버 모드 읽기): 입구가 서버 모드로 로그인했으면 줄을 서버 보기('직원목록')에서 읽어 표에 보임(tools/srv-rows.js · 읽기 전용 — 고치기 · 추가는 서버 연결 판에서 따로). 서버 모드가 꺼져 있으면 표시 줄만(원래 시제품과 같음) ──
  srvSlice() { return '직원목록'; }
  srcData0() {
    if (!this.srvOn()) return [];
    return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]);
      return { k0: 'srv:' + x.row, name: T('이름'), status: T('재직상태') || '재직', f: { '역할': T('역할'), '담당 교과': T('담당 교과'), '관': T('관'), '근무 형태': T('근무 형태'), '입사일': this.srvYmd(T('입사일')) } }; });
  }
