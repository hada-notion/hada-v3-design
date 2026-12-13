// node gen-p51.cjs <out> [높이] — C-P51 공용 창 묶음 나머지 넷: 상담 잡기 · 수강등록 · 보강 잡기 · 발송 확인 (2-1-53 shared-windows, 대표 261213 "부품에 집중")
// 코드 = tools/menus/parts/shared-win-lib.js (엔진 마커 '공용창'): 확인 창(confirm-lib) 선언을 만드는 부품 — 입력 칸 → 오른쪽 '이 일이 일으키는 것' → 경고 → 단추. 저장 · 서버 쓰기는 콜백(메뉴 몫 = 엔진 큰 일).
const L = require("./parts-lib2.cjs");
const { note, tbl, page } = L, card = (a, b, c, d, e) => L.card(a, b, c, d, e, true);   // 표가 넓어 카드는 전체 폭
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;
const W = [190, 700, 330];

const c01 = card("01", "consultWin — 상담 잡기(일시 한 칸)", "winConsult(o) → (입력 값) => 선언. 학생 상담 단계(전화 · 방문 · 오리엔테이션) 예정 한 건을 만듦. 원장 · 실장만(서버 답 #50).",
  "입력 칸 = 일시 하나(datetime). 오른쪽 칸: '○○ 학생에 ○○ 예정 한 건이 생깁니다' · '학생 상태는 그대로' · 이미 잡힌 예정이 있으면 노란 줄 + 경고(막지 않음).",
  tbl(["옵션 칸", "뜻 · 값 꼴", "없으면"], [
    [m("nm · kd"), "학생 이름 · 상담 단계 글('전화 상담' · '방문 상담' · '오리엔테이션')", "필수"],
    [m("can"), "참거짓 — false면 '상담은 원장 · 실장만 잡습니다'로 막음", "막지 않음"],
    [m("at0"), "처음 일시 'YYYY-MM-DDTHH:MM'(보통 내일 15:00)", "빈 칸 → 일시를 정해 주세요로 막힘"],
    [m("pend"), "이미 잡힌 예정 상담 { step, at, st:'예정', md } — 내용(md)이 비었고 st가 '예정'이면 경고", "경고 없음"],
    [m("ok(at)"), "저장 콜백(상담 줄 만들기 — 서버 쓰기는 여기). { ok, fail } 돌려주면 그 결과를 보임", "그냥 성공"],
  ], W));
const c02 = card("02", "enrollWin — 수강등록", "winEnroll(o) → (입력 값) => 선언. 학생을 고정하고 클래스 · 수강 시작일 · 수강 시간을 고르면 정원 · 시간표 · 기존 수업과 겹침이 같은 창에 미리 보임.",
  "정원이 찼으면 '대기로 저장'(수강 시작일 비움) · 같은 클래스를 이미 수강 중이면 막음 · 시간 겹침은 경고만. 원장 · 실장만(서버 답 #46).",
  tbl(["옵션 칸", "뜻 · 값 꼴", "없으면"], [
    [m("nm · today · can"), "학생 이름 · 오늘 'YYYY-MM-DD' · 참거짓(false면 막음)", "nm · today 필수"],
    [m("classes"), "[{ k(열쇠), t(보이는 이름) }] — 고를 수 있는 클래스", "필수"],
    [m("slots(k)"), "그 클래스 시간표 [{ k, day, s, e, room? }] — 둘 이상이면 '수강 시간' 다중 선택(기본 전체)", "시간표 없음 노란 줄"],
    [m("cap(k)"), "{ n(지금 수강 수), cap(정원 · 0이면 없음) }", "정원 없음"],
    [m("mine"), "이 학생이 지금 다니는 수업 [{ k, name, slots:[{ day, s, e }] }] — 겹침 · 이미 수강 중 판정", "겹침 검사 안 함"],
    [m("save(결과)"), "{ cls, day(대기면 ''), full(대기), sel(고른 시간 k), all(전체인지) } → 저장(수강 줄 쓰기 = 메뉴 · 서버 몫)", "그냥 성공"],
  ], W));
