// 세션이 자기 가지를 cal-std 에 직접 병합한다(총괄 없이).  사용: node tools/merge-in.cjs <가지>   (어느 작업 폴더에서 불러도 됨)
//
// 하는 일(순서): 잠금 → 메인 폴더(cal-std)가 깨끗한지 → 병합(커밋 전까지) → 만든 파일(docs/app·docs/index.html·Std 화면)은 항상 다시 만듦
//   → 조립 맞추기(assemble) → table/dash-sync → build-app → 검사(sync --check · parts-check --std 어긋남 0) → 병합 커밋.
// 만든 파일은 .gitattributes 의 merge=regen 으로 충돌이 나지 않고(우리 쪽을 두고 다시 만듦), 손으로 쓴 파일 충돌만 사람이 풂.
// 검사가 하나라도 걸리면 병합을 되돌리고(merge --abort) 이유를 출력한 뒤 멈춘다 — cal-std 는 병합 전 그대로.
// 하지 않는 것: push · 서버 · 다른 세션 가지. 병합 뒤 자기 정리(worktree·가지·시험 폴더)는 메뉴폴더-규칙 '병합 뒤 청소' 절.
const cp = require("child_process"), fs = require("fs"), path = require("path");

const branch = process.argv[2];
if (!branch) { console.error("사용: node tools/merge-in.cjs <가지>"); process.exit(1); }

const git = (cwd, a) => cp.spawnSync("git", a, { cwd, encoding: "utf8", timeout: 280000 });
const node = (cwd, a) => cp.spawnSync("node", a, { cwd, encoding: "utf8", timeout: 280000 });
const lastLine = (r) => ((r.stdout || "") + (r.stderr || "")).trim().split("\n").pop();

// 이 도구가 있는 폴더(어느 worktree 든)로 cal-std 를 체크아웃한 메인 폴더를 찾는다
const here = path.resolve(__dirname, "..");
const wt = git(here, ["worktree", "list", "--porcelain"]).stdout.split("\n\n").map((b) => b.split("\n"));
const mainBlock = wt.find((b) => b.includes("branch refs/heads/cal-std"));
if (!mainBlock) { console.error("cal-std 를 체크아웃한 작업 폴더를 못 찾음"); process.exit(1); }
const R = mainBlock[0].replace(/^worktree /, "");
const common = path.resolve(R, git(R, ["rev-parse", "--git-common-dir"]).stdout.trim());

// 잠금: 한 번에 하나만 병합(오래된 잠금 20분 뒤 풀림)
const lock = path.join(common, "merge-in.lock");
const take = () => { try { fs.writeFileSync(lock, process.pid + " " + branch + " " + here, { flag: "wx" }); return true; } catch (e) { return false; } };
if (!take()) {
  let age = 0, txt = "";
  try { age = Date.now() - fs.statSync(lock).mtimeMs; txt = fs.readFileSync(lock, "utf8"); } catch (e) { console.error("잠금이 막 풀렸거나 바뀜 — 잠시 뒤 다시 실행하세요."); process.exit(3); }
  let dead = false;   /* 잠금에 적힌 PID가 이미 없으면(병합 도중 죽음) 20분 기다리지 않고 바로 풂 */
  const pid = parseInt(txt, 10); if (pid) { try { process.kill(pid, 0); } catch (e) { dead = e.code === "ESRCH"; } }
  if (age > 20 * 60 * 1000 || dead) {
    /* 풀기 직전 내용이 그대로일 때만 지움(다른 병합이 방금 새로 잡은 잠금을 지우지 않게) */
    try { if (fs.readFileSync(lock, "utf8") === txt) fs.unlinkSync(lock); } catch (e) {}
    if (!take()) { console.error("잠금을 다시 못 잡음 — 다른 병합이 먼저 잡음. 잠시 뒤 다시 실행하세요."); process.exit(3); }
  }
  else { let who = ""; try { who = " — " + fs.readFileSync(lock, "utf8").trim().split(" ").slice(1).join(" "); } catch (e) {} console.error("다른 병합이 진행 중입니다(" + Math.round(age / 1000) + "초 전 시작" + who + "). 잠시 뒤 다시 실행하세요."); process.exit(3); }
}
let held = true;
const release = () => { if (held) { held = false; try { if (parseInt(fs.readFileSync(lock, "utf8"), 10) === process.pid) fs.unlinkSync(lock); } catch (e) {} } };   /* 내 잠금일 때만 지움 */
process.on("exit", release);

