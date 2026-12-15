// node tools/parts/p58-capture.cjs [--snap] [--shots <폴더>] — C-P58~61 보기 장 조각 뜨기 (2-2-25 · 대표 261214 "화면은 딱 보기까지만")
// 엔진이 그리는 그대로: docs/app 일반 표 화면 하나를 브라우저로 열어 SPEC만 일반 예시(항목 · 이름 A …)로 덧씌운 뒤 보기 4종(표 · 카드 · 체크 · 매트릭스) × 상태(처음 · 보조창 열림 · 빈 상태)의 DOM을 계산된 CSS 그대로 떠서 tools/parts/p58/*.html에 저장 — 부품 · 메뉴 파일 · 생성물은 안 건드림(브라우저 안에서만 덧씌움).
// 쓰기: node tools/rebuild.cjs 로 docs/app이 만들어져 있어야 함. 브라우저 = playwright 기본 chromium(1440×900). --snap 없으면 그림(PNG)만 --shots 폴더에.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", ".."), A = process.argv.slice(2), SNAP = A.includes("--snap"), SHOTS = A.includes("--shots") ? path.resolve(A[A.indexOf("--shots") + 1]) : null;
const ONLY = A.includes("--only") ? A[A.indexOf("--only") + 1].split(",") : null;
const SLEEP = (ms) => new Promise((r) => setTimeout(r, ms));
// 장에 실을 보기(블록 · 보기 방식) — 예시 값만
const VIEWS = {
  table: { mode: 0, group: [], unit: "month" },
  card: { mode: 1, group: ["구분"], unit: "month" },
  check: { mode: 2, group: [], ce: "확인", unit: "day" },       // 기획 3장 표: 체크 = 기간 '오늘'
  matrix: { mode: 7, group: [], unit: "week" },                 // 매트릭스 = 기간 '주'(회차 열)
};
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  let saver = null;
  if (SNAP) { saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), path.join(__dirname, "p58"), "5195"], { stdio: "ignore" }); await SLEEP(600); }
  const b = await chromium.launch(), log = [];
  try {
    for (const [vk, V] of Object.entries(VIEWS)) {
      if (ONLY && !ONLY.includes(vk)) continue;
      for (const st of ["base", "aside", "empty"]) {
        if (vk === "matrix" && st === "aside") continue;   // 교차표 줄에는 보조창이 열리지 않음(엔진 mxView — 키 요청)
        const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
        pg.on("pageerror", (e) => log.push(vk + "/" + st + " pageerror " + e.message));
        await pg.goto("http://127.0.0.1:" + srv.address().port + "/app/optstd.html?srv=0&demo=1"); await SLEEP(1800);
        await pg.evaluate(({ V, st }) => {
          const o = comp.SPEC.bind(comp), pad = (n) => String(n).padStart(2, "0"), d = new Date(), ymd = (x) => x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate());
          const dOf = (i) => { if (V.unit === "day") return ymd(d); if (V.unit === "week") { const m = new Date(d); m.setDate(d.getDate() - ((d.getDay() + 6) % 7) + (i - 1)); return ymd(m); } return ymd(new Date(d.getFullYear(), d.getMonth(), i)); };
          const ROWS = st === "empty" ? [] : [1, 2, 3, 4, 5, 6].map((i) => ({ k0: "x" + i, name: "이름 " + "ABCDEF"[i - 1], status: "진행", c0: "항목 " + i, c1: dOf(i), c2: i * 10, c3: i % 2 ? "묶음 가" : "묶음 나", c4: ["확인", "보류", "", "확인", "", ""][i - 1] }));
          comp.__ROWS = ROWS;
          const om = comp.mnTitleVals.bind(comp); comp.mnTitleVals = (v) => { om(v); v.titleText = "화면 제목"; };
          const MX = { row: "이름", cols: [1, 2, 3, 4].map((k) => ({ k, h: k + "회" })), val: "state", states: [{ v: "o", sym: "O", c: ["#E6F2EA", "⟦값:초록-6|글자⟧"] }, { v: "x", sym: "X", c: ["#FBE6E6", "#B3282D"] }], get: (r, k) => comp.__MX[r.k0 + "/" + k] || "", set: (r, k, v) => { comp.__MX[r.k0 + "/" + k] = v; comp.setState({}); } };
          comp.__MX = { "x1/1": "o", "x1/2": "o", "x2/1": "x", "x2/3": "o", "x3/2": "o" };
          comp.SPEC = () => Object.assign({}, o(), { noun: "항목", unit: "건", tn: "이름", slots: undefined, overview: undefined, store: undefined, cal: { off: true }, feed: undefined, baseOnly: undefined, perm: undefined, noAdd: undefined, noEdit: undefined, addGo: undefined, manual: undefined, menuLinks: undefined, noBulk: undefined, group: V.group, view: V.mode,
            tabs: [{ label: "진행", status: "진행", color: "⟦값:파랑-7|글자⟧", empty: { add: true } }],
            cols: [{ name: "항목", type: "text", key: "c0", get: (r) => r.c0 }, { name: "날짜", type: "date", key: "c1", get: (r) => r.c1 }, { name: "수량", type: "num", key: "c2", get: (r) => r.c2 }, { name: "구분", type: "text", key: "c3", get: (r) => r.c3 }, { name: "확인", type: "text", key: "c4", get: (r) => r.c4 }],
            xcols: [], period: { col: "날짜", unit: V.unit, units: { "진행": V.unit }, label: "기간" }, rows: () => comp.__ROWS,
            check: V.mode === 2 ? { col: "확인", none: "미체크", states: [{ v: "확인", sym: "✓", c: ["#E6F2EA", "⟦값:초록-6|글자⟧", "⟦값:초록-6|글자⟧"] }, { v: "보류", sym: "!", c: ["#FFF4DD", "⟦값:주황-7|글자⟧", "⟦값:주황-7|글자⟧"] }], bulk: false } : undefined,
            matrix: V.mode === 7 ? MX : undefined,
            aside: { label: "항목 상세", tabs: ["정보"], head: (r) => ({ info: [r.status, r.c0, r.c1] }), em: undefined, blocks: (r, c) => ({ secs: comp.asSecs([{ title: "기본 정보", rows: ["항목", "날짜", "수량", "구분", "확인"].map((n, i) => ({ id: "c" + i, k: n, v: comp.attrText(r, n) })) }], c, 0) }) } });
          comp.setCfg({ vw: Object.assign({}, comp.cfgOf().vw, { mode: V.mode, ce: V.ce || "" }), gr: comp.grDef() }); comp.setState({});
        }, { V, st });
        await SLEEP(1200);
        if (st === "aside") {   // 줄 한 번 누름 = 칸 선택만 · 한 번 더 누르거나 Enter = 보조창(한번 선택, 두번 열기)
          const open = () => pg.evaluate(() => { const a = document.querySelector("aside[data-aside]"); return !!a && a.getBoundingClientRect().width > 100; });
          const loc = pg.getByText("이름 A", { exact: true }).first();
          await loc.click(); await SLEEP(600);
          for (const how of ["click", "enter", "dblclick"]) { if (await open()) break; if (how === "click") await loc.click(); else if (how === "enter") await pg.keyboard.press("Enter"); else await loc.dblclick(); await SLEEP(900); }
          if (!(await open())) log.push(vk + "/" + st + " 보조창이 안 열림");
          await SLEEP(600);
        }
        if (SNAP) {
          await pg.addScriptTag({ path: path.join(__dirname, "p37-snap.js") });
          // 화면 틀 = 격자 — 왼쪽 메뉴 · 위 바(메뉴 이름이 들어 있음)는 빼고, 타이틀 줄(134)과 본문(보조창 포함)을 떠서 장에서 위아래로 붙임
          const res = await pg.evaluate(async (name) => {
            const t = document.querySelector("h1").parentElement.parentElement, bd = t.nextElementSibling;
            return (await window.SNAP(t, name + "-t")) + " | " + (await window.SNAP(bd, name + "-b"));
          }, "p58-" + vk + "-" + st);
          console.log(res);
        }
        if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, vk + "-" + st + ".png") }); }
        await pg.close();
      }
    }
  } finally { await b.close(); srv.close(); if (saver) saver.kill(); console.log("log=" + JSON.stringify(log)); }
})().catch((e) => { console.error(e); process.exit(1); });
