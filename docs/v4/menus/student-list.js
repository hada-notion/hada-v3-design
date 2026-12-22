// 학생 › 학생 목록 — 보기 묶음(view/set.js)에 넘기는 명세 한 장. 화면 코드는 없다(틀 · 표 · 보조창 · 개별 페이지는 묶음 몫).
//   줄 = 서버가 준 학생 줄 전부(탭 구분 없이 전체) · 열 = 아래 COLS 에 적힌 칸만(서버 차례 그대로). 적히지 않은 칸(숨김 · 안 씀 · 서버 내부 값)은 열에 없다 — 대표 261222
//   읽기: SRV.call slice 넷 — '학생목록'(줄) · '옵션항목'(성별 gender · 문의 경로 inquiry_source · 상태 student_status 의 값 · 색 · 순서 · 사용) · '학교목록'(학교 고르기) · '학년목록'(학년 고르기). 고치기 · 추가 · 삭제는 server/rows.mjs(학생목록 · students)가 보낸다.
// 원본: tools/srv-stu.js(학생목록 조각 · 이름 칸 = '이름' · 문의일 = 이 기기 시각으로) · tools/menus/stu.js(열 이름표)
import { BRANCH } from "../server/branch.js?v=0b6e63e9";
import { optionLists } from "../server/options.mjs?v=0b6e63e9";
import { rowTone, tableRules } from "../server/row-tone.mjs?v=0b6e63e9";
import { cellText, serverRows } from "../server/rows.mjs?v=0b6e63e9";
import { SRV } from "../server/server.js?v=0b6e63e9";
import { ask } from "../core/ask.js?v=0b6e63e9";
import { EST } from "../paste/own.mjs?v=0b6e63e9";
import { bare, findStudents } from "../server/students.mjs?v=0b6e63e9";
import "../server/hada-preview.js?v=0b6e63e9";   /* 서버 설계에서 만든 계산(window.hadaPreview) — 서버 저장소 test/screen/hada-preview.js 를 그대로 가져옴. 손으로 고치지 않음 */
import { MENU } from "../values/menu.js?v=0b6e63e9";
import { familySubs } from "./student-family.js?v=0b6e63e9";
import { schoolSub } from "./student-school.js?v=0b6e63e9";
import { toneOf } from "../inputs/pick-board/draw.js?v=0b6e63e9";

const GROUP = "학생", TITLE = "학생 목록", NAME = "이름", TEL = "학생번호", BIRTH = "생년월일", GRADE = "학년";
const AUTO = "자동으로 정해지는 값이라 여기서 바꿀 수 없습니다", GUARD = "보호자 정보는 여기서 바꿀 수 없습니다", LOCK = "바꿀 권한이 없는 칸입니다";
const OPT = { school: [], grade: [] };   /* 고르기 판 선택지 — 읽을 때마다 서버 값으로 채움 */
let SCHOOL = [];   /* 학교 전부 { id, name, kind, on 사용 } — 학생의 학교는 id 로 저장 */
const schoolId = (t) => { const L = SCHOOL.filter((x) => x.name === t); return L.length === 1 ? { v: L[0].id } : { why: L.length ? "이름이 같은 학교가 여럿이라 고를 수 없습니다" : "학교 목록에 없는 학교입니다" }; };
/* 학년 ↔ 학년 번호: 이름은 서버와 같은 계산에서. 저장은 늘 학년 기준 해(grade_from) 하나 — 생년월일은 안 건드림(대표 261223) */
const PV = window.hadaPreview, LAST = PV.rule.stages[PV.rule.stages.length - 1], GRADE_NO = new Map();
for (let n = PV.rule.pre.below; n <= LAST.off + LAST.span + 1; n++) GRADE_NO.set(PV.gradeLabel(n), n);
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });   /* 'YYYY-MM-DD' */
const gradeFrom = (t) => (GRADE_NO.has(t) ? { v: String(PV.pickGrade(GRADE_NO.get(t), today()).grade_from) } : { why: "고를 수 없는 학년입니다" });
const auto = (label) => ({ label, ro: AUTO, roKind: "자동" }), guard = (label) => ({ label, ro: GUARD });
/* 옵션 칸: 선택지 · 고르기 판에서 바로 고치기(손잡이 · ⋯ · 새 값) = 서버의 옵션 목록 한 곳 */
const ITEMS = optionLists((op) => SRV.call(op)), NAMED = new Set();   /* NAMED = 옵션 이름이 바뀌면 부를 곳(걸린 필터가 따라가게) */
const option = (col, key) => ({ opts: () => ITEMS.of(key), edit: (done) => ITEMS.edit(key, !LISTS[key] || LISTS[key].closed, (from, to) => { if (from !== to) NAMED.forEach((f) => f(col, from, to)); STU.swap(col, from, to); if (done) done(from, to); }) });
/* 보이는 열: 서버 칸 이름 → 열 선언(이름표 · 입력기 · 입력기에 넘길 값 · 서버로 보낼 때 쓰는 값 as · to · at · c · also = server/rows.mjs). 입력기를 바꿀 때는 여기 한 줄
   표에 붙여 넣을 때만 보는 값: names 머리글로 볼 다른 이름(원본 = tools/menus/students/stu-block.js SYN) · past 오늘 뒤 날짜는 틀린 값 · id(값) 우리 표에서 복사해 올 때 견줄 열쇠(paste/own.mjs) */
