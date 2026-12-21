  // ○상담 — 표준 표 페이지(261209 공통틀표 · 메뉴명세 상담.md, 대표 "추천순서로 진행해"): 공용 표 + 상담 명세. 데이터 = 공용 기록 저장(tools/rec-store.js)의 상담 줄
  //   학생 보조창 기록 탭 · 일정과 같은 줄 — 여기서 고치면 저장에 바로 씀(되돌리기 = 바꾸기 전 줄 목록을 알림에 실음, lx.__rec). 후속 필요는 저장하지 않고 계산(recSt)
  //   칸 이름 = 서버 이름(일시 · 구분 · 상대 · 방식 · 쓴 사람), 쓴 사람은 서버가 넣음(읽기만, 대표 261209 "추천대로")
  SPEC() { return this._spec || (this._spec = {
    noun: '상담', unit: '건', tn: '상담', add: { ways: '한 개' }, nmAuto: true,   // 제목 = '<학생> 상담' · '<학생> 학부모 상담' 자동(cnName) — 사람이 고치지 않음, 같은 제목 줄은 열쇠(k0 = 기록 id)로 구분(대표 261210)
    icon: { '성격': '고정', '경로': 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z' },   // 보조창 머리 = 메뉴 상담과 같은 말풍선 고정(icon.경로 = 모양표 밖 경로, 대표 261210)
    // 보조창 · 개별 페이지 = 정보 줄 부품(5-1 상담, 학생 · 학교와 같은 꼴): 정보 탭 하나 — 상담 내용은 정보 줄 '내용'(긴 글)에서 바로 씀. 이전 상담 탭은 2차(보조창 탭 비움 261217)
    aside: { label: '상담 상세 서랍', tabs: ['정보'], infoAside: true, head: (r) => ({ info: [r.kd, this.recFmt(r.at)] }),
      blocks: (r) => ({ info: Object.assign(this.cnInfoSpec(r), { narrow: true }) }), page: { blocks: (r) => ({ info: this.cnInfoSpec(r) }), tabs: ['정보'] } },
    view: 0,
    feed: { by: '담당자', at: '일시', body: '본문', open: 'both' },   /* 피드 보기(대표 261211 "상담 표에 피드 보기"): 쓴 사람 = 담당자 · 날짜 = 일시 · 본문 = 상담 내용 전체(표 '내용' 칸은 첫 줄 요약이라 따로 xcols '본문') */
    tabs: [   /* 탭 하나(5-1 상담, 결정 메뉴-탭-칩-기준 · 메인-캘린더): 처음 보기 = 표(Q36). 피드 · 목록은 보기 전환, 상담 일정 캘린더는 학생 › 학생일정. 줄 = 취소 뺀 전체(일시 내림차순) */
      { label: '상담', view: 0, color: '⟦값:파랑-7|글자⟧', rows: () => this.cnRows().filter((r) => r.ph !== 'cx'), empty: { add: true } }],
    noAll: true,
    manual: { label: '상담 매뉴얼', at: [8, 1] },
    addTip: '새 상담 더하기', mvText: '', cardNote: '구분 색 표지',
    rows: () => this.cnRows(),
    cover: (r) => this.cnK()[r.kd],
    meta: (r) => { const f = (t) => String(t || '').replace('T', ' ').replace(/-/g, '.').slice(0, 16); return { cb: r.mcb, ca: f(r.mca), ub: r.mub, ua: f(r.mua) }; },   /* 보조창 하단 메타데이터(공용 장치, 대표 261211 ⑥) */
    perm: { make: { v: '가능' }, edit: { v: '가능' }, trash: { v: '가능' }, trashKind: 'trash', cascade: ['record_students'] },   /* 원장 · 실장 보기(서버 records perm, 메뉴명세 상담.md — 강사 · 조교는 상담 줄이 안 옴) */
    hooks: {
      addRow: (init) => this.cnAdd(init), newRow: () => ({}), feedDraft: (v) => this.cnRow({ stu: v.stuT ? [v.stuT] : [], sub: v.sub || '' }),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.cnEdBuild(r), edCommit: () => this.cnEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.kd, this.recFmt(d.at)], boxes: [['info', '기본 정보'], ['md', '상담 내용']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: [['학생', d.stuT ? d.stuT + (this.stuMeta && this.stuMeta(d.stuT) ? '(' + this.stuMeta(d.stuT) + ')' : '') : ''], ['일시', this.recFmt(d.at)], ['구분', d.gu], ['세부', this.cnKdNm(d.kd)], ['방식', d.how], ['담당자', d.by], ['상태', d.status]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.md ? [{ title: '상담 내용', rows: [{ k: '내용', v: this.recPlain(d.md) || '-' }] }] : []) },
    rowMenu: () => [], rowAct: () => {},
    cols: this.cnCols(),   /* 칸 선언은 공용 부품 consult-lib.js cnCols(판2 — 학생 보조창 하위 페이지도 같은 칸을 씀) */
    xcols: [{ name: '본문', type: 'text', get: (r) => r.md || '', key: 'mdF' }],   /* 표에 안 보이는 칸 — 피드 보기 본문(상담 내용 전체, 표 '내용' 칸은 첫 줄 요약) */
    list: { pre: '', badge: (r) => (r.ph === 'todo' ? ['기록 필요', (this.optClr('빨강') || ['⟦값:빨강-2|글자⟧'])[0]] : null) }
  }); }
  /* 상담 정보 탭(5-1 상담) = 정보 줄 부품: 칸 이름 = 표 칸 이름(표에서 고른 칸이 보조창 같은 줄로 이어짐) · 고치면 바로 상담 기록에 저장 + 알림(되돌리기). 진행 = 자동(내용 · 일시로 계산) */
  cnInfoSpec(r) { const me = this, id = r.id, gC = (c) => (o) => me.optChip(c, o, null) || me.optGrey(), K = me.cnK(), SL = me.cnStepL(), RL = me.cnRegL();
    const set = (what, f) => (v) => { const L = me.recL(), x = L.find((y) => y.id === id); if (!x) return '상담을 찾지 못했습니다'; const m = f(x, v); if (m) return m; me.recTouch(x); me.cnPut(L, what + me.josa(what, '을', '를') + ' 바꿨습니다'); return ''; };
    const kd = (x, k) => { if (SL.includes(k)) { x.step = k; x.sub = ''; } else if (RL.includes(k)) { x.sub = k; x.step = ''; } };   /* 세부 = 등록상담이면 step · 정규상담이면 sub(서버 판 107, cnEdCommit과 같은 규칙) */
    const ph = ({ done: '완료', todo: '기록 필요', up: '예정' })[r.ph] || '예정', meta = r.stuT && me.stuMeta ? me.stuMeta(r.stuT) : '', staff = (() => { const L = me.calStaff ? me.calStaff() : []; return L.length ? L : ['강하다']; })();
    return { title: '상담 정보', row: me.rowKey(r), menu: ['학생', '상담'], secs: [
      { t: '기본', rows: [
        { id: 'gu', label: '구분', v: me.ivChip(r.gu, gC('구분')(r.gu)), edit: { type: 'sel', value: r.gu || '', options: ['등록상담', '정규상담'], chip: gC('구분'), save: set('구분', (x, v) => { kd(x, (v === '등록상담' ? SL : RL)[0]); }) } },
        { id: 'kdv', label: '세부', v: me.ivChip(r.kd, K[r.kd] || me.optGrey()), edit: { type: 'sel', value: r.kd || '', options: r.gu === '등록상담' ? SL : RL, chip: (o) => K[o] || me.optGrey(), save: set('세부', (x, v) => { kd(x, v); }) } },
        { id: 'day', label: '일시', v: me.ivText(me.ivDay(r.day)), edit: { type: 'date', time: true, value: r.day || '', ph: '예: 2026.12.09 15:00', save: set('일시', (x, v) => { const m = /^(\d{4})\.(\d{2})\.(\d{2})(?: (\d{2}):(\d{2}))?$/.exec(v || ''); if (!m) return '날짜를 2026.12.09 15:00 꼴로 적어 주세요'; x.at = m[1] + '-' + m[2] + '-' + m[3] + 'T' + (m[4] ? m[4] + ':' + m[5] : String(x.at || 'T09:00').slice(11, 16) || '09:00'); }) } },
        { id: 'by', label: '담당자', v: me.ivText(r.by), edit: { type: 'sel', value: r.by || '', options: staff, save: set('담당자', (x, v) => { x.by = v; }) } },
        { id: '진행', label: '진행', kind: '자동', v: me.ivChip(ph, me.stChip('상담 진행', ph) || gC('진행')(ph)), why: { k: 'auto', t: '내용을 쓰면 완료 · 지난 일시인데 비면 기록 필요' } },
        { id: 'stuT', label: '학생', v: r.stuT ? me.ivPer(meta ? r.stuT + '(' + meta + ')' : r.stuT) : me.ivEmpty(), edit: { type: 'sel', value: r.stuT || '', options: me.cnStuList(), save: set('학생', (x, v) => { x.stu = v ? [v] : []; }) } },
        { id: 'how', label: '방식', v: me.ivChip(r.how, gC('방식')(r.how)), edit: { type: 'sel', value: r.how || '', options: me.optNames('상담 방식'), chip: gC('방식'), save: set('방식', (x, v) => { x.how = v; }) } },
        { id: 'md', label: '내용', v: me.ivLong(me.recPlain(r.md)), edit: { type: 'long', value: r.md || '', ph: '상담 내용을 적어 보세요', save: set('내용', (x, v) => { x.md = String(v || '').trim(); if (x.md && x.st === '예정') x.st = '완료'; }) } }] }] }; }
  optGroup(a, x) { if (a !== '세부') return ''; return this.cnStepL().includes(x) ? '등록상담' : '정규상담'; }   /* 구분 고르기 목록의 묶음 머리: 신규(문의 단계) / 일반(대상) — 같은 묶음이 이어진 순서(261211 대표) */
  // 상담 순서 = 옵션 › 상담 단계의 순서(사용 중인 값만, 서버 option_items consult_step · ord) — 등록일정 묶음 · 상담 잡기 '다음 단계' · 신규문의 현황 · 보조창 상담 탭이 이 함수만 봄(대표 261214). 옵션을 못 읽으면 기본 3개
  stuStepOrder() { const L = this.optNames('상담 단계'); return L.length ? L : ['전화상담', '방문상담', '오리엔테이션']; }
  recUndoIn() { const L = this.undoTake('__rec'); if (L) this.recSave(L); }   // 공용 undoTake(코어 06-js)
  noticeHook(t, undo) { return this.undoPut(undo, '__rec', this.cnFlush()); }   // 알림 직전 대기 저장 비우고 되돌리기에 실음(공용 notice 훅)
  // ●상담
