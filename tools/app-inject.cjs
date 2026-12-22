// 앱 덧붙임 한 곳(261213 — build-app · slots-check가 같이 읽음): 화면 원본에 없고 앱이 frameInit 앞에 넣는 메서드 묶음.
//   열쇠 = 화면 파일 이름(build-app SCREENS의 파일과 같은 글 — 앱 id를 따로 적지 않음). byFile[파일]() = 넣을 글 · apply(화면 글, 파일) = 넣은 글(없으면 그대로)
const fs = require("fs"), path = require("path");
const R = (fs2) => fs2.map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
const byFile = {
  // 학생(Screens.dc.html) — 공용 기록 저장(tools/rec-store.js, 261208 대표 "학생 기록 · 상담 · 일정 잇기"): 학생 보조창 기록 탭과 일정이 같이 씀(학생 > 상담 표는 gen-db x로 같은 글을 받음)
  // + 학생 표 서버 모드(입구 ?srv=1 로그인): 줄을 서버 '학생목록'에서 읽고 수정 · 추가를 서버로 — 꺼져 있으면 원래 함수 그대로(tools/srv-rows.js · srv-stu.js)
  // + 개별 페이지 수업 '한눈에' 대시보드(대표 261213 B안): 출결 줄 = 출결 화면과 같은 생성기(시간표 × 등록, tools/att-inj.cjs + std/att-rows.js)
  "Screens.dc.html": () => R(["rec-store.js", "srv-rows.js", "srv-stu.js", "bill-lib.js", "menus/library/prog-cells.js"]) + "\n  recStuOn() { return true; }\n" + require("./att-inj.cjs")(path.join(__dirname, "..", "project") + path.sep) + "\n" + R(["std/att-rows.js"]),
};
const MARK = "  frameInit(rs, ss) {";
function apply(s, file) { if (!byFile[file]) return s; const at = s.indexOf(MARK); if (at < 0) throw new Error(file + ": frameInit 없음"); return s.slice(0, at) + byFile[file]() + "\n" + s.slice(at); }
module.exports = { byFile, apply };
