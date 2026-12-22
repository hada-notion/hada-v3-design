/* 날짜·시각 기간 입력 부품 <hada-range> (261212 대표 — 시안 `과제\261208-v3공통틀표\결과\날짜입력-캘린더-시안-261212.html`이 원본 동작, 규칙 `공통틀표-규칙.md` "보조창 입력 모드 · 선택 모드")
 * 화면 틀(live 렌더러)이 다시 그려도 입력 중 상태가 지워지지 않게 자기 그림자 DOM을 가진 웹 부품(hada-doc과 같은 방식).
 * 쓰는 법: <hada-range value='{"s":"2026-12-12","ts":"09:00","e":"2026-12-13","te":""}' labels="시작,종료" ondoc-change="…"></hada-range>
 *   사건: range-change(값이 바뀔 때마다) · range-done(e.detail.kind = enter 입력 완료 | cancel Esc로 나감 | blur 밖으로 나감)
 *         range-hold(틀린 글인 채 Enter · Tab · 밖 누름 · [확인] — 닫지 않고 오류 글을 보이며 초점을 붙잡음. e.detail = { text 오류 글, part 'd'|'t' }. Esc 로만 버림)
 *   속성: bare(상자 없이 글자만 — 정보 줄 제자리 편집) · autofocus(켜지면 날짜 칸에 커서 + 보드 열림) · nolabel(줄 이름 없음) · single(한 줄 — 시작 값 하나만, 짝 아닌 날짜 칸) · notime(시각 칸 없음) · labels="윗줄 이름,아랫줄 이름" · readonly
 *   값 = { s, ts, e, te } (날짜 'YYYY-MM-DD', 시각 'HH:mm', 없으면 ''). el.value = 값(객체 또는 JSON 글) · 'range-change' 사건 e.detail.value
 *   꼴(대표 261222 '입력기 ④ 날짜 판 = 마스터 하나' — 자리는 꼴만 넘김): kind="date"(날짜) | "datetime"(날짜 + 시각) | "range"(기간 — 시각은 notime="0|1") | "month"(달 — 연 · 월만, 값 s = 'YYYY-MM') | "time"(시각만 — 값 ts = 'HH:mm')
 *     kind 를 주면 single · notime · month · timeonly 를 부품이 스스로 맞춤(자리가 속성을 따로 조립하지 않음). month · timeonly 는 속성으로 바로 써도 됨.
 *   size="sm"(32) | "md"(36) | "lg"(44) | "cell"(자리 높이에 꼭 맞춤 — 표 칸) · step="10"(시각 분 단위, 기본 5) · min · max("YYYY-MM-DD" — 밖의 날은 못 고름) · autofocus="0" = 끔
 *   사건 range-done 의 kind 에 pick(달 판에서 달을 눌러 고름 — 판 닫힘) 더함
 * 몸짓: 입력 모드(클릭·Tab, 보드 열림) ⇄ 선택 모드(Esc, 칸만 선택) · Enter = 완료+선택 모드, 선택 모드 Enter = 다시 입력 · ↑↓←→ · Shift+방향 = 기간 · Shift+Enter = 시작↔종료 뒤집기 · 숫자 YYYYMMDD · HHmm */
