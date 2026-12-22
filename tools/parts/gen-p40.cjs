// node gen-p40.cjs <out> — C-P40 옵션 칩 · 옵션 색 창 · 옵션 목록 창 · 메타 줄 (261211 부품 정리)
// 설계 = 과제 261208-v3공통틀표\결과\부품-C-P40-설계-261211.md. 값 원본 = 코드: 팔레트는 project/Screens.dc.html의 OPTPAL(), 차트 짝 색은 chPAL() → dotPal()(lib-bridge로 불러 값을 얻음)(시트가 코드를 따름).
const L = require("./parts-lib2.cjs");
const { INK, G, BD, LBD, LN, BG, SEL, PH, A, ic, card, ul, st, note, well, tbl, page } = L;
const path = require("path");
const src = L.fs.readFileSync(path.join(__dirname, "../../tools/menus/parts/core/04-js.txt"), "utf8");   // 팔레트 원본 = 앱 엔진 OPTPAL0(서버 고정 10색 · 청록 뺌, 칸 6개 = 키 · 이름 · 바탕 · 글자 · 짧은 이름 · 점)
const grab = (name) => { const m = new RegExp(name + "\\(\\) \\{ return (\\[\\[[\\s\\S]*?\\]\\]); \\}").exec(src); if (!m) throw new Error(name + " 못 찾음"); return eval(m[1]); };
const PAL = grab("OPTPAL0"), CH = require("./lib-bridge.cjs").chPAL();   // PAL 칸 = [키, 이름, 바탕, 글자, 짧은 이름] · CH 칸 = [이름, 막대 색]
const DOT = Object.fromEntries(PAL.filter((p) => p[5]).map((p) => [p[0], p[5]]));   // 점 색 = 팔레트 한 줄의 여섯째 칸(앱 OPTPAL0 — 10색 모두)
const shadow = "0 8px 28px rgba(31,30,27,.16),0 0 0 1px #E3E1DC";

// 옵션 칩 M(24) · S(20) — 표 칸 · 보조창 값 · 목록 창 줄 = M, 카드 · 목록 · 피드 · 이름 옆 종류 · 범례 = S
const LB = require("./lib-bridge.cjs");   // 칩 모양 = 엔진 부품 소스 opt-lib.js 의 optChipCss (시트가 코드를 따름)
const chip = (t, p, size = "M") => { const [bg, ink] = p ? [p[2], p[3]] : ["⟦값:회색-2|글자⟧", "⟦값:회색-7|글자⟧"]; return `<span style="${LB.optChipCss(size)}background:${bg};color:${ink}">${t}</span>`; };
const P = (k) => PAL.find((x) => x[0] === k);
const mono = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px;color:${G}">${t}</span>`;

// 01 팔레트
const swatch = (p) => `<div style="display:flex;align-items:center;gap:10px;height:32px"><span style="width:18px;height:18px;border-radius:5px;background:${p[2]};box-shadow:inset 0 0 0 1px rgba(31,30,27,.1);flex:none"></span><span style="width:64px;font-size:13px;color:${INK}">${p[4]}</span>${chip(p[4], p)}<span style="flex:1"></span>${mono(p[2] + " / " + p[3])}${DOT[p[0]] ? `<span style="display:inline-flex;align-items:center;gap:4px">${`<span style="width:8px;height:8px;border-radius:⟦값:모서리-2⟧px;background:${DOT[p[0]]}"></span>`}${mono(DOT[p[0]])}</span>` : ""}</div>`;
const c01 = card("01", "옵션 색 팔레트 — 이름 하나에 색 한 벌", "표 칸 · 보조창 값 · 목록 창 · 필터 · 기록 피드 · 캘린더 범례 · 체크 상태. 값 원본은 코드 `OPTPAL()`(이 시트가 읽어 옴).",
  "칸 = [키, 이름, 바탕, 글자, 짧은 이름]. 명세는 hex 대신 짧은 이름('주황')으로 적고 `optClr(이름)`이 쌍을 줌. 칩이 색을 얻는 순서: ① 상태 칸 = 상태 장부의 뜻 색 ② 옵션 칸 = 옵션 원본 색(hada-v3-opt) ③ 그 칸이 가진 원본 색(시즌 줄 색처럼) ④ 기본(회색). 점(체크 상태 · 범례)은 이름별 넷째 값 — 지금은 초록 · 주황 · 빨강만 값이 있고 나머지는 코드 단계에서 정함. 청록은 11번째(끝에 추가, 차트 저장 번호 0~9 순서는 그대로).",
  well(`<div style="display:flex;flex-direction:column;gap:2px;width:520px">${PAL.map(swatch).join("")}</div>`));

