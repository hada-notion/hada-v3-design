// node gen-p14.cjs <out.dc.html>  — C-P14 학생 추가 부품 시트 생성
const fs = require("fs");
const { KS } = require("./kbd.cjs");
/* 시트 공용 바탕 글(스크롤 줄 · 흔들림 막기) = parts-lib.cjs page()의 <style> 그대로(사본 없음, 261213 — 산출물만 손으로 받고 생성기는 빠져 있던 것) */
const PL_CSS = (fs.readFileSync(require("path").join(__dirname, "parts-lib.cjs"), "utf8").replace(/\r/g, "").match(/<style>\n([\s\S]*?)<\/style>/) || [, ""])[1];
if (!PL_CSS.includes("scrollbar-gutter")) throw new Error("parts-lib.cjs page() <style>을 못 찾음 — gen-p14 PL_CSS도 맞출 것");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, P, ic, card, ul, well, st, note, label, errLine, box, field, chip, chips, toast, foot, band, sameRow, smallBtn, textBtn } = require("./parts-lib.cjs");

// 이름 입력(제목 자리)
const nameIn = (v, mode, w = 240) => {
  const line = { empty: `2px solid ${A}`, typing: `2px solid ${A}`, rest: `1px solid ${LBD}`, hover: `1px solid ${BD}`, err: `2px solid ${ERR}` }[mode];
  const caret = mode === "empty" || mode === "typing" ? `<span style="display:inline-block;width:1.5px;height:22px;background:${INK};vertical-align:middle;margin-left:1px"></span>` : "";
  const txt = v ? `<span style="color:${INK}">${v}</span>${caret}` : `${caret}<span style="color:${PH}">새 학생</span>`;
  return `<div style="width:${w}px;background:⟦값:회색-1⟧;padding:12px 14px;border-radius:⟦값:모서리-기본⟧px;border:1px solid ${LBD}"><div style="height:32px;box-sizing:border-box;⟦값:글자꼴-제목⟧;line-height:30px;border-bottom:${line};white-space:nowrap;overflow:hidden">${txt}</div><div style="font-size:13px;color:${G};margin-top:2px">학생 · 새 학생 · 저장 전</div>${mode === "err" ? `<div style="margin-top:6px">${errLine("이름을 적어야 저장됩니다.")}</div>` : ""}</div>`;
};
// 토스트 한 모양(대표 261208): 높이 40 · 0 6 0 16 · 둥글기 8 · #1F1E1B · 13/400 · 간격 12 · 되돌리기 칩 28h 0 10 radius 6 rgba(255,255,255,.12) 700
// 새 학생 저장 줄(앱 db83e3b): 안내 글 + [취소] [임시 저장] [저장]
const sfoot = (iconName, color, t, w = 380, o = {}) => `<div style="width:${w}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:12px 24px;border-top:1px solid ${LN};background:⟦값:회색-1⟧;font-size:13px;color:${G}">${ic(iconName, 16, color, 2)}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span><span style="height:36px;padding:0 10px;display:inline-flex;align-items:center;font-size:14px;font-weight:⟦값:굵기-500⟧;color:⟦값:회색-7⟧">취소</span><span style="height:36px;box-sizing:border-box;padding:0 12px;display:inline-flex;align-items:center;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;font-size:14px;font-weight:⟦값:굵기-500⟧;color:${INK}">임시 저장</span><span style="height:36px;padding:0 16px;display:inline-flex;align-items:center;border-radius:⟦값:모서리-기본⟧px;background:${o.off ? LN : A};color:${o.off ? G : "⟦값:회색-1|글자⟧"};font-size:14px;font-weight:⟦값:굵기-700⟧">저장</span></div>`;

const SC = { 재원: OK, 신규문의: INFO, "수강 예정": INFO, "등록 보류": WARN, 퇴원: "⟦값:회색-7|글자⟧" };

const roState = () => `<span style="display:inline-flex;align-items:center;gap:6px;font-size:14px;color:${INK}"><span style="width:7px;height:7px;border-radius:50%;background:${INFO}"></span>신규문의<span style="font-size:12px;color:${G}">· 자동</span></span>`;
// ---------- 카드 ----------

