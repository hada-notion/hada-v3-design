// 검사 도구의 헤드리스 브라우저 찾기 — 한 곳(261213 대표 지시: 클라우드 이사 준비, 리눅스에서도)
//   순서: ① 환경변수 HADA_BROWSER ② Windows(Edge 둘 · Chrome — 지금 동작 그대로) ③ 리눅스 흔한 경로 + 클라우드 Playwright(/opt/pw-browsers) ④ PATH에서 이름 찾기
//   require("./browser-path.cjs").find() = 경로 | null · .need() = 경로, 없으면 이유 찍고 종료(2)
//   node tools/browser-path.cjs          — 고른 경로 · 이유 찍기
//   node tools/browser-path.cjs --test   — 고르기 단위 시험(가짜 경로 목록)
const fs = require("fs"), path = require("path");
const WIN = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"];
const LINUX = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/snap/bin/chromium", "/usr/bin/microsoft-edge"];
// 클라우드 Playwright 설치본: /opt/pw-browsers/chromium-<버전>/chrome-linux64|chrome-linux/chrome (버전 숫자가 달라도 찾음; 높은 버전 먼저)
function pwChromes(root = "/opt/pw-browsers", ls = (d) => fs.readdirSync(d)) {
  let dirs = []; try { dirs = ls(root).filter((n) => /^chromium-\d+$/.test(n)); } catch (e) { return []; }
  dirs.sort((a, b) => parseInt(b.slice(9)) - parseInt(a.slice(9)));
  const out = []; for (const d of dirs) for (const sub of ["chrome-linux64", "chrome-linux"]) out.push(root + "/" + d + "/" + sub + "/chrome");
  return out;
}
const NAMES = ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "microsoft-edge", "msedge", "chrome"];
// 고르기(시험할 수 있게 바깥 것을 받음): env · platform · exists(p) · PATH 문자열
function pick({ env = process.env, platform = process.platform, pw = pwChromes, exists = (p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } }, PATH = process.env.PATH || process.env.Path || "" } = {}) {
  const tried = [];
  if (env.HADA_BROWSER) { tried.push(env.HADA_BROWSER); if (exists(env.HADA_BROWSER)) return { path: env.HADA_BROWSER, how: "HADA_BROWSER", tried }; return { path: null, tried, why: "HADA_BROWSER=" + env.HADA_BROWSER + " 파일 없음" }; }
  const fixed = platform === "win32" ? WIN : [...LINUX, ...pw()];
  for (const p of fixed) { tried.push(p); if (exists(p)) return { path: p, how: "고정 경로", tried }; }
  const sep = platform === "win32" ? ";" : ":", ext = platform === "win32" ? [".exe"] : [""];
  for (const dir of String(PATH).split(sep).filter(Boolean)) for (const n of NAMES) for (const e of ext) { const p = (platform === "win32" ? path.win32 : path.posix).join(dir, n + e); if (exists(p)) return { path: p, how: "PATH", tried }; }
  tried.push("PATH: " + NAMES.join(" · "));
  return { path: null, tried, why: "헤드리스 브라우저를 못 찾음 — HADA_BROWSER=<경로>로 주거나 chromium · google-chrome을 설치" };
}
const find = () => pick().path;
function need() { const r = pick(); if (r.path) return r.path; console.error("✗ " + r.why + "\n  찾아본 곳: " + r.tried.join(" | ")); process.exit(2); }
// 브라우저를 띄울 때 공용으로 붙일 인자 — root(클라우드)는 Chromium 샌드박스가 안 떠서 --no-sandbox. Windows는 getuid가 없어 빈 배열(동작 그대로)
function extraArgs(uid = process.getuid ? process.getuid() : -1) { return uid === 0 ? ["--no-sandbox"] : []; }
// 프로세스 트리 끄기: Windows = taskkill /T, 그 밖 = 프로세스 묶음(-pid)에 SIGKILL, 안 되면 그 pid만
function killTree(pid) { if (!pid) return; const cp = require("child_process");
  if (process.platform === "win32") { try { cp.spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) { } return; }
  try { process.kill(-pid, "SIGKILL"); } catch (e) { try { process.kill(pid, "SIGKILL"); } catch (e2) { } } }
