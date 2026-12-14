  // ○좁은꼴
  // ── 좁은 꼴 공통(대표 261214 · 보조창 = 개별 페이지의 축소형): 화면마다 따로 그린 축소 디자인 없이 공용 보기마다 '좁은 꼴' 하나. 본문 폭이 값 이름 본문폭-좁은-끝보다 좁으면(보조창 380 · 휴대폰은 늘 좁음) 저절로 그 꼴.
  //   narrow(폭?) = 판정 한 곳 — 폭을 주면 그 폭(보조창 안 같은 앱의 좁은 칸), 안 주면 본문 폭 = 창 폭(끼운 iframe 앱이면 iframe 폭). 처음 부를 때 크기가 바뀌는지 지켜보다 html[data-narrow]를 달고 · 경계를 넘으면 다시 그림(CSS는 이 표지나 컨테이너 쿼리로).
  //   두 줄 줄(rowsToLines · narrowLines · 접힘 · 요약)은 narrow-rows.js(2-3-2)가 맡음 — 여기는 판정과 표지만.  //   명세 칸(spec-keys 등록됨): narrow = { t: 이름 칸 이름, s: [주요 칸 이름들], b: { 칸: 이름, ex: [예외 값들] } } — 모두 선택(쓰는 곳 = narrow-rows.js).
  narrowEnd() { return ⟦값:본문폭-좁은-끝⟧; }   /* 좁은 꼴 시작 폭(값 이름 본문폭-좁은-끝) — 앞 주석 줄에 붙어 있던 정의를 빼냄 */
  narrow(w) {
    const L = this.narrowEnd(); if (w != null) return w < L; if (typeof window === 'undefined') return false;
    if (!this._nwWatch) { this._nwWatch = 1; const ap = () => { const n = window.innerWidth < L; if (document.documentElement.hasAttribute('data-narrow') !== n) { if (n) document.documentElement.setAttribute('data-narrow', '1'); else document.documentElement.removeAttribute('data-narrow'); if (this._nwState !== undefined && this._nwState !== n) { try { this.setState({}); } catch (e) { /* 다음 그리기에 */ } } } this._nwState = n; }; ap(); window.addEventListener('resize', ap); }
    return window.innerWidth < L;
  }
  // ●좁은꼴
