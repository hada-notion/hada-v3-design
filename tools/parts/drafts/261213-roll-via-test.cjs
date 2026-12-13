// 시안 시험(2-1-62 ⑭ roll · via): 라이브러리 › 자료(materialstd, 운영 자료와 같은 files-block 변형)에 roll 칸 셋, 라이브러리 › 진도(prog)에 via 칸을 화면이 열린 뒤 SPEC() 객체에 임시로 끼워 캡처 — 메뉴 파일 안 건드림
// 실행: node tools/parts/drafts/261213-roll-via-test.cjs [출력폴더]   (브라우저 = require('playwright') 기본 chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 2800, height: 640 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = []; let bad = 0;
  const ok = (c, m) => { if (!c) { bad++; console.log("✗ " + m); } else console.log("✓ " + m); };
  try {
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    const go = async (hash, re) => { await pg.evaluate((h) => { location.hash = h; }, hash); await sleep(2500); return pg.frames().find((f) => re.test(f.url())); };
    const tab = (F) => F.evaluate(() => { const b = [...document.querySelectorAll("button, [role=tab], div")].find((x) => x.children.length < 4 && /^\s*(전체|목록|진도)\s*\d*\s*$/.test(x.textContent)); if (b) b.click(); return !!b; });
    // ① 운영 › 자료 — roll 셋
    let F = await go("#/라이브러리/자료", /app\/materialstd\.html/);
    const r1 = await F.evaluate(() => { const P = comp.SPEC(); P.view = 0; P.cols = comp.cxCols(P.cols.concat([
      { name: '파일 수(시험용)', type: 'text', roll: { from: 'files', agg: 'count' } },
      { name: '총 크기(시험용)', type: 'text', roll: { from: 'files', agg: 'sum', key: 'size', fmt: 'size', empty: '-' } },
      { name: '마지막 올린 때(시험용)', type: 'text', roll: { from: 'files', agg: 'max', key: 'at', fmt: 'date', empty: '-' } }])); comp.setState({ _x: Date.now() });
      const C = comp.COLS(0), g = (n) => C.find((c) => c.name === n); return { ro: ['파일 수(시험용)', '총 크기(시험용)', '마지막 올린 때(시험용)'].map((n) => g(n).ro), rows: comp.rows().map((r) => ({ n: (r.files || []).length, sz: (r.files || []).reduce((s, f) => s + (+f.size || 0), 0), last: (r.files || []).map((f) => String(f.at)).sort().pop() || '', mt: comp.mtSize(r.files.reduce((s, f) => s + (+f.size || 0), 0)), got: ['파일 수(시험용)', '총 크기(시험용)', '마지막 올린 때(시험용)'].map((n) => g(n).get(r)) })) }; });
    await tab(F); await sleep(1000);
    ok(r1.ro.every((v) => v === true) && r1.rows.length > 0, "roll 칸 셋 들어옴 · 읽기 전용 · 줄 " + r1.rows.length);
    ok(r1.rows.every((x) => x.got[0] === x.n), "파일 수 = files.length (0도 0)");
    ok(r1.rows.every((x) => x.got[1] === (x.n ? x.mt : "-")), "총 크기 = 손글 mtSize 합과 같음(없으면 '-')");
    ok(r1.rows.every((x) => x.got[2] === (x.last ? x.last.slice(0, 10).replace(/-/g, ".") : "-")), "마지막 올린 때 = 가장 늦은 날(없으면 '-')");
    console.log("   예: " + JSON.stringify(r1.rows.slice(0, 3).map((x) => x.got)));
    await pg.screenshot({ path: path.join(OUT, "261213-roll-1-files.png") });
    // ② 라이브러리 › 진도 — via
    F = await go("#/라이브러리/진도", /app\/prog\.html/);
    const r2 = await F.evaluate(() => { const P = comp.SPEC(); P.view = 0; P.cols = comp.cxCols(P.cols.concat([
      { name: '과목(시험용)', type: 'text', get: (r) => r.subject || '' },
      { name: '영역(시험용)', type: 'text', via: { from: '과목(시험용)', opt: '과목', key: 'p' } }])); comp.setState({ _x: Date.now() });
      const C = comp.COLS(0), g = (n) => C.find((c) => c.name === n); return { ro: g('영역(시험용)').ro, rows: comp.rows().map((r) => [g('과목(시험용)').get(r), g('영역(시험용)').get(r), comp.progArea(r.subject)]) }; });
    await tab(F); await sleep(1000);
    ok(r2.ro === true && r2.rows.length > 0, "via 칸 들어옴 · 읽기 전용 · 줄 " + r2.rows.length);
    ok(r2.rows.every((x) => x[1] === x[2]), "영역 = 손글 progArea와 같음 · 예 " + JSON.stringify(r2.rows.slice(0, 3)));
    ok(r2.rows.some((x) => x[1]), "영역이 비지 않은 줄이 있음");
    await pg.screenshot({ path: path.join(OUT, "261213-via-2-prog.png") });
    // ③ 단독 + 명세 오류
    const u = await F.evaluate(() => { const bad = (C) => { try { comp.cxCols(C); return ""; } catch (e) { return e.message; } };
      const R = (S, a) => comp.cxRoll(S, { f: { x: a } });
      return { cnt0: R({ from: 'x', agg: 'count' }, []), cntU: R({ from: 'x', agg: 'count', unit: '개' }, [1, 2]), min: R({ from: 'x', agg: 'min', key: 'v' }, [{ v: 5 }, { v: 2 }]), last: R({ from: 'x', agg: 'last' }, ['a', 'b']), maxS: R({ from: 'x', agg: 'max' }, ['2026-01-02', '2026-03-01']), emp: R({ from: 'x', agg: 'sum', empty: '-' }, []), sz: comp.cxFmt(1258291, 'size'),
        via0: comp.cxVia({ opt: '과목', empty: '?' }, ''), viaNo: comp.cxVia({ opt: '과목', empty: '?' }, '없는과목'),
        e1: bad([{ name: 'a', roll: { agg: 'count' } }]), e2: bad([{ name: 'a', roll: { from: 'x', agg: 'avg' } }]), e3: bad([{ name: 'a', roll: { from: 'x', agg: 'sum', fmt: 'zz' } }]), e4: bad([{ name: 'a', via: { from: '없음', opt: '과목' } }]), e5: bad([{ name: 'b' }, { name: 'a', via: { from: 'b' } }]) }; });
    const want = { cnt0: 0, cntU: "2개", min: 2, last: "b", maxS: "2026-03-01", emp: "-", sz: "1.2MB", via0: "?", viaNo: "?" };
    Object.keys(want).forEach((k) => ok(u[k] === want[k], "단독 " + k + " = " + JSON.stringify(u[k])));
    ["e1", "e2", "e3", "e4", "e5"].forEach((k) => ok(/계산 칸 a: /.test(u[k]), "명세 오류 " + k + ": " + u[k]));
    console.log("log=" + JSON.stringify(log)); ok(!log.length, "페이지 오류 없음");
  } finally { await b.close(); srv.close(); }
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
