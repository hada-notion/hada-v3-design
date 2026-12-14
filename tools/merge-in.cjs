// 세션이 자기 가지를 cal-std 에 직접 병합한다(총괄 없이).  사용: node tools/merge-in.cjs <가지>   (어느 작업 폴더에서 불러도 됨)
//
// 하는 일(순서): 잠금 → 메인 폴더(cal-std)가 깨끗한지 → 병합(커밋 전까지) → 만든 파일(docs/app·docs/index.html·Std 화면)은 항상 다시 만듦
//   → 조립 맞추기(assemble) → table/dash-sync → build-app → 검사(sync --check · parts-check --std 어긋남 0) → 병합 커밋.
// 만든 파일은 .gitattributes 의 merge=regen 으로 충돌이 나지 않고(우리 쪽을 두고 다시 만듦), 손으로 쓴 파일 충돌만 사람이 풂.
// 검사가 하나라도 걸리면 병합을 되돌리고(merge --abort) 이유를 출력한 뒤 멈춘다 — cal-std 는 병합 전 그대로.
// 옵션(261213): --sync = 병합 직전 내 worktree 에서 cal-std 합치기 · 다시 만들기(고정점까지) 자동 · --wait = 큐(공용 git 폴더 merge-queue.txt)에 스스로 올리고 내 차례(+잠금 풀림)까지 기다렸다 진행(앞 차례가 30분 넘게 안 움직이면 알림) · --last = 큐 맨 끝(!last) · --no-queue = 큐 무시.
//   기본(옵션 없음)은 큐에 줄이 있고 내 차례가 아니면 거절. 어느 세션이든 `node tools/merge-in.cjs <가지> --sync --wait` 한 줄(오래 걸리니 백그라운드)로 준비되면 스스로 병합.
//   실패 정리: abort 가 만든 파일의 변경에 막히면 그것만 되돌리고 다시 abort · SIGINT/SIGTERM 에도 병합 되돌림과 잠금 해제.
// 하지 않는 것: push · 서버 · 다른 세션 가지. 병합 뒤 자기 정리(worktree·가지·시험 폴더)는 메뉴폴더-규칙 '병합 뒤 청소' 절.
const cp = require("child_process"), fs = require("fs"), path = require("path");

const branch = process.argv[2], T0 = Date.now(); let TL = 0;   /* 걸린 시간(전체 · 잠금 쥔 동안) — 끝 줄에 찍음 */
if (!branch) { console.error("사용: node tools/merge-in.cjs <가지>"); process.exit(1); }

const git = (cwd, a) => cp.spawnSync("git", a, { cwd, encoding: "utf8", timeout: 280000 });
const node = (cwd, a) => cp.spawnSync("node", a, { cwd, encoding: "utf8", timeout: 280000 });
const lastLine = (r) => ((r.stdout || "") + (r.stderr || "")).trim().split("\n").pop();

// 이 도구가 있는 폴더(어느 worktree 든)로 cal-std 를 체크아웃한 메인 폴더를 찾는다
const here = path.resolve(__dirname, "..");
const wt = git(here, ["worktree", "list", "--porcelain"]).stdout.split("\n\n").map((b) => b.split("\n"));
/* 기준 가지(261213 클라우드): 기본 cal-std · 환경변수 HADA_BASE_BRANCH 또는 --base <가지>로 바꿈(클라우드 = preview-cal-std).
 *   기준 가지를 체크아웃한 폴더가 없으면(클라우드 clone) 기준 가지에서 임시 가지 merge-tmp-<가지>-<시각>을 따 임시 worktree에 만들고 거기서 병합한다
 *   — 이 경우를 클라우드 모드로 보아 큐 · 잠금은 쓰지 않는다. 어느 쪽이든 push는 하지 않는다. */
