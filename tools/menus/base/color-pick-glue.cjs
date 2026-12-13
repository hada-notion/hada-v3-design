// 시작하기 › 색 설정의 색 고르기 = 공용 부품 COLORPICK(tools/parts/color-pick-lib.js, mode 'plain')로 바꿔 끼움(대표 261213 · 복사 없음 — 원문 그대로 끼움, accent-libs.cjs)
//   표 열 명세 picker:'color'(grid-lib colPick)는 그대로: 칸을 고치면 칸 아래에 창이 뜨고, 점 · RGB를 고르면 칸 값(cv)이 바뀌고 저장(ceCommit). 겹침 거절(colorDup · ceRule)은 저장 때 엔진 그대로.
//   grid-lib의 옛 색 영역 · 색상 막대 창(colorPickInit)은 첫 SPEC() 때 이 cpInit이 먼저 _clPk를 켜서 건너뜀(grid-lib는 남의 영역이라 안 고침 · 같은 이름 덮기는 dup-methods-ok 등록이 필요). 코드 글자는 위쪽 칸에 직접 써도 됨(창 안 코드 칸은 지금 값을 보임).
module.exports = () => `
  cpLib() { if (this._cpL) return this._cpL; const D = ${require('../settings/accent-libs.cjs')()}; if (!window.COLORPICK) new Function(D.cp)();
    const c = (n) => D.V.색[n], ca = (n, a) => { const x = parseInt(c(n).slice(1), 16); return 'rgba(' + (x >> 16) + ',' + ((x >> 8) & 255) + ',' + (x & 255) + ',' + a + ')'; };
    return (this._cpL = { CP: window.COLORPICK, V: { c, ca, acc: D.V.강조 } }); }
  cpInit() { if (this._clPk || typeof document === 'undefined') return; this._clPk = 1; const L = this.cpLib(); let last = null;
    const CP = () => this.colPick(this.state && this.state.ce && this.state.ce.a), TH = (v) => { const c = CP(); return c ? c.toHex(v) : ''; }, FH = (h) => { const c = CP(); return c ? c.fromHex(h) : h; };
    const rm = () => { const e = document.getElementById('cl-pk'); if (e) e.remove(); };
    const pal = () => this.OPTPAL0().map((p) => ({ name: String(p[4]), dot: String(p[5]).toUpperCase() })), named = () => { const o = {}; this.clNamed().forEach(([n, h]) => { o[h] = n; }); return o; };
    const key = () => (TH(this.state.cv) || '') + '|' + (this.state.cvErr || '');
    const paint = (P) => { const cur = TH(this.state.cv), err = this.state.cvErr || ''; P._k = key(); P.innerHTML = L.CP.render({ pal: pal(), named: named(), cur, mode: 'plain', msg: err, tone: err ? 'err' : '' }, L.V);
      const t = P.querySelector('input[type=text]'); if (t) { t.readOnly = true; t.tabIndex = -1; t.title = '위쪽 입력 칸에 직접 써도 됩니다'; } const g = P.querySelector('input[type=color]'); if (g) g.tabIndex = -1; };
    const pick = (h) => { this.setState({ cv: FH(h), cvErr: '' }); setTimeout(() => this.ceCommit(), 80); };
    const build = (i) => { const r = i.getBoundingClientRect(), P = document.createElement('div'); P.id = 'cl-pk'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', '색 고르기'); P.setAttribute('data-cedd', '1');
      P.setAttribute('style', 'position:fixed;left:' + Math.round(r.left) + 'px;top:' + Math.round(r.bottom + 6) + 'px;z-index:2000;user-select:none'); try { P.style.fontFamily = getComputedStyle(i).fontFamily; } catch (e) { /* 기본 글꼴 */ }
      P.addEventListener('mousedown', (e) => { if (!(e.target.closest && e.target.closest('input[type=color],label'))) e.preventDefault(); });   /* 입력 칸의 포커스를 지킴(빼앗기면 입력 칸이 닫힘) */
      P.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-hex]'); if (b) pick(b.getAttribute('data-hex').toUpperCase()); });
      P.addEventListener('input', (e) => { if (e.target.type === 'color') { P._busy = 1; this.setState({ cv: FH(e.target.value.toUpperCase()), cvErr: '' }); } });   /* RGB 고르는 동안은 칸 값만 따라감(고르기 창은 그대로) */
      P.addEventListener('change', (e) => { if (e.target.type === 'color') { P._busy = 0; pick(e.target.value.toUpperCase()); } });
      document.body.appendChild(P); paint(P);
      const b = P.getBoundingClientRect(); if (b.bottom > innerHeight - 8 && r.top - 6 - b.height > 8) P.style.top = Math.round(r.top - 6 - b.height) + 'px'; return P; };
    const tick = () => { const c = this.state && this.state.ce, i = document.querySelector('input[data-ce]'), pk = document.getElementById('cl-pk');
      if (!c || c.ghost || !this.colPick(c.a) || !i) { rm(); last = null; return; }
      if (last === i && pk) { if (!pk._busy && pk._k !== key()) paint(pk); return; }   /* 입력 칸에 코드를 치면 창도 따라감 */
      last = i; rm(); build(i); };
    const hid = () => { try { return !!(window.frameElement && window.frameElement.offsetParent === null); } catch (e) { return false; } };
    let lt = null; const later = () => { clearTimeout(lt); lt = setTimeout(() => { if (!hid()) tick(); }, 150); };
    new MutationObserver(() => { if (!hid()) tick(); later(); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('input', later, true); document.addEventListener('focusin', later, true); }
`;
