// tmpclean 지킴이: node tools/tmp-reaper.cjs <부모 pid> <자식 pid> <폴더 목록 JSON 파일|-> [--keep]
//   부모(검사 도구 node)가 강제로 죽으면(바깥 timeout · 창 닫기 — exit 처리가 안 돎) 자식 트리(Edge 등)를 끄고 임시 폴더를 지움. 자식이 먼저 끝나면 조용히 끝(261213)
const cp = require("child_process"), fs = require("fs");
const [me, kid, lf] = process.argv.slice(2), keep = process.argv.includes("--keep");
const alive = (x) => { try { process.kill(+x, 0); return true; } catch (e) { return e.code === "EPERM"; } };
const t = setInterval(() => {
  if (alive(me)) { if (!alive(kid)) { clearInterval(t); process.exit(0); } return; }
  clearInterval(t);
  try { cp.spawnSync("taskkill", ["/PID", String(kid), "/T", "/F"], { stdio: "ignore" }); } catch (e) { }
  if (!keep && lf && lf !== "-") { let L = []; try { L = JSON.parse(fs.readFileSync(lf, "utf8")); } catch (e) { } for (const d of L) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (e) { } } try { fs.unlinkSync(lf); } catch (e) { } }
  process.exit(0);
}, 2000);
