  // ── 수업 · 출결 공용 셈(메뉴 폴더 밖 lib, 대표 작업 261213 "관 현황 숫자 = 각 메뉴와 같은 계산") ──
  //   수업 화면 현황(오늘 수업 · 출결 원천)과 홈 › 관 현황(BR_FN)이 같은 함수를 부름. 기대는 것: ttL(tt-store) · attData0(std/att-rows) · calLx · isDel · rowKey · attDay · stuBrMain(val-lib)
  //   관 = 그 수업의 클래스의 관(서버 academy.classes.branch_id → lessons.branch_id, 대표 작업 261213). 클래스 줄에 관 값이 없으면 첫 운영 관(stuBrMain과 같은 규칙)
  //   todayLessonCount(br) = 오늘 도는 수업 회 수 — 수업 표(lesson-vals)와 같은 규칙: 시간표 줄 중 오늘 요일 · 적용 기간 안 · 휴강(skip) 아닌 줄. br 주면 그 관 수업만
  //   attRowsNow()         = 출결 줄 + 고친 값(hada-v3-screen-attck의 ed) − 지운 줄(del) — 출결 화면 · 수업 현황 출결 원천이 같은 줄
  //   attIssueCount(br)    = 오늘 출결 줄 중 지각 · 결석 · 미체크 수. br 주면 그 관 클래스 줄만
  lcBrOf() { const BM = this.stuBrMain ? this.stuBrMain() : { name: '', of: {} }, M = {}; let R = []; try { R = this.calLxRows ? this.calLxRows('clsstd') : []; } catch (e) { R = []; }
    const cb = (b) => { const s = String(b == null ? '' : b).trim(); return !s ? BM.name : (BM.of[s] || s); };
    R.forEach((x) => { if (!x || !x.name) return; const b = cb(x.br || x['관'] || (x.f || {})['관']); [x.name, x.k0, x.nid].forEach((k) => { if (k && !(k in M)) M[k] = b; }); });
    return (cls) => { const k = String(cls == null ? '' : cls); return k in M ? M[k] : (this.clsNm && this.clsNm(k) in M ? M[this.clsNm(k)] : BM.name); }; }
  lcBrIs(br) { if (!br) return () => true; const of = this.lcBrOf(), BM = this.stuBrMain ? this.stuBrMain() : { of: {} }, want = BM.of[String(br).trim()] || String(br).trim(); return (cls) => of(cls) === want; }
  todayLessonCount(br) { const d = new Date(), p = (x) => String(x).padStart(2, '0'), iso = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), dot = iso.replace(/-/g, '.'), dn = '일월화수목금토'[d.getDay()], inBr = this.lcBrIs(br);
    return (this.ttL ? this.ttL() : []).filter((x) => x.cls && x.day === dn && !(x.from && x.from > iso) && !(x.to && x.to < iso) && (x.skip || []).indexOf(dot) < 0 && inBr(x.cls)).length; }
  attRowsNow() { const X = (this.calLx && this.calLx('attck')) || {}, ED = X.ed || {}, del = X.del || {};
    return (this.attData0 ? this.attData0() : []).filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)]; return o ? Object.assign({}, r, o) : r; }); }
  attIssueCount(br) { const T = this.attDay ? this.attDay(0) : '', inBr = this.lcBrIs(br);
    return this.attRowsNow().filter((x) => x.date === T && ['지각', '결석', ''].indexOf(x.att || '') >= 0 && inBr(String(x.k0 || '').split('|')[1] || '')).length; }
