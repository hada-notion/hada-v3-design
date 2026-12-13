// node tools/ignored-out.cjs — .gitignore로 추적하지 않는 보기 산출물을 만든다(261213 생성물 빼기 뒤).
//   docs/range/(기간·월 선택기 데모) · docs/editor/(공용 편집기 데모) · docs/parts/(부품 넘겨 보기 — 이 하나만 추적함: Pages가 커밋본을 그대로 내보냄, 빠짐은 rebuild --check가 잡음)
//   부르는 곳: build-app.cjs 끝(--no-viewer: range · editor만) · rebuild.cjs 끝(--viewer-only: parts만 — range · editor는 바로 앞 build-app이 함)
//            · merge-in.cjs 병합 커밋 뒤(메인 폴더, 전부 — 추적 안 하는 파일이라 병합으로는 안 옴, 5192 /parts/ · /range/ · /editor/)
const fs = require("fs"), path = require("path"), cp = require("child_process");
require("./parts/values/inject-hook.cjs");   /* 값 이름표 ⟦값:…⟧를 읽을 때 풀어 줌(병합 뒤 직접 부를 때도 같게 — 두 번 걸려도 한 번만) */
const T = __dirname, DOCS = path.join(T, "../docs/"), A = process.argv;
const copies = !A.includes("--viewer-only"), viewer = !A.includes("--no-viewer");
if (copies) {
  fs.mkdirSync(DOCS + "range", { recursive: true }); ["hada-range.js", "demo.html", "hada-month.js", "month-demo.html"].forEach((f) => fs.writeFileSync(DOCS + "range/" + (f === "demo.html" ? "index.html" : f === "month-demo.html" ? "month.html" : f), fs.readFileSync(path.join(T, "range", f)))   /* 읽어서 씀 = 이름표가 풀림 */);
  fs.mkdirSync(DOCS + "editor", { recursive: true }); ["hada-doc.js", "demo.html"].forEach((f) => fs.copyFileSync(path.join(T, "editor", f), DOCS + "editor/" + (f === "demo.html" ? "index.html" : f)));
}
if (viewer) { const r = cp.spawnSync("node", [path.join(T, "parts/build-viewer.cjs")], { encoding: "utf8" }); if (r.status !== 0) { process.stderr.write(r.stderr || r.stdout || ""); process.exit(r.status || 1); } }
console.log("보기 산출물 만듦: " + [copies && "docs/range · docs/editor", viewer && "docs/parts"].filter(Boolean).join(" · "));
