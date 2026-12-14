// 화면 명세(SPEC()) 칸 이름 검사(대표 261212 블록 조립 8단계): 화면은 공용 보기를 명세로만 부른다 → 명세에 쓸 수 있는 칸 이름은 등록된 것뿐.
//   node tools/spec-keys-check.cjs            — 모든 화면의 SPEC()을 읽어 칸 이름이 tools/parts/spec-keys.json(등록표)에 있는지 대조(없으면 1)
//   node tools/spec-keys-check.cjs --learn    — 지금 화면들에 쓰인 칸 이름 전부를 등록표에 합침(처음 한 번 · 새 칸을 일부러 더할 때 뒤에 설명을 적음)
//   node tools/spec-keys-check.cjs --only A,B — 이 화면 파일만 · --dir <폴더> 다른 폴더의 화면
// 등록표 꼴: { "경로": ["칸", …] } — 경로 "" = SPEC() 맨 위, "cols[]" = 열 하나, "tabs[]" = 탭 하나, "aside" · "cal" · "dash" 등 = 그 객체 안(한 단계).
// 새 칸이 필요하면 공용 보기(엔진)가 그 칸을 읽게 한 뒤 `--learn`으로 등록하고 영역-부품정리 2-3장에 한 줄을 더한다(화면이 몰래 새 칸을 만들어 쓰지 못하게).
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), args = process.argv.slice(2), LEARN = args.includes("--learn");
const dirI = args.indexOf("--dir"), PROJ = dirI >= 0 ? path.resolve(args[dirI + 1]) : path.join(ROOT, "project");
const onlyI = args.indexOf("--only"), ONLY = onlyI >= 0 ? args[onlyI + 1].split(",") : null;
const REG = path.join(ROOT, "tools", "parts", "spec-keys.json");

function spec(file) {
  const src = fs.readFileSync(file, "utf8"), m = src.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return null;
  class D { constructor(p) { this.props = p || {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
  const store = {};
  global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.window = { innerWidth: 1920, addEventListener() {}, hadaGo() {} };
  global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; } };
  let c; try { const C = new Function("DCLogic", m[1] + ";return Component")(D); c = new C({}); c.flash = c.flash || (() => {}); } catch (e) { return null; }
  try { c.renderVals(); } catch (e) { /* 그려지지 않아도 명세는 읽음 */ }
  try { return c.SPEC(); } catch (e) { return null; }
}
const plain = (o) => o && typeof o === "object" && !Array.isArray(o) && Object.getPrototypeOf(o) === Object.prototype;
// 칸 이름 모으기: 맨 위 + 한 단계 아래(객체 · 객체 배열의 원소)
function collect(sp) {
  const out = {}; const add = (p, k) => { (out[p] = out[p] || new Set()).add(k); };
  Object.keys(sp).forEach((k) => {
    add("", k); const v = sp[k];
    if (k === "variant" && plain(v)) Object.keys(v).forEach((n) => { if (plain(v[n])) Object.keys(v[n]).forEach((q) => add("variant[]", q)); });   // 갈래는 이름으로 담음 — 이름은 열쇠가 아니라 값, 안쪽 칸만 등록
    else if (plain(v)) Object.keys(v).forEach((q) => add(k, q));
    else if (Array.isArray(v)) v.forEach((e) => { if (plain(e)) Object.keys(e).forEach((q) => add(k + "[]", q)); });
  });
  return out;
}

const files = fs.readdirSync(PROJ).filter((f) => /\.dc\.html$/.test(f) && !/^C-/.test(f) && !/^(Prototype|P01)\./.test(f)).filter((f) => !ONLY || ONLY.includes(f.replace(/\.dc\.html$/, "")));
const seen = {}, perFile = {}; let ran = 0, skip = 0;
files.forEach((f) => {
  const sp = spec(path.join(PROJ, f)); if (!sp || !plain(sp)) { skip++; return; }
  ran++; const got = collect(sp); perFile[f] = got;
  Object.keys(got).forEach((p) => { seen[p] = seen[p] || new Set(); got[p].forEach((k) => seen[p].add(k)); });
});
const reg = fs.existsSync(REG) ? JSON.parse(fs.readFileSync(REG, "utf8")) : { "_설명": "화면 명세(SPEC()) 칸 이름 등록표 — tools/spec-keys-check.cjs가 대조. 새 칸은 엔진이 읽게 한 뒤 --learn 으로 등록." };
if (LEARN) {
  Object.keys(seen).forEach((p) => { const cur = new Set(reg[p] || []); seen[p].forEach((k) => cur.add(k)); reg[p] = [...cur].sort(); });
  const sorted = { "_설명": reg["_설명"] }; Object.keys(reg).filter((k) => k !== "_설명").sort().forEach((k) => (sorted[k] = reg[k]));
  fs.writeFileSync(REG, JSON.stringify(sorted, null, 1) + "\n"); console.log("등록표 갱신: 경로 " + (Object.keys(sorted).length - 1) + "개 · 화면 " + ran); process.exit(0);
}
let bad = 0; const lines = [];
Object.keys(perFile).forEach((f) => { Object.keys(perFile[f]).forEach((p) => { const ok = new Set(reg[p] || []); [...perFile[f][p]].filter((k) => !ok.has(k)).forEach((k) => { bad++; lines.push("✗ " + f.replace(/\.dc\.html$/, "") + " · " + (p || "(맨 위)") + " · 등록 안 된 칸 `" + k + "`"); }); }); });
console.log(lines.join("\n") + (lines.length ? "\n" : "") + "명세 칸 검사: 화면 " + ran + " · 건너뜀 " + skip + " · 어긋남 " + bad);
process.exit(bad ? 1 : 0);
