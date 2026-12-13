  // ○관계
  // ── 관계 칸 rel · 덧붙임 메모 note (2-1-59, 대표 261213 "부품에 집중") — 규격 = 장 C-P53. 새 마크업 없음: rel은 칩 칸(field-lib kind 'chip')의 마크업을 그대로 씀 ──
  /* ⑬ 관계 칸 — 입력칸 선언 { id, label, kind:'rel', rel:{ rows:()=>[{ v:열쇠, t:이름 }], self?:내 열쇠, max?:24 }, v:'열쇠,열쇠' }
     칸은 칩 칸과 같이 열쇠를 쉼표로 이어 돌려줌(o.set). 후보 = rows − self, 이미 고른 것을 앞에(max개까지). 짝 저장은 화면이 ok(vals)에서 relApply로(양쪽 줄이 함께 이어짐).
     짝 = 'a|b' 글 배열(학생 LX.sibP와 같은 꼴). 한쪽에 넣으면 상대 줄에도 보임(relOf가 양쪽에서 읽음) */
  relField(q) {
    if (!q || q.kind !== 'rel') return q; const R = q.rel || {}, rows = (typeof R.rows === 'function' ? R.rows.call(this) : R.rows) || [], max = R.max || 24, vals = String(q.v == null ? '' : q.v).split(',').filter((x) => x !== '');
    const L = rows.filter((x) => x && String(x.v) !== String(R.self)), on = L.filter((x) => vals.includes(String(x.v))), off = L.filter((x) => !vals.includes(String(x.v)));
    return Object.assign({}, q, { opts: on.concat(off.slice(0, Math.max(0, max - on.length))).map((x) => ({ v: String(x.v), t: x.t == null ? String(x.v) : x.t })), add: false });
  }
  relOf(P, k) { return (P || []).map((p) => String(p).split('|')).filter((p) => p.includes(k)).map((p) => (p[0] === k ? p[1] : p[0])).filter((x, j, a) => x && a.indexOf(x) === j); }   /* k와 이어진 열쇠들 */
  relSet(P, k, list) { const N = (P || []).filter((p) => !String(p).split('|').includes(k)); (list || []).forEach((x) => { if (x && x !== k) N.push(k + '|' + x); }); return N; }   /* k의 짝을 list로 바꾼 새 짝 배열 */
  relApply(LX, name, k, csv) { const X = Object.assign({}, LX || {}), L = typeof csv === 'string' ? csv.split(',').filter((x) => x !== '') : csv; X[name] = this.relSet(X[name], k, L); return X; }   /* lx 복사본의 짝 칸(name)을 갱신 — 저장은 화면 몫(setState({ lx })) */
  /* ⑯ 덧붙임 메모 note — 어느 화면 줄에 딸린 메모 한 칸을 따로 저장(줄은 고정 기록이어도 이 칸만 고침). 선언 N = { key:'hada-v3-bn', noun:'청구 메모', ph:'＋ 메모', deny?:{ all:[역할…], read?, edit?, trash?:[역할…] }, msg?:{ none, ro } }
     저장 = { v:1, M:{ 줄 id: 글 } }. 되돌리기 = 알림 lx에 표지 rnUndo{ k, id, prev, n }. 쓰는 곳 선언 = 명세 맨 위 note(this.rnN()) 또는 공용 lib(billNoteDecl) */
  rnN() { const P = this.SPEC && this.SPEC(); return (P && P.note) || null; }
  rnRole() { try { return window.hadaRole ? window.hadaRole.role() : '원장'; } catch (e) { return '원장'; } }
  rnCan(N, act) { const D = (N && N.deny) || {}, R = this.rnRole(); return !((D.all || []).includes(R) || (D[act] || []).includes(R)); }   /* act: read · edit · trash */
  rnMap(N) { this.rnUndoChk(N); try { const o = JSON.parse(localStorage.getItem(N.key) || 'null'); return o && o.M && typeof o.M === 'object' ? o.M : {}; } catch (e) { return {}; } }
  rnGet(N, id) { return id ? String(this.rnMap(N)[id] || '') : ''; }
  rnWrite(N, id, t) { let M = {}; try { M = (JSON.parse(localStorage.getItem(N.key) || 'null') || {}).M || {}; } catch (e) { M = {}; } if (t) M[id] = t; else delete M[id]; try { localStorage.setItem(N.key, JSON.stringify({ v: 1, M })); } catch (e) { /* 저장 못 함 */ } }
  rnUndoChk(N) { const u = ((this.state || {}).lx || {}).rnUndo; if (!u || u.k !== N.key || (this._rnDone || {})[u.n]) return; this._rnDone = Object.assign({}, this._rnDone || {}, { [u.n]: 1 }); this.rnWrite(N, u.id, u.prev || '');
    if (typeof setTimeout !== 'undefined') setTimeout(() => { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); if (LX.rnUndo && LX.rnUndo.n === u.n) { delete LX.rnUndo; this.setState({ lx: LX }); } }, 0); }
  rnSave(N, id, t, before) { t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); const prev = this.rnGet(N, id); if (t === prev) return null;   /* 고칠 수 없으면 이유 글, 저장했으면 null */
    if (!this.rnCan(N, 'edit')) return '이 역할에는 ' + N.noun + '가 보이지 않습니다'; if (!t && !this.rnCan(N, 'trash')) return N.noun + ' 삭제는 원장 · 관리자만 합니다';
    this.rnWrite(N, id, t); this.setState({ rnV: Date.now() }); this.notice(t ? N.noun + '를 저장했습니다' : N.noun + '를 비웠습니다', Object.assign({}, before || {}, { rnUndo: { k: N.key, id, prev, n: Date.now() } })); return null; }
  rnCell(N, id, ro) { if (!id || !this.rnCan(N, 'read')) return ''; return this.rnGet(N, id) || (ro ? '' : (N.ph || '＋ 메모')); }   /* 표 · 보조창 글 — 비면 안내 글(읽기만이면 빈칸) */
  rnEdX(N, id, ro) { const M = N.msg || {}; if (!this.rnCan(N, 'read')) return '이 역할에는 ' + N.noun + '가 보이지 않습니다'; if (!id) return M.none || '줄이 아직 없어 ' + N.noun + '를 적을 수 없습니다'; if (ro) return M.ro || '읽기만 합니다'; return true; }   /* 고정 기록 예외 칸 판정: true = 고침 · 글 = 이유 */
  rnColX(N, getId, roOf) { return { get: (r) => this.rnCell(N, getId(r), roOf ? roOf(r) : false), ph: N.ph, edX: (r) => this.rnEdX(N, getId(r), roOf ? roOf(r) : false), asShow: (r) => this.rnCan(N, 'read') && !!this.rnGet(N, getId(r)) }; }   /* 명세 칸에 붙일 get · edX · asShow 묶음 */
  // ●관계
