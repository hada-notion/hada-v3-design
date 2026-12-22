// node gen-p41.cjs <out> — C-P41 빈 상태 · 안내 상자 · 팝오버 껍데기 (261211 부품 정리)
// 설계 = 과제 261208-v3공통틀표\결과\공용-빈상태-안내-팝오버-규격-261211.md (카드 세션 규격 + 표 · 체크 · 차트 · 캘린더 · 기본틀 답).
// 아직 코드에 클래스(.hp-empty · .hp-note · .hp-pop)는 없음 — 이 시트가 값을 먼저 정하고 코드 단계(공용 표 구역 직렬)에서 옮김.
const L = require("./parts-lib2.cjs");
const { INK, G, BD, LBD, LN, BG, PH, A, ic, card, ul, st, note, well, tbl, page } = L;
const SH1 = "0 8px 28px rgba(31,30,27,.16),0 0 0 1px #E3E1DC";
const mono = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px;color:${G}">${t}</span>`;
const btn = (t, o = {}) => `<span style="display:inline-flex;align-items:center;height:${o.h || 32}px;padding:0 ${o.px || 12}px;border-radius:${o.r || 8}px;font-size:13px;font-weight:⟦값:굵기-500⟧;${o.pri ? `background:${A};color:⟦값:회색-1⟧;` : `background:⟦값:회색-1⟧;color:${INK};box-shadow:inset 0 0 0 1px ${BD};`}">${t}</span>`;

// 빈 상태 E1 한 줄 · E2 칸 안 · E3 본문 전체
const e1 = (t, go) => `<div style="width:420px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid ${LBD};border-radius:⟦값:모서리-기본⟧px;background:${BG};font-size:13px;color:${G}"><span style="flex:1">${t}</span>${go ? `<span style="display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:6px;background:⟦값:회색-1⟧;box-shadow:inset 0 0 0 1px ${BD};font-size:12px;color:${INK}">${go}</span>` : ""}</div>`;
const e1c = (t) => `<div style="width:300px;box-sizing:border-box;text-align:center;font-size:13px;color:${G};padding:18px 0">${t}</div>`;
const e2 = (title, t) => `<div style="width:340px;box-sizing:border-box;padding:24px 16px;border:1px dashed ${BD};border-radius:⟦값:모서리-큰⟧px;text-align:center;font-size:13px;line-height:1.7;color:${G}">${title ? `<div style="font-size:14px;font-weight:⟦값:굵기-700⟧;color:${INK};margin-bottom:4px">${title}</div>` : ""}${t}</div>`;
const e3 = `<div style="width:420px;box-sizing:border-box;padding:36px 20px;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px"><span style="width:44px;height:44px;border-radius:50%;background:${LN};display:inline-flex;align-items:center;justify-content:center">${ic("search", 20, G)}</span><div style="font-size:15px;font-weight:⟦값:굵기-700⟧;color:${INK}">보이는 줄이 없습니다</div><div style="font-size:13px;line-height:1.6;color:${G}">조건에 맞는 줄이 없습니다. 필터를 지우거나 새 줄을 추가해 보세요.</div>${btn("+ 줄 추가", { pri: true })}</div>`;
const c01 = card("01", "빈 상태 — 세 단계", "표 · 카드 · 목록 · 체크 · 차트 본문 · 보조창 안 · 캘린더 빈 달 · 채팅 · 기록 없음. 지금은 13곳 이상이 점선 색 2 · 둥글기 3~4 · 안 여백 6~7가지로 따로 그림.",
  "E1 한 줄 — 상자 없음 또는 회색 띠(실선 #E3E1DC · 둥글기 8 · 바탕 #F7F7F5 · 안 10 14 · 글 13 ⟦값:회색-6⟧). 캘린더 빈 달 띠의 '가는 곳' 단추는 높이 28 · 안 0 10 · 둥글기 6 · 흰 바탕 + inset 1px ⟦값:회색-3|글자⟧. 카드 안 한 줄(차트 `chNone`)은 점선 상자 없이 가운데 13px ⟦값:회색-6⟧. E2 칸 안 — 점선 ⟦값:회색-3|글자⟧ · 둥글기 12 · 안 24 16 · 글 13/1.7 ⟦값:회색-6⟧, 제목이 있으면 14/700 ⟦값:회색-9⟧. E3 본문 전체 — 실선 #E3E1DC · 둥글기 12 · 안 36 20 · 아이콘 원 44 + 제목 + 설명 + 단추. 글자색은 ⟦값:회색-6⟧ 하나(⟦값:회색-5|글자⟧ · ⟦값:회색-7⟧는 합침), 점선은 ⟦값:회색-3|글자⟧ 하나.",
  well(st("E1 한 줄(띠)", e1("이 달에는 일정이 없습니다", "일정 있는 달로")) + st("E1 카드 안(차트)", e1c("그릴 줄이 없습니다")) + st("E2 칸 안", e2("이 날 기록이 없습니다", "새 기록을 남기면 여기에 보입니다.")) + st("E3 본문 전체", e3)) +
  ul(["표 · 카드 · 목록은 같은 상자(E3)를 `emptyOn`으로 같이 씀 — 카드 전용 코드는 없음.", "체크: 합계 줄(알약 · 키 안내)이 빈 보기에도 sticky로 남으므로 E3 위 여백은 그 줄 아래부터 계산.", "목록 보기 빈 달(위 선만 ⟦값:회색-2|글자⟧)을 E1 띠로 바꾸면 모양이 바뀜 → 대표 눈 확인 1회."]));

