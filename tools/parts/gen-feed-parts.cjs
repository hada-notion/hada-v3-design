// node gen-feed-parts.cjs <out> [높이] — (--check = project/FeedParts.dc.html 이 지금 원본과 같은지만 봄, rebuild가 부름)
// 부품 장 FeedParts(피드·댓글 부품) = 앱 피드가 쓰는 부품 그대로 (장 쪽 손그림 0)
//   · 마크업 = tools/parts/tpl/feed-view.html (앱 피드 보기의 부품 원본) — 같은 글 줄 · 댓글 줄 조각을 값만 바꿔 채움
//   · 모양(.fd-*) = tools/menus/parts/core/01-markup.txt 의 앱 규칙을 그대로 옮김(찾아 붙이기만 함, 다시 적지 않음)
//   · 색 = 앱 옵션 팔레트(core/04-js.txt OPTPAL0)에서 이름으로 꺼냄 — 이 파일에 색 값(hex)을 새로 적지 않음
//   · 읽기 편집기(hada-doc)는 장에서 그릴 수 없어 본문 줄(글자 · 줄 높이 · 여백은 편집기 hada-doc.js .ed 규칙에서 읽음)로 대신함
//   · 보기(mxView 등)·엔진 함수는 부르지 않고 값만 만든다(chartfeed-lib 안 건드림)
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const TPL = rd("tools/parts/tpl/feed-view.html"), MK = rd("tools/menus/parts/core/01-markup.txt"), J04 = rd("tools/menus/parts/core/04-js.txt");

