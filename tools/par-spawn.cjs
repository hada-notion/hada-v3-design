// node 작업 여러 개를 동시에 돌림(261213 병합 속도) — 동기 스크립트(build-app 등)가 spawnSync 한 번으로 부름
//   node tools/par-spawn.cjs <작업 목록.json>   목록 = [[인자…], …](각 줄 = node 인자), 동시 개수 = CPU-1(2~8)
//   모두 끝날 때까지 기다리고, 실패한 작업이 있으면 첫 실패의 stderr를 찍고 종료 1(출력 순서와 상관없이 같은 결과)
const cp = require("child_process"), fs = require("fs"), os = require("os");
const jobs = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), N = Math.max(2, Math.min(8, os.cpus().length - 1));
const res = new Array(jobs.length); let k = 0;
const one = (i) => new Promise((done) => { let err = ""; const c = cp.spawn(process.execPath, jobs[i], { stdio: ["ignore", "ignore", "pipe"] });
  c.stderr.on("data", (d) => { err += d; }); c.on("close", (s) => { res[i] = { s, err }; done(); }); c.on("error", (e) => { res[i] = { s: 1, err: String(e.message) }; done(); }); });
Promise.all(Array.from({ length: Math.min(N, jobs.length) }, async () => { while (k < jobs.length) await one(k++); })).then(() => {
  const bad = res.findIndex((r) => r.s !== 0);
  if (bad >= 0) { process.stderr.write("작업 " + bad + " 실패(" + jobs[bad].join(" ") + "):\n" + res[bad].err); process.exit(1); }
});
