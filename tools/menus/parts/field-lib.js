  // ○입력칸
  // ── 입력 칸 공용 부품(대표 261211 "추천대로 진행", 설계 결과\입력칸-공용부품-설계-261211.md): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   fieldMake(q, o): q = { id, label, kind('text'|'long'|'num'|'date'|'time'|'datetime'|'sel'|'chip'|'rel'), v?, ph?, opts?(sel · chip), suggest?[글](누르면 채움), req?, unit?, err? }
  //   칸 종류 목록(한 원천 — tools/slots-check.cjs가 이 줄을 읽고, fieldMake 안 k === '…'와 대조): text · long · num · date · time · datetime · sel · check · money · multi · secret · chip · rel
  //   o = { vals: {id: 값}, set(id, 값) } → 템플릿 한 칸 값(label · selOn · longOn · inOn · type · v · ph · opts · bd · errOn · err · unitOn · unit · sgOn · sg[{t,bg,ink,pick}] · chg)
  //   호스트(확인 창 · 새 줄 폼 · 보조창 · 칸 편집기)는 줄 값만 다르고 칸 코드는 이 함수 하나. 모양 한 벌: 높이 36 · 테두리 1px #CFCCC5(오류 #9B2C20) · 모서리 8 · 14px.
  // 한 줄 입력 칸의 겉모양 한 벌(테두리 색만 칸마다 달라 템플릿에서 `border:1px solid {{f.bd}}`를 뒤에 붙임): M = 확인 창 · 보조창(높이 36 · 좌우 10) / L = 새 줄 폼(높이 44 · 좌우 12). 모서리 8 · 14px · 파란 포커스 선은 공통.
  fieldInCss(sz) { const L = sz === 'L'; return 'box-sizing:border-box;height:' + (L ? 44 : 36) + 'px;padding:0 ' + (L ? 12 : 10) + 'px;border-radius:8px;font-size:14px;font-family:inherit;color:#1F1E1B;background:#FFFFFF;outline-color:⟦값:강조⟧;'; }
  // 보조창 값 줄을 눌러 고치는 중일 때의 한 줄 입력 칸(테두리 대신 2px 안쪽 파란 선 · 높이 44 · 모서리 6). 대표가 보는 모양은 그대로, 코드만 한 곳.
  fieldEditCss() { return 'display:block;width:100%;min-height:44px;box-sizing:border-box;padding:⟦값:간격-10⟧px ⟦값:간격-12⟧px;border:0;border-radius:6px;box-shadow:inset 0 0 0 2px ⟦값:강조⟧;background:#FFFFFF;color:#1F1E1B;font:inherit;line-height:22px;outline:0;'; }
  // 표 칸을 눌러 고치는 칸 편집기 입력 칸의 겉모양(칸 위에 띄우는 fixed 입력창). 위치·크기·테두리 색·후광·글자 크기는 칸마다 달라 템플릿이 따로 붙임. 모양은 그대로, 코드만 한 곳.
  fieldCellCss() { return 'box-sizing:border-box;margin:0;border-radius:6px;font-weight:500;font-family:inherit;background:#FFFFFF;color:#1F1E1B;outline:none;'; }
  // 검색 · 필터 · 채팅 칸의 겉모양 두 벌(크기 · 글자 크기 · 색은 칸마다 달라 템플릿이 따로 붙임). 모양은 그대로, 코드만 한 곳.
  //   fieldBareCss = 테두리 없는 투명 칸(바깥 상자가 테두리를 가진 검색줄: 메뉴 찾기 · 이 화면 검색 · 대화 안 검색) / fieldBoxCss = 테두리 칸(높이 36 · 테두리 1px #CFCCC5 · 모서리 8: 아이콘 찾기 · 보기 이름)
  fieldBareCss() { return 'flex:1;min-width:0;border:0;outline:none;background:transparent;font-family:inherit;'; }
  fieldBoxCss() { return 'box-sizing:border-box;height:36px;border:1px solid #CFCCC5;border-radius:8px;outline:0;font-family:inherit;'; }
  // 파일 고르기 부품(대표 261213 직접 그린 곳 교체 8): 화면이 <input type=file>을 직접 만들지 않고 이것만 부름. Full 바탕 화면도 이 블록(field-lib.js)을 꽂으면 씀.
  //   filePick({ accept: 'image/*' | ['pdf','hwp',…](확장자), multiple?, maxMB? }, (고른 파일들, 못 쓴 개수) => …) — 꼴 · 크기가 안 맞는 파일은 빼고 개수만 넘김
  //   imgShrink(파일, { max: 긴 변 px(흰 바탕) } | { square: 한 변 px(가운데 자름) }, (dataURL) => …) — 그림이 아니거나 못 읽으면 notice 후 부르지 않음
  filePick(o, done) { if (typeof document === 'undefined' || !document.createElement) return; const A = o && o.accept, ext = Array.isArray(A) ? A.map((t) => String(t).toLowerCase()) : null, img = A === 'image/*', max = ((o && o.maxMB) || 0) * 1048576, i = document.createElement('input'); i.type = 'file'; i.multiple = !!(o && o.multiple); i.accept = ext ? ext.map((t) => '.' + t).join(',') : (A || '');
    i.onchange = () => { const P = Array.from(i.files || []), ok = P.filter((p) => (!max || p.size <= max) && (!ext || ext.includes(String(p.name.split('.').pop()).toLowerCase())) && (!img || /^image\//.test(p.type || ''))); done(ok, P.length - ok.length); }; i.click(); }
  imgShrink(fl, o, done) { const say = (t) => { if (this.notice) this.notice(t); }; if (!fl || !/^image\//.test(fl.type || '')) { say('그림 파일만 올릴 수 있습니다(jpg · png · gif · webp)'); return; }
    const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); let u = '';
      if (o && o.square) { const S = o.square, m = Math.min(im.width, im.height); c.width = S; c.height = S; g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S); }
      else { const M = (o && o.max) || 800, k = Math.min(1, M / Math.max(im.width, im.height)); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); }
      try { u = c.toDataURL('image/jpeg', (o && o.q) || 0.82); if (o && o.maxKB) { let q = (o.q || 0.82), w = c.width, h = c.height; for (let n = 0; n < 8 && u.length * 0.75 > o.maxKB * 1024; n++) { if (q > 0.5) q -= 0.1; else { w = Math.max(1, Math.round(w * 0.8)); h = Math.max(1, Math.round(h * 0.8)); const d = document.createElement('canvas'); d.width = w; d.height = h; const dg = d.getContext('2d'); dg.fillStyle = '#FFFFFF'; dg.fillRect(0, 0, w, h); dg.drawImage(c, 0, 0, w, h); c.width = w; c.height = h; g.drawImage(d, 0, 0); } u = c.toDataURL('image/jpeg', q); } } } catch (e) { u = String(fr.result || ''); } done(u); };   /* maxKB = 바이트 한도까지 품질 → 크기 순으로 줄임(설정 폼 그림 300KB, 261213) */ im.onerror = () => say('그림을 읽지 못했습니다'); im.src = String(fr.result || ''); }; fr.readAsDataURL(fl); }
  //   kind 'chip' = 여러 값을 칩으로 고름(옵션 칩 한 벌 optChipCss · 값은 쉼표로 이음 — multi와 같은 꼴). opts가 없으면 suggest가 후보. one: true = 하나만, add: true = 후보 밖 값 직접 입력(Enter), col = 옵션 색을 따를 열 이름(optChip). 켠 칩 = 색, 끈 칩 = 흰 바탕 · 회색 테두리(대표 작업 261213, 라이브러리 학년)
  fieldMake(q, o) {
    if (this.relField) q = this.relField(q);   /* kind 'rel' = 관계 칸(rel-lib) — 후보를 opts로 채워 칩 칸으로 */
    const k = q.kind || 'text', sel = k === 'sel', lg = k === 'long', val = String((o.vals || {})[q.id] == null ? '' : o.vals[q.id]), err = q.err ? String(q.err) : '';
    const O = (q.opts || []).map((x) => (typeof x === 'object' ? { v: String(x.v), t: x.t == null ? String(x.v) : x.t } : { v: String(x), t: String(x) }));
    const SG = (q.suggest || []).map((t) => { const on = val === String(t); return { t: String(t), bg: on ? '⟦값:강조-연한바탕⟧' : '#EFEEEB', ink: on ? '⟦값:강조-진함⟧' : '#4A4842', pick: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id, String(t)); } }; });
    const ck = k === 'check', mn = k === 'money', mu = k === 'multi', yes = (t) => t === '1' || t === 'true' || t === 'on';
    const picked = mu ? val.split(',').filter((t) => t !== '') : [];
    const MU = mu ? O.map((x) => ({ t: x.t, on: picked.includes(x.v), tog: (e) => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); const nx = picked.includes(x.v) ? picked.filter((t) => t !== x.v) : picked.concat([x.v]); o.set(q.id, O.map((y) => y.v).filter((v) => nx.includes(v)).join(',')); } })) : [];
    const chp = k === 'chip' || k === 'rel', chV = chp ? val.split(',').map((t) => t.trim()).filter((t) => t !== '') : [], chO = chp ? (O.length ? O : (q.suggest || []).map((t) => ({ v: String(t), t: String(t) }))) : [], chAll = chO.concat(chV.filter((v) => !chO.some((x) => x.v === v)).map((v) => ({ v, t: v })));
    const chPut = (nx) => o.set(q.id, chAll.map((y) => y.v).concat(nx.filter((v) => !chAll.some((y) => y.v === v))).filter((v) => nx.includes(v)).join(','));
    const chCss = (this.optChipCss ? this.optChipCss('M') : 'display:inline-flex;align-items:center;box-sizing:border-box;height:24px;padding:0 8px;border-radius:6px;font-size:12px;font-weight:600;line-height:1;white-space:nowrap;') + 'border:0;font-family:inherit;cursor:pointer;';
    const CH = chAll.map((x) => { const on = chV.includes(x.v), cc = on ? ((q.col && this.optChip) ? this.optChip(q.col, x.v, ['⟦값:옵션-기본-바탕|글자⟧', '⟦값:옵션-파랑-글자⟧']) : ['⟦값:옵션-기본-바탕|글자⟧', '⟦값:옵션-파랑-글자⟧']) : ['#FFFFFF', '#6B6962'];
      return { t: x.t, on, css: chCss + 'background:' + cc[0] + ';color:' + cc[1] + ';box-shadow:' + (on ? 'none' : 'inset 0 0 0 1px #CFCCC5') + ';', tog: (e) => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); chPut(on ? chV.filter((v) => v !== x.v) : (q.one ? [x.v] : chV.concat([x.v]))); } }; });
    const sc = k === 'secret', shown = sc && (o.vals || {})[q.id + '~show'] === '1';   /* secret = 인증키 같은 가려 쓰는 칸: 기본 점으로 가림 · [보이기] · [붙여넣기] 단추(값은 다른 칸과 같이 ok(vals)로 넘어옴, 저장은 부르는 쪽 몫) */
    return { secOn: sc, showT: shown ? '가리기' : '보이기', showTog: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id + '~show', shown ? '' : '1'); },
      paste: (e) => { if (e && e.preventDefault) e.preventDefault(); const nc = typeof navigator !== 'undefined' && navigator.clipboard; if (nc && nc.readText) nc.readText().then((s) => o.set(q.id, String(s || '').trim())).catch(() => {}); },
      label: q.label + (q.req ? ' *' : ''), selOn: sel, longOn: lg, inOn: !sel && !lg && !ck && !mu && !chp,
      chOn: chp, ch: CH, chAddOn: chp && !!q.add, chAddPh: q.addPh || '직접 입력 후 Enter', chAddKey: (e) => { if (!e || e.key !== 'Enter') return; e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (e.isComposing) return;   /* Enter는 칩 넣기만 — 창의 Enter(다음 · 등록)로 새지 않게 */ const t = String(e.target.value || '').trim(); if (!t) return; e.target.value = ''; if (!chV.includes(t)) chPut(q.one ? [t] : chV.concat([t])); }, type: sc ? (shown ? 'text' : 'password') : k === 'num' ? 'number' : k === 'datetime' ? 'datetime-local' : (k === 'date' || k === 'time') ? k : 'text',
      v: mn ? (val.replace(/[^0-9]/g, '') === '' ? '' : Number(val.replace(/[^0-9]/g, '')).toLocaleString('ko-KR')) : val, ph: q.ph || '', opts: O, bd: err ? '#9B2C20' : '#CFCCC5', errOn: !!err, err, unitOn: !!q.unit || mn, unit: q.unit || (mn ? '원' : ''), sgOn: SG.length > 0 && !chp, sg: SG,
      ckOn: ck, ckV: ck && yes(val), ckTog: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id, yes(val) ? '' : '1'); }, muOn: mu, mu: MU, mode: mn ? 'numeric' : 'text',
      chg: (e) => { const t = e && e.target ? (ck ? (e.target.checked ? '1' : '') : e.target.value) : ''; o.set(q.id, mn ? String(t).replace(/[^0-9]/g, '') : t); } };
  }
  // ●입력칸