const bi = process.argv.indexOf("--base");
const BASE = (bi > 0 && process.argv[bi + 1]) || process.env.HADA_BASE_BRANCH || "cal-std";
const hasRef = (r) => git(here, ["rev-parse", "--verify", "-q", r]).status === 0;
const BASEREF = hasRef("refs/heads/" + BASE) ? BASE : (hasRef("refs/remotes/origin/" + BASE) ? "origin/" + BASE : null);
const mainBlock = wt.find((b) => b.includes("branch refs/heads/" + BASE));
let R, CLOUD = false;
if (mainBlock) R = mainBlock[0].replace(/^worktree /, "");
else {
  if (!BASEREF) { console.error("기준 가지 '" + BASE + "' 를 못 찾음(체크아웃한 폴더도, 가지도 없음) — git fetch origin " + BASE + " 뒤 다시"); process.exit(1); }
  const tmpBranch = "merge-tmp-" + (process.argv[2] || "x").replace(/[^A-Za-z0-9_.-]/g, "_") + "-" + Date.now(), dir = path.join(require("os").tmpdir(), tmpBranch);
  const a = git(here, ["worktree", "add", "-q", "-b", tmpBranch, dir, BASEREF]);
  if (a.status !== 0) { console.error("임시 worktree 못 만듦: " + lastLine(a)); process.exit(1); }
  R = dir; CLOUD = true;
  console.error("클라우드 모드: '" + BASE + "' 체크아웃 폴더 없음 → 임시 가지 " + tmpBranch + " (" + dir + ")에서 병합 · 큐 · 잠금 끔 · push 안 함");
}
const common = path.resolve(R, git(R, ["rev-parse", "--git-common-dir"]).stdout.trim());

/* 대기열(261213): 공용 파일 merge-queue.txt = 줄마다 가지(끝에 '!last' 붙은 가지는 모든 보통 가지 뒤 — 용어 일괄 변경처럼 모든 가지와 충돌하는 넓은 판). 첫째 = 지금 차례. # 줄은 주석.
 *   기본: 큐에 줄이 있고 첫째가 내 가지가 아니면 거절(종료 4). --wait: 큐에 내 가지를 스스로 올리고 내 차례(+잠금이 풀림)가 될 때까지 기다렸다 진행, 병합이 끝나거나 멈추면 큐에서 내 가지를 뺌. --last: 내 가지를 '!last'로 올림(끝에). --no-queue: 큐 무시.
 *   앞 차례가 병합 안 하고 30분 넘게 앞에 있으면 알림을 찍음(없는 가지 · 이미 병합된 가지는 자동으로 큐에서 뺌). */
const QF = path.join(common, "merge-queue.txt");
const ARG = (f) => process.argv.includes(f), WAIT = ARG("--wait") && !CLOUD, LAST = ARG("--last"), SYNC = ARG("--sync"), NOQ = ARG("--no-queue") || CLOUD;
const readQ = () => { try { return fs.readFileSync(QF, "utf8").split("\n").map((x) => x.trim()).filter((x) => x && !x.startsWith("#")).map((x) => ({ name: x.replace(/\s*!last$/, ""), last: /!last$/.test(x) })); } catch (e) { return []; } };
const writeQ = (q) => { try { fs.writeFileSync(QF, q.map((x) => x.name + (x.last ? " !last" : "")).join("\n") + (q.length ? "\n" : "")); } catch (e) { /* 큐를 못 써도 병합은 진행 */ } };
const order = (q) => q.filter((x) => !x.last).concat(q.filter((x) => x.last)).map((x) => x.name);
let queued = false;
const regQ = () => { const q = readQ().filter((x) => x.name !== branch); q.push({ name: branch, last: LAST }); writeQ(q); queued = true; };
const unregQ = () => { if (queued) { queued = false; writeQ(readQ().filter((x) => x.name !== branch)); } };
process.on("exit", unregQ);
const sleepMs = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const lockFree = () => { const lk = path.join(common, "merge-in.lock"); try { const age = Date.now() - fs.statSync(lk).mtimeMs, pid = parseInt(fs.readFileSync(lk, "utf8"), 10); let dead = false; if (pid) { try { process.kill(pid, 0); } catch (e) { dead = e.code === "ESRCH"; } } return age > 20 * 60 * 1000 || dead; } catch (e) { return true; } };
const waitTurn = () => {
  regQ(); let frontName = "", frontSince = Date.now(), alerted = 0, lastMsg = 0, firstMsg = true;
  for (;;) {
    let q = readQ();
    for (const x of q) { if (x.name === branch) continue; if (git(R, ["rev-parse", "--verify", "-q", x.name]).status !== 0 || git(R, ["merge-base", "--is-ancestor", x.name, "HEAD"]).status === 0) { writeQ(readQ().filter((y) => y.name !== x.name)); } }   /* 없는 가지 · 이미 병합된 가지는 큐에서 뺌 */
    q = readQ(); if (!q.some((x) => x.name === branch)) { regQ(); q = readQ(); }   /* 누가 큐 파일을 지웠으면 다시 올림 */
    const o = order(q), front = o[0];
    if (front === branch && lockFree()) return;
    const now = Date.now();
    if (front !== frontName) { frontName = front; frontSince = now; alerted = 0; }
    if (firstMsg || now - lastMsg > 5 * 60 * 1000) { console.error("기다리는 중 — 내 순서 " + (o.indexOf(branch) + 1) + "/" + o.length + " · 앞 차례 " + front + (front === branch ? "(잠금이 풀리길 기다림)" : "") + " · 큐: " + o.join(" → ")); lastMsg = now; firstMsg = false; }
    if (front !== branch && now - frontSince > (alerted + 1) * 30 * 60 * 1000) { alerted++; console.error("알림: 앞 차례 '" + front + "' 가 " + (alerted * 30) + "분 넘게 병합하지 않음 — 그 세션에 확인(내 가지 " + branch + ")"); }
    sleepMs(15000);
  }
};
if (!NOQ && !WAIT) { const o = order(readQ()); if (o.length && o[0] !== branch) { console.error("차례가 아닙니다 — 큐 첫째: " + o[0] + " (내 가지 " + branch + "). 큐: " + o.join(" → ") + "\n  (기다렸다 하려면 --wait · 건너뛰려면 --no-queue · 큐 파일 " + QF + ")"); process.exit(4); } }