// 02 칩 모양 · 크기
const sizeRow = (name, c, spec) => `<div style="display:flex;align-items:center;gap:14px;min-height:36px"><span style="width:96px;font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">${name}</span><span style="width:150px">${c}</span><span style="font-size:12px;color:${G};line-height:1.6">${spec}</span></div>`;
const c02 = card("02", "옵션 칩 — 모양 하나 · 크기 두 단계", "옵션 값 열(sel)에만 쓰는 색 배지. 학생 · 직원 · 클래스 · 학교 같은 메인 정보는 칩이 아님(칩 열 분류).",
  "M(기본): 높이 24 · 좌우 8 · 둥글기 6 · 글 12/600 — 표 칸 · 보조창 값 · 목록 창 줄 · 필터. S: 높이 20 · 좌우 6 · 둥글기 5 · 글 11/600 — 카드 속성 · 목록 · 기록 피드 · 이름 옆 종류 · 범례. 글자색은 팔레트 글자, 바탕은 팔레트 바탕, 테두리 없음. 높이는 줄 높이를 포함해 고정, 긴 글은 말줄임(max-width 100%). 값이 비어 있으면 칩이 아니라 회색 글자 `—`.",
  well(`<div style="display:flex;flex-direction:column;gap:4px;width:100%">${sizeRow("M · 24", chip("재원", P("green")) + " " + chip("대기", P("orange")), "표 칸 · 보조창 값 · 목록 창 줄 · 필터")}${sizeRow("S · 20", chip("재원", P("green"), "S") + " " + chip("대기", P("orange"), "S"), "카드 · 목록 · 피드 · 이름 옆 종류 · 범례")}${sizeRow("읽기 전용", chip("퇴원", P("gray")), "색 그대로, 눌러도 아무 일 없음")}${sizeRow("값 없음", `<span style="font-size:13px;color:${PH}">—</span>`, "칩이 아님")}${sizeRow("긴 글", `<span style="display:inline-block;width:110px">${chip("매우 긴 옵션 이름이 들어오면 말줄임", P("blue"))}</span>`, "max-width 100% + 말줄임")}</div>`) +
  ul(["예외(칩 단계 밖): 체크 합계 알약 높이 28 · 둥글기 14 · 13px(필터 단추) · 차트 범례 단추 높이 22 · 캘린더 일정 블록(시간 길이) · 월간 한 줄 일정(17~24).", "'단추 알약'(보기 선택 · 강사 칩 줄의 고르는 단추)은 칩이 아니라 FormParts 단추."]));

// 03 옵션 색 창
const colRow = (p, on) => `<div style="height:32px;display:flex;align-items:center;gap:10px;padding:0 8px;border-radius:6px;${on ? `background:${BG};` : ""}font-size:13px;color:${INK}"><span style="width:18px;height:18px;border-radius:5px;background:${p[2]};box-shadow:inset 0 0 0 1px rgba(31,30,27,.1);flex:none"></span><span style="flex:1">${p[1]}</span>${on ? ic("check", 14, A) : ""}</div>`;
const colWin = (inner, w = 200) => `<div role="menu" style="width:${w}px;box-sizing:border-box;padding:6px;border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;box-shadow:${shadow}">${inner}</div>`;
const colHd = (t) => `<div style="padding:4px 8px 6px;font-size:12px;font-weight:⟦값:굵기-700⟧;color:${INK}">${t}</div>`;
const colNote = (t) => `<div style="padding:2px 8px 8px;font-size:12px;line-height:1.5;color:${G}">${t}</div>`;
const c03 = card("03", "옵션 색 창 — 열 값 ⋯ 에서 열림", "표 입력창의 옵션 칩 ⋯ · 보조창 값 칩 ⋯. 바깥 누름 · Esc = 고르지 않고 닫힘.",
  "폭 200 · 줄 높이 32 · 색 칸 18 · 둥글기 12 · 안 여백 6 · 그림자 = 팝오버 껍데기(P1). z는 기본틀 층 5(떠 있는 메뉴) 한 값을 따름. 세 상태: ① 고를 수 있음 — 맨 위 실제 칩 미리보기 + 현재 색에 ✓ ② 데이터가 색을 정함 — 줄 대신 안내 한 줄('이 값의 색은 기준정보에서 정합니다'), ⋯ 색 고르기를 숨김 ③ 칸 명세로 고정 — 안내만.",
  well(st("고를 수 있음", colWin(colHd("색") + `<div style="padding:0 8px 6px">${chip("재원", P("green"))}</div>` + PAL.slice(0, 6).map((p, i) => colRow(p, p[0] === "green")).join(""))) + st("데이터가 정함", colWin(colHd("색") + colNote("이 값의 색은 [기준정보]에서 정합니다."))) + st("명세로 고정", colWin(colHd("색") + colNote("이 열의 색은 정해져 있어 바꿀 수 없습니다.")))));

