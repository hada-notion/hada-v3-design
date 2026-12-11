  // ○입력칸
  // ── 입력 칸 공용 부품(대표 261211 "추천대로 진행", 설계 결과\입력칸-공용부품-설계-261211.md): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   fieldMake(q, o): q = { id, label, kind('text'|'long'|'num'|'date'|'time'|'datetime'|'sel'), v?, ph?, opts?(sel), suggest?[글](누르면 채움), req?, unit?, err? }
  //   o = { vals: {id: 값}, set(id, 값) } → 템플릿 한 칸 값(label · selOn · longOn · inOn · type · v · ph · opts · bd · errOn · err · unitOn · unit · sgOn · sg[{t,bg,ink,pick}] · chg)
  //   호스트(확인 창 · 새 줄 폼 · 보조창 · 칸 편집기)는 줄 값만 다르고 칸 코드는 이 함수 하나. 모양 한 벌: 높이 36 · 테두리 1px #CFCCC5(오류 #9B2C20) · 모서리 8 · 14px.
  // 한 줄 입력 칸의 겉모양 한 벌(테두리 색만 칸마다 달라 템플릿에서 `border:1px solid {{f.bd}}`를 뒤에 붙임): M = 확인 창 · 보조창(높이 36 · 좌우 10) / L = 새 줄 폼(높이 44 · 좌우 12). 모서리 8 · 14px · 파란 포커스 선은 공통.
  fieldInCss(sz) { const L = sz === 'L'; return 'box-sizing:border-box;height:' + (L ? 44 : 36) + 'px;padding:0 ' + (L ? 12 : 10) + 'px;border-radius:8px;font-size:14px;font-family:inherit;color:#1F1E1B;background:#FFFFFF;outline-color:#2F4FA8;'; }
  // 보조창 값 줄을 눌러 고치는 중일 때의 한 줄 입력 칸(테두리 대신 2px 안쪽 파란 선 · 높이 44 · 모서리 6). 대표가 보는 모양은 그대로, 코드만 한 곳.
  fieldEditCss() { return 'display:block;width:100%;min-height:44px;box-sizing:border-box;padding:11px 12px;border:0;border-radius:6px;box-shadow:inset 0 0 0 2px #2F4FA8;background:#FFFFFF;color:#1F1E1B;font:inherit;line-height:22px;outline:0;'; }
  fieldMake(q, o) {
    const k = q.kind || 'text', sel = k === 'sel', lg = k === 'long', val = String((o.vals || {})[q.id] == null ? '' : o.vals[q.id]), err = q.err ? String(q.err) : '';
    const O = (q.opts || []).map((x) => (typeof x === 'object' ? { v: String(x.v), t: x.t == null ? String(x.v) : x.t } : { v: String(x), t: String(x) }));
    const SG = (q.suggest || []).map((t) => { const on = val === String(t); return { t: String(t), bg: on ? '#E8EDF8' : '#EFEEEB', ink: on ? '#2349A3' : '#4A4842', pick: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id, String(t)); } }; });
    return { label: q.label + (q.req ? ' *' : ''), selOn: sel, longOn: lg, inOn: !sel && !lg, type: k === 'num' ? 'number' : k === 'datetime' ? 'datetime-local' : (k === 'date' || k === 'time') ? k : 'text',
      v: val, ph: q.ph || '', opts: O, bd: err ? '#9B2C20' : '#CFCCC5', errOn: !!err, err, unitOn: !!q.unit, unit: q.unit || '', sgOn: SG.length > 0, sg: SG,
      chg: (e) => o.set(q.id, e && e.target ? e.target.value : '') };
  }
  // ●입력칸
