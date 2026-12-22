  // ── 학사일정 덧붙임(대표 261211 "학교 › 학사일정 = 캘린더 + 표"): 줄 = 학교 저장(hada-v3-schools)의 학사일정 한 줄(학교 × 일정). 시험 · 방학 · 학교 행사 · 기타 탭 + 전체
  //   날짜 열(시작일 · 종료일)이 있어 공용 표의 캘린더 · 주간 · 연간 · 목록 보기가 저절로 켜짐(처음 보기 = 월간 캘린더). 줄은 읽기 전용 — 학교를 고르고 가져오기 · 수정은 학교 메뉴(보조창 학사일정 탭)
  /* 날짜 칸 선언(규칙 5-10, 대표 261213) — 새 키만 더함: kind · pair · src · note. 짝은 이름으로 연결(시작일 → 종료일) */
  plColX(n) { return n === '시작일' ? { kind: 'date', pair: 'pair-start → 종료일', src: 'input', note: '서버 school_events.starts_on · 화면은 학교 메뉴에서 가져오기(읽기 칸 ro)' } : n === '종료일' ? { kind: 'date', pair: 'pair-end', src: 'input', note: '서버 school_events.ends_on · 시작일과 같거나 비면 하루' } : null; }
  schKinds() { return ['시험', '방학', '학교 행사', '학교 휴업']; }   /* 서버 school_events 세부 구분 값 넷(3 서버 261215 확인: '기타'는 서버 값이 아님) */
  srcData0() {
    const out = [], K = this.schKinds();
    this.slL().filter((s) => s.inUse !== false).forEach((s) => (s.events || []).forEach((e) => {
      const k = K.includes(e.kind) ? e.kind : '학교 행사';   /* 모르는 값은 서버 기본값 '학교 행사' */
      out.push({ k0: 'sc:' + s.id + ':' + e.id, name: s.name + ' ' + e.name, status: k, x: { scSid: s.id }, f: { '구분': k, '학교': s.name, '학년': e.grade || '', '시작일': e.on, '종료일': e.end && e.end !== e.on ? e.end : '', '출처': e.src || '직접' } });
    }));
    return out.sort((a, b) => String(a.f['시작일']).localeCompare(String(b.f['시작일'])) || String(a.f['학교']).localeCompare(String(b.f['학교'])));
  }
  // ── 서버 길: 줄을 서버 보기 '학사일정목록'(이름 · 학교 · 날짜 · 끝날짜 · 구분 · 학년 · 동기화키)에서 읽음(tools/srv-rows.js) — 읽기 전용은 그대로(가져오기는 학교 메뉴). 숨김 줄도 표에는 보임. 서버 길이 꺼져 있으면 위 srcData0 그대로 ──
  srvSlice() { return '학사일정목록'; }
  srvWatch() { return /^school/; }
  scDataSrv() { const K = this.schKinds();
    return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), k = K.includes(T('구분')) ? T('구분') : '학교 행사', on = String(T('날짜')).slice(0, 10), end = String(T('끝날짜')).slice(0, 10), g = T('학년'), sc = T('학교');
      return { k0: 'srv:' + x.row, name: (sc + ' ' + T('이름')).trim(), status: k, x: { scSid: T('학교id') ? 'srv:' + T('학교id') : '' }, f: { '구분': k, '학교': sc, '학년': /[{}]|[0-9a-f]{8}-/.test(g) ? '' : g, '시작일': on, '종료일': end && end !== on ? end : '', '출처': T('동기화키') ? '나이스' : '직접' } }; })
      .sort((a, b) => String(a.f['시작일']).localeCompare(String(b.f['시작일'])) || String(a.f['학교']).localeCompare(String(b.f['학교']))); }
  static { this.srvWrap({ srcData0() { return this.scDataSrv(); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
  plPerm() { const why = '학사일정은 학교 메뉴에서 고릅니다 — 학교를 열어 학사일정 탭에서 나이스로 가져오거나 고칩니다';
    return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  plAddOff() { return '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다'; }
  /* 보조창 · 개별 페이지 = 정보 줄 부품(5-2 학사일정, 학생 · 학교와 같은 꼴). 줄은 학교 저장에서 오는 읽기 칸 — 모두 고정 + 이유 한 줄 · 학교 줄은 ↗ 그 학교로 */
  SPEC() { if (this._spS) return this._spS; const s = this.SPEC0(), a = s.aside || {};
    s.aside = Object.assign({}, a, { tabs: ['정보'], infoAside: true, ntabs: ['영향 학생'], ntEm: (r, tab) => (tab === '영향 학생' ? this.scStuEm(r) : null), blocks: (r) => ({ info: Object.assign(this.scInfoSpec(r), { narrow: true }) }), page: { blocks: (r) => ({ info: this.scInfoSpec(r) }), tabs: ['정보'] } });
    return (this._spS = s); }
  /* 6-1 '영향 학생' 탭(학교 기획서 1-3 ⑤): 이 일정의 학교 · 학년에 다니는 학생 — 공용 학생 목록(stuListEm), 거름 하나(학교 + 학년 목록)로 보조창 줄과 개별 페이지 끼움이 같게.
     학년 칸 = '1~3학년' · '2학년' · '1, 3학년' · 비움(전 학년) → 학교 구분 글자 + 숫자(중1 · 중2 …) */
  scGrades(r) { const g = String(this.attrText(r, '학년') || ''), sc = String(this.attrText(r, '학교') || ''), x = this.slL().find((s) => s.name === sc), lv = String((x && x.level) || '').charAt(0), N = [];
    if (!g.trim() || !lv) return null;
    g.split(/\s*,\s*/).forEach((p) => { const m = p.match(/(\d+)\s*[~\-]\s*(\d+)/), o = p.match(/(\d+)/); if (m) { for (let i = +m[1]; i <= +m[2]; i++) N.push(i); } else if (o) N.push(+o[1]); });
    return N.length ? N.map((n) => lv + n) : null; }
  scStuEm(r) { const sc = String(this.attrText(r, '학교') || ''), G = this.scGrades(r), f = [['학교', '이다', sc]].concat(G ? [['학년', '이다', G]] : []);
    return Object.assign(this.stuListEm({ id: 'scstu', pk: this.rowKey(r), school: sc, filter: G ? (x) => G.indexOf(x.grade) >= 0 : null, t: '영향 학생', none: sc + (G ? ' ' + G.join(' · ') : '') + ' 학생이 없습니다' }), { menu: { at: '#/학생/학생 목록', f } }); }
  scInfoSpec(r) { const me = this, A = (c) => String(me.attrText(r, c) || ''), sc = A('학교'), go = r.scSid ? { menu: ['학교', '학교'], row: r.scSid } : null;
    const W = { k: 'collect', t: '학교 메뉴에서 가져오거나 고쳐요', go }, kd = A('구분'), d0 = A('시작일'), d1 = A('종료일');
    return { title: '학사일정 정보', row: me.rowKey(r), menu: ['학교', '학사일정'], secs: [
      { t: '기본', rows: [
        { id: '구분', label: '구분', kind: '고정', v: me.ivChip(kd, me.optChip('구분', kd, null) || me.optGrey()), why: W },
        { id: '학교', label: '학교', kind: '연결', v: me.ivLx('학교', sc), why: { k: 'link', go } },
        { id: '학년', label: '학년', kind: '고정', v: A('학년') ? me.ivText(A('학년')) : me.ivDim('전 학년'), why: W },
        { id: '시작일', label: '시작일', kind: '고정', v: me.ivText(me.ivDay(d0)), why: W },
        { id: '종료일', label: '종료일', kind: '고정', v: d1 ? me.ivText(me.ivDay(d1)) : me.ivDim('하루'), why: W },
        { id: '출처', label: '출처', kind: '고정', v: me.ivText(A('출처')), why: W }] }] }; }
