  // ── 보고안내 발송 확인(공용 보조창 슬롯 `send`, 대표 261211): 확인 창 → 보내기(시험 모드: 실제로 안 보냄) → 발송 이력(hada-v3-sendlog, 발송 이력 화면이 같이 읽음) → onSent 로 줄 단계를 넘김
  //   알림톡 보낼 수 있음 스위치(설정)는 서버 연결 때 읽음 — 그 전엔 켜진 것으로 본다(rpNotifOn). 연락처는 예시 번호(010-0000-000n)만, 학생 연락처 읽기는 서버 연결 때.
  // 알림 스위치 읽기 한 곳(설정이 내보내는 'hada-v3-notif' = {v:1, on:{설정 알림 이름:1|0}, kinds:{발송 종류:[설정 알림 이름들]}}): 종류가 kinds에 있으면 그 줄 중 하나라도 on===1일 때 켜짐 · 키가 없거나 kinds에 없는 종류는 켜짐(대표 261211 A안: 원본 = 설정, 보고안내는 읽기)
  rpNotifOn(kind) { try { const o = JSON.parse(localStorage.getItem('hada-v3-notif') || 'null'), L = o && o.kinds && o.kinds[kind]; if (!o || !o.on || !Array.isArray(L) || !L.length) return true; return L.some((n) => o.on[n] === 1); } catch (e) { return true; } }
  rpK(n) { return ((this.PS().cols.find((c) => c.name === n)) || {}).key; }
  rpTel(n) { let h = 0; String(n).split('').forEach((ch) => { h += ch.charCodeAt(0); }); return '010-0000-000' + (1 + (h % 9)); }
  rpSet(r, patch, status) { const k = String(this.rowKey(r)), LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = LX.ed || {}; LX.ed[k] = Object.assign({}, LX.ed[k] || {}, patch); if (status) { LX.mv = LX.mv || {}; LX.mv[k] = status; } this.setState({ lx: LX }); }
  rpSendWrap(s, mk, mkB) { const a = s.aside, b0 = a.blocks; a.blocks = (r, c, tab) => { const o = b0(r, c, tab); if (tab === '기록') return o; const m = mk(r), B = mkB ? mkB(r) : null, o2 = m ? Object.assign({}, o, { send: m }) : o; return B && B.length ? Object.assign({}, o2, { btns: (o2.btns || []).concat(B) }) : o2; }; return s; }
  rpSetMany(rows, status) { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.mv = LX.mv || {}; (rows || []).forEach((r) => { LX.mv[String(this.rowKey(r))] = status; }); this.setState({ lx: LX }); }
  rpToday() { return this.today().replace(/-/g, '.'); }
