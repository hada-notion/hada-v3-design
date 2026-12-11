  // ── 기준정보 › 학교 = 학교 · 학년 두 탭(대표 261211 "학교·학년은 정보"). 학교 탭 = 학교 저장(hada-v3-schools) 어댑터: 이름 · 학교 구분 · 주소 · 코드 4칸만 편집, 학사일정(events) · 연동(sync) · 교육청 코드는 그대로 보존.
  //   학년 탭 = 학년 화면(gradestd)의 저장(탭 선언 tabStore) — 줄은 학년 명세와 같은 순서(k0 r0~)로 같은 칸 키(c0~c2). 학교 구분 선택값 = 설정 › 옵션 › 학교 구분.
  slRead() { try { const L = JSON.parse(localStorage.getItem('hada-v3-schools') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  srcData0() { const P = this.PS(), K = (n) => (P.cols.find((c) => c.name === n) || {}).key;
    const S = this.slRead().map((s) => ({ k0: 's-' + s.id, name: s.name || '', status: '학교', f: { '학교 구분': s.level || '', '주소': s.addr || '', '코드': s.code || '' } }));
    const G = (P.rows || []).map((a, i) => ({ k0: 'r' + i, name: a[0], status: a[1], f: Object.fromEntries(P.cols.map((c, j) => [c.name, a[j + 2] == null ? '' : a[j + 2]])) }));
    return S.concat(G); }
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'basesch') return; const K = (n) => (P.cols.find((c) => c.name === n) || {}).key, kl = K('학교 구분'), ka = K('주소'), kc = K('코드');
    const R = (D || []).filter((r) => r && !r.draft && r.status === '학교' && r.name); const cur = this.slRead(), byId = {}; cur.forEach((s) => { byId['s-' + s.id] = s; });
    const out = []; R.forEach((r) => { const k = String(r.k0 || ''), o = byId[k];
      if (o) out.push(Object.assign({}, o, { name: String(r.name), level: String(r[kl] || ''), addr: String(r[ka] || ''), code: String(r[kc] || '') }));
      else if (!k && !byId['s-n' + String(r.nid || r.name).replace(/\W/g, '')]) out.push({ id: 'n' + String(r.nid || r.name).replace(/\W/g, ''), name: String(r.name), level: String(r[kl] || ''), addr: String(r[ka] || ''), office: '', code: String(r[kc] || ''), inUse: true, sync: null, events: [] }); });
    const j = JSON.stringify(out); if (j === this._schJ || (R.length === 0 && cur.length)) return; this._schJ = j;
    try { if (localStorage.getItem('hada-v3-schools') !== j) localStorage.setItem('hada-v3-schools', j); } catch (e) { }
    // 저장에 옮긴 학교 줄의 고침 · 새 줄 기록은 이 화면 기록(lx)에서 비움 — 남기면 다른 화면(학생 › 학교)에서 고친 값을 가림
    const X = this.state.lx || {}, ed = X.ed || {}, add = X.add || [], eks = Object.keys(ed).filter((k) => k.indexOf('s-') === 0), nadd = add.filter((a) => a.status === '학교' && a.name);
        // 새 줄을 만든 직후 보조창이 열려 있으면(줄 위치가 바뀌므로) 정리 뒤 그 새 학교 줄을 다시 가리킴
    if ((eks.length || nadd.length) && !this._schClr) { this._schClr = 1; setTimeout(() => { this._schClr = 0; const cr0 = (this.rows() || [])[this.state.row], cn = nadd.length && this.state.aside && (!cr0 || cr0.status !== '학교' || cr0.name === nadd[nadd.length - 1].name) ? nadd[nadd.length - 1].name : null; const L = JSON.parse(JSON.stringify(this.state.lx || {})); Object.keys(L.ed || {}).forEach((k) => { if (k.indexOf('s-') === 0) delete L.ed[k]; }); if (L.add) L.add = L.add.filter((a) => !(a.status === '학교' && a.name)); this._schJ = null; this.setState({ lx: L }); if (cn != null) { const i = (this.rows() || []).findIndex((r) => r.status === '학교' && r.name === cn); if (i >= 0) this.setState({ row: i }); } }, 0); } }
