// 시안 시험(2-1-42): slogstd(?srv=0) 복사본에 임시로 명세 bulkAdd를 끼워 '여러 건 추가' 단계 창을 캡처. 메뉴 파일은 건드리지 않음 — 복사본은 docs/app/_tmp-bulk-slog.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-bulk-xlsx-test.cjs [출력폴더]   (브라우저 = /opt/pw-browsers/chromium · 예시 데이터만)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname), TMP = path.join(ROOT, "docs", "app", "_tmp-bulk-slog.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "slogstd.html"), "utf8");
const A = "    hooks: {\n      addRow:"; if (h.split(A).length !== 2) throw new Error("slogstd.html 끼울 자리를 못 찾음");
const SPEC = `    bulkAdd: { id: 'slogstd', title: '학습 기록 여러 건 추가', unit: '건', tplName: 'slog-template', max: 300,
      cols: [{ k: 'c0', t: '학생', req: true, syn: ['이름', '성명'], w: 110 }, { k: 'c1', t: '수업', w: 110 }, { k: 'c2', t: '날짜', req: true, syn: ['수업일'], w: 110 }, { k: 'c3', t: '교재', w: 120 }, { k: 'c4', t: '나간 단원', w: 120 }, { k: 'c6', t: '평가', w: 70 }],
      check: { c2: (v) => { const p = v.split(/[^0-9]+/).filter(Boolean); if (p.length !== 3 || p[0].length !== 4) return '날짜 꼴이 다름 (2026.12.10)'; return { v: p[0] + '.' + p[1].padStart(2, '0') + '.' + p[2].padStart(2, '0') }; }, c6: (v) => (['상', '중', '하'].includes(v) ? '' : '상 · 중 · 하') },
      key: (n) => [n.c0, n.c1, n.c2].join('|'), have: () => [],
      sample: [['예시 학생', '초등 수학A', '2026.12.10', '개념 수학 5-1', '3단원 분수', '상']],
      add: (list) => { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.add = (LX.add || []).slice(); list.forEach((n, i) => { this._nseq = (this._nseq || 0) + 1; LX.add.push({ nid: 'n-bk-' + Date.now().toString(36) + this._nseq, name: '기록' + (i + 1), status: '', c0: n.c0, c1: n.c1, c2: n.c2, c3: n.c3, c4: n.c4, c6: n.c6, c7: '예' }); }); this.setState({ lx: LX }); } },
`;
h = h.replace(A, SPEC + A);
fs.writeFileSync(TMP, h);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [];
  pg.on("pageerror", (e) => errs.push(String(e)));
  try {
    await pg.route("**/app/slogstd.html*", (rt) => rt.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: h }));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/수업/학습기록"; }); await sleep(1800);
    const F = () => pg.frames().find((f) => /app\/slogstd\.html/.test(f.url()));
    // 파일 대신 붙여넣기 글로 시작(엑셀에서 복사 = 탭 구분). 일부러 틀린 줄 · 같은 줄 · 이름 다른 열 이름 섞음
    const paste = "성명\t수업\t수업일\t교재\t나간 단원\t평가\n예시 학생1\t초등 수학A\t2026-12-10\t개념 수학 5-1\t3단원 분수\t상\n예시 학생2\t초등 수학A\t2026.12.11\t개념 수학 5-1\t4단원 소수\t중\n예시 학생3\t초등 영어B\t12월 12일\t리딩 스타트\tUnit 7\t하\n예시 학생1\t초등 수학A\t2026.12.10\t개념 수학 5-1\t3단원 분수\t상";
    await F().evaluate(() => comp.bulkOpen()); await sleep(600);
    await pg.screenshot({ path: path.join(OUT, "bulk-1-drop.png") });
    await F().evaluate((t) => comp.bulkText(t, "붙여넣은 글"), paste); await sleep(400);
    await F().evaluate(() => comp.bulkSet({ step: 2 })); await sleep(600);
    await pg.screenshot({ path: path.join(OUT, "bulk-2-map.png") });
    await F().evaluate(() => comp.bulkSet({ step: 3 })); await sleep(600);
    await pg.screenshot({ path: path.join(OUT, "bulk-3-check.png") });
    const j = await F().evaluate(() => comp.bulkJudge(comp.bulkW()).map((x) => x.kind + ":" + JSON.stringify(x.e)));
    console.log("judge=" + JSON.stringify(j)); console.log("errors=" + JSON.stringify(errs));
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
