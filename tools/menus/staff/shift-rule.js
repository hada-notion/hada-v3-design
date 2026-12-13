  // ── 근무 줄 검사 하나(서버 판 68 staff_hours 줄 검사와 같은 기준 · 같은 문구 — 마이그레이션 20261211100000 146~153행). 근무 줄을 저장하는 모든 입구가 이 함수만 부름: 직원 › 근무 탭 편집 창 · 직원 매트릭스 칸 · 근무일정 표(저장 직전) ──
  //   x = { k, who, day, s, e, from, to } · all = 같은 저장(hada-v3-shift)의 줄 목록. 돌려줌 = 서버 거절 문구('' = 됨). 끝 = 다음 시작은 됨 · 기간 비움 = 처음부터 · 계속. 화면 줄에는 관이 없어 '모든 관 줄 · 관별 줄' 규칙은 해당 없음
  // 근무 저장 하나(hada-v3-shift { v:1, L }) — 읽기 shL · 쓰기 shSave(저장 뒤 'hada-shift' 알림으로 열린 캘린더 등이 다시 읽음). 근무일정 · 직원 화면 모든 쓰기가 이 shSave 하나를 부름
  shLS(k) { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null; } catch (e) { return null; } }
  shL() { let o = null; try { o = JSON.parse(this.shLS('hada-v3-shift') || 'null'); } catch (e) {} return o && o.v === 1 && Array.isArray(o.L) ? o.L.map((x) => Object.assign({}, x)) : []; }
  shSave(L) { try { localStorage.setItem('hada-v3-shift', JSON.stringify({ v: 1, L })); } catch (e) {} if (typeof window !== 'undefined' && window.dispatchEvent) { try { window.dispatchEvent(new Event('hada-shift')); } catch (e) {} } }
  // 휴가 일수 판정 하나(서버 판 39 leave_requests 일수 — 창구 문서 558행 그대로): 반차(휴가 종류의 기본 단위 = 반차) = 0.5 · 그 밖 = 시작일~끝일 중 그 직원 출근 요일인 날 수(요일이 비면 월~금). 출근 요일 = 그 직원 근무일정 줄의 요일 모음(적용 기간은 보지 않음 — 서버는 직원 출근 요일만 봄). 휴가 화면 일수 칸 · 대시보드가 이 값만 씀
  lvHalf(kind) { const k = String(kind || ''); let L = null; try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-opt')) || 'null'); L = o && o.opt && o.opt['휴가 종류']; } catch (e) { L = null; }
    const x = Array.isArray(L) ? L.find((y) => y && String(y.n) === k) : null; if (x && x.x && x.x['기본 단위']) return x.x['기본 단위'] === '반차'; return k === '반차'; }   /* 기본 단위 = 공용 옵션 저장 hada-v3-opt.opt['휴가 종류'][].x['기본 단위'](설정 826d2e2ae) — 저장이 없으면(옵션 화면을 아직 안 엶) 처음 값: 반차만 반차 단위 */
  lvDays(who, kind, s, e) { if (this.lvHalf(kind)) return 0.5; const p = (t) => { const m = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(String(t || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
    const a = p(s), b = p(e) || a; if (!a || b < a) return 0; const DW = '일월화수목금토', W = new Set(this.shL().filter((x) => x && x.who === who && x.day).map((x) => String(x.day).slice(0, 1))), on = W.size ? W : new Set('월화수목금'.split('')); let n = 0;
    for (let d = new Date(a), i = 0; d <= b && i < 400; d.setDate(d.getDate() + 1), i++) if (on.has(DW[d.getDay()])) n++;
    return n; }
  shRuleT(t) { const a = String(t || '').trim().split(':'); return a.length > 1 && a[0] !== '' ? String(+a[0]).padStart(2, '0') + ':' + String(a[1]).slice(0, 2).padStart(2, '0') : ''; }
  shRuleD(v) { const t = String(v || '').trim(); return t === '-' || t === '—' ? '' : t.split('.').join('-'); }
  shRule(x, all) { const T = (t) => this.shRuleT(t), d = (v) => this.shRuleD(v), lo = (v) => d(v) || '0000-00-00', hi = (v) => d(v) || '9999-99-99';
    if (d(x.from) && d(x.to) && d(x.from) > d(x.to)) return '적용 기간이 거꾸로';   /* 순서 = 서버와 같음(기간 146행 → 시각 148행 → 겹침 152행) — 둘 다 틀려도 같은 문구 */
    if (!T(x.s) || !T(x.e) || T(x.e) <= T(x.s)) return '끝 시각이 시작 시각보다 늦어야 함';
    const y = (all || []).find((y) => y && y.k !== x.k && y.who === x.who && y.day === x.day && T(y.s) && T(y.e) && lo(y.from) <= hi(x.to) && lo(x.from) <= hi(y.to) && T(y.s) < T(x.e) && T(x.s) < T(y.e));
    return y ? '같은 요일 · 같은 관에 적용 기간과 시각이 겹치는 근무 시각이 있음' : ''; }
  // 다 찬 줄(직원 · 요일 · 출근 · 퇴근) = 서버로 보낼 수 있는 줄. 다 차지 않은 새 줄은 '작성 중'(화면 판에만 · 서버로 보내지 않음 — 서버 연결은 이 함수로 거름)
  shReady(x) { return !!(x && x.who && x.day && this.shRuleT(x.s) && this.shRuleT(x.e)); }
  // 줄 목록 L 중 L0(바꾸기 전)과 달라진 줄만 검사 → 처음 걸린 { x, t } 또는 null(이미 있던 줄은 다시 막지 않음 — 서버도 넣거나 고칠 때만 검사)
  shRuleAll(L, L0) { const F = ['who', 'day', 's', 'e', 'from', 'to'], B = {}; (L0 || []).forEach((y) => { if (y && y.k) B[y.k] = y; });
    for (const x of L || []) { const o = x && B[x.k]; if (!x || (o && F.every((f) => String(o[f] || '') === String(x[f] || '')))) continue; const t = this.shRule(x, L); if (t) return { x, t }; } return null; }
