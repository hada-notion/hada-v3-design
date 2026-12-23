// 학생 목록 — 구성(메뉴 · 탭 · 묶음 · 항목)은 서버가 주고(server/menu-spec.mjs), 여기에는 이 메뉴만 가진 부품과 계산만 둔다: 학적 · 보호자 · 형제/자매 작은 창 · 맞추기 ⟳ · 추정 생년월일 · 학년 저장 값 · 붙여 넣기에서 볼 다른 이름.
//   studentParts(H) → server-list.js 의 own. H = { STU, option, picks, call, branch() 이 목록의 관 }
// 원본: tools/srv-stu.js(학생목록 조각 · 이름 칸 = '이름' · 문의일 = 이 기기 시각으로) · 붙여 넣기 이름 = tools/menus/students/stu-block.js SYN
import { BRANCH } from "../server/branch.js?v=a02a32f6";
import { cellText } from "../server/rows.mjs?v=a02a32f6";
import { ask } from "../core/ask.js?v=a02a32f6";
import { EST } from "../paste/own.mjs?v=a02a32f6";
import { bare, findStudents } from "../server/students.mjs?v=a02a32f6";
import "../server/hada-preview.js?v=a02a32f6";   /* 서버 설계에서 만든 계산(window.hadaPreview) — 서버 저장소 test/screen/hada-preview.js 를 그대로 가져옴. 손으로 고치지 않음 */
import { contactsOf } from "./contacts.mjs?v=a02a32f6";
import { familySubs } from "./student-family.js?v=a02a32f6";
import { schoolSub } from "./student-school.js?v=a02a32f6";

const NAME = "이름", TEL = "학생번호", BIRTH = "생년월일", GRADE = "학년", SCHOOL = "학교", SCHOOLS = "학교목록", GRADES = "학년목록";
/* 학년 ↔ 학년 번호: 이름은 서버와 같은 계산에서. 저장은 늘 학년 기준 해(grade_from) 하나 — 생년월일은 안 건드림(대표 261223) */
const PV = window.hadaPreview, LAST = PV.rule.stages[PV.rule.stages.length - 1], GRADE_NO = new Map();
for (let n = PV.rule.pre.below; n <= LAST.off + LAST.span + 1; n++) GRADE_NO.set(PV.gradeLabel(n), n);
const FIRST = "우선연락";
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });   /* 'YYYY-MM-DD' */
const gradeFrom = (t) => (GRADE_NO.has(t) ? { v: String(PV.pickGrade(GRADE_NO.get(t), today()).grade_from) } : { why: "고를 수 없는 학년입니다" });
const gradeOpts = (L) => L.filter((x) => cellText(x.cells["사용"]) !== "false").sort((a, b) => Number(cellText(a.cells["순서"])) - Number(cellText(b.cells["순서"]))).map((x) => cellText(x.cells["이름"])).filter((t) => GRADE_NO.has(t)).map((t) => ({ v: t, t }));
/* 같은 학생인가: 이름 + 번호(있는 학생은 보호자 번호까지 봄) 또는 이름 + 생년월일(추정 생년월일은 견주지 않음) */
const digits = (t) => String(t || "").replace(/\D/g, "");
const sameKeys = (name, tels, birth) => { const n = bare(name); return !n ? [] : tels.map(digits).concat(birth || []).filter(Boolean).map((x) => n + "|" + x); };
/* 맞추기 ⟳ 물음 글 */
const SYNC_MAX = 200, LV = [undefined, "고등학교", "중학교", "초등학교"];   /* 물음 줄 차례: 생년월일(단계 없음) 먼저 */
const ym = (t) => (t ? t.slice(0, 7).replace("-", ".") : "모름"), span = (p) => (p ? ym(p[0]) + " ~ " + ym(p[1]) : "줄 없앰");
const moved = (x) => (x.col === "birth" ? BIRTH + " " + x.from.replace(/-/g, ".") + " → " + x.to.slice(0, 4) + EST : x.level + " " + span(x.from) + " → " + span(x.to));

