// 값 층 2단계 ① decide.txt의 '?'를 대표 위임 규칙(261213)대로 채우고, 묶음 결과를 values.json에 반영
//   node tools/parts/values/decide-apply.cjs           — decide.txt 채움(줄 끝 '?'가 남은 줄만) + values.json 에 별칭 · 버림 표 · 강조 누름 반영
//   node tools/parts/values/decide-apply.cjs --print   — 쓰지 않고 요약만
// 규칙(대표 위임, 값·부품 추천으로 확정):
//   (대표 261213 카드 12 ⭐추천으로 넓힘: 2.3 → 5)
//   색 후보 줄(→ 기둥 ?)        ΔE < 5 → '버림'(그 기둥으로 묶음) · 그 밖 → '쓸'(값 그대로)
//   투명도 꼴                    같은 바탕 색에서 투명도 차이 ≤ 0.04 → 가장 많이 쓴 투명도로 '버림'(values.json 투명도묶음) · 그 밖 '쓸'
//   가까운 기둥 없음 · ΔE ≥ 5     → '쓸'(값 그대로)
//   기둥끼리 가까움(ΔE)          ΔE < 5 → '합침 덜쓴 → 더쓴'(많이 쓴 기둥부터 중심으로 잡고 ΔE < 5인 덜 쓴 기둥을 흡수 — 사슬로 번지지 않음) · 그 밖 → '따로'
//   글자 · 굵기 · 간격 · 모서리   → '다음'(이번에 손대지 않음)
//   파랑-7(#2F4FA8 강조) ↔ 파랑-7.2(#2349A3 옵션 파랑 글자)는 합치지 않음 — 강조 '누름'을 #083D92(skin-lib: 강조 Lab 밝기 −8)로 바꿔 뗌
// values.json에 쓰는 것: 별칭(합친 기둥 이름 → 남은 기둥 이름) · 버림(버린 값 → 남은 기둥 이름) · 색[합친 이름] = 남은 기둥 값(기존 읽는 곳이 이름으로 찾아도 안 깨지게)
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "decide.txt"), VP = path.join(__dirname, "values.json"), PRINT = process.argv.includes("--print"), CUT = 5, ALPHA = 0.04, KEEP_APART = [["파랑-7", "파랑-7.2"]];   /* 하다 파랑(강조)과 옵션 파랑 글자는 합치지 않음 */
const { dE } = require("./draft.cjs");
const lines = fs.readFileSync(D, "utf8").split("\n"), V = JSON.parse(fs.readFileSync(VP, "utf8"));
// 1) 기둥 줄(= 이름 #hex (N곳)) · 후보 줄 읽기
let sec = "", pil = null; const used = {}, cand = [], pairs = [], alpha = [];
for (let i = 0; i < lines.length; i++) { const l = lines[i], h = l.match(/^## (\S+)/); if (h) { sec = h[1]; pil = null; continue; }
  if (sec !== "색") continue;
  let m = l.match(/^= (\S+)\s+(#[0-9A-F]{6})\s+\((\d+)곳\)/); if (m) { pil = m[1]; used[pil] = { hex: m[2], n: +m[3] }; continue; }
  m = l.match(/^    (#[0-9A-F]{6})\s+\((\d+)곳, ΔE ([\d.]+)\)\s+→ (\S+)\s+\?$/); if (m && pil) { cand.push({ i, hex: m[1], de: +m[3], to: m[4] }); continue; }
  m = l.match(/^    (\S+) ~ (\S+)\s+ΔE ([\d.]+)\s+\?$/); if (m) { pairs.push({ i, a: m[1], b: m[2], de: +m[3] }); continue; }
  m = l.match(/^    (#[0-9A-F]{6})\/([\d.]+)\s+\((\d+)곳(?:, 투명도 꼴)?\)(?:\s+→ \S+ 투명도)?\s+\?$/); if (m) alpha.push({ i, base: m[1], a: +m[2], n: +m[3], key: m[1] + "/" + m[2] }); }
// 2) 기둥끼리 합침: 많이 쓴 기둥부터 중심 — ΔE < 5인 덜 쓴 기둥을 흡수(중심 하나에만 → 사슬로 안 번짐). 하다 파랑 ↔ 옵션 파랑 글자는 합치지 않음
const to = {}, byUse = Object.keys(used).sort((x, y) => used[y].n - used[x].n || x.localeCompare(y)), apart = (x, y) => KEEP_APART.some((q) => q.includes(x) && q.includes(y));
for (const c of byUse) { if (to[c]) continue; for (const o of byUse) { if (o === c || to[o] || used[o].n > used[c].n || (used[o].n === used[c].n && o < c) || apart(c, o)) continue; if (dE(used[c].hex, used[o].hex) < CUT) to[o] = c; } }
const fin = (n) => to[n] || n, centers = byUse.filter((n) => !to[n]);
for (const p of pairs) { const [lo, hi] = used[p.a].n < used[p.b].n || (used[p.a].n === used[p.b].n && p.a > p.b) ? [p.a, p.b] : [p.b, p.a]; if (to[lo]) p.merge = [lo, to[lo]]; }
// 색 후보: 그 기둥이 합쳐졌으면 남은 기둥까지의 ΔE 다시 봄(< 5 아니면 가까운 다른 중심, 없으면 쓸)
for (const c of cand) { c.drop = null; if (c.de >= CUT) continue; const f = fin(c.to); if (dE(c.hex, used[f].hex) < CUT) c.drop = f; else { let best = null; for (const n of centers) { const d = dE(c.hex, used[n].hex); if (d < CUT && (!best || d < best.d)) best = { n, d }; } if (best) c.drop = best.n; } }
// 투명도 꼴: 같은 바탕 색에서 차이 ≤ 0.04는 가장 많이 쓴 투명도(중심)로
const aTo = {}, byBase = {}; for (const x of alpha) (byBase[x.base] = byBase[x.base] || []).push(x);
for (const L of Object.values(byBase)) { L.sort((x, y) => y.n - x.n || x.a - y.a); for (const c of L) { if (aTo[c.key]) continue; for (const o of L) if (o !== c && !aTo[o.key] && !(o.key in aTo) && o.n <= c.n && Math.abs(o.a - c.a) <= ALPHA + 1e-9 && !L.some((z) => aTo[z.key] === o.key)) aTo[o.key] = c.key; } }
for (const k of Object.keys(aTo)) if (aTo[aTo[k]]) delete aTo[k];   // 중심이 다른 중심으로 가는 일 없음
// 3) 줄 채우기
let nAlpha = 0, nDrop = 0, nKeep = 0, nMerge = 0, nSep = 0, nNext = 0; sec = "";
const out = lines.map((l, i) => { const h = l.match(/^## (\S+)/); if (h) { sec = h[1]; return l; } if (!/\?$/.test(l) || /^#/.test(l)) return l;
  if (sec !== "색") { nNext++; return l.replace(/\?$/, "다음"); }
  const c = cand.find((x) => x.i === i); if (c) { if (c.drop) { nDrop++; return l.replace(/\?$/, "버림" + (c.drop !== fin(c.to) || c.drop !== c.to ? " → " + c.drop : "")); } nKeep++; return l.replace(/\?$/, "쓸"); }
  const al = alpha.find((x) => x.i === i); if (al) { if (aTo[al.key]) { nAlpha++; return l.replace(/\?$/, "버림 → " + aTo[al.key]); } nKeep++; return l.replace(/\?$/, "쓸"); }
  const p = pairs.find((x) => x.i === i); if (p) { if (p.merge) { nMerge++; return l.replace(/\?$/, "합침 " + p.merge[0] + "(" + used[p.merge[0]].n + "곳) → " + p.merge[1] + "(" + used[p.merge[1]].n + "곳)"); } nSep++; return l.replace(/\?$/, "따로"); }
  nKeep++; return l.replace(/\?$/, "쓸"); });   // 투명도 꼴 · 홀로
// 4) values.json: 버림 표 · 별칭
const drop = {}, alias = {}; let worst = 0;
for (const c of cand) if (c.drop) { drop[c.hex] = c.drop; worst = Math.max(worst, dE(c.hex, used[c.drop].hex)); }
for (const lo of Object.keys(to)) { const f = to[lo]; alias[lo] = f; drop[used[lo].hex] = f; worst = Math.max(worst, dE(used[lo].hex, used[f].hex)); }
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => a[0].localeCompare(b[0])));
console.log("투명도 버림 " + nAlpha + " · 색 후보 버림 " + nDrop + " · 쓸(후보 밖 · 투명도 · 홀로 포함) " + nKeep + " · 기둥 합침 " + nMerge + "쌍(→ 합쳐져 없어지는 기둥 " + Object.keys(alias).length + ") · 따로 " + nSep + " · 다음(치수) " + nNext + " · 버림 값→기둥 최대 ΔE " + worst.toFixed(2));
for (const [k, v] of Object.entries(alias)) console.log("  별칭 " + k + " → " + v);
if (PRINT) process.exit(0);
fs.writeFileSync(D, out.join("\n"));
const 색 = Object.assign({}, V.색); for (const [lo, f] of Object.entries(alias)) 색[lo] = used[f].hex;
const N = Object.assign({}, V, { 색: sortObj(색), 별칭: sortObj(alias), 버림: sortObj(drop), 투명도묶음: sortObj(aTo) });
// 키 순서: _설명 · 강조 · 별칭 · 버림 · 색 · 치수
const order = ["_설명", "강조", "별칭", "버림", "투명도묶음", "색", "글자", "굵기", "간격", "모서리"], R = {}; for (const k of order) if (k in N) R[k] = N[k]; for (const k of Object.keys(N)) if (!(k in R)) R[k] = N[k];
R.강조 = Object.assign({}, R.강조, { 누름: "#083D92" });
R._설명 = "값 파일(이름 → 값). 대표가 정한 뒤로 이 파일이 원본 — 손으로 고침. 색 = 이름 받은 기둥 · 별칭 = 합친 기둥 이름 → 남은 기둥 이름(색에도 남은 값으로 적어 둠) · 버림 = 버린 색 값 → 남은 기둥 이름 · 투명도묶음 = 버린 투명도 꼴 → 가장 많이 쓴 꼴(decide-apply.cjs가 decide.txt에서 만듦). 화면 원본의 색은 ⟦값:이름⟧ 이름표로 쓰고 조립 때 inject-hook.cjs가 값으로 바꿈";
fs.writeFileSync(VP, JSON.stringify(R, null, 1) + "\n");
console.log("decide.txt · values.json 씀 — 별칭 " + Object.keys(alias).length + " · 버림 표 " + Object.keys(drop).length);