import { css } from '../../core/dom.js?v=b88b6305';
import { icon } from '../../icons/icon.js?v=b88b6305';
import { fieldErr } from './logic.mjs?v=b88b6305';
(function () {
  if (typeof customElements === 'undefined' || customElements.get('hada-range')) return;
  const CSS = css`
:host{display:block;position:relative;font-family:var(--글꼴-기본);color:var(--회색-9);font-size:var(--글자-14)}
*{box-sizing:border-box}button{font-family:inherit;cursor:pointer}
.rows{position:relative}
:host([single]) .row:nth-child(2),:host([single]) .hint{display:none}
:host([single]) .pop{top:var(--크기-48)}   /* 한 줄(날짜 하나)이면 달력이 입력줄 바로 아래(두 줄 기간 입력의 자리 아님) */
:host([notime]:not([notime="0"])) .tm{display:none}
:host([readonly]) .clr{display:none}
:host([nolabel]) .lb{display:none}
:host([nolabel]) .row{min-height:var(--크기-36)}
:host([nolabel]) .pop{left:var(--pop-x,0)}
.pop.up{top:auto!important;bottom:100%!important;margin:0 0 var(--간격-4)!important}
:host([nolabel]) .hint{margin-left:0}
.hint:empty{display:none}
.row{display:flex;align-items:center;min-height:var(--크기-44);gap:var(--간격-12);position:relative}
.lb{width:var(--크기-76);flex:none;font-size:var(--글자-13);color:var(--회색-6)}
.pop{position:absolute;left:var(--간격-88);top:var(--크기-112);margin-top:0;width:var(--크기-292);background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-메뉴);padding:var(--간격-12);z-index:var(--층-팝오버);display:none}
.pop.on{display:block}
.ph2{display:flex;align-items:center;margin-bottom:var(--간격-6)}
.ph2 b{flex:1;text-align:center;font-size:var(--글자-14)}
.pn{width:var(--크기-28);height:var(--크기-28);border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center}
.pn:hover{background:var(--날짜판-올림)}
.pw,.pd{display:grid;grid-template-columns:repeat(7,1fr)}
.pw div{text-align:center;font-size:var(--글자-11);color:var(--회색-6);height:var(--크기-24);line-height:var(--크기-24)}
.pd button{height:var(--크기-34);border:0;background:transparent;font-size:var(--글자-13);position:relative;color:var(--회색-9);padding:0}
.pd button span{position:relative;z-index:var(--층-겹침);display:inline-flex;align-items:center;justify-content:center;width:var(--크기-30);height:var(--크기-30);border-radius:var(--모서리-4)}
.pd button.o{color:var(--날짜판-흐린글)}
.pd button.t span{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.pd button.rg::before{content:"";position:absolute;left:0;right:0;top:var(--간격-2);bottom:var(--간격-2);background:var(--날짜판-기간띠)}
.pd button.rs::before{left:50%}
.pd button.re::before{right:50%}
.pd button.rs.re::before{display:none}
.pd button.ed span{background:var(--강조);color:var(--회색-1);font-weight:var(--굵기-700)}
.pd button:hover:not(.ed) span{background:var(--날짜판-올림)}
.tp{display:none;gap:var(--간격-8);height:var(--크기-240)}
.tp.on{display:flex}
.tc{flex:1;overflow-y:auto;border:var(--선-구분);border-radius:var(--모서리-4);padding:var(--간격-4)}
.tc.act{border-color:var(--강조)}
.tc button{display:block;width:100%;height:var(--크기-32);border:0;border-radius:var(--모서리-4);background:transparent;font-size:var(--글자-13);color:var(--회색-9);text-align:center}
.tc button:hover{background:var(--날짜판-올림)}
.tc button.on{background:var(--강조);color:var(--회색-1);font-weight:var(--굵기-700)}
.ig{border-radius:var(--모서리-4);flex:1;min-width:0;display:flex;height:var(--크기-36);background:transparent;overflow:hidden}
.ig:hover{background:var(--바탕-종이)}
.ig:focus-within{background:var(--회색-1);box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.ig:focus-within:has(.er){box-shadow:inset 0 0 0 var(--선-1) var(--빨강-7)}
.fi{flex:1;min-width:0;height:100%;border:0;border-radius:0;padding:0 var(--간격-10);font-family:inherit;font-size:var(--글자-14);color:var(--회색-9);background:transparent;outline:0}
.fi:not(.tm){flex:0 0 var(--크기-112);padding:0 0 0 var(--간격-묶음)}
@supports (field-sizing:content){.fi:not(.tm){flex:0 0 auto;width:auto;field-sizing:content}}   /* 날짜 칸 = 글자 폭 — 시각이 보기 상태의 글과 같은 자리(바로 옆)에 */
.fi.tm{flex:0 0 var(--크기-76);text-align:left;padding:0 0 0 var(--간격-4)}
.ig:not(:focus-within) .fi::placeholder{color:var(--날짜판-자리글)}
.ig:not(:focus-within) .fi{cursor:pointer}
.ig:not(:focus-within) .fi.tm::placeholder{color:var(--회색-6);font-weight:var(--굵기-600)}   /* 시각이 비면 '종일'이 값처럼 보임 */
.clr{flex:none;width:var(--크기-20);height:var(--크기-20);margin-left:calc(var(--간격-붙임) - var(--간격-12));border:0;border-radius:var(--모서리-원);background:transparent;color:var(--회색-7);cursor:pointer;visibility:hidden;display:flex;align-items:center;justify-content:center;padding:0}
.clr:hover{background:var(--회색-2);color:var(--회색-9)}
/* bare(정보 줄 · 표 칸 제자리 편집): 상자 없이 글자만 — 줄 높이 그대로, 고른 줄 링이 틀 몫. 달력은 줄 바로 아래 */
:host([bare]) .row{min-height:var(--크기-22);gap:0}
:host([bare]) .ig,:host([bare]) .ig:hover,:host([bare]) .ig:focus-within{height:var(--크기-22);background:transparent;box-shadow:none}
:host([bare]) .fi{padding:0;font-size:inherit;line-height:var(--크기-22)}
:host([bare][single]) .fi:not(.tm){flex:0 0 10ch}   /* 표 칸 · 정보 줄: 날짜 글자 폭에 맞춰 시각이 바로 옆 */
:host([bare][single]) .fi.tm{flex:0 0 7ch;padding-left:1ch}
:host([nolabel]) .clr{display:none}   /* 지우기 ×는 틀(정보 줄 오른쪽 밖 · 표 칸 Delete) 몫 */
:host([bare][single]) .pop{top:var(--pop-y,var(--크기-30))}   /* 표 칸 = 칸 아래 끝 + 6(고르기 목록과 같은 자리) — 틀이 --pop-y로 줌 */
.wd{display:none}
:host([bare]) .wd{display:block;flex:0 0 auto;line-height:var(--크기-22);white-space:nowrap}   /* 입력 중에도 요일 — 보기 상태와 같은 글 */
:host([bare][single]) .fi:not(.tm){flex:0 0 auto;width:10ch;field-sizing:content}
.row.hasv:hover .clr,.row.hasv:focus-within .clr{visibility:visible}
.fi.sel{caret-color:transparent;cursor:default}   /* 선택 모드 = 입력 모드와 같은 틀, 깜빡이는 커서만 없음 */
.fi.er{color:var(--빨강-7)}
.fi::placeholder{color:var(--날짜판-흐린글)}
.fi.fc::placeholder,.fi.sel::placeholder{color:var(--회색-6)}   /* 빈 칸 둘(날짜 · 시각) 가운데 지금 칸이 진함 */
#pi{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pi.er{color:var(--빨강-7)}   /* 틀린 글로 붙잡은 동안의 오류 글 */
.pf{display:flex;align-items:center;margin-top:var(--간격-8);padding-top:var(--간격-8);border-top:var(--선-구분);font-size:var(--글자-12);color:var(--회색-6);gap:var(--간격-8)}
.pf .sp{flex:1}
.tx{white-space:nowrap;border:0;background:transparent;color:var(--회색-6);font-size:var(--글자-12);padding:var(--간격-4) var(--간격-6);border-radius:var(--모서리-4)}
.tx:hover{background:var(--날짜판-올림)}
.tx.pri{background:var(--강조);color:var(--회색-1);font-weight:var(--굵기-600);padding:var(--간격-6) var(--간격-12)}
.hint{font-size:var(--글자-12);color:var(--회색-6);margin:calc(var(--간격-4) * -1) 0 0 var(--간격-88);min-height:var(--크기-18)}
/* 달 꼴(month): 판 = 연도 머리 + 달 12개 3열(같은 달력 판의 한 꼴) */
.pd.mg{grid-template-columns:repeat(3,1fr)}
.pd.mg button{height:var(--크기-40)}
.pd.mg button span{width:var(--크기-60);height:var(--크기-32);border-radius:var(--모서리-4)}
.pd button.dis{color:var(--회색-3);cursor:default}
.pd button.dis:hover span{background:transparent}
:host([month]) .pw{display:none}
/* 시각만 꼴(timeonly): 날짜 칸 · 요일 없이 시각 칸 하나 */
:host([timeonly]) .fi:not(.tm),:host([timeonly]) .wd{display:none!important}
:host([timeonly]) .fi.tm{flex:1 1 auto;padding-left:var(--간격-묶음)}
:host([timeonly][bare]) .fi.tm{padding-left:0}
:host([timeonly]) .ig:not(:focus-within) .fi.tm::placeholder{color:var(--날짜판-자리글);font-weight:var(--굵기-400)}
/* 크기(size): sm · md · lg · cell = 자리(표 칸) 높이에 꼭 맞춤. 판은 줄 바로 아래 */
:host([size]) .row{min-height:0}
:host([size]) .row+.row{margin-top:var(--간격-8)}
:host([size]) .pop{top:calc(100% + var(--간격-4))}
:host([size="sm"]) .ig{height:var(--크기-32)}
:host([size="sm"]) .fi{font-size:var(--글자-13)}
:host([size="md"]) .ig{height:var(--크기-36)}
:host([size="lg"]) .ig{height:var(--크기-44)}
:host([size="cell"]){height:100%}
:host([size="cell"][single]) .rows,:host([size="cell"][single]) .row,:host([size="cell"][single]) .ig{height:100%}
:host([size="cell"]) .ig{border-radius:0}
:host([size="cell"]) .ig:focus-within{box-shadow:none}   /* 표 칸의 테두리는 표가 칸 선 위에 그림 */
`;
  class HadaRange extends HTMLElement {
    static get observedAttributes() { return ['value', 'labels', 'kind']; }
    constructor() { super(); this._init = false; this._v = null; this._silent = false; }
    connectedCallback() { if (this._init) return; this._init = true; this._build(); if (this._v) this._apply(this._v); }
    attributeChangedCallback(n, o, v) { if (n === 'value' && v !== o) this.value = v; if (n === 'labels' && this._init) this._labels(); if (n === 'kind' && v !== o && this._init) { this._kind(); this._labels(); if (this._v) this._apply(this._v); } }
    get value() { return this._cur ? this._cur() : this._v; }
    set value(v) { if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = {}; } } this._v = v || {}; if (this._init) this._apply(this._v); }
    _kind() { const k = this.getAttribute('kind'); if (!k) return; const on = (a, f, v) => { if (f) { if (this.getAttribute(a) !== v) this.setAttribute(a, v); } else if (this.hasAttribute(a)) this.removeAttribute(a); };   /* 꼴 하나 → 속성 한 벌(자리가 single · notime 을 따로 조립하지 않게) */
      on('single', k !== 'range', ''); on('month', k === 'month', ''); on('timeonly', k === 'time', ''); if (k === 'date' || k === 'month') this.setAttribute('notime', '1'); else if (k === 'datetime' || k === 'time') this.setAttribute('notime', '0'); }
    _labels() { const L = (this.getAttribute('labels') || '시작,종료').split(','); const a = this.shadowRoot.querySelectorAll('.lb'); if (a[0]) a[0].textContent = L[0] || '시작'; if (a[1]) a[1].textContent = L[1] || '종료'; const i1 = this.shadowRoot.getElementById('i1'); if (i1 && this.hasAttribute('single')) { const mo = this.hasAttribute('month'); i1.placeholder = mo ? 'YYYYMM' : 'YYYYMMDD'; i1.setAttribute('aria-label', mo ? '달' : '날짜'); } const t1 = this.shadowRoot.getElementById('t1'); if (t1 && this.hasAttribute('timeonly')) { t1.placeholder = 'HHmm'; t1.setAttribute('aria-label', '시각'); } }   /* 하루만 고르는 칸에는 '시작일'이 없음(대표 261219) */
    _build() {
      this._kind(); const SR = this.attachShadow({ mode: 'open' }), host = this;
      SR.innerHTML = '<style>' + CSS + '</style><div class="rows">' + `      <div class="row"><span class="lb">시작</span><div class="ig"><input id="i1" class="fi" aria-label="시작일" placeholder="시작일 YYYYMMDD" maxlength="10" autocomplete="off"><span class="wd" id="w1" aria-hidden="true"></span><input id="t1" class="fi tm" aria-label="시작 시각" placeholder="종일" maxlength="5" autocomplete="off"></div><button type="button" class="clr" id="c1" tabindex="-1" aria-label="시작 비우기" title="시작 비우기 (Shift+Delete)">${icon('x', 12, 2)}</button></div>
      <div class="row"><span class="lb">종료</span><div class="ig"><input id="i2" class="fi" aria-label="종료일" placeholder="종료일 YYYYMMDD" maxlength="10" autocomplete="off"><span class="wd" id="w2" aria-hidden="true"></span><input id="t2" class="fi tm" aria-label="종료 시각" placeholder="종일" maxlength="5" autocomplete="off"></div><button type="button" class="clr" id="c2" tabindex="-1" aria-label="종료 비우기" title="종료 비우기 (Shift+Delete)">${icon('x', 12, 2)}</button></div>` + `      <div class="pop" id="pop" role="dialog" aria-label="날짜 고르기">
          <div id="cp"><div class="ph2"><button type="button" class="pn" id="pp" tabindex="-1" aria-label="이전 달">` + icon('left', 16, 2) + `</button><b id="pt"></b><button type="button" class="pn" id="pn" tabindex="-1" aria-label="다음 달">` + icon('right', 16, 2) + `</button></div>
          <div class="pw"><div>일</div><div>월</div><div>화</div><div>수</div><div>목</div><div>금</div><div>토</div></div>
          <div class="pd" id="pd"></div></div>
          <div class="tp" id="tp"><div class="tc" id="th" role="listbox" aria-label="시"></div><div class="tc" id="tm" role="listbox" aria-label="분"></div></div>
          <div class="pf"><span id="pi">시작일을 고르세요</span><span class="sp"></span><button class="tx" id="pc">취소</button><button class="tx pri" id="po">확인</button></div>
      </div>
      <div class="hint" id="hint"></div>` + '</div>' + `    </div>`;
      this._labels();
      const SINGLE = () => host.hasAttribute('single'), NOTIME = () => host.hasAttribute('notime') && host.getAttribute('notime') !== '0';
      const MONTH = () => host.hasAttribute('month'), TONLY = () => host.hasAttribute('timeonly'), STEP = () => { const n = parseInt(host.getAttribute('step'), 10); return n >= 1 && n <= 60 ? n : 5; };   /* 달 꼴 · 시각만 꼴 · 시각 분 단위(기본 5) */
      const LIM = (a) => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(host.getAttribute(a) || ''); return m ? +m[1] * 10000 + +m[2] * 100 + (m[3] ? +m[3] : (a === 'max' ? 31 : 1)) : null; }, inLim = (o) => { const k = o.y * 10000 + o.m * 100 + o.d, lo = LIM('min'), hi = LIM('max'); return !(lo != null && (MONTH() ? k - o.d + 31 : k) < lo) && !(hi != null && k > hi); };   /* min · max 밖의 날(달)은 못 고름 */
      const i1 = SR.getElementById('i1'), i2 = SR.getElementById('i2'), t1 = SR.getElementById('t1'), t2 = SR.getElementById('t2');
      const TODAY = (function () { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; })();
      const st = { s: null, e: null, ts: null, te: null, mode: 'd', tf: 't1', vy: TODAY.y, vm: TODAY.m, py: TODAY.y, pm: TODAY.m, open: false, pick: 's', view: 'm', wk: new Date(), tpart: 'h' };
      let loading = false;
      const IDS = ['i1', 't1', 'i2', 't2'];
      const iso = (o) => (o ? o.y + '-' + ('0' + o.m).slice(-2) + '-' + ('0' + o.d).slice(-2) : '');
      const fromIso = (t) => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(t || ''); return m && (m[3] || MONTH()) ? { y: +m[1], m: +m[2], d: MONTH() ? 1 : +m[3] } : null; };
      const emit = () => { if (loading) return; host.dispatchEvent(new CustomEvent('range-change', { detail: { value: host._cur() }, bubbles: true, composed: true })); host.dispatchEvent(new CustomEvent('doc-change', { detail: { value: host._cur() }, bubbles: true, composed: true })); };
      host._cur = () => ({ s: TONLY() ? '' : MONTH() ? iso(st.s).slice(0, 7) : iso(st.s), ts: st.ts || '', e: SINGLE() ? '' : iso(st.e), te: SINGLE() ? '' : (st.te || '') });
      host._apply = (v) => { loading = true; st.s = fromIso(v.s); st.e = fromIso(v.e); st.ts = v.ts || null; st.te = v.te || null; const x = st.s || st.e; if (x) { st.py = x.y; st.pm = x.m; } renderField(); if (st.open) renderPop(); loading = false; };
      const done = (k, p) => { if (loading) return; host.dispatchEvent(new CustomEvent('range-done', { detail: { value: host._cur(), kind: k, part: p || '' }, bubbles: true, composed: true })); };
      const place = () => { const p = SR.getElementById('pop'); p.classList.remove('up'); p.style.marginLeft = ''; { let lim = innerWidth, a = host.parentElement; while (a) { const c = getComputedStyle(a); if (c.overflowX !== 'visible') { lim = Math.min(lim, a.getBoundingClientRect().right); } a = a.parentElement; } const r0 = p.getBoundingClientRect(); if (r0.right > lim - 8) p.style.marginLeft = (lim - 8 - r0.right) + 'px'; } const r = p.getBoundingClientRect(), h = host.getBoundingClientRect(); let lb = innerHeight, lt = 0; { let a = host.parentElement; while (a) { const c = getComputedStyle(a); if (c.overflowY !== 'visible') { const q = a.getBoundingClientRect(); lb = Math.min(lb, q.bottom); lt = Math.max(lt, q.top); } a = a.parentElement; } } if (r.bottom > lb - 8 && h.top - lt > r.height + 12) p.classList.add('up'); };   /* 아래가 굴림 칸 · 창 밖으로 나가고 위에 자리가 있으면 위로 엶(굴림 칸 안에서도 — 대표 261219 날짜 판 잘림) */
      const ORD = () => TONLY() ? ['t1'] : (NOTIME() ? (SINGLE() ? ['i1'] : ['i1', 'i2']) : (SINGLE() ? ['i1', 't1'] : ['i1', 't1', 'i2', 't2']));
      var W=['일','월','화','수','목','금','토'];
