/* 학부모 보고서 부품(GP) — 화면(index.html)과 부품 시트(C-P39)가 같은 함수를 씀. 시트는 여기 있는 것을 그대로 그리므로 늘 최신.
 * 모든 부품은 "서버 값 줄 하나(또는 몇 개)를 받아 HTML 글을 돌려주는" 순수 함수다. 서버 키는 각 부품 위 줄에 적음(academy-guardian reportView).
 * 모양은 report.css 가 쥐고 있음. 간격 기준(4 · 8 단위): 화면 좌우 16 · 칸 사이 24 · 제목→내용 8 · 줄 안쪽 12 · 숫자 칸은 세로선으로 나눔.
 * 상자 기준(대표 261210): 둥근 테두리 상자는 쓰지 않음 — 숫자 카드 · 안내 · 그래프 · 달력 · 영수증 · 목록 모두 구분선과 간격만.
 */
(function (root) {
  'use strict';
  var GP = {};
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { return v == null || v === '' || isNaN(+v) ? null : +v; }
  function pd(s) { var p = String(s).slice(0, 10).split('-'); return { y: +p[0], m: +p[1], d: +p[2], w: new Date(+p[0], +p[1] - 1, +p[2]).getDay() }; }
  function md(s) { var x = pd(s); return x.m + '월 ' + x.d + '일'; }
  function addD(ymd, k) { var p = ymd.split('-'), t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + k)); return t.getUTCFullYear() + '-' + ('0' + (t.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + t.getUTCDate()).slice(-2); }
  function diffD(a, b) { var x = a.split('-'), y = b.split('-'); return Math.round((Date.UTC(+y[0], +y[1] - 1, +y[2]) - Date.UTC(+x[0], +x[1] - 1, +x[2])) / 864e5); }
  GP.esc = esc; GP.num = num; GP.pd = pd; GP.md = md; GP.addD = addD; GP.diffD = diffD;

  // ---- 아이콘 칩(학습 · 과제 · 루틴 · 평가) — 36px 둥근 칸 + 선 아이콘, 색 파랑 · 주황 · 초록
  var KIC = {
    '학습': ['', '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'],
    '과제': ['o', '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>'],
    '루틴': ['g', '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'],
    '평가': ['g', '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a1 1 0 0 1 3 3L12.4 14.6a2 2 0 0 1-.9.5l-2.9.8a.5.5 0 0 1-.6-.6l.8-2.9a2 2 0 0 1 .5-.9z"/>']
  };
  GP.KIC = KIC;
  GP.kic = function (t) { var k = KIC[t]; return '<span class="kic ' + k[0] + '"><svg viewBox="0 0 24 24">' + k[1] + '</svg></span>'; };
  GP.STAR = '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>';

  // ---- 상태 꼬리표 — 출결(resTag) · 과제(hwTag). 서버: 일일 summary.결과 · 학습준비[].state
  GP.resTag = function (v, big) {
    var s = String(v || ''), b = big ? ' big' : '';
    if (/^출석|^보강/.test(s)) return '<span class="st-t ok' + b + '">✓ 출석</span>' + (/보강/.test(s) ? ' <span class="mk">보강</span>' : '');
    if (/^지각/.test(s)) return '<span class="st-t late' + b + '">! 지각</span>';
    if (/^결석/.test(s)) return '<span class="st-t ab' + b + '">× 결석</span>';
    return '<span class="st-t nt' + b + '">' + (s ? esc(s) : '기록 없음') + '</span>';
  };
  GP.hwTag = function (state) {
    if (state === '제출') return '<span class="st-t ok">✓ 제출</span>';
    if (state === '미제출') return '<span class="st-t ab">× 미제출</span>';
    return state ? '<span class="st-t nt">' + esc(state) + '</span>' : '';
  };

  // ---- 숫자 카드 — 서버: 일일 요약 · 주간 · 월간 summary 값 하나
  GP.kc = function (k, v, unit, d, cls) {
    var val = v == null ? '<div class="v none">없음</div>' : '<div class="v">' + esc(v) + '<small>' + esc(unit) + '</small></div>';
    return '<div class="kc"><div class="k">' + esc(k) + '</div>' + val + '<div class="d ' + (cls || '') + '">' + (d || '&nbsp;') + '</div></div>';
  };

  // ---- 표지 — 서버: 진도 줄 · 수료 요약 cover(짧은 서명 주소, 열 때만 씀 · 저장 안 함) · kind. 없거나 못 읽으면 프로그램은 별, 교재는 이름 글자
  GP.coverHtml = function (title, kind, cover, big) {
    var pg = kind === '진도 프로그램', ok = typeof cover === 'string' && /^(https:\/\/|data:image\/)/.test(cover);
    return '<div class="cv' + (big ? ' big' : '') + (pg ? ' pg' : '') + (ok ? ' has' : '') + '">' +
      (ok ? '<img src="' + esc(cover) + '" alt="" onerror="this.parentNode.classList.remove(\'has\');this.remove()">' : '') +
      '<span class="cf">' + (pg ? '<svg viewBox="0 0 24 24">' + GP.STAR + '</svg>' : esc(String(title || '').slice(0, big ? 4 : 2))) + '</span></div>';
  };

  // ---- 과제 검사 줄 — 서버: 일일 학습준비[] {kind:'과제', when:'검사', name, state}
  GP.hwRow = function (x) { return '<div class="li">' + GP.kic('과제') + '<div class="m"><b>' + esc(x.name) + '</b></div>' + GP.hwTag(x.state) + '</div>'; };

  // ---- 루틴 줄 — 서버: 일일 학습준비[] {kind:'루틴', name, done}. 아이콘 칸 없이 이름 + O · X 배지
  GP.rtRow = function (x) { return '<div class="li rt"><div class="m"><b>' + esc(x.name) + '</b></div>' + (x.done ? '<span class="ox o" role="img" aria-label="했음"></span>' : '<span class="ox x" role="img" aria-label="안 함"></span>') + '</div>'; };

  // ---- 학습기록 줄(일간) — 서버: 일일 학습기록[] {title, range, content}
  GP.recRow = function (x) { return '<div class="li">' + GP.kic('학습') + '<div class="m"><b>' + esc(x.title || '') + (x.range ? ' · ' + esc(x.range) : '') + '</b>' + (x.content ? '<div>' + esc(x.content) + '</div>' : '') + '</div></div>'; };

  // ---- 다음 과제: 일주일 달력(오늘 파란 테두리, 마감 주황 원) + 줄(마감일 · D-day). 서버: 학습준비[] {when:'다음', name, due(null 가능), title}
  GP.ddLabel = function (n) { return n === 0 ? '오늘까지' : n === 1 ? '내일까지' : n > 1 ? 'D-' + n : '마감 지남'; };
  GP.weekStrip = function (base, dues) {
    return '<div class="dws">' + [0, 1, 2, 3, 4, 5, 6].map(function (k) {
      var d = addD(base, k), p = d.split('-'), w = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay();
      return '<div class="' + (k === 0 ? 't ' : '') + (dues.indexOf(d) >= 0 ? 'du' : '') + '"><span>' + (k === 0 ? '오늘' : WD[w]) + '</span><b>' + (+p[2]) + '</b></div>';
    }).join('') + '</div>';
  };
  GP.nextRow = function (x, base) {
    return '<div class="li">' + GP.kic('과제') + '<div class="m"><b>' + esc(x.name) + '</b>' + (x.due ? '<div>마감 ' + esc(md(x.due)) + '</div>' : '') + '</div>' + (x.due ? '<span class="ddb">' + GP.ddLabel(diffD(base, x.due)) + '</span>' : '') + '</div>';
  };
  GP.nextBlock = function (nx, base) {
    var dues = nx.map(function (x) { return x.due; }).filter(Boolean);
    return '<div class="sh">다음 과제<i>오늘 새로 나간 과제예요</i></div>' + (dues.length ? '<div class="cc flat nxc">' + GP.weekStrip(base, dues) + '</div>' : '') + '<div class="ls">' + nx.map(function (x) { return GP.nextRow(x, base); }).join('') + '</div>';
  };

  // ---- 평가결과 줄 — 서버: 일일 학습결과[] {name, score, avg, comment, title}. 내 점수 · 반 평균 막대
  GP.testRow = function (x) {
    return '<div class="li">' + GP.kic('평가') + '<div class="m"><b>' + esc(x.name) + '</b><div>' + (x.avg != null ? '반 평균 ' + esc(x.avg) + '점' : '&nbsp;') + '</div>' + (x.comment ? '<div class="q"><span>한마디</span>' + esc(x.comment) + '</div>' : '') +
      (x.score != null && x.avg != null ? '<div class="sb"><span>내 점수</span><i><u style="width:' + num(x.score) + '%;background:var(--bl)"></u></i><b>' + esc(x.score) + '</b><span>반 평균</span><i><u style="width:' + num(x.avg) + '%;background:var(--gy)"></u></i><b>' + esc(x.avg) + '</b></div>' : '') +
      '</div><span class="sc">' + (x.score == null ? '—' : esc(x.score) + '<small>점</small>') + '</span></div>';
  };

  // ---- 날짜 머리 — 주간 · 수료 기록 날짜마다 한 줄(왼쪽 날짜, 오른쪽 출결 꼬리표). 서버: 주간 출결[] {date, 결과}
  GP.dayHead = function (label, tagHtml) { return '<div class="dlr"><span class="dl">' + esc(label) + '</span>' + (tagHtml || '') + '</div>'; };

  // ---- 일정 줄(가정통신문) — 서버 letterView events[] {kind:'학원'|'학사', title, from, to} · pauses[](휴원). kind: 학원 파랑 · 학사 보라 · 휴원 회색
  GP.evRow = function (kind, title, sub) {
    var tag = kind === '휴원' ? '<span class="st-t nt">휴원</span>' : '<span class="mk ' + (kind === '학원' ? 'ac' : '') + '">' + esc(kind) + '</span>';
    return '<div class="li"><span class="kic ' + (kind === '학사' ? 'ev2' : kind === '휴원' ? 'ev3' : '') + '"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg></span><div class="m"><b>' + esc(title) + '</b><div>' + esc(sub) + '</div></div>' + tag + '</div>';
  };

  // ---- 월 줄(수강료) — 서버 feeView months[] {month, state, left, due, due_on}. 완납 초록 · 미납 / 부분 납부 주황 · 그 밖 파랑
  GP.feeRow = function (o) {
    var c = o.state === '완납' ? 'g' : o.state === '미납' || o.state === '부분 납부' ? 'o' : '';
    return '<button class="mh" data-a="feem" data-v="' + esc(o.key) + '" aria-expanded="' + (o.open ? 'true' : 'false') + '"><span class="kic ' + c + '"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg></span><span class="t"><b>' + esc(o.label) + '</b><div>' + o.sub + '</div></span><span class="st-t ' + (o.stCls || 'nt') + '">' + esc(o.state) + '</span>' + (o.chev || '') + '</button>';
  };

  // ---- 선생님 글 칸 — 서버 reportView class_memo(반 전체) · memo(학생 개별), 글 칸 값(HTML로 바꾼 것). 반 전체가 위, 길면(150자 넘음) 6줄쯤에서 접고 더 보기
  GP.noteBlock = function (whoHtml, bodyHtml, foldable) {
    var long = foldable && String(bodyHtml).replace(/<[^>]*>/g, '').length > 150;
    return '<div class="nc"><div class="who">' + whoHtml + '</div><div class="cl' + (long ? ' clip' : '') + '">' + bodyHtml + '</div>' + (long ? '<button class="lk" data-a="clx" aria-expanded="false">더 보기 ⌄</button>' : '') + '</div>';
  };

  // ---- 납부 확인서 안내 — 세금 증빙으로 오해하지 않게
  GP.rcpNote = function () { return '<div class="rcpn">이 화면은 결제한 금액을 확인하기 위한 용도입니다. 연말정산 등 세금 증빙은 현금영수증 또는 카드 결제 내역으로 확인해 주시기 바랍니다. 영수증 서류가 필요하신 경우 학원에 문의해 주세요.</div>'; };

  // ---- 학습계획 주차 줄 — 서버 letterView plans[].weeks[] {from(월), to(일), no, topic, items[]}. 주차 기준 = 목요일(그 주 목요일이 속한 달, 번호 = 그 달의 몇째 목요일)
  //      지난 주 초록 체크·연한 글 · 이번 주 파란 칩 + "이번 주" · 앞으로 회색 칩 · 비어 있는 주 "아직 정해지지 않았어요"
  GP.planWeek = function (w, no, today) {
    var f = pd(w.from), t = pd(w.to), items = (w.items || []).filter(function (x) { return String(x || '').trim(); });
    var empty = !String(w.topic || '').trim() && !items.length;
    var st = today > w.to ? 'done' : today >= w.from ? 'now' : '';
    var chip = st === 'done' ? '<span class="chip g"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' : '<span class="chip ' + (st === 'now' ? '' : 'n') + '">' + no + '주</span>';
    return '<div class="li pw ' + st + '">' + chip + '<div class="m"><div class="pwh"><b>' + no + '주차</b>' + (st === 'now' ? '<span class="mk ac">이번 주</span>' : '') + '<span class="pwd">' + f.m + '.' + f.d + ' – ' + t.m + '.' + t.d + '</span></div>' +
      (empty ? '<div class="pwe">아직 정해지지 않았어요</div>' : (String(w.topic || '').trim() ? '<div class="pwt">' + esc(w.topic) + '</div>' : '') + (items.length ? '<ul class="pwl">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '')) + '</div></div>';
  };
  // 그 달의 주 칸(목요일 기준)을 달력으로 채움 — 서버가 안 보낸 주는 빈 줄
  GP.planSlots = function (month) {
    var p = month.split('-'), y = +p[0], m = +p[1], last = new Date(Date.UTC(y, m, 0)).getUTCDate(), out = [];
    for (var d = 1; d <= last; d++) if (new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 4) { var s = addD(month + '-' + (d < 10 ? '0' : '') + d, -3); out.push({ from: s, to: addD(s, 6) }); }
    return out;
  };
  GP.planList = function (weeks, month, today) {
    var by = {}; (weeks || []).forEach(function (w) { by[w.from] = w; });
    return '<div class="ls">' + GP.planSlots(month).map(function (sl, i) { return GP.planWeek(by[sl.from] || { from: sl.from, to: sl.to }, i + 1, today); }).join('') + '</div>';
  };

  // ---- 단원 목록(접기 · 펼치기) — 서버: 진도 줄 · 수료 요약 unit_names(번호 순), units, current, unit. opts: {names, learned(학습기록에서 모은 배운 단원), cur, done, un, open}
  GP.unitList = function (o) {
    var un = o.un || '단원', names = o.names, ul = o.learned || [], open = !!o.open, cur = o.cur;
    function head(sum, fold) {
      return '<button class="ulh" data-a="ulx" aria-expanded="' + (open ? 'true' : 'false') + '"' + (fold ? '' : ' disabled style="cursor:default"') + '><span>' + esc(un) + ' 목록</span><i>' + sum + '</i>' + (fold ? '<span class="cv2"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span>' : '') + '</button>';
    }
    if (Array.isArray(names) && names.length) {
      var hit = function (nm) { return !!nm && ul.some(function (u) { return u === nm || u.indexOf(nm) >= 0 || nm.indexOf(u) >= 0; }); };
      var ck = names.map(function (nm, i) { return o.done || (cur != null && i < cur) ? 2 : hit(String(nm || '')) ? 1 : 0; });
      var nd = ck.filter(function (c) { return c === 2; }).length, fold = names.length > 3;
      var row = function (i) { return '<div class="ul' + (ck[i] ? '' : ' no') + '"><span>' + esc(names[i] || (i + 1) + un) + '</span>' + (ck[i] === 2 ? '<span class="ck">✓</span>' : ck[i] === 1 ? '<span class="now">배우는 중</span>' : '') + '</div>'; };
      var shown = names.map(function (nm, i) { return i; });
      if (fold && !open) shown = ck.indexOf(1) >= 0 ? [ck.indexOf(1)] : [];
      return head(nd + ' / ' + names.length + esc(un) + ' 마침', fold) + '<div class="ulc">' + shown.map(row).join('') + '</div>';
    }
    if (ul.length) {
      var fold2 = ul.length > 3, sh2 = fold2 && !open ? ul.slice(-1) : ul;
      return head('배운 ' + esc(un) + ' ' + ul.length + '개', fold2) + '<div class="ulc">' + sh2.map(function (u) { return '<div class="ul"><span>' + esc(u) + '</span><span class="ck">✓</span></div>'; }).join('') + '</div>';
    }
    return '';
  };

  // ---- 교재 상세 기록 줄(펼치기) — 서버: 일일 학습기록[] · 학습준비[] · 학습결과[]에서 title로 모은 줄. 본문(body)이 오면 bodyHtml 자리에
  // o: {t:'학습'|'과제'|'평가', head, sub, tag, score, ex:[[라벨,값]], bodyHtml, key, open, reportId}
  GP.logRow = function (o) {
    var ex = (o.ex || []).map(function (z) { return '<div class="xk"><span>' + esc(z[0]) + '</span><b>' + esc(z[1]) + '</b></div>'; }).join('') + (o.bodyHtml ? '<div class="xbody">' + o.bodyHtml + '</div>' : '');
    return '<div class="xr' + (o.open ? ' open' : '') + '"><button class="li lb" data-a="bkx" data-v="' + esc(o.key) + '" aria-expanded="' + (o.open ? 'true' : 'false') + '">' + GP.kic(o.t) + '<div class="m"><b>' + esc(o.head) + '</b><div>' + esc(o.sub || (o.t === '평가' ? '테스트' : o.t)) + '</div></div>' +
      (o.tag || '') + (o.t === '평가' ? '<span class="sc">' + (o.score == null ? '—' : esc(o.score) + '<small>점</small>') + '</span>' : '') + '<span class="cv2"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></button>' +
      (o.open ? '<div class="xb">' + ex + '<button class="lk" data-a="rep" data-v="' + esc(o.reportId) + '">그날 보고서 보기 ›</button></div>' : '') + '</div>';
  };

  // ---- 테스트 점수 차트(막대 · 선 · 표) — 서버: reportView trend.월[] {from, avg, class_avg}. series: [{label, v, a}], o: {mode, hide:{me,avg}}
  GP.chart = function (series, o) {
    o = o || {}; var mode = o.mode || '막대', hide = o.hide || {};
    var vals = series.map(function (x) { return x.v; }), avgs = series.map(function (x) { return x.a; });
    var hasAvg = avgs.some(function (x) { return x != null; }), showAvg = hasAvg && !hide.avg, showMe = !hide.me, last = series.length - 1;
    var h = '<div class="cc flat"><div class="ch"><div class="t"><b>' + (o.title || '테스트 점수') + '</b><div class="s">' + (o.sub || '달별 · 최근 6개월 · 점') + '</div></div><div class="seg">' + ['막대', '선'].map(function (k) {
      return '<button class="' + (mode === k ? 'on' : '') + '" data-a="chart" data-v="' + k + '">' + k + '</button>';
    }).join('') + '</div></div>';
    h += '<div class="legs"><button class="lg' + (showMe ? '' : ' off') + '" data-a="leg" data-v="me"><span class="sq" style="background:var(--bl)"></span>' + (o.meLabel || '점수') + '</button>' + (hasAvg ? '<button class="lg' + (showAvg ? '' : ' off') + '" data-a="leg" data-v="avg"><span class="sq" style="background:var(--gy)"></span>반 평균</button>' : '') + '</div>';
    if (mode === '표') {
      h += '<table class="tbl"><tr><th>달</th>' + (showMe ? '<th>점수</th>' : '') + (showAvg ? '<th>반 평균</th>' : '') + '</tr>' + series.map(function (x, i) {
        return '<tr><td>' + x.label + '</td>' + (showMe ? '<td>' + (vals[i] == null ? '—' : vals[i]) + '</td>' : '') + (showAvg ? '<td>' + (avgs[i] == null ? '—' : avgs[i]) + '</td>' : '') + '</tr>';
      }).join('') + '</table></div>';
      return h;
    }
    // 선 모양은 값에 맞춰 세로 범위를 좁힘(10 단위 여유, 차이는 20의 배수) — 막대는 0부터
    var lo = 0, hi = 100;
    if (mode === '선') {
      var vs = []; (showMe ? vals : []).concat(showAvg ? avgs : []).forEach(function (v) { if (v != null) vs.push(v); });
      if (vs.length) { lo = Math.max(0, Math.floor((Math.min.apply(null, vs) - 5) / 10) * 10); hi = Math.min(100, Math.ceil((Math.max.apply(null, vs) + 5) / 10) * 10); if (hi - lo < 20) { if (hi < 100) hi = lo + 20; else lo = hi - 20; } if ((hi - lo) % 20) { if (hi <= 90) hi += 10; else lo -= 10; } }
    }
    var Yp = function (v) { return 100 * (hi - v) / (hi - lo); }, tk = [0, 1, 2, 3, 4].map(function (i) { return hi - (hi - lo) * i / 4; });
    h += '<div class="plot"' + (mode === '선' ? ' style="height:160px"' : '') + '><div class="ya">' + tk.map(function (v) { return '<span>' + v + '</span>'; }).join('') + '</div><div class="grid"><div class="gl" style="top:0"></div><div class="gl" style="top:25%"></div><div class="gl" style="top:50%"></div><div class="gl" style="top:75%"></div>';
    if (mode === '선') {
      var W = 100, pts = function (arr) { return arr.map(function (v, i) { return v == null ? null : [((i + .5) / series.length) * W, Yp(v)]; }); };
      var line = function (arr, col, dash) {
        var p = pts(arr), segs = [], cur = []; p.forEach(function (x) { if (x) cur.push(x.join(',')); else if (cur.length) { segs.push(cur); cur = []; } }); if (cur.length) segs.push(cur);
        return segs.map(function (sg) { return '<polyline points="' + sg.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="1.6" vector-effect="non-scaling-stroke"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/>'; }).join('') +
          p.map(function (x, i) { return x && i === last ? '<path d="M' + x[0] + ',' + x[1] + ' h0" stroke="' + col + '" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' : ''; }).join('');
      };
      h += '<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none">' + (showAvg ? line(avgs, '#BDBBB5', true) : '') + (showMe ? line(vals, '#8DABE8') : '') + '</svg>';
      h += '<div class="bars">' + series.map(function (x, i) { return '<div class="grp" style="width:1px">' + (i === last && vals[i] != null && showMe ? '<span class="vl" style="top:calc(' + Yp(vals[i]) + '% - 18px)">' + vals[i] + '</span>' : '') + '<span class="xl' + (i === last ? ' on' : '') + '">' + x.label + '</span></div>'; }).join('') + '</div>';
    } else {
      h += '<div class="bars">' + series.map(function (x, i) {
        var on = i === last, v = vals[i], a = avgs[i];
        return '<div class="grp">' + (on && v != null && showMe ? '<span class="vl" style="top:calc(' + (100 - v) + '% - 15px);left:6px">' + v + '</span>' : '') +
          (showMe ? '<div class="b" style="height:' + (v || 0) + '%;background:' + (on ? 'var(--bl)' : 'var(--bl2)') + '"></div>' : '') +
          (showAvg ? '<div class="b" style="height:' + (a || 0) + '%;background:' + (on ? 'var(--gy)' : 'var(--gy2)') + '"></div>' : '') +
          '<span class="xl' + (on ? ' on' : '') + '">' + x.label + '</span></div>';
      }).join('') + '</div>';
    }
    return h + '</div></div><div style="height:18px"></div></div>';
  };

  // ---- 대문(261215 리뉴얼) — 서버 값 없이 화면이 이미 읽은 값(학원 이름 · 학생 이름 · 반 목록 · 최근 보고서 날짜)만 받음
  // 대문 머리: 베이지 띠 — 학원 이름(작게) · 'OO 학생의 학습 리포트'(크게) · 안내 한 줄
  GP.homeHead = function (academy, student) {
    return '<div class="hm-hero"><div class="hm-ac">' + esc(academy || '') + '</div><h1>' + (student ? esc(student) + ' 학생의<br>' : '') + '학습 리포트</h1><p>선생님이 보낸 보고서 · 캘린더 · 교재 진도를 한곳에서 봐요</p></div>';
  };
  // 수강 반 줄: 반 이름 · 받은 보고서 종류 · 최근 날짜 → 누르면 그 반 최신 보고서(구분선 목록, 둥근 상자 없음)
  GP.homeCls = function (name, kinds, last) {
    return '<button class="hm-cl" data-a="clsgo" data-v="' + esc(name) + '"><span class="hm-cn"><b>' + esc(name) + '</b><span>' + esc(kinds) + ' 보고서' + (last ? ' · 최근 ' + esc(last) : '') + '</span></span>' +
      '<svg class="hm-go" width="10" height="14" viewBox="0 0 10 14"><path d="M3 2.5l4 4.5-4 4.5" fill="none" stroke="#9B9A96" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  };

  root.GP = GP;
})(window);
