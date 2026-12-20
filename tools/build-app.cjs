// node tools/build-app.cjs
//  -> docs/index.html = 공용 로그인·관 선택(C-S01·C-S02) + 화면 틀 자리
//  -> docs/app/<id>.html = 화면 하나(디자인 .dc.html 그대로 실행, 상태는 브라우저 저장)
// 메뉴를 누르면 그 메뉴를 가진 화면으로 넘어가고, 틀 상태(사이드바·채팅 등)는 함께 넘긴다.
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
// 예시 데이터 시절에 브라우저에 저장된 표 · 화면 상태를 한 번 비움(261208 대표 "시제품 예시 데이터도 다 지워") — 로그인 · 서버 모드 스위치는 남김
const DATA_RESET = "<script>(function(){try{var M='hada-v3-data',V='empty-261208';if(localStorage.getItem(M)===V)return;Object.keys(localStorage).forEach(function(k){if(k.indexOf('hada-v3')===0&&k!=='hada-v3-auth'&&k!=='hada-v3-srv'&&k!=='hada-v3-keep'&&k!=='hada-v3-zoom')localStorage.removeItem(k)});Object.keys(sessionStorage).forEach(function(k){if(k.indexOf('hada-v3')===0)sessionStorage.removeItem(k)});localStorage.setItem(M,V)}catch(e){}})()</script>";
/* 화면 크기(대표 261213): 이 기기에만 적용. 공용 저장 'hada-v3-zoom' = 작게|보통|크게|아주 크게. 화면 쪽 html 에 배율을 줌 — 설정 › 환경 설정 › 화면이 바꾼 뒤 window.__hzoom() 로 바로 반영, 다른 화면은 저장 변화(storage)로 따라감. */
const LS_CACHE = "<script>" + fs.readFileSync(path.join(__dirname, "ls-cache.js"), "utf8") + "</script>";   // 저장소 읽기 캐시(다이어트 A 261219) — head 맨 앞, 다른 글보다 먼저
const ZOOM_JS = "<script>(function(){var F={'작게':0.9,'보통':1,'크게':1.15,'아주 크게':1.3},cur=1,W=Object.getOwnPropertyDescriptor(window,'innerWidth'),H=Object.getOwnPropertyDescriptor(window,'innerHeight');if(W&&W.get&&H&&H.get){Object.defineProperty(window,'innerWidth',{configurable:true,get:function(){return Math.round(W.get.call(window)/cur)}});Object.defineProperty(window,'innerHeight',{configurable:true,get:function(){return Math.round(H.get.call(window)/cur)}})}var E=Element.prototype,R=Range.prototype,D=window.Document&&Document.prototype,K=['clientX','clientY','pageX','pageY','x','y'],O={},sc=function(r){return r&&new DOMRect(r.x/cur,r.y/cur,r.width/cur,r.height/cur)},scl=function(l){return Array.prototype.map.call(l,sc)};function inst(){if(O.on===(cur!==1))return;O.on=cur!==1;if(!O.s){O.s=1;O.g1=E.getBoundingClientRect;O.g2=E.getClientRects;if(R.getBoundingClientRect){O.r1=R.getBoundingClientRect;O.r2=R.getClientRects}O.d={};K.forEach(function(k){var d=Object.getOwnPropertyDescriptor(MouseEvent.prototype,k);if(d&&d.get)O.d[k]=d});if(D){O.ef=D.elementFromPoint;O.es=D.elementsFromPoint}}if(O.on){E.getBoundingClientRect=function(){return sc(O.g1.call(this))};E.getClientRects=function(){return scl(O.g2.call(this))};if(O.r1){R.getBoundingClientRect=function(){return sc(O.r1.call(this))};R.getClientRects=function(){return scl(O.r2.call(this))}}K.forEach(function(k){var d=O.d[k];if(d)Object.defineProperty(MouseEvent.prototype,k,{configurable:true,enumerable:d.enumerable,get:function(){return d.get.call(this)/cur}})});if(D){D.elementFromPoint=function(x,y){return O.ef.call(this,x*cur,y*cur)};D.elementsFromPoint=function(x,y){return O.es.call(this,x*cur,y*cur)}}}else{E.getBoundingClientRect=O.g1;E.getClientRects=O.g2;if(O.r1){R.getBoundingClientRect=O.r1;R.getClientRects=O.r2}K.forEach(function(k){if(O.d[k])Object.defineProperty(MouseEvent.prototype,k,O.d[k])});if(D){D.elementFromPoint=O.ef;D.elementsFromPoint=O.es}}}/* 화면 크기(zoom)가 1이 아닐 때만: 위치 · 마우스 좌표를 CSS px(= position:fixed · innerWidth와 같은 단위)로 바꿔 줌 — 배율 1이면 원래 함수 그대로(대표 261215 zoom-anchor) */function ap(){try{var z=localStorage.getItem('hada-v3-zoom')||'보통',f=F[z]||1,d=document.documentElement;if(d.dataset.hzoom!==String(f)){d.dataset.hzoom=String(f);d.style.zoom=f===1?'':String(f);d.style.setProperty('--hz',String(f));cur=f;inst();try{window.dispatchEvent(new Event('resize'))}catch(e){}}}catch(e){}}window.__hzoom=ap;ap();window.addEventListener('storage',function(e){if(e.key==='hada-v3-zoom')ap()})})()</script>";
// 체험 데이터(261210 대표): 공개 웹 + 서버 연결 끔(?srv=0)일 때만 입구가 예시 학원 데이터를 채움 — 로컬 기본 · 서버 모드는 빈 데이터 그대로(tools/demo-seed.js, 로컬 시험 ?demo=1)
const DEMO_SEED = "<script>" + require("./menus/seed.cjs").script() + "</script>";   // 틀 tools/demo-seed.js + 메뉴별 조각 tools/menus/<메뉴>/seed*.js (tools/menus/seed.cjs · 검사 tools/seed-check.cjs)
const P = path.join(__dirname, "../project/"), DOCS = path.join(__dirname, "../docs/"), OUT = DOCS + "index.html";
/* 역할 배지 색(261213 직접그린 · 다른 눈 지적): 역할 → 엔진 색 이름 한 곳(ROLE_CLR), 색 값은 엔진 색 표(core/04 OPTPAL0)에서 읽음 — hex를 손으로 적지 않음.
   틀 Full.dc.html 기본값(profRoleBg · profRoleInk)은 틀이 혼자 그릴 때 쓰는 값이라 남기되, 관리자 색과 같은지 여기서 확인(다르면 멈춤) */
