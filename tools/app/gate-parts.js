// 입구 부품(로그인 · 처음 설정 · 배포 매뉴얼 읽기 · 불러오는 중) — build-app.cjs 가 입구 스크립트 앞(paint 위)에 그대로 끼워 넣음. 입구 화면은 이 부품만 불러 그린다(직접 마크업 금지, 공통틀표 규칙 5-13).
// 모양 = 입구 CSS .g-* (build-app.cjs). 서버 로그인 흐름(data-g · data-g-form · data-su · data-gkeep)은 부품이 이름을 그대로 넘김 — 이벤트는 입구 스크립트가 받음. 쓰는 값: LOGO · esc · SI (입구 스크립트 안 이름)
const GP={
  // 쪽: 왼쪽 소개(hero) + 오른쪽 내용. tall = 위에서부터 쌓는 긴 쪽, tag = 왼쪽 위 작은 꼬리표
  page:(hero,side,o)=>{ o=o||{}; return '<div class="g-split">'+hero+'<div class="g-side'+(o.tall?' g-tall':'')+'">'+(o.tag?'<span class="g-tag">'+o.tag+'</span>':'')+side+'</div></div>'; },
  // 왼쪽 소개 겉틀 하나: 앞(사진 등) · 로고 · 내용(pitch) · 아래. 로그인 소개(hero)와 관 선택 소개(bhero)가 같이 씀
  heroBox:(o)=>'<aside class="g-hero'+(o.photo?' g-photo':'')+'">'+(o.pre||'')+'<div class="g-logo">'+LOGO+'</div><div class="g-pitch">'+o.pitch+'</div>'+o.bot+'</aside>',
  hfoot:()=>'<div class="g-foot">하다랩 · 학원관리</div>',
  hero:()=>GP.heroBox({pitch:'<div class="g-h1">학원의 하루를<br>한 화면에서.</div><div class="g-sub">수업 · 출결 · 학부모 안내를 하나로 관리합니다.</div><ul class="g-feat">'+GP.feat('M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4','출결 · 보강','등원 확인부터 보강 배정까지 한 번에')+GP.feat('M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z','수업 · 학습','클래스별 시간표와 진도 · 학습기록')+GP.feat('M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z','학부모 안내','알림톡 · 리포트는 담당자가 확인하고 보냅니다')+'</ul>',bot:GP.hfoot()}),
  // 카메라 아이콘 하나(사진 단추 16 · 굵기 2, 앱 관 메뉴 외관 사진 줄 18 · 굵기 1.8)
  cam:(s,w)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>',
  feat:(d,b,t)=>'<li><span class="g-fi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"></path></svg></span><span><b>'+b+'</b><span>'+t+'</span></span></li>',
  // 내용 기둥: 기본 = 가운데 380, wide = 처음 설정 440(위아래 여백)
  col:(inner,wide)=>'<div class="g-col'+(wide?' g-w':'')+'">'+inner+'</div>',
  // 제목 + 설명. center = 가운데 맞춤(로그인), 아니면 왼쪽 맞춤 꽉 채움(처음 설정)
  head:(title,sub,center)=>'<div class="g-hd'+(center?' g-c':'')+'"><div class="g-hd-t">'+title+'</div><div class="g-hd-s">'+sub+'</div></div>',
  card:(inner,form)=>form?'<form class="g-card" data-g-form="'+form+'" novalidate>'+inner+'</form>':'<div class="g-card">'+inner+'</div>',
  // 입력 칸 한 줄: 이름표 + 칸 + 도움말. 칸 o = {id,type,value,su,ph,max,auto}
  input:(o)=>'<input id="'+o.id+'" class="g-in" type="'+o.type+'"'+(o.auto?' autocomplete="'+o.auto+'"':'')+(o.max?' maxlength="'+o.max+'"':'')+(o.ph?' placeholder="'+o.ph+'"':'')+' value="'+esc(o.value)+'" data-su="'+o.su+'">',
  field:(label,o,help)=>'<div class="g-fld"><label for="'+o.id+'">'+label+'</label>'+GP.input(o)+(help?GP.help(help):'')+'</div>',
  help:(t)=>'<span class="g-help">'+t+'</span>',
  err:(t)=>'<div role="alert" class="g-err">'+t+'</div>',
  ok:(t)=>'<div role="status" class="g-ok">'+t+'</div>',
  note:(html,center)=>'<div class="g-note'+(center?' g-c':'')+'">'+html+'</div>',
  // 단추: pri = 파란 주 단추, link = 아이콘 + 글 링크 단추, google = 구글 로그인 단추
  pri:(label,o)=>{ o=o||{}; return '<button type="'+(o.submit?'submit':'button')+'" class="g-pri"'+(o.g?' data-g="'+o.g+'"':'')+(o.off?' disabled':'')+'>'+label+'</button>'; },
  link:(icon,label,g,extra)=>'<button type="button" class="g-link" data-g="'+g+'"'+(extra||'')+'>'+SI(icon)+label+'</button>',
  google:(icon,label)=>'<button type="button" class="g-btn" data-g="login">'+icon+'<span>'+label+'</span></button>',
  // 체크 한 줄(로그인 유지)
  keep:(on,label)=>'<label class="g-keep"><input type="checkbox" data-gkeep'+(on?' checked':'')+' onchange="window.hadaSrv&&window.hadaSrv.keep(this.checked)">'+label+'</label>',
  // 아래 단추 줄(양 끝 맞춤) — 왼쪽이 없으면 빈 자리
  foot:(l,r)=>'<div class="g-fbar">'+(l||'<span></span>')+r+'</div>',
  // 바깥 주소 링크(새 창) · 줄 안 빈 칸(오른쪽으로 밀기)
  ext:(icon,label,href)=>'<a class="g-link" href="'+href+'" target="_blank" rel="noopener">'+SI(icon)+label+'</a>',
  grow:()=>'<span class="g-grow"></span>',
  // 작은 로고(좁은 폭에서만 보임) · 기다리는 글 한 줄
  rlogo:()=>'<div class="g-rlogo">'+LOGO+'</div>',
  wait:(t)=>'<p class="g-wait">'+t+'</p>',
  // 글 읽기 칸: 위 줄(돌아가기 · 원본 링크) + 본문
  read:(label,top,body)=>'<article class="g-read" aria-label="'+label+'"><div class="g-read-top">'+top+'</div>'+body+'</article>',
  // 여러 칸 입력(관 이름 등): 칸마다 지우기 단추(2칸 이상일 때) + 추가 단추. o = {id,label,vals,su,max,empty,del,add,addLabel,help}
  multi:(o)=>'<div class="g-fld"><span id="'+o.id+'">'+o.label+'</span><div class="g-brs" role="group" aria-labelledby="'+o.id+'">'+o.vals.map((b,i)=>'<span class="g-br"><input type="text" maxlength="'+o.max+'" aria-label="'+o.label+' '+(i+1)+'" value="'+esc(b)+'" data-su="'+o.su+'" data-i="'+i+'">'+(o.vals.length>1?'<button type="button" aria-label="'+esc(b||o.empty)+' 제거" data-g="'+o.del+'" data-i="'+i+'">×</button>':'')+'</span>').join('')+'<button type="button" class="g-add" data-g="'+o.add+'">'+o.addLabel+'</button></div>'+(o.help?GP.help(o.help):'')+'</div>',
  // 불러오는 중: 로고 + 상태 글. logo = 늘 로고(첫 껍데기 — build-app이 빌드 때 이 함수로 찍음), 아니면 좁은 폭에서만(서버 확인 중)
  loading:(t,logo)=>'<div class="g-load"><div class="'+(logo?'g-blogo':'g-rlogo')+'">'+LOGO+'</div><div role="status" class="g-load-t">'+t+'</div></div>',
  // 맞이 칸 숫자 칸들(C-P02 '화면 구성'): list = [[숫자, 이름], …] — 모르는 숫자는 부르는 쪽이 빼고 넘김
  stats:(l)=>l&&l.length?'<div class="g-stats">'+l.map(x=>'<div class="g-stat"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>':'',
  // 관 선택 왼쪽 소개: 가리키는 관의 외관 사진들(최대 3) · 그늘 · 사진 단추 · 로고 · 인사 · 학원 이름 · 숫자 칸(관 · 등록 학생 · 강사) · 아래(만든 곳 · '관 · 1/3' · 점). o = {phs:[[번호,url]], cur, btn, hi, aca, stats, capt}
  bhero:(o)=>GP.heroBox({photo:o.phs.length,pre:o.phs.map(p=>GP.ph(p[0],p[1],p[0]===o.cur)).join('')+(o.phs.length?'<div class="g-shade"></div>':'')+o.btn,pitch:'<div class="g-hi">'+o.hi+'</div><div class="g-h1">'+o.aca+'</div>'+GP.stats(o.stats),bot:'<div class="g-bot">'+GP.hfoot()+(o.phs.length?'<div class="g-cap"><span class="g-capt">'+o.capt+'</span><span class="g-dots"'+(o.phs.length<2?' hidden':'')+'>'+o.phs.map(p=>'<i class="'+(p[0]===o.cur?'on':'')+'" data-ph="'+p[0]+'"></i>').join('')+'</span></div>':'')+'</div>'}),
  // 관 선택(gate-branch.js)이 쓰는 칸: 기둥 · 머리(학원 이름 · 질문 · 설명) · 관 줄 · 아래 안내
  bcol:(inner)=>'<div class="g-bcol">'+inner+'</div>',
  bhead:(aca,title,sub)=>'<div><div class="g-nar g-bk">'+aca+'</div><div class="g-hd-t">'+title+'</div><div class="g-bs">'+sub+'</div></div>',
  // 관 줄 하나: 머리글자(관 색) + 이름 · 설명 + › . 데이터 값(관 색)만 CSS 변수로 넘김
  aca:(o)=>'<button type="button" class="g-aca'+(o.on?' on':'')+'" data-g="br" data-v="'+o.v+'"><span class="g-ini" style="--bg:'+o.bg+';--ink:'+o.ink+'">'+esc(o.name.slice(0,1))+'</span><span class="g-am"><span class="g-an">'+esc(o.name)+'</span><span class="g-ad">'+o.meta+'</span></span><span class="g-ac" aria-hidden="true">›</span></button>',
  bnote:(t)=>'<div class="g-bn">'+t+'</div>',
  // '전체 관 보기' 단추(대표 261213): 관 카드와 다른 단추 — 연한 바탕 · 테두리 없음 · 낮게, 왼쪽 grid 아이콘 + 글 + 오른쪽 작은 글. 늘 목록 맨 아래(쪽 점 아래) 고정
  allbr:(meta)=>'<button type="button" class="g-allbr" data-g="all">'+SI('M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z')+'<span class="g-allt">전체 관 보기</span><span class="g-allm">'+meta+'</span></button>',
  // 관 목록 칸(대표 261213): 줄 자리(.g-brows) + 아래 덧(찾기 · 쪽 점 · 전체 관 줄). 찾기 · 쪽을 바꾸면 줄 자리와 쪽 점만 다시 그림
  blist:(rows,extra)=>'<div class="g-blist"><div class="g-brows">'+rows+'</div>'+(extra||'')+'</div>',
  // 쪽 넘기기: ‹ · 점(사진 점과 같은 모양, 누르면 그 쪽) · ›  — ←/→ 키는 입구 스크립트가 받음
  pager:(n,cur)=>'<div class="g-bpgw"><div class="g-pg" role="group" aria-label="관 목록 쪽 '+(cur+1)+'/'+n+'"><button type="button" data-g="bpv" aria-label="이전 쪽"'+(cur<=0?' disabled':'')+'>‹</button><span class="g-dots">'+Array.from({length:n},(_,k)=>'<i class="'+(k===cur?'on':'')+'" data-g="bpg" data-p="'+k+'" title="'+(k+1)+'쪽"></i>').join('')+'</span><button type="button" data-g="bnx" aria-label="다음 쪽"'+(cur>=n-1?' disabled':'')+'>›</button></div></div>',
  bfind:(q)=>'<input type="search" class="g-bfind" data-gfind placeholder="관 이름 찾기" aria-label="관 이름 찾기" value="'+esc(q)+'">',
  bnone:(t)=>'<div class="g-bnone">'+t+'</div>',
  // 사진 변경 창(원장 · 실장): 관 하나 최대 3장 — 장마다 순서(‹ ›) · 빼기(×), 3장 아래면 추가 칸. urls = 그 관 사진 주소들
  phdlg:(name,urls)=>'<div class="g-dlg"><div class="g-dlgb" role="dialog" aria-modal="true" aria-label="'+esc(name)+' 외관 사진"><div class="g-dlgt">'+esc(name)+' 외관 사진</div><div class="g-dlgs">최대 3장 · 1번 사진이 대문에 먼저 나옵니다.</div><div class="g-ths">'+urls.map((u,i)=>'<div class="g-th" style="--ph:url(&quot;'+u+'&quot;)"><span class="g-thn">'+(i+1)+'</span><span class="g-thb"><button type="button" data-g="phmv" data-i="'+i+'" data-d="-1" aria-label="'+(i+1)+'번 사진 앞으로"'+(i===0?' disabled':'')+'>‹</button><button type="button" data-g="phmv" data-i="'+i+'" data-d="1" aria-label="'+(i+1)+'번 사진 뒤로"'+(i===urls.length-1?' disabled':'')+'>›</button><button type="button" data-g="phdel" data-i="'+i+'" aria-label="'+(i+1)+'번 사진 빼기">×</button></span></div>').join('')+(urls.length<3?'<button type="button" class="g-thadd" data-g="phadd">+ 사진 추가</button>':'')+'</div><div class="g-dlgf"><button type="button" data-g="phx">닫기</button></div></div></div>',
  // 외관 사진 한 장(데이터 값 = 사진 주소만 CSS 변수로)
  ph:(v,url,on)=>'<div class="g-ph'+(on?' on':'')+'" data-ph="'+v+'" style="--ph:url(&quot;'+url+'&quot;)"></div>',
  // 외관 사진 올리기 단추(사진 위 오른쪽 위) — 파일 고르기는 공용 부품(FP.filePick, build-app phPick)이라 자체 파일 칸 없음
  phbtn:(name,has)=>'<button type="button" class="g-phbtn" data-g="phup" title="이 관의 외관 사진을 바꿉니다(최대 3장 · 1번 사진 = 설정 학원정보 학원 사진)">'+GP.cam(16,2)+'<span class="g-phbtn-t">'+esc(name)+(has?' 사진 변경':' 사진 업로드')+'</span></button>',
  // 머리줄 오른쪽 자리(프로필 단추를 놓는 곳)
  top:(inner)=>'<div class="g-top">'+inner+'</div>',
  // 알림 띠 속(글 + 되돌리기). 띠 모양 = TOAST_CSS(엔진 알림 띠 원본)
  toast:(msg,undo)=>'<span>'+esc(msg)+'</span>'+(undo?'<button type="button">되돌리기</button>':'')
};
