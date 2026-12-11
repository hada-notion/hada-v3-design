  // 가정통신문 발송: 대상(전체 · 클래스)의 수강 학생에게. 작성 중이면 '공개하고 보내기' — 보내면 공개 · 공개일 = 오늘. 수강 학생은 등록(hada-v3-enr)에서 읽음
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.period = { col: '달', unit: 'month', label: '통신문 달' }; return (this._spX = this.rpSendWrap(s, (r) => this.rpLetterSend(r))); }
  rpLetterStus(who) { let L = []; try { L = (JSON.parse(localStorage.getItem('hada-v3-enr') || 'null') || {}).lx.bx || []; } catch (e) { L = []; }
    const seen = {}; return L.filter((x) => x.f && !x.f['종료일'] && (who === '전체' || x.f['클래스'] === who)).map((x) => x.f['학생']).filter((n) => n && !seen[n] && (seen[n] = 1)); }
  rpLetterSend(r) { const who = r[this.rpK('대상')] || '전체', names = this.rpLetterStus(who), pub = r.status === '공개';
    return { kind: '가정통신문 안내', source: '통신문:' + this.rowKey(r), to: names.map((n) => ({ name: n + ' 학부모', tel: this.rpTel(n) })), body: (r.name || '') + '\n\n' + (r[this.rpK('내용')] || ''), enabled: this.rpNotifOn('가정통신문 안내'), label: pub ? '' : '공개하고 알림톡 보내기',
      onSent: (res) => { if (res && res.sent && !res.sent.length) return; this.rpSet(r, { [this.rpK('공개일')]: this.rpToday() }, '공개'); } }; }
