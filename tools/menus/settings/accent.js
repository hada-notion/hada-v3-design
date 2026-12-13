
  // ── 학원 색(대표 261213) — 설정 › 환경 설정 맨 위. 학원 전체 값 하나(관별 아님). 저장 열쇠 'hada-v3-accent' = #RRGGBB(고른 색), 읽기 · 쓰기는 이 두 함수 한 곳(나중에 서버 칸이 생기면 이 둘만 바꿈) ──
  //   부품: 고르기 = tools/parts/color-pick-lib.js(COLORPICK.render, mode 'skin') · 계산 = values/skin-lib.js(SKIN.make) — 원문을 그대로 끼움(accent-libs.cjs). 겹침 거절(colorDup) 없음 — RGB 직접만 형식 검사 + 대비 보정
  accentGet() { try { const h = localStorage.getItem('hada-v3-accent'); return /^#[0-9a-fA-F]{6}$/.test(h || '') ? h.toUpperCase() : ''; } catch (e) { return ''; } }
  accentSet(hex) { const h = /^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex.toUpperCase() : ''; if (!h) return false;
    try { localStorage.setItem('hada-v3-accent', h); } catch (e) { if (this.flash) this.flash('저장하지 못했습니다'); return false; }
    this.accentApply(h); return true; }
  accLib() { if (this._accL) return this._accL; const D = __ACC_LIBS__; if (!window.SKIN) new Function(D.sk)(); if (!window.COLORPICK) new Function(D.cp)();
    const c = (n) => D.V.색[n], ca = (n, a) => { const x = parseInt(c(n).slice(1), 16); return 'rgba(' + (x >> 16) + ',' + ((x >> 8) & 255) + ',' + (x & 255) + ',' + a + ')'; };
    return (this._accL = { SK: window.SKIN, CP: window.COLORPICK, V: { c, ca, acc: D.V.강조 }, pal: D.pal, def: D.V.강조.강조, defSoft: D.V.강조.연한바탕 }); }
  accSoft(hex) { const L = this.accLib(), h = String(hex).toUpperCase(), p = L.pal.find((x) => x.dot === h); return h === L.def.toUpperCase() ? L.defSoft : p ? p.bg : undefined; }   /* 옵션 10색 = 그 색의 바탕 · 하다 파랑 = 값 층 연한 바탕 · 직접 고른 색 = 같은 색상에서 만듦 */
  accentApply(hex) { const L = this.accLib(), sk = L.SK.make(hex, this.accSoft(hex)); if (!sk) return; const base = String(hex).toUpperCase() === L.def.toUpperCase();
    const put = (d) => { try { const s = d.documentElement.style; [['--강조', sk.강조], ['--강조-연한바탕', sk.연한바탕], ['--강조-누름', sk.누름], ['--강조-위글자', sk.위글자]].forEach(([k, v]) => (base ? s.removeProperty(k) : s.setProperty(k, v))); } catch (e) { /* 다른 출처 화면은 건너뜀 */ } };
    const walk = (w) => { try { put(w.document); Array.from(w.document.querySelectorAll('iframe')).forEach((f) => { try { if (f.contentWindow) walk(f.contentWindow); } catch (e) { /* 건너뜀 */ } }); } catch (e) { /* 건너뜀 */ } };
    let top = window; try { top = window.top || window; } catch (e) { top = window; } walk(top); put(document); }   /* 열린 화면(틀 · iframe 여럿)의 강조 변수 4개를 한 번에 덮음 — 시작 때 읽어 덮는 한 줄은 틀(배포) 몫 */
  accLabel(hex) { const L = this.accLib(), h = String(hex).toUpperCase(), p = L.pal.find((x) => x.dot === h); return h === L.def.toUpperCase() ? '하다 파랑 ' + h : p ? p.name + ' ' + h : h; }
  accOpen(ev) { if (typeof document === 'undefined') return; const old = document.getElementById('acc-pk'); if (old) { old.remove(); return; }
    const L = this.accLib(), named = {}; L.pal.forEach((p) => { named[p.dot] = p.name; }); named[L.def.toUpperCase()] = '하다 파랑';
    const row = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget : ev && ev.target && ev.target.closest ? ev.target.closest('.bfr') : null, r = row ? row.getBoundingClientRect() : { left: 200, bottom: 160, top: 120 };
    let cur = this.accentGet() || L.def.toUpperCase(), msg = '', tone = '';
    const P = document.createElement('div'); P.id = 'acc-pk'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', '학원 색 고르기'); P.setAttribute('style', 'position:fixed;left:' + Math.max(8, Math.round(r.left + 162)) + 'px;top:' + Math.round(r.bottom + 6) + 'px;z-index:2000');
    try { P.style.fontFamily = getComputedStyle(row || document.body).fontFamily; } catch (e) { /* 기본 글꼴 */ }
    const draw = () => { const had = document.activeElement && document.activeElement.type === 'text' && P.contains(document.activeElement), sk = L.SK.make(cur, this.accSoft(cur));
      P.innerHTML = L.CP.render({ pal: L.pal, named, cur, mode: 'skin', skin: sk, msg: msg || (sk ? sk.메모 : ''), tone: msg ? tone : '' }, L.V);
      if (had) { const t = P.querySelector('input[type=text]'); if (t) { t.focus(); try { t.setSelectionRange(t.value.length, t.value.length); } catch (e) { /* 건너뜀 */ } } }
      const b = P.getBoundingClientRect(); if (b.bottom > innerHeight - 8 && r.top - 6 - b.height > 8) P.style.top = Math.round(r.top - 6 - b.height) + 'px'; };
    const pick = (h) => { cur = h; msg = ''; tone = ''; if (this.accentSet(h)) { draw(); this.setState({ envV: ((this.state || {}).envV || 0) + 1 }); } };
    P.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-hex]'); if (b) pick(b.getAttribute('data-hex').toUpperCase()); });
    P.addEventListener('input', (e) => { const t = e.target; if (t.type === 'text') { const v = t.value.trim(); if (/^#[0-9a-fA-F]{6}$/.test(v)) pick(v.toUpperCase()); else if (v.length >= 7 || (v.length && v[0] !== '#')) { msg = '#과 16진수 6자리(예 #1A2B3C)로 입력합니다'; tone = 'err'; draw(); } }
      else if (t.type === 'color') this.accentSet(t.value.toUpperCase()); });   /* RGB 끄는 동안은 앱 색만 따라가고 창은 그대로(네이티브 고르기 창이 닫히지 않게) */
    P.addEventListener('change', (e) => { if (e.target.type === 'color') pick(e.target.value.toUpperCase()); });
    const off = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !P.contains(e.target) && !(row && row.contains(e.target))) { P.remove(); document.removeEventListener('mousedown', off, true); document.removeEventListener('keydown', off, true); } };
    document.body.appendChild(P); draw(); setTimeout(() => { document.addEventListener('mousedown', off, true); document.addEventListener('keydown', off, true); }, 0); }
