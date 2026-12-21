  // ── 클래스 › 시즌 = 학기 · 방학 특강처럼 시간표를 묶는 운영 기간 라벨(대표 261211 · 원본 노션 매뉴얼 4-3 시간표 시즌) ──
  //   칸: 이름 · 시작일 · 끝일 · 시간표(읽기 — 이 시즌을 고른 시간표 줄 수) · 색(보기용). 상태 = 저장 안 함, 날짜로 계산(시작 전 준비 중 · 기간 안 운영 중 · 끝 지남 종료).
  //   시즌은 시간표에서만 고름(시간표 줄 `season` = 시즌 id, 비움 가능). 클래스의 시즌은 시간표에서 따라옴(읽기 전용). 등록에는 season 열쇠를 얹지 않음. 시즌 기간·상태는 수업 생성에 쓰이지 않음.
  //   저장 hada-v3-season = [{ id, name, s(시작 YYYY.MM.DD), e(끝), color }] — 서버가 올리는 seasons(관 · 이름 · 시작 · 끝 · 색 · 휴지통)와 같은 모양. 서버와 맞추는 중(저장소 이름 · 열은 바뀔 수 있음)
  seaSt(s, e) { const T = this.today().replace(/-/g, '.'), a = String(s || '').replace(/[-\/]/g, '.'), b = String(e || '').replace(/[-\/]/g, '.'); if (a && a > T) return '준비 중'; if (b && b < T) return '종료'; return '운영 중'; }
  seaCols() { const C = {}; this.PS().cols.forEach((c) => { C[c.name] = c.key; }); return C; }
  seaTtCount(id) { try { return ((JSON.parse(localStorage.getItem('hada-v3-tt') || '{}') || {}).L || []).filter((x) => x.season === id).length; } catch (e) { return 0; } }
  seaClsCount(name) { try { return (this.calLxRows ? this.calLxRows('clsstd') : []).filter((a) => a.seaN === name).length; } catch (e) { return 0; } }
  plPost(r) { const C = this.seaCols(), n = this.seaClsCount(String(r.name || '')); return Object.assign({}, r, { status: this.seaSt(r[C['시작일']], r[C['끝일']]), [C['클래스']]: n ? n + '개' : '', [C['시간표']]: ((t) => (t ? t + '줄' : ''))(this.seaTtCount(String(this.rowKey(r)))) }); }   /* 클래스 수 = 이 시즌을 고른 클래스(서버 seasons 클래스 수) */
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'season') return; const C = this.seaCols();
    const dd = (v) => String(v || '').replace(/[-\/]/g, '.');
    const L = (D || []).filter((r) => r && !r.draft && r.name).map((r) => ({ id: String(this.rowKey(r)), name: String(r.name), s: dd(r[C['시작일']]), e: dd(r[C['끝일']]), color: String(r[C['색']] || '') }));
    const j = JSON.stringify(L); if (j === this._seaMirJ) return; this._seaMirJ = j;
    try { if (localStorage.getItem('hada-v3-season') !== j) localStorage.setItem('hada-v3-season', j); } catch (e) {} }
  plExtra(r) { const n = this.seaTtCount(String(this.rowKey(r))), m = this.seaClsCount(String(r.name || ''));   // 공용 plBlocks 훅
    const lines = [{ t: '클래스 ' + m + '개가 이 시즌을 고르고 있습니다', s: m ? '시즌을 삭제하기 전에 클래스의 시즌 칸을 바꾸세요(비우면 상시)' : '클래스의 시즌 칸에서 이 시즌을 고르면 여기에 모입니다' }, { t: '시간표 ' + n + '줄이 이 시즌에 속해 있습니다', s: n ? '시즌을 삭제하기 전에 시간표의 시즌 칸을 바꾸세요' : '시간표에서 이 시즌을 고르면 여기에 모입니다' }, { t: '상태 · ' + r.status, s: '기간(시작일 · 끝일)으로 저절로 정해집니다 — 수업 생성에는 쓰이지 않습니다' }];
    return { pv: { t: '이 시즌에 속한 것', lines, note: '' } }; }
  // ── 6-2 클래스 › 시즌(대표 261221 메뉴-탭 초안): 보조창만(개별 페이지 없음) · 탭 = 정보 · 시간표(읽기) · 처음 순서 = 시작 늦은 순 · 줄 색 = 띠 색 · 빈 보조창 = 할 일 도우미 ──
  plSort(D) { const k = this.seaCols()['시작일'], s = (r) => String(r[k] || '').replace(/[-\/]/g, '.'); return D.slice().sort((a, b) => (!!a.draft - !!b.draft) || s(b).localeCompare(s(a))); }
  plCover(r) { const c = r[this.seaCols()['색']]; return (c && this.optClr(c)) || null; }
  plAsideX() { const C = this.seaCols(), d7 = (v) => { const d = String(v || '').replace(/[.\/]/g, '-').slice(0, 10); if (!d) return false; const n = Math.round((new Date(d + 'T00:00:00') - new Date(this.today() + 'T00:00:00')) / 86400000); return n >= 0 && n <= 7; }, T = this.PS().tabs;
    return { ntabs: () => (this.srvOn() ? [] : ['시간표']),   /* 서버 길은 시간표 줄을 이 화면이 아직 못 읽어 탭을 두지 않음 */
      ntEm: (r, tab) => (tab === '시간표' ? this.ttRoEm({ id: 'seatt', pk: this.rowKey(r), all: r.status === T[2], on: (x) => x.season === String(this.rowKey(r)), label: (x) => this.clsNm(x.cls), note: '이 시즌에 속한 시간표 줄입니다(읽기 전용) — 시간표는 클래스 › 시간표에서 넣고 고칩니다.' }) : null),
      help: [
        { t: '곧 끝남', test: (r) => r.status === T[1] && d7(r[C['끝일']]), sub: (r) => String(r[C['끝일']] || '') },
        { t: '곧 시작', test: (r) => r.status === T[0] && d7(r[C['시작일']]), sub: (r) => String(r[C['시작일']] || '') },
        { t: '다음 시즌 없음', test: (r) => r.status === T[1] && !!r[C['끝일']] && !this.plData().some((x) => x.status === T[0]), sub: (r) => String(r[C['끝일']] || '') + ' 끝' }] }; }
  // ── 서버 모드(입구 ?srv=1 로그인, 대표 261214): 줄을 서버 보기 '시즌목록'(이름 · 관 · 시작 · 끝 · 상태 · 시간표수 · 색)에서 읽고(tools/srv-rows.js), 추가 · 수정 · 복제 · 삭제는 예시 길과 같은 창 · 같은 줄에서 알림 때 서버로 보냄(srvPlFlush). 상태 · 시간표 수는 서버 계산 그대로 ──
  //   서버 문서 판 63: 표 seasons · 만들기 = op create(칸 name · branch_id · starts_on · ends_on(둘 다 꼭) · color) · 칸 고치기 = op edit(보기 칸의 src) · 삭제 = op trash(휴지통). 막히면 서버 why를 그대로 알림(예: 끝일이 시작일보다 앞 · 이름 겹침)
  srvSlice() { return '시즌목록'; }
  srvWatch() { return /^(seasons|timetables)/; }   // 실시간: 시즌 · 시간표가 바뀌면(시간표 수가 달라짐) 목록을 다시 읽음
  srcData0() { return []; }   // 예시 길: 계산 줄 없음 — 서버 길은 아래 srvWrap
  srcDataSrv() {
    return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), n = Number(T('시간표수')) || 0;
      return { k0: 'srv:' + x.row, name: T('이름'), status: T('상태') || this.PS().tabs[1], f: { '시작일': this.srvYmd(T('시작')) || '', '끝일': this.srvYmd(T('끝')) || '', '시간표': n ? n + '줄' : '', '색': T('색') } }; });
  }
  plPerm() { return undefined; }
  noticeHook(t, undo) { return this.stoNotice ? this.stoNotice(t, undo) : null; }   // 예시 길: 원래 알림 그대로 — 서버 길은 아래 srvWrap
  srvPlCfg() {
    const C = this.seaCols(), tx = (v) => String(v == null ? '' : v).trim(), vals = (r) => ({ name: tx(r.name), s: this.srvYmd(r[C['시작일']]) || '', e: this.srvYmd(r[C['끝일']]) || '', color: tx(r[C['색']]) });
    return { t: 'seasons',
      make: (r) => { const br = this.srvBrDef(), v = vals(r); if (!br) return { why: '볼 수 있는 관이 없어 추가하지 못했습니다' };
        if (!v.s || !v.e) return { why: '꼭 입력할 칸: ' + [v.s ? '' : '시작일', v.e ? '' : '끝일'].filter(Boolean).join(' · ') };
        const o = { name: v.name, branch_id: br.id, starts_on: v.s, ends_on: v.e }; if (v.color) o.color = v.color; return { values: o }; },
      jobs: (r, x) => { const K = x.cells || {}, T = (k) => this.srvT(K[k]), v = vals(r), J = [], put = (col, val) => { if (K[col]) J.push({ c: K[col], col, val }); };
        if (v.name && v.name !== tx(T('이름'))) put('이름', v.name);
        if (v.s && v.s !== (this.srvYmd(T('시작')) || '')) put('시작', v.s);
        if (v.e && v.e !== (this.srvYmd(T('끝')) || '')) put('끝', v.e);
        if (v.color !== tx(T('색'))) put('색', v.color || null);
        return J; } };
  }
  static { this.srvWrap({ srcData0() { return this.srcDataSrv(); }, noticeHook(o, t, undo) { return this.srvPlFlush(t, this.srvPlCfg()); }, plPost(o, r) { return r; }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
