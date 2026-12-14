// 시안 시험(2-1-37): 일정(cal) ?srv=0 복사본에 임시로 add · edit · cols[].opts{refSrc,group} · type:'range'를 켜 캡처. 메뉴 파일은 안 건드림 — 복사본 docs/app/_tmp-aor-cal.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-add-opts-range-test.cjs [출력폴더]   (브라우저 = /opt/pw-browsers/chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname), TMP = path.join(ROOT, "docs", "app", "_tmp-aor-cal.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "cal.html"), "utf8");
const rep = (a, b) => { if (h.split(a).length !== 2) throw new Error("끼울 자리 없음: " + a.slice(0, 40)); h = h.replace(a, b); };
// ⑤ 추가 · 고침 선언 + ⑥ 옵션 읽기 + ⑦ 기간 칸 — 예시 명세 한 벌
rep("    rows: () => this.schData(),\n", [
  "    rows: () => this.schData(),",
  "    add: { defaults: () => ({ place: '본관 3층' }), open: (init) => { window.__opened = init; }, msg: '일정을 하나 추가합니다 — 장소는 본관 3층이 처음 값' },",
  "    edit: { cols: ['종류', '일시', '기간', '장소', '과목'], msg: '대상은 일정 보조창에서만 고칩니다', validate: (r, next) => (next.place && /금지/.test(next.place) ? '쓸 수 없는 장소입니다' : '') },",
  ""].join("\n"));
rep("    cols: [\n", "    cols: [\n      { name: '기간', type: 'range', from: '날짜', to: '끝 날', st: '시작', et: '끝' },\n      { name: '과목', type: 'sel', ro: false, get: () => (typeof window !== 'undefined' && window.__subj) || '', set: (r, v) => { window.__subj = v; }, opts: { refSrc: { scr: 'examstd', col: '과목', group: '영역' } } },\n");
h = h.replace("addRow: (init) => this.schAdd(init), ", "");   // 화면 손글 addRow를 떼고 add.open이 맡게
if (h.split("    view: 3,").length !== 2) throw new Error("view 자리 없음"); h = h.replace("    view: 3,", "    view: 0,");   // 시험은 표 보기로 시작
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
    await pg.addInitScript(() => { try { localStorage.setItem("hada-v3-screen-examstd", JSON.stringify({ s: { lx: { add: [
      { nid: "t1", name: "중간고사", c0: "정기", c1: "수학", c2: "수리" }, { nid: "t2", name: "기말고사", c0: "정기", c1: "미적분", c2: "수리" },
      { nid: "t3", name: "수행", c0: "수행", c1: "국어", c2: "언어" }, { nid: "t4", name: "듣기", c0: "수행", c1: "영어", c2: "외국어" }] } } })); } catch (e) { /* 저장 못 해도 계속 */ } });
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/운영/일정"; }); await sleep(2000);
    const F = () => pg.frames().find((f) => /app\/cal\.html/.test(f.url()));
    const ev = (fn, a) => F().evaluate(fn, a);
    await sleep(600);
    // ⑦ 기간 칸: 값 글 → 입력창(hada-range 두 줄) → 저장 → 날짜 · 끝 날 · 시작 · 끝 칸이 따라 바뀜
    const r0 = await ev(() => { const r = comp.rows().find((x) => x.date && !x.draft); return { name: r.name, key: comp.rowKey(r), text: comp.COLS().find((c) => c.name === "기간").get(r), date: r.date, end: r.end, st: r.st, et: r.et }; });
    console.log("⑦-1 처음:", JSON.stringify(r0));
    const open = (a) => ev(([k, a]) => { const r = comp.rows().find((x) => comp.rowKey(x) === k); const el = document.querySelector('[data-colid]') || document.body; comp.ceOpen({ anchor: el, target: el }, r, a); return !!comp.state.ce; }, [r0.key, a]);
    console.log("⑦-2 입력창 열림:", await open("기간")); await sleep(700);
    console.log("⑦-3 hada-range 두 줄:", await ev(() => { const e = document.querySelector("hada-range[data-cerg]"); return e ? { single: e.hasAttribute("single"), notime: e.getAttribute("notime"), value: e.getAttribute("value") } : null; }));
    await pg.screenshot({ path: path.join(OUT, "aor-1-range-editor.png") });
    await ev(() => { comp.setState({ cv: "2026.12.20 09:00 ~ 2026.12.22 18:30" }); comp.ceCommit(); }); await sleep(800);
    console.log("⑦-4 저장 뒤:", JSON.stringify(await ev((k) => { const r = comp.rows().find((x) => comp.rowKey(x) === k) || comp.rows()[0]; return { text: comp.COLS().find((c) => c.name === "기간").get(r), date: r.date, end: r.end, st: r.st, et: r.et, name: r.name }; }, r0.key)));
    console.log("⑦-5 끝이 앞이면:", await ev(() => JSON.stringify(comp.rngCheck(comp.rngCol("기간")._rg, "2026.12.20 ~ 2026.12.19"))));
    await ev(() => { comp.setState({ ce: null }); }); await sleep(200);
    // ⑥ 옵션 목록 읽기: 다른 화면(시험 examstd) 과목 줄 + 영역 묶음 머리
    console.log("⑥-1 목록:", JSON.stringify(await ev(() => comp.COLS().find((c) => c.name === "과목").opts())));
    console.log("⑥-2 묶음:", JSON.stringify(await ev(() => ["수학", "국어", "영어", "없는값"].map((x) => comp.optGroup("과목", x)))));
    console.log("⑥-3 입력창 열림:", await open("과목")); await sleep(700);
    await pg.screenshot({ path: path.join(OUT, "aor-2-opts-group.png") });
    await ev(() => { comp.setState({ ce: null }); }); await sleep(200);
    // ⑤ 추가 · 고침: add.defaults · addTip · edit.cols(대상은 못 고침) · edit.validate
    console.log("⑤-1 addTip:", await ev(() => { const v = {}; comp.renderVals(); return comp.SPEC().add.msg; }));
    console.log("⑤-2 add.defaults:", JSON.stringify(await ev(() => comp.decDefs())));
    console.log("⑤-3 edXOf 대상(막힘):", await ev(() => comp.edXOf(comp.rows()[0], "대상")), "| 장소:", await ev(() => comp.edXOf(comp.rows()[0], "장소")));
    console.log("⑤-4 validate:", await ev(() => comp.rowRule(comp.rows()[0], { place: "금지 구역" }, {})), "|", JSON.stringify(await ev(() => comp.rowRule(comp.rows()[0], { place: "별관" }, {}))));
    await ev(() => { comp.addNew(null, {}); }); await sleep(500);
    console.log("⑤-5 add.open(함수)이 맡음:", JSON.stringify(await ev(() => ({ opened: !!window.__opened, draft: !((comp.state.lx || {}).add || []).some((x) => x.draft) }))));
    await ev(() => { comp.SPEC().add.open = 'aside'; comp.addNew(null, {}); }); await sleep(900);
    console.log("⑤-6 add.open='aside' → 보조창 새 줄 + defaults:", JSON.stringify(await ev(() => { const A = (comp.state.lx || {}).add || [], d = A.find((x) => x.draft); return d ? { place: d.place, kind: d.kind } : { n: A.length, nwId: comp.state.nwId || null, aside: !!comp.state.aside, opened: !!window.__opened, open: typeof comp.decOpen() }; })));
    await pg.screenshot({ path: path.join(OUT, "aor-3-add-edit.png") });
    console.log("log=" + JSON.stringify(log));
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
