// node tools/build-app.cjs
//  -> docs/index.html = 공용 로그인·관 선택(C-S01·C-S02) + 화면 틀 자리
//  -> docs/app/<id>.html = 화면 하나(디자인 .dc.html 그대로 실행, 상태는 브라우저 저장)
// 메뉴를 누르면 그 메뉴를 가진 화면으로 넘어가고, 틀 상태(사이드바·채팅 등)는 함께 넘긴다.
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
// 예시 데이터 시절에 브라우저에 저장된 표 · 화면 상태를 한 번 비움(261208 대표 "시제품 예시 데이터도 다 지워") — 로그인 · 서버 모드 스위치는 남김
const DATA_RESET = "<script>(function(){try{var M='hada-v3-data',V='empty-261208';if(localStorage.getItem(M)===V)return;Object.keys(localStorage).forEach(function(k){if(k.indexOf('hada-v3')===0&&k!=='hada-v3-auth'&&k!=='hada-v3-srv'&&k!=='hada-v3-keep')localStorage.removeItem(k)});Object.keys(sessionStorage).forEach(function(k){if(k.indexOf('hada-v3')===0)sessionStorage.removeItem(k)});localStorage.setItem(M,V)}catch(e){}})()</script>";
// 체험 데이터(261210 대표): 공개 웹 + 서버 연결 끔(?srv=0)일 때만 입구가 예시 학원 데이터를 채움 — 로컬 기본 · 서버 모드는 빈 데이터 그대로(tools/demo-seed.js, 로컬 시험 ?demo=1)
const DEMO_SEED = "<script>" + require("./menus/seed.cjs").script() + "</script>";   // 틀 tools/demo-seed.js + 메뉴별 조각 tools/menus/<메뉴>/seed*.js (tools/menus/seed.cjs · 검사 tools/seed-check.cjs)
const P = path.join(__dirname, "../project/"), DOCS = path.join(__dirname, "../docs/"), OUT = DOCS + "index.html";
// 복사본이 원본과 다르면 빌드하지 않음: 틀(Full → 표준 화면) · 표(학생 표 → 표 화면). 고치려면 원본에서 고치고 그 도구를 돌림
for (const t of ["frame-sync", "table-sync", "dash-sync"]) { const r = cp.spawnSync("node", [path.join(__dirname, t + ".cjs"), "--check"], { encoding: "utf8" });
  if (r.status !== 0) { console.error((r.stdout || r.stderr).trim() + "\n→ 복사본 안 구역을 수정했다면 원본에서 수정하고 node tools/" + t + ".cjs"); process.exit(1); } }
