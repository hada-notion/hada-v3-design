// node gen-p25.cjs <out> [height] — C-P25 보강 배정 흐름(보강 시간 · 여러 반) · 정규 수업 이 주만 옮기기
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, PUR, PURB, CL, ic, card, ul, well, st, note, tag, pop, dialog, dot, pill, tbl, btn, radio, box2, dateIn, page } = L;

const mk = tag("보강", PUR, PURB), mv = tag("이 주만 옮김", INFO, INFOB);
const cls = (t, c) => `<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:${G};white-space:nowrap"><span style="width:6px;height:6px;border-radius:⟦값:모서리-둥근⟧px;background:${CL[c][1]}"></span>${t}</span>`;
const stu = (n, t, c) => `<span style="display:inline-flex;align-items:center;gap:6px;height:26px;box-sizing:border-box;padding:0 8px;border-radius:6px;background:#FFFFFF;border:1px solid ${LBD};font-size:12px;font-weight:500;white-space:nowrap">${n}${cls(t, c)}</span>`;
const seats = (n, max) => `<span style="display:inline-flex;gap:3px">${Array.from({ length: max }, (_, i) => `<span style="width:10px;height:10px;border-radius:⟦값:모서리-둥근⟧px;${i < n ? `background:${PUR};` : `border:1.5px solid ${BD};box-sizing:border-box;`}"></span>`).join("")}</span>`;
const slot = (o) => {
  const full = o.n >= o.max, past = o.past;
  return `<div style="width:${o.w || 360}px;box-sizing:border-box;border:1px solid ${o.on ? A : LBD};${o.on ? `box-shadow:0 0 0 3px ${RING};` : ""}border-radius:10px;background:${past ? BG : "#FFFFFF"};padding:12px 14px;display:flex;flex-direction:column;gap:8px;${past ? "opacity:.6;" : ""}"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:14px;font-weight:700;flex:1">${o.d}</span>${seats(o.n, o.max)}<span style="font-size:12px;font-weight:500;color:${full ? ERR : PUR}">${full ? "가득 참" : `${o.n}/${o.max}`}</span></div><div style="font-size:12px;color:${G}">${o.sub}</div>${o.list ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${o.list}</div>` : ""}${o.act ? `<div style="display:flex;justify-content:flex-end">${o.act}</div>` : ""}</div>`;
};
const need = (n, sub, on) => `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-top:1px solid ${LN};${on ? `background:#F1F4FB;box-shadow:inset 3px 0 0 ${A};` : ""}">${dot(ERR, "필요", 52)}<div style="flex:1;line-height:1.4"><div style="font-size:13px;font-weight:500">${n}</div><div style="font-size:12px;color:${G}">${sub}</div></div></div>`;

