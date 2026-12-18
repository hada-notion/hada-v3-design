  // ── 학습기록 덧붙임(대표 261211 "일일 보고서 폐지 — 학습기록 줄에 '학부모에게 보임' 칸, 기본 아니오") ──
  // 칸 '학부모에게 보임' = 예 / 아니오 두 값(예 = 학부모 화면에 보임, 아니오 = 내부 기록만). 새 줄은 아니오로 시작. 색 = 예 초록 · 아니오 회색(옵션 공용 색, 사용 칸과 같은 정의).
  // 작성 전 → 썼어요(기록 단계)와 별개 칸 — 단계로 합치지 않음. 켜는 확인 창 '학부모에게 공개'는 공용 발송 확인 단추가 서면 그것을 부름(8-보고안내-수정안 ①).
  // 공용 plain-block의 훅(plOptHook · plAddInit)으로 '학부모에게 보임' 칸만 더함 — 공용을 덮어쓰지 않음.
  slPub(v) { return String(v) === '예' ? this.optClr('초록') : this.optClr('기본'); }
  plOptHook(n) {   // 공용 plOptX 훅 — '학부모에게 보임' 칸만(나머지는 공용이 만듦)
    const col = this.PS().cols.find((y) => y.name === n);
    if (n === '학부모에게 보임') return { opts: () => ['아니오', '예'], chip: (r) => this.slPub(r[col.key] || '아니오'), optChip: (x) => this.slPub(x) };
  }
  plAddInit(P) { const pc = P.cols.find((y) => y.name === '학부모에게 보임'); return pc ? { [pc.key]: '아니오' } : {}; }   // 공용 plAdd 훅 — 새 줄 '학부모에게 보임' = 아니오
  // ── 보조창 `학부모에게 공개` 단추(공용 발송 확인 슬롯 btns/confirm, 대표 261211): 눌러 확인 창 → 확인하면 이 기록의 '학부모에게 보임'을 예로. 알림톡은 보내지 않음(보임 표시만) ──
  SPEC() { if (this._spS) return this._spS; const s = this.SPEC0(), a = s.aside, b0 = a.blocks;
    s.period = { col: '날짜', unit: 'week', units: {}, label: '기록 주' };   /* 수업 하위 = 탭 없이 날짜 전환(대표 261218) */
    if (s.dash && s.dash.src) s.dash.src.sub = this.subSrc();   /* 현황 '과제 미제출' = 학생별 제출 줄(hada-v3-task-sub)에서 */
    a.blocks = (r, c, tab) => { const o = b0(r, c, tab); if (tab === '기록') return o;
      const P = this.PS(), kc = P.cols.find((y) => y.name === '학부모에게 보임'), bc = P.cols.find((y) => y.name === '내용'), on = kc && String(r[kc.key]) === '예';
      const key = this.rowKey(r), stu = r[(P.cols.find((y) => y.name === '학생') || {}).key] || '';
      o.btns = on ? [{ id: 'pub', t: '학부모에게 보임', tone: 'plain', off: '이미 학부모 화면에 보입니다' }] : [{ id: 'pub', t: '학부모에게 공개', tone: 'primary', msg: '학부모 화면에 공개',
        confirm: { title: '학부모에게 공개', whoT: '볼 수 있는 사람', who: [stu ? stu + ' 보호자' : '보호자'], bodyT: '공개할 기록', body: String((bc && r[bc.key]) || '(내용 없음)'), lnT: '이 일이 일으키는 것',
          lines: [{ t: '학부모 화면의 학습기록에 보임' }, { t: '알림톡은 보내지 않음', s: '공개 표시만' }], okT: '공개', test: true,
          ok: () => { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {}); LX.ed[key] = Object.assign({}, LX.ed[key] || {}, { [kc.key]: '예' }); this.setState({ lx: LX }); return { ok: 1, fail: [] }; } } }];
      return o; };
    return (this._spS = s); }
