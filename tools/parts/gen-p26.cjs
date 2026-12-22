// node gen-p26.cjs <out> [height] — C-P26 표 줄 편집(줄 끝 휴지통 · 열 최소 폭 · 줄 보조창)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const SP = require("./values/values.json").간격;   // 값 이름 → 값(gen-p10과 같은 길)
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, tag, tbl, page } = L;
Object.assign(L.P, { bin: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6", dots: "M5 12h.01M12 12h.01M19 12h.01" });
const ORANGE = "⟦값:주황-5|글자⟧", RED = "⟦값:빨강-7|글자⟧";

// 줄 끝 단추 — 평소(숨김) · 줄 올림 · 휴지통 올림
const binBtn = (mode) => {
  const s = { hid: [0, "transparent", G], row: [1, "transparent", G], hov: [1, "#FBEAE7", ERR] }[mode];
  return `<span style="width:28px;height:28px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;opacity:${s[0]};background:${s[1]};color:${s[2]}">${ic("bin", 16, "currentColor", 2)}</span>`;
};
const dotsBtn = (on) => `<span style="width:28px;height:28px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;opacity:${on ? 1 : 0};color:${G};background:${on ? LN : "transparent"}">${ic("dots", 16, "currentColor", 2.4)}</span>`;
// 작은 표(기준 정보 · 학교 탭)
const cell = (t, w, o = {}) => `<div style="width:${w}px;flex:none;box-sizing:border-box;padding:0 12px;font-size:13px;${o.hd ? `font-weight:⟦값:굵기-500⟧;color:${G};` : ""}white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${o.dim ? `color:${PH};` : ""}">${t}</div>`;
const trow = (name, kind, addr, end, o = {}) => `<div style="display:flex;align-items:center;height:${o.h || 40}px;border-top:1px solid ${LN};${o.bg ? `background:${o.bg};` : ""}">${cell(name, o.w1 || 150)}${cell(kind, o.w2 || 110)}${cell(addr, o.w3 || 160)}<div style="flex:1;display:flex;justify-content:center">${end || ""}</div></div>`;
const thead = (o = {}) => `<div style="display:flex;align-items:center;height:34px;background:${BG};">${cell("이름", o.w1 || 150, { hd: 1 })}${cell("구분", o.w2 || 110, { hd: 1 })}${cell("주소", o.w3 || 160, { hd: 1 })}<div style="flex:1"></div></div>`;
const mini = (rows, w = 480, o = {}) => `<div style="width:${w}px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;overflow:hidden;background:⟦값:회색-1⟧;${o.rel ? "position:relative;" : ""}">${thead()}${rows.join("")}${o.after || ""}</div>`;
const R = (n, k, a, end, o) => trow(n, k, a, end, o);
const names = [["서현중학교", "중학교", "예시시 하다구 1"], ["한빛고등학교", "고등학교", "예시시 하다구 2"], ["새솔초등학교", "초등학교", "예시시 하다구 3"]];
const toastEl = (txt) => `<div role="status" style="display:inline-flex;align-items:center;gap:10px;height:40px;box-sizing:border-box;padding:0 6px 0 16px;border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-9⟧;color:⟦값:회색-1⟧;font-size:13px;white-space:nowrap"><span style="padding-right:10px">${txt}</span><span style="height:28px;padding:0 10px;border-radius:6px;background:rgba(255,255,255,.12);font-weight:⟦값:굵기-700⟧;display:inline-flex;align-items:center">되돌리기</span></div>`;

// 01 줄 끝 휴지통

// ── 실제 화면 카드(p58 방식: 실제 앱 화면이 그린 DOM을 계산된 CSS 그대로 뜬 조각 — tools/parts/p26-capture.cjs --snap · 대표 261214 "장이 실제 화면과 맞게")
const fsr = require("fs"), pathr = require("path"), DIR26 = pathr.join(__dirname, "p26");
const css26 = new Map();
const S26 = (n) => `<div class="p26" style="display:contents">` + fsr.readFileSync(pathr.join(DIR26, "p26-" + n + ".html"), "utf8").replace(/ style="([^"]*)"/g, (mm, st) => {
  if (/flex-wrap:wrap/.test(st)) st = st.replace(/(^|;)width:([0-9.]+)px/, (w, a, x) => `${a}width:${Math.ceil(+x) + 1}px`);
  if (!css26.has(st)) css26.set(st, "q26-" + css26.size.toString(36));
  return ` class="${css26.get(st)}"`;
}) + `</div>`;
const frame26 = (state) => `<div style="width:1159px;max-width:100%;overflow:hidden;border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧">${S26(state + "-t")}${S26(state + "-b")}</div>`;
const r01 = card("01", "줄 끝 ··· 줄 메뉴 — 실제 화면", "편집 표(설정 › 옵션)의 줄 맨 끝. 줄에 마우스를 올리면 ··· 단추가 나타나고, 누르면 줄 메뉴가 뜸.",
  "앱이 지금 그리는 모습 그대로(실제 화면에서 뜬 조각). 메뉴 항목은 화면마다 다름 — 이 화면은 열기(보조창) · 주소 복사 · 다른 탭으로 이동. 줄 삭제는 권한이 있는 표에서만 메뉴에 나타남(휴지통 단추는 없음).",
  well(st("줄 올림 — ··· 단추는 표 오른쪽 끝(가로로 밀면 보임)", frame26("row")) + st("··· 누름 — 줄 메뉴", frame26("menu")), true), true);
