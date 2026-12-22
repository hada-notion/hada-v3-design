// node gen-p66.cjs <out> — C-P66 시간 격자 칸(창 안 시간·직원 판, field kind 'slot') (대표 261215 · 흐름화면-01 §2 C-P58 시간·직원 판 · 끼움-좁은꼴-규칙 4-1)
// 그림 = 앱 원본 tools/menus/parts/field-lib.js(fieldSlot)의 칸 모양 그대로(칸 상태 색 = values.json 이름) — 시트는 상태 · 동작 · 선언 표. 창에서 열린 모습은 상담 잡기 창(C-P51)
const L = require("./parts-lib2.cjs"), fs = require("fs"), path = require("path");
const { card, ul, well, st, note, tbl, page } = L;
const VAL = JSON.parse(fs.readFileSync(path.join(__dirname, "values/values.json"), "utf8"));
VAL.강조 = Object.assign({}, VAL.강조, require("./values/accent-lib.cjs").accent(VAL));   /* 묶음 hex = 뜻 → 색(accent-lib) */
const c = (n) => { const v = VAL.색[n]; if (!v) throw new Error("값 이름 없음: " + n); return v; };
const acc = VAL.강조.강조;
const cell = (bg, extra = "") => `<span style="display:inline-block;width:22px;height:24px;border-radius:⟦값:모서리-작은⟧px;border:1px solid transparent;background-color:${bg};${extra}"></span>`;
const hatch = `background-image:repeating-linear-gradient(135deg,${c("회색-3")} 0,${c("회색-3")} 1px,transparent 1px,transparent 4px)`;
const ST = [
  ["빈 칸", cell(c("회색-1")), "누르면 시작 · 담당이 정해짐(막지 않음)", "흰 바탕 · 회색 테두리 없음"],
  ["점유(수업 · 상담)", cell(c("회색-3")), "누르면 고를 수 있음 + 아래 경고 줄 '○○ 시~시 수업과 겹칩니다'. 칸 위에 마우스를 올리면 이유 말풍선", "회색 3. 이유 = 부르는 쪽이 busy()로 넘긴 글"],
  ["휴가", cell(c("주황-2")), "같음(막지 않음) — 경고 줄에 '휴가'", "주황 2"],
  ["근무 아님", cell(c("회색-2"), hatch), "같음 — 경고 줄 '근무 시간이 아닙니다'", "빗금(근무 시각 밖 · 근무 없는 요일). work()가 null이면 모두 근무로 봄"],
  ["고른 구간", cell(acc), "시작 칸부터 길이만큼(30 · 40 · 60 · 90분 단추)이 강조색. 아래에 '담당 · 날짜 시작~끝' 한 줄", "강조"],
];
const c01 = card("01", "칸 상태 다섯 — 빈 · 점유 · 휴가 · 근무 아님 · 고른 구간", "줄 = 직원, 칸 = 시각(처음 30분 간격, 9~22시). 막지 않고 경고만(C-P58).",
  "색은 값 이름(회색 · 주황 · 강조). 점유 칸의 이유와 칸 시각은 말풍선(title)으로.",
  tbl(["칸", "모양", "누르면 · 올리면", "색 · 비고"], ST.map((r) => [r[0], r[1], r[2], r[3]]), [150, 70, 520, 520]));
const c02 = card("02", "동작 — 날 바꾸기 · 길이 · 키보드 · 경고", "창 안에서 한 칸으로 일시와 담당을 같이 고름(상담 잡기 창의 '일시 · 담당').",
  "끌어 늘이기는 없음 — 길이 단추로 대신(엔진 이벤트가 onMouseDown 중심). 키보드는 격자에 커서가 있을 때.",
  tbl(["동작", "방법", "결과"], [
    ["날 바꾸기", "‹ 오늘 날짜 (요일) › 단추", "보는 날이 바뀜. 고른 시각이 있으면 값의 날짜도 같이 바뀜"],
    ["시작 고르기", "빈 칸을 누름 / ←→(시각) ↑↓(직원) 로 옮긴 뒤 Enter", "값 = 'YYYY-MM-DDTHH:MM'(칸 id), 담당 = whoId 칸"],
    ["길이", "길이 단추 30분 · 40분 · 60분 · 90분(기본 40) — slot.lens로 켬. lens를 [] 로 주면 단추 없음(상담 잡기 창은 끔: 시작 시각만 고름)", "값 id~len = 분. 고른 구간 끝이 바뀜. 단추를 끄면 기본 길이(slot.len) 블록으로만 보임"],
    ["경고", "점유 · 휴가 · 근무 아님 칸을 고름", "아래 경고 줄 한 줄(주황). 저장은 막지 않음"],
    ["직원이 없을 때", "who가 비어 있음", "'고를 수 있는 직원이 없습니다' — 부르는 쪽이 slot을 안 넘기면 옛 일시 칸 + 담당 칸 그대로"],
  ], [150, 520, 590]));
