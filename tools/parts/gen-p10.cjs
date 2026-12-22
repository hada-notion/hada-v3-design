// node gen-p10.cjs <out> [높이] — C-P10 개별 페이지 부품 · 기록 (261213 "공용 기록 부품을 템플릿에서 생성")
// 기록 목록 + 기록 줄 = 엔진 부품 원본 tools/parts/tpl/rec-list.html(DC 템플릿)을 **복사하지 않고 읽어** 예시 값으로 그린다 — 템플릿이 바뀌면 이 생성기를 다시 돌리면 장이 따라옴(rebuild --check의 gen-p-check가 대조).
// 값 규격 = 엔진 메서드 recMake(줄들, 옵션)(tools/menus/parts/card-lib.js)가 만드는 rc. 그리는 법 = gen-p07과 같음(산출물 안에 템플릿 글을 싣고 renderVals가 예시 값을 돌려줌 → tools/live.cjs가 펼침).
// 이전 손그림 판 = 부품 보기 '이전' 탭(12-13 기록 부품 전).
const fs = require("fs"), path = require("path");
const V = require("./values/values.json").색, C = (n) => { if (!V[n]) throw new Error("값 이름 없음: " + n); return V[n]; };
const TPL = fs.readFileSync(path.join(__dirname, "tpl", "rec-list.html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));   // 값 이름표는 그릴 때 값으로(결과에 이름표를 남기지 않음)
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2.2"), OFFW = C("회색-1.2"), ACC = C("파랑-7");
// ── 예시 값(recMake가 돌려주는 모양 그대로 · 사람 이름은 예시) ──
const chip = (text, bg, ink) => ({ isG: true, isC: false, text, gbg: C(bg), gink: C(ink) });
const dot = (text, dotC, ink) => ({ isG: false, isC: true, isSt: true, text, cdot: C(dotC), cink: C(ink) });
const none = { isG: false, isC: false };
const KINDS = { 상담: chip("상담", "파랑-2", "파랑-7"), 메모: chip("메모", "회색-1.4", "회색-7"), 연락: chip("연락", "주황-2", "주황-7"), 행정: chip("행정", "보라-2", "보라-7") };
const AV = { 가: ["파랑-2", "파랑-7"], 나: ["초록-2", "초록-6"], 다: ["보라-2", "보라-7"] };
const row = (id, who, when, k, tg, txt, pick = true) => ({ id, who, ini: who.charAt(0), avBg: C(AV[who.charAt(0)][0]), avInk: C(AV[who.charAt(0)][1]), when, k, tg, tgOn: !!tg, txt, pick: () => {}, cur: pick ? "pointer" : "default" });
const base = { on: true, headOn: true, t: "기록", sub: "", noteOn: false, note: "", rows: [], rowsOn: false, emptyOn: false, empty: "기록이 없습니다", addOn: true, add: () => {}, addT: "기록 남기기", moreOn: false, more: () => {}, moreT: "" };
const R = [
  row("r1", "가영 선생", "12.12 16:30", KINDS.상담, "예시 학생 A", "시험 대비 일정 조율 — 학부모와 통화, 다음 주 월요일 보강 확정."),
  row("r2", "나은 실장", "12.10 11:05", KINDS.연락, "예시 학생 A", "결석 안내 문자 발송, 답장 확인."),
  row("r3", "가영 선생", "12.08 18:20", KINDS.메모, "예시 학생 A", "숙제 분량을 줄이기로 함."),
];
const rcList = Object.assign({}, base, { sub: "5건", rows: R, rowsOn: true, moreOn: true, moreT: "2건 더 보기" });
const rcEmpty = Object.assign({}, base, { sub: "0건", emptyOn: true });
const rcKinds = Object.assign({}, base, { sub: "상태 표시 · 옵션 칩", rowsOn: true, rows: [
  row("k1", "가영 선생", "12.12 16:30", KINDS.상담, "", "옵션 칩 — valMake('opt', 칸 이름, 종류)로 색이 정해짐.", false),
  row("k2", "나은 실장", "12.11 09:00", KINDS.행정, "", "행정 처리 메모.", false),
  row("k3", "다솜 원장", "12.10 14:00", dot("진행", "초록-5", "초록-6"), "", "상태 표시 — 줄에 dot를 주면 종류 칩 대신 점 + 글(valMake('dot', 글, 뜻)).", false),
  row("k4", "가영 선생", "12.09 10:10", dot("문제", "빨강-5", "빨강-7"), "", "문제 상태 줄.", false),
  row("k5", "가영 선생", "12.08 10:10", none, "", "종류가 없는 줄 — 칩 자리 없이 작성자 · 날짜만.", false) ] });
const rcQuiet = Object.assign({}, rcList, { headOn: false, addOn: false, moreOn: false, rows: R.slice(0, 2).map((r) => Object.assign({}, r, { tgOn: false, tg: "" })) });
const rcOpts = Object.assign({}, base, { t: "메모", sub: "옵션 3개 — 연도 날짜 · 안내 줄 · 종류 배지", noteOn: true, note: "메모의 원본은 학생 › 기록입니다(보조창 기록 탭에서 작성).", rowsOn: true, rows: [
  row("o1", "가영 선생", "2026.12.11 16:30", chip("메모", "파랑-2", "파랑-7"), "", "dateFmt 'Y.M.D' · note · kindBadge 를 함께 준 모양.", false),
  row("o2", "나은 실장", "2026.12.10 11:05", chip("메모", "파랑-2", "파랑-7"), "", "옵션을 안 주면 날짜 12.10 · 안내 줄 없음 · 종류는 옵션 칸 칩.", false) ] });
const vals = { rc_opts: rcOpts, rc_list: rcList, rc_empty: rcEmpty, rc_kinds: rcKinds, rc_quiet: rcQuiet };
const put = (L) => TPL.replace(/\brc\./g, L + ".");

// 입력 값 규격 표(고정 글 — recMake 머리 주석과 같음)
const tbl = (head, rows) => `<div style="border:1px solid ${LINE};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:⟦값:회색-1⟧"><div style="display:flex;background:${OFFW};font-size:12px;font-weight:⟦값:굵기-700⟧;color:${C("회색-8")}">${head.map((h, i) => `<span style="${i ? "flex:1" : "width:150px;flex:none"};padding:6px 10px">${esc(h)}</span>`).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${C("회색-2")};font-size:12px">${r.map((c, i) => `<span style="${i ? "flex:1;color:" + SUB + ";" : "width:150px;flex:none;font-family:ui-monospace,Consolas,monospace;color:" + C("회색-8") + ";"}padding:5px 10px;word-break:break-all">${esc(c)}</span>`).join("")}</div>`).join("")}</div>`;
const section = (no, title, body, w, where, extra) => `<section style="width:100%;box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${title}</span></div><div style="display:flex;gap:32px;align-items:flex-start"><div style="flex:none;width:${w}px;background:${OFFW};border-radius:⟦값:모서리-큰⟧px;padding:16px;box-sizing:border-box">${body}</div><div style="flex:1;min-width:340px;display:flex;flex-direction:column;gap:12px"><div style="font-size:13px;line-height:1.7;color:${C("회색-8")}"><b>쓰는 곳</b> · ${esc(where)}</div>${extra || ""}</div></div></section>`;
const secs = [
  section("01", "기록 목록 — 여러 줄 · 머리(제목 · 건수 · 추가 단추) · 더 보기", put("rc_list"), 520, "학생 · 클래스 · 학교 · 직원 개별 페이지의 기록 탭. 줄 = 작성자 · 언제 · 종류 칩 · 대상 · 내용. limit(기본 5) 넘는 줄은 '더 보기'(more 콜백)로.", tbl(["이름(rc.)", "예시 값"], [["t · sub", "기록 · 5건"], ["rows[]", "목록 3개"], ["add · addT", "추가 단추 콜백 · 기록 남기기 (없으면 단추 없음)"], ["more · moreT", "더 보기 콜백 · 2건 더 보기 (넘는 줄 없으면 안 보임)"]])),
  section("02", "빈 상태", put("rc_empty"), 520, "줄이 없을 때(rowsOn 꺼짐 · emptyOn 켜짐). 문구는 옵션 none — 예: '내가 맡은 상담이 없습니다'.", tbl(["이름(rc.)", "예시 값"], [["emptyOn", "true"], ["empty", "기록이 없습니다"]])),
  section("03", "종류별 줄 — 옵션 칩 · 상태 표시 · 종류 없음", put("rc_kinds"), 520, "종류 칩은 표 칸 · 피드와 같은 칩(valMake('opt', 칸 이름, 종류), 색 없으면 valMake('chip')). 상태를 보일 줄은 dot(진행 · 대기 · 문제 · 끝)를 줌 → valMake('dot') 점 + 글.", tbl(["줄 값", "뜻"], [["kind", "상담 · 메모 · 연락 · 행정 …(옵션 칸 kindCol 색)"], ["dot", "진행 · 대기 · 문제 · 끝 (있으면 종류 칩 대신)"], ["kind 없음", "칩 자리 없음"]])),
  section("04", "옵션 3개 — dateFmt · note · kindBadge", put("rc_opts"), 520, "학생 기록 탭 메모 구역이 씀. dateFmt:'Y.M.D'(기본 'M.D') · note:'안내 글'(목록 위 한 줄) · kindBadge:'파랑'(또는 true = 회색) → 줄.kind 를 꼬리표 배지로.", ""),
  section("05", "머리 없는 판 — 다른 목록 안에 끼울 때", put("rc_quiet"), 520, "head:false · add/more 안 줌 · target 안 줌(이미 그 대상 페이지 안이라 이름 반복 불필요).", ""),
  `<section style="width:100%;box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${ACC}">06</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">recMake 입력 값 규격 · 메뉴 연결 한 줄</span></div>
${tbl(["recMake(줄들, 옵션)", "뜻"], [["줄.who", "누가 — 작성자 이름(아바타 글자 · 색은 이름에서)"], ["줄.at", "언제 — 'YYYY-MM-DDTHH:MM' 또는 'YYYY-MM-DD'(보임 M.D HH:MM)"], ["줄.kind · dot", "종류(상담 · 메모 · 연락 …) · 상태 뜻(있으면 점 + 글)"], ["줄.txt", "내용(한 덩이 글)"], ["줄.target", "대상 — 학생 · 클래스 · 학교 · 직원 이름(없으면 안 보임)"], ["줄.pick · id", "줄 누르기 콜백 · 열쇠(없어도 됨)"], ["옵션 t · sub", "제목(기본 '기록') · 옆 글(기본 'n건')"], ["옵션 limit · showAll · more", "보일 줄 수(기본 5) · 다 보이기 · 더 보기 콜백"], ["옵션 add · addT", "추가 단추 콜백 · 글(기본 '기록 남기기')"], ["옵션 dateFmt · note · kindBadge", "날짜 꼴 'M.D'(기본) | 'Y.M.D'(연도 · 0 채움) · 목록 위 안내 한 줄 · 종류 배지(팔레트 이름 또는 true)"], ["옵션 none · head · kindCol", "빈 문구 · 머리 줄 보임(기본 true) · 종류 칩 옵션 칸 이름"]])}
<div style="font-size:13px;line-height:1.8;color:${C("회색-8")}"><b>쓰는 곳</b> · 클래스(clRecEm) · 학교(slRecEm) · 직원(stRecEm) 개별 페이지 기록 탭· 학생 기록 탭 메모 구역(옵션 3개).<br><b>메뉴가 연결하는 한 줄</b> · <code style="font-family:ui-monospace,Consolas,monospace;font-size:12px;background:${OFFW};padding:2px 6px;border-radius:⟦값:모서리-작은⟧px">v.rc = this.recMake(줄들, { t: '기록', add: () => this.recOpen(…), more: () => … });</code> + 본문에 <code style="font-family:ui-monospace,Consolas,monospace;font-size:12px;background:${OFFW};padding:2px 6px;border-radius:⟦값:모서리-작은⟧px">{ "file": "parts/tpl/rec-list.html" }</code>. 엔진에 끼울 때는 ▼부품:rec-list 표지(tpl-sync) 추가 후 tools/tpl-sync.cjs PENDING에서 'rec-list'를 뺌.</div></section>`,
].join("\n");

