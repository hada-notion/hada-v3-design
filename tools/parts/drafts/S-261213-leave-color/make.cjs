// 시안 캡처(2-1 휴가 색 하나로): 직원 화면의 '이번 주 근무'(근무표 칸) — 휴가 · 휴직 칸 색.
//   node tools/parts/drafts/S-261213-leave-color/make.cjs [저장소 루트] <앞|뒤>   (앞 = 고치기 전 빌드 · 뒤 = 고친 뒤 빌드로 각각 한 번)
// 폴더 = 저장소 루트(뒤) 또는 앞 상태 docs 사본이 든 폴더(앞). 원본은 안 건드림. 휴가 · 휴직은 시험용 값을 저장소(localStorage)에 넣어 칸이 보이게 함(예시 데이터만).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../.."), OUT = __dirname, dir = path.resolve(process.argv[2] || ROOT), tag = process.argv[3] || "뒤";
const EXE = require(path.join(ROOT, "tools/browser-path.cjs")).need();
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = require(path.join(cp.spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim(), "playwright")).chromium; }
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] }), p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const url = "file://" + dir + "/docs/app/staffstd.html?srv=0";
  await p.goto(url); await p.waitForTimeout(1500);
  await p.evaluate(() => {   // 시험용 값(예시): 직원 셋(재직 둘 · 휴직 하나) + 오늘 휴가 하나 + 근무 시각 — 화면 안에서만(저장 · 원본 안 건드림)
    const T = new Date(), f = (n) => String(n).padStart(2, "0"), ymd = (d) => d.getFullYear() + "." + f(d.getMonth() + 1) + "." + f(d.getDate());
    localStorage.setItem("hada-v3-staff", JSON.stringify({ v: 1, L: [{ id: 1, name: "김하나", status: "재직", role: "강사" }, { id: 2, name: "이두리", status: "재직", role: "강사" }, { id: 3, name: "박세나", status: "휴직", role: "강사" }] }));
    localStorage.setItem("hada-v3-shift", JSON.stringify({ L: ["월", "화", "수", "목", "금"].map((d) => ({ who: "김하나", day: d, s: "14:00", e: "20:00" })) }));
    comp.calLeaveL = () => [{ id: "x", who: "이두리", kind: "연차", s: ymd(T), e: ymd(new Date(T.getFullYear(), T.getMonth(), T.getDate() + 1)) }];
    const C0 = comp.calCfg ? comp.calCfg.bind(comp) : null; comp.calCfg = () => Object.assign({}, C0 ? C0() : {}, { roster: { status: ["재직", "휴직"] } });
    comp.setState({ _x: Date.now() });
  });
  await p.waitForTimeout(800);
  const info = await p.evaluate(() => { const E = typeof comp !== "undefined" ? comp : null; return { comp: !!E }; });
  console.log(tag, JSON.stringify(info));
  await p.screenshot({ path: path.join(OUT, "근무표-" + tag + ".png"), clip: { x: 309, y: 350, width: 823, height: 300 } }); console.log("저장 근무표-" + tag + ".png");
  await b.close();
})();
