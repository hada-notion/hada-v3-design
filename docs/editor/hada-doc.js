/* 공용 편집기 <hada-doc> (261209 대표 "공용 편집기도 제작하자" — 배치는 나중, 과제 261208-v3공통틀표)
 * 화면 틀(live 렌더러)이 다시 그려도 글이 지워지지 않게 자기 그림자 DOM을 가진 웹 부품.
 * 쓰는 법: <hada-doc value='[블록 JSON]' fields='["학생 이름","클래스"]' sample='{"학생 이름":"홍지민"}' readonly placeholder="..."></hada-doc>
 *   el.value = 블록 배열 · el.addEventListener('doc-change', e => e.detail.value) (멈춘 뒤 0.6초) · el.fill(값들) = 채움 칸을 값으로 바꾼 블록
 * 블록 = { t: 'p'|'h1'|'h2'|'ul'|'ol'|'todo'|'quote'|'hr'|'call', h: 안쪽 HTML(b · i · u · a · s · span.fill만), c?: 체크 }
 * 몸짓: '/' = 블록 고르기 · '{' = 채움 칸 · 글자 고르면 서식 막대(굵게 · 기울임 · 밑줄 · 취소선 · 링크) · 마크다운 줄임('# ' · '## ' · '- ' · '1. ' · '[] ' · '> ' · '---')
 *   Ctrl+B · I · U · K · Ctrl+Z / Ctrl+Y(브라우저 되돌리기) · 읽기 전용이면 고치기 없음 · [미리 보기] = 채움 칸을 견본 값으로 */
