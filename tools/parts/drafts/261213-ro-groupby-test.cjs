// 시안 시험(2-1-60): 설정 › 옵션(optstd) ?srv=0 화면에 임시로 명세 readOnly(이유 · 가는 곳) · cols[].readOnly · tabs[].groupBy를 켜 캡처. 메뉴 파일 · docs/app 안 건드림(브라우저 안에서만 SPEC을 덧씌움)
// 실행: node tools/parts/drafts/261213-ro-groupby-test.cjs [출력폴더]   (브라우저 = playwright 기본 chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  try {
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/설정/옵션"; }); await sleep(2500);
    const F = () => pg.frames().find((f) => /app\/optstd\.html/.test(f.url()));
    const ev = (fn, a) => F().evaluate(fn, a);
    const n0 = await ev(() => ({ rows: comp.rows().length, tabs: comp.SPEC().tabs.map((t) => t.label), noAdd: comp.permOf().make.v, edit: comp.permOf().edit.v }));
    console.log("① 처음:", JSON.stringify(n0)); await pg.screenshot({ path: path.join(OUT, "261213-ro-0-before.png") });
    // 덧씌움: readOnly { why, go } + 칸 readOnly + 둘째 탭 groupBy(첫 문자 칸 기준)
    await ev(() => { const o = comp.SPEC.bind(comp); const col0 = o().cols[0].key; comp.SPEC = () => { const P = o(); return Object.assign({}, P, { noAdd: undefined, perm: undefined, readOnly: { why: '옵션 값은 설정 › 옵션에서만 고칩니다', go: { menu: ["설정", "옵션"], label: "설정 › 옵션에서 고치기" } },
        cols: P.cols.map((c, i) => i === 0 ? Object.assign({}, c, { readOnly: { why: '이 칸은 옵션 설정에서 따라옴' } }) : c),
        tabs: P.tabs.map((t, i) => Object.assign({}, t, { groupBy: { by: P.cols[1] ? P.cols[1].key : P.cols[0].key, count: undefined, t: '묶인 옵션' } })) }); }; comp.setState({}); });
    await ev(() => { const j = comp.TL().findIndex((x, i) => comp.tabOf(i)); comp.setState({ stab: j }); }); await sleep(1200);
    const dbg = await ev(() => ({ TL: comp.TL(), st: comp.state.stab, tabsLen: comp.SPEC().tabs.length })); console.log("TL", JSON.stringify(dbg));
    const n1 = await ev(() => { const P = comp.permOf(); const j = comp.TL().findIndex((x, i) => comp.tabOf(i)), t0 = comp.tabRows(comp.rows(j).filter((r) => !r.draft), j); const col0 = comp.COLS(0)[0]; return { make: P.make, edit: P.edit, trash: P.trash, editNo: comp.editNo(), tabJ: j, 원래: comp.rows(j).filter((r) => !r.draft && comp.tabOf(j) && r.status === comp.tabOf(j).status).length, tab0Rows: t0.length, grouped: t0.filter((r) => r.grp).length, sample: t0.slice(0, 3).map((r) => [r.k0, r.ro, r.grp && r.grp.t]), colNo: comp.edXOf({ k0: 'x' }, col0.name, null) }; });
    console.log("② 읽기 전용 · 묶음:", JSON.stringify(n1)); await pg.screenshot({ path: path.join(OUT, "261213-ro-1-readonly-groupby.png") });
    console.log("log=" + JSON.stringify(log));
  } finally { await b.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