const ROLE_CLR = { "관리자": "파랑", "강사": "초록" };
const ROLE_BADGE = (() => { const T = fs.readFileSync(path.join(__dirname, "menus/parts/core/04-js.txt"), "utf8"), m = T.match(/OPTPAL0\(\) \{ return (\[\[[\s\S]*?\]\]); \}/);
  if (!m) throw new Error("엔진 색 표(core/04 OPTPAL0)를 못 찾음 — 역할 배지 색은 거기서 읽음");
  const PAL = JSON.parse(m[1].replace(/'/g, '"')), out = {};
  Object.entries(ROLE_CLR).forEach(([r, n]) => { const p = PAL.find((x) => x[4] === n); if (!p) throw new Error("엔진 색 표에 없는 색 이름: " + n); out[r] = { bg: p[2], ink: p[3] }; });
  const F = fs.readFileSync(path.join(__dirname, "../project/Full.dc.html"), "utf8"), fb = (F.match(/profRoleBg: '([^']+)'/) || [])[1], fi = (F.match(/profRoleInk: '([^']+)'/) || [])[1];
  if (fb !== out["관리자"].bg || fi !== out["관리자"].ink) throw new Error("틀 Full.dc.html 배지 기본값(" + fb + " · " + fi + ")이 관리자 색(" + ROLE_CLR["관리자"] + ")과 다름 — 틀 기본값을 맞출 것");
  return out; })();
/* 알림 띠(토스트) = 부품 하나(대표 261208 부품 결정 1-1, 261213 직접그린 28): 원본은 엔진 알림 마크업(core/02 `{{ntOn}}` 띠).
   입구·껍데기의 .g-toast는 그 띠의 모양 값(자리·떠오름만 빼고)을 여기서 읽어 씀 — 손으로 따로 적지 않음 */
const TOAST_CSS = (() => { const T = fs.readFileSync(path.join(__dirname, "menus/parts/core/02-markup.txt"), "utf8");
  const m = T.match(/\{\{ntOn\}\}[^>]*><div[^>]*style="([^"]*)"><span style="([^"]*)">\{\{ntText\}\}<\/span>[\s\S]*?<button[^>]*style="([^"]*)"/);
  if (!m) throw new Error("알림 띠 원본(core/02 ntOn)을 못 찾음 — 토스트 부품 마크업이 바뀌었으면 build-app TOAST_CSS도 맞출 것");
  const box = m[1].split(";").filter((d) => d && !/^(position|z-index|left|bottom|transform)\s*:/.test(d)).join(";");
  return `.g-toast{position:fixed;left:50%;bottom:28px;z-index:1000;transform:translate(-50%,12px);${box};opacity:0;pointer-events:none;transition:opacity ⟦값:시간-보통⟧,transform ⟦값:시간-보통⟧}
.g-toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.g-toast>span{${m[2]}}
.g-toast button{${m[3]}}`; })();
// 복사본이 원본과 다르면 빌드하지 않음: 틀(Full → 표준 화면) · 표(학생 표 → 표 화면). 고치려면 원본에서 고치고 그 도구를 돌림
for (const t of ["frame-sync", "table-sync", "dash-sync"]) { const r = cp.spawnSync("node", [path.join(__dirname, t + ".cjs"), "--check"], { encoding: "utf8" });
  if (r.status !== 0) { console.error((r.stdout || r.stderr).trim() + "\n→ 복사본 안 구역을 수정했다면 원본에서 수정하고 node tools/" + t + ".cjs"); process.exit(1); } }
// --gen: 복사 화면 먼저 다시 만듦(261208 대표 "학생 메뉴를 완전히 잡고 다른 표메뉴들은 바로 복사" — 표준 페이지를 다 잡은 뒤 넓힐 때 켬, 그 전엔 다른 화면을 건드리지 않음) — 학생 표 · 출결 틀을 고치면 빌드 한 번에 모든 화면이 따라감
if (process.argv.includes("--gen")) for (const g of ["gen-dash", "gen-settings", "menus/man/gen-manual"]) {
  const r = cp.spawnSync("node", [path.join(__dirname, g + ".cjs")], { encoding: "utf8" });
  if (r.status !== 0) { console.error(g + " 실패:\n" + (r.stderr || r.stdout)); process.exit(1); }
}
// 앱에 들어간 화면: [id, 디자인 파일, 이 화면이 맡는 메뉴 [rs,ss] 목록]
const SCREENS = [
  // 메뉴 3판(대표 261209, 원본 과제\261209-메뉴DB대조\결과\sidebar-v3.html · tools/parts/p21-menu.json): 0 운영 · 1 기준정보(다른 메뉴 칸의 링크 모음 — 아래 BASE_LINK) · 2 학생 · 3 수업 · 4 학습 · 5 재무 · 6 직원 · 7 설정 · 8 매뉴얼
  ["stu", "Screens.dc.html", [[3,0], [3,1], [3,2], [3,3], [3,4], [3,7]]],   // 학생 > 학생 (C-S04 표) — 첫 화면(index.html 틀 원본)이라 맨 앞 자리가 필요해 중앙에 둠(메뉴 폴더 틀에 first 지원이 생기면 tools/menus/students로)
  ["dash", "Dash.dc.html", [[1,1], [9,4]]],   // 운영 > 홈 · 재무 > 손익 (대시보드, tools/gen-dash.cjs)
  ["frame", "Full.dc.html", []],   // 기본 틀 표준 페이지(C-S03) — 메뉴 없음, 틀 원본(tools/frame-sync.cjs) 확인용   // 학생 > 학생 > 학생 현황 탭 (C-S09 공용 차트) — 메뉴는 stu가 맡고 탭 5만 이 화면
];
SCREENS.splice(0, SCREENS.length, ...require("./menus/load.cjs").screens(SCREENS));   // 메뉴 폴더(tools/menus/<메뉴>/index.cjs)의 화면을 합침 — 합치기만
// DB 표 화면들(tools/db-specs.cjs, 옛 생성기 gen-db는 261212 은퇴 — 지금은 표준·noScreen 표시 명세뿐이라 목록에 더해지는 화면 없음) — 메뉴 순서대로 뒤에 붙임
const NAV = {}; require("./db-specs.cjs").forEach((sp) => { if (sp.nav) NAV[sp.m.join(",")] = sp.nav; });   // 할 일 배지(R14): 메뉴 자리 → { tab } | { miss }
require("./db-specs.cjs").forEach((sp) => { if (sp.std === true || sp.noScreen) return; const taken = SCREENS.some((x) => x[2].some((m) => m[0] === sp.m[0] && m[1] === sp.m[1])); SCREENS.push([sp.id, sp.file, taken ? [] : [sp.m]]); });   // 표준 페이지가 먼저 맡은 메뉴(예: 재무 › 수강료 = feestd)는 옛 DB 화면에 안 줌
// 강사로 보기(대표 261208): 매뉴얼 '관리자'(원장만 봄) 갈래는 강사에게 숨김
const MENU21 = require("./parts/p21-menu.json").menu, MAN_I = -1, ADM_I = -1;   // 메뉴 4판: 매뉴얼 묶음 없음 — 강사에게 관리자 갈래 숨김은 매뉴얼 화면(gen-manual-vals.js)이 함
// 페이지 주소(#/큰 메뉴/메뉴): 기본 메뉴 이름표를 학생 표 원본의 menu 배열에서 읽음(대표 261208 "주소 붙여줘")
const MENU = MENU21.map(([g, its]) => [g, its.map((x) => x[0])]);   // 메뉴 이름표 = p21-menu.json(칸의 3번째 값 { hide, ord }은 이름표에 영향 없음 — 번호 그대로)
const STORES = require("./menus/load.cjs").stores();   /* 화면 선언 store 별칭(저장 열쇠를 다른 화면과 같게) */
const OWNER = {}; SCREENS.forEach(([id, , ms]) => ms.forEach(([a, b]) => { OWNER[a + "," + b] = id; }));
// 기준정보 칸 = 다른 메뉴에 사는 칸의 링크(대표 261209 "역으로 가자"): 같은 이름 칸(자기 자리)을 맡은 화면이 그대로 보여 줌(서브 메뉴는 기준정보에 머묾)
{ const broken = require("./base-links.cjs").apply(MENU21, OWNER); if (broken.length) { console.error("기준정보 링크가 끊김(원래 자리 화면 없음): " + broken.join(" · ")); process.exit(1); } }   // 기본틀 소유(tools/base-links.cjs)
/* 한 칸 안 탭이 두 화면에서 오는 칸(시작하기 8 시간표: 시즌 · 시간표) — 두 화면 모두 그 칸을 자기 것으로 알아야 서로 넘겨도 되돌려 보내지 않음. 칸을 누르면 여는 쪽은 OWNER(첫 탭) */
const BASE_ALT = (() => { const BL = require("./base-links.cjs"), bi = MENU21.findIndex(([g]) => g === BL.GROUP), o = {}; Object.keys(BL.ALT || {}).forEach((nm) => { const j = bi < 0 ? -1 : MENU21[bi][1].findIndex(([n]) => n === nm); if (j >= 0) o[bi + "," + j] = BL.ALT[nm]; }); return o; })();
const ALT_N0 = (() => { const BL = require("./base-links.cjs"), bi = MENU21.findIndex(([g]) => g === BL.GROUP), o = {}; Object.keys(BL.ALT_N0 || {}).forEach((nm) => { const j = bi < 0 ? -1 : MENU21[bi][1].findIndex(([n]) => n === nm); if (j >= 0) o[bi + "," + j] = BL.ALT_N0[nm]; }); return o; })();   // 주소 탭 번호: 둘째 화면 탭이 시작하는 번호(첫 화면 탭 수)
const ownerFor = (id) => { const o = Object.assign({}, OWNER); Object.keys(BASE_ALT).forEach((k) => { if (BASE_ALT[k].includes(id)) o[k] = id; }); return o; };
// 잠깐 상태(팝오버·끌기·선택)는 저장하지 않음
const TRANS = ["wz", "cf", "bto", "pop", "prof", "bell", "pres", "open", "search", "searchOn", "fsq", "fsi", "tsOn", "tsq", "prOpen", "prShow", "menu", "hm", "mm", "fm", "colDrag", "colRs", "colDx", "colSettle", "colB", "eDrag", "eDy", "eSettle", "eB", "dg", "dgA", "dgO", "ex", "undo", "adding", "plus", "selMsg", "showRes", "anc", "nwId", "replyTo", "rpick", "csOn", "csq", "csi", "vw", "none", "sel", "key", "cfg", "ask", "stack", "mode", "f_open", "f_adding", "nwu", "nt", "svK", "atT", "mkPop", "mkAsk", "flashNid", "mv", "cbFl", "am", "bk", "flashSet", "popAt", "tHide", "tmOpen", "tocAt", "rdAt", "rdT", "mdT", "cpop", "drag", "over", "pdrag", "pover", "psel", "psnap", "rkSnap", "hday", "vTk", "mvMenu", "mvOpen", "mvDlg", "mvFx", "mvTr", "mvSend", "mvAsk", "mkSel", "mkNew", "mkPick", "mkT", "enrGo", "enrV", "nd", "em", "ie", "ed", "srvInv", "srvInvE", "srvStaff", "srvRows", "srvTr", "srvTrE", "srvE", "chm", "tbm", "infMode", "infO","infOK", "infSel", "infEd", "infV", "infOpen", "infFail", "infHelp", "opPk", "emT"];   // tbm · inf* = 편집 모드와 그 안의 고름 · 떠 둔 값(대표 261220 '저장 안 하고 새로고침하니 데이터가 빔') — 새로고침하면 편집 모드는 꺼지고 저장된 값 그대로   // srvInv* · srvStaff = 서버에서 읽은 초대 · 직원 목록, srvRows · srvE = 서버에서 읽은 학생 · 직원 표 줄(tools/srv-rows.js) — 브라우저에 남기지 않음(로그인이 바뀌어도 새로 읽음)
// 주소 바로가기(대표 261202 "링크마다 메인이 아니라 해당 지점으로 바로"): 메뉴 아래 '어디'를 주소 #/큰 메뉴/메뉴?키=값 으로.
// 탭(stab·tab·dtab·sTab·mTab) · 기간(per·view·a·dayOff·months) · 열린 줄·보조창(row·aside·none·stack·lesson·clsSel·drill·sel). 화면 첫 값과 다른 것만 주소에 씀
const LOC = ["stab", "tab", "dtab", "sTab", "mTab", "per", "pm", "view", "a", "dayOff", "months", "row", "aside", "none", "stack", "lesson", "clsSel", "drill", "sel", "pg"];   // sel은 배열일 때만(출결 [수업, 학생]) — 표 엔진의 sel(체크 고름)은 주소에 안 씀
// 화면을 넘어갈 때 함께 넘기는 틀 상태
const SYNC =["wide", "suser", "side", "chat", "chatAuto", "ctab", "openId", "added", "draft", "cs", "rres", "rexp", "resolved"];
fs.mkdirSync(DOCS + "app", { recursive: true });
// 움직임 층(팝오버·서랍·목록·눌림·화면 바꿈 등) — 원본 tools/motion.js, 화면마다·입구에 같이 넣음
const ROLE_JS = "<script>" + fs.readFileSync(path.join(__dirname, "role.js"), "utf8") + "</script>";   // 역할 글은 화면 글보다 먼저 실림(첫 그림에 hadaRole 있게). 화면은 ROLE_JS + child + MOTION_REST, 입구는 MOTION(= ROLE_JS + MOTION_REST) — 한 화면에 role.js 한 번
const MOTION_REST = "<script>" + fs.readFileSync(path.join(__dirname, "branch.js"), "utf8") + "</script><script>" + fs.readFileSync(path.join(__dirname, "parts", "values", "skin-lib.js"), "utf8") + "</script><script>" + fs.readFileSync(path.join(__dirname, "page-route.js"), "utf8") + "</script><script>" + fs.readFileSync(path.join(__dirname, "motion.js"), "utf8") + "</script>";
const MOTION = ROLE_JS + MOTION_REST;   // 역할 한 곳(tools/role.js)도 같은 길로 화면마다 · 입구에
let helm = "";
// 앱 덧붙임(화면 원본에 없고 frameInit 앞에 넣는 메서드 — 학생 = 기록 저장 · 서버 줄 · 출결 줄): 한 곳 tools/app-inject.cjs(화면 파일 이름이 열쇠), slots-check도 같은 것을 넣고 돌림
const APPINJ = require("./app-inject.cjs");
/* 화면마다 live.cjs(원본 → 앱 글)를 동시에 먼저 돌림(261213 병합 속도: 한 줄로 돌리면 약 10초) — 화면마다 입력 · 출력 파일이 따로라 결과는 같음. 아래 고리는 만든 글을 차례로 읽기만 */
{ const jobs = [], injs = [];
  for (const [id, file] of SCREENS) { let src = P + file;
    if (APPINJ.byFile[file]) { const injF = P + "_app-" + file; fs.writeFileSync(injF, APPINJ.apply(fs.readFileSync(src, "utf8"), file)); src = injF; injs.push(injF); }   // 출결 첫 체크: 시제품은 비어 있음(marks: {}) — 수업 표(tools/lesson-vals.js)도 같은 빈 값
    jobs.push([path.join(__dirname, "live.cjs"), src, path.join(os.tmpdir(), "app-" + process.pid + "-" + id + ".html")]); }
  const jf = path.join(os.tmpdir(), "build-app-jobs-" + process.pid + ".json"); fs.writeFileSync(jf, JSON.stringify(jobs));
  const r = cp.spawnSync("node", [path.join(__dirname, "par-spawn.cjs"), jf], { encoding: "utf8" });
  fs.unlinkSync(jf); injs.forEach((f) => fs.unlinkSync(f));
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); } }
const APP_OUT = [];   /* 다 만든 화면 글 — 아래에서 한 번에 나눠 씀(split-eng) */
for (const [id, file] of SCREENS) {
  const tmp = path.join(os.tmpdir(), "app-" + process.pid + "-" + id + ".html");   /* 작업 폴더 여럿이 같이 돌려도 섞이지 않게 pid를 붙임 */
  let html = fs.readFileSync(tmp, "utf8"); fs.unlinkSync(tmp);   /* 이 실행이 만든 임시 글 — 읽고 지움 */
  if (!helm) helm = html.slice(html.indexOf("</title>") + 8, html.indexOf("</head>"));
  const css = `<style id="app-css">
html,body{height:100%;overflow:hidden}
#out>div:first-child{height:calc(100vh / var(--hz,1))!important;max-width:none!important}
/* 틀 이름표(대표 261213 직접그린 22): 화면 머리 = [data-pghead] · 본문 = [data-pgwrap] · 채팅 시험 제어 = [data-part="채팅 시험 제어"] — 모두 Full.dc.html에 있음, 인라인 스타일 글자로 찾지 않음 */
[data-part="채팅 시험 제어"]{display:none!important}
body[data-built="0"] [data-pghead]>div:nth-child(2),body[data-built="0"] [data-pghead]>div:first-child>span:last-child,body[data-built="2"] [data-pghead]{visibility:hidden}
body[data-built="0"] #out>div:first-child>[data-pgwrap]>*,body[data-built="2"] #out>div:first-child>[data-pgwrap]>*{display:none!important}
body[data-built="0"] #out>div:first-child>[data-pgwrap]::before{content:"준비 중입니다";margin:48px auto;color:⟦값:회색-6⟧;font-size:⟦값:글자-14⟧px}
/* 차트(640×168 그림)가 카드를 채우고 글자는 폭과 상관없이 11px: 그림만 늘리고 글자·점은 되돌려 줄임(대표 261208 화면검사 5번) */
svg.cfit{overflow:visible}
svg.cfit text,svg.cfit circle{transform-box:fill-box;transform-origin:center;transform:scale(var(--ix,1),var(--iy,1))}
svg.cfit text[text-anchor="end"]{transform-origin:right center}
svg.cfit text:not([text-anchor]),svg.cfit text[text-anchor="start"]{transform-origin:left center}
svg.cfit line,svg.cfit path,svg.cfit rect,svg.cfit polyline,svg.cfit circle{vector-effect:non-scaling-stroke}
/* 도넛 범례: 글자가 세로로 쪼개지지 않게(3번). 좁으면 도넛 아래로 내려가는 것은 차트 부품(tpl/card-chart 범례 flex:0 1 260px · 바깥 flex-wrap)이 함 — 이름표 data-part(261213 직접그린 21) */
main [data-part="도넛 범례"] span{white-space:nowrap}
` + `</style>`;
  const child = `<script>
(function(){
const ID=${JSON.stringify(id)}, SKEY='hada-v3-screen-'+${JSON.stringify(STORES[id] || id)}, VER=7, OWNER=${JSON.stringify(ownerFor(id))}; const SHARED=SKEY!=='hada-v3-screen-'+ID||/^base/.test(ID)||${JSON.stringify(require('./base-links.cjs').linked||[])}.indexOf(ID)>=0;   /* 기준정보 화면은 메뉴 자리를 저장하지 않음(자리는 선언 그대로, 자리 번호가 바뀌어도 옛 저장이 어긋나지 않게) */   /* 다른 화면과 저장을 같이 쓰는 기준정보 복사 화면: 메뉴 위치(rs·ss)는 읽지도 쓰지도 않음(그 화면의 것으로 덮이면 빈 화면) */
const TRANS=${JSON.stringify(TRANS)}, SYNC=${JSON.stringify(SYNC)}, POS=['rs','ss','row','aside','pg'];   /* 마지막 자리(하위 메뉴 · 고른 줄 · 보조창 · 개별 페이지)는 기억하지 않음 — 메뉴는 늘 첫 모습으로(대표 261214). 보기 설정(열 · 필터 · 탭 등)만 남김 */
const send=(m)=>{ try{ parent.postMessage(Object.assign({hada:1,from:ID},m),'*'); }catch(e){} };
/* 주소 바로가기: 화면 첫 값(BASE)을 저장값을 덮기 전에 잡아 둠 — 주소에 없는 키는 이 값, 있는 키는 주소 값 */
const LOC=${JSON.stringify(LOC)}, BASE=JSON.parse(JSON.stringify((()=>{ const o={}; LOC.forEach(k=>{ if(comp.state[k]!==undefined) o[k]=comp.state[k]; }); return o; })()));
const encV=v=>v===true?'true':v===false?'false':v===null?'null':typeof v==='number'?String(v):typeof v==='string'?v:JSON.stringify(v);
const decV=s=>{ if(s==='true') return true; if(s==='false') return false; if(s==='null') return null; if(/^-?\\d+(\\.\\d+)?$/.test(s)) return Number(s); if(/^[\\[{]/.test(s)) return JSON.parse(s); return s; };
/* 고유 아이디(대표 261208 "줄 번호 말고 고유 아이디로"): 순서 번호 대신 그 데이터의 열쇠를 주소에 — 데이터 순서가 바뀌거나 줄이 늘어도 같은 줄이 열림.
   표 줄 row → id=열쇠(rowKey: 새 줄은 nid, 처음부터 있던 줄은 처음 이름) · 출결 고른 학생 sel → lk=수업(클래스 이름 + 시간, 그날 하나) & sk=학생 이름 · 출결 고른 수업 clsSel → ck=수업 */
const IDK=['id','lk','sk','ck','sc','dt'], LKEY=l=>l&&l.name?l.name+' '+l.t:'';
const attLs=(st)=>{ try{ return typeof comp.attDay==='function'?(comp.attDay(st)||[]):null; }catch(e){ return null; } };
/* 줄 목록(대표 261212 개별 페이지 틀2 ① "순번 말고 열쇠"): 학생 화면은 stuData, 공용 표(Std) 화면은 rows() — state.row가 가리키는 그 배열. 열쇠(rowKey)가 있는 줄만 id로, 없으면 옛 row=번호로 남김 */
const rowsOf=()=>{ try{ if(typeof comp.rowKey!=='function') return null; if(typeof comp.rows==='function'){ const a=comp.rows(); if(Array.isArray(a)) return a; } if(typeof comp.stuData==='function'){ const a=comp.stuData(); return Array.isArray(a)?a:null; } }catch(e){} return null; };   /* 엔진 sel0 = rows()[row] — 학생도 rows() 먼저(신규문의 메뉴는 rows()가 그 메뉴 줄만이라 stuData 순번이면 다른 줄을 가리킴, 261213) */
const toIds=(st, ks)=>{ const out=[]; let L; const ls=()=>L!==undefined?L:(L=attLs(st));
  ks.forEach(k=>{
    if(k==='dtab'&&typeof st.dtabL==='string'&&st.dtabL){ out.push('dt='+encodeURIComponent(st.dtabL)); return; }   /* 주소로 연 탭이 아직 번호로 안 바뀐 사이(asideMake 전)에도 탭을 주소에 남김 — 없으면 '#/…/id/탭'이 '#/…/id'로 떨어짐(261213 끼움 시험) */
    if(k==='dtab'&&typeof st.dtab==='number'&&st.dtab>0&&Array.isArray(comp._dtabs)&&comp._dtabs[st.dtab]){ out.push('dt='+encodeURIComponent(comp._dtabs[st.dtab])); return; }   /* 탭 = 이름으로 주소에(옛 dtab=번호 주소도 계속 읽힘) */
    if(k==='row'&&typeof st.row==='number'){ const R=rowsOf(), r=R&&R[st.row], key=r&&comp.rowKey(r); if(key){ out.push('id='+encodeURIComponent(key)); return; } }
    if(k==='sel'&&Array.isArray(st.sel)&&ls()){ const l=ls()[st.sel[0]], w=l&&l.who&&l.who[st.sel[1]]; if(l&&w&&LKEY(l)){ out.push('lk='+encodeURIComponent(LKEY(l)),'sk='+encodeURIComponent(w[0])); return; } }
    if(k==='clsSel'&&typeof st.clsSel==='number'&&ls()){ const l=ls()[st.clsSel]; if(LKEY(l)){ out.push('ck='+encodeURIComponent(LKEY(l))); return; } }
    out.push(k+'='+encodeURIComponent(encV(st[k]))); });
  return out; };
/* 주소의 열쇠를 지금 데이터의 자리로: 없는 열쇠면 null(→ 첫 화면) */
const fromIds=(ids, o)=>{ if(ids.dt!=null){ o.dtabL=ids.dt; }   /* 탭 이름 → 번호는 프레임이 탭 목록을 그린 뒤(asideMake) */ if(ids.sc!=null){ if(typeof comp.keyOf!=='function') return null; o.scOn=Object.assign({}, comp.state.scOn||{}, {[comp.keyOf()]:[ids.sc]}); }   /* sc = 상태 칩(고르기) 값 하나만 켜서 열기 */ if(ids.id!=null){ const hit=(A)=>Array.isArray(A)?A.findIndex(r=>comp.rowKey(r)===ids.id):-1, tl=typeof comp.TL==='function'&&typeof comp.rows==='function'; let i=-1;   /* 줄 순번 = 그 탭 rows() 기준: 주소의 탭 → 지금 탭 → 그 줄이 있는 첫 탭(합친 메뉴 · 대표 261218 — 재원생 학생을 신규문의 탭 순번으로 열던 것) */
    if(tl&&typeof o.stab==='number'){ try{ i=hit(comp.rows(o.stab)); }catch(e){} } if(i<0&&typeof o.stab!=='number'){ const R=rowsOf(); if(!R) return null; i=hit(R); if(i>=0&&tl) o.stab=comp.state.stab||0; }
    if(i<0&&tl){ const L=comp.TL(); for(let j=0;j<L.length&&i<0;j++){ try{ const k=hit(comp.rows(j)); if(k>=0){ i=k; o.stab=j; } }catch(e){} } }
    if(i<0) return null; o.row=i; }
  if(ids.lk!=null||ids.sk!=null||ids.ck!=null){ const L=attLs(Object.assign({}, comp.state, {dayOff:'dayOff' in o?o.dayOff:(BASE.dayOff||0)})); if(!L) return null;
    if(ids.ck!=null){ const i=L.findIndex(l=>LKEY(l)===ids.ck); if(i<0) return null; o.clsSel=i; }
    if(ids.lk!=null||ids.sk!=null){ if(ids.lk==null||ids.sk==null) return null; const li=L.findIndex(l=>LKEY(l)===ids.lk), si=li<0?-1:(L[li].who||[]).findIndex(w=>w[0]===ids.sk); if(si<0) return null; o.sel=[li,si]; } }
  return o; };
const locOf=()=>{ const st=comp.state; let ks=LOC.filter(k=>st[k]!==undefined&&(k!=='sel'||Array.isArray(st[k]))&&(JSON.stringify(st[k])!==JSON.stringify(BASE[k])||(k==='row'&&st.pg===true&&typeof comp.rowKey==='function')));
  /* 보조창 열림은 주소 키 하나로(261213 대표 작업: 닫을 때 aside=false ↔ none=false ↔ pg=false가 섞여 나옴): 닫힘 = aside=false 하나(처음부터 닫힌 화면이면 아무것도), 열림 = 줄 열쇠(id) · 개별 페이지면 pg=true. none · pg=false는 쓰지 않음(읽을 때 locParse가 채움) */
  if('aside' in BASE||'none' in BASE){ const closed=st.aside===false||st.none===true, bClosed=BASE.aside===false||BASE.none===true;
    ks=ks.filter(k=>k!=='none'&&(k!=='pg'||(st.pg===true&&!closed)));
    if(closed){ ks=ks.filter(k=>k!=='aside'&&k!=='row'&&k!=='dtab'); if(!bClosed&&'aside' in BASE) ks.push('aside'); } else if(st.aside!==undefined&&ks.indexOf('row')>=0) ks=ks.filter(k=>k!=='aside'); }
  return toIds(st, ks).join('&'); };   /* 개별 페이지(pg)는 첫 줄(row 0)도 열쇠를 주소에 둠 — 처음 상태와 같다고 빼면 열쇠가 주소에서 사라져 다시 열 때 다른 줄이 열림(대표 261212 수강) */
/* 주소 값 읽기: 모르는 키·꼴이 다른 값이면 null(→ 첫 화면) */
const locParse=(q)=>{ const o={}, ids={}; try{ for(const p of String(q||'').split('&').filter(Boolean)){ const i=p.indexOf('='), k=i<0?p:p.slice(0,i);
    if(IDK.indexOf(k)>=0){ const r=decodeURIComponent(i<0?'':p.slice(i+1)); if(!r||r.length>200||k in ids) return null; ids[k]=r; continue; }
    const v=decV(decodeURIComponent(i<0?'':p.slice(i+1)));
    if(LOC.indexOf(k)<0) return null; const b=BASE[k];
    if(k==='sel'&&!(Array.isArray(b)&&Array.isArray(v)&&v.length===b.length&&v.every(x=>Number.isInteger(x)&&x>=0))) return null;
    if(typeof v==='number'&&(!Number.isFinite(v)||Math.abs(v)>99999)) return null;
    if(b!==undefined&&b!==null&&v!==null&&typeof b!==typeof v) return null;
    if(Array.isArray(b)!==Array.isArray(v)&&b!=null&&v!=null) return null;
    if(typeof v==='string'&&!/^[A-Za-z0-9_가-힣 .-]{1,40}$/.test(v)) return null;
    if(typeof v==='number'&&(!Number.isInteger(v)||(v<0&&k!=='a'&&k!=='dayOff'))) return null;
    o[k]=v; } const r=fromIds(ids, o);
  if(r&&typeof r.row==='number'&&r.aside!==false){ if('none' in BASE) r.none=false; if('aside' in BASE) r.aside=true; }   /* 줄 열쇠가 있고 닫힘 표시가 없으면 = 그 줄 보조창 열림(locOf가 none · aside를 안 씀) */
  return r; }catch(e){ return null; } };
/* 적용 전 확인: 없는 줄(표 엔진 데이터 수)·없는 탭(학생 표 탭 줄 수)·그 값으로 그리면 오류 → false */
const locOk=(q, nx)=>{ if(!q) return false; try{
  if(typeof q.row==='number'){ let R=rowsOf(); if(typeof q.stab==='number'&&typeof comp.TL==='function'&&typeof comp.rows==='function'){ try{ const T=comp.rows(q.stab); if(Array.isArray(T)) R=T; }catch(e){} }   /* 줄 순번은 주소가 가리키는 탭의 줄 기준(fromIds와 같은 기준) — 지금 탭 줄 수로 재면 다른 탭의 줄(재원생 · 퇴원생)이 '없는 줄'로 걸려 첫 화면으로 튕김 */ if(R&&q.row>=R.length) return false; }
  if(typeof q.stab==='number'&&!(nx&&(nx.rs!==comp.state.rs||nx.ss!==comp.state.ss))){ const n=document.querySelectorAll('[data-tabl] [role="tab"]').length; if(n&&q.stab>=n) return false; }   /* 다른 메뉴로 가면 그려진 탭은 앞 메뉴 것 — 아래에서 그 메뉴 탭 수로 봄 */
  }catch(e){ return false; }
  const prev=comp.state; try{ comp.state=Object.assign({}, prev, nx); if(typeof q.stab==='number'&&nx&&(nx.rs!==prev.rs||nx.ss!==prev.ss)&&typeof comp.TL==='function'){ const n=comp.TL().length; if(n&&q.stab>=n) return false; } const v=comp.renderVals();
    if(Array.isArray(q.sel)&&Array.isArray(v.listGroups)){ const g=v.listGroups[q.sel[0]]; if(!g||!Array.isArray(g.rows)||q.sel[1]>=g.rows.length) return false; }   /* 출결 [수업, 학생]: 그날 없는 수업·학생 */
    return true; }catch(e){ return false; }finally{ comp.state=prev; } };
try{ if(ID==='stu'&&!localStorage.getItem(SKEY)&&localStorage.getItem('hada-v3-screen')) localStorage.setItem(SKEY, localStorage.getItem('hada-v3-screen')); }catch(e){}
try{ const sv=JSON.parse((localStorage.getItem(SKEY)||'null').replace(/신규학생/g,'신규문의')); if(sv&&sv.v===1&&sv.s){ const M1={"0,0":[0,0],"0,1":[0,1],"0,2":[0,2],"0,3":[0,3],"0,4":[0,4],"1,0":[2,0],"1,1":[2,1],"1,2":[2,2],"1,3":[2,3],"1,4":[2,5],"2,0":[3,2],"2,1":[3,3],"2,2":[3,4],"2,3":[3,0],"2,4":[3,1],"3,0":[4,0],"3,1":[4,1],"3,2":[4,2],"3,3":[4,3],"3,4":[4,4],"4,0":[5,0],"4,1":[5,1],"4,2":[5,3],"5,0":[6,0],"5,1":[6,2],"6,0":[2,6],"6,1":[5,4],"6,2":[7,1],"6,3":[7,2],"6,4":[7,3],"6,5":[7,4],"7,0":[8,0],"7,1":[8,1],"7,2":[8,2],"7,3":[8,3]}[sv.s.rs+','+sv.s.ss]; if(M1){ sv.s.rs=M1[0]; sv.s.ss=M1[1]; } else { delete sv.s.rs; delete sv.s.ss; } delete sv.s.cfgT; sv.v=2; }   /* 메뉴 3판(261209): 옛 메뉴 번호로 저장된 상태를 새 번호로 */
if(sv&&sv.v===2&&sv.s){ const M3={"0,0":[1,1],"0,1":[2,1],"0,2":[2,2],"0,3":[2,3],"0,4":[2,4],"0,5":[2,5],"1,0":[0,0],"1,1":[0,1],"1,2":[0,2],"1,3":[0,3],"1,4":[0,4],"1,5":[0,5],"1,6":[0,6],"1,7":[0,7],"1,8":[0,8],"2,0":[3,2],"2,1":[6,1],"2,2":[3,5],"2,3":[8,2],"2,4":[8,1],"2,5":[8,4],"2,6":[4,0],"3,0":[6,0],"3,1":[6,2],"3,2":[7,0],"3,3":[7,1],"3,4":[7,2],"4,0":[5,1],"4,1":[5,4],"4,2":[7,3],"4,3":[7,5],"4,4":[7,6],"4,5":[4,3],"4,6":[5,0],"5,0":[9,0],"5,1":[9,1],"5,2":[9,2],"5,3":[9,4],"5,4":[9,5],"6,0":[10,0],"6,1":[10,1],"6,2":[10,1],"6,3":[10,2],"7,0":[11,0],"7,1":[11,4],"7,2":[11,1],"7,3":[11,6],"7,4":[11,7],"7,5":[11,5],"8,0":[11,8],"8,1":[11,8],"8,2":[11,8],"8,3":[11,8]}[sv.s.rs+','+sv.s.ss]; if(M3){ sv.s.rs=M3[0]; sv.s.ss=M3[1]; } else { delete sv.s.rs; delete sv.s.ss; } delete sv.s.cfgT; sv.v=3; }   /* 메뉴 4판(261211): 3판 번호로 저장된 상태 → 4판 번호 */
if(sv&&sv.v===3&&sv.s){ const r0=sv.s.rs, s0=sv.s.ss; if(r0===5){ if(s0===0){ delete sv.s.rs; delete sv.s.ss; } else if(s0>0) sv.s.ss=s0-1; } else if((r0===0&&s0>=6)||(r0===9&&s0===5)||(r0===10&&s0===2)){ delete sv.s.rs; delete sv.s.ss; } delete sv.s.cfgT; sv.v=4; }   /* 메뉴 5판(261211): 과목 · 청구 항목 · 휴가 종류 = 옵션(설정)으로 — 라이브러리 번호만 한 칸씩 당김 */
if(sv&&sv.v===4&&sv.s){ const r1=sv.s.rs, s1=sv.s.ss; if(r1===11){ if(s1===8){ sv.s.rs=11; sv.s.ss=0; } else sv.s.rs=12; } delete sv.s.cfgT; sv.v=5; }   /* 메뉴 6판(261211): 메뉴얼 = 상위 메뉴 11(설정 › 메뉴얼 11,8 → 11,0) · 설정 = 12(11,x → 12,x) — 메뉴얼 먼저, 나머지 설정 */
if(sv&&sv.v===5&&sv.s){ const r2=sv.s.rs; if(r2===11){ sv.s.rs=11; sv.s.ss=9; } else if(r2===12) sv.s.rs=11; delete sv.s.cfgT; sv.v=6; }   /* 메뉴 7판(261213): 메뉴얼 큰 메뉴 폐지 → 설정 맨 끝 칸(11,9)으로 · 설정 = 11(12,x → 11,x) — 메뉴얼(옛 11) 먼저 */
if(sv&&sv.v===6&&sv.s){ const r3=sv.s.rs, s3=sv.s.ss; if(r3===11){ if(s3===9){ sv.s.rs=11; sv.s.ss=0; } else sv.s.rs=12; } delete sv.s.cfgT; sv.v=7; }   /* 메뉴 8판(261214): 메뉴얼 = 상위 메뉴 11(문서 9칸) · 설정 = 12 — 설정 › 메뉴얼(11,9) → 11,0 · 설정 11,x → 12,x */
if(sv&&sv.v===VER&&sv.s){ TRANS.forEach(k=>delete sv.s[k]); POS.forEach(k=>delete sv.s[k]); if(typeof comp.oldFix==='function') sv.s=comp.oldFix(sv.s);   /* 옛 저장값(줄 · 칩 선택 · 필터 · 탭) → 새 값, 표 = val-lib OLDV */ if(SHARED){ delete sv.s.rs; delete sv.s.ss; } if(sv.s.lx&&Array.isArray(sv.s.lx.add)) sv.s.lx.add=sv.s.lx.add.filter(x=>String(x.name||'').trim()); if(ID==='letterstd'&&sv.s.lx&&Array.isArray(sv.s.lx.add)) sv.s.lx.add=sv.s.lx.add.map(x=>('c5' in x&&['안내','일정','행사'].indexOf(x.c1)>=0)?{nid:x.nid,name:x.name,status:x.status,c0:x.c0,c1:x.c2,c2:x.c3,c3:x.c4,c4:x.c5}:x); Object.assign(comp.state, sv.s); } }catch(e){}
/* 등록 저장은 하나(대표 261208): 수강 저장 hada-v3-enr = 클래스 › 수강학생(enrstd)이 쓰고(메뉴 enr-extra.js enrFlush가 lx.bx 꼴로), 학생 표 · 출결 · 수강료가 읽음.
   껍데기는 다른 탭에서 바뀌면 읽는 화면을 다시 그리게만 함 — 수강학생 화면 lx를 이 저장으로 덮거나 쓰지 않음(꼴이 달라 줄이 사라짐, 261213 enr-id-fix에서 확인) */
const EKEY='hada-v3-enr'; let curSt='', ownLx=null;
window.hadaGo=(id,rs,ss,sync,open)=>send({go:id, rs, ss, sync:sync||{}, open});
/* 설정 > 휴지통에서 되살리면 그 화면 저장(lx.del)이 바뀜 — 열려 있는 화면도 바로 다시 읽음(대표 261208 휴지통) */
window.addEventListener('storage',e=>{ if(curSt&&e.key==='hada-v3-screen-'+curSt&&e.newValue){ try{ const o=JSON.parse(e.newValue); const lx=o&&o.s&&o.s.lx; if(lx&&JSON.stringify(lx)!==JSON.stringify(comp.state.lx||{})) oSet({lx}); }catch(x){} return; } if(curSt||e.key!==SKEY||!e.newValue) return; try{ const o=JSON.parse(e.newValue); const lx=o&&o.s&&o.s.lx; if(lx&&JSON.stringify(lx)!==JSON.stringify(comp.state.lx||{})) comp.setState({lx}); }catch(x){} });
window.addEventListener('storage',e=>{ if(e.key==='hada-v3-cls'&&ID==='stu'){ comp.setState({enrV:Date.now()}); return; } if(e.key!==EKEY) return; if(ID==='stu'||ID==='att'||ID==='fee') comp.setState({enrV:Date.now()}); });   /* 학생 표 · 출결 명단(시간표) · 수강료(등록 금액)도 다시 그림 */
let active=false, lastKey=null, lastAt=null, atT=null, atMsg=null;
/* 뒤로가기 한 단계씩: 한 번 누름에 여러 번 그려져도 120ms 안의 것은 한 칸으로 묶어 틀에 알림 */
const sendAt=()=>{ clearTimeout(atT); atT=null; if(atMsg){ const m=atMsg; atMsg=null; send(m); } };
/* 옛 stats 화면이 없어져 학생 현황 탭 넘김은 항상 꺼짐(CH = false) — 아래 mark 의 ch 갈래는 죽은 길 */
const CH=()=>false;
const mark=()=>{ if(ID==="frame"||ID==="tdck"){ document.body.dataset.built=(ID==="frame"&&OWNER[comp.state.rs+','+comp.state.ss]==="frame")?'0':'1'; return; } /* 아직 화면 없는 칸(법정서류 · 관 정보 · 가정통신문 · 결제 · 근무)은 기본 틀이 맡아 '준비 중' 빈 화면(눈검수 261211 #4) */ /* 기본 틀 · 체크(출결) 표준 페이지: 메뉴와 상관없이 늘 보임(cal은 261209부터 일정 메뉴, attck는 대표 확인 뒤 출결 메뉴로) */ const st=comp.state, ch=CH(st), k=st.rs+','+st.ss+(ch?':c':''), own=ch?'stats':OWNER[st.rs+','+st.ss];
  document.body.dataset.built = own===ID ? '1' : (own ? '2' : '0');
  if(active && own && own!==ID && k!==lastKey){ const sync={}; SYNC.forEach(x=>{ if(x in st) sync[x]=st[x]; }); send({go:own, rs:st.rs, ss:st.ss, sync}); }
  if(active && own===ID){ const loc=locOf(), at=k+'?'+loc; if(at!==lastAt){ lastAt=at; atMsg={at:k, loc, rs:st.rs, ss:st.ss, stab:st.stab}; clearTimeout(atT); atT=setTimeout(sendAt,120); } }   /* 뒤로가기·주소용: 지금 메뉴와 '어디'를 틀에 알림 */
  lastKey=k; };
/* 아직 화면이 없는 칸(built 0): 화면이 붙이는 셋째 경로(탭 이름)를 떼고 '묶음 › 칸'만(대표 261209 범위 8) */
/* 채움 건수(범위 10): 지금 보이는 자기 칸의 머리 건수(headCount의 숫자)를 'hada-v3-count'에 { "rs,ss": n }로 — 기준정보 칸 초록 표시가 읽음 */
const CKEY2='hada-v3-count'; let lastCnt=null;
if(ID!=='frame'&&ID!=='tdck'){ const o3=comp.renderVals.bind(comp); comp.renderVals=function(){ const v=o3(), st=comp.state, k=st.rs+','+st.ss; if(!CH(st)&&!OWNER[k]&&typeof v.crumbA==='string'&&v.crumbA.indexOf(' › ')>0){ const p=v.crumbA.split(' › '); v.crumbA=p[0]; v.crumbB=p[1]; v.cbBg='transparent'; }
  if(active&&OWNER[k]===ID&&v.headCount!=null&&v.headCount!==''){ const n=parseInt(String(v.headCount).replace(/[^0-9]/g,''),10); if(Number.isFinite(n)&&lastCnt!==k+'='+n){ lastCnt=k+'='+n; try{ const m=JSON.parse(localStorage.getItem(CKEY2)||'{}')||{}; if(m[k]!==n){ m[k]=n; localStorage.setItem(CKEY2, JSON.stringify(m)); } }catch(e){} } }
  return v; }; }
/* 좁은 폭 A안(대표 261208): 보조창(본문 안 aside)을 뺀 본문이 FITMIN보다 좁으면 채팅을 아이콘 줄로 접고(chatAuto),
   보조창이 닫히거나 넓어지면 다시 폄. 접힌 채팅을 사람이 다시 열면 보조창을 열고 닫기 전까지 그대로 둠. 모든 화면 같은 규칙 */
const FITMIN=${require("./parts/values/values.json").폭["본문폭-좁은-끝"] + 1};   /* 본문폭-좁은-끝(679)보다 넓어야 함 = 680 — 값 파일 폭 묶음(대표 261214) */ let fitT=null, userOpen=false, lastDw=false;
const fitChat=()=>{ const st=comp.state; if(!('chat' in st)) return; if(typeof comp.frFit==='function') return; /* 새 기본 틀 화면은 틀 안 규칙(frFit)이 맡음 */
  const main=document.querySelector('#out>div:first-child>[data-pgwrap]'); if(!main) return;
  const mw=main.getBoundingClientRect().width; let dw=0; main.querySelectorAll('aside').forEach(a=>{ if(a.offsetParent) dw=Math.max(dw,a.getBoundingClientRect().width); });
  if((dw>0)!==lastDw){ userOpen=false; lastDw=dw>0; }
  let next=null;
  if(st.chat && st.chatAuto){ userOpen=true; next={chatAuto:false}; }
  else if(st.chat && !userOpen && mw-dw<FITMIN) next={chat:false, chatAuto:true};
  else if(!st.chat && st.chatAuto){ const grow=(st.cw||340)-64; if(mw-grow-dw>=FITMIN) next={chat:true, chatAuto:false}; }
  if(next){ if(next.chat===true) userOpen=false; clearTimeout(fitT); fitT=setTimeout(()=>{ if(next.chat===true) comp.state.chatAuto=false; comp.setState(next); },0); } };
window.addEventListener('resize',()=>{ clearTimeout(fitT); fitT=setTimeout(fitChat,120); });
/* 차트 맞추기(5번): 640×168 그림을 카드 남은 높이까지 늘리고(비율 고정 안 함) 글자·점은 거꾸로 줄여 11px 그대로 */
const fitCharts=()=>{ document.querySelectorAll('main svg[viewBox="0 0 640 168"]').forEach(sv=>{ const p=sv.parentElement; if(!p||!sv.getBoundingClientRect().width) return;
  sv.classList.add('cfit'); sv.setAttribute('preserveAspectRatio','none'); sv.style.height=''; const w=sv.getBoundingClientRect().width;
  const kids=[...p.children].filter(c=>c.offsetParent); let sib=0; kids.forEach(c=>{ if(c!==sv) sib+=c.getBoundingClientRect().height; });
  const gap=parseFloat(getComputedStyle(p).rowGap)||0, avail=p.clientHeight-sib-gap*(kids.length-1), H=Math.round(Math.max(140, Math.min(avail, w*0.75)));
  sv.style.height=H+'px'; sv.style.setProperty('--ix',(640/w).toFixed(4)); sv.style.setProperty('--iy',(168/H).toFixed(4)); }); };
/* 학생 현황 탭 줄(3번): 학생 표와 같은 규칙 — 다 안 들어가면 오른쪽 끝 탭부터 "… n개 더"로, 지금 탭은 늘 보임 */
let fitA=null, fitRO=null; const fitAll=()=>{ try{ fitCharts(); }catch(e){}
  if(!fitRO&&typeof ResizeObserver!=='undefined'){ const m=document.querySelector('#out>div:first-child>[data-pgwrap]'); if(m){ fitRO=new ResizeObserver(()=>{ clearTimeout(fitA); fitA=setTimeout(()=>{ fitChat(); fitAll(); },60); }); fitRO.observe(m); } } };
/* 주소로 연 뒤 그려진 화면 확인: 줄·보조창을 열라 했는데 보조창이 없거나, 보조창 탭 번호가 넘치면 첫 화면 */
let chk=null; const runChk=(q)=>{ const as=[...document.querySelectorAll('aside')].filter(a=>!/채팅|사이드 메뉴/.test(a.getAttribute('aria-label')||'')&&a.offsetParent);
  const want=Array.isArray(q.sel)||q.none===false||q.aside===true;
  const tabsBad=typeof q.dtab==='number'&&q.dtab>0&&(()=>{ const t=as.filter(a=>a.querySelector('[role="tab"]')); return !t.length||t.every(a=>q.dtab>=a.querySelectorAll('[role="tab"]').length); })();
  if((want&&!as.length)||tabsBad){ const b={}; LOC.forEach(k=>{ b[k]=k in BASE?JSON.parse(JSON.stringify(BASE[k])):undefined; }); comp.setState(b); send({bad:1}); } };
/* 할 일 배지(R14, 기준틀 261209): 지금 보이는 자기 칸이 명세 nav를 가지면 그 탭의 숫자(탭 배지와 같은 값) 또는 체크 놓침 수를 'hada-v3-nav'에 { "rs,ss": n } — 틀 서브 메뉴가 읽음. 탭을 못 보는 사람(권한)은 탭이 없어 안 적힘 */
const NAV=${JSON.stringify(NAV)}; let lastNav=null;
const navCnt=()=>{ const st=comp.state, k=st.rs+','+st.ss, nv=NAV[k]; if(!active||!nv||OWNER[k]!==ID) return; let n=null;
  if(nv.fn&&typeof comp[nv.fn]==='function'){ try{ n=+comp[nv.fn]()||0; }catch(e){ n=null; } }
  else if(nv.tab){ const want=[].concat(nv.tab), tabs=[...document.querySelectorAll('[role="tab"]')].map(b=>{ const t=b.textContent.replace(/\\s+/g,' ').trim(), m=t.match(/^(.*?)\\s*(\\d+)$/); return m?{name:m[1].trim(), n:+m[2]}:{name:t, n:null}; });
    for(const w of want){ const t=tabs.find(x=>x.name===w); if(t){ n=t.n==null?0:t.n; break; } } }
  else if(nv.miss){ const b=[...document.querySelectorAll('button')].find(x=>/놓친/.test(x.textContent)); if(b){ const m=b.textContent.match(/(\\d+)/); n=m?+m[1]:0; } }
  if(n==null||lastNav===k+'='+n) return; lastNav=k+'='+n; try{ const m=JSON.parse(localStorage.getItem('hada-v3-nav')||'{}')||{}; if(m[k]!==n){ m[k]=n; localStorage.setItem('hada-v3-nav', JSON.stringify(m)); } }catch(e){} };
const oDraw=draw; draw=function(){ oDraw(); mark(); fitChat(); fitAll(); setTimeout(navCnt,0); if(chk){ const c=chk; chk=null; setTimeout(()=>runChk(c),30); } };
let svT=null; const persist=()=>{ clearTimeout(svT); svT=setTimeout(()=>{ try{ const o={}; Object.keys(comp.state).forEach(k=>{ if(POS.includes(k)) return; if(!TRANS.includes(k)) o[k]=(k==='lx'&&curSt)?ownLx:comp.state[k]; }); localStorage.setItem(SKEY, JSON.stringify({v:VER,s:o})); }catch(e){} },300); };
/* 탭별 원본 저장 열쇠(대표 261212 기준정보): 탭 선언 store:'<화면 id>' = 그 탭에 있는 동안 lx(줄 추가·고침·삭제)를 그 화면의 저장(hada-v3-screen-<id>.s.lx)에서 읽고 거기에 씀. 이 화면 자기 저장에는 자기 lx(ownLx)만 남김 */
const oSet=comp.setState.bind(comp); const kOf=(id)=>'hada-v3-screen-'+id;
const stOf=()=>{ try{ const t=typeof comp.tabOf==='function'?comp.tabOf(comp.state.stab||0):null; return (t&&t.store)||''; }catch(e){ return ''; } };
const readLx=(id)=>{ try{ const o=JSON.parse(localStorage.getItem(kOf(id))||'null'); return (o&&o.s&&o.s.lx)||{}; }catch(e){ return {}; } };
const writeLx=(id,lx)=>{ try{ const o=JSON.parse(localStorage.getItem(kOf(id))||'null')||{v:VER,s:{}}; o.s=o.s||{}; o.s.lx=lx; if(!o.v) o.v=VER; localStorage.setItem(kOf(id),JSON.stringify(o)); }catch(e){} };
const tabSync=()=>{ const st=stOf(); if(st===curSt){ if(st) writeLx(st, comp.state.lx||{}); return; } if(curSt) writeLx(curSt, comp.state.lx||{}); else ownLx=comp.state.lx||{}; const was=curSt; curSt=st; if(st) oSet({lx:readLx(st)}); else { oSet({lx:ownLx||{}}); ownLx=null; } };
comp.setState=function(o,cb){ oSet(o,cb); try{ tabSync(); }catch(e){} persist(); }; try{ tabSync(); }catch(e){}
const orig=comp.renderVals.bind(comp); comp.renderVals=function(){ const v=orig(); v.outPick=()=>send({logout:1}); return v; };
document.addEventListener('click',e=>{ const m=e.target.closest('[role="menuitem"]'); if(m && /로그아웃/.test(m.textContent)) send({logout:1}); },true);
/* 강사로 보기(대표 261208): 매뉴얼 '관리자'(원장만 봄) 갈래는 강사에게 숨김 — 하위 메뉴에서 빼고, 주소로 와도 첫 갈래. 역할은 브라우저에 하나(모든 화면 같음) */
const RKEY='hada-v3-role', MAN=${MAN_I}, ADM=${ADM_I};
const isT=()=>{ try{ return window.hadaRole?hadaRole.role()==='강사':localStorage.getItem(RKEY)==='강사'; }catch(e){ return false; } };
const o3=comp.renderVals.bind(comp); comp.renderVals=function(){ const t=isT(), st=comp.state; if(t && MAN>=0 && (st.rs??1)===MAN && (st.ss??0)===ADM) comp.state=Object.assign({}, st, {ss:0});
  const v=o3(); Object.assign(v, { roleTogOn:true, roleOn:t?'true':'false', roleSw:t?'⟦값:강조⟧':'#CFCCC5', roleX:t?'14':'0' }); if(t) Object.assign(v, { profRole:'강사', profRoleBg:${JSON.stringify(ROLE_BADGE["강사"].bg)}, profRoleInk:${JSON.stringify(ROLE_BADGE["강사"].ink)} });   /* 강사로 보기 = 배지도 강사(초록) — 배지 자리는 틀 {{profRole}}·{{profRoleBg}}·{{profRoleInk}} */
  if(t && MAN>=0 && (comp.state.rs??1)===MAN && Array.isArray(v.subs)) v.subs=v.subs.filter(x=>x.label!=='관리자'); return v; };
document.addEventListener('click',e=>{ if(!e.target.closest('[data-roletog]')) return; e.stopPropagation(); try{ if(window.hadaRole) hadaRole.set(isT()?'원장':'강사'); else localStorage.setItem(RKEY, isT()?'원장':'강사'); }catch(x){} draw(); },true);
window.addEventListener('storage',e=>{ if(e.key===RKEY||e.key==='hada-v3-perm') draw(); }); window.addEventListener('hada-role',()=>draw());
/* 떠 있는 목록 · 메뉴 · 선택 창이 화면 밖으로 잘리지 않게(대표 261212 "어떤 경우에도 입력창이 가려지면 아무것도 할 수 없다") — 그린 뒤 화면 아래 · 오른쪽을 넘으면 위 · 왼쪽으로 당겨 보임(CSS translate, 자리값은 그대로). 입력 칸 목록은 표 코드가 입력창 위로 올림 */
(()=>{ let q=0; const fit=()=>{ q=0; const vw=innerWidth, vh=innerHeight; document.querySelectorAll('[style*="position:fixed"][style*="box-shadow:0 8px 28px"]').forEach(el=>{ el.style.translate=''; const r=el.getBoundingClientRect(); if(!r.width||!r.height||(r.width>vw*0.9&&r.height>vh*0.9)) return; let dx=0, dy=0; if(r.bottom>vh-8) dy=(vh-8)-r.bottom; if(r.top+dy<8) dy=8-r.top; if(r.right>vw-8) dx=(vw-8)-r.right; if(r.left+dx<8) dx=8-r.left; if(dx||dy) el.style.translate=Math.round(dx)+'px '+Math.round(dy)+'px'; }); };
  const go=()=>{ if(!q){ q=1; requestAnimationFrame(fit); } };
  new MutationObserver(go).observe(document.body,{childList:true,subtree:true}); addEventListener('resize',go); addEventListener('scroll',go,true); addEventListener('input',go,true); })();
/* 단축키(대표 261217 — 맨 [ ]는 글자 입력과 겹쳐 Alt를 붙임): Alt+[ = 왼쪽 사이드 메뉴 열고 닫기 · Alt+] = 오른쪽 채팅 열고 닫기. 글 쓰는 칸 안에서도 됨(Alt 조합은 글자가 아님) · 조합 중·Ctrl/⌘ 함께면 무시. 자판 자리(e.code)로 봄 — 맥 Option+[는 다른 글자를 냄 */
document.addEventListener('keydown',e=>{ if(!e.altKey||e.ctrlKey||e.metaKey||e.isComposing) return; const k=e.code==='BracketLeft'?'[':e.code==='BracketRight'?']':''; if(!k) return;
  if(brk(k)) e.preventDefault(); });
function brk(k){ const st=comp.state; if(!((k==='['?'wide':'chat') in st)) return false; const b=[...document.querySelectorAll(k==='['?'[data-sidetg]':'[data-chattg]')].find(x=>x.getClientRects().length); if(b) b.classList.add('tbn-hit');   /* 단축키로 눌러도 단추가 눌린 모양(되돌리기 단추와 같은 tbn) — 눌린 모양을 보인 뒤 열고 닫음 */
  setTimeout(()=>{ if(b) b.classList.remove('tbn-hit'); const s2=comp.state; if(k==='['){ comp.setState({wide:!s2.wide}); return; } const shown=!!s2.chat && !(typeof comp.frFit==='function' && comp.frFit().chat); comp.setState(shown?{chat:false, cuser:true}:{chat:true, cuser:true}); }, b?120:0); return true; }   /* 눈에 보이는 상태 기준: 좁은 자리 자동 접힘(chat:true인데 64)에서는 ]가 펼침 — 보조창이 열려 있어도(대표 261214) */
/* 사이드 메뉴 아래 [메뉴 편집] = 설정 > 메뉴(menustd, 대표 261208 — DB 관리의 메뉴 편집 탭은 261213 설정 › 메뉴 한 곳으로 모음) */
document.addEventListener('click',e=>{ const b=e.target.closest('aside[aria-label="사이드 메뉴"] button'); if(!b || b.textContent.trim()!=='메뉴 편집') return; e.stopPropagation();
  const st=comp.state; if(ID==='menustd') return;
  const sync={}; SYNC.forEach(x=>{ if(x in st) sync[x]=st[x]; }); lastKey='12,3'; send({go:'menustd', rs:12, ss:3, sync}); },true);
window.addEventListener('message',e=>{ const d=e.data; if(!d||!d.hada||d.from) return;
  if(d.key==='['||d.key===']'){ brk(d.key); return; }   /* 껍데기에서 누른 [ ] (메뉴 · 빈 곳을 누른 뒤 초점이 껍데기에 있을 때, 대표 261217 '[ ] 단축키 사라졌어?') */
  if(d.key==='esc'){ try{ window.focus(); }catch(e){} (document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true})); return; }   /* 껍데기에서 누른 Esc — 화면 안에서 누른 것과 같은 길, 다음 Esc부터는 화면이 바로 받음 */
  if('act' in d){ active=!!d.act; if(active){ lastAt=null; mark(); } }
  if('setCur' in d) comp.setState('f_cur' in comp.state ? {f_cur:d.setCur, f_open:false} : {cur:d.setCur, open:false});   // 관 칸: 틀 공용 화면은 f_cur, 학생 표 계열은 cur
  if(d.goto){ let o={}; if(typeof d.loc==='string'&&/(^|&)id=/.test(d.loc)&&(comp.state.rs!==d.rs||comp.state.ss!==d.ss)) comp.setState({rs:d.rs, ss:d.ss});   /* 열쇠(id=) → 줄 순번은 가는 메뉴의 rows() 기준이라 메뉴를 먼저 옮김(신규문의 = 그 메뉴 줄만, 261213) */ if(typeof d.loc==='string'){ const q=locParse(d.loc); if(!q){ send({bad:1}); return; } LOC.forEach(k=>{ o[k]=k in BASE?JSON.parse(JSON.stringify(BASE[k])):undefined; }); Object.assign(o,q); }   /* 주소로 오면 '어디'는 주소 값만으로(저장값 무시) */
    const rs0={}; if(typeof d.loc!=='string'&&lastKey&&lastKey!==d.rs+','+d.ss) LOC.forEach(k=>{ rs0[k]=k in BASE?JSON.parse(JSON.stringify(BASE[k])):undefined; });   /* 같은 화면 파일이 다른 메뉴로 넘어가면(클래스 → 수강학생) 앞 메뉴의 탭 · 줄 · 보조창 · 페이지를 처음 값으로 — 경로에 앞 화면 탭 이름이 잠깐 남고 주소에 앞 줄 id가 붙던 것(261213 대표 작업) */
    const nx=Object.assign({}, rs0, d.sync||{}, o, {rs:d.rs, ss:d.ss});
    { const g=${JSON.stringify(MENU)}[d.rs]; if(g&&g[0]==='시작하기'&&!(typeof d.loc==='string'&&/(^|&)stab=/.test(d.loc))) nx.stab=0; }   /* 시작하기 칸이 실제 화면으로 열릴 때: 현황·대시보드 탭은 숨겨져(대표 261212) 항상 첫 탭 — 앞 화면의 탭이 새지 않게 */
    if(typeof d.loc==='string'&&!locOk(locParse(d.loc), nx)){ send({bad:1}); return; }   /* 그려 보고 안 되면 적용하지 않음(저장값도 안 바뀜) */
    lastKey=d.rs+','+d.ss; lastAt=null; if(typeof d.loc==='string') chk=locParse(d.loc); comp.setState(nx);
    if(d.sync&&d.sync.staffGo&&comp.staffGoTo) setTimeout(()=>comp.staffGoTo(d.sync.staffGo),30);
    if(d.sync&&d.sync.enrGo&&comp.enrGoTo) setTimeout(()=>comp.enrGoTo(d.sync.enrGo),30);  /* open = 그 줄 보조창 열기(열쇠 또는 이름) — 클래스 재원 명단 → 학생 */ if(d.open&&comp.stuData){ const D=comp.stuData(), i=D.findIndex(r=>(comp.rowKey(r)||r.name)===d.open||r.name===d.open); if(i>=0){ const st={row:i, aside:true, none:false, dtab:0, ie:null, ed:null}; if(ID==='stu'){ const PL={'재원':[2,0],'휴원':[2,0],'등록 보류':[2,0],'‹관› 재원':[2,3],'수강 예정':[1,0],'신규문의':[1,0],'퇴원':[3,0]}[comp.stuStKind?comp.stuStKind(D[i].status):D[i].status];   /* 서버 7상태(대표 261213): 재원 · 휴원 · 등록 보류 = 재원생 칩 보기, ‹관› 재원 = 재원생 '다른 관 재원' 탭, 수강 예정 = 신규문의 */ if(PL){ st.rs=3; st.ss=PL[0]; st.stab=PL[1]; } else { st.stab=3; } } if(ID==='stu'){ comp.setState({rs:st.rs!=null?st.rs:comp.state.rs, ss:st.ss!=null?st.ss:comp.state.ss, stab:st.stab}); const R2=rowsOf()||D, k=comp.rowKey(D[i])||D[i].name, i2=R2.findIndex(r=>(comp.rowKey(r)||r.name)===k); if(i2>=0) st.row=i2; }   /* 줄 순번은 옮겨 간 메뉴의 rows() 기준(rowsOf와 같은 배열) */   /* 메뉴 6판 이후: 학생 > 신규문의(1)·재원생(2)·퇴원생(3) 안의 탭 — 상태로 그 학생이 있는 메뉴 · 탭을 찾아 감 */ comp.setState(st); } }
    if(d.sync&&d.sync.cnGo&&comp.cnGoTo) setTimeout(()=>comp.cnGoTo(d.sync.cnGo),40);
    if(d.sync&&d.sync.cnNew&&comp.cnNewFor) setTimeout(()=>comp.cnNewFor(d.sync.cnNew),60); } });  /* 학생 기록 탭 '상담에서 보기' → 상담 화면 그 줄 보조창 · 기록 탭(261210 대표) */
/* 줄 ⋯ 메뉴 '주소 복사'는 엔진 메뉴 부품(core/06 menuItems)에 있음 — 앱은 훅만 줌: 그 줄을 보조창으로 연 뒤 그 주소를 복사(대표 261213 직접그린) */
comp.urlCopyHook=()=>setTimeout(()=>{ mark(); sendAt(); send({copy:1}); },0);
/* 떠나기 전 묻기(대표 261219): 개별 페이지 · 보조창에서 고친 칸이 남은 채 메뉴 · 줄 · 페이지를 떠나는 상태 바꿈은 껍데기 확인 창을 먼저 거침(껍데기 hadaLeave). 끼운 화면(emb)은 자기 줄을 떠나지 않으므로 걸지 않음 */
if(!(window.hadaPage&&window.hadaPage.emb)){ const set0=comp.setState.bind(comp), LV=()=>{ try{ return window.top!==window&&window.top.hadaLeave||null; }catch(e){ return null; } }, KS=['rs','ss','pg','row','aside'];
  comp.setState=function(o,cb){ const S0=comp.state||{}; if(o&&typeof o==='object'&&(S0.pg||S0.aside)&&KS.some(k=>k in o&&o[k]!==S0[k])){ const L=LV(); if(L&&L.dirty()){ L.run(()=>set0(o,cb)); return; } } return set0(o,cb); }; }
draw(); send({ready:1, rs:comp.state.rs, ss:comp.state.ss});
})();
</script>`;
  if (!html.includes("data-roletog")) console.warn("강사로 보기 스위치 없음(틀 Full.dc.html 사이드 아래 roleTogOn 자리):", id);   /* 스위치는 틀에 있음 — 앱은 roleTogOn 값만 켬(대표 261213 직접그린 23) */
  html = html.replace(/<head[^>]*>/, (m) => m + LS_CACHE + DATA_RESET + ZOOM_JS);
  /* 첫 그림 한 번 덜기(261214 화면 속도): 엔진(live.cjs)이 만들자마자 그린 첫 그림은 곧바로 아래 앱 글이 저장 상태를 넣고 draw()로 다시 그려 버려짐 — 앱 화면에서만 엔진 끝 draw()를 뺌(화면 하나 약 0.2초 · 4배 느린 CPU) */
  { const F = "comp = new C({}); if (comp.componentDidMount) setTimeout(()=>comp.componentDidMount(),0); draw();", n = html.split(F).length - 1; if (n !== 1) throw new Error(id + ": 엔진 첫 그림 줄을 못 찾음(" + n + ")"); html = html.replace(F, () => F.slice(0, -" draw();".length)); }
  html = html.replace("</head>", css + "</head>").replace(/<\/body>\s*<\/html>\s*$/, () => ROLE_JS + child + MOTION_REST + "</body></html>");
  html = html.replace(/<title>[^<]*<\/title>/, "<title>하다 학원관리 v3 · " + id + "</title>");
  // 공용 편집기를 쓰는 화면(<hada-doc> — 학생 보조창 기록 탭 등)은 부품 글을 머리에 넣음(261209 대표 "진행시켜" — 기록 탭에 편집기)
  if (html.includes("<hada-doc")) html = html.replace("</head>", () => "<script>" + fs.readFileSync(path.join(__dirname, "editor", "hada-doc.js"), "utf8") + "</script></head>");
  // 날짜·시각 기간 입력 부품(<hada-range>)을 쓰는 화면은 부품 글을 머리에 넣음(261212 대표 — 입력 모드 · 선택 모드 공통 부품)
  if (html.includes("<hada-range")) html = html.replace("</head>", () => "<script>" + fs.readFileSync(path.join(__dirname, "range", "hada-range.js"), "utf8") + "</script></head>");
  // 아이콘 고르기 창(공용 표 icoPop)이 있는 화면은 Feather 전체(MIT, tools/icons-feather.js)를 머리에 넣음(261210 대표 "feathericon 다 사용 가능 · 검색도")
  // 보기 방식 팝오버(공용 부품 view-pop)가 있는 화면은 부품 함수 VIEWPOP(tools/parts/view-pop-lib.js)을 머리에 넣음(Feather와 같은 길)
  if (html.includes("data-viewpop")) html = html.replace("</head>", () => "<script>" + fs.readFileSync(path.join(__dirname, "parts", "view-pop-lib.js"), "utf8") + "</script></head>");
  // 새 공용 부품(가지 new-parts-4 · 모듈 2-04 말줄임 · 2-05 +n 접기 · 나눠 그리기 · 4-01 팝오버 껍데기, 261214): 표지가 있는 화면에 부품 함수를 넣음(view-pop과 같은 길)
  //   잘린 글 말풍선(대표 261214 "잘렸을 때만"): 마우스 · 초점이 온 글이 잘렸으면(data-clip = CLIP.sync, 그 밖 손 말줄임 = text-overflow:ellipsis 넘침) POPSHELL 말풍선 층에 전체 글 — 화면마다 손으로 쓴 말줄임 213곳도 같이
  { const NP = [["data-clip", "clip-lib.js"], ["data-more-chip", "more-chip-lib.js"], ["data-pop-shell", "pop-shell-lib.js"], ["data-status-pop", "status-pop-lib.js"], ["data-win-rows", "win-rows-lib.js"]], need = NP.filter(([m]) => html.includes(m)), tip = need.some(([m]) => m === "data-clip");
    if ((tip || need.some(([m]) => m === "data-status-pop")) && !need.some(([m]) => m === "data-pop-shell")) need.unshift(["data-pop-shell", "pop-shell-lib.js"]);
    const TIP = "(function(){var t=null,h=null;function off(){if(h)h.close(false);h=null;t=null}function cut(x){for(var k=0;x&&x.nodeType===1&&k<4;k++,x=x.parentElement){if(x.hasAttribute('data-clip')){if(x.parentElement)CLIP.sync(x.parentElement);return x.getAttribute('data-clipped')==='1'?x:null}var c=getComputedStyle(x);if(c.textOverflow==='ellipsis'&&x.scrollWidth>x.clientWidth+1)return x}return null}function on(e){if(!window.CLIP||!window.POPSHELL)return;var el=cut(e.target);if(el===t)return;off();if(!el)return;var d=document.createElement('div');d.textContent=el.textContent;d.style.cssText='padding:6px 10px;max-width:360px;white-space:normal;overflow-wrap:anywhere;font-size:⟦값:글자-13⟧px;line-height:1.5';t=el;h=POPSHELL.open({el:d,anchor:el,layer:'말풍선',role:'tooltip'})}document.addEventListener('pointerover',on,true);document.addEventListener('focusin',on,true);document.addEventListener('pointerout',function(e){if(t&&!(e.relatedTarget&&t.contains(e.relatedTarget)))off()},true);document.addEventListener('focusout',off,true);window.addEventListener('scroll',off,true)})();";
    if (need.length) html = html.replace("</head>", () => need.map(([, f]) => "<script>" + fs.readFileSync(path.join(__dirname, "parts", f), "utf8") + "</script>").join("") + (tip ? "<script>" + TIP + "</script>" : "") + "</head>"); }
  if (html.includes("{{icoPList}}") || html.includes("icoPList")) html = html.replace("</head>", () => "<script>" + fs.readFileSync(path.join(__dirname, "icons-feather.js"), "utf8") + "</script></head>");
  html = require("./slim.cjs").slim(html, id);   /* 끼움 사본 한 벌 · 주석 빼기(tools/slim.cjs, 대표 261218 다이어트 2차) */
  APP_OUT.push({ id, html });
}
/* 엔진 파일 나누기(tools/split-eng.cjs, 다이어트 B 261219): 화면마다 같은 엔진 · 틀 마크업 · 부품 글을 공용 파일 docs/app/x/*.js 로 빼고 화면은 불러 씀 — 지난 공용 파일은 지움 */
{ const r = require("./split-eng.cjs").split(APP_OUT), X = DOCS + "app/x/";
  fs.rmSync(X, { recursive: true, force: true }); fs.mkdirSync(X, { recursive: true });
  for (const [f, c] of Object.entries(r.files)) fs.writeFileSync(DOCS + "app/" + f, c);
  for (const { id, html } of r.out) fs.writeFileSync(DOCS + "app/" + id + ".html", html); }
