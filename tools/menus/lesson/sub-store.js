  // ── 학생별 제출(과제) · 점수(테스트) 저장 — 학생 보조창 수업 탭 · 성적 탭이 읽음(총괄 261211) ──
  //   hada-v3-task-sub  = [{ tid(과제 줄 열쇠), stu(학생 이름), day('YYYY-MM-DD' 제출일), st('제출' | '일부 제출' | '미제출') }]  — 줄이 없으면 미제출로 봄(서버 판 83: 과제를 만들면 출석마다 미제출 줄이 저절로 생김)
  //   hada-v3-exam-score = [{ eid(테스트 줄 열쇠), stu, score(0~100 숫자 · 결시면 null), res('통과' | '재시험' | '결시') }]
  //   명단 = 그 클래스에 지금 수강 중인 학생(등록 × 적용일). 입력 = 과제 · 테스트 보조창 '학생별' 탭.
  //   저장 길 = 엔진 보조 저장(grid-lib stoSubRead · stoSubSave · stoSubPut, C-P46 261214) — 화면 줄 저장과 따로라 코어 알림 훅이 이 꾸러미를 줄로 덮지 않음. 되돌리기 꾸러미 __sb.
  sbRead(k) { return this.stoSubRead(k, '__sb'); }
  sbSave(k, L) { this.stoSubSave(k, L); }
  sbWho(cls) { const iso = this.today(), cn = this.clsNm(cls), out = []; (this.attEnr ? this.attEnr() : []).forEach((e) => { if (e.f && this.clsNm(e.f['클래스']) === cn && this.attOnDay(e.f, iso, e.pz) && out.indexOf(e.f['학생']) < 0) out.push(e.f['학생']); }); return out; }
  sbCol(r, n) { const P = this.PS(), c = P.cols.find((y) => y.name === n); return (c && r[c.key]) || ''; }
  sbEm(r, o) { const key = String(this.rowKey(r)), who = this.sbWho(this.sbCol(r, o.clsCol));
    return { id: o.id, pk: key, t: o.t, unit: '명', kinds: ['check'], kind: 'check', rows: () => who.map((n) => ({ n, s: this.sbGet(o.store, o.idF, key, n) })), key: (x) => x.n, none: '이 클래스에 수강 중인 학생이 없습니다',
      line: (x) => ({ t: x.n, s: o.sub(x.s), dot: o.dot(x.s) }), check: { t: o.ct, opts: o.opts, get: (x) => (x.s ? o.val(x.s) : ''), set: (x, v) => o.set(key, x.n, v) }, perm: { add: false } }; }
  sbGet(store, idF, key, n) { return this.sbRead(store).find((x) => String(x[idF]) === key && x.stu === n) || null; }
  sbPut(store, idF, key, n, rec) { this.stoSubPut(store, idF, key, n, rec, n + ' · ' + (!rec ? '입력을 지웠습니다' : rec.score != null ? rec.score + '점 저장했습니다' : (rec.res || rec.st || '') + ' 저장했습니다'), '__sb'); }   /* 모든 저장 길 = 되돌리기 가능(Ctrl+Z · 알림 [되돌리기]) */
  // 원천(대시보드): 과제 제출 줄
  subSrc() { return { t: '학생별 제출', unit: '건', rows: () => this.sbRead('hada-v3-task-sub'), cols: [{ n: '상태', k: 'opt', get: (r) => r.st }, { n: '학생', k: 'text', get: (r) => r.stu }, { n: '제출일', k: 'text', get: (r) => r.day || '', kind: 'date', pair: 'single', src: 'unknown', note: '#21 서버 열 없음 · 누가 채우는지 미정' }] }; }
