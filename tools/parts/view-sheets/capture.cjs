// node tools/parts/view-sheets/capture.cjs [캘린더|피드|대시|전부] [--shots <폴더>] — 보기 장(C-P62 캘린더 · C-P63 피드 · C-P64 대시 카드형)의 조각을 앱에서 뜸 (2-2-26)
// 조각 = 앱 화면(docs/app/*.html, 1440×900)에서 렌더된 DOM을 계산된 CSS 그대로 뜬 것(tools/parts/p37-snap.js 의 SNAP) — 장에 손으로 그리지 않음. 같은 장면을 다시 떠서 frag/ 를 덮어씀.
// 어떻게: ① 입구 docs/index.html?demo=1 을 한 번 열어 예시 학원 데이터를 채움(같은 브라우저 저장소) ② 화면을 열어 보기를 바꾸고 · 일정 하나를 눌러 보조창을 열고 · 검색으로 비움 ③ 글(메뉴 · 열 · 사람 이름)을 일반 예시 값('항목 A' 같은)으로 바꾼 뒤 뜸 — 모양은 앱 부품 그대로, 글만 바뀜
// 조각 둘씩: <이름>.t.html = 타이틀 줄(1159×134) · <이름>.b.html = 본문 + 보조창(1159×710). 브라우저 = playwright 의 chromium(HADA_BROWSER 로 경로를 줄 수 있음). 저장 서버 없이 SNAP 의 저장 요청을 가로채 파일로 씀.
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const HERE = __dirname, FRAG = path.join(HERE, "frag"), ROOT = path.join(HERE, "..", "..", "..");
const APP = "file://" + ROOT + "/docs/";
const SNAPJS = fs.readFileSync(path.join(HERE, "..", "p37-snap.js"), "utf8");
const args = process.argv.slice(2), which = args.find((a) => !a.startsWith("--")) || "전부", si = args.indexOf("--shots"), SHOTS = si >= 0 ? args[si + 1] : null;
fs.mkdirSync(FRAG, { recursive: true }); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// ── 글을 일반 예시 값으로: 앱 글자 중 메뉴 · 열 · 사람 이름은 '항목 A'… 로, 날짜 · 시각 · 숫자 · 요일 · 공용 단추 글은 그대로 ──
function generic(prefix) {
  const KEEP = [/^[\d\s:.\-–~/%+·›‹←→↓▾▸▼]*$/, /^(일|월|화|수|목|금|토)$/, /^(\d{4}년 )?\d{1,2}월( \d{1,2}일)?( 기준)?$/, /^\d{1,2}\.\d{1,2}(까지|부터)?$/, /^\d{4}[.-]\d\d[.-]\d\d/, /^\+\d+개 더보기$/, /^(건|회|명|원|개|만원|%)$/,
    /^(이번 달|이번 주|오늘|내일|분류|세부|전체|주간|월간|연간|일간|목록|표|일정|편집|취소|게시|닫기|저장|초기화|필터|정렬|숨기기|레이아웃|시간|없음|합계|모두 보기 ›|상태|마감|마감 오늘|마감 내일|시작|끝)$/];
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", memo = new Map(), one = new Map(); let n = 0;
  const lab = (t) => { if (!memo.has(t)) { const i = n++; memo.set(t, prefix + " " + (i < 26 ? letters[i] : letters[Math.floor(i / 26) - 1] + letters[i % 26])); } return memo.get(t); };
  const ko = "가나다라마바사아자차카타파하", oneLab = (t) => { if (!one.has(t)) one.set(t, ko[one.size % ko.length]); return one.get(t); };
  return function (root, o) {
    o = o || {};
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let x; while ((x = w.nextNode())) list.push(x);
    for (const nd of list) {
      const raw = nd.nodeValue, t = raw.trim(); if (!t) continue;
      const el = nd.parentElement, fs0 = parseFloat(getComputedStyle(el).fontSize);
      let out = null;
      if (o.title && fs0 >= 24) out = "보기 제목";
      else if (/^\+ .*추가$/.test(t)) out = "+ 항목 추가";
      else if (/없습니다/.test(t)) out = t.replace(/^(아직 )?.*?(이|가) 없습니다/, "$1항목이 없습니다").replace(/위 칸에 첫 [^ ]+를? 남겨 보세요/, "위 칸에 첫 글을 남겨 보세요");
      else if (/^(.+?) (\d+)$/.test(t) && o.tab && !/^\d/.test(t)) out = "탭 " + (lab(t.replace(/ \d+$/, "")).slice(-1)) + " " + t.match(/(\d+)$/)[1];
      else if (KEEP.some((r) => r.test(t))) continue;
      else if (t.length === 1 && /[가-힣]/.test(t)) out = oneLab(t);
      else out = lab(t);
      nd.nodeValue = raw.replace(t, out);
    }
    for (const e of root.querySelectorAll("input,textarea")) { const v = (e.value || "").trim(); if (v && v !== "zzzz" && !KEEP.some((r) => r.test(v))) e.value = lab(v); }
    // 읽어 주는 글(aria-label · title · placeholder · alt)에 이름이 새지 않게: 날짜 · 공용 단추 글만 남기고 지움
    const AOK = /^(\d+월 \d+일|이전|다음|보조창|확대|검색|인쇄|보기 설정|보기 추가|달 골라|캘린더 모양|차트 모양|분류|상태 고르기|눌러서|화면 머리|카드 이동)/;
    for (const e of root.querySelectorAll("[aria-label],[title],[placeholder],[alt]")) for (const a of ["aria-label", "title", "placeholder", "alt"]) { const v = e.getAttribute(a); if (v && !AOK.test(v)) e.removeAttribute(a); }
  };
}