// 입구 관 선택 그리기(C-S02) = 부품 파일 tools/app/gate-branch.js (앞 주석 두 줄은 빼고 끼움)
// 입구 부품(로그인 · 처음 설정 · 매뉴얼 읽기 · 불러오는 중) = tools/app/gate-parts.js (앞 주석 줄은 빼고 끼움)
const GATE_PARTS = fs.readFileSync(path.join(__dirname, "app", "gate-parts.js"), "utf8").split("\n").filter((l) => !l.startsWith("//")).join("\n").replace(/\n$/, "");
const GATE_BRANCH = fs.readFileSync(path.join(__dirname, "app", "gate-branch.js"), "utf8").split("\n").filter((l) => !l.startsWith("//")).join("\n").replace(/\n$/, "");
const PHOTOS = require("./photos.cjs");   // 예시 외관 그림(관별)
/* 파일 고르기 부품(field-lib.js filePick · imgShrink, 261213 직접그린 8)을 입구 · 앱 껍데기도 씀 — 메서드 글을 그대로 잘라 작은 클래스로(사본 없음). notice = 입구 알림 띠(toast) */
const PICK_JS = (() => { const T = fs.readFileSync(path.join(__dirname, "menus/parts/field-lib.js"), "utf8"), a = T.indexOf("  filePick(o, done) {"), b = T.indexOf("  imgShrink(fl, o, done) {"), c = T.indexOf("\n  fieldMake(", b);
  if (a < 0 || b < a || c < b) throw new Error("파일 고르기 부품(field-lib.js filePick · imgShrink)을 못 찾음 — 입구 PICK_JS도 맞출 것");
  return "const FP=new (class{ notice(t){ toast(t); }\n" + T.slice(a, c) + "\n})();"; })();
