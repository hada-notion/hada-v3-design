import { test } from "node:test"; import assert from "node:assert/strict"; import { photos } from "./photos.js";
const wait = (n) => new Promise((r) => setTimeout(r, n));
test("그림 주소: 130장을 세 번에 나눠 받음 · 같은 그림은 한 번 · 한 번에 온 것은 한 번에 알림 · 없는 그림은 빈 글", async () => {
  const sent = [], call = async (op) => { sent.push(op.items.length); assert.equal(op.op, "imageUrls"); return { ok: true, expiresIn: 300, images: Object.fromEntries(op.items.filter((x) => x.id !== "r0").map((x) => ["books/" + x.id + "/image", "u:" + x.id])) }; };
  const P = photos(call, { path: (row) => "p/" + row, src: (row) => ({ t: "books", id: row, c: "image" }) }), heard = []; P.watch((R) => heard.push(R.length));
  for (let i = 0; i < 130; i++) assert.equal(P.url("r" + i, "표지"), ""); P.url("r1", "표지"); await wait(80);
  assert.deepEqual(sent, [60, 60, 10]); assert.equal(heard.reduce((a, b) => a + b), 129); assert.ok(heard.length <= 3); assert.equal(P.url("r1", "표지"), "u:r1"); assert.equal(P.url("r0", "표지"), ""); await wait(40); assert.equal(sent.length, 3);
});
test("바깥 그림 주소(교재 표지)는 서버에 묻지 않고 그대로", async () => {
  const sent = [], link = "https://contents.kyobobook.co.kr/a/9791100000011.jpg", P = photos(async (op) => { sent.push(op); return { ok: false }; }, { path: (row) => (row === "a" ? link : undefined), src: (row) => ({ t: "books", id: row, c: "image" }) });
  assert.equal(P.url("a", "표지"), link); assert.equal(P.url("b", "표지"), ""); await wait(40); assert.equal(sent.length, 0);
});
