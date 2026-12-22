// '앱 실제 모습' 카드 공용 도우미(대표 261214 — 설계 그림과 앱 실제를 나란히 보고 어느 쪽이 최신 결정인지 가리게). 조각 = tools/parts/real-capture.cjs --snap 이 뜬 tools/parts/preal/<장>-<상태>-t · -b
// 장 쪽 CSS · 스크립트(피드 CSS · 편집기)가 조각을 건드리지 않게 iframe(srcdoc)에 격리해 그림.
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "preal");
const RESET = ":where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;white-space:nowrap}";
const frame = (name) => {
  const doc = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap"><style>body{margin:0;background:⟦값:회색-1⟧;font-family:'Noto Sans KR',system-ui,sans-serif}${RESET}</style></head><body>${fs.readFileSync(path.join(DIR, name + "-t.html"), "utf8")}${fs.readFileSync(path.join(DIR, name + "-b.html"), "utf8")}</body></html>`;
  return `<iframe title="${name}" srcdoc="${doc.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" style="display:block;width:1159px;max-width:100%;height:846px;border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧" loading="lazy"></iframe>`;
};
module.exports = { frame, RESET };
