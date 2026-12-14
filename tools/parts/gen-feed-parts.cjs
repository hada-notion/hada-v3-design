// node gen-feed-parts.cjs [<out>] [높이] — 부품 장 FeedParts(피드 부품) = 앱 피드가 쓰는 부품 그대로 (장 쪽 손그림 0)
//   (--check = project/FeedParts.dc.html 이 지금 원본과 같은지만 봄, rebuild가 부름)
//   · 마크업 = 앱 피드 보기 부품 원본(tpl/feed-view.html) — 같은 글 줄 · 댓글 줄 조각을 값만 바꿔 채움 (글 카드 보기 · 속성 줄 보기 두 조각을 각각 잘라 씀)
//   · 모양(.fd-*) = 엔진 규칙(core/01-markup)을 찾아 그대로 옮김, 값 이름표(⟦값:…⟧)는 값 층 읽기 길(inject-hook)로 풂
//   · 색 = 엔진 옵션 팔레트(OPTPAL0)에서 이름으로 · 사람 이름 = seed-names.json · 장 틀(제목 · 카드 · 끝 카드 둘)은 gen-a-lib · sheet-tail 함수
//   · 읽기 편집기는 장에서 그릴 수 없어 본문 줄로 대신하되 글자 · 줄 높이 · 여백은 편집기 규칙에서 읽음
require("./values/inject-hook.cjs");   // 값 이름표를 읽을 때 값으로(rebuild 밖에서 혼자 돌려도 같음)
const A = require("./gen-a-lib.cjs"), T = require("./sheet-tail.cjs");
const { fs, path } = A;
const ROOT = path.join(__dirname, "..", "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const TPL = rd("tools/parts/tpl/feed-view.html"), MK = rd("tools/menus/parts/core/01-markup.txt"), J04 = rd("tools/menus/parts/core/04-js.txt");
if (TPL.includes("⟦값:")) throw new Error("값 이름표가 안 풀림 — 이름이 values.json에 없음: " + (TPL.match(/⟦값:[^⟧]*⟧/) || [""])[0]);

// ---- 앱 규칙 · 팔레트 · 예시 이름 찾기 ----
const CSS = MK.split("\n").filter((l) => /^\.fd-|^@container \(max-width:[^)]*\)\{\.fd-/.test(l)).map((l) => l.replace(/\s*\/\*.*$/, "")).join("\n");
if (!/\.fd-box\{/.test(CSS) || !/\.fd-cm\{/.test(CSS)) throw new Error("앱 .fd-* 규칙을 못 찾음(core/01-markup.txt)");
const BOXW = +CSS.match(/\.fd-box\{max-width:(\d+)px/)[1];   // 피드 상자 폭 = 앱 규칙에서
const PAL = eval(J04.match(/OPTPAL0\(\) \{ return (\[\[.*?\]\]); \}/)[1]);   // [키, 이름, 바탕, 글자, 이름, 점]
const clr = (n) => { const p = PAL.find((x) => x[4] === n); if (!p) throw new Error("팔레트에 없는 색 " + n); return { bg: p[2], ink: p[3] }; };
const AV = ["파랑", "주황", "초록", "보라", "분홍"].map(clr);   // 앱 avPal()과 같은 순서
const SEED = JSON.parse(rd("tools/seed-names.json")), NM = (kind, name) => { if (!(SEED[kind] || []).includes(name)) throw new Error("seed-names.json에 없는 이름: " + kind + " " + name); return name; };

// ---- 앱 템플릿 풀기(sc-if · sc-for · {{값}}만 쓰는 조각) ----
const get = (sc, p) => { let v = sc; for (const k of p.trim().split(".")) { if (v == null) return ""; v = v[k]; } return v == null ? "" : v; };
const lit = (sc, e) => (e.trim() === "true" ? true : e.trim() === "false" ? false : get(sc, e));
function blocks(s, tag, i) {   // i 위치의 <tag …> 짝 닫는 곳 찾기
  let d = 0, re = new RegExp("<(/?)" + tag + "[ >]", "g"); re.lastIndex = i;
  for (let m; (m = re.exec(s)); ) { d += m[1] ? -1 : 1; if (!d) return s.indexOf(">", m.index) + 1; }
  throw new Error("짝 없음 " + tag);
}
function expand(s, sc) {
  let out = "", i = 0;
  while (i < s.length) {
    const j = s.indexOf("<sc-", i);
    if (j < 0) { out += s.slice(i); break; }
    out += s.slice(i, j);
    const tag = s.startsWith("<sc-if", j) ? "sc-if" : "sc-for", end = blocks(s, tag, j), blk = s.slice(j, end), open = blk.slice(0, blk.indexOf(">") + 1), inner = blk.slice(open.length, blk.length - tag.length - 3);
    if (tag === "sc-if") { if (get(sc, open.match(/value="\{\{([^}]*)\}\}"/)[1])) out += expand(inner, sc); }
    else { const as = open.match(/as="([^"]+)"/)[1], list = get(sc, open.match(/list="\{\{([^}]*)\}\}"/)[1]) || []; list.forEach((it) => { out += expand(inner, Object.assign(Object.create(sc), { [as]: it })); }); }
    i = end;
  }
  return fill(out, sc);
}
function fill(s, sc) {
  s = s.replace(/ (?:onClick|onInput|onKeyDown|ondoc-change|hint-placeholder-\w+)="[^"]*"/g, "");
  s = s.replace(/ ([\w-]+)="\{\{([^}]*)\}\}"/g, (m, a, e) => { const v = lit(sc, e); if (a === "disabled") return v ? " disabled" : ""; if (/^(aria-pressed|aria-expanded|data-on)$/.test(a)) return " " + a + '="' + (v ? "true" : "false") + '"'; return " " + a + '="' + v + '"'; });
  return s.replace(/\{\{([^}]*)\}\}/g, (m, e) => { const v = lit(sc, e); return v === true || v === false ? "" : v; });
}

// ---- 본문(읽기 편집기 대신) — 앱 hada-doc[bare] 규칙: 한 줄 위아래 2px · 가로 0 · 편집기 줄 높이 ----
const ED = rd("tools/editor/hada-doc.js"), EDR = ED.match(/\.ed\{[^}]*font-size:(\d+)px;line-height:([\d.]+)[^}]*\}/), EDP = ED.match(/\.ed>\*\{[^}]*padding:(\d+)px/);   // 편집기 본문 규칙(글자 · 줄 높이 · 줄 위아래 여백)을 편집기 원본에서
if (!EDR || !EDP) throw new Error("hada-doc.js .ed 규칙을 못 찾음");
const TP = TPL.replace(/<hada-doc bare readonly data-fdbody="1" value="\{\{c\.bodyDoc\}\}"([^>]*)><\/hada-doc>/g, '<div data-fdbody="1"$1>{{c.bodyHtml}}</div>');
const LN = TP.indexOf('<sc-if value="{{fdLnOn}}"');   // 위 = 글 카드 보기(fdOn) · 아래 = 속성 줄 보기(fdLnOn)
if (LN < 0 || !TP.startsWith('<sc-if value="{{fdOn}}"')) throw new Error("피드 보기 템플릿 꼴이 바뀜(fdOn · fdLnOn 두 조각)");
const VIEW_CARD = TP.slice(0, LN), VIEW_LINE = TP.slice(LN);