// 04 옵션 목록 창
const lrow = (p, t, on, act) => `<div style="height:32px;display:flex;align-items:center;gap:8px;padding:0 8px;border-radius:6px;${act ? `background:${BG};` : ""}"><span style="flex:1;min-width:0">${p ? chip(t, p) : `<span style="font-size:13px;color:${INK}">${t}</span>`}</span>${on ? ic("check", 14, A) : ""}</div>`;
const lwin = (inner, w) => `<div role="listbox" style="width:${w}px;box-sizing:border-box;padding:6px;border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;box-shadow:${shadow}">${inner}</div>`;
const c04 = card("04", "옵션 목록 창 — 한 벌", "표 칸 입력(`data-cedd` 320 · 줄 34) · 보조창 드롭다운(`data-ddpop` 280 · 줄 32) · 기록 `data-rdd` 240을 하나로.",
  "폭 = 기준 칸 폭에 맞추되 최소 240 · 최대 320. 줄 높이 32 · 줄 안 = 옵션 칩 M 하나(왼쪽 정렬) + 현재 값 ✓. 맨 아래 '초기화'(필수 칸 제외). 긴 목록은 안에서만 스크롤(최대 8줄). 칩을 못 그리는 목록(학교 · 학년 같은 글 목록)은 글 줄. ↑↓ 고르기 · Enter 확정 · Esc 닫기(표 키 규칙). 보조창 '직접 입력' 줄과 학생 고르기(C-P32)는 다른 부품.",
  well(st("칩 목록(240)", lwin(lrow(P("green"), "재원", true) + lrow(P("orange"), "대기", false, true) + lrow(P("gray"), "퇴원", false) + `<div style="height:1px;background:${LN};margin:4px 0"></div>` + `<div style="height:32px;display:flex;align-items:center;padding:0 8px;font-size:13px;color:${G}">초기화</div>`, 240)) + st("글 목록(320)", lwin(lrow(null, "중1", false) + lrow(null, "중2", true, true) + lrow(null, "중3", false), 320))));

// 05 메타 줄
const c05 = card("05", "메타 줄 — 글쓴이 · 시간 · 이력", "기록 · 댓글 · 상담 피드 · 보조창 맨 아래. 지금 회색이 4가지(⟦값:회색-6⟧ · ⟦값:회색-5|글자⟧ · #8F8C85 · ⟦값:회색-4⟧) · 11/12px가 섞여 있음.",
  "한 단계: 글 12px / 줄 18px · 색 ⟦값:회색-5|글자⟧ 하나 · 사이 구분 `·`. 두 꼴 — ① 줄 메타(담당자 · 12월 10일 14:05) ② 하단 메타(보조창 맨 아래 고정 줄: 생성자 · 생성일시 · 최종 편집자 · 최종 편집일시, 값 없으면 줄 없음, 탭을 바꿔도 같은 자리). 두 덩이 = '만든 이' · '최종 편집' — 직원 동그라미(18) + 이름 + 때 `YYYY.MM.DD(요일)`(`ah.mtL`, `meta(r)`), 값이 없는 쪽은 그리지 않음. 색은 칩 글자와의 대비 4.5:1 이상을 시험으로 확인한 뒤 확정.",
  well(st("줄 메타", `<span style="font-size:12px;line-height:18px;color:⟦값:회색-5⟧">예시 담당자 · 12월 10일 14:05</span>`) + st("하단 메타", `<div style="width:300px;box-sizing:border-box;padding:8px 0;border-top:1px solid ${LN};font-size:12px;line-height:18px;color:⟦값:회색-5⟧">생성 예시 담당자 · 12월 3일 09:12<br>최종 편집 예시 직원 · 12월 10일 14:05</div>`)));

