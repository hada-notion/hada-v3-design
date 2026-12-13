// 시안 index.html 만들기(make.cjs가 부름 · 시안 전용)
const fs = require("fs"), path = require("path"), esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const LAYER = (r) => /^tools\/parts\/p37\//.test(r.f) ? ["시트 캡처", "층 아님 — 앱에서 떠낸 스냅샷(안쪽 값이 글자로 박힘). 다시 떠내면 12 · 10으로 맞음, 손으로 안 고침"]
  : /^tools\/editor\//.test(r.f) ? ["① 이름표", "편집기 부품 CSS — 값 층 이름표(글자-12 · 글자-13)로 충분"]
  : /gen-table\.cjs|gen-p2[4-7]\.cjs/.test(r.f) ? ["① 이름표", "부품 시트 그림 생성기 — 원본 부품과 같은 값이어야 해서 이름표(간격-10 · 간격-12)로 충분"]
  : /field-lib\.js/.test(r.f) ? ["① 이름표", "입력 칸 부품(보기 엔진 조각) — 이름표로 충분(11→10 · 12는 이미 기둥)"]
  : /aside-embed\.html/.test(r.f) ? ["① 이름표", "새 부품 원본인데 4값 줄임 꼴이라 to-tokens-size가 놓침 — 이름표로 충분(13→12)"]
  : /md-blocks\.js/.test(r.f) ? ["② 뜻", "점 세로 맞춤(점 6 + 위 11 = 글줄 높이에 맞춘 값) — 숫자만 바꾸면 틀어져서 '점 세로 맞춤' 같은 뜻 이름이 필요"]
  : /02-markup\.txt/.test(r.f) && r.kind === "글자" ? ["부품 호출", "기록 속성 칩 = 옵션 칩(valMake('opt')) 자리 — 손글 글자 대신 부품 호출"]
  : /02-markup\.txt/.test(r.f) ? ["② 뜻", "카드 구역 목록 들여쓰기 — 화면(기본틀)은 값 직접 금지, '들여쓰기' 뜻 이름 하나로"] : ["?", ""];
