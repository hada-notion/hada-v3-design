  // ○상담 — 표준 표 페이지(261209 공통틀표 · 메뉴명세 상담.md, 대표 "추천순서로 진행해"): 공용 표 + 상담 명세. 데이터 = 공용 기록 저장(tools/rec-store.js)의 상담 줄
  //   학생 보조창 기록 탭 · 일정과 같은 줄 — 여기서 고치면 저장에 바로 씀(되돌리기 = 바꾸기 전 줄 목록을 알림에 실음, lx.__rec). 후속 필요는 저장하지 않고 계산(recSt)
  //   칸 이름 = 서버 이름(일시 · 구분 · 상대 · 방식 · 쓴 사람), 쓴 사람은 서버가 넣음(읽기만, 대표 261209 "추천대로")
  SPEC() { return this._spec || (this._spec = {
    noun: '상담', unit: '건', tn: '상담', add: { ways: '한 개' }, nmAuto: true,   // 제목 = '<학생> 상담' · '<학생> 학부모 상담' 자동(cnName) — 사람이 고치지 않음, 같은 제목 줄은 열쇠(k0 = 기록 id)로 구분(대표 261210)
    icon: { '성격': '고정', '경로': 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z' },   // 보조창 머리 = 메뉴 상담과 같은 말풍선 고정(icon.경로 = 모양표 밖 경로, 대표 261210)
    // 보조창 탭 = 정보 · 기록 · 이전 상담(이름 고정, 대표 261210). 기록 = 이 상담의 내용 — 기록장과 같은 공용 장치(blocks → doc 편집기 칸, plain-block.js plDocBlock과 같은 방식) · 저장 = cnPut
    aside: { label: '상담 상세 서랍', tabs: () => ['정보'].concat(this.cnFeedOn() ? [] : ['기록'], ['이전 상담']), em: (r, c, tab) => (tab === '이전 상담' ? this.cnEm(r) : null),
      head: (r) => ({ info: [r.kd, this.recFmt(r.at)] }), blocks: (r, c, tab) => (tab === '기록' ? this.cnDocBlock(r) : this.cnBlocks(r, c)) },
    view: 0, chartTab: '상담 현황', chartNote: '상담 현황', dash: this.cnDash(),   /* 상담 현황(대표 261211): 이번 주 상담 · 기록 필요 · 이번 달 완료 · 구분별 · 상담자별 — 공용 대시보드 틀(dash) */
    feed: { by: '담당자', at: '일시', body: '본문', open: 'both' },   /* 피드 보기(대표 261211 "상담 표에 피드 보기"): 쓴 사람 = 담당자 · 날짜 = 일시 · 본문 = 상담 내용 전체(표 '내용' 칸은 첫 줄 요약이라 따로 xcols '본문') */
    cal: { '날짜': '날짜', '시작': '시작', '일시': '일시', '종류': '구분', '색': '구분', view: 2, views: ['월간', '주간'], ov: { who: '담당자' } },   /* ov = 연한 겹침 보기(공용): 사람 칸 = 작성자(서버 = 쓴 사람이 담당 강사) */   /* 캘린더 보기(규칙 R9, 대표 261211 상담이 모범): 날짜 · 시각(xcols, 일시에서 나눔) · 종류(범례) = 구분 · 색 = 구분 칩 · 처음 모양 = 월간. 끝 시각이 없어 한 시간 칸 */
    tabs: [   /* 탭 4개(대표 261211 "이번주 · 캘린더 · 피드 · 현황") — 저장해도 탭은 옮기지 않음. 줄 목록은 탭마다 rows */
      { label: '이번주', view: 2, color: '⟦값:파랑-7|글자⟧', rows: () => this.cnRows().filter((r) => r.ph !== 'cx' && r.per === '이번 주'), empty: { add: true } },
      { label: '캘린더', view: 3, color: '⟦값:파랑-7|글자⟧', rows: () => this.cnRows().filter((r) => r.ph !== 'cx'), empty: { add: true } },   /* 전체 상담(취소 제외)을 달력으로 — 일정 확인 + 강사 빈 시간 보고 잡기(대표 261211) */
      { label: '피드', view: 5, color: '⟦값:파랑-7|글자⟧', rows: () => this.cnRows().filter((r) => r.ph !== 'cx'), empty: { add: true } }],   /* 최신순으로 쭉(cnRows가 일시 내림차순) · 새 글은 맨 위 카드. 현황 체크 탭은 없앰 — 이번 주·이번 달 완료 수는 대시보드 KPI로(공용 혼합 대시보드가 되면, 대표 261211) */
    noAll: true,
    check: { col: '완료', none: '기록 전', states: [{ v: '완료', sym: '✓', c: (() => { const x = this.optBy ? this.optBy('초록') : null; return x ? [x.bg, x.ink, x.dot] : ['⟦값:초록-2|글자⟧', '⟦값:초록-6|글자⟧', '⟦값:초록-5|글자⟧']; })() }], bulk: false, memo: false, when: { day: (r) => String(r.day || '').slice(0, 10) } },   /* 현황 = 체크 보기(대표 261211): 상담 기록에 내용이 있으면 자동 완료(직접 체크 없음) · 묶음 = 이번 주 / 이번 달 */
    manual: { label: '상담 매뉴얼', at: [8, 1] },
    addTip: '이 탭에서는 추가하지 않습니다', mvText: '피드 · 캘린더 탭에서 추가합니다', cardNote: '구분 색 표지',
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
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: [['학생', d.stuT ? d.stuT + (this.stuMeta && this.stuMeta(d.stuT) ? '  ·  ' + this.stuMeta(d.stuT) : '') : ''], ['일시', this.recFmt(d.at)], ['구분', d.sub], ['방식', d.how], ['담당자', d.by], ['상태', d.status]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.md ? [{ title: '상담 내용', rows: [{ k: '내용', v: this.recPlain(d.md) || '-' }] }] : []) },
    rowMenu: () => [], rowAct: () => {},
    cols: this.cnOrd([   /* 처음 보기에 상한(카드 4 · 목록 3 · 피드 3) 안에서 가장 먼저 볼 순서: 구분 · 일시 · 담당자 · 진행 · 학생 … */
      { name: '학생', type: 'text', get: (r) => r.stuT, key: 'stuT', ph: '이름을 치면 학생 목록에서 찾음', opts: () => this.cnStuList() },   // 학생 = 학생 표에서 찾아 한 명 고름(상담은 학생 한 명만, 대표 261210)
      { name: '일시', type: 'date', get: (r) => r.day, key: 'day', calKind: 'dtf', ph: '예: 2026.12.09 15:00', kind: 'datetime', pair: 'single', src: 'input', note: '결정9: 날짜+시각 단일, 소요분 제거(대표 261213)' },
      { name: '구분', type: 'sel', get: (r) => r.kd, key: 'kdv', opts: ['전화 상담', '방문 상담', '오리엔테이션', '학생 상담', '학부모 상담'], chip: (r) => this.cnK()[r.kd], optChip: (v) => this.cnK()[v] },   /* 신규문의 학생(등록 수강 없음) = 진행 단계 전화 상담 → 방문 상담 → 오리엔테이션(고름, 처음은 직전 단계 이어받기) · 그 밖에는 대상(학생 상담 · 학부모 상담) — 대표 261211 */
      { name: '대상', prop: '선택', get: (r) => r.sub, key: 'sub', opts: ['학생 상담', '학부모 상담'], chip: (r, v) => this.cnK()[v || r.sub], optChip: (v) => this.cnK()[v], ph: '학생 상담 · 학부모 상담' },   /* 누구와 하는 상담 — 입력(재원 학생의 구분을 가름) */
      { name: '방식', prop: '선택', get: (r) => r.how, key: 'how', opts: () => this.optNames('상담 방식'), chip: (r) => this.optColOf('상담 방식', r.how) || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧'], ph: '방문 · 전화 · 문자' },
      { name: '내용', type: 'text', get: (r) => r.mdC, act: (r) => this.cnRecOpen(r) },   // 비면 ＋ 내용 작성 · 있으면 첫 줄 — 두 번 누르면 이 화면 보조창 '기록' 탭(261210 대표)
      { name: '담당자', type: 'sel', get: (r) => r.by, key: 'by', opts: () => { const L = this.calStaff ? this.calStaff() : []; return L.length ? L : ['강하다']; }, ph: '직원 고르기' },   // 담당자 = 상담 맡은 직원(캘린더 강사 겹침의 강사와 같은 칸, 대표 261211 ⑥ — 저장 이름 by 그대로)
      { name: '진행', type: 'sel', get: (r) => ({ done: '완료', todo: '기록 필요', up: '예정' })[r.ph] || '', chip: (r) => (r.ph === 'done' ? this.recPal('초록') : r.ph === 'todo' ? this.recPal('빨강') || this.recPal('주황') : r.ph === 'up' ? this.recPal('파랑') : null), optChip: (v) => (v === '완료' ? this.recPal('초록') : v === '기록 필요' ? this.recPal('빨강') || this.recPal('주황') : this.recPal('파랑')), opts: ['완료', '기록 필요', '예정'], ph: '자동 계산', calNo: true }   /* 상담 진행 = 자동(내용 있으면 완료 · 지난 일시인데 비면 기록 필요 · 앞 일시면 예정) — 표 위 숫자 줄의 거르기 칸 */
    ]),
    xcols: [   /* 표에 안 보이는 칸 — 캘린더가 읽고 씀(일시 = 날짜 + 시각, 끌면 cnEdCommit이 일시로 합침) */
      { name: '본문', type: 'text', get: (r) => r.md || '', key: 'mdF' }, { name: '기간', type: 'sel', get: (r) => r.per || '', chip: (r) => (r.per === '이번 주' ? this.recPal('파랑') : r.per ? this.recPal('회색') : null) },   /* 현황 묶음 전용 — 일시에서 계산, 표·보조창·피드 줄에는 안 보임(대표 261211) */
      { name: '날짜', type: 'date', get: (r) => String(r.day || '').slice(0, 10), key: 'cD' }, { name: '시작', type: 'time', get: (r) => (String(r.day || '').match(/\d{1,2}:\d{2}/) || [''])[0], key: 'cT' },
      { name: '완료', type: 'sel', get: (r) => (r.ph === 'done' ? '완료' : '') }],
    list: { pre: '', badge: (r) => (r.ph === 'todo' ? ['기록 필요', (this.optClr('빨강') || ['⟦값:빨강-2|글자⟧'])[0]] : null) }
  }); }
  optGroup(a, x) { if (a !== '구분') return ''; return ['전화 상담', '방문 상담', '오리엔테이션'].includes(x) ? '신규' : '일반'; }   /* 구분 고르기 목록의 묶음 머리: 신규(문의 단계) / 일반(대상) — 같은 묶음이 이어진 순서(261211 대표) */
  // 상담 순서 = 옵션 › 상담 단계의 순서(사용 중인 값만, 서버 option_items consult_step · ord) — 등록일정 묶음 · 상담 잡기 '다음 단계' · 신규문의 현황 · 보조창 상담 탭이 이 함수만 봄(대표 261214). 옵션을 못 읽으면 기본 3개
  stuStepOrder() { const L = this.optNames('상담 단계'); return L.length ? L : ['전화 문의', '방문 상담', '오리엔테이션']; }
  recUndoIn() { const L = this.undoTake('__rec'); if (L) this.recSave(L); }   // 공용 undoTake(코어 06-js)
  noticeHook(t, undo) { return this.undoPut(undo, '__rec', this.cnFlush()); }   // 알림 직전 대기 저장 비우고 되돌리기에 실음(공용 notice 훅)
  // ●상담