// 01 보강 시간 — 여러 반 · 선착순
const left = box2(`<div style="padding:10px 12px;font-size:13px;font-weight:700;background:${BG}">보강 필요 4명</div>${need("고하준", "12월 3일 중2 수학 A반 결석", true)}${need("권지우", "12월 4일 중3 영어 결석")}${need("노서윤", "12월 5일 고1 과학 결석")}${need("서시우", "12월 3일 중2 수학 A반 결석")}`, 300);
const right = `<div style="display:flex;flex-direction:column;gap:10px">${slot({ d: "12월 12일 (토) 10:00–12:00", n: 2, max: 4, sub: "보강 시간 · 담당 양가윤 · 클래스 없음(여러 반)", list: stu("김서연", "중2 수학 A반", "green") + stu("윤민준", "중3 영어", "purple"), act: btn("고하준 배정", "pri"), on: true })}${slot({ d: "12월 12일 (토) 13:00–14:00", n: 3, max: 3, sub: "보강 시간 · 담당 윤세아", list: stu("남궁도윤", "고1 과학", "blue") + stu("강하은", "중3 영어", "purple") + stu("서지안", "중2 수학 A반", "green") })}${slot({ d: "12월 5일 (금) 18:00–19:00", n: 2, max: 4, sub: "지난 보강 시간", past: true })}</div>`;
const c01 = card("01", "보강 시간 — 여러 반 학생 · 선착순", "수업 > 출결·보강 > 보강 탭 · 출결 보조창 \"보강 배정\"(출결) 팝오버의 \"보강 시간\" 묶음.",
  "보강 시간 = 클래스를 비운 수업(매뉴얼 6-7-2). 반이 달라도 같은 시간에 들어오고, 정원까지 먼저 배정한 순서로 참. 왼쪽에서 보강 필요 학생을 고르고 오른쪽 보강 시간 카드의 \"배정\"을 누름.",
  well(`<div style="display:flex;gap:16px;align-items:flex-start">${left}${right}</div>`, true) + ul([
    "자리 표시: 정원만큼 네모(10px), 찬 자리 보라 채움 + \"2/4\". 가득 차면 빨강 \"가득 참\", 배정 버튼 없음. 지난 보강 시간은 옅게(60%) 맨 아래.",
    "카드 안 학생 칩에 그 학생의 반(작은 색 네모 + 반 이름) — 여러 반이 섞인 것을 한눈에.",
    "배정하면 학생이 그 보강 시간 출결에 보강 꼬리표(출결)와 함께 들어가고, 왼쪽 줄은 \"예정\"으로 바뀌어 목록 아래로 내려감. 토스트 \"고하준을 12월 12일 10:00 보강에 배정했습니다 · 되돌리기\".",
    "두 사람이 같은 마지막 자리를 동시에 누르면 먼저 저장된 쪽만 들어가고, 나중 쪽은 \"방금 자리가 찼습니다\" + 다른 보강 시간을 보여 줌(C-P15 먼저 고침 규칙).",
  ]), true);

// 02 배정 팝오버 — 출결 배정 팝오버에 보강 시간 묶음 더함
const opt = (t, sub, on, extra) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;border:1px solid ${on ? A : LBD};background:${on ? SEL : "#FFFFFF"}">${radio(on)}<div style="flex:1;line-height:1.4"><div style="font-size:13px;font-weight:${on ? 700 : 500};color:${on ? A : INK}">${t}</div><div style="font-size:12px;color:${G}">${sub}</div></div>${extra || ""}</div>`;
const grp = (t) => `<div style="font-size:11px;font-weight:700;color:${G};margin-top:2px">${t}</div>`;
const c02 = card("03", "보강 배정 팝오버 — 고를 곳 세 묶음", "출결 보조창 \"보강 배정\" · 보강 필요 줄 \"배정\".",
  "출결 배정 팝오버를 묶음으로 나눔: 같은 진도 정규 수업 · 보강 시간(여러 반) · 따로 시간 잡기. 보강 시간은 자리 수를 같이 보여 줌.",
  well(pop(`<div style="font-size:14px;font-weight:700">고하준 보강 배정</div><div style="font-size:12px;color:${G};margin-top:-6px">12월 3일 중2 수학 A반 결석분</div>${grp("같은 진도 정규 수업")}${opt("12월 8일 (월) 16:00 중2 수학 A반", "정규 수업에 함께 · 자리 2")}${grp("보강 시간 · 여러 반")}${opt("12월 12일 (토) 10:00 보강 시간", "양가윤 · 2/4", true, seats(2, 4))}${opt("12월 12일 (토) 13:00 보강 시간", "윤세아 · 가득 참", false, `<span style="font-size:12px;color:${ERR}">가득 참</span>`).replace("border-radius:8px;border:1px", "border-radius:8px;opacity:.5;border:1px")}${grp("없으면")}${opt("따로 시간 잡기", "새 보강 시간을 만들고 배정(04)")}<div style="display:flex;justify-content:flex-end;gap:8px">${L.textBtn("취소", G)}${btn("배정", "pri")}</div>`, 380)) + ul([
    "묶음 머리 11px·700 회색. 가득 찬 보강 시간은 흐리게 두고 고를 수 없음(왜 없는지 보이게).",
    "보강 시간이 하나도 없으면 그 묶음째 숨기고 \"따로 시간 잡기\"만.",
  ]));

