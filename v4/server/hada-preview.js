// 생성 파일: gen.mjs generatePreview() ← design.mjs (손으로 고치지 않음)
// 화면 미리 계산(낙관적 표시): 누르는 즉시 화면이 먼저 그릴 값을 셈함. 저장되는 값은 서버가 계산한 것 — 서버 답이 오면 그 값으로 덮을 것.
// 날짜는 'YYYY-MM-DD' 글자. today = 서버 기준 오늘(서울). 학적 줄 = { id, level, school_id, starts_on, ends_on }(그 학생의 휴지통 아닌 줄 전부).
(function (root) {
  'use strict';
  var R = {"yearStarts":3,"startAge":6,"pre":{"below":-3,"label":"미취학","add":7,"unit":"세"},"over":"N수","stages":[{"level":"초등학교","short":"초","off":0,"span":6},{"level":"중학교","short":"중","off":6,"span":3},{"level":"고등학교","short":"고","off":9,"span":3}]};
  var LEVELS = ["유치원/어린이집","초등학교","중학교","고등학교"];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function schoolYear(today) { return Number(today.slice(0, 4)) - (Number(today.slice(5, 7)) < R.yearStarts ? 1 : 0); }
  // 학년 번호(초1 = 1): 저장된 학년 기준 해로만(생년월일과 독립). 없으면 null
  function gradeN(s, today) { return s.grade_from == null || s.grade_from === '' ? null : schoolYear(today) - Number(s.grade_from); }
  function gradeLabel(n) {
    if (n == null) return null;
    if (n < R.pre.below) return R.pre.label;
    if (n < R.stages[0].off + 1) return (n + R.pre.add) + R.pre.unit;
    for (var i = 0; i < R.stages.length; i++) { var g = R.stages[i]; if (n <= g.off + g.span) return g.short + (n - g.off); }
    return R.over;
  }
  function copy(rows) { return rows.map(function (x) { return { id: x.id, level: x.level, school_id: x.school_id || null, starts_on: x.starts_on || null, ends_on: x.ends_on || null }; }); }
  function month(today) { return today.slice(0, 7) + '-01'; }
  function live(x, m) { return !x.ends_on || x.ends_on > m; }
  // 지금 학교(서버 school_now 와 같은 절차): 끝 달이 비었거나 이번 달보다 뒤인 줄 가운데 가장 높은 단계 · 끝 달 빈 줄 먼저 · 늦은 끝 달 먼저
  function currentSchool(rows, today) {
    var m = today.slice(0, 7) + '-01';
    var live = rows.filter(function (x) { return !x.ends_on || x.ends_on > m; });
    live.sort(function (x, y) {
      var d = LEVELS.indexOf(y.level) - LEVELS.indexOf(x.level); if (d) return d;
      if (!x.ends_on !== !y.ends_on) return x.ends_on ? 1 : -1;
      if (x.ends_on !== y.ends_on) return x.ends_on < y.ends_on ? 1 : -1;
      return String(x.id || '') < String(y.id || '') ? -1 : 1;
    });
    return live.length ? live[0].school_id || null : null;
  }
  // 학생 칸(생년월일 · 학년)을 바꾼 뒤의 모습: 그 칸만 바뀜 — 학적 · 지금 학교는 그대로
  function student(was, change, rows, today) {
    var s = {}, k; for (k in was) s[k] = was[k]; for (k in change) s[k] = change[k];
    var n = gradeN(s, today);
    return { grade_n: n, grade: gradeLabel(n), rows: copy(rows), school_id: s.school_id || null };
  }
  // 학생의 학교를 바꾼 뒤의 모습(서버 school_history 와 같은 절차): 지금 줄의 학교 이름만 바뀌고, 없는 아래 단계 줄이 생김. next = 고른 학교 { id, level } 또는 null(비움)
  function school(was, next, rows, today) {
    var m = month(today), old = was.school_id || null, nid = next ? next.id : null, out = copy(rows), n = gradeN(was, today);
    var done = function () { return { grade_n: n, grade: gradeLabel(n), rows: out, school_id: nid }; };
    if (old === nid) return done();
    if (!next) {
      out = out.filter(function (x) { return !(x.school_id === old && !x.level && live(x, m)); });
      out.forEach(function (x) { if (x.school_id === old && live(x, m)) x.school_id = null; });
      return done();
    }
    var lv = next.level || null, at = LEVELS.indexOf(lv);
    out = out.filter(function (x) { return !(old && x.school_id === old && !x.starts_on && !x.ends_on && at >= 0 && LEVELS.indexOf(x.level) > at); });
    var cand = out.filter(function (x) { return (x.level || null) === lv && (live(x, m) || !x.school_id || x.school_id === nid); });
    var rank = function (x) { var v = live(x, m); return [v && x.school_id === nid, v && !!old && x.school_id === old, x.school_id === nid, v, !x.school_id]; };
    cand.sort(function (x, y) {
      var a = rank(x), b = rank(y);
      for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] ? -1 : 1;
      if (!x.ends_on !== !y.ends_on) return x.ends_on ? 1 : -1;
      if (x.ends_on !== y.ends_on) return x.ends_on < y.ends_on ? 1 : -1;
      return String(x.id || '') < String(y.id || '') ? -1 : 1;
    });
    if (cand.length) cand[0].school_id = nid;
    else out.push({ id: null, isNew: true, level: lv, school_id: nid, starts_on: null, ends_on: null });
    LEVELS.slice(1).reverse().forEach(function (low) {
      if (at < 0 || LEVELS.indexOf(low) >= at) return;
      if (!out.some(function (x) { return x.level === low; })) out.push({ id: null, isNew: true, level: low, school_id: null, starts_on: null, ends_on: null });
    });
    return done();
  }
  // 학적 줄을 직접 고친 뒤의 모습(서버: 줄 저장 + school_mirror): op = { kind: 'edit', id, col: 'school_id' | 'starts_on' | 'ends_on', value, level? } | { kind: 'add', school_id?, level, starts_on?, ends_on? } | { kind: 'trash', id }
  // now = 그 학생의 지금 학교 id. 다른 줄의 달을 고치거나 지운 것으로는 지금 학교가 바뀌지 않음. 서버 규칙이 막는 경우는 여기서 가리지 않음 — 서버가 거절하면 서버 값으로 되돌릴 것
  function history(rows, op, today, now) {
    var out = copy(rows), hit = out.filter(function (x) { return x.id === op.id; })[0], was = hit ? hit.school_id : null;
    if (op.kind === 'trash') out = out.filter(function (x) { return x.id !== op.id; });
    else if (op.kind === 'add') out.push({ id: null, isNew: true, level: op.level || null, school_id: op.school_id || null, starts_on: op.starts_on || null, ends_on: op.ends_on || null });
    else if (hit) { hit[op.col] = op.value || null; if (op.col === 'school_id' && op.value && op.level) hit.level = op.level; }
    var same = hit && op.kind !== 'add' && was !== (now || null) && hit.school_id === was;
    var keep = now && same && out.some(function (x) { return x.school_id === now; });
    return { rows: out, school_id: keep ? now : currentSchool(out, today) };
  }
  // 맞추기(⟳, 서버 school_plan · school_put 과 같은 절차): by = 'birth' | 'grade', over = 'school'(적어 둔 생년월일은 두고 학적만) | 'all'(생년월일도) | 비움(아직 안 물음)
  // 답 { skip } = 기준 칸이 비어 못 맞춤 / 그 밖에는 바뀐 모습 + ask = 바뀌는 적어 둔 값들(over 없이 ask가 있으면 서버는 저장하지 않고 물음)
  function sync(was, rows, by, over, today) {
    var bd = was.birth || null, est = !!was.birth_estimated, gf = was.grade_from == null || was.grade_from === '' ? null : Number(was.grade_from), ask = [], m = month(today);
    if (by === 'birth') { if (!bd) return { skip: 'birth' }; gf = Number(bd.slice(0, 4)) + R.startAge; }
    else {
      if (gf == null) return { skip: 'grade' };
      var y = gf - R.startAge, to = y + '-01-01';
      if (!bd || Number(bd.slice(0, 4)) !== y) {
        if (bd && !est) ask.push({ col: 'birth', from: bd, to: to });
        if (!bd || est || over !== 'school') { bd = to; est = true; }
      }
    }
    var n = schoolYear(today) - gf, src = copy(rows), out = [];
    var span = function (g) { return [(gf + 1 + g.off) + '-' + p2(R.yearStarts) + '-01', (gf + 1 + g.off + g.span) + '-' + p2(R.yearStarts - 1) + '-01']; };
    src.forEach(function (x) {
      var g = R.stages.filter(function (z) { return z.level === x.level; })[0];
      if (g && n <= g.off) {
        if (!x.school_id) {
          if (!x.starts_on && !x.ends_on) return;
          ask.push({ col: 'months', level: g.level, from: [x.starts_on, x.ends_on], to: null });
          return;
        }
      } else if (g && src.filter(function (z) { return z.level === g.level; }).length === 1) {
        var t = span(g), a = t[0], b = t[1];
        if ((x.starts_on && x.starts_on !== a) || (x.ends_on && x.ends_on !== b)) {
          ask.push({ col: 'months', level: g.level, from: [x.starts_on, x.ends_on], to: t });
        }
        x.starts_on = a; x.ends_on = b;
      }
      out.push(x);
    });
    R.stages.forEach(function (g) {
      if (n <= g.off || src.some(function (x) { return x.level === g.level; })) return;
      out.push({ id: null, isNew: true, level: g.level, school_id: null, starts_on: span(g)[0], ends_on: span(g)[1] });
    });
    var now = was.school_id || null, stay = now && out.some(function (x) { return x.school_id === now && live(x, m); });
    return { birth: bd, birth_estimated: est, grade_from: gf, grade_n: n, grade: gradeLabel(n), rows: out, school_id: stay ? now : currentSchool(out, today), ask: ask };
  }
  // 학교급 어긋남(서버 계산 칸 school_mismatch 와 같은 규칙): 학교가 있고 학년이 초 · 중 · 고일 때, 학년 첫 글자와 학교 구분 첫 글자가 다르면 true
  function mismatch(grade, schoolLevel, hasSchool) {
    if (!hasSchool) return false;
    var g = String(grade || '').slice(0, 1);
    if (!R.stages.some(function (z) { return z.short === g; })) return false;
    return g !== String(schoolLevel || '').slice(0, 1) || !schoolLevel;
  }
  // 학년 고르기(no: 초1 = 1, 비우면 null): 저장할 칸은 학년 기준 해 하나 — 생년월일은 안 건드림
  function pickGrade(no, today) { return { grade_from: no == null || no === '' ? null : schoolYear(today) - Number(no) }; }
  // 생년월일 입력: 연도만 적으면 그 해 1월 1일 + 추정, 날짜까지 적으면 정확한 값. 읽지 못하면 null
  function parseBirth(text) {
    var t = String(text == null ? '' : text).trim(), y = /^(\d{4})$/.exec(t), d = /^(\d{4})[-./ ]?(\d{1,2})[-./ ]?(\d{1,2})$/.exec(t);
    if (!t) return { birth: null, birth_estimated: false };
    if (y) return { birth: y[1] + '-01-01', birth_estimated: true };
    if (d) return { birth: d[1] + '-' + p2(Number(d[2])) + '-' + p2(Number(d[3])), birth_estimated: false };
    return null;
  }
  // 수강료(창구 판 158, 서버 fee_calc · fee_sum과 같은 절차): 조정 · 수업량을 바꾼 뒤의 금액. row = 보기 '수강료'의 줄(cells · lines · fixes · mods · days), change = { fixes?, mods?, n? }(바뀐 뒤의 목록 전체 · 수업량)
  function fee(row, change) {
    var c = row.cells, g = change || {}, V = function (k) { return c[k] ? c[k].v : null; }, fixes = g.fixes || row.fixes || [], mods = g.mods || row.mods || [], of = V('수업기준'), D = row.days || [0, 0], all = D[0], go = D[1];
    if (of != null && g.n != null) { all = of; go = Math.min(Number(g.n), of); }
    var cut = function (v) { return all ? Math.round(v * go / all) : v; }, sum = function (L, f) { return L.reduce(function (a, x) { return a + f(x); }, 0); };
    var old = function (src, ref) { return (row.lines || []).filter(function (l) { return l.src === src && (l.ref || null) === ref; })[0]; };
    var line = function (src, ref, full) { var l = old(src, ref); return l && l.edited ? l.value : cut(full); };
    var up = fixes.filter(function (x) { return x.kind === '할증'; }), base = Math.max(0, (V('정가') || 0) - sum(fixes.filter(function (x) { return x.kind === '할인'; }), function (x) { return x.amount; }));
    var full = base + sum(up, function (x) { return x.amount; }), own = line('교습비', null, base) + sum(up, function (x) { return line('수강 조정', x.id || null, x.amount); });
    var cost = sum((row.lines || []).filter(function (l) { return ['교습비', '수강 조정', '등록 조정', '월 조정'].indexOf(l.src) < 0; }), function (l) { return l.edited || !l.prorate ? l.value : cut(l.full); });
    var mod = cost + sum(mods, function (x) { return x.kind === '할인' ? -x.amount : x.amount * (x.qty || 1); }), total = Math.max(0, own + mod);
    return { 학생조정: full - (V('정가') || 0), 학생수강료: full, 일할금액: own, 청구조정: mod, 청구액: total, 남은금액: V('남은금액') == null ? null : total - (V('결제액') || 0) };
  }
  root.hadaPreview = { fee: fee, relations: ["어머니","아버지","할머니","할아버지","기타"], rule: R, schoolYear: schoolYear, gradeN: gradeN, gradeLabel: gradeLabel, currentSchool: currentSchool, student: student, school: school, history: history, sync: sync, mismatch: mismatch, pickGrade: pickGrade, parseBirth: parseBirth };
})(typeof globalThis !== 'undefined' ? globalThis : this);
