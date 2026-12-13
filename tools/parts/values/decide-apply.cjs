// 값 층 2단계 ① decide.txt의 '?'를 대표 위임 규칙(261213)대로 채우고, 묶음 결과를 values.json에 반영
//   node tools/parts/values/decide-apply.cjs           — decide.txt 채움(줄 끝 '?'가 남은 줄만) + values.json 에 별칭 · 버림 표 · 강조 누름 반영
//   node tools/parts/values/decide-apply.cjs --print   — 쓰지 않고 요약만
// 규칙(대표 위임, 값·부품 추천으로 확정):
//   색 후보 줄(→ 기둥 ?)        ΔE < 2.3 → '버림'(그 기둥으로 묶음) · 그 밖 → '쓸'(값 그대로)
//   투명도 꼴 · 가까운 기둥 없음  → '쓸'(값 그대로 — 이번에는 이름표 안 붙임)
//   기둥끼리 가까움(ΔE)          ΔE < 2.3 → '합침 덜쓴 → 더쓴'(쓴 곳 수는 기둥 줄의 숫자) · 그 밖 → '따로'
//   글자 · 굵기 · 간격 · 모서리   → '다음'(이번에 손대지 않음)
//   파랑-7(#2F4FA8 강조) ↔ 파랑-7.2(#2349A3 옵션 파랑 글자)는 합치지 않음 — 강조 '누름'을 #083D92(skin-lib: 강조 Lab 밝기 −8)로 바꿔 뗌
// values.json에 쓰는 것: 별칭(합친 기둥 이름 → 남은 기둥 이름) · 버림(버린 값 → 남은 기둥 이름) · 색[합친 이름] = 남은 기둥 값(기존 읽는 곳이 이름으로 찾아도 안 깨지게)
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "decide.txt"), VP = path.join(__dirname, "values.json"), PRINT = process.argv.includes("--print"), CUT = 2.3;
const { dE } = require("./draft.cjs");
const lines = fs.readFileSync(D, "utf8").split("\n"), V = JSON.parse(fs.readFileSync(VP, "utf8"));
// 1) 기둥 줄(= 이름 #hex (N곳)) · 후보 줄 읽기
let sec = "", pil = null; const used = {}, cand = [], pairs = [];
for (let i = 0; i < lines.length; i++) { const l = lines[i], h = l.match(/^## (\S+)/); if (h) { sec = h[1]; pil = null; continue; }
  if (sec !== "색") continue;
  let m = l.match(/^= (\S+)\s+(#[0-9A-F]{6})\s+\((\d+)곳\)/); if (m) { pil = m[1]; used[pil] = { hex: m[2], n: +m[3] }; continue; }
  m = l.match(/^    (#[0-9A-F]{6})\s+\((\d+)곳, ΔE ([\d.]+)\)\s+→ (\S+)\s+\?$/); if (m && pil) { cand.push({ i, hex: m[1], de: +m[3], to: m[4] }); continue; }
  m = l.match(/^    (\S+) ~ (\S+)\s+ΔE ([\d.]+)\s+\?$/); if (m) pairs.push({ i, a: m[1], b: m[2], de: +m[3] }); }
// 2) 기둥끼리 합침: ΔE < 2.3인 쌍을 덜 쓴 → 더 쓴으로(사슬은 끝까지 따라감)
const to = {}; for (const p of pairs) if (p.de < CUT) { const [lo, hi] = used[p.a].n < used[p.b].n || (used[p.a].n === used[p.b].n && p.a > p.b) ? [p.a, p.b] : [p.b, p.a]; p.merge = [lo, hi]; to[lo] = to[lo] || hi; }
const fin = (n) => { const seen = new Set(); while (to[n] && !seen.has(n)) { seen.add(n); n = to[n]; } return n; };
// 3) 줄 채우기
let nDrop = 0, nKeep = 0, nMerge = 0, nSep = 0, nNext = 0; sec = "";
const out = lines.map((l, i) => { const h = l.match(/^## (\S+)/); if (h) { sec = h[1]; return l; } if (!/\?$/.test(l) || /^#/.test(l)) return l;
  if (sec !== "색") { nNext++; return l.replace(/\?$/, "다음"); }
  const c = cand.find((x) => x.i === i); if (c) { if (c.de < CUT) { nDrop++; return l.replace(/\?$/, "버림"); } nKeep++; return l.replace(/\?$/, "쓸"); }
  const p = pairs.find((x) => x.i === i); if (p) { if (p.merge) { nMerge++; return l.replace(/\?$/, "합침 " + p.merge[0] + "(" + used[p.merge[0]].n + "곳) → " + p.merge[1] + "(" + used[p.merge[1]].n + "곳)"); } nSep++; return l.replace(/\?$/, "따로"); }
  nKeep++; return l.replace(/\?$/, "쓸"); });   // 투명도 꼴 · 홀로
// 4) values.json: 버림 표 · 별칭
const drop = {}, alias = {}; let worst = 0;
for (const c of cand) if (c.de < CUT) { const f = fin(c.to); drop[c.hex] = f; worst = Math.max(worst, dE(c.hex, used[f].hex)); }
for (const lo of Object.keys(to)) { const f = fin(lo); alias[lo] = f; drop[used[lo].hex] = f; worst = Math.max(worst, dE(used[lo].hex, used[f].hex)); }
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => a[0].localeCompare(b[0])));
console.log("색 후보 버림 " + nDrop + " · 쓸(후보 밖 · 투명도 · 홀로 포함) " + nKeep + " · 기둥 합침 " + nMerge + "쌍(→ 합쳐져 없어지는 기둥 " + Object.keys(alias).length + ") · 따로 " + nSep + " · 다음(치수) " + nNext + " · 버림 값→기둥 최대 ΔE " + worst.toFixed(2));
for (const [k, v] of Object.entries(alias)) console.log("  별칭 " + k + " → " + v);
if (PRINT) process.exit(0);
fs.writeFileSync(D, out.join("\n"));
const 색 = Object.assign({}, V.색); for (const [lo, f] of Object.entries(alias)) 색[lo] = used[f].hex;
const N = Object.assign({}, V, { 색: sortObj(색), 별칭: sortObj(alias), 버림: sortObj(drop) });
// 키 순서: _설명 · 강조 · 별칭 · 버림 · 색 · 치수
const order = ["_설명", "강조", "별칭", "버림", "색", "글자", "굵기", "간격", "모서리"], R = {}; for (const k of order) if (k in N) R[k] = N[k]; for (const k of Object.keys(N)) if (!(k in R)) R[k] = N[k];
R.강조 = Object.assign({}, R.강조, { 누름: "#083D92" });
R._설명 = "값 파일(이름 → 값). 대표가 정한 뒤로 이 파일이 원본 — 손으로 고침. 색 = 이름 받은 기둥 · 별칭 = 합친 기둥 이름 → 남은 기둥 이름(색에도 남은 값으로 적어 둠) · 버림 = 버린 색 값 → 남은 기둥 이름(decide-apply.cjs가 decide.txt에서 만듦). 화면 원본의 색은 ⟦값:이름⟧ 이름표로 쓰고 조립 때 inject-hook.cjs가 값으로 바꿈";
fs.writeFileSync(VP, JSON.stringify(R, null, 1) + "\n");
console.log("decide.txt · values.json 씀 — 별칭 " + Object.keys(alias).length + " · 버림 표 " + Object.keys(drop).length);
