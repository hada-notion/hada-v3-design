// make.cjs가 부르는 본체(시안 전용) — 앞/뒤 캡처 · 자동 비교 · index.html 생성. 원본은 안 건드림.
const fs = require("fs"), path = require("path"), os = require("os");
const CODE = { "fs-11.5": 4, "fs-12.5": 9, "fs-9": 7, "fs-18": 3, "sp-11": 8, "sp-13": 9, "rd-2": 13, "rd-7": 5, "rd-9": 8, "rd-11": 2, "rd-13": 4 };   // decide.txt '다음' 줄의 코드 곳 수
// 재현 조각: 화면 첫 상태에서 안 보이는 부품(눌러서 열리는 것)을 그 화면 CSS · 부품 원본의 똑같은 글자(스타일)로 그림 — 값 이름 그대로
const MENUCSS = `<style>.pop{background:#FFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px #E3E1DC;padding:4px;font-size:13px}.menu{width:240px;max-height:320px;overflow:auto}.menu .hd{padding:6px 8px 4px;font-size:11px;color:#8F8C85}.menu button{display:flex;align-items:center;gap:10px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;font:inherit;text-align:left;cursor:pointer;color:#1F1E1B}.menu button[data-on="1"]{background:#F1F0EC}.menu i{width:28px;height:28px;flex:none;border:1px solid #E3E1DC;border-radius:6px;display:flex;align-items:center;justify-content:center;background:#FFF}.menu small{display:block;color:#8F8C85;font-size:11.5px}</style>`;   // 편집기 CSS(docs/app/stu.html .menu 구역 · hada-doc.js .pop)와 같은 글자
const INJ = {
  menu: MENUCSS + `<div class="pop menu" role="listbox" style="position:fixed;left:330px;top:150px;z-index:9999"><div class="hd">블록</div><button type="button" role="option" data-on="1"><i>◆</i><span>제목 1<small>큰 제목</small></span></button><button type="button" role="option" data-on="0"><i>◆</i><span>표<small>칸을 나눈 표</small></span></button><button type="button" role="option" data-on="0"><i>◆</i><span>채움 칸<small>학생마다 다른 값</small></span></button></div>`,
  seg: `<div style="position:fixed;left:330px;top:150px;z-index:9999;background:#fff;padding:14px;border:1px solid #E3E1DC;display:flex;flex-direction:column;gap:10px"><div role="group" style="display:inline-flex;gap:2px;padding:2px;background:#EFEEEB;border-radius:15px;width:max-content"><button type="button" style="height:26px;padding:0 8px;border:0;border-radius:13px;background:#FFFFFF;color:#1F1E1B;box-shadow:0 1px 2px rgba(31,30,27,.08);font-size:12.5px;font-weight:600;font-family:inherit">사진</button><button type="button" style="height:26px;padding:0 8px;border:0;border-radius:13px;background:transparent;color:#6B6962;font-size:12.5px;font-family:inherit">영상</button><button type="button" style="height:26px;padding:0 8px;border:0;border-radius:13px;background:transparent;color:#6B6962;font-size:12.5px;font-family:inherit">음성</button></div><span style="display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:13px;background:#E8EDF8;color:#2F4FA8;font-size:12px;width:max-content">오버레이 칩</span></div>`,
};
// 값마다 고른 화면(1~2곳). only = 이 값만 세고 번호표를 붙임
const PICK = {
  "fs-11.5": [{ s: "stu", label: "편집기 '/' 블록 메뉴(재현 조각)", file: "stu", inj: "menu", where: "편집기 부품 CSS .menu small(코드 4곳) — 눌러서 여는 메뉴라 화면 첫 상태엔 없음" }],
  "fs-12.5": [{ s: "stu", label: "보조창 속성 고르기 칩(재현 조각)", file: "stu", inj: "seg", where: "보조창 사진 · 속성 칩 aside-media · 02-markup(코드 9곳) — 눌러서 여는 보조창 안" }],
  "fs-9": [{ s: "seasonstd", label: "시즌 → 연간 달력", file: "seasonstd", where: "연간 달력 요일 글자(시즌 화면)" }],
  "fs-18": [{ s: "cal-print", label: "운영일정 → 인쇄 미리보기 제목", file: "cal", click: ["css:[aria-label*=인쇄]"], where: "인쇄 미리보기 창 제목(코드 3곳) — 인쇄 버튼을 눌러야 보임" }, { s: "stu-print", label: "재원생 → 인쇄 미리보기 제목", file: "stu", click: ["css:[aria-label*=인쇄]"] }],
  "sp-11": [{ s: "basebranch", label: "관 현황", file: "basebranch" }, { s: "coststd", label: "비용", file: "coststd" }],
  "sp-13": [{ s: "basebranch", label: "관 현황", file: "basebranch" }, { s: "cal", label: "운영일정(월간)", file: "cal" }],
  "rd-2": [{ s: "legalstd", label: "법정 서류", file: "legalstd" }, { s: "basebranch", label: "관 현황", file: "basebranch" }],
  "rd-7": [{ s: "tdck", label: "tdck", file: "tdck" }, { s: "flstd", label: "flstd", file: "flstd" }],
  "rd-9": [{ s: "cal-aside", label: "운영일정 → 일정 보조창(켬 스위치)", file: "cal", click: ["강사 회의"] }],
  "rd-11": [{ s: "ck-att-now", label: "출석체크 부품 견본(모바일 칩 .m-ckc 꼴)", abs: "tools/parts/p37/ck-att-now.html", where: "앱 화면(docs/app)에는 0곳 — 모바일 CSS(tools/mobile.css .m-ckc)와 출석체크 견본에만" }],
  "rd-13": [{ s: "pop-hide-cal", label: "숨김 달력 팝업 견본", abs: "tools/parts/p37/pop-hide-cal.html" }, { s: "seg", label: "속성 칩 · 오버레이 칩 26px 알약(재현 조각)", file: "stu", inj: "seg" }],
};
module.exports = async function ({ b, VALS, transform, PROBE, RECTS, APP, OUT, ROOT }) {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "size-merge-")), AFT = path.join(TMP, "app"); fs.mkdirSync(AFT);
  const files = new Set(); for (const l of Object.values(PICK)) for (const x of l) if (x.file) files.add(x.file);
  for (const f of files) fs.writeFileSync(path.join(AFT, f + ".html"), transform(fs.readFileSync(path.join(APP, f + ".html"), "utf8")));
  const absAfter = (abs) => { const d = path.join(TMP, "abs"); fs.mkdirSync(d, { recursive: true }); const p = path.join(d, path.basename(abs)); fs.writeFileSync(p, transform(fs.readFileSync(path.join(ROOT, abs), "utf8"))); return p; };
  const html = [], summary = [];
  const open = async (ctx, after, x, v) => {
    const p = await ctx.newPage(), url = x.abs ? "file://" + (after ? absAfter(x.abs) : path.join(ROOT, x.abs)) : "file://" + path.join(after ? AFT : APP, x.file + ".html") + "?srv=0";
    await p.goto(url); await p.waitForTimeout(x.abs ? 200 : 1300);
    for (const t of x.click || []) { await (t.startsWith("css:") ? p.locator(t.slice(4)) : p.getByText(t, { exact: false })).first().click({ timeout: 3000 }); await p.waitForTimeout(700); }
    if (x.inj) { await p.evaluate((h) => { const d = document.createElement("div"); d.innerHTML = h; while (d.firstChild) document.body.appendChild(d.firstChild); }, after ? transform(INJ[x.inj]) : INJ[x.inj]); await p.waitForTimeout(200); }
    return p;
  };
  for (const v of VALS) {
    const only = [{ ...v, from: v.from }], rows = [];
    for (const x of PICK[v.id]) {
      const c1 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }), c4 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 4 });
      const pb = await open(c1, false, x, v), idx = (await pb.evaluate(PROBE(only)))[v.id];
      const sample = await pb.evaluate((i) => { const els = [...document.querySelectorAll("body *")]; return i.slice(0, 2).map((k) => (els[k].textContent || "").trim().slice(0, 18) || "<" + els[k].tagName.toLowerCase() + ">"); }, idx);
      const rb = await pb.evaluate(RECTS(idx));
      // 가까이 모인 칸 묶음 하나를 자리로(가로 780 · 세로 320 안)
      let u = null; const order = rb.map((r, k) => k).sort((a, k) => rb[a][1] - rb[k][1] || rb[a][0] - rb[k][0]);
      for (const k of order) { const r = rb[k]; if (r[2] > 600 || r[3] > 160) continue; const n = u ? [Math.min(u[0], r[0]), Math.min(u[1], r[1]), Math.max(u[2], r[0] + r[2]), Math.max(u[3], r[1] + r[3])] : [r[0], r[1], r[0] + r[2], r[1] + r[3]]; if (!u || (n[2] - n[0] <= 780 && n[3] - n[1] <= 320)) u = n; }
      if (!u) u = [rb[0][0], rb[0][1], rb[0][0] + Math.min(rb[0][2], 700), rb[0][1] + Math.min(rb[0][3], 300)];
      const pad = 16, cw = Math.max(380, Math.ceil(u[2] - u[0] + 2 * pad)), clip = { x: Math.max(0, Math.min(1440 - cw, Math.floor(u[0] - pad))), y: Math.max(0, Math.floor(u[1] - pad)), width: Math.min(1440, cw), height: Math.ceil(u[3] - u[1] + 2 * pad) };
      const r0 = rb[order.find((k) => rb[k][2] <= 600 && rb[k][3] <= 160) ?? order[0]], zc = { x: Math.max(0, Math.floor(r0[0] - 10)), y: Math.max(0, Math.floor(r0[1] - 10)), width: Math.min(260, Math.ceil(r0[2] + 20)), height: Math.min(110, Math.ceil(r0[3] + 20)) };
      const key = v.id + "-" + x.s;
      const shot = async (p, nm, cl) => { await p.screenshot({ path: path.join(OUT, nm), clip: cl, fullPage: true }); };
      await shot(pb, key + "-앞.png", clip);
      const pa = await open(c1, true, x, v); const ra = await pa.evaluate(RECTS(idx)), left = (await pa.evaluate(PROBE(only)))[v.id].length;
      await shot(pa, key + "-뒤.png", clip);
      if (left) { const lk = (await pa.evaluate(PROBE(only)))[v.id]; console.log("  뒤에 남은 칸:", await pa.evaluate((i) => (document.querySelectorAll("body *")[i].getAttribute("style") || document.querySelectorAll("body *")[i].className || "").slice(0, 200), lk[0])); }
      const pb4 = await open(c4, false, x, v), pa4 = await open(c4, true, x, v); await shot(pb4, key + "-앞-확대.png", zc); await shot(pa4, key + "-뒤-확대.png", zc);
      const dw = rb.reduce((t, r, k) => t + Math.abs(ra[k][2] - r[2]), 0) / rb.length, dh = rb.reduce((t, r, k) => t + Math.abs(ra[k][3] - r[3]), 0) / rb.length;
      // 앞뒤 그림이 다른 점 비율(자동)
      const dp = await (await c1.newPage()).evaluate(async ([a, c]) => { const L = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; }); const A = await L(a), B = await L(c), w = Math.min(A.width, B.width), h = Math.min(A.height, B.height), cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.drawImage(A, 0, 0); const da = g.getImageData(0, 0, w, h).data; g.clearRect(0, 0, w, h); g.drawImage(B, 0, 0); const db = g.getImageData(0, 0, w, h).data; let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 24) n++; return n / (w * h); },
        ["data:image/png;base64," + fs.readFileSync(path.join(OUT, key + "-앞.png")).toString("base64"), "data:image/png;base64," + fs.readFileSync(path.join(OUT, key + "-뒤.png")).toString("base64")]);
      rows.push({ x, key, n: idx.length, sample, dw, dh, dp, left, clip });
      for (const c of [c1, c4]) await c.close();
    }
    summary.push({ v, rows });
    console.log(v.id, rows.map((r) => r.x.s + ":" + r.n + "칸 Δ" + r.dw.toFixed(1) + "×" + r.dh.toFixed(1) + " 다른점 " + (r.dp * 100).toFixed(1) + "% 뒤남음 " + r.left).join(" | "));
  }
  fs.writeFileSync(path.join(OUT, "summary.json"), JSON.stringify(summary.map((s) => ({ id: s.v.id, name: s.v.name, code: CODE[s.v.id], rows: s.rows.map((r) => ({ screen: r.x.label, n: r.n, sample: r.sample, dw: +r.dw.toFixed(2), dh: +r.dh.toFixed(2), diffPct: +(r.dp * 100).toFixed(2), left: r.left, key: r.key, where: r.x.where || "", injected: !!r.x.inj })) })), null, 1));
  fs.rmSync(TMP, { recursive: true, force: true });
  await b.close();
  require("./index.cjs");
};