function ymd(o){return o.y+'.'+('0'+o.m).slice(-2)+(MONTH()?'':'.'+('0'+o.d).slice(-2))}
function key(o){return o.y*10000+o.m*100+o.d}
function dt(o){return new Date(o.y,o.m-1,o.d)}
function fromDate(x){return {y:x.getFullYear(),m:x.getMonth()+1,d:x.getDate()}}
function parse(t){var q=(t||'').trim(),m;if(MONTH()){m=/^(\d{4})[.\-/]?(\d{1,2})$/.exec(q);return m&&+m[2]>=1&&+m[2]<=12?{y:+m[1],m:+m[2],d:1}:null}m=/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/.exec(q)||/^(\d{4})(\d{2})(\d{2})$/.exec(q);if(!m)return null;var o={y:+m[1],m:+m[2],d:+m[3]},x=dt(o);return x.getFullYear()===o.y&&x.getMonth()+1===o.m&&x.getDate()===o.d?o:null}
function lab(o){return MONTH()?o.y+'년 '+o.m+'월':ymd(o)+' ('+W[dt(o).getDay()]+')'}
function days(){if(!st.s||!st.e)return 0;var e=st.e;return Math.round((dt(e)-dt(st.s))/864e5)+1}
function fmtT(){return st.ts?(st.te?st.ts+'~'+st.te:st.ts):''}
function fmtR(R){var a=ymd(R[0])+(st.ts?' '+st.ts:''),b=(R[0].y===R[1].y?ymd(R[1]).slice(5):ymd(R[1]))+(st.te?' '+st.te:'');
  if(key(R[0])===key(R[1]))return lab(R[0])+(st.ts?' '+fmtT():'');return a+' → '+b}
