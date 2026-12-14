  // 매뉴얼(상위 메뉴): 글 목록(docs/manual/README.md 표)만 정하고, 그리기는 공용 읽기 화면 부품(tools/parts/read-methods.js · read-tpl.html)
  manVals(accent) {
    const st = this.state, SUBS = __MENU__;   /* 갈래 순서 = p21-menu.json manual, 글 = 사이드 하위 메뉴 칸 */
    const L = this.rdLib(), BASES = ['../manual/', '../docs/manual/'];   /* 앱(docs/app) → ../manual/, 디자인 원본(project) → ../docs/manual/ */
        const REPO = 'https://github.com/hada-notion/hada-v3-design/blob/main/docs/manual/';
    this.rdFetch('README.md', BASES);
    const idxTxt = this.rdText('README.md'), IDX = idxTxt ? L.mdIndex(idxTxt) : null;
    /* 매뉴얼 = 상위 메뉴(대표 261214): 글 하나 = 사이드 하위 메뉴 한 칸(칸 번호 st.ss, 묶음 머리 = 메뉴 3번째 값 grp). 파일 · 보는 사람은 README.md 표에서 이름으로 찾음 */
    const docs = SUBS.map(([n, g]) => { let d = null, gw = '모두'; if (IDX) IDX.forEach((k) => k.docs.forEach((x) => { if (x.name === n && k.name === g) { d = x; gw = k.who; } })); return Object.assign({ name: n }, d || {}, { group: g, path: d && d.file ? 'docs/manual/' + d.file : '', who: gw }); });
    const ti = Math.min(Math.max(0, st.ss ?? 0), Math.max(0, docs.length - 1)), doc = docs[ti] || { name: '', who: '모두' };
    const pre = idxTxt === undefined ? { kind: 'load', title: '매뉴얼 목차를 읽는 중', sub: '잠시만 기다려 주세요.' }
      : idxTxt === null ? { kind: 'err', title: '매뉴얼 목차를 읽지 못했습니다', sub: '연결을 확인하고 새로 고침해 주세요. 원본: docs/manual/README.md' } : null;
    const v = this.rdVals({ items: docs, cur: ti, list: false, bases: BASES, what: '매뉴얼', pre }, accent);
    v.mTitle = doc.name || doc.group || '매뉴얼';
    v.whoText = doc.who === '원장' ? '원장만' : '원장 · 강사';
    /* 머리 단추 줄(공용 parts/head-links.html): 원본 파일 열기 — 새 탭 */
    v.lkBtns = doc.file ? [{ label: '원본 ' + doc.file, tip: '원본 파일 열기(새 탭) · docs/manual/' + doc.file, pick: () => { try { window.open(REPO + doc.file, '_blank', 'noopener'); } catch (e) {} } }] : [];
    return v;
  }
