// node gen-p26.cjs <out> [height] — C-P26 표 줄 편집(줄 끝 휴지통 · 열 최소 폭 · 줄 보조창)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, tag, tbl, page } = L;
Object.assign(L.P, { bin: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6", dots: "M5 12h.01M12 12h.01M19 12h.01" });
const ORANGE = "#C9721A", RED = "#9B2C20";

// 줄 끝 단추 — 평소(숨김) · 줄 올림 · 휴지통 올림
const binBtn = (mode) => {
  const s = { hid: [0, "transparent", G], row: [1, "transparent", G], hov: [1, "#FBEAE7", ERR] }[mode];
  return `<span style="width:28px;height:28px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;opacity:${s[0]};background:${s[1]};color:${s[2]}">${ic("bin", 16, "currentColor", 2)}</span>`;
};
const dotsBtn = (on) => `<span style="width:28px;height:28px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;opacity:${on ? 1 : 0};color:${G};background:${on ? LN : "transparent"}">${ic("dots", 16, "currentColor", 2.4)}</span>`;
// 작은 표(기준 정보 · 학교 탭)
const cell = (t, w, o = {}) => `<div style="width:${w}px;flex:none;box-sizing:border-box;padding:0 12px;font-size:13px;${o.hd ? `font-weight:500;color:${G};` : ""}white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${o.dim ? `color:${PH};` : ""}">${t}</div>`;
const trow = (name, kind, addr, end, o = {}) => `<div style="display:flex;align-items:center;height:${o.h || 40}px;border-top:1px solid ${LN};${o.bg ? `background:${o.bg};` : ""}">${cell(name, o.w1 || 150)}${cell(kind, o.w2 || 110)}${cell(addr, o.w3 || 160)}<div style="flex:1;display:flex;justify-content:center">${end || ""}</div></div>`;
const thead = (o = {}) => `<div style="display:flex;align-items:center;height:34px;background:${BG};">${cell("이름", o.w1 || 150, { hd: 1 })}${cell("구분", o.w2 || 110, { hd: 1 })}${cell("주소", o.w3 || 160, { hd: 1 })}<div style="flex:1"></div></div>`;
const mini = (rows, w = 480, o = {}) => `<div style="width:${w}px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;overflow:hidden;background:#FFFFFF;${o.rel ? "position:relative;" : ""}">${thead()}${rows.join("")}${o.after || ""}</div>`;
const R = (n, k, a, end, o) => trow(n, k, a, end, o);
const names = [["서현중학교", "중학교", "예시시 하다구 1"], ["한빛고등학교", "고등학교", "예시시 하다구 2"], ["새솔초등학교", "초등학교", "예시시 하다구 3"]];
const toastEl = (txt) => `<div role="status" style="display:inline-flex;align-items:center;gap:10px;height:40px;box-sizing:border-box;padding:0 6px 0 16px;border-radius:8px;background:#1F1E1B;color:#FFFFFF;font-size:13px;white-space:nowrap"><span style="padding-right:10px">${txt}</span><span style="height:28px;padding:0 10px;border-radius:6px;background:rgba(255,255,255,.12);font-weight:700;display:inline-flex;align-items:center">되돌리기</span></div>`;

// 01 줄 끝 휴지통
const c01 = card("01", "줄 끝 휴지통", "설정 > 기준 정보 · 설정 > 청구 항목 표의 줄 맨 끝.", "⋯ 메뉴 자리를 휴지통으로 바꿈. 평소엔 안 보이고, 줄에 마우스를 올리면 나타남. 누르면 확인 없이 바로 휴지통 + 되돌리기 알림.",
  well([
    st("평소 — 안 보임", mini([R(...names[0], binBtn("hid")), R(...names[1], binBtn("hid"))], 500)),
    st("마우스를 줄에 올림 — 회색 휴지통", mini([R(...names[0], binBtn("hid")), R(...names[1], binBtn("row"), { bg: "#F7F9FD" })], 500)),
    st("마우스를 휴지통에 올림 — 붉은 바탕", mini([R(...names[0], binBtn("hid")), R(...names[1], binBtn("hov"), { bg: "#F7F9FD" })], 500)),
    st("누름 — 줄이 사라지고 알림", `<div style="width:500px;height:176px;position:relative;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;overflow:hidden;background:#FFFFFF">${thead({})}${R(...names[0], binBtn("hid"))}${R(...names[2], binBtn("hid"))}<div style="position:absolute;left:0;right:0;bottom:24px;display:flex;justify-content:center">${toastEl("'한빛고등학교'를 휴지통으로 옮겼습니다")}</div></div>` + note("알림은 창 가운데 아래 24px에 뜸. 되돌리기를 누르면 줄이 제자리로 돌아옴.")),
  ].join(""), true) + ul([
    "단추 28 x 28 · 모서리 6 · 아이콘 16 · 평소 opacity 0 → 줄에 올리면 1(0.12초). " + KS("Tab") + "으로 닿으면(키보드 포커스) 보임.",
    "휴지통에 올리면 바탕 #FBEAE7, 아이콘 #9B2C20. 이름표(aria-label)는 \"<이름> 휴지통으로\".",
    "확인 창 없음 — 지워지는 게 아니라 휴지통으로 가기 때문. 되돌리기 알림이 안전장치.",
  ]));

// 02 열 최소 폭
const colDemo = (w, label, o = {}) => {
  const hd = `<div style="width:${w}px;flex:none;height:34px;box-sizing:border-box;padding:0 12px;display:flex;align-items:center;font-size:13px;font-weight:500;color:${G};background:${BG};position:relative">주소<span style="position:absolute;right:-2px;top:0;bottom:0;width:4px;background:${o.stop ? ORANGE : A};border-radius:2px"></span></div>`;
  const rows = ["예시시 하다구 1", "예시시 하다구 5"].map((t) => `<div style="width:${w}px;flex:none;height:36px;box-sizing:border-box;padding:0 12px;border-top:1px solid ${LN};display:flex;align-items:center;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</div>`).join("");
  return `<div style="display:flex;flex-direction:column;gap:6px">${st(label, `<div style="border:1px solid ${LBD};border-radius:8px;background:#FFFFFF;display:inline-flex;flex-direction:column">${hd}${rows}</div>`)}<span style="font-size:12px;color:${o.stop ? ORANGE : G};font-weight:${o.stop ? 700 : 400}">${o.cap}</span></div>`;
};
const c02 = card("02", "열 최소 폭", "모든 표 화면의 열 머리 오른쪽 끝을 끌 때(표 · 기준 정보 · 청구 항목 · 수강 · 반 등).", "열은 그 열에서 가장 긴 글보다 좁아지지 않음. 끌어 줄여도 …로 잘리지 않고 거기서 멈춤.",
  well([
    colDemo(200, "끌기 전", { cap: "저장 너비 200" }),
    colDemo(170, "끌어서 줄임", { cap: "170 — 글이 다 보임" }),
    colDemo(145, "더 줄여도 여기서 멈춤", { stop: 1, cap: "최소 145 — 더 안 줄어듦" }),
  ].join("")) + well(`<div style="display:flex;flex-direction:column;gap:8px;font-size:13px;line-height:1.7"><div><b>그리는 너비 = max(저장 너비, 가장 긴 글 + 36px)</b></div><div style="color:${G}">가장 긴 글 = 그 열 머리 글자(13px)와 모든 줄 값(14px, 이름 열은 14px x 1.05) 중 긴 쪽. 한글 한 글자 = 글자 크기, 영문·숫자 = 0.58배로 어림함.</div><div style="color:${G}">예) \"예시시 하다구 5\" = 약 109px + 36 = <b style="color:${INK}">145px</b></div></div>`, true) + ul([
    "너비 범위 80 ~ 520. 글이 아주 짧아도 80 밑으로는 안 내려감, 아주 길어도 520에서 끊음.",
    "이미 좁게 저장된 열도 열면 내용 너비로 그림(저장값은 그대로 두고 그릴 때만 올림).",
    "열 머리 끝을 두 번 누르면 내용에 딱 맞는 너비(= 최소 폭)로 맞춤.",
  ]));

// 03 줄 보조창
const aside = (o) => {
  const f = (lab, inner, err) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500;color:#2E2D29">${lab}</span>${inner}${err ? `<span style="font-size:12px;color:${ERR}">${err}</span>` : ""}</div>`;
  const inp = (v, line, o2 = {}) => `<div style="height:40px;box-sizing:border-box;border:1px solid ${line};${o2.ring ? `box-shadow:0 0 0 3px ${o2.ring};` : ""}border-radius:8px;padding:0 12px;display:flex;align-items:center;font-size:14px;background:#FFFFFF;color:${v ? INK : PH}">${v || o2.ph || ""}${o2.caret ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : ""}</div>`;
  const ch = (t, on) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:8px;border:1px solid ${on ? A : BD};background:${on ? SEL : "#FFFFFF"};color:${on ? A : "#2E2D29"};font-size:13px;font-weight:500;display:inline-flex;align-items:center">${t}</span>`;
  const nameLine = o.nameLine || BD;
  const saved = o.saved ? `<span style="display:inline-flex;align-items:center;gap:5px;height:44px;font-size:12px;font-weight:500;color:${OK}"><span style="width:8px;height:8px;border-radius:50%;background:${OK}"></span>저장됨</span>` : "";
  return `<div style="width:380px;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;overflow:hidden;background:#FFFFFF;display:flex;flex-direction:column"><div style="padding:20px 24px 14px;display:flex;align-items:flex-start;gap:12px;border-bottom:1px solid ${LBD}"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:20px;font-weight:700;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${o.title}</span><span style="font-size:13px;color:${G}">설정 › 기준 정보 › 학교</span></div>${saved}<span style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:${G}">${ic("x", 20, "currentColor", 2)}</span></div><div style="padding:16px 24px 24px;display:flex;flex-direction:column;gap:16px">${f("이름", inp(o.name, nameLine, { caret: o.caret, ring: o.ring }), o.err)}${f("구분", `<div style="display:flex;flex-wrap:wrap;gap:6px">${ch("고등학교")}${ch("유치원")}${ch("중학교", true)}${ch("초등학교")}</div>${inp("", BD, { ph: "직접 입력" })}`)}${f("주소", inp("예시시 하다구 1", BD))}<div style="font-size:12px;color:${G};line-height:1.7">고친 값은 칸을 벗어나거나 Enter를 누르면 바로 저장됩니다. 줄을 지우려면 줄 끝 휴지통.</div></div></div>`;
};
const c03 = card("03", "줄 보조창 — 네 가지 상태", "기준 정보 · 청구 항목에서 줄을 누르면 표 오른쪽에 열림(폭 380).", "표 옆에 붙어서 열림. 이름·칸을 그 자리에서 고치고 저장 단추 없음 — Enter 또는 칸을 벗어나면 바로 저장.",
  well([
    st("평소 — 줄을 누르면 열림", aside({ title: "서현중학교", name: "서현중학교" }), 380),
    st("고치는 중 — 아직 저장 전", aside({ title: "서현중학교", name: "서현중학교 본관", nameLine: ORANGE, ring: "#F8E4CC", caret: 1 }) + note("저장 전 칸 테두리 주황 #C9721A. 칸을 벗어나거나 Enter."), 380),
    st("저장됨 — 1.5초 보임", aside({ title: "서현중학교 본관", name: "서현중학교 본관", saved: 1 }) + note("머리 오른쪽에 초록 점 + \"저장됨\", 1.5초 뒤 사라짐. 제목도 새 이름으로 바뀜."), 380),
    st("경고 — 이름을 비움", aside({ title: "서현중학교", name: "", nameLine: RED, err: "이름은 비울 수 없습니다" }) + note("저장하지 않음. 고치기 전 값은 그대로 두고, 칸 아래 빨강 12px 글."), 380),
  ].join("")) + ul([
    "보조창이 열려도 표는 그대로(가로 스크롤 유지). 열린 줄은 표에서 선택 색. 닫기 = 오른쪽 위 X.",
    "새로 만들기를 누르면 \"새 학교\" 줄이 생기고 보조창이 바로 열려서 이름부터 적게 함.",
  ]), true);

// 04 칸 종류
const c04 = card("04", "보조창 칸 — 글 · 고르기 · 경고", "보조창 안의 칸 종류.", "고르기 칸 = 칩 + \"직접 입력\". 칩은 같은 탭의 줄들이 이미 쓴 값(가나다순). 새 값은 직접 입력에 적고 Enter.",
  well([
    st("고르기 칸 — 구분", `<div style="width:332px;display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">구분</span><div style="display:flex;flex-wrap:wrap;gap:6px">${["고등학교", "유치원", "중학교", "초등학교"].map((t) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:8px;border:1px solid ${t === "중학교" ? A : BD};background:${t === "중학교" ? SEL : "#FFFFFF"};color:${t === "중학교" ? A : "#2E2D29"};font-size:13px;font-weight:500;display:inline-flex;align-items:center">${t}</span>`).join("")}</div><div style="height:40px;box-sizing:border-box;border:1px solid ${BD};border-radius:8px;padding:0 12px;display:flex;align-items:center;font-size:14px;color:${PH}">직접 입력</div></div>`),
    st("직접 입력 — 새 값", `<div style="width:332px;display:flex;flex-direction:column;gap:6px"><div style="height:40px;box-sizing:border-box;border:1px solid ${ORANGE};box-shadow:0 0 0 3px #F8E4CC;border-radius:8px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;font-size:14px"><span>특성화고<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px;vertical-align:middle"></span></span>${KS("Enter")}</div><span style="font-size:12px;color:${G}">Enter를 누르면 \"특성화고\"로 저장되고 칩에 새로 생김</span></div>`),
    st("같은 이름 경고", `<div style="width:332px;display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">이름</span><div style="height:40px;box-sizing:border-box;border:1px solid ${RED};border-radius:8px;padding:0 12px;display:flex;align-items:center;font-size:14px">한빛고등학교</div><span style="font-size:12px;color:${ERR}">'한빛고등학교' — 이 탭에 이미 있는 이름입니다</span></div>`),
  ].join(""), true) + ul([
    "칸 40px · 모서리 8 · 칩 32px. 고른 칩은 파랑 테두리 + 옅은 파랑 바탕, 숫자 칸(순서 등)은 글 칸으로 적음.",
    "고르기 칸은 칸 이름에 따라 정해짐(구분 · 색 · 과목 · 받는 방식 · 클래스 등). 나머지는 글 칸.",
    "경고 두 가지 — 빈 이름 · 같은 탭의 같은 이름. 둘 다 저장하지 않고 칸 테두리·아래 글 모두 #9B2C20(표 오류 색 하나, 점검 E15).",
  ]));

// 05 어디서 쓰나
const c05 = card("05", "어디서 쓰나", "세 조각이 닿는 화면.", "휴지통은 기준 정보·청구 항목만. 나머지 표 화면은 ⋯ 메뉴 그대로(복제 · 삭제 · 보류 등 할 일이 여럿이라서).",
  tbl(["조각", "기준 정보", "청구 항목", "학생 표 · 나머지 표"], [
    ["줄 끝 휴지통", "쓰임", "쓰임", "쓰지 않음 — ⋯ 메뉴"],
    ["줄 보조창(폭 380)", "쓰임", "쓰임", "학생 상세 서랍 따로"],
    ["열 최소 폭", "쓰임", "쓰임", "쓰임(모든 표)"],
  ], [120, 90, 90, 200]) + well(`<div style="display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.7"><span style="font-weight:700">탭</span><span style="color:${G}">기준 정보 = 학교 · 학년 · 과목 · 과목 영역 · 휴가 종류 · 연차 기준</span><span style="color:${G}">청구 항목 = 기타경비 · 청구서 종류</span></div>`, true) + ul([
    "기준 정보·청구 항목은 학생 표와 같은 표 엔진 — 검색 · 필터 · 정렬 · 묶음 · 열 순서/너비 · 인쇄 · 복제 · 휴지통이 그대로 됨. 이 시트는 그 위에서 줄을 고치는 세 조각만 다룸.",
    "표 위 선택 막대의 [휴지통]은 여러 줄을 한꺼번에 보낼 때(같은 되돌리기 알림).",
    "겹침 순서: 팝오버 z-index 100 · 덮개 200 · 알림 150.",
  ]));

// 06 어디서 왔나
const c06 = card("06", "어디서 왔나", "앱에 먼저 만들어진 것을 부품 시트로 옮김(대표 261208).", "앱 원본을 그대로 읽어 값만 옮겼음. 앞으로 이 세 조각은 이 시트가 기준.", 
  tbl(["커밋", "무엇", "앱 화면"], [
    ["06f7bfe", "기준 정보를 학생 표 엔진으로(필터·정렬·묶음·열 순서·인쇄·휴지통 등)", "docs/app/base.html"],
    ["3ebab6a", "청구 항목도 학생 표 엔진으로 + 줄 끝 휴지통(마우스 올릴 때만, 누르면 바로 휴지통 · 되돌리기)", "docs/app/bitem.html · base.html"],
    ["75a30df", "기준 정보 줄 보조창 — 이름·칸 고치기, 칩 + 직접 입력, 바로 저장, 빈 이름·같은 이름 경고", "docs/app/base.html"],
    ["0bd80d8", "모든 표 화면 열 너비 — 저장 너비와 내용 너비 중 큰 쪽(cw), 끌어 줄이기는 내용까지만", "표 화면 전부"],
    ["17be768", "기준 정보·청구 항목 열 너비 — 이미 좁게 저장된 열도 내용 너비로 그림", "base.html · bitem.html"],
  ], [80, 600, 260]) + note("원본 파일: project/Base.dc.html · project/BillItems.dc.html (생성 tools/gen-base.cjs)"), true);

L.fs.writeFileSync(process.argv[2], page("C-P26 · 표 줄 편집", "C-P26 · 표 줄 편집 — 줄 끝 휴지통 · 열 최소 폭 · 줄 보조창", "기준 정보·청구 항목 표에서 줄을 지우고 · 열 폭을 지키고 · 줄을 그 자리에서 고치는 공용 조각. 앱 원본(커밋 3ebab6a · 75a30df · 17be768 · 0bd80d8 · 06f7bfe)을 그대로 옮김. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, c06].join("\n"), process.argv[3] || 3400));
console.log("ok");