const steps = [
  ["조립(assemble --write)", ["tools/menus/assemble.cjs", "--write"]],
  ["Std 다시 만들기", ["tools/parts-check.cjs", "--std", "--write"]],
  ["gen-dash", ["tools/gen-dash.cjs"]],   /* 대시보드 화면 = 명세(db-specs) · gen-dash-vals에서 만든 파일 — 명세가 바뀌면 옛 예시 줄이 남으므로 table-sync 앞에서 다시 만듦(261211) */
  ["form-sync", ["tools/form-sync.cjs"]],   /* 공용 폼 부품 → 표 원본 복사(261212 빠져 있던 단계) */
  ["tpl-sync", ["tools/tpl-sync.cjs"]],   /* 마크업 부품(tools/parts/tpl/*.html) → 표 원본 복사(261212 블록 조립) */
  ["frame-sync", ["tools/frame-sync.cjs"]],
  ["table-sync", ["tools/table-sync.cjs"]],
  ["dash-sync", ["tools/dash-sync.cjs"]],
  ["gen-settings", ["tools/gen-settings.cjs"]],   /* 설정 화면 생성(261212 빠져 있던 단계) */
  ["Std 다시 만들기(뒤)", ["tools/parts-check.cjs", "--std", "--write"]],   /* 261212: Std 복사본이 읽는 원본(Settings.dc.html · frame-sync 뒤의 틀 영역)이 위 단계에서 바뀌므로, 그 뒤에 한 번 더 — 없으면 menu-base-1 · icon-bell 병합이 마지막 검사에서 어긋남으로 실패 */
  ["build-app", ["tools/build-app.cjs"]],
  ["부품표 만들기(build-viewer)", ["tools/parts/build-viewer.cjs"]],   /* docs/parts/p · index.html 추적(2-1-65) — 장을 더한 두 가지가 index 한 줄에서 겹쳐도 다시 만들어 풂 */
];

