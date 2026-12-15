  // ○검색
  // ── 검색 모듈(③-01, 대표 261214 "공용 구조로") — 검색어가 줄에 맞는지 판정하는 한 곳. 표 · 거르기 목록(grid-lib tblVals · flRows)이 srchHit 하나만 부름 ──
  // 선언(명세 맨 위): `search: ['이름', '학교']` = 찾는 칸(이름 칸은 늘 포함) · `search: true`/없음 = 보이는 글자 칸 전부 · `search: false` = 검색 없음(돋보기 안 나옴).
  // 규칙(기획 3-01 §3): 글자 · 고르기 = 보이는 글자 / 숫자 · 금액 = 쉼표 뺀 숫자로도 / 날짜 = '2026.12' · '12월' 둘 다 / 그림 · 범위 = 안 찾음 / 권한으로 숨긴 값('숨김') = 안 찾음 /
  //   이름 칸 = 초성으로도(대표 261214: 학생 · 직원 이름 칸만) / 이름 칸의 숨은 열쇠('⁣' 뒤)는 안 찾음.
  srchOn() { return this.SPEC().search !== false; }
  srchCols(AT) {
    const s = this.SPEC().search; if (!Array.isArray(s)) return AT.slice();
    return AT.filter((a) => s.includes(a));
  }
  srchCho(t) { const G0 = '가'.charCodeAt(0), G1 = '힣'.charCodeAt(0); return String(t || '').split('').map((ch) => { const c = ch.charCodeAt(0); return c >= G0 && c <= G1 ? 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((c - G0) / 588)] : ch; }).join(''); }
  srchTexts(r, a) {   /* 한 칸에서 찾을 글들(칸 종류별) */
    const P = this.SPEC(), t = String(this.attrText(r, a) == null ? '' : this.attrText(r, a)); if (t === '' || t === '숨김') return [];
    if (a === P.tn) return [t.split('⁣')[0]];
    const ty = this.fType(a); if (ty === 'img' || ty === 'range') return [];
    const o = [t];
    if (ty === 'num' || /^-?[\d,]+(\.\d+)?$/.test(t)) { const z = t.replace(/,/g, ''); o.push(z); if (!isNaN(Number(z)) && z !== '') o.push(Number(z).toLocaleString('ko-KR')); }
    if (ty === 'date') { const m = /^(\d{4})\D(\d{1,2})(?:\D(\d{1,2}))?/.exec(t); if (m) { o.push(m[1] + '.' + m[2].padStart(2, '0') + (m[3] ? '.' + m[3].padStart(2, '0') : ''), (+m[2]) + '월'); const sh = this.propDateShow ? this.propDateShow(t) : null; if (sh) o.push(sh); } }   /* 화면에 보이는 꼴('2012/3/14(수)')로도 맞음 — 표시와 검색이 같은 날짜 함수(propDateShow) */
    return o;
  }
  srchHit(r, q, AT) {   /* 줄 r이 검색어 q에 맞나. AT = 표의 칸 이름들 — 낱말을 띄어 쓰면 모두 맞는 줄만(P04b '고1 수학', 낱말마다 어느 칸이든) */
    q = String(q || '').trim(); if (!q) return true; const P = this.SPEC(), cols = this.srchCols(AT || this.AT()); if (!cols.includes(P.tn)) cols.unshift(P.tn);
    return q.split(/\s+/).every((w) => { const qc = /^[ㄱ-ㅎ]+$/.test(w); return cols.some((a) => this.srchTexts(r, a).some((x) => x.includes(w)) || (qc && a === P.tn && this.srchCho(this.srchTexts(r, a)[0]).includes(w))); });
  }
  /* 속성으로 좁히기 제안(P04b 2차): 마지막 낱말이 어떤 칸의 값과 맞으면(예 '고1' = 학년 고1) 아래에 '학년 = 고1 · n명'을 내고, 누르면 그 칸의 필터 조건으로 바꿈(낱말은 검색어에서 빠짐). 후보 칸 = 고르기(sel) 칸 + 값 종류가 12개 이하인 글 칸(이름 칸 · 날짜 · 숫자 · 그림은 뺌). 줄 = 검색 전 이 탭의 줄 */
  srchSug(rows, q, AT) {
    const w = String(q || '').trim().split(/\s+/).pop().toLowerCase(); if (!w) return []; const P = this.SPEC(), out = [];
    (AT || []).forEach((a) => { if (a === P.tn) return; const ty = this.fType(a); if (ty !== 'sel' && ty !== 'text') return; const M = new Map(); rows.forEach((r) => { const t = String(this.attrText(r, a) == null ? '' : this.attrText(r, a)).trim(); if (!t || t === '숨김' || t.indexOf('⁣') >= 0) return; M.set(t, (M.get(t) || 0) + 1); }); if (ty === 'text' && M.size > 12) return;
      M.forEach((n, v) => { const lv = v.toLowerCase(); if (lv === w || lv.startsWith(w) || (w.length >= 2 && lv.indexOf(w) >= 0)) out.push({ a, v, n, rank: lv === w ? 0 : lv.startsWith(w) ? 1 : 2, ty }); }); });
    return out.sort((x, y) => x.rank - y.rank || y.n - x.n).slice(0, 4);
  }
  srchSugPick(s, q) { const CF = this.cfgOf(), fl = JSON.parse(JSON.stringify(CF.fl)); fl.rules = (fl.rules || []).filter((x) => !(x[0] === s.a && String(x[1]) === (s.ty === 'sel' ? '이다' : '포함'))); fl.rules.push(s.ty === 'sel' ? [s.a, '이다', [s.v]] : [s.a, '포함', s.v]); this.setCfg({ fl }, {}); const ws = String(q || '').trim().split(/\s+/); ws.pop(); this.setState({ tsq: ws.join(' ') }); }
  // ●검색
