// node tools/build-app.cjs  -> docs/index.html = 공용 로그인(C-S01·C-S02) + 공용 틀·학생 표(C-S04 Screens.dc.html 그대로 실행, 상태는 브라우저 저장)
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
const P = path.join(__dirname, "../project/"), OUT = path.join(__dirname, "../docs/index.html");
const tmp = path.join(os.tmpdir(), "frame-live.html");
const r = cp.spawnSync("node", [path.join(__dirname, "live.cjs"), P + "Screens.dc.html", tmp], { encoding: "utf8" });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
let html = fs.readFileSync(tmp, "utf8");
const S1 = fs.readFileSync(P + "C-S01-login.dc.html", "utf8");
const logo = S1.match(/<svg width="217"[\s\S]*?<\/svg>/)[0];
const gicon = S1.match(/<svg width="20" height="20" viewBox="0 0 48 48"[\s\S]*?<\/svg>/)[0];
const css = `<style id="app-gate-css">
html,body{height:100%;overflow:hidden}
#out>div:first-child{height:100vh!important;max-width:none!important}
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
body[data-built="0"] [aria-label="화면 머리(제목·탭·도구)"]>div:nth-child(2),body[data-built="0"] [aria-label="화면 머리(제목·탭·도구)"]>div:first-child>span:last-child{visibility:hidden}
body[data-built="0"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]>*{display:none!important}
body[data-built="0"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]::before{content:"이 화면은 다음 차례에 채웁니다";margin:48px auto;color:#6B6962;font-size:14px}
.g-ini{width:40px;height:40px;border-radius:10px;background:#E8EDF8;color:#2F4FA8;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;flex:none}
</style>`;
const gate = `<div id="gate" hidden></div>
<script>
(function(){
const KEY='hada-v3-app';
let G={}; try{G=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){G={};}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const d=new Date(), TODAY=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const LOGO=${JSON.stringify(logo)}, GICON=${JSON.stringify(gicon)};
const ACAS=[['새','새봄학원',['본관','2관']],['한','한결학원',['본관']]];
const LERR={nouser:'이 Google 계정은 등록되어 있지 않습니다. 학원 관리자에게 초대를 요청하세요.',closed:'로그인 창이 닫혔습니다. 다시 시도해 주세요.',net:'연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.'};
const S={res:'ok',err:'',busy:false};
const gEl=document.getElementById('gate'), out=document.getElementById('out');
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
gEl.addEventListener('click',e=>{const t=e.target.closest('[data-g]'); if(!t) return; const a=t.dataset.g;
  if(a==='login'){ if(S.busy) return; S.err=''; S.busy=true; paint(); setTimeout(()=>{S.busy=false; if(S.res!=='ok'){S.err=LERR[S.res]; paint(); return;} G.user='example@hada.test'; save(); paint();},600); }
  if(a==='logout') logout();
  if(a==='aca'){ G.aca=t.dataset.v; G.lastAca=t.dataset.v; G.seen=G.seen||{}; G.seen[t.dataset.v]=TODAY; save(); paint(); }
});
gEl.addEventListener('change',e=>{ if(e.target.id==='g-res'){ S.res=e.target.value; S.err=''; paint(); } });
// 화면 상태를 브라우저에 저장(학생 수정 lx·보기 설정 cf·메뉴 위치 등), 열려 있던 팝오버·끌기 같은 잠깐 상태는 빼고
const SKEY='hada-v3-screen', VER=1;
const TRANS=['pop','prof','bell','pres','open','search','searchOn','tsOn','tsq','prOpen','prShow','menu','hm','mm','colDrag','colRs','colDx','colSettle','colB','eDrag','eDy','eSettle','eB','dg','dgA','dgO','ex','undo','adding','plus','selMsg','showRes','anc','nwId','replyTo','rpick','csOn','csq','csi','vw','none','sel','key'];
try{ const sv=JSON.parse(localStorage.getItem(SKEY)||'null'); if(sv&&sv.v===VER&&sv.s){ TRANS.forEach(k=>delete sv.s[k]); if(sv.s.lx&&Array.isArray(sv.s.lx.add)) sv.s.lx.add=sv.s.lx.add.filter(x=>String(x.name||'').trim()); Object.assign(comp.state, sv.s); } }catch(e){}
const BUILT=[[1,0]]; const mark=()=>{ const st=comp.state; const rs=st.rs??1, ss=st.ss??0; document.body.dataset.built=BUILT.some(([a,b])=>a===rs&&b===ss)?'1':'0'; };
const oDraw=draw; draw=function(){ oDraw(); mark(); };
let svT=null; const persist=()=>{ clearTimeout(svT); svT=setTimeout(()=>{ try{ const o={}; Object.keys(comp.state).forEach(k=>{ if(!TRANS.includes(k)) o[k]=comp.state[k]; }); localStorage.setItem(SKEY, JSON.stringify({v:VER,s:o})); }catch(e){} },300); };
const oSet=comp.setState.bind(comp); comp.setState=function(o,cb){ oSet(o,cb); persist(); };
window.hadaResetScreen=()=>{ localStorage.removeItem(SKEY); location.reload(); };
// 틀의 로그아웃을 공용 로그인으로 잇기
const orig=comp.renderVals.bind(comp);
comp.renderVals=function(){ const v=orig(); v.outPick=()=>logout(); return v; };
document.addEventListener('click',e=>{ const m=e.target.closest('[role="menuitem"]'); if(m && /로그아웃/.test(m.textContent)) logout(); },true);
draw(); paint();
})();
</script>`;
html = html.replace("</head>", css + "</head>").replace(/<\/body>\s*<\/html>\s*$/, gate + "</body></html>");
html = html.replace(/<title>[^<]*<\/title>/, "<title>하다 학원관리 v3 · 프로토타입</title>");
fs.writeFileSync(OUT, html); console.log("ok", html.length);
