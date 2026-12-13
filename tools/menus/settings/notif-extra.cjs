// 설정 › 알림톡 덧붙임(대표 261213 직접 그린 곳 교체 3 — 설정 표를 공용 표로): 한 줄 = 서버 알림 구분 하나(1:1, 대표 261212). 탭 = 보낼 수 있음 · 보내지 않음.
//   '보낼 수 있음' 칸 = 공용 칸 종류 toggle — 켜고 끄면 그 탭으로 옮김(되돌리기 알림). 보고안내가 읽는 공용 저장 'hada-v3-notif' = { v:2, on: { 알림 구분: 1|0 } } (on에 없는 구분은 읽는 쪽이 켜짐으로 봄).
//   알림톡 종류 · 받는 사람 · 템플릿 ID · 안내멘트는 정해진 값이라 읽기만(템플릿 ID는 서버 연결 때 솔라피에서).
// 서버 notice_settings.kind 12종(약속표 hada-system 50405d1 · 알림톡-서버구분-대응-261212). 화면 줄 이름 = 서버 구분 이름 그대로. 서버 밖 11줄 = 저장 없음(시안 표시만 · 켜기 막음, 지우지 않음).
const KINDS = ['수강료 안내', '일일 보고서', '일일 활동 보고서', '주간 보고서', '월간 보고서', '주간 활동 보고서', '월간 활동 보고서', '보고서', '교재 수료 보고서', '프로그램 수료 보고서', '월간 일정 안내', '월간 일정 안내(반 없음)'];
// 옛 화면 이름 → 서버 kind (저장된 옛 설정 hada-v3-notif · 옛 줄 이름을 새 이름으로 읽음)
const OLD = { '일일 학습': '일일 보고서', '일일 학습 보고서': '일일 보고서', '주간 학습': '주간 보고서', '주간 학습 보고서': '주간 보고서', '월간 학습': '월간 보고서', '월간 학습 보고서': '월간 보고서', '수강료 청구 안내': '수강료 안내' };
const AL = [
  ['일일 보고서', 1, '학부모', 'KA01-0001', '오늘 수업 내용을 보내드립니다.'],
  ['일일 활동 보고서', 1, '학부모', 'KA01-0002', '오늘 활동 내용을 보내드립니다.'],
  ['주간 보고서', 1, '학부모', 'KA01-0003', '이번 주 학습 내용을 정리했습니다.'],
  ['월간 보고서', 1, '학부모', 'KA01-0004', '이번 달 학습 내용을 정리했습니다.'],
  ['수강료 안내', 1, '학부모', 'KA01-0005', '이번 달 수강료를 안내드립니다.'],
  ['교재비 청구 안내', 1, '학부모', 'KA01-0006', '교재비를 안내드립니다.'],
  ['재료비 청구 안내', 0, '학부모', '', '재료비를 안내드립니다.'],
  ['기타경비 청구 안내', 1, '학부모', 'KA01-0008', '기타경비를 안내드립니다.'],
  ['상담 신청 접수 안내', 1, '학부모', 'KA01-0009', '상담 신청이 접수되었습니다.'],
  ['등하원 알림', 1, '학부모', 'KA01-0010', '학생이 등원했습니다.'],
  ['수업 일정 안내', 1, '학부모 · 학생', 'KA01-0011', '수업 일정이 변경되었습니다.'],
  ['보강 수업 안내', 1, '학부모 · 학생', 'KA01-0012', '보강 수업을 안내드립니다.'],
  ['휴강 안내', 1, '학부모 · 학생', 'KA01-0013', '휴강을 안내드립니다.'],
  ['상담 일정 안내', 1, '학부모', 'KA01-0014', '상담 일정을 안내드립니다.'],
  ['월간 일정 안내', 1, '학부모', 'KA01-0015', '다음 달 학원 일정을 안내드립니다.'],
  ['시간표 변경 안내', 0, '학부모 · 학생', 'KA01-0016', '시간표가 변경되었습니다.'],
  ['수강등록 안내', 1, '학부모', 'KA01-0017', '수강등록을 안내드립니다.'],
  ['주간 활동 보고서', 1, '학부모', 'KA01-0018', '이번 주 활동 내용을 정리했습니다.'],
  ['월간 활동 보고서', 1, '학부모', 'KA01-0019', '이번 달 활동 내용을 정리했습니다.'],
  ['보고서', 1, '학부모', 'KA01-0020', '보고서를 보내드립니다.'],
  ['교재 수료 보고서', 1, '학부모', 'KA01-0021', '교재 수료를 안내드립니다.'],
  ['프로그램 수료 보고서', 1, '학부모', 'KA01-0022', '프로그램 수료를 안내드립니다.'],
  ['월간 일정 안내(반 없음)', 1, '학부모', 'KA01-0023', '다음 달 학원 일정을 안내드립니다.']
];
module.exports = () => {
  const SAVED = '저장됨', DRAFT = '시안만 · 서버 저장 없음';
  const L = AL.map(([n, on, to, id, msg]) => ({ k0: 'al|' + n, name: n, status: on ? '보낼 수 있음' : '보내지 않음', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f: { '서버 저장': KINDS.includes(n) ? SAVED : DRAFT, '받는 사람': to, '템플릿 ID': id || '비어 있음 · 발송 전', '안내멘트': msg } }));
  return `  // ── 설정 › 알림톡 덧붙임(tools/menus/settings/notif-extra.cjs) ──
  /* 처음 값 = 저장된 켬 · 끔(hada-v3-notif — 옛 설정 화면에서 바꿔 둔 값 포함)을 화면을 처음 그릴 때 한 번만 읽음. 그 뒤 바꾼 것은 탭 이동(lx.mv)이라 되돌리기도 그대로 */
  srcData0() { if (!this._ntOn0) { let o = null; try { o = JSON.parse(localStorage.getItem('hada-v3-notif') || 'null'); } catch (e) { o = null; } const O = (o && o.v === 2 && o.on) || {}, M = ${JSON.stringify(OLD)}, N = {}; Object.keys(O).forEach((k) => { N[M[k] || k] = O[k]; }); this._ntOn0 = N; } const O = this._ntOn0;   /* 옛 줄 이름은 대응 표(OLD)로 새 이름(서버 kind)으로 읽음 */
    return ${JSON.stringify(L)}.map((x) => (Object.prototype.hasOwnProperty.call(O, x.name) && this.ntSv(x) ? Object.assign({}, x, { status: O[x.name] ? '보낼 수 있음' : '보내지 않음' }) : x)); }
  plPerm() { const why = '알림톡 종류는 정해져 있습니다 — 보낼 수 있음 · 보내지 않음만 바꿉니다'; return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  srcDataLocal() { return ${JSON.stringify(L)}; }
  ntKinds() { return ${JSON.stringify(KINDS)}; }
  ntSv(r) { return this.ntKinds().indexOf(r.name) >= 0; }   /* 서버 notice_settings.kind에 있는 줄만 저장됨 */
  ntWhy(r) { if (!this.ntSv(r)) return '서버 저장 없음 — 시안 표시만입니다(켜기 막음)'; if (!this.srvOn()) return ''; if (!this.ntBoss()) return '원장만 켤 수 있습니다'; const c = r.x && r.x.nt; if (c && !c.ch) return '채널 id가 없어 켤 수 없습니다'; if (c && !c.tp) return '템플릿 id가 없어 켤 수 없습니다'; return ''; }
  ntBoss() { try { return this.srvMe().role === '원장'; } catch (e) { return false; } }
  plColX(name) {
    if (name === '보낼 수 있음') return { type: 'toggle', get: (r) => r.status === '보낼 수 있음', set: (r, on) => { if (on && this.ntWhy(r)) { this.notice(this.ntWhy(r)); return; } this.ntPut(r, on); }, ro: (r) => !!this.ntWhy(r) && r.status !== '보낼 수 있음', tgText: (r, on) => (this.ntSv(r) ? (on ? '' : (this.ntWhy(r) || '보내지 않음')) : '시안만') };
    if (name === '템플릿 ID') return { chip: (r) => (/^비어 있음/.test(String(r[this.PS().cols.find((c) => c.name === '템플릿 ID').key] || '')) ? ['#FDEBD9', '#8A4A0B'] : false) };
    if (name === '서버 저장') return { chip: (r) => (this.ntSv(r) ? false : ['#EEF0F3', '#5B6470']) };
    return null; }
  /* 켜고 끄기: 예시 길 = 탭 이동(되돌리기 알림), 서버 길 = op edit(아래 srvWrap) */
  ntPut(r, on) { this.plMove(r, on ? '보낼 수 있음' : '보내지 않음'); }
  /* 보고안내가 읽는 공용 저장(바뀔 때만 씀) */
  plMirror(D) { try { const on = {}; D.forEach((r) => { on[r.name] = r.status === '보낼 수 있음' ? 1 : 0; }); const j = JSON.stringify({ v: 2, on }); if (this._notifJ === j) return; this._notifJ = j; if (typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-notif') !== j) localStorage.setItem('hada-v3-notif', j); } catch (e) { /* 못 쓰면 읽는 쪽이 켜짐으로 봄 */ } }
  plExtra(r) { return { pv: { t: '보내는 방식', lines: [{ t: '[보낼 수 있음]이어도 저절로 나가지 않습니다 — 담당자가 [발송]을 눌러야 나갑니다' }, { t: '등하원 알림 · 상담 신청 접수 안내만 바로 나갑니다' }, { t: '켜기 조건 = 원장만 · 채널 id · 템플릿 id가 모두 있어야 합니다' }, { t: this.ntSv(r) ? '서버에 저장되는 구분입니다' : '서버 저장 없음 — 시안 표시만입니다', s: this.ntWhy(r) }], note: '발송 기록은 학생 › 연락처·발송 기록에서 봅니다' } }; }
  /* ── 서버 길(tools/srv-rows.js srvWrap · srvCall · srvEdits): slice '알림설정'(관×구분 한 줄, 표 notice_settings) · 켜기 끄기 = op edit. 칸 이름(구분 · 사용 · 채널 id · 템플릿 id · 고친안내멘트)은 인자 확인 필요(docs/화면-창구-연결.md · 서버 저장소). 서버 모드가 꺼져 있으면 위 예시 길 그대로 ── */
  srvSlice() { return '알림설정'; }
  srvWatch() { return /^notice/; }
  ntSrvRows() { const have = {}, T = (C, k) => this.srvT(C[k]); const out = this.srvRows0().map((x) => { const C = x.cells || {}, n = T(C, '구분'); have[n] = 1; const on = T(C, '사용') === 'true';
      return { k0: 'srv:' + x.row, name: n, status: on ? '보낼 수 있음' : '보내지 않음', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, x: { nt: { ch: !!T(C, '채널 id'), tp: !!T(C, '템플릿 id'), on: C['사용'] } }, f: { '서버 저장': '저장됨', '받는 사람': '학부모', '템플릿 ID': T(C, '템플릿 id') ? '있음' : '비어 있음 · 발송 전', '안내멘트': T(C, '고친안내멘트') || '' } }; });
    return out.concat(this.srcDataLocal().filter((r) => !this.ntSv(r))); }   /* 서버 밖 줄은 시안으로 그대로 남김 */
  static { this.srvWrap({ srcData0() { return this.ntSrvRows(); }, renderVals(o) { return this.srvEmpty(o.call(this)); },
    ntPut(o, r, on) { const c = r.x && r.x.nt && r.x.nt.on; if (!c) { this.notice('서버 줄을 찾지 못했습니다'); return; } this.srvEdits([{ c, col: '보낼 수 있음', val: on ? 'true' : 'false' }], on ? '보낼 수 있음으로 바꿨습니다' : '보내지 않음으로 바꿨습니다'); } }); }`;
};
