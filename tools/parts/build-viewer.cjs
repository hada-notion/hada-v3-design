// node build-viewer.cjs — 공용 부품 시트를 단독 HTML로 바꾸고 넘겨 보기 페이지(index.html)를 만든다
const fs = require("fs"), path = require("path"), cp = require("child_process");
const DEV = path.join(__dirname, "../..");
const OUT = path.join(__dirname, "../../docs/parts");
fs.mkdirSync(path.join(OUT, "p"), { recursive: true });
const c = require(DEV + "/project/canvas.json");
let list = Object.keys(c.boards).filter((k) => c.boards[k].page === "common-parts").map((k) => ({ file: k, title: c.boards[k].title, h: c.boards[k].h }));
for (const [f, t] of [["C-P14-student-add-parts.dc.html", "C-P14 · 학생 추가 부품 - 이름·칩·연락처·생년월일·저장"], ["C-P15-live-edit-parts.dc.html", "C-P15 · 동시 편집 부품 - 칸 저장·먼저 고침·방금 바뀜"], ["C-P16-branch-parts.dc.html", "C-P16 · 여러 관 부품 - 수강 상태·다른 관 학생·다른 관 수업"], ["C-P17-lines.dc.html", "C-P17 · 선 위계 - 영역·묶음·행·칸 + 상태 선"], ["C-P19-date-picker-parts.dc.html", "C-P19 · 날짜 고르기 팝오버 - 한 날짜·연도/월·기간·날짜 이동"], ["C-P20-student-add-many-parts.dc.html", "C-P20 · 학생 추가 - 한 명/여러 명(엑셀 업로드)"], ["C-P21-menu-icons-parts.dc.html", "C-P21 · 메뉴 아이콘 - 큰 메뉴 8개·하위 메뉴 34개·강사로 보기"], ["C-P22-target-picker-parts.dc.html", "C-P22 · 대상 고르기 - 기간·묶음·개인 넣고 빼기"], ["C-P23-notify-parts.dc.html", "C-P23 · 알림톡 - 미리보기·발송 확인·결과 줄"], ["C-P24-class-block-parts.dc.html", "C-P24 · 수업 블록 - 계획 vs 실제·일정 출처 칩"], ["C-P25-makeup-move-parts.dc.html", "C-P25 · 보강 배정·이 주만 옮기기"], ["C-P26-table-row-edit-parts.dc.html", "C-P26 · 표 줄 편집 - 줄 끝 휴지통·열 최소 폭·줄 보조창"], ["C-P27-aside-inline-edit-parts.dc.html", "C-P27 · 보조창 칸 바로 수정 - 묶음·스위치·찾기·새 학생 저장"], ["C-P28-setup-invite-parts.dc.html", "C-P28 · 처음 설정·직원 초대·로그인 거절"], ["C-P29-chart-home-cards-parts.dc.html", "C-P29 · 차트 카드·요약 숫자·홈 목록 카드"], ["C-P30-manual-read-parts.dc.html", "C-P30 · 매뉴얼 읽기 블록·문서 목차·준비 중"], ["C-P31-enroll-aside-parts.dc.html", "C-P31 · 등록 보조창 - 고르기·기간·저장·상태 4색"], ["C-P32-enroll-pickers-parts.dc.html", "C-P32 · 학생 고르기·클래스 고르기 팝오버"], ["C-P33-enroll-end-parts.dc.html", "C-P33 · 수강 종료하기 확인 - 마지막 수업 날"], ["C-P34-enroll-move-parts.dc.html", "C-P34 · 다른 반으로 옮기기 - 날짜 하나"], ["C-P35-motion-parts.dc.html", "C-P35 · 움직임 - 길이·세기"], ["C-P36-app-parts.dc.html", "C-P36 · 앱에서 온 부품 - 선택 막대·관 전환·동시 접속·메뉴 편집 등 11"], ["C-P37-table-views-parts.dc.html", "C-P37 · 공용 표 보기 · 캘린더 · 체크 - 카드 표지·그림·목록 다섯 모양·아이콘 고르기·캘린더 네 모양·체크"], ["C-P38-perm-parts.dc.html", "C-P38 · 권한 설정 보기 - 3칸 · 일괄 · 아이콘 칸 · 줄기 · 통로"], ["C-P40-option-parts.dc.html", "C-P40 · 옵션 부품 - 팔레트 11색 · 칩 M/S · 색 창 · 목록 창 · 메타 줄 · 차트 색 짝"], ["C-P41-empty-pop-parts.dc.html", "C-P41 · 빈 상태 · 안내 상자 · 팝오버 - 3단계 · 3종 · 껍데기 · 층 표"], ["C-P42-value-list-parts.dc.html", "C-P42 · 값 목록 줄 - 손잡이 · 색 칩 · 이름 · 체크 · × · 기본값 잠금 · 아래 추가 줄"]]) if (!list.some((x) => x.file === f)) list.push({ file: f, title: t, h: 0 });
const key = (t) => { const m = t.match(/^C-P(\w+)/); const id = m ? m[1] : "zz"; return id.replace(/^0A/, "00A").replace(/^0B/, "00B"); };
list.sort((a, b) => key(a.title).localeCompare(key(b.title)));
const items = [];
for (const it of list) {
  const src = path.join(DEV, "project", it.file);
  if (!fs.existsSync(src)) { console.log("없음", it.file); continue; }
  const out = "p/" + it.file.replace(/\.dc\.html$/, ".html");
  const r = cp.spawnSync("node", [path.join(DEV, "tools/live.cjs"), src, path.join(OUT, out)], { encoding: "utf8" });
  if (r.status !== 0) { console.log("실패", it.file, r.stderr.slice(0, 200)); continue; }
  const id = (it.title.match(/^(C-P\w+)/) || [, ""])[1];
  const name = it.title.replace(/^C-P\w+\s*·\s*/, "");
  items.push({ id, name, src: out, file: it.file });
  console.log("ok", id, it.file);
}
// C-P39 학부모 보고서 부품: docs/report/parts-sheet.html 이 원본(화면과 같은 parts.js를 그대로 그림) — 묶지 않고 그 페이지를 가리킴
items.push({ id: "C-P39", name: "학부모 보고서 부품 - 칩·꼬리표·달력·D-day·차트·단원·기록 줄·간격", src: "../report/parts-sheet.html", file: "parts-sheet.html" });
const html = fs.readFileSync(path.join(__dirname, "viewer-tpl.html"), "utf8").replace("__ITEMS__", JSON.stringify(items));
fs.writeFileSync(path.join(OUT, "index.html"), html);
console.log("index", items.length);
