  // ○찾아추가
  // ── 찾아 추가하기 한 벌(C-P50 · 대표 261213): 명세 findAdd 한 칸 → 공용 단계 창(찾기 → 확인 → 반 배정). 오른쪽 '이 일이 일으키는 것' 칸(확인창 impact와 같은 꼴). 단계 창 틀은 bulk-lib(bkx)와 같은 공용 단계 창 — 여기는 단계 정의만 ──
  //   명세 findAdd = { id?, title?, noun?('교재' — 창 글에 씀), unit?('개'),
  //     src: 'screen:<메뉴 id>' | 'ls:<저장 열쇠>' | () => 줄[](찾을 목록 · screen이면 줄마다 { 칸 이름: 값 }),
  //     key?:(줄)=>고유 글(기본 nid · id · 이름), line?:{ t:'{칸}', s:'{칸}', b:'{칸}' } | (줄)=>{ t, s?, b? }(찾은 줄 모양 · 기본 t:'{이름}'),
  //     search?:{ label?, ph?, by?:['칸',…] | (줄)=>찾는 글, note?, none?, max?(보일 개수 기본 30) },
  //     pick?:false | true(여러 개 고르기 · 기본 한 개), have?:()=>이미 들어 있는 key 배열(고를 수 없음 '이미 있음'),
  //     assign?:{ to:'반', label?, opts:()=>[{ v, t }] | [글…], req?(기본 참), none?('배정 안 함' 글 — 주면 비움 가능) },
  //     impact?:[{ t:'{n}{unit}을 {to}에 배정', s? }] | (고른 줄[], 배정 값, ctx)=>[{ t, n?, unit?, s? }],
  //     add:(고른 줄[], { to, toT }, ctx)=>void(저장은 메뉴 몫), okT?('○개 추가') }
  //   없는 화면은 그대로 — 열기는 this.findOpen() (명세 findAdd가 있을 때만 · 메뉴 단추 · 흐름 어디서나)
  findD() { return (this.SPEC && this.SPEC().findAdd) || null; }
  findW() { const w = this.state.wz; return w && w.id === 'fnd' ? w : null; }
  findSet(o) { const b = this.findW(); if (!b) return; this.setState({ wz: Object.assign({}, b, o) }); }
  findOpen() { if (!this.findD()) return; this.endNew && this.endNew(); this.setState({ wz: { id: 'fnd', step: 1, q: '', sel: [], vals: {} }, am: false }); }
  findClose() { this.setState({ wz: null }); }
  findGet(x, k) { if (x == null) return ''; if (x[k] != null) return x[k]; let v; try { v = this.attrText ? this.attrText(x, k) : ''; } catch (e) { v = ''; } return v == null ? '' : v; }
  findFill(t, x) { return String(t == null ? '' : t).replace(/\{([^{}]+)\}/g, (m, k) => { const v = this.findGet(x, k); return Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v); }); }
  findRows() {
    const D = this.findD(); if (!D) return []; let L;
    if (typeof D.src === 'function') L = D.src(); else { const sm = String(D.src || '').split(':'), kind = sm.shift(), id = sm.join(':');
      if (kind === 'screen') L = this.scrRows(id); else if (kind === 'ls') { try { const a = JSON.parse(localStorage.getItem(id) || '[]'); L = Array.isArray(a) ? a : []; } catch (e) { L = []; } } else throw new Error('찾아 추가하기 src 꼴 아님: ' + D.src); }
    return (L || []).map((x, i) => { const k = D.key ? String(D.key(x)) : String(x.nid || x.id || x.name || 'i' + i); return { x, k }; });
  }
  findLine(D, x) { if (typeof D.line === 'function') return D.line(x) || {}; const ln = D.line || {}; return { t: this.findFill(ln.t || '{이름}', x), s: ln.s ? this.findFill(ln.s, x) : '', b: ln.b ? this.findFill(ln.b, x) : '' }; }
  // 찾는 글에 맞는 줄(글이 비면 앞에서부터 max개)
  findHits(b) {
    const D = this.findD(), S = D.search || {}, q = String(b.q || '').trim().toLowerCase(), by = S.by, mx = S.max || 30;
    const text = (x) => (typeof by === 'function' ? by(x) : (by || ['이름']).map((k) => this.findGet(x, k)).join(' ')).toLowerCase();
    const all = this.findRows(), L = q ? all.filter((r) => text(r.x).includes(q)) : all; return { list: L.slice(0, mx), total: L.length, all: all.length };
  }
  findOpts(D) { const A = D.assign || {}, o = typeof A.opts === 'function' ? A.opts() : A.opts || []; return o.map((x) => (typeof x === 'object' ? { v: String(x.v), t: x.t == null ? String(x.v) : x.t } : { v: String(x), t: String(x) })); }
  // 오른쪽 칸 줄: 선언이면 {n} {unit} {to} {noun} {names} 자리 채움, 함수면 그대로
  findImpact(D, sel, to) {
    const A = D.assign || {}, O = this.findOpts(D), toT = (O.find((o) => o.v === to) || {}).t || '', U = D.unit || '개', n = sel.length, names = sel.map((r) => this.findLine(D, r.x).t).join(', ');
    const rep = (t) => String(t == null ? '' : t).replace(/\{n\}/g, n).replace(/\{unit\}/g, U).replace(/\{to\}/g, toT || '(' + (A.to || '반') + ' 고른 뒤)').replace(/\{noun\}/g, D.noun || '').replace(/\{names\}/g, names);
    const I = typeof D.impact === 'function' ? D.impact(sel.map((r) => r.x), to, { to, toT, n }) : D.impact || [{ t: (D.noun || '항목') + ' {n}{unit}이 목록에 추가됩니다' }].concat(A.opts ? [{ t: '{to}에 배정됩니다' }] : []);
    return (I || []).map((q) => ({ t: rep(q.t), s: q.n != null ? q.n + (q.unit || '건') : rep(q.s) }));
  }
  findRun() {
    const b = this.findW(), D = this.findD(); if (!b || !D) return; const sel = this.findPicked(b); if (!sel.length) return;
    const O = this.findOpts(D), to = (b.vals || {}).to || '', prev = this.state.lx || {}, U = D.unit || this.SPEC().unit || '개';
    D.add(sel.map((r) => r.x), { to, toT: (O.find((o) => o.v === to) || {}).t || '' }, { file: 'find' });
    this.setState({ wz: null }); this.notice(sel.length + U + ' 추가했습니다' + (to ? ' · ' + ((O.find((o) => o.v === to) || {}).t || to) : ''), prev, 10000);
  }
  findPicked(b) { const m = {}; this.findRows().forEach((r) => { m[r.k] = r; }); return (b.sel || []).map((k) => m[k]).filter(Boolean); }
  // 단계 창 모델(엔진 wzVals가 그림): 1 찾기(search + checks) → 2 확인(lines 고른 것 + 오른쪽 side) → 3 반 배정(fields + side)
  findWizard(W, ctl) {
    const D = this.findD(), b = W && W.id === 'fnd' ? W : { id: 'fnd', step: 1, q: '', sel: [], vals: {} }, st = b.step >= 1 && b.step <= 3 ? b.step : 1, S = D.search || {}, A = D.assign || null, N = D.noun || '항목', U = D.unit || this.SPEC().unit || '개';
    const sel = this.findPicked(b), to = (b.vals || {}).to || '', many = !!D.pick, need = A && A.req !== false && !A.none;
    const M = { title: D.title || N + ' 찾아 추가', wide: true, steps: ['찾기', '확인', ((A && A.to) || '반') + ' 배정'], step: st - 1, close: () => this.findClose() };
    const prev = { t: '이전', tone: 'plain', go: () => this.findSet({ step: st - 1 }) }, side = { t: '이 일이 일으키는 것', list: this.findImpact(D, sel, to), none: '' };
    if (st === 1) {
      const H = this.findHits(b), have = new Set(D.have ? D.have().map(String) : []), on = new Set(b.sel || []);
      M.search = { label: S.label || N + ' 찾기', ph: S.ph || N + ' 이름을 입력하세요', q: b.q || '', run: (v) => this.findSet({ q: v }), note: S.note || (b.q ? H.total + U + ' 찾음' + (H.total > H.list.length ? ' · 앞 ' + H.list.length + U + '만 보임 — 더 입력해 좁혀 주세요' : '') : H.all + U + ' 중 앞 ' + H.list.length + U + ' · 이름 일부를 입력하면 좁혀집니다') };
      M.checks = { t: many ? '여러 개 고를 수 있습니다' : '하나를 고르세요', none: S.none || '찾는 ' + N + '이 없습니다',
        list: H.list.map((r) => { const ln = this.findLine(D, r.x), dup = have.has(r.k); return { t: ln.t, s: dup ? '이미 있음' : ln.s || '', on: on.has(r.k), tog: () => { if (dup) return; const x = this.findW(); if (!x) return; const cur = x.sel || [], nx = many ? (cur.includes(r.k) ? cur.filter((k) => k !== r.k) : cur.concat([r.k])) : (cur.includes(r.k) ? [] : [r.k]); this.findSet({ sel: nx }); } }; }) };
      M.foot = { t: sel.length ? sel.length + U + ' 골랐습니다' : N + '을 찾아 고르세요' };
      M.btns = [{ t: '다음', off: sel.length ? '' : N + '을 먼저 고르세요', go: () => { const x = this.findW(); if (x && (x.sel || []).length) this.findSet({ step: 2 }); } }];
      return M;
    }
    if (st === 2) {
      M.lines = { t: '추가할 ' + N + ' ' + sel.length + U, list: sel.map((r) => { const ln = this.findLine(D, r.x); return { t: ln.t, s: ln.s || '' }; }) };
      M.side = side; M.foot = { t: '맞으면 다음 — 아직 아무것도 저장하지 않았습니다' };
      M.btns = [prev, { t: '다음', go: () => this.findSet({ step: A ? 3 : 2 }), off: '' }]; if (!A) M.btns[1] = { t: sel.length + U + ' 추가', go: () => this.findRun() };
      return M;
    }
    const O = this.findOpts(D);
    M.fields = [{ id: 'to', label: (A.label || A.to || '반') + (need ? '' : ' (선택)'), kind: 'sel', req: need, opts: [{ v: '', t: A.none || (A.to || '반') + ' 고르기' }].concat(O) }];
    M.vals = Object.assign({ to: '' }, b.vals || {}); M.side = side;
    M.foot = need && !to ? { t: (A.to || '반') + '을 골라 주세요', tone: 'warn' } : { t: sel.length + U + '을 ' + ((O.find((o) => o.v === to) || {}).t || (A.none ? '배정 없이' : '')) + ' 추가합니다' };
    M.btns = [prev, { t: sel.length + U + ' 추가', off: need && !to ? (A.to || '반') + '을 골라 주세요' : '', go: () => this.findRun() }];
    return M;
  }
  // ●찾아추가
