// 값을 화면에 넣는 정식 길(값 층 2단계, 대표 261213) — 읽을 때 한 곳에서 이름표 ⟦값:이름⟧ → 값으로 바꿈(fs.readFileSync를 감쌈).
//   tools/rebuild.cjs가 자식 프로세스(조립 · 생성기 · 검사)를 돌릴 때 NODE_OPTIONS에 --require 로 건다. rebuild 자신은 걸지 않음(원본을 읽어 다시 쓰는 곳이 있어 이름표를 그대로 둬야 함).
//   강조 묶음 이름(values.json 강조.변수로 표)은 var(--강조…, 기본값)로 나감 · 이름|글자 꼴(⟦값:이름|글자⟧)은 hex 그대로.
//   이름 = values.json 색 · 글자 · 굵기 · 간격 · 모서리 · 투명(오버레이 · 그림자 · 반투명, rgba 글자 그대로)의 열쇠(합친 색 이름도 남은 기둥 값을 가짐). 모르는 이름은 그대로 둠.
//   rebuild --check는 결과 파일(docs/app · docs/index.html · project 화면)에 이름표가 남았으면 ✗.
const fs = require("fs"), path = require("path");
const V = require(process.env.HADA_VALUES || path.join(__dirname, "values.json")), MAP = {};
for (const k of ["색", "글꼴", "글자", "굵기", "간격", "모서리", "투명", "폭", "층", "그림자", "시간", "고정색", "줄높이"]) for (const [n, v] of Object.entries(V[k] || {})) if (n[0] !== "_") MAP[n] = String(v);
/* 글자꼴(대표 261214): 이름 하나 = 크기 + 굵기 → "font-size:Npx;font-weight:W" 한 줄로 풀림.
   줄높이(대표 261216): values.json 글자꼴의 줄높이 속성은 LINE_HEIGHT를 켜야 ";line-height:배수"로 같이 풀림 — 지금 꺼 둠(이미 쓰는 글자꼴 이름표 수백 곳의 줄 높이가 한꺼번에 바뀌므로, 줄 높이 판에서 대표 시안 검수 뒤 켬). 층 · 그림자 · 시간(대표 261216)은 위 묶음 목록에서 값 그대로(그림자 안의 ⟦값:…⟧는 sub가 거듭 풀음) */
const LINE_HEIGHT = false;
for (const [n, v] of Object.entries(V.글자꼴 || {})) if (n[0] !== "_" && v && v.크기) MAP[n] = "font-size:" + v.크기 + "px;font-weight:" + v.굵기 + (LINE_HEIGHT && v.줄높이 ? ";line-height:" + v.줄높이 : "");
/* 강조 묶음 이름표(values.json 강조.변수로): 이름 값이 묶음 열쇠의 값과 같으면 var(--변수, 기본값)로 내보냄 → 학원 스킨이 실행 때 덮음. ⟦값:이름|글자⟧ = 변수 말고 hex 그대로(JS 글자 계산 · canvas 자리) */
const ACC = {}, VARN = { "강조": "강조", "연한바탕": "강조-연한바탕", "누름": "강조-누름", "위글자": "강조-위글자" }, AC = Object.assign({}, V.강조 || {}, require("./accent-lib.cjs").accent(V));   /* 묶음 hex = 뜻 → 색(accent-lib) 한 곳에서 */
for (const [n, k] of Object.entries(AC.변수로 || {})) if (n !== "_설명" && VARN[k] && MAP[n] && AC[k] && MAP[n].toUpperCase() === String(AC[k]).toUpperCase()) ACC[n] = "var(--" + VARN[k] + ", " + MAP[n] + ")";
/* ②층 뜻 값(값 3층, 대표 261213): values.json 뜻 = 이름 → ① 이름. ②는 hex를 안 갖고 ①(색 …)을 거쳐 값을 얻음. 강조 계열 넷(강조 · 강조-연한바탕 · 강조-누름 · 강조-위글자)은 var(--이름, ①값)로 나감 · ⟦값:이름|글자⟧는 hex */
for (const [n, ref] of Object.entries(V.뜻 || {})) { if (n[0] === "_" || !(ref in MAP)) continue; MAP[n] = MAP[ref]; if (n === "강조" || n.startsWith("강조-")) ACC[n] = "var(--" + n + ", " + MAP[n] + ")"; }
/* 선(대표 261214 선 위계 5단계): 이름 하나 = 굵기 + 색 → "Npx solid 색". 색은 ⟦값:색이름⟧과 같은 길(강조 = var(--강조, 기본값)) · ⟦값:선-…|글자⟧ = 변수 없이 hex */
const lineOf = (v, lit) => { const c = v.색; return v.굵기 + "px " + (v.모양 || "solid") + " " + (!lit && c in ACC ? ACC[c] : MAP[c]); };   /* 모양 = 선-점선의 dashed(없으면 solid) */
const LINES = {}; for (const [n, v] of Object.entries(V.선 || {})) if (n[0] !== "_" && v && v.굵기 && v.색 && v.색 in MAP) LINES[n] = v;
for (const [n, v] of Object.entries(V.선 || {})) if (n[0] !== "_" && v && v.굵기 && !v.색) MAP[n] = v.굵기 + "px";   /* 색 없는 선 = 굵기만(선-굵게 → 2px) */
for (const [n, v] of Object.entries(V.조각 || {})) if (n[0] !== "_" && typeof v === "string") MAP[n] = v;   /* 조각 = 여러 화면이 같이 부르는 글 한 덩이(도움말 자리 · 아이콘). 안에 이름표가 있으면 sub가 거듭 풀음 */
const RE = /⟦값:([^⟦⟧()[\]|]+)(\|글자)?⟧/g   /* 이름에 괄호 · 대괄호가 없는 것만 = 코드가 이 꼴을 글자로 쓴 곳(정규식 예)은 건드리지 않음 */, TOK = Buffer.from("⟦값:");
const sub1 = (s) => s.replace(RE, (m, n, lit) => { if (n in LINES) return lineOf(LINES[n], lit); return n in MAP ? (!lit && n in ACC ? ACC[n] : MAP[n]) : m;   /* 모르는 이름 = 그대로 둠(설명 글의 예시일 수 있음) — 결과 파일에 남으면 rebuild --check의 이름표 샘 0 검사가 잡음 */ });
const sub = (s) => { for (let i = 0; i < 3; i++) { const r = sub1(s); if (r === s) break; s = r; } return s; };   /* 조각 안의 이름표까지 */
if (!fs.readFileSync.__hadaInject) {   /* 두 번 걸어도 한 번만 */
const orig = fs.readFileSync;
fs.readFileSync = function (p, o) {
  const r = orig.apply(fs, arguments);
  if (typeof r === "string") return r.includes("⟦값:") ? sub(r) : r;
  if (Buffer.isBuffer(r) && r.includes(TOK)) return Buffer.from(sub(r.toString("utf8")), "utf8");
  return r;
};
fs.readFileSync.__hadaInject = true;
}
