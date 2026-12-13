// 시안 시험(2-1-55): slogstd(?srv=0) 복사본에 임시로 명세 findAdd를 끼워 '찾아 추가하기' 단계 창(찾기 → 확인+일으키는 것 → 반 배정)을 캡처. 메뉴 파일은 건드리지 않음 — 복사본은 docs/app/_tmp-find-slog.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-find-add-test.cjs [출력폴더]   (브라우저 = playwright 기본 · 예시 데이터만)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname), TMP = path.join(ROOT, "docs", "app", "_tmp-find-slog.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "slogstd.html"), "utf8");
const A = "    hooks: {\n      addRow:"; if (h.split(A).length !== 2) throw new Error("slogstd.html 끼울 자리를 못 찾음");
const SPEC = `    findAdd: { id: 'slogstd', title: '교재 찾아 추가', noun: '교재', unit: '권', pick: true,
      src: () => [{ nid: 'b1', 이름: '개념 수학 5-1', 출판사: '예시출판', 학년: '초5' }, { nid: 'b2', 이름: '개념 수학 5-2', 출판사: '예시출판', 학년: '초5' }, { nid: 'b3', 이름: '문제 수학 6-1', 출판사: '샘플교육', 학년: '초6' }, { nid: 'b4', 이름: '영어 독해 기초', 출판사: '샘플교육', 학년: '중1' }, { nid: 'b5', 이름: '과학 탐구 5', 출판사: '예시출판', 학년: '초5' }],
      line: { t: '{이름}', s: '{출판사} · {학년}' }, search: { by: ['이름', '출판사'], ph: '교재 이름이나 출판사' }, have: () => ['b5'],
      assign: { to: '반', opts: () => ['초등 수학A', '초등 수학B', '중등 영어A'] },
      impact: [{ t: '교재 {n}{unit}이 {to}의 교재 목록에 올라갑니다' }, { t: '{to} 학생 화면의 진도 선택에 나타납니다', s: '이미 있는 진도 기록은 그대로' }],
      add: (list, o) => { this._fndGot = { n: list.length, to: o.toT }; } },
`;
h = h.replace(A, SPEC + A);
fs.writeFileSync(TMP, h);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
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
    await F().evaluate(() => comp.findOpen()); await sleep(600);
    await F().evaluate(() => comp.findSet({ q: '수학' })); await sleep(300);
    await F().evaluate(() => { const H = comp.findHits(comp.findW()); comp.findSet({ sel: [H.list[0].k, H.list[2].k] }); }); await sleep(500);
    await pg.screenshot({ path: path.join(OUT, "261213-find-1-search.png") });
    await F().evaluate(() => comp.findSet({ step: 2 })); await sleep(500);
    await pg.screenshot({ path: path.join(OUT, "261213-find-2-confirm.png") });
    await F().evaluate(() => comp.findSet({ step: 3, vals: { to: '초등 수학A' } })); await sleep(500);
    await pg.screenshot({ path: path.join(OUT, "261213-find-3-assign.png") });
    const side = await F().evaluate(() => JSON.stringify(comp.findImpact(comp.findD(), comp.findPicked(comp.findW()), '초등 수학A')));
    await F().evaluate(() => comp.findRun()); await sleep(300);
    const got = await F().evaluate(() => JSON.stringify(comp._fndGot)); const closed = await F().evaluate(() => !comp.findW());
    console.log("impact=" + side); console.log("add=" + got + " closed=" + closed); console.log("errors=" + JSON.stringify(errs));
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
