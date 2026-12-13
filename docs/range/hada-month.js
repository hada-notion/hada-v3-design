/* <hada-month> — 월 선택기(공용, 날짜 입력창 hada-range의 짝). 청구 달 · 안내 달 · 통신문 달처럼 "달만" 고르는 칸.
 *   속성: autofocus(켜지면 입력칸에 커서 + 보드 열림) · boxed(칸 틀 안에 꼭 맞춤) · readonly · placeholder
 *   값: "YYYY-MM"(빈 값 = ""). el.value 로 읽고 쓴다.
 *   이벤트: month-change(detail.value, 값이 바뀔 때) · month-done(detail.kind = enter | cancel | blur, detail.value)
 *   입력: 숫자만 쳐도 점 자동(202612 → 2026.12). 5자리째 월 1~12 밖이면 받지 않음.
 *   키: Enter 완료 · Esc 취소 · ↑ ↓ 한 달 앞뒤 · PgUp PgDn 한 해 앞뒤 · T 이번 달 · Delete(빈 칸에서 Backspace) 비움
 *   보드: 머리 = 연도 + ‹ ›, 12개 달 3열, 아래 [이번 달] [초기화]. 화면 아래가 모자라면 위로 뒤집힘, 옆으로 잘리면 안쪽으로 밀어 넣음. */
