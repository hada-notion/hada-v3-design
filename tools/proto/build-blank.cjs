// 빈 판(대표 261218 "코드 그대로 가져와서 · DB만 비어 있는 빈 것 · DB를 고를 수 있게만"):
//   실제 앱 표 화면(docs/app/currstd.html — 공용 표 · 보조창 · 개별 페이지 엔진 그대로)을 한 벌 복사해
//   명세(PS) · 메뉴 자리 · 저장 열쇠만 '고른 DB'로 바꿔 끼운다. 줄은 모두 비움(rows = []).
//   node tools/proto/build-blank.cjs   → docs/app/blank.html (생성물 — rebuild가 앱 추가 뒤에 부름, 손으로 고치지 않음)
// DB 목록 = 명세(tools/db-specs.cjs + tools/std/base-specs.cjs) 중 메뉴 자리(m)가 있는 것 — 같은 자리에 둘이면 화면(매니페스트)이 있는 쪽.
// 칩 · 고르기 창 모양 = tools/proto/blank-pick.html(값 이름으로). 고르기: ① 처음엔 DB 고르기 창 ② 왼쪽 메뉴를 누르면 그 자리의 DB로 바뀜 ③ 주소 ?db=<id>. 개별 페이지 탭(관계 DB 끼움)도 같은 빈 판(?emb=1&rs&ss)으로 열림.
// 덜어 낸 것(다이어트): 메뉴별 덧붙임(extras · wrap · inj) · 예시 줄 · 학생 묶음 — 공용 엔진만 남김.
require('../parts/values/inject-hook.cjs');   /* 값 이름표(⟦값:이름⟧)를 읽을 때 풀기 — rebuild가 걸어 주지만 혼자 돌려도 같게 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), SRC = path.join(ROOT, 'docs/app/currstd.html'), OUT = path.join(ROOT, 'docs/app/blank.html');
if (!fs.existsSync(SRC)) { console.error('docs/app/currstd.html 없음 — 먼저 node tools/rebuild.cjs'); process.exit(1); }
const specs = require('../db-specs.cjs').concat(require('../std/base-specs.cjs')), plain = require('../std/plain-spec.cjs');
const hasMan = new Set(fs.readdirSync(path.join(ROOT, 'tools/std/manifest')).map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/std/manifest', f), 'utf8')).spec).filter(Boolean));
const MENU = require('../parts/p21-menu.json').menu.map(([g, its]) => [g, its.map((x) => x[0])]);
const bySlot = {};
for (const s of specs) { if (!s.m) continue; const k = s.m.join(','); if (bySlot[k] && hasMan.has(bySlot[k].id)) continue; bySlot[k] = s; }
const CAT = {};
for (const s of Object.values(bySlot)) { const { PS } = plain(s.id); PS.rows = []; const g = MENU[s.m[0]]; CAT[s.id] = { t: s.title, m: s.m, g: g ? g[0] : '', sub: g ? g[1][s.m[1]] : '', ps: PS }; }
let t = fs.readFileSync(SRC, 'utf8');
const swap = (find, to, where) => { const n = t.split(find).length - 1; if (n !== 1) throw new Error(where + ': 자리 ' + n + '곳(1곳이어야 함)'); t = t.replace(find, () => to); };
const swapRe = (re, to, where) => { const m = t.match(new RegExp(re.source, 'g')); if (!m || m.length !== 1) throw new Error(where + ': 자리 ' + (m ? m.length : 0) + '곳(1곳이어야 함)'); t = t.replace(re, () => to); };
swapRe(/  PS\(\) \{ return \{"id":"curr".*?\}; \}\n/, '  PS() { return window.__BLANK.ps; }\n', '명세');
swap('this.frameInit(5, 2); }', 'this.frameInit(window.__BLANK.m[0], window.__BLANK.m[1]); }', '메뉴 자리');
swap('const ID="currstd", SKEY=\'hada-v3-screen-\'+"currstd"', 'const ID=window.__BLANK.sid, SKEY=\'hada-v3-screen-\'+window.__BLANK.sid', '저장 열쇠');
{ const m = t.match(/VER=7, OWNER=(\{[^}]*\})/g); if (!m || m.length !== 1) throw new Error('자리 주인: ' + (m ? m.length : 0) + '곳'); t = t.replace(/VER=7, OWNER=(\{[^}]*\})/, (all, o) => 'VER=7, OWNER=(function(o){o[window.__BLANK.m.join(",")]=window.__BLANK.sid;return o;})(' + o + ')'); }   /* 고른 DB 자리 = 이 판 몫(다른 자리를 누르면 엔진이 '가자' 말을 보냄 → 아래에서 받아 DB 바꿈) */
swap('<title>하다 학원관리 v3 · currstd</title>', '<title>하다 학원관리 v3 · 빈 판</title>', '제목');
// 머리(엔진보다 먼저): 고른 DB 정하기 — 주소 ?db= > 끼운 판의 자리(rs · ss) > 지난번 고른 것. 개별 페이지 탭 길(hadaRouteOf)도 빈 판으로
const HEAD = '<script>(function(){var C=' + JSON.stringify(CAT) + ',MENU=' + JSON.stringify(MENU) + ',K="hada-blank-db",Q=new URLSearchParams(location.search),HM=/^#db-([a-z0-9_-]+)/i.exec(location.hash||""),id=Q.get("db")||(HM&&HM[1]),emb=Q.get("emb")==="1";'
  + 'var bySlot=function(rs,ss){for(var k in C)if(C[k].m[0]===rs&&C[k].m[1]===ss)return k;return null;};'
  + 'if(!C[id]&&emb)id=bySlot(+Q.get("rs"),+Q.get("ss"));'
  + 'if(C[id]&&!emb){try{localStorage.setItem(K,id)}catch(e){}}'
  + 'var chosen=!!C[id];if(!chosen){try{id=localStorage.getItem(K)}catch(e){id=null}chosen=!!C[id];}'
  + 'if(!C[id])id=Object.keys(C)[0];'
  + 'window.__BLANK={id:id,chosen:chosen,emb:emb,menu:MENU,ps:C[id].ps,m:C[id].m,sid:"blank-"+id,cat:C,bySlot:bySlot};'
  + 'if(!emb)window.hadaRouteOf=function(h){var s=String(h||"").split("#").join(""),qi=s.indexOf("?"),p=(qi<0?s:s.slice(0,qi)).split("/").filter(Boolean).map(function(x){try{return decodeURIComponent(x)}catch(e){return x}});'
  + 'var rs=MENU.findIndex(function(g){return g[0]===p[0]});if(rs<0)return null;var ss=MENU[rs][1].indexOf(p[1]);if(ss<0||!bySlot(rs,ss))return null;return {id:"blank",rs:rs,ss:ss,k:rs+","+ss,loc:""};};'
  + '})()</script>';
