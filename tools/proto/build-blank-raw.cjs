// 학생 날것 판(대표 261218 "학생 하위 메뉴 다 비워 줘 · 날것으로 [학생] 메뉴 하나만 · 학생 DB 날것 그대로 연결"):
//   빈 판(build-blank.cjs)과 같은 엔진(docs/app/currstd.html 복사)에 학생 DB를 조건 없이 붙인다.
//   왼쪽 학생 묶음 = 하위 메뉴(신규문의 · 재원생 · 퇴원생 · 학생현황 · 상담 · 학생일정)를 모두 숨기고 [학생] 하나(숨은 '학생 추가' 자리 = 3,0).
//   개별 페이지 탭(연결된 DB)이 끼우는 다른 DB = 빈 판(build-blank)과 같은 명세 목록(줄 비움)을 이 파일이 함께 가짐 — 끼운 액자(?emb=1&rs&ss)는 그 자리의 DB로 그림.
//   명세 = 서버 보기 '학생목록'(academy-management-v3 supabase/functions/_shared/views.mjs)의 열 그대로 — 상태 칩 · 걸러 보기 · 메뉴별 덧붙임 없음. 탭은 엔진이 받는 최소 = '학생' 하나('전체' 없음).
//   뺀 열: 잇는 데만 쓰는 id(보호자 · 학교id · 중학교id · 고등학교id). 칸 꼴만 붙임(날짜 · 숫자 · 고르기 · 서버 계산 = 읽기 전용).
//   node tools/proto/build-blank-raw.cjs   → docs/app/blank-raw.html (생성물 — rebuild가 앱 추가 뒤에 부름, 손으로 고치지 않음)
require('../parts/values/inject-hook.cjs');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), SRC = path.join(ROOT, 'docs/app/currstd.html'), OUT = path.join(ROOT, 'docs/app/blank-raw.html');
if (!fs.existsSync(SRC)) { console.error('docs/app/currstd.html 없음 — 먼저 node tools/rebuild.cjs'); process.exit(1); }
const ID = 'sturaw', M = [3, 0];   /* 학생 묶음(rs 3)의 첫 칸 = [학생] */
const COLS = ['관', '관연결', '상태', '생년월일', '문의일', '학생번호', '보류', '보호자관계', '보호자이름', '보호자번호', '보호자우선', '학교', '학년', '학년보정', '학년기준', '성별', '주소', '문의경로', '희망시작일',
  '학교선택', '사진', '사진동의', '수강생번호', '형제', '남은보강', '중학교', '고등학교', '문의종료일', '문의종료사유', '학교급어긋남', '메모'];
const SP = { id: ID, title: '학생', tn: '이름', noun: '학생', unit: '명', tabs: ['학생'], noAll: true, cols: COLS, rows: [],
  date: ['생년월일', '문의일', '희망시작일', '문의종료일'], num: ['학년보정', '남은보강'], sel: ['관', '상태', '성별', '학년', '문의경로'],
  ro: { 상태: 1, 형제: 1, 남은보강: 1, 수강생번호: 1, 학교급어긋남: 1 } };   /* 서버가 계산하는 칸 = 읽기 전용 */
const specs = require('../db-specs.cjs'); specs.push(SP);   /* 이 실행 안에서만 — 공용 변환(plain-spec)을 그대로 쓰려고 */
const plain = require('../std/plain-spec.cjs'), { PS } = plain(ID); PS.rows = [];
const hasMan = new Set(fs.readdirSync(path.join(ROOT, 'tools/std/manifest')).map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/std/manifest', f), 'utf8')).spec).filter(Boolean));
const MENU = require('../parts/p21-menu.json').menu.map(([g, its]) => [g, its.map((x, i) => (g === '학생' && i === 0 ? '학생' : x[0]))]);
const bySlot = {}; for (const s of specs) { if (!s.m || s.id === ID) continue; const k = s.m.join(','); if (bySlot[k] && hasMan.has(bySlot[k].id)) continue; bySlot[k] = s; }
const CAT = { [M.join(',')]: { id: ID, ps: PS } }; for (const [k, s] of Object.entries(bySlot)) { if (k === M.join(',')) continue; const P2 = plain(s.id).PS; P2.rows = []; CAT[k] = { id: s.id, ps: P2 }; }
let t = fs.readFileSync(SRC, 'utf8');
const swap = (find, to, where, all) => { const n = t.split(find).length - 1; if (all ? n < 1 : n !== 1) throw new Error(where + ': 자리 ' + n + '곳'); t = all ? t.split(find).join(to) : t.replace(find, () => to); return n; };
const swapRe = (re, to, where) => { const m = t.match(new RegExp(re.source, 'g')); if (!m || m.length !== 1) throw new Error(where + ': 자리 ' + (m ? m.length : 0) + '곳(1곳이어야 함)'); t = t.replace(re, () => to); };
swapRe(/  PS\(\) \{ return \{"id":"curr".*?\}; \}\n/, '  PS() { return window.__BLANK.ps; }\n', '명세');
swap('this.frameInit(5, 2); }', 'this.frameInit(window.__BLANK.m[0], window.__BLANK.m[1]); }', '메뉴 자리');
swap('const ID="currstd", SKEY=\'hada-v3-screen-\'+"currstd"', 'const ID=window.__BLANK.sid, SKEY=\'hada-v3-screen-\'+window.__BLANK.sid', '저장 열쇠');
{ const n = (t.match(/VER=7, OWNER=\{[^}]*\}/g) || []).length; if (n !== 1) throw new Error('자리 주인: ' + n + '곳');
  t = t.replace(/VER=7, OWNER=(\{[^}]*\})/, (a, o) => 'VER=7, OWNER=(function(o){o[window.__BLANK.k]=window.__BLANK.sid;return o;})(' + o + ')'); }
