// node gen-p12.cjs <out> [높이] — C-P12 인쇄 부품 (261213 "부품 장을 실제 코드에서 그리기" 묶음 F)
// 앱 인쇄 미리보기 대화창 = 엔진 조각 core/02-markup.txt의 prShow 구역 → 새 tpl tools/parts/tpl/print-dialog.html(그 구역을 그대로 뜬 것, tpl-sync PENDING · 앱엔 아직 안 끼움)을
// **복사하지 않고 읽어** 예시 값으로 그림. 값 모양 = 엔진 prVals(accent)(core/06-js)가 만드는 pr_* 와 같음. 템플릿이 바뀌면 이 생성기를 다시 돌리면 장이 따라옴(gen-p-check가 대조).
// 이전 손그림 판 = 부품 보기 '이전' 탭(12-13 실제 부품 전).
const fs = require("fs"), L = require("./parts-f-lib.cjs"), { C, esc, tpl, card, tbl, endCards, valRows, page, VAL } = L;
const T = tpl("print-dialog"), ACC = VAL.강조.강조;
const OFFLINE = C("회색-4");   // 안 눌린 체크 테두리(엔진 #9A978F)
const box = (label, on, fixed) => ({ label, on, pick: () => {}, line: on ? ACC : OFFLINE, bg: on ? ACC : C("회색-1"), mk: on ? "M5 12l5 5 9-10" : "", op: fixed ? 0.55 : 1 });
const MODES = (m) => [["table", "표"], ["card", "카드 격자"], ["detail", "상세 카드"]].map(([k, t]) => ({ label: t, on: k === m, bg: k === m ? C("파랑-2") : "transparent", ink: k === m ? ACC : C("회색-8"), weight: k === m ? 700 : 500, pick: () => {} }));
const WHO = ["예시 학생 A", "예시 학생 B", "예시 학생 C", "예시 학생 D"], SCH = ["예시중 · 중2", "예시중 · 중3", "예시중 · 중2", "예시중 · 중2"], CLS = ["수학 · 영어", "수학", "영어", "수학"], ATT = ["출석 3/3", "출석 2/3", "결석 1", "출석 3/3"];
const HEADS = ["이름", "학교 · 학년", "등록", "이번 주 출석", "상태"];
const cells = (n) => WHO.slice(0, n).map((w, i) => ({ cells: [w, SCH[i], CLS[i], ATT[i], "재원"].map((t) => ({ t })) }));
const GRADE = [[C("파랑-2"), C("파랑-7")], [C("초록-2"), C("초록-6")], [C("보라-2"), C("보라-7")], [C("주황-2"), C("주황-7")]];
const base = { show: true, today: "2026.12.07(월)", isCard: false, isTable: true, isDetail: false, titleD: "flex", headOn: true, pageDisp: "block", pageText: "1 / 1", pw: 760, ph: 537, paperName: "A4 가로", paperNote: "표·카드 격자는 가로", paperLabel: "A4 가로 · 1쪽", title: "학생 목록", sub: "체크한 3명", cols: "1.3fr 1fr 1fr 1fr 1fr", ws: "nowrap", heads: HEADS.map((t) => ({ t })), trs: cells(3), cards: [], cardSecs: [], dIni: "", dName: "", dSub: "", dBg: "", dInk: "",
  summary: "체크한 3명만 인쇄합니다.", summarySub: "체크를 모두 풀면 지금 보이는 전체가 대상이 됩니다.", optTitle: "표에 표시할 열", showWarn: false, n: 3, target: WHO.slice(0, 3) };