const r02 = card("02", "줄 보조창 — 실제 화면", "줄 메뉴의 '열기'(또는 줄을 두 번 누름)로 표 오른쪽에 열림. 폭 380, 본문은 그만큼 좁아짐. 닫기는 오른쪽 위 ✕.",
  "앱이 지금 그리는 모습 그대로. 머리(아이콘 · 이름 · 상태 · 요약 줄) · 칸 묶음 · 아래 안내. 입력칸 꼴이 아니라 라벨 · 값 목록 꼴(읽기 전용 표 기준).",
  well(st("줄 보조창 열림", frame26("aside")), true), true);
const c01 = card("03", "줄 끝 휴지통 — 옛 설계 견본(앱에 없음)", "설정 > 청구 항목 표의 줄 맨 끝.", "⋯ 메뉴 자리를 휴지통으로 바꿈. 평소엔 안 보이고, 줄에 마우스를 올리면 나타남. 누르면 확인 없이 바로 휴지통 + 되돌리기 알림.",
  well([
    st("평소 — 안 보임", mini([R(...names[0], binBtn("hid")), R(...names[1], binBtn("hid"))], 500)),
    st("마우스를 줄에 올림 — 회색 휴지통", mini([R(...names[0], binBtn("hid")), R(...names[1], binBtn("row"), { bg: "#F7F9FD" })], 500)),
    st("마우스를 휴지통에 올림 — 붉은 바탕", mini([R(...names[0], binBtn("hid")), R(...names[1], binBtn("hov"), { bg: "#F7F9FD" })], 500)),
    st("누름 — 줄이 사라지고 알림", `<div style="width:500px;height:176px;position:relative;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;overflow:hidden;background:⟦값:회색-1⟧">${thead({})}${R(...names[0], binBtn("hid"))}${R(...names[2], binBtn("hid"))}<div style="position:absolute;left:0;right:0;bottom:24px;display:flex;justify-content:center">${toastEl("'한빛고등학교'를 휴지통으로 옮겼습니다")}</div></div>` + note("알림은 창 가운데 아래 24px에 뜸. 되돌리기를 누르면 줄이 제자리로 돌아옴.")),
  ].join(""), true) + ul([
    "단추 28 x 28 · 모서리 6 · 아이콘 16 · 평소 opacity 0 → 줄에 올리면 1(0.12초). " + KS("Tab") + "으로 닿으면(키보드 포커스) 보임.",
    "휴지통에 올리면 바탕 #FBEAE7, 아이콘 ⟦값:빨강-7⟧. 이름표(aria-label)는 \"<이름> 휴지통으로\".",
    "확인 창 없음 — 지워지는 게 아니라 휴지통으로 가기 때문. 되돌리기 알림이 안전장치.",
  ]));

// 02 열 최소 폭
const colDemo = (w, label, o = {}) => {
  const hd = `<div style="width:${w}px;flex:none;height:34px;box-sizing:border-box;padding:0 12px;display:flex;align-items:center;font-size:13px;font-weight:⟦값:굵기-500⟧;color:${G};background:${BG};position:relative">주소<span style="position:absolute;right:-2px;top:0;bottom:0;width:4px;background:${o.stop ? ORANGE : A};border-radius:2px"></span></div>`;
  const rows = ["예시시 하다구 1", "예시시 하다구 5"].map((t) => `<div style="width:${w}px;flex:none;height:36px;box-sizing:border-box;padding:0 12px;border-top:1px solid ${LN};display:flex;align-items:center;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</div>`).join("");
  return `<div style="display:flex;flex-direction:column;gap:6px">${st(label, `<div style="border:1px solid ${LBD};border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;display:inline-flex;flex-direction:column">${hd}${rows}</div>`)}<span style="font-size:12px;color:${o.stop ? ORANGE : G};font-weight:${o.stop ? 700 : 400}">${o.cap}</span></div>`;
};
const c02 = card("04", "열 최소 폭", "모든 표 화면의 열 머리 오른쪽 끝을 끌 때(표 · 청구 항목 · 수강 · 반 등).", "열은 그 열에서 가장 긴 글보다 좁아지지 않음. 끌어 줄여도 …로 잘리지 않고 거기서 멈춤.",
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
  const f = (lab, inner, err) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:⟦값:굵기-500⟧;color:⟦값:회색-8⟧">${lab}</span>${inner}${err ? `<span style="font-size:12px;color:${ERR}">${err}</span>` : ""}</div>`;
  const inp = (v, line, o2 = {}) => `<div style="height:40px;box-sizing:border-box;border:1px solid ${line};${o2.ring ? `box-shadow:0 0 0 3px ${o2.ring};` : ""}border-radius:⟦값:모서리-기본⟧px;padding:0 12px;display:flex;align-items:center;font-size:14px;background:⟦값:회색-1⟧;color:${v ? INK : PH}">${v || o2.ph || ""}${o2.caret ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : ""}</div>`;
  const ch = (t, on) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:⟦값:모서리-기본⟧px;border:1px solid ${on ? A : BD};background:${on ? SEL : "⟦값:회색-1|글자⟧"};color:${on ? A : "⟦값:회색-8|글자⟧"};font-size:13px;font-weight:⟦값:굵기-500⟧;display:inline-flex;align-items:center">${t}</span>`;
  const nameLine = o.nameLine || BD;
  const saved = o.saved ? `<span style="display:inline-flex;align-items:center;gap:5px;height:44px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${OK}"><span style="width:8px;height:8px;border-radius:50%;background:${OK}"></span>저장됨</span>` : "";
  return `<div style="width:380px;box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;overflow:hidden;background:⟦값:회색-1⟧;display:flex;flex-direction:column"><div style="padding:20px 24px 14px;display:flex;align-items:flex-start;gap:12px;border-bottom:1px solid ${LBD}"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="⟦값:글자꼴-제목⟧;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${o.title}</span><span style="font-size:13px;color:${G}">설정 › 기준 정보 › 학교</span></div>${saved}<span style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:${G}">${ic("x", 20, "currentColor", 2)}</span></div><div style="padding:16px 24px 24px;display:flex;flex-direction:column;gap:16px">${f("이름", inp(o.name, nameLine, { caret: o.caret, ring: o.ring }), o.err)}${f("구분", `<div style="display:flex;flex-wrap:wrap;gap:6px">${ch("고등학교")}${ch("유치원")}${ch("중학교", true)}${ch("초등학교")}</div>${inp("", BD, { ph: "직접 입력" })}`)}${f("주소", inp("예시시 하다구 1", BD))}<div style="font-size:12px;color:${G};line-height:1.7">고친 값은 칸을 벗어나거나 Enter를 누르면 바로 저장됩니다. 줄을 지우려면 줄 끝 휴지통.</div></div></div>`;
};
const c03 = card("05", "줄 보조창 — 네 가지 상태 · 옛 설계 견본", "청구 항목에서 줄을 누르면 표 오른쪽에 열림(폭 380).", "표 옆에 붙어서 열림. 이름·칸을 그 자리에서 고치고 저장 단추 없음 — Enter 또는 칸을 벗어나면 바로 저장.",
  well([
    st("평소 — 줄을 누르면 열림", aside({ title: "서현중학교", name: "서현중학교" }), 380),
    st("고치는 중 — 아직 저장 전", aside({ title: "서현중학교", name: "서현중학교 본관", nameLine: ORANGE, ring: "#F8E4CC", caret: 1 }) + note("저장 전 칸 테두리 주황 ⟦값:주황-5⟧. 칸을 벗어나거나 Enter."), 380),
    st("저장됨 — 1.5초 보임", aside({ title: "서현중학교 본관", name: "서현중학교 본관", saved: 1 }) + note("머리 오른쪽에 초록 점 + \"저장됨\", 1.5초 뒤 사라짐. 제목도 새 이름으로 바뀜."), 380),
    st("경고 — 이름을 비움", aside({ title: "서현중학교", name: "", nameLine: RED, err: "이름은 비울 수 없습니다" }) + note("저장하지 않음. 수정 전 값은 그대로 두고, 칸 아래 빨강 12px 글."), 380),
  ].join("")) + ul([
    "보조창이 열려도 표는 그대로(가로 스크롤 유지). 열린 줄은 표에서 선택 색. 닫기 = 오른쪽 위 X.",
    "[+ 추가]를 누르면 \"새 학교\" 줄이 생기고 보조창이 바로 열려서 이름부터 적게 함.",
  ]), true);

