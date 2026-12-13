// tmpclean 지킴이: node tools/tmp-reaper.cjs <부모 pid> <자식 pid> <폴더 목록 JSON 파일|-> [--keep]
//   부모(검사 도구 node)가 끝날 때까지 지킴. 부모가 정상으로 끝나면 sweep이 목록 파일을 지워 할 일 없음. 강제로 죽으면(바깥 timeout · 창 닫기 — exit 처리가 안 돎) 자식 트리(Edge 등)를 끄고 임시 폴더 · 목록 파일을 지움(261213 — 자식이 먼저 끝나면 바로 끝나던 때는 그 뒤 부모가 죽으면 목록 파일이 남았음)
const fs = require("fs");
const [me, kid, lf] = process.argv.slice(2), keep = process.argv.includes("--keep");
const alive = (x) => { try { process.kill(+x, 0); return true; } catch (e) { return e.code === "EPERM"; } };
const t = setInterval(() => {
  if (alive(me)) return;
  clearInterval(t);
  if (alive(kid)) { try { require("./browser-path.cjs").killTree(+kid); } catch (e) { } }   /* Windows = taskkill /T, 리눅스 = 묶음 SIGKILL */
  if (lf && lf !== "-" && fs.existsSync(lf)) { if (!keep) { let L = []; try { L = JSON.parse(fs.readFileSync(lf, "utf8")); } catch (e) { } for (const d of L) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (e) { } } } try { fs.unlinkSync(lf); } catch (e) { } }
  process.exit(0);
}, 2000);
