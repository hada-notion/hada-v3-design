// 보기 장(C-P58~61 · 2-2-25, 대표 261214 "화면은 딱 보기까지만") 공용 틀 — 보기마다 장 한 장: 예시 데이터로 도는 엔진 그림 4가지 상태 + 부품에 없는 것(키 요청)
// 그림 = tools/parts/p58/*.html — 엔진(docs/app 일반 표 화면의 core · grid-lib · card-lib · chartfeed-lib)이 그린 DOM을 계산된 CSS 그대로 뜬 것. 장에서 손으로 따로 그리지 않음.
//   다시 뜨는 법: node tools/parts/p58-capture.cjs --snap  (README '보기 장' 줄)
// 장 생성기(gen-p58~61.cjs)는 이 파일의 sheet(def)만 부름. 메뉴 이름 · 열 이름 · 단계 이름은 안 넣음(항목 1 · 이름 A 같은 일반 예시 값).
const L = require("./parts-lib2.cjs"), fs = require("fs"), path = require("path");
const { card, ul, well, st, note, tbl, page } = L;
const DIR = path.join(__dirname, "p58");
const RESET = ":where(.p58) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;
// 갈래 번호 = 기획 문서(화면작업-경계-부품제작-261214.md) 2-2 키 추가의 ①~⑦
const GALLE = { 1: "① 기간 period", 2: "② 카드 보기 묶음", 3: "③ 캘린더", 4: "④ 창 칸 confirm.fields", 5: "⑤ 보조창 overview.byState", 6: "⑥ 찾아 추가하기 findAdd", 7: "⑦ 이름" };

function sheet(def) {
  const css = new Map();
  const S = (n) => {
    const h = fs.readFileSync(path.join(DIR, "p58-" + def.key + "-" + n + ".html"), "utf8");
    return `<div class="p58" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (mm, s) => {
      if (/flex-wrap:wrap/.test(s)) s = s.replace(/(^|;)width:([0-9.]+)px/, (w, a, x) => `${a}width:${Math.ceil(+x) + 1}px`);   /* 줄바꿈 상자는 소수 폭 그대로면 반올림으로 다음 줄로 넘어감 → 1px 여유(gen-p37과 같음) */
      if (!css.has(s)) css.set(s, "q58-" + css.size.toString(36));
      return ` class="${css.get(s)}"`;
    }) + `</div>`;
  };
  // 한 화면 = 타이틀 줄(134) + 본문(710, 보조창 포함) — 1440 화면에서 왼쪽 메뉴 · 위 바를 뺀 오른쪽 1159 폭. 이 뜬 그림이 곧 엔진 결과
  const frame = (state) => `<div style="width:1159px;max-width:100%;overflow:hidden;border:1px solid #E3E1DC;border-radius:8px;background:#FFFFFF">${S(state + "-t")}${S(state + "-b")}</div>`;
  const slot = (title, why) => `<div style="width:1159px;max-width:100%;box-sizing:border-box;border:1.5px dashed #CFCCC5;border-radius:8px;background:#FFFFFF;padding:28px 24px;display:flex;flex-direction:column;gap:6px;color:#6B6962;font-size:13px;line-height:1.7"><span style="font-size:14px;font-weight:700;color:#2E2D29">${title}</span><span>${why}</span></div>`;
  const cards = [];
  cards.push(card("01", "타이틀 줄 + 기간 머리 · 보조창 닫힘", def.where, def.rule,
    well(st("처음 모습 — 예시 줄 6개 · 보조창 닫힘", frame("base")), true) + ul(def.base), true));
  if (def.noAside) cards.push(card("02", "보조창 열림", def.where, "부품에 없음 — 그림 대신 키 요청(아래 05)", well(slot("보조창 열림 — 부품에 없음", def.noAside), true), true));
  else cards.push(card("02", "보조창 열림", def.where, def.asideRule || "줄을 누르면 오른쪽에 보조창(380)이 열림 — 본문은 그만큼 좁아짐. 닫기는 위 ✕.", well(st("줄 하나 눌러 보조창 열림", frame("aside")), true), true));
  cards.push(card("03", "빈 상태", def.where, def.emptyRule, well(st("예시 줄 0개", frame("empty")), true), true));
  cards.push(card("04", "끝남 접힘 — 부품에 없음", "기간 머리 아래에서 끝난 줄 n개를 한 줄로 접어 두는 모양.", "기획 2-2 ① — period done:'fold'(끝남 n 접힘). 새로 그리지 않고 비워 둠.",
    well(slot("끝남 접힘 — 부품에 없음 (키 요청 ① period done:'fold')", "지금 엔진의 기간 머리(period)는 그 기간의 줄만 보여 주고, 끝난 줄을 접어 두는 줄이 없음. 2-1 값 · 부품 세션이 키를 만들면 이 칸에 같은 예시 데이터로 채움."), true), true));
  cards.push(card("05", "키 요청 목록", "이 보기에서 부품에 없어 비워 둔 것 — 2-1 값 · 부품 세션에 넘김.", "갈래 번호 = 기획 문서 2-2 키 추가 ①~⑦. 새 블록 · 새 키 · 새 모양은 이 장에서 만들지 않음.",
    tbl(["없는 것", "갈래", "키 제안(2-1이 정함)", "이 장 어디"], def.keys.map((k) => [k[0], GALLE[k[1]] || k[1], m(k[2]), k[3]]), [300, 190, 420, 210]), true));
  let body = cards.join("\n");
  const style = RESET + "\n" + [...css].map(([s, c]) => `.${c}{${s.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n");
  let out = page(def.no + " · " + def.name, def.no + " · " + def.name + " — " + def.head, def.sub, body, def.height || 4600);
  out = out.replace("</style>\n</helmet>", style + "\n</style>\n</helmet>");
  return { out, css: css.size };
}
module.exports = { sheet, m, GALLE };
