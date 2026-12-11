  // 마크다운 부품(tools/parts/md-blocks.js 그대로 — 고칠 곳은 그 파일 하나)
  mdLib() {
    if (!this._mdl) this._mdl = (function () {
/*__MD__*/
      return { MDS, mdBlocks, mdToc, mdIndex };
    })();
    return this._mdl;
  }

  // 매뉴얼 원본 읽기: 앱(docs/app) → ../manual/, 디자인 원본(project) → ../docs/manual/
  manFetch(file) {
    const M = this._man || (this._man = { txt: {}, busy: {} });
    if (file in M.txt || M.busy[file] || typeof fetch === 'undefined') return;
    M.busy[file] = 1;
    const tryAt = (bases) => {
      if (!bases.length) { M.txt[file] = null; delete M.busy[file]; this.setState({ mdT: (this.state.mdT || 0) + 1 }); return; }
      fetch(bases[0] + file, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw 0; return r.text(); })
        .then((t) => { M.txt[file] = t; delete M.busy[file]; this.setState({ mdT: (this.state.mdT || 0) + 1 }); })
        .catch(() => tryAt(bases.slice(1)));
    };
    tryAt(['../manual/', '../docs/manual/']);
  }

  manVals(accent) {
    const st = this.state, SUBS = __MENU__;   /* 메뉴얼 큰 메뉴: 매뉴얼마다 작은 메뉴 한 칸(대표 261211 "탭 너무 많아 → 하위 메뉴로") — 칸 순서 = README.md 표 순서, 칸 번호(st.ss) = 문서 번호 */
    const L = this.mdLib(), M = this._man || { txt: {} };
    let teacher = false; try { teacher = !!window.hadaRole && window.hadaRole.role() === '강사'; } catch (e) { teacher = false; }   /* 강사로 보기: 관리자(원장만) 갈래는 숨김 */
    const SUBV = SUBS;   /* 강사에게 안 보이는 칸은 메뉴(hada-v3-perm · 메뉴얼 › 원장 전용 칸)가 가림 */
    const REPO = 'https://github.com/hada-notion/hada-v3-design/blob/main/docs/manual/';
    // 목차(README.md) → 갈래별 매뉴얼들을 한 줄로
    this.manFetch('README.md');
    const idxTxt = M.txt['README.md'];
    const IDX = idxTxt ? L.mdIndex(idxTxt) : null;
    const docs = [];
    SUBV.forEach(([gn, gi]) => { const G = IDX ? IDX.find((g) => g.name === gn) : null; (G && G.docs.length ? G.docs : [{ name: gn }]).forEach((d) => docs.push(Object.assign({}, d, { gName: gn, gIcon: gi, who: G ? G.who : '모두' }))); });
    const ti = Math.min(Math.max(0, st.ss ?? 0), Math.max(0, docs.length - 1));
    const doc = docs[ti] || { name: '', gName: '', gIcon: '', who: '모두' }, gName = doc.gName;
    const v = { mTitle: doc.name || gName, mIcon: doc.gIcon };
    const owner = doc.who === '원장';
    v.whoText = owner ? '원장만' : '원장 · 강사';
    v.whoBg = '#EFEEEB'; v.whoInk = '#2E2D29';   // 대표 261208 부품 결정 15-2: 원장만 = 회색 한 꼴
    v.mDoc = doc.name || gName;
    v.srcOn = !!doc.file; v.srcName = doc.file || ''; v.srcHref = doc.file ? REPO + doc.file : '';
    // 상태: 목차 읽는 중 · 못 읽음 · 준비 중 · 글 읽는 중 · 글
    const status = (icon, title, sub) => Object.assign(v, { stOn: true, docOn: false, stIcon: icon, stTitle: title, stSub: sub, blocks: [], toc: [], tocDisp: 'none', tocTop: false });
    const I_LOAD = 'M21 12a9 9 0 1 1-6.2-8.6', I_ERR = 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01', I_SOON = 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6M9 15h6';
    if (idxTxt === undefined) return status(I_LOAD, '매뉴얼 목차를 읽는 중', '잠시만 기다려 주세요.');
    if (idxTxt === null) return status(I_ERR, '매뉴얼 목차를 읽지 못했습니다', '연결을 확인하고 새로 고침해 주세요. 원본: docs/manual/README.md');
    if (!doc.file) return status(I_SOON, (doc.name || gName) + ' 매뉴얼은 준비 중입니다', '원본 파일이 생기면 이 자리에 그대로 나옵니다.');
    this.manFetch(doc.file);
    const txt = M.txt[doc.file];
    if (txt === undefined) return status(I_LOAD, doc.name + ' 매뉴얼을 읽는 중', '잠시만 기다려 주세요.');
    if (txt === null) return status(I_ERR, doc.name + ' 매뉴얼을 읽지 못했습니다', '연결을 확인하고 새로 고침해 주세요. 원본: docs/manual/' + doc.file);
    const B = L.mdBlocks(txt), S = L.MDS;
    v.stOn = false; v.docOn = true;
    v.blocks = B.map((b, i) => Object.assign({}, b, { style: (b.style || '') + ';order:' + (i === 0 && b.t === 'h1' ? 0 : 2),
      isH1: b.t === 'h1', isH2: b.t === 'h2', isH3: b.t === 'h3', isP: b.t === 'p', isHr: b.t === 'hr', isCode: b.t === 'code', isQuote: b.t === 'quote', isList: b.t === 'ol' || b.t === 'ul', isTable: b.t === 'table',
      parts: b.parts || [], lines: b.lines || [], head: (b.head || []).map((c) => Object.assign({ style: S.th }, c)), rows: (b.rows || []).map((r) => ({ cells: r.cells.map((c) => Object.assign({ style: S.td }, c)) })),
      items: (b.items || []).map((it) => Object.assign({}, it, { liStyle: S.li, markStyle: b.t === 'ol' ? S.num : S.dot, n: b.t === 'ol' ? it.n : '', subStyle: S.sub, sub: it.sub.map((u) => Object.assign({ liStyle: S.subli, markStyle: S.subdot }, u)) }))
    }));
    const toc = L.mdToc(B);
    // 목차: 글 칸이 넓으면 오른쪽에 붙박이, 좁으면(채팅이 열려 있는 등) 글 맨 위 상자로
    const vw = st.vw || (typeof window !== 'undefined' ? window.innerWidth : 1440), avail = vw - (st.wide ? 281 : 81) - (st.chat ? 340 : 64);
    const many = toc.length > 1; v.tocDisp = many && avail >= 1060 ? 'flex' : 'none'; v.tocTop = many && avail < 1060;
    v.toc = toc.map((t) => ({ text: t.text, pad: t.lv === 3 ? 12 : 0, ink: st.tocAt === t.id ? accent : '#2E2D29', weight: st.tocAt === t.id ? 700 : 500,
      pick: () => { this.setState({ tocAt: t.id }); if (typeof document !== 'undefined') { const e = document.getElementById(t.id); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); } } }));
    return v;
  }