// 입구 로고·구글 아이콘 = 파일(C-S01 시트에서 정규식으로 뽑던 것을 뺌, 261213) — tools/app/gate-logo.svg · gate-google.svg
// 입구 프로필 단추 · 메뉴 = 틀 원본(Full.dc.html 표지 prof-btn · prof-menu, data-part "프로필 단추" · "프로필 메뉴")을 잘라 씀 — 사본 없음(261213 직접그린 25).
// 입구는 관을 고르기 전이라 역할이 없음: 강사로 보기(roleTogOn) 덩이는 빼고, 관 글은 "관을 고르기 전". 눌림은 data-g(prof · profx · logout)로 입구 스크립트가 받음
const PROF = (() => {
  const F = fs.readFileSync(P + "Full.dc.html", "utf8");
  const cut = (a, b) => { const i = F.indexOf(a), j = F.indexOf(b); if (i < 0 || j < i) throw new Error("틀 프로필 표지(" + a + ")를 못 찾음 — Full.dc.html 의 prof-btn · prof-menu 표지를 지키세요"); return F.slice(i, j).replace(/^<!--[\s\S]*?-->/, "").replace(/\n/g, ""); };
  const must = (s, a, b) => { if (!a.test(s)) throw new Error("틀 프로필에서 못 찾음: " + a); return s.replace(a, b); };
  let btn = must(cut("<!-- prof-btn", "<!-- /prof-btn -->"), /onClick="\{\{toggleProf\}\}"/, 'data-g="prof"');
  /* 입구 쪽에서만 값 이름표로 바꿔 끼움(대표 261214 — 틀 원본 Full.dc.html은 그대로): 단추 간격 · 여백 · 모서리, 머리글자 동그라미 · 글자꼴 · 흰 글자, 이름 글자꼴 · 색. 높이 44 · 동그라미 32는 그대로 */
  const HV0 = (n) => { const c = require("./parts/values/values.json").색[n]; if (!c) throw new Error("값 파일에 없는 색 " + n); return c; };
  const opt = (s, a, b) => a.test(s) ? s.replace(a, b) : s;   /* 틀 원본이 이미 값 이름표(2차, 대표 261214)면 바꿔 끼울 것이 없음 — 없어도 통과 */
  btn = opt(btn, /gap:8px;padding:0 6px;border:0;border-radius:8px;/, "gap:⟦값:간격-기본⟧px;padding:0 ⟦값:간격-기본⟧px;border:0;border-radius:⟦값:모서리-기본⟧px;");
  btn = opt(btn, /(<span style="width:32px;height:32px;border-radius:)[^;]*px;/, "$1⟦값:모서리-둥근⟧px;");
  btn = opt(btn, /color:#FFFFFF;(display:flex;align-items:center;justify-content:center;)font-size:13px;font-weight:700/, "color:" + HV0("회색-1") + ";$1⟦값:글자꼴-세부설명-강조⟧");
  btn = opt(btn, /<span style="font-size:13px;font-weight:500;white-space:nowrap">/, '<span style="⟦값:글자꼴-본문-강조⟧;color:' + HV0("회색-9") + ';white-space:nowrap">');
  let menu = cut("<!-- prof-menu", "<!-- /prof-menu -->");
  menu = must(menu, /onClick="\{\{closeProf\}\}"/, 'data-g="profx"');
  menu = must(menu, /<sc-if value="\{\{roleTogOn\}\}"[\s\S]*?<\/sc-if>/, "");
  menu = must(menu, /하다학원 · \{\{current\.name\}\}<br>/, "하다학원 · 관을 고르기 전<br>");
  menu = menu.replace(/<button type="button" role="menuitem"([^>]*)>([\s\S]*?)<\/button>/g, (m, at, inner) => '<button type="button" role="menuitem" data-g="' + (/로그아웃/.test(inner) ? "logout" : "profx") + '"' + at + ">" + inner + "</button>");
  const OK = ["accent", "profImg", "profInit", "profName", "profMail", "profRole", "profRoleBg", "profRoleInk", "profOpen", "profBg"];
  const js = (s) => "'" + s.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!OK.includes(k)) throw new Error("입구가 모르는 틀 값 {{" + k + "}} — build-app PROF 에 값을 더하세요"); return "'+V." + k + "+'"; }) + "'";
  // 관 메뉴 줄(표지 br-row, data-part "관 메뉴 줄") 속 = '<관> 외관 사진' 줄 꼴: 아이콘 · 이름 · 빈칸 · 작은 설명은 틀 원본 그대로, 글만 바꿈
  let row = cut("<!-- br-row", "<!-- /br-row -->");
  row = must(row, /^<button[^>]*>/, "").replace(/<\/button>$/, "");
  row = must(row, /^<svg[\s\S]*?<\/svg>/, "{{icon}}");
  row = must(row, /관 정보/, "{{name}} 외관 사진");
  row = must(row, /학원명 · 관 · 로고 · 주소/, "관 선택 화면 바탕");
  OK.push("icon", "name");
  return { btn: js(btn), menu: js(menu), brRow: js(row) };
})();
const logo = fs.readFileSync(path.join(__dirname, "app", "gate-logo.svg"), "utf8").trim();
const gicon = fs.readFileSync(path.join(__dirname, "app", "gate-google.svg"), "utf8").trim();
// 빌드 때 쓰는 입구 부품(첫 껍데기 #gate 를 같은 GP.loading 으로 찍음 — 사본 없음)
const GPN = new Function("LOGO", "esc", "SI", GATE_PARTS + "\nreturn GP;")(logo, (s) => String(s), () => "");
/* 입구 색 = 값 파일(tools/parts/values/values.json 색 묶음) 이름으로 — 조립 때 글자로 굽힘(로그인 전엔 학원을 모르니 학원 스킨 변수가 아니라 하다 파랑 고정, 대표 261213). 없는 이름이면 멈춤 */
const HV = (() => { const J = require("./parts/values/values.json"), C = J.색, M = J.뜻 || {}; return (n) => { if (n in C) return C[n]; if (n[0] !== "_" && M[n] in C) return C[M[n]];   /* ② 뜻 이름(브랜드 등)도 받음 */
  throw new Error("값 이름 없음: " + n); }; })();
