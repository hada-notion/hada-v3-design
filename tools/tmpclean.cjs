// 검사 도구가 Temp에 만드는 임시 폴더(hada-std-*, *-edge-*)를 프로세스가 끝날 때 정리한다(261212 인계 6번).
// 쓰는 법: const T = require("./tmpclean.cjs"); const ud = T.dir("hada-parts-edge-"); const br = T.proc(cp.spawn(...));
// --keep 을 주면 폴더를 남긴다. 이 도구가 만든 폴더만 지운다(목록에 넣은 것만).
const fs = require("fs"), path = require("path"), os = require("os");
const dirs = [], procs = [], reaps = [];
function dir(prefix) { const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); dirs.push(d); return d; }
/* 띄운 프로세스(Edge 등)를 목록에 넣고, 이 node가 강제로 죽어도(바깥 timeout · 창 닫기 — exit 처리가 안 돎) 트리를 끄는 지킴이를 하나 붙임(261213 regress 묶음이 끝나지 않고 Edge가 남던 일) */
function proc(p) { procs.push(p);
  if (p && p.pid) { try {   /* 리눅스도(261213 클라우드) — 트리 끄기는 browser-path.killTree */ const lf = path.join(os.tmpdir(), "hada-reaper-" + process.pid + "-" + p.pid + ".json"); fs.writeFileSync(lf, JSON.stringify(dirs)); reaps.push(lf);   /* 지금까지 만든 폴더(Edge 프로필은 띄우기 전에 만듦) */
    require("child_process").spawn(process.execPath, [path.join(__dirname, "tmp-reaper.cjs"), String(process.pid), String(p.pid), lf].concat(process.argv.includes("--keep") ? ["--keep"] : []), { detached: true, stdio: "ignore", windowsHide: true }).unref(); } catch (e) { } }
  return p; }
function sweep() {
  // Edge는 자식 프로세스가 폴더를 잡고 있으니 이 도구가 띄운 프로세스 트리만 끝낸다(pid 기준, 다른 Edge는 건드리지 않음)
  for (const p of procs) { try { if (p.pid) require("./browser-path.cjs").killTree(p.pid); else p.kill(); } catch (e) { } }   /* Windows = taskkill /T, 리눅스 = 프로세스 묶음 SIGKILL */
  for (const f of reaps) { try { fs.unlinkSync(f); } catch (e) { } }   /* 지킴이 목록 파일(정상 종료면 지킴이는 자식이 끝난 것을 보고 혼자 끝남) */
  if (process.argv.includes("--keep")) return;
  for (const d of dirs) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch (e) { } }
}
process.on("exit", sweep);
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(130));
module.exports = { dir, proc, sweep };
