  // ── 시작하기 › 색 설정 = 고정 10색(서버 상수 · 잠금) + 학원 추가 색(서버 option_items 목록 'color' = id · name · hex · in_use, 판 68 · 대표 261213) ──
  //   화면 저장 = 공용 hada-v3-colors `{ v:1, L:[{ id, n, base, bg, ink, dot, off? }] }` — base = 서버 hex(#RRGGBB 대문자), bg · ink · dot은 base에서 자동(clDerive). id = 서버 줄 id 자리(화면 전용일 땐 'clr-' + 이름, 이름은 만든 뒤 고정).
  //   이름 · 색코드 겹침 거절 = core colorDup 한 곳(서버 판 68: 이름 대소문자 구분 · 고정 10색 짧은 이름, 색코드 대소문자 무시, 사용 중지 포함 + 화면만 고정 10색 점 색도 거절 — 대표 결정 대기): 칸 입력 = ceRule, 저장 = plMirror, 옵션 색 창 = colorAdd. 삭제 = 사용 중지(off).
  clHex(v) { v = String(v == null ? '' : v).trim(); return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : ''; }
  clNamed() { const seen = {}, L = []; this.OPTPAL0().map((p) => [String(p[4]), String(p[5]).toUpperCase()]).concat(this.colorPre().map((x) => [x.n, x.base.toUpperCase()])).forEach(([n, h]) => { if (seen[h]) return; seen[h] = 1; L.push([n, h]); }); return L; }   // 이름 있는 색(기본 팔레트 + 미리 정해 둔 색) — 이름 + 코드로 같이 보임
  clLabel(h) { h = this.clHex(h); const p = h && this.clNamed().find((x) => x[1] === h); return p ? p[0] + ' ' + h : h; }
  clBg(v) { v = String(v == null ? '' : v).trim(); const m = /#[0-9a-fA-F]{6}/.exec(v); if (m) return m[0].toUpperCase(); const p = this.clNamed().find((x) => x[0] === v); return p ? p[1] : ''; }
  ceRule(r, k, a, v) { const P = this.PS(); if (P.id !== 'color') return ''; const self = r && !r.draft ? r.name : null; if (a === P.tn || k === 'name') { const n = String(v == null ? '' : v).trim(), lk = r && n !== String(r.name || '') ? this.plNameLock(r) : null; if (lk) return lk; return n.length > 20 ? '이름은 20자까지입니다' : this.colorDup(n, '', self); } if (a === '색') { const h = this.clBg(v); if (!h) return '#과 16진수 6자리(예 #RRGGBB)로 입력합니다'; return this.colorDup('', h, r && r.name); } return ''; }   /* 칸 입력 때 이름 · 색코드 겹침 거절(서버 판 68 규칙) */
  // 고른 색 → 바탕 · 글자색 · 점 색 자동. 고정 10색은 공용 팔레트 값 그대로
  clAuto(base) { const p = this.OPTPAL0().find((x) => String(x[5]).toUpperCase() === base); return p ? { bg: p[2], ink: p[3], dot: p[5] } : this.clDerive(base); }
  clBulk() {   /* 여러 색 한 번에 추가(C-P49 bulkAdd) — 이름 + 색코드 두 열, 판정은 colorDup 한 곳 · 저장은 colorAdd(칸 입력 · 색 창과 같은 길) */
    return { id: 'color', title: '여러 색 추가', unit: '개', tplName: '색-양식', max: 100,
      cols: [{ k: 'n', t: '이름', req: true, syn: ['색 이름', '색이름'] }, { k: 'h', t: '색 코드', req: true, syn: ['코드', '색', '색상', 'hex'] }],
      check: { n: (v) => { const n = String(v).trim(); if (n.length > 20) return '이름은 20자까지입니다'; return this.colorDup(n, '') || { v: n }; },
        h: (v) => { const t = String(v).trim(), x = this.clHex(t.charAt(0) === '#' ? t : '#' + t); if (!x) return '#RRGGBB 꼴로 적어 주세요'; return this.colorDup('', x) || { v: x }; } },
      key: (r) => String(r.n), have: () => [],
      add: (list) => { let bad = ''; list.forEach((r) => { if (!this.colorAdd(r.n, r.h) && !bad) bad = r.n; }); this._colJ = null; this.setState({ clv: Date.now() }); if (bad && this.flash) this.flash(bad + ' 색은 추가하지 못했습니다(이름 · 색코드 겹침)'); },
      sample: [['초록빛', '#2E8B57'], ['주황빛', '#D2691E']] };
  }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.noAll = true; s.baseTab = '색 목록'; s.bulkAdd = this.clBulk(); s.cover = (r) => { const b = this.clBg(this.attrText(r, '색') || ''); if (!b) return null; const a = this.clAuto(b); return [a.bg, a.ink]; }; return (this._spX = s); }   /* 카드 표지 = 그 색 견본(대표 261212 색 설정 카드 보기) */   /* 탭이 '색 설정' 하나뿐이라 '전체' 보기는 없음(대표 261212) */
  clBase() { return this.OPTPAL0().map((p) => String(p[4])); }
  // 기본 11색 = 공용 팔레트(OPTPAL0)가 주는 색 — 미리 만들어 둔 줄(대표 261212). 지우거나 바꿀 수 없음. 그 아래가 대표가 더한 색
  clDef(r) { return !!r && this.OPTPAL0().some((p) => String(r.k0 || '') === 'c-' + p[4]); }
  srcData0() { const B = this.clBase(), T = this.PS().tabs; return this.OPTPAL0().map((p) => ({ k0: 'c-' + p[4], name: String(p[4]), status: T[0], f: { '색': this.clLabel(p[5]) || String(p[5]).toUpperCase(), '기본 색': '✓' } })).concat(this.colorDb().filter((d) => !B.includes(String(d.n))).map((d) => { const b = String(d.base || d.dot || d.bg).toUpperCase(); return { k0: 'c-' + d.n, name: d.n, status: d.off ? T[1] : T[0], f: { '색': this.clLabel(b) || b } }; })); }
  plNameLock(r) { return r && r.k0 && !r.draft ? '이름은 추가한 뒤 바꿀 수 없습니다' : null; }   /* 이름 고정(대표 261213): 추가한 색은 이름을 바꿀 수 없음 — edXOf의 이름 칸 훅 · 보조창 제목은 ceRule이 같은 말로 막음 */
  plColX(n) { if (n !== '색') return null;
        const pair = (v) => { const b = this.clBg(v); if (!b) return false; const a = this.clAuto(b); return [a.bg, a.ink]; }, k = (this.PS().cols.find((c) => c.name === n) || {}).key;
    return { type: 'text', picker: 'color', toHex: (v) => this.clBg(v), fromHex: (h) => this.clHex(h) || h, opts: () => [], optChip: undefined, chip: (r) => pair(r[k]), ph: '선택기에서 고르거나 #코드를 입력', edX: (r) => (this.clDef(r) ? '기본 색은 바꿀 수 없습니다' : undefined) }; }
  plRowAct(act, names, LX, D, who, R) { if (act !== 'del' || !R) return null; const fix = R.filter((r) => this.clDef(r)), use = R.filter((r) => !this.clDef(r) && r.k0 && !r.draft), rest = R.filter((r) => !this.clDef(r) && !(r.k0 && !r.draft)); if (!fix.length && !use.length) return null;   /* 기본 색 = 지울 수 없음, 만든 색 = 지우지 않고 '사용 중지'(대표 261213) */
    if (use.length) { const nm = use.map((r) => String(r.name)); const L = this.colorDb().map((x) => (nm.includes(String(x.n)) ? Object.assign({}, x, { off: 1 }) : x)); try { localStorage.setItem('hada-v3-colors', JSON.stringify({ v: 1, L })); } catch (e) { } this._colJ = null; this.setState({ clv: Date.now() }); }
    R.length = 0; rest.forEach((r) => R.push(r)); if (this.flash) this.flash(fix.length && !use.length ? '기본 색은 지울 수 없습니다' : '지우지 않고 사용 중지로 옮겼습니다'); return null; }
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'color') return; const k = (P.cols.find((c) => c.name === '색') || {}).key, B = this.clBase();
    const ID = {}; this.colorDb().forEach((x) => { ID[x.n] = x.id; });
    const L = []; let dup = ''; (D || []).forEach((r) => { if (!r || r.draft || !r.name || this.clDef(r)) return; const base = this.clBg(r[k]); if (!base) return; const why = this.colorDup(r.name, base, null, L); if (why) { dup = why; return; } const a = this.clAuto(base), o = { id: ID[String(r.name)] || 'clr-' + String(r.name), n: String(r.name), base, bg: a.bg, ink: a.ink, dot: a.dot }; if (r.status === P.tabs[1]) o.off = 1; L.push(o); });   /* 판정은 colorDup 하나(앞서 받은 줄과 견줌) */
    if (dup && this.flash) this.flash(dup + ' — 그 줄은 저장하지 않았습니다');   /* 칸 입력(ceRule)을 거치지 않은 붙여 넣기 · 일괄 입력도 서버 규칙대로 막음 */
    const j = JSON.stringify({ v: 1, L }); if (j !== this._colJ) { this._colJ = j; try { if (localStorage.getItem('hada-v3-colors') !== j) localStorage.setItem('hada-v3-colors', j); } catch (e) { } }
    // 저장에 옮긴 줄의 고침 · 새 줄 기록은 이 화면 기록(lx)에서 비움(남기면 저장과 이중으로 보임) — 아직 색을 안 고른 새 줄은 그대로 둠
    const X = this.state.lx || {}, eks = Object.keys(X.ed || {}).filter((q) => q.indexOf('c-') === 0), cv0 = (a) => this.clBg(a[k]) || this.clBg(((X.ed || {})[a.nid] || {})[k]), nadd = (X.add || []).filter((a) => a.name && !a.draft && cv0(a) && !B.includes(String(a.name)));
    if ((eks.length || nadd.length) && !this._colClr) { this._colClr = 1; setTimeout(() => { this._colClr = 0; const cr0 = (this.rows() || [])[this.state.row], cn = nadd.length && this.state.aside && (!cr0 || cr0.status !== P.tabs[0] || cr0.name === nadd[nadd.length - 1].name) ? nadd[nadd.length - 1].name : null; const LX = JSON.parse(JSON.stringify(this.state.lx || {})); Object.keys(LX.ed || {}).forEach((q) => { if (q.indexOf('c-') === 0) delete LX.ed[q]; }); if (LX.add) LX.add = LX.add.filter((a) => { const gone = a.name && !a.draft && cv0(a) && !B.includes(String(a.name)); if (gone && LX.ed) delete LX.ed[a.nid]; return !gone; }); this._colJ = null; this.setState({ lx: LX }); if (cn != null) { const i = (this.rows() || []).findIndex((r) => r.name === cn); if (i >= 0) this.setState({ row: i }); } }, 0); } }