const c03 = card("03", "makeupWin — 보강 잡기", "winMakeup(o) → (입력 값) => 선언. 결석 한 줄에 기존 보강 수업을 고르거나 새 보강 수업(날짜 · 시작 · 끝 · 강의실)을 추가해 배정.",
  "명단 n → n+1 미리보기 · 지난 날짜면 빨간 줄 + 경고(막지 않음, 바로 '완료'로 감) · 끝이 시작보다 늦지 않으면 막음. 서버: 새 수업 `create lessons`(원장 · 실장) + `assignMakeup {absence, lesson}` 두 호출(실패하면 다시).",
  tbl(["옵션 칸", "뜻 · 값 꼴", "없으면"], [
    [m("need"), "{ n(학생), cls, when } — 보강이 필요한 결석 한 줄(없으면 '이미 배정됐거나 없는 줄입니다'로 막음)", "막힘"],
    [m("today · tomorrow · can"), "'YYYY-MM-DD' 둘(지난 날짜 판정 · 새 수업 처음 날짜) · 참거짓", "can false면 막음"],
    [m("slots"), "같은 반에 이미 잡힌 보강 수업 [{ k, date, s0, e0, n(명단), who?, room? }]", "새 수업만"],
    [m("rooms"), "강의실 이름 배열 — 있으면 새 수업에 강의실 고르기", "칸 안 보임"],
    [m("save(결과)"), "{ ex(고른 기존 수업|null), date, s0, e0, room } → 저장(보강 수업 만들기 · 배정 = 메뉴 · 서버 몫)", "그냥 성공"],
  ], W));
const c04 = card("04", "sendCheckWin — 발송 확인", "winSendCheck(o) → 선언. 알림톡 단추(asSendBtn)가 만드는 확인 창 선언을 그대로 돌려주고 오른쪽 '이 일이 일으키는 것' 줄만 더함 — 입력 값 = asSendBtn의 s.",
  "기획 흐름 12 꼴: 받는 사람 · 보낼 글 · 세기(보냄 · 건너뜀 · 경고) · 경고 줄 · 보내는 사람 · [경고 줄 포함해 보내기 · 경고 줄 빼고 보내기] → 결과 줄 4종(발송됨 · 일부 발송 · 오류 · 건너뜀 — 오류는 빨강 대신 주황) → '오류 n명 다시 보내기'(retryT)로 오류만 새 요청 번호로 다시. '일부 발송'은 한 사람에게 둘 이상 보낼 때만 나옴(지금은 사람마다 한 건이라 요약 글에서만 0으로 보임 — 줄 칩은 안 그림). 서버 구분이 없는 안내(noKind)는 숨기지 않고 단추 회색 + 사유 글.",
  tbl(["옵션 칸", "뜻 · 값 꼴", "없으면"], [
    [m("kind · label"), "알림톡 종류 글(창 제목 '○○ 게시') · 단추 글", "label 자동"],
    [m("to"), "[{ name, tel?, body?, source?, warn?, block? }] — warn = 부르는 쪽 경고 글 · block = 막음 사유(그 건은 안 보냄)", "받는 사람이 없습니다로 막음"],
    [m("body · source"), "공통 글(받는 사람 body가 우선) · 같은 발송 이력 열쇠", "한마디 없음 경고"],
    [m("max · enabled · off"), "한 번에 최대(기본 50) · false면 알림톡 꺼짐으로 막음 · 막는 사유 글", "50 · 켜짐"],
    [m("test"), "기본 true = 실제로 보내지 않고 이력만 남김", "시험"],
    [m("sendOne(받는 사람)"), "→ { ok, why?, res? } 실제 발송 연결(서버 호출 = 엔진 큰 일)", "연락처 없으면 그 건만 실패"],
    [m("role · noticeRows · noSend"), "회색 단추 사유 판정(서버 판 74 · 서버 이름 noticeOn 그대로): 조교 → '원장·실장에게 물어 주세요' · noSend(기본 ['수업 일정 안내'] — 발송 op 없음) 또는 noKind → '발송 종류가 아직 없어요' · noticeRows [{ kind, noticeOn }]에 없거나 꺼짐 → 알림 꺼짐(원장에게만 설정 › 알림톡 안내, 그 밖은 '원장이 켜야 보낼 수 있어요')", "판정 안 함"],
    [m("by · noKind · skipRows"), "보내는 사람 글 · 서버 구분 없는 안내(true | 사유 글 → 단추 회색 + 사유) · 막은 건도 결과 줄에 건너뜀(기본 true)", "보내는 사람 줄 없음 · 켜짐 · true"],
    [m("onSent(결과)"), "끝난 뒤 할 일 { ok, fail, sent[] }", "없음"],
  ], W));
