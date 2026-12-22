  // ── 학생 따라가기 (tools/stu-pick.js — '학생' · '관련 학생' 칸이 있는 표 화면(상담 등)이 읽어 붙임 — 옛 생성기 gen-db는 261212 은퇴, 출결 공용 글 att-inj의 attStu를 씀) ──
  // 학생 칸 고르기 목록 = 학생 표(브라우저 저장 hada-v3-screen-stu) 학생: 예시 학생 + 복제 + 새 학생(저장 전 제외) − 삭제, 이름 고친 학생은 지금 이름.
  // 표에 이미 적힌 이름(학생 표에 없는 이름 포함)도 함께 둠 — 고른 값을 잃지 않게. 학생 화면에서 바꾸면 storage 알림으로 다시 그림.
  stuNames() {
    { const SN = this.recSrvNames ? this.recSrvNames('stu') : null; if (SN) return SN; }   /* 서버 길(기록 저장 rec-store.js 를 싣는 화면): 학생 고르기 목록 = 서버 학생 이름 — 예시 학생을 섞지 않음 */
    let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    const out = this.stuIdx ? this.stuIdx().map((x) => x.v) : [];   /* 동명이인은 값에 학생 열쇠가 붙음(대표 261211) */
    if (!this._stuOn && typeof window !== 'undefined' && window.addEventListener) { this._stuOn = true;
      window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-stu') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
    return out.map((t) => String(t).trim()).filter((t, i, L) => t && L.indexOf(t) === i);
  }
  /* 학생 이름 뒤에 붙는 학교 · 학년(동명이인 구분, 대표 261211) — 학생 표(브라우저 저장)의 지금 값, 학교는 줄임(하다중학교 → 하다중) */
  isStuCol(a) { return a === '학생' || a === '관련 학생'; }
  axOpts(a, r) {
    const X = this.AX(); if ((X.opts || {})[a]) return X.opts[a].slice(); if (a === '상태') return this.TS().slice(); if (this.schOptsOf && (a === '학교' || a === '학년')) { const z = this.schOptsOf(a, r); if (z) return z; }   /* ⑦ 학교 = 학교 메뉴 · 학년 = 그 학교급(대표 261211) */ 
    const have = this.stuData().filter((x) => !r || !this.axSame || this.axSame(x, r)).map((x) => this.attrText(x, a)).filter((t, i, L) => t && L.indexOf(t) === i);
    { const c = (this.COLS() || []).find((x) => x.name === a), T = c && !Array.isArray(c.opt) && this.propOptList ? this.propOptList(c, a) : ''; if (T) { const L = this.optNames(T); return L.concat(have.filter((t) => !L.includes(t))); } }   /* 옵션 목록이 있는 칸 = 옵션 목록 그대로(값 · 순서 한 곳, 대표 261220 '문의 경로 개수가 안 맞아') — 목록에 없는 옛 값만 뒤에 */
    if (!this.isStuCol(a)) return have.sort((x, y) => x.localeCompare(y, 'ko'));
    const S = this.stuNames(), I = this.stuIdx ? this.stuIdx() : []; return S.concat(have.filter((t) => !S.includes(t) && !I.some((y) => y.name === String(t).split('\u2063')[0].trim())).sort((x, y) => x.localeCompare(y, 'ko')));
  }
