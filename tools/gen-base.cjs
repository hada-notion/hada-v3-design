// node tools/gen-base.cjs — 설정 > 기준 정보(Base.dc.html) · 청구 항목(BillItems.dc.html)을 학생 표(Screens.dc.html)에서 만든다
// 대표 261208 "청구 항목도 기본 표처럼" — 탭마다 열이 다른 표 + 줄 보조창 + 줄 끝 휴지통(마우스 올릴 때만)
// 대표 261208 "기준정보도 기본 표처럼 작동하도록 — 필터 정렬 등등 표의 모든 기능". 표 엔진(검색·필터·정렬·묶음·표시할 정보·열 순서/너비·보기·인쇄·선택 막대·복제·휴지통)은
// 학생 표 그대로 쓰고, 데이터·탭·말만 바꾼다. 학생 표가 바뀌면 이 생성기를 다시 돌리면 따라간다.
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
const SRC = fs.readFileSync(P + "Screens.dc.html", "utf8");
const SCR = [
  { file: "Base.dc.html", m: [2, 6], title: "기준 정보", crumb: "설정 › 기준 정보",
    // 학교 구분 = 정해진 넷(대표 261208 "초등학교, 중학교, 고등학교 … 유치원/어린이집까지") — 학교 탭 구분 · 학년 탭 학교 구분이 같은 목록
    opts: { "구분": ["유치원/어린이집", "초등학교", "중학교", "고등학교"], "학교 구분": ["유치원/어린이집", "초등학교", "중학교", "고등학교"] },
    sel: ["구분", "학교 구분", "색", "교과", "연차 차감", "기본 단위", "유급", "누가 수정하나"], num: ["순서"], tabs: [
      { label: "학교", at: ["구분", "주소"], rows: [["하다중학교", "중학교", ""], ["새빛중학교", "중학교", ""], ["한별중학교", "중학교", ""], ["하다고등학교", "고등학교", ""], ["새빛고등학교", "고등학교", ""], ["한별고등학교", "고등학교", ""]] },
      // 학년 = 서버 학년목록과 같은 17줄(4세~고3 · N수), N수는 학교 구분 없음(대표 261208)
      { label: "학년", at: ["학교 구분", "순서"], rows: [["4세", "유치원/어린이집", "1"], ["5세", "유치원/어린이집", "2"], ["6세", "유치원/어린이집", "3"], ["7세", "유치원/어린이집", "4"], ["초1", "초등학교", "5"], ["초2", "초등학교", "6"], ["초3", "초등학교", "7"], ["초4", "초등학교", "8"], ["초5", "초등학교", "9"], ["초6", "초등학교", "10"], ["중1", "중학교", "11"], ["중2", "중학교", "12"], ["중3", "중학교", "13"], ["고1", "고등학교", "14"], ["고2", "고등학교", "15"], ["고3", "고등학교", "16"], ["N수", "", "17"]] },
      // 교과 > 과목(대표 261208 "교과 > 과목으로" — 수학 > 공통수학1 · 중등수학3 · 대수 · 미적분Ⅰ)
      { label: "교과", at: ["색", "순서"], rows: [["수학", "파랑", "1"], ["영어", "초록", "2"], ["국어", "주황", "3"], ["과학", "보라", "4"]] },
      { label: "과목", at: ["교과", "순서"], rows: [["중등수학3", "수학", "1"], ["공통수학1", "수학", "2"], ["대수", "수학", "3"], ["미적분Ⅰ", "수학", "4"], ["공통영어1", "영어", "1"], ["영어Ⅰ", "영어", "2"]] },
      { label: "휴가 종류", at: ["연차 차감", "기본 단위", "유급", "순서"], rows: [["연차", "차감", "일", "유급", "1"], ["반차", "차감", "반차", "유급", "2"], ["병가", "안 함", "일", "무급", "3"], ["경조사", "안 함", "일", "유급", "4"]] },
      { label: "연차 기준", at: ["값", "누가 수정하나"], rows: [["기준일", "입사일", "전체 관리자"], ["법정 연차", "켜짐 · 5명 이상", "전체 관리자"], ["통상 근로자 주 시간", "40시간", "전체 관리자"]] }] },
  { file: "BillItems.dc.html", m: [5, 4], title: "청구 항목", crumb: "설정 › 청구 항목",
    sel: ["받는 방식", "클래스"], num: ["금액", "신고 금액", "기본 금액"], tabs: [
      { label: "기타경비", at: ["받는 방식", "금액", "신고 금액", "클래스"], note: "받는 방식이 매달이면 그 반 수강료에 붙고, 한 번이면 클래스에서 [기타경비 청구]로 학생마다 청구서를 만듭니다.",
        rows: [["모의고사비", "한 번", "15,000", "15,000", "전체"], ["차량비", "매달", "30,000", "30,000", "전체"], ["교구비", "한 번", "20,000", "20,000", "전체"]] },
      { label: "청구서 종류", at: ["기본 금액", "안내멘트"], note: "실제 청구서와 그 안의 항목은 재무 > 청구·결제에서 봅니다. 여기서는 종류와 기본값만 정합니다.",
        rows: [["교재비", "0", "이번 달 교재비를 안내드립니다."], ["재료비", "0", "이번 달 재료비를 안내드립니다."]] }] }
];
for (const sp of SCR) {
let s = SRC;
const must = (a, b, all) => { if (!s.includes(a)) throw new Error("학생 표가 바뀌어 못 찾음: " + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, b); };

/* 1) 처음 메뉴: 학생 > 학생 → 설정 > 기준 정보 */
must("this.frameInit(3, 2); }", `this.frameInit(${sp.m[0]}, ${sp.m[1]}); }`);
/* 2) 탭 이름 목록을 하드코딩한 곳 → 이 화면 탭 */
must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][stab]", "(this.TS()[stab] || '')");
must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][S.stab || 0]", "(this.TS()[S.stab || 0] || '')");
/* 3) 학생 말 → 항목 말 (화면에 보이는 글만) */
must("+ 학생 추가", "+ 새로 생성", true);
must("'새 학생'", "'새 항목'", true);
must("아직 학생이 없습니다", "아직 항목이 없습니다", true);
must("조건에 맞는 학생이 없습니다", "조건에 맞는 항목이 없습니다", true);
must(" 탭에 학생이 없습니다. 첫 학생을 추가해 시작하세요.", " 탭이 비어 있습니다. [새로 생성]으로 첫 줄을 생성하세요.", true);
s = s.split("'명'").join("'개'").split("'명 선택'").join("'개 선택'").split("'명 · 열 '").join("'개 · 열 '").split("명 사본을").join("개 사본을").split("명을 모두 인쇄합니다").join("개를 모두 인쇄합니다");
s = s.split("명 메시지 발송 · 실제로 발송하지 않습니다").join("개 선택됨");
/* 3-1) 학생 표는 열 번호(1 = 학년 칩, 4 = 상태 표시)로 모양을 정함 → 열 이름으로 */
must("if (id === 1 && text) { const g = gradeC[r.grade]", "if (AT[id] === '학년' && false) { const g = gradeC[r.grade]");
must("if (id === 4 && text) return { id, isB: true", "if (AT[id] === '상태' && false) return { id, isB: true");
/* 3-2) 묶음 후보가 학생 열 번호([0, 1, 2, 4] = 학교·학년·성별·상태)로 박혀 있음 → 이 표의 고르기 열 */
must(".concat([0, 1, 2, 4].map((i) =>", ".concat(this.AT().map((a, i) => i).filter((i) => this.fType(this.AT()[i]) === 'sel').map((i) =>");
/* 3-3) 학생 표는 6번째 탭(5) = 학생 현황 그래프, 7번째(6) = 전체로 씀 → 이 화면에는 없음(탭은 모두 표) */
must("chartTab = stab === 5", "chartTab = false", true);
must("(stab === 6 ? data", "(false ? data", true);
must("this._nwOut = stab === 6 ||", "this._nwOut = false ||");
must("(S.stab || 0) === 5", "false", true);
/* 3-4) 인쇄·선택 막대 말 */
must("title: '학생 목록'", "title: (this.TS()[this.state.stab || 0] || '') + ' 목록'", true);
must("'지금 보이는 학생 '", "'지금 보이는 항목 '", true);
must('aria-label="선택한 학생 동작"', 'aria-label="선택한 항목 동작"', true);
must('aria-label="학생 메뉴"', 'aria-label="줄 메뉴"', true);
/* 3-5) 줄 보조창: 학생 보조창 틀·규칙 그대로(tools/aside-gen.cjs, 대표 261208 "학생 보조창 규칙으로") — 아래 5)에서 켬 */
/* 4) 그리기 마지막에 덮어쓰기(보조창 닫음 · 추가 안내 끔 · 선택 막대는 인쇄·휴지통만) */
/* 3-6) 줄 끝 ⋯ 메뉴 단추 → 휴지통 아이콘(보이기는 학생 표처럼 마우스 올릴 때만, .lbm) */
const DOTS = '<path d="M5 12h.01M12 12h.01M19 12h.01"></path>', BIN = '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"></path>';
must('aria-label="{{r.name}} 메뉴" aria-haspopup="menu" aria-expanded="{{r.mOn}}"', 'aria-label="{{r.name}} 휴지통으로" title="휴지통으로"');
must('aria-label="{{b.nmT}} 메뉴" aria-haspopup="menu" aria-expanded="{{b.mOn}}"', 'aria-label="{{b.nmT}} 휴지통으로" title="휴지통으로"');
{ const i = s.indexOf('title="휴지통으로"'), j = s.indexOf(DOTS, i); s = s.slice(0, j) + BIN + s.slice(j + DOTS.length); }
{ const i = s.lastIndexOf('title="휴지통으로"'), j = s.indexOf(DOTS, i); s = s.slice(0, j) + BIN + s.slice(j + DOTS.length); }
s = s.split('stroke-width="3" stroke-linecap="round" aria-hidden="true">' + BIN).join('stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + BIN);
must('.lbm:hover,.lbm[data-on="1"]{background:#EFEEEB !important}', '.lbm:hover,.lbm[data-on="1"]{background:#FBEAE7 !important;color:#9B2C20 !important}');
/* 3-7) 열 너비 최소 = 내용 길이는 학생 표 엔진(cw)에 있음 — 여기서는 fitW만 이 탭 줄로 덮어씀(gen-base-vals.js) */
must("  renderVals() { const v = this.renderVals0();", "  renderValsS() { const v = this.renderVals0();");
const OVR = fs.readFileSync(path.join(__dirname, "gen-base-vals.js"), "utf8");
const end = s.lastIndexOf("\n}\n</script>");
if (end < 0) throw new Error("class 끝을 못 찾음");
const SPB = { crumb: sp.crumb, tabs: sp.tabs, sel: sp.sel, num: sp.num };
// 탭 안내(note)는 그 탭 첫 칸의 (?) 도움말로
const help = {}; sp.tabs.forEach((t) => { if (t.note && t.at[0]) help[t.at[0]] = t.note; });
const [s2, OV] = require("./aside-gen.cjs")(s.slice(0, end), OVR, Object.assign({ help, g1: '정보' }, sp.opts ? { opts: sp.opts } : {}));
s = s2 + "\n  SPB() { return " + JSON.stringify(SPB) + "; }\n" + OV + s.slice(end);
s = s.replace(/<title>[^<]*<\/title>/, "<title>" + sp.title + "</title>");
fs.writeFileSync(P + sp.file, s);
console.log("ok project/" + sp.file, s.length);
}
