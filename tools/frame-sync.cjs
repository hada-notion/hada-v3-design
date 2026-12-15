// [261213 틀 통합] 엔진 Screens 와 엔진에서 조립되는 화면은 이제 복사본이 아니다: 엔진 조각(parts/core/*.txt)은 틀 구역을 자리 조각만 두고, 읽을 때(parts/core/read-core.cjs) 이 Full 의 구역을 펼침. 틀은 Full 한 곳에서만 고친다.
//   아래 복사는 남은 표준 화면의 같음 검사 · 옛 방식 화면용(Full 을 바탕으로 조립하는 설정 · 매뉴얼 · 대시 · 학원정보도 틀은 Full 에서 바로 옴).
// 기본 틀 한 벌(261208 대표 "기본틀부터 순차적으로" · 과제 261208-v3공통틀표)
// 틀 원본 = project/Full.dc.html (C-S03 기본 틀 표준 페이지). 틀 구역만 표준 화면들에 그대로 복사한다.
//   node tools/frame-sync.cjs           — 원본 틀 구역을 TARGETS에 복사(바뀐 파일만 씀)
//   node tools/frame-sync.cjs --check   — 복사본이 원본과 한 글자라도 다르면 1로 완료(빌드 · 시험에서 부름)
//   node tools/frame-sync.cjs --mark <파일>  — 표시가 없는 화면에 틀 구역 표시를 넣음(처음 한 번)
// 기본 틀 = 상단 · 사이드바 · 우측 채팅바 · 타이틀 · 본문 · 보조창(대표 261208). 틀 구역 일곱:
//   css(공통 스타일) · 위(바탕 격자 + 학원 칸 + 상단 바 + 사이드 메뉴) · 타이틀(머리 상자 + 제목 줄) · 본문(본문 상자 + 보조창 상자 · 폭 끌기)
//   채팅(채팅 + 학원·관 메뉴 · 관 추가 창) · 메뉴(shellVals: 메뉴 · 아이콘 값) · 코드(frameInit ~ frAside: 틀 상태 · 채팅 · 알림 · 검색 · 관 · 보조창 폭)
// 틀 구역 안의 "자리"(<!-- ○자리:이름 --> ~ <!-- ●자리:이름 -->)는 각 화면 몫 — 복사할 때 그 화면 내용을 그대로 둔다.
//   자리: 타이틀(탭 · 도구 줄) · 본문(표 · 캘린더 · 카드 · 차트) · 보조창(머리 · 탭 · 칸)
// 복사본 안 틀 구역은 고치지 않는다 — Full.dc.html에서 고치고 이 도구를 돌린다. --mark는 css · 위 · 채팅 · 메뉴 · 코드만 넣음(타이틀 · 본문은 손으로).
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
const SRC = "Full.dc.html";
const TARGETS = ["Screens.dc.html", "Library.dc.html", "Progress.dc.html", "Dash.dc.html", "Settings.dc.html", "Manual.dc.html"];   // 표준 화면부터 하나씩 늘림(대표 261208 "다른 화면은 건들지 말고")
const NOTE = "원본 Full.dc.html · tools/frame-sync.cjs가 복사 — 여기서 고치지 말 것";
const R = [
  { k: "css", a: "/* ▼틀:css " + NOTE + " */", b: "/* ▲틀:css */" },
  { k: "위", a: "<!-- ▼틀:위 " + NOTE + " -->", b: "<!-- ▲틀:위 -->" },
  { k: "타이틀", a: "<!-- ▼틀:타이틀 " + NOTE + " -->", b: "<!-- ▲틀:타이틀 -->" },
  { k: "본문", a: "<!-- ▼틀:본문 " + NOTE + " -->", b: "<!-- ▲틀:본문 -->" },
  { k: "채팅", a: "<!-- ▼틀:채팅 " + NOTE + " -->", b: "<!-- ▲틀:채팅 -->" },
  { k: "메뉴", a: "  // ▼틀:메뉴 " + NOTE, b: "  // ▲틀:메뉴" },
  { k: "코드", a: "  // ▼틀:코드 " + NOTE, b: "  // ▲틀:코드" },
];
// 복사 · 자리 지키기는 공통(tools/sync-core.cjs — table-sync와 같음)
const { run } = require("./sync-core.cjs");
// 처음 한 번: 구조로 경계를 찾아 표시를 넣음
const fnEnd = (s, st) => { let d = 0; for (let k = s.indexOf("{", st); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (d === 0) return k + 1; } } throw new Error("함수 끝 못 찾음"); };
const CSS = ["body{margin:0;overflow-x:hidden}", "html,body,*{scrollbar-width:thin;scrollbar-color:transparent transparent}", "*:hover{scrollbar-color:⟦값:회색-3⟧ transparent}", "*::-webkit-scrollbar{width:8px;height:8px;background:transparent}", "*::-webkit-scrollbar-track,*::-webkit-scrollbar-corner{background:transparent}", "*::-webkit-scrollbar-thumb{background:transparent;border-radius:4px}", "*:hover::-webkit-scrollbar-thumb{background:⟦값:회색-3⟧}", "button{font-family:inherit}", "@keyframes chatfade{from{opacity:0}to{opacity:1}}", "@media (prefers-reduced-motion:reduce){.chatfade{animation:none!important}}"];
function mark(f) {
  let s = fs.readFileSync(P + f, "utf8");
  if (s.includes("▼틀:")) throw new Error(f + ": 이미 표시가 있음");
  // css: 공통 줄을 빼서 <style> 바로 뒤 한 덩어리로
  const h0 = s.indexOf("<style>", s.indexOf("<helmet>")) + 7, h1 = s.indexOf("</style>", h0);
  let lines = s.slice(h0, h1).split("\n"); const miss = CSS.filter((c) => !lines.includes(c)); if (miss.length) throw new Error(f + ": 공통 스타일 줄 없음 " + miss[0]);
  lines = lines.filter((l) => !CSS.includes(l));
  s = s.slice(0, h0) + "\n" + R[0].a + "\n" + CSS.join("\n") + "\n" + R[0].b + lines.join("\n") + s.slice(h1);
  // 위: 바탕 격자 여는 줄 ~ "<!-- 4) " 앞
  const xa = s.indexOf("<x-dc>"), root = s.indexOf("\n<div ", s.indexOf("</helmet>")) + 1, h4 = s.indexOf("<!-- 4) ");
  if (root < xa || h4 < root) throw new Error(f + ": 위 구역 경계 못 찾음");
  s = s.slice(0, root) + R[1].a + "\n" + s.slice(root, h4) + R[1].b + "\n" + s.slice(h4);
  // 채팅: "<!-- 6) " ~ 바탕 격자 닫는 </div> 앞
  const c6 = s.indexOf("<!-- 6) "), xe = s.indexOf("</x-dc>"), close = s.lastIndexOf("</div>", xe);
  if (c6 < 0 || close < c6) throw new Error(f + ": 채팅 구역 경계 못 찾음");
  s = s.slice(0, c6) + R[2].a + "\n" + s.slice(c6, close) + R[2].b + "\n" + s.slice(close);
  // 메뉴: shellVals
  const m0 = s.indexOf("  shellVals() {"); if (m0 < 0) throw new Error(f + ": shellVals 없음");
  const m1 = fnEnd(s, m0); s = s.slice(0, m0) + R[3].a + "\n" + s.slice(m0, m1) + "\n" + R[3].b + s.slice(m1);
  // 코드: frameInit ~ frShellVals 끝
  const j0 = s.indexOf("  frameInit(rs, ss) {"), jl = s.indexOf("  frShellVals() {"); if (j0 < 0 || jl < j0) throw new Error(f + ": frameInit ~ frShellVals 없음");
  const j1 = fnEnd(s, jl); s = s.slice(0, j0) + R[4].a + "\n" + s.slice(j0, j1) + "\n" + R[4].b + s.slice(j1);
  fs.writeFileSync(P + f, s); console.log("표시 넣음", f);
}
const args = process.argv.slice(2);
if (args[0] === "--mark") { mark(args[1]); process.exit(0); }
process.exit(run({ dir: P, src: SRC, targets: TARGETS, regions: R, what: "틀", tool: "tools/frame-sync.cjs", check: args.includes("--check") }) ? 1 : 0);
