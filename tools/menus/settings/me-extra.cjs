// 설정 화면 공용 덧붙임 — 로그인한 나의 권한 판단 한 곳(권한 · 휴지통이 같이 씀, 대표 작업 다른 눈 261213 "pmBoss · trBoss를 myAccess를 읽는 함수 하나로").
//   원본 = 서버 op myAccess(판 63) { admin, branches:[{branch, role, roles}], actions:{관 id:[행동 키]} | null(legacy) } — 창 하나에 한 번 읽음(window.__meAP).
//   meCan(키) = 서버 canAct와 같은 규칙: 관리자 · 한 관이라도 actions에 그 키 · legacy(actions null)는 직책 원장.
//   meBoss() = 초대처럼 직책 기준: 관리자 · 어느 관이든 원장. myAccess 답 전에는 hadaMe(role · admin · roles)로.
//   meGrant() = 초대로 줄 수 있는 관 · 역할 { 관 id: [역할…] } = 서버 myAccess.grant(판 69, academy.my_grant = invite_staff와 같은 계산 — 관리자 = 모든 관에 원장 · 실장 · 강사 · 조교, 원장 = 그 관에 실장 · 강사 · 조교, 그 밖 {}).
//     답 전 · 못 읽음 · grant 없음 = {}(초대 메뉴 숨김). 화면은 따로 계산하지 않는다. 초대 메뉴를 열지 = perm-extra.cjs pmInv(grant가 비지 않음).
//   시제품(서버 없음)은 모두 됨(초대 = 시제품 관마다 실장 · 강사 · 조교).
module.exports = () => `  // ── 설정 공용: 나의 권한(tools/menus/settings/me-extra.cjs) ──
  meSrv() { try { return typeof parent !== 'undefined' && parent !== window && parent.hadaSrv && parent.hadaMe ? { srv: parent.hadaSrv, me: parent.hadaMe } : null; } catch (e) { return null; } }
  meAcc() { const S = this.meSrv(), W = window; if (!S) return null; if (W.__meA !== undefined) return W.__meA;
    if (!W.__meAP) W.__meAP = Promise.resolve().then(() => S.srv.call({ op: 'myAccess' })).then((r) => (r && r.ok ? r : null), () => null).then((a) => { W.__meA = a; return a; });
    if (!this._meW) { this._meW = 1; W.__meAP.then(() => this.setState({ meV: (this.state.meV || 0) + 1 })); }
    return null; }
  meIsBoss(roleOf) { return roleOf === '원장' || (Array.isArray(roleOf) && roleOf.includes('원장')); }
  meBoss() { const S = this.meSrv(); if (!S) return true; const A = this.meAcc();
    if (A) return !!A.admin || (A.branches || []).some((b) => this.meIsBoss(b.roles) || this.meIsBoss(b.role));
    const m = S.me; return !!m.admin || m.role === '원장' || (m.roles || []).some((x) => x && x.role === '원장'); }
  meCan(key) { const S = this.meSrv(); if (!S) return true; const A = this.meAcc(); if (!A) return key === 'purge' ? this.meBoss() : false;
    if (A.admin) return true; if (A.actions && typeof A.actions === 'object') return Object.values(A.actions).some((l) => Array.isArray(l) && l.includes(key));
    return key === 'purge' && this.meBoss(); }   /* legacy: 영구 삭제 = 직책 원장(서버 design access.purge) */
  meScope(key, own) { const S = this.meSrv(); const L = ['모두', '자기 것만', '없음'];   /* 세 값 권한(강사 성과 보기 등) 한 곳: 서버 = 행동 키 key(모두) · own(자기 것만, 없으면 key + '_own') / 시제품 = 원장 모두 · 그 밖 설정 › 권한 표 'key|강사'(기본 없음) */
    if (S) return this.meCan(key) ? '모두' : this.meCan(own || key + '_own') ? '자기 것만' : '없음';
    let r = '원장', v = ''; try { r = window.hadaRole ? window.hadaRole.role() : '원장'; if (r !== '원장') v = (() => { const m = JSON.parse(localStorage.getItem('hada-v3-perm') || '{}') || {}; return m[key + '|강사'] !== undefined ? m[key + '|강사'] : m[key.replace(/_view$/, '.view') + '|강사']; })();   /* 옛 키(teacher_stats.view|강사)도 읽음 */ } catch (e) { /* 기본 */ }
    return r === '원장' ? '모두' : L.includes(v) ? v : '없음'; }
  meGrant(proto) { const S = this.meSrv(); if (!S) { const o = {}; (proto || []).forEach((id) => { o[id] = ['실장', '강사', '조교']; }); return o; }
    const A = this.meAcc(), G = A && A.grant && typeof A.grant === 'object' ? A.grant : {}, o = {};
    Object.keys(G).forEach((id) => { const l = Array.isArray(G[id]) ? G[id].filter(Boolean) : []; if (l.length) o[id] = l.slice(); }); return o; }   /* 원본 = 서버 myAccess.grant(판 69) 그대로 */
`;
