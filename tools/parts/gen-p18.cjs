// node gen-p18.cjs <out> [height] — C-P18 출결 부품 (출결 화면: 수업 > 출결·보강)
const L = require("./parts-lib.cjs");
const { A, INK, G, BD, LBD, LN, BG, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, ic, card, ul, well, st, note, errLine, toast, smallBtn, textBtn, page } = L;
const GRAY = "#4A4842", PUR = "#5B3499", PURB = "#ECE3F8";
// 상태 표 — 한 곳에서만 정함
const S = {
  N: { t: "미체크", bg: "#EFEEEB", ink: GRAY, dot: "transparent", dotInk: GRAY, g: "", bd: "1.5px dashed #8D8A82" },
  A: { t: "출석", bg: OKB, ink: OK, dot: "#2E9E57", dotInk: "#FFFFFF", g: "✓", bd: "0" },
  L: { t: "지각", bg: WARNB, ink: WARN, dot: "#C9721A", dotInk: "#FFFFFF", g: "!", bd: "0" },
  X: { t: "결석", bg: ERRB, ink: ERR, dot: "#D8483A", dotInk: "#FFFFFF", g: "×", bd: "0" },
};
const dot = (k, extra = "") => { const s = S[k]; return `<span style="width:16px;height:16px;box-sizing:border-box;border-radius:50%;border:${s.bd};background:${s.dot};color:${s.dotInk};display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;line-height:1;flex:none;${extra}">${s.g}</span>`; };
const chip56 = (k) => { const s = S[k]; return `<span style="width:56px;height:24px;box-sizing:border-box;border-radius:6px;background:${s.bg};color:${s.ink};font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex:none">${s.t}</span>`; };
const pill = (k, n) => { const s = S[k]; return `<span style="display:inline-flex;align-items:center;font-size:12px;font-weight:500;padding:3px 10px;border-radius:999px;background:${s.bg};color:${s.ink};white-space:nowrap">${s.t} ${n}</span>`; };
const tag = (t, c, bg) => `<span style="display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:4px;background:${bg};color:${c};font-size:11px;font-weight:700;white-space:nowrap;flex:none">${t}</span>`;
const bogang = tag("보강", PUR, PURB);
// 체크 칸(폭 100, 반 색 띠 + 옅은 바탕) — CardParts 체크 칸과 같은 모양
const cell = (name, k, o = {}) => `<div style="width:${o.w || 100}px;height:32px;box-sizing:border-box;border-radius:6px;background:${o.bg || INFOB};position:relative;overflow:hidden;display:flex;align-items:center;gap:4px;padding:0 6px 0 9px;${o.sel ? `box-shadow:0 0 0 2px ${A};` : ""}${o.flash ? "background:#FFF3D1;" : ""}"><span style="position:absolute;left:0;top:0;bottom:0;width:3px;background:#7FA0E0"></span><span style="flex:1;min-width:0;font-size:12px;font-weight:500;color:${INK};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</span>${o.dotHtml || dot(k, o.dotX || "")}</div>`;
const btn3 = (on, o = {}) => `<div role="group" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:${o.w || 300}px">${["A", "L", "X"].map((k) => { const s = S[k], y = on === k; return `<span style="height:44px;box-sizing:border-box;border-radius:8px;border:1px solid ${y ? s.ink : BD};background:${y ? s.bg : "#FFFFFF"};color:${y ? s.ink : INK};font-size:14px;font-weight:${y ? 700 : 500};display:flex;align-items:center;justify-content:center;gap:6px;${o.busy === k ? "opacity:.75;" : ""}">${o.busy === k ? ic("spin", 14, s.ink, 2) : ""}${s.t}</span>`; }).join("")}</div>`;
const saved = (mode) => ({
  idle: "",
  busy: `<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:${G}">${ic("spin", 14, G, 2)}저장 중</span>`,
  ok: `<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:${OK}"><span style="width:8px;height:8px;border-radius:50%;background:${OK}"></span>저장됨</span>`,
  err: `<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:${ERR}">${ic("alert", 14, ERR, 2)}저장 못 함</span>`,
}[mode]);
const asideHead = (mode) => `<div style="width:380px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:14px 16px;background:#FFFFFF;border:1px solid ${LBD};border-radius:10px"><div style="flex:1;line-height:1.4"><div style="font-size:16px;font-weight:700">예시 학생 B</div><div style="font-size:12px;color:${G}">16:00 중2 수학 A반 · 양가윤</div></div>${saved(mode)}</div>`;
const tbl = (hd, rows, ws) => `<div style="background:#FFFFFF;border:1px solid ${LBD};border-radius:10px;overflow:hidden;display:inline-flex;flex-direction:column"><div style="display:flex;background:${BG}">${hd.map((h, i) => `<div style="width:${ws[i]}px;box-sizing:border-box;padding:8px 12px;font-size:12px;font-weight:500;color:${G}">${h}</div>`).join("")}</div>${rows.map((r) => `<div style="display:flex;align-items:center;border-top:1px solid ${LN}">${r.map((c, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:9px 12px;font-size:13px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">${c}</div>`).join("")}</div>`).join("")}</div>`;
const pop = (inner, w = 320) => `<div style="width:${w}px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};padding:14px;display:flex;flex-direction:column;gap:10px;position:relative;z-index:100">${inner}</div>`;
const mkRow = (stc, stT, name, l1, l2, act) => `<div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-top:1px solid ${LN}"><span style="width:92px;flex:none;display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:500;color:${stc}"><span style="width:8px;height:8px;border-radius:50%;background:${stc}"></span>${stT}</span><div style="flex:1;line-height:1.5;min-width:0"><div style="font-size:14px;font-weight:500">${name}</div><div style="font-size:12px;color:${G}">${l1}</div>${l2 ? `<div style="font-size:12px;color:#2E2D29">${l2}</div>` : ""}</div>${act}</div>`;
const slot = (t, sub, on) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;border:1px solid ${on ? A : LBD};background:${on ? "#E8EDF8" : "#FFFFFF"}"><span style="width:16px;height:16px;box-sizing:border-box;border-radius:50%;border:${on ? `5px solid ${A}` : `1.5px solid ${BD}`};flex:none"></span><div style="flex:1;line-height:1.4"><div style="font-size:13px;font-weight:${on ? 700 : 500};color:${on ? A : INK}">${t}</div><div style="font-size:12px;color:${G}">${sub}</div></div></div>`;

const c01 = card("01", "출결 상태 4가지 — 한 표", "출결 화면 전부(체크 칸 · 목록 줄 · 보조창 3단추 · 반 요약 알약) · 학생 보조창 출결 기록 · 리포트.", "상태는 미체크 · 출석 · 지각 · 결석 4가지뿐. 이름은 \"미체크\" 하나로(\"미입력\"·\"–\" 쓰지 않음). 지각은 어디서나 주황 계열 — 체크 칸 동그라미도 주황.",
  well(tbl(["상태", "체크 칸 · 16px", "칩 · 56px", "알약", "바탕 / 글자"], ["N", "A", "L", "X"].map((k) => [`<b style="font-weight:500">${S[k].t}</b>`, dot(k), chip56(k), pill(k, k === "N" ? 0 : 2), `<span style="font-size:12px;color:${G}">${S[k].bg} / ${S[k].ink}${k === "N" ? "" : `<br>동그라미 ${S[k].dot}`}</span>`]), [70, 110, 90, 90, 160])) + ul([
    "색 + 기호(✓ ! ×) + 글자를 함께 — 색을 구분하기 어려워도 읽힘. 미체크는 회색 점선 빈 원.",
    "<b>바뀐 점</b>: 체크 칸 지각 동그라미 노랑(#E8B720·검은 !) → 주황(#C9721A·흰 !). 칩·단추·알약·카드는 이미 주황이라 한 곳만 어긋나 있었음.",
    "주황 글자 #8A4A0B는 C-P15 \"확인 필요\" 테두리와 같은 값 — 출결은 칩·바탕으로만, 확인 필요는 테두리로만 써서 섞이지 않게.",
  ]), true);

const c02 = card("02", "바꾸는 법 — 동그라미 · 3단추 · 전원 출석", "체크 칸(시간표 보기) · 목록 줄 · 보조창.", "동그라미를 누르면 미체크 → 출석 → 지각 → 결석 → 미체크. 이름 쪽을 누르면 보조창. 보조창 3단추는 고른 단추를 다시 누르면 미체크.",
  well([
    st("동그라미 순환", `<div style="display:flex;align-items:center;gap:6px">${["N", "A", "L", "X", "N"].map((k, i) => (i ? `<span style="color:${G};font-size:12px">→</span>` : "") + dot(k)).join("")}</div>${note("누르는 자리 = 동그라미 둘레 32px(손가락 기준). 칸 밖 이름은 보조창.")}`, 250),
    st("체크 칸", `<div style="display:flex;flex-direction:column;gap:6px">${cell("윤서진", "N")}${cell("김하나", "A")}${cell("박서준", "L", { sel: true })}${cell("이도윤", "X")}</div>`, 120),
    st("보조창 3단추 · 지각 고름", btn3("L", { w: 300 }) + note("고른 단추 다시 누름 = 미체크. 바로 저장(저장 단추 없음)."), 300),
  ].join("")) +
  well([
    st("전원 출석 단추", `<span style="width:300px;height:44px;box-sizing:border-box;border-radius:8px;border:1px solid ${OK};background:${OKB};color:${OK};font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center">전원 출석으로 체크</span>${note("<b>미체크인 학생만</b> 출석으로. 이미 지각·결석인 학생은 건드리지 않음. 미체크가 0명이면 단추 흐리게(누를 수 없음).")}`, 300),
    st("누른 뒤 토스트", toast("미체크 5명을 출석으로 체크했습니다", "되돌리기") + note("되돌리기 = 그 5명만 미체크로(Ctrl+Z 같음). 5초 뒤 사라짐."), 340),
  ].join("")), true);

const c03 = card("03", "저장 상태 — 체크 하나씩", "체크 칸 동그라미 · 보조창 3단추 · 보조창 머리.", "출결은 누를 때마다 그 학생 한 칸만 저장(C-P15 01과 같은 규칙). 저장 중은 0.4초 넘을 때만, 저장됨은 1.5초 뒤 사라짐. 실패하면 화면 값을 <b>앞 상태로 되돌리고</b> 알림.",
  well([
    st("동그라미 · 저장 중", cell("박서준", "L", { dotX: `box-shadow:0 0 0 2px #FFFFFF,0 0 0 3.5px ${G};opacity:.7` }) + note("둘레 회색 링(0.4초 넘을 때만)."), 150),
    st("동그라미 · 저장 못 함", cell("박서준", "A", { dotX: `box-shadow:0 0 0 2px #FFFFFF,0 0 0 3.5px ${ERR}` }) + note("앞 상태(출석)로 돌아가고 빨간 링. 링은 다시 누르거나 다시 시도할 때까지 남음."), 170),
    st("함께 뜨는 토스트", toast("박서준 출결을 저장하지 못했습니다", "다시 시도") + note("다시 시도 = 마지막으로 누른 값(지각)을 다시 보냄."), 340),
  ].join("")) +
  well([
    st("보조창 머리 · 4상태", `<div style="display:flex;flex-direction:column;gap:8px">${asideHead("idle")}${asideHead("busy")}${asideHead("ok")}${asideHead("err")}</div>${note("평소엔 비움. \"저장됨\"을 늘 띄워 두지 않음 — 눌러서 저장된 직후 1.5초만.")}`, 380),
    st("3단추 · 저장 중 → 저장 못 함", `<div style="display:flex;flex-direction:column;gap:10px">${btn3("L", { w: 360, busy: "L" })}${btn3("A", { w: 360 })}${errLine(`지각으로 저장하지 못했습니다 · <span style="font-weight:700;color:${A}">다시 시도</span>`)}</div>`, 360),
    st("전원 출석 · 일부 실패", `<div style="width:340px;box-sizing:border-box;padding:10px 12px;border-radius:8px;background:${ERRB};color:${ERR};font-size:12px;line-height:1.5;display:flex;align-items:center;gap:8px">${ic("alert", 14, ERR, 2)}<span style="flex:1">3명 저장 · <b>2명 저장 못 함</b>(예시 학생 C, D)</span><span style="font-weight:700;color:${A}">다시 시도</span></div>${note("보조창 반 요약 위에 띠. 실패한 학생 칸엔 03의 빨간 링. 다시 시도 = 실패한 학생만.")}`, 340),
  ].join("")) + ul([
    "연결이 끊기면(C-P13 연결 끊김 띠) 체크는 막지 않고 칸마다 \"저장 중\" 링으로 두었다가, 다시 연결되면 보냄. 1분 넘게 못 보내면 \"저장 못 함\"으로.",
    "\"동작 줄이기\"면 링·토스트 사라짐 전환 없이 바로 숨김.",
  ]), true);

const c04 = card("04", "두 사람이 같은 학생을 체크", "출결 화면을 여러 강사·관리자가 동시에 볼 때.", "C-P15 규칙 그대로: 먼저 저장된 값이 이김, 뒤 사람은 고름. 다른 학생끼리는 부딪히지 않음. 다른 사람이 바꾼 칸은 노랑 2초(방금 바뀜).",
  well([
    st("방금 바뀜", cell("이도윤", "L", { flash: true }) + note("마우스 올림: 박선생이 지각으로 바꿈 · 방금"), 150),
    st("3단추 아래 고르기", pop(`<div style="font-size:13px;font-weight:700;color:${WARN}">다른 사람이 먼저 체크했습니다</div><div style="font-size:12px;color:${G}">박선생 · 방금 · 내 값은 아직 저장되지 않았습니다</div><div style="display:flex;gap:8px;align-items:center">${chip56("L")}<span style="flex:1;font-size:12px;color:${G}">지금 값</span>${smallBtn("이 값으로", true)}</div><div style="display:flex;gap:8px;align-items:center">${chip56("X")}<span style="flex:1;font-size:12px;color:${G}">내 값</span>${smallBtn("결석으로 저장")}</div>`, 330), 340),
  ].join("")) + ul(["동그라미에서 부딪히면 팝오버 대신 칸이 지금 값으로 바뀌고 토스트 \"박선생이 먼저 지각으로 체크했습니다 · 내 값으로\"."]));

const c05 = card("05", "보강 — 상태가 아니라 꼬리표", "출결 체크 칸 · 목록 줄 · 보조창(보강 온 학생, 결석한 학생).", "보강은 5번째 출결 상태가 아님. 보강 수업에 온 학생 이름 옆에 보라 \"보강\" 꼬리표, 출결은 그대로 4가지로 체크. 결석으로 체크하면 보조창에 \"보강 필요\" 줄이 생김.",
  well([
    st("체크 칸 · 보강 온 학생", cell(`홍지민 ${bogang}`, "A", { w: 120 }) + note("폭이 모자라면 이름 말줄임, 꼬리표는 남김."), 140),
    st("목록 줄", `<div style="width:300px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid ${LN};background:#FFFFFF"><span style="flex:1;font-size:14px;font-weight:500;display:flex;align-items:center;gap:6px">홍지민 ${bogang}</span><span style="font-size:12px;color:${G}">12월 3일 결석분</span>${chip56("A")}</div>`, 300),
  ].join("")) +
  well(st("결석 체크 뒤 보조창", `<div style="width:380px;display:flex;flex-direction:column;gap:10px">${btn3("X", { w: 380 })}<div style="box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;background:#FFFFFF;padding:12px 14px;display:flex;align-items:center;gap:10px"><span style="display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:500;color:${ERR}"><span style="width:8px;height:8px;border-radius:50%;background:${ERR}"></span>보강 필요</span><span style="flex:1;font-size:12px;color:${G}">이 수업 결석분</span>${smallBtn("보강 배정", true)}${textBtn("보강 안 함", G)}</div></div>`)) + ul([
    "<b>바뀐 점</b>: CardParts 출석 셀의 \"보 보강\"(보라 상태)은 쓰지 않음 — 보라는 꼬리표에만. 리포트의 \"보강 출석\"은 꼬리표 + 출석.",
    "결석을 다시 출석·지각으로 바꾸면 \"보강 필요\" 줄도 사라짐(배정 전일 때만. 배정된 뒤면 묻기: \"잡아 둔 보강도 취소할까요?\").",
    "출결 목록 줄이 좁아지면 메모 칸부터 줄고 말줄임, 상태 칩은 폭 56 고정(border-box)이라 안 잘림(대표 261208 결정).",
  ]));

const c06 = card("06", "보강 배정", "출결 보조창 \"보강 배정\" · 보강 목록(수업 > 출결·보강).", "필요 → 예정 → 완료, 또는 보강 안 함(사유). 배정은 같은 과목의 다가오는 수업 후보에서 고르거나 따로 시간을 잡음.",
  well(`<div style="width:520px;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;overflow:hidden">${[
    mkRow(ERR, "필요", "고하준", "12월 3일 중2 수학 A반 결석", "보강 시간을 배정하세요", smallBtn("배정", true)),
    mkRow(INFO, "예정", "윤민준", "12월 1일 중3 영어 결석", "12월 9일 (수) 17:00 보강", smallBtn("원 수업 보기")),
    mkRow(OK, "완료", "김서연", "11월 26일 중2 수학 A반 결석", "12월 2일 (화) 보강 출석", ""),
    mkRow(G, "보강 안 함", "서시우", "11월 24일 중2 수학 A반 결석", "사유: 개인 사정", ""),
  ].join("")}</div>`, true) +
  well([
    st("배정 팝오버", pop(`<div style="font-size:14px;font-weight:700">고하준 보강 배정</div><div style="font-size:12px;color:${G}">12월 3일 중2 수학 A반 결석분</div>${slot("12월 8일 (월) 16:00 중2 수학 A반", "정규 수업에 함께 · 자리 2")}${slot("12월 9일 (화) 18:00 중2 수학 B반", "같은 진도 · 자리 1", true)}${slot("따로 시간 잡기", "날짜 · 시작 · 끝 · 담당")}<div style="display:flex;justify-content:flex-end;gap:8px">${textBtn("취소", G)}${smallBtn("배정", true)}</div>`, 360), 370),
    st("보강 안 함 · 사유", pop(`<div style="font-size:14px;font-weight:700">보강 안 함</div><div style="display:flex;flex-wrap:wrap;gap:6px">${L.chip("개인 사정", "on")}${L.chip("진도 따라옴", "rest")}${L.chip("환불·이월", "rest")}${L.chip("직접 적기", "more")}</div><div style="display:flex;justify-content:flex-end;gap:8px">${textBtn("취소", G)}${smallBtn("저장", true)}</div>`, 300), 310),
  ].join("")) + ul([
    "배정하면 그 수업 출결 화면에 학생이 꼬리표(05)와 함께 들어옴. 보강 수업에서 출석·지각 = 완료, 결석 = 다시 필요(원 결석분 그대로).",
    "저장 상태·실패는 03과 같음(팝오버 \"배정\" 단추에 저장 중 → 실패 시 팝오버 안 오류 줄 + 다시 시도).",
    "원본: WorkParts2 \"보강 상태 줄(L09·L10)\" — 메뉴(정리 전)에 있어 넘겨 보기에 안 나오던 것을 여기로 모음.",
  ]), true);

const c07 = card("07", "점검표 — 어디서 무엇을 맞췄나", "출결 화면 원본 Attendance.dc.html · CardParts · C-P15 01 · WorkParts2 대조(261208).", "앱에서 출결 화면을 만들 때 이 시트(C-P18)를 기준으로. 모양 세부(체크 칸 크기·반 머리 줄·목록 줄)는 CardParts 그대로.",
  well(tbl(["무엇", "있던 곳", "어긋남", "C-P18"], [
    ["지각 색", "CardParts 체크 칸 · 화면 동그라미", "동그라미만 노랑, 나머지 주황", "01 주황 통일"],
    ["미체크 이름", "CardParts 출석 셀", "\"미입력 –\" / 화면은 \"미체크\"", "01 미체크 하나로"],
    ["보강", "CardParts 출석 셀 · 화면 메모", "셀엔 5번째 상태(보라), 화면엔 메모 글", "05 꼬리표"],
    ["보강 배정", "WorkParts2(메뉴 정리 전)", "넘겨 보기에 없음, 배정 화면 없음", "06"],
    ["저장됨", "화면 보조창 머리", "늘 \"저장됨\" 고정 표시", "03 누른 직후 1.5초"],
    ["저장 실패", "없음(C-P15 01은 글 칸만)", "출결 실패·되돌림 없음", "03"],
    ["전원 출석", "CardParts · 화면", "이미 지각·결석인 학생 처리 없음", "02 미체크만"],
    ["동시 체크", "C-P15 02(글 칸)", "출결용 모양 없음", "04"],
  ], [140, 300, 340, 180])), true);

L.fs.writeFileSync(process.argv[2], page("C-P18 · 출결 부품", "C-P18 · 출결 부품 — 상태 · 저장 · 보강", "수업 > 출결·보강 화면에서 쓰는 부품을 한 곳에. 체크 칸·목록 줄·반 머리 줄 모양은 CardParts, 저장·동시 편집 규칙은 C-P15, 토스트·연결 끊김은 C-P13. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, c06, c07].join("\n"), process.argv[3] || 3000));
console.log("ok");
