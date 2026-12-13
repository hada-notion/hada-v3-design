// 값 층 3단계 글자 · 굵기 · 간격 · 모서리 → 이름표 ⟦값:이름⟧ (to-tokens.cjs와 같은 길 · 같은 범위 · 같은 구역 제외)
//   node tools/parts/values/to-tokens-size.cjs            — 바꿀 곳 수만 셈
//   node tools/parts/values/to-tokens-size.cjs --write    — 파일에 씀(그 뒤 node tools/rebuild.cjs)
// 바꾸는 것: values.json 글자 · 굵기 · 간격 · 모서리의 기둥 값과 '똑같은' 숫자만(font-size · font-weight · padding/margin/gap · border-radius). 이름표는 숫자만 대신함(px는 글자로 남음) → 풀면 바이트 그대로.
// 안 바꾸는 것: 기둥 아닌 값(11.5 · 18 · 22 …, decide.txt '다음') · 음수 · 소수 · calc/var 안 · 줄임 꼴 밖 값. 모양이 바뀌는 묶음(±1px)은 이 도구가 하지 않음(목록만).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../.."), V = require("./values.json");
const rev = (k) => { const m = {}; for (const [n, v] of Object.entries(V[k])) m[String(v)] = n; return m; };
const R = { 글자: rev("글자"), 굵기: rev("굵기"), 간격: rev("간격"), 모서리: rev("모서리") };
const ZONE = /(?:<!--|\/\*) ▼부품:(\S+) 원본[\s\S]*?(?:<!--|\/\*) ▲부품:\1 ?(?:-->|\*\/)/g;
const SKIP = /^tools\/parts\/tpl\/card-|^tools\/menus\/parts\/val-lib\.js$|^tools\/parts\/(build-viewer\.cjs|viewer-tpl\.html)$|^tools\/menus\/parts\/core\/|prev-sets\.json$/;
const TARGET = /^tools\/parts\/tpl\/[^/]+\.html$|^tools\/menus\/parts\/opt-lib\.js$|^tools\/parts\/[^/]+\.html$/;
// 묶음 표(대표 261213 추천 9개): 기둥이 아닌 값 → 가까운 기둥 값. --merge 일 때만 적용. 보류(글자 9→10 · 18→17)와 기둥 없는 값은 넣지 않음.
// 모서리 2→3 은 '원래 2px(숫자 그대로)'만 — 동그란 면 규칙으로 이미 ⟦값:모서리-2⟧가 된 자리는 이름표라 건드리지 않음.
const MERGE = process.argv.includes("--merge") ? { 글자: { "11.5": 12, "12.5": 13 }, 간격: { 11: 10, 13: 12 }, 모서리: { 2: 3, 7: 8, 9: 8, 11: 10, 13: 12 } } : { 글자: {}, 간격: {}, 모서리: {} };
const mcnt = {};
const mapv = (kind, n) => { const to = MERGE[kind] && MERGE[kind][n]; if (to === undefined) return n; mcnt[kind + " " + n + "→" + to] = (mcnt[kind + " " + n + "→" + to] || 0) + 1; return String(to); };
const WRITE = process.argv.includes("--write"), cnt = { 글자: 0, 굵기: 0, 간격: 0, 모서리: 0 }, miss = { 글자: {}, 굵기: {}, 간격: {}, 모서리: {} };
const tokPx = (kind, list) => list.replace(/(^|[^\w.\-⟦:])(\d+)(px)(?![\w-])/g, (m, pre, n0, u) => { const n = mapv(kind, n0); const t = R[kind][n]; if (t) { cnt[kind]++; return pre + "⟦값:" + t + "⟧px"; } miss[kind][n0] = (miss[kind][n0] || 0) + 1; return m; });
const conv = (s) => s
  .replace(/(font-size\s*:\s*)(\d+(?:\.5)?)px(?![\w.])/g, (m, a, n0) => { const n = mapv("글자", n0); const t = R.글자[n]; if (t) { cnt.글자++; return a + "⟦값:" + t + "⟧px"; } miss.글자[n0] = (miss.글자[n0] || 0) + 1; return m; })
  .replace(/(font-weight\s*:\s*)(\d{3})(?![\w.])/g, (m, a, n) => { const t = R.굵기[n]; if (t) { cnt.굵기++; return a + "⟦값:" + t + "⟧"; } return m; })
  .replace(/((?:^|[^-\w])(?:padding|margin|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block))?\s*:\s*)([^;"'}<>]+)/g, (m, a, v) => /var\(|calc\(|⟦/.test(v) ? m : a + tokPx("간격", v))
  .replace(/(border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:\s*)([^;"'}<>]+)/g, (m, a, v) => /var\(|calc\(|⟦/.test(v) ? m : a + tokPx("모서리", v));
let nf = 0;
for (const f of cp.execSync("git ls-files", { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean)) {
  if (!TARGET.test(f) || SKIP.test(f)) continue;
  const s = fs.readFileSync(path.join(ROOT, f), "utf8"), zones = [];   // 주의: inject-hook이 걸려 있으면 이름표가 풀려 읽힘 → 이 도구는 hook 없이 돌림
  const masked = s.replace(ZONE, (m) => { zones.push(m); return "\u0000" + (zones.length - 1) + "\u0000"; });
  const t = conv(masked).replace(/\u0000(\d+)\u0000/g, (m, i) => zones[+i]);
  if (t !== s) { nf++; if (WRITE) fs.writeFileSync(path.join(ROOT, f), t); }
}
console.log((WRITE ? "바꿈" : "바꿀 곳") + " 파일 " + nf + " · 글자 " + cnt.글자 + " · 굵기 " + cnt.굵기 + " · 간격 " + cnt.간격 + " · 모서리 " + cnt.모서리);
for (const k of Object.keys(miss)) console.log("  기둥 아니라 그대로 둔 " + k + ": " + JSON.stringify(miss[k]));
if (Object.keys(mcnt).length) console.log("묶음으로 바꾼 곳: " + JSON.stringify(mcnt));
