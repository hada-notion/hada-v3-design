// 모바일 층 글 규칙 시험(공통틀표-규칙 5-14, 대표 261213 "막히는 지점은 부품으로") — 읽기만 하는 정적 검사. tools/mobile-check.cjs가 부르고, 혼자도 돌림: node tools/mobile-rules.cjs
//   ⓪ 마크업은 MP로만: mobile.js에 이름표(c-l-a-s-s)·style 붙은 태그 0
//   ⓪-2 모양은 공용 원본으로만: mobile.js · mobile-parts.js 에 색 값 사본(#… · rgb() · hsl()) 0 · style 글(태그 style= · MP 인자로 넘기는 style 글) 0
//        mobile.css: 공용 부품을 쓰는 모바일 클래스(app/mobile-core-css.cjs MOBILE_SEL — .m-seg · .m-cpill · .m-ckr · .m-ckg · #m-toast)에 색을 다시 적지 않음(엔진 조각 사본 0) · 공용 부품 클래스(.ck-*)를 mobile.css에서 고치지 않음
//        + 값 사본: 공용 팔레트 전체(core/*.txt · 확인창 tpl · 부품 문서 parts/gen-*.cjs · parts-lib — 클래스 CSS · 인라인 style · JS)와 같은 값을 mobile.css 어디(선택자 목록 밖 · :root 변수 값 포함)에 적어도 사본 — var(--ck-*)로 · 이름 색(aliceblue 등) 0
//   ⓪-3 엔진은 E로만: mobile.js 의 E 블록 바깥에서 엔진 메서드 · 엔진 상태 · 엔진 붙잡기 0 · 엔진 저장 열쇠(모바일 · 입구 열쇠 밖 hada-v3-*) 0,
//        엔진 줄 칸(draft · k0 · att · enr · stuT · mk · lx · bBg · bInk) 직접 읽기 0(점 · 대괄호 · 구조분해) · E가 넘긴 원본 줄(ref) 속 읽기 0
// --self: 일부러 어긴 줄을 넣어 위 검사가 실제로 잡는지 확인(시험의 시험)
const fs = require("fs"), path = require("path");
const { MOBILE_SEL, coreColors, normColor } = require("./app/mobile-core-css.cjs");
/* CSS 이름 색(148개) — 팔레트 열쇠(gray · brown · orange · yellow · green · blue · purple · pink · red)는 JS에서는 색 열쇠라 빼고 봄 */
const NAMES = "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(" ");
const PALKEYS = new Set(["gray", "brown", "orange", "yellow", "green", "blue", "purple", "pink", "red"]);
const NAMED_CSS = new RegExp("(?:^|[:\\s,(])(" + NAMES.join("|") + ")(?=\\s*(?:[;,)!]|$))", "i");
const NAMED_JS = new RegExp("['\"`](" + NAMES.filter((n) => !PALKEYS.has(n)).join("|") + ")['\"`]", "i");
const FILES = ["mobile.js", "app/mobile-parts.js", "mobile.css"];
module.exports = function rules(ok, fail, over) {
  const rd = (f) => (over && over[f] != null ? over[f] : fs.readFileSync(path.join(__dirname, f), "utf8"));
  const noBlk = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ""));   // 여러 줄 주석은 지우되 줄 수는 그대로
  const noLine = (l) => l.replace(/\/\*.*?\*\/|\/\/ .*$/g, "");
  const TAGATTR = new RegExp("<[a-z]+[^>]*\\s(c" + "lass|style)=");
  { const bad = rd("mobile.js").split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => TAGATTR.test(l));
    if (bad.length) fail("mobile.js에 직접 그린 마크업 " + bad.length + "줄(모바일 부품 MP로): " + bad.slice(0, 5).map((b) => b[0]).join(", ") + "행"); else ok("mobile.js 직접 그린 마크업 0(모두 모바일 부품 MP)"); }
  const COL = /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?\b|\b(?:rgba?|hsla?)\s*\(/, STY = /\bstyle\s*[=:]|\.style\b|['"][a-z-]+\s*:\s*[^'"]*;\s*['"]|['"](?:padding|margin|font|color|background|height|width|opacity|border)[a-z-]*\s*:/;
  ["mobile.js", "app/mobile-parts.js"].forEach((f) => { const L = noBlk(rd(f)).split("\n").map((l, i) => [i + 1, noLine(l)]);
    const h = L.filter(([, l]) => COL.test(l)), s = L.filter(([, l]) => STY.test(l));
    if (h.length) fail(f + " 색 값 사본 " + h.length + "줄: " + h.slice(0, 5).map((b) => b[0]).join(", ") + "행"); else ok(f + " 색 값 사본 0(#… · rgb · hsl)");
    if (s.length) fail(f + " style 글 " + s.length + "줄: " + s.slice(0, 5).map((b) => b[0]).join(", ") + "행"); else ok(f + " style 글 0"); });
  { const css = noBlk(rd("mobile.css")), R = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].replace(/^[\s\S]*@media[^{]*$/, "").trim(), dec: m[2], line: css.slice(0, m.index).split("\n").length }));
    const SEL = new RegExp("(?:\\.|#)(?:" + MOBILE_SEL.join("|") + ")(?![\\w-])"), CORE = /\.ck-[\w-]+|\[data-ck(?:now)?\b/;
    const cp = R.filter((r) => SEL.test(r.sel) && COL.test(r.dec)), co = R.filter((r) => CORE.test(r.sel));
    if (cp.length) fail("mobile.css 공용 부품 색 사본 " + cp.length + "곳(엔진 조각에서 실어 오므로 다시 적지 않음): " + cp.slice(0, 4).map((r) => r.line + "행 " + r.sel).join(" | ")); else ok("mobile.css 공용 부품 색 사본 0(" + MOBILE_SEL.join(" · ") + ")");
    if (co.length) fail("mobile.css가 공용 부품 클래스를 고침 " + co.length + "곳: " + co.slice(0, 4).map((r) => r.line + "행 " + r.sel).join(" | ")); else ok("mobile.css 공용 부품 클래스(.ck-*) 고침 0");
    /* 값 사본(선택자 목록 밖 · 변수 값 포함): 잘라 온 부품 CSS에 있는 색 값과 같은 글을 mobile.css 어디에 적어도 사본 → var(--ck-*) 로 */
    const CC = coreColors(), vc = [];
    R.forEach((r) => (r.dec.match(/#[0-9A-Fa-f]{3,8}\b|rgba?\([^)]*\)/g) || []).forEach((c) => { if (CC.has(normColor(c))) vc.push(r.line + "행 " + (r.sel || ":root").slice(0, 30) + " " + c); }));
    if (vc.length) fail("mobile.css 공용 값 사본 " + vc.length + "곳(var(--ck-*) 로): " + vc.slice(0, 4).join(" | ")); else ok("mobile.css 공용 값 사본 0(공용 팔레트 색 " + CC.size + "개 — 엔진 · 확인창 tpl · 부품 문서 parts, 선택자 · 변수 값 모두)");
    const nm = R.filter((r) => NAMED_CSS.test(r.dec));
    if (nm.length) fail("mobile.css 이름 색 " + nm.length + "곳: " + nm.slice(0, 4).map((r) => r.line + "행 " + r.sel + " " + (r.dec.match(NAMED_CSS) || [""])[0]).join(" | ")); else ok("mobile.css 이름 색(aliceblue 등) 0"); }
  /* 말투(용어표 T1~T5 · 대표 261212 ③A): 안내·알림 = 합니다체, 해요체 쓰지 않음, 확인문 = '~하시겠습니까?' */
  const YO = /(?:어|아|해|돼|워|져|예|에|네|써|봐|줘|와|켜|려|러|여)요(?![가-힣])|[가-힣]까요\?/;   /* '~하세요'(행동 요구, T4) · 필요 · 중요는 걸리지 않음 */
  ["mobile.js", "app/mobile-parts.js"].forEach((f) => { const L = noBlk(rd(f)).split("\n").map((l, i) => [i + 1, noLine(l)]).filter(([, l]) => YO.test(l));
    if (L.length) fail(f + " 해요체 " + L.length + "줄(용어표 = 합니다체): " + L.slice(0, 4).map(([n, l]) => n + "행 " + (l.match(YO) || [""])[0]).join(" | ")); else ok(f + " 해요체 0(합니다체)"); });
  /* 메뉴 경로: 시작하기 입구 칸은 실제 자리로 보여 줌 — 입구 이름·링크는 tools/base-links.cjs(ENTRY)에서만, mobile.js에 글로 적지 않음 */
  { const G = require("./base-links.cjs").GROUP, L = noBlk(rd("mobile.js")).split("\n").map((l, i) => [i + 1, noLine(l)]).filter(([, l]) => l.includes("'" + G) || l.includes('"' + G) || l.includes("`" + G));
    if (L.length) fail("mobile.js에 입구 이름 '" + G + "' 글 " + L.length + "줄(경로는 ENTRY = base-links에서): " + L.slice(0, 3).map(([n]) => n).join(", ") + "행"); else ok("mobile.js 입구 경로 글 0(ENTRY = base-links)"); }
  /* 메뉴 이름: mobile.js가 적은 메뉴 자리(MOB 열쇠 'g/n' · pcUrl 표 ['g', 'n'] · menuUrl('g', 'n'))는 모두 지금 메뉴(parts/p21-menu.json)에 있어야 함 — 옛 이름이 남으면 PC 주소가 빈 화면으로 감 */
  { const MJ = JSON.parse(fs.readFileSync(path.join(__dirname, "parts", "p21-menu.json"), "utf8")).menu, has = (g, n) => MJ.some(([x, it]) => x === g && it.some((y) => y[0] === n));
    const L = noBlk(rd("mobile.js")).split("\n").map(noLine), P = [];
    L.forEach((l) => { if (/const MOB\s*=/.test(l)) [...l.matchAll(/'([^'\/]+)\/([^']+)'\s*:/g)].forEach((m) => P.push([m[1], m[2]]));
      if (/function pcUrl/.test(l)) [...l.matchAll(/\[\s*'([^']+)'\s*,\s*'([^']+)'\s*\]/g)].forEach((m) => P.push([m[1], m[2]]));
      [...l.matchAll(/menuUrl\(\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/g)].forEach((m) => P.push([m[1], m[2]])); });
    const bad = P.filter(([g, n]) => !has(g, n));
    if (!P.length) fail("mobile.js 메뉴 자리를 못 찾음(MOB · pcUrl · menuUrl)"); else if (bad.length) fail("mobile.js 메뉴 자리가 지금 메뉴에 없음 " + bad.length + "곳: " + bad.slice(0, 4).map((p) => p.join(" › ")).join(" | ")); else ok("mobile.js 메뉴 자리 " + P.length + "곳 모두 지금 메뉴(p21-menu.json)"); }
  ["mobile.js", "app/mobile-parts.js"].forEach((f) => { const L = noBlk(rd(f)).split("\n").map(noLine).filter((l) => NAMED_JS.test(l));
    if (L.length) fail(f + " 이름 색 " + L.length + "줄: " + L.slice(0, 3).map((l) => (l.match(NAMED_JS) || [""])[0]).join(" | ")); else ok(f + " 이름 색 0(팔레트 열쇠만)"); });
  { const src = noBlk(rd("mobile.js")), a = src.indexOf("const E = (function"), b = a < 0 ? -1 : src.indexOf("\n  })();", a);
    if (a < 0 || b < 0) fail("mobile.js 엔진 접근 한 곳(E)을 못 찾음"); else {
      /* 엔진 이름표(표 세션 tools/parts/engine-api.json, 분담표 19): E 안에서 엔진(c)에서 부르거나 읽는 이름은 이 표의 이름 + state(틀 기본 — 상태 읽기, setState와 짝)만 */
      const API = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, "parts", "engine-api.json"), "utf8")).names);
      const ENG = new RegExp("(?<!\\bE)\\.(" + API.concat(["homeChecks", "optNear", "pick"]).join("|") + ")\\(|\\.state\\b|\\bFunction\\(|screen-att|\\bcomp\\b");   // 엔진 붙잡기(창 안 comp 읽기)는 comp · .state 로 잡음
      { const eb = src.slice(a, b), used = new Set([...eb.matchAll(/\bc\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1])), off = [...used].filter((n) => !API.includes(n) && n !== "state");
        if (off.length) fail("E가 엔진 이름표(parts/engine-api.json)에 없는 이름을 씀: " + off.join(" · ") + " — 표 세션에 이름표 추가를 요청하거나 부르지 않기"); else ok("E 엔진 이름 " + used.size + "개 모두 이름표 안(engine-api.json " + API.length + "개 + state)");
        /* 수강 한 건 판정 = 학생 화면 공용 stuEnrSt(e)(enrState + 휴원 stuPz, 대표 작업 261213 다른 눈) — 모바일이 enrState를 직접 부르거나 휴원 칸 e[5]를 읽으면 사본 */
        const es = [...eb.matchAll(/\bc\.enrState\(|\be\[5\]/g)].map((m) => m[0]);
        if (es.length) fail("E가 수강 판정 사본을 씀(enrState 직접 · e[5]) " + es.length + "곳 — 공용 stuEnrSt(e)로"); else ok("E 수강 한 건 판정 = 공용 stuEnrSt(e)"); }
      /* 엔진 줄 칸 — E가 돌려주는 모바일 모양에는 이 이름이 없음(E가 absKey · key · month · enrolls · makeup 등으로 바꿔 줌). 모바일 자체 이름 묶음(P 아이콘 · VIEWS · badge · M · MP · E · S 상태표)은 빼고 봄 */
      /* 점 읽기 · 대괄호 읽기 r['draft'] · 구조분해 ({ draft, k0 }) => · const { k0 } = */
      const F = "draft|k0|att|enr|stuT|mk|lx|bBg|bInk";
      const ROWF = new RegExp("(?<!\\b(?:P|VIEWS|badge|M|MP|E|S|TABS))\\.(" + F + ")\\b(?!\\s*\\()|\\.ref\\.\\w|\\.ref\\[|\\[\\s*['\"`](" + F + ")['\"`]\\s*\\]|\\(\\s*\\{[^}]*\\b(" + F + ")\\b[^}]*\\}\\s*\\)\\s*=>|\\b(?:const|let|var)\\s*\\{[^}]*\\b(" + F + ")\\b[^}]*\\}\\s*=");
      const L = (src.slice(0, a) + src.slice(b)).split("\n").map(noLine);
      const out = L.filter((l) => ENG.test(l)), rf = L.filter((l) => ROWF.test(l));
      if (out.length) fail("E 바깥 엔진 접근 " + out.length + "줄: " + out.slice(0, 3).map((l) => l.trim().slice(0, 60)).join(" | ")); else ok("E 바깥 엔진 접근 0");
      /* 엔진 저장 열쇠: E 밖에서 쓰는 저장 열쇠 글은 모바일 자기 것(hada-v3-m · hada-v3-m-recent)과 입구 로그인(hada-v3-app)만 — 그 밖 hada-v3-* (화면 저장 hada-v3-screen-* 등)은 E로 */
      const KEYS = new Set(["hada-v3-m", "hada-v3-m-recent", "hada-v3-app"]), ks = [];
      L.forEach((l) => (l.match(/['"`]hada-v3[\w-]*['"`]/g) || []).forEach((k) => { if (!KEYS.has(k.slice(1, -1))) ks.push(k); }));
      if (ks.length) fail("E 바깥 엔진 저장 열쇠 " + ks.length + "곳: " + ks.slice(0, 4).join(" · ")); else ok("E 바깥 엔진 저장 열쇠 0(모바일 · 입구 열쇠만)");
      if (rf.length) fail("E 바깥 엔진 줄 칸 직접 읽기 " + rf.length + "줄(E가 모바일 모양으로 넘길 것): " + rf.slice(0, 3).map((l) => (l.match(ROWF) || [""])[0] + " ← " + l.trim().slice(0, 50)).join(" | ")); else ok("E 바깥 엔진 줄 칸 직접 읽기 0"); } }
};
if (require.main === module) {
  if (process.argv.includes("--self")) {
    // 시험의 시험: 깨끗한 원본에 어긴 줄 하나씩 넣고 그 검사가 잡는지
    const base = {}; FILES.forEach((f) => { base[f] = fs.readFileSync(path.join(__dirname, f), "utf8"); });
    const CASES = [
      ["mobile.css 공용 부품 색 사본", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-ckr{border-top:1px solid #EFEEEB}\n}"), /공용 부품 색 사본/],
      ["mobile.css 지금 묶음 색 사본", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-ckg[data-now=\"1\"]{background:#F4F7FD}\n}"), /공용 부품 색 사본/],
      ["mobile.css 공용 클래스 고침", "mobile.css", (t) => t.replace(/\}\s*$/, ".ck-seg button{height:44px}\n}"), /공용 부품 클래스를 고침/],
      ["mobile.js rgb 색", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = 'rgb(31,30,27)';\n})();"), /mobile\.js 색 값 사본/],
      ["mobile-parts.js rgba 색", "app/mobile-parts.js", (t) => t + "\nconst zz = 'rgba(0,0,0,.2)';", /mobile-parts\.js 색 값 사본/],
      ["E 밖 줄 칸 draft", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = (r) => r.draft;\n})();"), /줄 칸 직접 읽기/],
      ["E 밖 줄 칸 k0", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = (x) => x.k0 + w.att;\n})();"), /줄 칸 직접 읽기/],
      ["E 밖 원본 줄 속", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = (w) => w.ref.lesson;\n})();"), /줄 칸 직접 읽기/],
      // 3차 재검사 빈틈 5개(대표 작업 261213)
      ["목록 밖 클래스 색(.m-ckh)", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-ckh{border-top:1px solid #E3E1DC}\n}"), /공용 값 사본/],
      ["변수로 돌아간 사본(--m-soft)", "mobile.css", (t) => t.replace(/--m-soft:var\(--ck-soft\)/, "--m-soft:#EFEEEB"), /공용 값 사본/],
      ["css 이름 색(aliceblue)", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-ckh{background:aliceblue}\n}"), /이름 색/],
      ["js 이름 색('aliceblue')", "app/mobile-parts.js", (t) => t + "\nconst zz = 'aliceblue';", /이름 색/],
      ["대괄호 읽기 r['draft']", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = (r) => r['draft'];\n})();"), /줄 칸 직접 읽기/],
      ["구조분해 ({draft,k0})=>", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = ({ draft, k0 }) => k0;\n})();"), /줄 칸 직접 읽기/],
      ["구조분해 const { k0 } =", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = (r) => { const { k0 } = r; return k0; };\n})();"), /줄 칸 직접 읽기/],
      // 4차 재검사: 체크 부품 밖 엔진 팔레트 값
      ["팔레트 값 사본(--m-sub)", "mobile.css", (t) => t.replace(/--m-sub:var\(--ck-sub\)/, "--m-sub:⟦값:회색-6⟧"), /공용 값 사본/],
      ["팔레트 값 사본(오류 빨강)", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-nb2{background:#9b2c20}\n}"), /공용 값 사본/],
      ["팔레트 값 사본(덮개 rgba 0.32)", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-sc2{background:rgba(31, 30, 27, 0.32)}\n}"), /공용 값 사본/],
      ["부품 문서 색 사본(알림톡 노랑 C-P23)", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-kkc>div:first-child{background:#FFE94A}\n}"), /공용 값 사본/],
      ["E 안 이름표 밖 엔진 이름", "mobile.js", (t) => t.replace("const E = (function", "const E = (function(){ const zz = (c) => c.attMemoRaw(); })(), E0 = (function"), /이름표.*없는 이름/],
      ["확인 창 색 다시 적음(.m-dl)", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-dl{background:#FAFAF8}\n}"), /공용 부품 색 사본/],
      ["기간 넘김 색 다시 적음(.m-pnt)", "mobile.css", (t) => t.replace(/\}\s*$/, ".m-pnt{color:#333333}\n}"), /공용 부품 색 사본/],
      ["해요체 안내(PC에서 써요)", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = '이 메뉴는 PC에서 써요.';\n})();"), /해요체/],
      ["해요체 확인문(할까요?)", "app/mobile-parts.js", (t) => t + "\nconst zz = '다시 발송할까요?';", /해요체/],
      ["입구 경로 글로 적음", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = '시작하기 › 클래스';\n})();"), /입구 이름/],
      ["옛 메뉴 이름(학생 › 보고·안내)", "mobile.js", (t) => t.replace("'보고서': ['보고안내', '학습보고서']", "'보고서': ['학생', '보고·안내']"), /지금 메뉴에 없음/],
      ["E 밖 엔진 직접(c.josa)", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = (c) => c.josa('수업', '은', '는');\n})();"), /E 바깥 엔진 접근/],
      ["수강 판정 사본 enrState(e[1], e[2], e[5])", "mobile.js", (t) => t.replace("c.stuEnrSt(e)", "c.enrState(e[1], e[2], e[5] || [])"), /수강 판정 사본/],
      ["엔진 저장 열쇠", "mobile.js", (t) => t.replace(/\}\)\(\);\s*$/, "  const zz = () => localStorage.getItem('hada-v3-screen-stu');\n})();"), /엔진 저장 열쇠/],
    ];
    let bad = 0;
    { let n = 0; module.exports(() => {}, () => { n++; }, base); if (n) { bad++; console.log("  ✗ 깨끗한 원본에서 이미 문제 " + n); } }
    CASES.forEach(([name, f, mut, want]) => { const o = Object.assign({}, base, { [f]: mut(base[f]) }); if (o[f] === base[f]) { bad++; console.log("  ✗ " + name + ": 어긴 줄을 못 넣음"); return; }
      const got = []; module.exports(() => {}, (m) => got.push(m), o); const hit = got.some((m) => want.test(m));
      if (!hit) bad++; console.log("  " + (hit ? "✓" : "✗") + " 어긴 줄 잡음 · " + name + (hit ? "" : " (잡힌 것: " + got.join(" / ") + ")")); });
    console.log(bad ? "시험의 시험 문제 " + bad : "시험의 시험 모두 맞음(" + CASES.length + "가지)"); process.exitCode = bad ? 1 : 0;
  } else { let n = 0; module.exports((m) => console.log("  ✓ " + m), (m) => { n++; console.log("  ✗ " + m); }); console.log(n ? "문제 " + n : "모두 맞음"); process.exitCode = n ? 1 : 0; }
}