// 04 칸 종류
const c04 = card("06", "보조창 칸 — 글 · 고르기 · 경고", "보조창 안의 칸 종류.", "고르기 칸 = 칩 + \"직접 입력\". 칩은 같은 탭의 줄들이 이미 쓴 값(가나다순). 새 값은 직접 입력에 적고 Enter.",
  well([
    st("고르기 칸 — 구분", `<div style="width:332px;display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:⟦값:굵기-500⟧">구분</span><div style="display:flex;flex-wrap:wrap;gap:6px">${["고등학교", "유치원", "중학교", "초등학교"].map((t) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:⟦값:모서리-기본⟧px;border:1px solid ${t === "중학교" ? A : BD};background:${t === "중학교" ? SEL : "⟦값:회색-1|글자⟧"};color:${t === "중학교" ? A : "⟦값:회색-8|글자⟧"};font-size:13px;font-weight:⟦값:굵기-500⟧;display:inline-flex;align-items:center">${t}</span>`).join("")}</div><div style="height:40px;box-sizing:border-box;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;padding:0 12px;display:flex;align-items:center;font-size:14px;color:${PH}">직접 입력</div></div>`),
    st("직접 입력 — 새 값", `<div style="width:332px;display:flex;flex-direction:column;gap:6px"><div style="height:40px;box-sizing:border-box;border:1px solid ${ORANGE};box-shadow:0 0 0 3px #F8E4CC;border-radius:⟦값:모서리-기본⟧px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;font-size:14px"><span>특성화고<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px;vertical-align:middle"></span></span>${KS("Enter")}</div><span style="font-size:12px;color:${G}">Enter를 누르면 \"특성화고\"로 저장되고 칩에 새로 생김</span></div>`),
    st("같은 이름 경고", `<div style="width:332px;display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:⟦값:굵기-500⟧">이름</span><div style="height:40px;box-sizing:border-box;border:1px solid ${RED};border-radius:⟦값:모서리-기본⟧px;padding:0 12px;display:flex;align-items:center;font-size:14px">한빛고등학교</div><span style="font-size:12px;color:${ERR}">'한빛고등학교' — 이 탭에 이미 있는 이름입니다</span></div>`),
  ].join(""), true) + ul([
    "칸 40px · 모서리 8 · 칩 32px. 고른 칩은 파랑 테두리 + 옅은 파랑 바탕, 숫자 칸(순서 등)은 글 칸으로 적음.",
    "고르기 칸은 칸 이름에 따라 정해짐(구분 · 색 · 과목 · 받는 방식 · 클래스 등). 나머지는 글 칸.",
    "경고 두 가지 — 빈 이름 · 같은 탭의 같은 이름. 둘 다 저장하지 않고 칸 테두리·아래 글 모두 ⟦값:빨강-7⟧(표 오류 색 하나, 점검 E15).",
  ]));

