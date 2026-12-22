// 학생 › 학생 목록 — 보기 묶음(view/set.js)에 넘기는 명세 한 장. 화면 코드는 없다(틀 · 표 · 보조창 · 개별 페이지는 묶음 몫).
//   줄 = 서버가 준 학생 줄 전부(탭 구분 없이 전체) · 열 = 아래 COLS 에 적힌 칸만(서버 차례 그대로). 적히지 않은 칸(숨김 · 안 씀 · 서버 내부 값)은 열에 없다 — 대표 261222
//   읽기: SRV.call slice 셋 — '학생목록'(줄) · '옵션항목'(성별 gender · 문의 경로 inquiry_source · 상태 student_status 의 값 · 색 · 순서 · 사용) · '학교목록'(학교 고르기). 고치기 · 추가 · 삭제는 server/rows.mjs(학생목록 · students)가 보낸다.
// 원본: tools/srv-stu.js(학생목록 조각 · 이름 칸 = '이름' · 문의일 = 이 기기 시각으로) · tools/menus/stu.js(열 이름표)
import { BRANCH } from "../server/branch.js";
import { rowTone, tableRules } from "../server/row-tone.mjs";
import { cellText, serverRows } from "../server/rows.mjs";
import { SRV } from "../server/server.js";
import { bare, findStudent, studentItems } from "../server/students.mjs";
import { MENU } from "../values/menu.js";
import { toneOf } from "../inputs/pick-board/draw.js";

const GROUP = "학생", TITLE = "학생 목록", NAME = "이름";
const AUTO = "자동으로 정해지는 값이라 여기서 바꿀 수 없습니다", GUARD = "보호자 정보는 여기서 바꿀 수 없습니다", LOCK = "바꿀 권한이 없는 칸입니다";
const OPT = { gender: [], inquiry_source: [], student_status: [], school: [] };   /* 고르기 판 선택지 — 읽을 때마다 서버 값으로 채움 */
let SCHOOL = [];   /* 학교 전부 { id, name, kind, on 사용 } — 학생의 학교는 id 로 저장 */
const schoolId = (t) => { const L = SCHOOL.filter((x) => x.name === t); return L.length === 1 ? { v: L[0].id } : { why: L.length ? "이름이 같은 학교가 여럿이라 고를 수 없습니다" : "학교 목록에 없는 학교입니다" }; };
const auto = (label) => ({ label, ro: AUTO, roKind: "자동" }), guard = (label) => ({ label, ro: GUARD });
/* 보이는 열: 서버 칸 이름 → 열 선언(이름표 · 입력기 · 입력기에 넘길 값 · 서버로 보낼 때 쓰는 값 as · to · at · c · also = server/rows.mjs). 입력기를 바꿀 때는 여기 한 줄 */
const COLS = {
  "이름": { label: "이름", c: "name", lead: true, pinned: true },
  "상태": auto("상태"),
  "생년월일": { label: "생년월일", input: "날짜", kind: "날짜", as: "day", c: "birth", also: "생년추정" },
  "문의일": { label: "문의 일시", input: "날짜", kind: "날짜시각", as: "stamp", c: "inquired_at", w: 180 },
  "학생번호": { label: "학생 연락처", kind: "전화", c: "phone" },
  "보류": { label: "등록 보류", make: false, input: "체크", as: "bool" },
  "보호자관계": guard("보호자 관계"), "보호자이름": guard("보호자 이름"), "보호자번호": guard("보호자 연락처"),
  "학교": { label: "학교", input: "고르기", kind: "학교", opts: () => OPT.school, at: "학교id", to: schoolId, c: "school_id" },
  "학년": auto("학년"),
  "성별": { label: "성별", input: "고르기", opts: () => OPT.gender, c: "gender" },
  "주소": { label: "주소", c: "address" },
  "문의경로": { label: "문의 경로", input: "고르기", opts: () => OPT.inquiry_source, c: "inquiry_source", find: true, add: (t) => { OPT.inquiry_source.push({ v: t, t }); } },
  "수강생번호": auto("학생 번호"), "형제": auto("형제"), "남은보강": auto("남은 보강"),
  "보호자메모": guard("보호자 메모"),
};

