  /* ── 공용 설정 폼 부품(기본틀 261211, 보조창 속성 묶음 모양으로 통일 — 틀 본문에 끼우는 폼) ──
     쓰는 법: 화면 클래스에 이 메서드 글(tools/parts/form-methods.js)을 넣고, 본문 어딘가에 템플릿(tools/parts/form-tpl.html)을 넣은 뒤 renderVals에서 Object.assign(v, this.frmVals(spec, accent)).
     spec = { title, head?: { label, value }, warn?: '글', empty?: '비어 있을 때 보일 글(기본 비어 있음)',
              sections: [{ title, rows: [{ id, label, type: 'text'|'select'|'toggle'|'readonly', value, options?: [글 | { v: 글, ic: 이니셜 1~2자 또는 이미지 주소·데이터 URL }…], req?, hint?, ph?, help?, save?: (값) => … }] }] }
     · 모양(보조창 속성 묶음과 같음): 변경하기 단추 없음 — 줄 전체를 누르면 그 칸이 입력으로 바뀜. 구역 제목 13px 굵게 + 위 선, 라벨 150px 회색 13px | 값, 줄 최소 44px, 눌러서 위에 올리면 #F4F3F0, 수정 중 줄 #EEF2FB · 입력은 안쪽 2px 강조 테두리, 토글 32x18.
     · 몸짓: Enter · 칸 밖 누름 = 저장, Esc = 취소. 값이 그대로면 save를 부르지 않음. 값이 비면 '비어 있음'(회색). 토글 · 드롭다운은 바꾸는 즉시 save. readonly는 보기만.
     · 수정 중인 줄 = this.state.frmE(줄 id), 입력 중인 글 = this.state.frmV, 열린 고르기 창 = this.state.frmO(줄 id). 입력 줄 종류는 글(text)뿐 — 날짜 · 시간 · 전화도 같은 글 입력(보조창 입력 줄과 같은 모양). */
  frmVals(spec, accent) {
    const st = this.state || {}, E = st.frmE, accentC = accent || '#2F4FA8', empty = spec.empty || '비어 있음';
    const cur = (r) => (r.value == null ? '' : r.value), has0 = (x) => String(x == null ? '' : x).trim() !== '';
    const leave = () => this.setState({ frmE: null, frmV: null });
    const rows = [];
    (spec.sections || []).forEach((sec, si) => {
      rows.push({ isH: true, isF: false, label: sec.title, tc: accentC, bt: si ? '1px solid #DAD8D2' : '0', pt: si ? '16px' : '0', mt: si ? '18px' : '0' });
      (sec.rows || []).forEach((r) => {
        const typ = r.type || 'text', editing = E === r.id, val = cur(r);
        const base = { isH: false, isF: true, bt: '0', pt: '0', mt: '0', id: r.id, label: r.label, req: !!r.req, hintOn: !!r.hint, hint: r.hint || '', helpOn: !!r.help, help: r.help || '', ph: r.ph || '', isView: false, isEdit: false, isSel: false, isTog: false, isImg: false, hasImg: false, noImg: false, src: '', imgBtn: '', imgOpen: () => {}, imgFile: () => {}, imgDel: () => {}, imgId: '', accent: accentC, show: '', ink: '#1F1E1B', val: '', opts: [], act: '1', hi: editing ? '1' : '0', type: () => {}, key: () => {}, change: () => {}, pick: () => {}, save: () => {}, on: false, bg: '#CFCCC5', x: 0 };
        if (typ === 'image') {   /* 사진 줄: 미리보기 + 올리기/바꾸기 + 지우기. 값 = 데이터 URL(없으면 빈 값). 올린 파일은 300KB 안으로 자동 축소해 save(값) */
          const has = String(r.value || '').indexOf('data:image/') === 0;
          rows.push(Object.assign(base, { isImg: true, hasImg: has, noImg: !has, src: has ? r.value : '', imgBtn: has ? '사진 바꾸기' : '사진 올리기', imgId: r.id + '-file',
            imgOpen: () => { const el = typeof document !== 'undefined' && document.getElementById(r.id + '-file'); if (el) el.click(); },
            imgFile: (e) => { const f = e && e.target && e.target.files && e.target.files[0]; if (!f) return; if (String(f.type || '').indexOf('image/') !== 0) { if (this.flash) this.flash('이미지 파일만 올릴 수 있습니다'); return; }
              const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const MAX = 300 * 1024; let w = im.width, h = im.height, sc = Math.min(1, 1280 / Math.max(w, h)), q = 0.85, out = '';
                for (let n = 0; n < 8; n++) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * sc)); c.height = Math.max(1, Math.round(h * sc)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q); if (out.length * 0.75 <= MAX) break; if (q > 0.5) q -= 0.1; else sc *= 0.8; }
                if (r.save) r.save(out); }; im.onerror = () => { if (this.flash) this.flash('사진을 읽지 못했습니다'); }; im.src = rd.result; }; rd.readAsDataURL(f); try { e.target.value = ''; } catch (x) {} },
            imgDel: () => { if (r.save) r.save(''); } }));
          return; }
        if (typ === 'toggle') { const on = !!r.value; rows.push(Object.assign(base, { isTog: true, on, bg: on ? accentC : '#CFCCC5', x: on ? 14 : 0, pick: () => { if (r.save) r.save(!on); } })); return; }
        const icOf = (ic) => { const s = String(ic || ''), img = /^(data:image|https?:|\/|\.\.?\/)/.test(s) || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(s); return { icT: !!s && !img, icI: !!s && img, icV: s }; };
        if (typ === 'select') {   /* 앱 공용 고르기 창 모양(둥글기 12 · 안쪽 8 · 줄 36px · 고른 줄 #F1F4FB + ✓) — 브라우저 기본 select 안 씀(대표 261211) */
          const open = st.frmO === r.id, shut = () => this.setState({ frmO: null });
          rows.push(Object.assign(base, { isSel: true, hintOn: false, show: has0(val) ? val : empty, open: open ? 'true' : 'false', openOn: open, ring: open ? '2px' : '0', ringC: open ? accentC : '#CFCCC5', chevO: open ? '1' : '0',
            toggle: () => this.setState({ frmO: this.state.frmO === r.id ? null : r.id }), close: shut, key: (e) => { if (e && e.key === 'Escape' && this.state.frmO === r.id) shut(); },
            opts: (r.options || []).map((o0) => { const o = o0 && typeof o0 === 'object' ? o0.v : o0, ic = o0 && typeof o0 === 'object' ? o0.ic : ''; return Object.assign({ v: o, sel: o === r.value, bg: o === r.value ? '#F1F4FB' : 'transparent', ck: o === r.value ? accentC : 'transparent', pick: () => { shut(); if (o !== r.value && r.save) r.save(o); } }, icOf(ic)); }) }, icOf(((r.options || []).map((o0) => (o0 && typeof o0 === 'object' ? o0 : { v: o0 })).find((o0) => o0.v === r.value) || {}).ic, 'f'))); return; }
        const has = String(val).trim() !== '';
        if (typ === 'readonly') { rows.push(Object.assign(base, { isView: true, act: '1', show: has ? val : empty, ink: has ? '#1F1E1B' : '#9A978F' })); return; }
        if (editing) {
          rows.push(Object.assign(base, { isEdit: true, hintOn: false, val: st.frmV == null ? val : st.frmV, type: (e) => this.setState({ frmV: (e && e.target && e.target.value) || '' }),
            save: () => { if (this._frmEsc) { this._frmEsc = 0; return; } if (this.state.frmE !== r.id) return; const nv = String(this.state.frmV == null ? val : this.state.frmV).trim(); leave(); if (nv !== String(val).trim() && r.save) r.save(nv); },
            key: (e) => { if (e && e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); e.target.blur(); } else if (e && e.key === 'Escape') { this._frmEsc = 1; leave(); } } }));
          return;
        }
        rows.push(Object.assign(base, { isView: true, act: '0', show: has ? val : empty, ink: has ? '#1F1E1B' : '#9A978F', pick: () => { this._frmEsc = 0; this.setState({ frmE: r.id, frmV: val }); if (typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') requestAnimationFrame(() => { const el = document.getElementById(r.id); if (el && el.focus) { el.focus(); if (el.select) el.select(); } }); } }));
      });
    });
    return { frmOn: true, frmTitle: spec.title || '', frmHeadOn: !!spec.head, frmHeadL: spec.head ? spec.head.label : '', frmHeadV: spec.head ? spec.head.value : '', frmWarnOn: !!spec.warn, frmWarn: spec.warn || '', frm: rows };
  }