// 안내 상자 N1~N3
const nbox = (bg, ink, ic_, t, bd) => `<div style="width:380px;box-sizing:border-box;display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:⟦값:모서리-기본⟧px;background:${bg};${bd ? `border:1px dashed ${bd};` : ""}font-size:12px;line-height:1.6;color:${ink}"><span style="flex:none;margin-top:2px">${ic_}</span><span>${t}</span></div>`;
const c02 = card("02", "안내 상자 — 정보 · 주의 · 오류", "보조창 새 줄 안내 · 인쇄 경고 · 확정 띠 · 입력 오류. 지금 3~4벌, 안 여백 8/10/12/14.",
  "한 모양: 둥글기 8 · 안 10 12 · 글 12/1.6 · 아이콘 14. N1 정보(바탕 #EEF2FB · 글 #24408A) — 확정 띠(`data-cf`)는 이 바탕에 점선만 유지하는 예외(동작 띠). N2 주의(코드에 아직 없음, 필요할 때 바탕 #FFF7E6 · 글 #7A4B00). N3 오류(글 ⟦값:빨강-6|글자⟧ 12, 상자가 필요하면 바탕 #FDECEA). 알림(토스트)은 기본틀 별도.",
  well(st("N1 정보", nbox("#EEF2FB", "#24408A", ic("info", 14, "#24408A"), "새 줄을 저장하면 목록에 바로 보입니다.")) + st("N1 확정 띠(예외)", nbox("#F6F8FD", "⟦값:회색-8|글자⟧", ic("info", 14, "#2E6BD6"), "이 줄을 확정하면 수정할 수 없습니다.", "#9DB3E6")) + st("N2 주의", nbox("#FFF7E6", "#7A4B00", ic("alert", 14, "#7A4B00"), "인쇄 범위가 한 장을 넘습니다.")) + st("N3 오류", nbox("#FDECEA", "⟦값:빨강-6|글자⟧", ic("alert", 14, "⟦값:빨강-6|글자⟧", 1.8), "이름을 입력해 주세요.")) + st("N3 오류(한 줄)", `<span style="font-size:12px;color:⟦값:빨강-6⟧">이름을 입력해 주세요.</span>`)));

