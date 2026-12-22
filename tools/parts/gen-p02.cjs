// node gen-p02.cjs <out> [높이] — C-P02 관 선택 장 (대표 261213 '실제 코드에서 그리기', 묶음 B)
// 앱 입구 관 선택(C-S02)이 실제 쓰는 원본을 **복사하지 않고 읽어** 그린다:
//   · 그리는 코드 = tools/app/gate-branch.js (입구 스크립트 안 이름 G · S · BRS · PH · phUrl · esc · gEl · profHtml · syncBrs · GP 에 예시 값을 줘 그대로 돌림)
//   · 마크업 부품 = tools/app/gate-parts.js GP.*(page · bhero · bcol · bhead · aca · bnote · ph · phbtn · top) · 모양 = build-app.cjs 입구 CSS
//   · 프로필 단추 · 메뉴 = 틀 원본 project/Full.dc.html 표지(prof-btn · prof-menu) — build-app.cjs PROF 와 같은 길로 잘라 씀(사본 없음)
//   · 관 메뉴 줄(외관 사진) = Full.dc.html 표지 br-row
// 새 tpl 없음(입구는 JS 문자열 부품) · 앱 바이트 그대로 · 앱에 없는 그림 없음. 옛 손그림 판 = prev-sets.json '12-13 실제 부품 전'.
require("./values/inject-hook.cjs");   /* 틀 원본 · 입구 글 안 값 이름표(⟦값:…⟧)를 읽을 때 값으로(p03-lib과 같은 길) */
const L = require("./gen-real-lib.cjs"), { C, esc, rd, card, well, state, tbl, code, scaled, whereCard, fnTable, gateCss, scope, shell, TXT } = L;
const BA = rd("tools/build-app.cjs"), FULL = rd("project/Full.dc.html");
const pick = (re, what) => { const m = BA.match(re); if (!m) throw new Error("build-app.cjs 에서 못 찾음: " + what); return m[0]; };
const GATE_PARTS = rd("tools/app/gate-parts.js").split("\n").filter((l) => !l.startsWith("//")).join("\n").replace(/\n$/, "");
const LOGO = rd("tools/app/gate-logo.svg").trim();
const eS = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SI = new Function(pick(/const SI=d=>.*\n/, "SI") + "return SI;")();
const GP = new Function("LOGO", "esc", "SI", GATE_PARTS + "\nreturn GP;")(LOGO, eS, SI);
const BR = rd("tools/app/gate-branch.js").split("\n").filter((l) => !l.startsWith("//")).join("\n");
// 입구 스크립트 안 함수(heroB · bList · phDlg …)는 build-app.cjs 원본에서 그대로 떠 와 같은 이름으로 돌림(사본 없음 · 7차-j 입구가 관 목록 쪽/찾기 · 사진 여러 장으로 바뀜)
const cutFn = (name) => { const i = BA.indexOf("function " + name + "("); if (i < 0) throw new Error("build-app.cjs 함수 못 찾음: " + name); const rest = BA.slice(i + 8), m = rest.search(/\n(?:function |\/\*|\/\/|const |let |window\.|document\.)/); return BA.slice(i, i + 8 + (m < 0 ? rest.length : m)); };
const BPN_SRC = (BA.match(/\nconst BPN=\d+;/) || ["\nconst BPN=5;"])[0];
const ENTRY_FNS = ["phTarget", "phBoss", "heroB", "lastOne", "brStat", "brStatTot", "bCalc", "bList", "phDlg"].map(cutFn).join("\n") + BPN_SRC;
const seenTxt = new Function("TODAY", pick(/function seenTxt\(v\)\{[^\n]*\}/, "seenTxt") + "return seenTxt;");
const PHOTOS = require("../photos.cjs");
// 프로필 단추 · 메뉴(틀 원본 표지를 잘라, build-app PROF 와 같은 손질: 눌림 이름 · 강사로 보기 덩이 뺌 · 관 글)
const cut = (a, b) => { const i = FULL.indexOf(a), j = FULL.indexOf(b); if (i < 0 || j < i) throw new Error("Full.dc.html 표지 못 찾음: " + a); return FULL.slice(i, j).replace(/^<!--[\s\S]*?-->/, "").replace(/\n/g, ""); };
const PV = { accent: C("파랑-7"), profImg: "none", profInit: "예", profName: "예시 사용자", profMail: "example@hada.test", profRole: "관리자", profRoleBg: C("파랑-2"), profRoleInk: C("파랑-7"), profBg: "transparent" };
const fill = (s, o) => s.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in o ? o[k] : (() => { throw new Error("프로필 틀 값 모름 {{" + k + "}}"); })()));
const profBtn = (open) => fill(cut("<!-- prof-btn", "<!-- /prof-btn -->").replace(/onClick="\{\{toggleProf\}\}"/, 'data-g="prof"'), Object.assign({}, PV, { profOpen: open ? "true" : "false", profBg: open ? C("회색-2") : "transparent" }));
const profMenu = () => fill(cut("<!-- prof-menu", "<!-- /prof-menu -->").replace(/onClick="\{\{closeProf\}\}"/, 'data-g="profx"').replace(/<sc-if value="\{\{roleTogOn\}\}"[\s\S]*?<\/sc-if>/, "").replace(/하다학원 · 본관<br>/, "하다학원 · 관을 고르기 전<br>"), Object.assign({}, PV, { profOpen: "true" }));
const BRS0 = [[0, "본관", "", C("파랑-2"), C("파랑-7")], [1, "2관", "", C("초록-2"), C("초록-6")], [2, "3관", "", C("주황-2"), C("주황-7")], [-1, "전체 관", "모든 관 합계", C("회색-2"), C("회색-8")]];
const run = (o) => { const gEl = { contains: () => true, focus() {} }, G = Object.assign({ name: "예시 사용자", user: "example@hada.test", lastBr: 0, seenBr: { 0: "2026-12-12", 1: "2026-12-01" } }, o.G), S = Object.assign({ ph: 0, prof: false }, o.S), BRS = o.BRS || BRS0, PH = o.PH || { 0: [PHOTOS.main, PHOTOS.second], 1: [PHOTOS.second] };
  const phBtn = () => GP.phbtn((BRS.find((x) => x[0] === S.ph) || [])[1] || "", !!PH[S.ph]);
  const phUrl = (k) => (typeof k === "string" ? k : PH[k] || ""), LS = { getItem: () => null }, WIN = { hadaRole: { role: () => "원장" } };
  new Function("G", "S", "BRS", "PH", "phUrl", "esc", "gEl", "profHtml", "syncBrs", "GP", "seenTxt", "phBtn", "SRV", "localStorage", "window", "TODAY", "document", ENTRY_FNS + "\n" + BR)(G, S, BRS, PH, phUrl, eS, gEl, () => GP.top(profBtn(S.prof) + (S.prof ? profMenu() : "")), () => {}, GP, seenTxt("2026-12-13"), phBtn, false, LS, WIN, "2026-12-13", { activeElement: null });
  return gEl.innerHTML; };