// 03 이 주만 옮기기 — 흐름
const menu = pop(`<div style="display:flex;flex-direction:column;gap:2px;margin:-8px">${[["move", "이 주만 옮기기", "이번 수업만 다른 날·시간으로", true], ["ban", "휴강", "이번 수업 쉼"], ["repeat", "매주 바꾸기", "클래스 시간표에서 — 다음 주부터 모두"]].map(([i, t, s, hv]) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;${hv ? "background:#F1F4FB;" : ""}">${ic(i, 16, hv ? A : G)}<div style="flex:1;line-height:1.4"><div style="font-size:13px;font-weight:500">${t}</div><div style="font-size:11px;color:${G}">${s}</div></div></div>`).join("")}</div>`, 260);
const movePop = pop(`<div style="font-size:14px;font-weight:700">이 주만 옮기기</div><div style="font-size:12px;color:${G};margin-top:-6px">중2 수학 A반 · 원래 12월 7일 (월) 16:00–17:30</div><div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:500;color:${G}">새 날짜 · 시간</span><div style="display:flex;align-items:center;gap:6px">${dateIn("12월 8일 (화)", { w: 150, focus: true })}${dateIn("17:00", { w: 84 }).replace(/<svg[\s\S]*?<\/svg>/, ic("clock", 14, G))}<span style="color:${G}">-</span>${dateIn("18:30", { w: 84 }).replace(/<svg[\s\S]*?<\/svg>/, ic("clock", 14, G))}</div><span style="font-size:11px;color:${G}">길이는 원래대로 1시간 30분 · 날짜 칸에서 ${KS("Tab")} = 시간</span></div><div style="display:flex;align-items:center;gap:6px;font-size:12px;color:${OK}">${ic("check", 14, OK, 2)}담당·학생 모두 이 시간 비어 있음</div><div style="display:flex;justify-content:flex-end;gap:8px">${L.textBtn("취소", G)}${btn("옮기기", "pri")}</div>`, 380);
const askBand = `<div style="width:420px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;background:#FFFFFF;padding:12px 14px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="width:8px;height:8px;border-radius:50%;background:${OK}"></span><b style="font-weight:500;flex:1">12월 8일 (화) 17:00으로 옮겼습니다</b>${mv}</div><div style="font-size:12px;color:${G};line-height:1.6">학부모에게 수업 일정 안내를 발송하시겠습니까? 원래 시간은 전달 사항에 들어갑니다.</div><div style="display:flex;justify-content:flex-end;gap:8px">${L.textBtn("나중에", G)}${btn("안내 미리보기 · 6명", "pri", { icon: "send" })}</div></div>`;
const arrow = `<span style="align-self:center;color:${PH};font-size:20px">→</span>`;
const c03 = card("02", "정규 수업 이 주만 옮기기", "캘린더 수업 블록 오른쪽 누름·보조창 \"일정 바꾸기\" · 목록 줄 메뉴.",
  "한 번에 한 수업만. 옮겨도 같은 수업(출석·진도·리포트가 그대로 이어짐) — 휴강 + 보강으로 나눠 만들지 않음. 저장한 뒤에 알림톡을 물음(발송은 담당자가 확인 창에서만).",
  well(`<div style="display:flex;gap:14px;align-items:flex-start">${st("1 메뉴", menu, 260)}${arrow}${st("2 새 날짜·시간", movePop, 380)}${arrow}${st("3 저장 뒤 — 알림톡 물음", askBand, 420)}</div>`, true) + well(`<div style="display:flex;gap:14px;align-items:flex-start">${st("4 \"안내 미리보기\" → C-P23 02 확인 창(메모 미리 채움)", `<div style="width:420px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;background:#FFFFFF;padding:12px 14px;display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:500;color:${G}">수업 안내 메모 → 전달 사항</span><div style="border:1px solid ${A};box-shadow:0 0 0 3px ${RING};border-radius:8px;padding:10px 12px;font-size:13px">이번 주만 월 16:00에서 화 17:00으로 옮깁니다.</div><span style="font-size:11px;color:${G}">템플릿: 수업 일정 안내(원래 템플릿 그대로) · 담당자가 고칠 수 있음</span></div>`, 420)}${arrow}${st("5 캘린더 — 계획과 비교 켰을 때(C-P24 02)", `<div style="display:flex;gap:8px">${["월 7", "화 8"].map((d, i) => `<div style="width:150px;display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:500;text-align:center">${d}</span>${i ? `<div style="height:22px"></div><div style="height:70px;box-sizing:border-box;background:${CL.green[0]};border-radius:6px;position:relative;padding:6px 8px 6px 11px;display:flex;flex-direction:column;gap:2px"><span style="position:absolute;left:0;top:0;bottom:0;width:3px;background:${CL.green[1]}"></span><span style="font-size:12px;font-weight:700">중2 수학 A반</span><span style="font-size:11px;color:${G}">17:00–18:30</span><div>${mv}</div></div>` : `<div style="height:70px;box-sizing:border-box;border:1.5px dashed ${BD};border-radius:6px;padding:6px 8px"><div style="font-size:12px;color:${G}">중2 수학 A반</div><div style="font-size:11px;color:${G}">화 17:00로 옮김</div></div>`}</div>`).join("")}</div>`)}</div>`, true) + ul([
    "메뉴 세 줄만: 이 주만 옮기기 · 휴강 · 매주 바꾸기(클래스 시간표로 감). \"보강 추가\"는 이 메뉴에 두지 않음 — 보강은 결석한 학생에서 시작(01·03).",
    "새 날짜는 C-P19 한 날짜 팝오버, " + KS("Tab") + "으로 시간 칸. 시작을 바꾸면 끝은 원래 길이만큼 따라감(끝을 직접 바꾸면 그대로).",
    "옮긴 뒤 3의 줄은 보조창 맨 위에 남음(닫기 전까지). \"나중에\"를 눌러도 보조창 수업 안내 줄(C-P23 05)에서 언제든 보냄.",
    "알림톡 템플릿은 수업 일정 안내 — 휴강 안내·보강 수업 안내를 보내지 않음. 메모는 \"이번 주만 {원래 요일 시각}에서 {새 요일 시각}으로 옮깁니다.\"로 미리 채움.",
  ]), true);