// 팝오버 P1~P3
const menuRow = (t, on) => `<div style="height:36px;display:flex;align-items:center;padding:0 10px;border-radius:6px;font-size:13px;color:${INK};${on ? `background:${BG};` : ""}">${t}</div>`;
const p1 = `<div role="menu" style="width:196px;box-sizing:border-box;padding:6px;border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;box-shadow:${SH1}">${menuRow("복제")}${menuRow("보관으로 옮기기", true)}${menuRow("휴지통으로")}</div>`;
const p2 = `<div style="display:inline-block;padding:6px 10px;border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;box-shadow:0 2px 8px ⟦값:그림자-회색9-16⟧,0 0 0 1px #E3E1DC;font-size:12px;color:${INK}">행 높이 · 보통</div>`;
const p3 = `<div role="dialog" style="width:300px;box-sizing:border-box;padding:18px;border-radius:16px;background:⟦값:회색-1⟧;box-shadow:0 24px 64px ⟦값:그림자-회색9-32⟧"><div style="font-size:15px;font-weight:⟦값:굵기-700⟧;margin-bottom:6px">저장하시겠습니까?</div><div style="font-size:13px;color:${G};line-height:1.6;margin-bottom:14px">바뀐 곳 3곳을 저장합니다.</div><div style="display:flex;gap:8px;justify-content:flex-end">${btn("취소")}${btn("저장", { pri: true })}</div></div>`;
const c03 = card("03", "팝오버 껍데기 — 메뉴 · 말풍선 · 대화 창", "줄 메뉴 · 고르기 · 필터 · 옵션 색 창 · 아이콘 고르기 · 달력 · 드롭다운 · 차트 설정. 그림자가 인라인 30곳 이상 · 둥글기 10/12 · 안 여백 5가지.",
  "P1 메뉴·고르기 — 흰 바탕 · 둥글기 12 · 그림자 `0 8px 28px rgba(31,30,27,.16), 0 0 0 1px #E3E1DC` · 안 여백 6(줄 36). 폭은 목적별(줄 메뉴 196 · 옵션 색 창 200 · 달력 260 · 드롭다운 280 · 아이콘 고르기 332 · 차트 설정 320). 둥글기 10 · 8 팝오버(15곳)와 그림자 변종 6곳은 P1로. P2 작은 말풍선 — 둥글기 8 · 그림자 `0 2px 8px`. P3 대화 창 — 둥글기 16 · 그림자 `0 24px 64px .32` · 막 위.",
  well(st("P1 메뉴 · 고르기(196)", p1) + st("P2 말풍선", p2) + st("P3 대화 창", p3)));

// z 층
const c04 = card("04", "층(z-index) — 떠 있는 것의 순서", "기본틀 규칙 2항이 정한 값. 같은 층은 나중에 연 것이 위.",
  "지금 흩어진 값(줄 메뉴 100 · 아이콘 고르기 301 · 옵션 색 창 1200 · 보조창 ⋯ 9990)은 코드 단계에서 층 5 = 100 하나로 맞춤. 표 세션이 제안한 1200 · 2000 · 3000 · 4000은 기본틀 값이 이겨 폐기.",
  tbl(["층", "무엇", "z"], [["5", "떠 있는 메뉴(줄 메뉴 · 고르기 · 필터 · 옵션 색 창 · 아이콘 고르기 · 보조창 ⋯)", "100"], ["5 막", "바깥 누름 막", "99"], ["5′", "선택 동작 막대", "150"], ["6", "대화 창 + 막", "200"], ["7", "알림 띠", "300"], ["8", "말풍선", "400"]], [90, 420, 70]), true);

// 쓰는 곳 · 대기
const c05 = card("05", "쓰는 곳 · 아직 코드에 안 들어간 것", "이 시트는 설계(공용-빈상태-안내-팝오버-규격)의 값. 코드 클래스는 `.hp-empty` · `.hp-note` · `.hp-pop` · `.hp-menu` 이름으로 제안.",
  "코드는 공용 표 구역(Screens.dc.html)이라 table-sync로 30화면에 같이 퍼짐 — 단계 4(직렬)에서 한 번에 한 곳씩, 값은 이 시트가 기준. 색 값(⟦값:회색-3|글자⟧ 등)은 옵션 팔레트 합치기가 끝나 확정됨.",
  tbl(["부품", "코드 지금", "상태"], [["빈 상태 E1~E3", "13곳 이상 인라인", "클래스 대기"], ["안내 상자 N1~N3", "3~4벌 인라인", "클래스 대기"], ["팝오버 P1~P3", "그림자 30곳+ · z 4가지", "클래스 · z 100 통일 대기"], ["층 표", "9990 · 1200 · 301 · 100", "100 통일 대기"], ["대화 창 · 알림 · 말풍선", "기본틀 별도", "값만 표에 적음"]], [220, 240, 200]), true);

