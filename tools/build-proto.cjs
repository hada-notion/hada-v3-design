// node tools/build-proto.cjs  -> builds standalone prototype into docs/ (GitHub Pages)
const fs = require("fs"), path = require("path"), cp = require("child_process");
const P = require("path").join(__dirname, "../project/").split(String.fromCharCode(92)).join("/");
const OUT = require("path").join(__dirname, "../docs/").split(String.fromCharCode(92)).join("/");
fs.mkdirSync(OUT + "screens", { recursive: true });
const S = [
  ["C-S01-login.dc.html", "c-s01-login", "C-S01", "로그인"],
  ["C-S02-academy.dc.html", "c-s02-academy", "C-S02", "학원 선택"],
  ["Full.dc.html", "c-s03-frame", "C-S03", "기본 틀"],
  ["Screens.dc.html", "c-s04-table", "C-S04", "공용 표 · 학생"],
  ["Sched.dc.html", "c-s05-calendar", "C-S05", "공용 캘린더 · 일정"],
  ["NoticeNew.dc.html", "c-s06-feed", "C-S06", "공용 피드 · 공지"],
  ["Attendance.dc.html", "c-s07-checkline", "C-S07", "체크 타임라인 · 출결"],
  ["Library.dc.html", "c-s08-cards", "C-S08", "공용 카드 · 라이브러리"],
  ["Stats.dc.html", "c-s09-chart", "C-S09", "공용 차트 · 학생 현황"],
  ["C-S10-record.dc.html", "c-s10-record", "C-S10", "개별 페이지"],
  ["NoticeWrite.dc.html", "c-s11-write", "C-S11", "글쓰기 · 공지"],
  ["Print.dc.html", "c-s12-print", "C-S12", "인쇄 미리보기"],
  ["C-S13-states.dc.html", "c-s13-states", "C-S13", "상태"],
];
const errProbe = `<script>window.__errs=[];window.addEventListener('error',e=>{window.__errs.push(String(e.message))});setTimeout(()=>{document.title='ERRS:'+window.__errs.length+':'+window.__errs.slice(0,2).join(' | ')},1500)</script>`;
const res = [];
for (const [src, slug] of S) {
  const o = OUT + "screens/" + slug + ".html";
  const r = cp.spawnSync("node", [path.join(__dirname, "live.cjs"), P + src, o], { encoding: "utf8" });
  if (r.status !== 0) { res.push(slug + " BUILD FAIL " + r.stderr.slice(0, 200)); continue; }
  const t = path.join(require("os").tmpdir(), "probe-" + slug + ".html");
  fs.writeFileSync(t, fs.readFileSync(o, "utf8").replace("<head>", "<head>" + errProbe));
  const d = cp.spawnSync("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless", "--disable-gpu", "--window-size=1920,1080", "--virtual-time-budget=3000", "--dump-dom", "file:///" + t.replace(/\\/g, "/")], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const tt = (d.stdout.match(/<title>([^<]*)<\/title>/) || [])[1] || "?";
  res.push(slug + " " + tt);
}
const items = S.map(([, slug, id, name]) => `<button data-s="${slug}"><b>${id}</b><span>${name}</span></button>`).join("");
const idx = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>하다 학원관리 v3 프로토타입</title>
<style>body{margin:0;font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;height:100vh;background:#F7F7F5;color:#2E2D29}
nav{width:220px;flex:none;border-right:1px solid #E3E1DC;background:#FFFFFF;display:flex;flex-direction:column;overflow:auto}
nav h1{font-size:14px;margin:16px 16px 4px}nav p{font-size:12px;color:#6B6962;margin:0 16px 12px;line-height:1.5}
nav button{all:unset;cursor:pointer;display:flex;gap:8px;align-items:baseline;padding:8px 16px;font-size:13px}nav button b{font-weight:600;color:#6B6962;width:44px;flex:none}
nav button:hover{background:#F1F4FB}nav button[aria-current=true]{background:#E8EDF8}nav button[aria-current=true] b{color:#2F4FA8}
main{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;overflow:auto}
iframe{width:1920px;height:1080px;border:0;background:#fff;transform-origin:center;box-shadow:0 2px 12px rgba(0,0,0,.08)}</style></head>
<body><nav><h1>하다 학원관리 v3</h1><p>동작 프로토타입 · 예시 데이터만<br>디자인 원본은 캔버스</p>${items}</nav><main><iframe id="f" title="화면"></iframe></main>
<script>const f=document.getElementById('f'),m=document.querySelector('main');
function fit(){const s=Math.min(1,(m.clientWidth-32)/1920,(m.clientHeight-32)/1080);f.style.transform='scale('+s+')';f.style.margin=(-(1080*(1-s))/2)+'px '+(-(1920*(1-s))/2)+'px';}
function go(s){f.src='screens/'+s+'.html';document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.s===s));location.hash=s;}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.s));addEventListener('resize',fit);fit();go(location.hash.slice(1)||'c-s04-table');</script></body></html>`;
fs.writeFileSync(OUT + "design.html", idx);
console.log(res.join("\n"));