// 04 따로 시간 잡기 — 보강 시간 추가
const fieldRow = (lab, inner) => `<div style="display:flex;align-items:center;gap:10px"><span style="width:52px;flex:none;font-size:12px;font-weight:500;color:${G}">${lab}</span>${inner}</div>`;
const sel = (t, w = 150) => `<span style="height:36px;width:${w}px;box-sizing:border-box;padding:0 10px;border:1px solid ${BD};border-radius:8px;display:inline-flex;align-items:center;justify-content:space-between;font-size:13px;background:#FFFFFF">${t}<span style="font-size:10px;color:${G}">▾</span></span>`;
const c04 = card("04", "보강 시간 추가", "03 \"따로 시간 잡기\" · 보강 탭 \"+ 보강 시간\".", "클래스 칸 없음(비움 = 여러 반). 날짜·시작·끝·담당·정원 다섯 칸만. 만들면서 고른 학생이 있으면 바로 첫 자리에 배정.",
  well(pop(`<div style="font-size:14px;font-weight:700">새 보강 시간</div>${fieldRow("날짜", dateIn("12월 13일 (일)", { w: 160 }))}${fieldRow("시간", `<span style="display:inline-flex;align-items:center;gap:6px">${dateIn("10:00", { w: 84 }).replace(/<svg[\s\S]*?<\/svg>/, ic("clock", 14, G))}<span style="color:${G}">-</span>${dateIn("11:00", { w: 84 }).replace(/<svg[\s\S]*?<\/svg>/, ic("clock", 14, G))}</span>`)}${fieldRow("담당", sel("양가윤"))}${fieldRow("정원", `<span style="display:inline-flex;align-items:center;gap:6px">${btn("", "line", { icon: "minus", px: 8 })}<span style="width:28px;text-align:center;font-size:14px;font-weight:700">4</span>${btn("", "line", { icon: "plus", px: 8 })}</span>`)}<div style="display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:8px;background:${PURB};color:${PUR};font-size:12px">${ic("users", 14, PUR, 2)}클래스 없음 · 여러 반 학생이 들어옵니다</div><div style="display:flex;justify-content:flex-end;gap:8px">${L.textBtn("취소", G)}${btn("만들고 고하준 배정", "pri")}</div>`, 340)) + ul([
    "정원 기본 4, 1~20. 담당 기본 = 결석한 수업의 담당.",
    "같은 담당이 그 시간에 다른 수업이 있으면 시간 칸 아래 주황 한 줄(05). 저장은 됨.",
  ]));

