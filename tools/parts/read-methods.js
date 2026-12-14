  /* ── 공용 읽기 화면 부품(대표 261213 "막히는 지점은 부품으로"): 왼쪽 글 목록 + 마크다운 글 + 이 문서 목차 ──
     쓰는 법: 매니페스트 methods 에 { "gen": "parts/read-vals.cjs" }(이 글 + 마크다운 부품 md-blocks.js), 본문 자리에 { "file": "parts/read-tpl.html" },
              state 에 rdT: 0 · rdAt: null, renderVals 에서 Object.assign(v, this.rdVals(spec, accent)).
     spec = { items: [{ group?, name, file?, path? }], cur: 번호, pick: (번호) => …, bases: ['../manual/', …](글 파일을 찾을 곳, 앞에서부터),
              what: '매뉴얼'(상태 글의 이름), listLabel?: '매뉴얼 목록', list?: false(왼쪽 목록 숨김), pre?: { kind: 'load'|'err'|'soon', title, sub }(글보다 먼저 보일 상태 — 목차 읽는 중 등) }
     · 목록: group 이 바뀔 때 묶음 제목 한 줄, 고른 글 = 굵게 + 회색 바탕. 글: item.file 을 bases 에서 읽어 md-blocks 로 그림(h1~h3 · p · 목록 · 인용 · 코드 · 표 · 선).
     · 상태: 읽는 중 · 읽지 못함 · 준비 중(file 없음) — 가운데 아이콘 상자. 목차: 제목(h2 · h3)이 둘 이상일 때, 넓으면 오른쪽 붙박이 · 좁으면 글 맨 위 상자.
     · 글 파일 읽기는 rdFetch(file, bases) 하나 — 화면 쪽 목차 파일(README 등)도 이것으로 읽고 rdText(file)로 꺼냄(undefined = 읽는 중, null = 못 읽음).
     원본 = 이 파일(tools/parts/read-methods.js) · 템플릿 tools/parts/read-tpl.html · 마크다운 tools/parts/md-blocks.js. 쓰는 곳: 설정 › 매뉴얼 */
  rdLib() {
    if (!this._rdl) this._rdl = (function () {
/*__MD__*/
      return { MDS, mdBlocks, mdToc, mdIndex };
    })();
    return this._rdl;
  }

  rdFetch(file, bases) {
    const M = this._rd || (this._rd = { txt: {}, busy: {} });
    if (file in M.txt || M.busy[file] || typeof fetch === 'undefined') return;
    M.busy[file] = 1;
    const tryAt = (b) => {
      if (!b.length) { M.txt[file] = null; delete M.busy[file]; this.setState({ rdT: (this.state.rdT || 0) + 1 }); return; }
      fetch(b[0] + file, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw 0; return r.text(); })
        .then((t) => { M.txt[file] = t; delete M.busy[file]; this.setState({ rdT: (this.state.rdT || 0) + 1 }); })
        .catch(() => tryAt(b.slice(1)));
    };
    tryAt(bases);
  }

  rdText(file) { return (this._rd || { txt: {} }).txt[file]; }

  rdVals(spec, accent) {
    const st = this.state, L = this.rdLib(), items = spec.items || [], what = spec.what || '글';
    const jo = (w, a, b) => w + this.josa(w, a, b), ul = (w) => jo(w, '을', '를');   /* 조사 = 코어 josa(read-vals.cjs가 core/06-js.txt에서 그대로 넣음) */
    const ti = Math.min(Math.max(0, spec.cur ?? 0), Math.max(0, items.length - 1)), doc = items[ti] || { name: '' };
    const v = { rdListLabel: spec.listLabel || what + ' 목록', rdListDisp: spec.list === false || items.length < 2 ? 'none' : 'flex', rdDoc: doc.name || '', rdCur: doc };
    v.rdList = []; let lastG;
    items.forEach((d, i) => { if (d.group && d.group !== lastG) { lastG = d.group; v.rdList.push({ isHead: true, isItem: false, text: d.group }); }
      v.rdList.push({ isHead: false, isItem: true, text: d.name, cur: i === ti ? 'page' : 'false', weight: i === ti ? 700 : 500, bg: i === ti ? '#E3E1DC' : 'transparent',
        pick: () => { this.setState({ rdAt: null }); if (spec.pick) spec.pick(i); const e = typeof document !== 'undefined' && document.getElementById('rd-scroll'); if (e) e.scrollTop = 0; } }); });
    const I = { load: 'M21 12a9 9 0 1 1-6.2-8.6', err: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01', soon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6M9 15h6' };
    const status = (k, title, sub) => Object.assign(v, { rdStOn: true, rdDocOn: false, rdStIcon: I[k] || I.load, rdStTitle: title, rdStSub: sub, rdBlocks: [], rdToc: [], rdTocDisp: 'none', rdTocTop: false });
    if (spec.pre) return status(spec.pre.kind, spec.pre.title, spec.pre.sub);
    if (!doc.file) return status('soon', doc.name + ' ' + jo(what, '은', '는') + ' 준비 중입니다', '원본 파일이 생기면 이 자리에 그대로 나옵니다.');
    this.rdFetch(doc.file, spec.bases || []);
    const txt = this.rdText(doc.file), where = doc.path || doc.file;
    if (txt === undefined) return status('load', doc.name + ' ' + ul(what) + ' 읽는 중', '잠시만 기다려 주세요.');
    if (txt === null) return status('err', doc.name + ' ' + ul(what) + ' 읽지 못했습니다', '연결을 확인하고 새로 고침해 주세요. 원본: ' + where);
    const B = L.mdBlocks(txt), S = L.MDS, flat = (c) => (c.parts || []).map((x) => x.text).join('');
    v.rdStOn = false; v.rdDocOn = true;
    v.rdBlocks = B.map((b, i) => Object.assign({}, b, { style: (b.style || '') + ';order:' + (i === 0 && b.t === 'h1' ? 0 : 2),
      isH1: b.t === 'h1', isH2: b.t === 'h2', isH3: b.t === 'h3', isP: b.t === 'p', isHr: b.t === 'hr', isCode: b.t === 'code', isQuote: b.t === 'quote', isList: b.t === 'ol' || b.t === 'ul', isTable: b.t === 'table',
      parts: b.parts || [], lines: b.lines || [], head: (b.head || []).map((c) => Object.assign({ style: S.th, text: flat(c) }, c)), rows: (b.rows || []).map((r) => ({ cells: r.cells.map((c) => Object.assign({ style: S.td, text: flat(c) }, c)) })),
      items: (b.items || []).map((it) => Object.assign({}, it, { liStyle: S.li, markStyle: b.t === 'ol' ? S.num : S.dot, n: b.t === 'ol' ? it.n : '', subStyle: S.sub, sub: it.sub.map((u) => Object.assign({ liStyle: S.subli, markStyle: S.subdot }, u)) }))
    }));
    const toc = L.mdToc(B);
    // 목차: 글 칸이 넓으면 오른쪽에 붙박이, 좁으면(채팅이 열려 있는 등) 글 맨 위 상자로
    const vw = st.vw || (typeof window !== 'undefined' ? window.innerWidth : 1440), avail = vw - (st.wide ? 281 : 81) - (st.chat ? 340 : 64) - (v.rdListDisp === 'none' ? 0 : 236);
    const many = toc.length > 1; v.rdTocDisp = many && avail >= 824 ? 'flex' : 'none'; v.rdTocTop = many && avail < 824;
    v.rdToc = toc.map((t) => ({ text: t.text, pad: t.lv === 3 ? 12 : 0, ink: st.rdAt === t.id ? accent : '⟦값:회색-8|글자⟧', weight: st.rdAt === t.id ? 700 : 500,
      pick: () => { this.setState({ rdAt: t.id }); if (typeof document !== 'undefined') { const e = document.getElementById(t.id); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); } } }));
    return v;
  }
