// 시안 시험(2-1-53 shared-windows): 공용 창 넷(상담 잡기 · 수강등록 · 보강 잡기 · 발송 확인)을 slogstd(?srv=0) 엔진에서 winOpen(종류, 그때 값)으로 열어 캡처 4장. 메뉴 파일은 건드리지 않음 · 예시 데이터만.
// 실행: node tools/parts/drafts/261213-shared-win-test.cjs [출력폴더]   (브라우저 = /opt/pw-browsers/chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], saved = [];
  pg.on("pageerror", (e) => errs.push(String(e)));
  try {
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/수업/학습기록"; }); await sleep(1800);
    const F = () => pg.frames().find((f) => /app\/slogstd\.html/.test(f.url()));
    const shot = async (n, kind, ctx) => { await F().evaluate(([k, c]) => { const o = JSON.parse(c, (x, v) => (typeof v === "string" && v.startsWith("fn:") ? new Function("return " + v.slice(3))() : v)); comp.winOpen(k, o); }, [kind, JSON.stringify(ctx, (k, v) => (typeof v === "function" ? "fn:" + v.toString() : v))]); await sleep(700); await pg.screenshot({ path: path.join(OUT, n) }); await F().evaluate(() => comp.setState({ cf: null })); await sleep(200); };
    await shot("win-1-consult.png", "consult", { nm: "예시 학생 A", kd: "방문 상담", can: true, at0: "2026-12-14T15:00", pend: { step: "전화 상담", at: "2026-12-12T10:00", st: "예정", md: "" } });
    await shot("win-2-enroll.png", "enroll", { nm: "예시 학생 A", today: "2026-12-13", can: true, classes: [{ k: "c1", t: "초등 수학A" }, { k: "c2", t: "초등 영어B" }],
      slots: (k) => (k === "c1" ? [{ k: "s1", day: "월", s: "16:00", e: "17:30", room: "1강의실" }, { k: "s2", day: "수", s: "16:00", e: "17:30", room: "1강의실" }] : [{ k: "s3", day: "월", s: "17:00", e: "18:00" }]), cap: (k) => (k === "c1" ? { n: 11, cap: 12 } : { n: 8, cap: 8 }), mine: [{ k: "c9", name: "초등 과학C", slots: [{ day: "월", s: "17:00", e: "18:00" }] }] });
    await shot("win-3-makeup.png", "makeup", { need: { n: "예시 학생 A", cls: "초등 수학A", when: "12/10" }, today: "2026-12-13", tomorrow: "2026-12-14", can: true, rooms: ["1강의실", "2강의실"], slots: [{ k: "2026-12-15|16:00|17:30", date: "2026-12-15", s0: "16:00", e0: "17:30", n: 2, room: "1강의실" }] });
    const SC = { kind: "수업 안내", label: "발송", body: "내일 수업은 16시에 시작합니다.", source: "시험", test: true, by: "예시실장 · 오늘 14:05", to: [{ name: "예시 학생 A", tel: "010-0000-0001" }, { name: "예시 학생 B", tel: "" }, { name: "예시 학생 C", tel: "010-0000-0003", warn: "두 반 학생" }, { name: "예시 학생 D", tel: "010-0000-0004", block: "이미 보냄" }] };
    // 앞(옛 꼴 = asSendBtn 그대로) · 뒤(흐름 12 꼴 = winSendCheck) 한 쌍
    await F().evaluate((c) => { comp.openConfirm(comp.asSendBtn(c).confirm); }, SC); await sleep(600); await pg.screenshot({ path: path.join(OUT, "win-4a-sendcheck-before.png") }); await F().evaluate(() => comp.setState({ cf: null })); await sleep(200);
    await shot("win-4-sendcheck.png", "sendCheck", SC);
    await shot("win-5-sendcheck-off.png", "sendCheck", Object.assign({}, SC, { noKind: "발송 종류가 아직 없어요" }));
    // 결과 줄 4종: 확인 창을 열고 '경고 줄 포함해 보내기'를 눌러 끝까지 돌림
    await F().evaluate((c) => { comp.winOpen("sendCheck", c); }, SC); await sleep(500);
    await pg.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /경고 줄 포함해 보내기/.test(x.textContent)); if (b) b.click(); }).catch(() => {});
    await F().evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /경고 줄 포함해 보내기/.test(x.textContent)); if (b) b.click(); }); await sleep(1800);
    await pg.screenshot({ path: path.join(OUT, "win-6-sendcheck-result.png") }); await F().evaluate(() => comp.setState({ cf: null }));
    // 회색 단추 사유 판정(서버 판 74) · 다시 보내기 글
    const J = await F().evaluate((c) => { const f = (x) => comp.winSendCheck(Object.assign({}, c, x)).okOff; const nr = [{ kind: "수업 안내", noticeOn: true }]; return { ok: f({ noticeRows: nr }), 조교: f({ role: "조교", noticeRows: nr }), 일정: f({ kind: "수업 일정 안내", noticeRows: [{ kind: "수업 일정 안내", noticeOn: true }] }), 꺼짐원장: f({ role: "원장", noticeRows: [{ kind: "수업 안내", noticeOn: false }] }), 없는구분: f({ role: "실장", noticeRows: [] }) }; }, SC);
    console.log("okOff=" + JSON.stringify(J));
    console.log("errors=" + JSON.stringify(errs));
  } finally { await b.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
