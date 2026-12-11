// 검사 도구가 Temp에 만드는 임시 폴더(hada-std-*, *-edge-*)를 프로세스가 끝날 때 정리한다(261212 인계 6번).
// 쓰는 법: const T = require("./tmpclean.cjs"); const ud = T.dir("hada-parts-edge-"); const br = T.proc(cp.spawn(...));
// --keep 을 주면 폴더를 남긴다. 이 도구가 만든 폴더만 지운다(목록에 넣은 것만).
const fs = require("fs"), path = require("path"), os = require("os");
const dirs = [], procs = [];
function dir(prefix) { const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); dirs.push(d); return d; }
function proc(p) { procs.push(p); return p; }
function sweep() {
  // Edge는 자식 프로세스가 폴더를 잡고 있으니 이 도구가 띄운 프로세스 트리만 끝낸다(pid 기준, 다른 Edge는 건드리지 않음)
  for (const p of procs) { try { if (p.pid) require("child_process").spawnSync("taskkill", ["/PID", String(p.pid), "/T", "/F"], { stdio: "ignore" }); else p.kill(); } catch (e) { } }
  if (process.argv.includes("--keep")) return;
  for (const d of dirs) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch (e) { } }
}
process.on("exit", sweep);
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(130));
module.exports = { dir, proc, sweep };