// ---- 앱 규칙 · 팔레트 찾기 ----
const CSS = MK.split("\n").filter((l) => /^\.fd-|^@container \(max-width:900px\)\{\.fd-/.test(l)).map((l) => l.replace(/\s*\/\*.*$/, "")).join("\n");
if (!/\.fd-box\{/.test(CSS) || !/\.fd-cm\{/.test(CSS)) throw new Error("앱 .fd-* 규칙을 못 찾음(core/01-markup.txt)");
const PAL = eval(J04.match(/OPTPAL0\(\) \{ return (\[\[.*?\]\]); \}/)[1]);   // [키, 이름, 바탕, 글자, 이름, 점]
const clr = (n) => { const p = PAL.find((x) => x[4] === n); if (!p) throw new Error("팔레트에 없는 색 " + n); return { bg: p[2], ink: p[3] }; };
const AV = ["파랑", "주황", "초록", "보라", "분홍"].map(clr);   // 앱 avPal()과 같은 순서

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
const docHtml = (ps) => ps.map((t) => `<div style="padding:${EDP[1]}px 0;font-size:${EDR[1]}px;line-height:${EDR[2]};overflow-wrap:anywhere;word-break:keep-all">${t}</div>`).join("");
const NODOC = (h) => h.replace(/<hada-doc[^>]*data-fdbody="1"[^>]*><\/hada-doc>/g, (m) => "{{c.bodyHtml}}");
const TP = NODOC(TPL.replace(/<hada-doc bare readonly data-fdbody="1" value="\{\{c\.bodyDoc\}\}"([^>]*)><\/hada-doc>/g, '<div data-fdbody="1"$1>{{c.bodyHtml}}</div>'));
const cols = TP.slice(TP.indexOf('<div class="fd-cols">'), TP.lastIndexOf("</div></div></div></sc-if>") + "</div>".length);   // 바깥 스크롤 칸 빼고 .fd-cols만

// ---- 예시 값(이름 · 글만. 색은 팔레트 이름으로) ----
const CHAT = TPL.match(/data-on="\{\{c\.cmOpen\}\}"[^>]*><svg[^>]*><path d="([^"]+)"/)[1];   // 댓글 아이콘 = 앱 템플릿의 것(상담 메뉴 아이콘 = 말풍선)
const PEN = require("./parts-lib2.cjs").P.pen;   // 새 글 칸 기본 아이콘(앱 shp('pen'))
const ic = { dOn: true, tOn: false, imgOn: false, can: "0", bg: clr("주황").bg, ink: clr("주황").ink, cur: "default", d: CHAT };
const who = (n, k) => ({ who: n, ini: n.slice(0, 1), abg: AV[k].bg, aink: AV[k].ink });
const chip = (t, c) => ({ chipOn: true, txtOn: false, t, cbg: clr(c).bg, cink: clr(c).ink });
const B1 = ["12월 학부모 상담 주간 안내", "12월 16일부터 한 주간 학부모 상담을 진행합니다. 상담 가능 시간은 첨부 파일을 확인해 주세요."];
const ppl = [who("양가윤", 0), who("김준영", 2), who("윤세아", 1)];
const cm = (w, k, at, text, re, done) => Object.assign(who(w, k), { full: true, key: w + at, at, txtOn: true, parts: [{ style: "", text }], attOn: false, rxs: [], reOn: true, resOn: !re, resT: done ? "다시 열기" : "해결", resInk: done ? clr("회색").ink : clr("초록").ink, reN: "", indent: re ? "30px" : "0" });
const card = (o) => Object.assign({ rsk: "r", actS: "0", ic, icTip: "", title: o.title, by: o.by, byOn: true, ini: o.by.slice(0, 1), abg: AV[o.k].bg, aink: AV[o.k].ink, tDsp: "flex", metaOn: true, propsOn: true, bodyOn: true, bodyHtml: docHtml(o.body), cmOpen: false, cmAria: o.n ? "댓글 " + o.n + "개" : "댓글 달기", cmN: o.n ? String(o.n) : "", cmHas: !!o.n, cmPpl: o.n ? ppl : [], cmShowCms: false, cmRows: [], cmMore: false, props: [], pinOn: false }, o);
const P1 = (open) => card({ title: B1[0], by: "양가윤", k: 0, at: "2026.12.13 09:00 (오늘)", props: [chip("학부모 상담", "주황"), chip("완료", "초록")], body: [B1[1]], n: 3, cmOpen: open, cmShowCms: open, cmRows: open ? [cm("김준영", 2, "오후 2:40", "수요일 16:00 이후로 가능합니다."), cm("윤세아", 1, "오후 3:02", "확인했습니다. 시간표에 반영해 둘게요."), cm("양가윤", 0, "오후 3:10", "반영 후 알려 주세요.", true)] : [] });
const P2 = card({ title: "수강료 정산 일정 변경", by: "윤세아", k: 1, at: "2026.12.12 17:40 (어제)", props: [chip("수업 문의", "파랑")], body: ["이번 달 수강료 정산은 12월 12일(금)로 변경합니다. 청구 확정 전에 출결을 확인해 주세요."], n: 0 });
const scope = (cards, o = {}) => Object.assign({ fdPinOn: false, fdWOff: true, fdWOn: false, fdNoun: "상담", fdPh: "새 상담을 남겨 보세요", fdIcTip: "", fdIcBg: clr("기본").bg, fdIcInk: clr("기본").ink, fdIcCur: "default", fdIcD: PEN, accent: "var(--fd-acc)", fdCards: cards, fdNone: !cards.length, fdNoneT: "아직 상담이 없습니다 · 위 칸에 첫 상담을 남겨 보세요" }, o);
const FEED = (cards, o) => expand(cols, scope(cards, o)).replace(/--fd-acc:var\(--fd-acc\)/g, "");
const cap = (t, d) => `<div><div style="font-size:15px;font-weight:700">${t}</div><div style="font-size:12px;color:#6B6962;line-height:1.6;margin-top:2px">${d}</div></div>`;
const sec = (t, d, body) => `<section style="display:flex;flex-direction:column;gap:12px;min-width:0">${cap(t, d)}${body}</section>`;

const BODY = `
<div><div style="font-size:28px;font-weight:700">피드 · 댓글 부품</div><div style="font-size:14px;color:#6B6962;margin-top:6px;line-height:1.7">앱의 피드 보기(예: 학생 › 상담)가 쓰는 부품 그대로입니다 — 테두리 하나(둥근 16 · 폭 640) 안에 줄로: 새 글 칸과 글 줄이 같은 모양(아이콘 40 · 여백 16/20 · 줄 사이 선). 글 줄은 제목 15/700 · 쓴 사람(오른쪽, 아바타 22) · 날짜와 속성 칩(12) · 본문 · 아래줄(댓글). 댓글은 그 글의 채팅 스레드이며 접힘 줄(22px 아바타 요약) ⇄ 펼침(왼선 + 입력 칸)으로 바뀝니다. 마크업 원본 <code>tools/parts/tpl/feed-view.html</code> · 모양 <code>.fd-*</code>(엔진 core/01-markup) · 값 <code>chartfeed-lib.js</code>. 이 장은 같은 원본에 예시 값만 채워 만든 것입니다(<code>node tools/parts/gen-feed-parts.cjs</code>).</div></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,640px));gap:32px;align-items:start">
${sec("피드 상자 · 댓글 접힘", "새 글 칸(글쓰기 전) + 글 줄. 댓글이 있으면 아이콘 옆 개수와 작성자 아바타 요약이 보이고, 댓글이 없는 글은 댓글 아이콘만 보임. 글 줄을 누르면 오른쪽 보조창에서 상세가 열림.", `<div style="width:640px">${FEED([P1(false), P2])}</div>`)}
${sec("댓글 펼침", "댓글 아이콘을 누르면 같은 자리에서 펼침: 아바타 요약은 사라지고(자리는 그대로) 왼선 아래에 댓글이 시간순으로. 답글은 30px 들여 씀 · 해결 / 다시 열기 · 리액션 고르기 · 맨 아래 댓글 입력 칸.", `<div style="width:640px">${FEED([P1(true)], { fdWOff: false })}</div>`)}
${sec("빈 피드", "글이 하나도 없을 때 상자 안 한 줄 안내(가운데 14).", `<div style="width:640px">${FEED([])}</div>`)}
</div>
`;

const HEAD = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>피드·댓글 부품</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
body{margin:0}
html,body,*{scrollbar-width:thin}
button,input,select,textarea{font-family:inherit}
/* 아래 .fd-* = 앱 엔진 규칙(tools/menus/parts/core/01-markup.txt)을 그대로 옮긴 것 */
${CSS}
</style>
</helmet>
<div style="width:1920px;box-sizing:border-box;padding:56px 64px 72px;background:#FFFFFF;color:#1F1E1B;font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:40px">
`;
const DEST = path.join(ROOT, "project", "FeedParts.dc.html"), CHECK = process.argv[2] === "--check";
const HH = /("\$preview":\{"width":\d+,"height":)(\d+)/, have = fs.existsSync(DEST) ? fs.readFileSync(DEST, "utf8") : "";
const H = +process.argv[3] || (have.match(HH) ? +have.match(HH)[2] : 1100);
const out = HEAD + BODY.trim() + `
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1920,"height":${H}}}'>
class Component extends DCLogic { renderVals() { return {}; } }
</script>
</body>
</html>
`;
if (CHECK) { const same = have === out; console.log((same ? "✓ " : "✗ ") + "FeedParts 장 = 앱 피드 부품 원본" + (same ? " 같음" : " — 어긋남: node tools/parts/gen-feed-parts.cjs project/FeedParts.dc.html 로 다시 만들 것")); process.exit(same ? 0 : 1); }
fs.writeFileSync(process.argv[2] || DEST, out);   // 인자 없으면 project/FeedParts.dc.html(생성물 — rebuild가 만듦, 커밋 안 함)