module.exports = { pick, find, need, killTree, extraArgs, pwChromes, WIN, LINUX };
if (require.main === module) {
  if (process.argv.includes("--test")) { let bad = 0; const t = (n, got, want) => { const ok = got === want; if (!ok) bad++; console.log((ok ? "통과 " : "실패 ") + n + " — " + got + (ok ? "" : " (기대 " + want + ")")); };
    const has = (L) => (p) => L.includes(p);
    t("윈도 Edge(x86) 먼저", pick({ env: {}, platform: "win32", exists: has([WIN[0], WIN[2]]), PATH: "" }).path, WIN[0]);
    t("윈도 Chrome만", pick({ env: {}, platform: "win32", exists: has([WIN[2]]), PATH: "" }).path, WIN[2]);
    t("환경변수 우선", pick({ env: { HADA_BROWSER: "/opt/x/chrome" }, platform: "linux", exists: has(["/opt/x/chrome", "/usr/bin/chromium"]), PATH: "" }).path, "/opt/x/chrome");
    t("환경변수 파일 없음 = 실패(다른 데로 안 넘어감)", pick({ env: { HADA_BROWSER: "/nope" }, platform: "linux", exists: has(["/usr/bin/chromium"]), PATH: "" }).path, null);
    t("리눅스 chromium", pick({ env: {}, platform: "linux", exists: has(["/usr/bin/chromium", "/usr/bin/google-chrome"]), PATH: "" }).path, "/usr/bin/chromium");
    t("리눅스 google-chrome-stable", pick({ env: {}, platform: "linux", exists: has(["/usr/bin/google-chrome-stable"]), PATH: "" }).path, "/usr/bin/google-chrome-stable");
    t("리눅스 snap", pick({ env: {}, platform: "linux", exists: has(["/snap/bin/chromium"]), PATH: "" }).path, "/snap/bin/chromium");
    t("리눅스 PATH", pick({ env: {}, platform: "linux", exists: has(["/home/u/.local/bin/chromium"]), PATH: "/usr/local/bin:/home/u/.local/bin" }).path, "/home/u/.local/bin/chromium");
    const pw = (L) => () => L, PWV = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", PWO = "/opt/pw-browsers/chromium-900/chrome-linux/chrome";
    t("리눅스 Playwright(chrome-linux64)", pick({ env: {}, platform: "linux", pw: pw([PWV]), exists: has([PWV]), PATH: "" }).path, PWV);
    t("리눅스 Playwright(chrome-linux)", pick({ env: {}, platform: "linux", pw: pw([PWO]), exists: has([PWO]), PATH: "" }).path, PWO);
    t("리눅스 시스템 chromium이 Playwright보다 먼저", pick({ env: {}, platform: "linux", pw: pw([PWV]), exists: has([PWV, "/usr/bin/chromium"]), PATH: "" }).path, "/usr/bin/chromium");
    t("pwChromes 버전 높은 것 먼저 · 두 폴더", pwChromes("/r", () => ["chromium-900", "chromium-1243", "chromium_headless_shell-1243", "x"]).join(","), "/r/chromium-1243/chrome-linux64/chrome,/r/chromium-1243/chrome-linux/chrome,/r/chromium-900/chrome-linux64/chrome,/r/chromium-900/chrome-linux/chrome");
    t("pwChromes 폴더 없음 = 빈 목록", pwChromes("/nope-xyz").length, 0);
    t("root면 --no-sandbox", extraArgs(0).join(), "--no-sandbox");
    t("일반 사용자 · Windows(-1)는 인자 없음", extraArgs(1000).length + "," + extraArgs(-1).length, "0,0");
    t("리눅스에서 윈도 경로는 안 고름", pick({ env: {}, platform: "linux", exists: has([WIN[0]]), PATH: "" }).path, null);
    t("없음 = null · 이유", String(!!pick({ env: {}, platform: "linux", exists: () => false, PATH: "/usr/bin" }).why), "true");
    console.log(bad ? "실패 " + bad : "모두 통과"); process.exit(bad ? 1 : 0); }
  const r = pick(); console.log(r.path ? "브라우저: " + r.path + " (" + r.how + ")" : "✗ " + r.why + "\n  찾아본 곳: " + r.tried.join(" | ")); process.exit(r.path ? 0 : 2);
}
