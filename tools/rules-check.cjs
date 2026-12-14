// 메뉴 업무 규칙 선언 검사(대표 261214, 메뉴 폴더 rules.cjs): 값만 — 코드는 옮기지 않고 '어디에 있는지'만 잇는다.
//   오류(멈춤): id 없음·중복 · t 비어 있음 · src가 '서버' | '서버 확인 필요' | '화면' 아님 · at 파일 없음 · screen이 명세 id에 없음 · 모르는 칸 이름
//   경고(멈추지 않음): at 줄 번호가 파일 줄 수를 넘음 — 코드가 바뀌어 줄이 밀렸을 수 있으니 줄을 다시 맞출 것
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), MENUS = path.join(ROOT, "tools", "menus");
const L = require("./menus/load.cjs"), specIds = new Set(require("./db-specs.cjs").concat(require("./std/base-specs.cjs")).map((x) => x.id));
const OKSRC = ["서버", "서버 확인 필요", "화면"], KEYS = ["id", "screen", "t", "src", "diff", "at", "who", "menu"];
const err = [], warn = [], seen = new Set();
for (const r of L.rules()) {
  const w = (m) => err.push(r.menu + "/" + (r.id || "?") + ": " + m);
  if (!r.id || !/^[a-z0-9-]+$/.test(r.id)) w("id는 영문 소문자·숫자·-");
  else if (seen.has(r.id)) w("id 중복"); else seen.add(r.id);
  if (!String(r.t || "").trim()) w("t(규칙 한 줄) 비어 있음");
  if (!OKSRC.includes(r.src)) w("src는 " + OKSRC.join(" | ") + " 중 하나(지금 '" + r.src + "')");
  Object.keys(r).filter((k) => !KEYS.includes(k)).forEach((k) => w("모르는 칸 '" + k + "'"));
  if (r.screen && !specIds.has(r.screen)) w("screen '" + r.screen + "'이 명세 id에 없음");
  if (r.at) {
    const m = /^(.+?):(\d+)$/.exec(r.at), f = m && path.join(MENUS, m[1]);
    if (!m || !fs.existsSync(f)) w("at '" + r.at + "' 파일 없음(꼴 폴더/파일:줄)");
    else { const n = fs.readFileSync(f, "utf8").split("\n").length; if (+m[2] > n) warn.push(r.id + ": at " + r.at + " — 파일은 " + n + "줄(줄이 밀림)"); }
  }
}
warn.forEach((x) => console.log("  △ " + x));
if (err.length) { err.forEach((x) => console.log("  ✗ " + x)); process.exit(1); }
console.log("  업무 규칙 " + L.rules().length + "개 · 서버 " + L.rules().filter((r) => r.src === "서버").length + " · 서버 확인 필요 " + L.rules().filter((r) => r.src === "서버 확인 필요").length + " · 화면 " + L.rules().filter((r) => r.src === "화면").length);
