// 예시 데이터 검사(대표 261211 "이름 표에 없는 이름" 검사) — 조각을 모아 체험 모드로 한 번 돌려 본다.
//   node tools/seed-check.cjs            검사만(오류가 있으면 종료 코드 1)
//   node tools/seed-check.cjs --dump 파일   채워진 저장값 전체를 JSON 으로 적음(회귀 비교용 — 틀 바꾸기 전 · 후 같은 날 두 번 돌려 비교)
//   node tools/seed-check.cjs --script 파일  틀 + 조각을 모은 입구 글만 따로 적음(옛 글과 비교용)
// 검사 = ① 조각이 오류 없이 돈다 ② NM('종류', 이름) 의 이름이 tools/seed-names.json 에 있다 ③ 앞 단계가 NM(…, 1)로 만들기 전에 고르지 않았다(쌓는 순서)
//        ④ 연락처는 010-0000-000n 꼴만 ⑤ (알림) 이름 표에만 있고 아무 조각도 만들지 않은 이름
const fs = require("fs"), path = require("path"), vm = require("vm");
const seed = require("./menus/seed.cjs");
const names = JSON.parse(fs.readFileSync(path.join(__dirname, "seed-names.json"), "utf8"));
const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };

const text = seed.script();
if (arg("--script")) fs.writeFileSync(arg("--script"), text);

const err = [], made = {}, order = seed.pieces();
const kinds = Object.keys(names).filter((k) => !k.startsWith("_"));
let cur = "";
function NM(kind, name, make) {
  const tag = "[" + cur + "] ";
  if (kinds.indexOf(kind) < 0) { err.push(tag + "모르는 종류 '" + kind + "' (이름 표 종류: " + kinds.join(" · ") + ")"); return name; }
  if (names[kind].indexOf(name) < 0) { err.push(tag + kind + " 이름 표에 없는 이름: " + name); return name; }
  made[kind] = made[kind] || {};
  if (make) { if (made[kind][name]) err.push(tag + kind + " '" + name + "'을(를) 두 번 만듦(먼저 만든 곳: " + made[kind][name] + ")"); else made[kind][name] = cur; }
  else if (!made[kind][name]) err.push(tag + kind + " '" + name + "'은(는) 앞 단계가 만들기 전에 골랐음(쌓는 순서 — 규칙 1장)");
  return name;
}

// 조각마다 지금 어느 조각인지 알리려고, 조각 머리 표지 주석을 보고 cur 갱신
const marked = text.replace(/\/\/ ── (\S+) \(order (\d+)\) ──/g, (m, f) => "__SEED_CUR('" + f + "');\n    " + m);
const store = {};
const LS = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
const ctx = {
  localStorage: LS, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  location: { search: "?srv=0&demo=1", hostname: "hada-notion.github.io" }, URLSearchParams, Date,
  __SEED_STRICT: true, __SEED_NM: NM, __SEED_CUR: (f) => { cur = f; },
};
let ranOk = true;
try { vm.runInNewContext(marked, ctx, { timeout: 20000 }); } catch (e) { ranOk = false; err.push("[" + cur + "] 실행 오류: " + (e && e.message)); }
if (ranOk && !("hada-v3-demo" in store)) err.push("체험 모드로 안 돌았음(표지 hada-v3-demo 없음)");

// 연락처 검사: 저장값 안 모든 글자에서 전화 꼴을 찾아 010-0000-000n 아니면 오류
const phoneBad = {};
const scan = (k, v) => { String(v).replace(/0\d{1,2}-\d{3,4}-\d{4}/g, (p) => { if (!/^010-0000-000\d$/.test(p) && !/^02-000-000\d$/.test(p) && !/^000-00-0000\d$/.test(p)) phoneBad[k + " " + p] = 1; return p; }); };
Object.keys(store).forEach((k) => { if (k !== "hada-v3-schools") scan(k, store[k]); });
Object.keys(phoneBad).forEach((x) => err.push("연락처 꼴이 아님(010-0000-000n 만): " + x));

const idle = [];
kinds.forEach((k) => names[k].forEach((n) => { if (!(made[k] && made[k][n])) idle.push(k + ":" + n); }));

if (arg("--dump")) { const o = {}; Object.keys(store).sort().forEach((k) => { o[k] = store[k]; }); fs.writeFileSync(arg("--dump"), JSON.stringify(o, null, 1)); }

console.log("조각 " + order.length + "개: " + order.map((p) => p.menu + "/" + p.file + "(" + p.order + ")").join(" · "));
console.log("저장 " + Object.keys(store).length + "곳 · 만든 이름: " + kinds.map((k) => k + " " + Object.keys(made[k] || {}).length + "/" + names[k].length).join(" · "));
if (idle.length) console.log("알림: 이름 표에만 있고 아무 조각도 안 만든 이름 " + idle.length + "개 — " + idle.slice(0, 8).join(" · ") + (idle.length > 8 ? " …" : ""));
if (err.length) { console.log("오류 " + err.length + "건:\n  " + err.slice(0, 40).join("\n  ")); process.exit(1); }
console.log("예시 데이터 검사 통과(오류 0)");