// 05 겹침 · 막힘
const warnLine = (t) => `<div style="display:flex;align-items:flex-start;gap:6px;font-size:12px;color:${WARN};line-height:1.5">${ic("alert", 14, WARN, 2)}<span>${t}</span></div>`;
const c05 = card("05", "겹침 · 막힘", "02 새 날짜·시간 칸 아래 · 04 시간 칸 아래.", "겹침은 경고(주황)만 하고 저장은 됨 — 실제로 겹쳐도 되는 경우가 있어서. 막는 것은 원래와 같은 시간 하나(빨강).",
  well([
    st("경고 — 담당 겹침", warnLine("양가윤 선생님이 이 시간 고1 과학 수업이 있습니다")),
    st("경고 — 학생 겹침", warnLine("학생 2명(윤민준·서시우)이 이 시간 다른 수업이 있습니다 · 보기")),
    st("막힘 — 같은 날 같은 시간", L.errLine("원래 시간과 같습니다. 다른 날짜나 시간을 골라 주세요.")),
    st("잡음 — 출결을 이미 체크함", warnLine("8명 중 3명 출결이 체크된 수업입니다 · \"옮기기\"를 누르면 어떻게 할지 고릅니다(06)")),
  ].join(""), true) + ul([
    "경고 줄의 \"보기\" = 겹치는 학생 이름과 그 수업을 작은 팝오버로.",
    "출결 체크는 경고만 하고 넘기지 않음 — \"옮기기\"를 누르는 순간 06 창으로 한 번 잡음(대표 261208).",
    "이미 수업 일정 안내를 보낸 수업을 다시 옮기면 02-3의 줄이 \"다시 안내하시겠습니까?\"로 바뀜(현황은 0부터 — C-P23 05).",
  ]));

