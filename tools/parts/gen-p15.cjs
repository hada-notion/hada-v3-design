// node gen-p15.cjs <out> [height] — C-P15 동시 편집 부품
const L = require("./parts-lib.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, OK, OKB, WARN, WARNB, INFO, INFOB, ic, card, ul, well, st, note, label, box, toast, band, smallBtn, textBtn, page } = L;
const HL = "#FFF3D1", HLB = "#E8B44A"; // 방금 바뀜 강조(따뜻한 노랑) — 오류·경고색과 겹치지 않게
const cell = (v, o = {}) => `<div style="width:${o.w || 150}px;height:40px;box-sizing:border-box;padding:0 12px;display:flex;align-items:center;gap:6px;font-size:13px;background:${o.bg || "⟦값:회색-1|글자⟧"};${o.ring ? `box-shadow:inset 0 0 0 2px ${o.ring};` : ""}border-top:1px solid ${LN};color:${o.ink || INK};white-space:nowrap;overflow:hidden;position:relative"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${v}${o.caret ? `<span style="display:inline-block;width:1.5px;height:15px;background:${INK};vertical-align:middle;margin-left:1px"></span>` : ""}</span>${o.right || ""}</div>`;
const spin = `<span style="color:${G};display:flex">${ic("spin", 14)}</span>`;
const okc = `<span style="color:${OK};display:flex">${ic("check", 14, OK, 2.2)}</span>`;
const head = (cols) => `<div style="display:flex;background:${BG}">${cols.map((c) => `<div style="width:${c[1]}px;box-sizing:border-box;padding:8px 12px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">${c[0]}</div>`).join("")}</div>`;
const tbl = (rows, cols) => `<div style="background:⟦값:회색-1⟧;border-top:1px solid ${LBD};display:inline-flex;flex-direction:column">${head(cols)}${rows.map((r) => `<div style="display:flex">${r.join("")}</div>`).join("")}</div>`;
const who = (t) => `<span style="font-size:11px;color:${G};white-space:nowrap">${t}</span>`;

// 충돌 팝오버
const conflict = (w = 300) => `<div role="alertdialog" aria-label="다른 사람이 먼저 고침" style="position:relative;z-index:⟦값:층-팝오버⟧;width:${w}px;box-sizing:border-box;background:⟦값:회색-1⟧;border-radius:10px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px ${LBD};padding:14px;display:flex;flex-direction:column;gap:10px">
<div style="display:flex;align-items:flex-start;gap:8px;color:${WARN}">${ic("alert", 16)}<div style="flex:1"><div style="font-size:14px;font-weight:⟦값:굵기-700⟧;color:${INK}">다른 사람이 먼저 고쳤습니다</div><div style="font-size:12px;color:${G}">박선생 · 방금 · 내 값은 아직 저장되지 않았습니다</div></div></div>
<div style="display:flex;flex-direction:column;gap:6px">
<div style="border:1px solid ${A};background:${SEL};border-radius:⟦값:모서리-기본⟧px;padding:8px 10px;display:flex;align-items:center;gap:8px"><div style="flex:1;min-width:0"><div style="font-size:11px;color:${G}">지금 값 (저장됨)</div><div style="font-size:14px;font-weight:⟦값:굵기-500⟧">010-0000-0021</div></div>${smallBtn("이 값으로", true)}</div>
<div style="border:1px solid ${LBD};border-radius:⟦값:모서리-기본⟧px;padding:8px 10px;display:flex;align-items:center;gap:8px"><div style="flex:1;min-width:0"><div style="font-size:11px;color:${G}">내 값</div><div style="font-size:14px;font-weight:⟦값:굵기-500⟧">010-0000-0012</div></div>${smallBtn("내 값으로 저장")}</div>
</div>
<div style="font-size:12px;color:${G};line-height:1.5">고르기 전까지 칸에는 지금 값이 보이고, 내 값은 여기만 남습니다.</div></div>`;

const c01 = card("01", "칸 저장 상태 — 칸 하나씩", "모든 표 · 보조창 · 캘린더 · 전화번호부 · 출석부 칸 편집.", "저장은 칸 하나 단위. 다른 칸끼리는 부딪히지 않음. 저장 중·저장됨은 칸 오른쪽 작은 표시로만.",
  well([
    st("기본", cell("010-0000-0012")),
    st("고치는 중", cell("010-0000-001", { ring: A, caret: 1 })),
    st("저장 중 (0.4초 넘을 때만)", cell("010-0000-0012", { right: spin })),
    st("저장됨 (1.5초 뒤 사라짐)", cell("010-0000-0012", { right: okc })),
    st("저장 못 함", cell("010-0000-0012", { ring: ERR, right: `<span style="color:${ERR};display:flex">${ic("alert", 14)}</span>` }) + `<span style="font-size:12px;color:${ERR}">저장하지 못했습니다 · <b>다시 시도</b></span>`),
  ].join("")) + ul([
    "보조창처럼 칸이 모인 곳은 아래 저장 줄(C-P14 08)도 같은 상태를 따라갑니다. 표 칸은 칸 안 표시만.",
    "저장됨 체크는 초록 14px, 1.5초 뒤 사라짐. 시스템 \"동작 줄이기\"면 사라지는 전환 없이 바로 숨김.",
  ]));

const c02 = card("02", "다른 사람이 먼저 고침 — 고르기", "같은 칸을 두 사람이 동시에 고쳐 서버가 먼저 온 쪽만 받았을 때(뒤 사람 화면).", "칸 아래 팝오버(z-index 100)에 지금 값과 내 값을 나란히. 기본은 지금 값(파랑), 내 값은 고를 때만 다시 저장.",
  well([
    st("표 칸에서", `<div style="display:flex;flex-direction:column;gap:4px">${cell("010-0000-0021", { ring: WARN, w: 300, right: `<span style="color:${WARN};display:flex">${ic("alert", 14)}</span>` })}${conflict()}</div>`),
    st("보조창 입력칸에서", `<div style="display:flex;flex-direction:column;gap:6px;width:300px">${label("보호자 연락처")}${box("010-0000-0021", "err", { w: 300 }).replace(new RegExp(ERR, "g"), WARN)}${conflict()}</div>`),
  ].join("")) + ul([
    "칸 테두리는 주황(⟦값:주황-7⟧) — 오류가 아니라 \"확인 필요\"이므로 빨강을 쓰지 않습니다.",
    "누가·언제 고쳤는지 한 줄(\"박선생 · 방금\"). 팝오버 밖을 누르면 지금 값으로 둔 것으로 봅니다(내 값은 버림, 토스트로 알림).",
    "여러 칸이 한꺼번에 부딪히면 칸마다 따로 묻지 않고 보조창 위에 띠 하나(03 ④)로 모아 보여 줍니다.",
  ]));

const c03 = card("03", "고른 뒤 · 여러 칸 충돌", "02에서 고른 다음 칸 모양과 알림.", "지금 값 = 그대로 끝, 토스트. 내 값 = 그 칸만 다시 저장(01의 저장 중 → 저장됨). 다시 부딪히면 02를 또 띄움.",
  well([
    st("① 지금 값 고름", cell("010-0000-0021", { w: 220 }) + toast("지금 값으로 두었습니다", "")),
    st("② 내 값 고름", cell("010-0000-0012", { w: 220, right: spin })),
    st("③ 밖을 눌러 닫음", toast("내 값은 저장하지 않았습니다", "다시 보기")),
    st("④ 여러 칸 충돌 (보조창 위 띠)", `<div style="width:340px">${band(WARNB, WARN, "alert", "다른 사람이 먼저 고친 칸이 3개 있습니다.", `<div style="display:flex;gap:6px;justify-content:flex-end">${textBtn("모두 지금 값으로", G)}${smallBtn("하나씩 보기")}</div>`)}</div>`),
  ].join("")) + ul([
    "\"하나씩 보기\"는 부딪힌 칸으로 차례로 옮겨 가며 02를 띄웁니다. 칸 이름 옆 주황 점으로 남은 칸을 표시.",
  ]));

const c04 = card("04", "방금 바뀜 강조 — 실시간", "같은 줄을 보고 있는 모든 화면(표·카드·보조창·캘린더).", "다른 사람이 바꾼 칸만 따뜻한 노랑(#FFF3D1)으로 2초 칠했다가 서서히 흰색으로. 마우스를 올리면 누가·언제.",
  well([
    st("표 칸", tbl([[cell("김서연", { w: 110 }), cell("서현중", { w: 100, bg: HL }), cell("중2", { w: 70 })], [cell("윤민준", { w: 110 }), cell("서현중", { w: 100 }), cell("중3", { w: 70, bg: HL })]], [["이름", 110], ["학교", 100], ["학년", 70]])),
    st("마우스 올림", `<div style="display:flex;flex-direction:column;gap:6px">${cell("서현중", { w: 150, bg: HL })}<span style="align-self:flex-start;padding:4px 8px;border-radius:6px;background:⟦값:회색-8⟧;color:⟦값:회색-1⟧;font-size:12px;position:relative;z-index:⟦값:층-팝오버⟧">박선생이 바꿈 · 방금 (전: 한빛중)</span></div>`),
    st("보조창 칸", `<div style="width:240px">${label("학교")}<div style="height:44px;margin-top:6px;box-sizing:border-box;border:1px solid ${HLB};background:${HL};border-radius:⟦값:모서리-기본⟧px;padding:0 12px;display:flex;align-items:center;font-size:14px">서현중</div></div>`),
    st("캘린더 블록", `<div style="width:180px;box-sizing:border-box;border-radius:6px;background:${INFOB};color:${INFO};padding:6px 8px;font-size:12px;font-weight:⟦값:굵기-500⟧;box-shadow:0 0 0 2px ${HLB}">16:30 수학 A반<div style="font-weight:⟦값:굵기-400⟧;color:${G}">시간 바뀜 · 방금</div></div>`),
  ].join("")) + ul([
    "강조는 2초 유지 + 1초 동안 흐려짐. \"동작 줄이기\"면 흐려짐 없이 3초 뒤 꺼짐. 내가 바꾼 칸은 강조하지 않습니다.",
    "노랑은 \"방금 바뀜\"에만 씁니다(선택 파랑·오류 빨강·경고 주황과 섞지 않음). 색만으로 알리지 않도록 마우스 올림 글과 화면 읽기 프로그램용 알림을 함께 둡니다.",
  ]));

const c05 = card("05", "숨긴 칸이 바뀜", "눈동자에서 숨긴 열, 표시하지 않는 정보가 바뀌었을 때.", "값은 보여 주지 않고 줄 끝에 \"바뀜\" 표시만. 누르면 보조창의 그 칸으로.",
  well([
    st("줄 끝 표시", tbl([[cell("김서연", { w: 110 }), cell("서현중", { w: 100 }), cell(`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:${HL};color:#7A5A12;font-size:11px;font-weight:⟦값:굵기-700⟧"><span style="width:6px;height:6px;border-radius:50%;background:${HLB}"></span>바뀜 1</span>`, { w: 90 })]], [["이름", 110], ["학교", 100], ["", 90]])),
    st("마우스 올림", `<span style="padding:4px 8px;border-radius:6px;background:⟦값:회색-8⟧;color:⟦값:회색-1⟧;font-size:12px">숨긴 칸 \"보호자 연락처\"가 바뀜 · 박선생 · 방금</span>`),
  ].join("")) + ul([
    "표시는 10초 동안 남고, 보조창에서 그 칸을 보면 바로 사라집니다. 값을 볼 권한이 없는 칸은 칸 이름도 \"숨긴 칸\"으로만.",
  ]));

const c06 = card("06", "고치는 중에 바뀜이 옴", "내가 입력 중인 칸에 다른 사람의 바뀜 알림이 도착했을 때.", "내 입력을 덮지 않음. 칸 아래에 한 줄로 알리고, 내가 저장하면 02(고르기)로 이어짐.",
  well([
    st("입력 중 + 알림", `<div style="display:flex;flex-direction:column;gap:6px;width:280px">${label("학생 연락처")}${box("010-0000-001", "focus", { w: 280 })}<span style="display:flex;align-items:center;gap:6px;font-size:12px;color:${WARN}">${ic("info", 14)}박선생이 방금 이 칸을 고쳤습니다 · 지금 값 010-0000-0021</span></div>`),
    st("표 칸 입력 중", `<div style="display:flex;flex-direction:column;gap:4px">${cell("서현", { ring: A, caret: 1, w: 200, right: `<span style="width:7px;height:7px;border-radius:50%;background:${WARN}"></span>` })}<span style="font-size:12px;color:${WARN}">다른 사람이 고침 · 저장할 때 고릅니다</span></div>`),
  ].join("")) + ul([
    "알림에는 번호가 붙어 있어서 늦게 도착한 옛 값은 버립니다(화면에 아무것도 띄우지 않음).",
    "Esc로 입력을 취소하면 지금 값으로 돌아가고 안내 줄도 사라집니다.",
  ]));

const c07 = card("07", "보고 있던 항목이 사라짐", "보조창에 열어 둔 학생·일정을 다른 사람이 휴지통으로 옮기거나 다른 관으로 넘겼을 때.", "보조창을 닫지 않고 읽기 전용으로 바꾼 뒤 위에 띠 한 줄. 할 수 있는 일 하나만.",
  well([
    st("휴지통으로 옮겨짐", `<div style="width:340px">${band(BG, "⟦값:회색-8|글자⟧", "info", "박선생이 이 학생을 휴지통으로 옮겼습니다. 읽기만 할 수 있습니다.", `<div style="display:flex;justify-content:flex-end">${textBtn("닫기", G)}</div>`)}</div>`),
    st("내 권한 밖으로 바뀜", `<div style="width:340px">${band(BG, "⟦값:회색-8|글자⟧", "info", "이 학생이 2관 소속으로 바뀌어 일부 칸만 보입니다.")}</div>`),
  ].join("")) + ul(["표의 그 줄은 투명도 .45로 남았다가 보조창을 닫으면 사라집니다."]));

const c08 = card("08", "규칙 요약", "C-P15 전체.", "칸 단위 저장 · 먼저 저장된 값이 이김 · 뒤 사람은 고름 · 내 입력은 덮지 않음 · 옛 알림은 버림.",
  `<div style="box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:8px 16px">${[
    ["색", "방금 바뀜 #FFF3D1/#E8B44A · 확인 필요 주황 ⟦값:주황-7⟧ · 저장됨 초록 ⟦값:초록-6⟧ · 오류 ⟦값:빨강-7⟧"],
    ["시간", "저장 중 0.4초 넘을 때만 · 저장됨 1.5초 · 방금 바뀜 2+1초 · 숨긴 칸 바뀜 10초"],
    ["층", "충돌 팝오버·마우스 올림 글 z-index 100, 전체 덮개 200"],
    ["말투", "\"다른 사람이 먼저 고쳤습니다\" — 탓하지 않고 누가·언제만"],
  ].map((r, i, a) => `<div style="display:flex;gap:12px;font-size:13px;line-height:1.7;padding:8px 0;${i < a.length - 1 ? `border-bottom:1px solid ${LBD}` : ""}"><span style="width:60px;flex:none;font-weight:⟦값:굵기-700⟧">${r[0]}</span><span style="flex:1;color:⟦값:회색-8⟧">${r[1]}</span></div>`).join("")}</div>`);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P15", no: ["09", "10"], title: "서버 저장 창구 — tools/srv-rows.js",
  sources: ["tools/srv-rows.js — srvEdits · srvSeq · srvCall · srvSay · srvWatchOn(칸 저장 · 거절 문구 · 바뀜 알림 받기)", "tools/server.js — 실시간 구독: window 'hada-srv-change' 알림(값 없음, 받은 화면이 표를 다시 읽음)"],
  check: [{ file: "tools/srv-rows.js" }, { file: "tools/server.js" }],
  notAvail: ["02 · 03 '다른 사람이 먼저 고쳤습니다' 고르기 팝오버 · 여러 칸 충돌 띠 · 06 고치는 중 안내 · 07 사라진 항목 읽기 전용 띠 — 앱에는 그리는 코드가 없음(지금은 서버가 거절하면 알림 한 줄 '저장하지 못했습니다 · 이유'만 뜨고 목록을 다시 읽어 지금 값으로 되돌림)", "04 방금 바뀜 노랑 강조 · 05 숨긴 칸 '바뀜' 표시 — 앱에 없음(알림 'hada-srv-change'는 오지만 값이 없어 표를 다시 읽기만 함)"],
  note: "그림 시트라 앱에 받는 부품 함수가 없음. 아래는 이 시트가 그리는 상황이 앱에서 실제로 오가는 값(칸 저장 요청 · 서버 답 · 바뀜 알림).",
  vals: [
    ["srvEdits(jobs, okMsg, more, after)", "함수", "srvEdits([{ c, col:'학교', val:'예시중' }], '저장했습니다')", "칸 수정 여럿을 차례로 보냄. 화면은 먼저 바꾸고 서버는 뒤에서 — 거절되면 목록을 다시 읽어 되돌림"],
    ["jobs[].c · col · val", "묶음 · 글", "{ c:칸, col:'학교', val:'예시중' }", "c = 서버 칸({ src, v, text }), col = 칸 이름(오류 글에 씀), val = 새 값"],
    ["op · src · value · expect", "묶음", "{ op:'edit', src, value:'예시중', expect:'예시' }", "서버로 가는 한 칸 수정 요청. expect = 내가 보던 옛 값(j.old, 고치기 전 칸 값). 받아들일지는 서버 몫(서버 저장소 문서가 기준)"],
    ["ok · why", "참거짓 · 글", "{ ok:false, why:'net' }", "서버 답. ok 거짓이면 목록을 다시 읽어 지금 값으로 되돌리고 why 글을 알림에 보임"],
    ["srvSay(w)", "함수", "srvSay('net')", "why가 'net'이면 '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.', 그 밖은 서버가 준 글 그대로(없으면 '처리하지 못했습니다')"],
    ["okMsg", "글", "'저장했습니다'", "화면이 기다리지 않고 바로 띄우는 알림(뒤에서 거절되면 '저장하지 못했습니다 · 이유'가 이어짐)"],
    ["hada-srv-change · detail", "알림", "{ t:'표 이름', id, c, by, by_user, seq }", "다른 사람이 바꾼 알림. 값은 없음 — 그 표(srvWatch 정규식 일치)면 0.4초 모아 다시 읽음, 내 저장 중이면 건너뜀. seq가 같으면 한 번만 처리(옛 알림 버림)"],
    ["hada-srv-live · detail.state", "알림", "'off' | 'connecting' | 'on' | 'retry' | 'fail'", "실시간 연결 상태(n = 입장한 통로 수, of = 전체)"],
  ] });

L.fs.writeFileSync(process.argv[2], page("C-P15 · 동시 편집 부품", "C-P15 · 동시 편집 부품 — 칸 저장 · 먼저 고침 · 방금 바뀜", "여러 사람(여러 관)이 같은 학생·수업을 동시에 볼 때 쓰는 부품. 서버는 같은 칸을 동시에 고치면 먼저 저장된 쪽만 받고, 뒤 사람에게 지금 값을 돌려줍니다. 다른 칸끼리는 부딪히지 않습니다. 저장 줄은 C-P14 08, 토스트는 C-P13.", [c01, c02, c03, c04, c05, c06, c07, c08, tl].join("\n"), process.argv[3] || 3000));
console.log("ok");