const STU = serverRows((op) => SRV.call(op), { view: "학생목록", eq: "학생id", table: "students", base: () => ({ branch_id: window.hadaMe.branches[BRANCH.cur()].id }), cols: COLS });
const cells = (r) => (r && r.ok ? r.rows : []).map((x) => x.cells);
/* 옵션 목록 하나: 쓰는 값만 · 순서대로 · 색은 이름 그대로(칩 색은 입력기가 정함) */
const optsOf = (L, key) => L.filter((c) => cellText(c["목록"]) === key && cellText(c["사용"]) !== "false").sort((a, b) => Number(cellText(a["순서"])) - Number(cellText(b["순서"]))).map((c) => ({ v: cellText(c["값"]), t: cellText(c["값"]), c: cellText(c["색"]) }));
const rules = tableRules((op) => SRV.call(op)); let RULE = null;   /* 줄 아이콘 색 규칙 */
const slice = (name) => SRV.call({ op: "slice", name }).catch(() => null);
function load() {
  return Promise.all([STU.read(), slice("옵션항목"), slice("학교목록"), rules()]).then(([r, o, sc, ru]) => {
    if (!r.ok) return r;
    RULE = ru.students;
    const L = cells(o); OPT.gender = optsOf(L, "gender"); OPT.inquiry_source = optsOf(L, "inquiry_source"); OPT.student_status = optsOf(L, "student_status");
    SCHOOL = (sc && sc.ok ? sc.rows : []).map((x) => ({ id: x.row, name: cellText(x.cells["이름"]), kind: cellText(x.cells["학교구분"]), on: cellText(x.cells["사용"]) !== "false" }));
    OPT.school = SCHOOL.filter((x) => x.on).map((x) => ({ v: x.name, t: x.name, meta: x.kind }));
    const names = r.rows.length ? r.names.filter((k) => COLS[k]) : Object.keys(COLS);
    return { ok: true, rows: r.rows, cols: names.map((k) => Object.assign({ key: k, input: "글" }, COLS[k], r.locked.includes(k) && !COLS[k].ro ? { ro: LOCK } : {})) };
  });
}
/* 줄 아이콘: 모양 = 이 메뉴 아이콘 · 색 = 서버 규칙(tables 의 students.icon.색)과 서버 상태 색(student_status) — 화면은 색을 정하지 않는다(대표 261222) */
const vals = (row) => (k) => cellText(STU.cell(row, k)).split(", ");
const rowIcon = (row) => ({ icon, tone: toneOf(rowTone(RULE, vals(row), "상태", OPT.student_status)) });
/* 추정 생년월일(서버 칸 생년추정 = "true"): 연도만 보인다(서버는 그 해 1월 1일로 둠). 고쳐서 보내는 중이면 추정이 아니다 */
const est = (row, col) => (col === "생년월일" && !STU.busy(row, col) && cellText(STU.cell(row, COLS[col].also)) === "true" ? STU.val(row, col).slice(0, 4) : "");
const noAdd = () => (BRANCH.isAll() ? "전체 관에서는 추가할 수 없습니다 · 관을 먼저 골라 주세요" : BRANCH.list().length ? "" : "볼 수 있는 관이 없어 추가하지 못했습니다");
/* ── 여러 줄 붙여넣기(paste/draw.js spec) ──
   받는 칸 · 머리글로 볼 다른 이름(원본 = tools/menus/students/stu-block.js SYN) · 같은 말. 보호자 셋은 목록에서는 못 고치지만 새 줄에서는 학생과 한 묶음으로 만든다(server/students.mjs) */
