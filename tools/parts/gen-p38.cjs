// node gen-p38.cjs <out> [height] — C-P38 권한 설정 보기 부품(목업 v37 기준)
// 원본: 하다-학원관리/과제/261210-권한줄기설계/결과/권한-관계도보조창-v37.html. 값은 그 파일에서 옮김.
const L = require("./parts-lib2.cjs");
const { A, INK, G, BD, LBD, LN, BG, WARN, WARNB, OK, ic, card, ul, st, note, well, tbl, page } = L;
Object.assign(L.P, {
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
});
const LV = [["잠김", "lock", LN, G], ["읽기", "eye", "#DDF1EE", "#17695F"], ["댓글", "chat", "#FBEFC9", "#7A5A0B"], ["편집", "pen", WARNB, WARN]];
// 붙은 3칸(잠김·읽기·편집): 높이 28 · 폭 66/62/62 고정 · 고른 칸 색 + 레벨 아이콘
const seg3 = (sel, disEdit) => { const idx = [0, 1, 3]; return `<div style="display:inline-flex;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:⟦값:회색-1⟧;height:28px;box-sizing:border-box">${idx.map((k, q) => { const [n, p, bg, ink] = LV[k]; const on = sel === k; const dis = disEdit && k === 3; const w = [66, 62, 62][q]; return `<span style="width:${w}px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-size:13px;font-weight:${on ? 700 : 400};${on ? `background:${bg};color:${ink};` : `color:${dis ? "#BDBAB2" : INK};`}${q ? `border-left:1px solid ${BD};` : ""}">${on ? ic(p, 14, ink, 1.8) : ""}${n}</span>`; }).join("")}</div>`; };
const row = (name, inner, sub) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:420px;box-sizing:border-box;padding:8px 12px;background:⟦값:회색-1⟧;border-radius:⟦값:모서리-기본⟧px"><span style="font-size:13px;line-height:1.3">${name}${sub ? `<span style="color:${G};font-size:11px"> ${sub}</span>` : ""}</span>${inner}</div>`;
const nodeBox = (title, k, nf, df, w = 172) => { const [n, p, bg, ink] = LV[k]; return `<div style="width:${w}px;height:84px;box-sizing:border-box;border-radius:10px;border:1px solid ${BD};background:${bg};padding:8px 10px;display:flex;flex-direction:column;justify-content:space-between"><span style="font-size:13px;font-weight:⟦값:굵기-600⟧;line-height:1.25;color:${INK}">${title}</span><span style="display:flex;gap:3px;color:${ink}">${ic(p, 14, ink, 1.8)}${nf ? ic("plus", 14, ink, 1.8) : ""}${df ? ic("trash", 14, ink, 1.8) : ""}</span></div>`; };
const flow = (on) => `<svg width="24" height="56" viewBox="0 0 24 56" aria-hidden="true"><path d="M12 2v44" stroke="${on ? A : "#B8B5AD"}" stroke-width="2" stroke-dasharray="${on ? "6 6" : "4 4"}" fill="none"/><path d="M7 44l5 8 5-8z" fill="${on ? A : "#B8B5AD"}"/></svg>`;

const c01 = card("01", "레벨 고르기 — 붙은 3칸(잠김 · 읽기 · 편집)", "속성 묶음 · 표 안 항목 · 표 머리 줄에서 레벨을 정할 때. 공용 체크 보기(출결 3칸)와 같은 모양.",
  "높이 28 · 폭 66/62/62 고정(고르는 값이 바뀌어도 안 바뀜) · 테두리 1px ⟦값:회색-3|글자⟧ · 둥글기 8. 고른 칸만 색을 입히고 레벨 아이콘(자물쇠 · 눈 · 연필)이 앞에 붙음. 댓글은 표 레벨에서만 쓰므로 항목 줄에는 없음.",
  well(st("잠김", seg3(0)) + st("읽기", seg3(1)) + st("편집", seg3(3)) + st("편집 막힘", seg3(1, true))) + ul(["안의 항목이 모두 편집 불가면 위(묶음 · 표 머리) 편집 칸도 막힘(글자 흐림, 눌리지 않음).", "레벨 이름은 서버 표시와 같게 — 편집(수정 아님) · 클래스(반 아님)."]), true);

const c02 = card("02", "일괄 · 개별 — 위 단추는 전체, 줄 단추는 그 줄만", "묶음 카드 머리 · 표 머리와 그 안의 항목 줄.",
  "위 단추를 누르면 안의 모든 항목(짝 포함)이 한꺼번에 바뀜. 줄 단추는 그 줄만 바꿈(짝이어도 따로). 위 단추는 안이 섞여 있으면 어느 칸도 고르지 않은 '혼합'으로 보임. 전원 출석 → 개별 출석 수정과 같은 원리.",
  `<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;background:${BG};border-radius:⟦값:모서리-큰⟧px;padding:14px">${row("<b>묶음 · 수강료</b>", seg3(1))}${row("수강료(클래스)", seg3(1), "짝 2")}${row("수강료(학생별)", seg3(0), "짝 2")}${row("청구 항목", seg3(1))}</div>` + note("맨 위는 일괄. 둘째 줄만 따로 바꿔도 짝인 셋째 줄은 그대로(짝은 위 단추로 일괄할 때만 같이 감)."), false);

const c03 = card("03", "표 칸(노드) — 레벨은 아이콘만 · 새 줄 + · 삭제 휴지통", "관계도의 칸. 글자는 숨기고(스크린리더만) 아이콘으로.",
  "아이콘은 모두 14px · 선 1.8px 같은 굵기. 레벨 아이콘 + 편집일 때만 새 줄 허용(+) · 삭제 허용(휴지통) 아이콘이 나란히. 마우스 올리면 정보 카드: 레벨 설명 · 새 줄 추가 가능/불가 · 삭제 가능/불가 · 종류 · 범위. 칸 이름은 두 줄까지(칸 높이 84 · 폭 172).",
  well(nodeBox("보호자 연락처", 3, 1, 0) + nodeBox("학생", 3, 1, 1) + nodeBox("상담 · 메모", 2, 0, 0) + nodeBox("수강", 1, 0, 0) + nodeBox("고정 기록", 0, 0, 0)), false);

const c04 = card("04", "줄기 보기 — 고른 칸의 줄기만 모아 흐르는 점선으로", "칸을 누르면: 입구 · 위 칸 · 아래로 이어진 칸만 남겨 한 화면에 재배치(이동 애니메이션).",
  "열린 선은 파랑 ⟦값:파랑-7⟧ · 굵기 2 · 점선 6/6이 위에서 아래로 흐름(1.1초 · 선형 반복) + 화살촉. 막힌 선(아래 칸 잠김 · 위가 막힘)은 회색 점선 4/4 · 흐름 없음. 선 이름 글자는 쓰지 않음. 칸 안 아이콘 선은 움직이지 않음. 접힌 칸도 줄기에는 포함.",
  well(`<div style="display:flex;gap:28px;align-items:flex-start"><div style="display:flex;flex-direction:column;align-items:center">${nodeBox("학생", 3, 1, 0, 140)}${flow(true)}${nodeBox("상담 · 메모", 3, 0, 0, 140)}</div><div style="display:flex;flex-direction:column;align-items:center">${nodeBox("학생", 3, 1, 0, 140)}${flow(false)}${nodeBox("상담 · 메모", 0, 0, 0, 140)}</div></div>`) + ul(["빈 배경 · ✕ · Esc · '전체 보기' 단추로 전체 복귀. 입구 칸을 누르면 전체 유지.", "칸 레벨이 바뀌면 선 열림 · 막힘이 바로 바뀜."]), false);

const c05 = card("05", "통로 계산 — 위가 열려야 아래가 열림", "칸의 실제 레벨 = 윗길이 모두 열려 있을 때만 자기 레벨, 아니면 0(잠김).",
  "윗칸 읽기 ≥ 1 필요. 이어지는 길(↩) 윗칸은 가리키는 실제 표의 읽기 ≥ 1 이 필요(수강 0이면 그 아래 진도 · 학습기록 닫힘). 윗칸을 잠그면 아래 칸이 모두 잠김. 표가 여러 라인에 나오면 가장 높은 값. 직원 설정은 관 설정(원장에게 줄 수 있음) · 학원 설정(마스터만)으로 나눔.",
  tbl(["상황", "아래 칸"], [["윗칸 읽기 이상", "자기 레벨 그대로"], ["윗칸 잠김", "모두 잠김(눌러도 못 올림)"], ["이어지는 길 위 표가 잠김(예 수강 0)", "진도 · 학습기록 · 재무 하위 잠김"], ["표 안 항목이 모두 편집 불가", "표 편집 레벨 막힘"]], [260, 260]), false);

const c06 = card("06", "되돌리기 · 저장 장치", "화면 위 오른쪽(실행 취소 · 다시 실행 · 저장 전 n곳 · 저장본으로 되돌리기 · 전체 저장)과 칸 · 묶음 아래 저장 줄.",
  "Ctrl+Z 되돌리기 · Ctrl+Shift+Z / Ctrl+Y 다시 하기 · Ctrl+S 전체 저장. 바뀐 칸은 점으로 표시, 개별 저장(칸 · 묶음별)과 전체 저장 둘 다. 저장 전에는 '저장 전 n곳'으로 보이고 저장하면 사라짐.",
  well(`<div style="display:flex;align-items:center;gap:12px;font-size:13px">${ic("undo", 18, G)}${ic("repeat", 18, "#BDBAB2")}<b>저장 전 1곳</b><span style="color:${A};text-decoration:underline">저장본으로 되돌리기</span><span style="height:36px;padding:0 14px;border-radius:⟦값:모서리-기본⟧px;background:${INK};color:⟦값:회색-1⟧;font-weight:⟦값:굵기-700⟧;display:inline-flex;align-items:center">전체 저장</span></div>`) + note("되돌리기 · 저장은 읽기 보기가 아니라 설정 화면 공통 장치."), false);

const c07 = card("09", "원본 · 쓰는 곳", "목업 파일(261210-권한줄기설계 결과)의 v22~v37에서 대표가 정한 모양.",
  "화면 코드는 서버 권한 판이 올 때 앱으로 옮김. 이 시트는 그때의 모양 기준.",
  tbl(["부품", "목업 버전", "정한 날"], [["붙은 3칸 레벨", "v22", "261210"], ["위 일괄 · 줄 개별", "v24", "261210"], ["줄기 보기(이동)", "v31", "261210"], ["아이콘만 · + · 휴지통 · 마우스 카드", "v33", "261210"], ["흐르는 점선", "v36", "261210"], ["통로 · 설정 두 라인 · manual_docs", "v37", "261210"], ["선택 옵션 · 읽기/편집 범위 · 표 종류 기본값", "v40~v43", "261210"]], [250, 140, 110]), false);

const RC = { 원장: ["⟦값:보라-7|글자⟧", "⟦값:보라-2|글자⟧"], 실장: ["⟦값:파랑-7.2|글자⟧", "⟦값:파랑-1|글자⟧"], 강사: ["⟦값:초록-6|글자⟧", "⟦값:초록-2|글자⟧"], 조교: ["⟦값:주황-7|글자⟧", "⟦값:주황-2|글자⟧"] };
const rch = (n) => `<span style="display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:5px;font-size:11px;font-weight:⟦값:굵기-700⟧;background:${RC[n][1]};color:${RC[n][0]}">${n}</span>`;
const opt = (t, o = {}) => `<div style="height:36px;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:6px;font-size:14px;${o.on ? "background:⟦값:강조-연한바탕⟧;color:⟦값:파랑-7⟧;font-weight:⟦값:굵기-700⟧;" : o.hi ? "background:#F7F7F5;" : ""}"><span style="width:14px;display:inline-flex">${o.on ? ic("check", 14, A, 1.8) : ""}</span><span style="flex:1">${t}</span>${o.chip ? rch(o.chip) : ""}</div>`;
const c08 = card("07", "선택 옵션 — 단추 + 떠 있는 목록(직책 칩)", "직원 고르기 · 기본값 채우기처럼 브라우저 기본 select를 대신하는 곳.",
  "목록: 흰 바탕 · 둥글기 10 · 그림자 0 8 28 rgba(31,30,27,.16) · 안쪽 4. 옵션 높이 36 · 글 14 · 둥글기 6. 고른 옵션은 연파랑 ⟦값:강조-연한바탕|글자⟧ + 파랑 글 + 체크, 마우스/키 위치는 #F7F7F5. 직책 칩: 원장 보라 · 실장 파랑 · 강사 초록 · 조교 주황(높이 20 · 11/700). ↑↓ 이동 · Enter 고르기 · Esc 닫기 · 바깥 누르면 닫힘.",
  well(st("직원 고르기", `<div style="width:220px;box-sizing:border-box;padding:4px;border-radius:10px;background:⟦값:회색-1⟧;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px ${LBD}">${opt("예시 원장", { chip: "원장" })}${opt("예시 실장", { chip: "실장" })}${opt("예시 강사A", { chip: "강사", on: 1 })}${opt("예시 조교A", { chip: "조교", hi: 1 })}</div>`) + st("기본값 채우기", `<div style="width:200px;box-sizing:border-box;padding:4px;border-radius:10px;background:⟦값:회색-1⟧;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px ${LBD}">${opt("원장 기본값", { hi: 1 })}${opt("실장 기본값")}${opt("강사 기본값")}${opt("조교 기본값")}${opt("모두 잠금")}</div>`)), false);
const c09 = card("08", "직책 기본값 — 표 종류 × 직책 · 범위 읽기/편집", "채우기 단추가 만드는 값(설계 6-2 · 8-5). 표 66개를 종류로 나눠 직책마다 한 규칙으로 채움. 예외는 구조도에서 표마다 고침.",
  "레벨 · 새 줄 · 삭제는 종류로, 범위는 읽기와 편집을 따로(편집은 읽기보다 넓을 수 없음). 기본값은 읽기 관 전체 · 편집 맡은 클래스(본인 것은 본인 줄, 원장 · 실장은 관 전체). 연락처 표만 읽기도 맡은 클래스.",
  tbl(["종류", "원장", "실장", "강사", "조교"], [["명부", "편집 새 줄 삭제", "편집 새 줄", "읽기", "읽기"], ["활동 기록", "전부", "전부", "편집 새 줄", "편집(새 줄 일부)"], ["본인 것", "편집 새 줄 삭제", "같음", "같음", "같음"], ["돈 · 설정", "전부", "편집 새 줄", "잠김", "잠김"], ["이력 · 매뉴얼", "읽기", "읽기", "읽기", "읽기"], ["공통옵션 · 학사일정", "편집", "읽기", "읽기", "읽기"]], [96, 112, 100, 100, 130]), false);
// ---------- 10 · 11 쓰는 곳 · 입력 값 규격 (sheet-tail.cjs) ----------
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P38", no: ["10", "11"], title: "권한 설정 보기 — 이 장 그림 함수 인자(목업 v37)",
  sources: ["tools/parts/gen-p38.cjs — 이 장 안 그림 함수(seg3 · nodeBox · flow · row · opt · rch) = 목업 v22~v37(권한-관계도보조창-v37.html, 기록 저장소)을 옮긴 것", "tools/menus/settings/perm-extra.cjs — 지금 앱의 권한 화면(직원 연결 · 역할 권한: 안 보임 · 보기 · 수정 세 값, 표 부품 sel 칸)"],
  check: [{ file: "tools/parts/gen-p38.cjs" }],
  notAvail: ["이 장의 잠김 · 읽기 · 댓글 · 편집 네 레벨 · 표 칸(노드) · 줄기 보기 · 통로 계산은 앱에 아직 없음 — 서버 권한 판이 올 때 앱으로 옮김(카드 09 원본 표). 아래 규격은 이 장 안 그림 함수가 받는 값(시트 기준)이며 앱 코드의 값 이름이 아님", "지금 앱의 가장 가까운 것 = 설정 › 권한 › 역할 권한 표의 강사 권한 칸(안 보임 · 보기 · 수정, tools/role.js perm 0 · 1 · 2) — 메뉴 단위이고 레벨 · 범위 · 새 줄 · 삭제 구분은 없음"],
  note: "앱에 받는 함수가 아직 없는 장이라 값은 시트 그림 함수의 인자에서 읽음(추측 없음). 레벨 번호 = LV 표: 0 잠김 · 1 읽기 · 2 댓글(표 레벨에서만) · 3 편집.",
  vals: [
    ["sel", "숫자", "1", "seg3 — 고른 레벨(0 잠김 · 1 읽기 · 3 편집). 고른 칸만 색 + 레벨 아이콘, 폭 66/62/62 고정"],
    ["disEdit", "참 · 거짓", "true", "seg3 — 안의 항목이 모두 편집 불가면 편집 칸 막힘(글자 흐림, 눌리지 않음)"],
    ["title", "글", "\"학생\"", "nodeBox — 표 칸 이름(두 줄까지, 칸 폭 172 · 높이 84)"],
    ["k", "숫자", "3", "nodeBox — 칸의 레벨(0~3). 아이콘 · 칸 바탕 색이 레벨 표 LV에서 옴"],
    ["nf · df", "0 · 1", "1 · 0", "nodeBox — 새 줄 허용(+) · 삭제 허용(휴지통) 아이콘 표시. 편집 레벨일 때만 의미"],
    ["w", "숫자", "172", "nodeBox — 칸 폭(줄기 보기에서는 140)"],
    ["on", "참 · 거짓", "true", "flow — 줄기 선이 열림(파랑 흐르는 점선 6/6 + 화살촉) · 거짓 = 막힘(회색 점선 4/4, 흐름 없음)"],
    ["n", "글", "\"원장\"", "rch — 직책 칩 이름(원장 보라 · 실장 파랑 · 강사 초록 · 조교 주황)"],
    ["t · chip", "글", "\"예시 강사A\" · \"강사\"", "opt — 선택 옵션 줄 글 · 줄 끝 직책 칩(선택)"],
    ["o.on · o.hi", "참 · 거짓", "{ on: 1 }", "opt — 고른 줄(연파랑 바탕 + 파랑 글 + 체크) · 마우스/키 위치 줄(회색 바탕)"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P38 · 권한 설정 보기", "C-P38 · 권한 설정 보기 부품", "권한 설정 화면에서 쓰는 공용 모양: 3칸 레벨 · 일괄/개별 · 아이콘 칸 · 줄기 보기 · 통로 · 저장 장치.", [c01, c02, c03, c04, c05, c06, c08, c09, c07, tl].join("\n"), +process.argv[3] || 2400));
console.log("ok");
