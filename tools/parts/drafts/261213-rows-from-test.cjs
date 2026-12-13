// 시안 시험(2-1-58): 출결(attck) ?srv=0 복사본에 임시로 rowsFrom(시간표 × 등록 × 날짜 펼치기) 선언을 켜, 손글 attData0() 결과와 선언 rwRows() 결과가 같은 줄을 내는지 비교. 메뉴 파일은 안 건드림 — 복사본 docs/app/_tmp-rows-att.html (끝나면 지움)
// 실행: node tools/parts/drafts/261213-rows-from-test.cjs   (브라우저 = playwright 기본 chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), TMP = path.join(ROOT, "docs", "app", "_tmp-rows-att.html");
let h = fs.readFileSync(path.join(ROOT, "docs", "app", "attck.html"), "utf8");
const A = "    rows: () => this.attData(),\n";
if (h.split(A).length !== 2) throw new Error("attck.html 끼울 자리를 못 찾음");
// 예시 명세 한 벌: 시간표(ls 저장 줄 = this:ttL) × 등록(this:attEnr) — 오늘 · 어제 펼치기. 예시 상태(PAT) · 보강 꼬리표 줄은 row · extra 함수가 맡음(예시 데이터 규칙).
h = h.replace(A, A + `    rowsFrom: (() => {
      const hn = (t) => { const q = String(t || '0:0').split(':'); return +q[0] + (+q[1] || 0) / 60; }, PAT = ['출석', '결석', '지각', '출석', '출석', '출석'], MEMO = { '지각': '버스 늦음', '결석': '병결 연락 받음' };
      const mk = (a, nm, att, memo, mkf, C) => { const info = this.attStuInfo(), s0 = hn(a.s); return { name: nm, school: (info[nm] || {}).school || '', grade: (info[nm] || {}).grade || this.attGrade(nm) || '', att: att || '', memo: memo || '', mk: !!mkf, lesson: C.date.slice(5) + ' ' + a.s + ' · ' + a.nm, date: C.date, tch: a.tch, mine: a.tch !== '박도현', s: s0, e: s0 + hn(a.e) - s0 }; };
      return {
        from: [{ as: 'tt', src: 'this:ttL', where: (x) => !!x.cls, map: (x) => Object.assign({}, x, { nm: this.clsNm(x.cls), tch: this.clsTch(x.cls) }) }, { as: 'en', src: 'this:attEnr' }],
        days: { offs: [0, -1], weekday: 'day', start: 'from', end: 'to', skip: 'skip' },
        sort: (x, y) => hn(x.s) - hn(y.s),
        join: { on: { 'tt.cls': 'en.f.클래스' }, when: (a, b, C) => this.attOnDay(b.f, C.iso, b.pz), uniq: 'en.f.학생' },
        key: '{date}|{tt.nm}|{name}',
        row: (a, b, C) => { const last = C.off === 0 && C.n > 1 && C.li === C.n - 1, at = last || (C.off === 0 && C.i === C.m - 1 && C.m > 3) ? '' : PAT[C.i % PAT.length]; return mk(a, b.f['학생'], at, MEMO[at] || '', false, C); },
        extra: (a, bs, C, emit) => { if (C.off !== 0 || C.li !== 0) return; const who = bs.map((b) => b.f['학생']), o = C.src.en.find((r) => r.f['클래스'] !== a.cls && this.attOnDay(r.f, C.iso, r.pz) && who.indexOf(r.f['학생']) < 0); if (o) emit(mk(a, o.f['학생'], '', '12월 3일 결석분', true, C)); }
      };
    })(),
`);
fs.writeFileSync(TMP, h);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = [], res = []; let bad = 0;
  try {
    await pg.route("**/app/attck.html*", (rt) => rt.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: h }));
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await sleep(2500);
    const clk = (re) => pg.evaluate((src) => { const b = [...document.querySelectorAll("button")].find((x) => new RegExp(src).test(x.textContent) && !/사진/.test(x.textContent)); if (b) b.click(); return !!b; }, re);
    await clk("계속하기"); await sleep(1800); await clk("본관"); await sleep(2500);
    await pg.evaluate(() => { location.hash = "#/수업/출결"; }); await sleep(2500);
    const F = () => pg.frames().find((f) => /app\/attck\.html/.test(f.url()));
    const cmp = () => F().evaluate(() => { const A = comp.attData0(), B = comp.rwRows(), j = (r) => JSON.stringify(Object.keys(r).sort().map((k) => [k, r[k]])); let same = 0; const diff = []; A.forEach((r, i) => { if (B[i] && j(r) === j(B[i])) same++; else diff.push([i, r.k0, B[i] && B[i].k0]); }); return { hand: A.length, decl: B.length, same, diff: diff.slice(0, 5), sample: B.slice(0, 2).map((r) => [r.k0, r.att, r.mk]) }; });
    const r1 = await cmp(); console.log("① 예시 그대로 — 같은 줄 " + r1.same + "/" + r1.hand + " (선언 " + r1.decl + "줄)", JSON.stringify(r1.diff), JSON.stringify(r1.sample)); if (r1.same !== r1.hand || r1.hand !== r1.decl || !r1.hand) bad++; res.push(["① 예시 그대로(오늘이 일요일이라 줄 적음)", r1.hand, r1.decl, r1.same]);
    // 저장을 바꿔도 같은가: 수강생이 있는 반 둘을 오늘 · 어제 요일에 시간표로 더함(마지막 수업 미체크 · 보강 꼬리표 줄 · 건너뜀 날짜 · 기간 끝 날짜까지)
    await F().evaluate(() => { const L = comp.ttL(), E = comp.attEnr(), cl = [...new Set(E.map((r) => r.f['클래스']))].filter(Boolean).slice(0, 2), DN = ["일","월","화","수","목","금","토"], d0 = new Date(), d1 = new Date(Date.now() - 864e5), T = comp.attDay(0), add = [];
      cl.forEach((c, i) => [d0, d1].forEach((d, j) => add.push({ k: "zz" + i + j, cls: c, day: DN[d.getDay()], s: (10 + i * 2) + ":00", e: (11 + i * 2) + ":00", room: "A", from: "", to: "", skip: [] })));
      add.push({ k: "zz-skip", cls: cl[0], day: DN[d0.getDay()], s: "08:00", e: "08:50", room: "A", from: "", to: "", skip: [T] }, { k: "zz-end", cls: cl[0], day: DN[d0.getDay()], s: "07:00", e: "07:50", room: "A", from: "", to: "2020-01-01", skip: [] });
      comp.ttSave(L.concat(add)); });
    await sleep(500);
    const r2 = await cmp(); console.log("② 시간표 줄 추가(건너뜀 · 기간 끝남 포함) — 같은 줄 " + r2.same + "/" + r2.hand + " (선언 " + r2.decl + "줄)", JSON.stringify(r2.diff)); if (r2.same !== r2.hand || r2.hand !== r2.decl || r2.hand < 5) bad++; res.push(["② 시간표 줄 추가(두 반 × 오늘 · 어제 · 건너뜀 · 기간 끝남)", r2.hand, r2.decl, r2.same]);
    const mkn = await F().evaluate(() => ({ mk: comp.rwRows().filter((r) => r.mk).length, blank: comp.rwRows().filter((r) => !r.att && !r.mk).length })); console.log("②b 보강 꼬리표 줄 · 미체크 줄:", JSON.stringify(mkn));
    // 원천 읽기 길: ls · screen · 함수
    const r3 = await F().evaluate(() => { const T = comp.rwRows({ from: [{ as: 'a', src: 'ls:hada-v3-tt#L' }], row: (a) => ({ k: a.k }) }), U = comp.rwRows({ from: [{ as: 'a', src: () => [{ x: 1 }, { x: 2 }] }], row: (a) => ({ x: a.x }) }), Z = comp.rwRows({ from: [{ as: 'a', src: 'ls:nope' }], row: (a) => a }); return { ls: T.length, ttL: comp.ttL().length, fn: U.length, none: Z.length }; });
    console.log("③ 원천(ls · 함수 · 없는 열쇠):", JSON.stringify(r3)); if (r3.ls !== r3.ttL || r3.fn !== 2 || r3.none !== 0) bad++;
    console.log("log=" + JSON.stringify(log), bad ? "실패 " + bad : "모두 같음");
    const td = (x) => "<td style=\"padding:6px 12px;border:1px solid #E6E4DE\">" + x + "</td>";
    fs.writeFileSync(path.join(__dirname, "261213-rows-from-compare.html"), "<!doctype html><meta charset=\"utf-8\"><title>rowsFrom 비교</title><body style=\"font:14px/1.6 sans-serif;margin:24px;color:#2E2D29\"><h3>rowsFrom 시험 — 손글 attData0() 대 선언 rwRows()</h3><p>2026-12-13 · 출결(attck) ?srv=0 복사본에 임시 선언 · 메뉴 파일 안 건드림 · 줄 = JSON 전체 비교(칸 이름 · 값 · 순서)</p><table style=\"border-collapse:collapse\"><tr>" + ["경우", "손글 줄", "선언 줄", "같은 줄"].map((x) => "<th style=\"padding:6px 12px;border:1px solid #E6E4DE;text-align:left\">" + x + "</th>").join("") + "</tr>" + res.map((r) => "<tr>" + r.map(td).join("") + "</tr>").join("") + "</table><p>" + (bad ? "실패 " + bad : "모두 같음") + "</p></body>");
  } finally { await b.close(); srv.close(); fs.unlinkSync(TMP); }
  process.exitCode = bad ? 1 : 0;
})().catch((e) => { try { fs.unlinkSync(TMP); } catch (x) { /* 없음 */ } console.error(e); process.exit(1); });
