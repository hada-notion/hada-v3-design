  // ── 수업 표를 '오늘 수업만' 필터로 여는 길(대표 261211 — 홈 오늘 수업의 시간표 탭 폐지, 홈 → 수업 › 수업) ──
  // 부르는 법(홈 등 다른 메뉴): sessionStorage 'hada-v3-lesson-open' = 'today' 를 두고 수업 › 수업([7,0])으로 이동(menuGo). 받는 쪽(이 화면)이
  // 그 값을 읽고 지우며, 탭 '전체' + 날짜 필터(기간 = 기준일 하루)를 건 상태로 연다. 필터는 보기 저장(cfgT)에 남아 필터 단추에서 풀 수 있다.
  // 값이 없으면 아무것도 하지 않음. 수업 화면(lesson 명세 x)에만 붙음 — 홈 오늘 수업은 이 글을 쓰지 않는다.
  lsOpenReq() {
    let q = ''; try { q = sessionStorage.getItem('hada-v3-lesson-open') || ''; } catch (e) { q = ''; }
    if (q !== 'today' || this._lsReq) return; this._lsReq = 1;
    setTimeout(() => {
      this._lsReq = 0; try { sessionStorage.removeItem('hada-v3-lesson-open'); } catch (e) { }
      const SC = this.SPEC().stChips, TLs = this.TL(), fx = TLs.findIndex((e) => (SC ? e[1] >= 0 : e[0] === '전체')), n = fx >= 0 ? fx : (SC ? 0 : this.SPEC().tabs.length), T = this.lsT0(), key = this.cfgKeyBase(n), S = this.state, cf = Object.assign({}, this.cfgOf(n), { fl: { m: 0, rules: [['날짜', '기간', T, T]] } }); this.cfgPvPut(cf);   /* 보기마다 따로 저장(261219) — 지금 보기 몫에도 필터를 넣음 */   /* 열 탭 = 표 보기(현황 탭이 앞에 있어도 표로 — 탭 목록 TL에서 찾음). 상태 칩이 있으면 한 보기 + 칩 전부 켬, 없으면 탭 '전체' */
      this.setState(Object.assign({ stab: n, cfgT: Object.assign({}, S.cfgT || {}, { [key]: cf }) }, SC ? { scOn: Object.assign({}, S.scOn || {}, { [this.keyOf()]: (SC.vals || []).slice() }) } : {}));
    }, 60);
  }
