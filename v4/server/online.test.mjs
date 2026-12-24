import test from "node:test";
import assert from "node:assert/strict";
import { online } from "./online.mjs";
function fake() { const R = {}, sent = [], gone = []; return { R, sent, gone, room: (t, see) => { R[t] = see; return { say: (v) => sent.push([t, v]), stop: () => gone.push(t) }; } }; }
const T = (b) => "presence:" + b + ":students";
test("관을 옮기면 앞 관에서 나가고 새 관에 들어감 · 늦게 온 앞 관의 답은 버림", () => {
  const F = fake(), O = online(F.room, () => {}); O.enter(["b1"], { name: "가", role: "원장" }); const old = F.R[T("b1")]; O.enter(["b2"], { name: "가" }); assert.deepEqual(F.gone, [T("b1")]); old({ x: [{ name: "나" }] }, "me"); assert.deepEqual(O.list(), []); O.enter([]); assert.deepEqual(F.gone, [T("b1"), T("b2")]);
});
test("보는 메뉴는 바뀔 때만 알림 · 이름 · 직책과 같이", () => {
  const F = fake(), O = online(F.room, () => {}); O.enter(["b1"], { name: "가", role: "원장" }); O.look({ menu: "학생/학생 목록", where: "학생 목록" }); O.look({ menu: "학생/학생 목록", where: "학생 목록" }); assert.equal(F.sent.length, 2);
  const { at, ...v } = F.sent[1][1]; assert.deepEqual(v, { name: "가", role: "원장", menu: "학생/학생 목록", where: "학생 목록" });
});
test("나 먼저 · 이름순 · 한 사람이 여러 창 · 여러 관이면 나중 것 하나 · 이름 없는 것은 뺌", () => {
  const F = fake(), O = online(F.room, () => {}); O.enter(["b1", "b2"], { name: "하" });
  F.R[T("b1")]({ me: [{ name: "하", at: 1 }], k2: [{ name: "나", where: "출결", at: 1 }, { name: "나", where: "과제", at: 5 }], k3: [{ at: 9 }] }, "me"); F.R[T("b2")]({ k2: [{ name: "나", where: "상담", at: 3 }], k4: [{ name: "가", at: 1 }] }, "me");
  assert.deepEqual(O.list().map((p) => [p.name, p.where, p.me]), [["하", "", true], ["가", "", false], ["나", "과제", false]]);
});
