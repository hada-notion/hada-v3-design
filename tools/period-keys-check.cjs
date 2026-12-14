// 기간 새 키 시험(대표 261214): 명세 period 의 unit '일'·'학기' · units 목록(단위 칩, 기억) · done:'fold' + doneIf · overdue:true 를 엔진이 읽어 맞게 움직이는지.
//   node tools/period-keys-check.cjs            — 표준 화면(비용)의 엔진을 읽어 가짜 줄 · 가짜 시즌으로 단위 넘김 · 접힘 · 밀린 것 수 · 칩 · 기억 · 작은 머리를 검사(끝나면 0, 틀리면 1)
// 화면 파일은 project/CostStd.dc.html(rebuild 산출물)을 읽음 — 줄은 이 시험이 만든 예시(실제 이름 없음).
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), FILE = path.join(ROOT, "project", "CostStd.dc.html");
const src = fs.readFileSync(FILE, "utf8"), m = src.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
if (!m) { console.log("✗ 화면 스크립트를 못 찾음: " + FILE); process.exit(1); }
const store = {};
global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
global.window = { innerWidth: 1920, addEventListener() {}, removeEventListener() {}, hadaGo() {} };
global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; } };
class D { constructor(p) { this.props = p || {}; this.state = {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
const Comp = new Function("DCLogic", m[1] + ";return Component")(D);

let bad = 0; const ok = (c, t) => { console.log((c ? "✓ " : "✗ ") + t); if (!c) bad++; };
const eq = (a, b, t) => ok(JSON.stringify(a) === JSON.stringify(b), t + (JSON.stringify(a) === JSON.stringify(b) ? "" : "  (얻음 " + JSON.stringify(a) + " · 기대 " + JSON.stringify(b) + ")"));

const pad = (n) => String(n).padStart(2, "0"), ds = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const T0 = new Date(); T0.setHours(0, 0, 0, 0);
const off = (n) => { const d = new Date(T0); d.setDate(d.getDate() + n); return d; };
const mon = (n) => { const d = new Date(T0.getFullYear(), T0.getMonth() + n, 15); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-15"; };   // n달 뒤 15일
// 예시 줄: 날짜 · 상태(완료 = 끝남)
const ROWS = [
  { nid: "a1", name: "예시 A", status: "지출", 날: ds(T0), st: "진행" },            // 오늘 · 안 끝남
  { nid: "a2", name: "예시 B", status: "지출", 날: ds(T0), st: "완료" },            // 오늘 · 끝남
  { nid: "a3", name: "예시 C", status: "지출", 날: ds(T0), st: "완료" },            // 오늘 · 끝남
  { nid: "b1", name: "예시 D", status: "지출", 날: ds(off(-1)), st: "진행" },       // 어제 · 안 끝남 → 밀림(일 단위)
  { nid: "b2", name: "예시 E", status: "지출", 날: ds(off(-1)), st: "완료" },       // 어제 · 끝남 → 기간 밖 끝남은 안 보임
  { nid: "b3", name: "예시 F", status: "지출", 날: ds(off(-9)), st: "진행" },       // 열흘 전 · 안 끝남 → 밀림
  { nid: "c1", name: "예시 G", status: "지출", 날: ds(off(+3)), st: "진행" }         // 사흘 뒤(앞날) → 밀린 것 아님
];
const SEAS = [   // 시즌 예시 목록(겹침 있음: 이번 학기 · 겨울 특강)
  { id: "s1", name: "여름 특강", s: ds(off(-200)).replace(/-/g, "."), e: ds(off(-160)).replace(/-/g, ".") },
  { id: "s2", name: "이번 학기", s: ds(off(-150)).replace(/-/g, "."), e: ds(off(+60)).replace(/-/g, ".") },
  { id: "s3", name: "겨울 특강", s: ds(off(+7)).replace(/-/g, "."), e: ds(off(+90)).replace(/-/g, ".") }
];
const ROWS_S = [
  { nid: "x1", name: "예시 H", status: "지출", 날: ds(off(-180)), st: "진행" },     // 여름 특강 안
  { nid: "x2", name: "예시 I", status: "지출", 날: ds(off(-100)), st: "진행" },     // 이번 학기 안
  { nid: "x3", name: "예시 J", status: "지출", 날: ds(off(+30)), st: "진행" }       // 이번 학기 · 겨울 특강 둘 다
];

function make(period, rows) {
  const c = new Comp({});
  const base = c.SPEC();
  const spec = Object.assign({}, base, { period, rows: () => rows });
  c.SPEC = () => spec; c._spX = null;
  c.rows = () => rows; c.attrText = (r, col) => (r[col] == null ? "" : String(r[col])); c.brOk = () => true; c.isChart = () => false;
  c.tabOf = () => ({ k: "지출", status: "지출" }); c.TLabel = () => "지출"; c.TL = () => [["지출", 0]]; c.HK = () => ({ endNew() {} }); c.meName = () => "예시 사용자";
  c.scView = () => false; c.ccApply = (R) => R; c.flRows = (R) => R; c.cfgOf = () => ({ vw: { mode: 0 } });
  return c;
}
const names = (L) => L.map((r) => r.name);

// 1) 단위 '일' — 오늘 · 앞뒤 하루 · 글 꼴
{ const c = make({ col: "날", unit: "일", label: "날" }, ROWS);
  eq(c.pmU(), "day", "unit '일' → day");
  const w = "일월화수목금토"[T0.getDay()];
  eq(c.pmLabel(), (T0.getMonth() + 1) + "월 " + T0.getDate() + "일(" + w + ")", "일 머리 글 = 12월 14일(일) 꼴");
  eq(names(c.pmRows(ROWS, 0)), ["예시 A", "예시 B", "예시 C"], "일 — 오늘 줄만");
  c.pmGo(c.pmAdd(c.pmCur(), -1)); eq(names(c.pmRows(ROWS, 0)), ["예시 D", "예시 E"], "‹ 한 번 — 어제 줄");
  c.pmGo(c.pmAdd(c.pmCur(), 1)); c.pmGo(c.pmAdd(c.pmCur(), 1)); eq(names(c.pmRows(ROWS, 0)), [], "› 두 번 — 내일 줄 없음");
  const v = {}; c.pmVals(v); c.pmVals2(v); eq([v.pmBtnOn, v.pmBtnT], [true, "오늘"], "넘긴 뒤 [오늘] 단추"); v.pmToNow(); eq(c.pmCur(), ds(T0), "[오늘] → 오늘로"); }

// 2) 단위 '학기' — 시즌 목록으로 앞뒤 넘김 · [지금 시즌]
{ const c = make({ col: "날", unit: "학기", label: "시즌", seasons: () => SEAS }, ROWS_S);
  eq(c.pmU(), "season", "unit '학기' → season");
  eq(c.pmLabel(), "겨울 특강", "시즌 머리 글 — 오늘이 든 시즌(겹치면 더 늦게 시작한 것) 아니면 다음 시즌");
  const v0 = {}; c.pmVals(v0); c.pmVals2(v0); eq(v0.pmBtnOn, false, "지금 시즌에서는 [지금 시즌] 단추 없음");
  c.pmGo(c.pmAdd(c.pmCur(), -1)); eq(c.pmLabel(), "이번 학기", "‹ 한 번 — 이번 학기"); eq(names(c.pmRows(ROWS_S, 0)), ["예시 I", "예시 J"], "이번 학기 줄 = 날짜가 시즌 안인 줄");
  c.pmGo(c.pmAdd(c.pmCur(), -1)); eq(c.pmLabel(), "여름 특강", "‹ 두 번 — 여름 특강"); eq(names(c.pmRows(ROWS_S, 0)), ["예시 H"], "여름 특강 줄");
  c.pmGo(c.pmAdd(c.pmCur(), -1)); eq(c.pmLabel(), "여름 특강", "맨 앞에서 더 못 넘어감");
  const v = {}; c.pmVals(v); c.pmVals2(v); eq([v.pmBtnOn, v.pmBtnT, v.pmPrevT], [true, "지금 시즌", "이전 시즌"], "[지금 시즌] 단추 · 이전 시즌 도움말"); v.pmToNow(); eq(c.pmLabel(), "겨울 특강", "[지금 시즌] → 지금 시즌으로");
  eq(names(c.pmRows(ROWS_S, 0)), ["예시 J"], "겨울 특강 줄");
  const e = make({ col: "날", unit: "학기", seasons: () => [] }, ROWS_S); eq(e.pmU(), "month", "시즌 목록이 비면 달로 물러남"); }

// 3) units 목록 — 단위 칩 줄 · 고른 단위 기억(그 사람 · 그 메뉴)
{ const P = { col: "날", unit: "일", units: ["일", "주", "달"], label: "날" }, c = make(P, ROWS);
  const v = {}; c.pmVals(v); c.pmVals2(v);
  eq(v.pmUns.map((u) => u.t), ["오늘", "주", "달"], "단위 칩 = 오늘 · 주 · 달"); eq(v.pmUns.map((u) => u.on), ["true", "false", "false"], "처음 = unit 한 칸 눌림");
  v.pmUns[2].pick(); eq(c.pmU(), "month", "달 칩 누름 → 달 단위");
  const key = Object.keys(store).find((k) => /pmunit/.test(k)); ok(!!key && store[key] === "month" && /예시 사용자/.test(key), "고른 단위를 사람 · 메뉴 열쇠로 브라우저에 기억");
  const d = make(P, ROWS); eq(d.pmU(), "month", "다시 열면 기억한 단위로");
  const w = {}; d.pmVals(w); d.pmVals2(w); eq(w.pmUns.map((u) => u.on), ["false", "false", "true"], "기억한 칩이 눌림");
  const o = make({ col: "날", unit: "일", label: "날" }, ROWS), x = {}; o.pmVals(x); o.pmVals2(x); eq([x.pmUnOn, x.pmUns.length], [false, 0], "units 가 없으면 칩 줄 없음");
  const old = make({ col: "날", units: { 지출: "week" } }, ROWS); eq(old.pmU(), "week", "옛 units(탭 → 단위 지도)는 그대로"); }

// 4) done:'fold' — 기간 안 끝난 줄은 맨 아래 '끝남 n' 으로 접힘 · 기간 밖 끝난 줄은 안 보임
{ const P = { col: "날", unit: "일", label: "날", done: "fold", doneIf: (r) => r.st === "완료" }, c = make(P, ROWS);
  eq(names(c.tabRows(ROWS, 0)), ["예시 A"], "접힘 — 끝난 줄(B · C)이 빠짐");
  const I = c.pmInfo(0); eq([I.dn, I.fold], [2, true], "끝남 수 2 · 접힘 줄 보임");
  const v = {}; c.pmVals(v); c.pmVals2(v); eq([v.pmFoldOn, v.pmFoldT], [true, "끝남 2 · 눌러서 펼침"], "끝남 한 줄 글(닫힘)");
  v.pmFoldTog(); eq(names(c.tabRows(ROWS, 0)), ["예시 A", "예시 B", "예시 C"], "펼침 — 끝난 줄이 목록에 나옴"); const w = {}; c.pmVals(w); c.pmVals2(w); eq(w.pmFoldT, "끝남 2 · 접기", "끝남 한 줄 글(열림)");
  eq(names(c.pmFloat(ROWS.slice(0, 3))), ["예시 A", "예시 B", "예시 C"], "끝난 줄은 맨 아래로(정렬해도)");
  c.pmGo(c.pmAdd(c.pmCur(), -1)); eq(names(c.tabRows(ROWS, 0)), ["예시 D"], "기간 밖(오늘) 끝난 줄 · 안 끝난 줄은 그 기간만 — 어제는 D 만, E(끝남)는 접힘");
  const all = [{ nid: "z1", name: "예시 Z", status: "완료", 날: ds(T0), st: "완료" }], d = make(P, all); d.tabOf = () => ({ k: "완료", status: "완료" }); eq(names(d.tabRows(all, 0)), ["예시 Z"], "끝남 탭(전부 끝난 줄)은 접지 않음"); }

// 5) overdue:true — 기간과 상관없이 안 끝난 지난 줄은 맨 위 '밀린 것 n'
{ const P = { col: "날", unit: "일", label: "날", overdue: true, done: "fold", doneIf: (r) => r.st === "완료" }, c = make(P, ROWS);
  eq(names(c.tabRows(ROWS, 0)), ["예시 D", "예시 F", "예시 A"], "오늘 — 밀린 것(D · F)이 맨 위, 끝난 줄 접힘, 앞날(G) 안 보임");
  eq(c.pmInfo(0).od, 2, "밀린 것 수 2");
  const v = {}; c.pmVals(v); c.pmVals2(v); eq([v.pmBandOn, v.pmOdOn, v.pmOdT], [true, true, "밀린 것 2"], "밀린 것 띠 글");
  c.pmGo(c.pmAdd(c.pmCur(), 1));
  const n = names(c.tabRows(ROWS, 0)); ok(n.slice(0, 2).join() === "예시 D,예시 F" && n.includes("예시 A") === false, "내일 — 밀린 것 맨 위(D · F)");
  const w = { nid: "w", name: "예시 W", status: "지출", 날: ds(off(-2)), st: "진행" }, c2 = make(Object.assign({}, P), ROWS.concat([w])); eq(names(c2.pmFloat([ROWS[0], w])).length, 2, "정렬 뒤 float 는 줄을 잃지 않음");
  const m = make({ col: "날", unit: "달", label: "달", overdue: true, doneIf: (r) => r.st === "완료" }, [{ nid: "m1", name: "예시 M", status: "지출", 날: mon(-1), st: "진행" }, { nid: "m2", name: "예시 N", status: "지출", 날: mon(-1), st: "완료" }, { nid: "m3", name: "예시 O", status: "지출", 날: mon(0), st: "진행" }]);
  eq(names(m.pmRows(m.rows(), 0)), ["예시 M", "예시 O"], "달 단위 — 지난달 안 끝난 줄(M)이 맨 위 · 끝난 줄(N)은 밀린 것 아님"); }

// 6) 옛 선언 — 모양 · 동작 변화 0 (period 에 새 키 없으면 새 값 모두 꺼짐 · 달 넘김 그대로)
{ const c = make({ col: "날", unit: "month", label: "비용 달" }, ROWS), v = {}; c.pmVals(v); c.pmVals2(v);
  eq([v.pmUnOn, v.pmBandOn, v.pmFoldOn, v.pmFoldTopOn, v.pmBtnOn], [false, false, false, false, false], "새 키 없음 — 칩 · 띠 · 접힘 · [오늘] 모두 꺼짐");
  eq(c.pmU(), "month", "unit 'month' 그대로"); const k = c.pmCur(); c.pmGo(c.pmAdd(k, -1)); eq(c.pmCur(), c.pmAdd(k, -1), "달 넘김 그대로");
  eq(c.pmLabel(), c.pmCur().split("-")[0] + "년 " + Number(c.pmCur().split("-")[1]) + "월", "달 머리 글 그대로"); }

// 7) 보조창 안 period-nav(size:'mini') — 값 · 마크업
{ const c = make({ col: "날", unit: "일" }, ROWS); ok(typeof c.pnMake === "function", "pnMake 있음");
  const noop = () => {}, a = c.pnMake({ t: "12월 14일(일)", prev: noop, next: noop, today: noop, unit: "일", todayT: "오늘", size: "mini" });
  ok(a && a.on && a.todayT === "오늘" && a.bh === 28 && a.fs === 14, "mini — 28px 화살표 · 14px 제목 · [오늘]");
  const b = c.pnMake({ t: "겨울 특강", prev: noop, next: noop, today: noop, unit: "학기", todayT: "지금 시즌" }); ok(b && b.todayT === "지금 시즌" && b.prevT === "이전 학기", "단위 학기 — 이전 · 다음 · [지금 시즌]"); }

// 8) 대시 숫자 — 머리 기간을 따름(tok.pm = pmVal)
{ const c = make({ col: "날", unit: "일" }, ROWS), a = c.pmVal(); c.pmGo(c.pmAdd(c.pmCur(), -1)); ok(c.pmVal() !== a, "머리를 넘기면 대시가 읽는 pmVal 도 따라 바뀜"); }

console.log(bad ? "\n✗ 기간 새 키 시험 " + bad + "건 어긋남" : "\n✓ 기간 새 키 시험 모두 맞음");
process.exit(bad ? 1 : 0);
