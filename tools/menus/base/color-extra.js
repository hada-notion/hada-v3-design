  // ── 기준정보 › 색 = 색 DB 입력(대표 261211: 색 코드 + 이름만 등록, 개수 제한 없음 · 칩·클래스·차트가 이름으로 조회). 설계: 결과\색DB-설계-261211.md ──
  //   원본 = 공용 저장 hada-v3-colors `{ v:1, L:[{ n, bg, ink, dot, fill? }] }`(표가 optBy 읽기로 병합). 줄 = 대표가 더한 색만(기본 11색은 안 나옴 — 공용 OPTPAL0 기본 · 색 고르기 목록에는 기본 + 내 색이 같이 나옴). 고치거나 새 줄을 더하면 plMirror가 같은 저장에 다시 씀.
  //   옵션 색 창의 '＋ 새 색'(colorAdd)이 저장 소에 더한 색도 이 표에 바로 보임(줄을 저장에서 읽으므로). 기본 11색은 지워도 기본값이 되살아남(공용 OPTPAL 기본).
  // 색 = 이름 + 색 하나만 고름(글자색·점 색은 고른 색에서 자동). 고르기 = 이름 있는 색 목록(칩으로 보임) 또는 #코드 직접 입력
  clPre() { return this._pre || (this._pre = [['연한 회색', '#EFEEEB'], ['회색', '#E3E2E0'], ['갈색', '#EEE0DA'], ['주황', '#FADEC9'], ['노랑', '#FBEFC6'], ['초록', '#DDF1E3'], ['파랑', '#E1EAFB'], ['보라', '#EBE2F7'], ['분홍', '#F8E1EC'], ['빨강', '#FBE3E1'], ['청록', '#D6F0EE'], ['연두', '#E6F2C8'], ['하늘', '#D6ECFA'], ['남색', '#D5DCF5'], ['라벤더', '#E4DDF8'], ['자주', '#F3D6EC'], ['살구', '#FCE3D2'], ['베이지', '#F2E8D5'], ['민트', '#D3F1E8'], ['은색', '#E4E6EA']]); }
  clHex(v) { v = String(v == null ? '' : v).trim(); return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : ''; }
  clNamed() { const seen = {}, L = []; this.OPTPAL0().map((p) => [String(p[4]), String(p[2]).toUpperCase()]).concat(this.clPre().map((x) => [x[0], x[1].toUpperCase()])).forEach(([n, h]) => { if (seen[h]) return; seen[h] = 1; L.push([n, h]); }); return L; }   // 이름 있는 색(기본 팔레트 + 미리 정해 둔 색) — 이름 + 코드로 같이 보임
  clLabel(h) { h = this.clHex(h); const p = h && this.clNamed().find((x) => x[1] === h); return p ? p[0] + ' ' + h : h; }
  clBg(v) { v = String(v == null ? '' : v).trim(); const m = /#[0-9a-fA-F]{6}/.exec(v); if (m) return m[0].toUpperCase(); const p = this.clNamed().find((x) => x[0] === v); return p ? p[1] : ''; }
  clHsl(h) { const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let H = 0; if (d) { H = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; H = (H * 60 + 360) % 360; } const L = (M + m) / 2, S = d ? d / (1 - Math.abs(2 * L - 1)) : 0; return [H, S, L]; }
  clFromHsl(H, S, L) { const c = (1 - Math.abs(2 * L - 1)) * S, x = c * (1 - Math.abs(((H / 60) % 2) - 1)), m = L - c / 2; const [r, g, b] = H < 60 ? [c, x, 0] : H < 120 ? [x, c, 0] : H < 180 ? [0, c, x] : H < 240 ? [0, x, c] : H < 300 ? [x, 0, c] : [c, 0, x]; return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase(); }
  // 고른 색 → 글자색(짙게) · 점 색(중간) 자동. 기본 11색은 공용 팔레트 값 그대로
  clAuto(bg) { const p = this.OPTPAL().find((x) => String(x[2]).toUpperCase() === bg); if (p) return { ink: p[3], dot: p[5] || p[3] }; const [H, S] = this.clHsl(bg); return { ink: this.clFromHsl(H, Math.min(0.6, S + 0.1), 0.24), dot: this.clFromHsl(H, Math.max(0.35, Math.min(0.7, S)), 0.5) }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.noAll = true; return (this._spX = s); }   /* 탭이 '색 설정' 하나뿐이라 '전체' 보기는 없음(대표 261212) */
  clBase() { return this.OPTPAL0().map((p) => String(p[4])); }
  srcData0() { const B = this.clBase(); return this.colorDb().filter((d) => !B.includes(String(d.n))).map((d) => ({ k0: 'c-' + d.n, name: d.n, status: this.PS().tabs[0], f: { '색': this.clLabel(d.bg) || String(d.bg).toUpperCase() } })); }
  plColX(n) { if (n !== '색') return null;
    const L = this.clNamed().map((x) => this.clLabel(x[1]));
    const pair = (v) => { const bg = this.clBg(v); return bg ? [bg, this.clAuto(bg).ink] : false; }, k = (this.PS().cols.find((c) => c.name === n) || {}).key;
    return { opts: () => L, chip: (r) => pair(r[k]), optChip: (x) => pair(x), ph: '목록에서 고르거나 #코드를 입력' }; }
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'color') return; const k = (P.cols.find((c) => c.name === '색') || {}).key, B = this.clBase();
    const seen = {}, L = []; (D || []).forEach((r) => { if (!r || r.draft || !r.name || B.includes(String(r.name)) || seen[r.name]) return; const bg = this.clBg(r[k]); if (!bg) return; seen[r.name] = 1; const a = this.clAuto(bg); L.push({ n: String(r.name), bg, ink: a.ink, dot: a.dot }); });
    const j = JSON.stringify({ v: 1, L }); if (j !== this._colJ) { this._colJ = j; try { if (localStorage.getItem('hada-v3-colors') !== j) localStorage.setItem('hada-v3-colors', j); } catch (e) { } }
    // 저장에 옮긴 줄의 고침 · 새 줄 기록은 이 화면 기록(lx)에서 비움(남기면 저장과 이중으로 보임) — 아직 색을 안 고른 새 줄은 그대로 둠
    const X = this.state.lx || {}, eks = Object.keys(X.ed || {}).filter((q) => q.indexOf('c-') === 0), nadd = (X.add || []).filter((a) => a.name && !a.draft && this.clBg(a[k]) && !B.includes(String(a.name)));
    if ((eks.length || nadd.length) && !this._colClr) { this._colClr = 1; setTimeout(() => { this._colClr = 0; const cr0 = (this.rows() || [])[this.state.row], cn = nadd.length && this.state.aside && (!cr0 || cr0.status !== P.tabs[0] || cr0.name === nadd[nadd.length - 1].name) ? nadd[nadd.length - 1].name : null; const LX = JSON.parse(JSON.stringify(this.state.lx || {})); Object.keys(LX.ed || {}).forEach((q) => { if (q.indexOf('c-') === 0) delete LX.ed[q]; }); if (LX.add) LX.add = LX.add.filter((a) => !(a.name && !a.draft && this.clBg(a[k]) && !B.includes(String(a.name)))); this._colJ = null; this.setState({ lx: LX }); if (cn != null) { const i = (this.rows() || []).findIndex((r) => r.name === cn); if (i >= 0) this.setState({ row: i }); } }, 0); } }
