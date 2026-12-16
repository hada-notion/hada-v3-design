// 강조 묶음 → 틀 머리 CSS 변수 (값 층 1단계, 대표 261213 "섞은 안": 대부분 값은 조립 때 글자 · 강조 묶음만 CSS 변수 + 학원 설정으로 스킨)
//   node tools/parts/values/skin-css.cjs          — values.json 강조 → project/Full.dc.html ▼값:강조 ~ ▲값:강조 구역을 채움(rebuild 맨 앞에서 부름)
//   node tools/parts/values/skin-css.cjs --check  — 구역이 values.json과 같은지만(rebuild --check)
// 구역은 Full의 ▼틀:css 안에 있어 frame-sync가 표준 화면 · 엔진(Screens) 틀 복사본까지 옮김. 학원 스킨은 실행 때 documentElement의 같은 변수를 덮으면 됨.
const fs = require("fs"), path = require("path");
const F = process.env.HADA_FRAME || path.join(__dirname, "../../../project/Full.dc.html"), V = require("./accent-lib.cjs").accent(JSON.parse(fs.readFileSync(process.env.HADA_VALUES || path.join(__dirname, "values.json"), "utf8")));   /* HADA_VALUES · HADA_FRAME = 값 연결 시험(value-link-check.cjs)이 임시 사본으로 돌리는 길 */   /* hex는 뜻 → 색에서(accent-lib) */
const VARS = [["강조", "강조"], ["강조-연한바탕", "연한바탕"], ["강조-누름", "누름"], ["강조-위글자", "위글자"], ["강조-진함", "진함"], ["강조-중간", "중간"], ["강조-연함", "연함"]];
const line = ":root{" + VARS.map(([n, k]) => { if (!/^#[0-9A-F]{6}$/i.test(V[k] || "")) throw new Error("values.json 강조." + k + " 값이 #RRGGBB가 아님"); return "--" + n + ":" + V[k].toUpperCase(); }).join(";") + "}";
const A = "/* ▼값:강조 원본 tools/parts/values/values.json 강조 · skin-css.cjs가 채움 — 여기서 고치지 말 것 */", B = "/* ▲값:강조 */";
/* 원본 그대로 읽음(inject-hook을 안 거침) — 걸린 채 읽어 쓰면 ⟦값:…⟧ 이름표가 풀려 원본에 박힘(261213 검수 지적) */
const rawRead = (f) => { const fd = fs.openSync(f, "r"); try { const n = fs.fstatSync(fd).size, b = Buffer.alloc(n); let o = 0; while (o < n) { const k = fs.readSync(fd, b, o, n - o, o); if (!k) break; o += k; } return b.toString("utf8"); } finally { fs.closeSync(fd); } };
const s = rawRead(F), i = s.indexOf(A), j = s.indexOf(B);
if (i < 0 || j < i) { console.error("✗ Full.dc.html에 ▼값:강조 ~ ▲값:강조 구역이 없음"); process.exit(1); }
const t = s.slice(0, i + A.length) + "\n" + line + "\n" + s.slice(j);
if (process.argv.includes("--check")) { if (t !== s) { console.log("✗ 틀 머리 강조 변수가 values.json과 다름 — node tools/rebuild.cjs --sync-src"); process.exit(1); } console.log("✓ 틀 머리 강조 변수 = values.json"); }
else { if (t !== s) fs.writeFileSync(F, t); console.log("✓ 틀 머리 강조 변수 " + (t !== s ? "갱신" : "이미 같음") + " " + line); }
