// 입구 › 관 선택(C-S02) 그리기 — build-app.cjs 가 입구 글(paint 안, 로그인 뒤 · 관이 정해지기 전)에 그대로 끼워 넣음. 여기만 고치면 입구에 반영.
// 쓰는 값: G · S · BRS · gEl · profHtml · syncBrs · GP · heroB(왼쪽 사진) · bList(관 목록 · 쪽 · 찾기) · phDlg(사진 변경 창) (입구 스크립트 안 이름). 마크업은 입구 부품 GP.* 만(규칙 5-13)
  syncBrs();   // 꼬리표 '관 선택 · 관이 하나여도 거침'은 화면에서 뺌(대표 261213 — 개발자용). 관이 하나여도 이 화면을 거치는 규칙은 그대로(paint)
  gEl.innerHTML=GP.page(heroB(),
  GP.bcol(GP.bhead('하다학원','어느 관으로 들어가시겠습니까?','마지막으로 쓴 관이 맨 위에 옵니다.')+bList()+
  GP.bnote('고르면 그 관으로 열립니다. 들어간 뒤에는 왼쪽 위 학원 칸에서 관을 바꿀 수 있습니다.')))+
  phDlg()+profHtml();
  if(!gEl.contains(document.activeElement)){ gEl.tabIndex=-1; gEl.focus({preventScroll:true}); }   // 뒤에 숨은 앱 화면(iframe)이 포커스를 쥐고 있으면 ←/→ · Esc가 입구에 안 옴
