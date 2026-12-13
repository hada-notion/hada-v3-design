// 시안 시험(2-1-31): stu 화면(?srv=0) 복사본에 임시로 aside.embed 탭 하나 + 확인창(impact · goMenu)을 켜 캡처. 메뉴 파일은 건드리지 않음 — 복사본은 docs/app/_tmp-embed-stu.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-embed-confirm-test.cjs [출력폴더]   (브라우저 = /opt/pw-browsers/chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname), TMP = path.join(ROOT, "docs", "app", "_tmp-embed-stu.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "stu.html"), "utf8");
const A = "em: (r, c, tab) => this.stuEm(r, tab),";
if (h.split(A).length !== 2) throw new Error("stu.html 끼울 자리를 못 찾음");
h = h.replace(A, "em: (r, c, tab) => (tab === '기록' ? null : this.stuEm(r, tab)), embed: { '기록': { src: 'screen:slogstd', where: { '학생': '$row.name' }, t: '학습 기록', unit: '건', sort: '-날짜', line: { t: '{수업}', s: '{날짜} · {나간 단원}', b: '{평가}', tone: { '상': '초록', '중': '파랑', '하': '주황' } }, detail: ['교재', '나간 단원', '과제', '평가', '내용'] } },");
fs.writeFileSync(TMP, h);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    await pg.route("**/app/stu.html*", (rt) => rt.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: h }));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    const F = () => pg.frames().find((f) => /app\/stu\.html/.test(f.url()));
    const nm = await F().evaluate(() => comp.stuData()[0].name);
    // 학습 기록(slogstd) 줄 3개를 이 학생 것으로 넣음(예시 데이터만) — 칸 순서 = SCRC slogstd
    const mk = (i, d, cls, bk, un, hw, ev) => ({ nid: "t-slog-" + i, name: "기록" + i, status: "", c0: nm, c1: cls, c2: d, c3: bk, c4: un, c5: hw, c6: ev, c7: "예", c8: "예시 기록" });
    await pg.evaluate(([nm, rows]) => { const k = "hada-v3-screen-slogstd", o = JSON.parse(localStorage.getItem(k) || "null") || { v: 6, s: {} }; o.s = o.s || {}; o.s.lx = Object.assign({}, o.s.lx, { add: rows }); localStorage.setItem(k, JSON.stringify(o)); }, [nm, [mk(1, "2026.12.10", "초등 수학A", "개념 수학 5-1", "3단원 분수", "완료", "상"), mk(2, "2026.12.12", "초등 수학A", "개념 수학 5-1", "4단원 소수", "일부", "중"), mk(3, "2026.12.08", "초등 영어B", "리딩 스타트", "Unit 7", "미제출", "하")]]);
    await pg.evaluate(() => { location.hash = "#/학생/재원생"; }); await sleep(1500);
    const fr = () => F();
    // 표에서 첫 학생 줄을 눌러 오른쪽 보조창을 열고, '기록' 탭을 누름
    await pg.mouse.click(390, 271); await sleep(500); await pg.keyboard.press("Enter"); await sleep(600); if (!(await fr().evaluate(() => !!document.querySelector("aside[data-aside]")))) { await pg.mouse.dblclick(390, 271); await sleep(1200); }
    await fr().evaluate(() => { const el = [...document.querySelectorAll("aside button, aside [role=tab], aside div, aside span")].find((e) => e.children.length === 0 && (e.textContent || "").trim() === "기록"); if (el) el.click(); }); await sleep(1200);
    await pg.screenshot({ path: path.join(OUT, "embed-1-tab.png") });
    console.log("student=" + nm);
    // 줄 하나 누르면 보조창 안 상세
    const clicked = await F().evaluate(() => { const el = [...document.querySelectorAll("aside *")].find((e) => e.children.length <= 3 && /수학A/.test(e.textContent || "") && (e.textContent || "").length < 80); if (el) { el.click(); return true; } return false; }); await sleep(600);
    await pg.screenshot({ path: path.join(OUT, "embed-2-detail.png") }); console.log("row clicked=" + clicked);
    // 확인창: 새 키 impact · goMenu (+ 기존 lines · warn · okOff) — comp.openConfirm 한 호출
    await fr().evaluate(() => { comp.setState({ emDr: null }); comp.openConfirm({ title: "학습 기록 정리", lines: [{ t: "홍지민 학생의 기록 3건을 보관함으로 옮깁니다" }], impact: [{ t: "학부모에게 보이던 기록", n: 2, unit: "건" }, { t: "다음 리포트에서 빠지는 수업", n: 1, unit: "개" }], warn: "되돌리려면 보관함에서 꺼내야 합니다.", goMenu: { t: "학습기록에서 보기", at: "#/수업/학습기록" }, okT: "옮기기", ok: () => ({ ok: 1, fail: [] }) }, "정리"); }); await sleep(800);
    await pg.screenshot({ path: path.join(OUT, "confirm-1.png") });
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