const css = gateCss(), W = 1920, H = 900;
const view = (html, sc) => scaled(html, W, H, sc || 0.5, "gv");
const secs = [];
secs.push(card("01", "화면 나눔 — 맞이 칸(왼쪽) · 관 줄 목록(오른쪽)", "gate-branch.js 가 GP.page(GP.bhero(…), GP.bcol(GP.bhead(…) + GP.aca(…)×n + GP.bnote(…))) + 프로필(GP.top)을 그림. 1920×900 화면을 절반으로 줄여 보임 — 로그인(C-P01)과 같은 반반 나눔.",
  well(state("관 3개 + 전체 관 · 외관 사진 있음", view(run({})), "마지막으로 쓴 관(G.lastBr)이 맨 위 · 강조 테두리"), { gap: 24 })));
secs.push(card("02", "상태 — 사진 없음 · 관 하나 · 프로필 메뉴 열림", "사진이 없으면 강조색 바탕 + 원 무늬(GP.bhero photo 꺼짐). 관이 하나여도 이 화면을 거침(전체 관 줄은 관이 둘 이상일 때만). 프로필 메뉴는 틀 원본(Full.dc.html prof-menu)을 잘라 씀.",
  well(state("외관 사진 없음", view(run({ PH: {} }), 0.38), "PH 비어 있음 · 사진 단추는 '사진 업로드'") + state("관이 하나", view(run({ BRS: BRS0.slice(0, 1), G: { seenBr: {} } }), 0.38), "전체 관 줄 없음") + state("프로필 메뉴 열림", view(run({ S: { prof: true } }), 0.38), "S.prof — 로그아웃은 메뉴 맨 아래"))));
