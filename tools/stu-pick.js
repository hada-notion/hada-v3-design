  // ── 학생 따라가기 (tools/stu-pick.js — gen-db가 '학생' · '관련 학생' 칸이 있는 표에 붙임, 출결 공용 글 att-inj의 attStu를 씀) ──
  // 학생 칸 고르기 목록 = 학생 표(브라우저 저장 hada-v3-screen-stu) 학생: 예시 학생 + 복제 + 새 학생(저장 전 제외) − 삭제, 이름 고친 학생은 지금 이름.
  // 표에 이미 적힌 이름(학생 표에 없는 이름 포함)도 함께 둠 — 고른 값을 잃지 않게. 학생 화면에서 바꾸면 storage 알림으로 다시 그림.
  stuNames() {
    let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    const del = X.del || {}, ED = X.ed || {}, nm = (k, n) => ((ED[k] && ED[k].name) || n), out = [];
    this.attStu().forEach((r) => { if (!del[r.name]) out.push(nm(r.name, r.name)); });
    (X.dup || []).forEach((d) => { if (!del[d.name]) out.push(nm('dup:' + d.name, d.name)); });
    (X.add || []).forEach((a) => { if (!a.draft && a.name) out.push(nm(a.nid, a.name)); });
    if (!this._stuOn && typeof window !== 'undefined' && window.addEventListener) { this._stuOn = true;
      window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-stu') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
    return out.map((t) => String(t).trim()).filter((t, i, L) => t && L.indexOf(t) === i);
  }
  isStuCol(a) { return a === '학생' || a === '관련 학생'; }
  axOpts(a, r) {
    const X = this.AX(); if ((X.opts || {})[a]) return X.opts[a].slice(); if (a === '상태') return this.TS().slice();
    const have = this.stuData().filter((x) => !r || !this.axSame || this.axSame(x, r)).map((x) => this.attrText(x, a)).filter((t, i, L) => t && L.indexOf(t) === i);
    if (!this.isStuCol(a)) return have.sort((x, y) => x.localeCompare(y, 'ko'));
    const S = this.stuNames(); return S.concat(have.filter((t) => !S.includes(t)).sort((x, y) => x.localeCompare(y, 'ko')));
  }
