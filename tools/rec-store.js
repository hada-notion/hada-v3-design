  // ── 공용 기록 저장 (tools/rec-store.js) — 학생 보조창 기록 탭 · 학생 > 상담 표 · 운영 > 일정이 같이 씀 ──
  // 대표 261208 "기록남기기 창이 기록장·일정과 연결" · "추천대로"(구조-화면-대조표 6장). 브라우저 저장 한 곳:
  //  hada-v3-rec = { v:1, L:[{ id, kind:'상담'|'메모', sub:'학생 상담'|'학부모 상담'(상담) · '학습'|'생활'|'연락'|'행정'(메모), at:'YYYY-MM-DDTHH:MM', st:'예정'|'완료'|'취소'(상담만), stu:[학생 이름…],
  //                            who:'어머니'|'아버지'|'기타'(sub가 학부모 상담일 때만), how:'방문'|'전화'|'문자'(상담만), by:쓴 사람, md:본문(마크다운 글) }] }
  // '후속 필요'는 저장하지 않고 계산: 상담 · 예정 · 일시가 지금보다 앞 · 본문이 빔(recSt). 예정 상담에 본문을 쓰고 남기면 같은 줄이 '완료'(새 줄 없음).
  // '오늘' = 2026-12-09 고정(시제품 · tools/gen-dash-vals.js와 같음). 본문 = 노션 같은 마크다운(C-P11 블록 규칙): 줄 머리 # ## ### - 1. [] > --- · **굵게** · / 블록 고르기.
  // 종류 → 구분 목록(한 곳): 상담 = 학생 상담 · 학부모 상담(학부모면 상대 who), 메모 = 학습 · 생활 · 연락 · 행정(대표 확정 261208)
  recSubs() { return { '상담': ['학생 상담', '학부모 상담'], '메모': this.optNames('학생 메모 구분') }; }
  recKindOf(sub) { return this.recSubs()['상담'].includes(sub) ? '상담' : '메모'; }   /* 상담 · 메모 스위치(체크박스)는 없음 — 구분 한 칸이 종류까지 정함(대표 261213): 값이 상담 구분이면 상담 기록 */
  // 처음에는 빈 목록(대표 261208 "시제품 예시 데이터도 다 지워") — 기록은 화면에서 직접 만듦
  recDef() { return []; }
  recLS(k) { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null; } catch (e) { return null; } }
  recListen() {
    if (this._recOn || typeof window === 'undefined' || !window.addEventListener) return; this._recOn = true;
    window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-rec') this.setState({ recRev: (this.state.recRev || 0) + 1 }); });
  }
  recL() {
    this.recListen(); const raw = this.recLS('hada-v3-rec');
    if (raw !== this._recRaw) { this._recRaw = raw; let o = null; try { o = JSON.parse(raw || 'null'); } catch (e) {} this._recC = o && o.v === 1 && Array.isArray(o.L) ? o.L : this.recDef(); }
    return this._recC.map((x) => { const y = Object.assign({}, x, { stu: (x.stu || []).slice() }); if (y.kind === '학생 상담' || y.kind === '학부모 상담') { y.sub = y.kind; y.kind = '상담'; } if (!y.sub) y.sub = y.kind === '상담' ? '학부모 상담' : '연락'; return this.recOne(y); });
  }
  // 상담은 학생 한 명만(대표 261210): 여러 명이 든 상담은 첫 학생만 남기고 나머지 이름은 본문 맨 위 '함께: …' 한 줄로 — 읽을 때 정리(다음 저장 때 그대로 저장에 씀)
  recOne(y) { if (y && y.kind === '상담' && (y.stu || []).length > 1) { const rest = y.stu.slice(1).filter(Boolean); y.stu = y.stu.slice(0, 1); if (rest.length) y.md = '함께: ' + rest.join(', ') + (String(y.md || '').trim() ? '\n' + y.md : ''); } return y; }
  recMe() { return '강하다'; }   /* 시제품의 지금 사용자(예시 원장) — 서버 판은 로그인 사용자 */
  recTouch(x, isNew) { const d = new Date(), p = (n) => String(n).padStart(2, '0'), t = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()), me = this.recMe(); if (isNew) { x.createdBy = me; x.createdAt = t; } else if (!x.createdBy) { x.createdBy = x.by || ''; x.createdAt = x.at || ''; } x.updatedBy = me; x.updatedAt = t; return x; }   /* 메타데이터(대표 261211 ⑥) — 기존 줄은 화면에서 by · at으로 채워 보임 */
  recSave(L) { const raw = JSON.stringify({ v: 1, L }); try { localStorage.setItem('hada-v3-rec', raw); } catch (e) {} this._recRaw = null; }
  recNewId() { this._recSeq = (this._recSeq || 0) + 1; return 'n' + Date.now().toString(36) + this._recSeq; }
  recToday() { const d = new Date(), p = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }   /* 실제 오늘(옛: 시제품 고정 12-09 — 새 상담이 어제로 찍히던 원인, 대표 261211) */
  recNow() { const d = new Date(), p = (x) => String(x).padStart(2, '0'); return this.recToday() + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  recFlash(t) { if (this.flash) this.flash(t); else if (this.frFlash) this.frFlash(t); }
  // 화면에 보일 상태: 저장된 상태 + 계산한 '후속 필요'
  recIsC(x) { return x.kind === '상담'; }
  recAv(by) { const A = this.avPal ? this.avPal() : [['#EFEEEB', '⟦값:회색-7|글자⟧']]; let h = 0; String(by || '').split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return A[h % A.length]; }   /* 쓴 사람 아바타 색 = 피드 카드와 같은 팔레트 · 같은 해시 */
  recPal(n) { return (this.optClr && this.optClr(n)) || ['#EFEEEB', '⟦값:회색-7|글자⟧']; }   /* 옵션 팔레트 이름 → [바탕, 글자] */
  recStC() { return { '예정': this.recPal('주황'), '완료': this.recPal('초록'), '취소': this.recPal('회색'), '후속 필요': this.recPal('빨강') }; }
  recSt(x) { if (!this.recIsC(x)) return ''; if (x.st === '예정' && x.at < this.recNow() && !String(x.md || '').trim()) return '후속 필요'; return x.st || '완료'; }
  recFmt(at) { const m = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(at || ''); if (!m) return at || ''; const h = +m[4]; return (+m[2]) + '월 ' + (+m[3]) + '일 ' + (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + m[5]; }
  recShort(at) { const m = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(at || ''); return m ? (+m[2]) + '/' + (+m[3]) + ' ' + m[4] + ':' + m[5] : at || ''; }
  // ── 마크다운 본문 → 블록(저장된 카드·펼침) ──
  recInline(s) { s = String(s || '').replace(/<\/?(?:i|u|s)>|<span data-[fb]c="\w+"(?: data-bc="\w+")?>|<\/span>/g, '');   /* 편집기 서식 꼬리표(기울임 · 밑줄 · 색)는 글만 */
    const out = [], re = /\*\*([^*]+)\*\*/g; let i = 0, m; while ((m = re.exec(s))) { if (m.index > i) out.push({ text: s.slice(i, m.index), s: '' }); out.push({ text: m[1], s: 'font-weight:⟦값:굵기-700⟧;color:⟦값:회색-9⟧' }); i = m.index + m[0].length; } if (i < s.length || !out.length) out.push({ text: s.slice(i), s: '' }); return out; }
  recBlocks(md) {
    const B = [], P = 'display:flex;align-items:flex-start;gap:8px;font-size:⟦값:글자-14⟧px;line-height:1.7;color:⟦값:회색-8⟧;overflow-wrap:anywhere', MK = 'flex:none;min-width:18px;color:⟦값:회색-6⟧;font-size:⟦값:글자-13⟧px;line-height:1.85';
    let ol = 0;
    String(md || '').split('\n').forEach((ln) => {
      const t = ln.replace(/\s+$/, ''); if (!t.trim()) { ol = 0; return; }
      let m; const mk = (st, text, o) => B.push(Object.assign({ st, hr: false, txt: true, mk: '', mkOn: false, mks: MK, parts: this.recInline(text) }, o || {}));
      if (/^---+$/.test(t.trim())) { ol = 0; B.push({ hr: true, txt: false, st: '', mk: '', mkOn: false, mks: '', parts: [] }); }
      else if ((m = /^(#{1,3}) (.*)$/.exec(t))) { ol = 0; mk('font-size:' + [17, 15, 14][m[1].length - 1] + 'px;font-weight:⟦값:굵기-700⟧;line-height:1.5;color:⟦값:회색-9⟧;margin-top:4px;overflow-wrap:anywhere', m[2]); }
      else if ((m = /^[-*] (.*)$/.exec(t))) { ol = 0; mk(P, m[1], { mk: '•', mkOn: true }); }
      else if ((m = /^(\d+)\. (.*)$/.exec(t))) { ol++; mk(P, m[2], { mk: ol + '.', mkOn: true }); }
      else if ((m = /^\[( |x|X)?\] ?(.*)$/.exec(t))) { ol = 0; const on = /x/i.test(m[1] || ''); mk(P + (on ? ';color:#8A877F' : ''), m[2], { mk: on ? '☑' : '☐', mkOn: true, mks: MK + ';font-size:⟦값:글자-15⟧px;color:' + (on ? '⟦값:초록-6|글자⟧' : '⟦값:회색-6|글자⟧') }); }
      else if ((m = /^> \[!(\w*)\|([^\]]*)\] ?(.*)$/.exec(t))) { ol = 0; const BGC = { '': '#F1F1EF', gray: '#F1F1EF', brown: '#F4EEEE', orange: '#FBECDD', yellow: '#FBF3DB', green: '#EDF3EC', blue: '#E7F3F8', purple: '#F6F3F9', pink: '#FAF1F5', red: '#FDEBEC' }; mk('padding:8px 12px;background:' + (BGC[m[1]] || BGC['']) + ';border-radius:6px;font-size:⟦값:글자-14⟧px;line-height:1.7;color:⟦값:회색-8⟧;overflow-wrap:anywhere', (m[2] ? m[2] + ' ' : '') + m[3]); }   /* 알림 상자 */
      else if ((m = /^> ?(.*)$/.exec(t))) { ol = 0; mk('padding:6px 12px;border-left:3px solid #CFCCC5;background:#F7F7F5;border-radius:4px;font-size:⟦값:글자-14⟧px;line-height:1.7;color:⟦값:회색-8⟧;overflow-wrap:anywhere', m[1]); }
      else { ol = 0; mk('font-size:⟦값:글자-14⟧px;line-height:1.7;color:⟦값:회색-8⟧;overflow-wrap:anywhere', t); }
    });
    return B;
  }
  recPlain(md) { return String(md || '').replace(/<\/?(?:i|u|s)>|<span data-[fb]c="\w+"(?: data-bc="\w+")?>|<\/span>/g, '').split('\n').map((l) => l.replace(/^(#{1,3} |[-*] |\d+\. |> )/, '').replace(/^\[!\w*\|[^\]]*\] ?/, '').replace(/^\[( |x|X)?\] ?/, '').replace(/^---+$/, '').replace(/\*\*([^*]+)\*\*/g, '$1').trim()).filter(Boolean).join(' · '); }
  // / 블록 고르기 (C-P11)
  recSlashItems() { return [['본문', '글자만 작성', 'Aa', ''], ['제목 1', '큰 제목', 'H1', '# '], ['제목 2', '중간 제목', 'H2', '## '], ['제목 3', '작은 제목', 'H3', '### '], ['목록', '글머리 기호', '•', '- '], ['번호 목록', '1, 2, 3', '1.', '1. '], ['할 일', '체크 칸', '[]', '[] '], ['인용', '따옴표 줄', '>', '> '], ['구분선', '가로줄', '---', '---']]; }
  recSlashOf(val, pos) { const ls = val.lastIndexOf('\n', pos - 1) + 1, m = /^\/(\S{0,8})$/.exec(val.slice(ls, pos)); return m ? { q: m[1], ls, pos, i: 0 } : null; }
  recSlashList(sl) { const q = (sl && sl.q) || ''; return this.recSlashItems().filter((x) => !q || x[0].includes(q) || x[3].trim().startsWith(q)); }
  recSlashPick(it) {
    const S = this.state, sl = S.recSl, val = S.recDraft || ''; if (!sl || !it) { this.setState({ recSl: null }); return; }
    const nv = val.slice(0, sl.ls) + it[3] + val.slice(sl.pos), caret = sl.ls + it[3].length;
    this.setState({ recDraft: nv, recSl: null });
    if (typeof document !== 'undefined') setTimeout(() => { const t = document.querySelector('textarea[aria-label="기록 작성"]'); if (t) { t.focus(); try { t.setSelectionRange(caret, caret); } catch (e) {} } }, 40);
  }
  // 학생 기록 탭 상담 카드 '상담에서 보기 →'(대표 261210): 틀(build-app goto → sync.cnGo)이 상담 화면을 열고, 상담 화면(consult-block cnGoTo)이 그 줄 보조창 · 기록 탭을 엶
  recCnGo(x) { try { parent.postMessage({ hada: 1, from: 'stu', go: 'cnstd', rs: 3, ss: 5, sync: { cnGo: { id: x.id, t: Date.now() } } }, '*'); } catch (e) {} }
  // 보조창 기록 탭 값 — 학생 화면(recStuOn)일 때만: 그 학생 기록 피드와 쓰기(학생 고정 · 상담 ↔ 메모 바꿀 수 있음). 아니면 null(옛 메모 탭이 그대로)
  //   상담 화면 기록 탭은 여기서 안 만듦 — 공용 보조창 doc 편집기 칸(tools/std/consult-block.js cnDocBlock, 261210)
  recAsideVals(sel0, accent) {
    if (!this.recStuOn || !this.recStuOn()) return null;
    const S = this.state, me = '강하다', name = sel0.name, k0 = sel0.k0 || sel0.name, now = this.recNow(), meV = this.stuValOf ? this.stuValOf(this.sk ? this.sk(sel0) : k0, name) : name;   /* 동명이인이면 meV = 이름 + 열쇠(대표 261211) */
    const mine = (x) => x.stu.includes(name) || x.stu.includes(k0) || x.stu.includes(meV), all = this.recL(), L0 = all.filter(mine);
    const edx = S.recEd ? L0.find((x) => x.id === S.recEd) : null;
    // 대표 261208 "기록 탭 세련되게" — 1안: 피드 맨 위 입력칸 하나(누르면 펼침) · 보기는 밑줄 탭(전체 · 상담 · 메모) · 예정 · 후속 필요는 목록 맨 위
    const kind = edx ? edx.kind : this.recKindOf(S.recSub), isC = kind === '상담', SB = this.recSubs()[kind], sub = edx ? edx.sub : (SB.includes(S.recSub) ? S.recSub : SB[0]), isP = isC && sub === '학부모 상담', tab = ['전체', '상담', '메모'].includes(S.recTab) ? S.recTab : '전체';
    const at = S.recAt || (edx && edx.at) || now, who = S.recWho || (edx && edx.who) || '어머니', how = S.recHow || (edx && edx.how) || '전화';
    const stu = S.recStuFor === name && S.recStu ? S.recStu : [meV], md = S.recDraft || '', can = !!md.trim() || (isC && !edx && at > now);
    const sig = this.recSlashList(S.recSl);
    // 칩 = 부품 결정 4 선택 색(#E8EDF8 · #2F4FA8 · 700), 안 고른 칩은 옅은 회색 바탕 · 테두리 없음
    const chip = (label, on, pick, extra) => Object.assign({ label, pick, on: on ? 'true' : 'false', bg: on ? '⟦값:강조-연한바탕⟧' : '#F1F0ED', bg2: on ? '⟦값:강조-연한바탕⟧' : '#FFFFFF', ink: on ? '⟦값:강조⟧' : '⟦값:회색-8|글자⟧', wt: on ? 700 : 500, cur: edx ? 'default' : 'pointer',
      sbg: on ? '#FFFFFF' : 'transparent', sink: on ? '⟦값:회색-9|글자⟧' : '⟦값:회색-6|글자⟧', ssh: on ? '0 1px 2px rgba(31,30,27,.08)' : 'none' }, extra || {});   /* s* = 알약 묶음(탭 층 규칙 8, 대표 261209) */
    // ── 속성 태그 한 줄(대표 261209 "라벨 없이 바로 선택" · "열리는 창은 실제 입력창 디자인으로") — 값은 recSubs · 상대 · 방식 · 일시(대표 확정 261208), 색 하나씩 ──
    const COL = { '학생 상담': '파랑', '학부모 상담': '주황', '등록 상담': '보라', '학습': '보라', '생활': '초록', '연락': '파랑', '행정': '회색', '어머니': '분홍', '아버지': '파랑', '기타': '회색', '방문': '보라', '전화': '파랑', '문자': '노랑' };   /* 색은 옵션 팔레트 이름으로(상담 구분 = 상담 표 기준: 학생 파랑 · 학부모 주황, 대표 261211) */
    const tg = (label, dot) => { const c = this.recPal(COL[label] || '회색'); return { label, bg: c[0], ink: c[1], dot: c[1], dotOn: !!dot }; };
    const dd = S.recDd && S.recDdFor === name && this._rddAway ? S.recDd : null;   /* 다시 연 화면에서 저장된 '열림'은 닫힌 것으로 */
    const ddClose = () => { this.setState({ recDd: null }); if (this._rddAway && typeof window !== 'undefined') { window.removeEventListener('pointerdown', this._rddAway, true); window.removeEventListener('keydown', this._rddKey, true); this._rddAway = null; } };
    const ddOpen = (key) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (edx && key !== 'at' && key !== 'how' && key !== 'who') return; if (dd && dd.k === key) { ddClose(); return; }
      const b = e && e.currentTarget, W = b && b.offsetParent ? b.offsetParent.clientWidth : 9999, x = b ? Math.max(0, Math.min(b.offsetLeft, W - 240)) : 0, y = b ? b.offsetTop + b.offsetHeight + 4 : 0; this.setState({ recDd: { k: key, x, y }, recDdFor: name, recW: true });
      if (typeof window !== 'undefined' && !this._rddAway) { this._rddAway = (ev) => { const t = ev && ev.target; if (t && t.closest && t.closest('[data-rdd],[data-rtag]')) return; ddClose(); }; this._rddKey = (ev) => { if (ev && ev.key === 'Escape') { if (ev.stopPropagation) ev.stopPropagation(); ddClose(); } };   /* Esc = 닫기(보조창은 그대로) */
        setTimeout(() => { if (this._rddAway) { window.addEventListener('pointerdown', this._rddAway, true); window.addEventListener('keydown', this._rddKey, true); } }, 0); } };
    const ddPick = (fn) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); fn(); ddClose(); };
    const tagOf = (key, nm, label, dot) => Object.assign(tg(label, dot), { key, nm, open: dd && dd.k === key ? 'true' : 'false', ring: dd && dd.k === key ? '0 0 0 2px #C9D6F2' : 'none', cur: 'pointer', tog: ddOpen(key) });
    const atT = this.recFmt(at), recTags = isC ? [tagOf('sub', '구분', sub)].concat(isP ? [tagOf('who', '상대', who, 1)] : [], [tagOf('how', '방식', how, 1), Object.assign(tagOf('at', '일시', atT), { bg: '#F1F0ED', ink: '⟦값:회색-7|글자⟧', dotOn: false })]) : [tagOf('sub', '구분', sub)];
    const ddOpts = !dd ? [] : dd.k === 'sub' ? [['상담', this.recSubs()['상담']], ['메모', this.recSubs()['메모']]].reduce((o, [g, L]) => o.concat(L.map((k, i) => [k, sub === k, () => this.setState({ recSub: k, recAt: g === '상담' ? (S.recAt || this.recNow()) : S.recAt, recSl: null }), 0, i ? '' : g])), []) : dd.k === 'who' ? ['어머니', '아버지', '기타'].map((k) => [k, who === k, () => this.setState({ recWho: k }), 1]) : dd.k === 'how' ? ['방문', '전화', '문자'].map((k) => [k, how === k, () => this.setState({ recHow: k }), 1]) : [];
    const ddVals = { recTags, recDdOn: !!dd, recDdNm: dd ? ({ sub: '구분', who: '상대', how: '방식', at: '일시' })[dd.k] + ' 고르기' : '', recDdX: dd ? dd.x : 0, recDdY: dd ? dd.y : 0, recDdAtOn: !!dd && dd.k === 'at',
      recDdItems: ddOpts.map(([k, on, fn, dot, hd]) => Object.assign(tg(k, dot), { hd: hd || '', hdOn: !!hd, on: on ? 'true' : 'false', sel: on, rbg: on ? '#F1F4FB' : 'transparent', pick: ddPick(fn) })),
      recDayT: isC ? '' : this.recFmt(now).replace(/ 오[전후].*$/, '') };
    // ── 공용 편집기(tools/editor/hada-doc.js) — 본문은 그대로 마크다운 글로 저장, 편집기에는 블록으로(같은 글이면 같은 블록을 돌려줘 커서 유지) ──
    const HD = typeof window !== 'undefined' && window.HadaDocMd, dc = this._recDoc || {};
    const docV = !HD ? '[]' : (dc.md === md ? dc.json : JSON.stringify(HD.fromMd(md)));
    const docIn = (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; const m2 = HD.toMd(B); this._recDoc = { md: m2, json: JSON.stringify(B) }; if (m2 !== (this.state.recDraft || '')) this.setState({ recDraft: m2, recW: true }); };
    const wOn = !!(S.recW || md || edx);
    const stuP = (arr) => this.setState({ recStu: arr, recStuFor: name });
    const names = this.stuData ? this.stuData().filter((r) => !r.draft).map((r) => r.name) : [];
    const reset = () => this.setState({ recDraft: '', recEd: null, recSl: null, recAt: null, recWho: null, recHow: null, recStu: null, recStuFor: null, recPick: false, recW: false, recHelp: false, recDd: null });
    const add = () => {
      { const de = typeof document !== 'undefined' && document.querySelector('[data-recdoc]'); if (de && de.flush) de.flush(); }   /* 편집기에 남은 글을 먼저 받음 */
      const s2 = this.state, text = String(s2.recDraft || '').trim(), Lx = this.recL(), e2 = s2.recEd ? Lx.find((x) => x.id === s2.recEd) : null, nw = this.recNow();
      const k2 = e2 ? e2.kind : this.recKindOf(s2.recSub), SB2 = this.recSubs()[k2], b2 = e2 ? e2.sub : (SB2.includes(s2.recSub) ? s2.recSub : SB2[0]), c2 = k2 === '상담', a2 = s2.recAt || (e2 && e2.at) || nw, w2 = s2.recWho || (e2 && e2.who) || '어머니', h2 = s2.recHow || (e2 && e2.how) || '전화', st2 = s2.recStuFor === name && s2.recStu ? s2.recStu : [name];
      if (e2) { if (!text) return; Object.assign(e2, { md: text, st: '완료', at: a2, who: b2 === '학부모 상담' ? w2 : '', how: h2, stu: st2 }); }
      else { if (!text && !(c2 && a2 > nw)) return; Lx.push({ id: this.recNewId(), kind: k2, sub: b2, at: c2 ? a2 : nw, st: c2 ? (a2 > nw ? '예정' : '완료') : '', stu: st2, who: b2 === '학부모 상담' ? w2 : '', how: c2 ? h2 : '', by: me, md: text }); }
      this.recSave(Lx); reset(); this.recFlash(e2 ? '상담을 완료로 남겼습니다' : '기록을 남겼습니다');
    };
    const openEd = (x) => this.setState({ recW: true, recEd: x.id, recKind: x.kind, recSub: x.sub, recAt: x.at, recWho: x.who, recHow: x.how, recStu: x.stu.slice(), recStuFor: name, recDraft: x.md || '', recSl: null });
    const cardOf = (x, hd) => { const st = this.recSt(x), pend = st === '예정' || st === '후속 필요', open = !!(S.recOpen || {})[x.id], C = this.recStC()[st] || ['#EFEEEB', '⟦값:회색-6|글자⟧'];
      const pv = this.recPlain(x.md) || (this.recIsC(x) ? '본문이 아직 없습니다. 상담 뒤에 눌러서 기록을 남기세요.' : ''), sub = this.recIsC(x) ? [x.who, x.how].filter(Boolean).join(' · ') : '';
      return { tags: [Object.assign(tg(x.sub), { nm: x.kind + ' · 구분' })].concat(x.who ? [Object.assign(tg(x.who, 1), { nm: '상대' })] : [], x.how ? [Object.assign(tg(x.how, 1), { nm: '방식' })] : []), id: x.id, hd, hdOn: !!hd, ini: String(x.by || '').slice(0, 1), by: x.by, abg: this.recAv(x.by)[0], aink: this.recAv(x.by)[1], meta: this.recFmt(x.at), kind: x.kind + ' · ' + x.sub, mmOn: !this.recIsC(x), metaT: [this.recFmt(x.at), x.by].filter(Boolean).join(' · '), tagT: [x.sub, x.who, x.how].filter(Boolean).join(' · ') + (x.stu.length > 1 ? ' · 함께 ' + x.stu.join(' · ') : ''),   /* 태그 칩 3개 → 회색 한 줄(대표 261217 '메모탭 디자인 매우 안좋아') */ kbg: this.recPal(COL[x.sub] || '회색')[0], kink: this.recPal(COL[x.sub] || '회색')[1],
        stOn: !!st, st, sbg: C[0], sink: C[1], stuOn: x.stu.length > 1, stuT: x.stu.join(' · '), subOn: !!sub, sub, pv, pvInk: x.md ? '⟦값:회색-8|글자⟧' : '#8A877F', open, closed: !open, blocks: this.recBlocks(x.md), hasBody: !!String(x.md || '').trim(),
        box: 'box-sizing:border-box;display:flex;flex-direction:column;gap:8px;' + (false ? 'padding:12px 14px;border-radius:12px;background:#F1F4FB;border:1px solid #DCE5F8' : 'padding:16px 2px;border-bottom:⟦값:선-구분⟧'), actOn: pend, edOn: S.recEd === x.id,
        toggle: this.recIsC(x) ? () => { const pg = (((this.SPEC && this.SPEC().aside) || {}).pages || {})['P-상담']; if (pg) this.setState({ apg: { kind: 'P-상담', key: x.id, dtab: (this.state || {}).dtab || 0 }, dtab: 0, emDr: null }); else this.recCnGo(x); } : () => this.setState({ recOpen: Object.assign({}, S.recOpen || {}, { [x.id]: !open }) }),   /* 상담 카드 본문을 눌러도 '상담에서 보기 →'와 같은 상담 하위 페이지로 */
        write: (e) => { if (e && e.stopPropagation) e.stopPropagation(); openEd(x); },
        cnOn: this.recIsC(x), cnGo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.recCnGo(x); },   /* 상담 항목 = 상담 화면 그 줄 · 기록 탭으로 넘어가는 표시(누를 때만 넘어감) */
        cancel: (e) => { if (e && e.stopPropagation) e.stopPropagation(); const Lx = this.recL(), y = Lx.find((z) => z.id === x.id); if (y) { y.st = '취소'; this.recSave(Lx); if (S.recEd === x.id) reset(); else this.setState({ recRev: (S.recRev || 0) + 1 }); this.recFlash('상담을 취소로 변경했습니다'); } } }; };
    const isPend = (x) => { const t = this.recSt(x); return t === '예정' || t === '후속 필요'; };
    const pin = L0.filter(isPend).sort((a, b) => (this.recSt(a) === '예정' ? 0 : 1) - (this.recSt(b) === '예정' ? 0 : 1) || a.at.localeCompare(b.at));
    const inTab = (t) => (x) => t === '전체' || (t === '상담' ? this.recIsC(x) : x.kind === '메모');
    const lst = L0.filter(inTab(tab)).filter((x) => !isPend(x)).sort((a, b) => b.at.localeCompare(a.at)), pinT = pin.filter(inTab(tab));
    const feedL = L0.filter(inTab(tab)).sort((a, b) => String(b.at).localeCompare(String(a.at))), cards = feedL.map((x) => cardOf(x, ''));   /* ⑧ 대표 261211: 예정 · 후속 필요도 피드 안 상태 태그로 */
    const V = ['피드', '목록', '캘린더'].includes(S.recV) ? S.recV : '피드';
    const p2 = (n) => String(n).padStart(2, '0'), stC = this.recStC();
    const rowOf = (x) => { const st = this.recSt(x), m = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(x.at || ''), open = !!(S.recLOpen || {})[x.id], pv = this.recPlain(x.md), C = stC[st] || ['#EFEEEB', '⟦값:회색-6|글자⟧'];
      return { id: x.id, d: m ? (+m[2]) + '/' + (+m[3]) + (this.recIsC(x) ? ' ' + m[4] + ':' + m[5] : '') : '', k: this.recIsC(x) ? x.sub : '메모 · ' + x.sub, kbg: this.recPal(COL[x.sub] || '회색')[0], kink: this.recPal(COL[x.sub] || '회색')[1],
        stOn: !!st, st, sbg: C[0], sink: C[1], sum: (pv.split('\n').find((t) => t.trim()) || '').trim() || '본문 없음', sumInk: pv.trim() ? '⟦값:회색-8|글자⟧' : '⟦값:회색-4|글자⟧', pv: pv.trim() || '본문이 아직 없습니다', meta: [x.by, this.recFmt(x.at), x.who, x.how].filter(Boolean).join(' · '),
        open, openA: open ? 'true' : 'false', tog: () => this.setState({ recLOpen: Object.assign({}, this.state.recLOpen || {}, { [x.id]: !open }) }),
        feed: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ recV: '피드', recTab: '전체', recOpen: Object.assign({}, this.state.recOpen || {}, { [x.id]: true }) }); if (typeof setTimeout !== 'undefined') setTimeout(() => { const el = typeof document !== 'undefined' && document.querySelector('[data-recid="' + x.id + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60); },
        cnOn: this.recIsC(x), cnGo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.recCnGo(x); } }; };
    const rows = feedL.map(rowOf);
    // 캘린더(작은 월 달력): 그 학생 기록이 있는 날에 점(상담 = 파랑 · 메모 = 회색), 날짜를 누르면 그날 기록
    const t0 = this.recToday(), cm = /^\d{4}-\d{2}$/.test(S.recCm || '') ? S.recCm : t0.slice(0, 7), cy = +cm.slice(0, 4), cmo = +cm.slice(5, 7), first = new Date(cy, cmo - 1, 1), nd = new Date(cy, cmo, 0).getDate(), off = first.getDay();
    const cd = S.recCd && S.recCd.slice(0, 7) === cm ? S.recCd : '', byDay = {}; feedL.forEach((x) => { const k = String(x.at || '').slice(0, 10); (byDay[k] = byDay[k] || []).push(x); });
    const cells = []; for (let i = 0; i < off; i++) cells.push({ n: '', dots: [], bg: 'transparent', ink: '#C9C6BF', wt: 400, ol: 'none', aria: '', onA: 'false', pick: () => {} });
    for (let d = 1; d <= nd; d++) { const k = cm + '-' + p2(d), xs = byDay[k] || [], on = cd === k, td = k === t0, dw = (off + d - 1) % 7;
      cells.push({ n: String(d), dots: xs.slice(0, 3).map((x) => ({ c: this.recIsC(x) ? '⟦값:강조⟧' : '#A3A19B' })), bg: on ? '⟦값:강조-연한바탕⟧' : (xs.length ? '#F7F7F5' : 'transparent'), ink: on ? '⟦값:강조⟧' : dw === 0 ? '#C0392B' : dw === 6 ? '⟦값:요일-토|글자⟧' : '⟦값:회색-8|글자⟧', wt: on || td ? 700 : 400, ol: td ? '1.5px solid ⟦값:강조⟧' : 'none', aria: cmo + '월 ' + d + '일 기록 ' + xs.length + '건', onA: on ? 'true' : 'false', pick: () => this.setState({ recCd: on ? '' : k }) }); }
    const mv = (n) => () => { const z = new Date(cy, cmo - 1 + n, 1); this.setState({ recCm: z.getFullYear() + '-' + p2(z.getMonth() + 1), recCd: '' }); };
    const cdRows = cd ? (byDay[cd] || []).map(rowOf) : feedL.filter((x) => String(x.at || '').slice(0, 7) === cm).map(rowOf);
    const viewVals = { recViewL: ['피드', '목록', '캘린더'].map((t) => ({ t, on: V === t ? 'true' : 'false', bg: V === t ? '⟦값:회색-2⟧' : '⟦값:회색-1⟧', ink: V === t ? '⟦값:회색-9|글자⟧' : '⟦값:회색-6|글자⟧', wt: V === t ? 700 : 500, sh: 'none', pick: () => this.setState({ recV: t }) })),
      recVFeed: V === '피드', recVList: V === '목록', recVCal: V === '캘린더', recRows: rows, recRowsNone: rows.length === 0,
      recCmT: cy + '년 ' + cmo + '월', recPn: this.pnMake({ t: cy + '년 ' + cmo + '월', prev: mv(-1), next: mv(1), size: 'mini' }),   /* 머리 = 공용 기간 넘김 부품 작은 크기(대표 작업 261213) */ recCmHead: '일월화수목금토'.split('').map((t, i) => ({ t, ink: i === 0 ? '#C0392B' : i === 6 ? '⟦값:강조|글자⟧' : '#8F8C85' })), recCmCells: cells,
      recCdT: cd ? (+cd.slice(5, 7)) + '월 ' + (+cd.slice(8, 10)) + '일 기록 ' + cdRows.length + '건' : cmo + '월 기록 ' + cdRows.length + '건 · 날짜를 누르면 그날만', recCdRows: cdRows, recCdNone: cdRows.length === 0 };
    const nOf = (t) => L0.filter(inTab(t)).length;
    return Object.assign(ddVals, viewVals, { recDocV: docV, recDocIn: docIn }, {
      showMemo: false, showRec: !sel0.draft && S.dtab === 1,
      recTabs: ['전체', '상담', '메모'].map((k) => Object.assign(chip(k, tab === k, () => this.setState({ recTab: k, recSl: null })), { n: String(nOf(k)), line: 'transparent', ink2: tab === k ? '⟦값:옵션-파랑-글자⟧' : '⟦값:회색-8|글자⟧', fbg: tab === k ? '⟦값:옵션-파랑-바탕⟧' : '⟦값:회색-2⟧', wt: tab === k ? 700 : 500 })), recIsP: isP,
      recWOn: wOn, recWOpen: () => { if (!this.state.recW) this.setState({ recW: true }); }, recBoxPad: wOn ? '10px 12px' : '14px 16px', recBoxBd: wOn ? '#C9D6F2' : '#D3D1CB', recBoxBs: wOn ? 'solid' : 'dashed',   /* 접힘 = 폭 채운 점선 칸 '+ 새 기록'(대표 261217 피드 시안) */ recTaH: wOn ? Math.min(320, Math.max(76, md.split('\n').length * 22 + 8)) + 'px' : '24px',
      recPh: wOn ? '기록을 적어 두세요 · / 로 블록 고르기' : '+ 새 기록',
      recHelpOn: !!S.recHelp, recHelpTog: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ recHelp: !this.state.recHelp, recW: true }); }, recHelpBg: S.recHelp ? '⟦값:강조-연한바탕⟧' : 'transparent', recHelpInk: S.recHelp ? '⟦값:강조⟧' : '#8A877F',
      recSubs: SB.map((k) => chip(k, sub === k, () => { if (edx) return; this.setState({ recSub: k }); })), recDayOn: !isC, recIsC: isC, recEdOn: !!edx, recFeedOn: V === '피드', recEdT: edx ? this.recShort(edx.at) + ' 예정 상담을 열었습니다' : '', recEdOff: reset, recCancel: (e) => { if (e && e.stopPropagation) e.stopPropagation(); reset(); },
      recAt: at, recAtIn: (e) => this.setState({ recAt: (e && e.target && e.target.value) || '' }),
      recWhos: ['어머니', '아버지', '기타'].map((k) => chip(k, who === k, () => this.setState({ recWho: k }))), recHows: ['방문', '전화', '문자'].map((k) => chip(k, how === k, () => this.setState({ recHow: k }))),
      // 학생: 학생 화면에서 쓰면 그 학생 고정(빼기 · 추가 없음), 상담 화면에서 쓰면 한 명을 바꿀 수 있음(대표 261210 '상담은 학생 한 명만')
      recStus: [], recPickBtnOn: false, recPickT: '', recPickOn: false, recPickTog: () => this.setState({ recPick: !this.state.recPick }),
      recPickList: names.filter((n) => !stu.includes(n)).map((n) => ({ n, pick: () => { stuP([n]); this.setState({ recPick: false }); } })),
      recDraft: md, recDraftIn: (e) => { const t = e && e.target, val = (t && t.value) || '', pos = t && t.selectionStart != null ? t.selectionStart : val.length; this.setState({ recDraft: val, recSl: this.recSlashOf(val, pos) }); },
      recKey: (e) => { const k = e && e.key, sl = this.state.recSl;
        if (k === 'Enter' && (e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); add(); return; }
        if (k === 'Escape' && !sl && !String(this.state.recDraft || '').trim() && !this.state.recEd) { this.setState({ recW: false, recHelp: false, recPick: false }); if (e.target && e.target.blur) e.target.blur(); return; }
        if (sl) { const li = this.recSlashList(sl); if (k === 'Escape') { if (e.preventDefault) e.preventDefault(); this.setState({ recSl: null }); } else if (k === 'ArrowDown' || k === 'ArrowUp') { if (e.preventDefault) e.preventDefault(); this.setState({ recSl: Object.assign({}, sl, { i: (sl.i + (k === 'ArrowDown' ? 1 : li.length - 1)) % Math.max(1, li.length) }) }); } else if (k === 'Enter' && li.length) { if (e.preventDefault) e.preventDefault(); this.recSlashPick(li[sl.i % li.length]); } } },
      recSlOn: !!S.recSl && sig.length > 0, recSlItems: sig.map((x, i) => ({ name: x[0], sub: x[1], ic: x[2], key: x[3].trim() || '—', bg: S.recSl && i === (S.recSl.i % sig.length) ? '#EFEEEB' : 'transparent', pick: () => this.recSlashPick(x) })),
      recAdd: add, recBtn: edx ? '상담 완료로 남기기' : '기록 남기기', recBtnBg: can ? accent : '#E3E1DC', recBtnInk: can ? '#FFFFFF' : '#8A877F', recBtnCur: can ? 'pointer' : 'default',
      recNone: cards.length === 0, recNoneT: L0.length ? '이 보기에 맞는 기록이 없습니다' : '아직 기록이 없습니다 · 위 칸에 첫 기록을 남겨 보세요', recCards: cards
    });
  }
  // ── 일정(옛 Sched는 261212 은퇴 — 홈 전체 캘린더가 이어받을 때 쓸 상담 블록 표시) ──
  // 시간 칸에 상담 표시: TIMED['월-일'] = [[시작 시, 끝 시, 글, 색, 기록 id]…] — 2026년 · 취소 아님 · 한 시간
  recAddTimed(T) {
    this.recL().forEach((x) => { const m = /^2026-(\d+)-(\d+)T(\d+):(\d+)$/.exec(x.at || ''); if (!this.recIsC(x) || x.st === '취소' || !m) return;
      const s = +m[3] + (+m[4] >= 30 ? 0.5 : 0); if (s < 9 || s >= 21) return; const k = +m[1] + '-' + +m[2]; (T[k] = T[k] || []).push([s, Math.min(21, s + 1), x.sub + ' · ' + x.stu.join('·'), 'c', x.id]); });
  }
  // 보조창: 눌러 본 상담 · 새 상담 잡기
  recViews() {
    const x = this.recL().find((y) => y.id === this.state.recId), st = x ? this.recSt(x) : '';
    return {
      rec: x ? { type: '상담', bg: '⟦값:청록-2|글자⟧', ink: '⟦값:청록-7|글자⟧', title: x.sub + ' · ' + x.stu.join(', '), sub: this.recFmt(x.at) + ' · ' + st,
        f: [['kind', '종류', x.kind + ' · ' + x.sub], ['stu', '학생', x.stu.join(', ')], ['at', '일시', x.at.replace('T', ' ')], ['who', '상대', x.who || '-'], ['how', '방식', x.how || '-'], ['st', '상태', st], ['by', '작성자', x.by || '-'], ['md', '본문', this.recPlain(x.md) || '(아직 없음 — 학생 기록에서 남깁니다)']], l: [] } : { type: '상담', bg: '⟦값:청록-2|글자⟧', ink: '⟦값:청록-7|글자⟧', title: '상담', sub: '기록이 없습니다', f: [], l: [] },
      recNew: { type: '새 일정', bg: '⟦값:청록-2|글자⟧', ink: '⟦값:청록-7|글자⟧', title: '상담 잡기', sub: '저장하면 기록에 예정으로 남습니다',
        f: [['kind', '종류', '상담'], ['sub', '구분', '학부모 상담'], ['stu', '학생', '김서연'], ['at', '일시', '2026-12-11 16:00'], ['who', '상대(학부모 상담)', '어머니'], ['how', '방식', '전화']], l: [] }
    };
  }
  recSchedNew() {
    const S = this.state, g = (k, d) => { const v = S.vals && S.vals['recNew' + k]; return v === undefined ? d : String(v).trim(); };
    const sub = g('sub', '학부모 상담'); if (g('kind', '상담') !== '상담' || !this.recSubs()['상담'].includes(sub)) { this.recFlash('종류는 상담, 구분은 학생 상담 · 학부모 상담 중에서 적어 주세요'); return; }
    const stu = g('stu', '김서연').split(/[,·]\s*/).map((t) => t.trim()).filter(Boolean), at = g('at', '2026-12-11 16:00').replace(' ', 'T');
    if (!stu.length) { this.recFlash('학생 이름을 적어 주세요'); return; }
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(at)) { this.recFlash('일시를 2026-12-11 16:00 처럼 적어 주세요'); return; }
    const L = this.recL(), id = this.recNewId(); L.push({ id, kind: '상담', sub, at, st: '예정', stu, who: sub === '학부모 상담' ? g('who', '어머니') : '', how: g('how', '전화'), by: '강하다', md: '' });
    this.recSave(L); this.reset({ stack: ['rec'], recId: id, mode: 'saved' }); this.recFlash('상담을 잡았습니다');
  }