// 05 어디서 쓰나
const c05 = card("07", "어디서 쓰나", "세 조각이 닿는 화면.", "휴지통은 청구 항목만. 나머지 표 화면은 ⋯ 메뉴 그대로(복제 · 삭제 · 보류 등 할 일이 여럿이라서).",
  tbl(["조각", "청구 항목", "학생 표 · 나머지 표"], [
    ["줄 끝 휴지통", "쓰임", "쓰지 않음 — ⋯ 메뉴"],
    ["줄 보조창(폭 380)", "쓰임", "학생 상세 서랍 따로"],
    ["열 최소 폭", "쓰임", "쓰임(모든 표)"],
  ], [120, 90, 200]) + well(`<div style="display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.7"><span style="font-weight:⟦값:굵기-700⟧">탭</span><span style="color:${G}">청구 항목 = 기타경비 · 청구서 종류</span></div>`, true) + ul([
    "청구 항목은 학생 표와 같은 표 엔진 — 검색 · 필터 · 정렬 · 묶음 · 열 순서/너비 · 인쇄 · 복제 · 휴지통이 그대로 됨. 이 시트는 그 위에서 줄을 고치는 세 조각만 다룸.",
    "휴지통은 한 줄씩(줄 메뉴 · 보조창 · Delete, 같은 되돌리기 알림) — 표 체크 칸 · 선택 막대는 두지 않음(대표 261221 표-체크-없음).",
    "겹침 순서: 팝오버 z-index 100 · 덮개 200 · 알림 150.",
  ]));

// 06 어디서 왔나
const c06 = card("08", "어디서 왔나", "앱에 먼저 만들어진 것을 부품 시트로 옮김(대표 261208).", "앱 원본을 그대로 읽어 값만 옮겼음. 앞으로 이 세 조각은 이 시트가 기준.", 
  tbl(["커밋", "무엇", "앱 화면"], [
    ["06f7bfe", "기준 정보를 학생 표 엔진으로(필터·정렬·묶음·열 순서·인쇄·휴지통 등)", "docs/app/base.html"],
    ["3ebab6a", "청구 항목도 학생 표 엔진으로 + 줄 끝 휴지통(마우스 올릴 때만, 누르면 바로 휴지통 · 되돌리기)", "docs/app/bitem.html · base.html"],
    ["75a30df", "기준 정보 줄 보조창 — 이름·칸 수정, 칩 + 직접 입력, 바로 저장, 빈 이름·같은 이름 경고", "docs/app/base.html"],
    ["0bd80d8", "모든 표 화면 열 너비 — 저장 너비와 내용 너비 중 큰 쪽(cw), 끌어 줄이기는 내용까지만", "표 화면 전부"],
    ["17be768", "기준 정보·청구 항목 열 너비 — 이미 좁게 저장된 열도 내용 너비로 그림", "base.html · bitem.html"],
  ], [80, 600, 260]) + note("위 기록의 base.html · bitem.html은 옛 기준 정보 · 청구 항목 화면(261212 삭제) — 지금은 표준 표 페이지(BaseBranch · BaseColor · LeaveStd · Library · 청구 항목 명세 tools/std/base-specs.cjs)에서 다룸."), true);

