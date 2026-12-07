// node tools/build-app.cjs
//  -> docs/index.html = 공용 로그인·관 선택(C-S01·C-S02) + 화면 틀 자리
//  -> docs/app/<id>.html = 화면 하나(디자인 .dc.html 그대로 실행, 상태는 브라우저 저장)
// 메뉴를 누르면 그 메뉴를 가진 화면으로 넘어가고, 틀 상태(사이드바·채팅 등)는 함께 넘긴다.
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
const P = path.join(__dirname, "../project/"), DOCS = path.join(__dirname, "../docs/"), OUT = DOCS + "index.html";
// 앱에 들어간 화면: [id, 디자인 파일, 이 화면이 맡는 메뉴 [rs,ss] 목록]
const SCREENS = [
  ["stu", "Screens.dc.html", [[1, 0]]],   // 학생 > 학생 (C-S04 표)
  ["enr", "Enroll.dc.html", [[1, 1]]],   // 학생 > 등록 (학생 표 엔진, 한 줄 = 등록 한 건, tools/gen-enroll.cjs)
  ["dash", "Dash.dc.html", [[0, 0], [4, 2]]],   // 운영 > 홈 · 재무 > 손익 (대시보드, tools/gen-dash.cjs)
  ["cls", "Classes.dc.html", [[2, 3]]],   // 수업 > 클래스 (학생 표 엔진, 한 줄 = 클래스 하나, tools/gen-class.cjs)
  ["sched", "Sched.dc.html", [[0, 1]]],   // 운영 > 일정 (C-S05 캘린더)
  ["att", "Attendance.dc.html", [[2, 1]]],   // 수업 > 출결 (C-S06 카드, C-P18)
  ["base", "Base.dc.html", [[6, 0]]],   // 설정 > 기준 정보 (학생 표 엔진, tools/gen-base.cjs)
  ["bitem", "BillItems.dc.html", [[6, 1]]],   // 설정 > 청구 항목 (학생 표 엔진, tools/gen-base.cjs)
  ["set", "Settings.dc.html", [[6, 2], [6, 3], [6, 4]]],   // 설정 5개 (tools/gen-settings.cjs, 과제 261208-v3설정페이지)
];
// DB 표 화면들(학생 표 엔진, tools/gen-db.cjs · db-specs.cjs) — 메뉴 순서대로 뒤에 붙임
require("./db-specs.cjs").forEach((sp) => SCREENS.push([sp.id, sp.file, [sp.m]]));
const OWNER = {}; SCREENS.forEach(([id, , ms]) => ms.forEach(([a, b]) => { OWNER[a + "," + b] = id; }));
// 잠깐 상태(팝오버·끌기·선택)는 저장하지 않음
const TRANS = ["pop", "prof", "bell", "pres", "open", "search", "searchOn", "tsOn", "tsq", "prOpen", "prShow", "menu", "hm", "mm", "fm", "colDrag", "colRs", "colDx", "colSettle", "colB", "eDrag", "eDy", "eSettle", "eB", "dg", "dgA", "dgO", "ex", "undo", "adding", "plus", "selMsg", "showRes", "anc", "nwId", "replyTo", "rpick", "csOn", "csq", "csi", "vw", "none", "sel", "key", "cfg", "ask", "stack", "mode", "f_open", "f_adding", "nwu", "nt", "svK", "atT", "mkPop", "mkAsk", "flashNid", "mv", "cbFl", "am", "bk", "flashSet", "popAt", "tHide", "tmOpen"];
// 화면을 넘어갈 때 함께 넘기는 틀 상태
const SYNC = ["wide", "side", "chat", "ctab", "openId", "added", "draft", "cs", "rres", "rexp", "resolved"];
fs.mkdirSync(DOCS + "app", { recursive: true });
let helm = "";
for (const [id, file] of SCREENS) {
  const tmp = path.join(os.tmpdir(), "app-" + id + ".html");
  const r = cp.spawnSync("node", [path.join(__dirname, "live.cjs"), P + file, tmp], { encoding: "utf8" });
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  let html = fs.readFileSync(tmp, "utf8");
  if (!helm) helm = html.slice(html.indexOf("</title>") + 8, html.indexOf("</head>"));
  const css = `<style id="app-css">
html,body{height:100%;overflow:hidden}
#out>div:first-child{height:100vh!important;max-width:none!important}
div:has(> label > select[aria-label="채팅 상태 보기"]){display:none!important}
body[data-built="0"] [aria-label="화면 머리(제목·탭·도구)"]>div:nth-child(2),body[data-built="0"] [aria-label="화면 머리(제목·탭·도구)"]>div:first-child>span:last-child,body[data-built="2"] [aria-label="화면 머리(제목·탭·도구)"]{visibility:hidden}
body[data-built="0"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]>*,body[data-built="2"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]>*{display:none!important}
body[data-built="0"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]::before{content:"이 화면은 다음 차례에 채웁니다";margin:48px auto;color:#6B6962;font-size:14px}
</style>`;
  const child = `<script>
(function(){
const ID=${JSON.stringify(id)}, SKEY='hada-v3-screen-'+ID, VER=1, OWNER=${JSON.stringify(OWNER)};
const TRANS=${JSON.stringify(TRANS)}, SYNC=${JSON.stringify(SYNC)};
const send=(m)=>{ try{ parent.postMessage(Object.assign({hada:1,from:ID},m),'*'); }catch(e){} };
try{ if(ID==='stu'&&!localStorage.getItem(SKEY)&&localStorage.getItem('hada-v3-screen')) localStorage.setItem(SKEY, localStorage.getItem('hada-v3-screen')); }catch(e){}
try{ const sv=JSON.parse((localStorage.getItem(SKEY)||'null').replace(/신규학생/g,'신규문의')); if(sv&&sv.v===VER&&sv.s){ TRANS.forEach(k=>delete sv.s[k]); if(sv.s.lx&&Array.isArray(sv.s.lx.add)) sv.s.lx.add=sv.s.lx.add.filter(x=>String(x.name||'').trim()); Object.assign(comp.state, sv.s); } }catch(e){}
let active=false, lastKey=null;
const mark=()=>{ const st=comp.state, k=st.rs+','+st.ss, own=OWNER[k];
  document.body.dataset.built = own===ID ? '1' : (own ? '2' : '0');
  if(active && own && own!==ID && k!==lastKey){ const sync={}; SYNC.forEach(x=>{ if(x in st) sync[x]=st[x]; }); send({go:own, rs:st.rs, ss:st.ss, sync}); }
  lastKey=k; };
const oDraw=draw; draw=function(){ oDraw(); mark(); };
let svT=null; const persist=()=>{ clearTimeout(svT); svT=setTimeout(()=>{ try{ const o={}; Object.keys(comp.state).forEach(k=>{ if(!TRANS.includes(k)) o[k]=comp.state[k]; }); localStorage.setItem(SKEY, JSON.stringify({v:VER,s:o})); }catch(e){} },300); };
const oSet=comp.setState.bind(comp); comp.setState=function(o,cb){ oSet(o,cb); persist(); };
const orig=comp.renderVals.bind(comp); comp.renderVals=function(){ const v=orig(); v.outPick=()=>send({logout:1}); return v; };
document.addEventListener('click',e=>{ const m=e.target.closest('[role="menuitem"]'); if(m && /로그아웃/.test(m.textContent)) send({logout:1}); },true);
/* 사이드 메뉴 아래 [메뉴 편집] = 설정 > DB 관리 > 메뉴 편집 탭(대표 261208) */
document.addEventListener('click',e=>{ const b=e.target.closest('aside[aria-label="사이드 메뉴"] button'); if(!b || b.textContent.trim()!=='메뉴 편집') return; e.stopPropagation();
  const st=comp.state, sTab=Object.assign({}, st.sTab||{}, {4:1});
  if(ID==='set'){ comp.setState({rs:6, ss:4, sTab}); return; }
  const sync={}; SYNC.forEach(x=>{ if(x in st) sync[x]=st[x]; }); sync.sTab=sTab; lastKey='6,4'; send({go:'set', rs:6, ss:4, sync}); },true);
window.addEventListener('message',e=>{ const d=e.data; if(!d||!d.hada||d.from) return;
  if('act' in d) active=!!d.act;
  if('setCur' in d) comp.setState('f_cur' in comp.state ? {f_cur:d.setCur, f_open:false} : {cur:d.setCur, open:false});   // 관 칸: 틀 공용 화면은 f_cur, 학생 표 계열은 cur
  if(d.goto){ lastKey=d.rs+','+d.ss; comp.setState(Object.assign({}, d.sync||{}, {rs:d.rs, ss:d.ss})); } });
draw(); send({ready:1, rs:comp.state.rs, ss:comp.state.ss});
})();
</script>`;
  html = html.replace("</head>", css + "</head>").replace(/<\/body>\s*<\/html>\s*$/, child + "</body></html>");
  html = html.replace(/<title>[^<]*<\/title>/, "<title>하다 학원관리 v3 · " + id + "</title>");
  fs.writeFileSync(DOCS + "app/" + id + ".html", html);
}
const S1 = fs.readFileSync(P + "C-S01-login.dc.html", "utf8");
const PHOTOS = require("./photos.cjs");   // 예시 외관 그림(관별)
const logo = S1.match(/<svg width="217"[\s\S]*?<\/svg>/)[0];
const gicon = S1.match(/<svg width="20" height="20" viewBox="0 0 48 48"[\s\S]*?<\/svg>/)[0];
const css = `<style id="app-gate-css">
html,body{height:100%;margin:0;overflow:hidden}
#out{position:fixed;inset:0}
#out iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:none;background:#FFFFFF}
#out iframe.on{display:block}
#gate{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;background:#F7F7F5;color:#1F1E1B;font-family:'Noto Sans KR',system-ui,sans-serif;overflow:auto}
#gate[hidden]{display:none}
.g-tag{position:absolute;left:32px;top:28px;padding:3px 10px;border-radius:999px;background:#EFEEEB;font-size:12px;font-weight:500;color:#2E2D29}
.g-split{position:absolute;inset:0;display:flex}
.g-hero{position:relative;overflow:hidden;flex:0 0 50%;box-sizing:border-box;padding:56px 72px;display:flex;flex-direction:column;justify-content:space-between;background:#2F4FA8;color:#FFFFFF}
.g-ph{position:absolute;inset:0;background:center/cover no-repeat;opacity:0;transition:opacity .7s ease}
.g-ph.on{opacity:1}
.g-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(16,28,70,0.9) 0%,rgba(20,34,84,0.6) 30%,rgba(24,40,96,0.12) 55%,rgba(24,40,96,0) 100%)}
.g-hero.g-photo::after{display:none}
.g-hero.g-photo>*:not(.g-ph):not(.g-shade){position:relative}
.g-bot{display:flex;align-items:center;justify-content:space-between;gap:16px}
.g-cap{display:flex;align-items:center;gap:10px;font-size:12px;color:rgba(255,255,255,0.85)}
.g-dots{display:flex;gap:6px}
.g-dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,0.45);transition:width .3s,background .3s}
.g-dots i.on{width:18px;background:#FFFFFF}
@media (prefers-reduced-motion:reduce){.g-ph,.g-dots i{transition:none}}
.g-hero::after{content:"";position:absolute;right:-180px;bottom:-180px;width:520px;height:520px;border-radius:50%;border:72px solid rgba(255,255,255,0.06);pointer-events:none}
.g-logo svg{width:120px;height:auto;display:block}
.g-pitch{display:flex;flex-direction:column;gap:16px;max-width:460px}
.g-h1{font-size:40px;font-weight:700;line-height:1.3;letter-spacing:-0.01em}
.g-sub{font-size:16px;line-height:1.6;color:rgba(255,255,255,0.8)}
.g-feat{list-style:none;margin:24px 0 0;padding:0;display:flex;flex-direction:column;gap:20px}
.g-feat li{display:flex;align-items:center;gap:14px}
.g-feat li>span:last-child{display:flex;flex-direction:column;gap:2px}
.g-feat b{font-size:15px;font-weight:700}
.g-feat b+span{font-size:13px;color:rgba(255,255,255,0.75)}
.g-fi{width:40px;height:40px;flex:none;border-radius:10px;background:rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center}
.g-foot{font-size:12px;color:rgba(255,255,255,0.6)}
.g-side{position:relative;flex:1;display:flex;align-items:center;justify-content:center;overflow:auto}
.g-rlogo{display:none;color:#1F1E1B}
.g-hi{font-size:16px;color:rgba(255,255,255,0.8)}
.g-stats{display:flex;gap:12px;margin-top:28px}
.g-stat{flex:1;box-sizing:border-box;padding:16px 18px;border-radius:12px;background:rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:2px}
.g-stat b{font-size:28px;font-weight:700;line-height:1.2}
.g-stat span{font-size:13px;color:rgba(255,255,255,0.75)}
.g-nar{display:none}
@media (max-width:900px){.g-hero{display:none}.g-rlogo{display:block}.g-nar{display:block}}
.g-top{position:absolute;top:0;right:20px;height:55px;display:flex;align-items:center;z-index:6}
.g-prof{height:44px;display:flex;align-items:center;gap:8px;padding:0 6px;cursor:pointer;border-radius:8px;border:0;background:transparent;font-family:inherit;color:inherit}
.g-prof:hover,.g-prof[aria-expanded="true"]{background:#EFEEEB}
.g-ov{position:absolute;inset:0;z-index:5;border:0;background:transparent;cursor:default}
.g-menu{position:absolute;z-index:7;right:16px;top:56px;width:280px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px #E3E1DC;padding:6px;display:flex;flex-direction:column;text-align:left}
.g-mi{height:40px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;font-size:14px;border:0;background:transparent;font-family:inherit;color:inherit;cursor:pointer;text-align:left}
.g-mi:hover,.g-mi:focus-visible{background:#F1F4FB;outline:none}
.g-aca{box-sizing:border-box;border:1px solid #E3E1DC;border-radius:12px;background:#FFFFFF;width:100%;min-height:72px;padding:12px 16px;display:flex;align-items:center;gap:14px;cursor:pointer;text-align:left;font-family:inherit;color:inherit}
.g-aca:hover{background:#F1F4FB}
.g-aca.on{border-color:#2F4FA8;background:#F4F6FC}
.g-ini{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;flex:none}
.g-col{width:380px;display:flex;flex-direction:column;align-items:center;gap:28px}
.g-card{box-sizing:border-box;border:1px solid #E3E1DC;border-radius:12px;background:#FFFFFF;width:100%;padding:24px;display:flex;flex-direction:column;gap:14px}
.g-btn{height:48px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;gap:12px;font-size:15px;font-weight:500;color:#1F1E1B;cursor:pointer;font-family:inherit}
.g-btn:hover{background:#F1F4FB}
.g-err{padding:10px 12px;border-radius:8px;background:#FBE4E1;color:#9B2C20;font-size:13px;font-weight:500;line-height:1.6}
</style>`;
// 화면은 처음 열 때 불러옴(data-src → src) — 화면이 많아져도 첫 화면이 가볍게
// ?v=내용 지문: Pages가 10분 캐시(max-age=600)라 새로고침해도 옛 화면이 뜨던 것 막음 — 화면 파일이 바뀌면 주소가 바뀜(대표 261208)
const ver = (id) => require("crypto").createHash("sha1").update(fs.readFileSync(DOCS + "app/" + id + ".html")).digest("hex").slice(0, 8);
const frames = SCREENS.map(([id]) => `<iframe id="f-${id}" data-src="app/${id}.html?v=${ver(id)}" title="화면"></iframe>`).join("");
const gate = `<div id="gate" hidden></div>
<script>
(function(){
const KEY='hada-v3-app', CKEY='hada-v3-cur', IDS=${JSON.stringify(SCREENS.map(([id]) => id))};
let G={}; try{G=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){G={};}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO=${JSON.stringify(logo)}, GICON=${JSON.stringify(gicon)};
const LERR={nouser:'이 Google 계정은 등록되어 있지 않습니다. 학원 관리자에게 초대를 요청하세요.',closed:'로그인 창이 닫혔습니다. 다시 시도해 주세요.',net:'연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.'};
const S={res:'ok',err:'',busy:false};
const gEl=document.getElementById('gate'), out=document.getElementById('out');
// 화면 전환
let cur=localStorage.getItem(CKEY); if(IDS.indexOf(cur)<0) cur=IDS[0];
const fr=id=>document.getElementById('f-'+id);
const post=(id,m)=>{ const f=fr(id); if(f&&f.contentWindow) f.contentWindow.postMessage(Object.assign({hada:1},m),'*'); };
const PEND={}, READY={};   // 아직 안 불러온 화면에 보낼 이동(불러와서 ready가 오면 보냄)
const load=id=>{ const f=fr(id); if(f&&!f.getAttribute('src')&&f.dataset.src) f.setAttribute('src',f.dataset.src); };
function show(id){ cur=id; load(id); try{localStorage.setItem(CKEY,id);}catch(e){} IDS.forEach(x=>{ fr(x).classList.toggle('on',x===id); post(x,{act:x===id}); }); const f=fr(id); try{ f.focus(); f.contentWindow.focus(); }catch(e){} }
window.addEventListener('message',e=>{ const m=e.data; if(!m||!m.hada||!m.from) return;
  if(m.logout){ logout(); return; }
  if(m.ready){ READY[m.from]=1; if(G.br!=null) post(m.from,{setCur:G.br}); if(PEND[m.from]){ post(m.from,PEND[m.from]); delete PEND[m.from]; } post(m.from,{act:m.from===cur}); return; }
  if(m.go && IDS.indexOf(m.go)>=0 && m.from===cur){ const g={goto:1, rs:m.rs, ss:m.ss, sync:m.sync}; if(READY[m.go]) post(m.go,g); else PEND[m.go]=g; show(m.go); }
});
// 관 선택(C-S02): 로그인 뒤 관이 여러 개일 때만(하나면 paint에서 바로 들어감). 고른 관을 모든 화면 틀의 관 칸(cur)으로 넘김. -1 = 전체 관
const PH={0:${JSON.stringify(PHOTOS.uri(PHOTOS.main))},1:${JSON.stringify(PHOTOS.uri(PHOTOS.second))}};   // 관 번호 → 외관 사진(없는 관은 파랑 바탕)
const BRS=[[0,'본관','재원 42명 · 강사 6명','#E1EAFB','#2349A3'],[1,'2관','재원 28명 · 강사 4명','#DDF1E3','#1E6B3A'],[-1,'전체 관','모든 관 합계 · 재원 70명 · 강사 10명','#EFEEEB','#2E2D29']];
const d=new Date(), TODAY=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function seenTxt(v){ if(!v) return ''; if(v===TODAY) return ' · 최근 접속 오늘'; const p=v.split('-'); return ' · 최근 접속 '+(+p[1])+'월 '+(+p[2])+'일'; }
// 프로필: 앱 상단 틀(C-P03c)과 같은 자리·모양 — 높이 56 머리줄 가운데, 오른쪽 20, 펼침 메뉴 안에 로그아웃
const PI=d=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"></path></svg>';
function profHtml(){
  return '<div class="g-top"><button type="button" class="g-prof" data-g="prof" aria-haspopup="menu" aria-expanded="'+(S.prof?'true':'false')+'" aria-label="내 프로필 메뉴"><span style="width:32px;height:32px;border-radius:50%;background:#2F4FA8;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">강</span><span style="font-size:13px;font-weight:500;white-space:nowrap">강하다</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6962" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button></div>'+
  (S.prof?'<button type="button" class="g-ov" data-g="profx" aria-label="메뉴 닫기"></button><div class="g-menu" role="menu" aria-label="내 프로필">'+
  '<div style="display:flex;align-items:center;gap:12px;padding:10px 10px 12px"><span style="width:44px;height:44px;flex:none;border-radius:50%;background:#2F4FA8;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700">강</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4"><span style="font-size:15px;font-weight:700">강하다</span><span style="font-size:12px;color:#6B6962;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(G.user||'')+'</span></span><span style="padding:2px 8px;border-radius:6px;background:#E1EAFB;color:#2349A3;font-size:12px;font-weight:500">관리자</span></div>'+
  '<div style="margin:0 10px 6px;padding:8px 10px;border-radius:8px;background:#F7F7F5;font-size:12px;color:#6B6962;line-height:1.5">새봄학원 · 관을 고르기 전<br>Google 계정으로 로그인됨</div>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="profx">'+PI('M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z')+'내 프로필</button>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="profx">'+PI('M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0')+'알림 설정</button>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="profx">'+PI('M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01')+'도움말·문의</button>'+
  '<span style="height:1px;background:#EFEEEB;margin:6px 4px"></span>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="logout">'+PI('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9')+'로그아웃</button></div>':'');
}
function enterBr(v){ S.prof=false; G.br=v; G.lastBr=v; G.seenBr=G.seenBr||{}; G.seenBr[v]=TODAY; save(); IDS.forEach(x=>post(x,{setCur:v})); paint(); }
function paint(){
  // 관이 하나면 관 선택을 건너뛰고 그 관으로 바로 들어감(전체 관은 관이 2개 이상일 때만 뜻이 있음)
  const real=BRS.filter(b=>b[0]>=0);
  if(G.user&&G.br==null&&real.length===1){ enterBr(real[0][0]); return; }
  const inApp=!!G.user&&G.br!=null;
  gEl.hidden=!!inApp; out.style.visibility=inApp?'visible':'hidden';
  if(inApp) return;
  if(!G.user){
    gEl.innerHTML='<div class="g-split">'+'<aside class="g-hero"><div class="g-logo">'+LOGO+'</div><div class="g-pitch"><div class="g-h1">학원의 하루를<br>한 화면에서.</div><div class="g-sub">수업 · 출결 · 학부모 안내를 하나로 관리합니다.</div><ul class="g-feat"><li><span class="g-fi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4"></path></svg></span><span><b>출결 · 보강</b><span>등원 확인부터 보강 배정까지 한 번에</span></span></li><li><span class="g-fi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"></path></svg></span><span><b>수업 · 학습</b><span>클래스별 시간표와 진도 · 학습 기록</span></span></li><li><span class="g-fi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg></span><span><b>학부모 안내</b><span>알림톡 · 리포트는 담당자가 확인하고 보냅니다</span></span></li></ul></div><div class="g-foot">하다랩 · 학원관리</div></aside>'+
    '<div class="g-side"><span class="g-tag">로그인</span><div class="g-col"><div class="g-rlogo">'+LOGO+'</div>'+
    '<div style="text-align:center;display:flex;flex-direction:column;gap:6px"><div style="font-size:22px;font-weight:700">학원 관리를 시작하세요</div><div style="font-size:14px;color:#6B6962;line-height:1.6">학원에서 초대받은 Google 계정으로 로그인합니다.</div></div>'+
    '<div class="g-card"><button type="button" class="g-btn" data-g="login">'+GICON+'<span>'+(S.busy?'로그인하는 중…':'Google 계정으로 계속하기')+'</span></button>'+(S.err?'<div role="alert" class="g-err">'+esc(S.err)+'</div>':'')+
    '<div style="font-size:12px;color:#6B6962;line-height:1.7;text-align:center">비밀번호는 만들지 않습니다. 계정 보안은 Google이 관리합니다.</div></div>'+
    '</div></div></div>';
    return;
  }
  const last=G.lastBr==null?0:G.lastBr; const list=BRS.slice().sort((a,b)=>(b[0]===last)-(a[0]===last));
  const phs=BRS.filter(b=>PH[b[0]]); if(phs.length&&!phs.some(b=>b[0]===S.ph)) S.ph=(phs.find(b=>b[0]===last)||phs[0])[0];
  gEl.innerHTML='<div class="g-split"><aside class="g-hero'+(phs.length?' g-photo':'')+'">'+phs.map(b=>'<div class="g-ph'+(b[0]===S.ph?' on':'')+'" data-ph="'+b[0]+'" style="background-image:url(&quot;'+PH[b[0]]+'&quot;)"></div>').join('')+(phs.length?'<div class="g-shade"></div>':'')+'<div class="g-logo">'+LOGO+'</div><div class="g-pitch"><div class="g-hi">강하다님, 어서 오세요</div><div class="g-h1">새봄학원</div>'+
  '<div class="g-stats"><div class="g-stat"><b>'+BRS.filter(b=>b[0]>=0).length+'</b><span>관</span></div><div class="g-stat"><b>70</b><span>재원생</span></div><div class="g-stat"><b>10</b><span>강사</span></div></div></div><div class="g-bot"><div class="g-foot">하다랩 · 학원관리</div>'+(phs.length?'<div class="g-cap"><span class="g-capt">'+esc((BRS.find(b=>b[0]===S.ph)||[])[1]||'')+' 외관</span><span class="g-dots">'+phs.map(b=>'<i class="'+(b[0]===S.ph?'on':'')+'" data-ph="'+b[0]+'"></i>').join('')+'</span></div>':'')+'</div></aside>'+
  '<div class="g-side"><span class="g-tag">관 선택 · 관이 여러 개일 때만 (하나면 건너뜀)</span>'+
  '<div style="width:440px;display:flex;flex-direction:column;gap:16px"><div><div class="g-nar" style="font-size:13px;font-weight:500;color:#6B6962;margin-bottom:4px">새봄학원</div><div style="font-size:22px;font-weight:700">어느 관으로 들어갈까요?</div><div style="font-size:13px;color:#6B6962;margin-top:4px">마지막으로 쓴 관이 맨 위에 옵니다.</div></div>'+
  list.map(([v,name,meta,bg,ink])=>'<button type="button" class="g-aca'+(v===last?' on':'')+'" data-g="br" data-v="'+v+'"><span class="g-ini" style="background:'+bg+';color:'+ink+'">'+esc(name.slice(0,1))+'</span><span style="flex:1;display:flex;flex-direction:column;line-height:1.4"><span style="font-size:15px;font-weight:700">'+esc(name)+'</span><span style="font-size:13px;color:#6B6962">'+esc(meta)+seenTxt((G.seenBr||{})[v])+'</span></span><span style="color:#6B6962" aria-hidden="true">›</span></button>').join('')+
  '<div style="font-size:12px;color:#6B6962;line-height:1.6">고르면 그 관으로 열립니다. 들어간 뒤에는 왼쪽 위 학원 칸에서 관을 바꿀 수 있습니다.</div></div></div></div>'+
  profHtml();
}
function logout(){ S.prof=false; G.user=null; G.br=null; save(); paint(); }
window.hadaLogout=logout;
window.hadaResetScreen=()=>{ Object.keys(localStorage).filter(k=>k.indexOf('hada-v3-screen')===0||k===CKEY).forEach(k=>localStorage.removeItem(k)); location.reload(); };
gEl.addEventListener('click',e=>{const t=e.target.closest('[data-g]'); if(!t) return; const a=t.dataset.g;
  if(a==='login'){ if(S.busy) return; S.err=''; S.busy=true; paint(); setTimeout(()=>{S.busy=false; if(S.res!=='ok'){S.err=LERR[S.res]; paint(); return;} G.user='example@hada.test'; save(); paint();},600); }
  if(a==='logout') logout();
  if(a==='prof'){ S.prof=!S.prof; paint(); if(S.prof){ const f=gEl.querySelector('.g-mi'); if(f) f.focus(); } }
  if(a==='profx'){ S.prof=false; paint(); }
  if(a==='br') enterBr(+t.dataset.v);
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S.prof){ S.prof=false; paint(); const b=gEl.querySelector('.g-prof'); if(b) b.focus(); } });
// 외관 사진 넘김: 관 줄에 마우스·초점이면 그 관, 아니면 5초마다 다음 관(움직임 줄이기 설정이면 자동 넘김 없음)
function setPh(v){ if(!PH[v]||S.ph===v) return; S.ph=v; gEl.querySelectorAll('.g-ph,.g-dots i').forEach(e=>e.classList.toggle('on',+e.dataset.ph===v)); const c=gEl.querySelector('.g-capt'); const b=BRS.find(x=>x[0]===v); if(c&&b) c.textContent=b[1]+' 외관'; }
let phHold=false;
const phOver=e=>{ const t=e.target.closest&&e.target.closest('.g-aca[data-g="br"]'); if(!t) return; phHold=true; setPh(+t.dataset.v); };
const phOut=e=>{ const t=e.target.closest&&e.target.closest('.g-aca[data-g="br"]'); if(t && !(e.relatedTarget&&t.contains(e.relatedTarget))) phHold=false; };
gEl.addEventListener('mouseover',phOver); gEl.addEventListener('focusin',phOver); gEl.addEventListener('mouseout',phOut); gEl.addEventListener('focusout',phOut);
setInterval(()=>{ if(phHold||gEl.hidden||!gEl.querySelector('.g-ph')||matchMedia('(prefers-reduced-motion: reduce)').matches) return; const k=Object.keys(PH).map(Number); setPh(k[(k.indexOf(S.ph)+1)%k.length]); },5000);
show(cur); paint();
})();
</script>`;
const page = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>하다 학원관리 v3 · 프로토타입</title>${helm}${css}</head><body><div id="out">${frames}</div>${gate}</body></html>`;
fs.writeFileSync(OUT, page); console.log("ok", page.length, SCREENS.map(([id]) => id).join(","));
