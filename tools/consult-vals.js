  // ── 학생 > 상담 = 공용 기록 저장(tools/rec-store.js)의 상담 줄을 표로 (db-specs "consult"의 x, gen-db가 붙임) ──
  // 대표 261208 "상담 메뉴는 같은 줄의 표 보기". 한 줄 = 기록 한 줄(kind 상담). 제목 = 학생 이름 + 일시, 상태 = 저장된 상태 + 계산한 '후속 필요'(recSt).
  // 고치기·복제·삭제·추가는 이 화면 판(lx)에 잠깐 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐(되돌리기에 바꾸기 전 줄 목록을 실음).
  // 날짜 칸은 날짜만 — 시각은 원래 기록의 것을 그대로 둠. 본문은 학생 보조창 기록 탭에서 씀. 상태 '후속 필요'를 고르면 저장은 '예정'(후속 필요는 계산).
  AX() { return { ro: {}, help: Object.assign({ '날짜': '상담 날짜입니다. 시각은 학생 보조창 기록 탭에서 바꿉니다.', '상태': '예정 · 완료 · 취소는 직접 정합니다. 예정인데 날짜가 지났고 본문이 비어 있으면 후속 필요로 저절로 바뀝니다.' }, this.SP().help || {}),
    stWhy: '', opts: { '방식': ['방문', '전화', '문자'], '대상': ['어머니', '아버지', '기타'], '종류': ['학생', '학부모'], '상담자': ['강하다', '양가윤', '문하린'] }, newOk: {} }; }
  stuData0() {
    this.recUndoIn(); const used = {};
    return this.recL().filter((x) => this.recIsC(x)).sort((a, b) => b.at.localeCompare(a.at)).map((x) => { let nm = (x.stu.join(', ') + ' ' + this.recShort(x.at)).trim(); while (used[nm]) nm += ' ·'; used[nm] = 1;
      return { k0: x.id, name: nm, status: this.recSt(x), school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0,
        f: { '학생': x.stu.join(', '), '날짜': x.at.slice(0, 10), '방식': x.how || '', '상담자': x.by || '', '대상': x.who || '', '종류': x.sub === '학생 상담' ? '학생' : '학부모' } }; });
  }
  recUndoIn() { const X = this.state.lx; if (!X || !X.__rec) return; const L = X.__rec, lx = Object.assign({}, X); delete lx.__rec; this.state.lx = lx; this.recSave(L); }
  // 이 화면 판에 얹힌 고치기·복제·삭제·추가를 공용 저장으로 옮김 → 바꾸기 전 줄 목록을 돌려줌(바뀐 게 없으면 null)
  recFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.bx || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.recL(), byId = {}, seen = {}, dupN = {}; L0.forEach((x) => { byId[x.id] = x; }); (X.dup || []).forEach((d) => { dupN[d.name] = 1; });
    const today = this.recToday(), rows = this.stuData().filter((r) => !(dupN[r.name] && r.k0 === r.name));
    const out = rows.map((r) => { const f = r.f || {}; let x = byId[r.k0]; const fresh = !x || seen[r.k0] || dupN[r.name]; seen[r.k0] = 1;
      const stu = String(f['학생'] || '').split(/[,·]\s*/).map((t) => t.trim()).filter(Boolean), date = f['날짜'] || (x ? x.at.slice(0, 10) : today);
      const y = Object.assign(fresh ? { id: this.recNewId(), kind: '상담', sub: '학부모 상담', md: '', by: '강하다', at: date + 'T09:00' } : Object.assign({}, x), {});
      if (!fresh && x.at.slice(0, 10) !== date) y.at = date + x.at.slice(10);
      y.stu = stu.length ? stu : (x ? x.stu : []); if (f['종류']) y.sub = /^학생/.test(f['종류']) ? '학생 상담' : '학부모 상담'; y.how = f['방식'] || ''; y.who = y.sub === '학부모 상담' ? (f['대상'] || '') : ''; y.by = f['상담자'] || y.by; y.st = r.status === '취소' ? '취소' : r.status === '완료' ? '완료' : '예정';
      return y; });
    this.recSave(L0.filter((x) => !this.recIsC(x)).concat(out)); this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], bx: [], del: {} }) }); return L0;
  }
  notice(t, undo, ms) {
    const L0 = this.recFlush(); if (L0 && undo) undo = Object.assign({}, undo, { __rec: L0 });
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
