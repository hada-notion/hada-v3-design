// 넣는 길 A 시험용 — 읽을 때 한 곳에서 이름표 ⟦값:이름⟧ → 값으로 바꿈(fs.readFileSync를 감쌈).
//   try-routes.cjs가 NODE_OPTIONS=--require 로 임시 작업 폴더의 rebuild 전체(자식 프로세스 포함)에 건다. 실제로 채택하면 감싸기 대신 읽기 함수 하나(readSrc)로.
const fs = require("fs"), path = require("path");
const V = require(process.env.HADA_VALUES || path.join(__dirname, "values.json")), MAP = {};
for (const k of ["색", "글자", "굵기", "간격", "모서리"]) for (const [n, v] of Object.entries(V[k] || {})) MAP[n] = String(v);
const RE = /⟦값:([^⟧]+)⟧/g, TOK = Buffer.from("⟦값:");
const sub = (s) => s.replace(RE, (m, n) => { if (!(n in MAP)) throw new Error("값 이름 없음: " + n); return MAP[n]; });
const orig = fs.readFileSync;
fs.readFileSync = function (p, o) {
  const r = orig.apply(fs, arguments);
  if (typeof r === "string") return r.includes("⟦값:") ? sub(r) : r;
  if (Buffer.isBuffer(r) && r.includes(TOK)) return Buffer.from(sub(r.toString("utf8")), "utf8");
  return r;
};