function pt(t){var m=/^(\d{1,2}):?(\d{2})$/.exec((t||'').trim());if(!m)return null;var h=+m[1],n=+m[2];if(!(h<24&&n<60))return null;var sp=STEP();n=Math.round(n/sp)*sp;if(n>=60){n=Math.floor(59/sp)*sp}return('0'+h).slice(-2)+':'+('0'+n).slice(-2)}   /* 일정 시각은 5분 단위(대표 261212): 직접 친 분도 가장 가까운 5분으로 */
function rng(){if(!st.s||!st.e)return null;var a=st.s,b=st.e;return key(a)<=key(b)?[a,b]:[b,a]}
function renderField(){
  var R=rng(),ae=SR.activeElement,I=function(id,v){var el=SR.getElementById(id);if(!(ae===el&&(el.dataset.d||el.classList.contains('er')))){el.value=v;el.classList.remove('er')}};   /* 치는 중 · 틀린 글로 붙잡힌 칸의 글은 덮어쓰지 않음 */
  SR.getElementById('c1').parentNode.classList.toggle('hasv',!!(st.s||st.ts));SR.getElementById('c2').parentNode.classList.toggle('hasv',!!(st.e||st.te));
  I('i1',st.s?ymd(st.s):'');SR.getElementById('w1').textContent=st.s&&!MONTH()?'('+W[dt(st.s).getDay()]+')':'';SR.getElementById('w2').textContent=st.e?'('+W[dt(st.e).getDay()]+')':'';I('i2',st.e?ymd(st.e):'');I('t1',st.ts||'');I('t2',st.te||'');
  SR.getElementById('hint').textContent=R?(key(R[0])===key(R[1])?'하루 일정':days()+'일간 · '+lab(R[0])+' ~ '+lab(R[1]))+(st.ts?' · '+fmtT():' · 종일'):(st.s?'시작일만 · '+lab(st.s)+(st.ts?' '+st.ts:''):(st.e?'종료일만 · '+lab(st.e)+(st.te?' '+st.te:''):''));
}
function renderPop(){
  if(MONTH()){var sm=st.s,hm='';SR.getElementById('pt').textContent=st.py+'년';
    for(var q=1;q<=12;q++){var cm=[],om={y:st.py,m:q,d:1};if(st.py===TODAY.y&&q===TODAY.m)cm.push('t');if(sm&&sm.y===st.py&&sm.m===q)cm.push('ed');var off=!inLim(om);if(off)cm.push('dis');hm+='<button type="button" class="'+cm.join(' ')+'"'+(off?' disabled':'')+' data-k="'+st.py+'-'+q+'-1"><span>'+q+'월</span></button>'}
    SR.getElementById('pd').className='pd mg';SR.getElementById('pd').innerHTML=hm;SR.getElementById('pi').textContent=sm?'선택됨 · '+lab(sm):'달을 고르세요';renderMode();if(st.open)place();return}   /* 달 꼴: 같은 판에 연도 머리 + 달 12개 */
  SR.getElementById('pd').className='pd';SR.getElementById('pt').textContent=st.py+'년 '+st.pm+'월';
  var first=new Date(st.py,st.pm-1,1),start=new Date(st.py,st.pm-1,1-first.getDay());
  var R=rng(),rs=R?key(R[0]):0,re=R?key(R[1]):0,h='';
  for(var i=0;i<42;i++){
    var d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i),o=fromDate(d),k=key(o),cls=[];
    if(o.m!==st.pm)cls.push('o');if(k===key(TODAY))cls.push('t');
    if(R&&k>=rs&&k<=re){cls.push('rg');if(k===rs)cls.push('rs');if(k===re)cls.push('re');if(k===rs||k===re)cls.push('ed')}
    else if((st.s&&k===key(st.s))||(st.e&&k===key(st.e)))cls.push('ed');
    var dis=!inLim(o);if(dis)cls.push('dis');
    h+='<button type="button" class="'+cls.join(' ')+'"'+(dis?' disabled':'')+' data-k="'+o.y+'-'+o.m+'-'+o.d+'"><span>'+o.d+'</span></button>';
  }
  SR.getElementById('pd').innerHTML=h;
  SR.getElementById('pi').textContent=R?(days()===1?'하루':days()+'일간'):(SINGLE()?(st.s?'선택됨 · '+lab(st.s):'날짜를 고르세요'):(st.s?'시작일만 · Shift+클릭 = 종료일':(st.e?'종료일만 · 클릭 = 시작일':'날짜를 고르세요 · Shift+클릭 = 종료일')));
  renderMode();if(st.open)place();   /* 판을 다 그린 뒤 자리 잡음 — 처음 열 때 빈 판 높이로 재서 아래쪽 칸에서 위로 안 열리던 것 */
}
/* 시간 입력으로 넘어가면 아래 캘린더가 시간 선택 창으로 바뀜 */
function renderMode(){renderMode0();showErr()}
function renderMode0(){
  var t=st.mode==='t';
  SR.getElementById('cp').style.display=t?'none':'';
  SR.getElementById('tp').className='tp'+(t?' on':'');
  ['i1','i2','t1','t2'].forEach(function(id){SR.getElementById(id).classList.toggle('fc',st.open&&((t&&id===st.tf)||(!t&&id===(st.pick==='e'?'i2':'i1'))))});
  if(!t)return;
  var cur=st.tf==='t1'?st.ts:st.te,ch=cur?+cur.slice(0,2):-1,cm=cur?+cur.slice(3):-1,h='',m='',i;
  for(i=0;i<24;i++)h+='<button type="button" data-h="'+i+'" class="'+(i===ch?'on':'')+'" role="option">'+('0'+i).slice(-2)+'시</button>';
  for(i=0;i<60;i+=STEP())m+='<button type="button" data-m="'+i+'" class="'+(i===cm?'on':'')+'" role="option">'+('0'+i).slice(-2)+'분</button>';
  SR.getElementById('th').innerHTML=h;SR.getElementById('tm').innerHTML=m;
  SR.getElementById('th').classList.toggle('act',st.tpart==='h');SR.getElementById('tm').classList.toggle('act',st.tpart==='m');
  var sc=SR.querySelector('#th button.on');if(sc)SR.getElementById('th').scrollTop=sc.offsetTop-80;
  sc=SR.querySelector('#tm button.on');if(sc)SR.getElementById('tm').scrollTop=sc.offsetTop-80;
  SR.getElementById('pi').textContent=TONLY()?'시각을 고르세요':(st.tf==='t1'?'시작':'종료')+' 시각을 고르세요 · 비우면 종일';
}
/* 틀린 글 붙잡기(결정표 B8): 틀린 글이 남은 칸이 있으면 닫지 않고, 판 아래 줄에 오류 글을 보이고, 초점을 그 칸에 둔다. Esc 로만 버린다 */
function bad(){for(var i=0;i<IDS.length;i++){var el=SR.getElementById(IDS[i]);if(el.classList.contains('er'))return el}return null}
function clean(el){delete el.dataset.d;el.classList.remove('er')}   /* 치던 글 · 오류 표시를 걷음(값을 다른 길로 바꿀 때) */
function commit(){var a=SR.activeElement;if(a&&IDS.indexOf(a.id)>=0&&a.dataset.d)a.dispatchEvent(new Event('change'))}   /* 치던 글을 값으로 풀어 봄(틀리면 er) */
function showErr(){var b=bad(),pi=SR.getElementById('pi');pi.classList.toggle('er',!!b);if(b)pi.textContent=st.err||''}
function hold(el){el=el||bad();if(!el||!host.isConnected)return false;setNav(false);if(SR.activeElement!==el)el.focus();else{ensureOpen();renderPop()}
  host.dispatchEvent(new CustomEvent('range-hold',{detail:{text:st.err||'',part:el.id.charAt(0)==='t'?'t':'d',value:host._cur()},bubbles:true,composed:true}));return true}