/* --sync(261213): 병합 직전 합치기 · 다시 만들기를 내가 한다 — 내 worktree(가지 'branch')에서 cal-std 를 합치고, 아래 단계를 변화가 없을 때까지(최대 3번) 돌려 커밋. 합침 충돌이면 되돌리고 멈춤. 메인 폴더는 건드리지 않음(잠금 전에 함) */
const doSync = () => {
  const cur = git(here, ["branch", "--show-current"]).stdout.trim();
  if (cur !== branch) { console.error("STOP --sync 는 가지 '" + branch + "' 를 체크아웃한 작업 폴더에서만(지금 '" + cur + "')"); process.exit(5); }
  if (git(here, ["status", "--porcelain"]).stdout.trim()) { console.error("STOP --sync: 작업 폴더에 커밋 안 된 변경이 있음 — 먼저 커밋"); process.exit(5); }
  const mg = git(here, ["merge", BASEREF || BASE, "-m", "Merge branch '" + BASE + "' into " + branch]);
  if (mg.status !== 0) { git(here, ["merge", "--abort"]); console.error("STOP --sync: " + BASE + " 합침 충돌 — 손으로 풀고 다시: " + lastLine(mg)); process.exit(5); }
  let stable = false;
  for (let k = 0; k < 3 && !stable; k++) {
    for (const [name, a] of steps) { const r = node(here, a); if (r.status !== 0 && !/parts-check/.test(a[0])) { console.error("STOP --sync " + name + " 실패: " + lastLine(r)); process.exit(5); } }
    const ch = git(here, ["status", "--porcelain"]).stdout.trim();
    if (!ch) { stable = true; break; }
    git(here, ["add", "-A"]); git(here, ["commit", "-q", "-m", "다시 만들기(merge-in --sync " + (k + 1) + "번째)\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"]);
  }
  console.log("--sync: " + BASE + " 합침 · 다시 만들기 " + (stable ? "고정점 도달" : "3번 돌려도 계속 달라짐(그대로 병합 시도)"));
};
if (SYNC) doSync();
if (WAIT && !NOQ) { waitTurn(); if (SYNC) doSync(); }   /* 기다린 사이 cal-std 가 움직였으니 내 차례가 되면 한 번 더 */

