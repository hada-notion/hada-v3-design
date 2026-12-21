  // ── 홈 › 관 현황 덧붙임(대표 261211 "관 전체로 고르면 종합 현황만") ──
  //   맨 위 = 관 전체 합계 숫자 6개, 아래 = 관마다 한 줄(관 이름 + 핵심 숫자). 줄을 누르면 보조창: 숫자마다 '그 관으로 전환 + 해당 화면' 이동. 관 추가(+) · 휴관(운영 중/휴관 탭) · 순서는 이 화면에서 받음(설정 › 학원정보는 지금 고른 관 한 곳의 입력 폼).
  //   관 전환 + 이동 = window.hadaBranch.go(관 번호, 큰메뉴, 메뉴)(기본틀). 없으면 이동만 함.
  // 관 사진 공용 키 'hada-v3-branch-photo' = { 관 이름: dataURL }(설정 학원정보 · 대문이 읽고 씀, 설정 세션 안내). 관 이름(= 약칭 없으면 이름)을 바꾸면 사진 항목도 새 이름으로 옮기고, 관이 없어지면 항목도 지움 — 이전 이름은 줄 열쇠(nid)별로 기억('hada-v3-branch-seen').
  brSync() { try { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const cur = {}, all = this.calLxRows('brhomestd') || []; if (!all.length) return;   /* 탭 · 불러오기 도중 일부 줄만 넘어오는 때를 피해 저장된 전체 줄을 읽음(비었으면 건너뜀) */
    all.forEach((r) => { if (r && !r.draft && r.name && r.nid) cur[r.nid] = String(r[K['약칭']] || r.name); });
    const seen = JSON.parse(localStorage.getItem('hada-v3-branch-seen') || 'null'), P = JSON.parse(localStorage.getItem('hada-v3-branch-photo') || '{}') || {};
    if (seen) { let ch = false; Object.keys(seen).forEach((id) => { const o = seen[id], n = cur[id]; if (n === o) return; if (n == null) { if (P[o] !== undefined) { delete P[o]; ch = true; } } else if (P[o] !== undefined && P[n] === undefined) { P[n] = P[o]; delete P[o]; ch = true; } });
      if (ch) localStorage.setItem('hada-v3-branch-photo', JSON.stringify(P)); }
    localStorage.setItem('hada-v3-branch-seen', JSON.stringify(cur)); } catch (e) { /* 저장 못 하면 사진은 그대로 */ } }
  // 관별 숫자(대표 작업 261213 "같은 이름 = 같은 계산", 고정 예시 숫자 없앰): 숫자마다 메뉴 화면과 같은 공용 판정 함수를 부름 — 게시판 · 저장 숫자 없음.
  //   BR_FN = 지금 공용 함수가 있는 숫자만. 없는 숫자는 '—'(그 메뉴 세션이 계산을 공용 lib로 꺼내면 여기에 한 줄 더함).
  //   기록에 관 칸이 없으면 첫 운영 관 몫(2관 0 = 셀 기록이 없음). 서버 연결 때는 서버의 관 칸으로 셈.
  //   등록 학생 · 문의 = 공용 stuNamesBy('등록', { br }) · inquiryCount({ br }) — 빈 관 칸 = 첫 운영 관 몫 · 관 이름 = 약칭 규칙은 공용 안(학생 e91ee055f). 여기서 거르지 않음.
  //   미납 = 재무 함수 billUnpaidCount(관) — 청구의 클래스가 속한 관. 결재 대기 = approvalPendingCount(관) — 휴가에 관 칸이 없어 첫 운영 관 몫(함수 안).
  BR_FN() { return { '등록 학생': (r) => this.stuNamesBy('등록', { br: r.name }).length, '오늘 수업': (r) => this.todayLessonCount(r.name), '출결 이상': (r) => this.attIssueCount(r.name), '미납': (r) => this.billUnpaidCount(r.name), '문의': (r) => this.inquiryCount({ br: r.name }), '결재 대기': (r) => this.approvalPendingCount(r.name) }; }   /* 결재 대기 = leave-lib(휴가 신청에 관 칸이 없어 첫 관에만) */   /* 오늘 수업 · 출결 이상 = 공용 lesson-count.js(수업 화면과 같은 함수) — 관 = 그 클래스의 관(서버 classes.branch_id), 클래스에 관 값이 없으면 첫 운영 관 */
  brFirst() { return this.stuBrMain().k; }   /* 첫 운영 관 = 공용 정의 한 곳(val-lib stuBrMain, 261213 다른 눈) */
  brVal(r, m) { const F = this.BR_FN()[m]; if (!F) return '—'; return r ? F(r, (r.nid || r.name) === this.brFirst()) : 0; }
  brRows(data) { this.brSync(); const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const f = (r) => { const o = { '관': r.name, '약칭': r[K['약칭']], '상태': r.status || '운영 중' }; ['오늘 수업', '등록 학생', '출결 이상', '미납', '결재 대기', '문의'].forEach((m) => { o[m] = this.brVal(r, m); }); return o; };
    return (data || []).filter((r) => r && !r.draft && r.name).map((r, i) => Object.assign({}, r, { f: f(r), i })); }
  brGo(i, rail, menu, open, nm, arg) { try { if (open) sessionStorage.setItem('hada-v3-lesson-open', 'today'); } catch (e) { } if (window.hadaBranch && window.hadaBranch.go && nm) window.hadaBranch.go(i, nm[0], nm[1], arg); else this.menuGo([rail, menu]); }   /* hadaBranch.go(관 번호, '큰 메뉴', '메뉴') — 기본틀이 관 전환 + 주소 이동 */
  brDash() {
    const FN = this.BR_FN(), M = ['등록 학생', '오늘 수업', '출결 이상', '미납', '결재 대기', '문의'], LB = { '출결 이상': '출결 확인 필요', '문의': '신규문의' }, lb = (m) => LB[m] || m, U ={ '오늘 수업': '회', '등록 학생': '명', '출결 이상': '건', '미납': '건', '결재 대기': '건', '문의': '건' };
    const src = { br: { t: '관', unit: '곳', tbl: true, rows: (data) => this.brRows(data), cols: [{ n: '관', k: 'text', get: (o) => o.f['관'] }, { n: '상태', k: 'opt', get: (o) => o.f['상태'] }].concat(M.map((m) => ({ n: m, k: FN[m] ? 'num' : 'text', get: (o) => o.f[m] }))),
      line: { t: '{관}', s: '등록 학생 {등록 학생} · 오늘 수업 {오늘 수업} · 출결 확인 필요 {출결 이상} · 미납 {미납} · 결재 대기 {결재 대기} · 신규문의 {문의}', b: '{상태}', dot: '⟦값:초록-6|글자⟧', bBg: '⟦값:회색-2|글자⟧', bInk: '⟦값:회색-8|글자⟧', rules: [{ when: { 상태: '휴관' }, set: { dot: this.dotPal()['회색'], t: '{관} (휴관)', bBg: '⟦값:회색-2|글자⟧', bInk: '⟦값:회색-5|글자⟧' } }] } } };
    const sum = (m) => ({ src: 'br', agg: 'sum', col: m, where: { 상태: '운영 중' } });   /* 휴관 관은 합계에서 뺌 */
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 12 }, months: 6, groups: [], tabL: '한눈에', first: true, unit: '곳', src,
      kpi: M.filter((m) => FN[m]).map((m) => ({ t: lb(m), u: U[m], now: sum(m), sub: '모든 관 합계', ink: undefined })),   /* 상태 색 = '챙길 것'(0 아닌 출결 · 미납 · 결재)만 — 겨루기 없음(순위 · 정렬 · 좋음/나쁨 색 없음) */
      cards: [Object.assign({ id: 'b1', type: 'list', grp: 0, span: 4, t: '관별 현황', sub: '{n}곳 · 줄을 누르면 그 관의 화면으로 이동합니다', max: 12, none: '등록된 관이 없습니다', src: 'br' },
        { cols: [{ h: '관', w: 160, col: '관' }].concat(M.map((m) => ({ h: lb(m), w: 96, col: m }))) })   /* 목록 ↔ 표 전환(공용 목록 카드). 관 5개부터 표를 처음 보기로(기획서 1-4)는 목록 카드에 '처음 보기' 값이 생기면 — 보기 몫 */
        ] }; }
  brBlocks(r, c) { const K = {}; this.PS().cols.forEach((x) => { K[x.name] = x.key; }); const all = this.brRows(this.rows ? this.rows() : []), h = all.find((x) => this.rowKey(x) === this.rowKey(r)), bi = h ? h.i : 0;
    const go = (m, rail, menu, open, nm, arg) => ({ k: m, v: this.brVal(r, m) + ' ›', go: () => this.brGo(bi, rail, menu, open, nm, arg) });
    return { secs: this.asSecs([{ title: (r.name || '관') + ' 으로 이동', rows: [go('오늘 수업', 7, 0, 1, ['수업', '수업일정']), go('등록 학생', 3, 2, 0, ['학생', '학생 목록'], 'stab=3'), go('출결 이상', 7, 1, 0, ['수업', '출결']), go('미납', 9, 1, 0, ['재무', '청구서'], 'sc=' + encodeURIComponent('미납')), go('결재 대기', 10, 1, 0, ['직원', '휴가'], 'sc=' + encodeURIComponent('신청')), go('문의', 3, 1, 0, ['학생', '학생 목록'], 'stab=0')] }, { title: '관 설정', rows: [{ k: '학원정보', v: '이 관의 학원정보 입력 ›', go: () => this.brGo(bi, 12, 0, 0, ['설정', '학원정보']) }, { k: '운영 상태', v: String(r.status || '운영 중') + ' (탭 · 상태 칸에서 휴관 · 재개)' }] }], c, 0) }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.chartTab = '한눈에'; s.chartFirst = true; s.noAll = true; s.dash = this.brDash(); s.cols = s.cols.map((c) => (['오늘 수업', '등록 학생', '출결 이상', '미납', '결재 대기', '문의'].includes(c.name) ? Object.assign({}, c, { get: (r) => this.brVal(r, c.name) }) : c));   /* 표 칸도 같은 계산(저장 숫자 안 읽음) */ s.aside = Object.assign({}, s.aside, { blocks: (r, c) => this.brBlocks(r, c) }); return (this._spX = s); }