function nowT(){var n=new Date(),h=n.getHours(),sp=STEP(),m=Math.round(n.getMinutes()/sp)*sp;if(m>=60){m=0;h=(h+1)%24}return('0'+h).slice(-2)+':'+('0'+m).slice(-2)}
/* 종일(시각 없음)이고 한쪽 날짜만 있으면 같은 날짜를 다른 쪽에도 넣음 */
function fillAllDay(){if(SINGLE()||st.ts||st.te)return;if(st.s&&!st.e)st.e={y:st.s.y,m:st.s.m,d:st.s.d};else if(st.e&&!st.s)st.s={y:st.e.y,m:st.e.m,d:st.e.d}}
function setTime(which,v){if(which==='t1')st.ts=v;else st.te=v;
  /* 날짜가 비어 있는데 시각만 고르면 날짜를 채움: 시작=오늘, 종료=시작일(없으면 오늘) */
  if(!v)fillAllDay();
  if(v&&!TONLY()){var td=fromDate(new Date());if(which==='t1'&&!st.s){st.s=td;st.py=td.y;st.pm=td.m;goBody(td)}else if(which==='t2'&&!st.e){st.e=st.s||td;st.py=st.e.y;st.pm=st.e.m;goBody(st.e)}}}
function all(){renderField();if(st.open)renderPop();emit()}
function setOpen(v){if(v&&!st.open)st.o0={s:st.s,e:st.e,ts:st.ts,te:st.te};st.open=v;st.mode=v&&TONLY()?'t':'d';SR.getElementById('pop').className='pop'+(v?' on':'');if(v)place();if(v){var b=st.s||TODAY;st.py=b.y;st.pm=b.m;st.pick='s';renderPop()}renderField()}
function goBody(o){}

['i1','i2','t1','t2'].forEach(function(id){var el=SR.getElementById(id);el.addEventListener('input',function(){this.dataset.d=1;if(this.classList.contains('er')){this.classList.remove('er');if(st.open)renderPop()}});el.addEventListener('change',function(){delete this.dataset.d});el.addEventListener('blur',function(){delete this.dataset.d})});
/* 달 꼴: 숫자만 쳐도 점이 붙음(202612 → 2026.12) — 달 부품(hada-month)의 입력 규칙을 옮김 */
i1.addEventListener('input',function(){if(!MONTH())return;var d=this.value.replace(/\D/g,'').slice(0,6),out=d.length>4?d.slice(0,4)+'.'+d.slice(4):d;if(d.length===5&&+d[4]>1)out=d.slice(0,4)+'.0'+d[4];if(d.length===6&&(+d.slice(4)<1||+d.slice(4)>12))out=out.slice(0,6);this.value=out});
/* 입력 칸 넷(시작일 · 시작 시각 · 종료일 · 종료 시각) 중 어디든 들어가면 팝오버가 열리고, 들어간 칸이 곧 지금 고르는 칸 */
function ensureOpen(){if(!st.open){st.o0={s:st.s,e:st.e,ts:st.ts,te:st.te};st.open=true;var b=st.s||TODAY;st.py=b.y;st.pm=b.m;SR.getElementById('pop').className='pop on';place()}}
SR.getElementById('pd').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b||b.disabled)return;var p=b.getAttribute('data-k').split('-'),o={y:+p[0],m:+p[1],d:+p[2]};
  if(MONTH()){st.s=o;st.py=o.y;st.pm=o.m;delete i1.dataset.d;i1.classList.remove('er');all();if(SR.activeElement!==i1)i1.focus();setOpen(false);done('pick','d');setNav(true,'i1');return}   /* 달 = 누르면 고름 + 판 닫힘(선택 모드로) */
  /* 그냥 클릭 = 시작일(수정), Shift+클릭(또는 종료일 칸에 커서가 있을 때) = 종료일. 한쪽만 있어도 됨 */
  var asEnd=e.shiftKey||st.pick==='e';
  if(!asEnd){st.s=o;if(st.e&&key(st.e)<key(o))st.e=null;st.last='s'}
  else{st.last='e';if(st.s&&key(o)<key(st.s)){st.e=st.s;st.s=o}else st.e=o;
    if(st.ts&&!st.te)st.te=st.ts}
  if(o.m!==st.pm){st.py=o.y;st.pm=o.m}
  clean(i1);clean(i2);fillAllDay();goBody(st.s||st.e);all();
  if(SINGLE()&&NOTIME()){delete i1.dataset.d;i1.classList.remove('er');if(SR.activeElement!==i1)i1.focus();setOpen(false);done('pick','d');setNav(true,'i1')}   /* 날짜 하나 꼴 = 누르면 고름 + 판 닫힘(달 꼴과 같게 — 날짜는 고르는 즉시 저장) */
});
function typed(id,which){SR.getElementById(id).addEventListener('change',function(){var t=this.value.trim();
  if(!t){if(which==='s')st.s=null;else st.e=null;this.classList.remove('er');all();return}
  var o=parse(t);if(!o||!inLim(o)){this.classList.add('er');st.err=fieldErr(MONTH()?'month':'date','d',t,!!o);return}this.classList.remove('er');
  if(which==='s'){st.s=o;if(st.e&&key(st.e)<key(o))st.e=null}else{if(st.s&&key(o)<key(st.s)){st.e=st.s;st.s=o}else st.e=o}
  fillAllDay();var x=st.s||st.e;if(x){goBody(x);st.py=x.y;st.pm=x.m}all()})}
