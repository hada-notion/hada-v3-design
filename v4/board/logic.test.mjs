import test from "node:test";
import assert from "node:assert/strict";
import { ICON, bar, place, shape, slotsOf, thin, when } from "./logic.mjs";
const C = (key, input = "글", o = {}) => Object.assign({ key, label: key, input }, o), cols = [C("제목", "글", { lead: true }), C("학생", "고르기", { multi: true }), C("구분", "고르기"), C("일시", "날짜", { kind: "날짜시각" }), C("방식", "고르기"), C("상대"), C("취소", "체크"), C("본문", "긴글"), C("상태", "고르기")];
const H = { date: "일시", state: "상태", sub: ["학생", "일시"] };
test("처음 자리: 앞 칸 = 날짜, 정보 = 메뉴의 작은 글 먼저, 뒷 칸 1 = 상태", () => {
  assert.deepEqual(slotsOf("목록", cols, H), { fr: "일시", i1: "학생", i2: "구분", i3: "방식", b1: "상태", b2: "" });
  assert.equal(slotsOf("목록", cols, {}).fr, ICON); const w = slotsOf("목록", cols, Object.assign({ who: "상대" }, H)); assert.deepEqual([w.b1, w.b2], ["상태", "상대"]); assert.equal(slotsOf("목록", cols, { who: "상대" }).b1, "상대");   /* 상태가 없으면 담당이 뒷 칸 1 */
  assert.deepEqual(slotsOf("갤러리", cols, H), { tl: "", tr: "상태", bt: "일시", p1: "학생", p2: "구분", p3: "방식" });
});
test("같은 열은 한 자리에만 · 묶은 열 자리는 비움 · 없어진 열은 비움", () => {
  const n = place(slotsOf("목록", cols, H), "i3", "학생"); assert.equal(n.i1, ""); assert.equal(n.i3, "학생");
  assert.equal(slotsOf("목록", cols, H, n, ["학생"]).i3, "");
  assert.equal(slotsOf("목록", cols, H, { fr: "없는 열", i1: "본문", i2: ICON }).fr, ""); assert.equal(slotsOf("목록", cols, H, { i1: "본문", i2: ICON }).i2, "");
  assert.equal(slotsOf("목록", cols, H, { i1: "학생", i2: "학생" }).i2, "");
});
test("뒷 칸 모양", () => {
  const c = C("x", "고르기"); assert.equal(shape(c, ["예정", "완료", "취소"]), "단추"); assert.equal(shape(c, ["가", "나", "다", "라", "마"]), "값"); assert.equal(shape(c, ["아주 긴 옵션 이름", "아주 긴 옵션 둘"]), "값");
  assert.equal(shape(Object.assign({ ro: "x" }, c), ["예정", "완료"]), "값"); assert.equal(shape(C("n", "글", { kind: "숫자" }), []), "막대"); assert.equal(shape(C("k", "체크"), []), "체크");
});
test("막대 · 날짜 · 좁은 차례", () => {
  assert.deepEqual(bar("4", 5, 0), { w: 80, t: "4", r: "80%" }); assert.deepEqual(bar("4", null, 8), { w: 50, t: "4", r: "" }); assert.equal(bar("", 5, 0).t, "–");
  assert.deepEqual(when("2020.12.14 16:00"), { d: "2020.12.14(월)", t: "16:00", now: false, near: "2020.12.14(월)" }); assert.deepEqual(when("16:00"), { d: "16:00", t: "", near: "16:00" }); const n = new Date(), p = (x) => String(x).padStart(2, "0"); assert.equal(when(n.getFullYear() + "." + p(n.getMonth() + 1) + "." + p(n.getDate())).near, "오늘");
  assert.deepEqual([900, 590, 550, 450, 370, 330].map(thin), [0, 1, 2, 3, 4, 5]);
});
