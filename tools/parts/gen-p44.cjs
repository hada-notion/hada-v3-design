// node gen-p44.cjs <out> — C-P44 색 고르기(공용) (대표 261213 · 🖥️ 요청 ④: 시작하기 › 색 설정 + 설정 › 환경 설정 학원 색이 부름)
// 그림 = 부품 함수 tools/parts/color-pick-lib.js(COLORPICK.render) · 학원 색 견본 = tools/parts/values/skin-lib.js(SKIN.make) · 옵션 10색 = 엔진 OPTPAL0(core/04-js)을 읽음
const L = require("./parts-lib2.cjs"), fs = require("fs"), path = require("path");
const { card, ul, well, st, note, tbl, page } = L;
const CP = require("./color-pick-lib.js"), SK = require("./values/skin-lib.js"), VAL = JSON.parse(fs.readFileSync(path.join(__dirname, "values/values.json"), "utf8"));
VAL.강조 = Object.assign({}, VAL.강조, require("./values/accent-lib.cjs").accent(VAL));   /* 묶음 hex = 뜻 → 색(accent-lib) */
const c = (n) => { const v = VAL.색[n]; if (!v) throw new Error("값 이름 없음: " + n); return v; };
const ca = (n, a) => { const h = c(n), x = parseInt(h.slice(1), 16); return "rgba(" + (x >> 16) + "," + ((x >> 8) & 255) + "," + (x & 255) + "," + a + ")"; };
const V = { c, ca, acc: VAL.강조 };
const P = eval(fs.readFileSync(path.join(__dirname, "../menus/parts/core/04-js.txt"), "utf8").match(/OPTPAL0\(\) \{ return (\[\[[\s\S]*?\]\]); \}/)[1]).map((r) => ({ name: r[4], dot: r[5].toUpperCase(), bg: r[2], ink: r[3] }));
const named = Object.fromEntries(P.map((p) => [p.dot, p.name]));
const one = (hx, extra) => CP.render(Object.assign({ pal: P, named, cur: hx, mode: "plain" }, extra || {}), V);
const skinOne = (hx, soft) => { const m = SK.make(hx, soft); return CP.render({ pal: P, named, cur: hx, mode: "skin", skin: m, msg: m.메모, tone: "" }, V); };
const purple = P.find((p) => p.name === "보라");

const c01 = card("01", "색 추가 — 시작하기 › 색 설정", "표의 색 칸 · 보조창의 색 칸. 옵션 10색 점을 누르거나 #코드를 쓰거나 RGB로 고름.",
  "이름 · 색코드 겹침 판정(colorDup · colorAdd)은 엔진 그대로 — 부품은 안내 글(msg)만 받아 그림. 이미 이름 있는 색(고정 10색 · 학원이 더한 색)은 이름을 같이 보임.",
  well(st("처음(안 고름)", one("")) + st("옵션 점을 누름", one(purple.dot)) + st("RGB로 고른 새 색", one("#2B4C9B")) + st("겹침 안내(엔진 판정)", one(purple.dot, { msg: "고정 색과 같은 색코드는 쓸 수 없습니다", tone: "err" }))));

const c02 = card("02", "학원 색 — 설정 › 환경 설정", "고른 색 하나로 강조 묶음 전체가 바뀜(단추 · 선택 줄 · 링크). 견본이 그 자리에서 한 번에 바뀜.",
  "계산 = skin-lib.js SKIN.make(색, 연한 바탕?). 옵션 10색을 고르면 그 색의 바탕이 연한 바탕이 됨, RGB로 직접 고르면 같은 색상에서 만듦. 흰 글자 · 선택 줄 글자 대비가 4.5 미만이면 같은 색상에서 진하게 + 안내 한 줄.",
  well(st("기본 — 하다 파랑", skinOne(VAL.강조.강조, VAL.강조.연한바탕)) + st("옵션 보라", skinOne(purple.dot, purple.bg)) + st("RGB 직접 — 밝은 노랑(자동으로 진하게)", skinOne("#FFD700"))));

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P44", no: ["03", "04"], title: "COLORPICK.render(입력, 값)",
  sources: ["tools/parts/color-pick-lib.js — COLORPICK.render · COLORPICK.hex", "tools/parts/values/skin-lib.js — SKIN.make(학원 색 견본 계산)", "tools/menus/parts/core/04-js.txt — OPTPAL0(옵션 10색)"],
  check: [{ file: "tools/parts/color-pick-lib.js" }],
  note: "부품은 그리기만 함 — 판정 · 저장은 부르는 쪽(메뉴) 몫. 색은 값 이름(회색 · 빨강) + 강조 묶음 변수라 학원 스킨을 따라감. 부르는 곳 2: 시작하기 › 색 설정 · 설정 › 환경 설정 학원 색(아직 메뉴 연결 전 — 순수 함수라 앱 바이트 변화 없음).",
  vals: [
    ["cur", "글", "\"#2B4C9B\"", "지금 고른 색(#RRGGBB). 비면 '고르지 않음'"],
    ["pal", "목록", "[{ name:\"보라\", dot:\"#…\" }] × 10", "옵션 10색(엔진 OPTPAL0). 점 색 = dot, 이름 = 점에 마우스를 올릴 때"],
    ["named", "묶음", "{ \"#…\": \"보라\" }", "이미 이름 있는 색(엔진 clNamed). 고른 색 옆에 이름을 같이 보임"],
    ["mode", "글", "\"plain\" | \"skin\"", "plain = 색 추가(고른 색 미리보기) · skin = 학원 색(스킨 견본 + 진하게 안내)"],
    ["skin", "묶음", "{ 강조, 연한바탕, 누름, 위글자 }", "mode 'skin'일 때 SKIN.make 결과 — 견본 단추 · 선택 줄 · 링크"],
    ["msg", "글", "\"고정 색과 같은 색코드는 쓸 수 없습니다\"", "안내 한 줄(겹침 · 형식 오류 · 진하게 했습니다). 엔진 판정을 부품은 그대로 보임"],
    ["tone", "글", "\"err\"", "'err' = 빨강 경고(role=alert), 그 밖 = 회색 안내"],
    ["pickDot · pickHex · pickRgb", "글", "\"onPickDot\"", "점 누름 · #코드 입력 · RGB 고르기 콜백 이름(마크업 onClick/onInput에 붙음). 시트에서는 비움"],
    ["V.c · V.ca · V.acc", "함수 · 묶음", "c(\"회색-9\")", "두 번째 인자 값: 색 이름 → 색, 이름 + 투명도 → rgba, 강조 묶음(학원 스킨 기본값)"],
  ] });

fs.writeFileSync(process.argv[2], page("C-P44 · 색 고르기", "C-P44 · 색 고르기 - 옵션 10색 · #코드 · RGB · 학원 색 견본", "시작하기 › 색 설정 · 설정 › 환경 설정 학원 색이 같이 부르는 공용 부품.", [c01, c02, tl].join("\n")));
console.log("ok");
