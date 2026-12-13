  // ── 청구 상태 · 미납 판정 공용 길(대표 작업 261213 "같은 이름 = 같은 계산") ── 메뉴 폴더 밖 공용 lib: 수강료 · 청구서 · 홈 대시 · 홈 › 관 현황이 같이 부름(따로 세지 않음)
  // 청구 상태 이름 창구(대표 261211): 저장 값은 서버 모양 그대로 확정 · 완납 · 취소, 화면 이름(서버 6값 중 청구 전 · 미납 · 완납 · 취소, 대표 261212)은 이 한 곳에서만 바꿈
  billStView(st) { return ({ '확정 전': '청구 전', '확정': '미납', '완납': '완납', '취소': '취소' })[st] || st; }
  // 확정 청구 저장(hada-v3-bill, 수강료 확정이 채움 — 서버 연결 때 = bills) 전체. 저장이 없으면 빈 목록
  billAll() { let o = null; try { o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-bill')) || 'null'); } catch (e) { o = null; } return o && Array.isArray(o.L) ? o.L.slice() : []; }
  // 미납 = 화면 이름(billStView)이 '미납'인 청구(받은 돈이 모자란 부분 납부 포함 — 확정 그대로). 완납 · 취소는 뺌
  billUnpaidList(br, mon) { const inBr = br && this.lcBrIs ? this.lcBrIs(br) : null, mm = mon ? String(mon).replace(/-/g, '.').slice(0, 7) : ''; return this.billAll().filter((b) => this.billStView(b.st) === '미납' && (!inBr || inBr(b.cls)) && (!mm || String(b.mon || '').replace(/-/g, '.').slice(0, 7) === mm)); }   /* mon('2026.12') 주면 그 달 청구만 — 안 주면 거르지 않음(다른 화면 계산 그대로) */   /* br 주면 그 관 몫 = 청구의 클래스(cls)가 속한 관(lesson-count lcBrOf와 같은 규칙 — 클래스에 관 값이 없으면 첫 운영 관) */
  billUnpaidCount(br, mon) { return this.billUnpaidList(br, mon).length; }
  // 남은 금액 = 청구액 − 받은 돈(0 아래로 안 감). 미납 합계 · 수강료 탭이 같이 씀
  billLeft(b) { return Math.max((Number(b && b.amt) || 0) - (Number(b && b.got) || 0), 0); }