// 07 · 08 끝 카드 둘(쓰는 곳 · 입력 값 규격) — sheet-tail.cjs. 이름은 recMake(card-lib.js)에서 읽음(check가 확인)
const TL = require("./sheet-tail.cjs");
const tl = TL.tail({ id: "C-P10", no: ["07", "08"], title: "recMake(줄들, 옵션) · rec-list 템플릿 값",
  sources: ["tools/parts/tpl/rec-list.html — 기록 목록 · 기록 줄(rc.* 값으로 그림)", "tools/menus/parts/card-lib.js recMake(줄들, 옵션) — 줄들 · 옵션을 rc로 만듦"],
  check: [{ file: "tools/menus/parts/card-lib.js" }],
  note: "recMake 머리 주석과 같음. 옵션 dateFmt · note · kindBadge 는 학생 기록 탭 메모 구역이 씀(위 04).",
  vals: [
    ["줄 who · at", "글", "'가영 선생' · '2026-12-11T16:30'", "작성자 · 언제('YYYY-MM-DD' 또는 'YYYY-MM-DDTHH:MM')"],
    ["줄 kind · dot", "글", "'상담' · '진행'", "종류 글(옵션 칸 칩) · 상태 뜻(있으면 종류 칩 대신 점 + 글)"],
    ["줄 txt · target", "글", "'일정 조율' · '예시 학생 A'", "내용 · 대상 이름(없으면 안 보임)"],
    ["줄 pick · id", "함수 · 글", "() => … · 'r1'", "줄 누르기 콜백 · 열쇠(없어도 됨)"],
    ["t · sub", "글", "'기록' · '5건'", "제목(기본 '기록') · 옆 글(기본 'n건')"],
    ["limit · showAll · more", "숫자 · 참거짓 · 함수", "5 · false · () => …", "보일 줄 수(기본 5) · 다 보이기 · 더 보기 콜백(없으면 단추 없음)"],
    ["add · addT", "함수 · 글", "() => … · '기록 남기기'", "추가 단추 콜백(없으면 단추 없음) · 글"],
    ["dateFmt", "글", "'Y.M.D'", "날짜 꼴: 'M.D'(기본 · 12.11) | 'Y.M.D'(2026.12.11 · 연도 · 0 채움)"],
    ["note", "글", "'메모의 원본은 학생 › 기록입니다'", "목록 위 안내 한 줄"],
    ["kindBadge", "글 · 참거짓", "'파랑' · true", "종류를 옵션 칸 칩 대신 꼬리표 배지로(팔레트 이름 · true = 회색)"],
    ["none · head · kindCol", "글 · 참거짓 · 글", "'기록이 없습니다' · true · '기록 종류'", "빈 문구 · 머리 줄 보임(기본 true) · 종류 칩 옵션 칸 이름"],
  ] });

const H = parseInt(process.argv[3]) || 2600;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>개별 페이지 부품 C-P10</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
body{margin:0}
html,body,*{scrollbar-width:thin;scrollbar-color:transparent transparent}
*:hover{scrollbar-color:⟦값:회색-3⟧ transparent}
button,input,select,textarea{font-family:inherit}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:#F7F7F5;color:⟦값:회색-9⟧;font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">C-P10 · 개별 페이지 부품 — 기록 (실제 부품 템플릿)</span><span style="font-size:14px;color:${SUB};line-height:1.7">기록 목록 · 기록 줄 부품 원본 tools/parts/tpl/rec-list.html 을 생성기(gen-p10.cjs)가 읽어 예시 값으로 그린 장입니다 — 값은 recMake(card-lib.js)가 만듭니다. 손으로 그린 옛 판은 부품 보기 '이전' 탭. 템플릿이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.</span></div>
${secs}
${tl}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${H}}}'>
const VALS = ${JSON.stringify(vals).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(process.argv[2], dc);
console.log("ok");
