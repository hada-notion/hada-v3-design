  // ○속성
  // ── 속성 모듈(①속성 · 대표 261214, 기획 tools/modules/기획/1-00-개요.md): 칸 '종류 이름표' 한 표 + 이름표마다 안쪽 꼴 · 필터 연산 · 합계 · 정렬 값. 이 파일이 원본 ──
  //   선언: 명세 칸에 prop: '이름표' 또는 '이름표(옵션, 옵션)' 한 줄. 예 { name: '수업일', key, get, prop: '날짜' } · { name: '수강료', prop: '금액' } · { name: '점수', prop: '숫자(점, 합계 없음)' }
  //   propDecl(c)가 decCols(칸 정리 한 곳, COLS가 부름)에서 이름표를 옛 칸 꼴(type · badge · ref · multi · numUnit · sum)로 펴 줌 → 엔진의 나머지는 그대로 읽고 화면 모양은 같음.
  //   prop이 없는 옛 칸은 propOf가 옛 꼴에서 이름표를 읽음. 열 이름 추측(정규식)은 PROP_RX 한 곳에만 — 선언이 다 들어가면 여기서 지움(대표 261214 ②).
  //   이 표의 12종 = 새 부품 없이 되는 것. 사람 · 전화 · 사진/파일은 고르기 · 누름 부품(기획 9장 (c))이 생긴 뒤 넣음(propOf는 지금도 이름은 돌려줌).
  PROPS() { return this._propT || (this._propT = {
    '글': { t: 'text' }, '숫자': { t: 'num' }, '금액': { t: 'num', unit: '원' }, '날짜': { t: 'date' }, '기간': { t: 'range' }, '시간': { t: 'time' },
    '선택': { t: 'sel' }, '여러 선택': { t: 'msel' }, '상태': { t: 'sel', badge: true }, '체크': { t: 'toggle' }, '연결': { t: 'sel', ref: true }, '계산': { t: 'num', ro: true } }); }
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
    if (P.o.includes('합계 없음') && c.sum == null) c.sum = false; return this.propFix(c); }
  /* 이 칸의 이름표(선언이 없으면 옛 꼴에서) */
  propOf(c) { if (!c) return '글'; if (c._propDecl) return c._propDecl; if (c.prop) return this.propParse(c.prop).k;
    const t = c.type, R = this.PROP_RX(), n = c.name || '';
    if (c.calc || c.roll || c.via) return '계산'; if (t === 'toggle') return '체크'; if (t === 'msel' || c.multi) return '여러 선택'; if (t === 'range') return '기간'; if (t === 'time') return '시간'; if (t === 'date') return '날짜'; if (t === 'img') return '사진';
    if (t === 'num') return c.numUnit === '원' || c.fmt === 'won' ? '금액' : '숫자';
    if (t === 'sel') { if (c.badge) return '상태'; if (c.staff || c.person || R.staff.test(n)) return '사람'; if (c.ref || R.ref.test(n)) return '연결'; return '선택'; }
    if (String(c.key || '').indexOf('gp:') === 0) return '전화'; return '글'; }
  /* 정렬 · 거르기 · 합계가 읽는 숫자(글에 붙은 쉼표 · 단위는 뺌) */
  propNum(t) { return Number(String(t == null ? '' : t).replace(/[^0-9.-]/g, '')); }
  /* 합계 줄에 더하는 칸 = 숫자 꼴이고 합계 없음이 아닌 칸 */
  propSum(c) { return !!c && c.type === 'num' && c.sum !== false; }
  /* 칩 색 규칙(대표 261214 최종): 상태 = 값마다 정해진 고정색(명세 chip/optChip · 옵션 색 편집으로 못 바꿈) · 선택 · 여러 선택 = 사용자가 고른 색만, 아니면 회색.
     고른 색 = ① ⋯ 색 창으로 고른 색(hada-v3-optc) ② 설정 › 옵션 저장(hada-v3-opt)에서 처음 값(OPTD)과 다른 색. 처음 값에 붙은 색은 고른 색이 아님(추천안 A) */
  propChipOf(col, v, orig) { const G = ['#EFEEEB', '#4A4842'], c = ((this.COLS && this.COLS()) || []).concat((this.SPEC && this.SPEC().cols) || []).find((y) => y && y.name === col);
    if (c && c.badge) { const d = this.optChipOf ? this.optChipOf(col, v) : null; return orig || d || G; }
    const k = this.optCS()[this.optKey(col, v)]; if (k !== undefined) { const p = this.OPTPAL().find((x) => x[0] === k); if (p) return [p[2], p[3]]; }
    return this.propUserClr(v) || G; }
  /* 설정 › 옵션에서 사용자가 바꾼 색(처음 값과 다른 색)만 — 값 이름으로 찾음, 저장 글이 같으면 한 번만 계산 */
  propUserClr(v) { let raw = ''; try { raw = (typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-opt')) || ''; } catch (e) { raw = ''; } if (!raw) return null;
    if (!this._puc || this._puc.raw !== raw) { const M = {}; try { const st = JSON.parse(raw), O = (st && st.opt) || {}, D = this.OPTD ? this.OPTD() : {}; Object.keys(O).forEach((tab) => { (Array.isArray(O[tab]) ? O[tab] : []).forEach((x) => { if (!x || !x.c || M[x.n] !== undefined) return; const s0 = (D[tab] || []).find((y) => y.n === x.n); if (!s0 || s0.c !== x.c) M[x.n] = x.c; }); }); } catch (e) {} this._puc = { raw, M }; }
    const n = this._puc.M[String(v == null ? '' : v)]; if (!n) return null; const o = this.optBy(n); return o ? [o.bg, o.ink] : null; }
  // ●속성
