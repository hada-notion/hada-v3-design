// 학생 빈 판(대표 261218 "빈 판에 학생 DB만 넣어서 — 여기서 공용 기본틀 조립 시험"):
//   실제 앱 학생 화면(docs/app/stu.html — 학생현황 · 신규문의 · 재원생 · 퇴원생이 한 파일)을 그대로 복사하고 혼자 열려도 쓰이게 끝에 몇 줄만 붙인다.
//   node tools/proto/build-blank-stu.cjs   → docs/app/blank-stu.html (생성물 — rebuild가 앱 추가 뒤에 부름, 손으로 고치지 않음)
//   데이터: 혼자 열린 학생 화면은 처음부터 비어 있음(예시 데이터는 앱 입구가 채움) — 엔진 · 명세는 손대지 않음.
//   붙이는 것: ① 아래 칩 '빈 판 · 학생 DB' ② 학생 아닌 메뉴를 누르면 알림 + 제자리 ③ 윗줄 ← = 개별 페이지 · 보조창 닫기(판을 떠나지 않음)
require('../parts/values/inject-hook.cjs');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), SRC = path.join(ROOT, 'docs/app/stu.html'), OUT = path.join(ROOT, 'docs/app/blank-stu.html');
if (!fs.existsSync(SRC)) { console.error('docs/app/stu.html 없음 — 먼저 node tools/rebuild.cjs'); process.exit(1); }
let t = fs.readFileSync(SRC, 'utf8');
const swap = (find, to, where) => { const n = t.split(find).length - 1; if (n !== 1) throw new Error(where + ': 자리 ' + n + '곳(1곳이어야 함)'); t = t.replace(find, () => to); };
swap('<title>하다 학원관리 v3 · stu</title>', '<title>하다 학원관리 v3 · 학생 빈 판</title>', '제목');
const MENU = require('../parts/p21-menu.json').menu.map(([g, its]) => [g, its.map((x) => x[0])]);
// 머리(엔진보다 먼저): 개별 페이지 · 탭 끼움 길(hadaRouteOf) — 앱에선 입구가 주지만 혼자 열린 판엔 없음. 학생 칸(OWNER = stu)만 이 판으로, 나머지는 없음(null)
{ const m = /OWNER=(\{[^}]*\})/.exec(t); if (!m) throw new Error('OWNER 못 찾음'); const OWN = JSON.parse(m[1]), SL = Object.keys(OWN).filter((k) => OWN[k] === 'stu');
  const HEAD = '<script>(function(){if(window.top!==window)return;var MENU=' + JSON.stringify(MENU) + ',SL=' + JSON.stringify(SL) + ',F="blank-stu";'
    + 'window.hadaRouteOf=function(h){var s=String(h||"").split("#").join(""),qi=s.indexOf("?"),p=(qi<0?s:s.slice(0,qi)).split("/").filter(Boolean).map(function(x){try{return decodeURIComponent(x)}catch(e){return x}});'
    + 'var rs=MENU.findIndex(function(g){return g[0]===p[0]});if(rs<0)return null;var ss=MENU[rs][1].indexOf(p[1]);if(ss<0||SL.indexOf(rs+","+ss)<0)return null;return {id:F,rs:rs,ss:ss,k:rs+","+ss,loc:""};};})()</script>';
  const n0 = t.length; t = t.replace(/^(<!doctype html><html lang="ko"><head>)/i, (all) => all + HEAD); if (t.length === n0) throw new Error('머리 자리 못 찾음'); }
const TAIL = fs.readFileSync(path.join(__dirname, 'blank-pick.html'), 'utf8') + `<script>(function(){if(/[?&]emb=1(&|$)/.test(location.search))return;var MENU=${JSON.stringify(MENU)},chip=document.getElementById('bk-chip');
chip.innerHTML='빈 판 · <b>학생 DB</b>';chip.style.cursor='default';chip.title='학생 화면(학생현황 · 신규문의 · 재원생 · 퇴원생)만 들어 있는 빈 판';
var say=function(t){try{comp.flash(t);}catch(x){}};
var last=null;try{last={rs:comp.state.rs,ss:comp.state.ss};}catch(x){}
window.postMessage({hada:1,act:true},'*');   /* 혼자 열린 판: 스스로 '보이는 중' → 학생 아닌 메뉴를 누르면 엔진이 '가자' 말을 보냄 */
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.hada||e.source!==window)return;
  if(d.at!=null&&d.rs!=null){last={rs:d.rs,ss:d.ss};return;}   /* 학생 칸에 있을 때 엔진이 알리는 '어디' — 돌아갈 자리 */
  if(d.go==null)return;var n=MENU[d.rs]&&MENU[d.rs][1][d.ss]||'이 메뉴';try{if(last)comp.setState({rs:last.rs,ss:last.ss});}catch(x){}say('\\u2018'+n+'\\u2019 메뉴는 이 빈 판에 없습니다 · 학생 DB만 들어 있습니다');});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[aria-label="뒤로"],button[aria-label="앞으로"]');if(!b)return;e.preventDefault();e.stopPropagation();
  var st={};try{st=comp.state||{};}catch(x){}
  if(b.getAttribute('aria-label')==='뒤로'){if(st.pg){(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));return;}
    if(st.aside&&!st.none&&st.row!=null){var cx=document.querySelector('button[aria-label^="보조창 닫기"]');if(cx){cx.click();return;}}}
  say('빈 판에서는 메뉴 사이 뒤로 · 앞으로가 없습니다 · 왼쪽 메뉴를 누르세요');},true);
})()</script>`;
const bi = t.lastIndexOf('</body>'); if (bi < 0) throw new Error('</body> 못 찾음');
t = t.slice(0, bi) + TAIL + t.slice(bi);
if (t.includes('⟦값:')) throw new Error('값 이름표가 풀리지 않음');
{ const r = require('./blank-frame.cjs').frame(t); t = r.t; }   /* 남의 창(아티팩트) 안에서도 혼자 열린 판처럼 */
fs.writeFileSync(OUT, t);
console.log('ok', path.relative(ROOT, OUT), t.length + '자');
