  // ○옵션칩
  // ── 옵션 칩 한 벌(C-P40 · 대표 261211): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   M(기본) = 높이 24 · 좌우 8 · 모서리 6 · 12px/600 · 테두리 없음 · 말줄임 / S = 높이 20 · 좌우 6 · 모서리 5 · 11px/600.
  //   템플릿에서는 style="{{chipM}}background:바탕;color:글자" 처럼 앞에 붙여 씀(chipM · chipS 는 optMVals 가 매 그림마다 넣음). 옵션 목록 창(칸 · 기록 · 선택 목록 창)의 칩이 모두 이 한 곳.
  optChipCss(sz) { const S = sz === 'S'; return 'display:inline-flex;align-items:center;box-sizing:border-box;height:' + (S ? 20 : 24) + 'px;max-width:100%;padding:0 ' + (S ? 6 : 8) + 'px;border-radius:' + (S ? 5 : 6) + 'px;font-size:' + (S ? 11 : 12) + 'px;font-weight:⟦값:굵기-600⟧;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'; }
  // ●옵션칩
