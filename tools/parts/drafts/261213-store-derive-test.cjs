// 시안 시험(2-1-35): 일정(cal) 화면 ?srv=0 복사본에 임시로 store · cols[].derive · status.byDate를 켜 저장 · 되돌리기 · 상태 계산을 캡처. 메뉴 파일은 안 건드림 — 복사본 docs/app/_tmp-store-cal.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-store-derive-test.cjs [출력폴더]   (브라우저 = /opt/pw-browsers/chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname), TMP = path.join(ROOT, "docs", "app", "_tmp-store-cal.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "cal.html"), "utf8");
const A = "    rows: () => this.schData(),\n";
if (h.split(A).length !== 2) throw new Error("cal.html 끼울 자리를 못 찾음");
// 예시 명세 한 벌: 저장(store) + 상태 규칙(status.byDate · map) + 계산 칸 둘(derive)
h = h.replace(A, [
  "    rows: () => this.stoRows(),",
  "    store: { key: 'hada-v3-test-store', undoKey: '__ts', seed: () => this.schData0(), mask: { fields: ['who'], roles: ['강사'], keep: 2 } },",
  "    status: { byDate: { from: 'date', to: 'end', single: true, before: '다가오는', during: '다가오는', after: '지난' }, map: { to: { '지난': '끝남' }, other: null } },",
  ""].join("\n"));
// 칸 두 개 더함(derive) — 마지막 칸 앞
const C = "    cols: [\n";
if (h.split(C).length < 2) throw new Error("cols 자리 없음");
h = h.replace(C, C + "      { name: 'D-day', type: 'text', derive: (r, T) => { const d = T.days(T.today, T.date(r.date)); return d == null ? '' : d === 0 ? '오늘' : d > 0 ? 'D-' + d : 'D+' + (-d); } },\n      { name: '상태 계산', type: 'text', derive: (r) => r.status || '' },\n");
if (h.split("    view: 3,").length !== 2) throw new Error("view 자리 없음"); h = h.replace("    view: 3,", "    view: 0,");   // 시험은 표 보기로 시작(계산 칸이 보이게)
fs.writeFileSync(TMP, h);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  try {
    await pg.route("**/app/cal.html*", (rt) => rt.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: h }));
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/운영/일정"; }); await sleep(2000);
    const F = () => pg.frames().find((f) => /app\/cal\.html/.test(f.url()));
    const ev = (fn, a) => F().evaluate(fn, a);
    const st0 = await ev(() => ({ n: comp.rows().length, key: localStorage.getItem("hada-v3-test-store") ? JSON.parse(localStorage.getItem("hada-v3-test-store")).length : -1, rows: comp.rows().slice(0, 8).map((r) => [r.name, r.date, r.status, comp.COLS(0).find((c) => c.name === "D-day").get(r), r.who]) }));
    console.log("① 처음(예시 → 저장):", JSON.stringify(st0));
    await pg.screenshot({ path: path.join(OUT, "store-1-table-derive.png") });
    // 저장 · 되돌리기: 줄 하나 지움(공용 휴지통 길) → 알림 → 저장에 옮김 → Ctrl+Z
    const n0 = st0.n;
    const del = await ev(() => { const r = comp.rows()[0]; const nm = r.name; comp.libAct ? comp.libAct('del', [nm]) : null; return nm; }); await sleep(900);
    const st1 = await ev((nm) => ({ rows: comp.rows().length, saved: JSON.parse(localStorage.getItem("hada-v3-test-store")).length, gone: !comp.rows().some((r) => r.name === nm) }), del);
    console.log("② 지움:", del, JSON.stringify(st1)); await pg.screenshot({ path: path.join(OUT, "store-2-deleted-notice.png") });
    await pg.keyboard.press("Control+z"); await sleep(900);
    const st2 = await ev((nm) => { const rows = comp.rows(); return { rows: rows.length, saved: JSON.parse(localStorage.getItem("hada-v3-test-store")).length, back: rows.some((r) => r.name === nm) }; }, del);
    console.log("③ 되돌리기:", JSON.stringify(st2), "처음 줄수", n0);
    await pg.screenshot({ path: path.join(OUT, "store-3-undone.png") });
    // 상태 계산(status.byDate): 지난 일정 상태 = 끝남(map), 앞날 = 다가오는, 마스크(강사만)는 역할 바꿔 확인
    const st3 = await ev(() => { const T = comp.today(); return comp.rows().map((r) => [r.date + (r.end ? "~" + r.end : ""), r.status]).filter((x, i) => i < 12).concat([["오늘", T]]); }); console.log("④ 상태:", JSON.stringify(st3));
    // 손글 schData 상태(날짜 비교)와 status.byDate(+ map 지난 → 끝남)가 줄마다 같은지
    const same = await ev(() => { const H = {}; comp.schData().forEach((r) => { H[r.name] = r.status === "지난" ? "끝남" : r.status; }); const R = comp.rows().filter((r) => H[r.name] !== undefined); return { n: R.length, diff: R.filter((r) => H[r.name] !== r.status).map((r) => r.name) }; }); console.log("④b 손글 상태와 같음:", JSON.stringify(same));
    const mk = await ev(() => { localStorage.setItem("hada-v3-role", "강사"); const v = comp.rows().slice(0, 3).map((r) => r.who); localStorage.setItem("hada-v3-role", "원장"); return v; }); console.log("⑤ 마스크(강사):", JSON.stringify(mk));
    console.log("log=" + JSON.stringify(log));
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
