// node v4/check.cjs — V4 규칙 검사(브라우저 없이, 몇 초). 하나라도 걸리면 끝 값 1.
// 규칙은 아래 RULES 한 곳 — 이름 · 한 줄 설명 · 검사 함수. 규칙을 더할 때도 여기에만 더한다.
const fs = require("fs"), path = require("path");
const V4 = __dirname, t0 = Date.now();
const walk = (d, out) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f, out); else out.push(path.relative(V4, f).split(path.sep).join("/")); } return out; };
const ALL = walk(V4, []);
const TOOL = new Set(["check.cjs", "build.cjs", "README.md"]);
// 검사 대상 = 화면에 실리는 원본(값 한 장 · 그림 파일 · 도구 · 설명 글은 뺌)
const SRC = ALL.filter((f) => !TOOL.has(f) && !f.startsWith("values/") && !f.startsWith("assets/") && /\.(js|html|css)$/.test(f));
const read = (f) => fs.readFileSync(path.join(V4, f), "utf8");
// 설명 글(주석)은 검사에서 뺌: 줄 주석 · 덩이 주석 · HTML 주석
const code = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const CODE = Object.fromEntries(SRC.map((f) => [f, code(f)]));
const cssOf = (s) => (s.match(/css`[\s\S]*?`/g) || []).join("\n");
const hits = (re, pick) => { const out = []; for (const f of SRC) { if (pick && !pick(f)) continue; const m = CODE[f].match(re); if (m) out.push(f + " → " + [...new Set(m)].slice(0, 4).join(" , ")); } return out; };
const VARS = new Set((read("values/values.css").match(/--[^:;\s]+(?=:)/g) || []).map((x) => x.slice(2)));
const LOCAL = new Set(["bg", "ink", "w", "img", "chat-w", "as-w", "pop-x", "pop-y", "칸선", "칸-왼", "as-from", "칸선-위", "칸선-아래", "칸선-왼", "hue", "now", "pop-w", "c", "n", "r", "s", "e", "i", "h", "hz", "hours", "lines"]);   // 부품이 값(이름)을 건네받는 자리 — 값 자체는 늘 값 이름

