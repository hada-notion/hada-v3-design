// 화면 쪽 래칫(261221 대표 지시 · 총괄 승인): 만든 화면(docs/app/*.html)을 예시 데이터로 열어, 실제로 그려진 요소의
// 글자 크기 · 글자 굵기 · 글자 색 · 모서리 · 단추 높이를 화면마다 센다. 기준표(screen-style-baseline.json)보다
// '새 값'이 생기거나 개수가 늘면 실패. 소스 래칫(value-check)은 날 값만 보므로, 부품이 화면마다 계산해 낸 값
// (숫자 카드 글자 줄임 35.8px · 단추 높이 여러 종 등)은 여기서 잡는다.
//
//   node tools/screen-style-check.cjs                 — 검사(먼저 node tools/rebuild.cjs로 docs/app을 만들어 둠)
//   node tools/screen-style-check.cjs --only lessonstd,cnstd   — 그 화면만(id = docs/app 파일 이름)
//   node tools/screen-style-check.cjs --write         — 기준 쓰기(총괄만, main에서). --only와 같이 쓰면 그 화면만 바꿈
//   node tools/screen-style-check.cjs --self          — 비교 규칙 단위 시험(브라우저 없음)
// 결과: exit 0 = 통과(줄어든 것은 통과 + '--write 권함' 한 줄) · 1 = 늘어남 · 새 값 · 화면 오류 · 기준 없음 · 2 = 브라우저 없음
// rebuild --check에는 넣지 않음(빌드마다 1~2분 + 브라우저) — 배포 직전 regress와 같은 자리에서 돌림(총괄 261221).
// 같은 결과가 나오게: 시각 고정(2026-12-21 10:00, Asia/Seoul) · 창 1400×820 · 예시 데이터(index ?demo=1) · 움직임 줄이기.
// 서버 · 브라우저 포트는 빈 포트(0)를 잡고, 끝나면 이 도구가 띄운 서버 · 브라우저만 끈다(tmpclean).
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", "docs"), BASE_F = path.join(__dirname, "screen-style-baseline.json");
const KINDS = ["글자 크기", "글자 굵기", "글자 색", "모서리", "단추 높이"];
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ONLY = (arg("--only", "") || "").split(",").filter(Boolean), WRITE = process.argv.includes("--write");
const FIX_TIME = Date.parse("2026-12-21T10:00:00+09:00"), W = 1400, H = 820;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 비교(순수 함수 — --self로 시험) ──
// base · now = { 화면 id: { 종류: { 값: 개수 } } }. 늘어남 = 새 값 또는 개수 증가, 줄어듦 = 값이 사라지거나 개수 감소
function compare(base, now) {
  const up = [], down = [], noBase = [];
  for (const id of Object.keys(now)) {
    if (!base[id]) { noBase.push(id); continue; }
    for (const k of KINDS) {
      const b = base[id][k] || {}, n = now[id][k] || {};
      for (const v of Object.keys(n)) { const a = b[v] || 0; if (n[v] > a) up.push({ id, k, v, from: a, to: n[v] }); else if (n[v] < a) down.push({ id, k, v, from: a, to: n[v] }); }
      for (const v of Object.keys(b)) if (!(v in n)) down.push({ id, k, v, from: b[v], to: 0 });
    }
  }
  return { up, down, noBase };
}
if (process.argv.includes("--self")) {
  const base = { a: { "글자 크기": { "14px": 10, "12px": 5 }, "단추 높이": { "36px": 4 } } };
  const t = (name, now, want) => { const r = compare(base, now); const got = [r.up.length, r.down.length, r.noBase.length].join("/"); console.log((got === want ? "✓ " : "✗ ") + name + " — 늘/줄/기준없음 " + got + (got === want ? "" : " (기대 " + want + ")")); return got === want; };
  const ok = [
    t("같음 = 통과", { a: { "글자 크기": { "14px": 10, "12px": 5 }, "단추 높이": { "36px": 4 } } }, "0/0/0"),
    t("새 값 = 늘어남", { a: { "글자 크기": { "14px": 10, "12px": 5, "15px": 1 }, "단추 높이": { "36px": 4 } } }, "1/0/0"),
    t("개수 증가 = 늘어남", { a: { "글자 크기": { "14px": 11, "12px": 5 }, "단추 높이": { "36px": 4 } } }, "1/0/0"),
    t("값 사라짐 · 개수 감소 = 줄어듦", { a: { "글자 크기": { "14px": 9 }, "단추 높이": { "36px": 4 } } }, "0/2/0"),
    t("기준에 없는 화면", { b: { "글자 크기": { "14px": 1 } } }, "0/0/1"),
  ].every(Boolean);
  process.exit(ok ? 0 : 1);
}

