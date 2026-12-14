// 남은 radius 50% / 999 자리 표(③) — 소스에서 다시 셈: node tools/parts/drafts/S-261213-round-faces/left.cjs  → left.json
//   분류: 차트 파이 · 입구 장식 · 의도된 원 · 남은 실수(둥근 사각으로 바꿀 자리). 생성물(docs · project · p37 등 그림 폴더)은 빼고 소스만.
const fs = require("fs"), path = require("path"), cp = require("child_process"), ROOT = path.join(__dirname, "../../../..");
const files = cp.execSync("git ls-files tools", { cwd: ROOT, encoding: "utf8" }).split("\n").filter((f) => /\.(js|cjs|txt|html|css)$/.test(f) && !/tools\/parts\/(drafts|p\d+|fixtures)/.test(f) && !/\.dc\.html$/.test(f));
const pat = /(border-radius|borderRadius|radius|rx)\s*[:=]\s*['"]?\s*(50%|9{3,4}(px)?|100%)/g, rows = [];
for (const f of files) { const L = fs.readFileSync(path.join(ROOT, f), "utf8").split("\n");
  L.forEach((l, i) => { let m; pat.lastIndex = 0; while ((m = pat.exec(l))) { const ctx = l.slice(Math.max(0, m.index - 110), m.index + 70);
    const sz = (ctx.match(/width:(\d+)px;(?:[^"]*?;)?height:(\d+)px/) || []).slice(1, 3).map(Number), w = sz[0] || 0, big = m[2].startsWith("9");
    let kind, cls = "남은 실수", what;
    if (f === "tools/build-app.cjs" || f === "tools/parts/gen-p28.cjs") { cls = "입구 장식"; kind = big ? (w === 36 ? "토글" : "알약") : (w >= 100 ? "장식 원" : "손잡이"); what = "입구(.g-*) 모양 · 대표가 되돌리라 한 자리"; }
    else if (/chPieBg|pie/i.test(ctx) || f.endsWith("card-chart.html")) { cls = "차트 파이"; kind = "파이"; what = "도넛 파이(바깥 · 가운데 구멍) — 원이 맞는 모양"; }
    else if (f === "tools/mode.js") { cls = "의도된 원"; kind = "알약"; what = "개발용 체험·서버 표시 단추(화면 부품 아님)"; }
    else if (/30% 30% 70% 70%/.test(ctx)) { cls = "의도된 원"; kind = "그림"; what = "부품 시트 그림의 물방울 모양"; }
    else if (big && w === 36) { kind = "토글"; what = "토글 트랙 36x20 → 모서리 4"; }
    else if (big) { kind = "알약"; what = "칩·알약 999 → 모서리 4"; }
    else if (/top:2px;left:2px|left:\$\{on/.test(ctx) || (w === 16 && /top:50%|top:2px/.test(ctx)) || (/margin:-[78]px/.test(ctx))) { kind = "손잡이"; what = w === 14 && /margin:-7/.test(ctx) ? "끌기 손잡이 14 → 모서리 2" : "토글·범위 손잡이 " + w + " → 모서리 2"; }
    else if (/5px solid|1\.5px solid/.test(ctx)) { kind = "라디오"; what = "라디오 원 16"; }
    else if (/width:\$?\{?[^p]*\}?px/.test("") || (w && w <= 10) || /bdot/.test(ctx)) { kind = "점"; what = "점 " + (w || 5) + "px → 모서리 2"; }
    else if (/\{\{sl\.hex\}\}|PAL\[pi\]|w\.ring|w\.hex|border:2px solid \$\{i === sel/.test(ctx) || (/\.\.|#/.test("") ) ) { kind = "색견본"; what = "색 견본 " + (w || 22) + "px → 모서리 4"; }
    else if (/background:\$\{on \? A|on \? `background/.test(ctx) || w === 20) { kind = "체크·날짜 원"; what = "20px 원(켜짐 · 꺼짐) → 모서리 4"; }
    else if (w >= 16 && w <= 18 && /16px;height:16px/.test(ctx) && /#FFFFFF;color:#9B2C20/.test(ctx)) { kind = "배지"; what = "개수 배지 16 → 모서리 4"; }
    else if (/#9A978F|9B2C20/.test(ctx) && w <= 18) { kind = "배지"; what = "작은 원 배지 " + w + "px → 모서리 4"; }
    else if (w >= 18 && w <= 44) { kind = "아바타"; what = "아바타·번호 원 " + w + "px → 모서리 " + (w >= 44 ? 8 : w >= 28 ? 6 : 4); }
    else { kind = "기타"; what = ctx.trim().slice(0, 60); }
    rows.push({ f, l: i + 1, kind, cls, what, w, where: /gen-p\d+\.cjs|parts-lib2?\.cjs/.test(f) ? "부품 시트 그림 생성기" : "엔진·부품 원본" }); } }); }
fs.writeFileSync(path.join(__dirname, "left.json"), JSON.stringify(rows, null, 1));
const cnt = {}; for (const r of rows) cnt[r.cls + " · " + r.kind] = (cnt[r.cls + " · " + r.kind] || 0) + 1;
console.log("전체", rows.length); console.log(cnt);
