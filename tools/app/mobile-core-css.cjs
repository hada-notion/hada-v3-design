// 모바일 층이 실어 쓰는 공용 부품 모양 원본(공통틀표-규칙 5-14, 261213) — tools/mobile.cjs(빌드)와 tools/mobile-rules.cjs(시험)가 같이 읽음.
// 엔진 조각에서 그 부품의 CSS를 그대로 잘라 온다. 모바일은 mobile.css에서 터치 높이 · 자리만 덧쓰고 색은 다시 적지 않는다.
//   01-markup.txt(엔진 <style>): 체크 부품 .ck-seg · .ck-pill · .ck-r(체크 줄) · [data-ck] [data-cknow]("지금" 묶음 · 줄)
//   02-markup.txt(엔진 알림 띠 ntOn 인라인 모양): #m-toast — 자리(position · left · bottom · transform · z-index)만 빼고(입구 .g-toast와 같은 방법, build-app TOAST_CSS)
// 공용 값 변수(VARS): 잘라 온 부품 CSS 안의 색 값을 이름 붙여 :root 변수(--ck-*)로도 냄 — 모바일 전용 부품(묶음 머리 · 단추 · 시트 등)이 같은 색을 쓸 때 값을 다시 적지 않고 이 변수를 씀.
//   시험(mobile-rules): mobile.css에 잘라 온 부품 CSS의 색 값과 같은 글이 있으면 사본(변수로 쓸 것).
//   parts/tpl/confirm-box.html(표 세션 확인창 부품): .m-dl 창 상자 · 제목 · 본문 글 — 인라인 style을 잘라 옴(토스트와 같은 방법)
// 막힌 지점(표 세션 부품 대기, 대표 작업 261213): 데스크톱 숫자 카드(요약 .m-sum)는 엔진 안 인라인 style이고 독립 부품이 아직 없음 → 나오면 여기 한 덩이 더함.
const fs = require("fs"), path = require("path");
const CORE = path.join(__dirname, "..", "menus", "parts", "core"), CFM = path.join(__dirname, "..", "parts", "tpl", "confirm-box.html"), PNV = path.join(__dirname, "..", "parts", "tpl", "period-nav.html");
/* 부품 → [엔진 줄 머리(이 글로 시작하는 줄을 실음), 모바일에서 그 부품을 쓰는 클래스(시험: mobile.css가 이 클래스에 색을 다시 적으면 사본)] */
const PARTS = [
  ["ck-seg", [".ck-seg{", ".ck-seg "], ["m-seg"]],
  ["ck-pill", [".ck-pill{", ".ck-pill ", ".ck-pill["], ["m-cpill"]],
  ["ck-r", [".ck-r{", ".ck-r:", ".ck-r[", "[data-ck] .ck-r["], ["m-ckr"]],
  ["ck-now", ["[data-ck] [data-cknow"], ["m-ckg"]],
];
/* 공용 값 변수 — [변수, 잘라 온 CSS에서 그 값을 찾는 식(첫 괄호 = 값)] */
const VARS = [
  ["--ck-bg", /^\.ck-seg\{[^}\n]*background:(#[0-9A-Fa-f]{3,8})/m],
  ["--ck-edge", /^\.ck-seg\{[^}\n]*border:1px solid (#[0-9A-Fa-f]{3,8})/m],
  ["--ck-line", /^\.ck-seg button\{[^}\n]*border-left:1px solid (#[0-9A-Fa-f]{3,8})/m],
  ["--ck-soft", /^\.ck-r\{[^}\n]*border-top:1px solid (#[0-9A-Fa-f]{3,8})/m],
  ["--ck-hover", /^\.ck-r:hover\{[^}\n]*background:(#[0-9A-Fa-f]{3,8})/m],
  ["--ck-ink", /^\.ck-pill\[aria-pressed="true"\]\{[^}\n]*border-color:(#[0-9A-Fa-f]{3,8})/m],
  ["--ck-acc", /^\.ck-r\[data-act="1"\]\{[^}\n]*inset 0 0 0 2px (#[0-9A-Fa-f]{3,8})/m],
  ["--ck-act", /^\.ck-r\[data-act="1"\]\{[^}\n]*background:(#[0-9A-Fa-f]{3,8})/m],
  ["--ck-dark", /^#m-toast\{[^}\n]*background:(#[0-9A-Fa-f]{3,8})/m],
  ["--ck-on-dark", /^#m-toast\{[^}\n]*;color:(#[0-9A-Fa-f]{3,8})/m],
];
/* 엔진 팔레트 값(체크 부품 밖) — [변수, 엔진 조각 파일, 그 값을 쓰는 엔진 규칙을 찾는 식(첫 괄호 = 값)]. 모바일이 같은 역할의 색을 쓸 때 이 변수로(값 사본 0, 대표 작업 261213 4차 재검사) */
const HEX = "(#[0-9A-Fa-f]{3,8})", RGBA = "(rgba\\([^)]*\\))";
const PAL = [
  ["--ck-sub", "01-markup.txt", new RegExp("\\.fd-me\\{[^}]*;color:" + HEX)],                       // 보조 글
  ["--ck-text", "01-markup.txt", new RegExp("\\.ck-memo\\{[^}]*;color:" + HEX)],                    // 본문 글
  ["--ck-tag", "01-markup.txt", new RegExp("\\.fd-col\\{[^}]*;color:" + HEX)],                      // 칩 · 꼬리표 글
  ["--ck-muted", "01-markup.txt", new RegExp("\\.nwn::placeholder\\{color:" + HEX)],                 // 흐린 글(빈 값)
  ["--ck-err", "01-markup.txt", new RegExp("\\.nwi\\[data-err=\"1\"\\]:focus\\{border-color:" + HEX)], // 오류 · 알림 점
  ["--ck-accs", "01-markup.txt", new RegExp("\\.fd-chip\\{[^}]*background:" + HEX)],                 // 고른 칸 옅은 바탕
  ["--ck-post", "01-markup.txt", new RegExp("\\.fd-post\\[data-act=\"1\"\\]\\{background:" + HEX)],   // 고른 줄 바탕
  ["--ck-fill", "01-markup.txt", new RegExp("\\.fd-cmin\\{[^}]*background:" + HEX)],                 // 채운 칸 바탕
  ["--ck-press", "01-markup.txt", new RegExp("\\.tbx-row \\[data-hmore\\]:hover\\{background:" + HEX)], // 눌린 바탕
  ["--ck-shadow", "01-markup.txt", new RegExp("\\.lbc\\[data-sq=\"1\"\\]\\{[^}]*drop-shadow\\(0 1px 2px " + RGBA)], // 그림자
  ["--ck-shadow-lo", "02-markup.txt", new RegExp("border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 24px " + RGBA)],  // 옅은 그림자(펼침 목록)
  ["--ck-scrim", "02-markup.txt", new RegExp("data-ascf=\"1\" style=\"[^\"]*background:" + RGBA)],     // 덮개
  /* 부품 문서 생성기(parts/gen-p23.cjs, C-P23 알림톡 미리보기 말풍선 phone())에서 — 파일 이름이 ../ 로 시작하면 core 폴더 기준 상대 경로 */
  ["--ck-kk-bg", "../../../parts/gen-p23.cjs", new RegExp("const phone = [^\\n]*?border-radius:14px;background:" + HEX)],   // 알림톡 말풍선 바탕
  ["--ck-kk-head", "../../../parts/gen-p23.cjs", new RegExp("const phone = [^\\n]*?padding:8px 14px;background:" + HEX)],   // 알림톡 머리 노랑
];
const PARTS_DIR = path.join(__dirname, "..", "parts");
function palVars() { const o = {}, F = {}; PAL.forEach(([n, f, re]) => { F[f] = F[f] || fs.readFileSync(path.join(CORE, f), "utf8"); const m = re.exec(F[f]); if (!m) throw new Error("mobile: 엔진 팔레트 값 " + n + " 를 " + f + " 에서 못 찾음 — 엔진 규칙이 바뀌었으면 mobile-core-css PAL도 맞출 것"); o[n] = /^#/.test(m[1]) ? m[1].toUpperCase() : m[1].replace(/\s+/g, ""); }); return o; }
function cut() {
  const T = fs.readFileSync(path.join(CORE, "01-markup.txt"), "utf8").split("\n");
  const out = PARTS.map(([name, heads]) => { const L = T.filter((l) => heads.some((h) => l.startsWith(h))); if (!L.length) throw new Error("mobile: 공용 부품 모양 " + name + " 를 엔진 조각(01-markup.txt)에서 못 찾음"); return L.join("\n"); });
  const N = fs.readFileSync(path.join(CORE, "02-markup.txt"), "utf8").match(/\{\{ntOn\}\}[^>]*><div[^>]*style="([^"]*)"><span style="([^"]*)">\{\{ntText\}\}<\/span>[\s\S]*?<button[^>]*style="([^"]*)"/);
  if (!N) throw new Error("mobile: 알림 띠 원본(core/02 ntOn)을 못 찾음 — 토스트 부품 마크업이 바뀌었으면 mobile-core-css도 맞출 것");
  const box = N[1].split(";").filter((d) => d && !/^(position|z-index|left|bottom|transform)\s*:/.test(d)).join(";");
  out.push("#m-toast{" + box + "}#m-toast>span{" + N[2] + "}#m-toast button{" + N[3] + "}");
  /* 확인 창(표 세션 확인창 부품 parts/tpl/confirm-box.html, 261213): 창 상자 · 제목 · 본문 글 모양 — 자리 · 폭(width · max-height)만 빼고. 자리 · 터치 단추는 mobile.css */
  const C = fs.readFileSync(CFM, "utf8"), cb0 = C.match(/role="dialog"[^>]*style="([^"]*)">/), ct = C.match(/<div style="([^"]*)">\{\{ah\.cfT\}\}/), cb = cb0 && ct ? [null, cb0[1], ct[1]] : null, cr = C.match(/<div style="([^"]*)">\{\{ah\.cfRes\}\}/);
  if (!cb || !cr) throw new Error("mobile: 확인 창 원본(parts/tpl/confirm-box.html 상자 · 제목 · 결과 글)을 못 찾음 — 확인창 부품 마크업이 바뀌었으면 mobile-core-css도 맞출 것");
  out.push(".m-dl{" + cb[1].split(";").filter((d) => d && !/^(width|max-height|padding|gap)\s*:/.test(d)).join(";") + ";padding:⟦값:간격-틀⟧px;gap:⟦값:간격-묶음⟧px}.m-dl>b{" + cb[2] + "}.m-dl>p{" + cr[1] + "}");
  /* 기간 넘김 머리(표 세션 부품 parts/tpl/period-nav.html · pnMake, 261213): 줄 · 화살표 · 기간 글 · 오늘 단추 모양 그대로. 터치 크기는 mobile.css */
  const pn = fs.readFileSync(PNV, "utf8"), pb = pn.match(/data-pernav="1" style="([^"]*)"/), pa = pn.match(/onClick="\{\{pn\.prev\}\}"[^>]*style="([^"]*)"/), pt = pn.match(/<span style="([^"]*)">\{\{pn\.t\}\}/), pd = pn.match(/onClick="\{\{pn\.today\}\}" style="([^"]*)"/);
  if (!pb || !pa || !pt || !pd) throw new Error("mobile: 기간 넘김 원본(parts/tpl/period-nav.html 줄 · 화살표 · 기간 글 · 오늘)을 못 찾음 — 부품 마크업이 바뀌었으면 mobile-core-css도 맞출 것");
  /* 크기 값({{pn.fs}} 등)은 엔진 pnSize의 기본 크기(menus/parts/chartfeed-lib.js — 작은 크기 mini가 아닌 쪽)로 채움 */
  const zs = fs.readFileSync(path.join(__dirname, "..", "menus", "parts", "chartfeed-lib.js"), "utf8").match(/pnSize\(z\)\s*\{[^}]*\}\s*:\s*\{([^}]*)\}/);
  if (!zs) throw new Error("mobile: 기간 넘김 크기 원본(chartfeed-lib.js pnSize 기본 크기)을 못 찾음");
  const Z = {}; zs[1].split(",").forEach((kv) => { const m = kv.match(/(\w+)\s*:\s*'?([^']*?)'?\s*$/); if (m) Z[m[1].trim()] = m[2].trim(); });
  const fill = (s) => s.replace(/\{\{pn\.(\w+)\}\}/g, (all, k) => { if (Z[k] == null) throw new Error("mobile: 기간 넘김 크기 값 pn." + k + "을(를) pnSize에서 못 찾음"); return Z[k]; });
  out.push(fill(".m-pn{" + pb[1] + "}.m-pna{" + pa[1] + "}.m-pnt{" + pt[1] + "}.m-pnd{" + pd[1] + "}"));
  if (out.join("").includes("{{")) throw new Error("mobile: 잘라 온 부품 모양에 채우지 않은 {{ }} 값이 남음");
  return out.join("\n");
}
/* 공용 값 변수 { 이름: 값 } */
function coreVars(css) { const o = {}; VARS.forEach(([n, re]) => { const m = re.exec(css); if (!m) throw new Error("mobile: 공용 값 " + n + " 를 잘라 온 부품 CSS에서 못 찾음 — 엔진 부품 CSS가 바뀌었으면 mobile-core-css VARS도 맞출 것"); o[n] = m[1].toUpperCase(); }); return o; }
/* 빌드: 잘라 온 부품 CSS + 공용 값 변수 */
function partCss() { const css = cut(), V = Object.assign(coreVars(css), palVars()); return ":root{" + Object.keys(V).map((k) => k + ":" + V[k]).join(";") + "}\n" + css; }
/* 시험용: 엔진 팔레트 전체 — 엔진 조각 core/*.txt 어디에든(클래스 CSS · 인라인 style · JS 팔레트) 나오는 색 값 전부(#… 대문자 6자리 · rgb 글). mobile.css에 같은 값이 있으면 사본 */
function coreColors() { const S = new Set(); fs.readdirSync(CORE).filter((f) => /\.txt$/.test(f)).map((f) => path.join(CORE, f)).concat([CFM, PNV], fs.readdirSync(PARTS_DIR).filter((f) => /^(gen-.*|parts-lib\d*)\.cjs$/.test(f)).map((f) => path.join(PARTS_DIR, f))).forEach((f) => (fs.readFileSync(f, "utf8").match(/#[0-9A-Fa-f]{3,8}\b|rgba?\([^)]*\)/g) || []).forEach((c) => S.add(normColor(c)))); (cut().match(/#[0-9A-Fa-f]{3,8}\b|rgba?\([^)]*\)/g) || []).forEach((c) => S.add(normColor(c))); return S; }
function normColor(c) { c = String(c).trim(); if (/^#[0-9a-f]{3}$/i.test(c)) c = "#" + c.slice(1).split("").map((x) => x + x).join(""); return /^#/.test(c) ? c.toUpperCase() : c.replace(/\s+/g, "").toLowerCase().replace(/([,(])0\./g, "$1."); }
/* 시험용: 모바일에서 공용 원본을 쓰는 선택자(이 선택자 규칙에 mobile.css가 색을 적으면 사본) */
const MOBILE_SEL = PARTS.flatMap((p) => p[2]).concat(["m-toast", "m-dl", "m-pn", "m-pna", "m-pnt", "m-pnd"]);
module.exports = { partCss, coreVars, palVars, coreColors, normColor, cut, MOBILE_SEL, PARTS, VARS, PAL };