const RULES = [
  ["날 색 0", "색은 값 이름으로만 — #hex · rgb() · hsl() 을 원본에 직접 적지 않는다(값 한 장 v4/values/ 와 그림 파일만 예외)",
    () => hits(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b(?![0-9A-Za-z_-])|\b(?:rgba?|hsla?)\(/g)],
  ["날 치수 0", "간격 · 크기 · 모서리 · 선 · 글자 크기는 값 이름으로만 — 모양 글(css)에 px 숫자를 직접 적지 않는다",
    () => SRC.map((f) => { const m = cssOf(CODE[f]).match(/-?\d*\.?\d+px\b/g); return m ? f + " → " + [...new Set(m)].slice(0, 6).join(" , ") : null; }).filter(Boolean)],
  ["날 굵기 · 층 · 시간 0", "굵기(font-weight) · 층(z-index) · 시간(ms · s)은 값 이름으로만(0 은 됨)",
    () => SRC.map((f) => { const m = cssOf(CODE[f]).match(/font-weight:\s*\d+|z-index:\s*-?\d+|(?<![\w.-])(?!0s\b)\d*\.?\d+m?s\b/g); return m ? f + " → " + [...new Set(m)].slice(0, 6).join(" , ") : null; }).filter(Boolean)],
  ["자리에 박은 모양 0", "글(HTML) 안 style 속성에는 값 이름을 건네는 변수(--이름)만 — 모양은 부품의 모양 글(css)에",
    () => SRC.map((f) => { const bad = (CODE[f].match(/style="[^"]*"/g) || []).filter((s) => !/^style="(\s*--[\w가-힣-]+:[^;"]*;?)+"$/.test(s.replace(/&quot;/g, ""))); return bad.length ? f + " → " + bad.slice(0, 3).join(" , ") : null; }).filter(Boolean)],
  ["없는 값 이름 0", "쓰는 값 이름(var(--이름))은 모두 값 한 장에 있어야 한다",
    () => SRC.map((f) => { const bad = [...new Set((CODE[f].match(/var\(--[^),\s]+/g) || []).map((x) => x.slice(6)))].filter((n) => !VARS.has(n) && !LOCAL.has(n) && !/['"+]/.test(n)); return bad.length ? f + " → " + bad.slice(0, 6).join(" , ") : null; }).filter(Boolean)],
  ["마크업 사본 0", "같은 마크업 덩어리(40자 넘는 태그)가 두 군데에 있으면 안 된다 — 부품 하나를 불러 쓴다",
    () => { const seen = new Map(), out = []; for (const f of SRC) for (const t of CODE[f].match(/<[a-zA-Z][^<>]{39,}>/g) || []) { const k = t.replace(/\s+/g, " "); if (seen.has(k)) out.push(f + (seen.get(k) === f ? " (같은 파일 안)" : " = " + seen.get(k)) + " → " + k.slice(0, 70) + "…"); else seen.set(k, f); } return out; }],
  ["모양 사본 0", "같은 모양 규칙(60자 넘는 선언 덩이)이 두 파일에 있으면 안 된다 — 같은 모양은 한 부품에",
    () => { const seen = new Map(), out = []; for (const f of SRC) for (const m of cssOf(CODE[f]).matchAll(/\{([^{}]{60,})\}/g)) { const k = m[1].trim().replace(/font-size:var\(--(글자꼴-[^)]+)-크기\);font-weight:var\(--\1-굵기\)/g, "$1"); if (k.length < 60) continue; if (seen.has(k) && seen.get(k) !== f) out.push(f + " = " + seen.get(k) + " → " + k.slice(0, 70) + "…"); else seen.set(k, f); } return out; }],
  ["입력칸은 정한 곳만", "<input · <textarea · <select 는 입력기(v4/inputs/)와 입구 폼(entry/gate-parts.js) · 채팅 댓글 칸(frame/chat.js) · 댓글(talk/draw.js)에만",
    () => hits(/<(?:input|textarea|select)\b/g, (f) => !f.startsWith("inputs/") && f !== "entry/gate-parts.js" && f !== "frame/chat.js" && f !== "talk/draw.js")],
  ["임시 안내 0", "'준비 중' 같은 임시 안내 · 임시 화면을 두지 않는다 — 아직 일이 없는 단추는 단추만 제자리에. 서버 구성에는 있는데 아직 그릴 수 없는 메뉴 · 부품의 자리 글은 page/state.js SOON 하나(넘김 뒤 47)",
    () => hits(/준비 중|준비중|coming soon/gi).filter((x) => !String(x).startsWith("page/state.js"))],
  ["아이콘은 아이콘 부품만", "<svg 는 아이콘 부품(v4/icons/)에만 — 다른 곳은 icon() 을 부른다",
    () => hits(/<svg\b/g, (f) => !f.startsWith("icons/"))],
  ["부품 안 자리 분기 0", "틀 · 입력기 · 아이콘 · 페이지 틀 · 표 · 정보 줄 · 보기 묶음 부품은 지금 주소 · 메뉴를 스스로 읽지 않는다 — 값은 부르는 쪽이 건넨다(부품 시험판 demo.html 은 부르는 쪽)",
    () => hits(/\blocation\.|\brouteOf\b|values\/menu\.js|route\.js/g, (f) => /^(frame|inputs|icons|core|page|table|info|view)\//.test(f) && !/(^|\/)demo\.html$/.test(f))],
  ["예시 데이터 길 0", "데이터 길은 서버 하나 — 예시 데이터 조각 · 예시 길 판정(srv=0 · hadaMode · demo · seed · 기기 저장 예시 표)을 두지 않는다. 부품 시험판(부품 폴더의 demo.html)은 앱 화면이 아니다(시험판끼리는 demo.html 파일 이름으로 서로를 띄울 수 있다) — 앱(index.html · app.js · menus/)은 그것을 불러 쓰지 않는다",
    () => hits(/srv=0|hadaMode|\bdemo\b|\bseed\b|hada-v3-screen-|샘플|SAMPLE/gi, (f) => !/(^|\/)demo\.html$/.test(f)).concat(hits(/srv=0|hadaMode|\bdemo\b(?!\.html)|\bseed\b|hada-v3-screen-|샘플|SAMPLE/gi, (f) => /(^|\/)demo\.html$/.test(f)))],
  ["실제 이름 · 연락처 꼴 0", "전화 꼴은 010-0000-000n, 메일은 example.test · example.com 만 — 실제 연락처 꼴을 원본에 적지 않는다",
    () => hits(/01[016789][-. ]?\d{3,4}[-. ]?\d{4}(?<!010-0000-000\d)|[\w.+-]+@(?!example\.(?:test|com)\b)[\w-]+\.[a-z]{2,}/g)],
  ["조립 결과물 불러 쓰기 0", "옛 조립 결과물(docs/app · project/ · docs/parts)과 v4 밖 파일을 불러 쓰지 않는다 — import 는 v4 안의 있는 파일만",
    () => { const out = hits(/docs\/app|docs\/parts|project\/|\.dc\.html|\.\.\/tools\//g); for (const f of SRC) for (const m of CODE[f].matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) { const p = path.join(V4, path.dirname(f), m[1]); if (!p.startsWith(V4 + path.sep) || !fs.existsSync(p)) out.push(f + " → " + m[1]); } return out; }],
  ["가운데 창은 정한 곳만", "가운데 창(view/sub-win.js subWin)을 여는 곳은 정해져 있다 — 딸린 목록 · 물을 칸 창 · 달력 일정 창 · 찾아 고르기 · 수강 시간표 · 학원 정보. 새로 여는 곳을 더하지 않고, 보조창 안에서는 stepIn 으로 한 단계 들어간다(node v4/check.cjs --uses sub-win 으로 쓰는 곳을 봄)",
    () => { const OK = new Set(["view/sub-list.js", "menus/form.js", "view/cal-form.js", "view/find-win.js", "menus/block-win.js", "frame/academy-info.js", "view/sub-win.js"]); return SRC.filter((f) => !OK.has(f) && !/(^|\/)demo\.html$/.test(f) && /\bsubWin\s*\(/.test(CODE[f])).map((f) => f + " → subWin("); }],
  ["이모지 0", "화면 글 · 이름에 이모지를 쓰지 않는다",
    () => hits(/\p{Extended_Pictographic}/gu)],
  ["파일 이름 영문", "v4 의 파일 · 폴더 이름은 영문 소문자 · 숫자 · - · . 만",
    () => ALL.filter((f) => !/^[a-z0-9./-]+$/.test(f.replace(/README\.md$/, "readme.md")))],
];
// node v4/check.cjs --uses <부품 이름 조각> — 그 부품이 어디에 쓰이는지(불러 쓰는 파일 · 쓰는 이름 · 부른 횟수). 이름 없이 부르면 부품마다 쓰는 파일 수.
//   부품을 바꾸거나 없앨 때는 먼저 이 표를 뽑고, 표의 곳을 모두 고친다(대표 261227 "각 공용 부품들은 자기가 어디에 사용되는지"). 손으로 적어 두지 않고 물을 때마다 원본에서 새로 뽑는다.
const USES_AT = process.argv.indexOf("--uses");
if (USES_AT >= 0) {
  const want = process.argv[USES_AT + 1] || "", MOD = ALL.filter((f) => /\.(js|mjs|html)$/.test(f) && !TOOL.has(f) && !/app\.browser\.mjs$/.test(f)), src = Object.fromEntries(MOD.map((f) => [f, code(f)]));
  const USE = {};   /* 부품 파일 → [{ by 쓰는 파일, names 불러 쓴 이름, calls 부른 횟수 }] */
  for (const f of MOD) for (const m of src[f].matchAll(/import\s*(?:([\w$]+)\s*,?\s*)?(?:\{([^}]*)\})?(?:\*\s*as\s*([\w$]+))?\s*(?:from\s*)?["'](\.[^"']+)["']/g)) {
    const to = path.relative(V4, path.join(V4, path.dirname(f), m[4])).split(path.sep).join("/"); if (!src[to] && !ALL.includes(to)) continue;
    const names = [m[1], m[3]].filter(Boolean).concat((m[2] || "").split(",").map((x) => x.trim().split(/\s+as\s+/).pop()).filter(Boolean));
    const calls = names.reduce((n, k) => n + Math.max(0, (src[f].match(new RegExp("(?<![\\w$.])" + k.replace(/\$/g, "\\$") + "\\b", "g")) || []).length - 1), 0);
    (USE[to] = USE[to] || []).push({ by: f, names, calls });
  }
  const test = (f) => /\.test\.mjs$|(^|\/)demo\.html$/.test(f), say = [];
  if (!want) { Object.keys(USE).sort().forEach((k) => say.push(k + " — " + USE[k].filter((u) => !test(u.by)).length + "곳")); }
  else {
    const P = Object.keys(USE).concat(MOD.filter((f) => !USE[f])).filter((k) => k.includes(want)); if (!P.length) say.push("'" + want + "' 이 든 부품 파일이 없습니다");
    for (const k of P.sort()) { const U = (USE[k] || []).filter((u) => !test(u.by)), T2 = (USE[k] || []).filter((u) => test(u.by)); say.push(k + " — 쓰는 곳 " + U.length + "곳" + (T2.length ? " · 시험 " + T2.length + "곳" : "")); U.sort((a, b) => a.by.localeCompare(b.by)).forEach((u) => say.push("    " + u.by + " → " + u.names.join(" , ") + " (" + u.calls + "번)")); }
  }
  console.log(say.join("\n")); process.exit(0);
}
let bad = 0; const lines = [];
for (const [name, why, fn] of RULES) { const r = fn(); if (r.length) { bad += r.length; lines.push("✗ " + name + " — " + why + "\n    " + r.slice(0, 12).join("\n    ") + (r.length > 12 ? "\n    … 그 밖 " + (r.length - 12) + "곳" : "")); } else lines.push("○ " + name + " — " + why); }
console.log(lines.join("\n"));
const sec = ((Date.now() - t0) / 1000).toFixed(2);
console.log(bad ? "\n✗ " + bad + "곳이 규칙에 걸림 · 파일 " + SRC.length + "개 · " + sec + "초" : "\n모두 맞음 · 규칙 " + RULES.length + "개 · 파일 " + SRC.length + "개 · " + sec + "초");
process.exit(bad ? 1 : 0);