const colOpts = (offs) => ["이름", ...HEADS.slice(1)].map((t, i) => box(t, !offs.includes(i), i === 0));
const pg = (head, page) => [box("머리글 (학원 · 날짜 · 인쇄한 사람)", head), box("쪽 번호", page)];
const mkCard = (i) => ({ name: WHO[i], ini: "예", bg: GRADE[i][0], bd: "0", ink: GRADE[i][1], aBg: GRADE[i][1], top: SCH[i], lines: [{ t: CLS[i] }, { t: ATT[i] }] });
const D = {
  a: Object.assign({}, base, { modes: MODES("table"), opts: colOpts([]), pageOpts: pg(true, true) }),
  b: Object.assign({}, base, { modes: MODES("table"), sub: "지금 보이는 4명 · 재원 · 필터 1개 · 정렬: 이름 오름차순", trs: cells(4), headOn: false, pageDisp: "none", summary: "지금 보이는 학생 4명을 모두 인쇄합니다.", summarySub: "필터·검색·정렬·묶음이 걸린 화면 그대로입니다. 일부만 인쇄하려면 먼저 체크하세요.", opts: colOpts([2]).concat([box("보호자 연락처", true)]), showWarn: true, n: 4, pageOpts: pg(false, false) }),
  c: Object.assign({}, base, { modes: MODES("card"), isCard: true, isTable: false, title: "학생 목록", sub: "지금 보이는 4명 · 재원", cards: [0, 1, 2, 3].map(mkCard), optTitle: "카드에 표시할 것", opts: [box("띠 표지 색", true), box("정보 줄 (표시할 정보 앞 2칸)", true)], summary: "지금 보이는 학생 4명을 모두 인쇄합니다.", n: 4, pageOpts: pg(true, true) }),
  d: Object.assign({}, base, { modes: MODES("detail"), isTable: false, isDetail: true, titleD: "none", pw: 520, ph: 735, paperName: "A4 세로", paperNote: "상세 카드는 한 학생에 한 장", paperLabel: "A4 세로 · 1쪽", dIni: "예", dName: WHO[0], dSub: "예시중 · 중2 · 재원", dBg: GRADE[0][0], dInk: GRADE[0][1], cardSecs: [{ title: "기본 정보", rows: [{ k: "학교·학년", v: SCH[0] }, { k: "수강 클래스", v: "예시 수학 A반 · 예시 영어 B반" }] }, { title: "출결 (최근 4주)", rows: [{ k: "이번 주 출석", v: "3 / 3" }, { k: "이번 달", v: "출석 11 · 결석 1 · 지각 0" }] }, { title: "상담 이력", rows: [{ k: "11.18", v: "예시 상담 — 진로 이야기" }, { k: "10.07", v: "예시 상담 — 일정 조율" }] }], summary: "체크한 1명을 한 학생에 한 장씩 상세 카드로 인쇄합니다.", summarySub: "체크를 모두 풀면 지금 보이는 전체가 대상이 됩니다.", optTitle: "카드에 표시할 항목", opts: [box("기본 정보", true), box("출결", true), box("상담 이력", true), box("보호자 연락처", false)], n: 1, target: WHO.slice(0, 1), pageOpts: pg(true, true) }),
};
const WARN = "연락처·학부모 정보가 종이에 그대로 찍힙니다. 인쇄한 종이는 보관·폐기에 주의하세요.";   // 학생 메뉴 명세 print.warn 그대로
for (const p of Object.keys(D)) D[p].warn = D[p].showWarn ? WARN : "";
const KEYS = Object.keys(base).filter((k) => k !== "show").concat(["modes", "opts", "pageOpts"]);
const put = (t, p) => t.replace(/\{\{pr(_|[A-Z])/g, (m, c) => "{{" + p + (c === "_" ? "_" : c)).replace(/\{\{accent\}\}/g, "{{accent}}");
const vals = { accent: ACC };
for (const [p, d] of Object.entries(D)) { for (const k of Object.keys(d)) vals[p + "_" + k] = d[k]; vals[p + "Show"] = true; }
const WIN = (p) => `<div style="position:relative;width:1600px;height:1000px;flex:none;zoom:0.8">${put(T, p).replace(/\{\{(\w+)_show\}\}/g, "{{$1Show}}")}</div>`;
// 값 이름 → 뜻(prVals 머리 주석 + 엔진 마크업). 새 값이 템플릿에 생기면 여기에 뜻을 적어야 장이 만들어짐
const MEAN = { show: "대화창 보임(엔진 prShow = 인쇄 단추를 누른 동안)", today: "머리글 오른쪽 날짜 = 인쇄하는 날(오늘, YYYY.MM.DD(요일))", modes: "위 탭 3개 [{label, on, bg, ink, weight, pick}] — 표 · 카드 격자 · 상세 카드", title: "종이 제목(화면 이름 + ' 목록')", sub: "종이 제목 옆 작은 글(대상 · 필터 · 정렬)", titleD: "제목 줄 보임('flex' · 상세 카드는 'none')", headOn: "종이 맨 위 머리글(학원 이름 · 날짜) 보임", pageDisp: "쪽 번호 보임('block' | 'none')", pageText: "쪽 번호 글('1 / 1')", isTable: "표 모양인가", cols: "표 열 너비(grid-template-columns)", ws: "표 칸 줄바꿈('nowrap' | 'normal' — 열 9개 넘으면 normal)", heads: "표 머리 [{t}]", trs: "표 줄 [{cells:[{t}]}] — 첫 쪽 분량만", isCard: "카드 격자 모양인가", cards: "카드 [{name, ini, bg, bd, ink, aBg, top, lines:[{t}]}] — 첫 쪽 분량만(한 쪽 24장)", isDetail: "상세 카드 모양인가", dIni: "상세 카드 머리 글자", dName: "상세 카드 이름", dSub: "상세 카드 이름 아래 글", dBg: "머리 글자 바탕(색)", dInk: "머리 글자 색", cardSecs: "상세 카드 묶음 [{title, rows:[{k, v}]}] — 메뉴 명세 print.detail이 만듦", pw: "종이 너비(px) — 가로 760 · 세로 520", ph: "종이 높이(px) — 가로 537 · 세로 735", paperLabel: "종이 아래 글(용지 · 쪽 수)", summary: "오른쪽 맨 위 파란 상자 굵은 글(누구를 인쇄하나)", summarySub: "그 아래 보조 글", optTitle: "체크 묶음 제목(표에 표시할 열 · 카드에 표시할 것 · 카드에 표시할 항목)", opts: "체크 항목 [{label, on, line, bg, mk, op, pick}] — 이름 열은 op 0.55로 잠김", showWarn: "경고 상자 보임(민감한 열 · 연락처가 들어갈 때)", warn: "경고 글(엔진 prWarn — 메뉴의 개인정보 안내)", pageOpts: "페이지 묶음 체크 [{label, on, …}] — 머리글 · 쪽 번호", paperName: "용지 칸 글('A4 가로' | 'A4 세로')", paperNote: "용지 칸 옆 글" };
const parts = [
  ["01", "표 · 체크한 3명 — 기본 모양", "a", "체크한 줄이 있으면 그 줄만. 위 탭(표 · 카드 격자 · 상세 카드) · 종이 미리보기(A4 가로) · 오른쪽 설정 칸(요약 · 표에 표시할 열 · 페이지 · 용지) · 아래 버튼 줄(취소 · PDF로 저장 · 인쇄).", "머리글 · 쪽 번호가 둘 다 켜진 기본. 이름 열은 늘 켜짐(잠금 · 흐리게)."],
  ["02", "표 · 지금 보이는 전체 — 머리글 · 쪽 번호 끔 · 경고", "b", "체크가 없으면 필터 · 검색 · 정렬이 걸린 화면 그대로(제목 옆 글에 조건). 머리글을 끄면 종이 맨 위부터 본문, 쪽 번호를 끄면 아래 글이 사라짐. 개인정보 열이 들어가면 설정 칸에 주황 경고 상자.", "경고 글은 메뉴 명세 print.warn(학생 메뉴 글 그대로)."],
  ["03", "카드 격자 — A4 가로", "c", "카드 6열 격자. 띠 표지 색 · 정보 줄(표시할 정보 앞 2칸)을 체크로 고름.", ""],
  ["04", "상세 카드 — A4 세로, 한 학생에 한 장", "d", "종이는 A4 세로(520 × 735). 이름 · 묶음 소제목 + 이름·값 줄. 표시할 항목을 체크로 고르고, 보호자 연락처를 켜면 경고 상자.", ""],
].map(([no, t, p, sub, note]) => card(no, t, `<div style="background:${C("회색-1.5")};border-radius:12px;padding:16px;display:inline-block;align-self:flex-start;max-width:100%;overflow:hidden"><div style="width:1280px;height:800px">${WIN(p)}</div></div>`, { sub: esc(sub) + (note ? "<br>" + esc(note) : "") }));
// 앱에 아직 없음(옛 그림 그대로): 여러 쪽 넘기기 — 옛 장 글 "이 화면에는 쪽 넘기기가 없어 모든 내용이 한 쪽(1 / 1)" · 현재는 첫 쪽만 미리보기('쪽 수 + (첫 쪽 미리보기)')라 칸 없음
const USE = { id: "C-P12", no: ["05", "06"], sources: ["tools/parts/tpl/print-dialog.html ← 엔진 조각 tools/menus/parts/core/02-markup.txt prShow 구역(새 tpl · tpl-sync PENDING)", "값 만들기 = 엔진 prVals(accent) · 메뉴 명세 print { sens, boxes, detail, sub }(core/06-js)"], notAvail: [], valsNote: "대화창 하나 = 아래 값 묶음 하나(엔진에서는 이름 앞에 pr_ — 이 장은 장 안에서 카드마다 접두를 바꿔 한 페이지에 넷을 그림). 대화창 밖(prShow)은 엔진 상태 prOpen.", vals: [] };
const R = valRows(T, Object.assign({}, D.a, { close: 1, pdf: 1, go: 1, show: true }), MEAN, { prefix: "pr_", skip: (k) => k === "accent" || k === "prShow" || k === "prClose" || k === "prPdf" || k === "prGo" || k === "prWarn" });
R.push(["prShow", "참/거짓", "true", "대화창 보임(엔진 상태 prOpen)"], ["prClose · prPdf · prGo", "함수", "함수(누르면 부르는 일)", "닫기 · PDF로 저장 · 인쇄 단추가 부름 — 엔진 안에서만 뜻이 있음(pick 콜백 포함)"], ["prWarn", "글", '"…"', MEAN.warn], ["accent", "글", ACC, "강조 색(학원 스킨) — 인쇄 단추 · 체크 칸 · 선택된 탭 글자"]);
USE.vals = R;
const H = parseInt(process.argv[3]) || 4600;
fs.writeFileSync(process.argv[2], page({ title: "인쇄 부품 (실제 부품)", head: "C-P12 · 인쇄 부품 (실제 부품 템플릿)", lead: "앱 인쇄 미리보기 대화창을 그리는 엔진 마크업(core/02-markup.txt prShow 구역)을 tools/parts/tpl/print-dialog.html 로 뜨고, 생성기(gen-p12.cjs)가 그 템플릿을 읽어 예시 값(예시 학생)으로 그린 장입니다 — 손으로 그린 옛 판은 부품 보기 '이전' 탭. 대화창은 80% 크기로 줄여 보입니다.", body: parts.concat(endCards(USE)).join("\n"), vals, H }));
console.log("ok");