// ---- 예시 값(이름 · 글만. 색은 팔레트 이름으로 · 사람은 seed-names.json) ----
const CHAT = TPL.match(/data-on="\{\{c\.cmOpen\}\}"[^>]*><svg[^>]*><path d="([^"]+)"/)[1];   // 댓글 아이콘 = 앱 템플릿의 것(상담 메뉴 아이콘 = 말풍선)
const PEN = require("./parts-lib2.cjs").P.pen;   // 새 글 칸 기본 아이콘(앱 shp('pen'))
const ic = { dOn: true, tOn: false, imgOn: false, can: "0", bg: clr("주황").bg, ink: clr("주황").ink, cur: "default", d: CHAT };
const who = (n, k) => ({ who: n, ini: n.slice(0, 1), abg: AV[k].bg, aink: AV[k].ink });
const chip = (t, c) => ({ chipOn: true, txtOn: false, t, cbg: clr(c).bg, cink: clr(c).ink });
const S1 = NM("직원", "양가윤"), S2 = NM("직원", "박도현"), S3 = NM("직원", "김미소"), S4 = NM("직원", "강하다");
const ppl = [who(S1, 0), who(S2, 2), who(S3, 1)];
const cm = (w, k, at, text, re, done) => Object.assign(who(w, k), { full: true, key: w + at, at, txtOn: true, parts: [{ style: "", text }], attOn: false, rxs: [], reOn: true, resOn: !re, resT: done ? "다시 열기" : "해결", resInk: done ? clr("회색").ink : clr("초록").ink, reN: "", indent: re ? "30px" : "0" });
const docHtml = (ps) => ps.map((t) => `<div style="padding:${EDP[1]}px 0;font-size:${EDR[1]}px;line-height:${EDR[2]};overflow-wrap:anywhere;word-break:keep-all">${t}</div>`).join("");
const card = (o) => Object.assign({ rsk: "r", actS: "0", ic, icTip: "", title: o.title, by: o.by, byOn: true, ini: o.by.slice(0, 1), abg: AV[o.k].bg, aink: AV[o.k].ink, tDsp: "flex", metaOn: true, propsOn: true, bodyOn: !!o.body, bodyHtml: docHtml(o.body || []), cmOpen: false, cmAria: o.n ? "댓글 " + o.n + "개" : "댓글 달기", cmN: o.n ? String(o.n) : "", cmHas: !!o.n, cmPpl: o.n ? ppl : [], cmShowCms: false, cmRows: [], cmMore: false, props: [], pinOn: false }, o);
const P1 = (open) => card({ title: "12월 학부모 상담 주간 안내", by: S1, k: 0, at: "2026.12.13 09:00 (오늘)", props: [chip("학부모 상담", "주황"), chip("완료", "초록")], body: ["12월 16일부터 한 주간 학부모 상담을 진행합니다. 상담 가능 시간은 첨부 파일을 확인해 주세요."], n: 3, cmOpen: open, cmShowCms: open, cmRows: open ? [cm(S2, 2, "오후 2:40", "수요일 16:00 이후로 가능합니다."), cm(S3, 1, "오후 3:02", "확인했습니다. 시간표에 반영해 둘게요."), cm(S1, 0, "오후 3:10", "반영 후 알려 주세요.", true)] : [] });
const P2 = card({ title: "수강료 정산 일정 변경", by: S3, k: 1, at: "2026.12.12 17:40 (어제)", props: [chip("수업 문의", "파랑")], body: ["이번 달 수강료 정산은 12월 12일(금)로 변경합니다. 청구 확정 전에 출결을 확인해 주세요."], n: 0 });
const LNS = [P1(false), P2, card({ title: "겨울방학 특강 일정", by: S4, k: 3, at: "2026.12.10 11:20", props: [chip("공지", "보라")] })];
const scope = (o = {}) => Object.assign({ fdOn: true, fdLnOn: true, cardsPb: 0, fdPinOn: false, fdWOff: true, fdWOn: false, fdNoun: "상담", fdPh: "새 상담을 남겨 보세요", fdIcTip: "", fdIcBg: clr("기본").bg, fdIcInk: clr("기본").ink, fdIcCur: "default", fdIcD: PEN, accent: "var(--fd-acc)", fdNone: false, fdNoneT: "아직 상담이 없습니다 · 위 칸에 첫 상담을 남겨 보세요" }, o);
const render = (view, o) => expand(view, scope(o)).replace(/--fd-acc:var\(--fd-acc\)/g, "").replace(/ style=""/g, "");
const put = (html) => `<div style="width:${BOXW}px;max-width:100%">${html}</div>`;
const CARDS = (cards, o) => put(render(VIEW_CARD, Object.assign({ fdCards: cards, fdNone: !cards.length }, o)));

