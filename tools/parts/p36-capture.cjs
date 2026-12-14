// node tools/parts/p36-capture.cjs [PROBE=1] — C-P36 앱에서 온 부품을 실제 앱 화면에서 조각으로 뜸(p28-capture 방식)
// 화면 = docs/app/stu.html(선택 막대 · 관 전환 · 관 추가 · 추가 안내 · 보조창 머리 · 인쇄) · materialstd.html(탭 더보기) · dash.html(홈 숫자 카드) · permstd.html(직원 초대 연결 줄).
// 앞에서 docs/index.html?srv=0&demo=1을 먼저 열어 예시 데이터를 채움. 조각 = tools/parts/p36/p36-*.html(env OUT으로 바꿈). 장에서 손으로 따로 그리지 않음.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "..", "docs"), OUT = process.env.OUT || path.join(__dirname, "p36"), PROBE = !!process.env.PROBE, PORT = process.env.SNAPPORT || "5436";
fs.mkdirSync(OUT, { recursive: true });
const W = (ms) => new Promise((r) => setTimeout(r, ms));
const SNAPJS = fs.readFileSync(path.join(__dirname, "p37-snap.js"), "utf8").replace("127.0.0.1:5195", "127.0.0.1:" + PORT);
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : f.endsWith(".json") ? "application/json" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), OUT, PORT], { stdio: "ignore" }); await W(700);
  const b = await chromium.launch(), errs = [], base = "http://127.0.0.1:" + srv.address().port;
  const open = async (file, vw, vh) => {
    const pg = await b.newPage({ viewport: { width: vw || 1440, height: vh || 900 } }); pg.on("pageerror", (e) => errs.push(file + " " + e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await W(3000);
    await pg.goto(base + "/app/" + file + "?srv=0"); await W(3200);
    await pg.addScriptTag({ content: SNAPJS }); await W(300);
    return pg;
  };
  // sel = 쪽 안에서 요소를 찾는 식(문자열). 못 찾으면 건너뜀
  const snap = async (pg, name, sel) => {
    const r = await pg.evaluate("(()=>{const e=" + sel + ";if(!e)return 'none';const b=e.getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height)})()");
    console.log(name, r);
    if (r !== "none" && !PROBE) console.log("  ", await pg.evaluate("window.SNAP(" + sel + ",'" + name + "')"));
  };
  const clickText = (pg, t) => pg.evaluate((t) => { const e = [...document.querySelectorAll("button,[role=menuitem],div,span")].filter((x) => x.children.length === 0 || x.tagName === "BUTTON").find((x) => x.textContent.trim() === t && x.getBoundingClientRect().width > 0); if (e) e.click(); return !!e; }, t);

  // ── 01 선택 막대 · 06 추가 안내 · 02 관 전환 · 03 관 추가 · 08 보조창 머리 (학생 재원생 화면)
  let pg = await open("stu.html");
  await pg.locator("input[type=checkbox]").nth(1).click({ force: true }); await W(300);
  await pg.locator("input[type=checkbox]").nth(3).click({ force: true }); await W(600);
  const BAR = "document.querySelector('[role=toolbar][aria-label=\"선택한 학생 동작\"]')";
  await snap(pg, "p36-bar", BAR);
  await pg.hover("[role=toolbar] button:nth-of-type(2)"); await W(300);
  await snap(pg, "p36-bar-hover", BAR);
  await pg.mouse.move(700, 600);
  await pg.evaluate(() => [...document.querySelectorAll("[role=toolbar] button")].find((x) => /휴지통/.test(x.textContent)).click()); await W(700);
  await snap(pg, "p36-toast", "[...document.querySelectorAll('[role=status]')].find(e=>/되돌리기/.test(e.textContent)&&e.getBoundingClientRect().width>0)");
  await pg.close();

  pg = await open("stu.html");
  const ADD = "document.querySelector('[data-addbtn]').parentElement";
  await snap(pg, "p36-add", ADD);
  await pg.hover("[data-addbtn]"); await W(400);
  await snap(pg, "p36-add-tip", ADD);
  await pg.mouse.move(700, 600); await W(200);
  await snap(pg, "p36-br-trigger", "document.querySelector('button[aria-label=\"학원·관 전환\"]')");
  await pg.click("button[aria-label=\"학원·관 전환\"]"); await W(700);
  await snap(pg, "p36-br-menu", "document.querySelector('[role=menu][aria-label=\"학원·관 전환\"]')");
  await clickText(pg, "관 추가"); await W(700);
  await snap(pg, "p36-br-add", "document.querySelector('[role=dialog][aria-label=\"관 추가\"]')");
  await pg.close();

  pg = await open("stu.html");
  await pg.getByText("김서연", { exact: true }).first().click(); await W(1200);
  const AS = "document.querySelector('aside[aria-label=\"학생 상세 서랍\"]')";
  await snap(pg, "p36-aside-head", AS + ".children[1]");
  await snap(pg, "p36-aside-tabs", AS + ".children[2]");
  await pg.close();

  // ── 12 메뉴 편집 링크 · 홈 숫자 카드
  pg = await open("stu.html");
  await snap(pg, "p36-menulink", "[...document.querySelectorAll('aside[aria-label=\"사이드 메뉴\"] button')].find(x=>x.textContent.trim()==='메뉴 편집')");
  await pg.close();
  pg = await open("dash.html");
  for (let i = 0; i < 4; i++) await snap(pg, "p36-home-" + i, "(()=>{const t=[...document.querySelectorAll('*')].find(x=>x.children.length===0&&x.textContent.trim()==='예정 수업');const c=t.closest('section');return [...c.parentElement.children].filter(x=>x.tagName==='SECTION')[" + i + "]})()");
  await pg.close();

  // ── 05 탭 더보기
  pg = await open("materialstd.html", 700, 800);
  const ROW = "(()=>{const m=document.querySelector('button[data-tmore]');let e=m;while(e&&e.getBoundingClientRect().width<500)e=e.parentElement;return e&&[...e.children].some(c=>c.contains(m))?m.closest('[role=tablist]')||e.querySelector('button[data-tmore]').parentElement.parentElement:null})()";
  await snap(pg, "p36-tabs", ROW);
  await pg.click("button[data-tmore]"); await W(600);
  await snap(pg, "p36-tabs-open", ROW);
  await pg.close();

  // ── 07 직원 초대 연결 줄
  pg = await open("permstd.html");
  await pg.evaluate(() => [...document.querySelectorAll("button")].filter((e) => e.textContent.trim() === "직원 초대" && e.getBoundingClientRect().width > 0)[0].click()); await W(900);
  const LK = "[...document.querySelectorAll('label')].find(x=>x.textContent.startsWith('연결할 직원 줄'))";
  await snap(pg, "p36-link", LK);
  await snap(pg, "p36-link-note", "(()=>{const l=" + LK + ";return l.parentElement.parentElement.children[1]})()");
  await pg.close();

  // ── 11 인쇄 미리보기 카드 격자
  pg = await open("stu.html", 1200, 1000);
  await pg.locator("button[aria-label*=인쇄]").first().click(); await W(1200);
  await clickText(pg, "카드 격자"); await W(900);
  const PR = "document.querySelector('[role=dialog][aria-label=\"인쇄 미리보기\"]')";
  await snap(pg, "p36-print-card", PR);
  console.log(await pg.evaluate("[...document.querySelectorAll('[role=dialog][aria-label=\"인쇄 미리보기\"] label, [role=dialog][aria-label=\"인쇄 미리보기\"] input')].map(e=>(e.getAttribute('aria-label')||e.textContent.trim())+':'+e.tagName).slice(0,20)"));
  await pg.close();
  await b.close(); saver.kill(); srv.close();
  // 앱이 학원 색 변수로 낸 var(--강조, #hex)는 원본에 풀려 박힌 꼴이라 이름표로 되돌림(rebuild '원본 풀린 흔적 0' 검사)
  if (!PROBE) for (const f of fs.readdirSync(OUT)) { const q = path.join(OUT, f), t = fs.readFileSync(q, "utf8"), u = t.replace(/var\(--강조[^)]*,\s*#[0-9A-Fa-f]{6}\)/g, "⟦값:강조|글자⟧"); if (u !== t) { fs.writeFileSync(q, u); console.log("이름표로", f); } }
  console.log("오류", errs);
})();