(function () {
  if (typeof customElements === 'undefined' || customElements.get('hada-doc')) return;
  const BLOCKS = [
    ['p', '본문', '그냥 글', 'M4 6h16M4 12h16M4 18h10'],
    ['h1', '제목 1', '큰 제목', 'M4 6v12M12 6v12M4 12h8M17 10l3-2v10'],
    ['h2', '제목 2', '중간 제목', 'M4 6v12M12 6v12M4 12h8M16 10a2 2 0 1 1 4 0c0 2-4 3-4 6h4'],
    ['ul', '글머리 목록', '점으로 나열', 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01'],
    ['ol', '번호 목록', '1 · 2 · 3', 'M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1'],
    ['todo', '체크 목록', '할 일 · 준비물', 'M3 5h4v4H3zM3 15h4v4H3zM10 7h11M10 17h11'],
    ['quote', '인용', '옮긴 말 · 강조', 'M6 17h3l2-4V7H5v6h3zM14 17h3l2-4V7h-6v6h3z'],
    ['call', '알림 상자', '눈에 띄게', 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'],
    ['hr', '구분선', '가로줄', 'M3 12h18'],
  ];
  const TAG = { p: 'p', h1: 'h1', h2: 'h2', ul: 'li', ol: 'li', todo: 'div', quote: 'blockquote', call: 'div', hr: 'hr' };
  const CSS = `
  :host{display:block;font-family:inherit;color:#1F1E1B;--acc:#2F4FA8}
  .bar{display:flex;align-items:center;gap:6px;min-height:32px;margin-bottom:6px;font-size:12px;color:#6B6962}
  .bar .sp{flex:1}
  .bar button,.pv select{height:28px;padding:0 10px;border:1px solid #CFCCC5;border-radius:7px;background:#FFF;font:inherit;font-size:12px;color:#2E2D29;cursor:pointer}
  .bar button[aria-pressed="true"]{background:#E1EAFB;border-color:#9DB3E6;color:#2349A3}
  .saved{min-width:52px;text-align:right;color:#1E6B3A}
  .ed{min-height:120px;outline:none;font-size:14px;line-height:1.7;padding:4px 2px;word-break:keep-all;overflow-wrap:anywhere}
  .ed>*{margin:0;padding:2px 4px;border-radius:4px;position:relative}
  .ed>*:hover{background:#FAFAF8}
  .ed h1{font-size:22px;font-weight:700;margin-top:10px;line-height:1.4}
  .ed h2{font-size:17px;font-weight:700;margin-top:8px;line-height:1.45}
  .ed li{list-style:none;padding-left:24px}
  .ed li[data-t="ul"]::before{content:'';position:absolute;left:11px;top:13px;width:5px;height:5px;border-radius:50%;background:#2E2D29}
  .ed li[data-t="ol"]::before{content:attr(data-n) '.';position:absolute;left:4px;top:2px;width:18px;text-align:right;color:#2E2D29}
  .ed div[data-t="todo"]{padding-left:28px}
  .ed div[data-t="todo"]::before{content:'';position:absolute;left:6px;top:7px;width:14px;height:14px;box-sizing:border-box;border:1.5px solid #8F8C85;border-radius:4px;background:#FFF;cursor:pointer}
  .ed div[data-t="todo"][data-c="1"]::before{background:var(--acc);border-color:var(--acc)}
  .ed div[data-t="todo"][data-c="1"]::after{content:'';position:absolute;left:11px;top:9px;width:4px;height:8px;border:solid #FFF;border-width:0 2px 2px 0;transform:rotate(45deg);pointer-events:none}
  .ed div[data-t="todo"][data-c="1"]{color:#8F8C85;text-decoration:line-through}
  .ed blockquote{border-left:3px solid #2E2D29;padding-left:12px;margin:4px 0}
  .ed div[data-t="call"]{background:#F6F8FD;border:1px solid #D7E0F5;padding:8px 12px 8px 36px;margin:4px 0}
  .ed div[data-t="call"]::before{content:'!';position:absolute;left:12px;top:9px;width:16px;height:16px;border-radius:50%;background:var(--acc);color:#FFF;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center}
  .ed hr{border:0;border-top:1px solid #E3E1DC;margin:12px 4px;padding:0;height:0}
  .ed a{color:var(--acc)}
  .ed [data-empty]::after{content:attr(data-ph);color:#B5B2AB;pointer-events:none;position:absolute;left:4px;top:2px}
  .ed li[data-empty]::after{left:24px}.ed div[data-t="todo"][data-empty]::after{left:28px}.ed div[data-t="call"][data-empty]::after{left:36px;top:8px}
  .fill{display:inline-flex;align-items:center;height:20px;padding:0 6px;margin:0 1px;border-radius:5px;background:#EFE7FB;color:#5B2FA0;font-size:12.5px;font-weight:600;vertical-align:1px;white-space:nowrap;user-select:all}
  .fill::before{content:'{';opacity:.5;margin-right:1px}.fill::after{content:'}';opacity:.5;margin-left:1px}
  .fv{background:#FFF6D6;border-radius:3px;box-shadow:0 0 0 1px #F1DE96}
  .ro .ed>*:hover{background:transparent}
  .pop{position:fixed;z-index:1000;background:#FFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px #E3E1DC;padding:4px;font-size:13px}
  .menu{width:240px;max-height:320px;overflow:auto}
  .menu .hd{padding:6px 8px 4px;font-size:11px;color:#8F8C85}
  .menu button{display:flex;align-items:center;gap:10px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;font:inherit;text-align:left;cursor:pointer;color:#1F1E1B}
  .menu button[data-on="1"]{background:#F1F0EC}
  .menu i{width:28px;height:28px;flex:none;border:1px solid #E3E1DC;border-radius:6px;display:flex;align-items:center;justify-content:center;background:#FFF}
  .menu small{display:block;color:#8F8C85;font-size:11.5px}
  .menu .no{padding:8px;color:#8F8C85}
  .fmt{display:flex;gap:2px;padding:3px}
  .fmt button{width:30px;height:28px;border:0;border-radius:6px;background:transparent;font:inherit;font-size:13px;cursor:pointer;color:#1F1E1B}
  .fmt button:hover,.fmt button[data-on="1"]{background:#F1F0EC}
  .pv{display:flex;align-items:center;gap:6px}
  :host([bare]) .bar{display:none}
  :host([bare]) .ed{min-height:24px;padding:0}
  :host([bare]) .ed>*{padding-left:0;padding-right:0}
  :host([bare]) .ed>*:hover{background:transparent}
  :host([bare]) .ed li{padding-left:20px}
  :host([bare]) .ed div[data-t="call"]{padding:8px 12px 8px 36px}
  :host([bare]) .ed li[data-t="ul"]::before{left:7px}
  :host([bare]) .ed li[data-t="ol"]::before{left:0}
  :host([bare]) .ed div[data-t="todo"]{padding-left:24px}
  :host([bare]) .ed div[data-t="todo"]::before{left:1px}
  :host([bare]) .ed div[data-t="todo"][data-c="1"]::after{left:6px}
  :host([bare]) .ed [data-empty]::after{left:0}
  :host([bare]) .ed li[data-empty]::after{left:20px}
  :host([bare]) .ed div[data-t="todo"][data-empty]::after{left:24px}
  :host([bare]) .ed>:first-child{margin-top:0}
  `;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const svg = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  /* 안쪽 HTML 거르기: b · i · u · s · a(href http/https/mailto만) · span.fill(data-k)만 남김 */
  function clean(node) {
    let out = '';
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { out += esc(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      const tg = n.tagName.toLowerCase();
      if (tg === 'span' && n.classList.contains('fill')) { out += `<span class="fill" contenteditable="false" data-k="${esc(n.dataset.k)}">${esc(n.dataset.k)}</span>`; return; }
      if (tg === 'br') return;
      const map = { b: 'b', strong: 'b', i: 'i', em: 'i', u: 'u', s: 's', strike: 's', a: 'a' }, t = map[tg];
      const inner = clean(n);
      if (!t) { out += inner; return; }
      if (t === 'a') { const h = n.getAttribute('href') || ''; out += /^(https?:|mailto:)/i.test(h) ? `<a href="${esc(h)}" target="_blank" rel="noopener">${inner}</a>` : inner; return; }
      out += `<${t}>${inner}</${t}>`;
    });
    return out;
  }
  class HadaDoc extends HTMLElement {
    static get observedAttributes() { return ['value', 'readonly', 'fields', 'sample', 'placeholder']; }
    constructor() {
      super(); const R = this.attachShadow({ mode: 'open' });
      R.innerHTML = `<style>${CSS}</style><div class="wrap"><div class="bar"><span class="pv"></span><span class="sp"></span><span class="saved" role="status"></span></div><div class="ed" role="textbox" aria-multiline="true" spellcheck="false"></div></div>`;
      this.$w = R.querySelector('.wrap'); this.$bar = R.querySelector('.bar'); this.$pv = R.querySelector('.pv'); this.$ed = R.querySelector('.ed'); this.$saved = R.querySelector('.saved');
      this._v = [{ t: 'p', h: '' }]; this._prev = null; this._pop = null; this._ready = false;
      this.$ed.addEventListener('input', () => this._onInput());
      this.$ed.addEventListener('keydown', (e) => this._onKey(e));
      this.$ed.addEventListener('mousedown', (e) => this._onDown(e));
      this.$ed.addEventListener('paste', (e) => this._onPaste(e));
      this.$ed.addEventListener("focusout", () => setTimeout(() => this._marks(), 0));
      this._sel = () => this._onSel(); this._away = (e) => { if (this._pop && !e.composedPath().includes(this._pop)) this._close(); };
    }
    connectedCallback() { if (!this._ready) { this._ready = true; this._load(this.getAttribute('value')); this._paintBar(); }
      document.addEventListener('selectionchange', this._sel); document.addEventListener('pointerdown', this._away, true); }
    disconnectedCallback() { document.removeEventListener('selectionchange', this._sel); document.removeEventListener('pointerdown', this._away, true); this._close(); }
    attributeChangedCallback(n, o, v) { if (!this._ready || o === v) return; if (n === 'value') { if (v !== this._last) this._load(v); return; } if (n === 'placeholder') { this._marks(); return; } this._paintBar(); if (n === 'readonly') this._render(); }   /* 안내 글만 바뀌면 다시 그리지 않음(쓰는 중 커서 유지) */
    get readOnly() { return this.hasAttribute('readonly'); }
    get fields() { try { return JSON.parse(this.getAttribute('fields') || '[]'); } catch (e) { return []; } }
    get sample() { try { return JSON.parse(this.getAttribute('sample') || '{}'); } catch (e) { return {}; } }
    get value() { return this._v; }
    set value(v) { this._load(typeof v === 'string' ? v : JSON.stringify(v || [])); }
    fill(vals) { const V = vals || {}; return this._v.map((b) => Object.assign({}, b, { h: String(b.h || '').replace(/<span class="fill"[^>]*data-k="([^"]*)"[^>]*>[^<]*<\/span>/g, (m, k) => esc(V[k] != null ? V[k] : '{' + k + '}')) })); }
    _load(s) { let v; try { v = typeof s === 'string' && s ? JSON.parse(s) : []; } catch (e) { v = [{ t: 'p', h: esc(s) }]; } if (!Array.isArray(v) || !v.length) v = [{ t: 'p', h: '' }]; this._v = v; this._last = JSON.stringify(v); this._render(); }
    _paintBar() {
      const F = this.fields, ro = this.readOnly; this.$w.classList.toggle('ro', ro || !!this._prev);
      if (!F.length) { this.$pv.innerHTML = ro ? '<span>읽기 전용</span>' : ''; return; }
      const S = this.sample, names = Array.isArray(S) ? S : [S], on = !!this._prev;
      this.$pv.innerHTML = `<button type="button" data-pv aria-pressed="${on}">${on ? '미리 보기 끄기' : '미리 보기'}</button>` + (on && names.length > 1 ? `<select aria-label="견본 고르기">${names.map((x, i) => `<option value="${i}" ${i === this._pvI ? 'selected' : ''}>${esc(x[F[0]] || '견본 ' + (i + 1))}</option>`).join('')}</select>` : '') + (ro ? '<span>읽기 전용</span>' : '');
      const b = this.$pv.querySelector('[data-pv]'); b.onclick = () => { this._prev = this._prev ? null : 1; this._pvI = this._pvI || 0; this._paintBar(); this._render(); };
      const sl = this.$pv.querySelector('select'); if (sl) sl.onchange = () => { this._pvI = Number(sl.value); this._render(); };
    }
    _render() {
      const ro = this.readOnly || !!this._prev, S = this.sample, vals = this._prev ? (Array.isArray(S) ? S[this._pvI || 0] : S) || {} : null;
      this.$ed.contentEditable = ro ? 'false' : 'true';
      let n = 0;
      this.$ed.innerHTML = this._v.map((b, i) => {
        const t = TAG[b.t] ? b.t : 'p', tg = TAG[t]; if (t === 'ol') n++; else n = 0;
        if (t === 'hr') return '<hr data-t="hr" contenteditable="false">';
        let h = b.h || ''; if (vals) h = h.replace(/<span class="fill"[^>]*data-k="([^"]*)"[^>]*>[^<]*<\/span>/g, (m, k) => `<span class="fv">${esc(vals[k] != null ? vals[k] : '{' + k + '}')}</span>`);
        return `<${tg} data-t="${t}"${t === 'ol' ? ` data-n="${n}"` : ''}${t === 'todo' && b.c ? ' data-c="1"' : ''}>${h || '<br>'}</${tg}>`;
      }).join('');
      this._marks();
    }
    _marks() {   /* 빈 줄 안내 글 + 번호 다시 매김 */
      const ph = this.getAttribute('placeholder') || "글을 쓰거나 '/'로 블록, '{'로 채움 칸", kids = [...this.$ed.children], only = kids.length === 1; let n = 0;
      kids.forEach((el) => { const t = el.dataset.t || 'p'; if (t === 'ol') el.dataset.n = ++n; else n = 0;
        const empty = t !== 'hr' && !el.textContent.trim() && !el.querySelector('.fill,.fv'); if (empty && !this.readOnly && !this._prev && (only || (el === this._caretBlock() && this.shadowRoot.activeElement === this.$ed) || t !== 'p')) { el.setAttribute('data-empty', ''); el.setAttribute('data-ph', t === 'p' ? ph : (BLOCKS.find((x) => x[0] === t) || [, ''])[1]); } else el.removeAttribute('data-empty'); });
    }
    _read() {   /* 화면 → 블록 */
      const out = [];
      [...this.$ed.childNodes].forEach((el) => {
        if (el.nodeType === 3) { if (el.nodeValue.trim()) out.push({ t: 'p', h: esc(el.nodeValue) }); return; }
        if (el.nodeType !== 1) return; let t = el.dataset.t; if (!TAG[t]) t = { H1: 'h1', H2: 'h2', BLOCKQUOTE: 'quote', HR: 'hr', LI: 'ul' }[el.tagName] || 'p';
        if (t === 'hr') { out.push({ t: 'hr' }); return; }
        const b = { t, h: clean(el) }; if (t === 'todo') b.c = el.dataset.c === '1'; out.push(b);
      });
      return out.length ? out : [{ t: 'p', h: '' }];
    }
    _onInput() {
      const blk = this._caretBlock();
      if (blk && blk.parentNode === this.$ed) {
        // 브라우저가 만든 div · p를 우리 블록으로(엔터로 생긴 줄은 앞 줄 종류를 따름: 목록 · 체크)
        [...this.$ed.children].forEach((el) => { if (!el.dataset.t) el.dataset.t = 'p'; });
        const tx = blk.textContent, t = blk.dataset.t;
        const md = [[/^#\s$/, 'h1'], [/^##\s$/, 'h2'], [/^[-*]\s$/, 'ul'], [/^1[.)]\s$/, 'ol'], [/^\[\s?\]\s$/, 'todo'], [/^>\s$/, 'quote'], [/^---$/, 'hr']].find(([re]) => re.test(tx.replace(/ /g, ' ')));
        if (md && t === 'p') { blk.textContent = ''; this._turn(blk, md[1]); return; }
        if (/\/[^\s/]{0,12}$/.test(this._beforeCaret(blk)) && !this.readOnly) this._openMenu(blk, 'block'); else if (this._pop && this._pop.dataset.kind === 'block') this._close();
        if (/\{[^{}\s]{0,12}$/.test(this._beforeCaret(blk)) && this.fields.length) this._openMenu(blk, 'fill'); else if (this._pop && this._pop.dataset.kind === 'fill') this._close();
      }
      this._marks(); this._dirty();
    }
    /* 기다리는 저장을 지금 바로(남기기 · Ctrl+Enter 직전에 부름) */
    flush() { if (this._t) { clearTimeout(this._t); this._t = null; const s = JSON.stringify(this._read()); if (s !== this._last) { this._v = JSON.parse(s); this._last = s; this.setAttribute('value', s); this.dispatchEvent(new CustomEvent('doc-change', { detail: { value: this._v }, bubbles: true, composed: true })); } } }
    /* 비우기(남긴 뒤) — 다시 그리고 커서를 첫 줄에 */
    clear() { clearTimeout(this._t); this._t = null; this._load('[]'); }
    _dirty() { clearTimeout(this._t); this.$saved.textContent = '쓰는 중…'; this.$saved.style.color = '#8F8C85';
      this._t = setTimeout(() => { this._v = this._read(); const s = JSON.stringify(this._v); if (s !== this._last) { this._last = s; this.setAttribute('value', s); this.dispatchEvent(new CustomEvent('doc-change', { detail: { value: this._v }, bubbles: true, composed: true })); }
        this.$saved.textContent = '저장됨'; this.$saved.style.color = '#1E6B3A'; }, 600); }
    _caretBlock() { const s = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection(); if (!s || !s.rangeCount) return null; let n = s.anchorNode; while (n && n.parentNode !== this.$ed) n = n.parentNode; return n && n.nodeType === 1 ? n : null; }
    _beforeCaret(blk) { const s = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection(); if (!s || !s.rangeCount) return ''; const r = document.createRange(); r.selectNodeContents(blk); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString(); }
    _turn(blk, t) {
      if (t === 'hr') { const hr = document.createElement('hr'); hr.dataset.t = 'hr'; hr.contentEditable = 'false'; blk.replaceWith(hr); const p = document.createElement('p'); p.dataset.t = 'p'; p.innerHTML = '<br>'; hr.after(p); this._caret(p); this._marks(); this._dirty(); return; }
      const el = document.createElement(TAG[t]); el.dataset.t = t; el.innerHTML = blk.innerHTML || '<br>'; blk.replaceWith(el); this._caret(el, true); this._marks(); this._dirty();
    }
    _caret(el, end) { const s = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection(), r = document.createRange(); r.selectNodeContents(el); r.collapse(!end ? true : false); s.removeAllRanges(); s.addRange(r); this.$ed.focus(); }
    _cutTrigger(blk, ch) {   /* 커서 앞 '/…' 또는 '{…'를 지움 */
      const s = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection(); if (!s.rangeCount) return; const n = s.anchorNode, o = s.anchorOffset;
      if (n.nodeType !== 3) return; const tx = n.nodeValue.slice(0, o), i = tx.lastIndexOf(ch); if (i < 0) return; n.nodeValue = n.nodeValue.slice(0, i) + n.nodeValue.slice(o); const r = document.createRange(); r.setStart(n, i); r.collapse(true); s.removeAllRanges(); s.addRange(r);
    }
    _openMenu(blk, kind) {
      const q = (this._beforeCaret(blk).match(kind === 'block' ? /\/([^\s/]*)$/ : /\{([^{}\s]*)$/) || [, ''])[1];
      const items = kind === 'block' ? BLOCKS.filter((b) => !q || b[1].includes(q) || b[0].includes(q)).map((b) => ({ k: b[0], t: b[1], s: b[2], d: b[3] })).concat(this.fields.length && (!q || '채움 칸'.includes(q)) ? [{ k: '#fill', t: '채움 칸', s: '학생마다 다른 값', d: 'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1' }] : [])
        : this.fields.filter((f) => !q || f.includes(q)).map((f) => ({ k: f, t: f, s: '견본: ' + ((Array.isArray(this.sample) ? this.sample[0] : this.sample) || {})[f] || '', d: 'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1' }));
      this._close(); const P = document.createElement('div'); P.className = 'pop menu'; P.dataset.kind = kind; P.setAttribute('role', 'listbox');
      P.innerHTML = `<div class="hd">${kind === 'block' ? '블록' : '채움 칸'}</div>` + (items.length ? items.map((x, i) => `<button type="button" role="option" data-i="${i}" data-on="${i === 0 ? 1 : 0}"><i>${svg(x.d)}</i><span>${esc(x.t)}<small>${esc(x.s)}</small></span></button>`).join('') : '<div class="no">맞는 것이 없습니다</div>');
      this.shadowRoot.appendChild(P); this._pop = P; this._items = items; this._on = 0; this._blk = blk; this._kind = kind;
      const r = (this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection()).getRangeAt(0).getBoundingClientRect(), b = blk.getBoundingClientRect();
      /* 아래 자리가 모자라면 커서 위로 연다(쓰던 글을 덮지 않게 — 보조창 아래쪽에서 열 때, 261209) */
      const top = r.bottom || b.bottom, bot = r.top || b.top, ph = Math.min(330, P.offsetHeight + 4);
      P.style.left = Math.max(8, Math.min((r.left || b.left), innerWidth - 256)) + 'px';
      P.style.top = (top + 6 + ph <= innerHeight || bot - ph - 6 < 0 ? top + 6 : bot - ph - 6) + 'px';
      P.querySelectorAll('button').forEach((x) => { x.onmousedown = (e) => e.preventDefault(); x.onclick = () => this._pick(Number(x.dataset.i)); });
    }
    _pick(i) {
      const x = this._items[i], blk = this._blk, kind = this._kind; if (!x) return; this._close();
      this._cutTrigger(blk, kind === 'block' ? '/' : '{');
      if (x.k === '#fill') { this._insText('{'); this._onInput(); return; }
      if (kind === 'fill') { this._insFill(x.k); return; }
      this._turn(blk, x.k);
    }
    _insText(t) { document.execCommand('insertText', false, t); }
    _insFill(k) { const s = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0), sp = document.createElement('span');
      sp.className = 'fill'; sp.contentEditable = 'false'; sp.dataset.k = k; sp.textContent = k; r.insertNode(sp); const sp2 = document.createTextNode(' '); sp.after(sp2); const r2 = document.createRange(); r2.setStartAfter(sp2); r2.collapse(true); s.removeAllRanges(); s.addRange(r2); this._marks(); this._dirty(); }
    _close() { if (this._pop) { this._pop.remove(); this._pop = null; } }
    _onKey(e) {
      if (this._pop && this._pop.classList.contains('menu')) {
        const bs = [...this._pop.querySelectorAll('button')];
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!bs.length) return; this._on = (this._on + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length; bs.forEach((b, i) => { b.dataset.on = i === this._on ? 1 : 0; }); bs[this._on].scrollIntoView({ block: 'nearest' }); return; }
        if (e.key === 'Enter' || e.key === 'Tab') { if (bs.length) { e.preventDefault(); this._pick(this._on); return; } }
        if (e.key === 'Escape') { e.preventDefault(); this._close(); return; }
      }
      const blk = this._caretBlock(), m = e.ctrlKey || e.metaKey;
      if (m && ['b', 'i', 'u'].includes(e.key.toLowerCase())) { e.preventDefault(); document.execCommand({ b: 'bold', i: 'italic', u: 'underline' }[e.key.toLowerCase()]); this._dirty(); return; }
      if (m && e.key.toLowerCase() === 'k') { e.preventDefault(); this._link(); return; }
      if (!blk) return; const t = blk.dataset.t;
      if (e.key === 'Enter' && !e.shiftKey) {
        if (['ul', 'ol', 'todo', 'quote', 'call'].includes(t) && !blk.textContent.trim()) { e.preventDefault(); this._turn(blk, 'p'); return; }   /* 빈 목록 줄에서 엔터 = 목록 끝 */
        if (['h1', 'h2'].includes(t)) { e.preventDefault(); const p = document.createElement('p'); p.dataset.t = 'p'; p.innerHTML = '<br>'; const s = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection(), r = s.getRangeAt(0); r.setEndAfter(blk.lastChild || blk); const rest = r.extractContents(); if (rest.textContent) { p.innerHTML = ''; p.appendChild(rest); } blk.after(p); if (!blk.textContent) blk.innerHTML = '<br>'; this._caret(p); this._marks(); this._dirty(); return; }
        setTimeout(() => { const nb = this._caretBlock(); if (nb && nb !== blk) { nb.dataset.t = ['ul', 'ol', 'todo'].includes(t) ? t : 'p'; nb.removeAttribute('data-c'); if (nb.tagName !== TAG[nb.dataset.t].toUpperCase()) { const el = document.createElement(TAG[nb.dataset.t]); el.dataset.t = nb.dataset.t; el.innerHTML = nb.innerHTML || '<br>'; nb.replaceWith(el); this._caret(el); } this._marks(); } }, 0);
      }
      if (e.key === 'Backspace' && t !== 'p' && this._beforeCaret(blk) === '' ) { e.preventDefault(); this._turn(blk, 'p'); this._caret(this._caretBlock() || blk); return; }   /* 줄 맨 앞 지우기 = 본문으로 */
    }
    _onDown(e) {   /* 체크 칸 누르기 */
      const el = e.target.closest && e.target.closest('div[data-t="todo"]'); if (!el || this.readOnly || this._prev) return;
      const r = el.getBoundingClientRect(); if (e.clientX - r.left > 26) return; e.preventDefault(); el.dataset.c = el.dataset.c === '1' ? '0' : '1'; this._dirty();
    }
    _onPaste(e) { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); }
    _link() { const u = prompt('링크 주소(https://…)'); if (u && /^(https?:|mailto:)/i.test(u)) { document.execCommand('createLink', false, u); this._dirty(); } }
    _onSel() {   /* 글자를 고르면 서식 막대 */
      if (this.readOnly || this._prev) return; const s = this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection();
      const inMe = s && s.rangeCount && this.$ed.contains(s.anchorNode) && !s.isCollapsed;
      if (!inMe) { if (this._pop && this._pop.classList.contains('fmt')) this._close(); return; }
      if (this._pop && this._pop.classList.contains('menu')) return;
      const r = s.getRangeAt(0).getBoundingClientRect(); if (!this._pop) { const P = document.createElement('div'); P.className = 'pop fmt'; P.setAttribute('role', 'toolbar'); P.setAttribute('aria-label', '글자 서식');
        P.innerHTML = [['bold', '<b>B</b>', '굵게 (Ctrl+B)'], ['italic', '<i>I</i>', '기울임 (Ctrl+I)'], ['underline', '<u>U</u>', '밑줄 (Ctrl+U)'], ['strikeThrough', '<s>S</s>', '취소선'], ['link', svg('M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'), '링크 (Ctrl+K)']].map(([c, h, t]) => `<button type="button" data-c="${c}" title="${t}" aria-label="${t}">${h}</button>`).join('');
        P.querySelectorAll('button').forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => { if (b.dataset.c === 'link') this._link(); else { document.execCommand(b.dataset.c); this._dirty(); } }; });
        this.shadowRoot.appendChild(P); this._pop = P; }
      this._pop.style.left = Math.max(8, r.left + r.width / 2 - 80) + 'px'; this._pop.style.top = Math.max(8, r.top - 44) + 'px';
    }
  }
  customElements.define('hada-doc', HadaDoc);
  /* 마크다운 ↔ 블록(기록 본문은 마크다운 글로 저장 — tools/rec-store.js recBlocks와 같은 줄 머리: # ## - 1. [] [x] > --- **굵게**) */
  const unesc = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;| /g, ' ').replace(/&amp;/g, '&');
  const inMd = (h) => unesc(String(h || '').replace(/<span class="fill"[^>]*data-k="([^"]*)"[^>]*>[^<]*<\/span>/g, '{$1}').replace(/<\/?b>/g, '**').replace(/<[^>]+>/g, '')).replace(/\*\*\*\*/g, '');
  const inHtml = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  window.HadaDocMd = {
    toMd(B) { return (B || []).map((b) => { const x = inMd(b.h); switch (b.t) { case 'h1': return '# ' + x; case 'h2': return '## ' + x; case 'ul': return '- ' + x; case 'ol': return '1. ' + x; case 'todo': return (b.c ? '[x] ' : '[] ') + x; case 'quote': case 'call': return '> ' + x; case 'hr': return '---'; default: return x; } }).join('\n').replace(/\s+$/, ''); },
    fromMd(md) { const B = String(md || '').split('\n').map((ln) => { let m; const t = ln.replace(/\s+$/, '');
      if (/^---+$/.test(t.trim())) return { t: 'hr' }; if ((m = /^### (.*)$/.exec(t)) || (m = /^## (.*)$/.exec(t))) return { t: 'h2', h: inHtml(m[1]) }; if ((m = /^# (.*)$/.exec(t))) return { t: 'h1', h: inHtml(m[1]) };
      if ((m = /^[-*] (.*)$/.exec(t))) return { t: 'ul', h: inHtml(m[1]) }; if ((m = /^\d+[.)] (.*)$/.exec(t))) return { t: 'ol', h: inHtml(m[1]) }; if ((m = /^\[( |x|X)?\] (.*)$/.exec(t))) return { t: 'todo', h: inHtml(m[2]), c: !!(m[1] && m[1].trim()) };
      if ((m = /^> (.*)$/.exec(t))) return { t: 'quote', h: inHtml(m[1]) }; return { t: 'p', h: inHtml(t) }; });
      return B.length ? B : [{ t: 'p', h: '' }]; },
  };
})();
