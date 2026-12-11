// 보조창 슬롯 명세 형식 검사(261211 공통틀표 · 부품정리) — `aside.blocks`가 돌려주는 pv · btns · send가 규격을 지키는지 본다.
//   node tools/slots-check.cjs            — 화면(project/*.dc.html)을 하나씩 불러 합성 줄로 blocks를 돌려 보고 규격 · 쓰는 곳 표와 대조(어긋나면 1)
//   node tools/slots-check.cjs --list     — 쓰는 곳(화면 · 슬롯 종류)만 출력
//   node tools/slots-check.cjs --only A,B — 이 화면 파일만(예: ClassStd,EnrStd)   ·   --dir <폴더> — 다른 폴더의 화면(시험용)
// 규격 = 결과\보조창-단추줄-확인창-쓰는법-261211.md. 검사 칸:
//   pv    { t?, lines[{ t, s?, dot? }], note? }
//   btns  [{ id(겹침 없음), t, tone?('primary'|'plain'), off?, msg?, confirm | go }]   — 확인 창(confirm) 필수. go만 있으면 확인 없이 바로 실행 → 실패(go를 쓰려면 쓰는 곳 표에 'go' 허용으로 등록)
//   confirm 객체 또는 (값)=>객체 { title?, whoT?, who?[], bodyT?, body?, lnT?, lines?[], warn?, okT?, okOff?, test?, fields?[{ id, label, kind(date·time·datetime·text·long·num·sel), v?, opts?, ph? }], ok(함수 필수) }
//   send  { kind(필수), to[{ name, tel?, body?, source?, fail? }](필수), source?, body?, label?, off?, enabled?, test?, onSent?, sendOne?, max? } — test:false 금지(시험 모드만) · max ≤ 50 · 담당자 클릭 없는 발송 없음(자동 호출 칸 없음)
// 쓰는 곳 표 = tools/parts/slot-users.json — { "화면 파일 이름": ["pv"|"btns"|"send"|"go"…] }. 표에 없는 화면이 슬롯을 쓰면 실패(규격 밖 호출 — 새 쓰는 곳은 표 + 영역-부품정리 2-3장에 더함).
// 합성 줄: 화면 명세 열에 예시 값을 채운 줄을 탭마다 한 줄씩 넣어 돌림 — 줄 값이 모자라 blocks가 던지는 화면은 '못 돌림'으로 세고 실패로 보지 않음(그 화면은 --list에 표시).
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), dirI = process.argv.indexOf("--dir"), PROJ = dirI >= 0 ? path.resolve(process.argv[dirI + 1]) : path.join(ROOT, "project");
const args = process.argv.slice(2), LIST = args.includes("--list"), onlyI = args.indexOf("--only"), ONLY = onlyI >= 0 ? args[onlyI + 1].split(",") : null;

