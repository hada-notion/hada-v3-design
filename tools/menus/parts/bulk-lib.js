  // ○여러줄
  // ── 여러 줄 한 번에 넣기 한 벌(C-P49 · 대표 261213): 명세 bulkAdd 한 칸 → 공용 단계 창(파일/붙여넣기 → 칸 맞추기 → 확인 → 넣기). 읽기 · 쓰기 함수는 xlsx-lib(xl*) ──
  //   명세 bulkAdd = { id?(지난 맞춤 기억 열쇠), title?, cols:[{ k, t, req?, syn?:[비슷한 이름], w?(확인 표 칸 너비) }], check?:{ k: (값, 줄)=>''|이유|{ v, note? } , 빈 값 기본 = check[k].empty(줄)=>{ v, note? } },
  //             key?:(다듬은 줄)=>같은 줄 판별 글(같은 파일 안 · have와 같으면 '같은 줄' → 기본 건너뜀), have?:()=>이미 있는 key 배열, add:(다듬은 줄 배열, ctx)=>void(저장은 메뉴 몫), max?(기본 500), sample?:[줄 글 배열](양식 아래 예시), tplName?, unit? }
  //   없는 화면은 그대로: '여러 … 추가' 메뉴는 (손글 · 학생은 hooks.bkOpen 그대로)  — 명세에 bulkAdd가 있으면 hooks.bkOpen보다 먼저 이 창. 손글 hooks.wizard가 있어도 W.id === 'bkx' 단계는 이 창이 그림.
  bulkD() { return (this.SPEC && this.SPEC().bulkAdd) || null; }
  bulkW() { const w = this.state.wz; return w && w.id === 'bkx' ? w : null; }
  bulkSet(o) { const b = this.bulkW(); if (!b) return; this.setState({ wz: Object.assign({}, b, o) }); }
  bulkOpen() { this.endNew && this.endNew(); this.setState({ wz: { id: 'bkx', step: 1 }, am: false }); this.bulkArm(); }
  bulkClose() { this.setState({ wz: null }); }
  // 엑셀에서 복사한 칸을 창 안에서 붙여넣기(Ctrl+V) — 1단계에서만, 입력 칸 안 붙여넣기는 그대로
  bulkArm() { if (this._bkxArm || typeof document === 'undefined') return; this._bkxArm = true; document.addEventListener('paste', (e) => { const b = this.bulkW(); if (!b || b.step !== 1 || (e.target && e.target.closest && e.target.closest('input,textarea,select'))) return; const t = e.clipboardData && e.clipboardData.getData('text'); if (!t || !String(t).trim()) return; e.preventDefault(); this.bulkText(t, '붙여넣은 글'); }, true); }
  bulkText(t, nm) { this.bulkLoad([{ name: nm || '붙여넣기', rows: this.xlTable(t) }], 0, nm || '붙여넣기'); }
  async bulkFile(f) { if (!f) return; const nm = f.name || '파일'; this.bulkSet({ st: 'reading', fname: nm, err: '' }); try { this.bulkLoad(await this.xlFile(f), 0, nm); } catch (x) { this.bulkSet({ st: 'err', err: 'read', fname: nm, sheets: null }); } }
  bulkLoad(sheets, si, nm) {
    const D = this.bulkD(), G = this.xlGrid((sheets[si] || {}).rows), base = { sheets, si, fname: nm }, mx = D.max || 500;
    if (!G.body.length) { this.bulkSet(Object.assign(base, { st: 'err', err: 'empty' })); return; }
    if (G.body.length > mx) { this.bulkSet(Object.assign(base, { st: 'err', err: 'many', n: G.body.length })); return; }
    let mem = {}; try { mem = JSON.parse(localStorage.getItem(this.bulkMemKey()) || '{}') || {}; } catch (e) { mem = {}; }
    const m = this.xlAuto(G.head, D.cols, mem);
    this.bulkSet(Object.assign(base, { st: 'ok', err: '', warn: (sheets[si] && (sheets[si].warn || (sheets[si].rows && sheets[si].rows.warn))) || [], head: G.head, body: G.body, map: m.map, how: m.how, edits: {}, rm: {}, dupAdd: {}, only: false }));
  }
  bulkMemKey() { return 'hada-v3-bulkmap-' + ((this.bulkD() || {}).id || 'x'); }
  bulkMemSave(b) { try { const k = this.bulkMemKey(), mem = JSON.parse(localStorage.getItem(k) || '{}') || {}; b.head.forEach((h, c) => { const z = this.xlNz(h); if (z) mem[z] = b.map[c] || ''; }); localStorage.setItem(k, JSON.stringify(mem)); } catch (e) {} }
  // 줄마다 판정: add 넣기 · fix 고칠 것 · dup 같은 줄(건너뜀) · rm 뺌
  bulkJudge(b) {
    const D = this.bulkD(), seen = new Set(D.have ? D.have().map(String) : []);
    return b.body.map((r, i) => {
      const o = this.xlCheck(this.xlRow(r, b.map, D.cols, (b.edits || {})[i]), D.cols, D.check), key = D.key && !Object.keys(o.e).length ? String(D.key(o.n)) : '';
      let kind = Object.keys(o.e).length ? 'fix' : 'add', dup = false;
      if (key && seen.has(key)) { dup = true; if (!(b.dupAdd || {})[i]) kind = 'dup'; }
      if ((b.rm || {})[i]) kind = 'rm';
      if (key && kind === 'add') seen.add(key);
      return Object.assign(o, { i, kind, dup });
    });
  }
  bulkRun() {
    const b = this.bulkW(), D = this.bulkD(); if (!b || !D) return; const J = this.bulkJudge(b), list = J.filter((x) => x.kind === 'add'); if (!list.length) return;
    const prev = this.state.lx || {}, nOut = J.filter((x) => x.kind === 'fix' || x.kind === 'rm').length, nSkip = J.filter((x) => x.kind === 'dup').length, U = D.unit || this.SPEC().unit || '건';
    this.bulkMemSave(b); D.add(list.map((x) => x.n), { head: b.head, file: b.fname });
    this.setState({ wz: null }); this.notice(list.length + U + ' 추가했습니다' + (nOut || nSkip ? ' · ' + (nOut ? nOut + U + ' 제외' : '') + (nOut && nSkip ? ' · ' : '') + (nSkip ? nSkip + U + ' 건너뜀' : '') : ''), prev, 10000);
  }
  // 양식 내려받기: 열 이름 + 예시 줄(.xlsx) — 예시 데이터만
  bulkTpl() { const D = this.bulkD(); this.xlSave((D.tplName || 'template') + '.xlsx', this.xlBook([D.cols.map((c) => c.t)].concat(D.sample || []), '양식'), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); }
  bulkSamples() { const D = this.bulkD(), head = D.cols.map((c) => c.t), body = (D.sample || [D.cols.map(() => '')]).concat(), m = this.xlAuto(head, D.cols, {}), base = { id: 'bkx', st: 'ok', fname: 'sample.csv', head, body, map: m.map, how: m.how, edits: {}, rm: {}, dupAdd: {} }; return [Object.assign({}, base, { step: 1 }), Object.assign({}, base, { step: 2 }), Object.assign({}, base, { step: 3 })]; }
  // 단계 창 모델(엔진 wzVals가 그림): 1 파일 · 붙여넣기(drop) → 2 칸 맞추기(map) → 3 확인(grid)
  bulkWizard(W, ctl) {
    const D = this.bulkD(), b = W && W.id === 'bkx' ? W : { id: 'bkx', step: 1 }, st = b.step >= 1 && b.step <= 3 ? b.step : 1, ready = !!(b.head && b.body && b.map), U = D.unit || this.SPEC().unit || '건', mx = D.max || 500, req = D.cols.filter((c) => c.req);
    const M = { title: D.title || '여러 ' + U + ' 추가', wide: true, steps: ['파일 · 붙여넣기', '칸 맞추기', '확인'], step: st - 1, close: () => this.bulkClose() };
    const prev = { t: '이전', tone: 'plain', go: () => this.bulkSet({ step: st - 1 }) };
    if (st === 1 || !ready) {
      const s = b.st || '', E = { read: '이 파일은 읽을 수 없습니다. .xlsx 또는 .csv로 저장해 다시 올려 주세요.', many: (b.n || 0) + U + '이 있습니다. 한 번에 ' + mx + U + '까지 — 나누어 올려 주세요.', empty: '줄이 없습니다. 첫 줄은 열 이름, 둘째 줄부터 내용입니다.' }, SH = b.sheets || [];
      M.drop = { t: '엑셀(.xlsx)·CSV 파일을 여기에 끌어 놓거나', busy: s === 'reading' ? b.fname + ' 읽는 중…' : '', file: s === 'ok' ? b.fname : '', ok: s === 'ok' ? b.body.length + U + ' · 열 ' + b.head.length + '개' : '', err: s === 'err' ? E[b.err] || E.read : '',
        sheets: SH.map((x, j) => ({ t: x.name, on: j === b.si, pick: () => this.bulkLoad(SH, j, b.fname) })), accept: '.xlsx,.csv', onFile: (f) => this.bulkFile(f),
        tpl: { t: '처음이면 양식을 받아 채워 주세요 — 열: ' + D.cols.map((c) => c.t).join(' · '), b: '양식 다운로드 (.xlsx)', go: () => this.bulkTpl() },
        note: (s === 'ok' && b.warn && b.warn.length ? b.warn.map((w) => w.msg).join(' · ') + ' — ' : '') + '엑셀에서 칸을 복사해 이 창에서 Ctrl+V로 붙여넣어도 됩니다. 파일은 이 브라우저에서만 읽고, "추가"를 누르기 전에는 아무것도 저장되지 않습니다.' };
      M.foot = { t: '받는 파일 .xlsx · .csv · 붙여넣기 · ' + mx + U + '까지 · 첫 줄은 열 이름' };
      M.btns = [{ t: '다음', off: s === 'ok' ? '' : '파일을 먼저 올려 주세요', go: () => { const x = this.bulkW(); if (x && x.st === 'ok') this.bulkSet({ step: 2 }); } }];
      return M;
    }
    if (st === 2) {
      const used = {}; b.map.forEach((k) => { if (k) used[k] = true; }); const miss = req.filter((c) => !used[c.k]).map((c) => c.t);
      M.map = { t: '파일의 열 이름을 칸에 맞춥니다. 같은·비슷한 이름은 자동으로 맞춰 두었습니다.', head: ['파일의 열', '첫 줄 값', '들어갈 칸'],
        rows: b.head.map((h, c) => { const k = b.map[c] || '', w = b.how[c] || '', f0 = (b.body.find((r) => r[c]) || [])[c] || '';
          return { h: h || '(빈 열 이름)', first: f0, v: k, lab: (h || '(빈 열 이름)') + ' 열을 넣을 칸', tag: k ? w : '칸 없음', tone: w === '비슷한 이름' ? 'warn' : undefined,
            opts: [{ v: '', t: '가져오지 않음' }].concat(D.cols.map((x) => ({ v: x.k, t: x.t + (x.req ? ' (꼭)' : ''), dis: !!used[x.k] && x.k !== k }))),
            ch: (val) => { const x = this.bulkW(); if (!x) return; const Mp = x.map.slice(), H = x.how.slice(); Mp[c] = val || ''; H[c] = val ? '직접 고름' : ''; this.bulkSet({ map: Mp, how: H, edits: {}, rm: {}, dupAdd: {} }); } }; }) };
      M.foot = miss.length ? { t: miss.join(' · ') + ' 열을 골라 주세요', tone: 'bad' } : { t: b.body.length + U + ' · 열 ' + b.head.length + '개 중 ' + b.map.filter(Boolean).length + '개 맞춤' };
      M.btns = [prev, { t: '다음', off: miss.length ? miss.join(' · ') + ' 열을 골라 주세요' : '', go: () => { const x = this.bulkW(); if (x) { this.bulkMemSave(x); this.bulkSet({ step: 3 }); } } }];
      return M;
    }
    const J = this.bulkJudge(b), cnt = { add: 0, fix: 0, dup: 0, rm: 0 }; J.forEach((x) => { cnt[x.kind]++; });
    const JT = { add: '추가', fix: '수정할 것', dup: '같은 줄', rm: '뺌' }, cols = D.cols.filter((c) => c.req || b.map.includes(c.k));
    M.grid = { lead: '판정', cols: cols.map((c) => ({ t: c.t, w: c.w || 120 })), cnt: ['add', 'fix', 'dup', 'rm'].filter((k) => k === 'add' || cnt[k]).map((k) => ({ t: JT[k], n: cnt[k], tone: k })),
      only: cnt.fix > 0 || b.only ? { on: !!b.only, t: '수정할 것만 보기', tog: () => { const x = this.bulkW(); if (x) this.bulkSet({ only: !x.only }); } } : null, empty: '수정할 줄이 없습니다',
      rows: J.filter((x) => !b.only || x.kind === 'fix' || (b.edits || {})[x.i]).map((x) => { const i = x.i, E = (b.edits || {})[i] || {}, rm = x.kind === 'rm';
        return { j: JT[x.kind], tone: x.kind, dim: rm,
          dup: x.dup && !rm && x.kind !== 'fix' ? { v: (b.dupAdd || {})[i] ? 'add' : 'skip', lab: '같은 줄 처리', opts: [{ v: 'skip', t: '건너뛰기' }, { v: 'add', t: '그래도 추가' }], ch: (val) => { const y = this.bulkW(); if (!y) return; const Dd = Object.assign({}, y.dupAdd || {}); if (val === 'add') Dd[i] = true; else delete Dd[i]; this.bulkSet({ dupAdd: Dd }); } } : null,
          act: { t: rm ? '다시 입력' : '이 줄 제거', undo: rm, go: () => { const y = this.bulkW(); if (!y) return; const R = Object.assign({}, y.rm || {}); if (R[i]) delete R[i]; else R[i] = true; this.bulkSet({ rm: R }); } },
          cells: cols.map((c) => { const err = rm ? '' : x.e[c.k] || '', edit = !rm && (!!x.e[c.k] || E[c.k] !== undefined);
            return { lab: c.t + ' 수정', edit, val: this.xlRow(b.body[i], b.map, D.cols, E)[c.k], t: x.n[c.k] || '', err, note: !err && !rm ? x.note[c.k] || '' : '',
              inp: (val) => { const y = this.bulkW(); if (!y) return; const ED = Object.assign({}, y.edits || {}); ED[i] = Object.assign({}, ED[i] || {}, { [c.k]: val || '' }); this.bulkSet({ edits: ED }); },
              esc: () => { const y = this.bulkW(); if (!y || !(y.edits || {})[i]) return; const ED = Object.assign({}, y.edits), R = Object.assign({}, ED[i]); delete R[c.k]; if (Object.keys(R).length) ED[i] = R; else delete ED[i]; this.bulkSet({ edits: ED }); } }; }) }; }) };
    M.foot = cnt.fix ? { t: '수정할 것 ' + cnt.fix + '줄은 수정하거나 제거해야 추가됩니다', tone: 'warn' } : { t: cnt.dup ? '같은 줄 ' + cnt.dup + '줄은 건너뜁니다' : '모두 추가할 수 있습니다' };
    M.btns = [prev, { t: cnt.add + U + ' 추가', off: cnt.add ? '' : '추가할 줄이 없습니다', go: () => this.bulkRun() }];
    return M;
  }
  // ●여러줄