const c05 = card("05", "지금 앱 어디에 몇 벌 — 조사(261213)", "메뉴 블록의 손글 선언(확인 창 선언)이 이 부품의 원본. 옮기기는 메뉴 몫이라 이번엔 손대지 않음.", "",
  tbl(["창", "지금 있는 곳", "벌 수 · 비고"], [
    ["상담 잡기", "students/stu-block.js stuCnDecl · stuCnOpen(학생 상태별 단추 · 보조창 상담 탭)", "1벌 — 같은 일시 한 칸 창을 단계별(전화 · 방문 · 오리엔테이션)로 씀"],
    ["수강등록", "students/stu-block.js stuEnrDecl · stuEnrOpen(학생 단추 · 보조창 수강 탭 '수강등록' · 복학). 수강 화면 class/enr-extra.js는 줄 수정 쪽(enrPauseAddDecl 등)이라 별개", "1벌 + 수강 화면 별도 추가 길 1 — localStorage hada-v3-enr를 직접 읽고 씀"],
    ["보강 잡기", "lesson/mkup-assign.js mkAssignDecl · plBtns(보강 표 배정 전 줄). 출결 결석 줄에서는 아직 연결 안 함(같은 선언 쓰기로 계획)", "1벌 — hada-v3-screen-att의 mk를 직접 씀"],
    ["발송 확인", "parts/aside-lib.js asSendBtn(공용) → report/send-lib.js rpBulk · rpSendWrap · 학생 · 수강료 · 출결 등이 부름", "공용 1벌(이미 부품) — 이 장은 입구 이름(sendCheckWin)과 오른쪽 줄만 더함"],
  ], [150, 700, 370]) + `<div style="height:8px"></div>` + note("이 부품 = 위 선언들에서 저장 · 읽기(localStorage · 화면 상태)를 콜백으로 빼고 로직(정원 · 겹침 · 과거 날짜 · 경고)만 모은 것. 메뉴가 명세 칸(consultWin · enrollWin · makeupWin · sendCheckWin)과 this.winOpen(종류, 그때 값)으로 옮기면 손글이 줄어듦. 서버 쓰기가 필요한 단계(수강 줄 · 상담 줄 · 보강 수업 · 알림톡 발송)는 콜백 안에 있고 '엔진 큰 일'로 남김."));