// 06 칩 ↔ 차트 색 짝표
const pairRow = (n) => { const p = PAL.find((x) => x[4] === n || x[1].replace(/색$/, "") === n), f = CH.find((x) => x[0] === n); return `<tr><td style="padding:4px 10px;font-size:13px">${n}</td><td style="padding:4px 10px">${p ? chip(n, p) : `<span style="font-size:12px;color:${G}">칩에 없음</span>`}</td><td style="padding:4px 10px"><span style="display:inline-block;width:56px;height:14px;border-radius:3px;background:${f ? f[1] : "#ccc"};vertical-align:middle"></span> ${mono(f ? f[1] : "")}</td></tr>`; };
const c06 = card("06", "칩 색 ↔ 차트 막대 색 — 같은 이름의 짝", "차트 막대 · 원 · 범례(chPAL) · 손익 · 학생 현황. 칩은 옅은 바탕 + 진한 글자, 막대는 흰 바탕 위 진한 중간 밝기.",
  "이름이 같으면 같은 계열. 조회 함수 하나가 이름 → {칩: [바탕, 글자, 점], 막대: fill}을 줌(차트 `나누기` 색이 옵션 칸이면 그 값의 칩 계열을 막대에 씀). 회색은 '(비어 있음)' · '그 밖' 전용. 차트 저장 번호 0~9(파랑 주황 초록 보라 청록 분홍 노랑 빨강 갈색 회색) 순서는 바꾸지 않음. 범례: 네모 견본 · 단추 높이 22 · 글 12 · 숨김 = 흐림 .4 + 줄 긋기(칩 단계 밖). 값 원본은 코드 `chPAL()`.",
  `<table style="border-collapse:collapse;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:10px"><tr style="background:${BG};font-size:12px;color:${G}"><td style="padding:6px 10px">이름</td><td style="padding:6px 10px">칩</td><td style="padding:6px 10px">막대</td></tr>${CH.map((x) => pairRow(x[0])).join("")}</table>`);

// 07 쓰는 곳 · 대기
const c07 = card("07", "쓰는 곳 · 아직 코드에 안 들어간 것", "이 시트는 설계(부품-C-P40-설계-261211)의 값을 코드 OPTPAL · chPAL과 맞춘 것.",
  "칩 M/S · 팔레트 10색(서버 고정 · 청록 뺌) · 점 색 10개(팔레트 여섯째 칸)는 코드에 있음. 아직 코드에 없음: 목록 창 한 벌 · 메타 줄 한 단계 · 명세 hex → 이름 · 색 창 껍데기 통일 — 코드 단계는 공용 표 구역 직렬 순서로.",
  tbl(["부품", "코드 지금", "상태"], [["옵션 칩 M · S", "있음(9725b01b)", "시트 = 코드"], ["팔레트 10색", "있음(OPTPAL)", "시트가 코드를 읽음"], ["옵션 색 창", "폭 200 · z 1200", "껍데기 · z 통일 대기"], ["옵션 목록 창", "세 벌(320 · 280 · 240)", "한 벌 대기"], ["메타 줄", "회색 4가지", "한 단계 대기"], ["점(넷째 값)", "없음", "체크 세 값만 확정"]], [180, 220, 240]), true);

