// node gen-p01.cjs <out> [높이] — C-P01 로그인 장 (대표 261213 '실제 코드에서 그리기', 묶음 B)
// 앱 입구가 실제로 쓰는 부품을 **복사하지 않고 읽어** 그린다:
//   · 마크업 부품 = tools/app/gate-parts.js 의 GP.*(page · hero · col · head · card · google · keep · err · note · link · rlogo · loading)
//   · 모양 = tools/build-app.cjs 의 입구 CSS(<style id="app-gate-css"> 덩이)
//   · 로고 · 구글 아이콘 = tools/app/gate-logo.svg · gate-google.svg
//   · 로그인 화면을 짜는 줄 = build-app.cjs 입구 스크립트의 paint()에서 로그인 구역(`const HERO=GP.hero();` ~ `return;`) — 정규식으로 잘라 예시 값(S · SRV · need)으로 돌림
//   · 오류 글 = 입구 스크립트의 LERR · MEERR 줄
// 입구는 tpl이 아니라 JS 문자열 부품이라 새 tpl 없음(앱 바이트 그대로). 옛 손그림 판 = prev-sets.json '12-13 실제 부품 전'(project 원본을 그 sha로 보관).
const L = require("./gen-real-lib.cjs"), { C, esc, rd, card, well, state, tbl, code, scaled, whereCard, fnTable, gateCss, scope, shell, SUB, TXT } = L;
const BA = rd("tools/build-app.cjs");
const pick = (re, what) => { const m = BA.match(re); if (!m) throw new Error("build-app.cjs 에서 못 찾음: " + what + " — 입구 스크립트 줄이 바뀜"); return m[0]; };
const GATE_PARTS = rd("tools/app/gate-parts.js").split("\n").filter((l) => !l.startsWith("//")).join("\n").replace(/\n$/, "");   // build-app.cjs 가 끼우는 것과 같은 글
const LOGO = rd("tools/app/gate-logo.svg").trim(), GICON = rd("tools/app/gate-google.svg").trim();
const SI = new Function(pick(/const SI=d=>.*\n/, "SI") + "return SI;")(), I_LOCK = pick(/const I_LOCK='[^']*'/, "I_LOCK").match(/'([^']*)'/)[1];
const eS = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const GP = new Function("LOGO", "esc", "SI", GATE_PARTS + "\nreturn GP;")(LOGO, eS, SI);
const LERR = new Function(pick(/const LERR=\{[^\n]*\};/, "LERR") + "return LERR;")();
const MEERR = new Function("LERR", pick(/const MEERR=\{[^\n]*\};/, "MEERR") + "return MEERR;")(LERR);
// 로그인 구역 = paint() 안 `if(!G.user){ … }` 의 마지막 덩이(`gEl.innerHTML=GP.page(HERO,GP.col(GP.rlogo()+` ~ return 앞). 앞의 HERO · need 두 줄은 예시 값으로 직접 둠(읽기 · 처음 설정 화면은 C-P28 몫)
const a = BA.indexOf("    gEl.innerHTML=GP.page(HERO,GP.col(GP.rlogo()+"), b = BA.indexOf("    return;", a);
if (a < 0 || b < a) throw new Error("build-app.cjs paint() 의 로그인 구역(gEl.innerHTML=GP.page(HERO,GP.col(GP.rlogo()+ ~ return;)을 못 찾음");
const LOGIN = new Function("GP", "GICON", "S", "SRV", "setupNeeded", "esc", "I_LOCK", "gEl", "const HERO=GP.hero(); const need=setupNeeded();\n" + BA.slice(a, b));
const login = (o) => { const gEl = {}; LOGIN(GP, GICON, Object.assign({ err: "", busy: false }, o.S), o.SRV || null, () => !!o.need, eS, I_LOCK, gEl); return gEl.innerHTML; };
const SRVK = (on) => ({ keep: () => on });   // 서버 모드 흉내 — keep()만 씀

const css = gateCss();
const W = 1920, H = 900, SC = 0.5, PAD = "gv";
const view = (html, sc) => scaled(html, W, H, sc || SC, PAD);
const frame = (html, w, h) => `<iframe title="입구 좁은 화면" style="width:${w}px;height:${h}px;border:1px solid ${C("회색-2.2")};border-radius:10px;background:${C("회색-1")};flex:none" srcdoc="${esc(`<!doctype html><meta charset=utf-8><style>html,body{margin:0;font-family:'Noto Sans KR',system-ui,sans-serif;color:${C("회색-9")};background:${C("회색-1.5")}}.gx{position:relative;width:100%;height:${h}px}${css}</style><div class="gx">${html}</div>`).replace(/"/g, "&quot;")}"></iframe>`;
const lg = (o) => login(o);
const ERRS = [["nouser", LERR.nouser], ["closed", LERR.closed], ["net", LERR.net], ["메일 확인 안 됨", MEERR["메일 확인 안 됨"]], ["이미 로그인이 붙은 직원", MEERR["이미 로그인이 붙은 직원"]]];

const secs = [];
secs.push(card("01", "화면 나눔 — 왼쪽 소개 칸 · 오른쪽 로그인 칸", "GP.page(GP.hero(), GP.col(GP.rlogo() + GP.head(…) + GP.card(GP.google(…) + GP.note(…)))) — 1920×900 화면을 절반으로 줄여 보임. 소개 칸 = GP.hero(): 로고 · 큰 문구 · 기능 줄 3 · 바닥 글.",
  well(state("시제품(서버 연결 끔)", view(lg({ S: {} })), "?srv=0 — 로그인 유지 줄 없음") + state("서버 모드(로그인 유지 줄 있음)", view(lg({ S: {}, SRV: SRVK(true) })), "?srv=1 — GP.keep(켬)"))));
secs.push(card("02", "로그인 카드 상태 — 누름 · 오류 5종 · 로그인 유지 · 처음 설정 링크", "카드 안은 GP.google → (GP.keep) → (GP.err) → GP.note 순서. 오류는 단추 아래 한 줄(role=alert). 오류 글은 입구 스크립트의 LERR · MEERR 줄 그대로.",
  well(state("로그인하는 중", view(lg({ S: { busy: true } }), 0.3), "S.busy — 단추 글 '로그인하는 중…'") + ERRS.map(([k, t]) => state("오류 · " + k, view(lg({ S: { err: t }, SRV: SRVK(true) }), 0.3), t)).join("") + state("로그인 유지 끔 + 관리자 처음 설정 링크", view(lg({ S: {}, SRV: SRVK(false), need: true }), 0.3), "서버가 '처음 설정 필요'일 때만 GP.link(I_LOCK …)"), { gap: 24 })));
secs.push(card("03", "불러오는 중 · 좁은 화면", "구글에서 돌아온 직후 · 로그인 유지로 다시 열 때는 로그인 화면 대신 GP.loading('불러오는 중…')만. 폭 900 아래는 소개 칸이 사라지고 로고(GP.rlogo) → 안내 → 카드(입구 CSS @media). 이 두 장은 폭이 달라야 해서 작은 창(iframe) 안에서 같은 CSS로 그림.",
  well(state("불러오는 중(S.boot)", frame(GP.loading("불러오는 중…"), 520, 220), "GP.loading(t, logo?) — logo가 있으면 늘 로고(첫 껍데기)") + state("좁은 화면(폭 420)", frame(lg({ S: { err: LERR.net }, SRV: SRVK(true) }), 420, 640), "소개 칸 숨김 · 작은 로고 · 카드"))));

// ── 끝 카드: 쓰는 곳 · 입력 값 규격 ──
const parts = fnTable(GATE_PARTS.split("\n").map((l, i, A) => l).join("\n"), "GP");
const LOGIN_USED = ["page", "hero", "hfoot", "feat", "col", "head", "card", "google", "keep", "err", "note", "link", "rlogo", "loading"];
const rowsOf = parts.filter((r) => LOGIN_USED.includes(r[0].slice(3)));
const stateRows = [["S.busy", "참/거짓", "false", "누르는 동안 단추 글 '로그인하는 중…'(다시 누름 막음)"], ["S.err", "글", "LERR.net", "단추 아래 오류 한 줄 — 없으면 안 그림"], ["S.boot", "참/거짓", "false", "참이면 로그인 화면 대신 GP.loading"], ["SRV", "객체|null", "{ keep() }", "서버 모드 — 있으면 로그인 유지 줄 · 안내 첫 줄"], ["need", "참/거짓", "false", "setupNeeded() — 서버가 처음 설정 필요일 때 '관리자 전용 · 처음 설정' 링크"], ["LOGO · GICON", "SVG 글", "gate-logo.svg · gate-google.svg", "tools/app/ 의 파일 — build-app.cjs 가 글로 끼움"]];
secs.push(whereCard("04", "C-P01", "입구(build-app.cjs)가 로그인 · 처음 설정 · 매뉴얼 · 불러오는 중을 모두 이 부품(GP.*)으로만 그림 — 규칙 5-13 '입구 화면은 부품만 부른다'."));
secs.push(card("05", "입력 값 규격", "입구 부품은 값이 아니라 낱말(글 · 단추 모양)을 직접 받는 JS 함수 — 앞 표는 이 장이 쓰는 GP 함수의 이름 · 인자 · 뜻(tools/app/gate-parts.js 앞 주석), 뒤 표는 로그인 구역이 읽는 입구 값.",
  `<div style="font-size:13px;font-weight:700;color:${TXT}">GP 함수 — 이름 · 형 · 예 · 뜻</div>` +
  tbl(["이름", "받는 값(인자)", "뜻"], rowsOf.map((r) => [r[0], r[1], r[2]]), [150, 260, 0]) +
  `<div style="font-size:13px;font-weight:700;color:${TXT};margin-top:6px">로그인 구역이 읽는 입구 값 — 이름 · 형 · 예 · 뜻</div>` + tbl(["이름", "형", "예", "뜻"], stateRows, [150, 110, 220, 0])));

const H2 = parseInt(process.argv[3]) || 3500;
require("fs").writeFileSync(process.argv[2], shell({
  htmlTitle: "로그인 부품 C-P01", title: "C-P01 · 로그인 부품 (실제 입구 부품)",
  lead: `앱 입구가 실제로 쓰는 부품 ${code("tools/app/gate-parts.js")}(GP.*)와 입구 CSS(${code("tools/build-app.cjs")})를 생성기(gen-p01.cjs)가 읽어 예시 값으로 그린 장입니다 — 짝 화면은 C-S01 로그인. 손으로 그린 옛 판은 부품 보기 '이전' 탭. 부품이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.`,
  css: scope(css, ".gv"), body: secs.join("\n"), H: H2 }));
console.log("ok");
