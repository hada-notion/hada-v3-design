  // 설정 › 매뉴얼: 글 목록(docs/manual/README.md 표)만 정하고, 그리기는 공용 읽기 화면 부품(tools/parts/read-methods.js · read-tpl.html)
  manVals(accent) {
    const st = this.state, SUBS = __MENU__;   /* 갈래 순서 = p21-menu.json manual, 글 순서 = README.md 표 순서 */
    const L = this.rdLib(), BASES = ['../manual/', '../docs/manual/'];   /* 앱(docs/app) → ../manual/, 디자인 원본(project) → ../docs/manual/ */
    let teacher = false; try { teacher = !!window.hadaRole && window.hadaRole.role() === '강사'; } catch (e) { teacher = false; }
    const REPO = 'https://github.com/hada-notion/hada-v3-design/blob/main/docs/manual/';
    this.rdFetch('README.md', BASES);
    const idxTxt = this.rdText('README.md'), IDX = idxTxt ? L.mdIndex(idxTxt) : null;
    const docs = [];
    SUBS.forEach(([gn]) => { const G = IDX ? IDX.find((g) => g.name === gn) : null; (G && G.docs.length ? G.docs : [{ name: gn }]).forEach((d) => docs.push(Object.assign({}, d, { group: gn, path: d.file ? 'docs/manual/' + d.file : '', who: G ? G.who : '모두' }))); });
    /* 한 칸(대표 261213 B안): 글 번호 = st.mdi(칸 번호 st.ss는 틀이 씀). 강사에게는 원장 전용 글을 목록에서 뺌 */
    const vis = teacher ? docs.filter((d) => d.who !== '원장') : docs;
    const ti = Math.min(Math.max(0, st.mdi ?? 0), Math.max(0, vis.length - 1)), doc = vis[ti] || { name: '', who: '모두' };
    const pre = idxTxt === undefined ? { kind: 'load', title: '매뉴얼 목차를 읽는 중', sub: '잠시만 기다려 주세요.' }
      : idxTxt === null ? { kind: 'err', title: '매뉴얼 목차를 읽지 못했습니다', sub: '연결을 확인하고 새로 고침해 주세요. 원본: docs/manual/README.md' } : null;
    const v = this.rdVals({ items: vis, cur: ti, pick: (i) => this.setState({ mdi: i }), bases: BASES, what: '매뉴얼', pre }, accent);
    v.mTitle = doc.name || doc.group || '매뉴얼';
    v.whoText = doc.who === '원장' ? '원장만' : '원장 · 강사';
    /* 머리 단추 줄(공용 parts/head-links.html): 원본 파일 열기 — 새 탭 */
    v.lkBtns = doc.file ? [{ label: '원본 ' + doc.file, tip: '원본 파일 열기(새 탭) · docs/manual/' + doc.file, pick: () => { try { window.open(REPO + doc.file, '_blank', 'noopener'); } catch (e) {} } }] : [];
    return v;
  }