// 07 표 칸 입력창(앱 2110db4) — 보조창 입력창과 한 부품·한 꼴
const RG = "#DCE5F8", ERRBG = "#F6DCD8";
const gcell = (t, w, o = {}) => `<div style="width:${w}px;flex:none;height:44px;box-sizing:border-box;padding:0 12px;display:flex;align-items:center;font-size:14px;white-space:nowrap;overflow:hidden;${o.dim ? `color:${PH};` : ""}${o.sel ? `box-shadow:inset 0 0 0 2px ${A};` : ""}position:relative">${t}</div>`;
const cin = (v, o = {}) => `<div style="position:absolute;left:0;top:0;width:${o.w}px;height:44px;box-sizing:border-box;padding:0 ${SP["간격-10"]}px;border:1px solid ${o.err ? RED : A};border-radius:6px;box-shadow:0 0 0 3px ${o.err ? ERRBG : RG};background:⟦값:회색-1⟧;display:flex;align-items:center;gap:6px;font-size:14px;color:${v ? INK : PH};z-index:2"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden">${v || o.ph}${o.caret ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px;vertical-align:middle"></span>` : ""}</span>${o.dd ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${G}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"></path></svg>` : ""}</div>`;
const gtbl = (cells2, o = {}) => `<div style="width:440px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;background:⟦값:회색-1⟧;position:relative;${o.h ? `height:${o.h}px;` : ""}"><div style="display:flex;height:34px;align-items:center;background:${BG};border-radius:10px 10px 0 0">${["이름", "연락처", "학년"].map((t, i) => `<div style="width:${[130, 170, 140][i]}px;padding:0 12px;box-sizing:border-box;font-size:13px;font-weight:⟦값:굵기-500⟧;color:${G}">${t}</div>`).join("")}</div><div style="display:flex;border-top:1px solid ${LN}">${gcell("예시학생", 130)}${cells2}</div>${o.after || ""}</div>`;
const ddList = (items, on, kb) => `<div style="position:absolute;left:130px;top:82px;width:200px;box-sizing:border-box;padding:4px;background:⟦값:회색-1⟧;border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px ${LBD};display:flex;flex-direction:column;z-index:3">${items.map((t) => `<div style="height:36px;box-sizing:border-box;border-radius:⟦값:모서리-기본⟧px;padding:0 10px;display:flex;align-items:center;font-size:14px;${t === on ? `background:⟦값:강조-연한바탕⟧;color:${A};font-weight:⟦값:굵기-700⟧;` : t === kb ? "background:#F1F4FB;" : ""}">${t}</div>`).join("")}</div>`;
const errUnder = (t, left) => `<div style="position:absolute;left:${left}px;top:84px;display:flex;align-items:center;gap:4px;font-size:12px;color:${RED};white-space:nowrap;z-index:3"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${RED}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"></path></svg>${t}</div>`;
const c07 = card("09", "표 칸 입력창 — 보조창 입력창과 같은 꼴", "모든 표 화면의 칸(학생 표 · 청구 항목 등). 한 번 누름 = 칸 선택, 두 번 누름 · Enter · F2 · 글자 치기 = 입력창.", "보조창 줄 입력창(C-P27 01)과 한 부품. 칸 위에 딱 맞게(줄 높이, 글자 시작 = 칸 글자 자리) 뜨고, 테두리·둥글기·바깥 고리·자리표시 글·오류 글이 보조창과 같음. 고르기 칸은 칸 아래 드롭다운, 날짜 칸은 보조창 달력 그대로.",
  well([
    st("칸 선택 — 테두리 2px 주 색", gtbl(gcell("010-0000-0001", 170, { sel: 1 }) + gcell("중2", 140))),
    st("입력 중 — 1px 주 색 · 둥글기 6 · 바깥 3px " + RG, gtbl(`<div style="position:relative">${gcell("", 170)}${cin("010-0000-00", { w: 170, caret: 1 })}</div>` + gcell("중2", 140))),
    st("빈 칸 — 자리표시 글은 보조창과 같음", gtbl(`<div style="position:relative">${gcell("", 170)}${cin("", { w: 170, ph: "예: 010-0000-0000", caret: 1 })}</div>` + gcell("중2", 140))),
    st("오류 — 빨간 테두리 · 바깥 " + ERRBG + " · 아래 세모 + 12px 글", gtbl(`<div style="position:relative">${gcell("", 170)}${cin("010-12", { w: 170, err: 1, caret: 1 })}</div>` + gcell("중2", 140), { h: 112, after: errUnder("번호를 끝까지 적어 주세요", 132) })),
    st("고르기 칸 — 칸 아래 드롭다운 + 입력창 오른쪽 꺾쇠", gtbl(gcell("010-0000-0001", 170) + `<div style="position:relative">${gcell("", 140)}${cin("중2", { w: 140, dd: 1 })}</div>`, { h: 250, after: ddList(["중1", "중2", "중3", "고1"], "중2", "중3").replace("left:130px", "left:300px").replace("width:200px", "width:140px") })),
  ].join(""), true) + ul([
    "칸 선택 = inset 2px ⟦값:파랑-7⟧(줄 선택 · 입력창과 같은 파랑). 방향키 한 칸 · " + KS("Tab") + " 좌우 · " + KS("Enter") + "·F2 입력 · " + KS("Esc") + " 선택 풀기.",
    "입력창: 칸 크기 그대로(높이 = 줄 높이) · 안쪽 왼쪽 = 칸 padding-left − 1 · 1px ⟦값:파랑-7⟧ · 둥글기 6 · 바깥 0 0 0 3px " + RG + ". " + KS("Enter") + " = 저장 + 아래 칸, " + KS("Tab") + " = 저장 + 오른쪽, 바깥 = 저장, " + KS("Esc") + " = 취소.",
    "자리표시 글(보조창과 같음): 전화 \"예: 010-0000-0000\" · 날짜 \"예: 2026.12.08\" · 생년월일 \"예: 2012.03.14\" · 문의 일시 \"예: 2026.12.08 14:30\".",
    "오류: 테두리 ⟦값:빨강-7⟧ · 바깥 " + ERRBG + " · 칸 아래 세모 아이콘 + 12px 빨간 글(C-P27 01 오류와 같은 꼴). 오류인 채로 다른 칸을 누르면 그 칸에 머묾.",
    "고르기 칸: 칸 아래 드롭다운(둥글기 12 · 안쪽 4 · 그림자 0 8px 28px .16 + 1px #E3E1DC · 줄 36). 고른 값 ⟦값:강조-연한바탕|글자⟧ 바탕 · 주 색 700, 키보드로 가리킨 줄 #F1F4FB. 목록은 보조창과 같은 값, 비었으면 \"아직 값이 없습니다 · 쳐서 새로 넣기\". ↑↓ · " + KS("Enter") + " · 누르기.",
    "날짜 칸: 보조창 달력(C-P27 09)을 그대로 씀 — 열면 바로 펼침, 날을 누르면 저장하고 닫힘, 아래가 모자라면 위로. 날짜 칸에는 값 목록 · 꺾쇠를 띄우지 않음(달력과 겹쳐 창이 2개로 보임, 대표 261208). 계산 칸(상태 등)은 입력창 대신 보조창 안내.",
    "연락처 칸(학생 · 보호자 번호): 목록 없이 글자 입력만(다른 학생 번호를 권하지 않음, 대표 261208).",
    "치는 동안 열린 보조창의 같은 칸에 그 글자가 바로 보임(이름 칸이면 보조창 머리 제목도). 보이기만 하고 저장은 " + KS("Enter") + " · 바깥 때 한 번, " + KS("Esc") + "면 두 곳 다 원래 값(43379e5 edView). 줄 켜기 · 스크롤은 08.",
    "근거 커밋: 66e25c1(칸 고르기 · 칸에서 수정) · 83defe9 · b46272f(칸 선택 · 키) · f4bc239(바로 입력 · 붙여넣기) · 2110db4(보조창 꼴로 맞춤) · 7c5cad0(날짜 칸 달력만). 시험 tools/cell-check.cjs.",
  ]));

// 08 표 칸 ↔ 보조창 줄 잇기(대표 261208)
const LKB = "#EEF2FB";
const asRow = (k, v, o = {}) => `<div style="display:flex;align-items:center;gap:12px;height:44px;padding:0 6px;border-radius:6px;font-size:14px;${o.lk ? `background:${LKB};box-shadow:inset 0 0 0 2px ${A};` : ""}"><span style="width:84px;flex:none;font-size:13px;color:${G}">${k}</span>${o.inp ? `<span style="flex:1;height:36px;box-sizing:border-box;border:1px solid ${A};box-shadow:0 0 0 3px ${RG};border-radius:⟦값:모서리-기본⟧px;padding:0 10px;display:flex;align-items:center">${v}<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span></span>` : `<span style="color:${v ? INK : PH}">${v || "비어 있음"}</span>`}</div>`;
const asPanel = (rows) => `<div style="width:300px;box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:12px 16px;display:flex;flex-direction:column"><div style="⟦값:글자꼴-소제목⟧;padding:2px 6px 8px">예시학생</div>${rows.join("")}</div>`;
const pair = (tblH, asH) => `<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start">${tblH}${asH}</div>`;
const c08 = card("10", "표 칸 ↔ 보조창 줄 잇기", "학생 표처럼 줄 보조창이 열리는 표 화면.", "표에서 칸을 고르거나 고치면 보조창의 같은 줄이 켜지고, 보조창에서 줄을 고치면 표의 같은 칸이 골라짐. 고치는 동안 값은 양쪽에 바로 같게 보임.",
  well([
    st("표 칸을 고름 → 보조창 같은 줄이 켜짐", pair(gtbl(gcell("010-0000-0001", 170) + gcell("중2", 140, { sel: 1 })), asPanel([asRow("학교", ""), asRow("학년", "중2", { lk: 1 }), asRow("학생", "010-0000-0001")]))),
    st("표 칸에서 침 → 보조창 줄에 같은 글자", pair(gtbl(`<div style="position:relative">${gcell("", 170)}${cin("010-0000-0005", { w: 170, caret: 1 })}</div>` + gcell("중2", 140)), asPanel([asRow("학교", ""), asRow("학년", "중2"), asRow("학생", "010-0000-0005", { lk: 1 })]))),
    st("보조창 줄에서 침 → 표 같은 칸이 골라지고 같은 글자", pair(gtbl(gcell("010-0000-00", 170, { sel: 1 }) + gcell("중2", 140)), asPanel([asRow("학교", ""), asRow("학년", "중2"), asRow("학생", "010-0000-00", { inp: 1 })]))),
  ].join(""), true) + ul([
    "켜진 보조창 줄: 바탕 " + LKB + " + 안쪽 2px ⟦값:파랑-7⟧(표 칸 선택과 같은 파랑). 왼쪽 막대 모양은 없음 — 어떤 경로로 켜져도(표 칸 연동 · 칸 고름) 같은 모양, 체크 줄(열린 보조창과 이어진 줄)도 안쪽 2px. 보조창에서 그 줄이 안 보이면 보이게 스크롤.",
    "보조창 줄을 누르면 표의 같은 칸을 고름(2px 테두리). 그 칸이 화면 밖(가로로 안 그려진 열 · 아래 줄)이면 표를 그 자리로 스크롤.",
    "값: 표 칸 입력창에서 치는 글자는 보조창 줄에, 보조창 입력칸에서 치는 글자는 표 칸에 바로 보임. 저장 · 취소는 고치는 쪽 규칙 그대로(07 · C-P27 01).",
    "보조창 줄을 고치는 동안 글자는 보조창 입력칸에만 들어감(표의 숨은 입력창이 포커스를 가져가지 않음). 칸 선택은 줄 열쇠로 — 같은 이름 학생이 있어도 한 칸만 골라짐.",
    "근거 커밋: ace2cc7(표 칸 ↔ 보조창 줄 잇기) · 43379e5(표에서 치는 값을 보조창에 보이기 edView).",
  ]));

// ── 03~07 = 앱 학생 화면(재원생, docs/app/stu.html)에서 뜬 조각(tools/parts/p26/p26-*.html, 대표 261214 "실제 화면 그대로"). 뜨는 법 = p26-capture.cjs 옆 스크립트(칸 · 보조창 · 열 머리 조작을 하고 SNAP). 값은 모두 예시.
const clip26 = (n, h, w) => `<div style="width:${w || 731}px;max-width:100%;height:${h}px;overflow:hidden;box-sizing:border-box;border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧">${S26(n)}</div>`;
const row26 = (a, b) => `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">${a}${b}</div>`;
const r03 = card("03", "열 최소 폭 — 열 머리 끝을 끌 때", "모든 표 화면의 열 머리 오른쪽 끝(마우스를 올리면 세로 선이 보임).",
  "열 머리 오른쪽 끝을 잡고 끌면 그 열 너비가 바뀜. 줄여도 그 열의 가장 긴 글 근처에서 멈춤 — 글이 마음대로 더 잘리게 줄어들지 않음.",
  well([
    st("끌기 전", clip26("col-before-t", 190, 1111)),
    st("끄는 중 — 조금 줄임", clip26("col-narrow-t", 190, 1111)),
    st("더 끌어도 여기서 멈춤(학교 열)", clip26("col-min-t", 190, 1111)),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(재원생 표, 학교 열). 가장 긴 글('푸른숲중학교')이 있는 줄에서 이름 끝이 …로 줄어든 자리가 멈춤 폭.",
    "열 머리를 끌어 순서를 바꾸는 것과 달리 너비는 머리 오른쪽 끝(좁은 손잡이)을 잡아야 함. 너비 숫자 규칙(80 ~ 520 · 글 길이 + 36)은 아래 값 표 colW.",
  ]), true);
const r04 = card("04", "줄 보조창 머리 — 이름을 그 자리에서 고침", "표의 줄 보조창(폭 380) 맨 위 이름. 학생 화면 기준.",
  "이름을 누르면 입력창으로 바뀌고(오른쪽 초록 점), Enter · 바깥 누르기로 저장. 저장 단추는 없음. 이름을 비우고 Enter하면 저장하지 않고 원래 이름으로 돌아감.",
  well([
    st("평소", S26("as-normal-h")),
    st("이름을 누름 — 입력창 + 초록 점", S26("as-edit-h")),
    st("글자를 침", S26("as-typing-h")),
    st("Enter — 저장되고 머리 이름이 바뀜", S26("as-saved-h")),
    st("이름을 비우고 Enter — 저장 안 함, 원래 이름", S26("as-empty-h")),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(예시 학생). 칸 아래에 오류 글을 띄우는 경고는 이 머리 이름에는 없고, 비운 채로는 저장하지 않음.",
    "표 칸 입력창(06)에서 이름을 비우면 칸 아래에 '이름은 비울 수 없습니다'가 뜸.",
  ]), true);
const r05 = card("05", "보조창 칸 — 고르기", "보조창의 고르기 칸(학년 · 성별 등).",
  "칸을 누르면 그 칸 아래에 목록이 열림(작은 머리 글 + 고르는 줄). 고른 값 줄은 옅은 파랑 바탕, 고르면 바로 저장되고 닫힘. 같은 줄의 표 칸도 같이 골라져 있음(07).",
  well(st("학년 칸을 누름 — 목록 열림", clip26("aside-pick-b", 360, 379)), true) + ul([
    "앱이 지금 그리는 모습 그대로. 글 칸(연락처 · 주소 등)은 누르면 입력칸으로 바뀜.",
  ]), true);
const r06 = card("06", "표 칸 입력창 — 선택 · 입력 · 오류 · 고르기", "모든 표 화면의 칸(학생 표 · 옵션 표 등). 한 번 누름 = 칸 선택, 두 번 누름 · Enter · 글자 치기 = 입력창.",
  "칸 선택 = 두꺼운 파란 테두리 + 오른쪽 아래 점. 입력창은 칸 크기 그대로 뜨고, 고르기 칸은 칸 아래 목록이 열림. 규칙에 걸리면 빨간 테두리 + 칸 아래 오류 글.",
  well([
    st("칸 선택", clip26("cell-sel-t", 215)),
    st("입력 중 — 이름 칸에 글자를 침", clip26("cell-edit-t", 215)),
    st("오류 — 이름을 비우고 Enter", clip26("cell-err-t", 235)),
    st("고르기 칸 — 학년 칸을 두 번 누름(칸 아래 목록 + 입력창 꺾쇠)", clip26("cell-dd-t", 300)),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로. 키: 방향키 한 칸 · Tab 좌우 · Enter · F2 입력 · Esc 취소. 시험 tools/cell-check.cjs.",
    "치는 동안 열린 보조창의 같은 칸에 그 글자가 바로 보임(이름 칸이면 보조창 머리 이름도) — 07.",
  ]), true);
const r07 = card("07", "표 칸 ↔ 보조창 줄 잇기", "학생 표처럼 줄 보조창이 열리는 표 화면.",
  "표에서 칸을 고르면 보조창의 같은 줄이 옅은 파랑으로 켜지고, 표 칸에서 치는 글자는 보조창에 바로 보임. 보조창에서 칸을 고르면 표의 같은 칸이 골라짐(칸이 화면 밖이면 표가 그 자리로 밀림).",
  well([
    st("표에서 학년 칸을 고름 → 보조창 학년 줄이 켜짐", row26(clip26("link-sel-t", 215), clip26("link-sel-a", 330, 379))),
    st("표 이름 칸에서 침 → 보조창 머리 이름에 같은 글자", row26(clip26("cell-edit-t", 215), S26("link-type-h"))),
    st("보조창 학년 칸을 누름 → 표의 같은 칸이 골라지고 표가 그 자리로 밀림", row26(clip26("link-pick-t", 215), clip26("aside-pick-b", 360, 379))),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로. 켜진 줄 = 옅은 파랑 바탕(줄 선택 · 칸 선택과 같은 파랑 계열).",
    "고치는 동안 값은 양쪽에 같게 보이고, 저장 · 취소는 고치는 쪽 규칙(Enter · Esc).",
  ]), true);
const r08 = card("08", "앱에 없음 — 옛 설계에 있던 것", "이 장을 앱 화면으로 바꾸며 뺀 그림.",
  "옛 손그림 설계에만 있고 지금 앱에는 없는 것. 앱이 기준이라 다시 그리지 않음(옛 장은 부품 보기 '이전' 탭).",
  well(`<div style="font-size:14px;line-height:1.8;color:#47453F">· 줄 끝 휴지통 단추(옛 청구 항목 · 기준 정보 화면 — 지금은 줄 ··· 메뉴로만)<br>· 청구 항목 줄 보조창 네 상태 · 칩 + 직접 입력 새 값 · 같은 이름 경고(옛 기준 정보 보조창)<br>· 표 칸 전화번호 자리표시 · 오류 글 · 날짜 칸 달력의 손그림 본(앱은 같은 입력창에서 규칙대로 동작)</div>`, true), true);
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P26", no: ["09", "10"], title: "표 칸 · 열 명세(grid-lib 표 엔진)",
  sources: ["tools/menus/parts/grid-lib.js — 칸 입력창(ceOpen) · 열 폭(colResize · colDown) · 저장 전 규칙(cellRule · rowRule · rowsRule) · 열 명세 읽기(colSet · colPick · ceOptsOf)", "tools/menus/parts/core/06-js.txt — fitW(id) · cw(C, id) 열 최소 폭 계산"],
  check: [{ file: "tools/menus/parts/grid-lib.js" }, { file: "tools/menus/parts/core/06-js.txt" }],
  note: "표 엔진은 화면 명세 SPEC() 의 열(cols) 한 칸마다 아래 값을 읽음. 열 폭은 보기 설정 cfg.colW[열번호] 에 저장되고 fitW(그 열에서 가장 긴 글 폭)보다 좁아지지 않음(끌기 최대 520). 화면 훅 3개(ceRule · rowCheck · rowsCheck)는 저장 전에 막는 글을 돌려줌.",
  notAvail: ["줄 끝 휴지통 단추 · 줄 보조창 폭 380(옛 청구 항목 화면 bitem.html 은퇴 — 지금 표 엔진에는 해당 값 없음)"],
  vals: [
    ["name", "글", "\"학교 구분\"", "열 이름(칸 머리 글자). 칸 입력창 · 값 목록 찾기가 이 이름으로 열을 고름"],
    ["key", "글", "\"set:사용\"", "그 칸이 고치는 편집 기록 열쇠. set 열은 key → 없으면 칸 열쇠(cellKey) → 없으면 'set:이름' 순"],
    ["type", "글", "\"sel\" | \"msel\" | \"toggle\"", "고르기 · 여러 값 고르기 · 토글. toggle 열은 set 직접 저장(colSet)에서 빠짐"],
    ["opts", "목록 | 함수", "[\"사용\", \"사용 안 함\"] | (r) => [...]", "정해진 값 목록. 함수면 줄을 받음. msel 열은 { id, name } 목록"],
    ["get", "함수", "(r) => \"사용\"", "set 열의 현재 값(글)을 읽음"],
    ["set", "함수", "(r, v) => ...", "있으면 편집 기록 없이 바로 저장하는 열(칸 입력창 · 붙여넣기 · 채우기 · 일괄 편집 모두)"],
    ["picker", "글", "\"color\"", "'color'면 칸을 고칠 때 색 고르기 창이 칸 아래에 뜸"],
    ["toHex · fromHex", "함수", "(v) => \"#RRGGBB\"", "picker 'color'일 때 칸 값 ↔ 색코드 바꾸기. 기본 = 값 안의 #코드 그대로"],
    ["hide", "참거짓", "true", "처음엔 보기에서 가림(정보는 그대로). 저장된 보기 설정이 있으면 그것이 우선"],
    ["act", "함수", "(r) => ...", "동작 칸 — 두 번 누름 · Enter가 칸 입력창 대신 그 동작을 함"],
    ["noOpts", "글", "\"고를 학교가 없습니다\"", "고를 값이 없으면 빈 목록 대신 이 알림을 보임"],
    ["edX", "함수", "(r) => true | 글", "수정 불가 줄에서도 예외로 고치게 함(true) · 막는 이유 글"],
    ["colW", "묶음", "{ 3: 180 }", "보기 설정 cfg.colW — 열 번호 → 저장 너비. 실제 너비 = 저장 너비와 fitW 중 큰 쪽, 끌기는 최대 520"],
    ["ceRule", "함수", "(r, k, a, v) => \"\"", "화면 훅: 칸 하나 규칙. 글을 돌려주면 막고 그 글을 보임, 빈 글 = 통과"],
    ["rowCheck", "함수", "(r, next, at) => \"\"", "화면 훅: 줄 값이 다 바뀐 뒤 줄 규칙. next = 바뀐 뒤 줄 값(편집 기록 키 → 값)"],
    ["rowsCheck", "함수", "([{ r, next }]) => \"\"", "화면 훅: 한 번에 바뀌는 줄 여럿(붙여넣기 · 채우기 · 일괄 편집) 묶음 규칙. 걸리면 전체 저장 안 함"],
  ] });
let out26 = page("C-P26 · 표 줄 편집", "C-P26 · 표 줄 편집 — 줄 끝 ··· 메뉴 · 열 최소 폭 · 줄 보조창", "표에서 줄 메뉴를 열고 · 열 폭을 지키고 · 줄을 보조창에서 고치는 공용 조각. 01 ~ 07은 실제 앱 화면(설정 › 옵션 · 학생 재원생)에서 뜬 그림, 08은 앱에 없는 옛 설계 목록. 예시 데이터만 사용.", [r01, r02, r03, r04, r05, r06, r07, r08, tl].join("\n"), process.argv[3] || 3400);
out26 = out26.replace("</style>\n</helmet>", ":where(.p26) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;white-space:nowrap}\n" + [...css26].map(([x, c]) => `.${c}{${x.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
L.fs.writeFileSync(process.argv[2], out26);
console.log("ok");
