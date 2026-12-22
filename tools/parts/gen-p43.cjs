// node gen-p43.cjs <out> — C-P43 보기 방식 팝오버(6묶음) (대표 261213 "6묶음으로 확정, 각각 아이콘 정해서 팝오버 부품")
// 그림 = 부품 함수 tools/parts/view-pop-lib.js(VIEWPOP.render) 그대로 · 색 = values.json 이름(조립 때 글자) + 강조 묶음 CSS 변수(학원 스킨) · 아이콘 = tools/icons-feather.js
// 재료 = 지금 보기 팝오버(core/02-markup '보기 방식' · core/06-js vModes) · 캘린더 세부(cal-lib). 엔진 연결(조건 판정 · 묶음마다 마지막 세부 기억 · 묶음 바꿔도 필터 · 정렬 · 표시할 정보 유지)은 보기 몫(다음)
const L = require("./parts-lib2.cjs"), fs = require("fs"), path = require("path"), vm = require("vm");
const { card, ul, well, st, note, tbl, page } = L;
const VP = require("./view-pop-lib.js"), VAL = JSON.parse(fs.readFileSync(path.join(__dirname, "values/values.json"), "utf8"));
VAL.강조 = Object.assign({}, VAL.강조, require("./values/accent-lib.cjs").accent(VAL));   /* 묶음 hex = 뜻 → 색(accent-lib) */
const FW = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../icons-feather.js"), "utf8"), { window: FW });
const c = (n) => { const v = VAL.색[n]; if (!v) throw new Error("값 이름 없음: " + n); return v; };
const ca = (n, a) => { const h = c(n), x = parseInt(h.slice(1), 16); return "rgba(" + (x >> 16) + "," + ((x >> 8) & 255) + "," + (x & 255) + "," + a + ")"; };
const V = { c, ca, icon: (n) => { const f = FW.HADA_FEATHER[n]; if (!f) throw new Error("Feather 아이콘 없음: " + n); return f[0]; }, acc: VAL.강조 };
const G = (show, cur, extra = {}) => ({ groups: VP.GROUPS.map((g) => ({ k: g.k, show: show.includes(g.k), details: g.details.map((d) => ({ k: d.k, show: !(extra.hideD || []).includes(g.k + "/" + d.k) })), opts: (extra.opts || {})[g.k] })), cur });
const seg = (label, items, cur) => `<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${c("회색-9")}">${label}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${items.map((t) => `<span style="height:32px;padding:0 12px;border-radius:⟦값:모서리-기본⟧px;display:inline-flex;align-items:center;font-size:13px;${t === cur ? `background:var(--강조-연한바탕, ${VAL.강조.연한바탕});color:var(--강조, ${VAL.강조.강조});font-weight:⟦값:굵기-700⟧` : `box-shadow:inset 0 0 0 1px ${c("회색-2.2")};color:${c("회색-8")};font-weight:⟦값:굵기-500⟧`}">${t}</span>`).join("")}</div></div>`;
const ico = (n) => `<span style="display:inline-flex;align-items:center;gap:6px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${V.icon(n)}"></path></svg><code style="font-size:12px">${n}</code></span>`;

const c01 = card("01", "여섯 묶음 · 세부 · 아이콘 · 보임 조건", "보기 단추(도구 줄 오른쪽)를 누르면 뜨는 팝오버. 위 줄 = 묶음, 아래 = 고른 묶음의 세부 + 그 묶음 옵션 자리.",
  "묶음 아이콘 = 대표 261213 확정. 세부 아이콘(같은 규칙 — Feather, 뜻이 바로 읽히는 것)은 대표 확인 거리. 보임 조건이 거짓인 묶음은 숨김, 세부가 하나만 보이면 세부 줄 없음.",
  tbl(["묶음", "아이콘", "세부(아이콘)", "보임 조건"], VP.GROUPS.map((g) => [g.k, ico(g.icon), g.details.map((d) => `<div style="display:flex;align-items:center;gap:8px;margin:2px 0">${d.k} ${ico(d.icon)}${d.when !== "언제나" ? ` <span style="font-size:11px;color:${c("회색-6")}">${d.when}</span>` : ""}</div>`).join(""), g.when]), [90, 150, 330, 190]), true);

const c02 = card("02", "보이는 묶음 2개 — 표 · 목록만(날짜 · 이미지 · 기록 · 숫자 칸 없는 화면)", "예: 설정 › 메뉴 편집. 교차 설정이 없어 표의 세부가 하나 → 세부 줄 없이 바로 옵션 자리.",
  "묶음 단추는 보이는 수만큼 폭을 나눠 가짐(flex 1).",
  well(VP.render(G(["표", "목록"], { g: "표", d: "표" }, { hideD: ["표/교차표"], opts: { 표: seg("행 높이", ["좁게", "보통", "넓게"], "보통") + seg("긴 글", ["한 줄로 자르기", "줄변경"], "한 줄로 자르기") } }), V)
    + VP.render(G(["표", "목록"], { g: "목록", d: "카드" }, { hideD: ["표/교차표"], opts: { 목록: seg("카드 크기", ["작게", "보통", "크게"], "보통") } }), V)));