// ── 화면 안에서 재기(문자열로 넣음) ──
const MEASURE = String.raw`(() => {
  const R = {}; for (const k of ${JSON.stringify(KINDS)}) R[k] = {};
  const add = (k, v) => { if (v) R[k][v] = (R[k][v] || 0) + 1; };
  const hex = (c) => { const m = c.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/); if (!m) return c; const h = [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, "0")).join("").toUpperCase(); return "#" + h + (m[4] !== undefined && +m[4] < 1 ? " " + Math.round(+m[4] * 100) + "%" : ""); };
  const px = (s) => { const n = parseFloat(s); return isNaN(n) ? s : (Math.round(n * 100) / 100) + "px"; };
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) continue;
    const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { add("글자 크기", px(cs.fontSize)); add("글자 굵기", cs.fontWeight); add("글자 색", hex(cs.color)); }
    if (cs.borderTopLeftRadius !== "0px") add("모서리", cs.borderTopLeftRadius.indexOf("%") > 0 ? cs.borderTopLeftRadius : px(cs.borderTopLeftRadius));
    if (el.tagName === "BUTTON" || el.getAttribute("role") === "button") add("단추 높이", Math.round(r.height) + "px");
  }
  return R;
})()`;
// 새 문서마다 먼저: 시각 고정(흐르는 시간은 그대로) · 오류 모으기 · 막히는 창 막기
const PRE = `(()=>{ const RD = Date, FIX = ${FIX_TIME}, T0 = performance.now(); const now = () => FIX + (performance.now() - T0);
  function D(...a) { return new.target ? (a.length ? new RD(...a) : new RD(now())) : new RD(now()).toString(); }
  D.prototype = RD.prototype; D.now = now; D.parse = RD.parse; D.UTC = RD.UTC; window.Date = D;
  window.__err = []; addEventListener('error', e => __err.push(String(e.message))); addEventListener('unhandledrejection', e => __err.push('promise: ' + String(e.reason && e.reason.message || e.reason)));
  window.alert = () => {}; window.confirm = () => true; window.prompt = () => null; window.print = () => {}; window.open = () => null; })();`;