t = t.replace(/^(<!doctype html><html lang="ko"><head>)/i, (all) => all + HEAD);
if (!t.includes('window.__BLANK={')) throw new Error('머리 자리 못 찾음');
// 몸 끝: DB 고르기(창 · 아래 칩 · 왼쪽 메뉴 누름) — 엔진 코드는 안 건드림. 메뉴 누름 = 엔진이 다른 화면으로 가자고 보내는 말(go)을 받아 그 자리의 DB로
const PICK = fs.readFileSync(path.join(__dirname, 'blank-pick.html'), 'utf8') + `<script>(function(){var B=window.__BLANK,C=B.cat,ov=document.getElementById('bk-ov'),chip=document.getElementById('bk-chip'),L=document.getElementById('bk-list');
var go=function(id){if(!C[id]||id===B.id){ov.classList.remove('on');return;}var q=new URLSearchParams(location.search);q.set('db',id);location.href=location.pathname+'?'+q.toString()+'#db-'+id;};   /* #db- = 주소 뒤 ?가 안 넘어가는 곳(아티팩트)에서도 고른 DB를 앎 */
chip.querySelector('b').textContent=C[B.id].t;chip.onclick=function(){ov.classList.add('on');};
ov.onclick=function(e){if(e.target===ov&&B.chosen)ov.classList.remove('on');};
var G={};Object.keys(C).forEach(function(k){(G[C[k].g]=G[C[k].g]||[]).push(k);});
L.innerHTML=Object.keys(G).map(function(g){return '<div class="g">'+g+'</div><div class="l">'+G[g].map(function(k){return '<button data-db="'+k+'"'+(k===B.id?' class="on"':'')+'>'+C[k].t+'</button>';}).join('')+'</div>';}).join('');
L.onclick=function(e){var b=e.target.closest('[data-db]');if(b)go(b.dataset.db);};
if(!B.chosen&&!B.emb)ov.classList.add('on');
if(!B.emb)window.postMessage({hada:1,act:true},'*');   /* 혼자 열린 판: 틀이 없으니 스스로 '보이는 중'이라 알림 → 메뉴를 누르면 엔진이 '가자' 말을 보냄 */
var say=function(t){try{comp.flash(t);}catch(x){alert(t);}};
var nameAt=function(rs,ss){var M=B.menu||[];return M[rs]&&M[rs][1][ss]||'이 메뉴';};
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.hada||d.go==null||e.source!==window)return;var id=B.bySlot(d.rs,d.ss);if(id){go(id);return;}
  try{comp.setState({rs:B.m[0],ss:B.m[1]});}catch(x){}say('\u2018'+nameAt(d.rs,d.ss)+'\u2019 메뉴는 표 DB가 아니라 빈 판에서 열 수 없습니다 · 아래 [빈 판 · DB]에서 고르세요');});
/* 윗줄 ← → (혼자 열린 판): 앱 틀이 없으니 판 안에서 — ← = 열린 개별 페이지 · 보조창을 먼저 닫고, 없으면 앞서 본 DB로. 처음이면 알림만(판을 떠나지 않음) */
var HK='hada-blank-hist',rd=function(){try{return JSON.parse(sessionStorage.getItem(HK)||'null')||{b:[],f:[]};}catch(x){return {b:[],f:[]};}},wr=function(h){try{sessionStorage.setItem(HK,JSON.stringify(h));}catch(x){}};
var H=rd();if(H.cur!==B.id){if(H.cur&&!H.nav){H.b.push(H.cur);H.f=[];}H.cur=B.id;}H.nav=0;wr(H);
var esc=function(){(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[aria-label="뒤로"],button[aria-label="앞으로"]');if(!b||B.emb)return;e.preventDefault();e.stopPropagation();
  var back=b.getAttribute('aria-label')==='뒤로',st={};try{st=comp.state||{};}catch(x){}
  if(back&&st.pg){esc();return;}if(back&&st.aside&&!st.none&&st.row!=null){var cx=document.querySelector('button[aria-label^="보조창 닫기"]');if(cx){cx.click();return;}}
  var h=rd(),from=back?h.b:h.f,to=back?h.f:h.b;if(!from.length){say(back?'처음 본 DB입니다':'앞으로 갈 DB가 없습니다');return;}
  var id=from.pop();to.push(h.cur);h.cur=id;h.nav=1;wr(h);var q=new URLSearchParams(location.search);q.set('db',id);location.replace(location.pathname+'?'+q.toString()+'#db-'+id);},true);
})()</script>`;
const bi = t.lastIndexOf('</body>'); if (bi < 0) throw new Error('</body> 못 찾음');
t = t.slice(0, bi) + PICK + t.slice(bi);
{ const r = require('./blank-frame.cjs').frame(t); t = r.t; }   /* 남의 창(아티팩트) 안에서도 혼자 열린 판처럼 */
fs.writeFileSync(OUT, t);
console.log('ok', path.relative(ROOT, OUT), t.length + '자 · DB ' + Object.keys(CAT).length + '개');
