// 학생 외 표 화면(등록·클래스·DB 표·기준 정보·청구 항목)에 줄 보조창을 켠다 — 생성기(gen-db·gen-enroll·gen-class·gen-base)가 부름
// 학생 표(Screens.dc.html)의 보조창 틀·그 자리 고치기·드롭다운·(?) 도움말·날짜 고르기 창을 그대로 쓰고, 칸만 그 화면 열로(tools/aside-vals.js).
// 대표 261208 "학생 외 화면의 보조창을 학생 보조창 규칙(44px 줄·그 자리 고치기·드롭다운·(?) 도움말·달력)으로 맞춰줘"
const fs = require("fs"), path = require("path");
const GEN = fs.readFileSync(path.join(__dirname, "aside-vals.js"), "utf8");

// s = 학생 표에서 고친 화면 원본, vals = 그 화면 덮어쓰기 글(stuData·renderVals를 가진). 돌려주는 것: [고친 s, 끝에 붙일 글]
module.exports = function asideGen(s, vals, ax) {
  const must = (a, b) => { if (!s.includes(a)) throw new Error("aside-gen: 학생 표가 바뀌어 못 찾음: " + a.slice(0, 80)); s = s.split(a).join(b); };
  // 머리 아래 학생 연락처 줄은 학생 전용 → 뺌
  must('<div style="display:{{dOldD}};gap:8px;flex-wrap:wrap">\n<span style="font-size:13px;color:#6B6962">연락처 {{sel.phone}} (예시)</span>\n</div>\n', "");
  must('aria-label="학생 상세 서랍"', 'aria-label="상세 보조창"');
  must('role="tablist" aria-label="학생 상세"', 'role="tablist" aria-label="상세"');
  // 학생 입력 칸 부품의 기본값(base)을 그대로 가져옴 — 학생 표 nwFields 안의 한 줄
  const m = s.match(/\n    const base = (\{ labD: 'block'[^\n]*\});\n/);
  if (!m) throw new Error("aside-gen: 입력 칸 기본값(base)을 못 찾음");
  let v = vals;
  const ren = (a, b) => { if (v.split(a).length !== 2) throw new Error("aside-gen: 덮어쓰기 글에 " + a.trim() + " 이 하나가 아님"); v = v.replace(a, b); };
  ren("  stuData() {", "  stuDataB() {");
  ren("  renderVals() {", "  renderValsX() {");
  const gen = GEN.replace("/*AX_BASE*/null", m[1]);
  return [s, gen + "\n  AX() { return " + JSON.stringify(ax || {}) + "; }\n" + v];
};
