// 시안 시험(2-1-59): ⑬ 관계 칸(kind 'rel' · relSet) · ⑯ 덧붙임 메모(note · rn*)를 앱 화면 복사 없이(docs/app/stu.html · billstd.html 그대로 열어) 부품(relSet · rn*) 동작 확인 + 캡처 2장. 메뉴 파일 안 건드림
// 실행: node tools/parts/drafts/261213-rel-billnote-test.cjs [출력폴더]   (브라우저 = playwright 기본 chromium)
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.resolve(process.argv[2] || __dirname);
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port, b = await chromium.launch(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = [], bad = [];
  const ok = (name, c) => { console.log((c ? "✓ " : "✗ ") + name); if (!c) bad.push(name); };
  try {
    // ── ⑬ 학생: 형제/자매 짝 손글(sibSet) = 부품(relSet), 관계 칸(rel) 확인 창 ──
    let pg = await b.newPage({ viewport: { width: 1300, height: 760 }, deviceScaleFactor: 1 });
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.goto(base + "/app/stu.html?srv=0"); await sleep(2500);
    const A = await pg.evaluate(() => {
      const k = ["s1", "s2", "s3", "s4"], D = k.map((x) => ({ name: x })), P0 = ["x|y"];
      const a = comp.sibSet({ sibP: P0 }, k[0], [k[1], k[2]]), n = comp.relSet(P0, k[0], [k[1], k[2]]);
      const a2 = comp.sibSet({ sibP: a }, k[1], [k[3]]), n2 = comp.relSet(n, k[1], [k[3]]);
      const X = comp.relApply({ sibP: ["x|y"] }, "sibP", k[0], k[1] + "," + k[2]);
      return { same1: JSON.stringify(a) === JSON.stringify(n), same2: JSON.stringify(a2) === JSON.stringify(n2), apply: JSON.stringify(X.sibP) === JSON.stringify(a), both: comp.relOf(n, k[1]).includes(k[0]) && comp.relOf(n, k[0]).includes(k[2]), names: k };
    });
    ok("sibSet = relSet (한쪽 넣기)", A.same1); ok("sibSet = relSet (다른 줄 덧붙임)", A.same2); ok("relApply = lx 복사본 짝 갱신", A.apply); ok("양쪽에서 읽힘(relOf)", A.both);
    const F = await pg.evaluate(() => {
      const NM = ["김하나", "이둘", "박셋", "최넷", "정다섯", "한여섯", "오일곱", "서여덟"], D = NM.map((n, i) => ({ name: n, key: "s" + i })), k = D.map((x) => x.key), vals = { sib: k[1] };
      const f = comp.fieldMake({ id: "sib", label: "형제/자매", kind: "rel", v: vals.sib, rel: { self: k[0], max: 6, rows: () => D.map((x) => ({ v: x.key, t: x.name })) } }, { vals, set: (id, v) => { vals[id] = v; } });
      f.ch[2].tog({}); const after = vals.sib; f.ch.find((c) => c.on).tog({});
      return { chOn: f.chOn, n: f.ch.length, on: f.ch.filter((c) => c.on).map((c) => c.t), noSelf: !f.ch.some((c) => c.t === D[0].name), added: after.split(",").length === 2, off: vals.sib.split(",").length };
    });
    ok("rel 칸 = 칩 칸(chOn · 후보에서 나 빠짐 · 켜고 끄기)", F.chOn && F.noSelf && F.added && F.off === 1 && F.n <= 6);
    await pg.evaluate(() => {
      const NM = ["김하나", "이둘", "박셋", "최넷", "정다섯", "한여섯", "오일곱", "서여덟"], D = NM.map((n, i) => ({ name: n, key: "s" + i })), k = D.map((x) => x.key);
      comp.openConfirm({ title: "형제/자매 이어 주기 (관계 칸 rel)", whoT: "학생", who: [D[0].name], fields: [{ id: "sib", label: "형제/자매", kind: "rel", v: k[1], rel: { self: k[0], max: 8, rows: () => D.map((x) => ({ v: x.key, t: x.name })) } }], lnT: "이 일이 일으키는 것", lines: [{ t: "고른 학생의 형제/자매 칸에도 이 학생이 이어집니다(한쪽에 넣으면 양쪽)" }], okT: "이어 주기", ok: () => ({ ok: 1, fail: [] }) }, "형제/자매");
    }); await sleep(900);
    await pg.screenshot({ path: path.join(OUT, "261213-rel-field.png") });
    await pg.close();

    // ── ⑯ 청구: 청구 메모(rn*, 청구 메모 선언 billNoteDecl) ──
    pg = await b.newPage({ viewport: { width: 1300, height: 700 }, deviceScaleFactor: 1 });
    pg.on("pageerror", (e) => log.push("pageerror " + e.message));
    await pg.addInitScript(() => { try { localStorage.setItem("hada-v3-bill", JSON.stringify({ v: 1, L: [
      { id: "b1", mon: "2026.12", cls: "중2 수학 A", name: "김하나", st: "확정", amt: 300000, got: 0, at: "2026-12-01" },
      { id: "b2", mon: "2026.12", cls: "중2 영어 B", name: "이둘", st: "확정", amt: 280000, got: 100000, at: "2026-12-01" },
      { id: "b3", mon: "2026.11", cls: "중2 수학 A", name: "김하나", st: "완납", amt: 300000, got: 300000, at: "2026-11-01", paid: "2026.11.05" }] })); } catch (e) { /* 없음 */ } });
    await pg.goto(base + "/app/billstd.html?srv=0"); await sleep(2500);
    await pg.evaluate(() => { const L = [{ id: "b1", mon: "2026.12", cls: "중2 수학 A", name: "김하나", st: "확정", amt: 300000, got: 0, at: "2026-12-01" }, { id: "b2", mon: "2026.12", cls: "중2 영어 B", name: "이둘", st: "확정", amt: 280000, got: 100000, at: "2026-12-01" }, { id: "b3", mon: "2026.11", cls: "중2 수학 A", name: "김하나", st: "완납", amt: 300000, got: 300000, at: "2026-11-01", paid: "2026.11.05" }]; comp.billAll = () => L.slice(); comp.setState({ bnV: Date.now() }); }); await sleep(600);
    const B = await pg.evaluate(() => {
      const Real = window.hadaRole, As = (role) => Object.assign(Object.create(Real), { role: () => role }); window.AsRole = As;
      const N = comp.billNoteDecl(), R = {}; ["원장", "실장", "강사", "조교"].forEach((role) => { window.hadaRole = As(role); R[role] = ["read", "edit", "trash"].map((a) => comp.rnCan(N, a)); }); window.hadaRole = As("원장");
      const cell = [comp.rnCell(N, "b1", false), comp.rnCell(N, "b3", true), comp.rnCell(N, "", false)], ph = N.ph || "＋ 메모", edx = [comp.rnEdX(N, "b1", false), comp.rnEdX(N, "b3", true), comp.rnEdX(N, "", false)];
      const w = comp.rnSave(N, "b1", "  12/25에   낸다고 함 ", JSON.parse(JSON.stringify(comp.state.lx || {})));
      return { roles: R, cell, ph, edx, w, got: comp.rnGet(N, "b1"), colX: typeof comp.rnColX(N, (r) => r.bid, (r) => r.status === "완납").edX };
    });
    ok("역할별 권한 rnCan: 원장 = 모두 · 실장 = 지우기만 못 함 · 강사 = 못 고침", B.roles["원장"].every(Boolean) && B.roles["실장"][1] === true && B.roles["실장"][2] === false && B.roles["강사"][1] === false);
    ok("칸 글 · 고침 판정 rnCell/rnEdX: 비면 안내 글 · 읽기만이면 빈 글 · 줄 없으면 빈 글 / 고침 true · 읽기만 글 · 줄 없음 글", B.cell[0] === B.ph && B.cell[1] === "" && B.cell[2] === "" && B.edx[0] === true && typeof B.edx[1] === "string" && typeof B.edx[2] === "string");
    ok("rnSave가 저장하고 rnGet이 읽음(공백 정리)", B.w === null && B.got === "12/25에 낸다고 함");
    await sleep(600); await pg.screenshot({ path: path.join(OUT, "261213-billnote-note.png") });
    const U = await pg.evaluate(() => { const As = window.AsRole, N = comp.billNoteDecl(); const m1 = comp.rnGet(N, "b1"); window.hadaRole = As("강사"); const deny = comp.rnSave(N, "b2", "x", {}); window.hadaRole = As("실장"); const t = comp.rnSave(N, "b1", "", {}); window.hadaRole = As("원장"); return { m1, deny, t, still: comp.rnGet(N, "b1") }; });
    ok("강사 = 못 고침 · 실장 = 지우기 못 함(이유 글)", /보이지 않습니다/.test(U.deny || "") && /삭제는/.test(U.t || "") && U.still === U.m1);
    await pg.keyboard.press("Control+z"); await sleep(900);
    const Z = await pg.evaluate(() => ({ memo: comp.rnGet(comp.billNoteDecl(), "b1"), mark: !!((comp.state.lx || {}).rnUndo) })); ok("Ctrl+Z로 메모가 앞 값(빈 글)으로", Z.memo === "");
    console.log("log=" + JSON.stringify(log), JSON.stringify({ A: A.names, F, B: B.roles, Z }));
    if (log.length) bad.push("pageerror");
  } finally { await b.close(); srv.close(); }
  if (bad.length) { console.error("✗ 어긋남: " + bad.join(" · ")); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