const COLS = {
  "이름": { label: "학생이름", names: ["이름", "학생 이름", "학생명", "성명", "원생명"], c: "name", lead: true, pinned: true },
  "상태": Object.assign(auto("상태"), { input: "고르기", opts: () => ITEMS.of("student_status").map((x) => Object.assign({ dot: true }, x)) }),   /* 점 + 글자, 색 · 순서는 서버 */
  "생년월일": { label: "생년월일", names: ["생일", "출생일", "생년월"], input: "날짜", kind: "날짜", past: true, as: "day", c: "birth", also: "생년추정", alsoC: "birth_estimated" },
  "문의일": { label: "문의 일시", names: ["문의일", "문의 날짜", "문의일자", "상담 신청일"], input: "날짜", kind: "날짜시각", as: "stamp", c: "inquired_at", w: 180 },
  "학생번호": { label: "학생 연락처", names: ["학생 전화", "학생 핸드폰", "학생 휴대폰", "휴대폰", "핸드폰"], kind: "전화", c: "phone" },
  "보류": { label: "등록 보류", input: "체크", as: "bool" },
  "보호자관계": guard("보호자 관계"), "보호자이름": guard("보호자 이름"), "보호자번호": guard("보호자 연락처"),
  "학교": { label: "학교", names: ["학교명", "재학 학교"], id: (t) => schoolId(t).v || "", input: "고르기", kind: "학교", opts: () => OPT.school, at: "학교id", to: schoolId, c: "school_id" },
  "학년": { label: "학년", input: "고르기", opts: () => OPT.grade, at: "학년기준", to: gradeFrom, c: "grade_from" },
  "성별": { label: "성별", input: "고르기", ...option("성별", "gender"), c: "gender" },
  "주소": { label: "주소", names: ["집 주소", "거주지"], c: "address" },
  "문의경로": { label: "문의 경로", names: ["유입 경로", "방문 경로", "알게 된 경로"], input: "고르기", ...option("문의경로", "inquiry_source"), c: "inquiry_source" },
  "수강생번호": auto("학생 번호"), "형제": auto("형제"),
  "보호자메모": guard("보호자 메모"),
  "특이사항": { label: "특이사항", input: "긴글", max: 2000, c: "remarks" },   /* 계속 알아 둘 것 */
  "메모": { label: "요청사항", names: ["학부모 요청사항"], input: "긴글", max: 2000, c: "memo" },   /* 신청서에 학부모가 적은 말(전화 · 방문 문의는 직원이 대신 적음) — 특이사항과 다른 칸. 대표 261223 */
};

