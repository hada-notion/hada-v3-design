// 빈 판(대표 261218 "코드 그대로 가져와서 · DB만 비어 있는 빈 것 · DB를 고를 수 있게만"):
//   실제 앱 표 화면(docs/app/currstd.html — 공용 표 · 보조창 · 개별 페이지 엔진 그대로)을 한 벌 복사해
//   명세(PS) · 메뉴 자리 · 저장 열쇠만 '고른 DB'로 바꿔 끼운다. 줄은 모두 비움(rows = []).
//   node tools/proto/build-blank.cjs   → docs/app/blank.html (생성물 — rebuild가 앱 추가 뒤에 부름, 손으로 고치지 않음)
// DB 목록 = 명세(tools/db-specs.cjs + tools/std/base-specs.cjs) 중 메뉴 자리(m)가 있는 것 — 같은 자리에 둘이면 화면(매니페스트)이 있는 쪽.
// 고르기: ① 처음엔 DB 고르기 창 ② 왼쪽 메뉴를 누르면 그 자리의 DB로 바뀜 ③ 주소 ?db=<id>. 개별 페이지 탭(관계 DB 끼움)도 같은 빈 판(?emb=1&rs&ss)으로 열림.
// 덜어 낸 것(다이어트): 메뉴별 덧붙임(extras · wrap · inj) · 예시 줄 · 학생 묶음 — 공용 엔진만 남김.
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
const HEAD = '<script>(function(){var C=' + JSON.stringify(CAT) + ',MENU=' + JSON.stringify(MENU) + ',K="hada-blank-db",Q=new URLSearchParams(location.search),id=Q.get("db"),emb=Q.get("emb")==="1";'
  + 'var bySlot=function(rs,ss){for(var k in C)if(C[k].m[0]===rs&&C[k].m[1]===ss)return k;return null;};'
  + 'if(!C[id]&&emb)id=bySlot(+Q.get("rs"),+Q.get("ss"));'
  + 'if(C[id]&&!emb){try{localStorage.setItem(K,id)}catch(e){}}'
  + 'var chosen=!!C[id];if(!chosen){try{id=localStorage.getItem(K)}catch(e){id=null}chosen=!!C[id];}'
  + 'if(!C[id])id=Object.keys(C)[0];'
  + 'window.__BLANK={id:id,chosen:chosen,emb:emb,ps:C[id].ps,m:C[id].m,sid:"blank-"+id,cat:C,bySlot:bySlot};'
  + 'if(!emb)window.hadaRouteOf=function(h){var s=String(h||"").split("#").join(""),qi=s.indexOf("?"),p=(qi<0?s:s.slice(0,qi)).split("/").filter(Boolean).map(function(x){try{return decodeURIComponent(x)}catch(e){return x}});'
  + 'var rs=MENU.findIndex(function(g){return g[0]===p[0]});if(rs<0)return null;var ss=MENU[rs][1].indexOf(p[1]);if(ss<0||!bySlot(rs,ss))return null;return {id:"blank",rs:rs,ss:ss,k:rs+","+ss,loc:""};};'
  + '})()</script>';
t = t.replace(/^(<!doctype html><html lang="ko"><head>)/i, (all) => all + HEAD);
if (!t.includes('window.__BLANK={')) throw new Error('머리 자리 못 찾음');
// 몸 끝: DB 고르기(창 · 아래 칩 · 왼쪽 메뉴 누름) — 엔진 코드는 안 건드림. 메뉴 누름 = 엔진이 다른 화면으로 가자고 보내는 말(go)을 받아 그 자리의 DB로
const PICK = `<style>
#bk-chip{position:fixed;left:296px;bottom:7px;z-index:9000;display:flex;gap:6px;align-items:center;font:500 12px/1 'Noto Sans KR',sans-serif;color:#1F1E1B;background:#fff;border:1px solid #CFCCC5;border-radius:999px;padding:6px 10px;cursor:pointer}
#bk-chip b{color:#2F4FA8}
#bk-ov{position:fixed;inset:0;z-index:9001;background:rgba(31,30,27,.32);display:none;align-items:center;justify-content:center}
#bk-ov.on{display:flex}
#bk-box{background:#fff;border-radius:12px;width:min(760px,92vw);max-height:84vh;overflow:auto;padding:22px 24px;font:14px/1.5 'Noto Sans KR',sans-serif;color:#1F1E1B;box-shadow:0 12px 40px rgba(0,0,0,.18)}
#bk-box h2{margin:0 0 4px;font-size:18px}#bk-box p{margin:0 0 14px;color:#6B6862;font-size:13px}
#bk-box .g{margin:12px 0 6px;font-size:12px;color:#6B6862}
#bk-box .l{display:flex;flex-wrap:wrap;gap:6px}
#bk-box button{border:1px solid #EFEEEB;background:#F7F7F5;border-radius:8px;padding:7px 11px;font:inherit;font-size:13px;cursor:pointer;color:#1F1E1B}
#bk-box button:hover{border-color:#2F4FA8}#bk-box button.on{background:#2F4FA8;color:#fff;border-color:#2F4FA8}
html[data-emb] #bk-chip{display:none}
</style>
<div id="bk-chip" title="DB 바꾸기">빈 판 · DB <b></b> ▾</div>
<div id="bk-ov"><div id="bk-box"><h2>DB 고르기</h2><p>고른 DB의 메뉴 페이지가 빈 채로 열립니다. 왼쪽 메뉴를 눌러도 그 자리의 DB로 바뀝니다.</p><div id="bk-list"></div></div></div>
<script>(function(){var B=window.__BLANK,C=B.cat,ov=document.getElementById('bk-ov'),chip=document.getElementById('bk-chip'),L=document.getElementById('bk-list');
var go=function(id){if(!C[id]||id===B.id){ov.classList.remove('on');return;}var q=new URLSearchParams(location.search);q.set('db',id);location.href=location.pathname+'?'+q.toString();};
chip.querySelector('b').textContent=C[B.id].t;chip.onclick=function(){ov.classList.add('on');};
ov.onclick=function(e){if(e.target===ov&&B.chosen)ov.classList.remove('on');};
var G={};Object.keys(C).forEach(function(k){(G[C[k].g]=G[C[k].g]||[]).push(k);});
L.innerHTML=Object.keys(G).map(function(g){return '<div class="g">'+g+'</div><div class="l">'+G[g].map(function(k){return '<button data-db="'+k+'"'+(k===B.id?' class="on"':'')+'>'+C[k].t+'</button>';}).join('')+'</div>';}).join('');
L.onclick=function(e){var b=e.target.closest('[data-db]');if(b)go(b.dataset.db);};
if(!B.chosen&&!B.emb)ov.classList.add('on');
if(!B.emb)window.postMessage({hada:1,act:true},'*');   /* 혼자 열린 판: 틀이 없으니 스스로 '보이는 중'이라 알림 → 메뉴를 누르면 엔진이 '가자' 말을 보냄 */
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.hada||d.go==null||e.source!==window)return;var id=B.bySlot(d.rs,d.ss);if(id)go(id);else{chip.animate&&chip.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:240});chip.title='이 메뉴는 표 DB가 아니라 빈 판에서 못 엽니다';try{comp.setState({rs:B.m[0],ss:B.m[1]});}catch(x){}}});
})()</script>`;
const bi = t.lastIndexOf('</body>'); if (bi < 0) throw new Error('</body> 못 찾음');
t = t.slice(0, bi) + PICK + t.slice(bi);
fs.writeFileSync(OUT, t);
console.log('ok', path.relative(ROOT, OUT), t.length + '자 · DB ' + Object.keys(CAT).length + '개');