// 끝 카드 둘(쓰는 곳 · 입력 값 규격) — 이 가지에는 값 파일(values.json)이 없어 sheet-tail.cjs를 못 씀(parts-all에 있음). 같은 꼴(이름 · 형 · 예 · 뜻)로 직접 만듦 — parts-all과 합칠 때 sheet-tail.tail({ id:"C-P51", no:["06","07"], … })로 바꾸기 쉽게 vals 배열을 따로 둠
const VALS = [
  ["winOpen kind", "글", "'enroll'", "'consult' · 'enroll' · 'makeup' · 'sendCheck' — 명세 칸 consultWin · enrollWin · makeupWin · sendCheckWin을 고름"],
  ["winOpen ctx", "객체", "{ nm: '예시 학생 A' }", "그때 값 — 명세 값과 합쳐짐(그때 값이 우선)"],
  ["winConsult o", "객체", "{ nm, kd, can, at0, pend, ok }", "상담 잡기 선언 만들기(01)"],
  ["winEnroll o", "객체", "{ nm, today, can, classes, slots, cap, mine, save }", "수강등록 선언 만들기(02)"],
  ["winMakeup o", "객체", "{ need, today, tomorrow, can, slots, rooms, save }", "보강 잡기 선언 만들기(03)"],
  ["winSendCheck o", "객체", "{ kind, to, body, max, test, sendOne, onSent }", "발송 확인 선언 만들기(04) — asSendBtn 입력 그대로"],
  ["winSendCheck role", "글", "'조교'", "'원장' | '실장' | '강사' | '조교' — 조교면 회색 + '원장·실장에게 물어 주세요'"],
  ["winSendCheck noticeRows", "목록", "[{ kind: '수업 안내', noticeOn: true }]", "구분별 알림 켬(서버 이름 noticeOn 그대로) — 구분이 없거나 꺼짐이면 회색(원장에게만 설정 › 알림톡 안내)"],
  ["winSendCheck noSend", "목록", "['수업 일정 안내']", "발송 op가 아직 없는 구분(기본 '수업 일정 안내') — 회색 + '발송 종류가 아직 없어요'"],
  ["winSendCheck by", "글", "'예시실장 · 오늘 14:05'", "보내는 사람 한 줄(오른쪽 '이 일이 일으키는 것')"],
  ["winSendCheck noKind", "참거짓 | 글", "true", "서버 구분이 없는 안내 — 숨기지 않고 회색 + 사유 글(글이면 그 글)"],
  ["winSendCheck skipRows", "참거짓", "true", "막은 건도 결과 줄에 '건너뜀 · 사유'로 남김(기본 true)"],
  ["winLine t · tone · s", "글", "winLine('정원 11 → 12 / 12명', 'make')", "오른쪽 줄 하나 — tone: make(초록 · 생김) · ref(파랑 · 참고) · bad(빨강 · 막힘 · 겹침) · warn(노랑 · 주의)"],
];
{ const src = require("fs").readFileSync(require("path").join(__dirname, "..", "menus", "parts", "shared-win-lib.js"), "utf8"), miss = [];   // 이름이 실제 코드에 있는지 확인(없으면 멈춤)
  VALS.forEach((r) => r[0].split(/\s*[·\s]\s*/).map((x) => (x.match(/^[A-Za-z_$][\w$]*/) || [""])[0]).filter((w) => /^win[A-Z]/.test(w)).forEach((w) => { if (!src.includes(w)) miss.push(w); }));
  if (miss.length) throw new Error("C-P51: 입력 값 이름이 원본 코드에 없음 — " + miss.join(", ")); }
const c06 = card("06", "쓰는 곳", "tools/parts/sheet-parts.json · C-P51", "", tbl(["항목", "내용"], [
  ["부품 원본", "tools/menus/parts/shared-win-lib.js(엔진 마커 '공용창') — 확인 창 그림은 tools/menus/parts/confirm-lib.js"],
  ["쓰는 곳 연결", "parts/shared-win-lib.js — 엔진에 들어가 모든 화면이 갖지만 지금 부르는 화면은 없음(옮기기는 메뉴 몫 · 위 05)"],
  ["쓰는 화면", "학생(상담 잡기 · 수강등록) · 보강(보강 잡기) · 알림톡 단추를 쓰는 모든 화면(발송 확인)"],
], [150, 480]), true);
const c07 = card("07", "입력 값 규격 — winOpen(종류, 그때 값) · 명세 칸 넷", "", "명세 칸(spec-keys 등록) 값 = 위 01~04의 옵션 덩이. 화면은 명세에 기본 값을 두고 열 때 그때 값을 합침: this.winOpen('enroll', { nm }).", tbl(["이름", "형", "예", "뜻"], VALS.map((r) => r.map(m)), [190, 70, 270, 400]), true);
const tl = c06 + "\n" + c07;

L.fs.writeFileSync(process.argv[2], page("C-P51 · 공용 창 넷", "C-P51 · 공용 창 넷 — 상담 잡기 · 수강등록 · 보강 잡기 · 발송 확인", "확인 창(입력 칸 → 오른쪽 '이 일이 일으키는 것' → 경고 → 단추) 선언을 만드는 부품 한 벌. 저장 · 서버 쓰기는 콜백(메뉴 몫). 시험 캡처는 tools/parts/drafts/261213-shared-win-test.cjs.", [c01, c02, c03, c04, c05, tl].join("\n"), process.argv[3] || 2200));
console.log("ok");
