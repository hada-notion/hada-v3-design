// 학부모 보고서 브라우저 시험 — node v4/report/report.browser.mjs. 시험판(demo.html)을 폰(390) · 넓은 화면(1280)에서 열어 화면 여섯과 못 여는 때를 확인
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright"), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), TYPE = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".css": "text/css" };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split("?")[0])), (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": TYPE[path.extname(q.url.split("?")[0])] || "text/plain" }); r.end(b || ""); })).listen(0); await new Promise((r) => srv.on("listening", r));
const browser = await chromium.launch(), at = "http://127.0.0.1:" + srv.address().port + "/v4/report/"; let bad = 0, n = 0;
const ok = (name, v) => { n++; if (!v) { bad++; console.log("✗ " + name); } };
for (const width of [390, 1280]) {
  const p = await browser.newPage({ viewport: { width, height: 844 } }), errs = []; p.setDefaultTimeout(5000); p.on("pageerror", (e) => errs.push(e.message)); p.on("dialog", (d) => { errs.push("글이 실행됨"); d.dismiss(); });
  const has = (t) => p.getByText(t, { exact: false }).first().waitFor().then(() => true, () => false), tap = (q) => p.locator(q).first().click(), fits = async (s) => ok(width + " " + s + ": 옆으로 넘치지 않음", await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await p.goto(at + "demo.html"); ok(width + " 대문", await has("학습 리포트")); ok(width + " 대문에 가정통신문", await has("12월 가정통신문")); ok(width + " 대문에는 아래 탭이 없음", !(await p.locator(".rp-nav").count())); await fits("대문");
  await tap('[data-a="class"]'); ok(width + " 클래스로 들어가면 보고서", await has("선생님이 보낸 학습 기록")); await tap('[data-a="cycle"][data-v="주간"]'); ok(width + " 주간", await has("이번 주 기록")); await fits("주간");
  await tap('[data-a="cycle"][data-v="일일"]'); ok(width + " 일간: 오늘 수업 내용(lesson_note)", await has("닮음비로 길이를 구하는")); ok(width + " 출결 · 한마디 이름은 칩이 아니라 글자", !(await p.locator(".rp-n .rp-tg, .rp-w .rp-tg").count())); await p.screenshot({ path: (process.env.SHOTS || "/tmp") + "/day-" + width + ".png" }); ok(width + " 일간: 루틴", await has("오답 노트 정리")); await fits("일간");
  await tap('[data-a="open"][aria-label="이전"]'); ok(width + " 앞 보고서의 테스트", await has("2-4 단원 확인 테스트"));
  await tap('[data-a="cycle"][data-v="월간"]'); ok(width + " 월간", await has("이달 테스트")); await tap('.sg [data-k="선"]'); await p.waitForSelector(".rc-c.dot"); await tap('.rc-l [data-v="범례:반 평균"]'); ok(width + " 범례로 숨김", (await p.locator('.rc-l [data-v="범례:반 평균"]').getAttribute("aria-pressed")) === "false"); await fits("월간");
  await tap('[data-a="nav"][data-v="cal"]'); await tap('.rp-c[data-k="날"]'); ok(width + " 캘린더에서 그날 보고서", await has("일간 보고서 보기")); await fits("캘린더");
  await tap('[data-a="nav"][data-v="book"]'); await tap('[data-a="book"]'); ok(width + " 교재 기록", await has("배우는 중")); await fits("교재 기록"); await p.goBack(); ok(width + " 뒤로 = 교재 목록", await has("어디까지 했는지"));
  await tap('[data-a="nav"][data-v="plan"]'); ok(width + " 학습계획: 그 클래스 것만", (await has("기말 총정리")) && !(await p.getByText("관계대명사").count())); await fits("학습계획"); await p.screenshot({ path: (process.env.SHOTS || "/tmp") + "/plan-" + width + ".png" }); ok(width + " 다른 달은 최근 순", (await p.locator('[data-v^="계획:"] b').allInnerTexts()).join() === "2026년 11월,2026년 10월"); await tap('[data-v^="계획:"]'); ok(width + " 누르면 펼침", await has("단원 마무리")); await p.screenshot({ path: (process.env.SHOTS || "/tmp") + "/plan2-" + width + ".png", fullPage: true });
  await tap('[data-a="home"]'); await tap('[data-a="letter"]'); ok(width + " 가정통신문", (await has("일정")) && !(await p.getByText("학습계획").count())); await fits("가정통신문");
  await p.goto(at + "demo.html?t=gone"); ok(width + " 꺼진 링크", await has("링크가 꺼졌습니다")); await p.goto(at + "demo.html?t=busy"); ok(width + " 요청이 많아도 대문은 열림", await has("12월 가정통신문")); await p.goto(at + "demo.html?t=old"); await tap('[data-a="class"]'); ok(width + " 새 키가 없는 옛 보고서", await has("선생님 한마디")); await p.goto(at + "demo.html?t=new"); ok(width + " 보고서가 아직 없는 학생: 이름 · 클래스", (await has("예시하나 학생의")) && (await has("아직 받은 보고서가 없어요")));  await tap('[data-a="class"]'); ok(width + " 보고서가 없으면 학습계획부터", await has("삼각형의 무게중심")); await tap('[data-a="nav"][data-v="report"]'); ok(width + " 빈 보고서", await has("알림톡으로 알려")); for (const v of ["cal", "book"]) { await tap('[data-a="nav"][data-v="' + v + '"]'); ok(width + " 빈 " + v, await has("아직 받은 진도가 없어요") || await has("받은 일간 보고서가 없어요")); } await p.goto(at + "demo.html?t=soon"); ok(width + " 수강 시작 전", await has("지금 다니는 클래스가 없어요"));
  await p.goto(at + "demo.html?t=edge"); await tap('[data-a="class"]'); ok(width + " 숨긴 평가는 없음", (await has("과제 검사")) && !(await p.getByText("테스트 결과").count())); await p.goto(at + "demo.html?t=edge&open=letter-2026-12"); ok(width + " 위험한 글은 글자로", (await has("좋은 링크")) && !(await p.locator('.rp-m img, .rd a[href^="javascript"]').count()));
  /* 서버 길 — 보내는 꼴과 수강료로 넘기기 */
  const sent = []; await p.route("**/functions/v1/academy-guardian", (r) => { sent.push(r.request().postDataJSON()); r.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ ok: false, why: "링크가 꺼졌습니다 — 학원에 문의" }) }); });
  await p.goto(at + "index.html?t=example&open=report-a1"); ok(width + " 서버가 준 글", await has("학원에 문의")); ok(width + " 요청 꼴", JSON.stringify(sent[0]) === JSON.stringify({ t: "example", op: "reportView", report: "a1" }));
  await p.goto(at + "index.html?t=example&open=fee-2026-12").catch(() => 0); await p.waitForURL(/\/report\/\?t=example&open=fee-2026-12$/).then(() => ok("", true), () => ok(width + " 수강료는 먼저 있던 화면으로", false));
  ok(width + " 오류 없음 " + errs.join(" / "), !errs.length); await p.close();
}
console.log(bad ? "✗ 실패 " + bad + " / " + n : "✓ 통과 " + n); await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