const STU = serverRows((op) => SRV.call(op), { view: "학생목록", eq: "학생id", table: "students", base: () => ({ branch_id: window.hadaMe.branches[BRANCH.cur()].id }), cols: COLS });
const cells = (r) => (r && r.ok ? r.rows : []).map((x) => x.cells);
const rules = tableRules((op) => SRV.call(op)); let RULE = null, LISTS = {};   /* 줄 아이콘 색 규칙 · 옵션 목록의 꼴 */
const slice = (name) => SRV.call({ op: "slice", name }).catch(() => null);
function load() {
  return Promise.all([STU.read(), slice("옵션항목"), slice("학교목록"), slice("학년목록"), rules()]).then(([r, o, sc, gr, ru]) => {
    if (!r.ok) return r;
    RULE = ru.tone.students; LISTS = ru.lists;
    ITEMS.take(o && o.ok ? o.rows : []);
    SCHOOL = (sc && sc.ok ? sc.rows : []).map((x) => ({ id: x.row, name: cellText(x.cells["이름"]), kind: cellText(x.cells["학교구분"]), on: cellText(x.cells["사용"]) !== "false" }));
    OPT.school = SCHOOL.filter((x) => x.on).map((x) => ({ v: x.name, t: x.name, meta: x.kind }));
    OPT.grade = cells(gr).filter((c) => cellText(c["사용"]) !== "false").sort((a, b) => Number(cellText(a["순서"])) - Number(cellText(b["순서"]))).map((c) => cellText(c["이름"])).filter((t) => GRADE_NO.has(t)).map((t) => ({ v: t, t }));
    const names = r.rows.length ? r.names.filter((k) => COLS[k]) : Object.keys(COLS);
    return { ok: true, rows: r.rows, cols: names.map((k) => Object.assign({ key: k, input: "글" }, COLS[k], r.locked.includes(k) && !COLS[k].ro ? { ro: LOCK } : {})) };
  });
}
/* 줄 아이콘: 모양 = 이 메뉴 아이콘 · 색 = 서버 규칙(tables 의 students.icon.색)과 서버 상태 색(student_status) — 화면은 색을 정하지 않는다(대표 261222) */
const vals = (row) => (k) => cellText(STU.cell(row, k)).split(", ");
const rowIcon = (row) => ({ icon, tone: toneOf(rowTone(RULE, vals(row), "상태", ITEMS.of("student_status"))) });
/* 이름 옆 상태 배지(대표 261223) — 정보 줄의 상태는 뺌(hide) */
const rowState = (row) => { const v = STU.val(row, "상태"), x = ITEMS.of("student_status").find((q) => q.v === v); return v ? { t: v, c: x && x.c } : null; };
/* 추정 생년월일(서버 칸 생년추정 = "true"): 연도만 보인다(서버는 그 해 1월 1일로 둠). 고쳐서 보내는 중이면 추정이 아니다 */
const est = (row, col) => (col === "생년월일" && !STU.busy(row, col) && cellText(STU.cell(row, COLS[col].also)) === "true" ? STU.val(row, col).slice(0, 4) : "");
const noAdd = () => (BRANCH.isAll() ? "전체 관에서는 추가할 수 없습니다 · 관을 먼저 골라 주세요" : BRANCH.list().length ? "" : "볼 수 있는 관이 없어 추가하지 못했습니다");
/* 같은 학생인가: 이름 + 번호(있는 학생은 보호자 번호까지 봄) 또는 이름 + 생년월일(추정 생년월일은 견주지 않음) */
const digits = (t) => String(t || "").replace(/\D/g, "");
const sameKeys = (name, tels, birth) => { const n = bare(name); return !n ? [] : tels.map(digits).concat(birth || []).filter(Boolean).map((x) => n + "|" + x); };
const have = () => STU.rows().flatMap((row) => sameKeys(STU.val(row, NAME), [STU.val(row, TEL), STU.val(row, "보호자번호")], est(row, BIRTH) ? "" : STU.val(row, BIRTH)));
/* 맞추기 ⟳(page.js 의 일): by 칸을 기준으로 나머지와 학적을 맞춤. 적어 둔 값이 바뀌면 서버가 묻고(need_over), 답을 over 로 붙여 다시 보냄. 약속 = 서버 저장소 docs/화면-창구-연결.md 판 132 */
const SYNC_MAX = 200, LV = [undefined, "고등학교", "중학교", "초등학교"];   /* 물음 줄 차례: 생년월일(단계 없음) 먼저 */
const ym = (t) => (t ? t.slice(0, 7).replace("-", ".") : "모름"), span = (p) => (p ? ym(p[0]) + " ~ " + ym(p[1]) : "줄 없앰");
const moved = (x) => (x.col === "birth" ? BIRTH + " " + x.from.replace(/-/g, ".") + " → " + x.to.slice(0, 4) + EST : x.level + " " + span(x.from) + " → " + span(x.to));
const fit = (by, col) => ({
  icon: "sync", done: "맞췄습니다", none: "이미 맞춰져 있습니다",
  async run(rows, how) {
    if (rows.length > SYNC_MAX) return { ok: false, why: "한 번에 " + SYNC_MAX + "명까지 맞출 수 있습니다 · 지금 고른 학생 " + rows.length + "명" };
    const r = await STU.run((ids) => Object.assign({ op: "schoolSync", ids, by }, how ? { over: how === "alt" ? "all" : "school" } : {}), rows);
    if (r.need_over) {
      const birth = r.ask.some((a) => a.changes.some((x) => x.col === "birth"));
      return { ask: { title: "적어 둔 값이 바뀝니다", lines: r.ask.flatMap((a) => a.changes.slice().sort((x, y) => LV.indexOf(x.level) - LV.indexOf(y.level)).map((x) => (rows.length > 1 ? STU.val(STU.rowOf(a.id), NAME) + " · " : "") + moved(x))), alt: birth ? "생년월일도 바꾸기" : "", ok: birth ? "학적만 맞추기" : "맞추기" } };
    }
    return r.ok ? { ok: true, items: r.items, n: r.items.length, say: r.skipped.length ? col + "이 빈 학생 " + r.skipped.length + "명은 그대로" : "" } : r;
  },
  /* 다시 하기 = 앞뒤를 바꿔 같은 말로 */
  back: (items, rows, undo) => STU.run(() => ({ op: "schoolSyncUndo", items: undo ? items : items.map((x) => ({ id: x.id, before: x.after, after: x.before })) }), rows),
});
const SCH = schoolSub({ call: (op) => SRV.call(op), STU, schools: () => SCHOOL }), FAM = familySubs({ call: (op) => SRV.call(op), STU, ask, rel: option("보호자관계", "guardian_relation") });
const save = (list, back) => { const p = STU.save(list, back); list.forEach((x) => { if (x.col === "학교") SCH.school(x.row, x.v); }); return p; };   /* 학교를 고르면 열린 학적도 먼저 바뀜 */
const icon = MENU.find((g) => g[0] === GROUP)[1].find((m) => m[0] === TITLE)[1];
export const studentList = {
  group: GROUP, title: TITLE, icon, tone: ["파랑-1", "파랑-7-2"], noun: "학생",
  tabs: [{ label: "전체", icon: "table" }],
  load, text: STU.val, value: STU.val, save, preview: STU.preview, trash: STU.trash, restore: STU.restore, watch: STU.watch, renamed: (f) => { NAMED.add(f); return () => NAMED.delete(f); },
  /* 상태 · 문의 일시의 처음 값은 서버가 정함 */
  make: { need: [NAME], unit: "명", add: STU.add, sync: STU.sync, why: noAdd, keys: (v) => sameKeys(v[NAME], [v[TEL]], String(v[BIRTH] || "").includes(EST) ? "" : v[BIRTH]), have, find: (vs) => findStudents((q) => SRV.call(q), vs.map((v) => ({ name: v[NAME], phones: [v[TEL]].filter(Boolean) }))) },
  drop: { label: "삭제", sub: "휴지통으로", done: "휴지통으로 이동했습니다" },
  jobs: [Object.assign({ label: "생년월일로 맞추기" }, fit("birth", BIRTH))],
  rowTitle: (row) => STU.val(row, NAME), rowSub: (row) => [STU.val(row, "학교"), STU.val(row, GRADE)].filter(Boolean).join(" · "), rowIcon, rowState, est,
  item: { tabs: [{ label: "정보", icon: "doc" }],
    /* 묶음과 차례(대표 261223 — 결정 정보-탭-묶음과-순서). 적히지 않은 열은 맨 끝에 */
    groups: [{ title: "기본", cols: [NAME, "수강생번호", "학교", GRADE, "성별", BIRTH, TEL, "주소", "특이사항"] }, { title: "학적", subs: [SCH.D] }, { title: "가족", subs: FAM }, { title: "문의", cols: ["문의일", "문의경로", "보류", "메모"] }],
    hide: ["상태", "형제", "보호자관계", "보호자이름", "보호자번호", "보호자메모"],
    acts: { [BIRTH]: Object.assign({ tip: "생년월일 기준으로 학년 · 학적 맞추기" }, fit("birth", BIRTH)), [GRADE]: Object.assign({ tip: "학년 기준으로 생년월일 · 학적 맞추기" }, fit("grade", GRADE)) } },
};
