/* 날짜 판 부품 <hada-range> — 입력 줄 + 달력 · 달 · 시각 목록을 한 판으로 띄운다(대표 261223: 위 칸은 보여 주기만, 입력은 판 맨 위 줄). 자기 그림자 DOM 을 가져 화면이 다시 그려도 치던 글이 남는다.
 * 쓰는 법: 속성과 value 를 넣어 값 자리(부모) 안에 붙이면 그 아래에 판이 뜬다. 떼어 내면 닫힘. start(글) = 첫 칸에 초점(글을 주면 그 글로 시작) · commit() = 치던 글을 값으로
 *   값 = { s, ts, e, te } (날짜 'YYYY-MM-DD' · 달 'YYYY-MM', 시각 'HH:mm', 없으면 '')
 *   속성: kind = date | datetime | month | time · end="1"(종료일을 더할 수 있음 — 처음은 한 줄, [종료일 추가]를 누르면 시작 · 종료 두 줄, × 로 빼면 다시 한 줄. 대표 261223) · step(시각 분 단위, 기본 5) · min · max(밖의 날은 못 고름)
 *         week="1" = 한 주를 한 번에 고름(kind date): 누른 날이 든 한 주가 통째로 잡히고 값 s 는 그 주의 첫날, 방향키는 한 주씩
 *         mate · side = 짝이 되는 다른 칸의 값과 이 칸이 무엇인지(대표 261223). side s · e = 떨어져 있는 시작 칸 · 종료 칸: 판 맨 위에 시작 · 종료 두 줄(짝의 줄은 값만)과 달력의 사이, 앞뒤가 뒤바뀌는 날은 못 고름. go="1" 이면 Tab(종료에서는 Shift+Tab) · 짝 줄 누름 = 넣고 그 칸으로(range-done mate)
 *                       side d · t = 따로 정해지는 날짜 칸 · 시각 칸: 판 아래 줄에 둘을 합친 일시를 보임(아직 없는 쪽은 '날짜 미정' · '시각 미정')
 *   사건: range-change(값이 바뀔 때마다) · range-done(e.detail.kind = enter | pick 고름 · [확인] | next · prev Tab 으로 나감 | mate 짝 칸으로 | blur 밖으로 나감 | cancel [취소] · Esc)
 *         range-hold(틀린 글인 채 Enter · Tab · 밖 누름 · [확인] — 닫지 않고 오류 글을 보이며 초점을 붙잡음. e.detail = { text }. Esc 로만 버림)
 * 키: ↑↓←→ · Shift+방향 · Shift+누름 = 종료일 · Shift+Delete = 그 줄 비우기(종료 줄 = 종료일 빼기) · 숫자 YYYYMMDD · HHmm
 * 원본 동작 = tools/range/hada-range.js */