const secs = [
  A.section("01", "피드 보기 — 글 줄 · 댓글 접힘", CARDS([P1(false), P2]), "피드 보기를 켠 표 화면(예: 학생 › 상담). 새 글 칸 + 글 줄. 글 줄을 누르면 오른쪽 보조창에서 상세가 열림.",
    `<div style="font-size:13px;line-height:1.8;color:${A.C("회색-8")}">테두리 하나(둥근 모서리) 안에 줄로 쌓음. 글 줄 = 제목 · 쓴 사람(오른쪽) · 날짜 · 속성 칩 · 본문 · 아래줄(댓글). 댓글이 있으면 개수와 작성자 아바타 요약, 없으면 댓글 아이콘만.</div>`),
  A.section("02", "댓글 펼침 — 같은 자리에서 왼선 아래로", CARDS([P1(true)], { fdWOff: false }), "글 줄의 댓글 아이콘을 누르면 펼침. 댓글은 그 글의 채팅 스레드.",
    `<div style="font-size:13px;line-height:1.8;color:${A.C("회색-8")}">아바타 요약은 사라지고(자리는 그대로) 왼선 아래에 댓글이 시간순으로. 답글은 들여 씀 · 해결 / 다시 열기 · 리액션 고르기 · 맨 아래 댓글 입력 칸.</div>`),
  A.section("03", "빈 피드", CARDS([]), "글이 하나도 없을 때 상자 안 한 줄 안내.", ""),
  A.section("04", "속성 줄 보기", put(render(VIEW_LINE, { fdLn: LNS })), "피드 보기의 세부 '속성 줄' — 본문 · 댓글 없이 줄마다 아이콘 · 제목 · 속성 칩 · 쓴 사람 · 날짜만 한 줄씩.", ""),
].join("\n");