// 06 출결 체크된 수업 옮기기 — 그 자리에서 세 갈래 (대표 261208)
const AT = { A: [OK, OKB, "출석"], L: [WARN, WARNB, "지각"] };
const chk = (n, k) => `<span style="display:inline-flex;align-items:center;gap:5px;height:24px;box-sizing:border-box;padding:0 8px;border-radius:6px;background:${AT[k][1]};color:${AT[k][0]};font-size:12px;font-weight:500;white-space:nowrap">${n}<span style="font-size:11px">${AT[k][2]}</span></span>`;
const checked3 = chk("김서연", "A") + chk("윤민준", "A") + chk("고하준", "L");
// 작은 블록(전후 그림)
const mb = (t, s, o = {}) => { const c = CL[o.c || "green"]; return `<div style="width:${o.w || 100}px;height:${o.h || 52}px;box-sizing:border-box;${o.ghost ? `border:1.5px dashed ${BD};` : `background:${c[0]};`}border-radius:${o.drop ? "6px 6px 14px 14px" : "6px"};position:relative;padding:5px 7px 5px ${o.ghost ? 7 : 10}px;display:flex;flex-direction:column;gap:1px;overflow:hidden;${o.lift ? "box-shadow:0 6px 14px rgba(31,30,27,.16);transform:translateY(-4px);" : ""}">${o.ghost ? "" : `<span style="position:absolute;left:0;top:0;bottom:0;width:3px;background:${c[1]}"></span>`}<span style="font-size:11px;font-weight:700;color:${o.ghost ? G : INK};white-space:nowrap">${t}</span><span style="font-size:10px;color:${G};white-space:nowrap">${s}</span>${o.tag ? `<div style="margin-top:2px">${o.tag}</div>` : ""}</div>`; };
const col = (d, inner) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><span style="font-size:10px;color:${G}">${d}</span>${inner}</div>`;
const pic = (l, r) => `<div style="display:flex;align-items:flex-start;gap:6px;padding:8px 6px;border-radius:8px;background:${BG}">${col("월 16:00", l)}<span style="align-self:center;color:${PH}">→</span>${col("화 17:00", r)}</div>`;
const choice = (n, t, sub, picHtml, o = {}) => `<div style="flex:1;min-width:0;box-sizing:border-box;border:1px solid ${o.on ? A : LBD};${o.on ? `box-shadow:0 0 0 3px ${RING};background:#F8FAFE;` : "background:#FFFFFF;"}border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:center;gap:8px">${radio(o.on)}<span style="font-size:14px;font-weight:700;flex:1;color:${o.on ? A : INK}">${t}</span>${KS(String(n))}</div><div style="font-size:12px;color:⟦값:회색-8⟧;line-height:1.6;min-height:58px">${sub}</div>${picHtml}${o.warn || ""}</div>`;
const pic1 = pic(mb("중2 수학 A반", "옮겨 감", { ghost: true }), mb("중2 수학 A반", "8명 · 체크 3", { tag: tag("이 주만 옮김", INFO, INFOB), h: 62 }));
const pic2 = pic(mb("중2 수학 A반", "3명 · 남음", { drop: true, h: 52 }), mb("중2 수학 A반", "5명", { tag: tag("이 주만 옮김", INFO, INFOB), h: 62 }));
const pic3 = pic(mb("중2 수학 A반", "옮겨 감", { ghost: true }), mb("중2 수학 A반", "5명 · 3명 뺌", { tag: tag("이 주만 옮김", INFO, INFOB), h: 62 }));
const splitDlg = dialog("출결이 체크된 수업입니다", `<div style="font-size:13px;line-height:1.6">중2 수학 A반 · 12월 7일 (월) 16:00 → <b>12월 8일 (화) 17:00</b><br><span style="color:${G}">8명 중 3명은 이미 출결이 체크되어 있습니다. 어떻게 옮기시겠습니까?</span></div><div style="display:flex;flex-wrap:wrap;gap:6px">${checked3}</div><div style="display:flex;gap:10px;align-items:stretch">${choice(1, "학생과 같이 옮기기", "8명 모두 새 시간으로. 체크한 출결도 새 시간 수업의 기록으로 같이 갑니다.", pic1)}${choice(2, "체크된 학생은 남기고 옮기기", "체크된 3명은 원래 시간에 남는 수업으로 나뉘고(새로 생김), 나머지 5명만 옮깁니다. 출결은 그대로.", pic2, { on: true })}${choice(3, "체크된 학생 빼고 옮기기", "체크된 3명을 이 수업에서 빼고 출결 3건을 지웁니다. 나머지 5명만 옮깁니다.", pic3, { warn: `<div style="display:flex;align-items:center;gap:6px;font-size:12px;color:${ERR}">${ic("alert", 13, ERR, 2)}출결 3건이 지워집니다</div>` })}</div>`,
  `<span style="flex:1;font-size:12px;color:${G}">${KS("1")} ${KS("2")} ${KS("3")} 으로 고름 · ${KS("Esc")} 취소(옮기지 않음)</span>${L.textBtn("취소", G)}${btn("남기고 옮기기", "pri", { h: 40, fs: 14 })}`, 900);
