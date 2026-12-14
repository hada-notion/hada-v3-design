// node gen-p00.cjs <out> [높이] — C-P00 기본 값 · 색 · 글자 · 간격
// 그림 = 실제 값 원본 tools/parts/values/values.json(색 · 강조 · 글자 · 굵기 · 간격 · 모서리) + 엔진 옵션 색 OPTPAL0 · 상태 뜻 STONE(val-lib)을 읽어 그림 — 값이 바뀌면 생성기를 다시 돌리면 따라옴.
// 값 표에 없는 것(그림자 · 화면 폭 기준 · 지키는 규칙)은 '앱에 아직 없음'으로 두고 옛 손그림 시트(project/Main.dc.html, 이전 탭 '12-13 실제 부품 전')의 글 그대로 읽어 옴.
const L = require("./gen-a-lib.cjs"), { VAL, C, esc, INK, SUB, LINE, WHITE, WELL, ACC, section, specCard, page, tbl, oldPiece } = L;
const E = L.engine(["val-lib"]), P = E.OPTPAL0(), ST = E.STONE();
const sw = (hex, name, sub) => `<div style="width:112px;display:flex;flex-direction:column;gap:5px"><div style="height:48px;border-radius:8px;border:1px solid ${LINE};background:${hex}"></div><div style="font-size:12px;font-weight:700;color:${INK}">${esc(name)}</div><div style="font-size:11px;color:${SUB}">${hex}${sub ? "<br>" + esc(sub) : ""}</div></div>`;
const main = Object.keys(VAL.색).filter((k) => !/\./.test(k)), dotted = Object.keys(VAL.색).filter((k) => /\./.test(k));
const fam = ["회색", "파랑", "빨강", "주황", "초록", "청록", "보라"];
const colors = fam.map((f) => `<div style="display:flex;gap:10px;flex-wrap:wrap;width:100%">${main.filter((k) => k.startsWith(f + "-")).map((k) => sw(VAL.색[k], k)).join("")}</div>`).join("");
/* 판 위 색(대표 261214): values.json 투명 _쓰는 곳에 적힌 이름만 — 파란 판(브랜드) 위에 얹어 보임. 글자 색은 글자로, 바탕은 상자로, 그라데이션(그늘)은 색 상자 위에 */
const onPan = Object.entries((VAL.투명 || {})["_쓰는 곳"] || {}).filter(([n]) => n in VAL.투명).map(([n, u]) => { const v = VAL.투명[n], g = /gradient/.test(v), t = /글자/.test(n);
  const pic = g ? `<div style="height:48px;border-radius:8px;overflow:hidden;position:relative;background:linear-gradient(135deg,${C("주황-7")},${C("초록-5")} 60%,${C("파랑-2")})"><div style="position:absolute;inset:0;background:${v}"></div></div>`
    : `<div style="height:48px;border-radius:8px;background:${C("파랑-7")};display:flex;align-items:center;justify-content:center">${t ? `<span style="font-size:14px;color:${v}">흐린 흰 글자</span>` : `<span style="width:32px;height:32px;border-radius:8px;background:${v}"></span>`}</div>`;
  return `<div style="width:220px;display:flex;flex-direction:column;gap:5px">${pic}<div style="font-size:12px;font-weight:700;color:${INK}">${esc(n)}</div><div style="font-size:11px;color:${SUB};word-break:break-all">${esc(g ? "linear-gradient(…)" : v)}</div><div style="font-size:11px;color:${SUB}">${esc(u)}</div></div>`; }).join("");
