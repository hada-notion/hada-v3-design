// index.html 만들기: node tools/parts/drafts/S-261213-round-faces/build.cjs  (make.cjs · left.cjs 다음에)
const fs = require("fs"), path = require("path"), D = __dirname, shots = JSON.parse(fs.readFileSync(path.join(D, "shots.json"), "utf8")), left = JSON.parse(fs.readFileSync(path.join(D, "left.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pair = (id, wd) => `<div class="pr"><figure><img src="${id}-before.png" width="${wd}" alt="앞"><figcaption>앞</figcaption></figure><figure><img src="${id}-after.png" width="${wd}" alt="뒤"><figcaption>뒤</figcaption></figure></div>`;
const zoom = shots.flatMap((s) => s.crops.filter((c) => !c.fail).map((c) => `<div class="z"><h3>${esc(c.label)}</h3>${pair(s.id + "-" + c.id, 216)}</div>`)).join("");
const full = shots.map((s) => `<h3>${esc(s.label)}</h3><div class="pr big"><figure><img src="${s.id}-before.png" alt="앞"><figcaption>앞 · 1440</figcaption></figure><figure><img src="${s.id}-after.png" alt="뒤"><figcaption>뒤 · 1440</figcaption></figure></div>`).join("");
const gray = ["#B5B2AA", "#B8B5AD", "#B9B6AE"], sw = (h) => `<span class="sw" style="background:${h}"></span><code>${h}</code>`;
const grays = `<div class="gr"><div>${gray.map(sw).join("")}</div><b>→</b><div>${sw("#B7B5AE")}<small>회색 이름 하나(점 팔레트 '회색')</small></div></div>`;
const cnt = {}; for (const r of left) (cnt[r.cls] = cnt[r.cls] || {}), (cnt[r.cls][r.kind] = (cnt[r.cls][r.kind] || 0) + 1);
const sum = Object.entries(cnt).map(([c, o]) => `<tr><td>${esc(c)}</td><td class="n">${Object.values(o).reduce((a, b) => a + b, 0)}</td><td>${Object.entries(o).map(([k, n]) => esc(k) + " " + n).join(" · ")}</td></tr>`).join("");
const order = { "남은 실수": 0, "입구 장식": 1, "차트 파이": 2, "의도된 원": 3 };
const rows = [...left].sort((a, b) => order[a.cls] - order[b.cls] || a.f.localeCompare(b.f) || a.l - b.l).map((r) => `<tr class="c-${order[r.cls]}"><td><code>${esc(r.f.replace(/^tools\//, ""))}:${r.l}</code></td><td>${esc(r.kind)}</td><td>${esc(r.cls)}</td><td>${esc(r.where)}</td><td>${esc(r.what)}</td></tr>`).join("");
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>동그란 면 → 둥근 사각 앞뒤 시안</title><style>
:root{--bg:#FAFAF8;--card:#fff;--ink:#1F1E1B;--sub:#6B6962;--line:#E3E1DC;--acc:#2F4FA8}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 "Noto Sans KR",system-ui,sans-serif;padding:24px 16px 64px}.w{max-width:1240px;margin:0 auto}h1{font-size:22px;margin:0 0 6px}h2{font-size:17px;margin:32px 0 8px}h3{font-size:14px;margin:18px 0 6px}p.s{color:var(--sub);margin:0 0 12px}
.pr{display:flex;gap:12px;flex-wrap:wrap}.pr figure{margin:0;background:var(--card);border:1px solid var(--line);padding:6px}.pr figcaption{font-size:12px;color:var(--sub);text-align:center;padding-top:4px}.pr.big figure{flex:1 1 440px;min-width:0}.pr.big img{width:100%;height:auto;display:block}.zs{display:flex;gap:20px;flex-wrap:wrap}.z h3{margin-top:0}.z img{image-rendering:auto;display:block}
.sw{display:inline-block;width:44px;height:26px;border:1px solid #0002;vertical-align:middle;margin:0 6px 0 0}.gr{display:flex;align-items:center;gap:16px;background:var(--card);border:1px solid var(--line);padding:12px 16px;flex-wrap:wrap}.gr>div{display:flex;gap:12px;align-items:center;flex-wrap:wrap}code{font-size:12px;color:var(--sub)}small{color:var(--sub)}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);margin-bottom:12px}td,th{padding:5px 10px;border-bottom:1px solid var(--line);text-align:left;font-size:13px}th{color:var(--sub);font-weight:600}td.n{text-align:right}tr.c-0 td:nth-child(3){color:#B4231F;font-weight:600}</style></head><body><div class="w">
<h1>동그란 면 → 둥근 사각 앞뒤</h1><p class="s">앞 = 동그란 면 정리 이전(옛 main 699ad160 docs) · 뒤 = 이 가지(round-faces + engine-values) docs · 1440 · 같은 자리 나란히 · 예시 데이터(srv=0). 앞뒤가 같은 뿌리라 달라 보이는 곳은 모두 이번 정리 때문.</p>
<h2>① 확대 조각 — 같은 자리 3배</h2><div class="zs">${zoom}</div>
<h2>② 색 견본 — 회색 3개 → 하나</h2>${grays}
<h2>③ 화면 앞뒤</h2>${full}
<h2>④ 소스에 남은 원형 자리(radius 50% · 999) — ${left.length}줄</h2><table><tr><th>분류</th><th>줄 수</th><th>종류별</th></tr>${sum}</table>
<table><tr><th>파일:줄</th><th>종류</th><th>분류</th><th>자리</th><th>무엇</th></tr>${rows}</table></div></body></html>`;
/* 그림을 html 안에 넣음(docs/parts/s 쪽 png는 .gitignore에 걸려 안 실림 → 이 한 장만으로 보이게) */
const inl = html.replace(/src="([\w-]+\.png)"/g, (_, f) => `src="data:image/png;base64,${fs.readFileSync(path.join(D, f)).toString("base64")}"`);
fs.writeFileSync(path.join(D, "index.html"), inl); console.log("index.html", inl.length);
