// 시안 시험(2-3-22 ⑱ calc): 학교 › 시험성적(schexamstd) 화면을 불러올 때만 SPEC() 끝에 계산 칸 둘을 끼워 캡처 — 메뉴 파일은 안 건드림(임시 가로채기, 파일 쓰기 없음)
// 실행: node tools/parts/drafts/261213-calc-test.cjs [출력폴더]   (브라우저 = require('playwright') 기본 chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname);
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "schexamstd.html"), "utf8");
const A = "    return (this._spX = s); }\n  // 학년 보조창";
if (h.split("    return (this._spX = s); }").length < 2) throw new Error("끼울 자리를 못 찾음");
const B = "    return (this._spX = s); }";
const first = h.indexOf(B);
// 시험용 칸(예시 값만): 만점 100(고정) · 평균 ÷ 만점 = % · 평균 구간 글 · 응시 + 평균 합(보이는 합계 예)
const ADD = [
  "    s.cols = this.cxCols(s.cols.concat([",
  "      { name: '만점(시험용)', type: 'text', get: () => 100 },",
  "      { name: '평균 %', type: 'text', calc: { op: 'ratio', of: ['평균', '만점(시험용)'], pct: true, round: 0, unit: '%' } },",
  "      { name: '평균 구간', type: 'text', calc: { op: 'band', of: ['평균'], bands: [[90, '1등급'], [80, '2등급'], [70, '3등급'], [60, '4등급'], [0, '5등급']], below: '' } },",
  "      { name: '응시+평균', type: 'text', calc: { op: 'sum', of: ['응시', '평균'], empty: '-' } }]));",
  ""].join("\n");
