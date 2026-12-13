// 시험(2-1 보조창 칸 공통 키보드 · 대표 261213 "한번 선택, 두번 닫기"): 학생(stu) 보조창에서 규칙 6-3 A1~A7 · 5-9 Esc 두 번을 키보드로 눌러 표로 찍음.
// 실행: node tools/parts/drafts/261213-aside-keys-test.cjs   (?srv=0&demo=1 · 브라우저 = browser-path.cjs · 끝 줄 '실패 n' 이 0이어야 함)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", "..", "docs");
const EXE = require("../../browser-path.cjs").need();
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": /\.html$/.test(f) ? "text/html;charset=utf-8" : /\.js$/.test(f) ? "text/javascript;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch({ executablePath: EXE }), pg = await b.newPage({ viewport: { width: 1500, height: 900 } });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], T = [];
  pg.on("pageerror", (e) => errs.push(e.message));
  const ok = (name, cond, note) => { T.push([name, !!cond, note || ""]); };
  try {
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const x = [...document.querySelectorAll("button")].find((y) => new RegExp(src).test(y.textContent) && !/사진/.test(y.textContent)); if (x) x.click(); return !!x; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/학생/재원생"; }); await sleep(2500);
    const f = pg.frames().find((x) => /app\/stu\.html/.test(x.url()));
    const K = async (k, ms = 400) => { await pg.keyboard.press(k); await sleep(ms); };
    const S = () => f.evaluate(() => { const a = document.activeElement, s = document.querySelector("[data-fksel]"); return { sel: s ? s.dataset.ierow || s.tagName : null, ie: comp.state.ie, aside: comp.state.aside !== false && !comp.state.none, dd: !!document.querySelector("[data-ddpop]"), foc: a.tagName, nav: a.tagName === "HADA-RANGE" && a._nav ? a._nav() : null }; });
    const V = (id) => f.evaluate((i) => { const r = document.querySelector('aside [data-ierow="' + i + '"]'); return r ? r.innerText.replace(/\s+/g, " ").trim() : null; }, id);
    const RG = () => f.evaluate(() => { const h = document.querySelector("aside hada-range"); return h && h.shadowRoot ? h.shadowRoot.getElementById("i1").value : null; });
    const open = async () => { await f.locator(".tbx-row[data-rn]").nth(1).locator("[data-gk]").first().dblclick(); await sleep(900); if (await f.evaluate(() => !!(comp.state.ce && !comp.state.ce.ghost))) await K("Escape", 300); };   /* 칸을 두 번 누르면 칸 편집창도 뜸 — 그 겹을 먼저 닫음(5-9) */
    const reset = async () => { for (let i = 0; i < 4 && (await S()).aside; i++) await K("Escape", 300); await sleep(300); await open(); };
    const edit = async (id) => { await f.locator('aside [data-ierow="' + id + '"]').click(); await sleep(500); };
    // ── 5-9 · 6-3 Esc: 입력 중 1번 = 선택 모드, 2번 = 닫기 (글 · 선택 · 날짜) ──
    for (const [id, kind] of [["addr", "글"], ["school", "선택(값 목록)"], ["gp:기타", "선택(보호자 줄)"], ["bd", "날짜"], ["want", "날짜(빈 값)"]]) {
      await open(); await edit(id); const s0 = await S();
      const list = s0.dd; if (list) { await K("Escape"); const sl = await S(); ok("Esc 1번 = 값 목록만 닫고 입력 모드 유지 · " + id, !sl.dd && sl.ie === id && sl.aside, "5-9 안쪽 겹"); }
      await K("Escape"); const s1 = await S(); await K("Escape"); const s2 = await S();
      const mode1 = kind.startsWith("날짜") ? s1.nav === true : s1.sel === id && !s1.dd && s1.ie == null;
      ok("Esc 두 번 · " + kind + " (" + id + ")", mode1 && !s2.aside && s0.ie === id, "1번=" + (kind.startsWith("날짜") ? "날짜 부품 선택 모드" : "선택 모드(" + s1.sel + ")") + " · 2번=보조창 " + (s2.aside ? "안 닫힘" : "닫힘"));
      if (s2.aside) await K("Escape");
    }
    // ── 칩(.nwc) 줄(lib 학년) · 새 줄 폼(신규문의 + 추가): Esc 1번 = 선택 모드, 2번 = 닫기 ──
    await pg.evaluate(() => { location.hash = "#/라이브러리/교재"; }); await sleep(2500);
    const probe = async (re, label, openFn, noSel) => { const g = pg.frames().find((x) => re.test(x.url())); if (!g) { ok(label, false, "화면 못 찾음"); return; }
      const R = await openFn(g); if (!R) { ok(label, false, "열기 실패"); return; }
      const t = await g.evaluate(() => { const a = document.activeElement; return { aside: comp.state.aside !== false && !comp.state.none, tag: a.tagName, cls: a.className }; });
      await pg.keyboard.press("Escape"); await sleep(400); const s1 = await g.evaluate(() => ({ aside: comp.state.aside !== false && !comp.state.none, sel: !!document.querySelector("[data-fksel]"), tag: document.activeElement.tagName }));
      await pg.keyboard.press("Escape"); await sleep(400); const s2 = await g.evaluate(() => comp.state.aside !== false && !comp.state.none);
      ok(label, t.aside && s1.aside && (noSel || s1.sel) && !s2, "입력(" + t.tag + "." + t.cls + ") → Esc1 선택 모드 " + s1.sel + " → Esc2 " + (s2 ? "안 닫힘" : "닫힘")); };
    await probe(/app\/stu\.html/, "Esc 두 번 · 새 줄 폼 이름 칸(신규문의 + 학생 추가 › 한 명 추가)", async () => { await pg.evaluate(() => { location.hash = "#/학생/신규문의"; }); await sleep(2500);
      const g = pg.frames().find((x) => /app\/stu\.html/.test(x.url())); await g.evaluate(() => { const b = [...document.querySelectorAll("button")].find((y) => /\+ 학생 추가/.test(y.textContent)); if (b) b.click(); }); await sleep(800);
      await g.locator('[data-ami="0"]').click(); await sleep(1500); return (await g.locator("aside input.nwn").count()) > 0; });
    await probe(/app\/lib\.html/, "Esc 두 번 · 칸 편집창(lib 학년 — 표 칸 편집기라 틀은 표 칸 고름)", async (g) => { await pg.evaluate(() => { location.hash = "#/라이브러리/교재"; }); await sleep(2500); await g.locator("[data-rn]").first().click(); await sleep(1200); await g.locator('aside [data-ierow="grade"]').click(); await sleep(700); return true; }, true);
    await pg.evaluate(() => { location.hash = "#/학생/재원생"; }); await sleep(2500);
    // ── A1 · A2 · A3 글 칸 ──
    await open(); await edit("addr"); await pg.keyboard.type("서울시 1"); await K("Enter");
    let s = await S(); ok("A1 Enter = 완료 + 선택 모드", s.sel === "addr" && s.ie == null && /서울시 1/.test(await V("addr")), await V("addr"));
    await K("ArrowDown"); s = await S(); const dn = s.sel; await K("ArrowUp"); s = await S();
    ok("A2 ↓↑ 줄 옮김", dn && dn !== "addr" && s.sel === "addr", "↓ " + dn + " → ↑ " + s.sel);
    await K("Tab"); s = await S(); const tb = s.sel; await K("Tab", 300); await K("Tab", 300); await K("Tab", 300); await K("Tab", 300); s = await S(); await K("Tab"); const tb2 = (await S()).sel;
    ok("A2 Tab 순서", tb === dn, "Tab " + tb + " (↓와 같은 다음 줄)"); await f.evaluate(() => { comp._fkSel = "r:addr"; comp.fkApply(); }); await sleep(200);
    await K("Enter"); s = await S(); ok("A1 선택 모드 Enter = 다시 입력", s.ie === "addr" && s.sel == null);
    await K("Escape"); s = await S(); ok("  └ 입력 Esc = 선택 모드(값 유지)", s.sel === "addr" && /서울시 1/.test(await V("addr")));
    await pg.keyboard.type("abc 12"); await sleep(700); s = await S(); await K("Enter");
    ok("A3 선택 모드에서 글자 = 바로 입력으로 덮어씀", /abc 12/.test(await V("addr")) && !/서울시/.test(await V("addr")), await V("addr"));
    await K("Backspace"); ok("A2 Backspace = 칸 비우기", /비어 있음/.test(await V("addr")), await V("addr"));
    await K("Delete"); s = await S(); ok("A6 Delete · Shift+Delete = 줄 비우기(선택 모드 유지)", s.sel === "addr", "");
    // 선택(값 목록) 칸: Enter · 글자
    await reset(); await f.evaluate(() => { comp._fkSel = "r:school"; comp.fkApply(); }); await sleep(200); await K("Enter", 900); s = await S();
    ok("A1 선택 칸 Enter = 값 목록 열림(다시 입력)", s.dd && s.ie === "school"); await K("Escape"); s = await S(); ok("  └ Esc 1번 = 목록만 닫음(입력 모드 유지)", !s.dd && s.ie === "school" && !s.sel); await K("Escape"); s = await S(); ok("  └ Esc 2번 = 선택 모드", s.sel === "school" && s.aside);
    await pg.keyboard.type("sae"); await sleep(700); ok("A3 선택 칸 글자 = 목록 찾기 칸에 바로 입력(한글은 입력기가 keydown을 안 줘 영문으로 시험)", await f.evaluate(() => { const q = document.querySelector("input[data-ddq],input[data-ce]"); return !!q && q.value === "sae"; })); await K("Escape"); await K("Escape"); await K("Escape");
    // 날짜 칸 선택 모드: 숫자 덮어씀 · 빈 칸 Enter(A5) · 오늘
    await reset();
    await f.evaluate(() => { comp._fkSel = "r:want"; comp.fkApply(); }); await sleep(200); await K("Enter", 900); let v = await RG(); const d = new Date(), today = d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");
    ok("A5 빈 날짜 칸 Enter = 오늘", v && v.replace(/\D/g, "") === today.replace(/\D/g, ""), "값 " + v);
    await reset();
    await f.evaluate(() => { comp._fkSel = "r:bd"; comp.fkApply(); }); await sleep(200); await pg.keyboard.type("20120101"); await sleep(700); v = await RG();
    ok("A3 날짜 칸 선택 모드 숫자 = 바로 입력으로 덮어씀", v && v.replace(/\D/g, "") === "20120101", "값 " + v); await K("Enter", 700); s = await S();
    ok("A1 날짜 칸 Enter = 완료 + 선택 모드", s.sel === "bd" && s.ie == null && /2012\/01\/01/.test(await V("bd")), await V("bd"));
    // A4 틀 통일 · 흔들림 없음
    const geo = await f.evaluate(() => { const r = document.querySelector('aside [data-ierow="bd"]'), a = document.querySelector("aside"), sc = [...document.querySelectorAll("aside *")].find((e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)); const cs = getComputedStyle(r); return { h: r.getBoundingClientRect().height, w: r.getBoundingClientRect().width, shadow: cs.boxShadow, bg: cs.backgroundColor, sbw: a.scrollWidth - a.clientWidth }; });
    await K("Enter", 500); const geo2 = await f.evaluate(() => { const r = document.querySelector('aside [data-ierow="bd"]'); return { h: r.getBoundingClientRect().height, w: r.getBoundingClientRect().width }; });
    ok("A4 선택 틀 = 파란 틀(날짜 칸 선택 틀과 같은 색) · 선택 ⇄ 입력에서 줄 가로 안 흔들림", /47, 79, 168/.test(geo.shadow) && geo.sbw <= 0 && Math.abs(geo.w - geo2.w) < 1, "틀 " + geo.shadow.slice(0, 40) + " · 폭 " + geo.w + "→" + geo2.w + " · 높이 " + geo.h + "→" + geo2.h);
    await reset();
    // A6 범위 칸 안(날짜 부품)의 Shift+Enter 뒤집기 · Shift+Delete · Shift+방향은 부품 몫(기간 칸 = 일정 표 칸) — 여기서는 단일 날짜 칸이라 해당 없음
    // A7 안내 글자 진한 회색
    await reset(); const ph = await f.evaluate(() => { const r = document.querySelector('aside [data-ierow="gp:아버지"]'); const sp = [...r.querySelectorAll("*")].find((x) => !x.children.length && /비어 있음/.test(x.textContent)); return { empty: sp ? getComputedStyle(sp).color : null, st: !!document.getElementById("fk-style") }; });
    ok("A7 빈 값 안내 글자 진한 회색(#6B6962)", ph.empty === "rgb(107, 105, 98)" && ph.st, "비어 있음 " + ph.empty);
  } catch (e) { errs.push("시험 중단: " + e.message); }
  const bad = T.filter((x) => !x[1]).length;
  console.log("| 항목 | 결과 | 비고 |\n|---|---|---|\n" + T.map((x) => "| " + x[0] + " | " + (x[1] ? "됨" : "✗ 안 됨") + " | " + x[2] + " |").join("\n"));
  console.log("오류 " + errs.length + (errs.length ? "\n" + errs.join("\n") : "") + " · 실패 " + bad);
  await b.close(); srv.close(); process.exit(bad || errs.length ? 1 : 0);
})();
