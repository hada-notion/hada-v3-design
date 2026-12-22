// node gen-p23.cjs <out> [height] — C-P23 알림톡 미리보기 · 발송 확인 · 발송 결과 줄
const L = require("./parts-lib2.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, tag, pop, dialog: dialog0, dot, pill, tbl, btn, box2, page } = L;

const v = (t, k) => { const s = { fill: [SEL, INFO], name: [SEL, INFO], miss: [ERRB, ERR] }[k || "fill"]; return `<span style="background:${s[0]};color:${s[1]};border-radius:⟦값:모서리-작은⟧px;padding:0 4px">${k === "name" ? `#{${t}}` : t}</span>`; };
const sec = (t, lines) => `<div style="display:flex;flex-direction:column;gap:2px"><div style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:${GRAY}">[${t}]</div>${lines.map((x) => `<div style="font-size:13px;line-height:1.7">• ${x}</div>`).join("")}</div>`;
const phone = (o) => `<div style="width:${o.w || 300}px;box-sizing:border-box;border-radius:14px;background:#F2EFE6;padding:14px;display:flex;flex-direction:column;gap:8px"><div style="font-size:11px;color:${G}">알림톡 도착 · 예시학원</div><div style="border-radius:10px;background:⟦값:회색-1⟧;overflow:hidden;box-shadow:0 1px 3px rgba(31,30,27,.12)"><div style="padding:8px 14px;background:#FFE94A;font-size:12px;font-weight:⟦값:굵기-700⟧;color:${INK}">알림톡</div><div style="padding:14px;display:flex;flex-direction:column;gap:10px"><div style="font-size:15px;font-weight:⟦값:굵기-700⟧">${o.title}</div>${o.body}<div style="font-size:12px;color:${G};border-top:1px solid ${LN};padding-top:8px">문의: 예시학원 010-0000-0000</div></div></div></div>`;
const lessonBody = (k) => {
  const f = (a, n) => (k === "name" ? v(n, "name") : k === "miss" && n === "전달사항" ? v("값 없음", "miss") : v(a));
  return sec("기본 정보", [`학생: ${f("김서연", "학생이름")}`, `클래스: ${f("중2 수학 A반", "클래스")}`]) + sec("수업 정보", [f("12월 9일 (화) 17:00–18:30", "수업일정")]) + sec("전달 사항", [f("이번 주만 월 16:00에서 화 17:00으로 옮깁니다.", "전달사항")]);
};
const stHead = (t, b, extra) => `<div style="display:flex;align-items:center;gap:8px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧">${t}</span>${b}${extra || ""}</div>`;
const badge = (t, bg, c) => `<span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:⟦값:굵기-500⟧;background:${bg};color:${c};white-space:nowrap">${t}</span>`;

const c01 = card("01", "알림톡 미리보기 — 네 가지", "발송 확인 창 오른쪽 · 설정 > 알림톡(템플릿 보기) · 발송기록 보조창.",
  "카카오 말풍선 꼴(폭 300, 바탕 #F2EFE6, 머리 #FFE94A). 채워진 값은 옅은 파랑 바탕으로 \"어디가 바뀌는 칸인지\" 보이게. 템플릿 본문 구조는 원본 docs/알림톡-기준.md 그대로(제목 고정 · [구역] 마다 변수 하나).",
  well([
    st(stHead("지금 미리보기", badge("학생마다", INFOB, INFO)), phone({ title: "수업 일정 안내", body: lessonBody() })),
    st(stHead("설정 예시", badge("보내지 않음", "⟦값:회색-2|글자⟧", GRAY)), phone({ title: "수업 일정 안내", body: lessonBody("name") })),
    st(stHead("보낸 그때", badge("12월 8일 15:12 발송 완료", OKB, OK), `<span style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:${G}">${ic("lock", 12)}읽기 전용</span>`), phone({ title: "수업 일정 안내", body: lessonBody().replace(new RegExp(SEL, "g"), "transparent").replace(new RegExp(INFO, "g"), INK) })),
    st(stHead("빈 값", badge("이 학생은 못 보냄", ERRB, ERR)), phone({ title: "수업 일정 안내", body: lessonBody("miss") })),
  ].join("")) + ul([
    "실제 템플릿의 줄 앞 기호는 원본 기준 문서를 따름(이 시트는 기호 대신 점). 시트는 모양만 정함.",
    "보낸 그때 = 그 시각에 실제로 보낸 글 그대로(뒤에 템플릿·학생 값이 바뀌어도 안 바뀜). 채움 표시 없이 검정 글자.",
    "빈 값: 기본 문구가 정해진 구역은 기본 문구로 채우고, 정해지지 않은 필수 값만 빨강 \"값 없음\" — 그 학생은 발송에서 빠지고 이유가 적힘(02).",
  ]), true);

// 큰 창 머리 아래 선은 영역 경계 #E3E1DC(C-P17 · 점검 261208 E9), 아래 단추 줄 선은 행 선 그대로
const dialog = (...a) => dialog0(...a).replace(`border-bottom:1px solid ${LN}`, `border-bottom:1px solid ${LBD}`);

// 02 발송 확인 창
const who = (name, sub, kind) => {
  const k = { send: [OK, "발송 완료"], skip: [G, "이미 받음 · 건너뜀"], abs: [GRAY, "결석 · 제외"], no: [WARN, "연락처 없음 · 제외"] }[kind];
  return `<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-top:1px solid ${LN};${kind === "send" ? "" : `color:${G};`}${name === "김서연" ? "background:#F1F4FB;" : ""}"><span style="font-size:13px;font-weight:⟦값:굵기-500⟧;width:56px">${name}</span><span style="flex:1;font-size:12px;color:${G}">${sub}</span>${dot(k[0], k[1])}</div>`;
};
const memo = `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">수업 안내 메모 → 전달 사항 <span style="font-weight:⟦값:굵기-400⟧">· 50자, 비우면 구역째 빠짐</span></span><div style="min-height:44px;box-sizing:border-box;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;padding:10px 12px;font-size:13px;line-height:1.5">이번 주만 월 16:00에서 화 17:00으로 옮깁니다.</div><span style="font-size:11px;color:${G};text-align:right">24/50</span></div>`;
const confirm = dialog("수업 일정 안내 발송", `<div style="display:flex;gap:16px;align-items:flex-start"><div style="flex:1;display:flex;flex-direction:column;gap:10px;min-width:0"><div style="font-size:13px;line-height:1.6"><b>12월 9일 (화) 17:00 중2 수학 A반</b><br><span style="color:${G}">학부모 5명에게 보냅니다 · 제외 2 · 건너뜀 1</span></div>${memo}<div style="border:1px solid ${LBD};border-radius:⟦값:모서리-기본⟧px;overflow:hidden"><div style="padding:7px 10px;background:${BG};font-size:12px;color:${G}">받는 사람 8명</div>${[who("김서연", "어머니", "send"), who("윤민준", "어머니", "send"), who("고하준", "아버지", "send"), who("노서윤", "어머니", "send"), who("서시우", "어머니", "send"), who("권지우", "", "abs"), who("강하은", "", "no"), who("남궁도윤", "같은 일시로 받음", "skip")].join("")}</div></div><div style="display:flex;flex-direction:column;gap:8px;align-items:center">${phone({ title: "수업 일정 안내", body: lessonBody(), w: 280 })}<div style="display:flex;align-items:center;gap:8px">${btn("", "line", { icon: "left", px: 8 })}<span style="font-size:12px;color:${G}">1 / 5 · 김서연</span>${btn("", "line", { icon: "right", px: 8 })}</div></div></div>`,
  `<span style="flex:1;font-size:12px;color:${G}">보낸 뒤에는 되돌릴 수 없습니다</span>${L.textBtn("취소", G)}${btn("5명에게 발송", "pri", { icon: "send", h: 40, fs: 14 })}`, 760);
const c02 = card("02", "발송 확인 창", "수업·출결 [수업 안내 전송] · 대상 고르기(C-P22) 다음 · 리포트·수강료 안내 발송.",
  "발송은 늘 이 창의 파란 버튼 하나로만(예약·자동 발송 없음). 왼쪽 = 무엇을·누구에게(제외·건너뜀 이유 포함), 오른쪽 = 지금 고른 사람의 실제 미리보기. 가운데 큰 창 폭 760, 덮개 200. 머리 아래 선은 #E3E1DC(영역 경계, 앱 큰 창 머리와 같음).",
  well(st("확인 창", confirm), true) + ul([
    "받는 사람 줄을 누르면 오른쪽 미리보기가 그 사람으로 바뀜(‹ › 로도 넘김, 파랑 바탕 = 지금 보는 사람). 제외된 사람도 눌러 볼 수 있지만 버튼 숫자에는 안 셈.",
    "제외 이유는 정해진 것만: 결석(수업 안내만, 휴강 안내는 포함) · 연락처 없음 · 빈 값. 건너뜀 = 같은 일시로 이미 받은 사람(수업 시간이 바뀌면 다시 0부터).",
    "버튼 글자에 늘 사람 수(\"5명에게 발송\"). 0명이면 버튼 막힘 + 이유 한 줄. 누르면 버튼 자리 \"보내는 중…\" 후 창이 결과 줄(03)로 바뀜.",
    "메모는 이 수업에 저장됨(다음에 열면 남아 있음). 메모를 고치면 미리보기가 바로 바뀜.",
  ]), true);

// 03 결과 줄
// 받는 사람 한 줄 상태 = 서버가 정한 세 가지만(대표 확정 흐름 12 · 기획 64742700, 서버 판 95): 발송됨 · 오류(+ why 꼬리표) · 건너뜀(+ 사유 꼬리표). 보내는 중은 창이 요청 중일 때 단추 자리에서만 돌고 상태 칩은 없음(서버 기록이 고정이라 결과 미확인도 없음)
const RS = { ok: [OK, "발송됨"], fail: [ERR, "오류"], skip: [G, "건너뜀"] };
const rrow = (i, name, ph, msg, k, act) => { const s = RS[k]; return `<div style="display:flex;align-items:center;gap:12px;padding:9px 14px;border-top:1px solid ${LN};${k === "fail" ? "background:#FDF4F3;" : ""}"><span style="width:28px;height:28px;flex:none;border-radius:50%;background:${INFOB};color:${INFO};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:⟦값:굵기-700⟧">${i}</span><div style="width:110px;line-height:1.35;flex:none"><div style="font-size:14px;font-weight:⟦값:굵기-500⟧">${name}</div><div style="font-size:12px;color:${G}">${ph}</div></div><div style="flex:1;font-size:12px;color:${G};line-height:1.5;display:flex;align-items:center;gap:8px;flex-wrap:wrap">${msg}${act || ""}</div><span style="width:96px;flex:none;display:inline-flex;justify-content:flex-end;align-items:center;gap:5px;font-size:13px;font-weight:⟦값:굵기-500⟧;color:${s[0]}">${s[2] ? ic("spin", 13, s[0], 2) : `<span style="width:8px;height:8px;border-radius:50%;background:${s[0]}"></span>`}${s[1]}</span></div>`; };
const rhead = (o = {}) => `<div style="display:flex;align-items:center;gap:14px;padding:12px 14px;background:${BG};font-size:13px;flex-wrap:wrap"><b style="font-size:14px">5명 중</b>${dot(OK, "발송됨 2")}${dot(ERR, "오류 1")}${dot(G, "건너뜀 2")}<span style="flex:1"></span>${o.btn || btn("오류만 다시 보내기", "line")}</div>`;
const results = box2(rhead() + [
  rrow(1, "김서연", "010-0000-0001", "12월 8일 15:12 · 수업 일정 안내", "ok"),
  rrow(2, "윤민준", "010-0000-0002", "12월 8일 15:12 · 수업 일정 안내", "ok"),
  rrow(3, "고하준", "010-0000-0003", tag("받는 번호 오류", ERR, ERRB) + " 번호를 고친 뒤 이 사람만 다시 보낼 수 있습니다", "fail", L.textBtn("번호 수정")),
  rrow(4, "권지우", "-", tag("결석", G, "⟦값:회색-2|글자⟧") + " 수업 안내는 결석한 학생에게 안 보냄", "skip"),
  rrow(5, "남궁도윤", "010-0000-0008", tag("이미 받음", G, "⟦값:회색-2|글자⟧") + " 같은 일시 안내를 12월 8일 14:50에 받음", "skip"),
].join(""), 860);
const c03 = card("03", "발송 결과 줄", "발송 확인 창이 끝난 뒤 그 자리 · 발송기록 보조창 · 수업 안내 현황.",
  "한 사람 한 줄. 오른쪽 끝에 상태(점 + 글자, 폭 96 고정), 가운데에 이유와 할 일 하나. 오류 줄은 옅은 빨강 바탕.",
  well(results, true) + ul([
    "상태 세 가지(서버 값 그대로): 발송됨(초록) · 오류(빨강, 이유는 꼬리표) · 건너뜀(회색, 사유는 꼬리표 — 결석 · 연락처 없음 · 이미 받음 · 막음). 색만으로 구분하지 않고 글자를 늘 같이. 묶음 줄(받는 사람 둘 이상)만 \"일부 발송\"을 쓰고, 보내는 중은 창이 요청 중일 때 단추 자리에서만 돎(상태 칩 없음).",
    "서버 기록은 고정이라 나중에 바뀌지 않음 — \"결과 확인 중\" · \"결과 확인\" 단추는 없음. 수강료 안내: 학생 상태 \"다시 안내 필요\" = \"발송 전\" 칩 + 회색 꼬리말 \"청구 바뀜 — 다시 안내\".",
    "오류 사유는 정해진 말로: 받는 번호 오류 · 템플릿 막힘 · 잔액 부족 · 그 밖(문자 업체가 준 말 그대로). 담당이 고칠 수 있는 것만 할 일 버튼.",
    "번호는 늘 010-0000-xxxx 꼴 예시. 실제 화면은 학부모 번호 끝 4자리만 보이고 나머지는 가림.",
  ]), true);

// 04 재발송
const c04 = card("04", "다시 보내기", "결과 머리 오른쪽.", "\"오류만 다시 보내기\"는 오류가 난 사람 줄에만(다시 보내기는 오류 줄에만 둠). 누르면 작은 확인 팝오버 — 여기서도 사람 수를 보여 줌.",
  well([
    st("오류만 있음", `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">${btn("오류만 다시 보내기", "line")}${pop(`<div style="font-size:14px;font-weight:⟦값:굵기-700⟧">1명에게 다시 보냅니다</div><div style="font-size:12px;color:${G};line-height:1.6">고하준 · 받는 번호를 고친 뒤 보냅니다. 성공한 4명에게는 다시 가지 않습니다.</div><div style="display:flex;justify-content:flex-end;gap:8px">${L.textBtn("취소", G)}${btn("1명에게 발송", "pri")}</div>`, 300)}</div>`),
    st("모두 발송됨", `<div style="display:flex;flex-direction:column;gap:6px">${pill(OKB, OK, "5명 모두 발송됨")}${note("다시 보내기 버튼 없음")}</div>`),
  ].join("")));

// 05 발송 버튼·현황 줄
const sendBtn = (t, kind, sent) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:6px;border:1px solid ${kind === "off" ? LN : sent ? BD : A};background:${kind === "off" ? LN : sent ? "⟦값:회색-1|글자⟧" : A};color:${kind === "off" ? PH : sent ? INK : "⟦값:회색-1|글자⟧"};font-size:13px;font-weight:${sent || kind === "off" ? 500 : 700};display:inline-flex;align-items:center;gap:6px;white-space:nowrap">${ic("send", 14)}${t}</span>`;
const line = (b, hint, mut) => `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:⟦값:모서리-기본⟧px;width:440px;box-sizing:border-box"><span style="font-size:12px;color:${G};width:96px;flex:none">수업 일정 안내</span>${b}<span style="font-size:12px;color:${mut ? G : INK}">${hint}</span></div>`;
const c05 = card("05", "발송 버튼 · 현황 줄", "수업·출결 보조창 [정보] 수업 안내 · 리포트·수강료 줄.", "버튼 하나 + 현황 한 줄. 버튼 글자에 아직 안 받은 사람 수. 모두 받았으면 흰 버튼 \"재발송\"(누르면 02 창, 기본 대상 0명 — 직접 고름).",
  well([
    st("발송 전", line(sendBtn("수업 안내 전송 · 5명"), "발송 전 · 제외 2명", true)),
    st("일부 발송", line(sendBtn("수업 안내 전송 · 2명"), "안내 3/5명 · 제외 2명")),
    st("발송 완료", line(sendBtn("재발송", "", true), `<span style="color:${OK}">안내 5/5명 완료</span> · 제외 2명`)),
    st("보낼 사람 없음", line(sendBtn("수업 안내 전송", "off"), "보낼 학생이 없습니다(모두 결석·연락처 없음)", true)),
  ].join(""), true) + ul([
    "템플릿은 수업 구분을 따라 자동: 정규 = 수업 일정 안내, 보강 = 보강 수업 안내, 휴강 = 휴강 안내. 이 주만 옮긴 정규 수업도 수업 일정 안내(C-P25).",
    "수업 날짜·시간이 바뀌면 현황이 0부터 다시(같은 일시로 받은 사람만 건너뜀).",
  ]));

// 06 원본
const c06 = card("06", "어디서 뗐나", "정리 기록.", "WorkParts1(C-P09) \"알림톡 메시지 미리보기(N04·T06·N06)\" · \"대상 전환·발송\" · \"발송 대상·결과 줄(N04·N05·N06·X11)\"을 떼어 공용으로.",
  tbl(["무엇", "전(WorkParts1)", "지금(C-P23)"], [
    ["본문", "변경 전·변경 후 줄", "원본 템플릿 구역([기본 정보]·[수업 정보]·[전달 사항])"],
    ["대상 넘김", "‹ 1/8 › + 전체 폭 버튼", "확인 창 안 — 받는 사람 목록 + 미리보기"],
    ["제외", "제외 1(이유 없음)", "건너뜀 + 사유 꼬리표(결석·연락처 없음·이미 받음·막음)"],
    ["재발송", "실패만 재발송", "오류 줄에만 · 확인 팝오버"],
    ["발송 버튼", "없음", "버튼 + 현황 줄 4상태(관리 앱 수업 안내 그대로)"],
  ], [90, 180, 260]));

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P23", no: ["07", "08"], title: "asSendBtn(s) — 발송 확인 창 · 결과",
  sources: ["tools/menus/parts/aside-lib.js — asSendBtn(s): 발송 확인 창 선언(받는 사람 · 경고 줄 · 보내기 · 이력 쓰기)", "tools/menus/report/send-lib.js — rpBulk · rpSendWrap(줄 · 일괄 막대에 붙이기) · rpNotifOn(설정 알림 스위치 읽기)", "tools/menus/parts/core/03-js.txt — sendLogRead · sendLogAdd(발송 이력 hada-v3-sendlog)", "tools/menus/settings/notif-extra.cjs — 알림톡 템플릿 목록(이름 · 구분 · 코드 · 본문 첫 줄)"],
  check: [{ file: "tools/menus/parts/aside-lib.js" }, { file: "tools/menus/report/send-lib.js" }, { file: "tools/menus/parts/core/03-js.txt" }],
  notAvail: ["01 카카오 말풍선 미리보기(채워진 값 파랑 바탕 · 빈 값 '값 없음') · 03 결과 줄 상태 3가지(발송됨 · 오류 · 건너뜀 + 꼬리표) · 04 '오류만 다시 보내기' 팝오버 · 05 현황 줄 — 앱에 이 모양을 그리는 부품 없음. 앱의 발송 확인 창은 받는 사람 목록 + 보낼 내용 글 + 경고 줄만(시험 모드: 실제로 안 보냄). 결과 상태 이름은 서버 값(판 95) · 흐름 12 그대로"],
  note: "그림 중 앱에 있는 것은 02 발송 확인 창의 뼈대. 값은 asSendBtn의 인자 s와 받는 사람 한 줄 to[] 항목.",
  vals: [
    ["kind", "글", "\"알림톡\"", "발송 구분. 확인 창 제목 '‹kind› 게시' · 발송 이력 거르기에 씀"],
    ["to", "목록", "[{ name:\"예시 학생\", tel:\"010-0000-0021\", body:\"…\" }]", "받는 사람들. name 이름 · tel 연락처(없으면 '연락처 없음' 경고 · 실패로 표시) · body 그 사람 글 · source 보낸 곳 이름 · warn 부르는 쪽 경고 글 · block 막음 사유(보내지 않음)"],
    ["body", "글", "\"보낼 내용\"", "모두에게 같은 글(받는 사람 body가 있으면 그 사람 글이 먼저). 둘 다 비면 '보낼 내용이 아직 비어 있습니다'로 막힘"],
    ["max", "숫자", "100", "한 번에 보낼 최대 건수(기본 50). 넘으면 '나머지 ○건은 한 번 더' 경고 줄"],
    ["label · off · enabled", "글 · 참거짓", "label \"알림톡 발송\" · enabled false", "단추 글 · 막는 이유 글(있으면 단추 막힘) · false면 '알림톡 설정이 꺼져 있음…'으로 막힘(설정 알림 스위치 rpNotifOn)"],
    ["test", "참거짓", "true", "시험 모드(기본 참): 실제로 안 보내고 이력에 '시험'으로 남김"],
    ["source", "글", "\"리포트\"", "보낸 곳 이름(받는 사람마다 다르면 to[].source). 같은 곳 · 같은 사람에게 이미 보낸 기록이 있으면 '이미 발송' 경고"],
    ["sendOne(x, ctx)", "함수", "(x, ctx) => ({ ok:true } | { ok:false, why:'받는 번호 오류' })", "서버 연결 때 한 사람 보내기. 없으면 tel 있으면 성공 · 없으면 '연락처 없음' 실패. 결과 { ok, why, res }"],
    ["onSent(res)", "함수", "(res) => … res.sent", "끝난 뒤 부르는 쪽 저장(성공한 받는 사람 목록 res.sent). 일괄 막대는 rpBulk(label, can, mk, done)가 이 값을 만듦"],
    ["발송 이력 한 줄", "묶음", "{ at, kind, to, source, state:'발송 완료', test, by, req }", "sendLogAdd가 hada-v3-sendlog에 씀(최근 500건). 발송 이력 화면이 같이 읽음"],
  ] });

L.fs.writeFileSync(process.argv[2], page("C-P23 · 알림톡 미리보기 · 발송 결과", "C-P23 · 알림톡 — 미리보기 · 발송 확인 · 결과 줄", "학부모 알림톡을 보내는 모든 곳의 공용 부품. 대상 고르기는 C-P22, 토스트는 C-P0B. 발송은 담당자가 확인 창 버튼을 눌러야만(예약·자동 없음). 예시 이름·번호만 사용.", [c01, c02, c03, c04, c05, c06, tl].join("\n"), process.argv[3] || 3000));
console.log("ok");