const TONES = ["primary", "plain"], KINDS = ["date", "time", "datetime", "text", "long", "num", "sel"];
const keysOk = (o, ok, where, bad) => Object.keys(o).forEach((k) => { if (!ok.includes(k)) bad.push(where + ': 규격에 없는 칸 `' + k + '`'); });
const isStr = (v) => typeof v === "string";
function checkPv(pv, bad) {
  if (typeof pv !== "object" || !pv) return bad.push("pv: 객체가 아님");
  keysOk(pv, ["t", "lines", "note"], "pv", bad);
  if (!Array.isArray(pv.lines)) return bad.push("pv.lines: 배열이 아님");
  pv.lines.forEach((l, i) => { if (!l || !isStr(l.t)) bad.push("pv.lines[" + i + "].t: 글자가 아님"); else keysOk(l, ["t", "s", "dot"], "pv.lines[" + i + "]", bad); });
}
function checkConfirm(C, where, bad) {
  if (typeof C === "function") { try { C = C({}); } catch (e) { return bad.push(where + ".confirm 함수가 던짐: " + String(e.message).slice(0, 60)); } }
  if (typeof C !== "object" || !C) return bad.push(where + ".confirm: 객체 또는 함수가 아님");
  keysOk(C, ["title", "whoT", "who", "bodyT", "body", "lnT", "lines", "warn", "okT", "okOff", "test", "fields", "ok", "items", "each", "done"], where + ".confirm", bad);
  if (typeof C.ok !== "function" && !(C.items && typeof C.each === "function")) bad.push(where + ".confirm.ok: 함수가 없음(확인했을 때 할 일)");
  if (C.who && !Array.isArray(C.who)) bad.push(where + ".confirm.who: 배열이 아님");
  if (C.lines) (Array.isArray(C.lines) ? C.lines : []).forEach((l, i) => { if (!l || !isStr(l.t)) bad.push(where + ".confirm.lines[" + i + "].t: 글자가 아님"); });
  if (C.fields) { if (!Array.isArray(C.fields)) bad.push(where + ".confirm.fields: 배열이 아님"); else { const ids = []; C.fields.forEach((q, i) => { const w = where + ".confirm.fields[" + i + "]"; if (!q || !isStr(q.id)) return bad.push(w + ".id: 글자가 아님"); if (ids.includes(q.id)) bad.push(w + ": id 겹침 " + q.id); ids.push(q.id); keysOk(q, ["id", "label", "kind", "v", "opts", "ph", "suggest", "req", "unit", "err"], w, bad); if (q.suggest != null && !(Array.isArray(q.suggest) && q.suggest.every((x) => typeof x === "string"))) bad.push(w + ".suggest: 글자 목록이 아님"); if (!isStr(q.label)) bad.push(w + ".label: 글자가 아님"); if (!KINDS.includes(q.kind)) bad.push(w + ".kind: " + q.kind + " (date·time·datetime·text·long·num·sel)"); if (q.kind === "sel" && !Array.isArray(q.opts)) bad.push(w + ".opts: sel인데 목록이 없음"); }); } }
}
function checkBtns(B, users, bad) {
  if (!Array.isArray(B)) return bad.push("btns: 배열이 아님");
  const ids = [];
  B.forEach((b, i) => { const w = "btns[" + i + "]"; if (!b || !isStr(b.id)) return bad.push(w + ".id: 글자가 아님"); if (ids.includes(b.id)) bad.push(w + ": id 겹침 " + b.id); ids.push(b.id);
    keysOk(b, ["id", "t", "tone", "off", "msg", "confirm", "go"], w, bad); if (!isStr(b.t) || !b.t) bad.push(w + ".t: 단추 이름이 없음"); if (b.tone && !TONES.includes(b.tone)) bad.push(w + ".tone: " + b.tone);
    if (b.off != null && !isStr(b.off)) bad.push(w + ".off: 글자가 아님"); if (b.msg != null && !isStr(b.msg)) bad.push(w + ".msg: 글자가 아님");
    if (b.confirm == null) { if (typeof b.go === "function") users.add("go"); else bad.push(w + ": 확인 창(confirm)도 이동(go)도 없음"); } else { if (typeof b.go === "function") bad.push(w + ": confirm과 go를 함께 줄 수 없음"); checkConfirm(b.confirm, w, bad); } });   // go만 = 다른 화면으로 가는 단추(이동만, 저장·발송 없음) — 쓰는 곳 표에 'go'로 등록한 화면만
}
function checkSend(s, bad) {
  if (typeof s !== "object" || !s) return bad.push("send: 객체가 아님");
  keysOk(s, ["kind", "to", "source", "body", "label", "off", "enabled", "test", "onSent", "sendOne", "max"], "send", bad);
  if (!isStr(s.kind) || !s.kind) bad.push("send.kind: 종류 이름이 없음");
  if (!Array.isArray(s.to)) bad.push("send.to: 배열이 아님"); else s.to.forEach((x, i) => { if (!x || !isStr(x.name)) bad.push("send.to[" + i + "].name: 글자가 아님"); else keysOk(x, ["name", "tel", "body", "source", "fail"], "send.to[" + i + "]", bad); });
  if (s.test === false) bad.push("send.test: false 금지 — 시험 모드만(실제 발송은 서버 연결 때 sendOne으로)");
  if (s.max != null && !(s.max >= 1 && s.max <= 50)) bad.push("send.max: " + s.max + " — 상한 50");
  if (s.onSent != null && typeof s.onSent !== "function") bad.push("send.onSent: 함수가 아님");
  if (s.sendOne != null && typeof s.sendOne !== "function") bad.push("send.sendOne: 함수가 아님");
}

