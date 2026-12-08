  // ── 재무 > 수강료: 등록 금액을 먼저 읽음 (db-specs "fee"의 x, gen-db가 붙임) ──
  // 대표 261208 등록-어긋남-안 3번 1안: 학생 > 등록의 수강료(월)를 "이 학생만"으로 적으면(브라우저 저장 hada-v3-enr lx f.fee — 서버 enrollments.fee, v3 docs 5-2) 청구 전 · 미납 줄의 금액이 그 값.
  // 비어 있으면 클래스 수강료(예시 줄 값) 그대로. 완납 줄은 이미 받은 돈이라 바꾸지 않음. 청구액 = 금액 − 할인. 옛 임시 이름 f['금액']도 읽음
  enrAmt(stu, cls) {
    let X = {}; try { X = (JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-enr')) || '{}') || {}).lx || {}; } catch (e) { X = {}; }
    const ED = X.ed || {}, has = (f) => f && ('fee' in f || '금액' in f), get = (f) => String(('fee' in f ? f.fee : f['금액']) || '').replace(/[^0-9]/g, ''); let v = '';
    const e0 = ED[stu + ' · ' + cls]; if (has(e0 && e0.f)) v = get(e0.f);
    (X.bx || []).forEach((a) => { const f = a.f || {}; if (f['학생'] !== stu || f['클래스'] !== cls) return; const e = ED[a.name]; v = has(e && e.f) ? get(e.f) : (has(f) ? get(f) || v : v); });
    return v ? Number(v).toLocaleString('ko-KR') : '';
  }
  stuData0() {
    const S = this.SP(), n = (t) => Number(String(t || '').replace(/[^0-9]/g, '')) || 0, fmt = (x) => Number(x).toLocaleString('ko-KR');
    return S.rows.map((r) => { const f = Object.fromEntries(S.cols.map((c, j) => [c, r[j + 2]]));
      if (r[1] !== '완납') { const a = this.enrAmt(f['학생'], f['클래스']); if (a) { f['금액'] = a; f['청구액'] = fmt(Math.max(0, n(a) - n(f['할인']))); } }
      return { name: r[0], status: r[1], school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f }; });
  }