typed('i1','s');typed('i2','e');
/* 시각 칸: 눌러(포커스) 들어가면 아래가 시간 선택 창으로, 날짜 칸으로 돌아가면 다시 캘린더 */
['t1','t2'].forEach(function(id){var el=SR.getElementById(id);
  el.addEventListener('focus',function(){ensureOpen();st.mode='t';st.tf=id;st.tpart='h';renderPop();var me=this;setTimeout(function(){if(SR.activeElement===me&&me.value.length===5)me.setSelectionRange(0,2)},0)});
  el.addEventListener('input',function(e){var v=this.value;
    if(e&&e.inputType==='insertText'&&/^\d{2}$/.test(v)&&+v<24){this.value=v+':';st.tpart='m';renderPop()}})   /* 시 두 자리를 치면 분으로 */;
  el.addEventListener('change',function(){var t=this.value.trim();if(!t){setTime(id,null);all();return}var v=pt(t);if(!v){this.classList.add('er');st.err=fieldErr('time','t',t);return}this.classList.remove('er');setTime(id,v);all()});
  el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();
      if(!this.value.trim()){var v=nowT();setTime(id,v);this.value=v;delete this.dataset.d;all()}   /* 빈 칸 Enter = 지금 시각 */
      else if(st.tpart==='h'){this.dispatchEvent(new Event('change'));if(this.classList.contains('er')){hold(this);return}st.tpart='m';renderPop();selPart(this)}   /* 시 → 분 */
      else{this.dispatchEvent(new Event('change'));if(this.classList.contains('er')){hold(this);return}done('enter','t');st.tpart='h';setOpen(false);setNav(true,id);npart='m';showPart(this);var me2=this;setTimeout(function(){if(nav&&SR.activeElement===me2)showPart(me2)},0)}}   /* 분에서 Enter = 입력 완료(저장) → 선택 모드. 선택 모드에서 Enter = 다시 입력 */})});
['i1','i2'].forEach(function(id){SR.getElementById(id).addEventListener('focus',function(){ensureOpen();st.mode='d';st.pick=id==='i2'?'e':'s';renderPop()})});
/* 날짜 칸 Enter: 비었으면 채움(시작일=오늘 · 종료일=시작일). 채워져 있으면 — 틀린 글이면 붙잡고, 날짜 + 시각 꼴이면 시각 칸으로 넘어가고(저장은 시각 칸 Enter), 그 밖에는 입력 완료 */
['i1','i2'].forEach(function(id){SR.getElementById(id).addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();
    if(id==='i1'&&!st.s&&!this.value.trim()){if(!inLim({y:TODAY.y,m:TODAY.m,d:MONTH()?1:TODAY.d}))return;st.s={y:TODAY.y,m:TODAY.m,d:MONTH()?1:TODAY.d};if(st.e&&key(st.e)<key(TODAY))st.e=null;fillAllDay();st.last='s';st.py=TODAY.y;st.pm=TODAY.m;goBody(TODAY);delete this.dataset.d;all()}
    else if(id==='i2'&&!st.e&&!this.value.trim()){var b0=st.s||TODAY;st.e={y:b0.y,m:b0.m,d:b0.d};st.last='e';goBody(st.e);delete this.dataset.d;all()}
    else{this.dispatchEvent(new Event('change'));if(this.classList.contains('er')){hold(this);return}
      if(SINGLE()&&!NOTIME()&&!TONLY()){t1.focus();return}   /* 날짜 + 시각: 날짜 칸 Enter = 시각 칸으로(아직 저장 아님) */
      done('enter','d');setOpen(false);setNav(true,id)}}})});   /* 날짜에서 Enter = 입력 완료 → 선택 모드 */
/* 방향키: 날짜 칸 ←→ 하루 · ↑↓ 한 주 / 시각 칸 처음엔 시(↑↓ 조정) · ←→ 시↔분 · 분은 ↑↓ 5분씩 */
function moveDate(id,n){var cur=id==='i1'?st.s:st.e;if(!cur)return;var o=MONTH()?fromDate(new Date(cur.y,cur.m-1+(Math.abs(n)===7?n/7*3:n),1)):fromDate(new Date(cur.y,cur.m-1,cur.d+n));if(!inLim(o))return;   /* 달 꼴: ←→ 한 달 · ↑↓ 석 달(판의 한 줄) */
  if(!st.ts&&!st.te&&st.s&&st.e&&key(st.s)===key(st.e)){st.s=o;st.e=fromDate(new Date(o.y,o.m-1,o.d));st.py=o.y;st.pm=o.m;goBody(o);clean(SR.getElementById(id));all();return}   /* 하루짜리 종일은 같이 움직임 */
  if(id==='i1'){st.s=o;if(st.e&&key(st.e)<key(o))st.e=null}else{if(st.s&&key(o)<key(st.s))o={y:st.s.y,m:st.s.m,d:st.s.d};st.e=o}
  st.py=o.y;st.pm=o.m;goBody(o);clean(SR.getElementById(id));all()}
function selPart(el){if(el.value.length===5)el.setSelectionRange(st.tpart==='h'?0:3,st.tpart==='h'?2:5)}
function arrowTime(id,k){var el=SR.getElementById(id),cur=id==='t1'?st.ts:st.te,v;
  if(!cur){v=nowT();st.tpart='h'}
  else{var sp=STEP(),h=+cur.slice(0,2),m=Math.round(+cur.slice(3)/sp)*sp;if(m>=60)m=Math.floor(59/sp)*sp;
    if(k==='ArrowLeft')st.tpart='h';else if(k==='ArrowRight')st.tpart='m';
    else{var d=k==='ArrowDown'?1:-1;if(st.tpart==='h')h=(h+d+24)%24;else{m=m+sp*d;if(m>=60)m=0;else if(m<0)m=Math.floor(59/sp)*sp}}
    v=('0'+h).slice(-2)+':'+('0'+m).slice(-2)}
  setTime(id,v);el.value=v;delete el.dataset.d;el.classList.remove('er');all();selPart(el)}
/* Shift+↑↓(시각 칸): 기준 시각(시작) 고정, 반대쪽 끝만 이동. 같은 날이면 앞서는 순간 시작/종료가 바뀜. 시=1시간 · 분=5분 */
function tmin(v){return +v.slice(0,2)*60+ +v.slice(3)}
function tstr(n){return('0'+Math.floor(n/60)).slice(-2)+':'+('0'+n%60).slice(-2)}
function shiftTime(k){var d=(k==='ArrowDown'?1:-1)*(st.tpart==='h'?60:STEP());
  if(!st.ts)st.ts=nowT();
  var lo=st.tAnc!=null&&st.tMv!=null?Math.min(st.tAnc,st.tMv):null,hi=lo==null?null:Math.max(st.tAnc,st.tMv);
  if(!(lo===tmin(st.ts)&&hi===tmin(st.te||st.ts))){st.tAnc=tmin(st.ts);st.tMv=tmin(st.te||st.ts)}
  var sameDay=!st.e||(st.s&&key(st.s)===key(st.e));
  st.tMv=Math.max(0,Math.min(24*60-STEP(),st.tMv+d));
  if(!st.e&&st.s)st.e=st.s;
  if(sameDay){st.ts=tstr(Math.min(st.tAnc,st.tMv));st.te=tstr(Math.max(st.tAnc,st.tMv))}
  else{st.ts=tstr(st.tAnc);st.te=tstr(st.tMv)}
  t1.value=st.ts;t2.value=st.te;delete t1.dataset.d;delete t2.dataset.d;all();if(SR.activeElement.id!=='t2')t2.focus();setTimeout(function(){st.tf='t2';st.mode='t';renderPop();selPart(t2)},0)}
