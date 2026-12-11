  // ── 클래스 › 시즌 = 학기 · 방학 특강처럼 시간표를 묶는 운영 기간 라벨(대표 261211 · 원본 노션 매뉴얼 4-3 시간표 시즌) ──
  //   칸: 이름 · 시작일 · 끝일 · 시간표(읽기 — 이 시즌을 고른 시간표 줄 수) · 색(보기용). 상태 = 저장 안 함, 날짜로 계산(시작 전 준비 중 · 기간 안 운영 중 · 끝 지남 끝남).
  //   시즌은 시간표에서만 고름(시간표 줄 `season` = 시즌 id, 비움 가능). 클래스의 시즌은 시간표에서 따라옴(읽기 전용). 등록에는 season 열쇠를 얹지 않음. 시즌 기간·상태는 수업 생성에 쓰이지 않음.
  //   저장 hada-v3-season = [{ id, name, s(시작 YYYY.MM.DD), e(끝), color }] — 서버가 올리는 seasons(관 · 이름 · 시작 · 끝 · 색 · 휴지통)와 같은 모양. 서버와 맞추는 중(저장소 이름 · 열은 바뀔 수 있음)
  seaSt(s, e) { const T = this.today().replace(/-/g, '.'), a = String(s || '').replace(/[-\/]/g, '.'), b = String(e || '').replace(/[-\/]/g, '.'); if (a && a > T) return '준비 중'; if (b && b < T) return '끝남'; return '운영 중'; }
  seaCols() { const C = {}; this.PS().cols.forEach((c) => { C[c.name] = c.key; }); return C; }
  seaTtCount(id) { try { return ((JSON.parse(localStorage.getItem('hada-v3-tt') || '{}') || {}).L || []).filter((x) => x.season === id).length; } catch (e) { return 0; } }
  plPost(r) { const C = this.seaCols(), n = this.seaTtCount(String(this.rowKey(r))); return Object.assign({}, r, { status: this.seaSt(r[C['시작일']], r[C['끝일']]), [C['시간표']]: n ? n + '줄' : '' }); }
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'season') return; const C = this.seaCols();
    const dd = (v) => String(v || '').replace(/[-\/]/g, '.');
    const L = (D || []).filter((r) => r && !r.draft && r.name).map((r) => ({ id: String(this.rowKey(r)), name: String(r.name), s: dd(r[C['시작일']]), e: dd(r[C['끝일']]), color: String(r[C['색']] || '') }));
    const j = JSON.stringify(L); if (j === this._seaMirJ) return; this._seaMirJ = j;
    try { if (localStorage.getItem('hada-v3-season') !== j) localStorage.setItem('hada-v3-season', j); } catch (e) {} }
  plBlocks(r, c) {
    const P = this.SPEC(), TC = (P.tabs.find((x) => x.status === r.status) || {}).cols || P.cols, n = this.seaTtCount(String(this.rowKey(r)));
    const lines = [{ t: '시간표 ' + n + '줄이 이 시즌에 속해 있습니다', s: n ? '시즌을 지우기 전에 시간표의 시즌 칸을 바꾸세요' : '시간표에서 이 시즌을 고르면 여기에 모입니다' }, { t: '상태 · ' + r.status, s: '기간(시작일 · 끝일)으로 저절로 정해집니다 — 수업 생성에는 쓰이지 않습니다' }];
    return { secs: this.asSecs([{ title: '기본 정보', rows: TC.filter((col) => col.name !== P.tn).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0),
      pv: { t: '이 시즌에 속한 것', lines, note: '' } }; }