const TL = T.tail({ id: "C-P06", no: ["05", "06"], title: "피드 보기 템플릿 값", sources: ["tools/parts/tpl/feed-view.html (피드 보기 마크업)", "tools/menus/parts/chartfeed-lib.js (값을 만드는 엔진 함수)", "tools/menus/parts/core/01-markup.txt (.fd-* 모양)"],
  check: [{ file: "tools/parts/tpl/feed-view.html" }, { file: "tools/menus/parts/chartfeed-lib.js" }],
  note: "장은 엔진 함수를 부르지 않고 같은 꼴의 예시 값만 채움 — 값 이름은 템플릿의 {{…}} 그대로.",
  vals: [["fdCards", "목록", "글 줄 값 목록", "글 카드 보기의 글 줄(제목 · 쓴 사람 · 날짜 · 속성 · 본문 · 댓글)"], ["fdNone", "참/거짓", "true", "글이 없을 때 안내 줄"], ["fdLn", "목록", "줄 값 목록", "속성 줄 보기의 줄"], ["cmRows", "목록", "댓글 줄 값 목록", "펼친 글 줄의 댓글(이름 · 시각 · 글 · 들임 · 해결)"], ["cmPpl", "목록", "아바타 3개", "접힌 글 줄의 댓글 작성자 요약"], ["props", "목록", "칩 · 글", "글 줄 속성(칩 · 글 · 학생 · 클래스 · 직원)"], ["bodyDoc", "읽기 편집기 값", "블록 목록", "글 본문(장에서는 본문 줄로 대신)"]] });

const CSSBLOCK = `<style>\n/* .fd-* = 앱 엔진 규칙을 그대로 옮긴 것 */\n${CSS}\n</style>`;
const DEST = path.join(ROOT, "project", "FeedParts.dc.html"), CHECK = process.argv[2] === "--check";
const HH = /("\$preview":\{"width":\d+,"height":)(\d+)/, have = fs.existsSync(DEST) ? fs.readFileSync(DEST, "utf8") : "";
const H = +process.argv[3] || (have.match(HH) ? +have.match(HH)[2] : 3000);
const out = A.page({ title: "피드·댓글 부품", head: "C-P06 · 피드 부품 — 피드 · 댓글", sub: "앱의 피드 보기가 쓰는 부품 그대로 — 글 카드 보기(글 줄 · 댓글 접힘 · 펼침 · 빈 상태)와 속성 줄 보기. 같은 부품 원본에 예시 값만 채워 만든 장입니다.", body: secs + "\n" + TL, h: H })
  .replace("</helmet>", CSSBLOCK + "\n</helmet>");
if (CHECK) { const same = have === out; console.log((same ? "✓ " : "✗ ") + "FeedParts 장 = 앱 피드 부품 원본" + (same ? " 같음" : " — 어긋남: node tools/parts/gen-feed-parts.cjs 로 다시 만들 것(rebuild가 만듦)")); process.exit(same ? 0 : 1); }
fs.writeFileSync(process.argv[2] || DEST, out);   // 인자 없으면 project/FeedParts.dc.html(생성물 — rebuild가 만듦, 커밋 안 함)
