// 시안 전용(대표 261213 "값 줄이기에서 모양이 바뀌어 미룬 ±0.5~1px 묶음의 앞뒤 캡처") — 원본 값은 안 바꿈.
//   node tools/parts/drafts/S-261213-size-merge/make.cjs --scan   — 후보 화면 · 상태마다 값별 쓰인 곳(화면에 그려진 칸 수)만 셈
//   node tools/parts/drafts/S-261213-size-merge/make.cjs          — 앞/뒤 캡처 + index.html 생성(이 폴더 안)
// 앞 = docs/app 그대로. 뒤 = 임시 폴더(os.tmpdir)에 docs/app 사본을 만들고 그 사본에서만 미룬 값을 바꾼 것(글자 11.5→12 · 12.5→13 · 9→10 · 18→17 / 간격 11→10 · 13→12 / 모서리 2→3 · 7→8 · 9→8 · 11→10 · 13→12).
// 같은 화면 · 같은 눌림 순서 · 1440 폭 · 같은 자리(영역)를 찍음. 브라우저는 tools/browser-path.cjs(HADA_BROWSER 또는 /opt/pw-browsers/chromium)로 찾음 — 못 찾으면 알리고 멈춤.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../.."), APP = path.join(ROOT, "docs/app"), OUT = __dirname;
const EXE = require(path.join(ROOT, "tools/browser-path.cjs")).need();
let chromium; try { chromium = require("playwright").chromium; } catch (e) { const r = cp.spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim(); chromium = require(path.join(r, "playwright")).chromium; }

// 바뀌는 값 12개(미룬 묶음) — kind: fs 글자 · sp 간격 · rd 모서리
const VALS = [
  { id: "fs-11.5", kind: "fs", from: 11.5, to: 12, name: "글자 11.5 → 12 (글자-12)" },
  { id: "fs-12.5", kind: "fs", from: 12.5, to: 13, name: "글자 12.5 → 13 (글자-13)" },
  { id: "fs-9", kind: "fs", from: 9, to: 10, name: "글자 9 → 10 (글자-10)" },
  { id: "fs-18", kind: "fs", from: 18, to: 17, name: "글자 18 → 17 (글자-17)" },
  { id: "sp-11", kind: "sp", from: 11, to: 10, name: "간격 11 → 10 (간격-10)" },
  { id: "sp-13", kind: "sp", from: 13, to: 12, name: "간격 13 → 12 (간격-12)" },
  { id: "rd-2", kind: "rd", from: 2, to: 3, name: "모서리 2 → 3 (모서리-3)" },
  { id: "rd-7", kind: "rd", from: 7, to: 8, name: "모서리 7 → 8 (모서리-8)" },
  { id: "rd-9", kind: "rd", from: 9, to: 8, name: "모서리 9 → 8 (모서리-8)" },
  { id: "rd-11", kind: "rd", from: 11, to: 10, name: "모서리 11 → 10 (모서리-10)" },
  { id: "rd-13", kind: "rd", from: 13, to: 12, name: "모서리 13 → 12 (모서리-12)" },
];
// 후보 화면 · 상태(같은 눌림 순서를 앞 · 뒤에 똑같이): click = 글자로 찾아 누를 것들
const STATES = [
  { id: "cal", file: "cal", label: "운영일정(월간)", click: [] },
  { id: "cal-aside", file: "cal", label: "운영일정 → 일정 보조창", click: ["강사 회의"] },
  { id: "cal-aside2", file: "cal", label: "운영일정 → 크리스마스 휴원 보조창", click: ["크리스마스 휴원"] },
  { id: "dash", file: "dash", label: "대시", click: [] },
  { id: "basebranch", file: "basebranch", label: "관 현황", click: [] },
  { id: "seasonstd", file: "seasonstd", label: "시즌(연간)", click: [] },
  { id: "tdck", file: "tdck", label: "tdck", click: [] },
  { id: "flstd", file: "flstd", label: "flstd", click: [] },
  { id: "legalstd", file: "legalstd", label: "법정 서류", click: [] },
  { id: "homecalstd", file: "homecalstd", label: "홈 달력", click: [] },
  { id: "schcalstd", file: "schcalstd", label: "학교 달력", click: [] },
  { id: "coststd", file: "coststd", label: "비용", click: [] },
  { id: "feestd", file: "feestd", label: "수납", click: [] },
  { id: "paystd", file: "paystd", label: "급여", click: [] },
  { id: "stu", file: "stu", label: "재원생", click: [] },
  { id: "stu-search", file: "stu", label: "재원생 → 검색 칸", click: ["css:input[placeholder*=검색]"] },
  { id: "notestd-add", file: "notestd", label: "기록장 → 추가", click: ["추가"] },
  { id: "notestd-add2", file: "notestd", label: "기록장 → 추가 → 기록", click: ["추가", "기록"] },
  { id: "stu-user", file: "stu", label: "재원생 → 사용자 메뉴", click: ["사용자"] },
  { id: "notestd", file: "notestd", label: "기록장", click: [] },
  { id: "todaystd", file: "todaystd", label: "할 일", click: [] },
  { id: "ttstd", file: "ttstd", label: "시간표", click: [] },
  { id: "notestd-row", file: "notestd", label: "기록장 → 첫 줄", click: ["css:[role=row] >> nth=1", ] },
  { id: "todaystd-row", file: "todaystd", label: "할 일 → 첫 줄", click: ["css:[role=row] >> nth=1"] },
  { id: "ttstd-row", file: "ttstd", label: "시간표 → 첫 칸", click: ["css:[role=row] >> nth=1"] },
  { id: "dash-ov", file: "dash", label: "대시 → 오버레이", click: ["css:[aria-label*=오버레이]"] },
];

