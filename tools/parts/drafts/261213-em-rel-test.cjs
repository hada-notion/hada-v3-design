// 시안 시험(2-1-41 aside-em-rel): 일정(cal) 복사본에 임시로 aside.embed 편집 탭('준비물' — em.edit 선언) · aside.doc('기록') · aside.rel('정보' 관련 자료)을 켜 캡처 2장. 메뉴 파일은 건드리지 않음 — 복사본은 docs/app/_tmp-emrel-cal.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-em-rel-test.cjs [출력폴더]   (브라우저 = playwright 기본 chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname), TMP = path.join(ROOT, "docs", "app", "_tmp-emrel-cal.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "cal.html"), "utf8");
const rep = (a, b) => { if (h.split(a).length !== 2) throw new Error("끼울 자리를 못 찾음: " + a); h = h.replace(a, b); };
rep("tabs: ['정보', '기록', '같은 달']", "tabs: ['정보', '기록', '준비물', '같은 달'], embed: { '준비물': { t: '준비물', unit: '개', edit: { field: 'prep', cols: [{ h: '준비물', f: 'name', k: 'text', ph: '예: 필기구' }, { h: '수량', f: 'qty', k: 'num', w: '64px' }], addT: '준비물 추가', blank: () => ({ name: '', qty: 1 }) }, none: '준비물이 없습니다 — [준비물 추가]' } }, doc: { '기록': { field: 'memo', label: '일정 기록' } }, rel: { '정보': { title: '관련 자료', src: 'ls:hada-v3-files', where: { tags: '$row.name' }, has: ['tags'], k: '{name}', v: '파일 {files#}개', none: '없음 · 자료의 태그에 일정 이름을 적으면 보입니다', menu: { at: '#/운영/자료실' } } }");
rep("tab === '기록' ? this.schDocBlock(r) :", "tab === '기록' ? {} :");
fs.writeFileSync(TMP, h);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    await pg.route("**/app/cal.html*", (rt) => rt.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: h }));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    const F = () => pg.frames().find((f) => /app\/cal\.html/.test(f.url()));
    await pg.evaluate(() => { location.hash = "#/운영/일정"; }); await sleep(2500);
    if (!F()) throw new Error("일정 화면 프레임 없음 — 주소 확인");
    const nm = await F().evaluate(() => { const r = comp.schData()[0]; return r.name; });
    // 자료(예시) 하나의 태그에 이 일정 이름을 적어 관계 칸을 채움 — 예시 데이터만
    await pg.evaluate((nm) => { localStorage.setItem("hada-v3-files", JSON.stringify([{ id: "t-f1", name: "겨울 행사 안내문", kind: "공지", tags: "행사, " + nm, files: [{ id: "a", name: "안내문.pdf", type: "pdf", size: 1200, at: "2026.12.01 10:00" }, { id: "b", name: "신청서.hwp", type: "hwp", size: 800, at: "2026.12.01 10:05" }] }])); }, nm);
    await F().evaluate((nm) => { const r = comp.schData()[0]; comp.setState({ lx: Object.assign({}, comp.state.lx, { ed: Object.assign({}, (comp.state.lx || {}).ed, { [comp.rowKey(r)]: { prep: [{ name: "필기구", qty: 1 }, { name: "안내문 인쇄본", qty: 30 }], memo: "**준비 완료** 후 공지" } }) }) }); }, nm);
    await sleep(500);
    const res = {};
    // 표 첫 줄을 눌러 보조창(정보 탭)
    await F().evaluate(() => { const r = comp.schData()[0]; comp.setState({ row: 0, aside: true, none: false, dtab: 0 }); });
    await sleep(1200);
    res.rel = await F().evaluate(() => { const a = document.querySelector("aside[data-aside]"); return a ? (a.textContent.match(/관련 자료.{0,40}/) || ["없음"])[0] : "aside 없음"; });
    await pg.screenshot({ path: path.join(OUT, "emrel-1-rel.png") });
    // 기록 탭 = aside.doc
    await F().evaluate(() => comp.setState({ dtab: 1 })); await sleep(1200);
    res.doc = await F().evaluate(() => { const a = document.querySelector("aside[data-aside]"); return a ? [!!a.querySelector("[data-asdoc]"), !!a.querySelector("hada-doc"), a.textContent.slice(-120)] : "aside 없음"; });
    // 준비물 탭 = em.edit 선언 → 더하기
    await F().evaluate(() => comp.setState({ dtab: 2 })); await sleep(1200);
    res.editRows = await F().evaluate(() => document.querySelectorAll("aside input").length);
    const add = await F().evaluate(() => { const b = [...document.querySelectorAll("aside button")].find((x) => /준비물 추가/.test(x.textContent)); if (b) { b.click(); return true; } return false; }); await sleep(800);
    res.added = add; res.prep = await F().evaluate(() => { const r = comp.schData()[0]; return (r.prep || []).length; });
    await pg.screenshot({ path: path.join(OUT, "emrel-2-edit.png") });
    console.log(JSON.stringify(res));
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