function sweep(file) {
  const src = fs.readFileSync(file, "utf8"), m = src.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return { skip: "스크립트 없음" };
  class D { constructor(p) { this.props = p || {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
  const store = {};
  global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.window = { innerWidth: 1920, addEventListener() {}, hadaGo() {} };
  global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; } };
  let c; try { const C = new Function("DCLogic", m[1] + ";return Component")(D); c = new C({}); c.flash = c.flash || (() => {}); } catch (e) { return { skip: "불러오기 실패: " + String(e.message).slice(0, 50) }; }
  try { c.renderVals(); } catch (e) { /* 그려지지 않아도 명세는 읽음 */ }
  let sp; try { sp = c.SPEC(); } catch (e) { return { skip: "SPEC 실패" }; }
  const A = sp && sp.aside; if (!A || typeof A.blocks !== "function") return { used: new Set(), bad: [], ran: 0, fail: 0 };
  const stat = ((sp.tabs || []).map((t) => t.status)).concat([undefined]), used = new Set(), bad = [];
  let ran = 0, fail = 0;
  stat.forEach((st) => {
    let r; try { r = Object.assign({}, c.HK().newRow(), { name: "예시", status: st }); (sp.cols || []).forEach((col) => { if (r[col.key] == null || r[col.key] === "") r[col.key] = col.type === "date" ? "2026-12-10" : col.type === "num" ? "1" : (col.opts && col.opts[0]) || "예시"; }); } catch (e) { r = { name: "예시", status: st }; }
    const cc = { S: c.state || {}, sel0: r, isNw: false, accent: "#2F4FA8", stC: {} };
    let tabs; try { tabs = (typeof A.tabs === "function" ? A.tabs(r, cc) : A.tabs) || []; } catch (e) { tabs = []; }
    (tabs.length ? tabs : [undefined]).forEach((t) => { let K; try { K = A.blocks(r, cc, t) || {}; ran++; } catch (e) { fail++; return; }
      const w = []; if (K.pv) { used.add("pv"); checkPv(K.pv, w); } if (K.btns) { used.add("btns"); checkBtns(K.btns, used, w); } if (K.send) { used.add("send"); checkSend(K.send, w); }
      w.forEach((x) => { const t2 = (st || "-") + "/" + (t || "-") + ": " + x; if (!bad.includes(t2)) bad.push(t2); }); });
  });
  return { used, bad, ran, fail };
}

const usersPath = path.join(ROOT, "tools", "parts", "slot-users.json"), USERS = fs.existsSync(usersPath) ? JSON.parse(fs.readFileSync(usersPath, "utf8")) : {};
const files = fs.readdirSync(PROJ).filter((f) => /\.dc\.html$/.test(f) && !/^C-/.test(f) && !/^(Prototype|P01)\./.test(f)).filter((f) => !ONLY || ONLY.includes(f.replace(/\.dc\.html$/, "")));
let total = 0, nBad = 0, skip = 0; const seen = {}, out = [];
files.forEach((f) => { const name = f.replace(/\.dc\.html$/, ""), src = fs.readFileSync(path.join(PROJ, f), "utf8"); if (!src.includes("asBtns(")) return;   // 슬롯 코드가 없는 옛 화면은 제외
  const R = sweep(path.join(PROJ, f)); if (R.skip) { skip++; out.push("  건너뜀 " + name + " — " + R.skip); return; }
  const used = [...R.used].sort(); if (used.length) seen[name] = used; total += R.ran;
  const reg = USERS[name] || [], extra = used.filter((u) => !reg.includes(u)), problems = R.bad.slice();
  extra.forEach((u) => problems.push("쓰는 곳 표(tools/parts/slot-users.json)에 없는 슬롯 사용: " + u));
  if (used.length || R.fail) out.push((problems.length ? "✗ " : "· ") + name + (used.length ? " [" + used.join(",") + "]" : "") + (R.fail ? " (못 돌린 탭 " + R.fail + ")" : "") + (problems.length ? "\n" + problems.map((x) => "      " + x).join("\n") : ""));
  if (problems.length) nBad += problems.length; });
const miss = Object.keys(USERS).filter((n) => !n.startsWith("_")).filter((n) => !seen[n] && (!ONLY || ONLY.includes(n)));
if (!LIST) miss.forEach((n) => out.push("  ? 표에는 있으나 이번에 슬롯이 안 잡힘: " + n + " (합성 줄로는 안 나오는 화면일 수 있음 — 경고만)"));
console.log(out.join("\n"));
if (LIST) { console.log("\n쓰는 곳:", JSON.stringify(seen)); process.exit(0); }
console.log("슬롯 검사: 화면 " + files.length + " · 돌린 탭 " + total + " · 건너뜀 " + skip + " · 어긋남 " + nBad);
process.exit(nBad ? 1 : 0);