const c03 = card("03", "보이는 묶음 3개 — 표 · 목록 · 캘린더(날짜 칸 있음)", "예: 수업 · 일정. 캘린더를 고르면 세부 4개(근무표는 직원 메뉴만이라 숨김).",
  "세부를 바꿔도 묶음은 그대로. 묶음을 바꿨다가 돌아오면 그 묶음에서 마지막에 고른 세부(엔진이 기억해 cur.d로 넘김).",
  well(VP.render(G(["표", "목록", "캘린더"], { g: "캘린더", d: "주간" }, { hideD: ["표/교차표", "캘린더/근무표"], opts: { 캘린더: seg("보이는 요일", ["1일", "5일", "7일"], "7일") + seg("시간 표기", ["시작만", "시작 – 끝", "숨김"], "시작 – 끝") } }), V)
    + VP.render(G(["표", "목록", "캘린더"], { g: "캘린더", d: "월간" }, { hideD: ["표/교차표", "캘린더/근무표"] }), V)));

const c04 = card("04", "보이는 묶음 6개 — 모두(이미지 · 날짜 · 기록 · 숫자 칸 · 교차 설정 · 직원 메뉴)", "여섯이 다 보일 때도 한 줄(단추 폭 약 62px).",
  "요약을 고르면 세부 5개. 갤러리 · 피드는 세부 2개.",
  well(VP.render(G(["표", "목록", "갤러리", "캘린더", "피드", "요약"], { g: "요약", d: "막대" }), V)
    + VP.render(G(["표", "목록", "갤러리", "캘린더", "피드", "요약"], { g: "캘린더", d: "근무표" }), V)
    + VP.render(G(["표", "목록", "갤러리", "캘린더", "피드", "요약"], { g: "갤러리", d: "세로" }), V)));

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P43", no: ["05", "06"], title: "VIEWPOP.render(입력, 값)",
  sources: ["tools/parts/view-pop-lib.js — VIEWPOP.render · VIEWPOP.GROUPS(6묶음 · 세부 · 아이콘 · 보임 조건)", "tools/icons-feather.js — 묶음 · 세부 아이콘(Feather)", "tools/parts/values/values.json — 회색 · 강조 값 이름"],
  check: [{ file: "tools/parts/view-pop-lib.js" }],
  note: "부품은 그리기만 함: 넘겨받은 show로 숨기고, cur로 고름 표시, 세부가 하나면 줄을 뺌. 판정 · 기억 · 유지는 엔진(보기 몫) — 앱에 연결돼 쓰는 중 — 표 · 카드 · 목록 같은 일반 표 화면의 '보기 방식' 팝오버가 이 부품 함수(VIEWPOP)로 그려짐(조립이 data-viewpop 화면에 넣음). 색은 값 이름(회색) + 강조 묶음 변수(학원 스킨). 묶음 아이콘 = 대표 확정 · 세부 아이콘 = 대표 확인 거리(01 표). 지금 보기 방식 번호(vw.mode 0 표 · 1 카드 · 2 목록 · 3 캘린더 · 4 차트 · 5 피드 · 7 교차표)와 짝: 표/표=0 · 표/교차표=7 · 목록/목록=2 · 목록/카드=1 · 캘린더/*=3 · 피드/*=5 · 요약/*=4 · 갤러리 = 새(카드 그림 모양에서).",
  vals: [
    ["groups[].k · show", "글 · 참", "\"캘린더\" · true", "묶음 열쇠(표 · 목록 · 갤러리 · 캘린더 · 피드 · 요약) · 보임 — 엔진이 명세 칸으로 판정(01 표의 조건)"],
    ["groups[].details[].k · show", "글 · 참", "\"주간\" · true", "세부 열쇠 · 보임(교차표 = matrix 있을 때, 근무표 = 직원 메뉴만, 요약 기간 = 날짜 칸 있을 때)"],
    ["groups[].opts", "마크업 글", "\"<div>…</div>\"", "그 묶음 옵션 자리에 넣을 마크업(행 높이 · 카드 크기 · 보이는 요일 …) — 지금 팝오버 옵션 그대로 옮겨 넣음. 없으면 '옵션 자리' 안내"],
    ["cur.g · cur.d", "글", "\"캘린더\" · \"월간\"", "지금 묶음 · 세부. 엔진이 묶음마다 마지막 세부를 기억해 넘김"],
    ["pick", "글", "\"onPick\"", "고름 콜백 이름 — 묶음 단추 pick(g)(엔진이 기억한 세부로) · 세부 단추 pick(g, d). 묶음을 바꿔도 필터 · 정렬 · 표시할 정보는 유지(엔진 몫). 시트에서는 비움"],
    ["V.c · V.ca · V.acc", "함수 · 묶음", "c(\"회색-9\")", "두 번째 인자 값: 색 이름 → 색, 이름 + 투명도 → rgba, 강조 묶음 { 강조, 연한바탕 }(학원 스킨 기본값)"],
    ["V.icon", "함수", "icon(\"table\")", "Feather 아이콘 이름 → path d (묶음 · 세부 아이콘)"],
  ] });

fs.writeFileSync(process.argv[2], page("C-P43 · 보기 방식 팝오버", "C-P43 · 보기 방식 팝오버 - 6묶음 · 세부 · 옵션 자리", "위 줄 = 묶음(아이콘 + 글), 아래 = 고른 묶음의 세부 + 옵션 자리. 조건 없는 묶음은 숨김, 세부가 하나면 세부 줄 없음.", [c01, c02, c03, c04, tl].join("\n")));
console.log("ok");
