  // ○옵션칩
  // ── 옵션 칩 한 벌(C-P40 · 대표 261211): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   M(기본) = 높이 24 · 좌우 8 · 모서리 6 · 12px/600 · 테두리 없음 · 말줄임 / S = 높이 20 · 좌우 6 · 모서리 5 · 11px/600.
  //   템플릿에서는 style="{{chipM}}background:바탕;color:글자" 처럼 앞에 붙여 씀(chipM · chipS 는 optMVals 가 매 그림마다 넣음). 옵션 목록 창(칸 · 기록 · 선택 목록 창)의 칩이 모두 이 한 곳.
  optChipCss(sz) { const S = sz === 'S'; return 'display:inline-flex;align-items:center;box-sizing:border-box;height:' + (S ? 20 : 24) + 'px;max-width:100%;padding:0 ' + (S ? 6 : 8) + 'px;border-radius:' + (S ? 5 : 6) + 'px;font-size:' + (S ? 11 : 12) + 'px;font-weight:⟦값:굵기-600⟧;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'; }
  // 점·띠 순한 색 한 벌(대표 261213 '흩어진 색을 부품으로', 2-1-12): 차트 색 10개(chPAL) · 캘린더 띠/점(MILD) · 새 일정 띠가 모두 이 표에서 가져감. 이름 → 색. 청록 · 황토는 캘린더 띠 전용(차트 10색에는 없음). 뒤 4개(주황-진함 · 보라-진함 · 파랑-분류 · 노랑-진함)는 메뉴 파일이 손으로 쓰던 값 — 가까운 값과 ΔE 4.8~17.8이라 합치지 않고 이름만 붙임.
  dotPal() { return { 파랑: '#8DABE8', 주황: '#E9A663', 초록: '#7BC495', 보라: '#B79BE2', 분홍: '#E58AB0', 노랑: '#E3C65C', 빨강: '#E58C82', 갈색: '#B79A7C', 회색: '#B7B5AE', 기본: '#D2D0CA', 청록: '#6FC2BB', 황토: '#E0BE55', '주황-진함': '#C9831A', '보라-진함': '#5B3A8C', '파랑-분류': '#8C9BE0', '노랑-진함': '#7A5B00', '주황-짙음': '#9A4A0A', '분홍-진함': '#A3265E', '주황-연함': '#FDEBD9', '빨강-진함': '#9B2C20', '회색-진함': '#6B6962', '파랑-진함': '#2F4FA8' }; }
  // ●옵션칩