// ---------- 06 · 07 쓰는 곳 · 입력 값 규격 (sheet-tail.cjs) ----------
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P41", no: ["06", "07"], title: "빈 상태 · 안내 상자 · 팝오버 껍데기",
  sources: ["tools/menus/parts/core/02-markup.txt — 빈 상태 E3(emptyOn 블록) · E1 띠(emLineOn)·카드 안 한 줄(chNone)", "tools/menus/parts/core/04-js.txt — emTitle · emSub · emBtn · emGo · emLineT 값을 채우는 곳", "tools/menus/parts/chartfeed-lib.js · cal-lib.js — chNone · chNoneT(카드 안 빈 줄)", "tools/parts/gen-p41.cjs — 이 장 안 그림 함수 e1 · e2 · nbox · menuRow (안내 상자 · 팝오버는 앱 클래스가 아직 없어 시트 값이 기준)"],
  check: [{ file: "tools/parts/gen-p41.cjs" }].concat(["menus/parts/core/02-markup.txt", "menus/parts/core/04-js.txt", "menus/parts/chartfeed-lib.js", "menus/parts/cal-lib.js"].map((f) => ({ file: "tools/" + f }))),
  notAvail: ["안내 상자 N1~N3 · 팝오버 P1~P3 · 층 표 · E2(칸 안)는 앱에 아직 없음 — 클래스 .hp-empty · .hp-note · .hp-pop · .hp-menu 이름은 제안뿐이고 코드는 공용 표 구역 직렬 단계에서 옮김(카드 05 표). 이 값들은 그 전까지 시트 그림 함수의 인자"],
  note: "빈 상태 E3 · E1은 앱 엔진이 지금 이 값 이름으로 그림(탭 상태에 따라 엔진이 채움). 시트의 E1 · E2 · N · P 그림 인자는 시트 안 함수(e1 · e2 · nbox · menuRow)가 받는 값 — 앱 부품 값 이름이 아님.",
  vals: [
    ["emptyOn", "참 · 거짓", "true", "E3 본문 전체 빈 상태를 띄움(줄이 없고 표 보기가 아닐 때 — 표 보기는 emLineOn 띠)"],
    ["emIc", "글", "\"M11 19a8 8 0 1 0 …\"", "E3 아이콘 path(Feather 꼴) — 빈 탭은 사람, 조건 불일치는 돋보기"],
    ["emTitle · emSub", "글", "\"조건에 맞는 학생이 없습니다\"", "E3 제목 · 설명(화면 noun · 탭 이름으로 만들어 넘김. 조건이 걸렸으면 '걸린 조건: …')"],
    ["emBtnOn · emBtn · emAct", "참 · 글 · 함수", "true · \"+ 학생 추가\"", "E3 단추 — 이 탭에서 줄을 더할 수 있을 때만(또는 조건 불일치면 '필터 초기화'), 누름 동작"],
    ["emBg · emBd · emInk", "글", "accent · \"0\"", "E3 단추 색 — 화면 accent 바탕(강조)과 글자, 테두리"],
    ["emGo", "목록", "[{ t, pick }]", "E3 가는 곳 단추들 — 줄 추가가 안 되는 탭에서 대신 보임"],
    ["emLineOn · emLineT · emLineX · emLineB · emLineAct", "참 · 글 · 함수", "true · \"조건에 맞는 학생이 없습니다 · 검색어 '김' · 필터 1개\" · \"필터 초기화\"", "E1 띠(표 보기 빈 줄 한 줄) — 켬 · 글(조건 요약 포함) · 단추를 보일지 · 단추 글('필터 초기화' / '상태 칩 모두 켜기') · 누름 동작"],
    ["chNone · chNoneT", "참 · 글", "true · \"그릴 줄이 없습니다\"", "E1 카드 안 한 줄(차트 · 현황 카드 · 캘린더) — 점선 상자 없이 가운데 13px 회색 글"],
    ["e1(t, go)", "글 · 글", "\"이 달에는 일정이 없습니다\" · \"일정 있는 달로\"", "시트 E1 한 줄 띠 — 글 · 가는 곳 단추 글(선택)"],
    ["e2(title, t)", "글 · 글", "\"이 날 기록이 없습니다\"", "시트 E2 칸 안 — 제목(선택) · 설명"],
    ["nbox(bg, ink, ic_, t, bd)", "글 · 글 · 마크업 · 글 · 글", "N1 정보 · N2 주의 · N3 오류", "시트 안내 상자 — 바탕 · 글자색 · 아이콘 · 글 · 점선 테두리(확정 띠 예외만). 바탕 · 글자는 정보 · 주의 · 오류 세 벌"],
    ["menuRow(t, on)", "글 · 참", "\"보관으로 옮기기\" · true", "시트 P1 메뉴 한 줄 — 줄 글 · 마우스 위 줄(바탕). 줄 높이 36, 팝오버 안 여백 6"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P41 · 빈 상태 · 안내 상자 · 팝오버", "C-P41 · 빈 상태 · 안내 · 팝오버", "표 · 카드 · 캘린더 · 체크 · 차트 · 보조창이 같이 쓰는 빈 상태 세 단계 · 안내 상자 세 가지 · 팝오버 껍데기 · 층 표.", [c01, c02, c03, c04, c05, tl].join("\n")));
console.log("ok");