// --gen: 복사 화면 먼저 다시 만듦(261208 대표 "학생 메뉴를 완전히 잡고 다른 표메뉴들은 바로 복사" — 표준 페이지를 다 잡은 뒤 넓힐 때 켬, 그 전엔 다른 화면을 건드리지 않음) — 학생 표 · 출결 틀을 고치면 빌드 한 번에 모든 화면이 따라감
if (process.argv.includes("--gen")) for (const g of ["gen-db", "gen-base", "gen-enroll", "gen-class", "gen-dash", "gen-settings", "menus/man/gen-manual"]) {
  const r = cp.spawnSync("node", [path.join(__dirname, g + ".cjs")], { encoding: "utf8" });
  if (r.status !== 0) { console.error(g + " 실패:\n" + (r.stderr || r.stdout)); process.exit(1); }
}
// 앱에 들어간 화면: [id, 디자인 파일, 이 화면이 맡는 메뉴 [rs,ss] 목록]
const SCREENS = [
  // 메뉴 3판(대표 261209, 원본 과제\261209-메뉴DB대조\결과\sidebar-v3.html · tools/parts/p21-menu.json): 0 운영 · 1 기준정보(다른 메뉴 칸의 링크 모음 — 아래 BASE_LINK) · 2 학생 · 3 수업 · 4 학습 · 5 재무 · 6 직원 · 7 설정 · 8 매뉴얼
  ["stu", "Screens.dc.html", [[3,0], [3,1], [3,2], [3,3], [3,4]]],   // 학생 > 학생 (C-S04 표) — 첫 화면(index.html 틀 원본)이라 맨 앞 자리가 필요해 중앙에 둠(메뉴 폴더 틀에 first 지원이 생기면 tools/menus/students로)
  ["enr", "Enroll.dc.html", []],   // 학생 > 수강관리 (학생 표 엔진, 한 줄 = 수강 한 건, tools/gen-enroll.cjs)
  ["dash", "Dash.dc.html", [[1,1], [9,4]]],   // 운영 > 홈 · 재무 > 손익 (대시보드, tools/gen-dash.cjs)
  ["cls", "Classes.dc.html", []],   // 수업 > 클래스 (학생 표 엔진, 한 줄 = 클래스 하나, tools/gen-class.cjs)
  ["stats", "Stats.dc.html", []],
  ["frame", "Full.dc.html", []],   // 기본 틀 표준 페이지(C-S03) — 메뉴 없음, 틀 원본(tools/frame-sync.cjs) 확인용   // 학생 > 학생 > 학생 현황 탭 (C-S09 공용 차트) — 메뉴는 stu가 맡고 탭 5만 이 화면
  ["sched", "Sched.dc.html", []],   // 옛 일정 캘린더(C-S05) — 메뉴는 cal로 옮김, 비교용으로만 남김
  ["att", "Attendance.dc.html", []],   // 옛 출결 카드 화면(261209부터 메뉴에서 뺌 — 출결 = attck) (C-S06 카드, C-P18)
  ["base", "Base.dc.html", []],   // (학생 > 학교는 slstd로 261210) 학습 > 과목 · 직원 > 휴가 종류 — 지금은 옛 '기준 정보' 화면 하나(구분 탭)가 셋을 맡음(나눌 때 화면별로)
  ["bitem", "BillItems.dc.html", []],   // 재무 > 청구 항목 (학생 표 엔진, tools/gen-base.cjs)
];
SCREENS.splice(0, SCREENS.length, ...require("./menus/load.cjs").screens(SCREENS));   // 메뉴 폴더(tools/menus/<메뉴>/index.cjs)의 화면을 합침 — 합치기만
// DB 표 화면들(학생 표 엔진, tools/gen-db.cjs · db-specs.cjs) — 메뉴 순서대로 뒤에 붙임
const NAV = {}; require("./db-specs.cjs").forEach((sp) => { if (sp.nav) NAV[sp.m.join(",")] = sp.nav; });   // 할 일 배지(R14): 메뉴 자리 → { tab } | { miss }
require("./db-specs.cjs").forEach((sp) => { if (sp.std === true) return; const taken = SCREENS.some((x) => x[2].some((m) => m[0] === sp.m[0] && m[1] === sp.m[1])); SCREENS.push([sp.id, sp.file, taken ? [] : [sp.m]]); });   // 표준 페이지가 먼저 맡은 메뉴(예: 재무 › 수강료 = feestd)는 옛 DB 화면에 안 줌
// 강사로 보기(대표 261208): 매뉴얼 '관리자'(원장만 봄) 갈래는 강사에게 숨김
const MENU21 = require("./parts/p21-menu.json").menu, MAN_I = -1, ADM_I = -1;   // 메뉴 4판: 매뉴얼 묶음 없음 — 강사에게 관리자 갈래 숨김은 매뉴얼 화면(gen-manual-vals.js)이 함
// 페이지 주소(#/큰 메뉴/메뉴): 기본 메뉴 이름표를 학생 표 원본의 menu 배열에서 읽음(대표 261208 "주소 붙여줘")
const MENU = MENU21.map(([g, its]) => [g, its.map((x) => x[0])]);   // 메뉴 이름표 = p21-menu.json(칸의 3번째 값 { hide, ord }은 이름표에 영향 없음 — 번호 그대로)
const STORES = require("./menus/load.cjs").stores();   /* 화면 선언 store 별칭(저장 열쇠를 다른 화면과 같게) */
const OWNER = {}; SCREENS.forEach(([id, , ms]) => ms.forEach(([a, b]) => { OWNER[a + "," + b] = id; }));
// 기준정보 칸 = 다른 메뉴에 사는 칸의 링크(대표 261209 "역으로 가자"): 같은 이름 칸(자기 자리)을 맡은 화면이 그대로 보여 줌(서브 메뉴는 기준정보에 머묾)
{ const broken = require("./base-links.cjs").apply(MENU21, OWNER); if (broken.length) { console.error("기준정보 링크가 끊김(원래 자리 화면 없음): " + broken.join(" · ")); process.exit(1); } }   // 기본틀 소유(tools/base-links.cjs)
// 잠깐 상태(팝오버·끌기·선택)는 저장하지 않음
const TRANS = ["cf", "bto", "pop", "prof", "bell", "pres", "open", "search", "searchOn", "fsq", "fsi", "tsOn", "tsq", "prOpen", "prShow", "menu", "hm", "mm", "fm", "colDrag", "colRs", "colDx", "colSettle", "colB", "eDrag", "eDy", "eSettle", "eB", "dg", "dgA", "dgO", "ex", "undo", "adding", "plus", "selMsg", "showRes", "anc", "nwId", "replyTo", "rpick", "csOn", "csq", "csi", "vw", "none", "sel", "key", "cfg", "ask", "stack", "mode", "f_open", "f_adding", "nwu", "nt", "svK", "atT", "mkPop", "mkAsk", "flashNid", "mv", "cbFl", "am", "bk", "flashSet", "popAt", "tHide", "tmOpen", "tocAt", "mdT", "cpop", "drag", "over", "pdrag", "pover", "psel", "psnap", "rkSnap", "hday", "vTk", "mvMenu", "mvOpen", "mvDlg", "mvFx", "mvTr", "mvSend", "mvAsk", "mkSel", "mkNew", "mkPick", "mkT", "enrGo", "enrV", "nd", "em", "ie", "ed", "srvInv", "srvInvE", "srvStaff", "srvRows", "srvTr", "srvTrE", "srvE", "chm"];   // srvInv* · srvStaff = 서버에서 읽은 초대 · 직원 목록, srvRows · srvE = 서버에서 읽은 학생 · 직원 표 줄(tools/srv-rows.js) — 브라우저에 남기지 않음(로그인이 바뀌어도 새로 읽음)
// 주소 바로가기(대표 261202 "링크마다 메인이 아니라 해당 지점으로 바로"): 메뉴 아래 '어디'를 주소 #/큰 메뉴/메뉴?키=값 으로.
// 탭(stab·tab·dtab·sTab·mTab) · 기간(per·view·a·dayOff·months) · 열린 줄·보조창(row·aside·none·stack·lesson·clsSel·drill·sel). 화면 첫 값과 다른 것만 주소에 씀
const LOC = ["stab", "tab", "dtab", "sTab", "mTab", "per", "pm", "view", "a", "dayOff", "months", "row", "aside", "none", "stack", "lesson", "clsSel", "drill", "sel", "pg"];   // sel은 배열일 때만(출결 [수업, 학생]) — 표 엔진의 sel(체크 고름)은 주소에 안 씀
// 화면을 넘어갈 때 함께 넘기는 틀 상태
const SYNC =["wide", "side", "chat", "chatAuto", "ctab", "openId", "added", "draft", "cs", "rres", "rexp", "resolved"];
fs.mkdirSync(DOCS + "app", { recursive: true });
// 움직임 층(팝오버·서랍·목록·눌림·화면 바꿈 등) — 원본 tools/motion.js, 화면마다·입구에 같이 넣음
const MOTION = "<script>" + fs.readFileSync(path.join(__dirname, "role.js"), "utf8") + "</script><script>" + fs.readFileSync(path.join(__dirname, "branch.js"), "utf8") + "</script><script>" + fs.readFileSync(path.join(__dirname, "page-route.js"), "utf8") + "</script><script>" + fs.readFileSync(path.join(__dirname, "motion.js"), "utf8") + "</script>";   // 역할 한 곳(tools/role.js)도 같은 길로 화면마다 · 입구에
let helm = "";
// 출결 화면 덧붙임(261208 예시 맞춤): 수업 = 공용 시간표 저장, 명단 = 학생 표 예시 등록 + 등록 저장 — tools/att-enr.js + tt-store.js를 frameInit 앞에 넣은 사본으로 그림
const INJ = {
  att: () => require("./att-inj.cjs")(P),   // 공용 글(tools/att-inj.cjs) — 수업 > 수업 표(gen-db inj)도 같이 씀
  // 공용 기록 저장(tools/rec-store.js, 261208 대표 "학생 기록 · 상담 · 일정 잇기") — 학생 보조창 기록 탭과 일정이 같이 씀(학생 > 상담 표는 gen-db x로 같은 글을 받음)
  // + 학생 표 서버 모드(입구 ?srv=1 로그인): 줄을 서버 '학생목록'에서 읽고 고치기 · 추가를 서버로 — 꺼져 있으면 원래 함수 그대로(tools/srv-rows.js · srv-stu.js)
  stu: () => ["rec-store.js", "srv-rows.js", "srv-stu.js"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n") + "\n  recStuOn() { return true; }",
  sched: () => fs.readFileSync(path.join(__dirname, "rec-store.js"), "utf8"),
};
INJ.basestu = INJ.stu;   // 기준정보 › 학생은 학생 화면과 같은 덧붙임(tools/std/mkbasestu.cjs)
for (const [id, file] of SCREENS) {
  const tmp = path.join(os.tmpdir(), "app-" + id + ".html");
  let src = P + file, injF = null;
  // 출결 첫 체크: 시제품은 비어 있음(marks: {}) — 수업 표(tools/lesson-vals.js)도 같은 빈 값
  if (INJ[id]) { let s = fs.readFileSync(src, "utf8"); if (id === "att") { const a = "marks: {}"; if (!s.includes(a)) { console.error("att: 첫 체크 칸(marks: {})을 못 찾음"); process.exit(1); } } const at = s.indexOf("  frameInit(rs, ss) {"); if (at < 0) { console.error(id + ": frameInit 없음"); process.exit(1); }
    injF = P + "_app-" + file; fs.writeFileSync(injF, s.slice(0, at) + INJ[id]() + "\n" + s.slice(at)); src = injF; }
  const r = cp.spawnSync("node", [path.join(__dirname, "live.cjs"), src, tmp], { encoding: "utf8" });
  if (injF) fs.unlinkSync(injF);
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  let html = fs.readFileSync(tmp, "utf8");
  if (!helm) helm = html.slice(html.indexOf("</title>") + 8, html.indexOf("</head>"));
  const css = `<style id="app-css">
html,body{height:100%;overflow:hidden}
#out>div:first-child{height:100vh!important;max-width:none!important}
div:has(> label > select[aria-label="채팅 상태 보기"]){display:none!important}
body[data-built="0"] [aria-label="화면 머리(제목·탭·도구)"]>div:nth-child(2),body[data-built="0"] [aria-label="화면 머리(제목·탭·도구)"]>div:first-child>span:last-child,body[data-built="2"] [aria-label="화면 머리(제목·탭·도구)"]{visibility:hidden}
body[data-built="0"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]>*,body[data-built="2"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]>*{display:none!important}
body[data-built="0"] #out>div:first-child>div[style*="grid-column:2;grid-row:3"]::before{content:"준비 중입니다";margin:48px auto;color:#6B6962;font-size:14px}
/* 차트(640×168 그림)가 카드를 채우고 글자는 폭과 상관없이 11px: 그림만 늘리고 글자·점은 되돌려 줄임(대표 261208 화면검사 5번) */
svg.cfit{overflow:visible}
svg.cfit text,svg.cfit circle{transform-box:fill-box;transform-origin:center;transform:scale(var(--ix,1),var(--iy,1))}
svg.cfit text[text-anchor="end"]{transform-origin:right center}
svg.cfit text:not([text-anchor]),svg.cfit text[text-anchor="start"]{transform-origin:left center}
svg.cfit line,svg.cfit path,svg.cfit rect,svg.cfit polyline,svg.cfit circle{vector-effect:non-scaling-stroke}
/* 도넛 범례: 카드가 좁으면 범례를 도넛 아래로(글자가 세로로 쪼개지지 않게, 3번) */
main div[style*="gap:20px;padding:6px 0"]{flex-wrap:wrap;justify-content:center;row-gap:12px}
main div[style*="gap:20px;padding:6px 0"]>div{flex:1 1 150px!important}
main div[style*="gap:20px;padding:6px 0"] span{white-space:nowrap}
` + (id === "stats" ? `main section>div:first-child{flex-wrap:wrap;row-gap:8px}
main section>div:first-child>div:first-child{flex:1 1 140px!important}
main section>div:first-child>div:first-child>div:first-child{white-space:nowrap}
main div[style*="font-size:48px"],main div[style*="font-size:32px"]{white-space:nowrap}
` : "") + `</style>`;
  const child = `<script>
(function(){
const ID=${JSON.stringify(id)}, SKEY='hada-v3-screen-'+${JSON.stringify(STORES[id] || id)}, VER=5, OWNER=${JSON.stringify(OWNER)};
const TRANS=${JSON.stringify(TRANS)}, SYNC=${JSON.stringify(SYNC)};
const send=(m)=>{ try{ parent.postMessage(Object.assign({hada:1,from:ID},m),'*'); }catch(e){} };
/* 주소 바로가기: 화면 첫 값(BASE)을 저장값을 덮기 전에 잡아 둠 — 주소에 없는 키는 이 값, 있는 키는 주소 값 */
const LOC=${JSON.stringify(LOC)}, BASE=JSON.parse(JSON.stringify((()=>{ const o={}; LOC.forEach(k=>{ if(comp.state[k]!==undefined) o[k]=comp.state[k]; }); return o; })()));
const encV=v=>v===true?'true':v===false?'false':v===null?'null':typeof v==='number'?String(v):typeof v==='string'?v:JSON.stringify(v);
const decV=s=>{ if(s==='true') return true; if(s==='false') return false; if(s==='null') return null; if(/^-?\\d+(\\.\\d+)?$/.test(s)) return Number(s); if(/^[\\[{]/.test(s)) return JSON.parse(s); return s; };
/* 고유 아이디(대표 261208 "줄 번호 말고 고유 아이디로"): 순서 번호 대신 그 데이터의 열쇠를 주소에 — 데이터 순서가 바뀌거나 줄이 늘어도 같은 줄이 열림.
   표 줄 row → id=열쇠(rowKey: 새 줄은 nid, 처음부터 있던 줄은 처음 이름) · 출결 고른 학생 sel → lk=수업(클래스 이름 + 시간, 그날 하나) & sk=학생 이름 · 출결 고른 수업 clsSel → ck=수업 */
const IDK=['id','lk','sk','ck','sc'], LKEY=l=>l&&l.name?l.name+' '+l.t:'';
const attLs=(st)=>{ try{ return typeof comp.attDay==='function'?(comp.attDay(st)||[]):null; }catch(e){ return null; } };
const toIds=(st, ks)=>{ const out=[]; let L; const ls=()=>L!==undefined?L:(L=attLs(st));
  ks.forEach(k=>{
    if(k==='row'&&typeof st.row==='number'&&typeof comp.stuData==='function'&&typeof comp.rowKey==='function'){ const r=comp.stuData()[st.row], key=r&&comp.rowKey(r); if(key){ out.push('id='+encodeURIComponent(key)); return; } }
    if(k==='sel'&&Array.isArray(st.sel)&&ls()){ const l=ls()[st.sel[0]], w=l&&l.who&&l.who[st.sel[1]]; if(l&&w&&LKEY(l)){ out.push('lk='+encodeURIComponent(LKEY(l)),'sk='+encodeURIComponent(w[0])); return; } }
    if(k==='clsSel'&&typeof st.clsSel==='number'&&ls()){ const l=ls()[st.clsSel]; if(LKEY(l)){ out.push('ck='+encodeURIComponent(LKEY(l))); return; } }
    out.push(k+'='+encodeURIComponent(encV(st[k]))); });
  return out; };
/* 주소의 열쇠를 지금 데이터의 자리로: 없는 열쇠면 null(→ 첫 화면) */
const fromIds=(ids, o)=>{ if(ids.sc!=null){ if(typeof comp.keyOf!=='function') return null; o.scOn=Object.assign({}, comp.state.scOn||{}, {[comp.keyOf()]:[ids.sc]}); }   /* sc = 상태 칩(고르기) 값 하나만 켜서 열기 */ if(ids.id!=null){ if(typeof comp.stuData!=='function'||typeof comp.rowKey!=='function') return null; const i=comp.stuData().findIndex(r=>comp.rowKey(r)===ids.id); if(i<0) return null; o.row=i; }
  if(ids.lk!=null||ids.sk!=null||ids.ck!=null){ const L=attLs(Object.assign({}, comp.state, {dayOff:'dayOff' in o?o.dayOff:(BASE.dayOff||0)})); if(!L) return null;
    if(ids.ck!=null){ const i=L.findIndex(l=>LKEY(l)===ids.ck); if(i<0) return null; o.clsSel=i; }
    if(ids.lk!=null||ids.sk!=null){ if(ids.lk==null||ids.sk==null) return null; const li=L.findIndex(l=>LKEY(l)===ids.lk), si=li<0?-1:(L[li].who||[]).findIndex(w=>w[0]===ids.sk); if(si<0) return null; o.sel=[li,si]; } }
  return o; };
const locOf=()=>{ const st=comp.state; return toIds(st, LOC.filter(k=>st[k]!==undefined&&(k!=='sel'||Array.isArray(st[k]))&&JSON.stringify(st[k])!==JSON.stringify(BASE[k]))).join('&'); };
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
    o[k]=v; } return fromIds(ids, o); }catch(e){ return null; } };
/* 적용 전 확인: 없는 줄(표 엔진 데이터 수)·없는 탭(학생 표 탭 줄 수)·그 값으로 그리면 오류 → false */
const locOk=(q, nx)=>{ if(!q) return false; try{
  if(typeof q.row==='number'&&typeof comp.stuData==='function'){ const n=comp.stuData().length; if(q.row>=n) return false; }
  if(typeof q.stab==='number'){ const n=document.querySelectorAll('[data-tabl] [role="tab"]').length; if(n&&q.stab>=n) return false; }
  }catch(e){ return false; }
  const prev=comp.state; try{ comp.state=Object.assign({}, prev, nx); const v=comp.renderVals();
    if(Array.isArray(q.sel)&&Array.isArray(v.listGroups)){ const g=v.listGroups[q.sel[0]]; if(!g||!Array.isArray(g.rows)||q.sel[1]>=g.rows.length) return false; }   /* 출결 [수업, 학생]: 그날 없는 수업·학생 */
    return true; }catch(e){ return false; }finally{ comp.state=prev; } };
try{ if(ID==='stu'&&!localStorage.getItem(SKEY)&&localStorage.getItem('hada-v3-screen')) localStorage.setItem(SKEY, localStorage.getItem('hada-v3-screen')); }catch(e){}
try{ const sv=JSON.parse((localStorage.getItem(SKEY)||'null').replace(/신규학생/g,'신규문의')); if(sv&&sv.v===1&&sv.s){ const M1={"0,0":[0,0],"0,1":[0,1],"0,2":[0,2],"0,3":[0,3],"0,4":[0,4],"1,0":[2,0],"1,1":[2,1],"1,2":[2,2],"1,3":[2,3],"1,4":[2,5],"2,0":[3,2],"2,1":[3,3],"2,2":[3,4],"2,3":[3,0],"2,4":[3,1],"3,0":[4,0],"3,1":[4,1],"3,2":[4,2],"3,3":[4,3],"3,4":[4,4],"4,0":[5,0],"4,1":[5,1],"4,2":[5,3],"5,0":[6,0],"5,1":[6,2],"6,0":[2,6],"6,1":[5,4],"6,2":[7,1],"6,3":[7,2],"6,4":[7,3],"6,5":[7,4],"7,0":[8,0],"7,1":[8,1],"7,2":[8,2],"7,3":[8,3]}[sv.s.rs+','+sv.s.ss]; if(M1){ sv.s.rs=M1[0]; sv.s.ss=M1[1]; } else { delete sv.s.rs; delete sv.s.ss; } delete sv.s.cfgT; sv.v=2; }   /* 메뉴 3판(261209): 옛 메뉴 번호로 저장된 상태를 새 번호로 */
if(sv&&sv.v===2&&sv.s){ const M3={"0,0":[1,1],"0,1":[2,1],"0,2":[2,2],"0,3":[2,3],"0,4":[2,4],"0,5":[2,5],"1,0":[0,0],"1,1":[0,1],"1,2":[0,2],"1,3":[0,3],"1,4":[0,4],"1,5":[0,5],"1,6":[0,6],"1,7":[0,7],"1,8":[0,8],"2,0":[3,2],"2,1":[6,1],"2,2":[3,5],"2,3":[8,2],"2,4":[8,1],"2,5":[8,4],"2,6":[4,0],"3,0":[6,0],"3,1":[6,2],"3,2":[7,0],"3,3":[7,1],"3,4":[7,2],"4,0":[5,1],"4,1":[5,4],"4,2":[7,3],"4,3":[7,5],"4,4":[7,6],"4,5":[4,3],"4,6":[5,0],"5,0":[9,0],"5,1":[9,1],"5,2":[9,2],"5,3":[9,4],"5,4":[9,5],"6,0":[10,0],"6,1":[10,1],"6,2":[10,1],"6,3":[10,2],"7,0":[11,0],"7,1":[11,4],"7,2":[11,1],"7,3":[11,6],"7,4":[11,7],"7,5":[11,5],"8,0":[11,8],"8,1":[11,8],"8,2":[11,8],"8,3":[11,8]}[sv.s.rs+','+sv.s.ss]; if(M3){ sv.s.rs=M3[0]; sv.s.ss=M3[1]; } else { delete sv.s.rs; delete sv.s.ss; } delete sv.s.cfgT; sv.v=3; }   /* 메뉴 4판(261211): 3판 번호로 저장된 상태 → 4판 번호 */
if(sv&&sv.v===3&&sv.s){ const r0=sv.s.rs, s0=sv.s.ss; if(r0===5){ if(s0===0){ delete sv.s.rs; delete sv.s.ss; } else if(s0>0) sv.s.ss=s0-1; } else if((r0===0&&s0>=6)||(r0===9&&s0===5)||(r0===10&&s0===2)){ delete sv.s.rs; delete sv.s.ss; } delete sv.s.cfgT; sv.v=4; }   /* 메뉴 5판(261211): 과목 · 청구 항목 · 휴가 종류 = 옵션(설정)으로 — 라이브러리 번호만 한 칸씩 당김 */
if(sv&&sv.v===4&&sv.s){ const r1=sv.s.rs, s1=sv.s.ss; if(r1===11){ if(s1===8){ sv.s.rs=11; sv.s.ss=0; } else sv.s.rs=12; } delete sv.s.cfgT; sv.v=5; }   /* 메뉴 6판(261211): 메뉴얼 = 상위 메뉴 11(설정 › 메뉴얼 11,8 → 11,0) · 설정 = 12(11,x → 12,x) — 메뉴얼 먼저, 나머지 설정 */
if(sv&&sv.v===VER&&sv.s){ TRANS.forEach(k=>delete sv.s[k]); if(sv.s.lx&&Array.isArray(sv.s.lx.add)) sv.s.lx.add=sv.s.lx.add.filter(x=>String(x.name||'').trim()); Object.assign(comp.state, sv.s); } }catch(e){}
/* 등록 저장은 하나(대표 261208): 학생 > 등록(enr)의 lx = 브라우저 저장 hada-v3-enr — 등록 화면이 쓰고, 학생 표가 읽음 */
const EKEY='hada-v3-enr'; let lastEnr=null; let curSt='', ownLx=null;
try{ if(ID==='enr'){ const t=localStorage.getItem(EKEY); if(t){ const o=JSON.parse(t); if(o&&o.lx){ comp.state.lx=o.lx; lastEnr=t; } } } }catch(e){}
window.hadaGo=(id,rs,ss,sync,open)=>send({go:id, rs, ss, sync:sync||{}, open});
/* 설정 > 휴지통에서 되살리면 그 화면 저장(lx.del)이 바뀜 — 열려 있는 화면도 바로 다시 읽음(대표 261208 휴지통) */
window.addEventListener('storage',e=>{ if(curSt&&e.key==='hada-v3-screen-'+curSt&&e.newValue){ try{ const o=JSON.parse(e.newValue); const lx=o&&o.s&&o.s.lx; if(lx&&JSON.stringify(lx)!==JSON.stringify(comp.state.lx||{})) oSet({lx}); }catch(x){} return; } if(curSt||e.key!==SKEY||!e.newValue) return; try{ const o=JSON.parse(e.newValue); const lx=o&&o.s&&o.s.lx; if(lx&&JSON.stringify(lx)!==JSON.stringify(comp.state.lx||{})) comp.setState({lx}); }catch(x){} });
window.addEventListener('storage',e=>{ if(e.key==='hada-v3-cls'&&ID==='stu'){ comp.setState({enrV:Date.now()}); return; } if(e.key!==EKEY) return; if(ID==='enr'){ try{ lastEnr=e.newValue; const o=JSON.parse(e.newValue||'{}')||{}; comp.setState({lx:o.lx||{}}); }catch(x){} } else if(ID==='stu'||ID==='att'||ID==='fee') comp.setState({enrV:Date.now()}); });   /* 학생 표 · 출결 명단(시간표) · 수강료(등록 금액)도 다시 그림 */
let active=false, lastKey=null, lastAt=null, atT=null, atMsg=null;
/* 뒤로가기 한 단계씩: 한 번 누름에 여러 번 그려져도 120ms 안의 것은 한 칸으로 묶어 틀에 알림 */
const sendAt=()=>{ clearTimeout(atT); atT=null; if(atMsg){ const m=atMsg; atMsg=null; send(m); } };
/* 학생 표의 [학생 현황] 탭(5) = 학생 표 안 공용 차트 현황(대표 261209 "공용 차트로 다시") — 옛 차트 화면 stats로 넘기지 않음. stats 화면 자체는 남김(주소 /학생 현황 = 학생 표 탭 5) */
const CH=(st)=>st.rs+','+st.ss==='3,2' && ID==='stats';
const mark=()=>{ if(ID==="frame"||ID==="tdck"){ document.body.dataset.built=(ID==="frame"&&OWNER[comp.state.rs+','+comp.state.ss]==="frame")?'0':'1'; return; } /* 아직 화면 없는 칸(법정 서류 · 관 정보 · 가정통신문 · 결제 · 근무)은 기본 틀이 맡아 '준비 중' 빈 화면(눈검수 261211 #4) */ /* 기본 틀 · 체크(출결) 표준 페이지: 메뉴와 상관없이 늘 보임(cal은 261209부터 일정 메뉴, attck는 대표 확인 뒤 출결 메뉴로) */ const st=comp.state, ch=CH(st), k=st.rs+','+st.ss+(ch?':c':''), own=ch?'stats':OWNER[st.rs+','+st.ss];
  document.body.dataset.built = own===ID ? '1' : (own ? '2' : '0');
  if(active && own && own!==ID && k!==lastKey){ const sync={}; SYNC.forEach(x=>{ if(x in st) sync[x]=st[x]; }); if(own==='stats'){ try{ const L=[...document.querySelectorAll('[data-tabl] [role="tab"]')].map(t=>t.textContent.trim().split(' ').filter(Boolean).join(' ')); if(L.length===7) sync.stuTL=L; }catch(e){} } send({go:own, rs:st.rs, ss:st.ss, sync}); }
  if(active && own===ID){ const loc=locOf(), at=k+'?'+loc; if(at!==lastAt){ lastAt=at; atMsg={at:k, loc, rs:st.rs, ss:st.ss, stab:st.stab}; clearTimeout(atT); atT=setTimeout(sendAt,120); } }   /* 뒤로가기·주소용: 지금 메뉴와 '어디'를 틀에 알림 */
  lastKey=k; };
if(ID==='stats'){
  const o2=comp.renderVals.bind(comp); comp.renderVals=function(){ const v=o2(), L=comp.state.stuTL; if(L&&Array.isArray(v.stuTabs)) v.stuTabs=v.stuTabs.map((t,i)=>Object.assign({},t,{label:L[i]||t.label})); return v; };
  document.addEventListener('click',e=>{ const b=e.target.closest('[role="tablist"][aria-label="학생 보기"] [role="tab"]'); if(!b) return; const i=[...b.parentNode.querySelectorAll('[role="tab"]')].indexOf(b); if(i<0||i===5) return; e.stopPropagation();
    const st=comp.state, sync={stab:i}; SYNC.forEach(x=>{ if(x in st) sync[x]=st[x]; }); send({go:'stu', rs:3, ss:2, sync}); },true);
}
/* 아직 화면이 없는 칸(built 0): 화면이 붙이는 셋째 경로(탭 이름)를 떼고 '묶음 › 칸'만(대표 261209 범위 8) */
/* 채움 건수(범위 10): 지금 보이는 자기 칸의 머리 건수(headCount의 숫자)를 'hada-v3-count'에 { "rs,ss": n }로 — 기준정보 칸 초록 표시가 읽음 */
const CKEY2='hada-v3-count'; let lastCnt=null;
if(ID!=='frame'&&ID!=='tdck'){ const o3=comp.renderVals.bind(comp); comp.renderVals=function(){ const v=o3(), st=comp.state, k=st.rs+','+st.ss; if(!CH(st)&&!OWNER[k]&&typeof v.crumbA==='string'&&v.crumbA.indexOf(' › ')>0){ const p=v.crumbA.split(' › '); v.crumbA=p[0]; v.crumbB=p[1]; v.cbBg='transparent'; }
  if(active&&OWNER[k]===ID&&v.headCount!=null&&v.headCount!==''){ const n=parseInt(String(v.headCount).replace(/[^0-9]/g,''),10); if(Number.isFinite(n)&&lastCnt!==k+'='+n){ lastCnt=k+'='+n; try{ const m=JSON.parse(localStorage.getItem(CKEY2)||'{}')||{}; if(m[k]!==n){ m[k]=n; localStorage.setItem(CKEY2, JSON.stringify(m)); } }catch(e){} } }
  return v; }; }
/* 좁은 폭 A안(대표 261208): 보조창(본문 안 aside)을 뺀 본문이 FITMIN보다 좁으면 채팅을 아이콘 줄로 접고(chatAuto),
   보조창이 닫히거나 넓어지면 다시 폄. 접힌 채팅을 사람이 다시 열면 보조창을 열고 닫기 전까지 그대로 둠. 모든 화면 같은 규칙 */
const FITMIN=680; let fitT=null, userOpen=false, lastDw=false;
const fitChat=()=>{ const st=comp.state; if(!('chat' in st)) return; if(typeof comp.frFit==='function') return; /* 새 기본 틀 화면은 틀 안 규칙(frFit)이 맡음 */
  const main=document.querySelector('#out>div:first-child>div[style*="grid-column:2;grid-row:3"]'); if(!main) return;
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
const tabFit=()=>{ if(ID!=='stats') return; const tl=document.querySelector('[role="tablist"][aria-label="학생 보기"]'); if(!tl) return; const tabs=[...tl.querySelectorAll('[role="tab"]')]; if(tabs.length<2) return;
  tabs.forEach(b=>{ b.style.display='inline-flex'; }); let more=tl.parentNode.querySelector('[data-smore]'); if(more) more.style.display='none';
  const ws=tabs.map(b=>b.offsetWidth+2), avail=tl.clientWidth; let hide=[];
  if(ws.reduce((a,b)=>a+b,0)>avail){ let cur=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true'); if(cur<0) cur=5; const room=avail-96; let sum=ws[cur]; const keep=[cur]; for(let j=0;j<tabs.length;j++){ if(j===cur) continue; if(sum+ws[j]<=room){ sum+=ws[j]; keep.push(j); } else break; } hide=tabs.map((_,j)=>j).filter(j=>!keep.includes(j)); }
  hide.forEach(j=>{ tabs[j].style.display='none'; }); if(!hide.length) return;
  if(!more){ more=document.createElement('span'); more.setAttribute('data-smore','1'); more.style.cssText='position:relative;align-self:stretch;flex:none';
    more.innerHTML='<button type="button" aria-haspopup="menu" aria-expanded="false" style="height:44px;box-sizing:border-box;padding:0 10px;border:0;background:transparent;font-family:inherit;cursor:pointer;color:#6B6962;font-size:14px;white-space:nowrap"></button><div role="menu" aria-label="다른 탭" style="display:none;position:absolute;left:0;top:calc(100% + 4px);z-index:100;min-width:180px;box-sizing:border-box;padding:4px;border-radius:10px;background:#FFFFFF;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px #E3E1DC;flex-direction:column"></div>';
    tl.after(more); const btn=more.firstChild, menu=more.lastChild, close=()=>{ menu.style.display='none'; btn.setAttribute('aria-expanded','false'); };
    btn.addEventListener('click',e=>{ e.stopPropagation(); const on=menu.style.display==='none'; menu.style.display=on?'flex':'none'; btn.setAttribute('aria-expanded',on?'true':'false'); });
    menu.addEventListener('click',e=>{ const it=e.target.closest('[data-j]'); if(!it) return; close(); const t=tl.querySelectorAll('[role="tab"]')[+it.getAttribute('data-j')]; if(t) t.click(); });
    window.addEventListener('pointerdown',e=>{ if(!more.contains(e.target)) close(); },true); }
  more.style.display='flex'; more.firstChild.textContent='… '+hide.length+'개 더';
  more.lastChild.innerHTML=hide.map(j=>'<button type="button" role="menuitem" class="amr" data-j="'+j+'" style="height:36px;display:flex;align-items:center;gap:8px;padding:0 10px;border:0;border-radius:6px;background:transparent;cursor:pointer;font-family:inherit;font-size:14px;color:#2E2D29;text-align:left;white-space:nowrap">'+tabs[j].textContent.trim()+'</button>').join(''); };
let fitA=null, fitRO=null; const fitAll=()=>{ try{ tabFit(); fitCharts(); }catch(e){}
  if(!fitRO&&typeof ResizeObserver!=='undefined'){ const m=document.querySelector('#out>div:first-child>div[style*="grid-column:2;grid-row:3"]'); if(m){ fitRO=new ResizeObserver(()=>{ clearTimeout(fitA); fitA=setTimeout(()=>{ fitChat(); fitAll(); },60); }); fitRO.observe(m); } } };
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
let svT=null; const persist=()=>{ if(ID==='enr'){ try{ const t=JSON.stringify({lx:comp.state.lx||{}}); if(t!==lastEnr){ lastEnr=t; localStorage.setItem(EKEY,t); } }catch(e){} } clearTimeout(svT); svT=setTimeout(()=>{ try{ const o={}; Object.keys(comp.state).forEach(k=>{ if(!TRANS.includes(k)) o[k]=(k==='lx'&&curSt)?ownLx:comp.state[k]; }); localStorage.setItem(SKEY, JSON.stringify({v:VER,s:o})); }catch(e){} },300); };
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
  const v=o3(); Object.assign(v, { roleName:t?'강사':'관리자', roleBg:t?'#DDF1E3':'#E1EAFB', roleInk:t?'#1E6B3A':'#2349A3', roleOn:t?'true':'false', roleSw:t?'#2F4FA8':'#CFCCC5', roleX:t?'14':'0' });
  if(t && MAN>=0 && (comp.state.rs??1)===MAN && Array.isArray(v.subs)) v.subs=v.subs.filter(x=>x.label!=='관리자'); return v; };
document.addEventListener('click',e=>{ if(!e.target.closest('[data-roletog]')) return; e.stopPropagation(); try{ if(window.hadaRole) hadaRole.set(isT()?'원장':'강사'); else localStorage.setItem(RKEY, isT()?'원장':'강사'); }catch(x){} draw(); },true);
window.addEventListener('storage',e=>{ if(e.key===RKEY||e.key==='hada-v3-perm') draw(); }); window.addEventListener('hada-role',()=>draw());
/* 단축키(대표 261208): [ = 왼쪽 사이드 메뉴 열고 닫기 · ] = 오른쪽 채팅 열고 닫기. 글 쓰는 칸·조합 중·Ctrl/Alt/⌘ 함께면 무시 */
document.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing) return; const k=e.code==='BracketLeft'?'[':e.code==='BracketRight'?']':e.key; if(k!=='['&&k!==']') return;
  const t=(e.composedPath&&e.composedPath()[0])||e.target; if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||(t.closest&&t.closest('hada-doc')))) return; const st=comp.state;   /* 그림자 안 편집기(hada-doc)에서 친 [ ]는 글자(대표 261211) */
  if(k==='['){ if(!('wide' in st)) return; e.preventDefault(); comp.setState({wide:!st.wide}); }
  else { if(!('chat' in st)) return; e.preventDefault(); comp.setState(st.chat?{chat:false, cuser:true}:{chat:true, cuser:true}); } });
/* 사이드 메뉴 아래 [메뉴 편집] = 설정 > DB 관리 > 메뉴 편집 탭(대표 261208) */
document.addEventListener('click',e=>{ const b=e.target.closest('aside[aria-label="사이드 메뉴"] button'); if(!b || b.textContent.trim()!=='메뉴 편집') return; e.stopPropagation();
  const st=comp.state, sTab=Object.assign({}, st.sTab||{}, {4:1});
  if(ID==='set'){ comp.setState({rs:12, ss:6, sTab}); return; }
  const sync={}; SYNC.forEach(x=>{ if(x in st) sync[x]=st[x]; }); sync.sTab=sTab; lastKey='12,6'; send({go:'set', rs:12, ss:6, sync}); },true);
window.addEventListener('message',e=>{ const d=e.data; if(!d||!d.hada||d.from) return;
  if(d.key==='search'){ if(typeof comp.frSearchOpen==='function') comp.frSearchOpen(true); return; }   /* 껍데기에서 누른 Ctrl K(초점이 화면 밖일 때) */
  if('act' in d){ active=!!d.act; if(active){ lastAt=null; mark(); } }
  if('setCur' in d) comp.setState('f_cur' in comp.state ? {f_cur:d.setCur, f_open:false} : {cur:d.setCur, open:false});   // 관 칸: 틀 공용 화면은 f_cur, 학생 표 계열은 cur
  if(d.goto){ let o={}; if(typeof d.loc==='string'){ const q=locParse(d.loc); if(!q){ send({bad:1}); return; } LOC.forEach(k=>{ o[k]=k in BASE?JSON.parse(JSON.stringify(BASE[k])):undefined; }); Object.assign(o,q); }   /* 주소로 오면 '어디'는 주소 값만으로(저장값 무시) */
    const nx=Object.assign({}, d.sync||{}, o, {rs:d.rs, ss:d.ss});
    if(typeof d.loc==='string'&&!locOk(locParse(d.loc), nx)){ send({bad:1}); return; }   /* 그려 보고 안 되면 적용하지 않음(저장값도 안 바뀜) */
    lastKey=d.rs+','+d.ss; lastAt=null; if(typeof d.loc==='string') chk=locParse(d.loc); comp.setState(nx);
    if(d.sync&&d.sync.enrGo&&comp.enrGoTo) setTimeout(()=>comp.enrGoTo(d.sync.enrGo),30);  /* open = 그 줄 보조창 열기(열쇠 또는 이름) — 클래스 재원 명단 → 학생 */ if(d.open&&comp.stuData){ const D=comp.stuData(), i=D.findIndex(r=>(comp.rowKey(r)||r.name)===d.open||r.name===d.open); if(i>=0){ const st={row:i, aside:true, none:false, dtab:0, ie:null, ed:null}; if(ID==='stu'){ const PL={'재원':[2,0],'수강 예정':[2,1],'수강 보류':[2,2],'신규문의':[1,0],'퇴원':[3,0]}[D[i].status]; if(PL){ st.rs=3; st.ss=PL[0]; st.stab=PL[1]; } else { st.stab=3; } }   /* 메뉴 6판 이후: 학생 > 신규문의(1)·재원생(2)·퇴원생(3) 안의 탭 — 상태로 그 학생이 있는 메뉴 · 탭을 찾아 감 */ comp.setState(st); } }
    if(d.sync&&d.sync.cnGo&&comp.cnGoTo) setTimeout(()=>comp.cnGoTo(d.sync.cnGo),40); } });  /* 학생 기록 탭 '상담에서 보기' → 상담 화면 그 줄 보조창 · 기록 탭(261210 대표) */
/* 보조창 메뉴(줄 ⋯ 메뉴 — 첫 줄 '열기 · 보조창')에 '주소 복사' 한 줄: 그 줄을 보조창으로 열고 그 주소를 복사 */
const LINKI='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>';
const addCopy=()=>{ document.querySelectorAll('[role="menu"]').forEach(m=>{ const its=[...m.querySelectorAll('[role="menuitem"]')], op=its.find(b=>/^열기/.test(b.textContent.trim())&&/보조창/.test(b.textContent));   /* 보조창을 여는 줄 메뉴에만 */ if(!op||m.querySelector('[data-urlcp]')) return;
  const b=op.cloneNode(false); b.removeAttribute('onclick'); b.dataset.urlcp='1'; b.innerHTML=LINKI+'<span>주소 복사</span>'; b.style.color='#1F1E1B';
  b.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); op.click(); setTimeout(()=>{ mark(); sendAt(); send({copy:1}); },0); });
  op.after(b); }); };
new MutationObserver(addCopy).observe(document.body,{childList:true,subtree:true}); addCopy();
draw(); send({ready:1, rs:comp.state.rs, ss:comp.state.ss});
})();
</script>`;
  { const BADGE = '<span style="padding:2px 8px;border-radius:6px;background:#E1EAFB;color:#2349A3;font-size:12px;font-weight:500">관리자</span>', INFO = "Google 계정으로 로그인됨</div>";
    html = html.split(BADGE).join('<span style="padding:2px 8px;border-radius:6px;background:{{roleBg}};color:{{roleInk}};font-size:12px;font-weight:500">{{roleName}}</span>');
    html = html.split(INFO).join(INFO + '<button type="button" role="menuitemcheckbox" aria-checked="{{roleOn}}" data-roletog="1" title="강사 계정으로 들어왔을 때 보이는 메뉴로 봅니다" style="height:40px;display:flex;align-items:center;gap:10px;padding:0 10px;border:0;border-radius:8px;background:transparent;font-size:14px;font-family:inherit;color:#1F1E1B;cursor:pointer;text-align:left"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg><span style="flex:1">강사로 보기</span><span aria-hidden="true" style="position:relative;flex:none;width:32px;height:18px;border-radius:9px;background:{{roleSw}};transition:background .15s"><span style="position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 2px rgba(0,0,0,.2);transform:translateX({{roleX}}px);transition:transform .15s"></span></span></button>');
    if (!html.includes("data-roletog")) console.warn("강사로 보기 스위치 못 넣음:", id); }
  html = html.replace(/<head[^>]*>/, (m) => m + DATA_RESET);
  html = html.replace("</head>", css + "</head>").replace(/<\/body>\s*<\/html>\s*$/, () => child + MOTION + "</body></html>");
  html = html.replace(/<title>[^<]*<\/title>/, "<title>하다 학원관리 v3 · " + id + "</title>");
  // 공용 편집기를 쓰는 화면(<hada-doc> — 학생 보조창 기록 탭 등)은 부품 글을 머리에 넣음(261209 대표 "진행시켜" — 기록 탭에 편집기)
  if (html.includes("<hada-doc")) html = html.replace("</head>", () => "<script>" + fs.readFileSync(path.join(__dirname, "editor", "hada-doc.js"), "utf8") + "</script></head>");
  // 아이콘 고르기 창(공용 표 icoPop)이 있는 화면은 Feather 전체(MIT, tools/icons-feather.js)를 머리에 넣음(261210 대표 "feathericon 다 사용 가능 · 검색도")
  if (html.includes("{{icoPList}}") || html.includes("icoPList")) html = html.replace("</head>", () => "<script>" + fs.readFileSync(path.join(__dirname, "icons-feather.js"), "utf8") + "</script></head>");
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
.g-phbtn{position:absolute;top:56px;right:72px;z-index:2;display:flex;align-items:center;gap:6px;padding:7px 12px;border:1px solid rgba(255,255,255,0.4);border-radius:8px;background:rgba(16,28,70,0.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#FFFFFF;font:inherit;font-size:13px;font-weight:500;cursor:pointer;text-shadow:0 1px 2px rgba(0,0,0,0.4)}
.g-phbtn:hover{background:rgba(16,28,70,0.7)}
.g-phbtn:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}
.g-hero.g-photo .g-hi,.g-hero.g-photo .g-h1,.g-hero.g-photo .g-foot,.g-hero.g-photo .g-stat{text-shadow:0 1px 3px rgba(0,0,0,0.35)}
.g-hero.g-photo .g-logo svg{filter:drop-shadow(0 1px 3px rgba(0,0,0,0.35))}
.g-toast{/* 대표 261208 부품 결정 1-1 */position:fixed;left:50%;bottom:28px;z-index:1000;transform:translate(-50%,12px);display:flex;align-items:center;gap:12px;height:40px;box-sizing:border-box;padding:0 6px 0 16px;border-radius:8px;background:#1F1E1B;color:#FFFFFF;font-size:13px;font-weight:400;box-shadow:0 6px 20px rgba(0,0,0,0.2);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}
.g-toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.g-toast button{border:0;height:28px;padding:0 10px;border-radius:6px;background:rgba(255,255,255,0.12);color:#FFFFFF;font:inherit;font-weight:700;cursor:pointer}
.g-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(16,28,70,0.9) 0%,rgba(20,34,84,0.6) 30%,rgba(24,40,96,0.12) 55%,rgba(24,40,96,0) 100%)}
.g-hero.g-photo::after{display:none}
.g-hero.g-photo>*:not(.g-ph):not(.g-shade):not(.g-phbtn){position:relative}
.g-bot{display:flex;align-items:center;justify-content:space-between;gap:16px}
.g-cap{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:500;color:#FFFFFF;text-shadow:0 1px 2px rgba(0,0,0,0.6),0 0 8px rgba(0,0,0,0.45)}
.g-dots{display:flex;gap:6px}
.g-dots i{width:6px;height:6px;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,0.45);background:rgba(255,255,255,0.45);transition:width .3s,background .3s}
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
/* 관리자 전용 · 처음 설정(원장이 없는 새 서버에서만) */
.g-link{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border:0;border-radius:8px;background:transparent;font-family:inherit;font-size:13px;font-weight:500;color:#6B6962;cursor:pointer;text-decoration:none}
.g-link:hover,.g-link:focus-visible{background:#EFEEEB;color:#1F1E1B;outline:none}
.g-proto{align-self:center;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 10px;border-radius:999px;background:#EFEEEB;font-size:12px;color:#2E2D29}
.g-sw{width:36px;height:20px;flex:none;border:0;border-radius:999px;padding:0;position:relative;cursor:pointer;background:#CFCCC5}
.g-sw[aria-checked="true"]{background:#2F4FA8}
.g-sw::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 2px rgba(31,30,27,0.25);transition:transform .15s}
.g-sw[aria-checked="true"]::after{transform:translateX(16px)}
.g-fld{display:flex;flex-direction:column;gap:6px}
.g-fld label,.g-fld>span{font-size:13px;font-weight:500}
.g-in{height:40px;box-sizing:border-box;border:1px solid #CFCCC5;border-radius:8px;padding:0 12px;font-size:14px;font-family:inherit;color:#1F1E1B;background:#FFFFFF;width:100%}
.g-in:focus{outline:2px solid #2F4FA8;outline-offset:-1px;border-color:#2F4FA8}
.g-help{font-size:12px;color:#6B6962;line-height:1.6}
.g-brs{display:flex;flex-wrap:wrap;gap:8px}
.g-br{display:flex;align-items:center;height:32px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;overflow:hidden}
.g-br input{border:0;height:30px;width:96px;padding:0 4px 0 10px;font-size:13px;font-family:inherit;background:transparent}
.g-br input:focus{outline:none}
.g-br:focus-within{border-color:#2F4FA8}
.g-br button{border:0;background:transparent;width:28px;height:30px;cursor:pointer;color:#6B6962;font-size:16px;font-family:inherit}
.g-br button:hover{color:#9B2C20}
.g-add{height:32px;box-sizing:border-box;padding:0 10px;border:1px dashed #CFCCC5;border-radius:8px;background:#FFFFFF;font-size:13px;font-family:inherit;color:#6B6962;cursor:pointer}
.g-pri{height:44px;border:0;border-radius:8px;background:#2F4FA8;color:#FFFFFF;font-size:15px;font-weight:500;font-family:inherit;cursor:pointer}
.g-pri:hover{background:#2349A3}
.g-pri[disabled]{opacity:.6;cursor:default}
.g-ok{padding:12px 14px;border-radius:8px;background:#DDF1E3;color:#1E6B3A;font-size:13px;font-weight:500;line-height:1.7}
.g-read{align-self:flex-start;box-sizing:border-box;width:100%;max-width:820px;padding:72px 48px 64px;display:flex;flex-direction:column;gap:14px}
.g-side.g-tall{align-items:flex-start}
.g-tall>.g-col{margin:0 auto}
.g-read-top{display:flex;align-items:center;gap:8px;margin-bottom:8px}
</style>`;
const MD = fs.readFileSync(path.join(__dirname, "parts/md-blocks.js"), "utf8").replace(/^﻿/, "").replace(/\nif \(typeof module[^\n]*\n?$/, "\n");
// 화면은 처음 열 때 불러옴(data-src → src) — 화면이 많아져도 첫 화면이 가볍게
// ?v=내용 지문: Pages가 10분 캐시(max-age=600)라 새로고침해도 옛 화면이 뜨던 것 막음 — 화면 파일이 바뀌면 주소가 바뀜(대표 261208)
const ver = (id) => require("crypto").createHash("sha1").update(fs.readFileSync(DOCS + "app/" + id + ".html")).digest("hex").slice(0, 8);
const frames = SCREENS.map(([id]) => `<iframe id="f-${id}" data-src="app/${id}.html?v=${ver(id)}" title="화면"></iframe>`).join("");
const gate = `<div id="gate" hidden></div>
<script>
(function(){
const KEY='hada-v3-app', CKEY='hada-v3-cur', IDS=${JSON.stringify(SCREENS.map(([id]) => id))}, MENU=${JSON.stringify(MENU)}, OWNER=${JSON.stringify(OWNER)};
let G={}; try{G=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){G={};}
// 대문(관 고르기)은 열 때마다 거침(대표 261211): 고른 관은 이 탭이 살아 있는 동안만(같은 탭 새로고침은 그대로, 탭을 닫았다 다시 열면 대문). 마지막 관(lastBr)은 대문 맨 위 표시용으로 남김
const INK='hada-v3-in'; try{ if(!sessionStorage.getItem(INK)) G.br=null; }catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO=${JSON.stringify(logo)}, GICON=${JSON.stringify(gicon)};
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
const SI=d=>'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="'+d+'"></path></svg>';
const I_LOCK='M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', I_BOOK='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8', I_BACK='M19 12H5M12 19l-7-7 7-7';
const gEl=document.getElementById('gate'), out=document.getElementById('out');
// 화면 전환
let cur=localStorage.getItem(CKEY); if(IDS.indexOf(cur)<0) cur=IDS[0];
/* 마지막 화면이 'frame'(틀 자리표시)으로 저장돼 있으면 그 화면이 보던 메뉴 자리(rs,ss)를 주인 화면으로 풀어 띄움 — 못 풀면 첫 화면(261211 대표 눈검수) */
if(cur==='frame'){ let id2=''; try{ const s=(JSON.parse(localStorage.getItem('hada-v3-screen-frame')||'{}')||{}).s||{}; id2=OWNER[s.rs+','+s.ss]||''; }catch(e){} cur=(id2&&id2!=='frame'&&IDS.indexOf(id2)>=0)?id2:(IDS.filter(x=>x!=='frame')[0]||IDS[0]); }
const fr=id=>document.getElementById('f-'+id);
const post=(id,m)=>{ const f=fr(id); if(f&&f.contentWindow) f.contentWindow.postMessage(Object.assign({hada:1},m),'*'); };
const PEND={}, READY={}; let NAV=false, NAVT=null;
const CHART='학생 현황';
// 주소 = #/큰 메뉴/메뉴[/학생 현황][?키=값&…] — 뒤의 ?는 그 화면 안 '어디'(탭·기간·열린 줄, 화면이 정함). 토큰(누구)은 주소에 두지 않음
const LOC=${JSON.stringify(LOC)};
const urlOf=(st)=>{ const g=MENU[st.rs]; if(!g||!g[1][st.ss]) return location.pathname+location.search; let loc=st.loc||'', pgid=null;
  /* 개별 페이지(대표 261211): 주소 #/큰메뉴/메뉴/<id> — pg=true 이면 id를 셋째 칸으로, 보조창 열림 값(aside · none · pg)은 빼고 나머지(탭 등)만 ? 뒤에 */
  if(/(^|&)pg=true(&|$)/.test(loc)){ const q=loc.split('&').filter(Boolean), im=q.find(x=>x.indexOf('id=')===0); if(im){ pgid=decodeURIComponent(im.slice(3)); loc=q.filter(x=>x!==im&&x!=='pg=true'&&x!=='aside=true'&&x!=='none=false').join('&'); } }
  let sub=g[1][st.ss]; if(pgid!=null&&window.hadaPage){ const c=window.hadaPage.routeByMenu(g[0],sub,pgid); if(c&&c.moved) sub=c.sub; }   /* 분류가 바뀌면 주소도 따라감 */
  return '#/'+[g[0], sub].concat(/:c$/.test(st.k)?[CHART]:pgid!=null?[pgid]:[]).map(encodeURIComponent).join('/')+(loc?'?'+loc:''); };
const routeOf=(hash)=>{ const s=String(hash||'').split('#').join(''), qi=s.indexOf('?'), loc=qi<0?'':s.slice(qi+1);
  const p=(qi<0?s:s.slice(0,qi)).split('/').filter(Boolean).map(x=>{ try{ return decodeURIComponent(x); }catch(e){ return x; } }); if(p.length<2||p.length>3) return null;
  const AL={'수업/학습기록':'수업 기록','직원/근무/휴가':'휴가'}; if(p[1]!=null&&AL[p[0]+'/'+p[1]]) p[1]=AL[p[0]+'/'+p[1]]; /* 이름만 바뀐 칸의 옛 주소 */
  /* 한 대상 = 경로 하나(대표 261211): 개별 페이지 · ?id= 주소가 그 대상의 지금 분류(하위 메뉴)와 다르면 canonical로 자동 이동(tools/page-route.js) */
  { const q0=loc.split('&').filter(Boolean).find(x=>x.indexOf('id=')===0), pid=p.length===3&&p[2]!==CHART?p[2]:(q0?(()=>{ try{ return decodeURIComponent(q0.slice(3)); }catch(e){ return ''; } })():''); if(pid&&window.hadaPage){ const c=window.hadaPage.routeByMenu(p[0],p[1],pid); if(c&&c.moved) p[1]=c.sub; } }
  const rs=MENU.findIndex(g=>g[0]===p[0]); if(rs<0) return null; const ss=MENU[rs][1].indexOf(p[1]); if(ss<0) return null;
  const ch=rs+','+ss==='3,2'&&p[2]===CHART; let pgq=''; if(p.length===3&&!ch){ if(!p[2]||p[2].length>200) return null; pgq='id='+encodeURIComponent(p[2])+'&aside=true&none=false&pg=true'; }   /* 셋째 칸이 학생 현황 말고 다른 것 = 개별 페이지의 줄 열쇠 */ const id=OWNER[rs+','+ss]; if(!id||IDS.indexOf(id)<0) return null;   /* 옛 주소 /학생 현황 = 학생 표 탭 5(공용 차트 현황) */
  if(loc.split('&').filter(Boolean).some(x=>LOC.indexOf(x.split('=')[0])<0&&['id','lk','sk','ck','sc'].indexOf(x.split('=')[0])<0)) return null;
  const loc2=pgq?(loc?pgq+'&'+loc:pgq):(ch&&!/(^|&)stab=/.test(loc)?(loc?loc+'&':'')+'stab=5':loc);
  return {id, rs, ss, k:rs+','+ss, loc:loc2}; };
// 잘못된 주소 = 첫 화면(홈 › 오늘 수업)
const HOME=()=>{ const g=MENU.find(x=>x[0]==='홈')||MENU[0]; return routeOf('#/'+encodeURIComponent(g[0])+'/'+encodeURIComponent(g[1][0])); };
const goRoute=(R)=>{ NAV=true; clearTimeout(NAVT); NAVT=setTimeout(()=>{ NAV=false; },1500); const g={goto:1, rs:R.rs, ss:R.ss, sync:{}, loc:R.loc||''}; if(READY[R.id]) post(R.id,g); else PEND[R.id]=g; show(R.id); };
{ const h0=String(location.hash||'').replace(/^#\\/?/,''), R0=h0?(routeOf(location.hash)||HOME()):null; if(R0){ cur=R0.id; PEND[R0.id]={goto:1, rs:R0.rs, ss:R0.ss, sync:{}, loc:R0.loc||''}; NAV=true; } }   // 주소로 열면 그 자리부터(아직 안 불러온 화면은 ready가 오면 발송됨)
// 주소 복사(보조창 메뉴): 틀 주소가 지금 자리로 바뀐 뒤 복사
function copyUrl(){ const u=location.href, ok=()=>toast('주소를 복사했습니다. 붙여넣으면 이 자리로 바로 열립니다.'), old=()=>{ const t=document.createElement('textarea'); t.value=u; t.style.cssText='position:fixed;opacity:0'; document.body.appendChild(t); t.select(); let r=false; try{ r=document.execCommand('copy'); }catch(e){} t.remove(); if(r) ok(); else toast('복사하지 못했습니다. 주소 창에서 복사해 주세요.'); };
  try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, old); else old(); }catch(e){ old(); } }
const load=id=>{ const f=fr(id); if(f&&!f.getAttribute('src')&&f.dataset.src) f.setAttribute('src',f.dataset.src); };
document.addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&!e.altKey&&String(e.key).toLowerCase()==='k'&&cur){ e.preventDefault(); post(cur,{key:'search'}); } });   /* Ctrl K: 초점이 껍데기에 있어도 지금 화면의 검색 창(대표 261209 범위 6) */
function show(id){ cur=id; load(id); try{localStorage.setItem(CKEY,id);}catch(e){} IDS.forEach(x=>{ fr(x).classList.toggle('on',x===id); post(x,{act:x===id}); }); const f=fr(id); try{ f.focus(); f.contentWindow.focus(); }catch(e){} }
window.addEventListener('message',e=>{ const m=e.data; if(!m||!m.hada||!m.from) return;
  if(m.logout){ logout(); return; }
  if(m.ready){ READY[m.from]=1; if(typeof hookFrame==='function') hookFrame(fr(m.from)); if(G.br!=null) post(m.from,{setCur:G.br}); if(PEND[m.from]){ post(m.from,PEND[m.from]); delete PEND[m.from]; } post(m.from,{act:m.from===cur}); return; }
  // 뒤로가기·앞으로가기(대표 261208 "홈에서 클릭해서 이동했을 때 뒤로가기 하면 다시 홈으로 안 가네"): 메뉴가 바뀔 때마다 브라우저 기록에 한 칸
  if(m.bad && m.from===cur){ const R=HOME(); NAV=true; goRoute(R); return; }   // 주소 값이 화면에 맞지 않음 → 첫 화면(그 칸은 기록을 바꿔 씀)
  if(m.copy && m.from===cur){ copyUrl(); return; }
  if(m.at && m.from===cur){ const st={hada:1, id:m.from, k:m.at, loc:m.loc||'', rs:m.rs, ss:m.ss, stab:m.stab}, h=history.state;
    if(!h||!h.hada||NAV) { history.replaceState(st,'',urlOf(st)); NAV=false; } else if(h.k!==st.k||h.id!==st.id||(h.loc||'')!==st.loc) history.pushState(st,'',urlOf(st)); return; }
  if(m.go && IDS.indexOf(m.go)>=0 && m.from===cur){ const g={goto:1, rs:m.rs, ss:m.ss, sync:m.sync, open:m.open}; if(READY[m.go]) post(m.go,g); else PEND[m.go]=g; show(m.go); }
});
window.addEventListener('popstate',e=>{ const h=e.state; if(h&&h.hada&&IDS.indexOf(h.id)>=0){ goRoute({id:h.id, rs:h.rs, ss:h.ss, loc:h.loc!=null?h.loc:((h.k==='3,2'&&h.stab!=null)?'stab='+h.stab:'')}); return; } goRoute(routeOf(location.hash)||HOME()); });   // 주소 창을 직접 고쳐도 여기로(잘못되면 첫 화면)
// 관 선택(C-S02): 로그인 뒤 관이 여러 개일 때만(하나면 paint에서 바로 들어감). 고른 관을 모든 화면 틀의 관 칸(cur)으로 넘김. -1 = 전체 관
const PH={0:${JSON.stringify(PHOTOS.uri(PHOTOS.main))},1:${JSON.stringify(PHOTOS.uri(PHOTOS.second))}};   // 관 번호 → 외관 사진(없는 관은 파랑 바탕)
/* 관 고르기 화면 깜빡임(대표 261210): 사진이 data 글 160KB로 들어 있어 화면을 그릴 때마다 풀리느라 잠깐 파랑 바탕만 보였음 → 처음에 한 번 blob 주소로 바꾸고 미리 풀어 둠(바뀐 사진은 새로 만듦). 아직 안 풀렸으면 data 글 그대로 */
const PHB={}, phUrl=(k)=>{ const d=PH[k]; if(!d) return ''; const c=PHB[k]; if(c&&c.d===d) return c.u||d; if(!c||c.d!==d){ const c2=PHB[k]={d,u:'',p:Promise.resolve()}; try{ c2.p=fetch(d).then(r=>r.blob()).then(b=>{ const u=URL.createObjectURL(b), i2=new Image(); i2.src=u; const ok=()=>{ if(PHB[k]&&PHB[k].d===d) PHB[k].u=u; }; return i2.decode?i2.decode().then(ok,ok):ok(); }).catch(()=>{}); }catch(x){} } return d; };
Object.keys(PH).forEach(k=>phUrl(k));
const PH0=Object.assign({},PH); Object.assign(PH,G.phOwn||{});   // 시제품: 올린 사진은 이 브라우저에만(실제: 서버 저장소 + 관 정보 '외관 사진' 칸)
let BRS=[[0,'본관','','#E1EAFB','#2349A3'],[1,'2관','','#DDF1E3','#1E6B3A'],[-1,'전체 관','모든 관 합계','#EFEEEB','#2E2D29']];
/* 관 목록 원본 = 홈 › 관 현황 저장(hadaBranch.list, 줄 순서 = 관 번호). 시제품(서버 없음)에서만 — 휴관 관은 고르기 목록에서 뺌(번호는 그대로). 서버 모드는 서버 관 목록(m.branch_names) 그대로 */
const PAL0=[['#E1EAFB','#2349A3'],['#DDF1E3','#1E6B3A'],['#FDEBD9','#8A4A0B'],['#F0E6F7','#6B3A8A']];
function syncBrs(){ try{ if(SRV||!window.hadaBranch) return; const L=hadaBranch.list(); if(!L.length) return; const r=L.filter(b=>!b.closed).map(b=>[b.i,b.name,'',PAL0[b.i%PAL0.length][0],PAL0[b.i%PAL0.length][1]]); if(r.length>1) r.push([-1,'전체 관','모든 관 합계','#EFEEEB','#2E2D29']); if(r.length) BRS=r; }catch(e){} }
const d=new Date(), TODAY=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function seenTxt(v){ if(!v) return ''; if(v===TODAY) return ' · 최근 접속 오늘'; const p=v.split('-'); return ' · 최근 접속 '+(+p[1])+'월 '+(+p[2])+'일'; }
// 프로필: 앱 상단 틀(C-P03c)과 같은 자리·모양 — 높이 56 머리줄 가운데, 오른쪽 20, 펼침 메뉴 안에 로그아웃
const PI=d=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"></path></svg>';
function profHtml(){
  return '<div class="g-top"><button type="button" class="g-prof" data-g="prof" aria-haspopup="menu" aria-expanded="'+(S.prof?'true':'false')+'" aria-label="내 프로필 메뉴"><span style="width:32px;height:32px;border-radius:50%;background:#2F4FA8;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">'+esc((G.name||'사용자').slice(0,1))+'</span><span style="font-size:13px;font-weight:500;white-space:nowrap">'+esc(G.name||'사용자')+'</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6962" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button></div>'+
  (S.prof?'<button type="button" class="g-ov" data-g="profx" aria-label="메뉴 닫기"></button><div class="g-menu" role="menu" aria-label="내 프로필">'+
  '<div style="display:flex;align-items:center;gap:12px;padding:10px 10px 12px"><span style="width:44px;height:44px;flex:none;border-radius:50%;background:#2F4FA8;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700">'+esc((G.name||'사용자').slice(0,1))+'</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4"><span style="font-size:15px;font-weight:700">'+esc(G.name||'사용자')+'</span><span style="font-size:12px;color:#6B6962;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(G.user||'')+'</span></span><span style="padding:2px 8px;border-radius:6px;background:#E1EAFB;color:#2349A3;font-size:12px;font-weight:500">관리자</span></div>'+
  '<div style="margin:0 10px 6px;padding:8px 10px;border-radius:8px;background:#F7F7F5;font-size:12px;color:#6B6962;line-height:1.5">하다학원 · 관을 고르기 전<br>Google 계정으로 로그인됨</div>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="profx">'+PI('M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z')+'내 프로필</button>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="profx">'+PI('M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0')+'알림 설정</button>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="profx">'+PI('M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01')+'도움말·문의</button>'+
  '<span style="height:1px;background:#EFEEEB;margin:6px 4px"></span>'+
  '<button type="button" role="menuitem" class="g-mi" data-g="logout">'+PI('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9')+'로그아웃</button></div>':'');
}
function enterBr(v){ try{ sessionStorage.setItem(INK,'1'); }catch(e){} S.prof=false; G.br=v; G.lastBr=v; G.seenBr=G.seenBr||{}; G.seenBr[v]=TODAY; save(); try{ if(window.hadaBranch) hadaBranch.set(v); }catch(e){} IDS.forEach(x=>post(x,{setCur:v})); paint(); }
/* 관 사진 공용 키(설정 학원정보 '학원 사진'과 같은 사진): hada-v3-branch-photo = { "<관 이름>": dataURL } (사진 없음 = 키 없음). 대문은 이 값을 먼저, 없으면 이 화면에서 올린 값(phOwn), 그것도 없으면 기본 사진 */
const BPK='hada-v3-branch-photo';
function bpRead(){ try{ const o=JSON.parse(localStorage.getItem(BPK)||'{}'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } }
function bpWrite(name,d){ try{ const o=bpRead(); if(d) o[name]=d; else delete o[name]; localStorage.setItem(BPK,JSON.stringify(o)); }catch(e){} }
function phSync(){ const o=bpRead(); BRS.forEach(b=>{ if(b[0]<0) return; const k=b[0], d=o[b[1]]; if(typeof d==='string'&&d.indexOf('data:image/')===0) PH[k]=d; else if((G.phOwn||{})[k]) PH[k]=G.phOwn[k]; else if(PH0[k]) PH[k]=PH0[k]; else delete PH[k]; }); }
function paint(){
  phSync();
  // 관이 하나여도 관 고르기를 거침(대표 261210 "이 화면은 관이 하나더라도 지나치도록" — 승차감). 전체 관 줄은 관이 2개 이상일 때만
  const inApp=!!G.user&&G.br!=null;
  gEl.hidden=!!inApp; out.style.visibility=inApp?'visible':'hidden';
  if(inApp) return;
  if(!G.user){
    const HERO='<aside class="g-hero"><div class="g-logo">'+LOGO+'</div><div class="g-pitch"><div class="g-h1">학원의 하루를<br>한 화면에서.</div><div class="g-sub">수업 · 출결 · 학부모 안내를 하나로 관리합니다.</div><ul class="g-feat"><li><span class="g-fi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4"></path></svg></span><span><b>출결 · 보강</b><span>등원 확인부터 보강 배정까지 한 번에</span></span></li><li><span class="g-fi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"></path></svg></span><span><b>수업 · 학습</b><span>클래스별 시간표와 진도 · 학습 기록</span></span></li><li><span class="g-fi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg></span><span><b>학부모 안내</b><span>알림톡 · 리포트는 담당자가 확인하고 보냅니다</span></span></li></ul></div><div class="g-foot">하다랩 · 학원관리</div></aside>';
    const need=setupNeeded();
    // 시제품 스위치(원장이 없는 새 서버 흉내)는 뺌(대표 261208 "시제품 체크 지우자") — 처음 설정은 서버가 정함
    const PROTO='';
    if(S.view==='read'){ manLoad();
      const body=MAN.txt===undefined?'<p style="color:#6B6962;font-size:14px">배포 매뉴얼을 읽는 중…</p>':MAN.txt===null?'<div role="alert" class="g-err">배포 매뉴얼을 읽지 못했습니다. 원본: docs/manual/deploy.md</div>':mdHtml(mdBlocks(MAN.txt));
      gEl.innerHTML='<div class="g-split">'+HERO+'<div class="g-side g-tall"><span class="g-tag">배포 매뉴얼 · 앱 매뉴얼 메뉴와 같은 파일</span><article class="g-read" aria-label="배포 매뉴얼"><div class="g-read-top"><button type="button" class="g-link" data-g="'+(S.back||'setup')+'">'+SI(I_BACK)+(S.back==='login'?'로그인으로':'처음 설정으로')+'</button><span style="flex:1"></span><a class="g-link" href="https://github.com/hada-notion/hada-v3-design/blob/main/docs/manual/deploy.md" target="_blank" rel="noopener">'+SI(I_BOOK)+'원본 deploy.md</a></div>'+body+'</article></div></div>';
      gEl.querySelector('.g-side').scrollTop=0; return; }
    if(S.view==='setup'||S.view==='done'){
      const done=S.view==='done';
      gEl.innerHTML='<div class="g-split">'+HERO+'<div class="g-side g-tall"><span class="g-tag">관리자 전용 · 처음 설정</span><div class="g-col" style="width:440px;gap:20px;padding:72px 0 88px">'+
      '<div style="align-self:stretch;display:flex;flex-direction:column;gap:6px"><div style="font-size:22px;font-weight:700">처음 설정</div><div style="font-size:14px;color:#6B6962;line-height:1.6">원장이 아직 없는 새 서버에서 한 번만 합니다. 학원 이름과 원장 구글 메일을 입력하면, 그 메일로 원장이 로그인할 수 있습니다.</div></div>'+
      (done?'<div class="g-card"><div role="status" class="g-ok">설정했습니다 — '+esc(SU.name.trim())+' · 원장 '+esc(SU.owner.trim().toLowerCase())+' · 관 '+esc(SU.brs.map(b=>b.trim()).join(', '))+'</div><div style="font-size:13px;color:#2E2D29;line-height:1.7">이제 원장이 그 구글 메일로 로그인합니다. 직원은 로그인 뒤 설정 › 권한에서 초대합니다. 이 서버의 관리자 전용 버튼은 더 나오지 않습니다.</div><button type="button" class="g-pri" data-g="login-back">로그인 화면으로</button></div>':
      '<form class="g-card" data-g-form="setup" novalidate>'+
      '<div class="g-fld"><label for="su-code">설정 코드</label><input id="su-code" class="g-in" type="password" autocomplete="off" value="'+esc(SU.code)+'" data-su="code"><span class="g-help">서버를 올린 사람이 원장에게만 알려 준 코드(16자 이상).'+(SRV?'':' 시제품 코드: '+SETUP_CODE)+'</span></div>'+
      '<div class="g-fld"><label for="su-name">학원 이름</label><input id="su-name" class="g-in" type="text" maxlength="60" placeholder="하다학원" value="'+esc(SU.name)+'" data-su="name"></div>'+
      '<div class="g-fld"><label for="su-owner">원장 구글 메일</label><input id="su-owner" class="g-in" type="email" placeholder="owner@example.test" value="'+esc(SU.owner)+'" data-su="owner"><span class="g-help">원장이 로그인할 구글 계정(Gmail). 원장은 한 명입니다.</span></div>'+
      '<div class="g-fld"><span id="su-brl">관 이름</span><div class="g-brs" role="group" aria-labelledby="su-brl">'+SU.brs.map((b,i)=>'<span class="g-br"><input type="text" maxlength="30" aria-label="관 이름 '+(i+1)+'" value="'+esc(b)+'" data-su="br" data-i="'+i+'">'+(SU.brs.length>1?'<button type="button" aria-label="'+esc(b||'빈 관')+' 제거" data-g="br-del" data-i="'+i+'">×</button>':'')+'</span>').join('')+'<button type="button" class="g-add" data-g="br-add">+ 관 추가</button></div><span class="g-help">관이 하나면 그대로 두면 됩니다. 나중에 설정에서 늘릴 수 있습니다.</span></div>'+
      (SU.err?'<div role="alert" class="g-err">'+esc(SUERR[SU.err]||SU.err)+'</div>':'')+
      '<button type="submit" class="g-pri"'+(SU.busy?' disabled':'')+'>'+(SU.busy?'저장하는 중…':'저장')+'</button></form>')+
      '<div style="align-self:stretch;display:flex;align-items:center;justify-content:space-between">'+(done?'<span></span>':'<button type="button" class="g-link" data-g="login-back">'+SI(I_BACK)+'로그인으로</button>')+'<button type="button" class="g-link" data-g="read" data-back="setup">'+SI(I_BOOK)+'배포 매뉴얼</button></div>'+
      PROTO+'</div></div></div>';
      return; }
    // 서버에서 로그인 확인 중(구글에서 돌아온 직후 · 로그인 유지로 다시 열 때): 로그인 화면 대신 로고만 — 로그인 화면이 잠깐 보였다 들어가던 것(대표 261208)
    if(S.boot){ gEl.innerHTML='<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#F7F6F3"><div class="g-rlogo">'+LOGO+'</div><div role="status" style="font-size:13px;color:#6B6962">불러오는 중…</div></div>'; return; }
    gEl.innerHTML='<div class="g-split">'+HERO+
    '<div class="g-side"><div class="g-col"><div class="g-rlogo">'+LOGO+'</div>'+
    '<div style="text-align:center;display:flex;flex-direction:column;gap:6px"><div style="font-size:22px;font-weight:700">학원 관리를 시작하세요</div><div style="font-size:14px;color:#6B6962;line-height:1.6">학원에서 초대받은 Google 계정으로 로그인합니다.</div></div>'+
    '<div class="g-card"><button type="button" class="g-btn" data-g="login">'+GICON+'<span>'+(S.busy?'로그인하는 중…':'Google 계정으로 계속하기')+'</span></button>'+
    // 로그인 유지(261208 대표, 기본 켬): 끄면 브라우저를 닫을 때 로그아웃 — tools/server.js keep
    (SRV?'<label style="display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;color:#1F1E1B;cursor:pointer;min-height:32px"><input type="checkbox" data-gkeep'+(SRV.keep()?' checked':'')+' onchange="window.hadaSrv&&window.hadaSrv.keep(this.checked)" style="width:16px;height:16px;margin:0;accent-color:#2B4C9B;cursor:pointer;flex:none">이 PC에서 로그인 유지</label>':'')+(S.err?'<div role="alert" class="g-err">'+esc(S.err)+'</div>':'')+
    '<div style="font-size:12px;color:#6B6962;line-height:1.7;text-align:center">'+(SRV?'여럿이 쓰는 PC에서는 로그인 유지를 끄세요.<br>':'')+'비밀번호는 생성하지 않습니다. 계정 보안은 Google이 관리합니다.</div></div>'+
    (need?'<button type="button" class="g-link" data-g="setup">'+SI(I_LOCK)+'관리자 전용 · 처음 설정</button>':'')+
    PROTO+'</div></div></div>';
    return;
  }
  syncBrs(); const last=G.lastBr==null?0:G.lastBr; const list=BRS.slice().sort((a,b)=>(b[0]===last)-(a[0]===last));
  const phs=BRS.filter(b=>PH[b[0]]); if(phs.length&&!phs.some(b=>b[0]===S.ph)) S.ph=(phs.find(b=>b[0]===last)||phs[0])[0];
  gEl.innerHTML='<div class="g-split"><aside class="g-hero'+(phs.length?' g-photo':'')+'">'+phs.map(b=>'<div class="g-ph'+(b[0]===S.ph?' on':'')+'" data-ph="'+b[0]+'" style="background-image:url(&quot;'+phUrl(b[0])+'&quot;)"></div>').join('')+(phs.length?'<div class="g-shade"></div>':'')+phBtn()+'<div class="g-logo">'+LOGO+'</div><div class="g-pitch"><div class="g-hi">'+esc(G.name||'사용자')+'님, 어서 오세요</div><div class="g-h1">하다학원</div>'+
  '<div class="g-stats"><div class="g-stat"><b>'+BRS.filter(b=>b[0]>=0).length+'</b><span>관</span></div>'+''+'</div></div><div class="g-bot"><div class="g-foot">하다랩 · 학원관리</div>'+(phs.length?'<div class="g-cap"><span class="g-capt">'+esc((BRS.find(b=>b[0]===S.ph)||[])[1]||'')+' 외관</span><span class="g-dots">'+phs.map(b=>'<i class="'+(b[0]===S.ph?'on':'')+'" data-ph="'+b[0]+'"></i>').join('')+'</span></div>':'')+'</div></aside>'+
  '<div class="g-side"><span class="g-tag">관 선택 · 관이 하나여도 거침</span>'+
  '<div style="width:440px;display:flex;flex-direction:column;gap:16px"><div><div class="g-nar" style="font-size:13px;font-weight:500;color:#6B6962;margin-bottom:4px">하다학원</div><div style="font-size:22px;font-weight:700">어느 관으로 들어갈까요?</div><div style="font-size:13px;color:#6B6962;margin-top:4px">마지막으로 쓴 관이 맨 위에 옵니다.</div></div>'+
  list.map(([v,name,meta,bg,ink])=>'<button type="button" class="g-aca'+(v===last?' on':'')+'" data-g="br" data-v="'+v+'"><span class="g-ini" style="background:'+bg+';color:'+ink+'">'+esc(name.slice(0,1))+'</span><span style="flex:1;display:flex;flex-direction:column;line-height:1.4"><span style="font-size:15px;font-weight:700">'+esc(name)+'</span><span style="font-size:13px;color:#6B6962">'+esc(meta)+seenTxt((G.seenBr||{})[v])+'</span></span><span style="color:#6B6962" aria-hidden="true">›</span></button>').join('')+
  '<div style="font-size:12px;color:#6B6962;line-height:1.6">고르면 그 관으로 열립니다. 들어간 뒤에는 왼쪽 위 학원 칸에서 관을 바꿀 수 있습니다.</div></div></div></div>'+
  profHtml();
}
function logout(){ try{ sessionStorage.removeItem(INK); }catch(e){} S.prof=false; G.user=null; G.br=null; save(); if(SRV){ SRV.logout(); window.hadaMe=null; } paint(); }
// 서버 모드 시작: 돌아온 주소 처리 → 세션 있으면 me(첫 me에 초대를 받아 직원이 됨) → 관 목록을 서버 관 이름으로
function srvBoot(){
  G.user=null; S.busy=true; S.boot=true; paint();
  SRV.setupNeeded().then(n=>{ S.need=n; if(!G.user) paint(); },()=>{});
  SRV.session().then(({s,err})=>{
    if(err){ S.busy=false; S.boot=false; S.err=MEERR[err]||err; paint(); return; }
    if(!s){ S.busy=false; S.boot=false; paint(); return; }
    return SRV.call({op:'me'}).then(m=>{ S.busy=false; S.boot=false;
      if(!m||!m.ok){ const w=m&&m.why; if(w!=='로그인 정보 없음') S.err=MEERR[w]||'로그인을 확인하지 못했습니다. 다시 시도해 주세요.'; SRV.logout(); paint(); return; }
      const PAL=[['#E1EAFB','#2349A3'],['#DDF1E3','#1E6B3A'],['#FDEBD9','#8A4A0B'],['#F0E6F7','#6B3A8A']];
      const names=m.branch_names||[];
      BRS=names.map((b,i)=>[i,b.name,'',PAL[i%PAL.length][0],PAL[i%PAL.length][1]]);
      if(names.length>1) BRS.push([-1,'전체 관','모든 관 합계','#EFEEEB','#2E2D29']);
      if(G.br!=null&&!BRS.some(b=>b[0]===G.br)) G.br=null;
      const md=s.user.user_metadata||{};
      G.user=s.user.email; G.name=md.full_name||md.name||String(s.user.email).split('@')[0]; G.role=m.role;
      window.hadaMe={role:m.role, branches:names, staff:m.staff, email:s.user.email, name:G.name};
      if(!names.length){ S.err='볼 수 있는 관이 없습니다. 원장님께 문의하세요.'; G.user=null; SRV.logout(); paint(); return; }
      paint(); if(m.joined) toast('환영합니다 — '+(m.role||'직원')+'으로 들어왔습니다.');
    });
  });
}
window.hadaLogout=logout;
// 쓰는 중 로그인이 끊기면(세션 만료 · 다른 탭 로그아웃 · 서버 401) 로그인 화면으로 — 들어가 있을 때만(261208 대표)
if(SRV){
  window.addEventListener('hada-srv-lost',()=>{ if(!G.user) return; try{ sessionStorage.removeItem(INK); }catch(x){} G.br=null; S.prof=false; G.user=null; window.hadaMe=null; S.busy=false; S.err='로그인이 끝났습니다. 다시 로그인해 주세요.'; save(); SRV.logout(); paint(); });
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&G.user) SRV.check(); });
}
window.hadaResetScreen=()=>{ Object.keys(localStorage).filter(k=>k.indexOf('hada-v3-screen')===0||k===CKEY||k==='hada-v3-enr').forEach(k=>localStorage.removeItem(k)); location.reload(); };
gEl.addEventListener('click',e=>{const t=e.target.closest('[data-g]'); if(!t) return; const a=t.dataset.g;
  const busyUI=()=>{ const b=gEl.querySelector('[data-g=login] span'); if(b) b.textContent='로그인하는 중…'; const e=gEl.querySelector('.g-err'); if(e) e.remove(); };   /* 화면을 다시 그리지 않음 */
  if(a==='login'&&SRV){ if(S.busy) return; S.err=''; S.busy=true; busyUI(); SRV.login().then(r=>{ if(r&&r.error){ S.busy=false; S.err=LERR.net; paint(); } },()=>{ S.busy=false; S.err=LERR.net; paint(); }); return; }   // 구글로 넘어갔다가 이 주소로 돌아옴 → srvBoot
  if(a==='login'){ if(S.busy) return; S.err=''; S.busy=true; busyUI(); setTimeout(()=>{S.busy=false; if(S.res!=='ok'){S.err=LERR[S.res]; paint(); return;} G.user='example@hada.test'; save(); phPause=Date.now()+4000; paint();},600); }
  if(a==='logout') logout();
  if(a==='prof'){ S.prof=!S.prof; paint(); if(S.prof){ const f=gEl.querySelector('.g-mi'); if(f) f.focus(); } }
  if(a==='profx'){ S.prof=false; paint(); }
  if(a==='br') enterBr(+t.dataset.v);
  if(a==='phup'){ S.phFor=phTarget(); const f=gEl.querySelector('.g-phfile'); if(f){ f.value=''; f.click(); } }
  if(a==='proto'){ G.noSetup=setupNeeded(); if(!G.noSetup) G.setupDone=false; save(); if(!setupNeeded()&&S.view==='setup') S.view=''; paint(); }
  if(a==='setup'){ if(!setupNeeded()) return; S.view='setup'; SU.err=''; paint(); const f=gEl.querySelector('#su-code'); if(f) f.focus(); }
  if(a==='login-back'){ S.view=''; paint(); }
  if(a==='read'){ S.back=t.dataset.back||'setup'; S.view='read'; paint(); }
  if(a==='br-add'){ SU.brs.push(''); paint(); const l=gEl.querySelectorAll('[data-su="br"]'); if(l.length) l[l.length-1].focus(); }
  if(a==='br-del'){ SU.brs.splice(+t.dataset.i,1); paint(); }
});
gEl.addEventListener('input',e=>{ const k=e.target.dataset&&e.target.dataset.su; if(!k) return; if(k==='br') SU.brs[+e.target.dataset.i]=e.target.value; else SU[k]=e.target.value; });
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
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S.prof){ S.prof=false; paint(); const b=gEl.querySelector('.g-prof'); if(b) b.focus(); } });
// 외관 사진 넘김: 관 줄에 마우스·초점이면 그 관, 아니면 5초마다 다음 관(움직임 줄이기 설정이면 자동 넘김 없음)
function setPh(v){ if(!PH[v]||S.ph===v) return; S.ph=v; gEl.querySelectorAll('.g-ph,.g-dots i').forEach(e=>e.classList.toggle('on',+e.dataset.ph===v)); const c=gEl.querySelector('.g-capt'); const b=BRS.find(x=>x[0]===v); if(c&&b) c.textContent=b[1]+' 외관'; const pb=gEl.querySelector('.g-phbtn-t'); if(pb&&b) pb.textContent=b[1]+' 사진 변경'; }
// 외관 사진 올리기: 지금 보이는 관(사진이 없으면 마지막 관)에 올림. 긴 변 1600px JPEG로 줄여 저장, 알림에서 되돌리기
const CAM='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
function phTarget(){ if(S.ph!=null&&PH[S.ph]) return S.ph; const r=BRS.filter(b=>b[0]>=0); const l=G.lastBr==null?0:G.lastBr; return (r.find(b=>b[0]===l)||r[0])[0]; }
function phBtn(){ const v=phTarget(), b=BRS.find(x=>x[0]===v); return '<button type="button" class="g-phbtn" data-g="phup" title="이 관의 외관 사진을 업로드합니다(설정 > 기준 정보 > 관 정보와 같은 사진)">'+CAM+'<span class="g-phbtn-t">'+esc(b?b[1]:'')+(PH[v]?' 사진 변경':' 사진 업로드')+'</span></button><input type="file" accept="image/*" class="g-phfile" hidden>'; }
let tEl=null, phPause=0;   // 올린 뒤 12초는 그 관 사진에 머묾
function toast(msg,undo){ if(!tEl){ tEl=document.createElement('div'); tEl.className='g-toast'; tEl.setAttribute('role','status'); document.body.appendChild(tEl); }
  tEl.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button">되돌리기</button>':''); tEl.classList.add('on'); clearTimeout(tEl._t); tEl._t=setTimeout(()=>tEl.classList.remove('on'),undo?5000:3000);
  const b=tEl.querySelector('button'); if(b) b.onclick=()=>{ tEl.classList.remove('on'); undo(); }; }
function setOwn(v,d){ G.phOwn=G.phOwn||{}; if(d) G.phOwn[v]=d; else delete G.phOwn[v]; if(d) PH[v]=d; else if(PH0[v]) PH[v]=PH0[v]; else delete PH[v];
  const bn=BRS.find(x=>x[0]===v); if(bn) bpWrite(bn[1],d);
  try{ localStorage.setItem(KEY,JSON.stringify(G)); return true; }catch(e){ return false; } }
function phFile(file){ if(!file) return;
  if(String(file.type).indexOf('image/')!==0){ toast('사진 파일만 올릴 수 있습니다.'); return; }
  const u=URL.createObjectURL(file), img=new Image();
  img.onerror=()=>{ URL.revokeObjectURL(u); toast('사진을 열 수 없습니다. 다른 파일로 해 주세요.'); };
  img.onload=()=>{ const k=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight)); const c=document.createElement('canvas'); c.width=Math.round(img.naturalWidth*k); c.height=Math.round(img.naturalHeight*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(u); const d=c.toDataURL('image/jpeg',0.85);
    const v=S.phFor, prev=(G.phOwn||{})[v]||null, b=BRS.find(x=>x[0]===v), name=b?b[1]:'';
    if(!setOwn(v,d)){ setOwn(v,prev); toast('사진이 너무 커서 저장하지 못했습니다. 더 작은 사진으로 해 주세요.'); return; }
    S.ph=v; phPause=Date.now()+12000; paint(); toast(name+' 외관 사진을 변경했습니다.',()=>{ setOwn(v,prev); if(!PH[S.ph]) S.ph=null; paint(); toast(name+' 외관 사진을 되돌렸습니다.'); }); };
  img.src=u; }
gEl.addEventListener('change',e=>{ if(e.target.matches&&e.target.matches('.g-phfile')) phFile(e.target.files&&e.target.files[0]); });
// 앱 안 관 바꾸기 메뉴: '<관> 설정' 줄 아래에 '<관> 외관 사진' 줄을 붙임(전체 관일 때는 없음). 누르면 파일 고르기 → 같은 저장
const PHI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>';
const phIn=document.createElement('input'); phIn.type='file'; phIn.accept='image/*'; phIn.hidden=true; phIn.className='g-phapp'; document.body.appendChild(phIn);
phIn.addEventListener('change',()=>{ if(S.phFor==null||!BRS.some(x=>x[0]===S.phFor&&x[0]>=0)) return; phFile(phIn.files&&phIn.files[0]); });
function hookFrame(f){ let d=null; try{ d=f.contentDocument; }catch(e){} if(!d||!d.body||d.body.__phHook) return; d.body.__phHook=1;
  const add=()=>{ d.querySelectorAll('[role="menuitem"]').forEach(b=>{ if(b.dataset.ph||b.textContent.indexOf('이름 · 로고 · 주소')<0) return;
    let n=b.nextElementSibling; if(!(n&&n.dataset&&n.dataset.ph)) n=null;
    const nm=b.textContent.split(' 설정')[0].trim(), br=BRS.find(x=>x[1]===nm), v=br?br[0]:-1;   // 지금 관 = 메뉴의 '<관> 설정' 줄
    if(!br||v<0){ if(n) n.remove(); return; }
    const html=PHI+esc(br[1])+' 외관 사진<span style="flex:1"></span><span style="font-size:12px;color:#6B6962;font-weight:400">관 선택 화면 바탕</span>';
    if(!n){ n=b.cloneNode(false); n.dataset.ph='1'; n.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); const nb=BRS.find(x=>x[1]===n.dataset.br); if(!nb) return; S.phFor=nb[0]; const tg=d.querySelector('[aria-haspopup="menu"][aria-expanded="true"]'); if(tg) tg.click();phIn.value=''; phIn.click(); }); b.after(n); }
    n.dataset.br=br[1]; if(n.innerHTML!==html) n.innerHTML=html; }); };
  new MutationObserver(add).observe(d.body,{childList:true,subtree:true}); add(); }
IDS.forEach(x=>{ const f=fr(x); f.addEventListener('load',()=>hookFrame(f)); hookFrame(f); });
let phHold=false;
const phOver=e=>{ const t=e.target.closest&&e.target.closest('.g-aca[data-g="br"]'); if(!t) return; phHold=true; setPh(+t.dataset.v); };
const phOut=e=>{ const t=e.target.closest&&e.target.closest('.g-aca[data-g="br"]'); if(t && !(e.relatedTarget&&t.contains(e.relatedTarget))) phHold=false; };
gEl.addEventListener('mouseover',phOver); gEl.addEventListener('focusin',phOver); gEl.addEventListener('mouseout',phOut); gEl.addEventListener('focusout',phOut);
setInterval(()=>{ if(phHold||Date.now()<phPause||gEl.querySelector('.g-phbtn:hover,.g-phbtn:focus')||gEl.hidden||!gEl.querySelector('.g-ph')||matchMedia('(prefers-reduced-motion: reduce)').matches) return; const k=Object.keys(PH).map(Number); setPh(k[(k.indexOf(S.ph)+1)%k.length]); },5000);
show(cur); if(SRV) srvBoot(); else paint();
})();
</script>`;
const page = `<!doctype html><html lang="ko"><head><meta charset="utf-8">${DATA_RESET}${DEMO_SEED}<title>하다 학원관리 v3 · 프로토타입</title>${helm}${css}</head><body><div id="out">${frames}</div><script>${fs.readFileSync(path.join(__dirname, "server.js"), "utf8")}</script>${gate}${MOTION}</body></html>`;
fs.writeFileSync(OUT, page); console.log("ok", page.length, SCREENS.map(([id]) => id).join(","));
// 모바일 1차(과제 261208-v3모바일1차): 좁은 폭(767 이하)에서만 하단 탭 층을 덧붙임 — 데스크톱 화면은 그대로(tools/mobile.cjs · mobile.js · mobile.css)
require("./mobile.cjs")(OUT, MENU21);
// 공용 편집기(tools/editor, 261209 대표 "공용 편집기도 제작하자" — 배치는 나중): 부품 + 보기 페이지를 docs/editor/로
fs.mkdirSync(DOCS + "editor", { recursive: true }); ["hada-doc.js", "demo.html"].forEach((f) => fs.copyFileSync(path.join(__dirname, "editor", f), DOCS + "editor/" + (f === "demo.html" ? "index.html" : f)));
