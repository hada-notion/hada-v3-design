  // 수료보고서 발송: 확인 대기에서 보냄(수료 대상 · 작성 중은 비활성 이유), 보내면 단계 = 발송됨. 확인 대기가 둘 이상이면 보조창에 `확인 대기 n건 모두 보내기`(일괄, 상한 50 · 건별 진행 · 실패만 다시)
  SPEC() { if (this._spX) return this._spX; return (this._spX = this.rpSendWrap(this.SPEC0(), (r) => this.rpCertSend(r), (r) => this.rpCertBulk(r))); }
  rpCertBody(r) { const P = this.PS(), stu = r[this.rpK(P.tn)] || r.name, g = (n) => r[this.rpK(n)] || '';
    return stu + ' 학부모님께\n' + g('클래스') + ' 수료보고서입니다.\n수강 기간 ' + g('수강 기간') + ' · 출석률 ' + g('출석률') + '% · 평균 성적 ' + g('평균 성적') + '점\n\n' + g('내용'); }
  rpCertSend(r) { const P = this.PS(), stu = r[this.rpK(P.tn)] || r.name; if (!stu) return null;
    return { kind: '수료보고서 안내', source: '수료:' + this.rowKey(r), to: [{ name: stu + ' 학부모', tel: this.rpTel(stu) }], body: this.rpCertBody(r), enabled: this.rpNotifOn('수료보고서 안내'),
      off: r.status === '수료 대상' || r.status === '작성 중' ? '확인 대기로 옮긴 뒤 보낼 수 있어요' : '', onSent: () => this.rpSet(r, {}, '발송됨') }; }
  rpCertBulk(r) { if (r.status !== '확인 대기') return []; const P = this.PS(), L = this.rows().filter((x) => x && !x.draft && x.status === '확인 대기'); if (L.length < 2) return [];
    const to = L.map((x) => { const stu = x[this.rpK(P.tn)] || x.name; return { name: stu + ' 학부모', tel: this.rpTel(stu), body: this.rpCertBody(x), source: '수료:' + this.rowKey(x), row: x }; });
    return [Object.assign(this.asSendBtn({ kind: '수료보고서 안내', to, enabled: this.rpNotifOn('수료보고서 안내'), label: '확인 대기 ' + L.length + '건 모두 보내기', onSent: (res) => this.rpSetMany((res.sent || []).map((x) => x.row), '발송됨') }), { id: 'sendAll', tone: 'plain' })]; }
