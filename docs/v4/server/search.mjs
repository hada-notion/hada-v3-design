// 전체 검색의 답 → 상단바 검색창이 그릴 묶음. 어느 관 · 어느 메뉴로 갈지도 여기서 정한다(그리기는 frame/find.js).
//   found(답, { menuOf(표) → 그 자료가 사는 메뉴 { key, icon, name, pages } 또는 없음(못 여는 자료는 빼고 보임), hall(관 id) → 지금 관이 아니면 그 이름 }) → [{ kind, label, total, rows [{ t 이름, s 작은 글, r 오른쪽 글, icon, face 직원 이름, to 갈 자리(app.js jump) }] }]
//     사람(학생 · 직원)이 셋 이하로 찾아지면 그 사람 아래에 딸린 것을 경로로 이어 보임(대표 261225): 이름 › 클래스 › 교재 · 이름 › 클래스 › 2026.12 수강료. 딸린 것은 서버가 줌(pages.enrolls · 직원은 pages.classes), menu(열쇠) → 볼 수 있는 메뉴 또는 없음
//   menusFor(글, 큰 메뉴들) → 이름에 그 글이 든 메뉴 묶음(글이 비면 모두) · hallsOf(표, id) → 전체 관에서 그 자료의 관을 물을 창구 말 { op, 칸 } 또는 없음
//   marks(글, 찾는 글) → [[조각, 맞았나]] — 빈칸 · 대소문자는 서버처럼 무시
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 99
import { dayOf } from "../core/span.mjs?v=1d6f6522";

const bare = (s) => String(s || "").replace(/\s+/g, "").toLowerCase(), names = (L) => (L || []).map((x) => x.name).filter(Boolean).join(", "), day = (at) => dayOf(at).split("-").join(".");
const FEW = 3;   /* 딸린 것까지 펼칠 사람 수 — 성만 쳐서 여럿이 나올 때는 사람만 */
const WHY = { guardian: "보호자 이름", phone: "연락처 끝자리" };   /* 보이는 글에 없는 것으로 맞았을 때만 적음 */
const LINE = {
  students: (x) => ({ t: x.name, s: [[x.school, x.grade].filter(Boolean).join(" ") /* 학생 옆 = 학교 학년 */].concat((x.matched || []).includes("name") ? [] : (x.matched || []).map((k) => WHY[k])).filter(Boolean).join(" · "), r: names(x.pages.classes) }),
  classes: (x, o) => ({ t: x.name, s: names(x.pages.teachers), r: o.hall(x.branch), branch: x.branch }),
  staff: (x) => ({ t: x.name, face: x.name, r: [...new Set((x.pages.classes || []).map((c) => c.name))].join(", ") }),
  schools: (x) => ({ t: x.name, s: x.level }),
  records: (x) => ({ t: x.text, s: [x.kind, names(x.pages.students)].filter(Boolean).join(" · "), r: day(x.at) }),
};
/* 기록 = 그 학생 페이지의 그 탭에서 그 줄을 폄. 학생이 없으면 갈 곳이 없음 */
function recordTo(x, o) {
  const m = o.menuOf("students"), s = x.pages.students[0], tab = m && (m.pages || []).find((p) => p.key === "page:" + x.kind); if (!m || !s) return null;
  return Object.assign({ key: m.key, row: "srv:" + s.id, tab: tab ? tab.key : "", table: "students", id: s.id }, tab ? { open: "srv:" + x.id, day: dayOf(x.at) } : {});
}
const PATH = " › ", ENROLL = "클래스/수강학생", BOOKS = "라이브러리/진도", FEES = "재무/수강료";
function below(kind, x, o) {
  const line = (L, m, to, branch) => ({ t: [x.name].concat(L).join(PATH), s: "", r: o.hall(branch), icon: m.icon, to: Object.assign(to, { branch }) });
  if (kind === "staff") { const m = o.menuOf("classes"); return m ? (x.pages.classes || []).filter((c, i, A) => c.name && A.findIndex((y) => y.id === c.id) === i).map((c) => line([c.name], m, { key: m.key, row: "srv:" + c.id, tab: "", table: "classes", id: c.id }, c.branch)) : []; }
  const m = kind === "students" && o.menu(ENROLL), b = o.menu(BOOKS), f = o.menu(FEES), on = (menu, name) => menu && (m.pages || []).some((p) => p.key === "page:" + name); if (!m) return [];
  return (x.pages.enrolls || []).filter((e) => e.name).flatMap((e) => { const to = (tab, open, day) => Object.assign({ key: m.key, row: "srv:" + e.id, tab, table: "enrollments", id: e.id }, open ? { open: "srv:" + open } : {}, day ? { day } : {});
    return [line([e.name], m, to(""), e.branch)].concat(on(b, "진도") ? e.books.filter((k) => k.name).map((k) => line([e.name, k.name], b, to("page:진도", k.id), e.branch)) : [], on(f, "수강료") ? e.months.map((n) => line([e.name, n.split("-").join(".") + " 수강료"], f, to("page:수강료", e.id + "|" + n, n + "-01"), e.branch)) : []); });
}
export function found(r, o) {
  return r.groups.map((g) => { const m = o.menuOf(g.kind);
    const rows = g.rows.flatMap((x) => { const { branch, ...line } = LINE[g.kind](x, o), to = g.kind === "records" ? recordTo(x, o) : m && { key: m.key, row: "srv:" + x.id, tab: "", table: g.kind, id: x.id }; if (!to || !line.t) return []; const more = g.total <= FEW ? below(g.kind, x, o) : []; if (more.length) line.r = "";   /* 아래에 이어 나오니 오른쪽에 되풀이하지 않음 */
      return [Object.assign(line, { icon: g.kind === "records" ? "chat" : m.icon, to: branch ? Object.assign(to, { branch }) : to })].concat(more); });
    return { kind: g.kind, label: g.label, total: g.total, rows }; }).filter((g) => g.rows.length);
}
export function menusFor(q, groups) {
  const rows = groups.flatMap((g) => g.menus.filter((m) => bare(m.name).includes(bare(q))).map((m) => ({ t: m.name, s: g.name, icon: m.icon, to: { key: m.key, row: null, tab: "" } })));
  return rows.length ? [{ label: "메뉴", total: rows.length, rows }] : [];
}
const HALLS = { students: ["학생목록", "학생id", "관연결"], staff: ["직원목록", "직원id", "소속관"] };
export const hallsOf = (table, id) => { const h = HALLS[table]; return h ? { op: { op: "slice", name: h[0], eq: { [h[1]]: id } }, col: h[2] } : null; };
export function marks(text, q) {
  const s = String(text), n = bare(q), at = [...s].map((c, i) => [c.toLowerCase(), i]).filter((x) => x[0].trim()), i = n ? at.map((x) => x[0]).join("").indexOf(n) : -1; if (i < 0) return [[s, false]];
  const a = at[i][1], b = at[i + n.length - 1][1] + 1; return [[s.slice(0, a), false], [s.slice(a, b), true], [s.slice(b), false]].filter((x) => x[0]);
}
