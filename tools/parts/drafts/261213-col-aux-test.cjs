// 시안 시험(2-1-61 col-aux): 일정(cal) ?srv=0 복사본에 임시로 cols[] 보조 키(norm · alias · posOnly · rule · fmt · upload)를 켜 캡처. 메뉴 파일은 안 건드림 — 복사본 docs/app/_tmp-colaux-cal.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-col-aux-test.cjs [출력폴더 = S-261213-col-aux]   (브라우저 = playwright 기본 chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname), TMP = path.join(ROOT, "docs", "app", "_tmp-colaux-cal.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "cal.html"), "utf8");
if (h.split("    cols: [\n").length !== 2) throw new Error("cols 자리 없음");
h = h.replace("    cols: [\n", [
  "    cols: [",
  "      { name: '시험 호실', type: 'text', key: 'place', norm: ['nospace', 'upper'], alias: { '본관': ['main', '본관3층'], '별관': ['annex'] }, rule: { re: /^[^!]+$/, msg: '! 는 쓸 수 없습니다' } },",
  "      { name: '시험 금액', type: 'num', get: () => (typeof window !== 'undefined' && window.__amt) || '', set: (r, v) => { window.__amt = v; }, norm: 'num', posOnly: true, fmt: 'won' },",
  "      { name: '시험 첨부', type: 'text', get: () => '', set: () => {}, upload: { accept: ['pdf', 'hwp'], maxMB: 20 } },",
  ""].join("\n"));
h = h.replace("    view: 3,", "    view: 0,");
fs.writeFileSync(TMP, h);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  try {
    await pg.route("**/app/cal.html*", (rt) => rt.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: h }));
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/운영/일정"; }); await sleep(2500);
    const F = () => pg.frames().find((f) => /app\/cal\.html/.test(f.url())), ev = (fn, a) => F().evaluate(fn, a);
    const chk = (a, v) => ev(([a, v]) => { const c = comp.COLS().find((x) => x.name === a); return JSON.stringify(comp.ceCheck(c.key || '', a, v, [])); }, [a, v]);
    console.log("① norm·alias 호실:", await chk("시험 호실", " main "), await chk("시험 호실", " annex"), await chk("시험 호실", "a 101"));
    console.log("② rule 호실:", await chk("시험 호실", "b!1"));
    console.log("③ norm num + posOnly 금액:", await chk("시험 금액", "1,234,000"), await chk("시험 금액", "-5"), await chk("시험 금액", "열"));
    console.log("④ fmt auxFmt:", await ev(() => [comp.auxFmt("시험 금액", 1234000), comp.COLS().find((c) => c.name === "시험 금액").numUnit]));
    console.log("⑤ upload 안내:", await ev(() => comp.auxUploadTip("시험 첨부")), "| 선언 없는 칸:", await ev(() => comp.auxUpload("일정", () => {})));
    console.log("⑥ 보조 키 없는 칸은 그대로:", await ev(() => JSON.stringify(comp.auxCheck("name", "일정", "x")) ));
    const r0 = await ev(() => { const r = comp.rows().find((x) => !x.draft); return { key: comp.rowKey(r), place: r.place }; });
    const open = (a) => ev(([k, a]) => { const r = comp.rows().find((x) => comp.rowKey(x) === k); const el = document.querySelector("[data-colid]") || document.body; comp.ceOpen({ anchor: el, target: el }, r, a); return !!comp.state.ce; }, [r0.key, a]);
    // 캡처 1: 호실 칸 입력창 — 'main' 입력 → 확정 시 '본관'으로 정리
    console.log("열림:", await open("시험 호실")); await sleep(600);
    await ev(() => comp.setState({ cv: " main " })); await sleep(300);
    await pg.screenshot({ path: path.join(OUT, "colaux-1-norm-alias.png") });
    await ev(() => comp.ceCommit()); await sleep(600);
    console.log("저장 뒤 장소:", await ev((k) => (comp.rows().find((x) => comp.rowKey(x) === k) || {}).place, r0.key));
    // 캡처 2: 금액 칸 — 음수 입력 → 막는 글
    console.log("열림:", await open("시험 금액")); await sleep(600);
    await ev(() => comp.setState({ cv: "-5" })); await ev(() => comp.ceCommit()); await sleep(500);
    console.log("막힘:", await ev(() => ({ err: comp.state.cvErr || "", open: !!comp.state.ce })));
    await pg.screenshot({ path: path.join(OUT, "colaux-2-posonly-err.png") });
    console.log("log=" + JSON.stringify(log));
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
