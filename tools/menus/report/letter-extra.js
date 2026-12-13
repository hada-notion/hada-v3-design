  // 가정통신문 발송: 대상(전체 · 클래스)의 수강 학생에게. 작성 중이면 '공개하고 보내기' — 보내면 공개 · 공개일 = 오늘. 수강 학생은 등록(hada-v3-enr)에서 읽음
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.period = { col: '달', unit: 'month', label: '통신문 달' };
    s.sections = [{ kind: 'group', id: 'plan', t: '이 달 학습계획', groups: () => this.rpLetterPlan(), none: '이 달에 추가된 학습계획이 없습니다' }];   /* 구역 보기(기본틀 963a42df2): 달 문서의 ③ 읽기 구역 — 학습계획 메뉴 줄을 읽기만 함(고치지 않음) */ return (this._spX = this.rpSendWrap(s, (r) => this.rpLetterSend(r), (r) => this.rpLetterPub(r))); }
  // 그 달(기간 머리가 고른 달)의 학습계획 주차를 반별로 묶어 보여 줌 — 학습계획 저장 줄(planstd)을 칸 이름(클래스 · 주차 · 기간 · 달)으로 읽음 — 이름표 card-lib SCRC 'planstd'
  rpLetterPlan() { let mk = ''; try { mk = this.pmKeyD(this.pmS2D(this.pmAnchor()), 'month').replace('-', '.'); } catch (e) { mk = ''; } const g = {}, ord = [];
    const v = (x, n) => this.calCol('planstd', x, n) || '';   /* 칸 이름으로 읽음(card-lib SCRC) — 고친 값(ed)·지운 줄(del)은 calLxRows가 반영(scrRows는 저장 원본만이라 안 씀) */
    ((this.calLxRows && this.calLxRows('planstd')) || []).filter((x) => x && String(v(x, '달')) === mk).forEach((x) => { const k = v(x, '클래스') || '(반 없음)'; if (!g[k]) { g[k] = []; ord.push(k); } g[k].push({ t: v(x, '주차') + ' · ' + (x.name || ''), s: v(x, '기간') + (x.status === '공개' ? '' : ' · 작성 중') }); });
    return ord.map((k) => ({ name: k, rows: g[k] })); }
  rpLetterStus(who) { let L = []; try { L = (JSON.parse(localStorage.getItem('hada-v3-enr') || 'null') || {}).lx.bx || []; } catch (e) { L = []; }
    const seen = {}; return L.filter((x) => x.f && !x.f['퇴원일'] && (who === '전체' || x.f['클래스'] === who)).map((x) => x.f['학생']).filter((n) => n && !seen[n] && (seen[n] = 1)); }
  rpLetterSend(r) { const who = r[this.rpK('대상')] || '전체', names = this.rpLetterStus(who), pub = r.status === '공개';
    return { kind: '가정통신문 안내', source: '통신문:' + this.rowKey(r), to: names.map((n) => ({ name: n + ' 학부모', tel: this.rpTel(n) })), body: (r.name || '') + '\n\n' + (r[this.rpK('내용')] || ''), enabled: this.rpNotifOn('월간 일정 안내'), label: '알림톡 발송', max: 100 }; }
  // 공개와 발송은 따로(대표 261212): 「공개」는 학부모 화면에 보이게만(알림톡 없음), 「알림톡 발송」는 담당자가 확인 창에서 보내야만 나감. 상태가 바뀌어도 메시지는 자동으로 나가지 않음
  rpLetterPub(r) { if (r.status === '공개') return [];
    return [{ id: 'pub', t: '학부모 화면에 공개', tone: 'plain', confirm: { title: '학부모 화면에 공개', bodyT: '공개하는 글', body: (r.name || '') + '\n\n' + (r[this.rpK('내용')] || ''), lnT: '이 일이 일으키는 것', lines: [{ t: '학부모 화면 가정통신문 탭에 표시됩니다', dot: '⟦값:강조-중간|글자⟧' }, { t: '알림톡은 발송하지 않습니다 — 발송하려면 「알림톡 발송」을 따로 누르세요', dot: this.optBy('주황').dot }], okT: '공개', ok: () => { this.rpSet(r, { [this.rpK('공개일')]: this.rpToday() }, '공개'); return { ok: 1, fail: [] }; } } }]; }
