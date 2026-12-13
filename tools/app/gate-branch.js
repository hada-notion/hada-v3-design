// 입구 › 관 선택(C-S02) 그리기 — build-app.cjs 가 입구 글(paint 안, 로그인 뒤 · 관이 정해지기 전)에 그대로 끼워 넣음. 여기만 고치면 입구에 반영.
// 쓰는 값: G · S · BRS · PH · phUrl · esc · gEl · profHtml · syncBrs · GP (입구 스크립트 안 이름). 마크업은 입구 부품 GP.* 만(규칙 5-13)
  syncBrs(); const last=G.lastBr==null?0:G.lastBr; const list=BRS.slice().sort((a,b)=>(b[0]===last)-(a[0]===last));
  const phs=BRS.filter(b=>PH[b[0]]); if(phs.length&&!phs.some(b=>b[0]===S.ph)) S.ph=(phs.find(b=>b[0]===last)||phs[0])[0];
  gEl.innerHTML=GP.page(GP.bhero({phs:phs.map(b=>[b[0],phUrl(b[0])]),cur:S.ph,btn:phBtn(),hi:esc(G.name||'사용자')+'님, 어서 오세요',aca:'하다학원',n:BRS.filter(b=>b[0]>=0).length,capt:esc((BRS.find(b=>b[0]===S.ph)||[])[1]||'')+' 외관'}),
  GP.bcol(GP.bhead('하다학원','어느 관으로 들어가시겠습니까?','마지막으로 쓴 관이 맨 위에 옵니다.')+
  list.map(([v,name,meta,bg,ink])=>GP.aca({v,name,bg,ink,on:v===last,meta:esc(meta)+seenTxt((G.seenBr||{})[v])})).join('')+
  GP.bnote('고르면 그 관으로 열립니다. 들어간 뒤에는 왼쪽 위 학원 칸에서 관을 바꿀 수 있습니다.')),{tag:'관 선택 · 관이 하나여도 거침'})+
  profHtml();