const REL = "보호자관계", GNAME = "보호자이름", GTEL = "보호자번호", TEL = "학생번호", BIRTH = "생년월일";
const REL_WORDS = [["어머니", "엄마", "모", "어머님"], ["아버지", "아빠", "부", "아버님"]];
const BULK = {
  [NAME]: { names: ["학생 이름", "학생명", "성명", "원생명"] }, [BIRTH]: { names: ["생일", "출생일", "생년월"], past: true }, "문의일": { names: ["문의일", "문의 날짜", "문의일자", "상담 신청일"] },
  [TEL]: { w: 160, names: ["학생 전화", "학생 번호", "학생 핸드폰", "학생 휴대폰", "휴대폰", "핸드폰"] }, "학교": { names: ["학교명", "재학 학교"] }, "성별": { words: [["남", "남자", "남성", "남학생", "m", "male"], ["여", "여자", "여성", "여학생", "f", "female"]] },
  "주소": { names: ["집 주소", "거주지"] }, "문의경로": { names: ["유입 경로", "방문 경로", "알게 된 경로"] },
  [REL]: { names: ["관계", "보호자 구분"], words: REL_WORDS, ro: false }, [GNAME]: { names: ["보호자", "보호자명", "보호자 성명", "학부모", "학부모 이름", "학부모명"], ro: false }, [GTEL]: { w: 160, names: ["보호자 전화", "보호자 번호", "보호자 휴대폰", "학부모 연락처", "학부모 전화", "학부모 번호"], kind: "전화", ro: false },
};
const digits = (t) => String(t || "").replace(/\D/g, "");
/* 같은 학생인가: 이름 + 번호(학생 · 보호자 번호 어느 쪽이든) 또는 이름 + 생년월일(추정 생년월일은 견주지 않음) */
const sameKeys = (v) => { const n = bare(v[NAME]); return !n ? [] : [v[TEL], v[GTEL]].map(digits).filter(Boolean).map((p) => ({ k: n + "|" + p, t: "이름 · 번호" })).concat(v[BIRTH] ? [{ k: n + "|" + v[BIRTH], t: "이름 · 생년월일" }] : []); };
function bulkOpen() {
  const branch = window.hadaMe.branches[BRANCH.cur()].id;   /* 창을 연 때의 관 */
  const guard = (v) => ({ relation: v[REL], name: v[GNAME], phone: v[GTEL] });
  return {
    cols: Object.keys(BULK).map((k) => Object.assign({ key: k, input: "글" }, COLS[k], BULK[k], k === REL ? { opts: () => REL_WORDS.map((w) => ({ v: w[0], t: w[0] })), add: true } : {})), need: [NAME],
    rule: (v) => { const z = v["학교"] ? schoolId(v["학교"]) : {}; return Object.assign({}, z.why ? { "학교": z.why } : {}, v[REL] && !v[GNAME] && !v[GTEL] ? { [GTEL]: "보호자 이름이나 연락처가 있어야 합니다" } : {}); },
    keys: sameKeys, have: () => STU.rows().flatMap((row) => sameKeys({ [NAME]: STU.val(row, NAME), [TEL]: STU.val(row, TEL), [GTEL]: STU.val(row, GTEL), [BIRTH]: est(row, BIRTH) ? "" : STU.val(row, BIRTH) }).map((x) => x.k)),
    find: (v) => findStudent((q) => SRV.call(q), v[NAME], [...new Set([v[TEL], v[GTEL]].filter(Boolean))]),
    send: (v) => STU.make(v, (values) => studentItems(values, guard(v), branch)),
  };
}
const icon = MENU.find((g) => g[0] === GROUP)[1].find((m) => m[0] === TITLE)[1];
export const studentList = {
  group: GROUP, title: TITLE, icon, tone: ["파랑-1", "파랑-7-2"], noun: "학생",
  tabs: [{ label: "전체", icon: "table" }],
  load, text: STU.val, value: STU.val, save: STU.save, trash: STU.trash, restore: STU.restore, watch: STU.watch,
  make: { need: [NAME], add: STU.add, why: noAdd },   /* 상태 · 문의 일시의 처음 값은 서버가 정함 */
  bulk: { unit: "명", open: bulkOpen },
  drop: { label: "삭제", sub: "휴지통으로", done: "휴지통으로 이동했습니다" },
  rowTitle: (row) => STU.val(row, NAME), rowSub: () => "", rowIcon, est,
  item: { tabs: [{ label: "정보", icon: "doc" }] },
};
