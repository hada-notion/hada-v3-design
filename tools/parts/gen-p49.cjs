// node gen-p49.cjs <out> [높이] — C-P49 여러 줄 한 번에 넣기 · 엑셀/CSV 읽기·내보내기(bulkAdd · xlsx-lib) 입력 값 규격 + 쓰는 곳 (2-1-42, 대표 261213 "부품에 집중")
// 코드 = 순수 함수 `tools/parts/xlsx-lib.js`(xl*, 외부 라이브러리 없음) + 단계 창 `tools/menus/parts/bulk-lib.js`(bulk*) + 엔진 조각 두 곳(04-js 단계 창이 bkx를 그림 · 06-js '여러 … 추가' 메뉴). 마크업은 기존 단계 창(drop · map · grid) 그대로(새 마크업 없음).
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "명세 bulkAdd — 입력 값 규격", "한 줄 선언으로 '여러 … 추가' 단계 창(파일 · 붙여넣기 → 칸 맞추기 → 확인)이 생김. 명세 `bulkAdd = { cols, check, key, have, add, … }` 한 칸(없는 화면은 그대로).",
  "'+ 추가 › 여러 … 추가'를 누르면 명세에 bulkAdd가 있는 화면은 hooks.bkOpen보다 먼저 이 창이 열림(손글 학생 창은 bulkAdd를 안 써서 그대로). 저장은 메뉴 몫 — 창은 다듬은 줄 배열만 add에 넘김. 같은 파일 · 이미 있는 줄 판별은 key · have.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("cols"), "[{ k(칸 열쇠), t(보이는 이름), req?(꼭 필요), syn?:[비슷한 열 이름], w?(확인 표 칸 너비) }] — 열 이름이 t · k · syn과 같으면 자동으로 맞춤", "필수"],
    [m("check"), "{ 칸 k: (값, 줄)=> '' | 고칠 이유 글 | { v: 다듬은 값, note?: 안내 글 } } — 값이 비면 안 부름. 비었을 때 기본값은 <code>check[k].empty = (줄)=>{ v, note }</code>", "다듬지 않고 글 그대로 (req만 '비어 있음' 검사)"],
    [m("key · have"), "key:(다듬은 줄)=>글 · have:()=>이미 있는 key 배열 — 같으면 '같은 줄'로 기본 건너뜀(줄마다 '그래도 추가' 고를 수 있음)", "같은 줄 검사 안 함"],
    [m("add"), "(다듬은 줄[] = [{ 칸 k: 글 }], { head, file })=>저장 — 메뉴가 자기 저장 방식으로. 끝나면 창을 닫고 알림 '○건 추가했습니다 · 제외 · 건너뜀' + 되돌리기", "필수"],
    [m("id · title · unit · max"), "지난 열 맞춤 기억 열쇠(localStorage) · 창 제목 · 개수 단위(기본 명세 unit) · 한 번에 최대 줄 수", "x · '여러 ○ 추가' · 건 · 500"],
    [m("sample · tplName"), "양식 내려받기(.xlsx)의 예시 줄 [[글…]](예시 데이터만) · 파일 이름", "열 이름만 · template"],
  ], [150, 380, 130]) + `<div style="height:8px"></div>` + note("들어오는 길 셋 = 파일 끌어 놓기 · 파일 고르기(.xlsx · .csv · .txt) · 엑셀에서 복사해 창에서 Ctrl+V(탭 · 쉼표 · 세미콜론 자동). 열 맞춤은 지난번 고른 대로 기억."));

const c02 = card("02", "xlsx-lib — 순수 함수 입력 · 출력", "`tools/parts/xlsx-lib.js`(엔진에는 마커 구간 '엑셀CSV'로 들어감 · assemble 결과). 모두 this 상태를 안 읽음 — 어느 메뉴 · 도구에서도 같은 함수. 시험 `node tools/parts/xlsx-lib-test.cjs`.",
  "외부 라이브러리 없음 — .xlsx도 브라우저 내장 압축 풀기(DecompressionStream)와 글 처리만으로 읽고 씀. 그래서 '엔진 큰 일'로 남기는 것 없음.",
  tbl(["함수", "넣는 것 → 나오는 것", "메모"], [
    [m("xlText(buf)"), "파일 바이트 → 글", "UTF-8, 아니면 EUC-KR(한글 엑셀 CSV) · BOM 뗌"],
    [m("xlCsv(글, 구분?)"), "글 → 줄[][]", "큰따옴표 안 줄바꿈 · \"\" · CRLF"],
    [m("xlTable(글)"), "붙여넣은 글 · CSV 글 → 줄[][]", "첫 줄에서 탭 · 세미콜론 · 쉼표 자동"],
    [m("xlGrid(줄)"), "줄[][] → { head, body }", "빈 줄 빼기 · 칸 수 맞춤 · 글 다듬기"],
    [m("xlAuto(head, cols, mem)"), "열 이름 → { map, how }", "지난번대로 · 자동 · 비슷한 이름 · 같은 칸 두 번 안 맞춤"],
    [m("xlRow · xlCheck"), "몸통 줄 → { 칸: 글 } → { n, e, note }", "cols.req · check 선언으로 다듬고 판정"],
    [m("xlOut(줄, 구분?, bom?)"), "줄[][] → CSV 글(탭이면 붙여넣기용)", "구분 글자 · 따옴표 · 줄바꿈 칸은 감쌈 · bom = 한글 엑셀용"],
    [m("xlRead(바이트)"), ".xlsx → [{ name, rows }]", "시트 · 공유 문자열 · 인라인 글 · 빈 칸. 날짜는 일련번호 그대로(check에서 다듬음)"],
    [m("xlBook(줄, 시트 이름?)"), "줄[][] → .xlsx 바이트", "압축 없는 zip · 글 칸만(양식 내려받기용)"],
    [m("xlFile(File) · xlSave(이름, 자료)"), "브라우저 파일 → 시트 목록 · 내려받기", "알 수 없는 꼴이면 Error('type')"],
    [m("csvText · csvRows"), "예전 이름 그대로(core)", "xlText · xlCsv를 부르는 한 줄 — 학생 여러 명 추가는 동작 그대로"],
  ], [190, 250, 220]));

