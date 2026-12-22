// node gen-p13.cjs <out> [높이] — C-P13 상태 부품 (261213 "부품 장을 실제 코드에서 그리기" 묶음 F)
// 앱이 실제로 그리는 상태만 실제 원본에서 그림(복사 없이 읽음):
//  ① 빈 화면 = tpl/card-end.html의 emptyOn 구역(엔진 E3, 표·카드·체크·차트 공통 빈 상태)
//  ② 읽는 중 · 못 읽음 · 준비 중 상태 카드 = read-tpl.html의 rdStOn 구역 + 문구·아이콘은 tools/parts/read-methods.js의 status 호출에서 읽음
//  ③ 불러오는 중(앱 입구) = tools/app/gate-parts.js GP.loading(+ 입구 CSS .g-load · tools/build-app.cjs)
//  ④ 연결 끊김 띠 = 새 tpl tools/parts/tpl/offline-band.html(틀 Full.dc.html offline 구역을 뜸, tpl-sync PENDING)
// 앱에 없는 상태(표 줄·카드 불러오기 막대 · 오류 칸·입력 줄 · 권한 없음 셋 · 토스트 · 문구 규칙 · 작은 칸 · 표 안 한 줄)는 옛 그림을 fixtures-pf/p13-old-sections.json에서 그대로 가져와 '앱에 아직 없음'으로 표시.
const fs = require("fs"), path = require("path"), L = require("./parts-f-lib.cjs"), { C, esc, tpl, card, tbl, endCards, valRows, page, VAL } = L;
const ACC = VAL.강조.강조, OLD = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures-pf/p13-old-sections.json"), "utf8"));
const CE = tpl("card-end"), EMPTY = CE.slice(CE.indexOf('<sc-if value="{{emptyOn}}"')), RD = tpl("./read-tpl"), a = RD.indexOf('<sc-if value="{{rdStOn}}"'), STATE = RD.slice(a, RD.indexOf("</sc-if>", a) + 8), OFF = tpl("offline-band");
// 읽기 화면 상태 문구 · 아이콘(read-methods.js 원문에서)
const RM = fs.readFileSync(path.join(__dirname, "read-methods.js"), "utf8"), I = eval("(" + RM.match(/const I = (\{[^}]*\})/)[1] + ")");
const what = "매뉴얼", name = "예시 문서", ST = [["soon", name + " " + what + "는 준비 중입니다", "원본 파일이 생기면 이 자리에 그대로 나옵니다."], ["load", name + " " + what + "을 읽는 중", "잠시만 기다려 주세요."], ["err", name + " " + what + "을 읽지 못했습니다", "연결을 확인하고 새로 고침해 주세요. 원본: 예시/문서.md"]];
for (const [k, t, s] of ST) if (!RM.includes(s.split(" 원본")[0].slice(0, 12))) throw new Error("read-methods 문구와 어긋남: " + s);
// 게이트 불러오는 중
const GATE = fs.readFileSync(path.join(__dirname, "../app/gate-parts.js"), "utf8"), GP = new Function("LOGO", "esc", "SI", GATE + ";return GP;")(fs.readFileSync(path.join(__dirname, "../app/gate-logo.svg"), "utf8").trim(), (s) => s, "");
const BA = fs.readFileSync(path.join(__dirname, "../build-app.cjs"), "utf8"), GCSS = [".g-load{", ".g-load-t{", ".g-blogo{"].map((p) => BA.split("\n").find((l) => l.startsWith(p))).join("\n").replace("min-height:100vh", "min-height:200px");
// 빈 화면 값(엔진 emptyOn 구역이 받는 이름) — 문구는 옛 장의 예시 글, 아이콘 = Feather users
const em0 = { emptyOn: true, emIc: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75", emTitle: "아직 수강등록한 학생이 없습니다", emSub: "첫 학생을 추가해 시작하세요.", emBtnOn: true, emBtn: "학생 추가", emBd: "1px solid " + ACC, emBg: ACC, emInk: C("회색-1"), emGo: [] };
const em1 = Object.assign({}, em0, { emBtnOn: false, emTitle: "표시할 항목이 없습니다", emSub: "조건을 바꿔 보세요." });
const em2 = Object.assign({}, em0, { emGo: [{ t: "설정으로 가기", d: "M5 12l5 5L20 7" .replace(/.*/, "M5 12h14M13 6l6 6-6 6") }] });
const put = (t, p) => t.replace(/\{\{(\/?)(?!accent)([A-Za-z_][\w]*)/g, (m, s, n) => "{{" + p + "_" + n).replace(/\{\{(\w+)_(\w+)\.(\w+)/g, "{{$1_$2.$3");
const sc = (t, p, names) => { let o = t; for (const n of names) o = o.replace(new RegExp("\\{\\{" + n + "\\b", "g"), "{{" + p + "_" + n); return o; };
const vals = { accent: ACC };
const EMN = ["emptyOn", "emIc", "emTitle", "emSub", "emBtnOn", "emAct", "emBd", "emBg", "emInk", "emBtn", "emGo"];
[["e0", em0], ["e1", em1], ["e2", em2]].forEach(([p, d]) => { for (const k of Object.keys(d)) vals[p + "_" + k] = d[k]; });
const STN = ["rdStOn", "rdStIcon", "rdStTitle", "rdStSub"];
ST.forEach(([k, t, s], i) => { const p = "s" + i; Object.assign(vals, { [p + "_rdStOn"]: true, [p + "_rdStIcon"]: I[k], [p + "_rdStTitle"]: t, [p + "_rdStSub"]: s }); });
vals.o_offline = true;
const row = (arr) => `<div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start">${arr.join("")}</div>`;
const box = (inner, w, cap) => `<div style="display:flex;flex-direction:column;gap:8px;width:${w}px"><div style="border:1px dashed ${C("회색-3")};border-radius:⟦값:모서리-큰⟧px;background:${C("회색-2")};min-height:60px;display:flex;flex-direction:column;justify-content:center;overflow:hidden">${inner}</div><span style="font-size:12px;color:${C("회색-6")}">${esc(cap)}</span></div>`;
const c01 = card("01", "빈 화면 — 데이터 없음 · 안내만 · 바로 가기", row([["e0", "단추 하나(바로 할 수 있는 일)"], ["e1", "안내만 — 단추 없음"], ["e2", "단추 + 바로 가기 링크"]].map(([p, cap]) => box(`<div style="min-height:300px;display:flex;flex-direction:column">${sc(EMPTY.replace(/padding-bottom:96px/, "padding-bottom:0"), p, EMN)}</div>`, 460, cap))), { sub: "표 · 카드 · 체크 · 차트가 같이 쓰는 빈 상태 상자(엔진 emptyOn · E3). 무엇이 없는지 한 줄 + 바로 할 수 있는 일 단추 하나. 줄 단추(emAct)와 바로 가기(emGo)는 메뉴 명세가 넣음." });
const c02 = card("02", "상태 카드 — 준비 중 · 읽는 중 · 읽지 못함(읽기 화면)", row(ST.map(([k], i) => box(sc(STATE, "s" + i, STN), 460, ["준비 중(원본 파일이 아직 없음)", "읽는 중", "읽지 못함 — 연결 확인 · 원본 경로"][i]))), { sub: "설정 › 매뉴얼 같은 읽기 화면의 본문 자리(read-tpl rdStOn). 문구 · 아이콘은 read-methods.js status 호출 그대로(예시 문서 이름만 바꿈). 셋 다 중립 회색 — 오류도 빨강이 아님(옛 장은 빨강 · 아래 '이전' 탭)." });
const c03 = card("03", "불러오는 중 — 앱 입구(로고 + 상태 글)", row([box(`<style>${GCSS}</style>${GP.loading("서버에서 학원 정보를 불러오는 중입니다", true)}`, 460, "첫 껍데기(로고 크게)"), box(`<style>${GCSS}</style>${GP.loading("관 정보를 확인하는 중입니다", false)}`, 460, "좁은 폭에서만 보이는 작은 로고 — 넓은 폭에서는 소개 그림이 대신 보여 로고가 가려짐")]), { sub: "로그인 · 관 선택 사이에 서버 응답을 기다릴 때. 부품 함수 GP.loading(글, 큰 로고?)(tools/app/gate-parts.js)를 불러 그림." });
const c04 = card("04", "연결 끊김 띠 — 화면 맨 위", `<div style="display:flex;flex-direction:column;width:720px;border:1px solid ${C("회색-3")};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:${C("회색-1")}">${OFF.replace(/\{\{offline\}\}/g, "{{o_offline}}")}<div style="padding:14px 20px;font-size:13px;color:${C("회색-6")}">(틀 본문)</div></div>`, { sub: "서버와 연결이 끊긴 동안 틀 제목 줄 위에 붙는 주황 띠. 다시 연결되면 저장 못 한 것을 보냄. 원본은 틀(Full.dc.html)에 박혀 있어 새 tpl offline-band.html로 뜸." });
const oldCard = (i, tag) => OLD[i];
const GRID = `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;align-items:start">`;
const c05 = card("05", "앱에 아직 없음 — 불러오는 중 막대 · 오류 줄 · 권한", `${GRID}${[3, 4, 5, 7, 8, 9, 10, 11].map((i) => OLD[i]).join("")}</div>`, { tag: "앱에 아직 없음 8칸", sub: "표 줄 · 카드 · 글자 줄 불러오기 막대, 오류 칸 알림 · 입력 줄, 권한 없음 셋은 앱 코드에 그리는 곳이 없습니다 — 옛 그림 그대로(추측으로 새로 그리지 않음)." });
const c06 = card("06", "C-P37이 기준 · 다른 장 몫 — 빈 줄 · 작은 칸 · 토스트 · 문구 규칙", `${GRID}${[1, 2, 13, 14].map((i) => OLD[i]).join("")}</div>`, { tag: "옛 그림 4칸", sub: "표 안 한 줄 · 작은 칸 빈 안내는 앱에 있으나 C-P37(앱에서 그대로 뜬 모양)이 기준, 토스트는 C-P0B 몫, 문구 규칙은 약속 글 — 옛 그림 그대로." });
const MEAN = { emptyOn: "빈 상자 보임(참/거짓)", emIc: "아이콘 path(Feather 24칸 선)", emTitle: "굵은 한 줄 — 무엇이 없는지", emSub: "보조 글", emBtnOn: "단추 보임", emAct: "단추를 누르면 부르는 일(함수)", emBd: "단추 테두리(색)", emBg: "단추 바탕(색)", emInk: "단추 글자(색)", emBtn: "단추 글", emGo: "바로 가기 링크 [{t, d(아이콘 path), pick}]", rdStOn: "상태 카드 보임", rdStIcon: "아이콘 path — 읽는 중 'M21 12a9 9 0 1 1-6.2-8.6' · 읽지 못함 · 준비 중(read-methods.js I 표)", rdStTitle: "제목 16/700", rdStSub: "보조 글 13", offline: "연결 끊김 띠 보임(엔진 offline 상태)" };
const rows = valRows(EMPTY, Object.assign({}, em0, { emAct: () => {} }), MEAN).concat(valRows(STATE, { rdStOn: true, rdStIcon: I.soon, rdStTitle: "…", rdStSub: "…" }, MEAN), valRows(OFF, { offline: true }, MEAN));
rows.push(["GP.loading(글, 큰 로고?)", "함수", 'GP.loading("서버에서…", true)', "앱 입구 불러오는 중(tools/app/gate-parts.js) — 글 · 첫 껍데기면 true"]);
const USE = { id: "C-P13", no: ["07", "08"], sources: ["tools/parts/tpl/card-end.html emptyOn 구역 · tools/parts/read-tpl.html rdStOn 구역 · tools/parts/read-methods.js(문구 · 아이콘)", "tools/app/gate-parts.js GP.loading · tools/parts/tpl/offline-band.html(새 tpl ← 틀 Full.dc.html offline 구역, tpl-sync PENDING)"], notAvail: ["표 줄 · 카드 · 글자 줄 불러오기 막대", "오류 칸 알림 · 입력 줄", "권한 없음(화면 · 읽기 전용 띠 · 쓸 수 없는 단추)", "(C-P37 · C-P0B 몫) 표 안 한 줄 · 작은 칸 · 토스트 · 문구 규칙"], vals: rows, valsNote: "엔진이 받는 값(메뉴 명세가 넣음). 한 장 안에서 여러 개를 그리려고 이름 앞에 접두(e0_ · s0_ …)를 붙여 그렸을 뿐 이름은 같음." };
const H = parseInt(process.argv[3]) || 3600;
fs.writeFileSync(process.argv[2], page({ title: "상태 부품 (실제 부품)", head: "C-P13 · 상태 부품 (실제 부품)", lead: "빈 화면 · 상태 카드 · 불러오는 중 · 연결 끊김 띠는 앱 부품 원본(card-end · read-tpl · gate-parts · offline-band)을 생성기(gen-p13.cjs)가 읽어 그린 장입니다. 앱에 없는 상태는 옛 그림 그대로 '앱에 아직 없음'으로 표시 — 손으로 그린 옛 판은 부품 보기 '이전' 탭.", body: [c01, c02, c03, c04, c05, c06].concat(endCards(USE)).join("\n"), vals, H, css: "@keyframes skp{0%{opacity:1}50%{opacity:0.45}100%{opacity:1}}" }));
console.log("ok");
