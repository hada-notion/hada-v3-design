// node gen-p03d.cjs <out> [높이] — C-P03d 틀 부품 · 채팅 버튼 · 떠 있는 채팅 판 · 기록 스레드 (2-1-1 · 대표 261214 4-06 채팅 버튼 · 261214 채팅 칸 기록 스레드)
// 앱 원본을 복사하지 않고 읽어 그린다 — 마크업 = project/Full.dc.html ▼틀:채팅의 채팅 구역(fab 동그라미 + 떠 있는 판 + 탭 줄 + 스레드), 값 = Full 틀 코드(frChatFab · frChatThread)가 만든 그대로.
// 옛 판(우측 340px 채팅 칸 · 접힘 띠 · 방 목록 · 시험 제어)은 앱에서 떼어짐(채팅 칸만 뗌 261213 · 채팅 버튼 261214) → 옛 손그림은 부품 보기 '이전' 탭(tools/parts/p03/old/C-P03d-*.html에 보관).
// 그리는 법(gen-p03c와 같음): 산출물 안에 마크업 글을 싣고 renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 펼침. 한 마크업을 여러 상태로 쓰므로 값 이름 앞에 접두(v_xxx.)를 붙임.
const fs = require("fs"), path = require("path");
const L = require("./p03-lib.cjs");
const { C, esc, card, stage, cap, specCard, page, names, SUB, MID, INK, LINE } = L;
const WH = C("회색-1"), EDGE = C("회색-3");

