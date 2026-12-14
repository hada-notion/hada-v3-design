  // ── 청구 상태 · 미납 판정 공용 길(대표 작업 261213 "같은 이름 = 같은 계산") ── 메뉴 폴더 밖 공용 lib: 수강료 · 청구서 · 홈 대시 · 홈 › 관 현황이 같이 부름(따로 세지 않음)
  // 청구 상태 이름 창구(대표 261211): 저장 값은 서버 모양 그대로 확정 · 완납 · 취소, 화면 이름(서버 6값 중 청구 전 · 미납 · 완납 · 취소, 대표 261212)은 이 한 곳에서만 바꿈
  billStView(st) { return ({ '확정 전': '청구 전', '확정': '미납', '완납': '완납', '취소': '취소' })[st] || st; }
  // 청구 상태 한 규칙(6-04): 서버 값 → 화면 이름은 billStView 한 곳, 화면 이름 → 뜻(칩 색)은 여기 한 곳. 청구 전 = 기본 · 미납 = 상태-경고 · 완납 = 상태-정상 · 취소 = 상태-비활성(글자-보조). 줄긋기 = billStStrike(셀에 적용하는 길은 엔진 몫 — 6-04 질문)
  billStChip(st) { const v = this.billStView(st), S = this.STONE(); return ({ '청구 전': this.optClr('기본'), '미납': S.경고.slice(2, 4), '완납': this.optClr('초록') || S.정상.slice(2, 4), '취소': S.비활성.slice(2, 4) })[v] || this.optClr('기본'); }
  billStStrike(st) { return this.billStView(st) === '취소'; }
  // 확정 청구 저장(hada-v3-bill, 수강료 확정이 채움 — 서버 연결 때 = bills) 전체. 저장이 없으면 빈 목록
  billAll() { let o = null; try { o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-bill')) || 'null'); } catch (e) { o = null; } return o && Array.isArray(o.L) ? o.L.slice() : []; }
  // 미납 = 화면 이름(billStView)이 '미납'인 청구(받은 돈이 모자란 부분 납부 포함 — 확정 그대로). 완납 · 취소는 뺌
  billUnpaidList(br) { const inBr = br && this.lcBrIs ? this.lcBrIs(br) : null; return this.billAll().filter((b) => this.billStView(b.st) === '미납' && (!inBr || inBr(b.cls))); }   /* br 주면 그 관 몫 = 청구의 클래스(cls)가 속한 관(lesson-count lcBrOf와 같은 규칙 — 클래스에 관 값이 없으면 첫 운영 관) */
  billUnpaidCount(br) { return this.billUnpaidList(br).length; }
  // 남은 금액 = 청구액 − 받은 돈(0 아래로 안 감). 미납 합계 · 수강료 탭이 같이 씀
  billLeft(b) { return Math.max((Number(b && b.amt) || 0) - (Number(b && b.got) || 0), 0); }
  // 청구 메모 선언(부품 note, 장 C-P53) — 수강료 · 청구·결제가 같이 씀. 저장 hada-v3-bn · 강사 · 조교 = 안 보임 · 실장 = 고침만(지움 불가)
  billNoteDecl() { return { key: 'hada-v3-bn', noun: '청구 메모', ph: '＋ 메모', deny: { all: ['강사', '조교'], trash: ['실장'] }, msg: { none: '확정한 뒤에 청구 메모를 적습니다 — 확정 전 줄은 아직 청구가 아닙니다', ro: '완납한 청구의 메모는 읽기만 합니다' } }; }
