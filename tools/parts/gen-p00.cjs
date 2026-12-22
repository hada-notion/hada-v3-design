// node gen-p00.cjs <out> [높이] — C-P00 기본 값 · 색 · 글자꼴 · 간격 역할 · 모서리 역할 · 판위 색 · 사진 그늘
// 그림 = 실제 값 원본 tools/parts/values/values.json(색 · 강조 · 글자 · 굵기 · 간격 · 모서리) + 엔진 옵션 색 OPTPAL0 · 상태 뜻 STONE(val-lib)을 읽어 그림 — 값이 바뀌면 생성기를 다시 돌리면 따라옴.
// 값 표에 없는 것(그림자 · 화면 폭 기준 · 지키는 규칙)은 '앱에 아직 없음'으로 두고 옛 손그림 시트(project/Main.dc.html, 이전 탭 '12-13 실제 부품 전')의 글 그대로 읽어 옴.
const L = require("./gen-a-lib.cjs"), { VAL, C, esc, INK, SUB, LINE, WHITE, WELL, ACC, section, specCard, page, tbl, oldPiece } = L;
const E = L.engine(["val-lib"]), P = E.OPTPAL0(), ST = E.STONE();
const sw = (hex, name, sub) => `<div style="width:112px;display:flex;flex-direction:column;gap:5px"><div style="height:48px;border-radius:⟦값:모서리-기본⟧px;border:1px solid ${LINE};background:${hex}"></div><div style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:${INK}">${esc(name)}</div><div style="font-size:11px;color:${SUB}">${hex}${sub ? "<br>" + esc(sub) : ""}</div></div>`;
const main = Object.keys(VAL.색).filter((k) => !/\./.test(k)), dotted = Object.keys(VAL.색).filter((k) => /\./.test(k));
const fam = ["회색", "파랑", "빨강", "주황", "초록", "청록", "보라"];
const colors = fam.map((f) => `<div style="display:flex;gap:10px;flex-wrap:wrap;width:100%">${main.filter((k) => k.startsWith(f + "-")).map((k) => sw(VAL.색[k], k)).join("")}</div>`).join("");
const acc = Object.entries(VAL.강조).filter(([k, v]) => k[0] !== "_" && typeof v === "string").map(([k, v]) => sw(v, "강조 · " + k, "--강조" + (k === "강조" ? "" : "-" + k))).join("");
const stone = Object.entries(ST).map(([k, t]) => `<div style="width:150px;display:flex;flex-direction:column;gap:6px"><span style="display:inline-flex;align-items:center;gap:7px"><span style="width:8px;height:8px;border-radius:⟦값:모서리-둥근⟧px;background:${t[5]}"></span><span style="font-size:14px;color:${INK}">${k}</span></span><span style="font-size:11px;color:${SUB}">점 ${t[5]} · 글 ${t[3]}</span></div>`).join("");
const opts = P.map((p) => `<div style="width:112px;display:flex;flex-direction:column;gap:5px"><span style="display:inline-flex;align-items:center;box-sizing:border-box;height:24px;padding:0 8px;border-radius:⟦값:모서리-작은⟧px;font-size:12px;font-weight:⟦값:굵기-500⟧;background:${p[2]};color:${p[3]};align-self:flex-start">${esc(p[4])}</span><span style="font-size:11px;color:${SUB}">${p[2]} / ${p[3]}</span></div>`).join("");
const type = Object.entries(VAL.글자꼴 || {}).filter(([k]) => k[0] !== "_").map(([k, v]) => `<div style="display:flex;align-items:baseline;gap:16px;width:100%"><span style="width:130px;flex:none;⟦값:글자꼴-세부설명-강조⟧;color:${INK}">${k.replace(/^글자꼴-/, "")}</span><span style="width:90px;flex:none;font-size:12px;color:${SUB}">${v.크기} · ${v.굵기}${v.줄높이 ? " · 줄 " + v.줄높이 : ""}</span><span style="flex:1;font-size:${v.크기}px;font-weight:${v.굵기};color:${INK};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">수요일 오후 4시 중등 수학 수업</span><span style="width:200px;flex:none;font-size:12px;color:${SUB}">${v["쓰는 곳"] || ""}</span></div>`).join("");
// ── 역할 이름(대표 261214): 옛 숫자 이름(글자-N · 간격-N · 모서리-N)은 페이지에 안 보임 — 역할 이름만. 값 꼴은 수 · { 값|px, '쓰는 곳' } 어느 쪽이든 읽음.
const own = (o) => Object.entries(o || {}).filter(([k]) => k[0] !== "_");
const OLDNUM = /^(글자|간격|모서리|굵기)-\d+$/;
const NAMEV = {}; for (const g of ["색", "투명", "글꼴", "간격", "모서리", "그늘"]) for (const [k, v] of own(VAL[g])) if (typeof v !== "object") NAMEV[k] = String(v);
const deref = (v, n = 0) => { const s = String(v).replace(/⟦값:([^⟧|]+)(?:\|[^⟧]*)?⟧/g, (m, k) => NAMEV[k] ?? m); return n < 4 && NAMEV[s] !== undefined && NAMEV[s] !== s ? deref(NAMEV[s], n + 1) : s; };
const valOf = (v) => (v && typeof v === "object" ? v.값 ?? v.px ?? v.크기 ?? v.value : v);
const useOf = (grp, k, v) => (v && typeof v === "object" && (v["쓰는 곳"] || v.쓰는곳 || v.설명)) || ((VAL[grp] || {})["_쓰는 곳"] || (VAL[grp] || {})._쓰는곳 || {})[k] || "";
const groupsOf = (g) => Object.keys(VAL).filter((k) => k === g || (k.startsWith(g) && !/^(글자꼴|글꼴)$/.test(k) && k !== "글자"));   /* 간격 · 간격역할 … 같은 머리 묶음 모두 */
const roles = (g) => { const out = [], seen = new Set(); for (const grp of groupsOf(g)) { const listed = (VAL[grp] || {})["_쓰는 곳"]; for (const [k, v] of own(VAL[grp])) if (!OLDNUM.test(k) && (!listed || k in listed) && !seen.has(k) && valOf(v) !== undefined) { seen.add(k); out.push({ k, v: Number(deref(valOf(v))), use: useOf(grp, k, v) }); } } return out; };
const findNames = (re) => { const out = [], seen = new Set(); for (const [grp, o] of Object.entries(VAL)) if (o && typeof o === "object" && !Array.isArray(o)) for (const [k, v] of own(o)) if (re.test(k) && !seen.has(k)) { seen.add(k); out.push({ k, grp, v: deref(valOf(v)), use: useOf(grp, k, v) }); } return out; };
const roleRow = (r, pic) => `<div style="display:flex;align-items:center;gap:16px;width:100%;min-height:40px"><span style="width:130px;flex:none;font-size:13px;font-weight:⟦값:굵기-600⟧;color:${INK}">${esc(r.k)}</span><span style="width:150px;flex:none;font-size:12px;color:${SUB};word-break:break-all">${esc(r.shown ?? r.v + "px")}</span><span style="width:220px;flex:none;display:flex;align-items:center">${pic}</span><span style="flex:1;font-size:12px;color:${SUB}">${esc(r.use || "")}</span></div>`;
const none = (what) => `<div style="font-size:13px;color:${SUB}">값 파일에 ${what} 이름이 아직 없음 — 들어오면 생성기를 다시 돌릴 때 여기 그려짐.</div>`;
const blk = (bg) => `<span style="width:28px;height:28px;flex:none;border-radius:⟦값:모서리-작은⟧px;background:${bg}"></span>`;
const spR = roles("간격"), rdR = roles("모서리"), wdR = roles("폭");
const WMAX = Math.max(1, ...wdR.map((r) => r.v));
const wd = wdR.length ? wdR.map((r) => roleRow({ ...r, shown: r.v + "px" + (/-끝$/.test(r.k) ? " 까지" : /-시작$/.test(r.k) ? " 부터" : "") }, `<span style="display:block;width:200px;height:10px;border-radius:5px;background:${C("회색-2")};position:relative"><span style="position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:${/^본문폭/.test(r.k) ? C("초록-5") : ACC};width:${Math.round(200 * r.v / WMAX)}px"></span></span>`)).join("") : none("폭");
const lnR = findNames(/^선-/).filter((r) => r.k !== "선"), lnVal = (k) => (VAL.선 || {})[k] || {};
const pcVal = (k) => String(((VAL.조각 || {})[k]) || "").replace(/⟦값:([^⟧|]+)(?:\|글자)?⟧/g, (m, n) => C(n));
const pcR = Object.keys(VAL.조각 || {}).filter((k) => k[0] !== "_");
const pc = pcR.length ? roleRow({ k: "도움말-자리 · 도움말-아이콘", shown: "24px 자리 · svg 15px", use: ((VAL.조각 || {})._설명 || "") }, `<span style="${pcVal("도움말-자리")}">${pcVal("도움말-아이콘")}</span>`) : none("조각");
const ln = lnR.length ? Object.keys(VAL.선 || {}).filter((k) => k[0] !== "_").map((k) => { const v = lnVal(k); return roleRow({ k, shown: v.굵기 + "px" + (v.모양 ? " " + v.모양 : "") + (v.색 ? " · " + v.색 : " · 색 없음"), use: v["쓰는 곳"] }, `<span style="width:96px;height:36px;box-sizing:border-box;border:${v.굵기}px ${v.모양 || "solid"} ${!v.색 ? C("회색-4") : v.색 === "강조" ? ACC : C(v.색)};border-radius:6px;background:${WELL}"></span>`); }).join("") : none("선");
const sp = spR.length ? spR.map((r) => roleRow(r, `<span style="display:inline-flex;align-items:center;gap:${Math.min(r.v, 64)}px;padding:${Math.min(r.v, 24)}px;border:1px dashed ${C("회색-4")};border-radius:6px">${blk(ACC)}${blk(C("파랑-4"))}</span>`)).join("") : none("간격 역할");
const rd = rdR.length ? rdR.map((r) => roleRow({ ...r, shown: r.v >= 999 ? r.v + "px(끝까지 둥글게)" : r.v + "px" }, `<span style="width:96px;height:40px;border:2px solid ${C("회색-4")};border-radius:${r.v}px;background:${WELL}"></span>`)).join("") : none("모서리 역할");
const onR = findNames(/^판위-/), shR = findNames(/^그늘-/);
const DARK = C("파랑-7");   /* 파란 판(브랜드) — values.json 판위 _쓰는 곳 */
const PHOTO = `linear-gradient(135deg, ${C("초록-5")} 0%, ${C("파랑-4")} 55%, ${C("주황-7")} 100%)`;
const onPic = (r) => /글자/.test(r.k) ? `<span style="display:inline-flex;align-items:center;height:40px;padding:0 14px;border-radius:6px;background:${DARK};font-size:13px;color:${r.v}">판 위 보조 글자</span>` : `<span style="display:inline-flex;align-items:center;height:40px;padding:0 10px;border-radius:6px;background:${DARK}"><span style="display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:⟦값:모서리-작은⟧px;background:${r.v};font-size:12px;color:⟦값:회색-1⟧">상자</span></span>`;
const shPic = (r) => `<span style="position:relative;display:inline-block;width:200px;height:96px;border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:${PHOTO}"><span style="position:absolute;inset:0;background:${r.v}"></span><span style="position:absolute;left:12px;bottom:10px;font-size:14px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-1⟧">사진 위 글자</span></span>`;
const onBody = (onR.length ? onR.map((r) => roleRow({ ...r, shown: r.v }, onPic(r))).join("") : none("판위- 색")) + (shR.length ? shR.map((r) => roleRow({ ...r, shown: "그라데이션" }, shPic(r)) + `<div style="font-size:11px;color:${SUB};margin:-6px 0 0 146px;word-break:break-all">${esc(r.v)}</div>`).join("") : none("그늘- 부품"));
const sh = oldPiece("Main.dc.html", '<div style="display:flex;gap:16px;margin-top:8px">', "</div>\n</div>\n<div").replace(/^/, '<div style="display:flex;gap:16px;margin-top:8px">') + "</div>";
const wid = oldPiece("Main.dc.html", '<h2 style="margin:0;⟦값:글자꼴-제목⟧">7. 화면 폭 기준</h2>', "</section>").replace(/<sc-for[\s\S]*?<\/sc-for>/, "");
const rules = oldPiece("Main.dc.html", '<ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.9;color:⟦값:회색-8⟧">', "</ul>");
const ruleHtml = `<ul style="margin:0;padding-left:20px;font-size:13px;line-height:1.9;color:${C("회색-8")};max-width:760px">${rules}</ul>`;
const tx = (t) => `<div style="font-size:13px;line-height:1.7;color:${C("회색-8")};width:100%">${t}</div>`;
const secs = [
  section("01", "색 기둥 — 이름 · 값", colors + tx(`이름(회색-9 · 파랑-7 …)만 쓰고 hex는 이 값 표에서만. 별칭 ${dotted.length}개(예 ${dotted.slice(0, 3).join(" · ")})는 합쳐진 기둥을 가리킴.`), "모든 화면 — 원본은 값 이름표로 쓰고 조립 때 한 곳(inject-hook)에서 값으로 바꿈."),
  section("02", "학원 스킨 묶음 — 강조 · 연한 바탕 · 누름 · 그 위 글자", acc, "CSS 변수 --강조 · --강조-연한바탕 · --강조-누름 · --강조-위글자(틀 머리 ▼값:강조). 학원 설정이 실행 때 덮음."),
  section("03", "상태 뜻 4색 — 진행 · 대기 · 문제 · 끝 (엔진 STONE)", stone, "valMake('dot', 글, 뜻)의 점 · 글 색 — 서버 고정 OPTPAL0, 학원이 옵션 색을 바꿔도 안 따라감."),
  section("04", "선택 옵션 색 10 (엔진 OPTPAL0)", opts, "옵션 칩 — 학년 · 영역 · 클래스 · 상태 공통 10색. 바탕 / 글자."),
  section("05", "글자꼴 — 크기 + 굵기 한 묶음 (글꼴 " + String((VAL.글꼴 || {})["글꼴-기본"] || "").split(",")[0] + ")", type, "values.json 글자꼴 — 화면은 글자꼴 이름 하나로 씀(크기 · 굵기가 함께 들어감). 크기는 짝수만. 없는 꼴이 필요하면 여기에 새 꼴을 만든다."),
  section("06", "간격 역할 — 이름 · 값 · 쓰는 곳", sp, "values.json 간격 — 화면은 역할 이름만 씀. 옛 숫자 이름은 여기 안 보임. " + (((VAL.간격 || {})._설명 || "").split("규칙: ")[1] || "")),
  section("07", "모서리 역할 — 이름 · 값 · 쓰는 곳", rd, "values.json 모서리 — 화면은 역할 이름만 씀. 옛 숫자 이름은 여기 안 보임."),
  section("08", "폭 — 화면 폭 · 본문 폭 이름", wd, "values.json 폭 — 반응형은 숫자로 끊지 않고 이 이름만(max-width = '-끝', min-width = '-시작'). 화면 폭 = 틀(폰 층 · 사이드), 본문 폭 = 보조창을 뺀 본문 넓이."),
  section("09", "선 위계 5단계 — 이름 · 굵기 · 색 · 쓰는 곳", ln, "values.json 선 — 화면은 ⟦값:선-테두리⟧ 이름 하나로 씀(풀리면 굵기 solid 색 · 한 변이면 border-top:⟦값:선-구분⟧). 고른 것 위에 마우스가 올라가도 선-선택이 이김. 보조창 안 모듈은 테두리 없이 선-구분만. 새 선 이름은 이 다섯뿐."),
  section("10", "조각 — 도움말 ? 한 모양 (타이틀 · 폼 줄 · 보조창 속성 줄이 같은 조각을 부름)", pc, "values.json 조각 — 값 이름 도움말-자리(style) · 도움말-아이콘(svg). 화면은 이름표 꼴로 부름."),
  section("11", "판 위 색 · 사진 그늘", onBody, "파란 판 · 사진 위에 얹는 글자 · 상자 색과 사진 위 그라데이션 그늘."),
  section("12", "그림자 (카드 · 서랍 · 모달)", sh, "값 표에 그림자 이름이 아직 없음 — 옛 그림 그대로(앱 화면은 그림자를 화면마다 직접 씀).", "", true),
  section("13", "지키는 규칙", ruleHtml, "옛 시트 글 그대로(규칙 글 — 앱 화면 그림 아님).", "", true),
];
// ── 부르는 이름 → 장 번호(가나다순): 원본 tools/parts/terms.json 한 곳(장 머리 '부르는 이름' 줄도 같은 파일). 누르면 그 장으로 — 바깥(부품 보기) 주소 #장번호
const TERMS = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "terms.json"), "utf8")), termRows = [];
for (const [id, names] of Object.entries(TERMS)) if (id[0] !== "_") for (const n of names) termRows.push([n, id]);
termRows.sort((a, b) => a[0].localeCompare(b[0], "ko") || a[1].localeCompare(b[1]));
const termByName = {}; for (const [n, id] of termRows) (termByName[n] = termByName[n] || []).push(id);
const termHtml = `<div style="display:flex;flex-wrap:wrap;gap:8px 10px;width:100%">${Object.entries(termByName).map(([n, ids]) => `<span style="display:inline-flex;align-items:center;gap:8px;min-width:230px;padding:6px 10px;border:1px solid ${LINE};border-radius:6px;background:${WELL};font-size:13px"><b style="color:${INK};font-weight:⟦값:굵기-600⟧">${esc(n)}</b><span style="color:${SUB}">→</span>${ids.map((id) => `<a href="../#${id}" target="_top" style="color:${ACC};font-weight:⟦값:굵기-600⟧;text-decoration:none">${id}</a>`).join(" · ")}</span>`).join("")}</div>`;
secs.push(section("14", "부르는 이름 → 장 번호 (" + Object.keys(termByName).length + "개 · 가나다순)", termHtml + tx("대표가 부품 · 값을 말로 부를 때 쓰는 이름. 누르면 그 장으로 이동. 이름 원본 = tools/parts/terms.json 한 곳(각 장 머리 '부르는 이름' 줄도 같은 파일)."), "tools/parts/terms.json — 새 이름은 이 파일에만 더함."));
const spec = specCard("C-P00", "15", "16", "값 파일 tools/parts/values/values.json", [
  ["색", "{ 이름: '#RRGGBB' }", "'파랑-7': '" + C("파랑-7") + "'", "색 기둥 " + main.length + "개 + 별칭 " + dotted.length + "(이름에 점 = 합친 기둥). 원본은 값 이름표"],
  ["강조", "{ 이름: '#RRGGBB' }", "'강조': '" + VAL.강조.강조 + "'", "학원 스킨 묶음 넷(강조 · 연한바탕 · 누름 · 위글자) — CSS 변수로 실행 중 바뀜"],
  ["글꼴", "{ 이름: '글꼴 목록' }", "'글꼴-기본'", "글꼴은 이름 하나 — " + esc(String((VAL.글꼴 || {})["글꼴-기본"] || "").split(",")[0])],
  ["글자꼴", "{ 이름: { 크기, 굵기, 쓰는 곳 } }", "'글자꼴-본문'", "크기 + 굵기 한 묶음 " + own(VAL.글자꼴).length + "개(풀리면 font-size · font-weight)"],
  ["층 · 시간", "{ 이름: 수 · 글자 }", "'층-팝오버': 100 · '시간-보통': '.2s'", "겹침 순서 5층 " + own(VAL.층).length + "개 · 움직임 시간 3개 + 곡선 " + own(VAL.시간).length + "개(대표 261216 — 이름만, 쓰는 곳은 다음 판)"],
  ["그림자", "{ 이름: box-shadow 글자 }", "'그림자-팝오버'", "그림자 " + own(VAL.그림자).length + "개(작게 · 팝오버 · 창, 대표 261216)"],
  ["간격", "{ 역할 이름: 수 }", spR[0] ? "'" + spR[0].k + "': " + spR[0].v : "—", "간격 역할 " + spR.length + "개(px)"],
  ["모서리", "{ 역할 이름: 수 }", rdR[0] ? "'" + rdR[0].k + "': " + rdR[0].v : "—", "모서리 역할 " + rdR.length + "개(px)"],
  ["폭", "{ 이름: 수 }", wdR[0] ? "'" + wdR[0].k + "': " + wdR[0].v : "—", "화면 폭 · 본문 폭 이름 " + wdR.length + "개(px, -끝 = 까지 · -시작 = 부터)"],
  ["판위 · 그늘", "{ 이름: 색 · 그라데이션 }", onR[0] ? "'" + onR[0].k + "'" : "—", "판 위 색 " + onR.length + "개 · 그늘 " + shR.length + "개"],
  ["별칭 · 버림", "{ 이름 → 이름 }", "'회색-1.2': '회색-1'", "합친 이름 · 버린 색 값이 가리키는 남은 기둥"],
  ["투명도묶음", "{ 꼴 → 꼴 }", "'#000000/0.08': '#000000/0.12'", "버린 투명도 꼴 → 가장 많이 쓴 꼴"],
], "값 원본은 values.json 하나 — 손으로 고침. 고친 뒤 node tools/rebuild.cjs. OPTPAL0(옵션 10색) · STONE(상태 4뜻)은 엔진 core/04-js · val-lib.js가 원본.");
const H = parseInt(process.argv[3]) || 3000;
require("fs").writeFileSync(process.argv[2], page({ title: "기본 값 (실제 값 파일)", head: "C-P00 · 기본 값 — 색 · 글자꼴 · 간격 · 모서리 (값 파일에서 그림)", sub: "값 원본 tools/parts/values/values.json 과 엔진 옵션 색(OPTPAL0) · 상태 뜻(STONE)을 생성기(gen-p00.cjs)가 읽어 그린 장입니다. 손으로 그린 옛 판은 부품 보기 '이전' 탭.", body: secs.join("\n") + "\n" + spec, h: H }));
console.log("ok");