/* Delete = 채워진 칸 비우기, Esc = 입력창에서 빠져나오기 */
['i1','i2','t1','t2'].forEach(function(id){var el=SR.getElementById(id);el.addEventListener('keydown',function(e){
  if(e.key==='Delete'&&this.value){e.preventDefault();this.value='';delete this.dataset.d;this.dispatchEvent(new Event('change'))}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();this.blur();setOpen(false)}
  /* Tab = 같은 묶음 안에서만 오감(시작일 ⇄ 시작 시각 · 종료일 ⇄ 종료 시각). 시작 → 종료는 Tab 또는 Shift+방향키(기간 추가) */
  /* Tab = 일반 입력창처럼 시작일 → 시작 시각 → 종료일 → 종료 시각 → 다음 항목. 맨 끝/맨 앞을 벗어나면 보드가 닫힘 */
  else if(e.key==='Tab'){this.dispatchEvent(new Event('change'));if(this.classList.contains('er')){e.preventDefault();hold(this);return}if((id===ORD()[ORD().length-1]&&!e.shiftKey)||(id==='i1'&&e.shiftKey))setOpen(false)}
  else if(MONTH()&&id==='i1'&&(e.key==='PageUp'||e.key==='PageDown')){e.preventDefault();if(!st.s){var b9={y:TODAY.y,m:TODAY.m,d:1};if(!inLim(b9))return;st.s=b9;st.py=b9.y;st.pm=b9.m;delete this.dataset.d;all();return}this.dispatchEvent(new Event('change'));moveDate(id,e.key==='PageUp'?-12:12)}   /* 달 꼴: PgUp · PgDn = 한 해 앞뒤 */
  else if(MONTH()&&id==='i1'&&(e.key==='t'||e.key==='T')&&!this.value&&!this.readOnly){e.preventDefault();var b8={y:TODAY.y,m:TODAY.m,d:1};if(!inLim(b8))return;st.s=b8;st.py=b8.y;st.pm=b8.m;delete this.dataset.d;all()}   /* 달 꼴: 빈 칸에서 T = 이번 달 */
  else if(e.key.indexOf('Arrow')===0){
    if(e.shiftKey&&!SINGLE()&&(id==='i1'||id==='i2')){e.preventDefault();var S=st.s;if(!S)return;
      var dd2={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
      /* 기준일(anc)은 고정, 움직이는 끝(mv)만 이동 — 앞서면 시작/종료가 서로 바뀌되 기준일은 그대로 */
      var lo=st.anc&&st.mv?(key(st.anc)<key(st.mv)?st.anc:st.mv):null,hi=st.anc&&st.mv?(key(st.anc)<key(st.mv)?st.mv:st.anc):null;
      if(!(lo&&key(lo)===key(st.s)&&key(hi)===key(st.e||st.s))){st.anc=S;st.mv=st.e||S}
      var o=fromDate(new Date(st.mv.y,st.mv.m-1,st.mv.d+dd2));st.mv=o;
      if(key(o)<key(st.anc)){st.s=o;st.e=st.anc}else{st.s=st.anc;st.e=o}
      if(st.ts&&!st.te)st.te=st.ts;
      st.py=o.y;st.pm=o.m;goBody(o);clean(i1);clean(i2);all();if(SR.activeElement.id!=='i2')i2.focus()}
    else if(id==='i1'||id==='i2'){if(!this.value.trim()){e.preventDefault();var b=(id==='i2'&&st.s)?st.s:fromDate(new Date());if(MONTH())b.d=1;if(!inLim(b))return;if(id==='i1')st.s=b;else st.e=b;fillAllDay();st.py=b.y;st.pm=b.m;goBody(b);all();return}var dd={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];e.preventDefault();this.dispatchEvent(new Event('change'));moveDate(id,dd)}
    else if(e.shiftKey&&!SINGLE()&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();shiftTime(e.key)}
    else{e.preventDefault();arrowTime(id,e.key)}}})});
function pickT(part,val){st.tpart=part;var f=st.tf,cur=(f==='t1'?st.ts:st.te)||'09:00',h=cur.slice(0,2),m=cur.slice(3);
  if(part==='h')h=('0'+val).slice(-2);else m=('0'+val).slice(-2);
  var v=h+':'+m;setTime(f,v);SR.getElementById(f).value=v;SR.getElementById(f).classList.remove('er');
  delete SR.getElementById(f).dataset.d;all();   /* 판에서 시 · 분을 누른 것도 값 바뀜으로 알림(예전 renderBody 없는 이름을 불러 멈추던 것) */
  if(part==='m'&&f==='t1'&&!SINGLE()){SR.getElementById('i2').focus();return}
  selPart(SR.getElementById(f))}
SR.getElementById('tp').addEventListener('mousedown',function(e){e.preventDefault()});
SR.getElementById('tp').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.h!=null)pickT('h',+b.dataset.h);else if(b.dataset.m!=null)pickT('m',+b.dataset.m)});
/* 날짜를 고른 뒤 Tab = 시각으로 (Shift+Tab = 종료일 칸으로) */
SR.addEventListener('keydown',function(e){if(e.key!=='Tab'||!st.open||st.mode!=='d')return;var a=SR.activeElement;if(a&&a.tagName==='INPUT')return;
  if(!a||a===document.body||(a.closest&&a.closest('#pd'))||a.id==='fd'){e.preventDefault();var L=st.last||'s';SR.getElementById(e.shiftKey?(L==='s'?'i1':'i2'):(L==='s'?'t1':'t2')).focus()}});