swap('<title>하다 학원관리 v3 · currstd</title>', '<title>하다 학원관리 v3 · 학생 날것 판</title>', '제목');
// 왼쪽 메뉴: 학생 묶음 = 숨은 '학생 추가' 자리를 [학생]으로 보이고 나머지 하위 칸은 숨김(자리 번호는 그대로 — 끼운 상담 등이 그 자리로 열림)
{ const re = /\['학생', \[\['학생 추가', '[^']*', \{ hide: 1 \}\](.*?)\]\],/g, ic = "'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0'";
  const n = (t.match(re) || []).length; if (n < 1) throw new Error('학생 묶음(메뉴) 못 찾음');
  t = t.replace(re, (all, rest) => "['학생', [['학생', " + ic + "]" + rest.replace(/\{ ord: -1 \}/g, '{ ord: -1, hide: 1 }').replace(/(\['[^']+', '[^']*')\]/g, '$1, { hide: 1 }]') + "]],");
  swap('["학생",["학생 추가","신규문의"', '["학생",["학생","신규문의"', '학생 묶음(이름)', true); }
// 머리(엔진보다 먼저): 이 액자가 그릴 DB = 혼자 열림이면 [학생], 끼운 액자(?emb=1&rs&ss)면 그 자리의 DB. 탭 끼움 길(hadaRouteOf) = 목록에 있는 자리면 모두 이 파일로
const HEAD = '<script>(function(){var C=' + JSON.stringify(CAT) + ',MENU=' + JSON.stringify(MENU) + ',Q=new URLSearchParams(location.search),emb=Q.get("emb")==="1",k=emb?(+Q.get("rs"))+","+(+Q.get("ss")):"' + M.join(',') + '";if(!C[k])k="' + M.join(',') + '";'
  + 'var m=k.split(",").map(Number);window.__BLANK={k:k,m:m,ps:C[k].ps,sid:"blank-raw-"+C[k].id,emb:emb};'
  + 'window.hadaRouteOf=function(h){var s=String(h||"").split("#").join(""),qi=s.indexOf("?"),p=(qi<0?s:s.slice(0,qi)).split("/").filter(Boolean).map(function(x){try{return decodeURIComponent(x)}catch(e){return x}});'
  + 'var rs=MENU.findIndex(function(g){return g[0]===p[0]});if(rs<0)return null;var ss=MENU[rs][1].indexOf(p[1]);if(ss<0||!C[rs+","+ss])return null;return {id:"blank-raw",rs:rs,ss:ss,k:rs+","+ss,loc:""};};})()</script>';
t = t.replace(/^(<!doctype html><html lang="ko"><head>)/i, (all) => all + HEAD);
if (!t.includes('window.hadaRouteOf=function')) throw new Error('머리 자리 못 찾음');
const TAIL = fs.readFileSync(path.join(__dirname, 'blank-pick.html'), 'utf8') + `<script>(function(){if(/[?&]emb=1(&|$)/.test(location.search))return;var MENU=${JSON.stringify(MENU)},chip=document.getElementById('bk-chip');
chip.innerHTML='학생 날것 판 · <b>학생 DB 그대로</b>';chip.style.cursor='default';chip.title='학생 DB(서버 보기 학생목록)를 탭 · 조건 없이 붙인 판';
var say=function(t){try{comp.flash(t);}catch(x){}};
window.postMessage({hada:1,act:true},'*');
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.hada||e.source!==window||d.go==null)return;var n=MENU[d.rs]&&MENU[d.rs][1][d.ss]||'이 메뉴';try{comp.setState({rs:${M[0]},ss:${M[1]}});}catch(x){}say('\\u2018'+n+'\\u2019 메뉴는 이 판에 없습니다 · [학생] 하나만 들어 있습니다');});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[aria-label="뒤로"],button[aria-label="앞으로"]');if(!b)return;e.preventDefault();e.stopPropagation();
  var st={};try{st=comp.state||{};}catch(x){}
  if(b.getAttribute('aria-label')==='뒤로'){if(st.pg){(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));return;}
    if(st.aside&&!st.none&&st.row!=null){var cx=document.querySelector('button[aria-label^="보조창 닫기"]');if(cx){cx.click();return;}}}
  say('이 판에서는 메뉴 사이 뒤로 · 앞으로가 없습니다');},true);
})()</script>`;
const bi = t.lastIndexOf('</body>'); if (bi < 0) throw new Error('</body> 못 찾음');
t = t.slice(0, bi) + TAIL + t.slice(bi);
if (t.includes('⟦값:')) throw new Error('값 이름표가 풀리지 않음');
{ const r = require('./blank-frame.cjs').frame(t); t = r.t; }
fs.writeFileSync(OUT, t);
console.log('ok', path.relative(ROOT, OUT), t.length + '자 · 열 ' + (COLS.length + 1) + '개');
