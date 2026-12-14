// node tools/progress.cjs [--out <파일>] — 진행 숫자를 마크다운 표 한 장으로. 읽기만 함(파일을 고치지 않음).
// 숫자는 전부 원본에서 셈(손으로 적은 숫자 없음). 입력 파일이 없으면 그 칸만 '없음'.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const P = (...a) => path.join(ROOT, ...a);
const read = (f) => { try { return fs.readFileSync(f, "utf8"); } catch (e) { return null; } };
const safe = (fn) => { try { return fn(); } catch (e) { return "없음"; } };
const rows = [], notes = [];
const add = (칸, 항목, 값, 근거) => rows.push([칸, 항목, String(값), 근거]);

// ① 부품 — 공용 부품 장 수(부품 보기 목록 원본 = build-viewer.cjs: canvas.json 공용 부품 판 + EXTRA_SHEETS) · real-check.json
safe(() => {
  const bv = read(P("tools/parts/build-viewer.cjs"));
  const canvas = JSON.parse(read(P("project/canvas.json")));
  const files = new Set(Object.keys(canvas.boards).filter((k) => canvas.boards[k].page === "common-parts" && k !== "CardParts.dc.html"));
  const blk = bv.match(/const EXTRA_SHEETS = \[([\s\S]*?)\n\];/);
  for (const m of blk[1].matchAll(/\[\s*"([^"]+\.dc\.html)"/g)) files.add(m[1]);
  add("① 부품", "공용 부품 장", files.size, "tools/parts/build-viewer.cjs · project/canvas.json");
}) === "없음" && add("① 부품", "공용 부품 장", "없음", "tools/parts/build-viewer.cjs");
{
  const raw = read(P("tools/parts/real-check.json"));
  if (raw == null) add("① 부품", "real-check 맞음 / 다름 / 앱에 없음", "없음", "tools/parts/real-check.json");
  else {
    const cnt = { 맞음: 0, 다름: 0, "앱에 없음": 0 };
    const walk = (v) => { if (typeof v === "string") { for (const k of Object.keys(cnt)) if (v.trim() === k) cnt[k]++; } else if (v && typeof v === "object") Object.values(v).forEach(walk); };
    try { walk(JSON.parse(raw)); add("① 부품", "real-check 맞음 / 다름 / 앱에 없음", `${cnt.맞음} / ${cnt.다름} / ${cnt["앱에 없음"]}`, "tools/parts/real-check.json"); }
    catch (e) { add("① 부품", "real-check 맞음 / 다름 / 앱에 없음", "없음", "tools/parts/real-check.json (읽을 수 없음)"); }
  }
}

// ② 모듈 — 기획 문서 머리의 '상태: 구현|일부|기획' 줄
const DOCS = P("tools/modules/기획");
const docs = (() => { try { return fs.readdirSync(DOCS).filter((f) => /^\d.*\.md$/.test(f)).sort(); } catch (e) { return null; } })();
if (!docs) add("② 모듈", "상태별 수 (구현 / 일부 / 기획 / 상태 줄 없음)", "없음", "tools/modules/기획/");
else {
  const c = { 구현: 0, 일부: 0, 기획: 0, none: 0 };
  for (const f of docs) {
    const head = read(path.join(DOCS, f)).split("\n").slice(0, 12).join("\n");
    const m = head.match(/^[\s>*\-]*\**상태\**\s*[:：]\s*\**\s*(구현|일부|기획)/m);
    c[m ? m[1] : "none"]++;
  }
  add("② 모듈", "상태별 수 (구현 / 일부 / 기획 / 상태 줄 없음)", `${c.구현} / ${c.일부} / ${c.기획} / ${c.none} (문서 ${docs.length})`, "tools/modules/기획/*.md 머리 12줄");
}

// ③ 보기 — 보기-모듈표.md 의 상태 칸
{
  const f = "tools/modules/기획/보기-모듈표.md", raw = read(P(f));
  let out = "아직 없음";
  if (raw != null) {
    const lines = raw.split("\n").filter((l) => /^\s*\|/.test(l));
    const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((s) => s.trim());
    const hi = lines.findIndex((l) => cells(l).includes("상태"));
    if (hi >= 0) {
      const ci = cells(lines[hi]).indexOf("상태"), c = { 구현: 0, 일부: 0, 기획: 0 };
      for (const l of lines.slice(hi + 1)) { const v = (cells(l)[ci] || "").replace(/[*\s]/g, ""); if (c[v] != null) c[v]++; }
      const n = c.구현 + c.일부 + c.기획;
      if (n) out = `구현 ${c.구현} · 일부 ${c.일부} · 기획 ${c.기획} / ${n} (완성도 ${Math.round((c.구현 / n) * 1000) / 10}%)`;
    }
  }
  add("③ 보기", "보기-모듈표 상태 비율", out, f);
}

// ④ 메뉴 — tools/menus/*/index.cjs: 명세(specs) 중 손글 덧붙임(extra)이 붙은 화면 vs 선언(매니페스트)만으로 된 화면, 손글 블록(blocks)
safe(() => {
  const dirs = fs.readdirSync(P("tools/menus"), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "parts").map((d) => d.name).sort();
  let specs = 0, hand = 0, decl = 0, blocks = 0, extraFiles = 0;
  for (const d of dirs) {
    let m; try { m = require(P("tools/menus", d, "index.cjs")); } catch (e) { continue; }
    const ex = m.extra || {}; blocks += (m.blocks || []).length;
    for (const s of m.specs || []) { specs++; if (ex[s.id]) { hand++; extraFiles += (ex[s.id].files || []).length; } else decl++; }
  }
  add("④ 메뉴", "화면 명세 / 선언만 / 손글 덧붙임 있음 / 손글 블록(○~● 구간)", `${specs} / ${decl} / ${hand} / ${blocks}`, "tools/menus/*/index.cjs");
  notes.push(`(④ 센 것: 메뉴 폴더 ${dirs.length}곳의 specs 명세 수 · extra에 이름이 있는 명세 = 손글 덧붙임 ${hand}곳(파일 ${extraFiles}개) · extra 없는 명세 = 선언만 · blocks = 공용 엔진에 끼는 손글 블록)`);
}) === "없음" && add("④ 메뉴", "선언 / 손글", "없음", "tools/menus/*/index.cjs");

// ⑤ 기본틀 — 남은 일: 엔진에 아직 안 끼운 부품(tpl-sync PENDING) · 기획 문서의 '새로:' 줄 · TODO 표지
{
  const ts = read(P("tools/tpl-sync.cjs")), m = ts && ts.match(/const PENDING = new Set\(\[([^\]]*)\]/);
  const list = m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : null;
  add("⑤ 기본틀", "엔진에 아직 안 끼운 부품", list ? `${list.length}개: ${list.join(" · ")}` : "없음", "tools/tpl-sync.cjs PENDING");
  let nw = null;
  if (docs) { nw = 0; for (const f of docs) nw += (read(path.join(DOCS, f)).match(/^\s*-\s*새로\s*:/gm) || []).length; }
  add("⑤ 기본틀", "기획 문서 '새로:' 줄(새로 지을 부품 표지)", nw == null ? "없음" : nw, "tools/modules/기획/*.md");
  let todo = 0;
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/^(drafts|old.*|node_modules)$/.test(e.name)) walk(p); } else if (/\.(cjs|js|md)$/.test(e.name) && e.name !== "progress.cjs") todo += (read(p).match(/\bTODO\b/g) || []).length; } };
  safe(() => walk(P("tools")));
  add("⑤ 기본틀", "TODO 표지 수", todo, "tools/ 아래 .cjs · .js · .md");
}

const md = ["| 칸 | 항목 | 숫자 | 근거 |", "|---|---|---|---|", ...rows.map((r) => "| " + r.map((x) => x.replace(/\|/g, "\\|")).join(" | ") + " |")].join("\n") + "\n" + (notes.length ? "\n" + notes.join("\n") + "\n" : "");
const oi = process.argv.indexOf("--out");
if (oi > 0 && process.argv[oi + 1]) fs.writeFileSync(process.argv[oi + 1], md); else process.stdout.write(md);