SR.getElementById('pp').onclick=function(){if(MONTH())st.py--;else{st.pm--;if(st.pm<1){st.pm=12;st.py--}}renderPop()};
SR.getElementById('pn').onclick=function(){if(MONTH())st.py++;else{st.pm++;if(st.pm>12){st.pm=1;st.py++}}renderPop()};
SR.getElementById('pd').addEventListener('mousedown',function(e){e.preventDefault()});
SR.querySelector('.ph2').addEventListener('mousedown',function(e){e.preventDefault()});   /* 판 머리 ‹ › 도 같음 — 초점이 단추로 가면 Enter · Space 가 달 넘기기로 먹음. Enter 는 늘 '다 넣었으면 저장'(단추는 Tab 으로도 안 감) */   /* 판(날 · 달)을 눌러도 입력 칸 포커스 유지 — 날을 누르는 순간 포커스가 빠져 '밖으로 나감'으로 닫히던 것(날짜 + 시각 · 기간은 다 넣을 때까지 판이 남음) */
SR.getElementById('pc').onclick=function(){IDS.forEach(function(x){clean(SR.getElementById(x))});var o=st.o0||{};st.s=o.s||null;st.e=o.e||null;st.ts=o.ts||null;st.te=o.te||null;st.mode='d';st.pick='s';all();var a=SR.activeElement;if(a&&a.blur)a.blur();setOpen(false);done('cancel')};   /* [취소](대표 261219 — 예전 [초기화]): 판을 열 때 값으로 돌리고 닫음. 비우기는 줄 끝 ✕ */
SR.getElementById('po').onclick=function(){commit();if(hold())return;setOpen(false)};
/* 입력 모드 / 선택 모드. 클릭·Tab = 입력 모드(보조 보드 열림) · Esc = 선택 모드(보드 닫힘, 칸만 선택) · ↑↓ 시작↔종료 · ←→ 날짜↔시각 · Enter = 다시 입력 · 선택 모드에서 Esc = 완전히 나감 */
var nav=false;
function setNav(v,id){nav=v;IDS.forEach(function(x){var el=SR.getElementById(x);el.readOnly=v;el.classList.toggle('sel',v&&x===id);0})}
function clearRow(r){if(r===1){st.s=null;st.ts=null}else{st.e=null;st.te=null}IDS.forEach(function(x){clean(SR.getElementById(x))});all()}
function flipOne(id){if(SINGLE())return false;var S=st.s,E=st.e;if(S&&E)return false;var to;
  if(S){st.e=S;st.s=null;if(st.ts){st.te=st.ts;st.ts=null}to=id==='t1'?'t2':'i2'}
  else if(E){st.s=E;st.e=null;if(st.te){st.ts=st.te;st.te=null}to=id==='t2'?'t1':'i1'}else return false;
  all();if(nav)hopTo(to);else SR.getElementById(to).focus();return true}
SR.getElementById('c1').addEventListener('mousedown',function(e){e.preventDefault();clearRow(1)});
SR.getElementById('c2').addEventListener('mousedown',function(e){e.preventDefault();clearRow(2)});
var npart='h';   /* 선택 모드에서 시각 칸의 시('h') / 분('m') 위치 */
function showPart(el){if(el&&el.id.charAt(0)==='t'&&el.value.length===5){st.tpart=npart;el.setSelectionRange(npart==='h'?0:3,npart==='h'?2:5)}}
function hopTo(id,part){if(!SR.getElementById(id).offsetParent)return;npart=part||'h';setNav(false);var el=SR.getElementById(id);el.focus();setOpen(false);setNav(true,id);showPart(el);setTimeout(function(){if(nav&&SR.activeElement===el)showPart(el)},0)}
SR.addEventListener('keydown',function(e){var a=SR.activeElement,id=a&&a.id;if(IDS.indexOf(id)<0)return;
  if(e.key==='Enter'&&e.shiftKey){e.preventDefault();e.stopImmediatePropagation();a.dispatchEvent(new Event('change'));delete a.dataset.d;flipOne(id);return}   /* Shift+Enter: 시작만 있으면 종료로, 종료만 있으면 시작으로 */
  if(e.key==='Delete'&&e.shiftKey){e.preventDefault();e.stopImmediatePropagation();delete a.dataset.d;clearRow(id==='i1'||id==='t1'?1:2);return}   /* Shift+Delete: 그 줄(날짜+시각) 비우기 */
  if(!nav){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();var tp=st.tpart;a.dispatchEvent(new Event('change'));if(a.classList.contains('er')){clean(a);renderField()}   /* 틀린 글은 버림 — 값은 그대로 */
    setOpen(false);setNav(true,id);npart=tp==='m'?'m':'h';showPart(a);setTimeout(function(){if(nav&&SR.activeElement===a)showPart(a)},0)}return}
  var T={ArrowDown:{i1:'i2',t1:'t2'},ArrowUp:{i2:'i1',t2:'t1'},ArrowRight:{i1:'t1',i2:'t2'},ArrowLeft:{t1:'i1',t2:'i2'},Tab:null};
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();setNav(false);a.blur();setOpen(false);done('cancel')}   /* 선택 모드 Esc = 나감('한번 선택, 두번 닫기') — 그 뒤(값 되돌리기 · 창 닫기)는 자리가 range-done cancel 을 받아 한다 */
  else if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();var pp=npart;setNav(false);a.blur();a.focus();if(id.charAt(0)==='t')setTimeout(function(){if(SR.activeElement!==a)return;st.tpart=pp;renderPop();selPart(a)},0)}   /* 다시 입력: 시각이면 보던 시/분 그대로 */
  else if(/^[0-9]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){setNav(false);a.blur();a.focus();a.select()}   /* 선택 모드에서 숫자 = 바로 입력 모드로 바꿔 그 칸을 덮어씀(keydown을 막지 않아 숫자가 그대로 들어감) */
  else if(e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();a.value='';delete a.dataset.d;a.dispatchEvent(new Event('change'))}   /* 선택 모드 Backspace: 그 칸 비우기 */
  else if(e.key==='Tab'){var ord=ORD(),k=ord.indexOf(id)+(e.shiftKey?-1:1);
    if(k<0||k>=ord.length){setNav(false)}else{e.preventDefault();e.stopImmediatePropagation();hopTo(ord[k],'h')}}
  else if(e.key==='ArrowRight'&&id.charAt(0)==='t'){e.preventDefault();e.stopImmediatePropagation();if(npart==='h'&&a.value.length===5){npart='m';showPart(a)}}   /* 시각: 시 → 분 */
  else if(e.key==='ArrowLeft'&&id.charAt(0)==='t'&&npart==='m'){e.preventDefault();e.stopImmediatePropagation();npart='h';showPart(a)}   /* 분 → 시 → 날짜 */
  else if(T[e.key]){e.preventDefault();e.stopImmediatePropagation();var to=T[e.key][id];if(to)hopTo(to,(e.key==='ArrowUp'||e.key==='ArrowDown')?npart:(e.key==='ArrowLeft'&&to.charAt(0)==='t'?'m':'h'))}
},true);
IDS.forEach(function(id){SR.getElementById(id).addEventListener('blur',function(){this.scrollLeft=0})});
IDS.forEach(function(id){SR.getElementById(id).addEventListener('mousedown',function(){if(nav)setNav(false)})});
document.addEventListener('mousedown',function(e){if(!host.isConnected||e.composedPath().indexOf(host)>=0)return;commit();if(bad()){e.preventDefault();hold();return}if(st.open)setOpen(false);setNav(false)});   /* 부품 밖을 누르면 닫힘 — 틀린 글이면 닫지 않고 붙잡음(초점이 안 나가게 그 누름의 기본 동작을 막음) */
SR.addEventListener('keydown',function(e){if(e.key==='Escape'&&st.open)setOpen(false)});
      host._st = st;
      host._nav = () => nav;   /* 선택 모드인가(화면의 공통 키보드가 Esc를 가를 때 읽음) */
      host.addEventListener('keydown', (e) => { e.stopPropagation(); });   /* 입력 중인 키는 바깥(표 키 처리 등)으로 안 나감 */
      host.addEventListener('focusout', () => { setTimeout(() => { if (!SR.activeElement && !host.matches(':focus-within')) { if (hold()) return; done('blur'); } }, 0); });   /* 초점이 밖으로 나감 — 틀린 글이 남았으면 다시 붙잡음 */
      if (host.hasAttribute('autofocus') && host.getAttribute('autofocus') !== '0') setTimeout(() => { const f = SR.getElementById(ORD()[0]); if (f && f.offsetParent) { f.focus(); f.select(); } }, 0);
      if (host.hasAttribute('readonly')) IDS.forEach((id) => { SR.getElementById(id).readOnly = true; });
      renderField();
    }
  }
  customElements.define('hada-range', HadaRange);
})();
