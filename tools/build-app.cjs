// node tools/build-app.cjs
//  -> docs/index.html = 공용 로그인(C-S01·C-S02) + 화면 틀 자리
//  -> docs/app/<id>.html = 화면 하나(디자인 .dc.html 그대로 실행, 상태는 브라우저 저장)
// 메뉴를 누르면 그 메뉴를 가진 화면으로 넘어가고, 틀 상태(사이드바·채팅 등)는 함께 넘긴다.
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
const P = path.join(__dirname, "../project/"), DOCS = path.join(__dirname, "../docs/"), OUT = DOCS + "index.html";
// 앱에 들어간 화면: [id, 디자인 파일, 이 화면이 맡는 메뉴 [rs,ss] 목록]
const SCREENS = [
  ["stu", "Screens.dc.html", [[1, 0]]],   // 학생 > 학생 (C-S04 표)
  ["sched", "Sched.dc.html", [[0, 1]]],   // 운영 > 일정 (C-S05 캘린더)
  ["att", "Attendance.dc.html", [[2, 1]]],   // 수업 > 출결·보강 (C-S06 카드, C-P18)
];
const OWNER = {}; SCREENS.forEach(([id, , ms]) => ms.forEach(([a, b]) => { OWNER[a + "," + b] = id; }));
// 잠깐 상태(팝오버·끌기·선택)는 저장하지 않음
const TRANS = ["pop", "prof", "bell", "pres", "open", "search", "searchOn", "tsOn", "tsq", "prOpen", "prShow", "menu", "hm", "mm", "fm", "colDrag", "colRs", "colDx", "colSettle", "colB", "eDrag", "eDy", "eSettle", "eB", "dg", "dgA", "dgO", "ex", "undo", "adding", "plus", "selMsg", "showRes", "anc", "nwId", "replyTo", "rpick", "csOn", "csq", "csi", "vw", "none", "sel", "key", "cfg", "ask", "stack", "mode", "f_open", "f_adding", "nwu", "nt", "svK", "atT", "mkPop", "mkAsk", "flashNid", "mv", "cbFl", "am", "bk", "flashSet"];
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
window.addEventListener('message',e=>{ const d=e.data; if(!d||!d.hada||d.from) return;
  if('act' in d) active=!!d.act;
  if(d.goto){ lastKey=d.rs+','+d.ss; comp.setState(Object.assign({}, d.sync||{}, {rs:d.rs, ss:d.ss})); } });
