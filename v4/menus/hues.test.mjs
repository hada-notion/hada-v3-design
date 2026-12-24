import { glyph } from "../icons/glyphs.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { hues, needsOf, ownerOf } from "./hues.mjs";

const M = { 학생: { view: "학생목록" }, 클래스: { view: "클래스목록" }, 수강: { view: "수강목록" }, 직원: { view: "직원목록" }, 교재: { view: "라이브러리목록" }, 수업일정: { view: "수업목록" } }, menu = (k) => M[k];
const own = (view, path, fields, title) => ownerOf({ view, path: (path || []).map(([menu, by]) => ({ menu, by })), fields: fields || [], title }, menu);
test("줄의 주인: 자기 · 경로 · 수강에 딸리면 클래스(줄에 id 가 있으면 바로) · 없으면 null", () => {
  assert.deepEqual(own("클래스목록"), { view: "클래스목록" }); assert.deepEqual(own("수강목록", [["학생", "학생id"], ["클래스", "클래스id"]]), { view: "클래스목록", by: "클래스id" });
  assert.deepEqual(own("학생기록", [["학생", "학생id"]]), { view: "학생목록", by: "학생id" }); assert.deepEqual(own("출석목록", [["수강", "수강id"]], [{ key: "반", link: "클래스", at: "반id" }]), { view: "클래스목록", by: "반id" });
  assert.deepEqual(own("과제체크", [["수강", "수강id"], [null, null]]), { view: "수강목록", by: "수강id" }); assert.deepEqual(own("학원테스트", [["클래스", "클래스id"], ["수업일정", "수업id"]]), { view: "클래스목록", by: "클래스id" });
  assert.deepEqual(own("칸목록", [], [{ key: "교재", link: "교재", at: "교재id" }], "교재"), { view: "라이브러리목록", by: "교재id" }); assert.equal(own("공지목록", [], [{ key: "학생", link: "학생", at: "학생id" }], "제목"), null);
});
test("색: 자기 색 먼저 · 수강 → 클래스 · 클래스는 영역 색을 따르지 않음 · 못 찾으면 빈 글", () => {
  const D = { 수강목록: [{ row: "e1", 클래스id: "c2" }], 클래스목록: [{ row: "c1", 영역id: "a1" }, { row: "c2", 색: "분홍", 영역id: "a1" }], 영역목록: [{ row: "a1", 색: "초록" }], 과목목록: [{ row: "s1", 영역색: "보라" }], 라이브러리목록: [{ row: "b1", 과목id: "s1" }], 학교목록: [{ row: "h1", 학교구분: "중학교" }], 학생목록: [{ row: "u1", 상태: "등록" }] };
  const H = hues({ all: (v) => D[v] || [], at: (x, k) => x[k] || "", option: (l, v) => (l === "school_level" && v === "중학교" ? "파랑" : ""), student: (at) => (at("상태") === "등록" ? "파랑" : "회색") });
  assert.deepEqual([["수강목록", "e1"], ["클래스목록", "c1"], ["클래스목록", "c2"], ["라이브러리목록", "b1"], ["학교목록", "h1"], ["학생목록", "u1"], ["클래스목록", "없음"], ["클래스목록", ""]].map((x) => H.by(...x)), ["분홍", "", "분홍", "보라", "파랑", "파랑", "", ""]);
  assert.equal(H.of("시즌목록", (k) => (k === "색" ? "주황" : "")), "주황"); assert.deepEqual(needsOf(["수강목록"]), ["수강목록", "클래스목록", "영역목록"]);
});
test("그림: 클래스의 아이콘 먼저 · 없으면 영역의 것 · 수강 · 시간표는 그 클래스의 것 · 클래스가 여럿이면 없음", () => {
  const D = { 수강목록: [{ row: "e1", 클래스id: "c1" }], 클래스목록: [{ row: "c1", 영역id: "a1" }, { row: "c2", 아이콘: "music", 영역id: "a1" }, { row: "c3" }, { row: "c4", 아이콘: "없는것" }], 영역목록: [{ row: "a1", 아이콘: "palette" }] };
  const H = hues({ all: (v) => D[v] || [], at: (x, k) => x[k] || "" }), slot = (ids) => H.art("시간표목록", (k) => (k === "클래스ids" ? ids : ""));
  assert.deepEqual([H.artBy("클래스목록", "c1"), H.artBy("클래스목록", "c2"), H.artBy("클래스목록", "c3"), H.artBy("클래스목록", "c4"), H.artBy("수강목록", "e1"), slot("c2"), slot("{c1,c2}"), slot("")], [glyph("palette"), glyph("music"), "", "", glyph("palette"), glyph("music"), "", ""]); assert.ok(glyph("palette").length > 20);
});