// 뒤 값으로 바꾸는 글자 바꾸기(복사본 전용). 모양: font-size:11.5px · padding/margin/gap · border-radius 안의 px 한 낱말
const num = (n) => String(n).replace(".", "\\.");
function transform(s) {
  for (const v of VALS.filter((x) => x.kind === "fs"))
    s = s.replace(new RegExp("(font-size\\s*:\\s*)" + num(v.from) + "px(?![\\w.])", "g"), "$1" + v.to + "px");
  const re = (props, kinds) => new RegExp("((?:^|[^-\\w])(?:" + props + ")\\s*:\\s*)([^;\"'}<>]+)", "g");
  const swap = (val, kind) => /var\(|calc\(/.test(val) ? val : val.replace(/(^|[\s,(])(\d+(?:\.\d+)?)px(?![\w.-])/g, (m, a, n) => { const v = VALS.find((x) => x.kind === kind && x.from === +n); return v ? a + v.to + "px" : m; });
  s = s.replace(re("padding|margin|gap|row-gap|column-gap".replace(/(padding|margin)/g, "$1(?:-(?:top|right|bottom|left|inline|block))?")), (m, a, val) => a + swap(val, "sp"));
  s = s.replace(/(border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:\s*)([^;"'}<>]+)/g, (m, a, val) => a + swap(val, "rd"));
  return s;
}

// 화면 안에서 값에 맞는 칸에 번호표를 붙이고 센다(그려진 칸만)
const PROBE = (vals) => `(()=>{const V=${JSON.stringify(vals)};const out={};for(const v of V)out[v.id]=[];
const els=[...document.querySelectorAll('body *')];
els.forEach((el,i)=>{const r=el.getBoundingClientRect();if(!r.width&&!r.height)return;const cs=getComputedStyle(el);
 const hasText=[...el.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());
 for(const v of V){let hit=false;
  if(v.kind==='fs'){hit=hasText&&parseFloat(cs.fontSize)===v.from;}
  else if(v.kind==='sp'){for(const p of ['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','rowGap','columnGap'])if(parseFloat(cs[p])===v.from){hit=true;break;}}
  else{for(const p of ['borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'])if(parseFloat(cs[p])===v.from){hit=true;break;}}
  if(hit)out[v.id].push(i);}});
return out;})()`;
const RECTS = (idx) => `(()=>{const els=[...document.querySelectorAll('body *')];return ${JSON.stringify(idx)}.map(i=>{const r=els[i].getBoundingClientRect();return [r.left+scrollX,r.top+scrollY,r.width,r.height];});})()`;

async function openState(ctx, dir, st) {
  const p = await ctx.newPage();
  await p.goto("file://" + (st.abs ? path.join(ROOT, st.abs) : path.join(dir, st.file + ".html") + "?srv=0"));
  await p.waitForTimeout(st.abs ? 150 : 1300);
  for (const t of st.click) { try { await (t.startsWith("css:") ? p.locator(t.slice(4)).first() : p.getByText(t, { exact: false }).first()).click({ timeout: 3000 }); await p.waitForTimeout(700); } catch (e) { st.clickFail = t; } }
  return p;
}

(async () => {
  const scan = process.argv.includes("--scan");
  const b = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
  if (scan) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const tot = {};
    const only = process.argv.find((a) => a.startsWith("--fx")); if (only) for (const f of fs.readdirSync(path.join(ROOT, "tools/parts/p37")).filter((x) => x.endsWith(".html"))) STATES.push({ id: "p37/" + f.replace(".html", ""), abs: "tools/parts/p37/" + f, label: f, click: [] });
    for (const st of only ? STATES.filter((x) => x.abs) : STATES) { const p = await openState(ctx, APP, st); const r = await p.evaluate(PROBE(VALS)); await p.close();
      console.log(st.id.padEnd(11), VALS.map((v) => v.id + ":" + r[v.id].length).join(" "), st.clickFail ? " ✗클릭 " + st.clickFail : ""); }
    await b.close(); return;
  }
  require("./run.cjs")({ b, VALS, STATES, transform, PROBE, RECTS, openState, APP, OUT, ROOT });
})();