(function () {
  if (customElements.get('hada-month')) return;
  var CSS = ':host{display:inline-block;position:relative;font:14px/1.4 Pretendard,"Noto Sans KR",system-ui,sans-serif;color:#1F1E1B;width:100%}' +
    '*{box-sizing:border-box}' +
    '.f{display:flex;align-items:center;height:36px;padding:0 10px;border:1px solid #D3D1CA;border-radius:8px;background:#fff;gap:6px}' +
    ':host([boxed]) .f{height:100%;min-height:28px;border:0;border-radius:0;padding:0 6px;background:transparent}' +
    '.f:focus-within{border-color:var(--강조-진함, #2349A3);box-shadow:0 0 0 3px rgba(35,73,163,.16)}' +
    ':host([boxed]) .f:focus-within{box-shadow:none;border:0}' +
    'input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:inherit;padding:0}input::placeholder{color:#A3A099}' +
    '.ic{color:#6B6962;font-size:13px;line-height:1;user-select:none}' +
    '.pop{display:none;position:absolute;left:0;top:calc(100% + 4px);z-index:100;width:232px;padding:10px;background:#fff;border-radius:10px;box-shadow:0 8px 24px rgba(31,30,27,.16),0 0 0 1px #E3E1DC}' +
    '.pop.o{display:block}' +
    '.h{display:flex;align-items:center;margin-bottom:8px}.h b{flex:1;text-align:center;font-size:14px}' +
    '.nb{width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:#6B6962;cursor:pointer;font-size:16px}.nb:hover{background:#F1F4FB}' +
    '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}' +
    '.m{height:34px;border:0;border-radius:6px;background:transparent;font:inherit;color:#1F1E1B;cursor:pointer}.m:hover{background:#F1F4FB}' +
    '.m.t{background:var(--강조-연한바탕, #E8EDF8);color:var(--강조-진함, #2349A3);font-weight:700}.m.s{background:var(--강조-진함, #2349A3);color:#fff;font-weight:700}' +
    '.ft{display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid #EFEEEB}' +
    '.tb{border:0;background:transparent;color:var(--강조-진함, #2349A3);font:inherit;font-size:13px;cursor:pointer;padding:2px 4px;border-radius:4px}.tb:hover{background:#F1F4FB}';
  var NOW = new Date(), CY = NOW.getFullYear(), CM = NOW.getMonth() + 1;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parse(v) { var m = /^(\d{4})-(\d{2})$/.exec(v || ''); if (!m) return null; var mo = +m[2]; return mo >= 1 && mo <= 12 ? { y: +m[1], m: mo } : null; }
  class HadaMonth extends HTMLElement {
    static get observedAttributes() { return ['value']; }
    constructor() { super(); this._v = ''; this._open = false; this._view = CY; }
    get value() { return this._v; }
    set value(v) { v = parse(v) ? v : ''; this._v = v; var p = parse(v); if (p) this._view = p.y; if (this._in) this._sync(); }
    attributeChangedCallback(n, o, v) { if (n === 'value' && v !== this._v) this.value = v; }
    connectedCallback() {
      if (this._built) return; this._built = true;
      var SR = this.attachShadow({ mode: 'open' }), self = this;
      SR.innerHTML = '<style>' + CSS + '</style><div class="f"><input type="text" inputmode="numeric" maxlength="7" autocomplete="off"><span class="ic">▾</span></div><div class="pop" role="dialog" aria-label="달 고르기"><div class="h"><button class="nb" data-a="py" aria-label="이전 해">‹</button><b></b><button class="nb" data-a="ny" aria-label="다음 해">›</button></div><div class="g"></div><div class="ft"><button class="tb" data-a="now">이번 달</button><button class="tb" data-a="clr">초기화</button></div></div>';
      this._SR = SR; this._in = SR.querySelector('input'); this._pop = SR.querySelector('.pop');
      if (this.hasAttribute('placeholder')) this._in.placeholder = this.getAttribute('placeholder'); else this._in.placeholder = '예: 2026.12';
      if (this.hasAttribute('readonly')) this._in.readOnly = true;
      if (this.hasAttribute('value')) { var iv = this.getAttribute('value'); if (parse(iv)) { this._v = iv; this._view = parse(iv).y; } }
      this._sync();
      var inp = this._in;
      inp.addEventListener('focus', function () { if (!self.hasAttribute('readonly')) self._setOpen(true); });
      inp.addEventListener('mousedown', function () { if (!self._open && !self.hasAttribute('readonly')) self._setOpen(true); });
      inp.addEventListener('input', function () {   /* 숫자만 → 점 자동 */
        var d = inp.value.replace(/\D/g, '').slice(0, 6), out = d.length > 4 ? d.slice(0, 4) + '.' + d.slice(4) : d;
        if (d.length === 5 && +d[4] > 1) { out = d.slice(0, 4) + '.0' + d[4]; }
        if (d.length === 6 && (+d.slice(4) < 1 || +d.slice(4) > 12)) out = out.slice(0, 6);
        inp.value = out; self._fromText(false);
      });
      inp.addEventListener('keydown', function (e) {
        e.stopPropagation();
        var k = e.key;
        if (k === 'Enter') { e.preventDefault(); self._fromText(true); self._done('enter'); }
        else if (k === 'Escape') { e.preventDefault(); self._sync(); self._setOpen(false); self._done('cancel'); }
        else if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); self._step(k === 'ArrowUp' ? -1 : 1); }
        else if (k === 'PageUp' || k === 'PageDown') { e.preventDefault(); self._step(k === 'PageUp' ? -12 : 12); }
        else if ((k === 't' || k === 'T') && !inp.value) { e.preventDefault(); self._set(CY + '-' + pad(CM)); }
        else if (k === 'Backspace' && !inp.value && self._v) { e.preventDefault(); self._set(''); }
      });
      this.addEventListener('keydown', function (e) { e.stopPropagation(); });
      this._pop.addEventListener('mousedown', function (e) { e.preventDefault(); });   /* 보드를 눌러도 입력칸 포커스 유지 */
      this._pop.addEventListener('click', function (e) {
        var t = e.target.closest('[data-a],[data-m]'); if (!t) return;
        if (t.dataset.m) { self._set(self._view + '-' + t.dataset.m); self._done('enter'); return; }
        var a = t.dataset.a;
        if (a === 'py') { self._view--; self._renderPop(); } else if (a === 'ny') { self._view++; self._renderPop(); }
        else if (a === 'now') { self._set(CY + '-' + pad(CM)); self._done('enter'); }
        else if (a === 'clr') { self._set(''); self._done('enter'); }
      });
      document.addEventListener('mousedown', function (e) { if (self._open && e.composedPath().indexOf(self) < 0) { self._setOpen(false); self._done('blur'); } });
      this.addEventListener('focusout', function () { setTimeout(function () { if (!self.matches(':focus-within') && self._open) { self._setOpen(false); self._done('blur'); } }, 0); });
      if (this.hasAttribute('autofocus')) setTimeout(function () { if (inp.offsetParent) { inp.focus(); inp.select(); } }, 0);
    }
    _sync() { var p = parse(this._v); this._in.value = p ? p.y + '.' + pad(p.m) : ''; this._renderPop(); }
    _fromText(commit) {
      var t = this._in.value, m = /^(\d{4})\.(\d{2})$/.exec(t);
      if (m && +m[2] >= 1 && +m[2] <= 12) { this._set(m[1] + '-' + m[2], true); }
      else if (commit) { this._sync(); }
    }
    _set(v, keepText) {
      var ch = v !== this._v; this._v = v; var p = parse(v); if (p) this._view = p.y;
      if (!keepText) this._sync(); else this._renderPop();
      if (ch) this.dispatchEvent(new CustomEvent('month-change', { detail: { value: v }, bubbles: true, composed: true }));
    }
    _step(n) { var p = parse(this._v) || { y: CY, m: CM }, i = p.y * 12 + (p.m - 1) + n; this._set(Math.floor(i / 12) + '-' + pad((i % 12) + 1)); this._setOpen(true); }
    _done(kind) { this.dispatchEvent(new CustomEvent('month-done', { detail: { kind: kind, value: this._v }, bubbles: true, composed: true })); if (kind === 'enter') this._setOpen(false); }
    _renderPop() {
      var p = parse(this._v), v = this._view, g = this._SR.querySelector('.g'), h = '';
      for (var m = 1; m <= 12; m++) { var c = 'm' + (p && p.y === v && p.m === m ? ' s' : (v === CY && m === CM ? ' t' : '')); h += '<button class="' + c + '" data-m="' + pad(m) + '">' + m + '월</button>'; }
      g.innerHTML = h; this._SR.querySelector('.h b').textContent = v + '년';
    }
    _setOpen(o) {
      this._open = o; this._pop.classList.toggle('o', o); if (!o) { this._pop.style.marginLeft = ''; this._pop.style.top = ''; this._pop.style.bottom = ''; return; }
      this._renderPop(); var self = this;
      requestAnimationFrame(function () { self._place(); });
    }
    _place() {   /* 아래가 모자라면 위로, 옆이 잘리면 안쪽으로 */
      var p = this._pop; p.style.marginLeft = ''; p.style.top = ''; p.style.bottom = '';
      var r = p.getBoundingClientRect(), lim = { l: 0, t: 0, r: innerWidth, b: innerHeight }, n = this.parentElement;
      while (n && n !== document.body) { var cs = getComputedStyle(n); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { var br = n.getBoundingClientRect(); lim.l = Math.max(lim.l, br.left); lim.r = Math.min(lim.r, br.right); lim.t = Math.max(lim.t, br.top); lim.b = Math.min(lim.b, br.bottom); } n = n.parentElement; }
      if (r.bottom > lim.b) { p.style.top = 'auto'; p.style.bottom = 'calc(100% + 4px)'; }
      r = p.getBoundingClientRect();
      if (r.right > lim.r) p.style.marginLeft = -(r.right - lim.r + 4) + 'px';
      else if (r.left < lim.l) p.style.marginLeft = (lim.l - r.left + 4) + 'px';
    }
  }
  customElements.define('hada-month', HadaMonth);
})();
