  // ○읽기묶음
  // ── 읽기 전용 선언(readOnly) · 탭 줄 묶음(tabs[].groupBy) 부품 (2-1-60, 대표 261213 "부품 작업 쭉") — 메뉴가 손으로 쓰던 noAdd · noEdit · addGo · groupRows 를 선언 하나로 ──
  //   ⑩ 명세 맨 위 readOnly: { why, go?: { menu: [묶음 이름, 메뉴 이름], label }, only?: '전부' | 'add' } — 화면 전체가 읽기 전용(only 'add'면 추가만 막음). 이유 글(why)은 [+ 추가] 자리 · 막힌 칸 · 삭제 막힘에 그대로 나오고,
  //      go가 있으면 [+ 추가] 자리가 '어디서 고치나' 단추(label →)가 됨. 칸 하나만이면 cols[].readOnly: { why } (칸 입력 · 붙여넣기 · 채우기 · 일괄 편집이 이 이유 글로 막음).
  //      perm · noAdd · noEdit 를 이미 쓴 화면은 그것이 이김(명세에 readOnly만 더해도 옛 동작 그대로).
  //   ⑰ 탭 tabs[].groupBy: '줄 키' | (줄) => 묶음 열쇠 | { by, make?, t?, line?, count? } — 그 탭의 줄을 열쇠로 묶어 한 줄로 보이는 읽기 보기(묶음 줄은 ro, 보조창에 묶인 원래 줄이 접혀 나옴 = 코어 groupRows).
  //      make 없으면 묶음 첫 줄을 그대로 쓰고, count: '줄 키'를 주면 그 칸에 묶인 줄 수를 넣음. 상태(status) 탭이면 상태로 거른 뒤 묶음.
  //   메서드: roSpec(P) · roOnlyAdd(R) · roColNo(c) · rgGroup(줄들, 선언). 기대는 것 = 코어 groupRows · permOf · edXOf · tabRows(훅 한 줄씩).
  //      막는 범위 only(C-P54 나눔, 261214): 없음 | '전부' = 추가 · 수정 · 삭제 다 막음(옛 동작) · 'add' | '추가' = [+ 추가]만 막음(옛 noAdd 자리 — 줄 고치기 · 삭제는 그대로, 등록 학생 · 학생현황처럼 고칠 수 있는 화면).
  roOnlyAdd(R) { return !!R && typeof R === 'object' && (R.only === 'add' || R.only === '추가'); }
  roSpec(P) { const R = P && P.readOnly; if (!R) return P; const why = typeof R === 'string' ? R : (R.why || '읽기 전용'), go = R.go || null, A = {};
    if (R && typeof R === 'object' && R.only != null && !this.roOnlyAdd(R) && R.only !== '전부') throw new Error('readOnly.only: ' + R.only + ' (전부 · 추가만 — add | 추가)');
    if (!this.roOnlyAdd(R) && P.noEdit == null && !(P.perm && (P.perm.edit || P.perm.trash))) A.noEdit = why;
    if (P.noAdd == null && !(P.perm && P.perm.make)) { A.noAdd = why; if (go && P.addGo == null) A.addGo = go; }
    return Object.keys(A).length ? Object.assign({}, P, A) : P; }
  roColNo(c) { const R = c && c.readOnly; return R ? (typeof R === 'string' ? R : (R.why || '읽기 전용')) : null; }
  rgGroup(L, G) { if (!G) return L; const D = typeof G === 'string' || typeof G === 'function' ? { by: G } : G, by = typeof D.by === 'function' ? D.by : (r) => r[D.by];
    return this.groupRows(L, { by: by, t: D.t, line: D.line, make: (rs, k) => { const m = typeof D.make === 'function' ? D.make(rs, k) : Object.assign({}, rs[0]); if (D.count) m[D.count] = rs.length; return m; } }); }
  // ●읽기묶음
