  // ── 휴가 결재 판정 공용 길(대표 작업 261213 "같은 이름 = 같은 계산") ── 메뉴 폴더 밖 공용 lib: 휴가 화면(결재 대기 숫자 · 목록) · 홈 › 관 현황 '결재 대기'가 같이 부름(따로 세지 않음)
  // 결재 대기 = 상태가 '신청'인 휴가 신청(서버 leave_requests.status = 신청). 승인 · 반려 · 취소는 뺌
  leavePending(st) { return String(st || '') === '신청'; }
  // 휴가 화면 저장(hada-v3-screen-leavestd, 예시 포함 · 서버 연결 때 = leave_requests)의 줄 — 화면 밖에서 읽을 때. 상태 = 이동(mv) → 고침(ed.status) → 원래 순(휴가 화면 plData와 같은 순서)
  leaveAll() { let X = {}; try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-screen-leavestd')) || 'null'); X = (o && o.s && o.s.lx) || {}; } catch (e) { X = {}; }
    const ED = X.ed || {}, MV = X.mv || {}, del = X.del || {};
    return (X.add || []).filter((a) => a && !a.draft && !del[a.nid] && !del[a.name]).map((a) => { const k = a.nid || a.k0 || '', q = Object.assign({}, a, ED[k] || {}); if (MV[k]) q.status = MV[k]; return q; }); }
  // 결재 대기 건수 — 휴가 화면 안이면 지금 화면 줄(plData), 밖이면 저장(leaveAll). 운영 쪽 결재가 생기면 여기에 더함(같은 이름 하나)
  approvalPendingCount(br) { if (br && this.stuBrMain && String(br).trim() !== this.stuBrMain().name && (this.stuBrMain().of[String(br).trim()] || String(br).trim()) !== this.stuBrMain().name) return 0;   /* 휴가 신청 · 직원에 관 칸이 없어(서버 연결 때 관 칸으로) br 주면 첫 운영 관에만 셈 — 홈 관 현황이 하던 규칙을 이 한 곳으로 */
    const R = this.PS && this.PS().id === 'leave' && this.plData ? this.plData() : this.leaveAll(); return R.filter((x) => x && !x.draft && this.leavePending(x.status)).length; }
