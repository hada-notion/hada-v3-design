// 공용 옵션 처음 값 OPTD() 생성(대표 작업 261213 "core OPTD 사본을 걷고 opt-spec 한 원본을 읽게"):
//   설정 opt-spec.cjs rowsBy → opt-meta seedOf → 설정 › 옵션이 다른 화면에 내보내는 꼴(opt-extra plPubMap과 같은 꼴 { n, c, on, p, x })로
//   core/05-js.txt 의 ▼생성:optd ~ ▲생성:optd 구역을 덮음. 옵션 저장(hada-v3-opt)이 없을 때 optRows · optRank가 읽는 처음 값.
//   node tools/menus/settings/gen-optd.cjs          — 씀
//   node tools/menus/settings/gen-optd.cjs --check  — 쓰지 않고 다르면 1(rebuild 마무리 검사)
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../../.."), F = path.join(ROOT, "tools/menus/parts/core/05-js.txt"), CHECK = process.argv.includes("--check");
const M = require("./opt-meta.cjs");
const on = (x) => x.u !== "사용 중지";
const pubX = (x) => { const o = {}; Object.keys(x).forEach((k) => { if (k.startsWith("x:") && k !== "x:미리보기" && x[k] != null && x[k] !== "") o[k.slice(2)] = String(x[k]); }); return Object.keys(o).length ? { x: o } : {}; };   // opt-extra opPubX와 같은 규칙
const offArea = new Set(M.seedOf("영역").filter((a) => !on(a)).map((a) => a.n));   // 영역을 끄면 그 아래 과목도 끔(plPubMap)
const D = {};
M.NAMES.forEach((n) => { D[n] = M.seedOf(n).filter((x) => x.n).map((x) => Object.assign({ n: String(x.n), c: String(x.c || ""), on: on(x) && !(n === "과목" && offArea.has(x["x:영역"])), p: String(x["x:영역"] || x["x:구분"] || "") }, pubX(x))); });
const line = "  OPTD() { return " + JSON.stringify(D) + "; }";
const t = fs.readFileSync(F, "utf8"), a0 = t.indexOf("/* ▼생성:optd "), a = t.indexOf("\n", a0) + 1, b = t.indexOf("  /* ▲생성:optd */", a);
if (a0 < 0 || b < 0) { console.log("✗ 05-js.txt에 ▼생성:optd · ▲생성:optd 표지가 없음"); process.exit(1); }
const next = t.slice(0, a) + line + "\n" + t.slice(b);
if (next === t) { console.log("✓ 옵션 처음 값(OPTD) 원본과 같음 — 옵션 " + M.NAMES.length + "개"); process.exit(0); }
if (CHECK) { console.log("✗ 옵션 처음 값(OPTD)이 설정 opt-spec과 다름 — node tools/menus/settings/gen-optd.cjs"); process.exit(1); }
fs.writeFileSync(F, next); console.log("✓ 옵션 처음 값(OPTD) 생성 — 옵션 " + M.NAMES.length + "개");