const c03 = card("03", "키 표 — 이미 됨 · 부품에 더함 · 엔진 일", "요청 원문 키(메뉴 2-3-22 '필요 부품 목록' ⑫ bulkAdd · wizard)를 앱 코드와 대조한 결과.",
  "엔진 일 = 값 · 부품 밖(각 메뉴 저장 · 규칙)이라 이 부품이 맡지 않음.",
  tbl(["키", "판정", "근거"], [
    [m("wizard.steps · drop · map · grid · prog"), "이미 됨", "공용 단계 창 wzVals(04-js)가 이미 그림 — bulkWizard는 그 모델을 돌려줄 뿐"],
    [m("bulkAdd.cols · check · key · have · add"), "더함", "학생 stu-block bk* 가 BF · bkNorm · bkJudge · bkRun으로 손글 한 벌 — 선언으로 일반화"],
    [m("bulkAdd.sample · tplName"), "더함", "bkTpl(학생 양식)을 일반화"],
    [m("붙여넣기(Ctrl+V)로 시작"), "더함", "표 칸 붙여넣기(doPaste)는 있었으나 '새 줄 여러 개'는 없었음 → xlTable + bulkText"],
    [m("xlsx 읽기 · 쓰기"), "더함", "stu-block xlsxSheets · zipStore 를 순수 함수로(DOMParser 대신 글 처리 → 노드에서도 시험 가능)"],
    [m("CSV 내보내기(xlOut)"), "더함", "지금 앱에 CSV 쓰는 곳 없음 — 읽기와 같은 부품에 둠"],
    [m("학생 여러 명 추가 옮기기"), "엔진 일", "학생 stu-block(메뉴 블록)의 xlsxSheets · zipStore · bkAutoMap 중복 — 메뉴 몫으로 bulkAdd 선언 전환(이번엔 손대지 않음 · 동작 그대로)"],
    [m("메뉴별 bulkAdd 선언"), "엔진 일", "각 메뉴가 cols · check · add 를 씀 + hooks.bkOpen 안내 줄(flash) 지우기"],
  ], [230, 80, 350]));

const c04 = card("04", "쓰는 곳 — 지금 앱의 여러 줄 · CSV 코드 위치", "한 벌로 모으기 전에 있던 곳(261213 조사).",
  "명세 예: <code>bulkAdd: { cols: [{ k:'c0', t:'학생', req:true, syn:['이름'] }, { k:'c2', t:'날짜', req:true }], check: { c2: (v) =&gt; /^\\d{4}\\.\\d\\d\\.\\d\\d$/.test(v) ? '' : '날짜 꼴이 다름' }, key: (n) =&gt; n.c0 + '|' + n.c2, have: () =&gt; [], add: (list) =&gt; this.myAdd(list) }</code>",
  tbl(["곳", "무엇", "지금"], [
    ["core 06-js csvText · csvRows", "CSV 바이트 → 글 · 글 → 줄 (한 벌)", "xlsx-lib로 옮김 · 예전 이름은 한 줄 위임"],
    ["stu-block bkFile · xlsxSheets · zipStore · bkTpl", "학생 여러 명: 파일 읽기 · xlsx 읽기 · xlsx 쓰기(양식)", "그대로(메뉴 블록 · 엔진 일) — xlsx-lib와 같은 일을 하는 두 벌"],
    ["stu-block bkAutoMap · bkVal · bkNorm · bkJudge · bkRun · bkWizard", "열 맞춤 · 값 다듬기 · 판정 · 넣기 · 단계 창 모델", "학생 규칙(성별 · 학년 · 연락처)이 섞인 손글 — bulkAdd 일반 부분이 같은 모양"],
    ["core 05-js doPaste", "표 칸 붙여넣기(탭 · 줄 나눔)", "그대로 — 칸 규칙(ceRule)을 거치는 별개 길"],
    ["메뉴 hooks.bkOpen 안내 줄 (자료 · 일정 · 할 일 · 학교 · 교재 · 진도 · 발송 · 클래스 · 수강료 · 연동)", "'여러 … 추가' 눌렀을 때 flash 안내만", "그대로 — 각 메뉴가 bulkAdd를 쓰면 이 창이 열림"],
  ], [270, 260, 130]));

L.fs.writeFileSync(process.argv[2], page("C-P49 · 여러 줄 넣기 · 엑셀/CSV", "C-P49 · 여러 줄 넣기 · 엑셀/CSV", "여러 줄을 파일 · 붙여넣기로 한 번에 넣는 단계 창(bulkAdd)과, 엑셀 · CSV를 읽고 내보내는 순수 함수 한 벌(xlsx-lib).", [c01, c02, c03, c04].join(""), +process.argv[3] || undefined));
console.log("ok");