module.exports = function ({ own, moved, hid, shots, pages, hand, domDiff, OLDC, NEW }) {
  const H = hand, hp = H.filter((r) => /^tools\/parts\/p37\//.test(r.f)), hn = H.filter((r) => !/^tools\/parts\/p37\//.test(r.f));
  const cnt = (l, k) => l.filter((r) => r.kind === k).length;
  const gcell = (g) => `<tr><td>${g.id ? `<a href="#${g.id}">${g.id}</a>` : "—"}</td><td>${g.kind === "moved" ? "화면 <b>" + esc(g.key) + "</b> — 예 <code>" + esc(g.ex ? g.ex.key : "") + "</code>" : "<code>" + esc(g.key) + "</code>"}${g.ex && g.ex.txt ? " · “" + esc(g.ex.txt) + "”" : ""}</td><td>${esc(g.diff)}</td><td class="n">${Object.keys(g.screens).length}장 · ${g.n}개</td><td>${g.diffPct !== undefined ? g.diffPct + "%" : "—"}</td></tr>`;
  const fig = (g) => `<section id="${g.id}"><h3>${g.id} · ${g.kind === "moved" ? "밀림 — " + esc(g.key) : esc(g.key)} — ${esc(g.diff)}</h3><p class="m">${esc(g.ex.f.replace(".html", ""))} 화면 · 1440 · 같은 자리(${g.clip.width}×${g.clip.height}) · ${Object.keys(g.screens).length}장 ${g.n}개에 쓰임 · 그림 다른 점 ${g.diffPct}%${g.ex.txt ? " · 글 “" + esc(g.ex.txt) + "”" : ""}</p>
<div class="pair"><figure><figcaption>앞(${OLDC})</figcaption><img style="width:${g.clip.width}px" src="${g.id}-앞.png"></figure><figure><figcaption>뒤(${NEW})</figcaption><img style="width:${g.clip.width}px" src="${g.id}-뒤.png"></figure></div>
<div class="pair z"><figure><figcaption>확대 ×3 앞</figcaption><img src="${g.id}-앞.png"></figure><figure><figcaption>확대 ×3 뒤</figcaption><img src="${g.id}-뒤.png"></figure></div></section>`;
  const byFile = {}; for (const r of H) { const k = r.f; (byFile[k] = byFile[k] || { f: k, 글자: 0, 간격: 0, layer: LAYER(r) })[r.kind]++; }
  const files = Object.values(byFile).sort((a, b) => (b.글자 + b.간격) - (a.글자 + a.간격));
  const layerCnt = {}; for (const r of H) layerCnt[LAYER(r)[0]] = (layerCnt[LAYER(r)[0]] || 0) + 1;
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>±1px 적용 앞뒤 시안</title><style>
:root{--bg:#FAFAF8;--card:#fff;--ink:#1F1E1B;--sub:#6B6962;--line:#E3E1DC}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 "Noto Sans KR",system-ui,sans-serif;padding:24px 16px 64px}.w{max-width:1200px;margin:0 auto}h1{font-size:22px;margin:0 0 6px}h2{font-size:18px;margin:32px 0 8px}h3{font-size:14px;margin:0 0 2px}p.s,p.m{color:var(--sub);margin:0 0 10px}p.m{font-size:13px}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line)}td,th{padding:5px 10px;border-bottom:1px solid var(--line);text-align:left;font-size:12.5px;vertical-align:top}th{color:var(--sub);font-weight:600;white-space:nowrap}td.n{white-space:nowrap}code{font-size:12px}.tw{overflow-x:auto}
section{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:14px;margin:0 0 14px}.pair{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;margin-top:8px}figure{margin:0}figcaption{font-size:12px;color:var(--sub);margin-bottom:4px}figure img{display:block;max-width:100%;border:1px solid var(--line)}.z img{image-rendering:pixelated}</style></head><body><div class="w">
<h1>±1px 적용 앞뒤 — 크기 묶음 9개(096c004)</h1>
<p class="s">앞 = ${OLDC}(적용 전) 빌드 · 뒤 = ${NEW} 빌드. 같은 화면 ${pages}장을 1440 폭 첫 상태에서 견줌(눌러서 여는 메뉴 · 보조창 · 인쇄 창은 첫 상태에 없어 빠짐 · 앱 소스 · 부품 원본은 안 건드림). 만든 법: <code>node tools/parts/drafts/S-261213-size-apply/make.cjs</code></p>
<h2>1. 실제로 바뀐 곳</h2>
<p class="s"><b>직접 바뀐 곳 ${own.length}종</b>(칸 자신의 글자 · 모서리 · 간격 값이 달라진 칸 — 같은 두 칸 이름 + 같은 바뀐 값이면 한 종) + <b>밀려난 화면 ${moved.length}장</b>(자기 값은 그대로인데 이웃이 바뀌어 위치 · 크기가 달라진 칸이 있는 화면). 정정: 크기 묶음 시안(S-261213-size-merge)이 적용 뒤 '모양 바뀐 화면'을 3으로 적은 자리는 이 실측으로 맞춤(아래 곳 수).</p>
<div class="tw"><table><tr><th>그림</th><th>칸 (위쪽 칸 &gt; 칸 · 글 / 밀린 화면)</th><th>바뀐 값</th><th>쓰인 곳</th><th>그림 다른 점</th></tr>${own.map(gcell).join("")}${moved.map(gcell).join("")}</table></div>
<p class="s">첫 화면에는 안 보이는데(눌러서 여는 곳 · 접힌 칸) 값이 바뀐 것 <b>${hid.length}종</b>: 화면 수 · 개수는 숨은 칸까지 센 것.</p><div class="tw"><table><tr><th>칸</th><th>바뀐 값</th><th>쓰인 곳</th></tr>${hid.map((g) => `<tr><td><code>${esc(g.key)}</code></td><td>${esc(g.diff)}</td><td class="n">${Object.keys(g.screens).length}장 · ${g.n}개</td></tr>`).join("")}</table></div>
<h2>2. 같은 자리 앞/뒤</h2>${shots.map(fig).join("")}
<h2>3. 손 값 목록 — 고치지 않고 목록만</h2>
<p class="s">부품 밖에 남은 글자 11.5 · 12.5px와 간격 11 · 13px(손으로 쓴 원본 · 부품 복사 구역 · 이름표 자리 뺌). 글자 <b>${cnt(H, "글자")}줄</b> · 간격 <b>${cnt(H, "간격")}줄</b> — 그 가운데 <b>${hp.length}줄은 시트 캡처(tools/parts/p37)</b>라 손 값이 아님(앱에서 떠낸 스냅샷, 다시 떠내면 맞춰짐). 손으로 쓴 것 = 글자 ${cnt(hn, "글자")} + 간격 ${cnt(hn, "간격")} = <b>${hn.length}줄</b>. 층 제안 풀이: ① 값 이름표 ⟦값:이름⟧(부품 원본 층 — 값 층 3단계와 같은 길)로 충분한가 · ② 뜻 이름(역할 이름)이 따로 필요한가 · 대표 3층(화면 · 메뉴는 ② 또는 부품 호출만).</p>
<h3>파일별</h3><div class="tw"><table><tr><th>파일</th><th>글자</th><th>간격</th><th>옮길 층 제안</th></tr>${files.map((x) => `<tr><td><code>${esc(x.f)}</code></td><td class="n">${x.글자 || ""}</td><td class="n">${x.간격 || ""}</td><td>${esc(x.layer[0])} — ${esc(x.layer[1])}</td></tr>`).join("")}</table></div>
<h3 style="margin-top:20px">줄별(시트 캡처 제외 ${hn.length}줄)</h3><div class="tw"><table><tr><th>파일</th><th>줄</th><th>무엇</th><th>층 제안</th><th>그 줄(앞 110자)</th></tr>${hn.map((r) => `<tr><td><code>${esc(r.f)}</code></td><td class="n">${r.n}</td><td>${esc(r.what.slice(0, 50))}</td><td>${esc(LAYER(r)[0])}</td><td><code>${esc(r.ln)}</code></td></tr>`).join("")}</table></div>
<p class="m" style="margin-top:10px">시트 캡처 ${hp.length}줄(p37)은 파일별 표에만 줄 수로 올림 — 줄별은 같은 값(padding 11 · 13, margin-top 11)의 반복.</p>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, "index.html"), html);
};