const css = `<style id="app-gate-css">
html,body{height:100%;margin:0;overflow:hidden}
#out{position:fixed;inset:0}
#out iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:none;background:${HV("회색-1")}}
#out iframe.on{display:block;visibility:visible}
#gate{position:fixed;inset:0;z-index:⟦값:층-팝오버⟧;display:flex;align-items:center;justify-content:center;background:${HV("회색-1.2")};color:${HV("회색-9")};font-family:⟦값:글꼴-기본⟧;overflow:auto}
#gate[hidden]{display:none}
#gate:focus{outline:none}
.g-tag{position:absolute;left:32px;top:28px;padding:⟦값:간격-붙임⟧px ⟦값:간격-칸여백⟧px;border-radius:⟦값:모서리-둥근⟧px;background:${HV("회색-2")};⟦값:글자꼴-세부설명-강조⟧;color:${HV("회색-8")}}
.g-split{position:absolute;inset:0;display:flex}
.g-hero{position:relative;overflow:hidden;flex:0 0 50%;box-sizing:border-box;padding:56px 72px /*직접 그림(대표 허락)*/;display:flex;flex-direction:column;justify-content:space-between;background:${HV("브랜드")};color:${HV("회색-1")}}
.g-ph{position:absolute;inset:0;background:center/cover no-repeat;opacity:0;transition:opacity .7s ease}
.g-ph.on{opacity:1}
.g-phbtn{position:absolute;top:56px;right:72px;z-index:2;display:flex;align-items:center;gap:⟦값:간격-기본⟧px;padding:⟦값:간격-기본⟧px ⟦값:간격-칸여백⟧px;border:1px solid rgba(255,255,255,0.4) /*직접 그림(대표 허락)*/;border-radius:⟦값:모서리-기본⟧px;background:rgba(16,28,70,0.45) /*직접 그림(대표 허락)*/;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:${HV("회색-1")};font:inherit;⟦값:글자꼴-본문-강조⟧;cursor:pointer;text-shadow:0 1px 2px rgba(0,0,0,0.4)}
.g-phbtn:hover{background:rgba(16,28,70,0.7) /*직접 그림(대표 허락)*/}
.g-phbtn:focus-visible{outline:2px solid ${HV("회색-1")};outline-offset:2px}
.g-phbtn{opacity:0;pointer-events:none;transition:opacity ⟦값:시간-빠름⟧}.g-hero:hover .g-phbtn,.g-phbtn:focus-visible{opacity:1;pointer-events:auto}   /* 사진 변경 = 원장·실장만(부품이 역할 보고 넣음), 사진 위에 마우스 · 키보드 포커스일 때만(대표 261213) */
@media (prefers-reduced-motion:reduce){.g-phbtn{transition:none}}
.g-hero.g-photo .g-hi,.g-hero.g-photo .g-h1,.g-hero.g-photo .g-foot,.g-hero.g-photo .g-stat{text-shadow:0 1px 3px rgba(0,0,0,0.35) /*직접 그림(대표 허락)*/}
.g-hero.g-photo .g-logo svg{filter:drop-shadow(0 1px 3px rgba(0,0,0,0.35)) /*직접 그림(대표 허락)*/}
${TOAST_CSS}
.g-shade{position:absolute;inset:0;background:⟦값:그늘-사진⟧}
/* 떠나기 전 묻기 확인 창(대표 261219 시안 ⑨) — 창 모양은 화면 확인 창(confirm-box)과 같은 값 이름 */
.g-lv{position:fixed;inset:0;z-index:⟦값:층-알림⟧;background:⟦값:그림자-회색9-32⟧;display:flex;align-items:center;justify-content:center;font-family:⟦값:글꼴-기본⟧}
.g-lvbox{width:min(400px,calc(100vw - 32px));background:${HV("회색-1")};color:${HV("회색-9")};border-radius:⟦값:모서리-큰⟧px;box-shadow:⟦값:그림자-창⟧;overflow:hidden}
.g-lvt{padding:⟦값:간격-20⟧px ⟦값:간격-틀⟧px ⟦값:간격-기본⟧px;⟦값:글자꼴-소제목⟧}
.g-lvm{padding:0 ⟦값:간격-틀⟧px ⟦값:간격-묶음⟧px;⟦값:글자꼴-본문⟧;color:${HV("회색-7")}}
.g-lvf{display:flex;align-items:center;gap:⟦값:간격-기본⟧px;padding:⟦값:간격-칸여백⟧px ⟦값:간격-틀⟧px;border-top:⟦값:선-구분⟧}.g-lvf>span{flex:1}
.g-lvb{height:36px;padding:0 ⟦값:간격-묶음⟧px;border:⟦값:선-테두리⟧;border-radius:⟦값:모서리-기본⟧px;background:${HV("회색-1")};color:${HV("회색-9")};font-family:inherit;⟦값:글자꼴-본문⟧;cursor:pointer}
.g-lvb0{border-color:transparent;background:transparent;color:${HV("회색-7")};padding:0 ⟦값:간격-기본⟧px}.g-lvb1{border-color:transparent;background:${HV("강조")};color:${HV("회색-1")};⟦값:글자꼴-본문-강조⟧}
.g-hero.g-photo::after{display:none}
.g-hero.g-photo>*:not(.g-ph):not(.g-shade):not(.g-phbtn){position:relative}
.g-bot{display:flex;align-items:center;justify-content:space-between;gap:⟦값:간격-묶음⟧px}
.g-cap{display:flex;align-items:center;gap:⟦값:간격-칸여백⟧px;⟦값:글자꼴-세부설명-강조⟧;color:${HV("회색-1")};text-shadow:0 1px 2px rgba(0,0,0,0.6),0 0 8px rgba(0,0,0,0.45) /*직접 그림(대표 허락)*/}
.g-dots{display:flex;gap:⟦값:간격-기본⟧px}
.g-dots i{width:6px;height:6px;border-radius:⟦값:모서리-작은⟧px;box-shadow:0 1px 3px rgba(0,0,0,0.45) /*직접 그림(대표 허락)*/;background:rgba(255,255,255,0.45);transition:width ⟦값:시간-느림⟧,background ⟦값:시간-느림⟧}
.g-dots i.on{width:18px;background:${HV("회색-1")}}
@media (prefers-reduced-motion:reduce){.g-ph,.g-dots i{transition:none}}
.g-hero::after{content:"";position:absolute;right:-180px;bottom:-180px;width:520px;height:520px;border-radius:⟦값:모서리-둥근⟧px;border:72px solid rgba(255,255,255,0.06) /*직접 그림(대표 허락)*/;pointer-events:none}
.g-logo svg{width:120px;height:auto;display:block}
.g-pitch{display:flex;flex-direction:column;gap:⟦값:간격-묶음⟧px;max-width:460px}
.g-h1{⟦값:글자꼴-표지⟧;line-height:1.3;letter-spacing:-0.01em}
.g-sub{⟦값:글자꼴-안내글⟧;line-height:1.6;color:⟦값:판위-보조글자⟧}
.g-feat{list-style:none;margin:⟦값:간격-틀⟧px 0 0;padding:0;display:flex;flex-direction:column;gap:⟦값:간격-틀⟧px}
.g-feat li{display:flex;align-items:center;gap:⟦값:간격-묶음⟧px}
.g-feat li>span:last-child{display:flex;flex-direction:column;gap:⟦값:간격-붙임⟧px}
.g-feat b{⟦값:글자꼴-소제목⟧}
.g-feat b+span{⟦값:글자꼴-본문⟧;color:⟦값:판위-보조글자⟧}
.g-fi{width:40px;height:40px;flex:none;border-radius:⟦값:모서리-큰⟧px;background:⟦값:판위-상자바탕⟧;display:flex;align-items:center;justify-content:center}
.g-foot{⟦값:글자꼴-세부설명⟧;color:⟦값:판위-보조글자⟧}
.g-side{position:relative;flex:1;display:flex;align-items:center;justify-content:center;overflow:auto}
.g-rlogo{display:none;color:${HV("회색-9")}}
.g-hi{⟦값:글자꼴-안내글⟧;color:⟦값:판위-보조글자⟧}
.g-bcnt{margin-top:⟦값:간격-기본⟧px;⟦값:글자꼴-본문-강조⟧;color:⟦값:판위-보조글자⟧}   /* 학원 이름 아래 '관 N곳'(대표 261213 — 관 수 상자 뺌) */
.g-stats{display:flex;gap:⟦값:간격-칸여백⟧px;margin-top:⟦값:간격-틀⟧px}
.g-stat{flex:1;box-sizing:border-box;padding:⟦값:간격-묶음⟧px ⟦값:간격-묶음⟧px;border-radius:⟦값:모서리-큰⟧px;background:⟦값:판위-상자바탕⟧;display:flex;flex-direction:column;gap:⟦값:간격-붙임⟧px}
.g-stat b{⟦값:글자꼴-타이틀⟧;line-height:1.2}
.g-stat span{⟦값:글자꼴-본문⟧;color:⟦값:판위-보조글자⟧}
/* 대문 흰 바탕(대표 261215 "지금 파랑이 좋다 · 대문만 흰 바탕"): 사진 없는 소개 칸(.g-hero:not(.g-photo))만 연한 종이 바탕 + 진한 글자 + 강조색 로고 · 아이콘 칸. 사진이 있는 관 선택은 지금처럼 사진 + 어두운 그림자. 안쪽 화면은 그대로 */
.g-hero:not(.g-photo){background:#F7F7F5 /*직접 그림(대표 허락 261215 하다 종이)*/;color:${HV("회색-9")}}
.g-hero:not(.g-photo) .g-logo{color:${HV("강조")}}
.g-hero:not(.g-photo) .g-sub,.g-hero:not(.g-photo) .g-feat b+span,.g-hero:not(.g-photo) .g-foot,.g-hero:not(.g-photo) .g-hi,.g-hero:not(.g-photo) .g-bcnt,.g-hero:not(.g-photo) .g-stat span{color:${HV("회색-6")}}
.g-hero:not(.g-photo) .g-fi{background:${HV("강조-연한바탕")};color:${HV("강조")}}
.g-hero:not(.g-photo) .g-stat{background:${HV("회색-1")}}
.g-hero:not(.g-photo)::after{border-color:rgba(47,79,168,0.04) /*직접 그림(대표 허락 261215 거의 안 보이게)*/}
.g-nar{display:none}
@media (max-width:${require("./parts/values/values.json").폭["폭-태블릿-끝"]}px){.g-hero{display:none}.g-rlogo{display:block}.g-nar{display:block}}
.g-top{position:absolute;top:0;right:⟦값:간격-틀⟧px;height:55px;display:flex;align-items:center;z-index:6}
.g-aca{box-sizing:border-box;border:1px solid ${HV("회색-2.2")};border-radius:⟦값:모서리-큰⟧px;background:${HV("회색-1")};width:100%;min-height:72px;padding:⟦값:간격-칸여백⟧px ⟦값:간격-묶음⟧px;display:flex;align-items:center;gap:⟦값:간격-묶음⟧px;cursor:pointer;text-align:left;font-family:inherit;⟦값:글자꼴-본문⟧;color:inherit}
.g-aca:hover{background:${HV("회색-1.3")}}
.g-aca.on{border-color:${HV("브랜드")};background:${HV("회색-1.6")}}
.g-ini{width:40px;height:40px;border-radius:⟦값:모서리-큰⟧px;display:flex;align-items:center;justify-content:center;⟦값:글자꼴-소제목⟧;flex:none}
.g-col{width:380px;display:flex;flex-direction:column;align-items:center;gap:⟦값:간격-틀⟧px}
.g-card{box-sizing:border-box;border:1px solid ${HV("회색-2.2")};border-radius:⟦값:모서리-큰⟧px;background:${HV("회색-1")};width:100%;padding:⟦값:간격-틀⟧px;display:flex;flex-direction:column;gap:⟦값:간격-묶음⟧px}
.g-btn{height:48px;padding:0 ⟦값:간격-묶음⟧px;border:1px solid ${HV("회색-3")};border-radius:⟦값:모서리-기본⟧px;background:${HV("회색-1")};display:flex;align-items:center;justify-content:center;gap:⟦값:간격-칸여백⟧px;⟦값:글자꼴-본문-강조⟧;color:${HV("회색-9")};cursor:pointer;font-family:inherit}
.g-btn:hover{background:${HV("회색-1.3")}}
.g-err{padding:⟦값:간격-칸여백⟧px ⟦값:간격-칸여백⟧px;border-radius:⟦값:모서리-기본⟧px;background:${HV("빨강-2")};color:${HV("빨강-7")};⟦값:글자꼴-본문-강조⟧;line-height:1.6}
/* 관리자 전용 · 처음 설정(원장이 없는 새 서버에서만) */
.g-link{display:inline-flex;align-items:center;gap:⟦값:간격-기본⟧px;height:32px;padding:0 ⟦값:간격-칸여백⟧px;border:0;border-radius:⟦값:모서리-기본⟧px;background:transparent;font-family:inherit;⟦값:글자꼴-본문-강조⟧;color:${HV("회색-6")};cursor:pointer;text-decoration:none}
.g-link:hover,.g-link:focus-visible{background:${HV("회색-2")};color:${HV("회색-9")};outline:none}
.g-proto{align-self:center;display:flex;align-items:center;gap:⟦값:간격-기본⟧px;padding:⟦값:간격-붙임⟧px ⟦값:간격-기본⟧px ⟦값:간격-붙임⟧px ⟦값:간격-칸여백⟧px;border-radius:⟦값:모서리-둥근⟧px;background:${HV("회색-2")};⟦값:글자꼴-세부설명⟧;color:${HV("회색-8")}}
.g-sw{width:36px;height:20px;flex:none;border:0;border-radius:⟦값:모서리-둥근⟧px;padding:0;position:relative;cursor:pointer;background:${HV("회색-3")}}
.g-sw[aria-checked="true"]{background:${HV("브랜드")}}
.g-sw::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:⟦값:모서리-둥근⟧px;background:${HV("회색-1")};box-shadow:0 1px 2px rgba(31,30,27,0.25);transition:transform ⟦값:시간-빠름⟧}
.g-sw[aria-checked="true"]::after{transform:translateX(16px)}
.g-fld{display:flex;flex-direction:column;gap:⟦값:간격-기본⟧px}
.g-fld label,.g-fld>span:not(.g-help){⟦값:글자꼴-본문-강조⟧}
.g-in{height:40px;box-sizing:border-box;border:1px solid ${HV("회색-3")};border-radius:⟦값:모서리-기본⟧px;padding:0 ⟦값:간격-칸여백⟧px;⟦값:글자꼴-본문⟧;font-family:inherit;color:${HV("회색-9")};background:${HV("회색-1")};width:100%}
.g-in:focus{outline:2px solid ${HV("브랜드")};outline-offset:-1px;border-color:${HV("브랜드")}}
.g-help{⟦값:글자꼴-세부설명⟧;color:${HV("회색-6")};line-height:1.6}
.g-brs{display:flex;flex-wrap:wrap;gap:⟦값:간격-기본⟧px}
.g-br{display:flex;align-items:center;height:32px;border:1px solid ${HV("회색-3")};border-radius:⟦값:모서리-기본⟧px;background:${HV("회색-1")};overflow:hidden}
.g-br input{border:0;height:30px;width:96px;padding:0 ⟦값:간격-붙임⟧px 0 ⟦값:간격-칸여백⟧px;⟦값:글자꼴-본문⟧;font-family:inherit;background:transparent}
.g-br input:focus{outline:none}
.g-br:focus-within{border-color:${HV("브랜드")}}
.g-br button{border:0;background:transparent;width:28px;height:30px;cursor:pointer;color:${HV("회색-6")};⟦값:글자꼴-안내글⟧;font-family:inherit}
.g-br button:hover{color:${HV("빨강-7")}}
.g-add{height:32px;box-sizing:border-box;padding:0 ⟦값:간격-칸여백⟧px;border:1px dashed ${HV("회색-3")};border-radius:⟦값:모서리-기본⟧px;background:${HV("회색-1")};⟦값:글자꼴-본문⟧;font-family:inherit;color:${HV("회색-6")};cursor:pointer}
.g-pri{height:44px;padding:0 ⟦값:간격-묶음⟧px;border:0;border-radius:⟦값:모서리-기본⟧px;background:${HV("브랜드")};color:${HV("회색-1")};⟦값:글자꼴-본문-강조⟧;font-family:inherit;cursor:pointer}
.g-pri:hover{background:${HV("브랜드-진함")}}
.g-pri[disabled]{opacity:.6;cursor:default}
.g-ok{padding:⟦값:간격-칸여백⟧px ⟦값:간격-묶음⟧px;border-radius:⟦값:모서리-기본⟧px;background:${HV("초록-2")};color:${HV("초록-6")};⟦값:글자꼴-본문-강조⟧;line-height:1.7}
.g-read{align-self:flex-start;box-sizing:border-box;width:100%;max-width:820px;padding:72px 48px 64px;display:flex;flex-direction:column;gap:⟦값:간격-묶음⟧px}
.g-side.g-tall{align-items:flex-start}
.g-tall>.g-col{margin:0 auto}
.g-read-top{display:flex;align-items:center;gap:⟦값:간격-기본⟧px;margin-bottom:⟦값:간격-기본⟧px}
/* 입구 부품 모양(tools/app/gate-parts.js GP.* · gate-branch.js, 규칙 5-13 — 부품은 인라인 style 없이 이 클래스만) */
.g-col.g-w{width:440px;gap:⟦값:간격-틀⟧px;padding:72px 0 88px}
.g-hd{align-self:stretch;display:flex;flex-direction:column;gap:⟦값:간격-기본⟧px}
.g-hd.g-c{align-self:auto;text-align:center}
.g-hd-t{⟦값:글자꼴-큰제목⟧}
.g-hd-s{⟦값:글자꼴-본문⟧;color:${HV("회색-6")};line-height:1.6}
.g-note{⟦값:글자꼴-본문⟧;color:${HV("회색-8")};line-height:1.7}
.g-note.g-c{⟦값:글자꼴-세부설명⟧;color:${HV("회색-6")};text-align:center;white-space:nowrap}
.g-keep{display:flex;align-items:center;justify-content:center;gap:⟦값:간격-기본⟧px;⟦값:글자꼴-본문⟧;color:${HV("회색-9")};cursor:pointer;min-height:32px}
.g-keep input{width:16px;height:16px;margin:0;accent-color:${HV("브랜드")};cursor:pointer;flex:none}
.g-fbar{align-self:stretch;display:flex;align-items:center;justify-content:space-between}
.g-grow{flex:1}
.g-si{flex:none}
.g-wait{color:${HV("회색-6")};⟦값:글자꼴-본문⟧}
.g-load{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:⟦값:간격-묶음⟧px;background:${HV("회색-1.7")}}
.g-load-t{⟦값:글자꼴-본문⟧;color:${HV("회색-6")}}
.g-blogo{color:${HV("회색-9")}}
.g-bcol{width:440px;display:flex;flex-direction:column;gap:⟦값:간격-묶음⟧px}
@media (max-width:${require("./parts/values/values.json").폭["폭-폰-끝"]}px){.g-col,.g-bcol{max-width:calc(100% - 32px)}}   /* 휴대폰 폭: 입구 칸(로그인 380 · 관 선택 440)이 화면 끝에 붙던 것 → 양옆 16px(대표 검수 261213) */
.g-bk{⟦값:글자꼴-본문-강조⟧;color:${HV("회색-6")};margin-bottom:4px}
.g-bs{⟦값:글자꼴-본문⟧;color:${HV("회색-6")};margin-top:4px}
.g-ph{background-image:var(--ph)}
.g-ini{background:var(--bg);color:var(--ink)}
.g-am{flex:1;display:flex;flex-direction:column;line-height:1.4}
.g-an{⟦값:글자꼴-소제목⟧}
.g-ad{⟦값:글자꼴-세부설명⟧;color:${HV("회색-6")}}
.g-ac{⟦값:글자꼴-본문⟧;color:${HV("회색-6")}}
.g-bn{⟦값:글자꼴-세부설명⟧;color:${HV("회색-6")};line-height:1.6}
/* 관이 많을 때(대표 261213): 한 쪽 5개 · 점(사진 점과 같은 모양) + 좌우 화살표 + ←/→ · 관 16개부터 점 위에 이름 찾기 · 전체 관 줄은 점 아래 고정 */
.g-blist{display:flex;flex-direction:column;gap:⟦값:간격-묶음⟧px}
.g-brows{display:flex;flex-direction:column;gap:⟦값:간격-기본⟧px}
.g-pg{display:flex;align-items:center;justify-content:center;gap:12px}
.g-pg button{width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:${HV("회색-6")};font:inherit;⟦값:글자꼴-안내글⟧;line-height:1;cursor:pointer}
.g-pg button:hover{background:${HV("회색-2")}}.g-pg button[disabled]{opacity:.35;cursor:default;background:transparent}
.g-pg button:focus-visible{outline:2px solid ${HV("브랜드")};outline-offset:2px}
.g-pg .g-dots i{box-shadow:none;background:${HV("회색-3")};cursor:pointer}.g-pg .g-dots i.on{background:${HV("브랜드")}}
.g-bfind{box-sizing:border-box;width:100%;height:40px;padding:0 12px;border:1px solid ${HV("회색-3")};border-radius:8px;background:${HV("회색-1")};font:inherit;⟦값:글자꼴-본문⟧;color:${HV("회색-9")}}
.g-bfind:focus{outline:none;border-color:${HV("브랜드")}}
.g-bnone{padding:16px 4px;⟦값:글자꼴-본문⟧;color:${HV("회색-6")}}
.g-allbr{box-sizing:border-box;width:100%;height:48px;padding:0 ⟦값:간격-묶음⟧px;border:0;border-radius:⟦값:모서리-큰⟧px;background:${HV("회색-2")};color:${HV("회색-8")};display:flex;align-items:center;gap:⟦값:간격-칸여백⟧px;font:inherit;⟦값:글자꼴-본문-강조⟧;cursor:pointer;text-align:left}
.g-allbr:hover{background:${HV("회색-2.2")}}.g-allbr:focus-visible{outline:2px solid ${HV("브랜드")};outline-offset:2px}
.g-allbr .g-si{width:18px;height:18px;flex:none;color:${HV("회색-6")}}.g-allt{flex:1}.g-allm{⟦값:글자꼴-세부설명⟧;color:${HV("회색-6")}}
.g-dlg{position:fixed;inset:0;z-index:300;background:rgba(31,30,27,0.32);display:flex;align-items:center;justify-content:center}
.g-dlgb{box-sizing:border-box;width:520px;max-width:calc(100% - 32px);background:${HV("회색-1")};border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px ${HV("회색-2.2")};padding:24px;display:flex;flex-direction:column;gap:16px;color:${HV("회색-9")}}
.g-dlgt{⟦값:글자꼴-소제목⟧}.g-dlgs{⟦값:글자꼴-본문⟧;color:${HV("회색-6")};margin-top:-10px}
.g-ths{display:flex;gap:12px}
.g-th{position:relative;flex:0 0 140px;height:100px;border-radius:8px;background:center/cover no-repeat ${HV("회색-2")};background-image:var(--ph);box-shadow:inset 0 0 0 1px rgba(0,0,0,0.08)}
.g-thn{position:absolute;left:6px;top:6px;padding:1px 6px;border-radius:4px;background:rgba(16,28,70,0.6);color:${HV("회색-1")};⟦값:글자꼴-세부설명-강조⟧}
.g-thb{position:absolute;right:4px;bottom:4px;display:flex;gap:2px}
.g-thb button{width:26px;height:26px;border:0;border-radius:6px;background:rgba(255,255,255,0.92);color:${HV("회색-8")};font:inherit;⟦값:글자꼴-본문⟧;cursor:pointer}
.g-thb button[disabled]{opacity:.4;cursor:default}.g-thb button:focus-visible{outline:2px solid ${HV("브랜드")}}
.g-thadd{flex:0 0 140px;height:100px;box-sizing:border-box;border:1px dashed ${HV("회색-3")};border-radius:8px;background:transparent;color:${HV("회색-6")};font:inherit;⟦값:글자꼴-본문⟧;cursor:pointer}
.g-thadd:hover{background:${HV("회색-1.2")}}
.g-dlgf{display:flex;justify-content:flex-end}
.g-dlgf button{height:40px;padding:0 18px;border:1px solid ${HV("회색-3")};border-radius:8px;background:${HV("회색-1")};font:inherit;⟦값:글자꼴-본문⟧;cursor:pointer}
</style>`;
const MD = fs.readFileSync(path.join(__dirname, "parts/md-blocks.js"), "utf8").replace(/^﻿/, "").replace(/\nif \(typeof module[^\n]*\n?$/, "\n");
// 화면은 처음 열 때 불러옴(data-src → src) — 화면이 많아져도 첫 화면이 가볍게
// ?v=내용 지문: Pages가 10분 캐시(max-age=600)라 새로고침해도 옛 화면이 뜨던 것 막음 — 화면 파일이 바뀌면 주소가 바뀜(대표 261208)
const ver = (id) => require("crypto").createHash("sha1").update(fs.readFileSync(DOCS + "app/" + id + ".html")).digest("hex").slice(0, 8);
const frames = SCREENS.map(([id]) => `<iframe id="f-${id}" data-src="app/${id}.html?v=${ver(id)}" title="화면"></iframe>`).join("");
const gate = `<div id="gate">${GPN.loading("불러오는 중…", 1)}</div>
<script>
(function(){
const KEY='hada-v3-app', CKEY='hada-v3-cur', IDS=${JSON.stringify(SCREENS.map(([id]) => id))}, MENU=${JSON.stringify(MENU)}, MFLAG=${JSON.stringify(MENU21.map(([g, its]) => its.map((x) => x[2] || 0)))}, OWNER=${JSON.stringify(OWNER)};   // MFLAG = 칸의 세 번째 값({hide} · {only:'all'}) — 주소 막기 판정(seeRoute)에 씀
let G={}; try{G=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){G={};}
// 대문(관 고르기)은 열 때마다 거침(대표 261211): 고른 관은 이 탭이 살아 있는 동안만(같은 탭 새로고침은 그대로, 탭을 닫았다 다시 열면 대문). 마지막 관(lastBr)은 대문 맨 위 표시용으로 남김
const INK='hada-v3-in'; try{ if(!sessionStorage.getItem(INK)) G.br=null; }catch(e){}
/* 전체 관 보기는 준비 중(대표 261213 — 전체 관 페이지는 기획 중): 합계 모드로 들어가는 길을 막음. 페이지가 합쳐지면 ALL_READY를 true로 + pickAll 한 줄만 바꿈. 이미 '전체 관'으로 저장돼 있으면(G.br · lastBr = -1) 마지막으로 쓴 관(G.lastOne, 없으면 첫 관)으로 엶 */
const ALL_READY=false; if(!ALL_READY){ const one=(G.lastOne!=null&&G.lastOne>=0)?G.lastOne:0; if(G.br===-1) G.br=one; if(G.lastBr===-1) G.lastBr=one; document.addEventListener('DOMContentLoaded',()=>{ try{ save(); if(window.hadaBranch&&hadaBranch.isAll()) hadaBranch.set(G.br!=null&&G.br>=0?G.br:one); }catch(e){} }); }   // branch.js는 입구 글 뒤에 실림 → 다 읽힌 뒤 고침
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO=${JSON.stringify(logo)}, GICON=${JSON.stringify(gicon)};
${GATE_PARTS}
const LERR={nouser:'이 학원에 초대받지 않은 계정입니다. 원장님께 초대를 요청하세요.',closed:'로그인 창이 닫혔습니다. 다시 시도해 주세요.',net:'연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.'};
const S={res:'ok',err:'',busy:false};
// 서버 모드(tools/server.js, 주소 ?srv=1): 로그인 · 처음 설정 · 관 목록을 실제 서버에서. 꺼져 있으면 null → 아래 시제품 흉내 그대로
const SRV=window.hadaSrv;
const MEERR={'초대받지 않음':LERR.nouser,'메일 확인 안 됨':'구글 계정의 메일 확인이 안 되어 들어올 수 없습니다.','초대받은 구글 계정으로 로그인해야 함':'초대받은 구글 계정으로 로그인해 주세요.','이미 로그인이 붙은 직원':'이 직원 자리에 이미 다른 계정이 붙어 있습니다. 원장님께 문의하세요.',net:LERR.net};
${MD}
// 관리자 전용 · 처음 설정 — 실제: GET <서버>/functions/v1/academy-setup → {needed}, POST {code,name,owner,branches} (납품 지침 5단계).
// 시제품: needed는 아래 [시제품] 스위치(G.noSetup)로 켜고 끄고, 설정 코드는 예시 값만 맞음. 매뉴얼 원본 = docs/manual/deploy.md(앱 매뉴얼 메뉴와 같은 파일)
const SETUP_CODE='saebom-setup-example';
const setupNeeded=()=>SRV?!!S.need:(!G.noSetup&&!G.setupDone);
const SU={code:'',name:'',owner:'',brs:['본관'],err:'',busy:false};
const SUERR={'틀린 설정 코드가 너무 많아 잠김 — 하다에 연락':'설정 코드를 여러 번 틀려 잠겼습니다. 하다에 연락해 주세요.','서버에 설정 코드가 없음 — 납품 지침 2단계':'서버에 설정 코드가 아직 없습니다. 서버를 올린 사람에게 알려 주세요(납품 지침 2단계).','학원 이름이 비었음':'학원 이름을 입력해 주세요.','설정 코드가 다름':'설정 코드가 맞지 않습니다. 서버를 올린 사람에게 받은 코드를 그대로 입력해 주세요(대소문자 구분).','학원 이름(1~60자)':'학원 이름을 입력해 주세요(60자까지).','원장 구글 메일 꼴':'원장 구글 메일을 확인해 주세요. 예: owner@example.test','관 이름(1~30자, 20개까지)':'관 이름은 1~30자로, 비우지 말고 입력해 주세요.','관 이름이 비었거나 겹침':'관 이름이 비었거나 겹칩니다.','이미 설정됨':'이 서버는 이미 설정되어 있습니다. 원장 계정으로 로그인하세요.'};
function setupRun(){ // 서버 setup.mjs와 같은 순서로 확인(시제품)
  const name=SU.name.trim(), owner=SU.owner.trim().toLowerCase(), brs=SU.brs.map(b=>b.trim());
  if(!setupNeeded()) return '이미 설정됨';
  if(SU.code!==SETUP_CODE) return '설정 코드가 다름';
  if(!name||name.length>60) return '학원 이름(1~60자)';
  if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(owner)) return '원장 구글 메일 꼴';
  if(!brs.length||brs.length>20||brs.some(b=>!b||b.length>30)) return '관 이름(1~30자, 20개까지)';
  if(new Set(brs).size!==brs.length) return '관 이름이 비었거나 겹침';
  return '';
}
const MAN={txt:undefined};
function manLoad(){ if(MAN.txt!==undefined||MAN.busy) return; MAN.busy=1; fetch('manual/deploy.md',{cache:'no-cache'}).then(r=>{ if(!r.ok) throw 0; return r.text(); }).then(t=>{MAN.txt=t;}).catch(()=>{MAN.txt=null;}).then(()=>{MAN.busy=0; if(S.view==='read') paint();}); }
const SI=d=>'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="g-si"><path d="'+d+'"></path></svg>';
const I_LOCK='M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', I_BOOK='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8', I_BACK='M19 12H5M12 19l-7-7 7-7';
const gEl=document.getElementById('gate'), out=document.getElementById('out');
// 화면 전환
let cur=IDS[0]; try{ localStorage.removeItem(CKEY); }catch(e){}   // 지난 화면 기억 뺌(대표 261214): 첫 화면은 늘 홈 › 학원현황(아래 HOME)
/* 마지막 화면이 'frame'(틀 자리표시)으로 저장돼 있으면 그 화면이 보던 메뉴 자리(rs,ss)를 주인 화면으로 풀어 띄움 — 못 풀면 첫 화면(261211 대표 눈검수) */
if(cur==='frame'){ let id2=''; try{ const s=(JSON.parse(localStorage.getItem('hada-v3-screen-frame')||'{}')||{}).s||{}; id2=OWNER[s.rs+','+s.ss]||''; }catch(e){} cur=(id2&&id2!=='frame'&&IDS.indexOf(id2)>=0)?id2:(IDS.filter(x=>x!=='frame')[0]||IDS[0]); }
const fr=id=>document.getElementById('f-'+id);
const post=(id,m)=>{ const f=fr(id); if(f&&f.contentWindow) f.contentWindow.postMessage(Object.assign({hada:1},m),'*'); };
const PEND={}, READY={}; let NAV=false, NAVT=null;
const CHART='학생 현황';
/* 시작하기 두 탭 칸(라이브러리 교재 · 과정, 시간표 시즌 · 시간표, 대표 261213): 탭 줄 순서대로 번호 — 첫 화면 탭 = 0, 둘째 화면 탭 = 1(그 화면 안 탭은 1 + 번호). 주소의 stab이 둘째 화면 몫이면 그 화면으로 열고 화면에는 번호를 빼서 줌 */
const ALTS=${JSON.stringify(BASE_ALT)};
const locStab=(loc)=>{ const x=String(loc||'').split('&').filter(Boolean).find(q=>q.indexOf('stab=')===0); return x?parseInt(x.slice(5),10):null; };
const locSetStab=(loc,n)=>{ const a=String(loc||'').split('&').filter(q=>q&&q.indexOf('stab=')!==0); if(n>0) a.unshift('stab='+n); else if(n===0) a.unshift('stab=0'); return a.join('&'); };
const ALN=${JSON.stringify(ALT_N0)};
const altOut=(k,id,loc)=>{ const A=ALTS[k]; if(!A||A[1]!==id) return loc; const n=locStab(loc), n0=ALN[k]||1; return locSetStab(loc,n0+(n>0?n:0)); };   /* 둘째 화면 → 주소용 번호 */
const altIn=(k,id,loc)=>{ const A=ALTS[k]; if(!A) return {id,loc}; const n=locStab(loc), n0=ALN[k]||1; if(id===A[1]) return {id,loc:locSetStab(loc,n>=n0?n-n0:0)}; if(n!=null&&n>=n0&&id===A[0]) return {id:A[1],loc:locSetStab(loc,n-n0)}; return {id,loc}; };   /* 주소 번호 → 어느 화면 · 화면 안 번호 */
// 주소 = #/큰 메뉴/메뉴[/학생 현황][?키=값&…] — 뒤의 ?는 그 화면 안 '어디'(탭·기간·열린 줄, 화면이 정함). 토큰(누구)은 주소에 두지 않음
const LOC=${JSON.stringify(LOC)};
/* 시작하기(기준정보) 입구로 열린 개별 페이지는 주소를 원래 경로로(대표 261212): 옵션 · 학교 · 직원 · 라이브러리 · 클래스 · 시간표 — 그 이름을 가진 첫 실제 큰 메뉴(시작하기 빼고). 학생은 실제 메뉴 칸 이름이 달라 그대로 */
const ENTRY_REAL=(gn, sub)=>{ if(gn!=='시작하기'||['옵션','학교','직원','라이브러리','클래스','시간표','학생'].indexOf(sub)<0) return null; const i=MENU.findIndex(x=>x[0]!=='시작하기'&&(x[1].indexOf(sub)>=0||((sub==='학생'||sub==='라이브러리')&&x[0]===sub))); return i<0?null:MENU[i][0]; };
const urlOf=(st)=>{ const g=MENU[st.rs]; if(!g||!g[1][st.ss]) return location.pathname+location.search; let loc=st.loc||'', pgid=null, pgdt=null;
  /* 개별 페이지(대표 261211): 주소 #/큰메뉴/메뉴/<id> — pg=true 이면 id를 셋째 칸으로, 보조창 열림 값(aside · none · pg)은 빼고 나머지(탭 등)만 ? 뒤에 */
  if(/(^|&)pg=true(&|$)/.test(loc)){ const q=loc.split('&').filter(Boolean), im=q.find(x=>x.indexOf('id=')===0); if(im){ pgid=decodeURIComponent(im.slice(3)); const dm=q.find(x=>x.indexOf('dt=')===0); if(dm) pgdt=decodeURIComponent(dm.slice(3)); loc=q.filter(x=>x!==im&&x!==dm&&x!=='pg=true'&&x!=='aside=true'&&x!=='none=false').join('&'); } }
  let sub=g[1][st.ss]; if(pgid!=null&&window.hadaPage){ const c=window.hadaPage.routeByMenu(g[0],sub,pgid); if(c&&c.moved) sub=c.sub; }   /* 분류가 바뀌면 주소도 따라감 */
  const gn=pgid!=null?(ENTRY_REAL(g[0],sub)||g[0]):g[0];
  return '#/'+[gn, sub].concat(/:c$/.test(st.k)?[CHART]:pgid!=null?(pgdt!=null?[pgid,pgdt]:[pgid]):[]).map(encodeURIComponent).join('/')+(loc?'?'+loc:''); };
/* 합친 메뉴의 옛 칸 → [새 칸, 탭 자리](대표 261218) */
const MV={'학생/신규문의':['학생 목록',0],'학생/재원생':['학생 목록',3],'학생/퇴원생':['학생 목록',4],'라이브러리/교과서':['교재',1],'라이브러리/프로그램':['교재',2]};
const routeOf=(hash)=>{ const s=String(hash||'').split('#').join(''), qi=s.indexOf('?'); let loc=qi<0?'':s.slice(qi+1);
  const p=(qi<0?s:s.slice(0,qi)).split('/').filter(Boolean).map(x=>{ try{ return decodeURIComponent(x); }catch(e){ return x; } }); if(p.length<2||p.length>4) return null; if(p.length>=3){ const e=ENTRY_REAL(p[0],p[1]); if(e) p[0]=e; }   /* 입구(시작하기) 주소로 들어와도 원래 경로로 */
  const AL={'설정/메뉴얼':'매뉴얼','라이브러리/과정':'프로그램','수업/수업 기록':'학습기록','클래스/수강관리':'수강학생','클래스/등록':'수강학생','보고안내/월별 학습계획':'학습계획','보고안내/주간/월간 보고서':'학습보고서','홈/학원 현황':'학원현황','운영/법정 서류':'법정서류','보고안내/발송 기록':'발송기록','직원/강사 성과':'강사성과','직원/근무/휴가':'휴가','운영/일정':'운영일정','홈/캘린더':'통합일정','수업/수업':'수업일정'}; if(p[1]!=null&&AL[p[0]+'/'+p[1]]) p[1]=AL[p[0]+'/'+p[1]];
  /* 합친 메뉴(대표 261218 같은 DB = 메뉴 하나 · 갈래 = 탭): 옛 메뉴 주소 → 새 메뉴의 그 탭. 개별 페이지 주소는 메뉴 칸만 바꿈(탭 없음) */
  { const mv=p[1]!=null&&MV[p[0]+'/'+p[1]];
    if(mv){ p[1]=mv[0]; if(p.length===2) loc=['stab='+mv[1]].concat(loc.split('&').filter(x=>x&&x.indexOf('stab=')!==0&&x.indexOf('sc=')!==0)).join('&'); } } /* 이름만 바뀐 칸의 옛 주소 */ if(p[0]==='설정'&&p[1]==='매뉴얼'){ p[0]='매뉴얼'; p[1]='로그인'; }   /* 매뉴얼 = 상위 메뉴(261214) — 옛 주소 #/설정/매뉴얼 */
  /* 한 대상 = 경로 하나(대표 261211): 개별 페이지 · ?id= 주소가 그 대상의 지금 분류(하위 메뉴)와 다르면 canonical로 자동 이동(tools/page-route.js) */
  { const q0=loc.split('&').filter(Boolean).find(x=>x.indexOf('id=')===0), pid=p.length>=3&&p[2]!==CHART?p[2]:(q0?(()=>{ try{ return decodeURIComponent(q0.slice(3)); }catch(e){ return ''; } })():''); if(pid&&window.hadaPage){ const c=window.hadaPage.routeByMenu(p[0],p[1],pid); if(c&&c.moved) p[1]=c.sub; } }
  if(p.length>=3&&MV[p[0]+'/'+p[1]]) p[1]=MV[p[0]+'/'+p[1]][0];   /* 브라우저에 남은 옛 분류(학생 페이지 지도)가 옛 메뉴를 가리켜도 새 메뉴로 */
  const rs=MENU.findIndex(g=>g[0]===p[0]); if(rs<0) return null; const ss=MENU[rs][1].indexOf(p[1]); if(ss<0) return null;
  const ch=rs+','+ss==='3,2'&&p[2]===CHART; let pgq=''; if(p.length>=3&&!ch){ if(!p[2]||p[2].length>200) return null; pgq='id='+encodeURIComponent(p[2])+'&aside=true&none=false&pg=true'; if(p.length===4){ if(!p[3]||p[3].length>40) return null; pgq+='&dt='+encodeURIComponent(p[3]); } }   /* 셋째 칸이 학생 현황 말고 다른 것 = 개별 페이지의 줄 열쇠 */ const id=OWNER[rs+','+ss]; if(!id||IDS.indexOf(id)<0) return null;   /* 옛 주소 /학생 현황 = 학생 표 탭 5(공용 차트 현황) */
  if(loc.split('&').filter(Boolean).some(x=>LOC.indexOf(x.split('=')[0])<0&&['id','lk','sk','ck','sc','dt'].indexOf(x.split('=')[0])<0)) return null;
  const loc2=pgq?(loc?pgq+'&'+loc:pgq):(ch&&!/(^|&)stab=/.test(loc)?(loc?loc+'&':'')+'stab=5':loc);
  const AI=altIn(rs+','+ss,id,loc2); return {id:AI.id, rs, ss, k:rs+','+ss, loc:AI.loc}; };
window.hadaRouteOf=routeOf;
/* 떠나기 전 묻기(대표 261219 '모든 길에 걸기'): 편집 모드에서 고친 칸이 남은 채 다른 곳으로 가려 하면 확인 창 하나 — 저장 · 저장 안 함 · 계속 편집.
   화면(정보 부품 등)은 hadaLeave.add({ dirty, count, label, save, drop })로 '고친 것이 있는지'만 알리고, 가는 쪽(메뉴 · 뒤로 · 주소 · 로그아웃)은 hadaLeave.run(가는 일)로 감싼다. 창 닫기 · 새로 고침은 브라우저 기본 물음(beforeunload). */
window.hadaLeave={ L:[], q:null,
  add(g){ if(this.L.indexOf(g)<0) this.L.push(g); },
  cur(){ for(let i=this.L.length-1;i>=0;i--){ let d=false; try{ d=!!this.L[i].dirty(); }catch(e){ this.L.splice(i,1); continue; } if(d) return this.L[i]; } return null; },
  dirty(){ return !!this.cur(); },
  run(go){ const g=this.cur(); if(!g){ go(); return; } if(this.q){ this.q.push(go); return; } const q=this.q=[go], me=this; let n=0, who=''; try{ n=g.count(); who=g.label(); }catch(e){}
    const el=document.createElement('div'); el.setAttribute('data-leave','1'); el.className='g-lv';
    el.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="lvT" class="g-lvbox"><div id="lvT" class="g-lvt">고친 내용을 저장할까요?</div><div data-lvmsg="1" class="g-lvm"></div><div class="g-lvf"><button type="button" data-lv="stay" class="g-lvb g-lvb0">계속 편집</button><span></span><button type="button" data-lv="drop" class="g-lvb">저장 안 함</button><button type="button" data-lv="save" class="g-lvb g-lvb1">저장</button></div></div>';
    el.querySelector('[data-lvmsg]').textContent=(who?who+'에서 ':'')+'고친 칸 '+(n||'')+(n?'개가':'이')+' 아직 저장되지 않았습니다.';
    const key=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); end(false); } else if(e.key==='Tab'){ const bs=[].slice.call(el.querySelectorAll('button')), i=bs.indexOf(document.activeElement); e.preventDefault(); bs[(i+(e.shiftKey?bs.length-1:1))%bs.length].focus(); } };
    const end=(leave)=>{ document.removeEventListener('keydown',key,true); el.remove(); me.q=null; if(leave) setTimeout(()=>q.forEach(f=>{ try{ f(); }catch(e){} }),200); };   /* 화면이 저장 · 되돌림을 자기 저장소와 부모 화면에 넘길 틈을 준 뒤 감 */
    el.addEventListener('click',e=>{ const b=e.target&&e.target.closest?e.target.closest('[data-lv]'):null, k=b?b.getAttribute('data-lv'):''; if(!k) return;
      if(k==='stay'){ end(false); return; } if(k==='drop'){ try{ g.drop(); }catch(x){} end(true); return; }
      let ok=false; try{ ok=g.save()!==false; }catch(x){} end(ok); });   /* 꼴이 틀린 칸이 있으면 저장하지 않고 창만 닫음 — 화면이 그 칸을 보여 줌 */
    document.addEventListener('keydown',key,true); document.body.appendChild(el); try{ window.focus(); el.querySelector('[data-lv="save"]').focus(); }catch(e){} } };
window.addEventListener('beforeunload',e=>{ if(window.hadaLeave.dirty()){ e.preventDefault(); e.returnValue=''; } });
let LASTST=null;   /* 지금 자리의 기록 값 — 뒤로 가기를 묻는 동안 주소를 제자리로 돌려놓는 데 씀 */   /* 개별 페이지 탭 끼움(hadaPage.embSrc, 규칙 3-2): 메뉴 주소 → 그 메뉴의 앱 · 자리 */
// 잘못된 주소 · 첫 화면 = 홈 › 학원현황(대표 261214)
const HOME=()=>{ const g=MENU.find(x=>x[0]==='홈')||MENU[0], n=g[1].indexOf('학원현황')>=0?'학원현황':g[1][0]; return routeOf('#/'+encodeURIComponent(g[0])+'/'+encodeURIComponent(n)); };
/* 숨긴 메뉴 주소 막기(261213 틀 점검): 사이드에서 안 보이는 칸은 주소(첫 주소 · 뒤로 가기 · 주소 직접 수정 · 역할 바꿈)로도 못 엶 — 판정 한 곳.
   역할 = hadaRole.hides(큰 메뉴, 칸) · 관 = 전체 관이면 {only:'all'} 칸과 설정만, 관 하나면 {only:'all'} 칸 숨김(틀 frBrShow와 같은 규칙) · {hide:1}은 사이드에서만 숨김이라 주소로는 열림 */
const seeRoute=(R)=>{ if(!R) return false; const g=(MENU[R.rs]||[])[0], n=((MENU[R.rs]||[])[1]||[])[R.ss], f=(MFLAG[R.rs]||[])[R.ss]||0, only=!!(f&&f.only==='all');
  try{ if(window.hadaRole&&hadaRole.hides(g,n)) return false; }catch(e){}
  let all=false; try{ all=!!(window.hadaBranch&&hadaBranch.isAll()&&hadaBranch.list().length!==1); }catch(e){}
  if(only) return all; return !all||g==='설정'; };
const homeOf=()=>{ let all=false; try{ all=!!(window.hadaBranch&&hadaBranch.isAll()&&hadaBranch.list().length!==1); }catch(e){} if(all){ for(let r=0;r<MENU.length;r++){ const s=(MFLAG[r]||[]).findIndex(f=>f&&f.only==='all'); if(s>=0) return routeOf('#/'+encodeURIComponent(MENU[r][0])+'/'+encodeURIComponent(MENU[r][1][s])); } } return HOME(); };
const guardRoute=(R,quiet)=>{ if(!R||seeRoute(R)) return R; if(!quiet) setTimeout(()=>toast('이 메뉴는 볼 수 없습니다.'),300); return homeOf(); };   // 막히면 그 역할 · 관의 첫 화면 + 알림 한 줄(관을 바꿔 숨은 것은 알림 없이)
const goRoute=(R)=>{ NAV=true; clearTimeout(NAVT); NAVT=setTimeout(()=>{ NAV=false; },1500); const g={goto:1, rs:R.rs, ss:R.ss, sync:{}, loc:R.loc||''}; if(READY[R.id]) post(R.id,g); else PEND[R.id]=g; show(R.id); };
{ const h0=String(location.hash||'').replace(/^#\\/?/,''), R0=h0?guardRoute(routeOf(location.hash)||HOME()):null;   /* 첫 주소도 그리기 전에 막기(261213 재무 권한): role.js를 이 글 앞에 실어 역할을 바로 앎 — 막힌 칸 화면이 잠깐 뜨지 않게 */ if(R0){ cur=R0.id; PEND[R0.id]={goto:1, rs:R0.rs, ss:R0.ss, sync:{}, loc:R0.loc||''}; NAV=true; }
  else { const H=homeOf(); cur=H.id; PEND[H.id]={goto:1, rs:H.rs, ss:H.ss, sync:{}, loc:H.loc||''}; NAV=true; } }   // 주소 없이 열면(새 탭 포함) 늘 첫 화면(대표 261214)
{ const recheck=(quiet)=>{ const R=routeOf(location.hash); if(R&&!seeRoute(R)) goRoute(guardRoute(R,quiet)); };   // role.js는 입구 앞에 한 번 더 실려 첫 주소부터 막음(위) · branch.js는 이 글 뒤에 실림 → 다 읽힌 뒤 첫 주소 다시 판정
  document.addEventListener('DOMContentLoaded',()=>recheck()); window.addEventListener('hada-role',()=>recheck()); window.addEventListener('hada-branch',()=>setTimeout(()=>recheck(true),0)); }
// 주소 복사(보조창 메뉴): 틀 주소가 지금 자리로 바뀐 뒤 복사
function copyUrl(){ const u=location.href, ok=()=>toast('주소를 복사했습니다. 붙여넣으면 이 자리로 바로 열립니다.'), old=()=>{ const t=document.createElement('textarea'); t.value=u; t.style.cssText='position:fixed;opacity:0'; document.body.appendChild(t); t.select(); let r=false; try{ r=document.execCommand('copy'); }catch(e){} t.remove(); if(r) ok(); else toast('복사하지 못했습니다. 주소 창에서 복사해 주세요.'); };
  try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, old); else old(); }catch(e){ old(); } }
const load=id=>{ const f=fr(id), s=f&&f.getAttribute('src'); if(f&&(!s||s==='about:blank')&&f.dataset.src) f.setAttribute('src',f.dataset.src); };
/* 화면 글 미리 받기(대표 261219 "첫 로딩 때 많이 불러오자"): 첫 화면이 뜬 뒤 다른 화면 글을 받아만 둠(실행 안 함 — 261214에 뺀 것은 화면을 몰래 '실행'해 CPU를 쓰던 것). 공용 엔진(app/x)은 첫 화면이 이미 받음 */
window.addEventListener('load',()=>setTimeout(()=>{ try{ document.querySelectorAll('iframe[data-src]').forEach(f=>{ const l=document.createElement('link'); l.rel='prefetch'; l.href=f.dataset.src; document.head.appendChild(l); }); }catch(e){} },1500));
/* 살아 있는 화면 iframe은 최근 6개만(LRU, 대표 승인 261215 성능): 메뉴를 돌수록 숨은 iframe(화면 하나 평균 2MB · 노드 수천~수만)이 쌓여 문서 70개+ — 오래된 것은 src를 about:blank로 바꿔 닫음(READY도 지움). 지금 화면은 뺌. 다시 열면 새로 읽고 화면 상태는 주소 · 저장값으로 복원(PEND로 ready 뒤 자리 보냄). 되돌리기 = 이 커밋 되돌림 */
const LRUMAX=6, LRU=[];
const unload=id=>{ const f=fr(id), s=f&&f.getAttribute('src'); if(f&&s&&s!=='about:blank'){ f.setAttribute('src','about:blank'); READY[id]=0; } };
const touch=id=>{ const i=LRU.indexOf(id); if(i>=0) LRU.splice(i,1); LRU.push(id); while(LRU.length>LRUMAX){ const v=LRU.find(x=>x!==cur); if(v==null) break; LRU.splice(LRU.indexOf(v),1); unload(v); } };
/* 미리 불러오기 뺌(261214 화면 속도): 들어가자마자 시작하기 화면 11개를 몰래 불러 CPU를 6초 넘게 씀(4배 느린 CPU에서 스크립트 3.4~3.8초) — 그동안 누른 화면이 2~3배 느려짐.
   화면은 처음 누를 때 불러옴(PEND로 ready 뒤 자리 보냄). 재 본 숫자: 과제 log · 2-4 보고 */
/* Ctrl K 검색 창은 틀에서 뗌(대표 261213) — 껍데기 Ctrl K 넘기기도 뺌 */
window.addEventListener('keydown',e=>{ if(e.key!=='Escape'||e.defaultPrevented||e.isComposing||!cur) return; const t=e.target; if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]')) return; if(document.querySelector('[role=dialog][aria-modal=true]')) return; post(cur,{key:'esc'}); });
window.addEventListener('keydown',e=>{ if(!e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.defaultPrevented||!cur) return; const k=e.code==='BracketLeft'?'[':e.code==='BracketRight'?']':''; if(!k) return; e.preventDefault(); post(cur,{key:k}); });   /* Alt+[ · Alt+] = 사이드 메뉴 · 채팅 열고 닫기 — 초점이 껍데기에 있어도 지금 화면으로 넘김 */   /* Esc: 초점이 껍데기(메뉴 · 경로를 누른 뒤)에 있어도 지금 화면의 Esc 겹 순서대로(규칙 5-9, 대표 작업 261213 개별 페이지가 Esc로 안 닫힘) — 껍데기 자기 겹(프로필 메뉴 등)은 preventDefault로 먼저 */   /* Ctrl K: 초점이 껍데기에 있어도 지금 화면의 검색 창(대표 261209 범위 6) */
function show(id){ cur=id; load(id); touch(id); IDS.forEach(x=>{ fr(x).classList.toggle('on',x===id); post(x,{act:x===id}); }); const f=fr(id); try{ f.focus(); f.contentWindow.focus(); }catch(e){} }
window.addEventListener('message',e=>{ const m=e.data; if(!m||!m.hada||!m.from) return;
  if(m.logout){ window.hadaLeave.run(logout); return; }
  if(m.ready){ READY[m.from]=1; if(typeof hookFrame==='function') hookFrame(fr(m.from)); if(G.br!=null) post(m.from,{setCur:G.br}); if(PEND[m.from]){ post(m.from,PEND[m.from]); delete PEND[m.from]; } post(m.from,{act:m.from===cur}); return; }
  // 뒤로가기·앞으로가기(대표 261208 "홈에서 클릭해서 이동했을 때 뒤로가기 하면 다시 홈으로 안 가네"): 메뉴가 바뀔 때마다 브라우저 기록에 한 칸
  if(m.bad && m.from===cur){ const R=HOME(); NAV=true; goRoute(R); return; }   // 주소 값이 화면에 맞지 않음 → 첫 화면(그 칸은 기록을 바꿔 씀)
  if(m.copy && m.from===cur){ copyUrl(); return; }
  if(m.at && m.from===cur && !seeRoute({rs:m.rs, ss:m.ss})){ goRoute(guardRoute({id:m.from, rs:m.rs, ss:m.ss})); return; }   // 화면이 막힌 칸에 섰다고 알리면 기록에 남기지 않고 첫 화면으로(마지막 그물, 261213)
  if(m.at && m.from===cur){ const st={hada:1, id:m.from, k:m.at, loc:altOut(m.at,m.from,m.loc||''), rs:m.rs, ss:m.ss, stab:m.stab}, h=history.state;
    if(!h||!h.hada||NAV) { history.replaceState(st,'',urlOf(st)); NAV=false; } else if(h.k!==st.k||h.id!==st.id||(h.loc||'')!==st.loc) history.pushState(st,'',urlOf(st)); LASTST=history.state; return; }
  if(m.go && IDS.indexOf(m.go)>=0 && m.from===cur){ const g={goto:1, rs:m.rs, ss:m.ss, sync:m.sync, open:m.open}; if(READY[m.go]) post(m.go,g); else PEND[m.go]=g; show(m.go); }
});
window.addEventListener('popstate',e=>{ const h=e.state; let R; if(h&&h.hada&&IDS.indexOf(h.id)>=0){ const hl=h.loc!=null?h.loc:((h.k==='3,2'&&h.stab!=null)?'stab='+h.stab:''), AI=altIn(h.rs+','+h.ss,h.id,hl); R=guardRoute({id:AI.id, rs:h.rs, ss:h.ss, loc:AI.loc}); } else R=guardRoute(routeOf(location.hash))||HOME();
  if(window.hadaLeave.dirty()&&LASTST){ try{ history.pushState(LASTST,'',urlOf(LASTST)); }catch(x){} window.hadaLeave.run(()=>goRoute(R)); return; }   /* 고친 것이 남았으면 주소를 제자리로 돌려놓고 먼저 물음 */
  goRoute(R); });   // 주소 창을 직접 고쳐도 여기로(잘못되면 첫 화면)
// 관 선택(C-S02): 로그인 뒤 관이 여러 개일 때만(하나면 paint에서 바로 들어감). 고른 관을 모든 화면 틀의 관 칸(cur)으로 넘김. -1 = 전체 관
const PH={0:[${JSON.stringify(PHOTOS.uri(PHOTOS.main))}],1:[${JSON.stringify(PHOTOS.uri(PHOTOS.second))}]};   // 관 번호 → 외관 사진 목록(최대 3장, 대표 261213 · 없는 관은 파랑 바탕)
/* 관 고르기 화면 깜빡임(대표 261210): 사진이 data 글 160KB로 들어 있어 화면을 그릴 때마다 풀리느라 잠깐 파랑 바탕만 보였음 → 처음에 한 번 blob 주소로 바꾸고 미리 풀어 둠(바뀐 사진은 새로 만듦). 아직 안 풀렸으면 data 글 그대로 */
const PHB={}, phUrl=(d)=>{ if(!d) return ''; const c=PHB[d]; if(c) return c.u||d; const c2=PHB[d]={u:''}; try{ fetch(d).then(r=>r.blob()).then(b=>{ const u=URL.createObjectURL(b), i2=new Image(); i2.src=u; const ok=()=>{ c2.u=u; }; return i2.decode?i2.decode().then(ok,ok):ok(); }).catch(()=>{}); }catch(x){} return d; };   // 사진 글 → 미리 푼 blob 주소(같은 사진은 한 번)
Object.keys(PH).forEach(k=>PH[k].forEach(phUrl));
const PHA=(x)=>(Array.isArray(x)?x:x?[x]:[]).filter(d=>typeof d==='string'&&d.indexOf('data:image/')===0).slice(0,3);   // 한 장(옛 꼴) · 여러 장 모두 목록으로
const PH0=Object.assign({},PH); Object.keys(G.phOwn||{}).forEach(k=>{ const a=PHA(G.phOwn[k]); if(a.length) PH[k]=a; });   // 시제품: 올린 사진은 이 브라우저에만(실제: 서버 저장소 + 관 정보 '외관 사진' 칸)
let BRS=[[0,'본관','','${HV("파랑-2.2")}','${HV("파랑-7.2")}'],[1,'2관','','${HV("초록-2")}','${HV("초록-6")}'],[-1,'전체 관','모든 관 합계','${HV("회색-2")}','${HV("회색-8")}']];
/* 관 목록 원본 = 홈 › 관 현황 저장(hadaBranch.list, 줄 순서 = 관 번호). 시제품(서버 없음)에서만 — 휴관 관은 고르기 목록에서 뺌(번호는 그대로). 서버 모드는 서버 관 목록(m.branch_names) 그대로 */
const PAL0=[['${HV("파랑-2.2")}','${HV("파랑-7.2")}'],['${HV("초록-2")}','${HV("초록-6")}'],['${HV("주황-2")}','${HV("주황-7")}'],['${HV("보라-2")}','${HV("보라-7")}']];
function syncBrs(){ try{ if(SRV||!window.hadaBranch) return; const L=hadaBranch.list(); if(!L.length) return; const r=L.filter(b=>!b.closed).map(b=>[b.i,b.name,'',PAL0[b.i%PAL0.length][0],PAL0[b.i%PAL0.length][1]]); if(r.length>1) r.push([-1,'전체 관','모든 관 합계','${HV("회색-2")}','${HV("회색-8")}']); if(r.length) BRS=r; }catch(e){} }
const d=new Date(), TODAY=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
/* 관별 재원 · 강사 수(대표 261214): 체험 · 로컬 = 화면이 셈해 적은 저장(hada-v3-br-stat, 값 = 화면 엔진 val-lib brStatPublish). 서버(?srv=1)는 서버 me의 관 목록(branch_names)이 {id, name}뿐이라 숫자가 없음 → 숨김(요청 = 서버 저장소(academy-management-v3) docs/기준/화면/모듈기획/서버-요청.md). 모르면 null → 그 말 · 그 칸만 숨김(0 · 가짜 숫자 안 씀) */
function brStat(i){ if(SRV) return {s:null,t:null}; try{ const b=BRS.find(x=>x[0]===i), o=((JSON.parse(localStorage.getItem('hada-v3-br-stat')||'null')||{}).b||{})[b?b[1]:''];
  return o?{s:Number.isFinite(o.s)?o.s:null,t:Number.isFinite(o.t)?o.t:null}:{s:null,t:null}; }catch(e){ return {s:null,t:null}; } }
function brStatTot(){ const L=BRS.filter(x=>x[0]>=0), st=L.map(x=>brStat(x[0])); let s=null,t=null;
  if(st.length&&st.every(x=>x.s!=null)) s=st.reduce((a,x)=>a+x.s,0);
  if(!SRV){ try{ const T=(JSON.parse(localStorage.getItem('hada-v3-br-stat')||'null')||{}).T; if(Number.isFinite(T)) t=T; }catch(e){} }
  return {s,t}; }
function seenTxt(v){ if(!v) return ''; if(v===TODAY) return '최근 접속 오늘'; const p=v.split('-'); return '최근 접속 '+(+p[1])+'월 '+(+p[2])+'일'; }   // 앞 점은 부르는 쪽이 설명과 이을 때만(대표 261213)
// 프로필: 틀 원본(Full.dc.html prof-btn · prof-menu)을 그대로 — 위 PROF. 자리만 입구 머리줄(.g-top)
function profHtml(){ const n=G.name||'사용자';
  const RB=${JSON.stringify(ROLE_BADGE)}, rl=(()=>{ try{ return (window.hadaRole?hadaRole.role():localStorage.getItem('hada-v3-role'))==='강사'?'강사':'관리자'; }catch(e){ return '관리자'; } })();   /* 입구 머리줄 배지도 화면 틀과 같은 역할(강사로 보기) — 색은 위 ROLE_BADGE 한 곳 */
  const V={accent:'⟦값:강조⟧',profImg:'none',profInit:esc(n.slice(0,1)),profName:esc(n),profMail:esc(G.user||''),profRole:rl,profRoleBg:RB[rl].bg,profRoleInk:RB[rl].ink,profOpen:S.prof?'true':'false',profBg:S.prof?'${HV("회색-2")}':'transparent'};
  return GP.top(${PROF.btn})+(S.prof?${PROF.menu}:'');
}
function enterBr(v){ try{ sessionStorage.setItem(INK,'1'); }catch(e){} S.prof=false; S.view=''; G.br=v; G.lastBr=v; if(v>=0) G.lastOne=v; G.seenBr=G.seenBr||{}; G.seenBr[v]=TODAY; save(); try{ if(window.hadaBranch) hadaBranch.set(v); }catch(e){} IDS.forEach(x=>post(x,{setCur:v})); paint(); goRoute(homeOf()); }   // 로그인 · 관 고른 뒤 = 늘 첫 화면(홈 › 학원현황, 대표 261214) — 지난 주소로 가지 않음
/* 관 사진 공용 키(설정 학원정보 '학원 사진'과 같은 사진): hada-v3-branch-photo = { "<관 이름>": dataURL } (사진 없음 = 키 없음). 대문은 이 값을 먼저, 없으면 이 화면에서 올린 값(phOwn), 그것도 없으면 기본 사진 */
const BPK='hada-v3-branch-photo', BPS='hada-v3-branch-photos';   // 옛 키 = 첫 장 한 장(설정 학원정보 · 앱 관 메뉴가 읽음) · 새 키 = 관 이름 → 사진 목록(최대 3장)
/* 관 사진 데이터 길(어댑터, 대표 261213): 지금은 기기 저장(localStorage)만. 서버에 관 사진 칸이 생기면 이 둘(bpList · bpSave)만 서버로 바꿈 */
function bpRead(k){ try{ const o=JSON.parse(localStorage.getItem(k||BPK)||'{}'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } }
function bpWrite(name,d){ try{ const o=bpRead(); if(d) o[name]=d; else delete o[name]; localStorage.setItem(BPK,JSON.stringify(o)); }catch(e){} }
function bpList(name){ const a=PHA(bpRead(BPS)[name]), l=PHA(bpRead()[name]); if(!a.length) return l; return l.length&&a[0]!==l[0]?[l[0]].concat(a.slice(1)).slice(0,3):a; }   // 첫 장을 설정 학원정보에서 바꿨으면 그 장이 1번
function bpSave(name,arr){ try{ const o=bpRead(BPS); if(arr.length) o[name]=arr; else delete o[name]; localStorage.setItem(BPS,JSON.stringify(o)); bpWrite(name,arr[0]||null); return true; }catch(e){ return false; } }
function phSync(){ BRS.forEach(b=>{ if(b[0]<0) return; const k=b[0], a=bpList(b[1]); if(a.length) PH[k]=a; else if(PHA((G.phOwn||{})[k]).length) PH[k]=PHA(G.phOwn[k]); else if(PH0[k]) PH[k]=PH0[k]; else delete PH[k]; }); }
function paint(){
  phSync();
  // 관이 하나여도 관 고르기를 거침(대표 261210 "이 화면은 관이 하나더라도 지나치도록" — 승차감). 전체 관 줄은 관이 2개 이상일 때만
  const inApp=!!G.user&&G.br!=null;
  gEl.hidden=!!inApp; out.style.visibility=inApp?'visible':'hidden';
  if(inApp) return;
  if(!G.user){
    const HERO=GP.hero();
    const need=setupNeeded();
    // 시제품 스위치(원장이 없는 새 서버 흉내)는 뺌(대표 261208 "시제품 체크 지우자") — 처음 설정은 서버가 정함
    if(S.view==='read'){ manLoad();
      const body=MAN.txt===undefined?GP.wait('배포 매뉴얼을 읽는 중…'):MAN.txt===null?GP.err('배포 매뉴얼을 읽지 못했습니다. 원본: docs/manual/deploy.md'):mdHtml(mdBlocks(MAN.txt));
      gEl.innerHTML=GP.page(HERO,GP.read('배포 매뉴얼',GP.link(I_BACK,S.back==='login'?'로그인으로':'처음 설정으로',S.back||'setup')+GP.grow()+GP.ext(I_BOOK,'원본 deploy.md','https://github.com/hada-notion/hada-v3-design/blob/main/docs/manual/deploy.md'),body),{tall:1,tag:'배포 매뉴얼 · 앱 매뉴얼 메뉴와 같은 파일'});
      gEl.querySelector('.g-side').scrollTop=0; return; }
    if(S.view==='setup'||S.view==='done'){
      const done=S.view==='done';
      gEl.innerHTML=GP.page(HERO,GP.col(
      GP.head('처음 설정','원장이 아직 없는 새 서버에서 한 번만 합니다. 학원 이름과 원장 구글 메일을 입력하면, 그 메일로 원장이 로그인할 수 있습니다.')+
      (done?GP.card(GP.ok('설정했습니다 — '+esc(SU.name.trim())+' · 원장 '+esc(SU.owner.trim().toLowerCase())+' · 관 '+esc(SU.brs.map(b=>b.trim()).join(', ')))+GP.note('이제 원장이 그 구글 메일로 로그인합니다. 직원은 로그인 뒤 설정 › 권한에서 초대합니다. 이 서버의 관리자 전용 버튼은 더 나오지 않습니다.')+GP.pri('로그인 화면으로',{g:'login-back'})):
      GP.card(
      GP.field('설정 코드',{id:'su-code',type:'password',auto:'off',value:SU.code,su:'code'},'서버를 올린 사람이 원장에게만 알려 준 코드(16자 이상).'+(SRV?'':' 시제품 코드: '+SETUP_CODE))+
      GP.field('학원 이름',{id:'su-name',type:'text',max:60,ph:'하다학원',value:SU.name,su:'name'})+
      GP.field('원장 구글 메일',{id:'su-owner',type:'email',ph:'owner@example.test',value:SU.owner,su:'owner'},'원장이 로그인할 구글 계정(Gmail). 원장은 한 명입니다.')+
      GP.multi({id:'su-brl',label:'관 이름',vals:SU.brs,su:'br',max:30,empty:'빈 관',del:'br-del',add:'br-add',addLabel:'+ 관 추가',help:'관이 하나면 그대로 두면 됩니다. 나중에 설정에서 늘릴 수 있습니다.'})+
      (SU.err?GP.err(esc(SUERR[SU.err]||SU.err)):'')+
      GP.pri(SU.busy?'저장하는 중…':'저장',{submit:1,off:SU.busy}),'setup'))+
      GP.foot(done?null:GP.link(I_BACK,'로그인으로','login-back'),GP.link(I_BOOK,'배포 매뉴얼','read',' data-back="setup"')),
      1),{tall:1});   // 꼬리표 '관리자 전용 · 처음 설정'은 화면에서 뺌(대표 261213 — 개발자용)
      return; }
    // 서버에서 로그인 확인 중(구글에서 돌아온 직후 · 로그인 유지로 다시 열 때): 로그인 화면 대신 로고만 — 로그인 화면이 잠깐 보였다 들어가던 것(대표 261208)
    if(S.boot){ gEl.innerHTML=GP.loading('불러오는 중…'); return; }
    gEl.innerHTML=GP.page(HERO,GP.col(GP.rlogo()+
    GP.head('학원 관리를 시작하세요','학원에서 초대받은 Google 계정으로 로그인합니다.',1)+
    GP.card(GP.google(GICON,S.busy?'로그인하는 중…':'Google 계정으로 계속하기')+
    // 로그인 유지(261208 대표, 기본 켬): 끄면 브라우저를 닫을 때 로그아웃 — tools/server.js keep
    (SRV?GP.keep(SRV.keep(),'이 PC에서 로그인 유지'):'')+(S.err?GP.err(esc(S.err)):'')+
    GP.note((SRV?'여럿이 쓰는 PC에서는 로그인 유지를 끄세요.<br>':'')+'비밀번호 없이 Google 계정으로만 로그인합니다.',1))+
    (need?GP.link(I_LOCK,'관리자 전용 · 처음 설정','setup'):'')));
    return;
  }
${GATE_BRANCH}
}
function logout(){ try{ sessionStorage.removeItem(INK); }catch(e){} S.view=''; if(SRV) try{ SRV.live.stop(); SRV.presence.stop(); }catch(e){} S.prof=false; G.user=null; G.br=null; save(); if(SRV){ SRV.logout(); window.hadaMe=null; } paint(); }
// 서버 모드 시작: 돌아온 주소 처리 → 세션 있으면 me(첫 me에 초대를 받아 직원이 됨) → 관 목록을 서버 관 이름으로
function srvBoot(){
  G.user=null; S.busy=true; S.boot=true; paint();
  SRV.setupNeeded().then(n=>{ S.need=n; if(!G.user) paint(); },()=>{});
  SRV.session().then(({s,err})=>{
    if(err){ S.busy=false; S.boot=false; S.err=MEERR[err]||err; paint(); return; }
    if(!s){ S.busy=false; S.boot=false; paint(); return; }
    return SRV.call({op:'me'}).then(m=>{ S.busy=false; S.boot=false;
      if(!m||!m.ok){ const w=m&&m.why; if(w!=='로그인 정보 없음') S.err=MEERR[w]||'로그인을 확인하지 못했습니다. 다시 시도해 주세요.'; SRV.logout(); paint(); return; }
      const PAL=[['${HV("파랑-2.2")}','${HV("파랑-7.2")}'],['${HV("초록-2")}','${HV("초록-6")}'],['${HV("주황-2")}','${HV("주황-7")}'],['${HV("보라-2")}','${HV("보라-7")}']];
      const names=m.branch_names||[];
      BRS=names.map((b,i)=>[i,b.name,'',PAL[i%PAL.length][0],PAL[i%PAL.length][1]]);
      if(names.length>1) BRS.push([-1,'전체 관','모든 관 합계','${HV("회색-2")}','${HV("회색-8")}']);
      if(G.br!=null&&!BRS.some(b=>b[0]===G.br)) G.br=null;
      const md=s.user.user_metadata||{};
      G.user=s.user.email; G.name=md.full_name||md.name||String(s.user.email).split('@')[0]; G.role=m.role;
      window.hadaMe={role:m.role, admin:!!m.admin, roles:m.roles||[], branches:names, staff:m.staff, email:s.user.email, name:G.name, avatar:md.avatar_url||md.picture||''};
      if(!names.length){ S.err='볼 수 있는 관이 없습니다. 원장님께 문의하세요.'; G.user=null; SRV.logout(); paint(); return; }
      try{ SRV.live.start({branchIds:names.map(b=>b.id)}); }catch(x){}
      try{ const SP=SRV.presence, wh=()=>{ try{ return decodeURIComponent(String(location.hash||'').replace('#','').replace(/^[/]/,'').split('?')[0]).split('/').filter(Boolean).join(' · '); }catch(e){ return ''; } }, PC=['#2f6fed','#d9480f','#2b8a3e','#9c36b5','#c2255c','#0b7285']; let hh=0; String(s.user.email||'').split('').forEach(ch=>{ hh=(hh*31+ch.charCodeAt(0))>>>0; }); SP.where(wh()); SP.join(names[0].id,'students',{name:G.name,role:m.role||'',color:PC[hh%PC.length]}); if(!window.__hadaOnW){ window.__hadaOnW=1; window.addEventListener('hashchange',()=>{ try{ if(window.hadaSrv&&window.hadaMe) window.hadaSrv.presence.where(wh()); }catch(e){} }); window.addEventListener('hada-srv-presence',e=>{ const d=e.detail||{}; if(d.table!=='students') return; window.hadaOnline=d.peers||[]; try{ window.dispatchEvent(new CustomEvent('hada-online')); }catch(x){} }); } }catch(x){}   // 위 막대 '지금 작업 중' = 같은 관 접속자(프레즌스 students 통로 · 로그인 직후 알림)   // 실시간 알림 구독(읽기 전용) — 바뀜이 오면 화면이 그 표를 다시 읽음
      paint(); if(m.joined) toast('환영합니다 — '+(m.role||'직원')+'으로 들어왔습니다.');
    });
  });
}
window.hadaLogout=logout;
// 쓰는 중 로그인이 끊기면(세션 만료 · 다른 탭 로그아웃 · 서버 401) 로그인 화면으로 — 들어가 있을 때만(261208 대표)
if(SRV){
  window.addEventListener('hada-srv-lost',()=>{ if(!G.user) return; try{ SRV.live.stop(); SRV.presence.stop(); }catch(x){} try{ sessionStorage.removeItem(INK); }catch(x){} G.br=null; S.prof=false; G.user=null; window.hadaMe=null; S.busy=false; S.err='로그인이 끝났습니다. 다시 로그인해 주세요.'; save(); SRV.logout(); paint(); });
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&G.user) SRV.check(); });
}
window.hadaResetScreen=()=>{ Object.keys(localStorage).filter(k=>k.indexOf('hada-v3-screen')===0||k===CKEY||k==='hada-v3-enr').forEach(k=>localStorage.removeItem(k)); location.reload(); };
gEl.addEventListener('click',e=>{const t=e.target.closest('[data-g]'); if(!t) return; const a=t.dataset.g;
  const busyUI=()=>{ const b=gEl.querySelector('[data-g=login] span'); if(b) b.textContent='로그인하는 중…'; const e=gEl.querySelector('.g-err'); if(e) e.remove(); };   /* 화면을 다시 그리지 않음 */
  if(a==='login'&&SRV){ if(S.busy) return; S.err=''; S.busy=true; busyUI(); SRV.login().then(r=>{ if(r&&r.error){ S.busy=false; S.err=LERR.net; paint(); } },()=>{ S.busy=false; S.err=LERR.net; paint(); }); return; }   // 구글로 넘어갔다가 이 주소로 돌아옴 → srvBoot
  if(a==='login'){ if(S.busy) return; S.err=''; S.busy=true; busyUI(); setTimeout(()=>{S.busy=false; if(S.res!=='ok'){S.err=LERR[S.res]; paint(); return;} G.user='example@hada.test'; save(); phPause=Date.now()+4000; paint();},600); }
  if(a==='logout') logout();
  if(a==='prof'){ S.prof=!S.prof; paint(); if(S.prof){ const f=gEl.querySelector('[data-part="프로필 메뉴"] [role="menuitem"]'); if(f) f.focus(); } }
  if(a==='profx'){ S.prof=false; paint(); }
  if(a==='br') enterBr(+t.dataset.v);
  if(a==='all') pickAll();
  if(a==='allback'){ S.view=''; paint(); }
  if(a==='phup'){ if(!phBoss()) return; S.dlg=phTarget(); paint(); const f=gEl.querySelector('.g-dlg [data-g="phadd"],.g-dlg [data-g="phx"]'); if(f) f.focus(); }   // 사진 변경 창(원장 · 실장)
  if(a==='phadd'){ if(S.dlg==null||(PH[S.dlg]||[]).length>=3) return; S.phFor=S.dlg; S.phAdd=true; phPick(); }
  if(a==='phmv') phMove(+t.dataset.i,+t.dataset.d);
  if(a==='phdel') phDel(+t.dataset.i);
  if(a==='phx'){ const v=S.dlg; S.dlg=null; paint(); const f=gEl.querySelector('.g-phbtn'); if(f&&v!=null) f.focus(); }
  if(a==='bpv') bGo(-1,'bpv');
  if(a==='bnx') bGo(1,'bnx');
  if(a==='bpg'){ S.bpg=+t.dataset.p; bRefresh(); }
  if(a==='proto'){ G.noSetup=setupNeeded(); if(!G.noSetup) G.setupDone=false; save(); if(!setupNeeded()&&S.view==='setup') S.view=''; paint(); }
  if(a==='setup'){ if(!setupNeeded()) return; S.view='setup'; SU.err=''; paint(); const f=gEl.querySelector('#su-code'); if(f) f.focus(); }
  if(a==='login-back'){ S.view=''; paint(); }
  if(a==='read'){ S.back=t.dataset.back||'setup'; S.view='read'; paint(); }
  if(a==='br-add'){ SU.brs.push(''); paint(); const l=gEl.querySelectorAll('[data-su="br"]'); if(l.length) l[l.length-1].focus(); }
  if(a==='br-del'){ SU.brs.splice(+t.dataset.i,1); paint(); }
});
gEl.addEventListener('input',e=>{ if(e.target.matches&&e.target.matches('[data-gfind]')){ S.bq=e.target.value; S.bpg=0; bRefresh(); return; } const k=e.target.dataset&&e.target.dataset.su; if(!k) return; if(k==='br') SU.brs[+e.target.dataset.i]=e.target.value; else SU[k]=e.target.value; });
gEl.addEventListener('submit',e=>{ if(!e.target.matches('[data-g-form="setup"]')) return; e.preventDefault(); if(SU.busy) return;
  SU.err=''; SU.busy=true; paint();
  if(SRV){ const brs=SU.brs.map(b=>b.trim()).filter(Boolean);
    SRV.setup({code:SU.code, name:SU.name.trim(), owner:SU.owner.trim().toLowerCase(), branches:brs.length?brs:['본관']}).then(r=>{ SU.busy=false;
      if(r&&r.ok){ S.need=false; S.view='done'; paint(); return; }
      const w=(r&&r.why)||'확인하지 못함'; if(w==='이미 설정됨'){ S.need=false; S.view=''; S.err=SUERR[w]; paint(); return; }
      SU.err=SUERR[w]?w:'설정을 저장하지 못했습니다('+w+'). 다시 시도해 주세요.'; paint(); const a=gEl.querySelector('[role="alert"]'); if(a) a.scrollIntoView({block:'nearest'}); },
      ()=>{ SU.busy=false; SU.err='연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.'; paint(); });
    return; }
  setTimeout(()=>{ SU.busy=false; const why=setupRun(); if(why){ SU.err=why; paint(); const a=gEl.querySelector('[role="alert"]'); if(a) a.scrollIntoView({block:'nearest'}); return; } G.setupDone=true; save(); S.view='done'; paint(); }, why0());
});
function why0(){ return SU.code===SETUP_CODE?600:1000; }   // 서버도 코드가 틀리면 1초 늦게 답함
document.addEventListener('keydown',e=>{ if(gEl.hidden) return; if(e.key==='Escape'&&S.dlg!=null){ e.preventDefault(); S.dlg=null; paint(); const f=gEl.querySelector('.g-phbtn'); if(f) f.focus(); return; }
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&S.dlg==null&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&gEl.querySelector('.g-bpgw')){ const t=e.target; if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]')) return; e.preventDefault(); bGo(e.key==='ArrowLeft'?-1:1); } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S.prof){ e.preventDefault(); S.prof=false; paint(); const b=gEl.querySelector('[data-part="프로필 단추"]'); if(b) b.focus(); } });
// 외관 사진 넘김: 관 줄에 마우스·초점이면 그 관, 아니면 5초마다 다음 관(움직임 줄이기 설정이면 자동 넘김 없음)
/* 왼쪽 사진(대표 261213): '지금 가리키는 관'(S.pb — 처음 = 마지막으로 쓴 관, 관 카드에 마우스 · 포커스 = 그 관)의 사진만 돎. 점 = 그 관 장 수, 글 = '2관 · 1/3' */
function phTarget(){ const r=BRS.filter(b=>b[0]>=0); if(S.pb!=null&&r.some(b=>b[0]===S.pb)) return S.pb; const l=lastOne(); return ((r.find(b=>b[0]===l)||r[0])||[0])[0]; }
function phBoss(){ let r=''; try{ r=window.hadaRole?hadaRole.role():(localStorage.getItem('hada-v3-role')||'').trim(); }catch(e){} return !r||r==='원장'||r==='실장'; }   // 사진 변경 = 원장 · 실장만(입구엔 role.js가 없을 수 있어 같은 저장을 직접 읽음 — 없으면 원장)
function heroB(){ const v=phTarget(), b=BRS.find(x=>x[0]===v)||[v,''], a=PH[v]||[], i=Math.min(S.pi||0,Math.max(a.length-1,0)); S.pb=v; S.pi=i;
  return GP.bhero({phs:a.map((d,j)=>[j,phUrl(d)]),cur:i,btn:phBoss()?GP.phbtn(b[1],a.length>0):'',hi:esc(G.name||'사용자')+'님, 어서 오세요',aca:'하다학원',stats:(()=>{ const k=brStatTot(), l=[[BRS.filter(x=>x[0]>=0).length,'관']]; if(k.s!=null) l.push([k.s,'재원생']); if(k.t!=null) l.push([k.t,'강사']); return l; })(),capt:esc(b[1])+(a.length>1?' · '+(i+1)+'/'+a.length:'')}); }
/* 관 목록(대표 261213): 한 쪽 5개(첫 쪽 맨 위 = 마지막으로 쓴 관) · 6개부터 쪽 점 + ‹ › + ←/→ · 16개부터 점 위에 이름 찾기 · '전체 관' 줄은 넘기는 쪽 밖, 점 아래 고정 */
const BPN=5;
/* '전체 관 보기' 누름 = 이 한 함수(대표 261213). 지금은 준비 중 화면 — 전체 관 페이지가 합쳐지면 enterBr(-1)(또는 그 페이지 주소)로 바꿈 */
function pickAll(){ if(ALL_READY) return enterBr(-1); S.view='allsoon'; paint(); const f=gEl.querySelector('[data-g="allback"]'); if(f) f.focus(); }
function lastOne(){ const l=G.lastBr; return l==null||l<0?((G.lastOne!=null&&G.lastOne>=0)?G.lastOne:0):l; }   // 마지막으로 쓴 관(전체 관 제외)
function bCalc(){ const last=lastOne(), all=BRS.filter(b=>b[0]>=0).sort((a,b)=>(b[0]===last)-(a[0]===last)), tot=BRS.find(b=>b[0]<0), many=all.length>=16, q=many?(S.bq||'').trim():'', L=q?all.filter(b=>b[1].indexOf(q)>=0):all, n=Math.max(1,Math.ceil(L.length/BPN)), cur=Math.min(Math.max(S.bpg||0,0),n-1); S.bpg=cur;
  const row=([v,name,meta,bg,ink])=>GP.aca({v,name,bg,ink,on:v===last,meta:[esc(meta),(()=>{ const k=brStat(v); return k.s!=null?'재원 '+k.s+'명':''; })(),(()=>{ const k=brStat(v); return k.t!=null?'강사 '+k.t+'명':''; })(),seenTxt((G.seenBr||{})[v])].filter(Boolean).join(' · ')});   // 설명이 있을 때만 ' · '
  return { rows:L.slice(cur*BPN,cur*BPN+BPN).map(row).join('')+(L.length?'':GP.bnone('이름에 “'+esc(q)+'”가 든 관이 없습니다.')), paged:all.length>BPN, many, n, cur, tot:tot?GP.allbr('모든 관 합계'):'' }; }
function bList(){ const c=bCalc(); return GP.blist(c.rows,(c.paged?(c.many?GP.bfind(S.bq||''):'')+GP.pager(c.n,c.cur):'')+c.tot); }
function bRefresh(focusG){ const c=bCalc(), r=gEl.querySelector('.g-brows'), w=gEl.querySelector('.g-bpgw'); if(r) r.innerHTML=c.rows; if(w) w.outerHTML=GP.pager(c.n,c.cur); if(focusG){ const f=gEl.querySelector('[data-g="'+focusG+'"]'); if(f&&!f.disabled) f.focus(); else { const r1=gEl.querySelector('.g-brows .g-aca'); if(r1) r1.focus(); } } }
function bGo(d,focusG){ const c=bCalc(), k=Math.min(Math.max(c.cur+d,0),c.n-1); if(k===c.cur) return; S.bpg=k; bRefresh(focusG); }
window.addEventListener('storage',e=>{ if(e.key!=='hada-v3-br-stat'||SRV) return; try{ if(!gEl||!gEl.querySelector('.g-brows')) return; const h=gEl.querySelector('.g-hero'); if(h) h.outerHTML=heroB(); bRefresh(); }catch(x){} });   /* 뒤에서 도는 화면이 관별 숫자를 적으면 입구 숫자도 따라 그림(체험 · 로컬) */
function setPh(v){ if(v==null||v<0||S.pb===v) return; S.pb=v; S.pi=0; const h=gEl.querySelector('.g-hero'); if(h) h.outerHTML=heroB(); }
function setPi(i){ const a=PH[phTarget()]||[]; if(a.length<2) return; S.pi=(i+a.length)%a.length; gEl.querySelectorAll('.g-hero .g-ph,.g-hero .g-dots i').forEach(e=>e.classList.toggle('on',+e.dataset.ph===S.pi)); const c=gEl.querySelector('.g-capt'), b=BRS.find(x=>x[0]===S.pb); if(c&&b) c.textContent=b[1]+' · '+(S.pi+1)+'/'+a.length; }
// 외관 사진 업로드: 지금 보이는 관(사진이 없으면 마지막 관)에 올림. 긴 변 1600px JPEG로 줄여 저장, 알림에서 되돌리기
let tEl=null, phPause=0;   // 올린 뒤 12초는 그 관 사진에 머묾
function toast(msg,undo){ if(!tEl){ tEl=document.createElement('div'); tEl.className='g-toast'; tEl.setAttribute('role','status'); document.body.appendChild(tEl); }
  tEl.innerHTML=GP.toast(msg,undo); tEl.classList.add('on'); clearTimeout(tEl._t); tEl._t=setTimeout(()=>tEl.classList.remove('on'),undo?5000:3000);
  const b=tEl.querySelector('button'); if(b) b.onclick=()=>{ tEl.classList.remove('on'); undo(); }; }
function setOwn(v,arr){ arr=PHA(arr); G.phOwn=G.phOwn||{}; if(arr.length) G.phOwn[v]=arr; else delete G.phOwn[v]; if(arr.length) PH[v]=arr; else if(PH0[v]) PH[v]=PH0[v]; else delete PH[v];
  const bn=BRS.find(x=>x[0]===v); if(bn&&!bpSave(bn[1],arr)) return false;
  try{ localStorage.setItem(KEY,JSON.stringify(G)); return true; }catch(e){ return false; } }
// 줄이기는 공용 부품 FP.imgShrink(긴 변 1600px · JPEG 0.85, 그림이 아니거나 못 읽으면 FP가 알림) — 자체 캔버스 줄이기 없음
function phFile(file){ if(!file) return; const v=S.phFor, add=S.phAdd; S.phAdd=false;   // add = 사진 변경 창에서 한 장 더(최대 3) · 아니면 1번 장을 바꿈(앱 관 메뉴 '외관 사진' 줄)
  FP.imgShrink(file,{ max:1600, q:0.85 },(d)=>{ const prev=(PH[v]||[]).slice(), b=BRS.find(x=>x[0]===v), name=b?b[1]:'', nx=add?prev.concat([d]).slice(0,3):[d].concat(prev.slice(1));
    if(!setOwn(v,nx)){ setOwn(v,prev); toast('사진이 너무 커서 저장하지 못했습니다. 더 작은 사진으로 해 주세요.'); return; }
    S.pb=v; S.pi=nx.indexOf(d); phPause=Date.now()+12000; paint(); toast(name+' 외관 사진을 '+(add?'추가':'변경')+'했습니다.',()=>{ setOwn(v,prev); S.pi=0; paint(); toast(name+' 외관 사진을 되돌렸습니다.'); }); }); }
/* 사진 변경 창(원장 · 실장): 관 하나 최대 3장 — 넣기 · 순서(←/→) · 빼기. 바꾸면 바로 저장(데이터 길 bpSave) */
function phDlg(){ const v=S.dlg; if(v==null) return ''; const b=BRS.find(x=>x[0]===v)||[v,'']; return GP.phdlg(b[1],(PH[v]||[]).map(phUrl)); }
function phMove(i,dir){ const v=S.dlg, a=(PH[v]||[]).slice(), j=i+dir; if(j<0||j>=a.length) return; [a[i],a[j]]=[a[j],a[i]]; setOwn(v,a); S.pi=0; paint(); const f=gEl.querySelector('[data-g="phmv"][data-i="'+j+'"][data-d="'+dir+'"]'); if(f&&!f.disabled) f.focus(); }
function phDel(i){ const v=S.dlg, prev=(PH[v]||[]).slice(), a=prev.filter((_,k)=>k!==i), b=BRS.find(x=>x[0]===v); setOwn(v,a); S.pi=0; paint(); toast((b?b[1]:'')+' 사진 한 장을 뺐습니다.',()=>{ setOwn(v,prev); paint(); }); }
// 앱 안 관 바꾸기 메뉴: '<관> 설정' 줄 아래에 '<관> 외관 사진' 줄을 붙임(전체 관일 때는 없음). 누르면 파일 고르기 → 같은 저장
const PHI=GP.cam(18,1.8);
${PICK_JS}
const phPick=()=>FP.filePick({ accept:'image/*' },(P)=>{ if(S.phFor==null||!BRS.some(x=>x[0]===S.phFor&&x[0]>=0)) return; if(!P[0]){ toast('사진 파일만 올릴 수 있습니다.'); return; } phFile(P[0]); });   /* 공용 파일 고르기 부품(직접 만든 input 없앰) */
function hookFrame(f){ let d=null; try{ d=f.contentDocument; }catch(e){} if(!d||!d.body||d.body.__phHook) return; d.body.__phHook=1;
  // 틀 관 메뉴 줄(data-part "관 메뉴 줄", Full 표지 br-row) 바로 아래에 같은 꼴 줄 — 줄 모양은 틀 원본을 복제, 속은 PROF.brRow(틀 원본 줄 속에서 글만 바꾼 것)
  const add=()=>{ d.querySelectorAll('[data-part="관 메뉴 줄"]').forEach(b=>{
    let n=b.nextElementSibling; if(!(n&&n.dataset&&n.dataset.ph)) n=null;
    const br=BRS.find(x=>x[0]===G.br), v=br?br[0]:-1;   // 지금 관 = 입구에서 고른 관(전체 관이면 없음)
    if(!br||v<0){ if(n) n.remove(); return; }
    const V={icon:PHI,name:esc(br[1])}, html=${PROF.brRow};
    if(!n){ n=b.cloneNode(false); n.removeAttribute('data-part'); n.dataset.ph='1'; n.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); const nb=BRS.find(x=>x[1]===n.dataset.br); if(!nb) return; S.phFor=nb[0]; const tg=d.querySelector('[aria-haspopup="menu"][aria-expanded="true"]'); if(tg) tg.click(); phPick(); }); b.after(n); }
    n.dataset.br=br[1]; if(n.innerHTML!==html) n.innerHTML=html; }); };
  new MutationObserver(add).observe(d.body,{childList:true,subtree:true}); add(); }
IDS.forEach(x=>{ const f=fr(x); f.addEventListener('load',()=>hookFrame(f)); hookFrame(f); });
let phHold=false;
const phOver=e=>{ const t=e.target.closest&&e.target.closest('.g-aca[data-g="br"]'); if(!t) return; phHold=true; setPh(+t.dataset.v); };
const phOut=e=>{ const t=e.target.closest&&e.target.closest('.g-aca[data-g="br"]'); if(t && !(e.relatedTarget&&t.contains(e.relatedTarget))) phHold=false; };
gEl.addEventListener('mouseover',phOver); gEl.addEventListener('focusin',phOver); gEl.addEventListener('mouseout',phOut); gEl.addEventListener('focusout',phOut);
setInterval(()=>{ if(phHold||S.dlg!=null||Date.now()<phPause||gEl.querySelector('.g-phbtn:hover,.g-phbtn:focus')||gEl.hidden||!gEl.querySelector('.g-ph')||matchMedia('(prefers-reduced-motion: reduce)').matches) return; setPi((S.pi||0)+1); },5000);   // 가리키는 관의 사진만 돎
show(cur); if(SRV) srvBoot(); else paint();
})();
</script>`;
const page = `<!doctype html><html lang="ko"><head><meta charset="utf-8">${LS_CACHE}${DATA_RESET}${DEMO_SEED}<title>하다 학원관리 v3 · 프로토타입</title>${helm}${css}</head><body><div id="out">${frames}</div><script>${fs.readFileSync(path.join(__dirname, "server.js"), "utf8")}</script><script>${fs.readFileSync(path.join(__dirname, "mode.js"), "utf8")}</script><script>${fs.readFileSync(path.join(__dirname, "role.js"), "utf8")}</script>${gate}${MOTION}</body></html>`;
fs.writeFileSync(OUT, page); console.log("ok", page.length, SCREENS.map(([id]) => id).join(","));
// 모바일 1차(과제 261208-v3모바일1차): 좁은 폭(679 이하)에서만 하단 탭 층을 덧붙임 — 데스크톱 화면은 그대로(tools/mobile.cjs · mobile.js · mobile.css)
require("./mobile.cjs")(OUT, MENU21);
// 공용 편집기(tools/editor, 261209 대표 "공용 편집기도 제작하자" — 배치는 나중): 부품 + 보기 페이지를 docs/editor/로
// 서버 연결 확인 페이지(읽기 전용 · 개발 서버 · 261212 대표 "서버 연결 시작해"): 로그인 · me · 보기 목록 · 실시간 알림을 눈으로 확인. 입구 server.js를 그대로 넣고 기억 없이 켬
fs.writeFileSync(DOCS + "server-check.html", fs.readFileSync(path.join(__dirname, "server-check.html"), "utf8").replace("/*@@SERVER_JS@@*/", () => fs.readFileSync(path.join(__dirname, "server.js"), "utf8")));
{ const r = cp.spawnSync("node", [path.join(__dirname, "ignored-out.cjs"), "--no-viewer"], { encoding: "utf8" }); if (r.status !== 0) throw new Error("ignored-out 실패: " + (r.stderr || r.stdout)); }   /* docs/range · docs/editor(추적 안 함) — 원본 한 곳 tools/ignored-out.cjs */