// ── 새 학생 보조창 = 앱에서 그대로 뜬 조각(tools/parts/p14/p14-*.html, 대표 261214 "앱의 실제 모습이 최신"): 학생 › 신규문의 › 전체 › [+ 학생 추가] › 한 명 추가(docs/app/stu.html). 뜨는 법 = tools/parts/p14-capture.cjs. 장에서 손으로 따로 그리지 않음. 옛 손그림은 부품 보기 '이전' 탭.
const css14 = new Map();
const S14 = (n) => {
  const h = fs.readFileSync(require("path").join(__dirname, "p14", "p14-" + n + ".html"), "utf8");
  return `<div class="p14" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css14.has(s2)) css14.set(s2, "q14-" + css14.size.toString(36)); return ` class="${css14.get(s2)}"`; }) + `</div>`;
};
const SRC = "근거: tools/menus/students/stu-block.js(stuInfo · nwCommit · nwTemp · nwCancel). 앱이 지금 그리는 모습 그대로(예시 데이터).";
const c01 = card("01", "열었을 때 — 실제 화면(이름 · 상태 점 · 안내)", "학생 › 신규문의 › 전체 탭 오른쪽 위 [+ 학생 추가] › '한 명 추가'(또는 N 키). 오른쪽에 열리는 새 학생 보조창.",
  "머리 = 이름 칸(제목 자리) · 오른쪽 상태 점 · 아래 '학생 · 새 학생 · 저장 전'. 칸 순서는 연락처 → 문의(등록 보류 포함) → 기본. 모든 칸이 처음엔 '비어 있음'이고, 눌러서 값 자리에 입력 칸이 열림. 이름만 필수.",
  well([
    st("처음 — 이름 비어 있음 · 파랑 안내 띠", S14("empty")),
    st("이름을 비운 채 다른 칸으로 — 머리 아래 빨강 안내 · 아래 줄 '고칠 칸 1개'", S14("nameerr")),
    st("같은 이름 학생이 있음 — 막지 않고 알리는 띠", S14("dup")),
  ].join("")) + ul([
    "상태는 머리 오른쪽 점 한 개(처음 '신규문의', 등록 보류를 켜면 '등록 보류'). 고르는 칸이 아니라 읽기만 하는 값.",
    "같은 이름 띠: 이름을 다 적고 칸을 떠날 때 한 번. [그 학생 열기]면 새 학생을 지우고 그 학생을 열고, [다른 학생입니다]면 띠만 닫음. " + SRC,
  ]), true);
const c02 = card("02", "연락처 — 입력 중 · 모양 오류 · 기타 보호자", "보조창 '연락처' 묶음: 학생 · 어머니 · 아버지 · 기타 · 우선 연락.",
  "숫자만 쳐도 010-0000-0000 꼴로 저절로 바뀜. 모양이 안 맞으면 칸을 떠날 때 칸 테두리와 아래 글이 빨강. 번호를 처음 적은 보호자가 우선 연락으로 저절로 들어감. 기타를 누르면 관계 고르기(직접 입력도 됨)가 열림.",
  well([
    st("학생 칸을 누름 — 입력 중(숫자만 쳐도 하이픈이 붙음)", S14("ph-edit")),
    st("어머니 번호가 짧음 — 칸을 떠난 뒤 오류", S14("ph-bad")),
    st("기타 — 관계 목록(찾기 · 직접 입력)이 열림", S14("etc")),
  ].join("")) + ul(["우선 연락 칸 옆 ? 에 '알림톡·연락을 이 보호자 번호로 먼저 발송합니다. 번호를 적은 보호자만 고를 수 있습니다.' 안내가 뜸. " + SRC]), true);
const c03 = card("03", "고르기 — 학교 · 학년 · 성별", "보조창 '기본' 묶음. 칩이 아니라 칸을 누르면 아래로 펼쳐지는 목록.",
  "학교는 찾기 칸이 있고 없는 학교는 \"'…' 새로 추가\"로 넣음. 학년은 고른 학교의 학교급에 맞는 학년만, 성별은 여학생 · 남학생. 고르면 목록이 닫히고 값이 그 자리에 보임.",
  well([
    st("학교 — 찾기 칸에 글자를 침", S14("dd-school")),
    st("학년 — 학교급(초등학교)에 맞는 학년만", S14("dd-grade")),
    st("성별 — 칩 모양 값 2개", S14("dd-gender")),
    st("셋을 다 고른 뒤", S14("after-dd")),
  ].join("")) + ul(["학교를 먼저 고르면 학년 목록이, 학년을 먼저 고르면 학교 목록이 그 학교급으로 걸러짐. " + SRC]), true);
const c04 = card("04", "생년월일 — 입력 중(달력) · 입력한 뒤", "보조창 '기본' 묶음의 생년월일.",
  "20120314처럼 숫자만 치면 2012/03/14로 바뀌고 만 나이가 옆에 작게 붙음. 칸을 누르면 달력 팝오버가 같이 펼쳐짐. 비워도 저장됨.",
  well([
    st("입력 중 — 달력이 아래로 펼쳐짐", S14("bd-cal")),
    st("Enter 뒤 — 2012/03/14 · 만 14세", S14("bd-ok")),
  ].join("")) + ul([SRC]), true);
const c05 = card("05", "문의 경로 · 등록 보류", "보조창 '문의' 묶음: 문의 일시(처음엔 지금 시각) · 문의 경로 · 희망 시작일 · 등록 보류.",
  "문의 경로는 목록에서 고르거나 직접 입력(칩 모양으로 보임). 등록 보류 스위치를 켜면 머리의 상태 점이 '등록 보류'로 바뀜(수강 등록이 없을 때만 있는 칸).",
  well([
    st("문의 경로 — 목록이 펼쳐짐(찾기 · 직접 입력)", S14("src")),
    st("등록 보류를 켬 — 머리 점이 바뀜", S14("hold")),
  ].join("")) + ul([SRC]), true);
const c06 = card("06", "다 채운 모습 · 저장 · 임시 저장", "보조창 아래 줄 [취소] [임시 저장] [저장] 과 그 뒤에 뜨는 알림.",
  "새 학생은 [저장]을 눌러야만 학생 표에 들어감(저장 전에는 표에 없음). 저장하면 표 맨 아래에 줄이 생기고 보조창은 그 학생의 정보 창으로 바뀌며, 아래에 알림이 뜸. [임시 저장]은 표에 넣지 않고 따로 둠.",
  well([
    st("모든 칸을 채운 모습", S14("filled")),
    '<div style="display:flex;flex-direction:column;gap:20px">' + st("[저장] 뒤 알림", S14("toast-save")) + st("[임시 저장] 뒤 알림", S14("toast-temp")) + "</div>",
  ].join("")) + ul(["닫을 때(✕ · Esc · 다른 줄 누름) 적은 것이 있으면 저절로 임시 저장, 없으면 그냥 닫힘. " + SRC]), true);
const r07 = card("07", "앱에 없음 — 옛 설계에 있던 것", "이 장을 앱 화면으로 바꾸며 뺀 그림(앱에 없는 그림은 새로 만들지 않음).",
  "앱의 실제 모습이 최신(대표 261214). 아래는 앱에 없어 장에서 뺀 것.",
  ul([
    "학교 · 학년 · 성별 · 상태를 칩 한 줄로 고르는 그림, 칩이 6개까지 보이고 넘치면 \"+ n\" 칩이 되는 그림. 앱은 칸을 누르면 목록이 펼쳐지는 방식(03).",
    "상태를 고르는 칩 · 이름 칸 아래 상태 줄. 앱은 머리 오른쪽에 점 하나로만 보이고 고르지 않음(01).",
    "라벨 뒤 \"· 필수\" 표시, 학교부터 시작하는 칸 순서 · 칸 순서 표. 앱은 연락처 → 문의 → 기본 순이고 이름만 필수라 빈 이름을 오류 안내로 알림(01).",
    "저장하면 표 맨 위에 파랑 테두리 새 줄이 생기는 그림. 앱은 표 맨 아래에 줄이 생기고 보조창이 정보 창으로 바뀜(06).",
    "손으로 쌓은 조립 견본. 앱 실제 화면(01 ~ 06)으로 바뀜.",
  ]), true);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P14", no: ["08", "09"], title: "학생 추가 보조창 칸 — 정보 줄 부품(C-P51) · 앱 stu-block.js stuInfo",
  sources: ["tools/menus/students/stu-block.js — stuInfo(r, nar): 등록 창도 정보 탭과 같은 정보 줄(저장 전 줄 r.draft이면 세그먼트 없이 연락처 · 문의 · 기본 · 형제/자매 순서)", "tools/menus/students/stu-block.js — stuSaveField(저장 전 줄에는 알림 없이 바로 씀) · nwCommit([저장]에서 확정) · nwTemp · nwCancel", "tools/menus/parts/info-lib.js — infoVals(명세 noSeg · fresh · hot)"],
  check: [{ file: "tools/menus/students/stu-block.js" }, { file: "tools/menus/parts/grid-lib.js" }, { file: "tools/menus/parts/info-lib.js" }],
  note: "등록 창의 칸은 따로 만든 폼이 아니라 정보 줄 부품(C-P51)이 그린다(대표 261221 C2). 위 01 ~ 07 그림의 칸 모양은 옛 폼 기준이고, 지금 칸 모양 · 입력기는 C-P51을 본다. 이 장은 등록 흐름(이름 · 같은 이름 안내 · 아래 단추)의 기준.",
  vals: [
    ["stuInfo(r, nar)", "함수", "stuInfo(새 줄, true)", "정보 줄 명세. r.draft(저장 전 줄)이면 noSeg · fresh · hot을 붙이고 학생 번호 줄을 뺌"],
    ["noSeg · fresh · hot", "참거짓 · 함수", "{ noSeg: true, fresh: true, hot: (e) => nwHot(e) }", "세그먼트 탭 끔 · 빈 줄에 입력 예시 보임 · 줄 입력 안의 Ctrl+Enter · Ctrl+S를 등록 창 단축키로 넘김"],
    ["stuSaveField(r, patch, label, quiet)", "함수", "stuSaveField(r, { sp: '010-0000-0012' }, '학생 연락처')", "이미 있는 줄 = 바로 저장 + 알림. 저장 전 줄 = 그 줄에 쓰기만(알림 없음) — [저장]에서 확정"],
    ["r.name · r.school · r.grade · r.gender", "글", "'예시이름' · '예시중' · '중2' · '여학생'", "새 학생 한 줄 값: 이름(머리 입력 nwSet) · 학교 · 학년 · 성별"],
    ["r.bd · r.sp · r.iq · r.want · r.addr · r.remarks", "글", "'2012.03.14' · '010-0000-0012'", "생년월일 · 학생 연락처 · 문의 일시 · 희망 시작일 · 주소 · 특이사항"],
    ["r.gs · r.gsP · r.sch · r.sib", "목록 · 수", "[{ rel:'어머니', ph:'010-0000-0013' }] · 0", "보호자 줄 · 우선 연락 줄 번호 · 학교 줄 · 형제/자매로 이은 학생 열쇠"],
    ["nwCommit · nwTemp · nwCancel", "함수", "nwCommit()", "[저장](이름 필수 · 꼴이 틀린 줄이 있으면 멈춤) · [임시 저장] · [취소]"],
  ] });

const body = `<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${BG};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">C-P14 · 학생 추가 부품 — 이름 · 연락처 · 생년월일 · 저장</span><span style="font-size:14px;color:${G};line-height:1.7">학생 > 학생 > "+ 학생 추가"의 오른쪽 보조창과 표의 새 줄에 쓰는 부품. 입력 기본 모양은 C-P04a(FormParts), 보조창 틀은 C-P03b, 표 규칙은 C-P04(TableParts), 토스트·연결 끊김은 C-P13. 팝오버·메뉴는 z-index 100, 전체 덮개는 200. 예시 데이터만 씁니다.</span></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px;align-items:start">
${[c01, c02, c03, c04, c05, c06, r07].join("\n")}
${tl}
</div>
</div>`;

const out = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>C-P14 · 학생 추가 부품</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
${PL_CSS}</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"⟦값:파랑-7|글자⟧","options":["⟦값:파랑-7|글자⟧"]},"$preview":{"width":1440,"height":${process.argv[3] || 4200}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;
const RESET14 = ":where(.p14) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
const out14 = out.replace("</style>\n</helmet>", RESET14 + "\n" + [...css14].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
fs.writeFileSync(process.argv[2], out14);
console.log("written", out14.length);
