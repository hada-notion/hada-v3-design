// 시험(2-1 cal-roster-opts): cal.roster = { status, go } · calSrc_휴직. 브라우저 없이 cal-lib.js 만 읽음.
// 실행: node tools/parts/drafts/261213-roster-opts-test.cjs
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "..", "menus", "parts", "cal-lib.js"), "utf8").replace(/⟦값:[^|⟧]*\|[^⟧]*⟧/g, "#888888").replace(/⟦값:[^⟧]*⟧/g, "#888888");
const Cls = new Function("return class T {\n" + SRC + "\n}")();
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("✗ " + m); } else console.log("✓ " + m); };
const store = { "hada-v3-staff": JSON.stringify({ L: [{ name: "가", status: "재직", role: "강사" }, { name: "나", status: "휴직", role: "강사" }, { name: "다", status: "퇴사" }] }), "hada-v3-shift": JSON.stringify({ L: [{ who: "가", day: "월", s: "09:00", e: "18:00" }] }) };
global.localStorage = { getItem: (k) => (k in store ? store[k] : null) };
function mk(roster) { const calls = []; const o = new Cls(); Object.assign(o, { calCfg: () => ({ roster }), calLeaveL: () => [], dotPal: () => new Proxy({}, { get: () => "#888888" }), onGo: (x, d) => calls.push([x.name, d.getDay()]) }); o.__calls = calls; return o; }
const rs = new Date(2026, 11, 13);   // 일요일 시작
// 기본: 재직만
let o = mk(undefined), R = o.calRoster(rs);
ok(R.rows.map((r) => r.name).join() === "가", "roster 없음: 재직 직원만(기존 동작) " + R.rows.map((r) => r.name));
ok(R.rows[0].cells.every((c) => typeof c.go === "function" && c.cur === "default"), "go 없음: 누름 없음(cursor default · 빈 동작)");
// status
o = mk({ status: ["재직", "휴직"] }); R = o.calRoster(rs);
ok(R.rows.map((r) => r.name).join() === "가,나", "roster.status ['재직','휴직']: 휴직 직원도 줄 " + R.rows.map((r) => r.name));
const rn = R.rows[1].cells[0], lvBg = (() => { const p = mk({ status: ["재직"] }); p.calLeaveL = () => [{ who: "가", kind: "연차", s: "2026.12.13", e: "2026.12.13" }]; return p.calRoster(rs).rows[0].cells[0]; })();
ok(rn.t === "휴직" && rn.sub === "휴직" && rn.bg === lvBg.bg && rn.ink === lvBg.ink, "휴직 칸 = 휴가 칸과 같은 바탕 · 글자(띠 글 '휴직') " + rn.t + "/" + rn.sub);
ok(R.rows[0].cells[1].sub === "근무" && R.rows[1].cells.every((c) => c.t === "휴직"), "재직 직원 근무 띠는 그대로 · 휴직 직원은 이 주 모두 휴직");
// go
o = mk({ go: "onGo" }); R = o.calRoster(rs); R.rows[0].cells[2].go({}); 
ok(R.rows[0].cells[2].cur === "pointer" && o.__calls.length === 1 && o.__calls[0][0] === "가" && o.__calls[0][1] === 2, "roster.go: 누르면 엔진 메서드(직원 줄, 날짜) " + JSON.stringify(o.__calls));
o = mk({ go: "없는메서드" }); R = o.calRoster(rs); ok(R.rows[0].cells[0].cur === "default", "없는 메서드 이름 = 누름 없음");
// calSrc_휴직
const L = mk(null).calSrc_휴직();
ok(L.length === 1 && L[0].who === "나" && L[0].sb === "휴직" && L[0].d0 && L[0].d1 >= L[0].d0 && ["t", "d0", "d1", "s", "e", "key", "who", "scope", "imp", "sb"].every((k) => k in L[0]), "calSrc_휴직: 휴가 출처와 같은 줄 꼴 · 휴직 직원만");
// 휴가 색 하나: 근무표 휴가 칸 = 겹쳐 보기 휴가 출처 색(선언하면 그 짝 · 안 하면 기본 이름 짝)
{ const p = mk({ status: ["재직", "휴직"] }); p.calLeaveL = () => [{ who: "가", kind: "연차", s: "2026.12.13", e: "2026.12.13" }]; p.calCfg = () => ({ roster: { status: ["재직", "휴직"] }, merge: [{ id: "휴가", name: "휴가", c: ["#123456", "#654321"] }] });
  const c1 = p.calRoster(rs).rows[0].cells[0], c2 = p.calRoster(rs).rows[1].cells[0];
  ok(c1.bg === "#123456" && c1.ink === "#654321" && c2.bg === "#123456", "휴가 · 휴직 칸 색 = merge 휴가 출처 색(한 곳)");
  const q = mk({}); q.calLeaveL = p.calLeaveL; const d1 = q.calRoster(rs).rows[0].cells[0], pair = q.calSrcC();
  ok(d1.bg === pair[0] && d1.ink === pair[1] && !/EADFD3/i.test(d1.bg), "출처 선언이 없으면 기본 이름 짝(calSrcC) — 갈색 손 hex 0"); }
process.exit(bad ? 1 : 0);
