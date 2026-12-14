// node tools/parts/p14-capture.cjs [PROBE=1] — C-P14 새 학생 보조창 조각 뜨기(앱 실제 화면: 학생 › 신규문의 › 전체 › [+ 학생 추가] › 한 명 추가 — docs/app/stu.html)
// 앞에서 docs/index.html?srv=0&demo=1을 먼저 열어 예시 데이터를 채움. 조각 = tools/parts/p14/p14-*.html(env OUT으로 바꿈). 장에서 손으로 따로 그리지 않음.
// env SHOTS=<폴더>를 주면 같은 상태의 스크린샷(png)도 저장(눈으로 확인용).
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "..", "docs"), OUT = process.env.OUT || path.join(__dirname, "p14"), PROBE = !!process.env.PROBE, SHOTS = process.env.SHOTS || "";
fs.mkdirSync(OUT, { recursive: true }); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const W = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), OUT, "5195"], { stdio: "ignore" }); await W(700);
  const b = await chromium.launch(), errs = [], base = "http://127.0.0.1:" + srv.address().port;
  let pg, ctx;
  const A = 'aside[data-aside]';
  const fresh = async () => { if (ctx) await ctx.close(); ctx = await b.newContext({ viewport: { width: 1440, height: 1500 } }); pg = await ctx.newPage(); pg.on("pageerror", (e) => errs.push(e.message)); };
  const R = (t) => pg.locator(A + ' >> text="' + t + '" >> visible=true').first();
  const blur = () => pg.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  const clickTx = (re) => pg.evaluate((re) => { const e = [...document.querySelectorAll("button,[role=tab],div,span")].filter((e) => e.children.length < 5 && new RegExp(re).test(e.textContent.trim()) && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height < 70).sort((a, b) => a.textContent.length - b.textContent.length)[0]; if (e) e.click(); return e ? e.textContent.trim() : null; }, re);
  const snap = async (name, sel) => {
    const r = await pg.evaluate((s) => { const e = s ? document.querySelector(s) : document.querySelector("aside[data-aside]"); return e ? Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height) : "none"; }, sel || "");
    console.log(name, r);
    if (r === "none") return;
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, name + ".png"), clip: { x: 990, y: 50, width: 450, height: 1450 } });
    if (!PROBE) console.log(await pg.evaluate("window.SNAP(" + (sel ? "document.querySelector(" + JSON.stringify(sel) + ")" : "document.querySelector('aside[data-aside]')") + ",'" + name + "')"));
  };
  const openNew = async () => {
    await fresh();
    await pg.goto(base + "/index.html?srv=0&demo=1"); await W(2500);
    await pg.goto(base + "/app/stu.html?srv=0"); await W(4500);
    await clickTx("^신규문의$"); await W(1500); await pg.locator('button:has-text("전체 23")').first().click({ timeout: 8000 }); await W(1200);
    await pg.evaluate(() => [...document.querySelectorAll("button")].filter((e) => e.textContent.trim() === "+ 학생 추가")[0].click()); await W(1800);
    await pg.evaluate(() => [...document.querySelectorAll("*")].filter((e) => e.children.length < 5 && /^한 명 추가/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).sort((a, b) => a.textContent.length - b.textContent.length)[0].click()); await W(1500);
    await pg.addScriptTag({ path: path.join(__dirname, "real-snap.js") }); await W(300);
  };
  const NM = () => pg.locator(A + " input").first();
  const IN = (lab) => pg.locator(A + ' input[aria-label="' + lab + '"]');
  const typeIn = async (lab, v) => { const i = IN(lab); await i.click(); await pg.keyboard.press("Control+a"); await pg.keyboard.type(v); };
  const named = async (v) => { await NM().click(); await pg.keyboard.type(v); await blur(); await W(400); };
  // 1 처음 · 이름 오류(이름 칸을 비운 채 떠남)
  await openNew(); await snap("p14-empty");
  await NM().click(); await W(300); await pg.mouse.click(1200, 1250); await W(500); await snap("p14-nameerr");
  // 2 같은 이름 학생이 있음
  await openNew(); await named("홍지민"); await W(500); await snap("p14-dup");
  // 3 연락처 — 입력 중 · 모양 오류 · 기타 보호자
  await openNew(); await named("예시학생");
  await R("학생").click(); await W(400); await pg.keyboard.type("01000000012"); await W(400); await snap("p14-ph-edit");
  await pg.keyboard.press("Enter"); await W(500);
  await R("어머니").click(); await W(400); await pg.keyboard.type("0101"); await blur(); await W(600); await snap("p14-ph-bad");
  await typeIn("어머니 연락처", "01000000013"); await pg.keyboard.press("Enter"); await W(500);
  await R("기타").click(); await W(600); await snap("p14-etc");
  // 4 고르기 — 학교 · 학년 · 성별
  await openNew(); await named("예시학생");
  await R("학교").click(); await W(700); await pg.keyboard.type("하다"); await W(500); await snap("p14-dd-school");
  await pg.keyboard.press("ArrowDown"); await pg.keyboard.press("Enter"); await W(600);
  await R("학년").click(); await W(700); await snap("p14-dd-grade");
  await pg.keyboard.press("Enter"); await W(600);
  await R("성별").click(); await W(700); await snap("p14-dd-gender");
  await pg.keyboard.press("Enter"); await W(600); await snap("p14-after-dd");
  // 5 생년월일 — 입력 중(달력) · 입력 뒤
  await R("생년월일").click(); await W(600); await pg.keyboard.type("20120314"); await W(600);
  await pg.setViewportSize({ width: 1440, height: 1760 }); await W(700); await snap("p14-bd-cal");
  await pg.keyboard.press("Enter"); await W(600); await pg.setViewportSize({ width: 1440, height: 1500 }); await W(500); await snap("p14-bd-ok");
  // 6 문의 · 등록 보류
  await R("문의 경로").click(); await W(700); await snap("p14-src");
  await pg.keyboard.press("Escape"); await W(400);
  await pg.locator(A + " [role=switch]").first().click(); await W(600); await snap("p14-hold");
  // 7 모두 채운 모습 · 저장 줄 · 저장 뒤
  await openNew(); await named("예시학생");
  await R("학생").click(); await W(300); await pg.keyboard.type("01000000012"); await pg.keyboard.press("Enter"); await W(400);
  await R("어머니").click(); await W(300); await pg.keyboard.type("01000000013"); await pg.keyboard.press("Enter"); await W(400);
  await R("학교").click(); await W(600); await pg.keyboard.type("하다중"); await W(500); await pg.locator(A + ' >> text="하다중학교"').first().click(); await W(500);
  await R("학년").click(); await W(500); await pg.locator(A + ' >> text="중2"').first().click(); await W(500);
  await R("성별").click(); await W(500); await pg.keyboard.press("Enter"); await W(500);
  await R("생년월일").click(); await W(400); await pg.keyboard.type("20120314"); await pg.keyboard.press("Enter"); await W(500);
  await R("문의 경로").click(); await W(500); await pg.keyboard.press("Enter"); await W(500);
  await R("희망 시작일").click(); await W(400); await pg.keyboard.type("20270105"); await pg.keyboard.press("Enter"); await W(500);
  await blur(); await pg.mouse.click(1200, 1250); await W(500);
  await snap("p14-filled");
  await pg.locator(A + " button:has-text('저장')").last().click(); await W(1200);
  if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, "after-save.png") });
  const mark = (txt, maxW, key) => pg.evaluate(([txt, maxW, key]) => { const all = [...document.querySelectorAll("div,section")].filter((e) => e.textContent.includes(txt) && e.getBoundingClientRect().width > 100 && e.getBoundingClientRect().width < maxW && e.getBoundingClientRect().height < 90).sort((a, b) => a.textContent.length - b.textContent.length); if (!all[0]) return false; all[0].setAttribute("data-p14", key); return true; }, [txt, maxW, key]);
  console.log("토스트", await mark("추가했습니다", 700, "toast")); await snap("p14-toast-save", "[data-p14=toast]");
  // 8 임시 저장 · 취소 뒤 알림
  await openNew(); await named("임시학생");
  await pg.locator(A + " button:has-text('임시 저장')").first().click(); await W(1000);
  console.log("토스트", await mark("임시", 700, "toast2")); await snap("p14-toast-temp", "[data-p14=toast2]");
  await b.close(); saver.kill(); srv.close(); console.log("pageerrors", errs);
})();