/* 되돌림이 끝까지 됐는지 확인(261211 표 세션 메인 폴더 사고: 도중 실패 뒤 파일이 남음) — 진행 중 병합 표시 · 남은 변경 파일 · 끝 커밋이 병합 전과 같은지. 어긋나면 크게 알림(자동으로 지우지는 않음 — 남의 작업일 수 있어 사람이 보고 정리) */
const GEN = [/^docs\/app\//, /^docs\/index\.html$/, /^project\/(.+Std|Library|Progress|Dash)\.dc\.html$/];
const isGen = (f) => GEN.some((r) => r.test(f));
let prevSha = "";
const verifyBack = () => {
  const mh = git(R, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).status === 0;
  let left = git(R, ["status", "--porcelain"]).stdout.split("\n").filter(Boolean);
  /* 병합 --abort는 병합이 안 건드린 파일의 로컬 변경을 남김 → 다시 만든 산출물(docs/app · project 생성물, 추적 중인 것)만 남았으면 HEAD로 되돌려 자동 정리. 그 밖의 파일이 섞이면 건드리지 않고 아래에서 목록 출력 */
  if (!mh && left.length) {
    const tr = left.filter((l) => !/^\?\?/.test(l)), fp = (l) => l.slice(3).replace(/^"|"$/g, "");
    const gens = tr.filter((l) => isGen(fp(l))).map(fp);
    if (gens.length && gens.length === left.length) { for (let i = 0; i < gens.length; i += 40) git(R, ["checkout", "--", ...gens.slice(i, i + 40)]); console.error("남은 산출물 " + gens.length + "개를 HEAD로 자동 정리(docs/app · project 생성물뿐이었음)"); left = git(R, ["status", "--porcelain"]).stdout.split("\n").filter(Boolean); }
  }
  const head = git(R, ["rev-parse", "--short", "HEAD"]).stdout.trim();
  const moved = prevSha && head !== prevSha;
  if (!mh && !left.length && !moved) { console.error("되돌림 확인: 메인 폴더 깨끗함(병합 표시 없음 · 남은 파일 0 · 끝 " + head + ")"); return true; }
  console.error("\n######## 수동 정리 필요 — 되돌림이 끝까지 안 됨 ########");
  if (mh) console.error("  · 병합이 아직 진행 중으로 남아 있음(MERGE_HEAD) — 메인 폴더(" + R + ")에서 git merge --abort");
  if (moved) console.error("  · 끝 커밋이 병합 전(" + prevSha + ")과 다름: 지금 " + head);
  if (left.length) console.error("  · 남은 변경 파일 " + left.length + "개:\n" + left.slice(0, 20).map((l) => "      " + l).join("\n") + (left.length > 20 ? "\n      … 외 " + (left.length - 20) + "개" : ""));
  console.error("  → 산출물 말고 다른 파일이 섞여 있어 자동 정리하지 않았음. 총괄에게 알리고, 다른 병합은 이 정리가 끝나기 전엔 막힐 수 있음.\n########");
  return false;
};
/* merge --abort 가 '병합이 안 건드린 변경'에 막혀 실패할 때(261212 menu-base-1 · icon-bell): 남은 변경이 '가지가 바꾼 파일 + 만든 파일'뿐일 때만 reset --hard HEAD. 그 밖의 파일이 섞이면 건드리지 않음(가지 커밋은 그대로라 되돌릴 수 있음) */
const hardBack = () => {
  const br = new Set(git(R, ["diff", "--name-only", "HEAD", branch]).stdout.split("\n").filter(Boolean));
  const left = git(R, ["status", "--porcelain"]).stdout.split("\n").filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, "")).map((x) => (x.includes(" -> ") ? x.split(" -> ")[1] : x));
  const strays = left.filter((f) => !br.has(f) && !isGen(f));
  if (strays.length) { console.error("abort 실패 + 가지·산출물이 아닌 파일 " + strays.length + "개가 섞여 있어 reset 안 함: " + strays.slice(0, 8).join(" ")); return false; }
  const r = git(R, ["reset", "--hard", "HEAD"]);
  console.error("abort 실패 → 범위 확인(가지 파일 + 산출물뿐) 뒤 reset --hard HEAD: " + (r.status === 0 ? "됨" : "실패 — " + lastLine(r)));
  return r.status === 0;
};
const fail = (msg, abort) => {
  console.error("STOP " + msg);
  if (abort) { const a = git(R, ["merge", "--abort"]); console.error("병합 되돌림: " + (a.status === 0 ? "됨(cal-std 는 병합 전 그대로)" : "실패 — " + lastLine(a))); if (a.status !== 0) hardBack(); verifyBack(); }
  process.exit(2);
};
process.on("uncaughtException", (e) => { console.error("STOP 예상 못 한 오류: " + (e && e.message)); try { git(R, ["merge", "--abort"]); } catch (x) {} verifyBack(); process.exit(2); });