draw(); send({ready:1, rs:comp.state.rs, ss:comp.state.ss});
})();
</script>`;
  html = html.replace("</head>", css + "</head>").replace(/<\/body>\s*<\/html>\s*$/, child + "</body></html>");
  html = html.replace(/<title>[^<]*<\/title>/, "<title>하다 학원관리 v3 · " + id + "</title>");
  fs.writeFileSync(DOCS + "app/" + id + ".html", html);
}
const S1 = fs.readFileSync(P + "C-S01-login.dc.html", "utf8");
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
.g-col{width:380px;display:flex;flex-direction:column;align-items:center;gap:28px}
.g-card{box-sizing:border-box;border:1px solid #E3E1DC;border-radius:12px;background:#FFFFFF;width:100%;padding:24px;display:flex;flex-direction:column;gap:14px}
.g-btn{height:48px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;gap:12px;font-size:15px;font-weight:500;color:#1F1E1B;cursor:pointer;font-family:inherit}
.g-btn:hover{background:#F1F4FB}
.g-err{padding:10px 12px;border-radius:8px;background:#FBE4E1;color:#9B2C20;font-size:13px;font-weight:500;line-height:1.6}
.g-test{display:flex;align-items:center;gap:8px;font-size:12px;color:#6B6962;padding:6px 10px;border:1px dashed #CFCCC5;border-radius:10px;background:#FFFFFF}
.g-test select{height:32px;border:1px solid #CFCCC5;border-radius:6px;padding:0 8px;font-size:13px;background:#FFFFFF;font-family:inherit}
.g-prof{position:absolute;right:32px;top:18px;height:44px;display:flex;align-items:center;gap:8px;padding:0 8px;cursor:pointer;border-radius:8px;border:0;background:transparent;font-family:inherit;color:inherit}
.g-prof:hover{background:#EFEEEB}
.g-aca{box-sizing:border-box;border:1px solid #E3E1DC;border-radius:12px;background:#FFFFFF;width:100%;min-height:72px;padding:12px 16px;display:flex;align-items:center;gap:14px;cursor:pointer;text-align:left;font-family:inherit;color:inherit}
.g-aca:hover{background:#F1F4FB}
.g-aca.on{border-color:#2F4FA8;background:#F4F6FC}
.g-ini{width:40px;height:40px;border-radius:10px;background:#E8EDF8;color:#2F4FA8;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;flex:none}
</style>`;
const frames = SCREENS.map(([id]) => `<iframe id="f-${id}" src="app/${id}.html" title="화면"></iframe>`).join("");
const gate = `<div id="gate" hidden></div>
<script>
(function(){
const KEY='hada-v3-app', CKEY='hada-v3-cur', IDS=${JSON.stringify(SCREENS.map(([id]) => id))};
let G={}; try{G=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){G={};}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const d=new Date(), TODAY=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const LOGO=${JSON.stringify(logo)}, GICON=${JSON.stringify(gicon)};
const ACAS=[['새','새봄학원',['본관','2관']],['한','한결학원',['본관']]];
const LERR={nouser:'이 Google 계정은 등록되어 있지 않습니다. 학원 관리자에게 초대를 요청하세요.',closed:'로그인 창이 닫혔습니다. 다시 시도해 주세요.',net:'연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.'};
const S={res:'ok',err:'',busy:false};
const gEl=document.getElementById('gate'), out=document.getElementById('out');
// 화면 전환
let cur=localStorage.getItem(CKEY); if(IDS.indexOf(cur)<0) cur=IDS[0];
const fr=id=>document.getElementById('f-'+id);
const post=(id,m)=>{ const f=fr(id); if(f&&f.contentWindow) f.contentWindow.postMessage(Object.assign({hada:1},m),'*'); };
function show(id){ cur=id; try{localStorage.setItem(CKEY,id);}catch(e){} IDS.forEach(x=>{ fr(x).classList.toggle('on',x===id); post(x,{act:x===id}); }); const f=fr(id); try{ f.focus(); f.contentWindow.focus(); }catch(e){} }
window.addEventListener('message',e=>{ const m=e.data; if(!m||!m.hada||!m.from) return;
  if(m.logout){ logout(); return; }
  if(m.ready){ post(m.from,{act:m.from===cur}); return; }
  if(m.go && IDS.indexOf(m.go)>=0 && m.from===cur){ post(m.go,{goto:1, rs:m.rs, ss:m.ss, sync:m.sync}); show(m.go); }
});
function seenTxt(v){ if(!v) return ''; if(v===TODAY) return ' · 최근 접속 오늘'; const p=v.split('-'); return ' · 최근 접속 '+(+p[1])+'월 '+(+p[2])+'일'; }
function paint(){
  const inApp=G.user&&G.aca;
  gEl.hidden=!!inApp; out.style.visibility=inApp?'visible':'hidden';
  if(inApp) return;
  if(!G.user){
    gEl.innerHTML='<span class="g-tag">로그인</span><div class="g-col"><div style="color:#1F1E1B">'+LOGO+'</div>'+
    '<div style="text-align:center;display:flex;flex-direction:column;gap:6px"><div style="font-size:22px;font-weight:700">학원 관리를 시작하세요</div><div style="font-size:14px;color:#6B6962;line-height:1.6">학원에서 초대받은 Google 계정으로 로그인합니다.</div></div>'+
    '<div class="g-card"><button type="button" class="g-btn" data-g="login">'+GICON+'<span>'+(S.busy?'로그인하는 중…':'Google 계정으로 계속하기')+'</span></button>'+(S.err?'<div role="alert" class="g-err">'+esc(S.err)+'</div>':'')+
    '<div style="font-size:12px;color:#6B6962;line-height:1.7;text-align:center">비밀번호는 만들지 않습니다. 계정 보안은 Google이 관리합니다.</div></div>'+
    '<label class="g-test">시험용 결과<select id="g-res" aria-label="로그인 결과 보기">'+[['ok','성공'],['nouser','등록 안 된 계정'],['closed','창을 닫음'],['net','연결 오류']].map(([v,l])=>'<option value="'+v+'"'+(S.res===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label></div>';
    return;
  }
  const last=G.lastAca||'새봄학원'; const list=ACAS.slice().sort((a,b)=>(b[1]===last)-(a[1]===last));
  gEl.innerHTML='<span class="g-tag">학원 선택 · 여러 학원에 속할 때만 (하나면 건너뜀)</span>'+
  '<button type="button" class="g-prof" data-g="logout" title="로그아웃"><span style="width:32px;height:32px;border-radius:50%;background:#2F4FA8;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">강</span><span style="font-size:13px;font-weight:500">강하다</span><span style="font-size:12px;color:#6B6962">로그아웃</span></button>'+
  '<div style="width:440px;display:flex;flex-direction:column;gap:16px"><div><div style="font-size:22px;font-weight:700">어느 학원으로 들어갈까요?</div><div style="font-size:13px;color:#6B6962;margin-top:4px">마지막으로 쓴 학원이 맨 위에 옵니다.</div></div>'+
  list.map(([ini,name,br])=>'<button type="button" class="g-aca'+(name===last?' on':'')+'" data-g="aca" data-v="'+esc(name)+'"><span class="g-ini">'+ini+'</span><span style="flex:1;display:flex;flex-direction:column;line-height:1.4"><span style="font-size:15px;font-weight:700">'+esc(name)+'</span><span style="font-size:13px;color:#6B6962">'+esc(br.join(' · '))+seenTxt((G.seen||{})[name])+'</span></span><span style="color:#6B6962" aria-hidden="true">›</span></button>').join('')+
  '<div style="font-size:12px;color:#6B6962;line-height:1.6">고르면 그 학원의 마지막 관으로 열립니다. 다른 계정으로 로그인하려면 로그아웃하세요.</div></div>';
}
function logout(){ G.user=null; G.aca=null; save(); paint(); }
window.hadaLogout=logout;
window.hadaResetScreen=()=>{ Object.keys(localStorage).filter(k=>k.indexOf('hada-v3-screen')===0||k===CKEY).forEach(k=>localStorage.removeItem(k)); location.reload(); };
gEl.addEventListener('click',e=>{const t=e.target.closest('[data-g]'); if(!t) return; const a=t.dataset.g;
  if(a==='login'){ if(S.busy) return; S.err=''; S.busy=true; paint(); setTimeout(()=>{S.busy=false; if(S.res!=='ok'){S.err=LERR[S.res]; paint(); return;} G.user='example@hada.test'; save(); paint();},600); }
  if(a==='logout') logout();
  if(a==='aca'){ G.aca=t.dataset.v; G.lastAca=t.dataset.v; G.seen=G.seen||{}; G.seen[t.dataset.v]=TODAY; save(); paint(); }
});
gEl.addEventListener('change',e=>{ if(e.target.id==='g-res'){ S.res=e.target.value; S.err=''; paint(); } });
show(cur); paint();
})();
</script>`;
const page = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>하다 학원관리 v3 · 프로토타입</title>${helm}${css}</head><body><div id="out">${frames}</div>${gate}</body></html>`;
fs.writeFileSync(OUT, page); console.log("ok", page.length, SCREENS.map(([id]) => id).join(","));