(async () => {
  const exe = process.env.HADA_BROWSER || undefined;
  const br = await chromium.launch(exe ? { executablePath: exe } : {});
  const mk = async (seed) => { const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(); p.on("pageerror", (e) => console.log("  페이지 오류", e.message.slice(0, 120)));
    await p.route("http://127.0.0.1:5195/save*", (r) => { const u = new URL(r.request().url()); fs.writeFileSync(path.join(FRAG, u.searchParams.get("n") + ".html"), r.request().postData() || ""); r.fulfill({ status: 200, body: "ok", headers: { "access-control-allow-origin": "*" } }); });
    if (seed) { await p.goto(APP + "index.html?demo=1"); await p.waitForTimeout(2500); } return p; };
  const open = async (p, id) => { await p.goto(APP + "app/" + id + ".html"); await p.waitForTimeout(1500); await p.addScriptTag({ content: SNAPJS }); await p.addScriptTag({ content: "window.__gen=(" + generic.toString() + ")" }); };
  // 타이틀 줄 + 본문(보조창 포함)을 뜸. 뜨기 전에 글을 일반 예시 값으로
  const snap = async (p, name, prefix) => {
    await p.mouse.move(2, 2); await p.waitForTimeout(300);
    await p.evaluate((prefix) => { const g = window.__gen(prefix), main = document.querySelector("main"), body = main.parentElement, title = body.previousElementSibling; g(title, { title: true, tab: true }); g(body); window.__body = body; window.__title = title; }, prefix);
    const a = await p.evaluate(() => SNAP(window.__title, "__NAME__.t")), b = await p.evaluate(() => SNAP(window.__body, "__NAME__.b"));
    for (const k of ["t", "b"]) { const f = path.join(FRAG, "__NAME__." + k + ".html"); fs.renameSync(f, path.join(FRAG, name + "." + k + ".html")); }
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + ".png") });
    console.log("  뜸", name, a.split(" ")[1], b.split(" ")[1]);
  };
  const click = async (p, t, o) => { await p.getByText(t, o || { exact: true }).first().click(); await p.waitForTimeout(600); };
  const OK = (n) => which === "전부" || which === n;

  if (OK("캘린더")) {
    const p = await mk(true);
    await open(p, "schcalstd");
    await click(p, "월간", { exact: true }).catch(() => {}); await snap(p, "cal-month", "일정");
    await open(p, "schcalstd"); await p.getByRole("button", { name: "주간" }).click(); await p.waitForTimeout(600); await snap(p, "cal-week", "일정");
    await p.mouse.click(700, 520); await p.keyboard.press("1"); await p.waitForTimeout(600); await snap(p, "cal-day", "일정");
    await open(p, "schcalstd"); await p.getByRole("button", { name: "연간" }).click(); await p.waitForTimeout(600); await snap(p, "cal-year", "일정");
    // 보조창 열림: 달 보기에서 일정 하나를 누름
    await open(p, "schcalstd"); await p.getByRole("button", { name: "월간" }).click(); await p.waitForTimeout(600);
    const chip = await p.evaluate(() => { const m = document.querySelector("main"); const c = [...m.querySelectorAll("[aria-label],div,span")].filter((e) => e.children.length === 0 && /[가-힣]{3,}/.test(e.textContent) && e.getBoundingClientRect().height > 12 && e.getBoundingClientRect().height < 30 && e.getBoundingClientRect().y > 330 && e.getBoundingClientRect().width > 60)[0]; if (!c) return null; const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    if (chip) { await p.mouse.click(chip[0], chip[1]); await p.waitForTimeout(800); } else console.log("  일정 칩을 못 찾음");
    await snap(p, "cal-month-aside", "일정");
    // 빈 상태: 검색에 없는 글
    await open(p, "schcalstd"); await p.getByRole("button", { name: "월간" }).click(); await p.waitForTimeout(500);
    await p.mouse.click(1219, 165); await p.waitForTimeout(400); await p.keyboard.type("zzzz"); await p.waitForTimeout(800);
    await snap(p, "cal-month-empty", "일정");
    // 트레이: 주간 + 배정 대기 줄(보강 화면의 '전체' 탭)
    await open(p, "makeupstd"); await p.getByText(/^전체 \d+/).first().click(); await p.waitForTimeout(900); await snap(p, "cal-tray", "일정");
    await p.context().close();
  }
  if (OK("피드")) {
    let p = await mk(true);
    await open(p, "noticestd"); await snap(p, "feed-list", "글");
    // 보조창 열림: 글 하나를 누름
    await open(p, "noticestd");
    await p.getByText("내일 오후 3시에 소방").click(); await p.waitForTimeout(900);
    await snap(p, "feed-aside", "글");
    await p.context().close();
    p = await mk(false); await open(p, "noticestd"); await snap(p, "feed-empty", "글"); await p.context().close();
  }
  if (OK("대시")) {
    // 대시 카드형 = 현황 탭(지표 줄 + 차트 카드 + 목록 카드, 명세 dash). 목록 카드 줄을 누르면 보조창이 열림(위젯 명세 open — 기본)
    let p = await mk(true);
    await open(p, "makeupstd"); await snap(p, "dash-cards", "항목");
    await open(p, "makeupstd"); await p.getByText("김서연", { exact: true }).first().click(); await p.waitForTimeout(900); await snap(p, "dash-aside", "항목");
    await p.context().close();
    p = await mk(false); await open(p, "makeupstd"); await snap(p, "dash-empty", "항목"); await p.context().close();
  }
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
