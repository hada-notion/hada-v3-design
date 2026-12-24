import test from "node:test";
import assert from "node:assert/strict";
import { found, hallsOf, marks, menusFor } from "./search.mjs";
const MENU = { students: { key: "학생/학생 목록", icon: "user", pages: [{ key: "page:정보" }, { key: "page:상담" }] }, classes: { key: "클래스/클래스 목록", icon: "layers", pages: [{ key: "page:정보" }] } };
const o = { menuOf: (t) => MENU[t], hall: (id) => (id === "b2" ? "예시 2관" : ""), menu: () => null }, one = (kind, x) => found({ groups: [{ kind, label: "묶음", total: 1, rows: [x] }] }, o);
test("학생 = 학교 · 클래스 · 이름이 아닌 것으로 맞았으면 무엇으로 맞았는지", () => {
  const x = { id: "s1", name: "예시 하나", school: "하다중학교", matched: ["guardian", "phone"], pages: { classes: [{ name: "예시 A" }, { name: "예시 B" }] } };
  assert.deepEqual(one("students", x)[0].rows[0], { t: "예시 하나", s: "하다중학교 · 보호자 이름 · 연락처 끝자리", r: "예시 A, 예시 B", icon: "user", to: { key: "학생/학생 목록", row: "srv:s1", tab: "", table: "students", id: "s1" } });
  assert.equal(one("students", { ...x, matched: ["name"] })[0].rows[0].s, "하다중학교");
});
test("사람 아래에 클래스 · 교재 · 수강료가 경로로 · 넷부터는 사람만 · 못 보는 메뉴는 빠짐", () => {
  const x = { id: "s1", name: "예시 하나", school: "", matched: ["name"], pages: { classes: [{ name: "수학 A" }], enrolls: [{ id: "e1", name: "수학 A", branch: "b2", books: [{ id: "p1", name: "개념원리" }], months: ["2026-12"] }] } }, menu = (k) => ({ key: k, icon: k, pages: [{ key: "page:진도" }, { key: "page:수강료" }] });
  const of = (total, m = menu) => found({ groups: [{ kind: "students", label: "학생", total, rows: [x] }] }, { ...o, menu: m })[0].rows, L = of(1);
  assert.deepEqual(L.map((r) => r.t), ["예시 하나", "예시 하나 › 수학 A", "예시 하나 › 수학 A › 개념원리", "예시 하나 › 수학 A › 2026.12 수강료"]); assert.equal(L[0].r, ""); assert.equal(L[1].r, "예시 2관");
  assert.deepEqual(L[3].to, { key: "클래스/수강학생", row: "srv:e1", tab: "page:수강료", table: "enrollments", id: "e1", open: "srv:e1|2026-12", day: "2026-12-01", branch: "b2" }); assert.equal(L[2].to.open, "srv:p1");
  assert.equal(of(4).length, 1); assert.equal(of(4)[0].r, "수학 A"); assert.equal(of(1, (k) => (k === "재무/수강료" ? null : menu(k))).length, 3);
  const st = { id: "t1", name: "예시 강사", matched: ["name"], pages: { classes: [{ id: "c1", name: "수학 A", role: "강사" }, { id: "c1", name: "수학 A", role: "보조" }] } }; assert.deepEqual(found({ groups: [{ kind: "staff", label: "직원", total: 1, rows: [st] }] }, { ...o, menuOf: (t) => MENU[t] || { key: "직원/직원", icon: "u" } })[0].rows.map((r) => r.t), ["예시 강사", "예시 강사 › 수학 A"]);
});
test("클래스 = 그 관으로 감 · 다른 관이면 관 이름", () => {
  const r = one("classes", { id: "c1", name: "예시 A", branch: "b2", matched: ["name"], pages: { teachers: [{ name: "예시 강사" }] } })[0].rows[0]; assert.equal(r.r, "예시 2관"); assert.equal(r.to.branch, "b2"); assert.equal(r.s, "예시 강사");
});
test("기록 = 그 학생 페이지의 그 탭에서 그 줄 · 탭이 없으면 학생 페이지 · 학생이 없으면 안 보임", () => {
  const x = { id: "r1", kind: "상담", at: "2026-12-05 01:00:00+00", text: "진도", matched: ["body"], pages: { students: [{ id: "s1", name: "예시 하나" }] } };
  assert.deepEqual(one("records", x)[0].rows[0].to, { key: "학생/학생 목록", row: "srv:s1", tab: "page:상담", table: "students", id: "s1", open: "srv:r1", day: "2026-12-05" });
  assert.equal(one("records", { ...x, kind: "없는 것" })[0].rows[0].to.tab, ""); assert.deepEqual(one("records", { ...x, pages: { students: [] } }), []);
});
test("볼 수 없는 메뉴의 자료는 묶음째 빠짐", () => assert.deepEqual(one("schools", { id: "x", name: "하다중학교", level: "중학교", matched: ["name"], pages: {} }), []));
test("메뉴 = 이름의 일부 · 빈칸 무시 · 없으면 빈 목록", () => {
  const G = [{ name: "학생", menus: [{ key: "a", name: "학생 목록", icon: "i" }, { key: "b", name: "상담", icon: "i" }] }]; assert.deepEqual(menusFor("생목", G)[0].rows.map((x) => x.t), ["학생 목록"]); assert.equal(menusFor("", G)[0].rows.length, 2); assert.deepEqual(menusFor("없음", G), []);
});
test("맞은 글자 표시 = 빈칸 · 대소문자 무시", () => { assert.deepEqual(marks("예시 수학 A", "수학a"), [["예시 ", false], ["수학 A", true]]); assert.deepEqual(marks("예시", "없음"), [["예시", false]]); });
test("전체 관에서 관을 물을 수 있는 것은 학생 · 직원", () => { assert.deepEqual(hallsOf("students", "s1"), { op: { op: "slice", name: "학생목록", eq: { 학생id: "s1" } }, col: "관연결" }); assert.equal(hallsOf("schools", "x"), null); });
