// node tools/gen-class.cjs — 수업 > 클래스(project/Classes.dc.html)를 학생 표(Screens.dc.html)에서 만든다
// 표 엔진은 학생 표 그대로, 한 줄 = 클래스 하나(gen-class-vals.js). 재원 수는 학생 표의 enr(등록)에서 센다.
// 학생 표가 바뀌면 다시 돌리면 따라간다. 과제 261207-v3디자인캔버스 · 대표 261208 "클래스 표도 만들어줘"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Screens.dc.html", "utf8");
const must = (a, b, all) => { if (!s.includes(a)) throw new Error("학생 표가 바뀌어 못 찾음: " + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, b); };

/* 1) 처음 메뉴: 학생 > 학생 → 수업 > 클래스 */
must("this.frameInit(1, 0); }", "this.frameInit(2, 3); }");
/* 2) 탭 이름 하드코딩 → 이 화면 탭 */
must("['재원생', '신규문의', '수강 예정', '등록 보류', '퇴원', '학생 현황', '전체'][stab]", "this.TLabel(stab)");
must("['재원생', '신규문의', '수강 예정', '등록 보류', '퇴원', '학생 현황', '전체'][S.stab || 0]", "this.TLabel(S.stab || 0)");
/* 2-1) 탭 자리 번호: 학생 표 5 = 차트 · 6 = 전체 → 클래스는 차트 없이 3 = 전체 */
s = s.split("stab === 6").join("stab === 3").split("stab: 6").join("stab: 3");
s = s.replace(/(stab \|\| 0\) [!=]== )5/g, "$1-1").split("stab === 5").join("stab === -1").split("cur !== 5").join("cur !== -1");
/* 2-2) 제목 열 이름: "이름" → "클래스"(등록 화면과 같은 방식, 대표 261208) */
must("id === -1 ? '이름'", "id === -1 ? '클래스'", true);
must("['이름'].concat(AT)", "['클래스'].concat(AT)", true);
/* 3) 학생 데이터 원본은 이름만 바꿔 남김(재원 수 셈) */
must("  stuData0() {", "  stuSrc0() {");
/* 4) 학생 말 → 클래스 말 */
must("+ 학생 추가", "+ 클래스 추가", true);
must("'새 학생'", "'새 클래스'", true);
must("아직 학생이 없습니다", "아직 클래스가 없습니다", true);
must("조건에 맞는 학생이 없습니다", "조건에 맞는 클래스가 없습니다", true);
must(" 탭에 학생이 없습니다. 첫 학생을 추가해 시작하세요.", " 탭에 클래스가 없습니다. [클래스 추가]로 첫 줄을 만드세요.", true);
s = s.split("'명'").join("'개'").split("'명 선택'").join("'개 선택'").split("'명 · 열 '").join("'개 · 열 '").split("명 사본을").join("개 사본을").split("명을 모두 인쇄합니다").join("개를 모두 인쇄합니다");
s = s.split("명 메시지 보내기 · 실제로 보내지 않습니다").join("개 선택됨");
/* 5) 그리기 마지막에 덮어쓰기 */
must("  renderVals() { const v = this.renderVals0();", "  renderValsS() { const v = this.renderVals0();");
const OVR = fs.readFileSync(path.join(__dirname, "gen-class-vals.js"), "utf8");
const end = s.lastIndexOf("\n}\n</script>");
if (end < 0) throw new Error("class 끝을 못 찾음");
s = s.slice(0, end) + "\n" + OVR + s.slice(end);
s = s.replace(/<title>[^<]*<\/title>/, "<title>클래스</title>");
fs.writeFileSync(P + "Classes.dc.html", s);
console.log("ok project/Classes.dc.html", s.length);
