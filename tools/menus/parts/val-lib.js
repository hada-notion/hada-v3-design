  // ○값표시
  // ── 값 표시 공통(총괄 261212 직렬 1 · 설계 입력칸-공용부품-설계 2~3장): 칩 · 색 점 · 아바타 · 여러 값 칩을 한 함수에서 만든다. 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   valMake(kind, …) → 표 칸 템플릿이 받는 값 한 조각. kind = 'chip'(text, [바탕,글자]) · 'opt'(칸 이름, text, 줄 — 옵션 색 한 길) · 'dot'(text, 색 또는 상태 뜻 새로움·정상·완료·경고·끝·비활성 — 옛 이름 진행·대기·문제도 읽음) · 'tag'(text, 톤 보통·강조·주의·문제) · 'av'(이름들, 크기, 옵션) · 'msel'(옵션목록, 고른 id들).
  //   표 칸(mkCell) · 보조창 값 줄 · 목록/카드 줄 · 피드 속성 줄 · 캘린더(강사 아바타 · 클래스 점) · 칸 편집기 옵션 목록이 이 함수를 부른다(261213 표). 같은 함수를 부르면 모양이 한 곳에서만 바뀐다. 모양(높이 24 · 점 9px · 아바타 크기)은 템플릿 쪽에서 그대로.
  valChip(text, c) { const g = c || ['⟦값:회색-2|글자⟧', '⟦값:회색-6|글자⟧']; return { isG: true, text, gbg: g[0], gink: g[1] }; }
  /* 칩·배지 3가지(대표 261213 확정, 시안 S-261213-badge-3kinds 채택): ① 옵션 칩 = valMake('opt') 그대로(높이 24 · 모서리 4) · ② 상태 표시 = valMake('dot', 글, 뜻) — 점 8 · 모서리 2 사각 + 글 13/600 · 바탕 없음 · 뜻 고정 6색 · ③ 꼬리표 = valMake('tag', 글, 톤) — 높이 18 · 모서리 4 · 11/700.
     상태 뜻 6개(대표 261213) = 새로움(노랑) · 정상(초록) · 완료(파랑) · 경고(주황) · 끝(빨강) · 비활성(회색) 옛 이름 진행 → 정상 · 대기 → 새로움 · 문제 → 경고로 읽음. 색은 서버 고정 OPTPAL0(학원이 옵션 색을 바꿔도 안 따라감). 뜻이 아닌 색(클래스 점 등)을 주면 예전처럼 그 색 점 */
  STONE() { const P = this.OPTPAL0(), f = (k) => P.find((x) => x[0] === k) || P[0]; const O = { 새로움: f('yellow'), 정상: f('green'), 완료: f('blue'), 경고: f('orange'), 끝: f('red'), 비활성: f('gray'), 쉼: f('brown') }; return Object.assign({}, O, { 진행: O.정상, 대기: O.새로움, 문제: O.경고 }); }   /* 옛 이름 3개 = 읽기 호환 */
  valDot(text, color) { const T = this.STONE()[color]; if (T) return { isC: true, isSt: true, text, cdot: T[5], cink: T[3] }; return { isC: true, text, cdot: color || this.clsColor(text) }; }
  valTag(text, tone) { const P = this.OPTPAL0(), f = (k) => P.find((x) => x[0] === k) || P[0], T = { 보통: ['#F7F7F5', '⟦값:회색-6|글자⟧', '#E3E1DC'], 강조: ['var(--강조)', 'var(--강조-위글자)', 'transparent'], 주의: [f('orange')[2], f('orange')[3], 'transparent'], 문제: [f('red')[2], f('red')[3], 'transparent'] }[tone || '보통'] || null; return T ? { isT: true, text: String(text), tbg: T[0], tink: T[1], tbd: T[2] } : null; }   /* 꼬리표 톤 = 보통 · 강조(학원 색 — 강조 묶음 변수) · 주의 · 문제 */
  valOpt(a, t, r) { const o = this.optCur(a, t, r), c = t ? this.optChip(a, t, Array.isArray(o) ? o : undefined) : null; return c ? this.valChip(t, c) : null; }   /* 옵션 칸 색 칩 = 고른 색(⋯ 색 바꾸기) → 데이터 색 → 명세 색 한 길(optCur · optChip). 색이 없으면 null(글자로) — 목록 · 피드 · 카드가 부름 */
  valAvatars(t, sz, opt) { return { isP: true, pp: this.staffPp(t, sz, opt) }; }
  /* 여러 개 선택(msel): opts = [{id,name,inUse,c?}] · ids = 고른 id 배열(없으면 빈 칸). 사용 중지·없어진 옵션은 이미 고른 값이면 회색 칩으로 남김 */
  valMsel(opts, ids) { const L = Array.isArray(opts) ? opts : [], I = (Array.isArray(ids) ? ids : String(ids == null ? '' : ids).split(/\s*,\s*/)).filter((x) => x !== '' && x != null); const chips = I.map((id) => { const o = L.find((x) => String(x.id) === String(id)) || L.find((x) => String(x.name) === String(id)), c = o && o.inUse !== false ? (o.bg ? [o.bg, o.ink || '⟦값:옵션-기본-글자|글자⟧'] : (o.c ? this.optClr(o.c) : null)) : null, g = c || (o && o.inUse !== false ? [this.accRes('⟦값:강조-연한바탕⟧'), this.accRes('⟦값:강조⟧')] : ['⟦값:회색-2|글자⟧', '⟦값:회색-4|글자⟧']); return { t: o ? String(o.name) : String(id), bg: g[0], ink: g[1], gone: !o || o.inUse === false }; }); return { isM: true, chips, text: chips.map((x) => x.t).join(', ') }; }
  valMselPick(opts, ids) { const sel = new Set((Array.isArray(ids) ? ids : []).map(String)); return (Array.isArray(opts) ? opts : []).filter((o) => o.inUse !== false || sel.has(String(o.id))); }   /* 고르는 목록 = 사용 중지는 숨김(이미 고른 것만 남김) */
  /* [학생상태] — 상태 판정은 이 묶음 두 함수뿐(대표 261213 "서버 7상태로 맞추고"): 수강 줄 = enrState, 학생 = stuState(enrState 위에). enrOnNow는 enrState의 한 줄 줄임. 홈 대시도 이 부품(val-lib)이 들어 있어 같은 함수를 부름(사본 없음).
     수강 상태 이름(대표 261221 학생-상태-나눔: 수강예정 · 수강 · 종료 — pause '휴원 중'은 상태가 아니라 표시 글자) = ENR(아래 한 줄이 원본 — 노드 쪽 화면 설정 · 부품 견본은 tools/menus/parts/enr-terms.cjs 가 이 줄을 읽음) · 옛 이름 enrOld. 수강 상태 글자는 여기서만 바꾼다(판 69 뒤도) */
  ENR() { return {"on":"수강","plan":"수강예정","hold":"보류","pause":"휴원 중","end":"종료","old":{"수강 중":"수강","예정":"수강예정","휴원":"수강","수강 종료":"종료","퇴원":"종료","끝남":"종료"}}; }
  /* 수강 줄 하나의 상태(서버 academy.student_status의 등록 조건 그대로 — migrations 20261210120000): 시작일 비었거나 앞날 → 예정 · 종료일 < 그날 → 수강 종료 · 그날 휴원 기간 안 → 휴원 · 그 밖 → 수강 중(종료일 당일 포함).
     pz = 휴원 [{ from, to }](enrollment_pauses, to 비면 미정 · to 당일까지 휴원). 수강 줄 보류는 없음(서버에 없음 — 클래스 bdb1aa65b에서 걷음, ENR.hold는 부품 견본 gen-p31만 씀). day = 기준일(비면 오늘). 날짜는 . / - 어느 꼴이든 */
  enrState(s, e, pz, day) { const N = this.ENR(), d = (v) => String(v || '').replace(/[./]/g, '-').slice(0, 10), T = d(day || this.today()); if (!d(s) || d(s) > T) return N.plan; if (d(e) && d(e) < T) return N.end; return N.on; }
  /* 그날 휴원 기간 안인가(대표 261221 — 휴원은 상태가 아니라 수강 안의 기간: 상태는 '수강' 그대로, 표에 '휴원 중' 표시만). pz · day는 enrState와 같음 */
  enrPaused(s, e, pz, day) { const d = (v) => String(v || '').replace(/[./]/g, '-').slice(0, 10), T = d(day || this.today()); return this.enrState(s, e, pz, day) === this.ENR().on && Array.isArray(pz) && pz.some((p) => p && !!d(p.from) && d(p.from) <= T && (!d(p.to) || d(p.to) >= T)); }
  /* 등록 하나가 오늘 수업에 오는가(대시보드 · 칩 · 같은 반 인원 · 출결 명단): 학생 등록보류(on_hold) 아님 · enrState가 수강 · 휴원 기간 아님 */
  enrOnNow(s, e, pz, stuHold) { return this.enrOnAt(s, e, pz, stuHold, this.today()); }
  enrOnAt(s, e, pz, stuHold, day) { const d = (v) => String(v || '').replace(/[./]/g, '-').slice(0, 10), D = d(day || this.today()); if (stuHold && D === this.today()) return false; return this.enrState(s, e, pz, D) === this.ENR().on && !this.enrPaused(s, e, pz, D); }   /* 그날 수강 중(개요 추이 · 지난 달 셈) — 학생 등록보류는 오늘만 뺌(지난날 보류 기록은 없음) */
  /* 학생 상태 = 서버 academy.student_status와 같은 순서 · 조건 · 글자(판 117 — 대표 261221 학생-상태-나눔). 학생 메뉴 · 보조창 · 페이지 · 학생 현황 · 홈이 모두 이것만 부름.
     hold = 학생 등록보류(students.on_hold — 문의 종료도 여기로 넘김) · E = 수강 [{ s 수강 시작일, e 수강 종료일, pz 휴원(상태에 안 씀), br 관(비면 이 관) }] · o = { br 지금 관, mgr 원장 · 실장, day 기준일(비면 오늘) }.
     순서: 등록(이 관 수강 하나라도 — 휴원 기간이어도) → 등록예정(시작 전 수강만) → ‹관› 등록(원장 · 실장만, 다른 관에만 다님) → 퇴원(이 관 수강이 모두 끝남) → 등록보류(수강 없음 + 보류) → 신규문의. 수강이 있으면 보류보다 앞섬 */
  stuState(hold, E, o) { const O = o || {}, N = this.ENR(), L = E || [], here = (x) => !x.br || !O.br || x.br === O.br, H = L.filter(here), st = (x) => this.enrState(x.s, x.e, x.pz, O.day), on = (x) => st(x) === N.on;
    if (H.some(on)) return '등록'; if (H.some((x) => st(x) === N.plan)) return '등록예정';
    const ob = O.mgr ? L.filter((x) => !here(x) && on(x)).map((x) => x.br).filter((b, i, a) => a.indexOf(b) === i).sort() : []; if (ob.length) return ob.join('·') + ' 등록';
    if (H.length) return '퇴원'; return hold ? '등록보류' : '신규문의'; }
  /* 휴원 중 표시(대표 261221): 이 관 지금 수강 중 하나라도 휴원 기간이면 학생 줄에 '휴원 중' 꼬리표 — 상태는 그대로 '등록' */
  stuPausedNow(E, o) { const O = o || {}, L = (E || []).filter((x) => !x.br || !O.br || x.br === O.br); return L.some((x) => this.enrPaused(x.s, x.e, x.pz, O.day)); }
  stuStKind(s) { return /^.+ 등록$/.test(String(s || '')) ? '‹관› 등록' : String(s || ''); }   /* 상태 → 종류(‹관› 등록은 관 이름이 붙어 글자가 여럿 — 색 · 탭 규칙은 종류로) */
  STUK() { return { '신규문의': '새로움', '등록보류': '비활성', '등록예정': '정상', '등록': '완료', '‹관› 등록': '완료', '퇴원': '끝', '미납': '경고' }; }   /* 학생 상태 → 뜻(대표 261213 확정: 새로움 · 정상 · 완료 · 경고 · 끝 · 비활성 — 미납(경고)은 학생 상태에 아직 없어 표에만 둠). 색 나눔(대표 261218): 신규문의 노랑 · 등록보류 회색 · 등록예정 초록 · 등록 파랑 · 퇴원 빨강(휴원 중 표시 회색). 표시 = valStu */
  /* 상태 장부 한 곳(대표 261220 '속성값 통일' — 상태 = 점 + 글자, 색은 뜻 6가지에서). 칸 선언 st: '목록 이름' → 표 칸 · 고르기 창 · 정보 탭 · 필터가 여기서 뜻을 읽음.
     뜻: 새로움(노랑) · 정상(초록) · 완료(파랑) · 경고(주황) · 끝(빨강) · 비활성(회색). 상태 색은 고정(옵션에서 바꾸지 않음) */
  STK() { return {
    '수강료 상태': { '청구 전': '비활성', '미납': '경고', '부분 납부': '경고', '완납': '정상', '과오납': '끝', '취소': '비활성' },
    '수강료 확인': { '확인 필요': '새로움', '확인함': '정상', '해당 없음': '비활성' },
    '할 일 단계': { '할 일': '새로움', '진행 중': '정상', '완료': '완료' },
    '할 일 보류': { '보류': '비활성' },
    '루틴 상태': { '진행 중': '정상', '쉬기': '비활성' },
    '보고서 진행': { '작성 중': '비활성', '확인 대기': '경고', '발송 완료': '완료' },
    '발송 접수': { '발송 완료': '완료', '실패': '끝' },
    '공개': { '예': '정상', '아니오': '비활성' },
    '사용': { '사용': '정상', '사용 중지': '비활성' },
    '수강 상태': { '수강예정': '정상', '수강': '완료', '종료': '끝' },
    '휴원 표시': { '휴원 중': '쉼' },   /* 휴원 = 갈색(대표 261221) · 휴원은 상태가 아니라 수강 안의 기간(대표 261221) — 학생 · 수강 표의 '휴원 중' 표시 색만 */
    '과제 제출': { '제출': '정상', '일부 제출': '경고', '미제출': '끝' },
    '수업 구분': { '정규': '정상', '보강': '완료', '휴강': '비활성' },   /* 수업 구분 = 정규 · 보강 · 휴강(대표 261221 — 진행 상태 없음) */
    '수업 기록': { '작성 전': '새로움', '씀': '완료' },
    '시험 진행': { '예정': '정상', '입력 대기': '경고', '입력 완료': '완료' },
    '비용 납부': { '냈음': '완료', '미납': '경고', '지남': '끝' },
    '영수증': { '받음': '정상', '없음': '경고' },
    '결제 종류': { '결제 완료': '완료', '환불': '경고', '취소': '비활성' } }; }
  /* 명세에 st를 적지 않은 칸 = 화면 id | 칸 이름 → 상태 목록(어느 칸이 어느 상태를 쓰는지도 이 장부 한 곳) */
  STCOL() { return { 'slog|과제': '과제 제출', 'lesson|구분': '수업 구분', 'lesson|기록': '수업 기록', 'today|기록': '수업 기록', 'schexam|진행': '시험 진행', 'grade|사용': '사용', 'cost|납부': '비용 납부', 'cost|영수증': '영수증', 'pay|종류': '결제 종류' }; }
  colSt(c) { if (!c) return ''; if (c.st) return c.st; const id = this.PS ? (this.PS() || {}).id : ''; return this.STCOL()[id + '|' + c.name] || ''; }
  stTone(L, v) { if (L === '학생 상태') return this.STUK()[this.stuStKind(v)] || ''; const M = this.STK()[L]; return (M && M[String(v)]) || ''; }
  stLook(L, v) { const k = this.stTone(L, v); return k ? this.valDot(v, k) : null; }   /* → { cdot 점 색, cink 글자 색 } | null */
  stInkMap(L) { const o = {}; Object.keys(this.STK()[L] || {}).forEach((k) => { o[k] = this.stLook(L, k).cink; }); return o; }   /* { 값: 글자 색 } — 줄 꼴이 색만 받는 자리 */
  stChip(L, v) { const T = this.STONE()[this.stTone(L, v)]; return T ? [T[2], T[3]] : null; }   /* 필터칩처럼 칩이 필요한 자리 = 같은 뜻의 바탕 · 글자 */
  valStu(st) { const k = this.STUK()[this.stuStKind(st)]; return k ? this.valMake('dot', st, k) : null; }   /* 학생 상태 표시 = 바탕 없는 점 + 글자(칩 아님). 표에 없는 글자는 null → 부르는 쪽이 예전 모양 */
  /* 상태 바꾸기 팝오버(모듈 ①-09 · 4-01 · 부품 tools/parts/status-pop-lib.js STATUSPOP — 껍데기는 pop-shell). 선언 stages = [{ t 단계 글, k 뜻(새로움 · 정상 · 완료 · 경고 · 끝 · 비활성), notify? 학부모 알림이 걸린 단계 }] 선언한 순서 그대로.
     statusPopSpec(stages, cur, o) → STATUSPOP 입력(점 색 = valMake('dot') 한 길 · 빈 값 점 = 뜻 비활성). o = { auto 판정 함수로 정해지는 값이면 true | 이유 글, can 권한(false면 못 바꿈), whyNo, onPick(단계 글) }.
     statusPop(e, stages, cur, o) → 누른 칸 옆에 팝오버(자동 · 권한 없음은 이유 한 줄). 학부모 알림 단계는 확인 창(openConfirm)을 거쳐야 바뀜 — 확인 창에서 담당자가 눌러야 하고, 알림은 자동으로 나가지 않음(4-05). 빈 칸 · 뜻이 없는 단계는 점 비활성 색 */
  statusPopSpec(stages, cur, o) { const O = o || {}, L = (Array.isArray(stages) ? stages : []).map((x) => { const d = this.valMake('dot', x.t, x.k || '비활성'); return { t: x.t, dot: d.cdot, ink: d.cink, notify: !!x.notify }; }); return { stages: L, cur: cur == null ? '' : String(cur), auto: O.auto, can: O.can, whyNo: O.whyNo, dotOff: this.valMake('dot', '', '비활성').cdot }; }
  statusPop(e, stages, cur, o) { const O = o || {}, SP = typeof window !== 'undefined' ? window.STATUSPOP : null, A = e && e.currentTarget ? e.currentTarget : (e && e.getBoundingClientRect ? e : null); if (!SP || !A) return null; if (e.stopPropagation) e.stopPropagation();   /* e = 누른 사건 또는 anchor 칸 요소(칸 선택 뒤 act로 여는 길) */
    const I = this.statusPopSpec(stages, cur, O); return SP.open(Object.assign(I, { anchor: A, onPick: O.onPick, onConfirm: (t, go) => this.openConfirm({ title: "'" + t + "'(으)로 바꾸기", bodyT: '알림', body: '학부모 알림이 걸린 단계입니다. 알림은 자동으로 나가지 않습니다.', cancelT: '취소', okT: '바꾸기', okClose: true, ok: () => { go(); return { ok: 1, fail: [] }; } }, '상태 바꾸기') })); }
  STUC() { const o = {}; Object.keys(this.STUK()).forEach((k) => { o[k] = this.stChip('학생 상태', k === '‹관› 등록' ? '본관 등록' : k); }); return o; }   /* 학생 상태 칩 색 [바탕, 글자] = 상태 장부(STUK 뜻) 한 곳에서 — 따로 두던 색표는 지움(대표 261220 '속성값 통일') */
  /* 학생 화면 밖에서 학생 상태 세기(홈 대시 · 관 현황 · 직원 등 — 판정은 위 stuState 하나, 여기는 저장을 모으기만): 이름 → 상태.
     학생 = 등록 줄 학생(card-lib enrAll) + 학생 표 열쇠 목록(stuIdx) + 학생 화면이 내보낸 문의 목록(hada-v3-inq) + 보류를 켠 학생. 등록보류 = 학생 화면 저장 hold(열쇠 = 예시는 이름 · 새 학생은 nid) · 새 학생 hold · o = { br 지금 관 } — 등록 줄 관(enrAll br = 수강 줄 '관' 칸)이 다르면 이 관 등록에 안 셈(‹관› 등록은 원장 · 실장만 = 서버 status 식) */
  stuStMap(o) { const O = o || {}; const n = (v) => String(v == null ? '' : v).split('⁣')[0].trim(), J = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, X = (((J('hada-v3-screen-stu') || {}).s || {}).lx) || {}, HK = X.hold || {}, H = {}, E = {}, N = {}, M = {};
    let R = '원장'; try { R = (localStorage.getItem('hada-v3-role') || '').trim() || '원장'; } catch (e) { R = '원장'; }
    const nid = {}; (X.add || []).forEach((a) => { if (a && !a.draft && a.name) { nid[a.nid] = n(a.name); H[n(a.name)] = a.nid in HK ? !!HK[a.nid] : !!a.hold; N[n(a.name)] = 1; } });
    Object.keys(HK).forEach((k) => { const nm = nid[k] || n(k); if (!(nm in H)) H[nm] = !!HK[k]; N[nm] = 1; });
    const BM = this.stuBrMain(), cb = (b) => { const s = String(b == null ? '' : b).trim(); return !s ? BM.name : (BM.of[s] || s); }, here = O.br ? cb(O.br) : '', sub = !!here && !!BM.name && here !== BM.name, mine = {};   /* 빈 관 칸 = 첫 운영 관 몫(대표 작업 261213 — 두 관에 두 번 세지 않음), 관 이름 · 약칭 둘 다 같은 관 */
    (this.enrAll ? this.enrAll() : []).forEach((x) => { const k = n(x.stu); if (k) { const b = cb(x.br); (E[k] = E[k] || []).push({ s: x.s, e: x.e, pz: x.pz, br: b }); if (b === here) mine[k] = 1; N[k] = 1; } });
    (this.stuIdx ? this.stuIdx() : []).forEach((x) => { if (x && x.name) N[n(x.name)] = 1; }); (((J('hada-v3-inq') || {}).L) || []).forEach((x) => { if (x && x.name) N[n(x.name)] = 1; });
    Object.keys(N).forEach((k) => { if (sub && !mine[k]) return; M[k] = this.stuState(!!H[k], E[k] || [], { mgr: R === '원장' || R === '실장', br: here }); }); return M; }   /* 첫 운영 관이 아닌 관 = 그 관 칸이 붙은 수강이 있는 학생만(학생 · 문의 기록은 관 칸이 없어 첫 운영 관 몫) */
  /* 관 표(관 현황 저장 hada-v3-screen-brhomestd): { name 첫 운영 관(휴관 아닌 첫 줄) 이름, of { 관을 가리키는 글자(관 이름 · 약칭 등 줄의 글자 칸) → 관 이름 } }. 관 표가 비면 이름 없음 = 빈 관 칸 수강은 어느 관이든 이 관 */
  stuBrMain() { const L = (this.calLxRows ? this.calLxRows('brhomestd') || [] : []).filter((a) => a && a.name), r = L.find((a) => !/휴관/.test(String(a.status || ''))), of = {};   /* 첫 운영 관 정의 한 곳(261213 다른 눈 — 홈 brFirst도 이것): 관 표 줄(calLxRows = 상태 이동 · 고친 값 · 지움까지) 중 휴관 아닌 첫 줄 */
    L.forEach((a) => { const nm = String(a.name).trim(); Object.keys(a).filter((k) => k === 'name' || /^c\d+$/.test(k)).forEach((k) => { const v = String(a[k] == null ? '' : a[k]).trim(); if (v && !(v in of)) of[v] = nm; }); });
    return { name: r ? String(r.name).trim() : '', k: r ? (r.nid || r.name) : null, of }; }   /* k = 그 줄 열쇠(nid · 없으면 이름) */
  stuNamesBy(st, o) { const M = this.stuStMap(o); return Object.keys(M).filter((k) => M[k] === st); }   /* 그 상태 학생 이름들 — 등록 학생 = stuNamesBy('등록') */
  inquiryCount(o) { return this.stuNamesBy('신규문의', o).length; }   /* 신규문의 수(관 현황 '문의' · 홈) */
  // [학생상태] 끝
  /* 입구 관 고르기 숫자(대표 261214): 관 줄 · 맞이 칸의 '등록 n명 · 강사 n명'은 입구가 화면 엔진을 못 부르므로, 화면이 이미 셈한 값을 저장 'hada-v3-br-stat' = { b: { 관 이름: { s 등록 학생, t 강사 } }, T 강사 전체 }에 적어 둠(입구가 읽음 · 바뀌면 다시 그림).
     등록 학생 = 위 stuNamesBy('등록', { br }) 그대로(관 현황 '등록'과 같은 계산) · 강사 = 직원 표 재직 + 직책 강사 — 직원 줄에 관 칸이 없어 첫 운영 관 몫만 적고 다른 관은 모름(t 없음 = 입구가 그 줄 말만 숨김, 0을 쓰지 않음) · T = 직원 전체 강사 수(관마다 갈리지 않아도 맞는 학원 합계). 서버 모드는 서버 값이 따로 와서 적지 않음 */
  brStatPublish() { try { if (window.hadaMode && window.hadaMode.srv) return; const R = (this.calLxRows ? this.calLxRows('brhomestd') || [] : []).filter((a) => a && !a.draft && a.name); if (!R.length || !this.stuNamesBy) return;
    const first = this.stuBrMain().name, T = (this.calLxRows('staffstd') || []).filter((a) => a && !a.draft && a.name && a.status === '재직' && a.c0 === '강사').length, b = {};
    R.forEach((r) => { const k = String(r.c0 || r.name), o = { s: this.stuNamesBy('등록', { br: r.name }).length }; if (String(r.name).trim() === first) o.t = T; b[k] = o; });
    const j = JSON.stringify({ b, T }); if (localStorage.getItem('hada-v3-br-stat') !== j) localStorage.setItem('hada-v3-br-stat', j); } catch (e) { /* 못 적으면 입구가 숫자를 숨김 */ } }
  OLDV() { return { '쓰는 중': '사용 중' }; }   /* 옛 저장값 → 새 값(값 이름이 바뀐 것만 · 정확히 그 값인 칸만, 261213 용어표). 발송됨 → 발송 완료 옛 변환은 뺌(261214 발송 상태 이름이 발송 전 · 발송됨 · 일부 발송 · 오류 · 건너뜀으로 정해져 '발송됨'이 새 이름). 화면 저장 · 보기 설정을 읽을 때 oldFix로 */
  oldFix(x) { if (x == null) return x; const M = this.OLDV(); let j = JSON.stringify(x); Object.keys(M).forEach((a) => { j = j.split(JSON.stringify(a)).join(JSON.stringify(M[a])); }); return JSON.parse(j); }
  enrOld(v, vals) { const n = this.ENR().old[v]; return n && (vals || []).includes(n) && !(vals || []).includes(v) ? n : v; }   /* 저장된 옛 상태 이름(칩 고르기 · 주소) → 지금 이름 — 그 화면 칩 목록에 새 이름만 있을 때(시즌 · 클래스 '종료'는 그대로) */
  valMake(kind, a, b, c) { if (kind === 'chip') return this.valChip(a, b); if (kind === 'dot') return this.valDot(a, b); if (kind === 'av') return this.valAvatars(a, b, c); if (kind === 'msel') return this.valMsel(a, b); if (kind === 'opt') return this.valOpt(a, b, c); if (kind === 'tag') return this.valTag(a, b); return null; }
  // ●값표시
