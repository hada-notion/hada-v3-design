  // ○속성
  // ── 속성 모듈(①속성 · 대표 261214, 기획 서버 저장소(academy-management-v3) docs/기준/화면/모듈기획/1-00-개요.md): 칸 '종류 이름표' 한 표 + 이름표마다 안쪽 꼴 · 필터 연산 · 합계 · 정렬 값. 이 파일이 원본 ──
  //   선언: 명세 칸에 prop: '이름표' 또는 '이름표(옵션, 옵션)' 한 줄. 예 { name: '수업일', key, get, prop: '날짜' } · { name: '수강료', prop: '금액' } · { name: '점수', prop: '숫자(점, 합계 없음)' }
  //   propDecl(c)가 decCols(칸 정리 한 곳, COLS가 부름)에서 이름표를 옛 칸 꼴(type · badge · ref · multi · numUnit · sum)로 펴 줌 → 엔진의 나머지는 그대로 읽고 화면 모양은 같음.
  //   prop이 없는 옛 칸은 propOf가 옛 꼴에서 이름표를 읽음. 열 이름 추측(정규식)은 PROP_RX 한 곳에만 — 선언이 다 들어가면 여기서 지움(대표 261214 ②).
  //   앞 12종 = 새 부품 없이 되는 것. 사람 · 전화 · 사진 · 파일(기획 1-11 · 1-13 · 1-14)은 뒤쪽 ○새 종류 구역에 값 · 모양 규칙(화면 없이 도는 것)과 마크업 조각 값(tools/parts/tpl/phone-cell · file-cell)이 있음.
  PROPS() { return this._propT || (this._propT = {
    '글': { t: 'text' }, '숫자': { t: 'num' }, '금액': { t: 'num', unit: '원' }, '날짜': { t: 'date' }, '기간': { t: 'range' }, '시간': { t: 'time' },
    '선택': { t: 'sel' }, '여러 선택': { t: 'msel' }, '상태': { t: 'sel', badge: true }, '체크': { t: 'toggle' }, '연결': { t: 'sel', ref: true }, '계산': { t: 'num', ro: true },
    '사람': { t: 'sel', person: true }, '전화': { t: 'text', phone: true }, '사진': { t: 'img' }, '파일': { t: 'text', file: true }, '긴 글': { t: 'text', long: true } }); }
  /* 필터 연산 = 안쪽 꼴마다(지금 화면과 같은 넷 — 여러 선택 · 시간 · 체크 연산은 기획 문서 규칙, 필터 창 부품 확인 뒤 여기에 더함) */
  PROP_OPS() { return { text: ['포함', '이다', '아님', '비어 있음'], num: ['같음', '이상', '이하', '사이'], date: ['이후', '이전', '기간'], sel: ['이다', '아님'] }; }
  /* 열 이름 추측 — 옮기는 동안만. 요일 · 달 · 학년은 선택(옵션 칩)으로 옮김(대표 261214 ⑥). staff = 사람(직원) 칸 · ref = 기준정보 글 칸(칩 아님) · cls = 클래스 점 · end = 캘린더 끝 날 · kind = 캘린더 종류 칸 */
  PROP_RX() { return this._propRx || (this._propRx = { staff: /^(작성자|담당|담당자|담당 강사|강사|직원|발송자|쓴 사람|보낸 사람)$/, ref: /^(클래스|교재|출판사|학교|강의실|관|대상 클래스|장소)$/, cls: /^(클래스|수업|반)$/, end: /끝|종료|종강/, kind: /^(종류|구분)$/ }); }
  /* '금액(합계 없음, 명)' → { k: '금액', o: ['합계 없음', '명'] } */
  propParse(p) { const m = /^\s*([^()]+?)\s*(?:\((.*)\))?\s*$/.exec(String(p || '')); return m ? { k: m[1], o: (m[2] || '').split(/[,·]/).map((x) => x.trim()).filter(Boolean) } : { k: '', o: [] }; }
  /* 선언 펴기(한 번만, 같은 칸을 두 번 불러도 같음). 이미 적힌 옛 꼴(type 등)은 덮지 않음 — 둘 다 적힌 칸은 옛 꼴이 이김 */
  /* 상태 = 고정색(대표 261214): 값마다 정해진 색, ⋯ 색 창은 '이 색은 상태가 정합니다'로 막음(색 창의 cfix 길). 선언 · 옛 badge 칸 모두 */
  propFix(c) { if (c && c.badge && c.cfix == null) c.cfix = '상태'; return c; }
  propDecl(c) { if (!c || !c.prop || c._propDecl) return c; const P = this.propParse(c.prop), D = this.PROPS()[P.k];
    if (!D) throw new Error('속성 ' + (c.name || '') + ': 모르는 이름표 ' + P.k + ' (' + Object.keys(this.PROPS()).join(' · ') + ')');
    c._propDecl = P.k; if (!c.type) c.type = D.t; if (D.badge && c.badge == null) c.badge = true; if (D.ref && c.ref == null) c.ref = true; if (D.ro && c.ro == null) c.ro = true;
    const unit = P.o.find((x) => !/^합계/.test(x)) ; if (D.t === 'num' && c.numUnit == null && (D.unit || unit)) c.numUnit = D.unit || unit;
    if (P.o.includes('합계 없음') && c.sum == null) c.sum = false; if (D.file && c.file == null) c.file = true; if (D.long && c.long == null) c.long = true; if (D.person || D.phone || D.file || P.k === '사진') this.propDeclNew(c, P, D); return this.propFix(c); }
  /* 새 종류 4개(사람 · 전화 · 사진 · 파일)의 옵션 → 칸 꼴. 이미 적힌 값은 덮지 않음 */
  propDeclNew(c, P, D) { const O = P.o, has = (x) => O.includes(x);
    if (D.person) { const k = O.find((x) => x === '직원' || x === '학생') || '직원'; if (c.link == null) c.link = k; if (k === '직원' && c.staff == null) c.staff = true; if (has('자동') && c.ro == null) c.ro = true; if (has('여럿') && c.many == null) c.many = true; }
    if (D.phone) { if (has('가림') && c.mask == null) c.mask = true; if (c.ph == null) c.ph = '예: 010-0000-0000'; }
    if (P.k === '사진') { if (has('네모') && c.square == null) c.square = true; if (c.accept == null) c.accept = 'image/*'; }
    if (D.file) { const ex = O.filter((x) => !['여럿', '자동'].includes(x)); if (c.accept == null && ex.length) c.accept = ex.map((x) => x.toLowerCase()); if (has('여럿') && c.many == null) c.many = true; } }
  /* 이 칸의 이름표(선언이 없으면 옛 꼴에서) */
  propOf(c) { if (!c) return '글'; if (c._propDecl) return c._propDecl; if (c.prop) return this.propParse(c.prop).k;
    const t = c.type, R = this.PROP_RX(), n = c.name || '';
    if (c.calc || c.roll || c.via) return '계산'; if (t === 'toggle') return '체크'; if (t === 'msel' || c.multi) return '여러 선택'; if (t === 'range') return '기간'; if (t === 'time') return '시간'; if (t === 'date') return '날짜'; if (t === 'img') return '사진'; if (c.file) return '파일';
    if (t === 'num') return c.numUnit === '원' || c.fmt === 'won' ? '금액' : '숫자';
    if (t === 'sel') { if (c.badge) return '상태'; if (c.staff || c.person || c.link === '학생' || R.staff.test(n)) return '사람'; if (c.ref || R.ref.test(n)) return '연결'; return '선택'; }
    if (c.long) return '긴 글'; if (c.phone || String(c.key || '').indexOf('gp:') === 0) return '전화'; return '글'; }
  /* 정렬 · 거르기 · 합계가 읽는 숫자(글에 붙은 쉼표 · 단위는 뺌) */
  propNum(t) { return Number(String(t == null ? '' : t).replace(/[^0-9.-]/g, '')); }
  /* 합계 줄에 더하는 칸 = 숫자 꼴이고 합계 없음이 아닌 칸 */
  propSum(c) { return !!c && c.type === 'num' && c.sum !== false; }
  /* 칩 색 규칙(대표 261220 '옵션에서 정한 색이 어디서나 같은 색'): 상태 = 값마다 정해진 고정색(명세 chip/optChip).
     고르기 칸 = 그 칸의 옵션 목록 색 — ① 명세가 준 옵션 색(optColOf · 연결 목록, 표시 _opt) ② 칸 선언 opt:'목록 이름' 또는 칸 이름과 같은 옵션 목록(optColOf). 처음 색도 그대로 보이고, 이름이 같아도 목록이 다르면 따로.
     목록이 없는 칸 = 칸이 가진 원본 색, 없으면 회색. 화면별 ⋯ 색 저장(hada-v3-optc)은 지움(대표 261220) */
  optGrey() { return ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧']; }   /* 색 없는 값의 회색 칩 한 쌍(표 칸 · 고르기 창 · 정보 탭 같은 것) */
  propChipOf(col, v, orig) { const G = this.optGrey(), c = ((this.COLS && this.COLS()) || []).concat((this.SPEC && this.SPEC().cols) || []).find((y) => y && y.name === col);
    if (c && this.colSt(c)) return this.stChip(this.colSt(c), v) || G;   /* 상태 칸 = 상태 장부 뜻의 색(필터칩 · 범례) */
    if (c && c.badge) { const d = this.optChipOf ? this.optChipOf(col, v) : null; return orig || d || G; }
    if (c && c.color) return this.optClr(v) || orig || G;   /* 색 칸(명세 color:true): 값 = 색 이름 → 값 표(OPTPAL) 색 한 길 — 클래스 · 강의실 · 시즌 같은 길(대표 261215 '색은 하나로') */
    const L = this.propOptList(c, col, v); if (L) { const o = this.optColOf(L, v); if (o) return o; }   /* 옵션 목록이 있는 칸 = 늘 '보이는 값'의 색을 옵션 원본에서(대표 261220 '전화 색이 3개' — 화면이 준 색(orig)은 고치기 전 줄 값으로 찾은 것이라 뒤로) */
    if (orig && orig._opt) return orig;
    if (L) return G;
    if (orig) return orig;   /* 옵션 목록 · 상태 장부가 아닌 칸 = 그 칸이 가진 원본 색(시즌 줄 색 · 기간처럼) — 옛 ⋯ 색 저장(hada-v3-optc)은 지움(대표 261220) */
    return G; }
  /* 고르기 칸 → 옵션 목록 이름: 칸 선언 opt:'목록' 먼저, 없으면 칸 이름과 같은 옵션 목록. 없으면 '' */
  /* 칸이 두 목록을 읽는 경우(opt: ['학원 일정 종류', '업무 일정 종류'] — 대표 261220 '모든 값은 연결') = 그 값이 든 목록, 값을 모르면 첫 목록 */
  propOptList(c, col, v) { if (c && Array.isArray(c.opt)) { const st = this.optSt ? this.optSt() : null, has = (t) => (this.optD0 && this.optD0()[t]) || (st && st.opt && st.opt[t]), T = c.opt.map((n) => (this.optTab ? this.optTab(n) : n)).filter(has); if (v == null || v === '') return T[0] || ''; return T.find((t) => this.optL(t).some((x) => x && String(x.n) === String(v))) || T[0] || ''; } return this.propOptList1(c, col); }
  propOptList1(c, col) { const K = this.PS ? ((this.PS() || {}).links || {})[col] : null, n = (c && c.opt) || (K && K[0] === 'opt' ? K[1] : col), t = this.optTab ? this.optTab(n) : n, st = this.optSt ? this.optSt() : null; return ((this.optD0 && this.optD0()[t]) || (st && st.opt && st.opt[t])) ? t : ''; }
  /* ── 연결 표시 규칙(대표 261214 '특수 속성' — 대상 9 · 전체 꼴 / 짧은 꼴, 자리가 고름) ──
     propLinkKind(칸) = 학생 · 클래스 · 직원 · 학부모 · 관 · 수업 · 교재 · 학교 · 날짜 | ''  (선언 prop '연결(학생)' 또는 옛 꼴에서)
     propLink(종류, 값, 줄, 짧게?) → { pre: { t: 'dot'|'av'|'img'|'badge', c?, src?, txt? } | null, name, tail } — 전체 꼴 = 꾸밈 + 이름 + 꼬리, 짧은 꼴 = 꾸밈 + 이름(학생은 이름만 · 수업은 색 점 + 시간 · 날짜는 그대로) */
  propLinkKind(c) { if (!c) return ''; if (c.link) return c.link; if (c.prop) { const P = this.propParse(c.prop); if (P.k === '연결' && P.o[0]) return P.o[0]; if (P.k === '날짜') return '날짜'; }
    const n = c.name || ''; if (c.type === 'date') return '날짜'; if (this.stuColQ && this.stuColQ(n)) return '학생'; if (c.staff || c.person || this.PROP_RX().staff.test(n)) return '직원'; if (c.cls || (c.cls !== false && this.PROP_RX().cls.test(n))) return '클래스';
    if (n === '학교') return '학교'; if (n === '관') return '관'; return ''; }
  /* 날짜 전체 꼴: 2026.12.18(금) · 시각이 있으면 2026.12.18(금) 09:05. 날짜 꼴이 아니면 null(그대로 그림) */
  propDateShow(v) { const m = /^\s*(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:\s+(\d{1,2}:\d{2}))?\s*$/.exec(String(v == null ? '' : v)); if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]), t0 = new Date(), t = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate()), dd = Math.round((d - t) / 864e5), W = '일월화수목금토'[d.getDay()];
    const f2 = (n) => (+n < 10 ? '0' : '') + (+n), day = d.getFullYear() + '.' + f2(d.getMonth() + 1) + '.' + f2(d.getDate());   /* 절대 날짜만 — 오늘 · 내일 · 어제 안 씀(대표 261214) · 꼴 하나 YYYY.MM.DD(요일) HH:mm 24시(대표 261217) */
    return day + '(' + W + ')' + (m[4] ? ' ' + m[4].replace(/^(\d):/, '0$1:') : ''); }
  /* 피드 꼴(기록 피드 · 댓글 · 채팅 스레드 — 시간순으로 흐르는 보기만): 절대 날짜 뒤 괄호로 상대 — '12/16(수) 14:05 (방금)' · '12/15(화) (어제)'. 방금 = 같은 날 · 시각이 1분 안(now = 밀리초, 안 주면 지금). 상대가 없으면 절대 그대로 */
  /* ── 특수 속성 표지(대표 261220 '아이콘만 갈아 끼우는 게 아니라 색 규칙') = 그 메뉴의 아이콘 + 원본 색, 한 곳 ──
     propMark(종류, 값) → { d: 메뉴 아이콘 길, bg, ink }. 아이콘 원본 = 사이드 메뉴(p21-menu, 관리자가 바꾼 것 먼저). 색 원본 = 원본 표 한 곳(결정 넘겨받은-색):
     학교 · 학년 = 옵션 '학교 구분' 색(학년은 학교 › 학년의 학교 구분, 비면 회색 = N수) · 학생 = 사람 색(강조). 그 밖 종류는 붙이는 판에서 더함 */
  markMenuOf() { return { 학교: ['학교', '학교'], 학년: ['학교', '학년'], 학생: ['학생', '학생 목록'], 클래스: ['클래스', '클래스'], 수업: ['수업', '수업일정'], 교재: ['라이브러리', '교재'], 강의실: ['클래스', '강의실'], 직원: ['직원', '직원'] }; }
  markD(kind) { if (kind === '수강') return 'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M4.5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M17 11L19 13L23 9';   /* 수강 계열 = user-check(대표 261220) — 메뉴 아이콘이 아니라 고정 그림 */ const P = this.markMenuOf()[kind]; return P ? this.markDOf(P[0], P[1]) : ''; }
  markDOf(g, sub) { const P = [g, sub]; const M = this._frMenu || [], gi = M.findIndex((x) => x[0] === P[0]), L = gi < 0 ? [] : (M[gi][1] || []), si = L.findIndex((x) => x[0] === P[1]); if (si < 0) return ''; const u = typeof this.mnIcAll === 'function' ? this.mnIcAll()[gi + ',' + si] : null; return (u && u.d) || L[si][1] || ''; }
  markLs(k) { try { return JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem(k)) || 'null'); } catch (e) { return null; } }
  /* 값(학교 구분 이름 · 학교 이름 · 학년 이름) → 학교 구분 이름. 모르면 '' */
  markLvName(kind, v) { const t = String(v == null ? '' : v).trim(), F = { 초: '초등학교', 중: '중학교', 고: '고등학교' }, ALL = ['유치원/어린이집', '초등학교', '중학교', '고등학교']; if (!t) return ''; if (ALL.indexOf(t) >= 0) return t;
    if (kind === '학년') { const st = this.markLs('hada-v3-opt'), g = ((st && st.grade && st.grade['학년']) || []).find((x) => x && x.n === t); if (g && g.lv) return F[g.lv] || g.lv; const m = /^(초|중|고)\d/.exec(t); return m ? F[m[1]] : ''; }
    const L = this.markLs('hada-v3-schools'), sc = (Array.isArray(L) ? L : []).find((x) => x && x.name === t), lv = (sc && sc.level) || ''; return F[lv] || (ALL.indexOf(lv) >= 0 ? lv : '') || F[this.propSchoolLv(t)] || ''; }
  markLvClr(lv) { const G = ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; if (!lv) return G; return (typeof this.optColOf === 'function' && this.optColOf('학교 구분', lv)) || G; }   /* 학교 구분 색 = 옵션 원본 한 곳(optColOf) — 따로 읽던 사본 걷음(대표 261220 한 길) */
  markClr(kind, v) { if (kind === '학교' || kind === '학년') return this.markLvClr(this.markLvName(kind, v)); if (kind === '학생') { const t = String(v == null ? '' : v), F = { 초: '초등학교', 중: '중학교', 고: '고등학교' }; let lv = this.markLvName('학년', t); if (!lv) { const m = /(초|중|고)\d\)?$/.exec(t.trim()); if (m) lv = F[m[1]]; } if (!lv && typeof this.rows === 'function') { let R = []; try { R = this.rows() || []; } catch (e) { R = []; } const nm = t.split('(')[0].trim(), x = R.find((q) => q && q.name === nm), MK = (this.SPEC() || {}).mark; if (x && MK && MK.noSt && typeof this.iconColor === 'function') return this.iconColor(x);   /* 학생 = 상태 색(대표 261220) — 학생 줄을 가진 화면에서만 찾을 수 있음 */ if (x && x.grade) lv = this.markLvName('학년', x.grade); } if (!lv && typeof this.stuIdx === 'function') { let I = []; try { I = this.stuIdx() || []; } catch (e) { I = []; } const p = this.stuSplit ? this.stuSplit(t) : { name: t.trim(), k: '' }, nm = p.name.split('(')[0].trim(), x = (p.k && I.find((y) => y.k === p.k)) || I.find((y) => y.name === t.trim()) || I.find((y) => y.name === nm); if (x && x.grade) lv = this.markLvName('학년', x.grade); }   /* 학생 줄이 없는 화면(상담 · 수강 · 청구 … 의 학생 칸) = 학생 색인(stuIdx)에서 학년을 찾음 — 이름만 받아 회색으로 떨어지던 뿌리(대표 261222 아이콘 기준) */ return this.markLvClr(lv); }   /* 학생 색 = 학년 → 학교 구분 색(주인의 색). 값 = 학년 · '이름(학교학년)' · 이름 */
    if (kind === '직원') return ['⟦값:강조-연한바탕⟧', '⟦값:강조-진함⟧']; return ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; }
  /* 머리(개별 페이지 · 보조창)의 얼굴: 색 = 줄기 주인의 색, 아랫줄 = 소속 둘까지 — 명세 mark { clr(줄) → [바탕, 선], aff(줄) → [글…] } (기준 아이콘-제목-경로 3 · 4장) */
  markHead(r) { const M = this.SPEC().mark || null; if (!M) return null; let c = null, a = []; try { c = M.clr ? M.clr(r) : null; a = (M.aff ? M.aff(r) : []) || []; } catch (e) { c = null; a = []; } const G = ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; const two = (L) => (L || []).map((x) => (x && typeof x === 'object' ? { t: String(x.t == null ? '' : x.t).trim(), go: x.go && x.go.row ? { menu: x.go.menu, row: String(x.go.row) } : null } : { t: String(x == null ? '' : x).trim(), go: null })).filter((x) => x.t).slice(0, 2);
    let t = '', e = null; try { t = M.title ? String(M.title(r) || '').trim() : ''; e = M.ext ? (M.ext(r) || []) : null; } catch (x) { t = ''; e = null; }
    const HP = typeof window !== 'undefined' ? window.hadaPage : null, KN = HP && HP.emb ? (HP.rules || []).map((q) => String(Array.isArray(q[2]) ? (q[2].length === 1 ? q[2][0] : '') : q[2] == null ? '' : q[2]).split('\u2063')[0].trim()).filter(Boolean) : [];   /* 끼운 자리(개별 페이지 탭)가 이미 아는 소속(그 자리를 거른 값)은 아랫줄에서 뺌 */
    return { bg: (c || G)[0], ink: (c || G)[1], sub: two(a.filter((x) => KN.indexOf(String(x && typeof x === 'object' ? x.t : x == null ? '' : x).trim()) < 0)), title: t, ext: e ? two(e) : null }; }
  /* 명세 mark 더하기(대표 261221 단추 자리 시안 2판 ② — 깊은 자료): title(줄) = 머리 윗줄 글(없으면 줄 이름) · ext(줄) = 개별 페이지 아랫줄(경로가 주인을 말하니 소속 대신 덧붙일 것 둘, 없으면 aff) */
  /* 소속 줄 그릴 값: [{ t, sep(앞 가운뎃점), lk(눌림), dec, cur, go }] — 누르면 그 개별 페이지로(infGo와 같은 길). 머리 · 보조창 머리가 같이 씀 */
  markSubs(L) { return (Array.isArray(L) ? L : []).filter((x) => x && x.t).slice(0, 2).map((x, i) => { const lk = !!(x.go && x.go.row && typeof this.infGo === 'function'); return { t: x.t, sep: i > 0, lk, dec: lk ? 'underline' : 'none', cur: lk ? 'pointer' : 'default', go: (ev) => { if (!lk) return; if (ev && ev.stopPropagation) ev.stopPropagation(); this.infGo(x.go, null); } }; }); }
  propMark(kind, v) { const c = this.markClr(kind, v); return { d: this.markD(kind), bg: c[0], ink: c[1] }; }
  /* 학교 꼬리표 = 학교급 한 글자(초 · 중 · 고) */
  propSchoolLv(n) { const t = String(n || ''); return /초등학교$|초$/.test(t) ? '초' : /중학교$|중$/.test(t) ? '중' : /고등학교$|고$/.test(t) ? '고' : ''; }
  propLink(k, v, r, short) { const t = String(v == null ? '' : v).trim(); if (!t) return null;
    if (k === '학생') { const p = this.stuSplit ? this.stuSplit(t) : { name: t }; return { pre: null, name: p.name, tail: short ? '' : (this.stuMeta ? this.stuMeta(t) : '') }; }
    if (k === '클래스') return { pre: { t: 'dot', c: this.valMake ? this.valMake('dot', t).cdot : '' }, name: t, tail: '' };
    if (k === '직원') return { pre: { t: 'av', txt: t.slice(0, 1) }, name: t, tail: '' };
    if (k === '학교') return { pre: null, name: t, tail: '' };   /* 학교 뒤 초 · 중 · 고 글은 뺌 — 아이콘 색이 학교 구분을 말함(대표 261220) */
    if (k === '관') return { pre: { t: 'badge', txt: t.slice(0, 1) }, name: t, tail: '' };
    if (k === '날짜') { const s = this.propDateShow(t); return { pre: null, name: s || t, tail: '' }; }
    if (k === '학부모') { const rel = r && (r.rel || r.relation) || '', ch = r && (r.child || r.stu) || ''; return { pre: null, name: t, tail: short ? '' : [rel, ch ? '(' + ch + ')' : ''].filter(Boolean).join(' ') }; }   /* 관계 · 자녀 필드가 없으면 이름만 */
    return { pre: null, name: t, tail: '' }; }
  /* 글 + 꼬리로 그리는 전체 꼴(표 칸 · 보조창 속성 줄 · 입력창이 같이 부름): 날짜 · 학교 · 학생. 클래스 점 · 직원 아바타는 각 자리의 기존 조각(valMake dot · av)이 그림. 명세 색 · 단추 · 상태 칸은 건드리지 않음 → { name, tail } | null */
  /* 짧은 꼴(대표 261214 ③ — 자리가 좁은 곳: 카드 제목 · 피드 · 대시 · 매트릭스 머리 · 폰 · 좁은 칸): propLink(k, v, r, true)의 이름만(꼬리 없음). 종류를 모르면 값 그대로 */
  propShort(k, v, r) { const t = String(v == null ? '' : v); if (!k || !t.trim()) return t; const L = this.propLink(k, t, r, true); return L ? L.name : t; }
  /* 줄 이름(이름 칸) 짧은 꼴 — 이름 칸 종류 = 명세 tnLink → 없으면 이름 칸 이름(SPEC().tn)으로 */
  propTitleShort(v, r) { const P = this.SPEC ? this.SPEC() : {}, k = P.tnLink || this.propLinkKind({ name: P.tn || '' }); return this.propShort(k, v, r); }
  /* 날짜 꼴 글이면 짧은 날짜(어제 · 오늘 · 내일 + 요일, 12/18(금)), 아니면 그대로 — 종류 선언이 없는 짧은 자리(대시 보조 글 · 폰 값)용 */
  propShortAuto(v) { const t = String(v == null ? '' : v); return this.propDateShow(t) || t; }
  propLinkText(c, v, r) { if (!c || c.chip || c.btn || c.badge || c.acts || c.optChip) return null; const k = this.propLinkKind(c); if (k !== '날짜' && k !== '학교' && k !== '학생') return null; const L = this.propLink(k, v, r); return L ? { name: L.name, tail: L.tail } : null; }
  /* 표 칸(mkCell)이 묻는 곳 — 이어진 값(학교 · 학생 · 클래스 · 직원 · 교재)은 mkCell이 이어진 값 부품(lxOf)으로 먼저 그리므로 날짜 · 관만 */
  propLinkCell(r, a, c) { const k = this.propLinkKind(c);
    if (k === '관' && c && !c.chip && !c.btn && !c.badge) { const t = this.attrText(r, a); if (!t) return null; return { isP: true, pp: [{ t, rd: '⟦값:모서리-작은⟧px', ini: t.slice(0, 1), bgi: 'none', bg: '⟦값:강조-연한바탕⟧', ink: '⟦값:강조⟧', sz: 20, fs: 11, cur: 'inherit', tip: '', go: () => {} }] }; }   /* 관 = 머리글자 배지(모서리-작은) + 이름 — 아바타 조각에 모서리만 바꿔 씀(대표 261214 ⑤) */
    if (k !== '날짜') return null; const L = this.propLinkText(c, this.attrText(r, a), r); return L ? { isX: true, text: L.name, meta: L.tail } : null; }
  /* 이름 칸 꼬리(표 isN · 대표 261214 ②): 이름 칸이 학생이면 학교 · 학년, 학교면 초 · 중 · 고. 이름 칸 종류 = 명세 tnLink('학생' 등) → 없으면 이름 칸 이름(SPEC().tn)으로 */
  ttlOf(r) {   /* 줄 제목 = 큰 글씨 무엇 + 작은 글씨 누구 · 언제(대표 261217 '진행시켜' — 서버 제목 틀의 두 부분): 명세 ttl { t: [칸 이름 | '@'(줄 이름)], tSuf?, strip?(앞에서 뺄 칸), tDef?, s: [칸 이름 | '@'] } — 화면 표시만, 줄 이름(저장 열쇠)은 그대로 */
    const D = this.SPEC().ttl; if (!D || !r || !r.name) return null;
    const val = (k) => (k === '@' ? String(r.name) : String(this.attrShow(r, k) || '').trim()), J = (L) => (L || []).map(val).filter(Boolean);
    let t = J(D.t).join(' '); if (D.strip) { const x = val(D.strip); if (x && t.indexOf(x) === 0) t = t.slice(x.length).trim(); } if (t && D.tSuf) t += D.tSuf; if (!t) t = D.tDef || String(r.name);
    const s = J(D.s).filter((x) => x !== t && t.indexOf(x) < 0).join(' · '); return { t, s }; }
  propNameTail(r) { { const T = this.ttlOf(r); if (T) return { nName: T.t, nMetaOn: !!T.s, nMeta: T.s }; } const P = this.SPEC(), k = P.tnLink || this.propLinkKind({ name: P.tn || '' }); if (!r || !r.name || (k !== '학생' && k !== '학교')) return {}; const L = this.propLink(k, r.name, r); return L && L.tail ? (k === '학생' ? { nMetaOn: false, nMeta: '', nName: L.name + '(' + L.tail + ')' } : { nMetaOn: true, nMeta: L.tail, nName: L.name }) : {}; }
  /* 확인창 대상 이름(대표 261214 ④): 대상 종류(whoK, 없으면 whoT 낱말)가 학생 · 학교 · 학부모면 이름 뒤 꼬리까지 글로(확인창은 글 한 줄) — 표 · 보조창과 같은 propLink */
  propWhoList(k, L) { const K = String(k || ''); if (!['학생', '학교', '학부모'].includes(K)) return L; return L.map((n) => { const x = this.propLink(K, n); return x ? x.name + (x.tail ? (K === '학생' ? '(' + x.tail + ')' : ' ' + x.tail) : '') : n; }); }
  // ── ○새 종류: 사람 (기획 1-11) — 화면 없이 도는 값 · 모양 규칙. 서버 값 꼴은 그대로(이름 글 또는 쉼표로 이은 이름들, 열쇠 저장은 서버가 열쇠를 줄 때 부르는 쪽 몫) ──
  /* 사람 칸의 대상 종류 = 직원 | 학생 (선언 사람(학생) · 옛 꼴은 학생 칸 이름) */
  propPersonKind(c) { const k = c && (c.link || (c.prop && this.propParse(c.prop).o.find((x) => x === '직원' || x === '학생'))); return k === '학생' ? '학생' : (k === '직원' || (c && c.staff) ? '직원' : (this.stuColQ && c && this.stuColQ(c.name || '') ? '학생' : '직원')); }
  /* 값 → 사람 이름들(여럿 = 쉼표 · 가운뎃점 · 줄 나눔) */
  propPersonList(v, many) { const t = String(v == null ? '' : v).trim(); if (!t) return []; return (many ? t.split(/[,·\n]/) : [t]).map((x) => x.trim()).filter(Boolean); }
  /* 그만둔 사람인가 — 서버 칸 staff.left_on(날짜, 값이 있으면 그만둠, 대표 261214). o.staff = 직원 줄들 [{ name, left_on }] 또는 o.gone = (이름) => 참/거짓 · 이름 목록(학생 퇴원은 호출하는 쪽이 알려 줌). 꼬리 글 = 직원 퇴사 · 학생 퇴원 */
  propPersonGone(k, n, o) { const g = o && o.gone, S = o && o.staff; if (k === '직원' && Array.isArray(S)) { const x = S.find((y) => y && y.name === n); if (x) return !!x.left_on; } return !!(g && (typeof g === 'function' ? g(n) : Array.isArray(g) && g.includes(n))); }
  /* 칸 하나 → { items: [{ name, pre('av'|null), tail, gone, goneT }], more(+n 수), moreT } — 여럿이면 셋까지 아바타를 겹쳐 보이고 나머지는 +n(기획 3장).
     직원 = 아바타 + 이름 · 학생 = 이름 + 학교 · 학년(짧게 = 이름만 · 폰 카드는 아바타 + 이름, 꼬리 숨김) */
  propPersonShow(c, v, r, o) { const k = this.propPersonKind(c), L = this.propPersonList(v, !!(c && c.many)), short = !!(o && o.short), N = 3;
    const items = L.slice(0, N).map((n) => { const p = this.propLink(k, n, r, short) || { pre: null, name: n, tail: '' }, gone = this.propPersonGone(k, n, o), gt = gone ? (k === '학생' ? '퇴원' : '퇴사') : '';
      return { name: p.name, pre: k === '직원' ? p.pre : null, tail: gone ? gt : (p.tail || ''), gone, goneT: gt, ink: gone ? '⟦값:회색-6|글자⟧' : '' /* 상태-끝 자리 */ }; });
    return { k, items, more: Math.max(0, L.length - N), moreT: L.length > N ? '+' + (L.length - N) : '', many: L.length > 1, empty: !L.length }; }
  /* 사람 필터(기획 2장): 이 사람 · 아님 · 나 · 비어 있음. rule = [칸, 연산, 값] · me = 로그인한 사람 이름 */
  propPersonOps() { return ['이다', '아님', '나', '비어 있음']; }
  propPersonHit(op, v, want, me, many) { const L = this.propPersonList(v, many), w = op === '나' ? me : want; if (op === '비어 있음') return !L.length; if (op === '이다') return L.includes(w); if (op === '아님' || op === '나 아님') return !L.includes(w); if (op === '나') return !!me && L.includes(me); return true; }
  /* 정렬 값 = 이름 가나다(여럿은 첫 사람), 빈 값은 맨 뒤 */
  propPersonSort(v, many) { const L = this.propPersonList(v, many); return L.length ? L[0] : null; }
  propPersonCmp(a, b) { const x = this.propPersonSort(a, true), y = this.propPersonSort(b, true); if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return x.localeCompare(y, 'ko'); }
  /* 보기 켜짐: 사람(직원) + 날짜 = 캘린더 겹침 후보 */
  propPersonCalWho(cols) { const L = cols || []; return L.some((c) => c && this.propOf(c) === '사람' && this.propPersonKind(c) === '직원') && L.some((c) => c && (this.propOf(c) === '날짜' || this.propOf(c) === '기간')); }
  /* 좁은 화면 숨김 순위(1이 끝까지 남음): 사람 2 · 학생 칸 1 */
  propPersonRank(c) { return this.propPersonKind(c) === '학생' ? 1 : 2; }
  // ── ○새 종류: 전화 (기획 1-13) — 저장 = 숫자만(하이픈 없이), 표시할 때 꼴 맞춤. 정렬 · 필터는 글과 같음(PROP_OPS는 B 갈래 몫) ──
  /* 저장 글: 숫자만(+82는 0으로) */
  propPhDigits(v) { let d = String(v == null ? '' : v).replace(/[^0-9+]/g, ''); if (d.indexOf('+82') === 0) d = '0' + d.slice(3); return d.replace(/\D/g, '').slice(0, 11); }
  /* 보이는 꼴: 010-0000-0000(11자리) · 010-000-0000(10자리) · 치는 중이면 가는 데까지 하이픈 */
  propPhShow(v) { const d = this.propPhDigits(v); if (d.length <= 3) return d; if (d.length <= 7) return d.slice(0, 3) + '-' + d.slice(3); if (d.length === 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6); return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7); }
  /* 꼴이 맞나 — 01로 시작 · 10~11자리. 틀려도 저장은 받고 칸 옆에 확인 필요만(기획 2장) */
  propPhOk(v) { const d = this.propPhDigits(v); return !d || (/^01/.test(d) && d.length >= 10); }
  /* 가림: 가운데 네 자리를 별로 — 010-****-0000 */
  propPhMask(v) { const d = this.propPhDigits(v); if (d.length < 10) return this.propPhShow(d); const e = d.slice(-4), m = d.slice(3, d.length - 4).replace(/./g, '*'); return d.slice(0, 3) + '-' + m + '-' + e; }
  /* 끝 네 자리로 찾기 — 필터 '포함'이 숫자만 · 하이픈 있는 글 둘 다 맞게 */
  /* 전화 칸 마크업 조각(tools/parts/tpl/phone-cell.html) 값 — c = 칸 · v = 저장 값 · o = { can: 권한 있는 사람인가(가림 풀기), seen: 눌러 보는 중, phone: 폰인가, hover } */
  propPhVals(c, v, o) { o = o || {}; const d = this.propPhDigits(v), masked = !!(c && c.mask) && !(o.can && o.seen);
    return { on: !!d, t: d ? (masked ? this.propPhMask(d) : this.propPhShow(d)) : '', warn: !this.propPhOk(d) /* 상태-경고 자리 */, warnT: '확인 필요', masked, canSee: masked && !!o.can, seeT: '보기',
      tel: o.phone && d ? 'tel:' + d : '', telOn: !!d && !masked, smsOn: !!d && !masked, telT: '전화', smsT: '문자', sms: { confirm: true, to: d } }; }
  /* 좁은 화면 숨김 순위 4 */
  // ── ○새 종류: 사진 · 파일 (기획 1-14, 한 모듈 · 이름표 둘) — 저장 자리(서버)는 서버 문서 그대로. 값 = 사진은 그림 주소 글(없으면 비어) · 파일은 { n 이름, s 바이트 } 목록 또는 이름 글(쉼표 · 줄 나눔) ──
  /* 파일 값 → [{ n, ext, s }] */
  propFiles(v) { if (v == null || v === '') return []; const L = Array.isArray(v) ? v : (typeof v === 'string' ? v.split(/[,\n]/) : [v]);
    return L.map((x) => { const o = typeof x === 'object' && x ? x : { n: String(x).trim() }; const n = String(o.n == null ? (o.name || '') : o.n); return n ? { n, ext: (n.indexOf('.') > 0 ? n.split('.').pop() : '').toLowerCase(), s: Number(o.s == null ? o.size : o.s) || 0 } : null; }).filter(Boolean); }
  /* 크기 글: 12KB · 1.4MB (0이면 빈 글) */
  propFileSize(s) { s = Number(s) || 0; if (!s) return ''; return s < 1024 * 1024 ? Math.max(1, Math.round(s / 1024)) + 'KB' : (Math.round(s / 104857.6) / 10) + 'MB'; }
  /* 확장자 → Feather 아이콘 이름 */
  propFileIcon(ext) { return /^(jpe?g|png|gif|webp|bmp|heic)$/.test(ext) ? 'image' : /^(pdf|hwp|hwpx|docx?|txt|xlsx?|pptx?|csv)$/.test(ext) ? 'file-text' : 'file'; }
  /* 올리기 선택 꼴(field-lib filePick · fileDrop에 그대로): 사진 = 그림만 · 파일 = 선언한 확장자(없으면 모두), 여럿 선언일 때만 여럿 */
  propFileOpt(c, o) { const k = this.propOf(c); return Object.assign({ accept: k === '사진' ? 'image/*' : (c && c.accept) || undefined, multiple: k === '사진' ? false : !!(c && c.many), maxMB: (c && c.maxMB) || (k === '사진' ? 5 /* 임시 — 서버에 사진 한도 수치 없음 */ : 20 /* 서버 20971520바이트 */) }, o || {}); }
  /* 올리기 안내 한 줄: 못 쓴 파일이 있으면 개수를 알림 */
  propFileMsg(skip, c) { if (!skip) return ''; const k = this.propOf(c); return k === '사진' ? '그림 파일이 아니거나 너무 큰 파일 ' + skip + '개는 올리지 않았습니다' : '꼴이나 크기가 맞지 않는 파일 ' + skip + '개는 올리지 않았습니다'; }
  /* 올리기: 고르기 창 → 거름 → done(파일들) + 안내. 사진(네모)은 imgShrink({ square })로 가운데를 잘라 줄임 */
  propUpload(c, done) { const k = this.propOf(c), O = this.propFileOpt(c); if (!this.filePick) return;
    this.filePick(O, (P, skip) => { const m = this.propFileMsg(skip, c); if (m && this.notice) this.notice(m); if (!P.length) return;
      if (k === '사진' && this.imgShrink) this.imgShrink(P[0], c && c.square ? { square: 96 } : { max: 800 }, (u) => done([{ n: P[0].name, s: P[0].size, src: u }]));
      else done(P.map((p) => ({ n: p.name, s: p.size, file: p }))); }); }
  /* 표 칸 값: 사진 = 작은 그림(없으면 이름 첫 글자) · 파일 = 아이콘 + 이름, 여럿이면 'n개' */
  propFileVals(c, v, r, o) { o = o || {}; const k = this.propOf(c), nm = String(o.name == null ? (r && r.name) || '' : o.name);
    if (k === '사진') { const src = String(v == null ? '' : v), has = !!src && !o.broken; return { photo: true, on: true, has, src: has ? src : '', ini: nm.slice(0, 1), alt: nm, broken: !!(src && o.broken), loading: !!o.loading, square: !!(c && c.square), person: !!o.person, big: has ? '크게 보기' : '' }; }
    const L = this.propFiles(v), f = L[0]; return { photo: false, on: !!L.length, n: L.length, one: L.length === 1, t: L.length > 1 ? L.length + '개' : f ? f.n : '', ic: f ? this.propFileIcon(f.ext) : 'file', size: L.length === 1 ? this.propFileSize(f.s) : '', loading: !!o.loading, empty: !L.length }; }
  /* 마크업 조각(tools/parts/tpl/file-cell.html)이 읽는 꼴로 마무리 — 아이콘 모양 · 사진 모서리(사람 사진 = 둥근) · 첫 글자 자리 · 올리는 중(o.up 0~100) */
  propFileCell(c, v, r, o) { const x = this.propFileVals(c, v, r, o), F = (typeof window !== 'undefined' && window.HADA_FEATHER) || {}, ic = F[x.ic || 'file']; o = o || {};
    return Object.assign({}, x, { fileOn: !x.photo && x.on, sizeOn: !!x.size, icd: ic ? ic[0] : '', rd: x.person ? '⟦값:모서리-둥근⟧px' : '⟦값:모서리-작은⟧px', iniOn: x.photo && !x.has && !x.broken && !x.loading, brokenT: '그림을 읽지 못했습니다', upOn: o.up != null, up: Math.max(0, Math.min(100, Number(o.up) || 0)), on: x.photo || x.on }); }
  /* 정렬 · 필터: 있음 먼저 · 있음 / 없음 */
  propFileHas(c, v) { return this.propOf(c) === '사진' ? !!String(v == null ? '' : v).trim() : this.propFiles(v).length > 0; }
  propFileCmp(c, a, b) { const x = this.propFileHas(c, a), y = this.propFileHas(c, b); return x === y ? 0 : x ? -1 : 1; }
  /* 켜는 보기: 사진 칸이 하나 이상 = 갤러리(세로 · 가로) · 카드 표지 */
  /* 좁은 화면: 사진은 이름 칸 앞으로 합침 · 파일은 숨김 순위 5 · 폰 카드는 사진 = 왼쪽 그림, 파일 = 숨김 */
  // ── ○새 종류: 긴 글 (기획 1-01 글의 옵션 long을 공용 종류로 — 메모 · 비고 · 특이사항 · 보류 사유). 선언 `prop: '긴 글'` ──
  //   보기: 줄바꿈 그대로, 3줄까지만 보이고 넘으면 '더 보기'(누르면 펼침 · '접기'). 편집: 누르면 여러 줄 입력칸 — 자동 높이 · Shift+Enter 줄바꿈 · 바깥 누름 또는 Ctrl+Enter 저장 · Esc 취소 · 오른쪽 아래 크기 손잡이(세로만, 최소 3줄) · 늘린 높이는 그 칸에 기억(보는 사람별 편의값 localStorage, 열쇠 = 메뉴 + 칸 이름).
  /* 보기 값: { empty, t(보일 글), clip(잘렸나), moreOn, moreT } — N줄 넘는 글만 잘림. 줄 수 · 빈 줄은 글 그대로 셈 */
  propLongView(v, expanded, N) { const t = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/\s+$/, ''), L = t.split('\n'), n = N || 3, over = L.length > n;
    return { empty: !t.trim(), t: over && !expanded ? L.slice(0, n).join('\n') : t, clip: over && !expanded, moreOn: over, moreT: expanded ? '접기' : '더 보기', lines: L.length }; }
  /* 입력칸 키 → 'save'(Ctrl · ⌘ + Enter) · 'cancel'(Esc) · ''(그 밖은 글자 그대로 — Enter · Shift+Enter 모두 줄바꿈) */
  propLongKey(e) { if (!e || e.isComposing || e.keyCode === 229) return ''; if (e.key === 'Escape') return 'cancel'; if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) return 'save'; return ''; }
  /* 늘린 높이 기억: 열쇠 = 메뉴 + 칸 이름. 읽기 · 쓰기 모두 try/catch(막힌 환경에서도 화면은 그대로) */
  propLongHKey(menu, col) { return 'hada-v3-longh:' + String(menu || '') + ':' + String(col || ''); }
  propLongHGet(menu, col) { try { const n = Number(typeof localStorage !== 'undefined' && localStorage.getItem(this.propLongHKey(menu, col))); return n > 0 ? n : 0; } catch (e) { return 0; } }
  propLongHSet(menu, col, h) { try { if (typeof localStorage === 'undefined') return; if (h > 0) localStorage.setItem(this.propLongHKey(menu, col), String(Math.round(h))); else localStorage.removeItem(this.propLongHKey(menu, col)); } catch (e) {} }
  /* 높이 맞춤: 글 높이(scrollHeight)와 기억한 높이 중 큰 쪽, 최소 3줄(min = 3줄 높이 px) */
  propLongFit(el, min, mem) { if (!el || !el.style) return; el.style.height = 'auto'; el.style.height = Math.max(min || 0, mem || 0, el.scrollHeight + (el.offsetHeight - el.clientHeight)) + 'px'; }
  /* 입력칸에 붙이기(칸이 그려진 뒤 한 번): 처음 높이 · 치면 자동 높이 · 손잡이로 끌면 그 높이를 기억 — o = { menu, col, min } → 떼는 함수 */
  propLongBind(el, o) { if (!el || el._plBound) return () => {}; el._plBound = true; o = o || {}; const min = o.min || 88; let mem = this.propLongHGet(o.menu, o.col);
    const fit = () => this.propLongFit(el, min, mem), grown = () => { const h = el.offsetHeight; mem = h > min + 1 && h > el.scrollHeight + 4 ? h : 0; this.propLongHSet(o.menu, o.col, mem); };
    el.addEventListener('input', fit); el.addEventListener('mouseup', grown); el.addEventListener('touchend', grown); fit();
    return () => { el.removeEventListener('input', fit); el.removeEventListener('mouseup', grown); el.removeEventListener('touchend', grown); el._plBound = false; }; }
  /* 입력칸 겉모양(세로로만 끄는 손잡이 · 최소 3줄 · 모서리-작은 · 테두리 강조) — 보조창 · 폼이 같이 씀 */
  propLongCss() { return 'display:block;width:100%;box-sizing:border-box;min-height:88px;padding:⟦값:간격-칸여백⟧px ⟦값:간격-칸여백⟧px;border:0;border-radius:⟦값:모서리-작은⟧px;box-shadow:inset 0 0 0 2px ⟦값:강조⟧;background:⟦값:회색-1⟧;color:⟦값:회색-9⟧;font:inherit;line-height:22px;outline:0;resize:vertical;overflow:auto;'; }
  /* 마크업 조각(tools/parts/tpl/long-text.html) 값 — 보기 · 편집 둘 다. o = { expanded, editing, v, label, ph, moreGo, inKey, inBlur, emptyT } */
  propLongVals(v, o) { o = o || {}; const V = this.propLongView(v, o.expanded);
    return { view: !o.editing, edit: !!o.editing, empty: V.empty, emptyT: o.emptyT || '비어 있음', hasT: !V.empty, t: V.t, moreOn: V.moreOn, moreT: V.moreT, exp: !!o.expanded, moreGo: o.moreGo || (() => {}), v: String(v == null ? '' : v), label: o.label || '', ph: o.ph || '', inKey: o.inKey || (() => {}), inBlur: o.inBlur || (() => {}), css: this.propLongCss() }; }
  // ●속성