// ---------- 08 · 09 쓰는 곳 · 입력 값 규격 (sheet-tail.cjs) ----------
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P40", no: ["08", "09"], title: "옵션 칩 · 팔레트 · 색 창 · 메타 줄",
  sources: ["tools/menus/parts/opt-lib.js — optChipCss(sz) (칩 모양 M · S)", "tools/menus/parts/val-lib.js — valChip · valOpt · valDot · valTag (칩 · 상태 점 · 꼬리표)", "tools/menus/parts/core/04-js.txt — OPTPAL0 · OPTPAL(옵션 색 팔레트) · optChip(색을 얻는 한 길)", "tools/menus/parts/core/05-js.txt — optClr(이름 → [바탕, 글자]) · optBy", "tools/menus/parts/chartfeed-lib.js — chPAL(차트 막대 색 짝)", "tools/menus/parts/aside-lib.js · core/02-markup.txt — 하단 메타 ah.mt1 · ah.mt2 (meta(r))"],
  check: ["menus/parts/opt-lib.js", "menus/parts/val-lib.js", "menus/parts/chartfeed-lib.js", "menus/parts/aside-lib.js", "menus/parts/core/04-js.txt", "menus/parts/core/05-js.txt", "menus/parts/core/02-markup.txt"].map((f) => ({ file: "tools/" + f })),
  note: "그림의 색 · 크기는 optChipCss가 정함(시트가 lib-bridge로 그 함수를 그대로 부름). 팔레트 값 원본 = 엔진 OPTPAL0(서버 고정 10색 · 청록 뺌) — 시트는 tools/menus/parts/core/04-js.txt에서 읽어 옴. 점 색(6번째 칸)은 이제 코드에 모든 색이 있음(시트 카드 01 · 07 '점은 세 색만 확정'과 다름 — 특이점).",
  vals: [
    ["sz", "글", "\"M\" | \"S\"", "optChipCss(sz) — M(기본) 높이 24 · 좌우 8 · 모서리 6 · 12px/600 · S 높이 20 · 좌우 6 · 모서리 5 · 11px/600. 템플릿은 chipM · chipS(optMVals가 넣음)를 style 앞에 붙임"],
    ["OPTPAL0 줄", "목록", "[\"orange\", \"주황색\", 바탕, 글자, \"주황\", 점]", "팔레트 한 줄 6칸 = [저장 키, 색 창 이름, 바탕, 글자, 명세 짧은 이름, 점 색]. 명세는 hex가 아니라 짧은 이름으로 적고 optClr(이름)이 [바탕, 글자]를 줌"],
    ["n", "글", "\"주황\"", "optClr(n) — 색 이름 하나 → [바탕, 글자] (없으면 null)"],
    ["col · v · orig", "글 · 글 · 쌍", "\"상태\" · \"재원\" · [바탕, 글자]", "optChip(col, v, orig) — 칩 색을 얻는 한 길: 상태 장부 → 옵션 원본(hada-v3-opt) → 칸 원본 색 orig → 기본 회색"],
    ["text · c", "글 · 쌍", "\"재원\" · [바탕, 글자]", "valChip(text, c) — 값 칩. c 없으면 기본 회색 쌍"],
    ["a · t · r", "글 · 글 · 줄", "\"상태\" · \"재원\"", "valOpt(a, t, r) — 옵션 칸 값 칩(색이 없으면 null = 글자로 그림)"],
    ["text · color", "글", "\"진행\"", "valDot(text, color) — 상태 점. color가 뜻(진행 · 대기 · 문제 · 끝)이면 고정 4색, 아니면 그 색 점"],
    ["text · tone", "글", "\"주의\"", "valTag(text, tone) — 꼬리표. tone = 보통 · 강조(학원 색) · 주의 · 문제"],
    ["chPAL 줄", "목록", "[\"파랑\", 막대 색]", "차트 막대 색 10개 [이름, 막대 색] — 같은 이름의 칩 계열과 짝(저장 번호 0~9 순서 고정)"],
    ["meta(r)", "묶음", "{ cb, ca, ub, ua }", "하단 메타 줄 — 생성자 · 생성일시 · 최종 편집자 · 최종 편집일시. 있으면 모든 탭 아래 고정(ah.mtL — 만든 이 · 최종 편집: 직원 동그라미 + 이름 + 때), 없으면 줄 없음. 때는 부품이 YYYY.MM.DD(요일) 한 꼴로 맞춤"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P40 · 옵션 칩 · 색 창 · 목록 창 · 메타 줄", "C-P40 · 옵션 부품", "표 · 체크 · 카드 · 차트 · 캘린더가 같이 쓰는 옵션 값 모양: 팔레트 · 칩 크기 · 색 창 · 목록 창 · 메타 줄. 값은 코드와 같음.", [c01, c02, c03, c04, c05, c06, c07, tl].join("\n")));
console.log("ok");
