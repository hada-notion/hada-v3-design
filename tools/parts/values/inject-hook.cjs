// 값을 화면에 넣는 정식 길(값 층 2단계, 대표 261213) — 읽을 때 한 곳에서 이름표 ⟦값:이름⟧ → 값으로 바꿈(fs.readFileSync를 감쌈).
//   tools/rebuild.cjs가 자식 프로세스(조립 · 생성기 · 검사)를 돌릴 때 NODE_OPTIONS에 --require 로 건다. rebuild 자신은 걸지 않음(원본을 읽어 다시 쓰는 곳이 있어 이름표를 그대로 둬야 함).
//   이름 = values.json 색 · 글자 · 굵기 · 간격 · 모서리의 열쇠(합친 색 이름도 남은 기둥 값을 가짐). 투명 = 오버레이 · 그림자 · 반투명(rgba 글자 그대로). 모르는 이름은 그대로 둠.
//   rebuild --check는 결과 파일(docs/app · docs/index.html · project 화면)에 이름표가 남았으면 ✗.
const fs = require("fs"), path = require("path");
const V = require(process.env.HADA_VALUES || path.join(__dirname, "values.json")), MAP = {};
for (const k of ["색", "글자", "굵기", "간격", "모서리", "투명"]) for (const [n, v] of Object.entries(V[k] || {})) MAP[n] = String(v);
const RE = /⟦값:([^⟦⟧()[\]]+)⟧/g   /* 이름에 괄호 · 대괄호가 없는 것만 = 코드가 이 꼴을 글자로 쓴 곳(정규식 예)은 건드리지 않음 */, TOK = Buffer.from("⟦값:");
const sub = (s) => s.replace(RE, (m, n) => { return n in MAP ? MAP[n] : m;   /* 모르는 이름 = 그대로 둠(설명 글의 예시일 수 있음) — 결과 파일에 남으면 rebuild --check의 이름표 샘 0 검사가 잡음 */ });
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