if (git(R, ["rev-parse", "--verify", "-q", branch]).status !== 0) fail("가지 '" + branch + "' 가 없음", false);
const st = git(R, ["status", "--porcelain"]).stdout.split("\n").filter(Boolean);
if (st.length) {
  /* 멈춘 이유를 알아보게: 변경 파일(최대 12) · 마지막 수정 시각 · 경로로 본 추정 소유(추정일 뿐 — 확인은 해당 세션에) */
  const own = (f) => /^docs\/app\/|^docs\/index\.html|^project\/.+\.dc\.html$/.test(f) ? "만든 파일(재생성 잔여) — 누가 메인 폴더에서 build-app · sync · assemble을 돌린 흔적" : (/^tools\/menus\/([^/]+)\//.exec(f) ? "메뉴 " + /^tools\/menus\/([^/]+)\//.exec(f)[1] + " 세션" : /^tools\/(parts|form|frame|table|page)/.test(f) ? "기본틀 세션" : "알 수 없음");
  const lines = st.slice(0, 12).map((l) => { const f = l.slice(3).replace(/^"|"$/g, ""); let t = "?"; try { t = new Date(fs.statSync(path.join(R, f)).mtimeMs).toLocaleString("ko-KR", { hour12: false }); } catch (e) { t = "(삭제됨)"; } return "   " + l.slice(0, 2) + " " + f + "  · 수정 " + t + "  · 추정: " + own(f); });
  fail("메인 폴더(cal-std)에 커밋 안 된 변경 " + st.length + "개 — 먼저 정리해야 함(작업은 자기 worktree에서, 메인 폴더 직접 작업 금지)\n" + lines.join("\n") + (st.length > 12 ? "\n   … 외 " + (st.length - 12) + "개" : ""), false);
}
const prev = git(R, ["rev-parse", "--short", "HEAD"]).stdout.trim();
prevSha = prev;
if (git(R, ["merge-base", "--is-ancestor", branch, "HEAD"]).status === 0) { console.log("이미 병합됨 — 끝 " + prev); process.exit(0); }

// 만든 파일(=병합 때 우리 쪽을 두고 다시 만듦) 판별: .gitattributes 와 같은 목록

const m = git(R, ["merge", "--no-commit", "--no-ff", "-X", "ignore-cr-at-eol", branch]);
const unmerged = git(R, ["diff", "--name-only", "--diff-filter=U"]).stdout.split("\n").filter(Boolean);
const real = unmerged.filter((f) => !isGen(f));
if (real.length) fail("직접 풀어야 할 충돌 " + real.length + "개: " + real.join(" ") + "\n  (손으로 쓴 파일입니다 — 총괄에게 알리거나 가지를 cal-std 쪽에서 먼저 합쳐 보세요)", true);
if (m.status !== 0 && !unmerged.length) fail("병합 실패: " + lastLine(m), true);
for (const f of unmerged) { // 만든 파일의 충돌(한쪽 삭제 등): 우리 쪽을 두거나 지우고 아래에서 다시 만듦
  if (git(R, ["checkout", "--ours", "--", f]).status === 0) git(R, ["add", "--", f]); else git(R, ["rm", "-q", "-f", "--", f]);
}

const steps = [
  ["조립(assemble --write)", ["tools/menus/assemble.cjs", "--write"]],
  ["Std 다시 만들기", ["tools/parts-check.cjs", "--std", "--write"]],
  ["gen-dash", ["tools/gen-dash.cjs"]],   /* 대시보드 화면 = 명세(db-specs) · gen-dash-vals에서 만든 파일 — 명세가 바뀌면 옛 예시 줄이 남으므로 table-sync 앞에서 다시 만듦(261211) */
  ["form-sync", ["tools/form-sync.cjs"]],   /* 공용 폼 부품 → 표 원본 복사(261212 빠져 있던 단계) */
  ["frame-sync", ["tools/frame-sync.cjs"]],
  ["table-sync", ["tools/table-sync.cjs"]],
  ["dash-sync", ["tools/dash-sync.cjs"]],
  ["gen-settings", ["tools/gen-settings.cjs"]],   /* 설정 화면 생성(261212 빠져 있던 단계) */
  ["Std 다시 만들기(뒤)", ["tools/parts-check.cjs", "--std", "--write"]],   /* 261212: Std 복사본이 읽는 원본(Settings.dc.html · frame-sync 뒤의 틀 영역)이 위 단계에서 바뀌므로, 그 뒤에 한 번 더 — 없으면 menu-base-1 · icon-bell 병합이 마지막 검사에서 어긋남으로 실패 */
  ["build-app", ["tools/build-app.cjs"]],
];
for (const [name, a] of steps) {
  const r = node(R, a);
  if (r.status !== 0 && !/parts-check/.test(a[0])) fail(name + " 실패: " + lastLine(r), true);
  console.log(name + ": " + lastLine(r).slice(0, 80));
}
for (const t of ["table-sync", "frame-sync", "dash-sync"]) {
  const r = node(R, ["tools/" + t + ".cjs", "--check"]);
  if (r.status !== 0) fail(t + " --check 걸림: " + lastLine(r), true);
}
const ac = node(R, ["tools/menus/assemble.cjs", "--check"]);
if (ac.status !== 0) fail("assemble --check 걸림: " + lastLine(ac), true);
const pc = node(R, ["tools/parts-check.cjs", "--std"]);
const pcl = lastLine(pc);
if (pc.status !== 0 || !/어긋남 0/.test(pcl)) fail("parts-check --std 걸림: " + pcl, true);
console.log("검사: " + pcl);
const sl = node(R, ["tools/slots-check.cjs"]);   // 보조창 슬롯(pv · btns · send) 명세 형식 · 쓰는 곳 표 대조
if (sl.status !== 0) fail("slots-check 걸림: " + (sl.stdout || "").split("\n").filter((x) => /✗|^\s{6}/.test(x)).slice(0, 6).join(" | "), true);
console.log("검사: " + lastLine(sl));

/* 소스와 생성물 일치 검사(261212): 위 단계를 한 번 더 돌려 생성물이 그대로인지. 달라지면 = 결과가 불안정(단계 순서 · 동시에 다른 곳이 같은 파일을 씀) → 병합을 되돌림 */
{
  const crypto = require("crypto");
  const snap = () => { const o = {}; for (const n of git(R, ["ls-files", "-m", "-o", "--exclude-standard", "docs", "project"]).stdout.split("\n").concat(git(R, ["ls-files", "docs", "project"]).stdout.split("\n"))) { if (!n || !isGen(n) || o[n]) continue; try { o[n] = crypto.createHash("md5").update(fs.readFileSync(path.join(R, n))).digest("hex"); } catch (e) { o[n] = "없음"; } } return o; };
  const before = snap();
  for (const [name, args] of steps) { const r = node(R, args); if (r.status !== 0 && !/parts-check/.test(args[0])) fail("두 번째 실행 " + name + " 실패: " + lastLine(r), true); }
  const after = snap(), diff = Object.keys(after).filter((n) => after[n] !== before[n]);
  if (diff.length) fail("생성물이 한 번 더 돌리니 달라짐 " + diff.length + "개 — 소스와 생성물이 안 맞거나 동시에 다른 곳이 쓰는 중. 병합을 되돌림:\n   " + diff.slice(0, 8).join("\n   "), true);
  console.log("검사: 한 번 더 돌려도 생성물 " + Object.keys(after).length + "개 그대로");
}
git(R, ["add", "-A", "docs", "project", "tools"]);
/* 잘린 산출물 검사(261212 대시보드 732KB 사고): 올릴 목록(index)의 만든 파일이 </html>로 끝나는지 · 직전(HEAD) 크기의 70% 이상인지. 어긋나면 병합을 되돌림. 쓰는 중인 파일을 add가 읽은 경우(동시 쓰기)도 여기서 걸림 */
{
  const bad = [];
  const names = git(R, ["diff", "--cached", "--name-only", "--diff-filter=AM"]).stdout.split("\n").filter(Boolean).filter(isGen);
  for (const n of names) {
    const blob = cp.spawnSync("git", ["cat-file", "blob", ":" + n], { cwd: R, maxBuffer: 256 * 1024 * 1024 });
    if (blob.status !== 0) { bad.push(n + " (읽지 못함)"); continue; }
    const size = blob.stdout.length, tail = blob.stdout.slice(Math.max(0, size - 64)).toString("utf8").trim();
    const hs = git(R, ["cat-file", "-s", "HEAD:" + n]), head = hs.status === 0 ? parseInt(hs.stdout, 10) : 0;
    if (!tail.endsWith("</html>")) bad.push(n + " — 끝이 </html>이 아님(" + size + "바이트)");
    else if (head > 50000 && size < head * 0.7) bad.push(n + " — 직전 " + head + " → " + size + "바이트(70% 미만으로 줄어듦)");
  }
  if (bad.length) fail("잘렸을 수 있는 산출물 " + bad.length + "개 — 병합을 되돌림(동시에 다른 곳에서 build-app · sync를 돌렸는지 확인 후 다시 실행):\n   " + bad.slice(0, 8).join("\n   "), true);
  console.log("검사: 만든 파일 " + names.length + "개 끝 </html> · 크기 70% 이상");
}
const c = git(R, ["commit", "-q", "-m", "병합: " + branch + "\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"]);
if (c.status !== 0) fail("커밋 실패: " + lastLine(c), true);
const end = git(R, ["rev-parse", "--short", "HEAD"]).stdout.trim();
const dirty = git(R, ["status", "--porcelain"]).stdout.split("\n").filter(Boolean).length;
console.log("병합됨: " + branch + " → cal-std " + prev + " → " + end + " (push 없음, dirty " + dirty + ")");
console.log("다음: 5192 는 그대로 새 화면을 보여 줌. 자기 정리(worktree · 병합된 가지 · 시험 폴더)를 하세요.");