const c03 = card("03", "좁은 꼴(보조창 · 휴대폰) — 규칙 4-1", "임계폭 679 하나. 날 하나 · 직원 하나씩 세로 시각 목록으로(끼움-좁은꼴-규칙 4-1 '시간 격자' 줄).",
  "아직 앱에 없음 — 지금은 격자가 가로로 스크롤. 좁은 꼴 부품 추가(규칙 6장 코드 5번)에서 같이 만듦.",
  tbl(["넓을 때", "좁은 꼴", "상태"], [["요일 · 직원 × 시각 칸 판(창 안)", "날 하나 · 직원 하나씩 세로 시각 목록. 길이 단추 그대로. 끌어 늘이기 없음", "앱에 없음(좁은 꼴 판에서)"]], [420, 640, 200]));
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P66", no: ["04", "05"], title: "confirm.fields[] — kind 'slot'",
  sources: ["tools/menus/parts/field-lib.js — fieldSlot(q, o, val) · fieldMake(kind 'slot')", "tools/parts/tpl/confirm-box.html — slot 블록(data-fd-slot)", "tools/menus/parts/shared-win-lib.js — winConsult o.slot(상담 잡기) · tools/menus/students/stu-block.js stuCnSlot(선언)"],
  check: [{ file: "tools/menus/parts/field-lib.js" }],
  note: "칸 종류 'slot' = confirm.fields[] 항목 { id, label, kind:'slot', slot:{…} }. 값은 세 곳에 나뉨: 칸 id = 시작 'YYYY-MM-DDTHH:MM' · id~len = 길이(분) · slot.whoId 칸 = 담당. busy · work · who는 함수 옵션이라 ?srv=1에서 원천만 서버 데이터로 바꿈(코드 같음). 끼움 · 창 공용 — 쓰는 창은 상담 잡기(winConsult)부터, 시간표 창은 2-8이 붙임.",
  vals: [
    ["slot.whoId", "글", "\"by\"", "고른 담당을 받는 다른 칸 id(없으면 담당 안 받음)"],
    ["slot.who", "글 배열 · 함수", "[\"양가윤\", \"박도현\"]", "줄 = 직원 이름. 함수면 그릴 때마다 읽음"],
    ["slot.day0", "글", "\"2026-12-16\"", "처음 보이는 날(없으면 값의 날짜 · 오늘)"],
    ["slot.from · slot.to", "수(시)", "9 · 22", "보이는 시각 범위(처음 9~21)"],
    ["slot.snap", "수(분)", "30", "칸 간격(분)"],
    ["slot.len · slot.lens", "수(분) · 배열", "40 · [30,40,60,90]", "처음 길이 · 길이 단추(빈 배열 [] = 단추 없음, 시작 시각만 고름)"],
    ["slot.busy", "함수", "(day, who) => [{ s, e, t, kind }]", "점유 칸: 시작 · 끝('HH:MM') · 말풍선 글 · 종류('class' 수업 · 'consult' 상담 · 'leave' 휴가). 읽는 자리 = 부르는 쪽"],
    ["slot.work", "함수", "(who, day) => [{ s, e }] | null", "근무 시각. 없으면(null) 모두 근무로 봄 — 근무 밖 칸은 빗금"],
  ] });
fs.writeFileSync(process.argv[2], page("C-P66 · 시간 격자 칸", "C-P66 · 시간 격자 칸 - 칸 상태 다섯 · 날 · 길이 · 키보드 · 선언 (새로 만듦)", "창 안에서 요일 · 직원 × 시각 칸으로 일시 · 담당을 한 번에 고름. 점유 · 휴가 · 근무 아님은 막지 않고 경고만.", [c01, c02, c03, tl].join("\n")));
console.log("ok");