import { css } from '../../core/dom.js?v=279de8da';
import { place } from '../../core/pop.js?v=279de8da';
import { fromTo, span as term, weekday } from '../../core/span.mjs?v=279de8da';
import { icon } from '../../icons/icon.js?v=279de8da';
import { fieldErr, monthTyping, timeNorm } from './logic.mjs?v=279de8da';
(function () {
  if (customElements.get('hada-range')) return;
  const CSS = css`
:host{display:contents}
*{box-sizing:border-box}button{font-family:inherit;cursor:pointer}
.pop{width:clamp(var(--크기-292),var(--pop-w),var(--크기-320));background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버);padding:var(--간격-붙임);font-family:var(--글꼴-기본);font-size:var(--글자-14);cursor:default}
/* 입력 줄: 고르기 판의 찾기 칸과 같은 모양. 칸이 여럿이면 지금 넣는 칸에만 파란 선 */
.rows,.row{display:flex;gap:var(--간격-붙임)}
.rows{flex-direction:column}
.row{align-items:center}
.ig{flex:1;min-width:0;height:var(--크기-32);padding:0 var(--간격-기본);border-radius:var(--모서리-4);background:var(--바탕-종이);display:flex;align-items:center;gap:var(--간격-6);cursor:text}
.two .ig.t{flex:0 0 var(--크기-76)}
.many .ig:focus-within{background:var(--회색-1);box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.ig:has(.er){box-shadow:inset 0 0 0 var(--선-1) var(--빨강-7)}
.rows:not(.two) :is(.lb,.wd),.rows:not(.two) #r2{display:none}
.two:has(.clr) .row:first-child{padding-right:calc(var(--크기-20) + var(--간격-붙임))}   /* 종료 줄 끝 × 자리 */
.lb,.wd{flex:none;font-size:var(--글자-12);color:var(--회색-6)}
.fi{flex:1;min-width:0;height:100%;margin:0;border:0;padding:0;font:inherit;color:var(--회색-9);background:transparent;outline:0;caret-color:var(--강조)}
@supports (field-sizing:content){.two .lb+.fi{flex:none;field-sizing:content}}   /* 요일이 날짜 바로 옆에 */
#mt{border:0;font:inherit;color:var(--회색-9);text-align:left;cursor:default}   /* 짝 칸의 값 */
#mt.go{cursor:pointer}
#mt.go:hover{background:var(--회색-2)}
#mt .no{color:var(--날짜판-흐린글)}
.fi.er{color:var(--빨강-7)}
.fi::placeholder{color:var(--날짜판-흐린글)}
.clr{flex:none;width:var(--크기-20);height:var(--크기-20);border:0;border-radius:var(--모서리-원);background:transparent;color:var(--회색-7);display:flex;align-items:center;justify-content:center;padding:0}
.clr:hover{background:var(--회색-2);color:var(--회색-9)}
#cp,.pf{margin:0 var(--간격-기본)}
.ph2{display:flex;align-items:center;margin:var(--간격-기본) 0 var(--간격-6)}
.ph2 b{flex:1;text-align:center}
.pn{width:var(--크기-28);height:var(--크기-28);border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center}
.pn:hover{background:var(--날짜판-올림)}
.pw,.pd{display:grid;grid-template-columns:repeat(7,1fr)}
.pw{color:var(--회색-6)}
.pw div{text-align:center;font-size:var(--글자-11);height:var(--크기-24);line-height:var(--크기-24)}
.pd button{height:var(--크기-34);border:0;background:transparent;font-size:var(--글자-13);position:relative;color:var(--회색-9);padding:0}
.pd button span{position:relative;z-index:var(--층-겹침);display:inline-flex;align-items:center;justify-content:center;width:var(--크기-30);height:var(--크기-30);border-radius:var(--모서리-4)}
.sun,.pd .sun{color:var(--빨강-7)}
.sat,.pd .sat{color:var(--강조)}
.pd button.o{color:var(--날짜판-흐린글)}
.wr{grid-column:1/-1;display:grid;grid-template-columns:subgrid}   /* 한 주씩 고르는 판의 한 줄 */
.wr:hover button:not(.ed) span{background:var(--날짜판-올림)}
.pd button.t span{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.pd button.rg::before{content:"";position:absolute;left:0;right:0;top:var(--간격-2);bottom:var(--간격-2);background:var(--날짜판-기간띠)}
.pd button.rs::before{left:50%}
.pd button.re::before{right:50%}
.pd button.rs.re::before{display:none}
.pd button.ed span{background:var(--강조);color:var(--회색-1);font-weight:var(--굵기-700)}
.pd button.mt span{background:var(--회색-1);box-shadow:inset 0 0 0 var(--선-1) var(--강조);color:var(--강조);font-weight:var(--굵기-700)}   /* 짝이 되는 다른 칸의 날 */
.pd button:hover:not(.ed) span{background:var(--날짜판-올림)}
.tp{display:none;gap:var(--간격-8);height:var(--크기-240);margin:var(--간격-기본) var(--간격-기본) 0}
.tp.on{display:flex}
.tc{flex:1;overflow-y:auto;border:var(--선-구분);border-radius:var(--모서리-4);padding:var(--간격-4)}
.tc.act{border-color:var(--강조)}
.tc button{display:block;width:100%;height:var(--크기-32);border:0;border-radius:var(--모서리-4);background:transparent;font-size:var(--글자-13);color:var(--회색-9);text-align:center}
.tc button:hover{background:var(--날짜판-올림)}
.tc button.on{background:var(--강조);color:var(--회색-1);font-weight:var(--굵기-700)}
#pi{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pi.er{color:var(--빨강-7)}   /* 틀린 글로 붙잡은 동안의 오류 글 */
.pf{display:flex;align-items:center;margin-top:var(--간격-8);margin-bottom:var(--간격-8);padding-top:var(--간격-8);border-top:var(--선-구분);font-size:var(--글자-12);color:var(--회색-6);gap:var(--간격-8)}
#pe{margin-left:calc(var(--간격-6) * -1);color:var(--강조)}
.pf .sp{flex:1}
.tx{white-space:nowrap;border:0;background:transparent;color:var(--회색-6);font-size:var(--글자-12);padding:var(--간격-4) var(--간격-6);border-radius:var(--모서리-4)}
.tx[hidden]{display:none}
.tx:hover{background:var(--날짜판-올림)}
.tx.pri{background:var(--강조);color:var(--회색-1);font-weight:var(--굵기-600);padding:var(--간격-6) var(--간격-12)}
.pd.mg{grid-template-columns:repeat(3,1fr)}
.pd.mg button{height:var(--크기-40)}
.pd.mg button span{width:var(--크기-60);height:var(--크기-32);border-radius:var(--모서리-4)}
.pd button.dis{color:var(--회색-3);cursor:default}
.pd button.dis:hover span{background:transparent}
`;
  const W = ['일', '월', '화', '수', '목', '금', '토'], HUE = { 0: ' sun', 6: ' sat' }, p2 = (n) => String(n).padStart(2, '0');
  const key = (o) => o.y * 10000 + o.m * 100 + o.d, dt = (o) => new Date(o.y, o.m - 1, o.d), fromDate = (x) => ({ y: x.getFullYear(), m: x.getMonth() + 1, d: x.getDate() }), same = (a, b) => key(a) === key(b);
  const tmin = (v) => +v.slice(0, 2) * 60 + +v.slice(3), tstr = (n) => p2(Math.floor(n / 60)) + ':' + p2(n % 60);
  class HadaRange extends HTMLElement {
    get value() { return this._cur ? this._cur() : this._v; }
    set value(v) { this._v = v || {}; if (this._apply) this._apply(this._v); }
    connectedCallback() { if (!this.shadowRoot) this._build(); }
    disconnectedCallback() { document.removeEventListener('mousedown', this._out); }
    _build() {
      const host = this, SR = this.attachShadow({ mode: 'open' }), $ = (id) => SR.getElementById(id), at = (a) => host.getAttribute(a) || '';
      const CAN = at('end') === '1', MONTH = at('kind') === 'month', WEEK = at('week') === '1', TONLY = at('kind') === 'time', TIME = TONLY || at('kind') === 'datetime', STEP = +at('step') || 5;
      const DAY = TONLY ? [] : CAN ? ['i1', 'i2'] : ['i1'], CLOCK = !TIME ? [] : CAN ? ['t1', 't2'] : ['t1'], ALL = ['i1', 't1', 'i2', 't2'].filter((id) => DAY.includes(id) || CLOCK.includes(id)), IDS = () => ALL.filter((id) => st.two || id[1] === '1');   /* IDS = 지금 보이는 입력 칸(Tab 차례) */
      const D0 = weekday(term('week', '2026-12-21').from), ORDER = W.map((_, i) => (D0 + i) % 7);   /* 한 주 시작 요일(환경 설정) */
      const fromIso = (t) => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(t || ''); return m && (m[3] || MONTH) ? { y: +m[1], m: +m[2], d: MONTH ? 1 : +m[3] } : null; };
      const LIM = (a) => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(at(a)); return m ? key({ y: +m[1], m: +m[2], d: MONTH ? 1 : m[3] ? +m[3] : a === 'max' ? 31 : 1 }) : 0; }, LO = LIM('min'), HI = LIM('max'), SIDE = at('side'), JOIN = SIDE === 'd' || SIDE === 't', MATE = JOIN ? null : fromIso(at('mate')), END = SIDE === 'e', PAIR = END || SIDE === 's', GO = at('go') === '1';
      const turned = (o) => !!MATE && (END ? key(o) < key(MATE) : key(o) > key(MATE)), inLim = (o) => !(LO && key(o) < LO) && !(HI && key(o) > HI) && !turned(o);
      const box = (id, name, max, lb) => '<label class="ig ' + id[0] + '">' + (lb ? '<span class="lb">' + lb + '</span>' : '') + '<input id="' + id + '" class="fi" aria-label="' + name + '" placeholder="' + HINT[id] + '" maxlength="' + (WEEK ? 23 : max) + '" inputmode="numeric" autocomplete="off">' + (lb ? '<span class="wd" id="w' + id[1] + '"></span>' : '') + '</label>';
      const HINT = { i1: MONTH ? '달 입력 · 202701' : TIME ? '20270104' : '날짜 입력 · 20270104', i2: '20270104', t1: TONLY ? '시각 입력 · 1430' : '1430', t2: '1430' };
      const NAME = ['시작', '종료'], PEER = PAIR ? '<div class="row"><button type="button" class="ig' + (GO ? ' go' : '') + '" id="mt" tabindex="-1"><span class="lb">' + NAME[+!END] + '</span><span id="mv"></span><span class="wd" id="mw"></span></button></div>' : '';
      SR.innerHTML = '<style>' + CSS + '</style><div class="pop" id="pop" role="dialog" aria-label="날짜 고르기"><div class="rows" id="rows">' + (END ? PEER : '') + '<div class="row">' + (TONLY ? '' : MONTH ? box('i1', '달', 7, PAIR ? NAME[+END] : '') : box('i1', PAIR ? NAME[+END] + '일' : '시작일', 10, NAME[+END])) + (TIME ? box('t1', '시각', 5) : '') + '</div>'
        + (CAN ? '<div class="row" id="r2">' + box('i2', '종료일', 10, '종료') + (TIME ? box('t2', '종료 시각', 5) : '') + '<button type="button" class="clr" id="c2" tabindex="-1" aria-label="종료일 빼기" title="종료일 빼기 (Shift+Delete)">' + icon('x', 12, 2) + '</button></div>' : '')
        + (END ? '' : PEER) + '</div><div id="cp"><div class="ph2"><button type="button" class="pn" id="pp" tabindex="-1" aria-label="이전">' + icon('left', 16, 2) + '</button><b id="pt"></b><button type="button" class="pn" id="pn" tabindex="-1" aria-label="다음">' + icon('right', 16, 2) + '</button></div>'
        + (MONTH ? '' : '<div class="pw">' + ORDER.map((n) => '<div class="' + (HUE[n] || '') + '">' + W[n] + '</div>').join('') + '</div>') + '<div class="pd' + (MONTH ? ' mg' : '') + '" id="pd"></div></div>'
        + '<div class="tp" id="tp"><div class="tc" id="th" role="listbox" aria-label="시"></div><div class="tc" id="tm" role="listbox" aria-label="분"></div></div>'
        + '<div class="pf">' + (CAN ? '<button type="button" class="tx" id="pe" tabindex="-1">종료일 추가</button>' : '') + '<span id="pi" role="status"></span><span class="sp"></span><button type="button" class="tx" id="pc">취소</button><button type="button" class="tx pri" id="po">확인</button></div></div>';
      const TODAY = fromDate(new Date()), FIRST = MONTH ? { y: TODAY.y, m: TODAY.m, d: 1 } : TODAY;
      const st = { s: null, e: null, ts: null, te: null, two: false, mode: TONLY ? 't' : 'd', tf: 't1', tpart: 'h', pick: 's', py: TODAY.y, pm: TODAY.m, err: '' };   /* py · pm = 판에 보이는 해 · 달 */
      let loading = false;
      const iso = (o) => (o ? o.y + '-' + p2(o.m) + (MONTH ? '' : '-' + p2(o.d)) : ''), ymd = (o) => iso(o).replace(/-/g, '.'), wd = (o) => (o && !MONTH ? '(' + W[dt(o).getDay()] + ')' : '');
      const wk = (o) => (o && WEEK ? term('week', iso(o)) : null), text = (o) => (o && WEEK ? fromTo(wk(o).from, wk(o).to) : ymd(o));   /* 칸에 적는 글 */
      const fire = (name, detail) => { if (!loading) host.dispatchEvent(new CustomEvent(name, { detail })); }, done = (kind, part) => fire('range-done', { value: host._cur(), kind, part: part || '' });
      const look = (o) => { st.py = o.y; st.pm = o.m; };
      host._cur = () => (st.s || !st.e ? { s: iso(st.s), ts: st.ts || '', e: iso(st.e), te: st.te || '' } : { s: iso(st.e), ts: st.te || '', e: '', te: '' });   /* 시작 없이 종료만 있으면 그날 하루 */
      host._apply = (v) => { loading = true; st.s = fromIso(v.s); st.e = fromIso(v.e); st.ts = v.ts || null; st.te = v.te || null; st.two = !!st.e; look(st.s || st.e || MATE || TODAY); all(); loading = false; };
      const parse = (t) => { let m; if (MONTH) { m = /^(\d{4})[.\-/]?(\d{1,2})$/.exec(t); return m && +m[2] >= 1 && +m[2] <= 12 ? { y: +m[1], m: +m[2], d: 1 } : null; }
        m = /^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/.exec(t) || /^(\d{4})(\d{2})(\d{2})$/.exec(t); if (!m) return null; const o = { y: +m[1], m: +m[2], d: +m[3] }; return same(fromDate(dt(o)), o) ? o : null; };
      /* 이어진 두 끝 [앞, 뒤]: 기간 = 시작 · 종료, 짝이 있는 칸 = 이 칸 · 짝 */
      const ends = () => { if (WEEK && st.s) return [fromIso(wk(st.s).from), fromIso(wk(st.s).to)]; const a = st.s, b = st.e || MATE; return a && b ? (key(a) <= key(b) ? [a, b] : [b, a]) : null; };
      const span = (R) => (MONTH ? (R[1].y - R[0].y) * 12 + R[1].m - R[0].m + 1 + '개월' : Math.round((dt(R[1]) - dt(R[0])) / 864e5) + 1 + '일간');

      const joined = () => { const o = SIDE === 'd' ? st.s : fromIso(at('mate')), t = SIDE === 'd' ? at('mate') : st.ts; return (o ? ymd(o) + ' ' + wd(o) : '날짜 미정') + ' · ' + (t || '시각 미정'); };

      // ── 그리기 ──
      function fields() {
        const a = SR.activeElement, put = (id, v) => { const el = $(id); if (!el || (el === a && (el.dataset.d || el.classList.contains('er')))) return; el.value = v; el.classList.remove('er'); };   /* 치는 중 · 틀린 글로 붙잡힌 칸의 글은 덮어쓰지 않음 */
        put('i1', text(st.s)); put('i2', ymd(st.e)); put('t1', st.ts || ''); put('t2', st.te || '');
        $('rows').classList.toggle('two', st.two || PAIR); $('rows').classList.toggle('many', PAIR || IDS().length > 1);
        if (PAIR) { $('mv').textContent = MATE ? ymd(MATE) : '비어 있음'; $('mv').className = MATE ? '' : 'no'; $('mw').textContent = wd(MATE); } if ($('w1')) $('w1').textContent = wd(st.s); if (!CAN) return;
        $('w2').textContent = wd(st.e); $('i1').placeholder = st.two ? HINT.i2 : HINT.i1; $('pe').hidden = st.two;
      }
      function board() {
        const R = ends(), a = R ? key(R[0]) : 0, b = R ? key(R[1]) : 0, mine = (WEEK && R ? R : [st.s, st.e]).filter(Boolean).map(key), mate = MATE ? key(MATE) : 0;
        const cell = (o, text, out) => { const k = key(o), C = [], dis = !inLim(o), n = MONTH ? -1 : dt(o).getDay(); if (HUE[n]) C.push(HUE[n].trim()); if (out) C.push('o'); if (k === key(FIRST)) C.push('t'); if (R && k >= a && k <= b) C.push('rg'); if (R && k === a) C.push('rs'); if (R && k === b) C.push('re');
          if (mine.includes(k)) C.push('ed'); else if (k === mate) C.push('mt'); if (dis) C.push('dis'); return '<button type="button" class="' + C.join(' ') + '"' + (dis ? ' disabled' : '') + ' data-k="' + o.y + '-' + o.m + '-' + o.d + '"><span>' + text + '</span></button>'; };
        $('pt').textContent = st.py + '년' + (MONTH ? '' : ' ' + st.pm + '월');
        const from = (new Date(st.py, st.pm - 1, 1).getDay() - D0 + 7) % 7, days = () => Array.from({ length: 42 }, (_, i) => { const o = fromDate(new Date(st.py, st.pm - 1, 1 - from + i)); return cell(o, o.d, o.m !== st.pm); });
        $('pd').innerHTML = (MONTH ? Array.from({ length: 12 }, (_, i) => cell({ y: st.py, m: i + 1, d: 1 }, i + 1 + '월')) : !WEEK ? days() : ((D) => W.map((_, i) => '<div class="wr">' + D.slice(i * 7, i * 7 + 7).join('') + '</div>').slice(0, 6))(days())).join('');
        const t = st.mode === 't'; $('cp').style.display = t ? 'none' : ''; $('tp').classList.toggle('on', t); if (t) clock();
        const e = bad(); $('pi').classList.toggle('er', !!e);
        $('pi').textContent = e ? st.err : JOIN ? joined() : t ? '' : R && !WEEK && !same(...R) ? span(R) : '';
        place(host.parentElement, $('pop'));
      }
      /* 시각 칸에 들어가면 달력 자리가 시 · 분 목록으로 */
      function clock() {
        const cur = st.tf === 't1' ? st.ts : st.te, L = (n, step, k, on, unit) => { let h = ''; for (let i = 0; i < n; i += step) h += '<button type="button" tabindex="-1" data-' + k + '="' + i + '" class="' + (i === on ? 'on' : '') + '" role="option">' + p2(i) + unit + '</button>'; return h; };
        $('th').innerHTML = L(24, 1, 'h', cur ? +cur.slice(0, 2) : -1, '시'); $('tm').innerHTML = L(60, STEP, 'm', cur ? +cur.slice(3) : -1, '분');
        [['th', 'h'], ['tm', 'm']].forEach(([id, p]) => { $(id).classList.toggle('act', st.tpart === p); const on = $(id).querySelector('.on'); if (on) $(id).scrollTop = on.offsetTop - $(id).offsetTop - 80; });
      }
      function all() { fields(); board(); fire('range-change', { value: host._cur() }); }

      // ── 치던 글 · 틀린 글 붙잡기(결정표 B8): 틀린 글이 남은 칸이 있으면 닫지 않고 판 아래 줄에 오류 글, 초점은 그 칸. Esc 로만 버린다 ──
      const bad = () => IDS().map($).find((el) => el.classList.contains('er')) || null;
      const clean = (id) => { const el = $(id); if (el) { delete el.dataset.d; el.classList.remove('er'); } };
      const read = (el) => { el.dispatchEvent(new Event('change')); return !el.classList.contains('er'); };   /* 친 글을 값으로 풀어 봄 → 맞음? */
      function commit() { const a = SR.activeElement; if (a && a.dataset.d) read(a); }
      function hold(el) { el = el || bad(); if (!el || !host.isConnected) return false; if (SR.activeElement !== el) el.focus(); else board(); fire('range-hold', { text: st.err }); return true; }
      const finish = (kind) => { commit(); if (!hold()) done(kind); };
      host.commit = commit;
      host.start = (text) => { const el = $(ALL[0]); el.focus(); if (!text) { el.select(); return; } el.value = text; el.dataset.d = 1; };
      ALL.forEach((id) => { const el = $(id);
        el.addEventListener('input', () => { el.dataset.d = 1; if (el.classList.contains('er')) { el.classList.remove('er'); board(); } });
        el.addEventListener('change', () => { delete el.dataset.d; }); el.addEventListener('blur', () => { delete el.dataset.d; }); });

      // ── 날짜 칸 ──
      function setDay(id, o) { if (WEEK) o = fromIso(wk(o).from); if (id === 'i1') { st.s = o; if (st.e && key(st.e) < key(o)) st.e = null; } else if (st.s && key(o) < key(st.s)) { st.e = st.s; st.s = o; } else st.e = o; look(o); }
      function moveDay(id, n) {   /* 달 꼴: ←→ 한 달 · ↑↓ 석 달(판의 한 줄) */
        const cur = id === 'i1' ? st.s : st.e; if (!cur) return;
        const o = fromDate(MONTH ? new Date(cur.y, cur.m - 1 + (Math.abs(n) === 7 ? n / 7 * 3 : n), 1) : new Date(cur.y, cur.m - 1, cur.d + (WEEK ? Math.sign(n) * 7 : n))); if (!inLim(o)) return;
        if (id === 'i2' && st.s && key(o) < key(st.s)) { st.e = st.s; look(st.s); } else setDay(id, o);
        clean(id); all();
      }
      const NEAR = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      /* Shift+방향: 기준일(anc)은 그대로, 움직이는 끝(mv)만 — 앞서면 시작 · 종료가 서로 바뀜 */
      function stretch(n) {
        if (!st.s) return; const R = st.anc && st.mv ? [st.anc, st.mv].sort((a, b) => key(a) - key(b)) : null;
        if (!(R && same(R[0], st.s) && same(R[1], st.e || st.s))) { st.anc = st.s; st.mv = st.e || st.s; }
        const o = st.mv = fromDate(new Date(st.mv.y, st.mv.m - 1, st.mv.d + n)); [st.s, st.e] = key(o) < key(st.anc) ? [o, st.anc] : [st.anc, o]; if (st.ts && !st.te) st.te = st.ts; st.two = true;
        look(o); DAY.forEach(clean); all(); $('i2').focus();
      }
      DAY.forEach((id) => { const el = $(id), has = () => (id === 'i1' ? st.s : st.e);
        el.addEventListener('focus', () => { st.mode = 'd'; st.pick = id === 'i2' ? 'e' : 's'; board(); });
        if (MONTH) el.addEventListener('input', () => { el.value = monthTyping(el.value); });
        el.addEventListener('change', () => { const t = el.value.trim(), o = WEEK && t === text(st.s) ? st.s : parse(t);
          if (!t) { if (id === 'i1') st.s = null; else st.e = null; } else if (!o || !inLim(o)) { el.classList.add('er'); st.err = o && turned(o) ? '끝이 시작보다 앞입니다' : fieldErr(MONTH ? 'month' : 'date', 'd', t, !!o); return; } else setDay(id, o);
          el.classList.remove('er'); all(); });
        el.addEventListener('keydown', (e) => {
          const K = e.key, empty = !el.value.trim(), fill = () => { const o = id === 'i2' && st.s ? st.s : FIRST; if (!inLim(o)) return; setDay(id, o); clean(id); all(); };   /* 빈 칸 채우기: 오늘 · 종료일은 시작일 */
          if (K === 'Enter') { e.preventDefault(); if (empty && id === 'i2') { read(el); done('enter', 't'); } else if (empty && !has()) fill(); else if (!read(el)) hold(el); else if (TIME) $(id === 'i2' ? 't2' : 't1').focus(); else if (id === 'i1' && wantEnd()) $('i2').focus(); else done('enter', 'd'); }   /* 시각 칸이 있으면 시각 칸으로 · 종료 줄이 비었으면 종료 줄로 · 빈 종료 줄에서는 종료일 없이 저장 */
          else if (NEAR[K] && e.shiftKey && CAN) { e.preventDefault(); stretch(NEAR[K]); }
          else if (NEAR[K]) { e.preventDefault(); if (empty) fill(); else { read(el); moveDay(id, NEAR[K]); } }
          else if (MONTH && (K === 'PageUp' || K === 'PageDown')) { e.preventDefault(); if (!st.s) fill(); else { read(el); moveDay(id, K === 'PageUp' ? -12 : 12); } }
          else if (MONTH && empty && /^t$/i.test(K)) { e.preventDefault(); fill(); }   /* 빈 칸에서 T = 이번 달 */
        }); });
      $('pd').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return; const p = b.dataset.k.split('-'), o = { y: +p[0], m: +p[1], d: +p[2] };
        if (CAN && st.s && (e.shiftKey || st.pick === 'e')) { setDay('i2', o); st.two = true; if (st.ts && !st.te) st.te = st.ts; } else setDay('i1', o);   /* 누름 = 시작, Shift+누름 · 종료 칸에 있을 때 = 종료 */
        DAY.forEach(clean); all(); if (!st.two && !TIME) done('pick', 'd'); else if (wantEnd() && !TIME) $('i2').focus();   /* 날짜 하나 · 달 = 누르면 고름 + 닫힘 */
      });
      $('pp').onclick = () => turn(-1); $('pn').onclick = () => turn(1);
      function turn(n) { look(fromDate(new Date(st.py, st.pm - 1 + n * (MONTH ? 12 : 1), 1))); board(); }

      // ── 시각 칸 ──
      const nowT = () => { const n = new Date(); return timeNorm(p2(n.getHours()) + ':' + p2(n.getMinutes()), STEP); }, selPart = (el) => { if (el.value.length === 5) el.setSelectionRange(st.tpart === 'h' ? 0 : 3, st.tpart === 'h' ? 2 : 5); };
      /* 날짜가 비었는데 시각만 고르면 날짜를 채움: 시작 = 오늘, 종료 = 시작일(없으면 오늘) */
      function setTime(id, v) { if (id === 't1') st.ts = v; else st.te = v; if (!v) return; if (!TONLY && id === 't1' && !st.s) look(st.s = TODAY); else if (id === 't2' && !st.e) look(st.e = st.s || TODAY); }
      const giveT = (id, v) => { setTime(id, v); clean(id); all(); selPart($(id)); };
      function arrowTime(id, k) {
        let v = id === 't1' ? st.ts : st.te; if (!v) { st.tpart = 'h'; return giveT(id, nowT()); }
        let h = +v.slice(0, 2), m = +timeNorm(v, STEP).slice(3); const d = k === 'ArrowDown' ? 1 : -1, last = Math.floor(59 / STEP) * STEP;
        if (k === 'ArrowLeft') st.tpart = 'h'; else if (k === 'ArrowRight') st.tpart = 'm'; else if (st.tpart === 'h') h = (h + d + 24) % 24; else { m += STEP * d; m = m > last ? 0 : m < 0 ? last : m; }
        giveT(id, p2(h) + ':' + p2(m));
      }
      /* Shift+↑↓: 기준 시각(시작)은 그대로, 반대쪽 끝만. 같은 날이면 앞서는 순간 시작 · 종료가 바뀜 */
      function stretchT(k) {
        if (!st.ts) st.ts = nowT(); const a = tmin(st.ts), b = tmin(st.te || st.ts);
        if (!(st.tAnc != null && Math.min(st.tAnc, st.tMv) === a && Math.max(st.tAnc, st.tMv) === b)) { st.tAnc = a; st.tMv = b; } st.two = true;
        st.tMv = Math.max(0, Math.min(24 * 60 - STEP, st.tMv + (k === 'ArrowDown' ? 1 : -1) * (st.tpart === 'h' ? 60 : STEP))); if (!st.e) st.e = st.s;
        const T = [st.tAnc, st.tMv]; if (!st.s || same(st.s, st.e)) T.sort((x, y) => x - y); st.ts = tstr(T[0]); st.te = tstr(T[1]);
        CLOCK.forEach(clean); const p = st.tpart; all(); $('t2').focus(); st.tpart = p; all(); selPart($('t2'));
      }
      CLOCK.forEach((id) => { const el = $(id);
        el.addEventListener('focus', () => { st.mode = 't'; st.tf = id; st.tpart = 'h'; board(); setTimeout(() => { if (SR.activeElement === el && !el.dataset.d) selPart(el); }, 0); });
        el.addEventListener('input', (e) => { if (/::/.test(el.value)) el.value = el.value.replace(/:+/, ':'); if (e.inputType === 'insertText' && /^\d{2}$/.test(el.value) && +el.value < 24) { el.value += ':'; st.tpart = 'm'; board(); } });   /* 시 두 자리를 치면 분으로(이어 친 : 은 하나로) */
        el.addEventListener('change', () => { const t = el.value.trim(), v = t === (id === 't1' ? st.ts : st.te) ? t : timeNorm(t, STEP);   /* 손대지 않은 시각은 눈금에 맞추지 않음(14:32 그대로) */ if (t && !v) { el.classList.add('er'); st.err = fieldErr('time', 't', t); return; } el.classList.remove('er'); setTime(id, v || null); all(); });
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); if (!el.value.trim()) giveT(id, nowT()); else if (!read(el)) hold(el); else if (st.tpart === 'h') { st.tpart = 'm'; board(); selPart(el); } else if (id === 't1' && wantEnd()) $('i2').focus(); else done('enter', 't'); }   /* 빈 칸 = 지금 시각 · 시 → 분 → 저장 */
          else if (NEAR[e.key]) { e.preventDefault(); if (e.shiftKey && CAN && /Up|Down/.test(e.key)) stretchT(e.key); else arrowTime(id, e.key); }
        }); });
      $('tp').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return; const id = st.tf, cur = (id === 't1' ? st.ts : st.te) || '09:00', h = b.dataset.h != null; st.tpart = h ? 'h' : 'm';
        giveT(id, h ? p2(b.dataset.h) + cur.slice(2) : cur.slice(0, 3) + p2(b.dataset.m)); if (!h && id === 't1' && wantEnd()) $('i2').focus();
      });

      // ── 판 전체 ──
      const wantEnd = () => st.two && !st.e;   /* 종료 줄이 열렸는데 아직 빔 */
      function clearRow(n) { if (n === 1) st.s = st.ts = null; else { st.e = st.te = null; st.two = false; $('i1').focus(); } ALL.forEach(clean); all(); }
      if (CAN) { $('pe').onclick = () => { commit(); if (hold()) return; st.two = true; all(); $(st.s ? 'i2' : 'i1').focus(); }; $('c2').onclick = () => clearRow(2); }
      if (PAIR && GO) $('mt').onclick = (e) => { e.stopPropagation(); finish('mate'); };
      $('pop').addEventListener('mousedown', (e) => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });   /* 판 어디를 눌러도 초점은 입력 칸에 남음 */
      $('pc').onclick = () => done('cancel'); $('po').onclick = () => finish('pick');
      SR.addEventListener('keydown', (e) => {
        const a = SR.activeElement, id = a && a.id; if (e.key === 'Escape') { e.preventDefault(); done('cancel'); return; } if (!ALL.includes(id)) return;
        if (e.key === 'Delete' && e.shiftKey) { e.preventDefault(); clearRow(id[1] === '2' ? 2 : 1); }
        else if (e.key === 'Delete' && a.value) { e.preventDefault(); a.value = ''; read(a); }
        else if (e.key === 'Tab') { if (!read(a)) { e.preventDefault(); hold(a); return; } const L = IDS(), n = L.indexOf(id) + (e.shiftKey ? -1 : 1); if (!L[n]) { e.preventDefault(); finish(PAIR && GO && END === e.shiftKey ? 'mate' : e.shiftKey ? 'prev' : 'next'); } }
      });
      host.addEventListener('keydown', (e) => { e.stopPropagation(); });   /* 입력 중인 키는 바깥(표 키 처리 등)으로 안 나감 */
      host.addEventListener('focusout', () => { setTimeout(() => { if (host.isConnected && !SR.activeElement) { if (!hold()) done('blur'); } }, 0); });   /* 초점이 밖으로 나감 — 틀린 글이 남았으면 다시 붙잡음 */
      host._out = (e) => { if (e.composedPath().includes(host.parentElement)) return; commit(); if (bad()) { e.preventDefault(); hold(); } };   /* 밖을 누름: 틀린 글이면 초점이 안 나가게 */
      document.addEventListener('mousedown', host._out);
      host._apply(host._v || {});
    }
  }
  customElements.define('hada-range', HadaRange);
})();