export function studentParts({ STU, option, picks, call, face, mine, goOf, branch }) {
  /* 붙여 넣을 때만 보는 값: names 머리글로 볼 다른 이름 · past 오늘 뒤 날짜는 틀린 값. also · alsoC = 추정 생년월일 표시 칸 */
  const cols = {
    [NAME]: { names: ["이름", "학생 이름", "학생명", "성명", "원생명"] },
    [BIRTH]: { names: ["생일", "출생일", "생년월"], past: true, also: "생년추정", alsoC: "birth_estimated" },
    "문의일": { names: ["문의일", "문의 날짜", "문의일자", "상담 신청일"] },
    [TEL]: { names: ["학생 전화", "학생 핸드폰", "학생 휴대폰", "휴대폰", "핸드폰"] },
    [SCHOOL]: { names: ["학교명", "재학 학교"] },
    [GRADE]: { opts: () => gradeOpts(picks[GRADES] || []), to: gradeFrom, id: null },
    "주소": { names: ["집 주소", "거주지"] },
    "문의경로": { names: ["유입 경로", "방문 경로", "알게 된 경로"] },
    "메모": { names: ["학부모 요청사항"] },
  };
  const contacts = (row) => contactsOf((k) => STU.cell(row, k)), relation = option("보호자관계", "guardian_relation");
  cols[FIRST] = { opts: relation.opts, edit: null, req: true, mark(row, v) {
    const L = contacts(row), x = L.find((y) => y.v === v); if (!L.length) return { why: "보호자를 먼저 추가해 주세요" }; if (!v) return { why: "우선연락처는 비울 수 없습니다 · 다른 보호자를 골라 주세요" };
    return !x ? { why: "이 학생의 보호자에 없는 값입니다" } : { cell: x.on ? null : x.cell };
  } };
  const schools = () => (picks[SCHOOLS] || []).map((x) => ({ id: x.row, name: cellText(x.cells["이름"]), kind: cellText(x.cells["학교구분"]), on: cellText(x.cells["사용"]) !== "false", face: face(SCHOOLS, x) }));
  /* 추정 생년월일(서버 칸 생년추정 = "true"): 연도만 보인다(서버는 그 해 1월 1일로 둠). 고쳐서 보내는 중이면 추정이 아니다 */
  const est = (row, col) => (col === BIRTH && !STU.busy(row, col) && cellText(STU.cell(row, cols[BIRTH].also)) === "true" ? STU.val(row, col).slice(0, 4) : "");
  const have = () => STU.rows().flatMap((row) => sameKeys(STU.val(row, NAME), [STU.val(row, TEL), STU.val(row, "보호자번호들")], est(row, BIRTH) ? "" : STU.val(row, BIRTH)));
  /* 맞추기 ⟳(page.js 의 일): by 칸을 기준으로 나머지와 학적을 맞춤. 적어 둔 값이 바뀌면 서버가 묻고(need_over), 답을 over 로 붙여 다시 보냄. 약속 = 서버 저장소 docs/화면-창구-연결.md 판 132 */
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
  const SCH = schoolSub({ call, STU, schools, goOf }), [KIN, SIB] = familySubs({ call, STU, ask, mine, rel: relation });
  return {
    cols, est, meta: { [SCHOOLS]: "학교구분" }, picks: [SCHOOLS, GRADES],
    base: () => ({ branch_id: branch() }),
    narrow: (row, col) => (col === FIRST ? { opts: () => contacts(row).map((x) => ({ v: x.v, t: x.t, meta: x.meta, c: (relation.opts().find((o) => o.v === x.v) || {}).c })) } : null),
    save: (list, back) => { const F = list.filter((x) => x.col === FIRST), p = STU.save(list, back); if (F.length) { const G = new Set(F.map((x) => STU.val(x.row, "보호자")).filter(Boolean)); p.then(() => { const kin = STU.rows().filter((r) => G.has(STU.val(r, "보호자")) && !F.some((x) => x.row === r)); if (kin.length) STU.sync(kin); }); }   /* 형제는 보호자를 같이 씀 → 같이 바뀐 줄을 다시 읽음 */ list.forEach((x) => { if (x.col === SCHOOL) SCH.school(x.row, x.v); }); return p; },   /* 학교를 고르면 열린 학적도 먼저 바뀜 */
    make: { keys: (v) => sameKeys(v[NAME], [v[TEL]], String(v[BIRTH] || "").includes(EST) ? "" : v[BIRTH]), have, find: (vs) => findStudents(call, vs.map((v) => ({ name: v[NAME], phones: [v[TEL]].filter(Boolean) }))) },
    jobs: [Object.assign({ label: "생년월일로 맞추기" }, fit("birth", BIRTH))],
    subs: { "학적": SCH.D, "보호자": KIN, "형제자매": SIB },
    acts: { birth: (col) => Object.assign({ tip: "생년월일 기준으로 학년 · 학적 맞추기" }, fit("birth", col)), grade: (col) => Object.assign({ tip: "학년 기준으로 생년월일 · 학적 맞추기" }, fit("grade", col)) },
  };
}