(async () => {
  const APP = path.join(ROOT, "app");
  if (!fs.existsSync(APP)) { console.error("✗ docs/app 없음 — 먼저 node tools/rebuild.cjs"); process.exit(1); }
  let ids = fs.readdirSync(APP).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).sort();
  if (ONLY.length) { const miss = ONLY.filter((x) => !ids.includes(x)); if (miss.length) { console.error("✗ 없는 화면: " + miss.join(", ")); process.exit(1); } ids = ids.filter((x) => ONLY.includes(x)); }
  let base = null; try { base = JSON.parse(fs.readFileSync(BASE_F, "utf8")).pages; } catch (e) { }
  if (!base && !WRITE) { console.error("✗ 기준 없음(tools/screen-style-baseline.json) — 총괄이 main에서 --write"); process.exit(1); }

  const T = require("./tmpclean.cjs"), BP = require("./browser-path.cjs"), EXE = BP.need();
  // 서버: 빈 포트, 이 도구 것만
  const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".md": "text/markdown; charset=utf-8", ".woff2": "font/woff2" };
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const site = "http://127.0.0.1:" + srv.address().port;
  // 브라우저: 디버그 포트도 빈 포트(0) — 고른 포트는 사용자 폴더의 DevToolsActivePort에서 읽음
  const ud = T.dir("hada-style-edge-");
  T.proc(cp.spawn(EXE, ["--headless=new", ...BP.extraArgs(), "--disable-gpu", "--no-first-run", "--disable-background-networking", "--disable-component-update", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--remote-debugging-port=0", "--user-data-dir=" + ud, "about:blank"], { stdio: "ignore", detached: process.platform !== "win32" }));
  let dport = null; for (let i = 0; i < 100 && !dport; i++) { try { dport = +fs.readFileSync(path.join(ud, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch (e) { await sleep(100); } }
  if (!dport) { console.error("✗ 브라우저 디버그 포트를 못 읽음"); srv.close(); process.exit(1); }
  let tabs = []; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch("http://127.0.0.1:" + dport + "/json")).json(); if (tabs.find((x) => x.type === "page")) break; } catch (e) { } await sleep(150); }
  const ws = new WebSocket(tabs.find((x) => x.type === "page").webSocketDebuggerUrl); let id = 0; const wait = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}, ms = 60000) => new Promise((r) => { const i = ++id; const t = setTimeout(() => { delete wait[i]; r({ error: { message: "시간 초과 " + method } }); }, ms); wait[i] = (d) => { clearTimeout(t); r(d); }; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr, ms) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, ms); if (r.error) return { __fail: r.error.message }; const x = r.result; return x.exceptionDetails ? { __fail: String(x.exceptionDetails.exception && x.exceptionDetails.exception.description || x.exceptionDetails.text).slice(0, 200) } : x.result.value; };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setTimezoneOverride", { timezoneId: "Asia/Seoul" });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: PRE });
  const go = async (url) => { await send("Page.navigate", { url }); for (let i = 0; i < 100; i++) { const s = await ev("document.readyState"); if (s === "complete") break; await sleep(100); } await ev("document.fonts ? document.fonts.ready.then(() => 1) : 1"); await sleep(1200); };

  await go(site + "/index.html?demo=1"); await sleep(800);   // 예시 데이터 채우기(index가 한 번 채움)
  // 화면마다 같은 출발점: 예시 데이터를 채운 직후의 저장소를 떠 두고, 새 문서마다 그대로 되돌림
  // (앞 화면이 남긴 저장 — 색 배정 · 열기 요청 등 — 때문에 --only로 혼자 열 때와 값이 달라지지 않게)
  const snap = await ev("JSON.stringify(Object.assign({}, localStorage))");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `(()=>{ try { const S = ${JSON.stringify(snap)}; localStorage.clear(); sessionStorage.clear(); const o = JSON.parse(S); for (const k in o) localStorage.setItem(k, o[k]); } catch (e) {} })();` });
  const now = {}, errs = {}, t0 = Date.now();
  for (const pid of ids) {
    await go(site + "/app/" + pid + ".html");
    const m = await ev(MEASURE, 30000), e = await ev("window.__err || []");
    if (m && m.__fail) (errs[pid] = errs[pid] || []).push("재기 실패: " + m.__fail); else now[pid] = m;
    if (Array.isArray(e) && e.length) (errs[pid] = errs[pid] || []).push(...e.slice(0, 3));
  }
  try { ws.close(); } catch (e) { } srv.close(); T.sweep();
  const secs = Math.round((Date.now() - t0) / 1000);

  if (WRITE) {
    const old = (() => { try { return JSON.parse(fs.readFileSync(BASE_F, "utf8")).pages || {}; } catch (e) { return {}; } })();
    const pages = ONLY.length ? Object.assign({}, old, now) : now;
    const sorted = {}; for (const k of Object.keys(pages).sort()) { sorted[k] = {}; for (const kd of KINDS) sorted[k][kd] = Object.fromEntries(Object.entries(pages[k][kd] || {}).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))); }
    fs.writeFileSync(BASE_F, JSON.stringify({ _설명: "화면 쪽 래칫 기준 — tools/screen-style-check.cjs --write로만 씀(총괄, main). 화면 id → 종류 → 값: 개수", pages: sorted }, null, 1) + "\n");
    console.log("✓ 기준 씀: 화면 " + Object.keys(now).length + "개 (" + secs + "초)" + (Object.keys(errs).length ? " — 오류 난 화면은 빠짐: " + Object.keys(errs).join(", ") : ""));
    process.exit(0);
  }
  const r = compare(base, now); let bad = false;
  for (const [pid, L] of Object.entries(errs)) { bad = true; console.log("✗ 화면 오류 " + pid + " — " + L.join(" | ").slice(0, 300)); }
  for (const pid of r.noBase) { bad = true; console.log("✗ 기준에 없는 화면 " + pid + " — 새 화면이면 총괄이 --write"); }
  for (const x of r.up) { bad = true; console.log("✗ " + x.id + " · " + x.k + " · " + x.v + " · " + (x.from ? x.from + " → " + x.to : "새 값 (" + x.to + ")")); }
  if (r.down.length) console.log("· 줄었음 " + r.down.length + "건(" + [...new Set(r.down.map((x) => x.id))].length + "화면) — --write 권함");
  console.log((bad ? "✗ 늘어남 " + r.up.length + " · 오류 " + Object.keys(errs).length + " · 기준 없음 " + r.noBase.length : "✓ 화면 스타일 늘어남 없음") + " (화면 " + Object.keys(now).length + "개, " + secs + "초)");
  process.exit(bad ? 1 : 0);
})();