const acc = Object.entries(VAL.강조).filter(([k]) => k[0] !== "_").map(([k, v]) => sw(v, "강조 · " + k, "--강조" + (k === "강조" ? "" : "-" + k))).join("");
const stone = Object.entries(ST).map(([k, t]) => `<div style="width:150px;display:flex;flex-direction:column;gap:6px"><span style="display:inline-flex;align-items:center;gap:7px"><span style="width:8px;height:8px;border-radius:2px;background:${t[5]}"></span><span style="font-size:14px;color:${INK}">${k}</span></span><span style="font-size:11px;color:${SUB}">점 ${t[5]} · 글 ${t[3]}</span></div>`).join("");
const opts = P.map((p) => `<div style="width:112px;display:flex;flex-direction:column;gap:5px"><span style="display:inline-flex;align-items:center;box-sizing:border-box;height:24px;padding:0 8px;border-radius:4px;font-size:12px;font-weight:500;background:${p[2]};color:${p[3]};align-self:flex-start">${esc(p[4])}</span><span style="font-size:11px;color:${SUB}">${p[2]} / ${p[3]}</span></div>`).join("");
const type = Object.entries(VAL.글자꼴 || {}).filter(([k]) => k[0] !== "_").map(([k, v]) => `<div style="display:flex;align-items:baseline;gap:16px;width:100%"><span style="width:130px;flex:none;font-size:12px;font-weight:600;color:${INK}">${k.replace(/^글자꼴-/, "")}</span><span style="width:90px;flex:none;font-size:12px;color:${SUB}">${v.크기} · ${v.굵기}</span><span style="flex:1;font-size:${v.크기}px;font-weight:${v.굵기};color:${INK};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">수요일 오후 4시 중등 수학 수업</span><span style="width:200px;flex:none;font-size:12px;color:${SUB}">${v["쓰는 곳"] || ""}</span></div>`).join("");
const wt = Object.entries(VAL.굵기).filter(([k]) => k[0] !== "_").map(([k, v]) => `<div style="width:120px;font-size:15px;font-weight:${v};color:${INK}">가나다 Abc<div style="font-size:11px;font-weight:400;color:${SUB}">${k}</div></div>`).join("");
/* 06 간격 · 모서리: 역할 이름만 보임(대표 261214) — 이름 = 간격-붙임 … / 모서리-작은 …, 쓰는 곳 = values.json 각 칸 _쓰는 곳. 옛 숫자 이름(간격-8 · 모서리-6 …)은 옮기는 동안만 남아 여기엔 안 그림 */
const roles = (k) => Object.keys((VAL[k] || {})["_쓰는 곳"] || {}).filter((n) => n in VAL[k]).map((n) => [n, VAL[k][n], VAL[k]["_쓰는 곳"][n]]);
const sp = roles("간격").map(([k, v, u]) => `<div style="display:flex;align-items:center;gap:16px;width:100%;font-size:12px"><span style="width:110px;flex:none;font-weight:600;color:${INK}">${k}</span><span style="width:50px;flex:none;color:${SUB}">${v}px</span><span style="width:120px;flex:none;display:flex;align-items:center"><span style="height:12px;border-radius:2px;background:${ACC};width:${v * 4}px"></span></span><span style="flex:1;color:${SUB}">${u}</span></div>`).join("");
const rd = roles("모서리").map(([k, v, u]) => `<div style="display:flex;align-items:center;gap:16px;width:100%;font-size:12px"><span style="width:110px;flex:none;font-weight:600;color:${INK}">${k}</span><span style="width:50px;flex:none;color:${SUB}">${v}px</span><span style="width:120px;flex:none"><span style="display:block;width:72px;height:44px;border:2px solid ${C("회색-3")};border-radius:${v}px;background:${WELL}"></span></span><span style="flex:1;color:${SUB}">${u}</span></div>`).join("");
const sh = oldPiece("Main.dc.html", '<div style="display:flex;gap:16px;margin-top:8px">', "</div>\n</div>\n<div").replace(/^/, '<div style="display:flex;gap:16px;margin-top:8px">') + "</div>";
const wid = oldPiece("Main.dc.html", '<h2 style="margin:0;font-size:20px;font-weight:700">7. 화면 폭 기준</h2>', "</section>").replace(/<sc-for[\s\S]*?<\/sc-for>/, "");
const WD = [["모바일", "~ 767", "사이드 메뉴는 아래 탭 · 펼침 메뉴, 보조창은 전체 화면 시트"], ["태블릿", "768 ~ 1199", "사이드 접힘(아이콘), 보조창은 본문 위에 덮음"], ["PC", "1200 ~", "사이드 펼침, 보조창은 오른쪽 서랍(본문 폭 유지)"]];
const rules = oldPiece("Main.dc.html", '<ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.9;color:#2E2D29">', "</ul>");
const ruleHtml = `<ul style="margin:0;padding-left:20px;font-size:13px;line-height:1.9;color:${C("회색-8")};max-width:760px">${rules}</ul>`;
const tx = (t) => `<div style="font-size:13px;line-height:1.7;color:${C("회색-8")};width:100%">${t}</div>`;
const secs = [
  section("01", "색 기둥 — 이름 · 값", colors + (onPan ? `<div style="width:100%;font-size:12px;font-weight:600;color:${SUB};margin-top:8px">판 위 색 — 파란 판 · 사진 위에 얹는 반투명 (values.json 투명)</div><div style="display:flex;gap:10px;flex-wrap:wrap;width:100%">${onPan}</div>` : "") + tx(`이름(회색-9 · 파랑-7 …)만 쓰고 hex는 이 값 표에서만. 별칭 ${dotted.length}개(예 ${dotted.slice(0, 3).join(" · ")})는 합쳐진 기둥을 가리킴.`), "모든 화면 — 원본은 값 이름표로 쓰고 조립 때 한 곳(inject-hook)에서 값으로 바꿈."),
  section("02", "학원 스킨 묶음 — 강조 · 연한 바탕 · 누름 · 그 위 글자", acc, "CSS 변수 --강조 · --강조-연한바탕 · --강조-누름 · --강조-위글자(틀 머리 ▼값:강조). 학원 설정이 실행 때 덮음."),
  section("03", "상태 뜻 4색 — 진행 · 대기 · 문제 · 끝 (엔진 STONE)", stone, "valMake('dot', 글, 뜻)의 점 · 글 색 — 서버 고정 OPTPAL0, 학원이 옵션 색을 바꿔도 안 따라감."),
  section("04", "선택 옵션 색 10 (엔진 OPTPAL0)", opts, "옵션 칩 — 학년 · 영역 · 클래스 · 상태 공통 10색. 바탕 / 글자."),
  section("05", "글자꼴 — 크기 + 굵기 한 묶음 (글꼴 " + String((VAL.글꼴 || {})["글꼴-기본"] || "").split(",")[0] + ")", type, "values.json 글자꼴 — 화면은 글자꼴 이름 하나로 씀(크기 · 굵기가 함께 들어감). 크기는 짝수만. 없는 꼴이 필요하면 여기에 새 꼴을 만든다."),
  section("06", "간격 · 모서리 — 역할 이름", `<div style="display:flex;flex-direction:column;gap:10px;width:100%"><div style="font-size:12px;font-weight:600;color:${SUB}">간격</div>${sp}<div style="font-size:12px;font-weight:600;color:${SUB};margin-top:12px">모서리</div>${rd}</div>`, "values.json 간격 · 모서리 — 역할 이름만 쓴다(대표 261214). 화면은 이름표(값:간격-묶음)로 씀. 숫자 이름(간격-8 · 모서리-6 …)은 옮기는 동안만 남고 여기엔 안 그림."),
  section("07", "그림자 (카드 · 서랍 · 모달)", sh, "값 표에 그림자 이름이 아직 없음 — 옛 그림 그대로(앱 화면은 그림자를 화면마다 직접 씀).", "", true),
  section("08", "화면 폭 기준", WD.map((w) => `<div style="width:340px;display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between;font-size:13px"><b>${w[0]}</b><span style="color:${SUB}">${w[1]}</span></div><div style="font-size:12px;color:${SUB}">${w[2]}</div></div>`).join(""), "옛 시트 7번 글 그대로 — 폭 기준 값 표가 아직 없음(앱은 모바일 층 · 틀 규칙이 각자 가짐).", "", true),
  section("09", "지키는 규칙", ruleHtml, "옛 시트 글 그대로(규칙 글 — 앱 화면 그림 아님).", "", true),
];
const R = (k) => Object.keys(VAL[k]).filter((x) => x[0] !== "_").length;
const spec = specCard("C-P00", "10", "11", "값 파일 tools/parts/values/values.json", [
  ["색", "{ 이름: '#RRGGBB' }", "'파랑-7': '" + C("파랑-7") + "'", "색 기둥 " + main.length + "개 + 별칭 " + dotted.length + "(이름에 점 = 합친 기둥). 원본은 값 이름표"],
  ["강조", "{ 이름: '#RRGGBB' }", "'강조': '" + VAL.강조.강조 + "'", "학원 스킨 묶음 넷(강조 · 연한바탕 · 누름 · 위글자) — CSS 변수로 실행 중 바뀜"],
  ["글자", "{ 이름: 수 }", "'글자-14': 14", "글자 크기 px " + R("글자") + "개"],
  ["굵기", "{ 이름: 수 }", "'굵기-700': 700", "글자 굵기 " + R("굵기") + "개"],
  ["간격", "{ 이름: 수 }", "'간격-기본': 8", "안 여백 · 사이 간격 px — 역할 이름 " + roles("간격").length + "개(옮기는 동안 숫자 이름 " + (R("간격") - roles("간격").length) + "개 함께)"],
  ["모서리", "{ 이름: 수 }", "'모서리-기본': 8", "둥글기 px — 역할 이름 " + roles("모서리").length + "개(옮기는 동안 숫자 이름 " + (R("모서리") - roles("모서리").length) + "개 함께)"],
  ["별칭 · 버림", "{ 이름 → 이름 }", "'회색-1.2': '회색-1'", "합친 이름 · 버린 색 값이 가리키는 남은 기둥"],
  ["투명도묶음", "{ 꼴 → 꼴 }", "'#000000/0.08': '#000000/0.12'", "버린 투명도 꼴 → 가장 많이 쓴 꼴"],
], "값 원본은 values.json 하나 — 손으로 고침. 고친 뒤 node tools/rebuild.cjs. OPTPAL0(옵션 10색) · STONE(상태 4뜻)은 엔진 core/04-js · val-lib.js가 원본.");
const H = parseInt(process.argv[3]) || 3000;
require("fs").writeFileSync(process.argv[2], page({ title: "기본 값 (실제 값 파일)", head: "C-P00 · 기본 값 — 색 · 글자 · 간격 (값 파일에서 그림)", sub: "값 원본 tools/parts/values/values.json 과 엔진 옵션 색(OPTPAL0) · 상태 뜻(STONE)을 생성기(gen-p00.cjs)가 읽어 그린 장입니다. 손으로 그린 옛 판은 부품 보기 '이전' 탭.", body: secs.join("\n") + "\n" + spec, h: H }));
console.log("ok");
