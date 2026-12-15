  // 수료보고서 발송(서버 판 83: 단계는 전송 전 · 오류 · 발송 완료뿐 — 화면 이름은 발송 전 · 오류 · 발송됨, 수료일 있는 진도마다 바로 발송): 보내면 단계 = 발송됨. 발송 전이 둘 이상이면 보조창에 `발송 전 n건 모두 보내기`(일괄, 서버 한 번 100건까지 · 건별 진행 · 실패만 다시)
  SPEC() { if (this._spX) return this._spX; const s = this.rpSendWrap(this.SPEC0(), (r) => this.rpCertSend(r), (r) => this.rpCertBulk(r)); s.condChips = [{ id: 'nonote', label: '한마디 없음', test: (r) => !r[this.rpK('내용')] }, { id: 'tosend', label: '보낼 것', test: (r) => r.status === '발송 전' }]; s.bulk = [this.rpBulk('알림톡 발송', (r) => r.status === '발송 전', (r) => this.rpCertSend(r), (L) => this.rpSetMany(L, '발송됨'), ['교재 수료 보고서', '프로그램 수료 보고서'])]; return (this._spX = s); }
  rpCertBody(r) { const P = this.PS(), stu = r[this.rpK(P.tn)] || r.name, g = (n) => r[this.rpK(n)] || '';
    return stu + ' 학부모님께\n' + g('클래스') + ' 수료보고서입니다.\n수강 기간 ' + g('수강 기간') + ' · 출석률 ' + g('출석률') + '% · 평균 성적 ' + g('평균 성적') + '점\n\n' + g('내용'); }
  // 입력 격자(공용 표 P3, 261212): 내용(한마디)을 표 칸에서 바로 고침(보낸 줄은 고치지 않음)
  plInputCols() { return { '내용': { set: (r, v) => { if (r.status === '발송됨') throw new Error('보낸 보고서는 고칠 수 없습니다'); this.rpSet(r, { [this.rpK('내용')]: v }); return (r[this.rpK(this.PS().tn)] || r.name || '') + ' 한마디 저장했습니다'; } } }; }
  rpCertSend(r) { const P = this.PS(), stu = r[this.rpK(P.tn)] || r.name; if (!stu) return null;
    return { kind: '수료보고서 안내', source: '수료:' + this.rowKey(r), to: [{ name: stu + ' 학부모', tel: this.rpTel(stu), warn: r[this.rpK('내용')] ? '' : '한마디 없음' }], body: this.rpCertBody(r), enabled: this.rpNotifOn(['교재 수료 보고서', '프로그램 수료 보고서']), max: 100,
      off: '', onSent: () => this.rpSet(r, {}, '발송됨') }; }
  rpCertBulk(r) { if (r.status !== '발송 전' || !this.sendRoleOk()) return [];   /* 보낼 역할(원장 · 실장)이 아니면 단추 숨김(6-05) */ const P = this.PS(), L = this.rows().filter((x) => x && !x.draft && x.status === '발송 전'); if (L.length < 2) return [];
    const to = L.map((x) => { const stu = x[this.rpK(P.tn)] || x.name; return { name: stu + ' 학부모', tel: this.rpTel(stu), body: this.rpCertBody(x), source: '수료:' + this.rowKey(x), row: x, warn: x[this.rpK('내용')] ? '' : '한마디 없음' }; });
    return [Object.assign(this.asSendBtn({ kind: '수료보고서 안내', to, max: 100, enabled: this.rpNotifOn(['교재 수료 보고서', '프로그램 수료 보고서']), label: '발송 전 ' + L.length + '건 모두 발송', onSent: (res) => this.rpSetMany((res.sent || []).map((x) => x.row), '발송됨') }), { id: 'sendAll', tone: 'plain' })]; }
