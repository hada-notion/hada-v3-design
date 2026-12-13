
  setData() {
    return {
      // 학원정보(대표 261211 "지금 고른 관 한 곳의 정보만"): 관 약칭 → 그 관 정보. 관 목록 표가 아니라 지금 고른 관 하나의 입력 화면(아래 ss===6)
      6: {
        '본관': { name: '하다학원 본관', sn: '본관', boss: '강하다', tel: '02-000-0001', cs: '02-000-0002', addr: '예시시 하다로 12', biz: '000-00-00001', reg: '제 0000호', kk: '@hada-main' },
        '2관': { name: '하다학원 2관', sn: '2관', boss: '강하다', tel: '02-000-0003', cs: '02-000-0004', addr: '예시시 하다로 40', biz: '000-00-00001', reg: '제 0001호', kk: '@hada-second' }
      }
    };
  }

  setVals(accent) {
    const st = this.state, ss = ({ 0: 6, 1: 7 })[st.ss ?? 0] ?? 6;   /* 설정 칸 → 이 화면 칸 번호: 학원정보 0 → 6 · 환경 설정 1 → 7. 권한 · 메뉴 · 옵션 · 알림톡 · 연동 · DB 관리 · 휴지통 · 매뉴얼은 각자 공용 표 · 읽기 화면 */
    const SET = __SET__;
    const mi = Math.min(Math.max(0, st.ss ?? 0), SET.length - 1);
    const sd = st.sd || this.setData();
    const put = (fn) => { const d = JSON.parse(JSON.stringify(sd)); fn(d); this.setState({ sd: d }); };
    const v = {
      setTitle: SET[mi][0], setIcon: SET[mi][1], crumbB: SET[mi][0],   /* 제목 · 아이콘 · 경로는 사이드 번호(st.ss, 메뉴 순서)로 — 위에서 바꾼 내용 칸 번호 ss로 읽으면 한 칸씩 밀림(261211 설정 발견) */
      stabs: [], hbtns: [], noteOn: false, noteText: '',
      emptyOn: false, emptyText: '', footOn: false, footText: '', headNote: '',
      frmOn: false, frmHeadOn: false, frmHeadL: '', frmHeadV: '', frmTitle: '', frm: [], frmWarnOn: false, frmWarn: '', frmSave: () => {}, frmReset: () => {}, frmSaveBg: '#CFCCC5', frmSaveLine: '#CFCCC5',
      toastOn: !!st.nt, toastText: st.nt || ''
    };


    // 설정 › 학원정보(대표 261211): 틀의 관 선택(this.state.cur · brName)으로 고른 관 한 곳만 적는 설정 폼. 구역 제목 + 구분선 · 한 줄 = 라벨 | 값 | 변경하기(칸마다 따로 저장) · 켜고 끄는 값 = 토글 · 고르는 값 = 드롭다운. 관 추가 · 순서 · 휴관은 홈 › 관 현황
    if (ss === 6) {
      const ci = st.cur == null ? 0 : st.cur, nm = ci < 0 ? '' : (this.brName ? this.brName(ci) : '') || '';
      /* 관 이름 · 약칭 원본 = 홈 › 관 현황 줄(hada-v3-screen-brhomestd, 관 이름 name · 약칭 c0 — hadaBranch.list와 같은 줄 순서). 여기서 바꾸면 그 줄을 고쳐 관 현황 · 왼쪽 위 관 칸 · 대문이 같은 이름을 읽음(261213 교차 검수 ①). 나머지 칸은 설정 저장 sd[6][약칭] */
      const BRK = 'hada-v3-screen-brhomestd', brO = () => { try { return JSON.parse(localStorage.getItem(BRK) || 'null'); } catch (e) { return null; } };
      const brArr = (o) => { const S0 = (o || {}).s || {}; return (S0.lx && Array.isArray(S0.lx.add)) ? S0.lx.add : Array.isArray(S0.add) ? S0.add : null; };
      const brRow = (o) => { const A = brArr(o); return A ? A.filter((x) => x && x.name)[ci] || null : null; };
      const BR0 = ci < 0 ? null : brRow(brO());
      const BD = sd[6] || {}, saved = Object.assign({ name: '', sn: nm, boss: '', kind: '단과학원', tel: '', cs: '', addr: '', biz: '', reg: '', kk: '' }, BD[nm] || {}, BR0 ? { name: String(BR0.name || ''), sn: String(BR0.c0 || BR0.name || '') } : {});
      const KINDS = ['단과학원', '종합학원', '교습소', '공부방'];
      let STF = []; try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-staff')) || 'null'), A = Array.isArray(o) ? o : ((o && o.L) || []); STF = A.filter((x) => x && x.name && x.status !== '퇴사').map((x) => String(x.name)); } catch (e) { STF = []; }   /* 직원 화면이 남긴 공용 저장 { v, L: [{ name, status … }], names } */
      /* 학원 사진 = 공용 키 'hada-v3-branch-photo' { 관 이름: 데이터 URL }(대문이 읽고 씀, 없으면 키 항목 없음) — 설정 저장(sd[6])에는 두지 않음 */
      const PHK = 'hada-v3-branch-photo', phAll = () => { try { return JSON.parse(localStorage.getItem(PHK) || '{}') || {}; } catch (e) { return {}; } };
      const PH0 = String(phAll()[nm] || '').indexOf('data:image/') === 0 ? phAll()[nm] : '';
      const phSet = (x) => { const o = phAll(); if (x) o[nm] = x; else delete o[nm]; try { localStorage.setItem(PHK, JSON.stringify(o)); } catch (e) { this.flash('사진이 너무 커서 저장하지 못했습니다'); return; } this.setState({ phV: (st.phV || 0) + 1 }); };
      const BOSS = ['선택 안 함'].concat(STF.filter((n, i) => STF.indexOf(n) === i), saved.boss && STF.indexOf(saved.boss) < 0 ? [saved.boss] : []);
      const F = [['H', '기본 정보'], ['name', '관 이름', '예: 하다학원 본관', '서류와 안내에 쓰는 정식 이름입니다.', 1], ['sn', '약칭', '예: 본관', '위쪽 관 선택에 보이는 짧은 이름입니다.'], ['boss', '대표자', '', '직원 화면에 있는 직원 중에서 고릅니다.', 1, '', 'sel'], ['kind', '학원 구분', '', '', 0, '', 'sel'],
        ['H', '연락처 · 주소'], ['tel', '대표 전화', '예: 02-000-0001', '', 1], ['cs', '상담 전화', '예: 02-000-0002', '학부모 상담 안내에 쓰입니다.'], ['addr', '주소', '예: 예시시 하다로 12', ''],
        ['H', '등록 · 사업자'], ['biz', '사업자 등록번호', '예: 000-00-00001', '법정 서류에 찍힙니다.', 1], ['reg', '학원 등록번호', '예: 제 0000호', ''],
        ['H', '학원 사진'], ['photo', '학원 사진', '', '대문(입구 첫 화면)의 관 사진으로도 쓰입니다. 300KB 안으로 자동 줄여 저장합니다.', 0, '', 'img'],
        ['H', '알림 · 연동'], ['kk', '카카오 채널 ID', '예: @hada-main', '알림톡을 보낼 카카오 채널입니다.', 0, '발송 키는 설정 › 연동에서 따로 등록합니다.']];   /* 리포트 표시 이름 · 리포트에 학원명 표시는 알림톡 템플릿에서 정해져 학원정보에서 뺌(대표 261211) */
      const MUST = ['kk', 'biz'], miss = F.filter((f) => MUST.includes(f[0]) && !String(saved[f[0]] || '').trim()).map((f) => f[1]);
      const brPut = (k, x) => { const o = brO(), row = brRow(o); if (!row) return false; const v0 = String(x || '').trim(); if (!v0) { this.flash((k === 'name' ? '관 이름' : '약칭') + '은 비울 수 없습니다'); return null; }
        if (k === 'name') row.name = v0; else row.c0 = v0; try { localStorage.setItem(BRK, JSON.stringify(o)); } catch (e) { return false; }
        if (k === 'sn' && v0 !== nm) { try { const P = JSON.parse(localStorage.getItem(PHK) || '{}') || {}; if (P[nm] && !P[v0]) { P[v0] = P[nm]; delete P[nm]; localStorage.setItem(PHK, JSON.stringify(P)); } } catch (e) { /* 사진은 그대로 */ } }
        try { window.dispatchEvent(new Event('hada-branch')); } catch (e) { /* 알림 못 보내도 저장은 됨 */ } return true; }
      const commit = (k, x) => { if ((k === 'name' || k === 'sn') && BR0) { const ok = brPut(k, x); if (ok === null) return; if (ok) { put((d) => { d[6] = d[6] || {}; const cur0 = Object.assign({}, saved, d[6][nm] || {}, { [k]: String(x).trim() }); if (k === 'sn' && String(x).trim() !== nm) { delete d[6][nm]; d[6][String(x).trim()] = cur0; } else d[6][nm] = cur0; }); return; } }
        put((d) => { d[6] = d[6] || {}; d[6][nm] = Object.assign({}, saved, d[6][nm] || {}, { [k]: x }); }); };
      const flashSave = (lb) => this.flash(nm + ' · ' + lb + this.josa(lb, '을', '를') + ' 저장했습니다');
      const TY = { tog: 'toggle', sel: 'select', img: 'image' }, secs = [];
      F.forEach((f) => { if (f[0] === 'H') { secs.push({ title: f[1], rows: [] }); return; } const k = f[0];
        secs[secs.length - 1].rows.push({ id: 'br-' + k, label: f[1], type: TY[f[6]] || 'text', value: k === 'boss' && !saved.boss ? '선택 안 함' : k === 'photo' ? PH0 : saved[k], options: f[6] === 'sel' ? (k === 'boss' ? BOSS.map((n) => (n === '선택 안 함' ? n : { v: n, ic: String(n).slice(0, 1) })) : KINDS) : undefined, req: !!f[4], hint: f[3] || '', ph: f[2] || '', help: f[5] || '', save: (x) => { if (k === 'photo') { phSet(x); flashSave(f[1]); return; } commit(k, k === 'boss' && x === '선택 안 함' ? '' : x); flashSave(f[1]); } }); });
      Object.assign(v, this.frmVals({ title: (saved.name || nm) + ' 정보',
        warn: miss.length ? '비어 있으면 곤란한 칸: ' + miss.join(' · ') + ' — 알림톡 · 법정 서류가 읽습니다.' : '', sections: secs }, accent));
      v.frmOn = ci >= 0;
      v.headNote = ci < 0 ? '' : F.filter((f) => f[0] !== 'H' && f[6] !== 'tog' && f[0] !== 'kind' && f[0] !== 'photo' && String(saved[f[0]] || '').trim()).length + '개 채움';
      v.emptyOn = ci < 0; v.emptyText = '전체 관을 보고 있습니다. 위쪽 관 선택에서 관 하나를 고르면 그 관의 정보를 적습니다. 관 추가 · 순서 · 휴관은 홈 › 관 현황에서 합니다.';
      v.footOn = true; v.footText = '고른 관 한 곳의 정보입니다. 다른 관은 위쪽 관 선택에서 바꿉니다. 관 추가 · 순서 · 휴관 처리는 홈 › 관 현황에서 합니다.';
      v.setTitle = '학원정보'; v.crumbB = '학원정보';
    }

    // 설정 › 환경 설정(대표 261212 "환경 설정으로 하고 1단계 추천대로", 설계 과제 261208-v3공통틀표\결과\기획\환경설정-설계-261212.md): 고른 관 한 곳의 동작 방식 값. 공용 저장 'hada-v3-env' = { 관 이름: { 키: 값 } } — 화면은 envGet(키)로만 읽음(Screens). 바꾸면 바로 저장.
    if (ss === 7) {
      const ci = st.cur == null ? 0 : st.cur, nm = ci < 0 ? '' : (this.brName ? this.brName(ci) : '') || '';
      const EK = 'hada-v3-env', DEF = { calWeek: '일', calWknd: '표시', calView: '월간', calFrom: 9, calTo: 21, calHol: true, 'nt:수납': true, 'nt:결석': true, 'nt:상담': true, 'nt:할 일': true, 'nt:보강': true };
      const rdAll = () => { try { return JSON.parse(localStorage.getItem(EK) || 'null') || {}; } catch (e) { return {}; } };
      const cur = Object.assign({}, DEF, rdAll()[nm] || {});
      const setK = (k, x, lb) => { const A = rdAll(); A[nm] = Object.assign({}, A[nm] || {}, { [k]: x }); try { localStorage.setItem(EK, JSON.stringify(A)); } catch (e) { this.flash('저장하지 못했습니다'); return; } this.setState({ envV: (st.envV || 0) + 1 }); this.flash(nm + ' · ' + lb + this.josa(lb, '을', '를') + ' 저장했습니다'); };
      const hr = (n) => n + ':00', hrs = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => hr(a + i));
      const sel = (k, lb, opts, hint, num) => ({ id: 'env-' + k, label: lb, type: 'select', value: num ? hr(cur[k]) : cur[k], options: opts, hint: hint || '', save: (x) => setK(k, num ? parseInt(x, 10) : x, lb) });
      const tg = (k, lb, hint) => ({ id: 'env-' + k, label: lb, type: 'toggle', value: !!cur[k], hint: hint || '', save: (x) => setK(k, !!x, lb) });
      const ZK = 'hada-v3-zoom', zcur = (() => { try { return localStorage.getItem(ZK) || '보통'; } catch (e) { return '보통'; } })();
      const AC0 = this.accentGet() || this.accLib().def.toUpperCase();   // 학원 색 = 학원 전체 값 하나(관별 아님) · 읽기는 accentGet 한 곳
      const secs = [
        { title: '학원 색 (학원 전체 · 이 기기에 저장)', rows: [
          { id: 'env-accent', label: '학원 색', type: 'readonly', value: this.accLabel(AC0), hint: '앱 전체의 강조 색(단추 · 선택 줄 · 링크)이 한 번에 바뀝니다. 관마다 따로 정하지 않고 학원에 하나입니다. 글자가 잘 안 읽히는 밝은 색은 자동으로 진하게 맞춥니다.' }] },
        { title: '화면 (이 기기에만 적용)', rows: [
          { id: 'env-zoom', label: '화면 크기', type: 'select', value: zcur, options: ['작게', '보통', '크게', '아주 크게'], hint: '화면 전체(사이드바 · 표 · 보조창)가 함께 커지고 작아집니다. 관과 상관없이 이 기기의 브라우저에만 저장됩니다.', save: (x) => { try { localStorage.setItem(ZK, x); } catch (e) { this.flash('저장하지 못했습니다'); return; } if (window.__hzoom) window.__hzoom(); this.setState({ envV: (st.envV || 0) + 1 }); this.flash('화면 크기를 ' + x + '(으)로 저장했습니다'); } }] },
        { title: '캘린더', rows: [
          sel('calWeek', '한 주 시작 요일', ['일', '월'], '월간·주간 캘린더와 날짜 고르기가 이 요일부터 시작합니다. 보기 설정에서 따로 바꾼 화면은 그 설정을 따릅니다.'),
          sel('calWknd', '주말 표시', ['표시', '숨김'], '숨기면 월간·주간 캘린더가 평일 5일만 보여 줍니다.'),
          sel('calView', '처음 보이는 보기', ['월간', '주간', '목록'], '캘린더를 처음 열 때의 보기입니다.'),
          sel('calFrom', '시간 표시 시작', hrs(6, 12), '주간 보기 세로 눈금의 시작 시각입니다(그보다 이른 일정이 있으면 그 시각부터).', true),
          sel('calTo', '시간 표시 끝', hrs(18, 24), '주간 보기 세로 눈금의 끝 시각입니다(그보다 늦은 일정이 있으면 그 시각까지).', true),
          tg('calHol', '공휴일 표시', '날짜 칸의 빨간 공휴일 표시와 목록의 공휴일 줄입니다.')] },
        { title: '알림 (앱 안)', rows: ['수납', '결석', '상담', '할 일', '보강'].map((n, i) => tg('nt:' + n, n + ' 알림', i ? '' : '끄면 위쪽 알림 종에 그 종류가 나오지 않습니다. 학부모 알림톡은 설정 › 알림톡에서 따로 정합니다.')) }
      ];
      Object.assign(v, this.frmVals({ title: (nm || '전체 관') + ' 환경 설정', sections: secs }, 'var(--강조, ' + accent + ')'));   // 이 화면의 강조(구역 제목 · 토글 · 고른 줄)는 강조 변수를 따라 학원 색이 바뀌면 바로 바뀜
      const acR = (v.frm || []).find((x) => x.id === 'env-accent'); if (acR) { acR.act = '0'; acR.pick = (e) => this.accOpen(e); }   // 학원 색 줄 = 누르면 공용 색 고르기(COLORPICK)
      v.frmOn = ci >= 0;
      v.emptyOn = ci < 0; v.emptyText = '전체 관을 보고 있습니다. 위쪽 관 선택에서 관 하나를 고르면 그 관의 환경 설정을 정합니다.';
      v.footOn = true; v.footText = '고른 관 한 곳의 설정입니다. 바꾸면 바로 저장되고, 캘린더와 알림이 그 값을 따릅니다. 다른 관은 위쪽 관 선택에서 바꿉니다.';
    }

    // 설정 › 알림톡은 공용 표 화면(NotifStd, tools/menus/settings/notif-extra.cjs)으로 옮김(대표 261213 직접 그린 곳 교체 3)

    // 설정 › 권한은 공용 표 화면(PermStd, tools/menus/settings/perm-extra.cjs)으로 옮김 — 직원 초대 창 = 공용 확인 창(대표 261213 직접 그린 곳 교체 3·4)

    // 설정 › DB 관리는 공용 표 화면(DbmStd, tools/menus/settings/dbm-extra.cjs)으로 옮김 — 메뉴 편집 탭은 설정 › 메뉴 한 곳(대표 261213 직접 그린 곳 교체 3)
    // 설정 › 휴지통은 공용 표 화면(TrashStd, tools/menus/settings/trash-extra.cjs)으로 옮김(대표 261213 직접 그린 곳 교체 3)
    // 화면 안 설명 문장은 두지 않고 제목 옆 (?)에(평가셋 261208 '설명은 (?)에' · 화면검사 묶음 다)
    v.tabRowD = (v.stabs.length || v.hbtns.length) ? 'flex' : 'none'; v.headRows = v.tabRowD === 'flex' ? '134px' : '92px';   // 탭·머리 단추가 없는 화면(학원정보 · 환경 설정)은 빈 띠 없이
    v.hlpText = [v.noteOn ? v.noteText : '', v.footOn ? v.footText : ''].filter(Boolean).join(' '); v.hlpOn = !!v.hlpText;
    return v;
  }