h = h.slice(0, first) + ADD + h.slice(first);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 2400, height: 760 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = []; let bad = 0;
  const ok = (c, m) => { if (!c) { bad++; console.log("✗ " + m); } else console.log("✓ " + m); };
  try {
    await pg.route("**/app/schexamstd.html*", (rt) => rt.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: h }));
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/학교/시험성적"; }); await sleep(2500);
    const F = () => pg.frames().find((f) => /app\/schexamstd\.html/.test(f.url())), ev = (fn, a) => F().evaluate(fn, a);
    // ① 계산 칸 값 = 손으로 같은 식으로 센 값
    const t = await ev(() => { const C = comp.COLS(0), g = (n) => C.find((c) => c.name === n); return { names: C.map((c) => c.name), ro: ['평균 %', '평균 구간', '응시+평균'].map((n) => g(n) && g(n).ro), rows: comp.rows().map((r) => ['평균', '응시', '평균 %', '평균 구간', '응시+평균'].map((n) => g(n).get(r))) }; });
    ok(t.names.includes("평균 %") && t.ro.every((v) => v === true), "계산 칸 셋이 표 칸에 들어옴 + 읽기 전용(ro)");
    const done = t.rows.filter((x) => x[0] !== "" && x[0] != null), todo = t.rows.filter((x) => x[0] === "" || x[0] == null);
    ok(done.length > 0, "끝난 시험 줄 " + done.length + " · 아직 안 본 줄 " + todo.length);
    const band = (v) => (v >= 90 ? "1등급" : v >= 80 ? "2등급" : v >= 70 ? "3등급" : v >= 60 ? "4등급" : "5등급");
    ok(done.every((x) => x[2] === Math.round(+x[0] / 100 * 100) + "%" && x[3] === band(+x[0]) && +x[4] === +x[0] + +x[1]), "끝난 줄: % · 구간 · 합이 손으로 센 값과 같음");
    ok(todo.every((x) => x[2] === "" && x[3] === "" && +x[4] === +x[1]), "안 본 줄: 평균이 비면 비율 · 구간은 빈 글, 합은 있는 칸만(응시)");
    console.log("   예: " + JSON.stringify(done.slice(0, 3)) + " / " + JSON.stringify(todo.slice(0, 2)));
    await pg.screenshot({ path: path.join(OUT, "261213-calc-1-table.png") });
    // ② 부품 함수 단독 시험(규칙표)
    const u = await ev(() => { const f = (S, v) => comp.cxCalc(S, v), n = (x) => comp.cxNum(x), errs = [];
      const bad = (C) => { try { comp.cxCols(C); return ""; } catch (e) { return e.message; } };
      return {
        sum: f({ op: "sum" }, [1, null, 3]), avg: f({ op: "avg", round: 1 }, [88, 77, 93]), avg0: f({ op: "avg", round: 0 }, [88, 77]), min: f({ op: "min" }, [4, 2]), max: f({ op: "max" }, [4, 2, null]), cnt: f({ op: "count" }, [null, 5, 6]), cnt0: f({ op: "count" }, [null]),
        empty: f({ op: "avg", empty: "-" }, [null, null]), min2: f({ op: "avg", min: 2, empty: "x" }, [80, null]), wavg: f({ op: "wavg", w: [1, 3], round: 1 }, [80, 100]), diff: f({ op: "diff" }, [90, 70]), diffN: f({ op: "diff", empty: "?" }, [90, null]),
        pct: f({ op: "ratio", pct: true }, [12, 240]), pct0: f({ op: "ratio", pct: true, empty: "" }, [12, 0]), ratio: f({ op: "ratio", round: 2 }, [1, 3]), band: f({ op: "band", bands: [[96, "1등급"], [89, "2등급"], [0, "5등급"]] }, [92]), bandLow: f({ op: "band", bands: [[60, "통과"]], below: "미달" }, [30]),
        unit: f({ op: "avg", round: 0, unit: "점" }, [88, 89]), n1: n("88점"), n2: n("2등급"), n3: n(""), n4: n("가나"), n5: n(null),
        e1: bad([{ name: "a", calc: { op: "foo", of: ["b"] } }, { name: "b" }]), e2: bad([{ name: "a", calc: { op: "sum", of: ["없음"] } }]), e3: bad([{ name: "a", calc: { op: "ratio", of: ["b"] } }, { name: "b" }]), e4: bad([{ name: "a", calc: { op: "sum", of: ["a"] } }]),
        sumF: f({ op: "sum" }, [33.3, 66.6]), sumF2: f({ op: "sum" }, [0.1, 0.2]), diffF: f({ op: "diff" }, [0.3, 0.1]), sumR: f({ op: "sum", round: 3 }, [33.3, 66.6]), avgN: f({ op: "avg" }, [0.1, 0.2]), n6: n("1,234"), n7: n("1e3"), n8: n("１２"), n9: n("2026-03-01"), n10: n("-5.5점"), fn: comp.cxFn({ op: "avg", round: 1, empty: "-" })(["2", "3", "", "1"]), fnE: comp.cxFn({ op: "avg", round: 1, empty: "-" })([]) }; });
    const want = { sum: 4, avg: "86.0", avg0: "83", min: 2, max: 4, cnt: 2, cnt0: "", empty: "-", min2: "x", wavg: "95.0", diff: 20, diffN: "?", pct: "5.0", pct0: "", ratio: "0.33", band: "2등급", bandLow: "미달", unit: "88점", n1: 88, n2: 2, n3: null, n4: null, n5: null, fn: "2.0", fnE: "-" };
    // avg0: 82.5 → Math.round = 83 · unit: 88.5 → 89점(반올림)
    want.unit = "89점"; Object.assign(want, { sumF: 99.9, sumF2: 0.3, diffF: 0.2, sumR: "99.900", avgN: 0.15, n6: 1234, n7: 13, n8: null, n9: null, n10: -5.5 }); Object.keys(want).forEach((k) => ok(u[k] === want[k], "단독 " + k + " = " + JSON.stringify(u[k]) + (u[k] === want[k] ? "" : " (기대 " + JSON.stringify(want[k]) + ")")));
    ["e1", "e2", "e3", "e4"].forEach((k) => ok(/계산 칸 a: /.test(u[k]), "명세 오류 " + k + ": " + u[k]));
    // ③ 다른 탭(모의고사)에서도 같은 칸 · 줄 수는 부모(계산 칸 없는 판)와 같음
    await ev(() => { const T = comp.SPEC().tabs; return T && T.length; });
    const n0 = await ev(() => comp.rows().length); ok(n0 > 0, "줄 수 " + n0 + " (계산 칸은 줄을 안 바꿈)");
    await F().evaluate(() => { const b = [...document.querySelectorAll("button, [role=tab], div")].find((x) => x.children.length < 4 && /^\s*모의고사\s*\d*\s*$/.test(x.textContent)); if (b) b.click(); }); await sleep(1200);
    await pg.screenshot({ path: path.join(OUT, "261213-calc-2-mock-tab.png") });
    console.log("log=" + JSON.stringify(log)); ok(!log.length, "페이지 오류 없음");
  } finally { await b.close(); srv.close(); }
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
