// node tools/gen-enroll.cjs — 학생 > 등록(project/Enroll.dc.html)을 학생 표(Screens.dc.html)에서 만든다
// 표 엔진(검색·필터·정렬·묶음·표시할 정보·열 순서/너비·보기·인쇄·선택 막대·복제·휴지통)은 학생 표 그대로,
// 데이터는 학생 표의 enr(등록)을 한 줄 = 등록 한 건으로 펼친다(gen-enroll-vals.js). 학생 표가 바뀌면 다시 돌리면 따라간다.
// 과제 261207-v3디자인캔버스 · 대표 261208 "등록 구조 시작해"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Screens.dc.html", "utf8");
const must = (a, b, all) => { if (!s.includes(a)) throw new Error("학생 표가 바뀌어 못 찾음: " + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, b); };

/* 1) 처음 메뉴: 학생 > 학생 → 학생 > 등록 */
must("this.frameInit(1, 0); }", "this.frameInit(1, 1); }");
/* 2) 탭 이름을 하드코딩한 곳 → 이 화면 탭(TL의 stab 값 기준, 6 = 전체) */
must("['재원생', '신규문의', '수강 예정', '등록 보류', '퇴원', '학생 현황', '전체'][stab]", "this.TLabel(stab)");
must("['재원생', '신규문의', '수강 예정', '등록 보류', '퇴원', '학생 현황', '전체'][S.stab || 0]", "this.TLabel(S.stab || 0)");
/* 2-1) 탭 자리 번호: 학생 표는 5 = 학생 현황(차트) · 6 = 전체. 등록은 차트 없이 4 = 전체 */
s = s.split("stab === 6").join("stab === 4").split("stab: 6").join("stab: 4");
s = s.replace(/(stab \|\| 0\) [!=]== )5/g, "$1-1").split("stab === 5").join("stab === -1").split("cur !== 5").join("cur !== -1");
/* 2-2) 제목 열 이름: "이름" → "등록"(대표 261208, 한 줄 = 등록 한 건) — 머리·숨기기·너비·정렬 고르기 */
must("id === -1 ? '이름'", "id === -1 ? '등록'", true);
must("['이름'].concat(AT)", "['등록'].concat(AT)", true);
/* 3) 학생 데이터 원본은 이름만 바꿔 남김(등록 줄을 여기서 펼침) */
must("  stuData0() {", "  stuSrc0() {");
/* 4) 학생 말 → 등록 말 (화면에 보이는 글만) */
must("+ 학생 추가", "+ 등록 추가", true);
must("'새 학생'", "'새 등록'", true);
must("아직 학생이 없습니다", "아직 등록이 없습니다", true);
must("조건에 맞는 학생이 없습니다", "조건에 맞는 등록이 없습니다", true);
must(" 탭에 학생이 없습니다. 첫 학생을 추가해 시작하세요.", " 탭에 등록이 없습니다. [등록 추가]로 첫 줄을 만드세요.", true);
s = s.split("'명'").join("'건'").split("'명 선택'").join("'건 선택'").split("'명 · 열 '").join("'건 · 열 '").split("명 사본을").join("건 사본을").split("명을 모두 인쇄합니다").join("건을 모두 인쇄합니다");
s = s.split("명 메시지 보내기 · 실제로 보내지 않습니다").join("건 선택됨");
/* 5) 그리기 마지막에 덮어쓰기 */
must("  renderVals() { const v = this.renderVals0();", "  renderValsS() { const v = this.renderVals0();");
const OVR = fs.readFileSync(path.join(__dirname, "gen-enroll-vals.js"), "utf8");
const end = s.lastIndexOf("\n}\n</script>");
if (end < 0) throw new Error("class 끝을 못 찾음");
// 줄 보조창(학생 보조창 규칙, tools/aside-gen.cjs) — 클래스·학생에서 따라오는 칸과 상태는 자동
const [s2, OV] = require("./aside-gen.cjs")(s.slice(0, end), OVR, {
  ro: { '상태': '등록일·종료일로 저절로 정해집니다. 등록일이 비면 보류, 오늘 뒤면 예정, 종료일이 지나면 종료입니다.', '과목': '고른 클래스의 과목을 따라옵니다.', '담당 강사': '고른 클래스의 담당 강사를 따라옵니다.', '수강료(월)': '고른 클래스의 수강료를 따라옵니다.', '학년': '고른 학생의 학년을 따라옵니다.', '학교': '고른 학생의 학교를 따라옵니다.' },
  help: { '등록일': '첫 수업 날입니다. 비워 두면 보류로 남습니다.', '종료일': '이 날까지 수업하고 다음 날부터 종료입니다. 비워 두면 계속 수강 중입니다.' },
  newOk: { '학생': false, '클래스': false }, nameRo: '등록 이름은 학생 · 클래스로 저절로 붙습니다. 학생이나 클래스 줄을 고르세요', stWhy: '상태는 등록일·종료일로 저절로 정해집니다' });
s = s2 + "\n" + OV + s.slice(end);
s = s.replace(/<title>[^<]*<\/title>/, "<title>등록</title>");
fs.writeFileSync(P + "Enroll.dc.html", s);
console.log("ok project/Enroll.dc.html", s.length);