// ── 틀 구역 읽기(파일은 읽기만): 채팅 구역 = fab 동그라미 + 떠 있는 판(▼틀:채팅 안 fabOn 구역) ──
const CH = L.frame("채팅"), a0 = CH.indexOf('<sc-if value="{{fabOn}}"');
if (a0 < 0) throw new Error("표지 없음: <sc-if value=\"{{fabOn}}\" — 채팅 버튼 구역이 틀에 없음");
const MARK = CH.slice(a0).replace(/\s+$/, "");
const loopVars = (t) => new Set([...t.matchAll(/\bas="(\w+)"/g)].map((m) => m[1]));
const LV = loopVars(MARK), LIST = {}; for (const m of MARK.matchAll(/list="\{\{(\w+)\}\}"\s+as="(\w+)"/g)) LIST[m[2]] = m[1];
const put = (t, K) => t.replace(/\{\{(\s*)(\w+)/g, (m, sp, n) => (LV.has(n) || n === "true" || n === "false") ? m : "{{" + sp + K + "." + n);
const NAMES = names(MARK).filter((n) => n !== "true" && n !== "false");
const TOP = new Set(NAMES.map((n) => { const f = n.split(".")[0]; return LIST[f] || f; }));

// ── 값: Full 틀 코드를 그대로 불러 만듦 ──
const FULL = fs.readFileSync(path.join(L.ROOT, "project", "Full.dc.html"), "utf8");
const sa = FULL.indexOf('<script type="text/x-dc" data-dc-script'), s0 = FULL.indexOf("\n", sa) + 1, s1 = FULL.indexOf("</script>", s0);
class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(o) { Object.assign(this.state, typeof o === "function" ? o(this.state) : o); } }
const Comp = new Function("DCLogic", FULL.slice(s0, s1) + "\nreturn Component;")(DCLogic);
const ROOM = "예시 학생 A", MSGS = [
  { who: "예시 선생 B", at: "오후 3:20", text: "다음 주 시험 범위를 맞췄어요. @{학생|s2|예시 학생 B} 확인 부탁드려요." },
  { who: "예시 선생 C", at: "오후 3:42", text: "확인했습니다.", re: 0 },
  { who: "예시 선생 B", at: "오후 4:05", text: "숙제 제출 현황도 정리했어요." }];
const mkVals = (state, unread, W, aside) => {
  global.window = { addEventListener() {}, innerWidth: W || 1440, hadaChat: { unread: () => unread || 0 }, hadaBranch: { list: () => [{ name: "본관" }], has: () => false, cur: () => 0, set() {} } };
  global.parent = { hadaSrv: {}, hadaMe: { name: "예시 원장", role: "원장", email: "owner@example.com" }, hadaOnline: [], addEventListener() {} };
  global.document = undefined;
  const c = new Comp({ accent: C("파랑-7") }); Object.assign(c.state, state); const v = {}; Object.assign(v, c.renderVals());
  if (!aside) v.fabRight = 24;   /* 보조창이 없는 화면 = 오른쪽 24(틀 단독 renderVals는 보조창 폭 aw를 몰라 기본 폭을 더함) — 보조창이 열린 상태 그림만 24 + 보조창 폭 */
  return v;
};
const VARS = {   // 상태 이름 → [틀 state, 안 읽은 글 수]
  closed: [{}, 0], dot: [{}, 3], open: [{ chatFab: true }, 0], thread: [{ chatFab: true, chatRoom: "기록-1", chatLabel: ROOM + " 기록", added: { "기록-1": MSGS } }, 0],
  empty: [{ chatFab: true, chatRoom: "기록-2", chatLabel: "예시 수업 기록", added: {} }, 0], reply: [{ chatFab: true, chatRoom: "기록-1", chatLabel: ROOM + " 기록", added: { "기록-1": MSGS }, chatRe: 0, chatDraft: "@예시" }, 0],
  narrow: [{}, 2, 700], aside: [{ chatFab: true }, 2, 1440, true] };
const RAW = {}, VALS = {};
for (const K of Object.keys(VARS)) { const [st, un, W, as] = VARS[K], v = mkVals(st, un, W, as); RAW[K] = v; const o = {}; for (const k of TOP) if (k in v) o[k] = v[k]; VALS["v_" + K] = o; }
const P = (K) => put(MARK, "v_" + K);

// ── 그림 상자: 앱 본문 오른쪽 아래 구석(fab · 판이 right/bottom으로 앉음) ──
const box = (K, w, h, extra) => `<div style="position:relative;width:${w}px;height:${h}px;box-sizing:border-box;overflow:hidden;background:${C("회색-1.2")};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;box-shadow:0 0 0 1px ${EDGE};transform:translateZ(0)"><div style="position:absolute;left:16px;top:14px;font-size:12px;color:${SUB}">(화면 본문 — 채팅 버튼은 오른쪽 아래에 뜸 · 본문 폭은 안 줄어듦)</div>${extra || ""}${P(K)}</div>`;
const row = (...a) => `<div style="display:flex;gap:32px;align-items:flex-start;flex-wrap:wrap">${a.join("")}</div>`;
const R = (K, k) => RAW[K][k];

const s01 = card("01", "채팅 버튼 — 닫힘 · 안 읽은 글 점", `기본은 채팅 칸이 없음(본문 넓게). 화면 <b>오른쪽 아래 동그라미 하나</b>(52px, 강조 색), 안 읽은 글이 있으면 점. 누르면 본문 위로 떠서 열리고, 열린 동안 동그라미는 닫기(✕). 폭 767 이하에서는 안 보임(휴대폰 = 채팅 버튼 없음). 보조창이 열려 있으면 보조창 왼쪽으로 비켜남(<code>fabRight = 24 + 보조창 폭</code>). <b>앱 원본</b> — 틀 project/Full.dc.html ▼틀:채팅(마크업) · 틀 코드 frChatFab(값). 기획 tools/modules/기획/4-06-채팅버튼.md.`,
  row(cap("1) 닫힘 — 읽을 글 없음 (aria '" + R("closed", "fabLabel") + "')", box("closed", 420, 300)), cap("2) 닫힘 — 안 읽은 글 3개 (점 · aria '" + R("dot", "fabLabel") + "')", box("dot", 420, 300)), cap("3) 폭 700(휴대폰 쪽) — 채팅 버튼 숨김(fabOn = " + R("narrow", "fabOn") + ")", box("narrow", 420, 300)), cap("4) 보조창이 열린 화면 — 채팅 버튼 · 판이 보조창 왼쪽으로 비켜남(fabRight " + R("aside", "fabRight") + ")", box("aside", 900, 640, `<div style="position:absolute;right:0;top:0;bottom:0;width:380px;border-left:1px solid ${EDGE};background:${WH};padding:16px;font-size:12px;color:${SUB};box-sizing:border-box">(보조창 — 폭 380)</div>`))));
const s02 = card("02", "떠 있는 채팅 판 — 열림", `동그라미를 누르면 오른쪽에 <b>본문 위로 떠서</b> 열림(폭 360 · 높이 520까지, 둥근 모서리 · 그림자). 머리 '채팅' + 닫기 · 탭 줄 4개(${(R("open", "ctabs") || []).map((t) => t.label).join(" · ")}) · 몸통(스레드가 없으면 '아직 대화가 없습니다'). 바깥 누름 · Esc = 닫힘(Esc는 열린 메뉴 겹 순서에서 '채팅 판만 닫음').`,
  row(cap("1) 열림 — 대화 없음", box("open", 520, 640))));
const s03 = card("03", "기록 스레드 — 열림 · 답글 · 멘션 · 빈 스레드", `기록 탭 댓글(쓰기 · 답글 · 멘션 · 해결)은 이 판에서 함. 틀 쪽 경계는 둘뿐 — <code>채팅.열기(room, label)</code> · <code>채팅.보내기(room, text, att, re)</code>(window.hadaChat.open / .send로도 나감). 저장 꼴은 피드 댓글과 같음. 머리 줄 = 닫기 + 스레드 이름, 글마다 이름 · 시각 · 답글 · 해결(답글은 들여씀), 아래 입력 줄('댓글 쓰기 · @로 멘션' · 보내기).`,
  row(cap("1) 스레드 열림 — 글 3개(답글 1)", box("thread", 520, 640)), cap("2) 답글 쓰는 중 — '에게 답글' 띠 + @ 입력", box("reply", 520, 640)), cap("3) 빈 스레드 — '아직 댓글이 없습니다'", box("empty", 520, 640))));

const s04 = card("04", "앱에서 떼어진 것 — 옛 채팅 칸", `옛 판(오른쪽 340px 채팅 칸 · 접힘 64px 띠 · 방 목록 · 폭 끌기 · 시험 제어)은 앱에 없음 — 채팅 칸만 뗌(261213, <code>v.chatW = '0'</code>)하고 채팅 버튼으로 바뀜(261214). 손으로 그린 옛 판은 부품 보기 '이전' 탭에 그대로 있음.`, `<div style="font-size:13px;color:${SUB};line-height:1.8">방 목록 · 보내기 · 첨부 · 되돌리기는 채팅 모듈(2-3 chatmod-lib)로 옮겨 가는 중 — 틀에는 위 열고 · 보내기 경계만 남음.</div>`, { tag: "옛 판 떼어짐" });

// ── 입력 값 규격(마크업이 받는 값 이름 전부) ──
const MEAN = {
  fabOn: "채팅 버튼 보임(폭 767 초과)", fabOpen: "채팅 판 열림", fabClose: "닫기(판 ✕ · 바깥 누름 · Esc)", fabToggle: "동그라미 누름 — 열기 · 닫기", fabLabel: "동그라미 이름표(aria) — '채팅 열기' · '채팅 열기 · 안 읽은 글 n개' · '채팅 닫기'", fabIcon: "동그라미 안 아이콘 path(Feather message-square · 열리면 x)", fabDot: "안 읽은 글 점 보임(판이 닫혀 있고 n > 0)", fabRight: "오른쪽 띄움 px — 24 + 보조창 폭(보조창이 열리면 비켜남)", accent: "강조 색(학원 스킨) — 동그라미 바탕",
  ctabs: "탭 목록 — 이 화면 · 전체 · 안읽음 · 내 멘션", "t.label": "탭 글", "t.on": "고른 탭('true' · 'false')", "t.line": "탭 밑줄 색", "t.ink": "탭 글자 색",
  chatThOn: "스레드 열림(방이 있음)", chatThOff: "스레드 없음 — '아직 대화가 없습니다' 보임", chatThEmpty: "열린 스레드에 글이 없음", chatThLabel: "스레드 이름(머리 줄)", chatThBack: "'닫기' 누름 — 스레드 닫기",
  chatMsgs: "글 목록", "cm.who": "쓴 사람", "cm.at": "시각 글", "cm.parts": "글 조각 목록(글 · 멘션 칩)", "cm.indent": "들여쓰기(답글 24px)", "cm.root": "첫 글이면 참(답글 · 해결 단추 보임)", "cm.reply": "답글 누름", "cm.resolve": "해결 · 다시 열기 누름", "cm.resLabel": "'해결' · '다시 열기'",
  "pt.text": "조각 글", "pt.pick": "멘션 누름", "pt.style": "조각 꼴(style 글) — 멘션은 강조 색 칩 · 보통 글은 기본", chatReOn: "답글 대상 띠 보임", chatReTxt: "'<이름>에게 답글'", chatReCancel: "답글 취소", chatSug: "@ 멘션 후보 목록", "sg.name": "후보 이름", "sg.kind": "후보 종류(학생 · 직원 …)", "sg.pick": "후보 누름",
  chatDraft: "입력 글", chatType: "입력 변경", chatKey: "키 — Enter 보냄(Shift+Enter 줄바꿈 · 한글 조합 중 무시)", chatSend: "보내기 누름" };
const fieldOf = (n, v) => { const [f, ...r] = n.split("."); if (!r.length) return v[f]; let x = LIST[f] ? (Array.isArray(v[LIST[f]]) ? v[LIST[f]][0] : undefined) : v[f]; for (const k of r) x = x == null ? undefined : x[k]; return x; };
const typ = (x) => x === undefined ? "(값 없음)" : typeof x === "function" ? "누름(함수)" : Array.isArray(x) ? "목록" : typeof x === "object" ? (x === null ? "빈 값" : "묶음") : typeof x === "boolean" ? "참/거짓" : typeof x === "number" ? "수" : "글";
const show = (x) => { const s = typeof x === "function" ? "함수(누름)" : typeof x === "string" && x === "" ? "(빈 글)" : typeof x === "object" && x ? (Array.isArray(x) ? "목록 " + x.length + "개" : "묶음") : String(x); return s.length > 44 ? s.slice(0, 42) + "…" : s; };
const ex = (n) => { let d; for (const K of ["thread", "reply", "open", "dot", "closed", "empty"]) { const x = fieldOf(n, RAW[K]); if (x === undefined) continue; if (x !== "" && x !== false) return x; d = x; } return d; };
const MISS = NAMES.filter((n) => !(n in MEAN)); if (MISS.length) throw new Error("뜻 없음(MEAN에 적을 것): " + MISS.join(" · "));
const rows = NAMES.map((n) => { const x = ex(n); return [n, typ(x), show(x), MEAN[n]]; });
const s05 = specCard("05", `이 장이 그린 채팅 구역(▼틀:채팅 안 채팅 버튼 · 판 · 스레드)이 받는 값 전부(마크업의 값 이름) ${NAMES.length}개. 값은 Full 틀 코드(frChatFab · frChatThread)가 만든 이름 · 형 그대로이고, 예는 이 장 그림에 쓴 값입니다. 'x.y'는 목록 줄의 칸(첫 줄 값).`, rows);
const s06 = L.usesCard ? L.usesCard("06", "C-P03d", "채팅 버튼은 모든 표준 화면 틀에 들어 있습니다(틀 원본 = project/Full.dc.html). 기록 탭의 댓글은 이 판에서 씀.") : "";

const H = parseInt(process.argv[3]) || 3600;
fs.writeFileSync(process.argv[2], page({ title: "틀 부품 - 채팅 버튼 · 채팅 판", H,
  head: "틀 부품 · 채팅 버튼 · 채팅 판 · 기록 스레드 (실제 틀 원본)",
  sub: `채팅은 화면 오른쪽 아래 동그라미(채팅 버튼)로 열리는 떠 있는 판입니다(대표 261214 · 4-06). 이 장은 생성기(gen-p03d.cjs)가 project/Full.dc.html의 채팅 구역 마크업과 틀 코드(값)를 읽어 상태별 예시 값으로 그린 것입니다 — 틀이 바뀌면 생성기를 다시 돌리면 장이 따라옵니다. 옛 우측 채팅 칸 판은 부품 보기 '이전' 탭.`,
  secs: [s01, s02, s03, s04, s05, s06].filter(Boolean), vals: VALS }));
console.log("ok", NAMES.length, "names");