// 물방울 — 2번 움직임 세 장면
const scene = (t, inner) => st(t, `<div style="width:250px;height:150px;box-sizing:border-box;border-radius:10px;background:#FFFFFF;border:1px solid ${LBD};position:relative">${inner}</div>`, 250);
const at = (x, y, h) => `<div style="position:absolute;left:${x}px;top:${y}px">${h}</div>`;
const dropTail = (x, y) => `<div style="position:absolute;left:${x}px;top:${y}px;width:18px;height:26px;background:${CL.green[0]};border-radius:50% 50% 50% 50% / 30% 30% 70% 70%"></div>`;
const c06 = card("06", "출결 체크된 수업 옮기기 — 그 자리에서 세 갈래", "02 \"옮기기\"를 눌렀는데 그 수업에 출결이 체크된 학생이 있을 때(캘린더에서 블록을 끌어 옮길 때도 같음).",
  "경고만 하고 넘기지 않고 한 번 잡음: 가운데 창(폭 900, 덮개 200)에서 세 갈래 중 하나를 골라야 옮겨짐. 갈래마다 전후 그림을 같이 보여 줌. 처음엔 아무것도 안 고름 — 고르면 버튼 글자가 그 갈래 이름으로 바뀜(그림은 2번을 고른 모습).",
  well(st("잡는 창", splitDlg), true) + well([
    scene("2번 움직임 ① 고름 직후", at(16, 30, mb("중2 수학 A반", "8명 · 체크 3", { w: 120, h: 70 })) + note('<span style="position:absolute;left:150px;top:46px;width:90px">체크된 3명 칸이 옅게 비침</span>')),
    scene("② 0.35초 — 블록이 들려 옮겨 가며 아래가 늘어남", at(110, 14, mb("중2 수학 A반", "5명", { w: 120, h: 56, lift: true })) + dropTail(56, 62) + at(16, 84, `<div style="width:60px;height:4px;border-radius:2px;background:${CL.green[1]};opacity:.4"></div>`)),
    scene("③ 물방울이 떨어져 원래 자리에 남음", at(16, 84, mb("중2 수학 A반", "3명", { w: 90, h: 46, drop: true })) + at(118, 14, mb("중2 수학 A반", "5명", { w: 120, h: 66, tag: tag("이 주만 옮김", INFO, INFOB) }))),
  ].join("")) + ul([
    "1 = 데리고 감: 수업 하나 그대로 옮김(지금 02와 같음). 체크된 출결은 새 일시 기록이 됨 — 출결 화면·리포트도 새 날짜로.",
    "2 = 남기고 감(물방울): 원래 시간에 같은 반 수업이 하나 새로 생겨 체크된 학생과 그 출결이 그리로. 옮긴 수업은 나머지 학생만. 두 수업 보조창 머리에 \"같은 수업에서 나뉨 · 다른 쪽 보기\". 움직임은 0.35초 ease-out, 떨어지는 쪽은 0.15초 늦게 2px 튐(움직임 줄이기 설정이면 바로 결과).",
    "3 = 빼고 감: 체크된 학생을 이 수업에서 빼고 출결을 지움(휴지통 — 토스트 \"출결 3건을 지웠습니다 · 되돌리기\" 5초 — 3건은 많지 않아 되돌리기 기본 5초, 대표 261208 결정). 빨강 한 줄로 지워짐을 미리 알림.",
    "끝나면 02-3 알림톡 물음은 옮겨 간 학생에게만(1 = 8명, 2·3 = 5명). 남은 학생(2)에게는 묻지 않음 — 원래 시간 그대로라서.",
    "취소·Esc = 아무것도 안 바뀜, 02 새 날짜 팝오버로 돌아감.",
  ]), true);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P25", no: ["07", "08"], title: "보강 잡기 창(mkAssignDecl) · 보강 저장(mk)",
  sources: ["tools/menus/lesson/mkup-assign.js — mkAssignDecl(r) · mkSlotsOf(cls) · mkCanAssign()", "tools/menus/lesson/mkup-cal.js — 보강 캘린더 '배정 전' 트레이 put(key, o)", "tools/menus/lesson/mkup-vals.js — mkAtt() · mkNeeds()"],
  check: [{ file: "tools/menus/lesson/mkup-assign.js" }, { file: "tools/menus/lesson/mkup-cal.js" }, { file: "tools/menus/lesson/mkup-vals.js" }],
  note: "보강 잡기 공용 창의 입력 칸(slot · date · s0 · e0 · room)과 배정이 저장하는 보강 한 건(mk[결석키]). 서버 근거: 배정 = assignMakeup { absence, lesson } 1 결석 → 1 수업. 보강 시간 자리 수 · 선착순 · 팝오버 묶음 그림은 앱에 아직 없음 — 앱은 지금 보강 표 단추 하나로 이 창만 엶.",
  notAvail: ["정규 수업 '이 주만 옮기기' 창 · 출결 체크된 수업 세 갈래(앱은 저장 이름 lmv만 읽음)", "보강 시간의 정원 · 자리 표시(앱의 보강 한 건에 정원 값 없음)"],
  vals: [
    ["slot", "글", "\"\" | \"2026-12-12|10:00|12:00\"", "보강 수업 고르기. 빈 값 = 새 보강 수업 추가, 값 = 같은 반에 이미 잡힌 보강 수업(mkSlotsOf의 k)"],
    ["date", "글", "\"2026-12-12\"", "새 보강 날짜(YYYY-MM-DD). 기본 = 내일. 지난 날짜면 막지 않고 '완료'로 간다는 경고 줄"],
    ["s0", "글", "\"16:00\"", "시작 시각(HH:MM). 기본 16:00"],
    ["e0", "글", "\"17:30\"", "끝 시각(HH:MM). 시작보다 늦어야 함 — 아니면 배정 단추 꺼짐"],
    ["room", "글", "\"1강의실\"", "강의실. 환경 설정에 켜진 강의실이 있을 때만 칸이 나옴"],
    ["r", "묶음", "{ k0, status }", "배정할 보강 필요 줄. status가 '배정 전'일 때만 '보강 잡기' 단추가 보임"],
    ["mk", "묶음", "{ s:\"plan\", date, s0, e0, who, room, n, g, note, when, what }", "배정이 저장하는 보강 한 건(저장 hada-v3-screen-att의 mk[결석키]). 보강 캘린더 끌어 놓기도 같은 모양"],
    ["o", "묶음", "{ day, s, e, who, room }", "캘린더에 끌어 놓은 자리(put 인자): 날짜 · 시작 · 끝(시간 숫자) · 담당 · 강의실"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P25 · 보강 배정 · 이 주만 옮기기", "C-P25 · 보강 배정 흐름 · 정규 수업 이 주만 옮기기", "이미 있는 기능(매뉴얼 6-7-2 여러 반 보강 시간, 6-7-4 보강 배정, 이 주만 옮김 = 수업 일정 안내)을 v3 부품으로. 출결·꼬리표는 출결 화면, 블록·차이 표시는 C-P24, 알림톡은 C-P23, 날짜는 C-P19. 예시 데이터만 사용.", [c01, c03, c06, c02, c04, c05, tl].join("\n"), process.argv[3] || 2600));
console.log("ok");