secs.push(card("03", "관 줄 한 개 · 외관 사진 줄(앱 관 메뉴)", "GP.aca({ v, name, bg, ink, on, meta }) — 머리글자 칸(관 색) · 이름 · 설명 · ›. on = 마지막으로 쓴 관. 아래는 틀 원본 br-row(앱 안 학원 칸 관 메뉴의 '<관> 외관 사진' 줄) 그대로.",
  well(state("마지막으로 쓴 관(on)", `<div class="gv" style="width:440px;position:relative">${GP.aca({ v: 0, name: "본관", bg: C("파랑-2"), ink: C("파랑-7"), on: true, meta: "재원 · 강사 수 · 최근 접속 오늘" })}</div>`) + state("다른 관", `<div class="gv" style="width:440px;position:relative">${GP.aca({ v: 1, name: "2관", bg: C("초록-2"), ink: C("초록-6"), on: false, meta: "최근 접속 12월 1일" })}</div>`) + state("전체 관", `<div class="gv" style="width:440px;position:relative">${GP.aca({ v: -1, name: "전체 관", bg: C("회색-2"), ink: C("회색-8"), on: false, meta: "모든 관 합계" })}</div>`) +
    state("관 메뉴 줄(틀 원본 br-row)", `<div style="width:340px;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:10px;padding:6px">${(cut("<!-- br-row", "<!-- /br-row -->").replace(/\{\{(\w+)\}\}/g, (m, k) => ({ accent: C("파랑-7") }[k] || "")) || "").replace(/>관 정보</, ">본관 외관 사진<")}</div>`, "틀 원본 줄을 값 자리만 비워 그림 — 글은 입구가 '<관> 외관 사진'으로 바꿈"))));
// 끝 카드
const used = ["page", "heroBox", "hfoot", "bhero", "ph", "phbtn", "bcol", "bhead", "aca", "bnote", "top"];
const rows = fnTable(GATE_PARTS, "GP").filter((r) => used.includes(r[0].slice(3))).map((r) => [r[0], r[1], r[2] || "마크업 한 덩이를 돌려줌"]);
const vals = [["G.name", "글", "예시 사용자", "인사 '<이름>님, 어서 오세요'"], ["G.lastBr", "관 번호", "0", "마지막으로 쓴 관 — 맨 위 · on(강조 테두리)"], ["G.seenBr", "{ 관 번호: 'YYYY-MM-DD' }", "{ 0: '2026-12-12' }", "관 줄 설명 끝 '· 최근 접속 …'(seenTxt)"], ["BRS", "[번호, 이름, 설명, 바탕색, 글자색]×n", "[0, '본관', '', 파랑-2, 파랑-7]", "관 목록 — 전체 관은 번호 -1(관이 둘 이상일 때만)"], ["PH", "{ 관 번호: 사진 주소 }", "{ 0: data:image/webp… }", "외관 사진 — 없는 관은 강조색 바탕"], ["S.ph", "관 번호", "0", "지금 보이는 사진 관(올리기 단추가 이 관 몫)"], ["S.prof", "참/거짓", "false", "프로필 메뉴 열림"]];
secs.push(whereCard("04", "C-P02", "입구(build-app.cjs)가 로그인 뒤 · 관이 정해지기 전에 gate-branch.js 로 이 화면을 그림 — 관 줄 · 맞이 칸 모양은 GP.* 와 입구 CSS 한 곳."));
secs.push(card("05", "입력 값 규격", "앞 표 = 이 장이 쓰는 GP 함수(tools/app/gate-parts.js 앞 주석), 뒤 표 = gate-branch.js 가 읽는 입구 값.",
  `<div style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${TXT}">GP 함수 — 이름 · 인자 · 뜻</div>` + tbl(["이름", "받는 값(인자)", "뜻"], rows, [150, 260, 0]) +
  `<div style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${TXT};margin-top:6px">입구 값 — 이름 · 형 · 예 · 뜻</div>` + tbl(["이름", "형", "예", "뜻"], vals, [150, 230, 220, 0])));
const H2 = parseInt(process.argv[3]) || 4200;
require("fs").writeFileSync(process.argv[2], shell({ htmlTitle: "관 선택 부품 C-P02", title: "C-P02 · 관 선택 부품 (실제 입구 부품)",
  lead: `앱 입구 관 선택이 실제 쓰는 ${code("tools/app/gate-branch.js")} · ${code("tools/app/gate-parts.js")} · 입구 CSS · 틀 프로필 원본을 생성기(gen-p02.cjs)가 읽어 예시 값으로 그린 장입니다 — 짝 화면은 C-S02. 옛 손그림 판은 '이전' 탭.`,
  css: scope(css, ".gv"), body: secs.join("\n"), H: H2 }));
console.log("ok");
