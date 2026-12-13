  // ○갈래
  // ── 갈래(variant) 부품(메뉴 요청 ⑨): 같은 화면 틀을 갈래(교과서 · 과정 · 학습자료 …)마다 조금씩 다르게. 이 파일이 원본 — 시트 C-P57 · 시험 variant-check는 tools/parts/variant-lib.js(이 파일을 읽는 얇은 연결)로 부름 ──
  //   갈래는 화면(메뉴) 단위. 명세 칸 `variant` = 이름으로 담은 객체 { '교과서': { noun?, unit?, view?, newRow?, rowsWhere?, chart?, cols?: { drop?, move?: [[열, 앞에 올 열]] }, tabs?, dash? }, … } (배열 [{ name, when?, … }]도 받음)
  //   화면 SPEC() 끝에서 variantSpec(명세, 갈래 이름)을 한 번 부름 → 그 갈래의 몫만 기본 위에 덮은 명세(기본은 안 고침 · 같은 (명세, 이름)은 같은 물건 · 이름 없거나 맞는 갈래 없으면 variant 칸만 뺀 기본 그대로).
  //   noun · unit = 낱말 · 단위 / spec = 위 칸으로 안 되는 명세 칸(cardAr · cardLnOut …)을 얕게 덮음(객체 | (기본)=>객체) / view = 명세 view 덮기 / rowsWhere(줄)=>참 = 보는 줄 거르기 / newRow = 기본 hooks.newRow() 위에 칸 단위로 덮음 / chart · dash = 바꿀 칸만(함수 꼴은 기본을 받아 고침) / cols.drop → cols.move 순 / tabs = 배열이면 통째로
  variantPlain(o) { return !!o && typeof o === 'object' && !Array.isArray(o) && Object.getPrototypeOf(o) === Object.prototype; }
  variantKeys() { return ['name', 'when', 'noun', 'unit', 'view', 'newRow', 'rowsWhere', 'chart', 'cols', 'tabs', 'dash', 'spec']; }
  variantList(spec) { const x = spec && spec.variant; if (Array.isArray(x)) return x; if (this.variantPlain(x)) return Object.keys(x).map((k) => Object.assign({ name: k }, x[k])); return null; }
  variantWhich(spec, tag) { const L = this.variantList(spec) || []; for (const v of L) { if (!v) continue; let on = false; try { on = typeof v.when === 'function' ? !!v.when(tag) : (tag != null && v.name === tag); } catch (e) { on = false; } if (on) return v; } return null; }
  variantCols(base, op) { let c = (base || []).slice(); const drop = (op && op.drop) || []; if (drop.length) c = c.filter((x) => !drop.includes(x && x.name));
    ((op && op.move) || []).forEach((m) => { if (Array.isArray(m)) m = { name: m[0], before: m[1] }; const i = c.findIndex((x) => x && x.name === m.name); if (i < 0) return; const [it] = c.splice(i, 1), j = m.before == null ? -1 : c.findIndex((x) => x && x.name === m.before); if (j < 0) c.push(it); else c.splice(j, 0, it); });
    return c; }
  variantApply(spec, v) { const out = Object.assign({}, spec); delete out.variant;
    if (v.noun != null) out.noun = v.noun;
    if (v.unit != null) out.unit = v.unit;
    if (v.view != null) out.view = typeof v.view === 'function' ? v.view(spec.view) : (this.variantPlain(v.view) ? Object.assign({}, this.variantPlain(spec.view) ? spec.view : {}, v.view) : v.view);   /* view가 숫자(처음 보기)면 그대로 바꿈 · 객체면 칸 단위로 덮음 */
    if (v.rowsWhere) { const rw = v.rowsWhere, rows0 = spec.rows; if (typeof rows0 === 'function') out.rows = (...a) => rows0(...a).filter((r) => rw(r)); }
    if (v.newRow != null) { const base = spec.hooks && spec.hooks.newRow, ov = v.newRow; out.hooks = Object.assign({}, spec.hooks || {}, { newRow: (...a) => Object.assign({}, typeof base === 'function' ? base(...a) : {}, typeof ov === 'function' ? ov(...a) : ov) }); }
    if (v.chart != null) out.chart = typeof v.chart === 'function' ? v.chart(spec.chart) : Object.assign({}, spec.chart || {}, v.chart);
    if (v.cols) out.cols = this.variantCols(spec.cols, v.cols);
    if (v.tabs != null) out.tabs = typeof v.tabs === 'function' ? v.tabs(spec.tabs) : v.tabs;
    if (v.dash != null) out.dash = typeof v.dash === 'function' ? v.dash(spec.dash) : Object.assign({}, spec.dash || {}, v.dash);
    if (v.spec) Object.assign(out, typeof v.spec === 'function' ? v.spec(spec) : v.spec);   /* 위 칸으로 안 되는 명세 칸(cardAr · cardLnOut 등)을 얕게 덮음 — 맨 마지막 */
    return out; }
  variantResolve(spec, tag) { const L = this.variantList(spec); if (!L) return spec; const v = this.variantWhich(spec, tag), key = v ? (v.name == null ? '#' + L.indexOf(v) : 'n:' + v.name) : '';
    if (!this._vcache) this._vcache = new WeakMap(); let m = this._vcache.get(spec); if (!m) { m = {}; this._vcache.set(spec, m); }
    if (!(key in m)) m[key] = v ? this.variantApply(spec, v) : (() => { const o = Object.assign({}, spec); delete o.variant; return o; })();
    return m[key]; }
  variantSpec(spec, name) { return this.variantResolve(spec, name); }
  variantLint(spec) { const out = [], L = this.variantList(spec) || [], names = (spec.cols || []).map((c) => c && c.name), seen = new Set();
    if (spec && spec.variant != null && !this.variantList(spec)) return ['variant는 이름으로 담은 객체(또는 배열)여야 함'];
    L.forEach((v, i) => { const at = '갈래 ' + (v && v.name != null ? "'" + v.name + "'" : '#' + i);
      if (!this.variantPlain(v)) { out.push(at + ': 객체가 아님'); return; }
      if (v.name == null) out.push(at + ': name 없음'); else if (seen.has(v.name)) out.push(at + ': 이름 겹침'); else seen.add(v.name);
      Object.keys(v).filter((k) => !this.variantKeys().includes(k)).forEach((k) => out.push(at + ': 모르는 칸 `' + k + '`'));
      if (v.cols) { Object.keys(v.cols).filter((k) => k !== 'move' && k !== 'drop').forEach((k) => out.push(at + ': cols에 모르는 칸 `' + k + '`'));
        (v.cols.drop || []).forEach((n) => { if (!names.includes(n)) out.push(at + ": cols.drop 열 '" + n + "' 없음"); });
        (v.cols.move || []).map((m) => (Array.isArray(m) ? { name: m[0], before: m[1] } : m)).forEach((m) => { if (!names.includes(m && m.name)) out.push(at + ": cols.move 열 '" + (m && m.name) + "' 없음"); else if (m.before != null && !names.includes(m.before)) out.push(at + ": cols.move before '" + m.before + "' 없음"); }); }
      if (v.newRow != null && !(this.variantPlain(v.newRow) || typeof v.newRow === 'function')) out.push(at + ': newRow는 객체 또는 함수');
      if (v.spec != null && !(this.variantPlain(v.spec) || typeof v.spec === 'function')) out.push(at + ': spec은 객체 또는 함수'); });
    return out; }
