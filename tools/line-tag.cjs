// node tools/line-tag.cjs [--dry] [--list]
// 선 위계 단계 B(대표 261214): 원본의 border · outline 글자를 선 이름표로 바꿈. 다시 돌려도 같은 결과(이미 바뀐 곳은 건드리지 않음).
//   한 변 1px 옅은색(회색-2 · #EFEEEB · #E3E1DC · #F1F0ED) → border-변:⟦값:선-구분⟧
//   전체 상자 1px 옅은색 → 이름이 확실한 곳(card-* · tool-filter · 입력 칸 · confirm-box)만 ⟦값:선-테두리⟧, 나머지는 ⟦값:선-구분⟧(대표 중간안)
//   1px 진한색(회색-3 · #CFCCC5) → ⟦값:선-테두리⟧ · 2px 강조 border/outline → ⟦값:선-초점⟧ · 1px 강조 → ⟦값:선-선택⟧
//   건너뜀(설계 = 서버 저장소(academy-management-v3) docs/기준/화면/모듈기획/선-위계-설계.md): 점선 · 흰 고리 · 빨강 · 반투명 · 1.5px · 변수/코드 상수(${…} · var(…)) · 그 밖의 색
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "..");
const DRY = process.argv.includes("--dry");
const files = cp.execSync("git -c core.quotepath=off ls-files tools project/Full.dc.html", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean)
  .filter((f) => /\.(js|cjs|html|txt|css)$/.test(f) && !/(drafts|fixtures)\//.test(f) && !/values\.json|선-위계|선-건너뜀|line-tag\.cjs/.test(f));
const LIGHT = "(?:⟦값:회색-2⟧|#EFEEEB|#E3E1DC|#F1F0ED)", DARK = "(?:⟦값:회색-3⟧|#CFCCC5)", ACC = "(?:⟦값:강조⟧)";
const RE = new RegExp("(border(?:-top|-bottom|-left|-right)?|outline)(\\s*:\\s*)(1|2)px solid (" + LIGHT.slice(3, -1) + "|" + DARK.slice(3, -1) + "|" + ACC.slice(3, -1) + ")(?![0-9A-Fa-f])", "gi");
const NAMED = /card-|tool-filter|confirm|<input|<textarea|<select|data-f=|type="(?:text|search|number|tel|date)"/i;
const cnt = { 구분: 0, 테두리: 0, 선택: 0, 초점: 0, 건너뜀: 0 }, skip = [];
let changed = 0;
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  if (!/border|outline/.test(src)) continue;
  const out = src.replace(RE, (m, prop, colon, px, col, off) => {
    const side = prop.toLowerCase() === "border" || prop.toLowerCase() === "outline" ? "" : prop.slice(6);
    const isLight = new RegExp("^" + LIGHT + "$", "i").test(col), isDark = new RegExp("^" + DARK + "$", "i").test(col);
    let name = null;
    if (px === "1" && isLight) {
      if (prop.toLowerCase() === "outline") name = null;
      else if (!side) { const tagStart = src.lastIndexOf("<", off), ctx = src.slice(Math.max(tagStart, off - 400), off + 200); name = NAMED.test(ctx) || NAMED.test(f) ? "선-테두리" : "선-구분"; }
      else name = "선-구분";
    } else if (px === "1" && isDark) name = "선-테두리";
    else if (px === "2" && col === "⟦값:강조⟧") name = "선-초점";
    else if (px === "1" && col === "⟦값:강조⟧") name = "선-선택";
    if (!name) { cnt.건너뜀++; skip.push(f + " · " + m); return m; }
    cnt[name.slice(2)]++;
    return prop + colon + "⟦값:" + name + "⟧";
  });
  if (out !== src) { changed++; if (!DRY) fs.writeFileSync(path.join(ROOT, f), out); }
}
console.log((DRY ? "[dry] " : "") + "바꾼 파일 " + changed + " · " + JSON.stringify(cnt));
if (process.argv.includes("--list")) console.log(skip.join("\n"));