// 잠금: 한 번에 하나만 병합(오래된 잠금 20분 뒤 풀림)
const lock = path.join(common, "merge-in.lock");
const take = () => { try { fs.writeFileSync(lock, process.pid + " " + branch + " " + here, { flag: "wx" }); return true; } catch (e) { return false; } };
/* --wait: 차례가 된 순간 큐 밖 병합이 먼저 잠금을 잡았으면 포기하지 않고 풀릴 때까지 다시 시도(261213) */
const acquireWait = () => { for (;;) { if (lockFree()) { try { if (fs.existsSync(lock)) fs.unlinkSync(lock); } catch (e) {} if (take()) return true; } sleepMs(5000); } };
if (!CLOUD && !take() && !(WAIT && !NOQ && acquireWait())) {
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
let held = true; TL = Date.now();
const release = () => { if (held) { held = false; try { if (parseInt(fs.readFileSync(lock, "utf8"), 10) === process.pid) fs.unlinkSync(lock); } catch (e) {} } };   /* 내 잠금일 때만 지움 */
process.on("exit", release);
let merging = false;   /* 병합을 시작해 아직 커밋 전 */
for (const sg of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sg, () => { try { if (merging) git(R, ["merge", "--abort"]); } catch (e) {} try { verifyBack(); } catch (e) {} release(); process.exit(130); });   /* 중간에 끊겨도 병합 · 잠금 정리 */

/* 되돌림이 끝까지 됐는지 확인(261211 표 세션 메인 폴더 사고: 도중 실패 뒤 파일이 남음) — 진행 중 병합 표시 · 남은 변경 파일 · 끝 커밋이 병합 전과 같은지. 어긋나면 크게 알림(자동으로 지우지는 않음 — 남의 작업일 수 있어 사람이 보고 정리) */
const GEN = [/^docs\/app\//, /^docs\/index\.html$/, /^docs\/parts\/(p\/|index\.html$)/, /^project\/(?!Full\.dc\.html$)[^/]+\.dc\.html$/];   /* 261213: 만든 파일 = project 화면 파일 전부(원본은 Full 하나) — 예전 목록(Std·Library·Progress·Dash)은 BaseBranch · BaseColor · Settings · Manual 복사본을 '남의 파일'로 봐 되돌림이 멈췄음 */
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
/* abort 가 '병합이 안 건드린 만든 파일의 변경'에 막혔을 때: 스테이지 안 된 변경이 전부 만든 파일이면 그것만 HEAD로 되돌리고 abort 다시(261213 Dash not uptodate 사고) */
const retryAbort = () => {
  const un = git(R, ["diff", "--name-only"]).stdout.split("\n").filter(Boolean);
  if (!un.length || !un.every(isGen)) return false;
  for (let i = 0; i < un.length; i += 40) git(R, ["checkout", "--", ...un.slice(i, i + 40)]);
  const a2 = git(R, ["merge", "--abort"]);
  console.error("abort 실패 → 만든 파일 " + un.length + "개 변경만 되돌리고 다시 abort: " + (a2.status === 0 ? "됨" : "실패 — " + lastLine(a2)));
  return a2.status === 0;
};
const fail = (msg, abort) => {
  console.error("STOP " + msg);
  if (abort) { const a = git(R, ["merge", "--abort"]); console.error("병합 되돌림: " + (a.status === 0 ? "됨(" + BASE + " 는 병합 전 그대로)" : "실패 — " + lastLine(a))); if (a.status !== 0 && !retryAbort()) hardBack(); verifyBack(); }
  process.exit(2);
};
process.on("uncaughtException", (e) => { console.error("STOP 예상 못 한 오류: " + (e && e.message)); try { git(R, ["merge", "--abort"]); } catch (x) {} verifyBack(); process.exit(2); });

if (git(R, ["rev-parse", "--verify", "-q", branch]).status !== 0) fail("가지 '" + branch + "' 가 없음", false);
const st = git(R, ["status", "--porcelain"]).stdout.split("\n").filter(Boolean);
if (st.length) {
  /* 멈춘 이유를 알아보게: 변경 파일(최대 12) · 마지막 수정 시각 · 경로로 본 추정 소유(추정일 뿐 — 확인은 해당 세션에) */
  const own = (f) => /^docs\/app\/|^docs\/index\.html|^project\/.+\.dc\.html$/.test(f) ? "만든 파일(재생성 잔여) — 누가 메인 폴더에서 build-app · sync · assemble을 돌린 흔적" : (/^tools\/menus\/([^/]+)\//.exec(f) ? "메뉴 " + /^tools\/menus\/([^/]+)\//.exec(f)[1] + " 세션" : /^tools\/(parts|form|frame|table|page)/.test(f) ? "기본틀 세션" : "알 수 없음");
  const lines = st.slice(0, 12).map((l) => { const f = l.slice(3).replace(/^"|"$/g, ""); let t = "?"; try { t = new Date(fs.statSync(path.join(R, f)).mtimeMs).toLocaleString("ko-KR", { hour12: false }); } catch (e) { t = "(삭제됨)"; } return "   " + l.slice(0, 2) + " " + f + "  · 수정 " + t + "  · 추정: " + own(f); });
  fail("메인 폴더(" + BASE + ")에 커밋 안 된 변경 " + st.length + "개 — 먼저 정리해야 함(작업은 자기 worktree에서, 메인 폴더 직접 작업 금지)\n" + lines.join("\n") + (st.length > 12 ? "\n   … 외 " + (st.length - 12) + "개" : ""), false);
}
const prev = git(R, ["rev-parse", "--short", "HEAD"]).stdout.trim();
prevSha = prev;
if (git(R, ["merge-base", "--is-ancestor", branch, "HEAD"]).status === 0) { console.log("이미 병합됨 — 끝 " + prev); process.exit(0); }

// 만든 파일(=병합 때 우리 쪽을 두고 다시 만듦) 판별: .gitattributes 와 같은 목록

merging = true;
const m = git(R, ["merge", "--no-commit", "--no-ff", "-X", "ignore-cr-at-eol", branch]);
const unmerged = git(R, ["diff", "--name-only", "--diff-filter=U"]).stdout.split("\n").filter(Boolean);
const real = unmerged.filter((f) => !isGen(f));
if (real.length) fail("직접 풀어야 할 충돌 " + real.length + "개: " + real.join(" ") + "\n  (손으로 쓴 파일입니다 — 총괄에게 알리거나 가지를 " + BASE + " 쪽에서 먼저 합쳐 보세요)", true);
if (m.status !== 0 && !unmerged.length) fail("병합 실패: " + lastLine(m), true);
for (const f of unmerged) { // 만든 파일의 충돌(한쪽 삭제 등): 우리 쪽을 두거나 지우고 아래에서 다시 만듦
  if (git(R, ["checkout", "--ours", "--", f]).status === 0) git(R, ["add", "--", f]); else git(R, ["rm", "-q", "-f", "--", f]);
}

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
for (const [nm, f] of [["엔진 이름표", "tools/engine-api-check.cjs"], ["메서드 겹침", "tools/dup-methods-check.cjs"], ["뽑은 조각 같음", "tools/extract-same-check.cjs"], ["부품 생성기 ↔ 산출물", "tools/parts/gen-p-check.cjs"], ["받침 계산 사본", "tools/josa-copy-check.cjs"], ["학생 상태 판정 = 서버 식", "tools/stu-state-check.cjs"], ["조립 조각 빠짐", "tools/parts/frag-check.cjs"], ["요약 칸 사본 = 명세", "tools/parts/scrc-check.cjs"]]) {   /* 261213 대표 작업: 이름표 · 같은 이름 메서드 · 뽑은 부품 조각 · 생성기만 고치고 C-P* 산출물을 안 만든 판 · 선언했는데 조립 안 된 조각 — 걸리면 병합 멈춤 */
  if (!fs.existsSync(path.join(R, f))) fail(nm + " 검사 파일 없음: " + f + " (지우거나 옮겼으면 merge-in 검사 목록도 같이)", true); const r = node(R, [f]);   /* 없으면 조용히 넘기지 않음(대표 작업 261213 ⑤) */
  if (r.status !== 0) fail(nm + " 걸림: " + ((r.stderr || "") + (r.stdout || "")).split("\n").filter((x) => /✗/.test(x)).slice(0, 4).join(" | "), true);
  console.log("검사: " + lastLine(r)); }
const sk = node(R, ["tools/spec-keys-check.cjs"]);   // 명세(SPEC) 칸 이름 등록표 대조(261212 블록 조립 8단계) — 지금은 경고만(대표가 켜라 하면 fail 로)
if (sk.status !== 0) console.log("경고: spec-keys-check 등록 안 된 명세 칸 — 새 칸이면 node tools/spec-keys-check.cjs --learn 뒤 영역-부품정리 2-3장에 한 줄 · " + (sk.stdout || "").split("\n").filter((x) => /✗/.test(x)).slice(0, 3).join(" | "));
else console.log("검사: " + lastLine(sk));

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
merging = false;
const end = git(R, ["rev-parse", "--short", "HEAD"]).stdout.trim();
const dirty = git(R, ["status", "--porcelain"]).stdout.split("\n").filter(Boolean).length;
const LOCKS = (Date.now() - TL) / 1000; release(); unregQ();   /* 261213 병합 속도: 커밋이 끝났으니 잠금 · 큐 자리를 먼저 놓음 — 아래 보기 산출물(추적 안 함, 약 20초)은 다음 차례 병합과 같이 돌아도 됨(git 상태 · 검사와 무관, 마지막에 만든 것이 남음) */
if (fs.existsSync(path.join(R, "tools/ignored-out.cjs"))) { const io = node(R, ["tools/ignored-out.cjs"]); if (io.status !== 0) console.error("경고: 보기 산출물(docs/range · editor · parts) 못 만듦 — " + lastLine(io)); }   /* 추적 안 하는 보기 산출물은 병합으로 안 오므로 메인 폴더에서 만듦(5192 /parts/, 261213) — git 상태는 안 바뀜 */
console.log("병합됨: " + branch + " → " + BASE + (CLOUD ? "(임시 폴더 " + R + ")" : "") + " " + prev + " → " + end + " (push 없음, dirty " + dirty + ")");
console.log("시간: 잠금 " + Math.round(LOCKS) + "초 · 전체 " + Math.round((Date.now() - T0) / 1000) + "초(기다림 포함)");
console.log("다음: 5192 는 그대로 새 화면을 보여 줌. 자기 정리(worktree · 병합된 가지 · 시험 폴더)를 하세요.");
