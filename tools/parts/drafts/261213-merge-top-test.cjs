// 시험(2-1 cal-merge-top): 겹쳐 보기 출처 선언 키 merge[].top — 있음/없음, 문자열/{by,map,else}, 자기 줄(C.top.top). 브라우저 없이 cal-lib.js 만 읽어 calView 의 분류 알약·줄 분류를 대조.
// 실행: node tools/parts/drafts/261213-merge-top-test.cjs
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "..", "menus", "parts", "cal-lib.js"), "utf8");
const K = /⟦값:[^|⟧]*\|[^⟧]*⟧/g;   // 값 이름 표시는 시험에서 글자로만 취급
const Cls = new Function("return class T {\n" + SRC.replace(K, "#888888") + "\n}")();
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("✗ " + m); } else console.log("✓ " + m); };
function run(merge, ctop, rows, sel, order, extra) {
  const caps = {}; const T0 = new Date(), ymd = T0.getFullYear() + "." + String(T0.getMonth() + 1).padStart(2, "0") + "." + String(T0.getDate()).padStart(2, "0");
  const o = new Cls();
  const base = { state: { calPick: null }, SPEC: () => ({ noun: "일정", cols: [] }), calCfg: () => ({ '날짜': 'd', '종류': 'k', merge, top: ctop, topOrder: order, ...(extra || {}), views: ["월간"] }), OPTPAL: () => [], dotPal: () => new Proxy({}, { get: () => "#888888" }),
    attrText: (r, c) => String(r[c] == null ? "" : r[c]), dParse: (s) => { const m = /(\d+)\.(\d+)\.(\d+)/.exec(s); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }, optListMake: (a) => { caps[a.id] = a; return a; },
    rows: () => rows, rowKey: (r) => r.id, sk: (r) => r.id, coverOf: () => ["#EEEEEE", "#333333"], goMenu: () => null, calLxRows: () => [], scrRows: () => [], scrLxRows: () => [], envGet: () => null, nwPh: () => "새", AT: () => ({}), cfgOf: () => ({}), calOrd: () => [], calHovDef: () => [] };
  merge.forEach((d) => { base["calSrc_" + d.id] = () => d.lines.map((l) => Object.assign({ d0: new Date(T0.getFullYear(), T0.getMonth(), T0.getDate()) }, l)); });
  const P = new Proxy(o, { get: (t, k) => (k in base ? base[k] : (k in t ? t[k] : (typeof k === "string" ? (k === "then" ? undefined : () => ({})) : undefined))), set: (t, k, v) => { base[k] = v; return true; } });
  const P_OUT = P.calView({ items: rows.map((r) => ({ r })) }, Object.assign({ cv: 0 }, sel || {}), "", "#000");
  caps.__out = P_OUT; return caps;
}
const own = [{ id: 1, d: "", k: "학원 행사" }], mk = (id, name, lines, extra) => Object.assign({ id, name, c: ["#111111", "#222222"], lines }, extra);
const names = (caps) => (caps.top ? caps.top.items.map((i) => i.t || i.name || i.label || JSON.stringify(i)) : null);
const nm = (caps) => names(caps).filter((n) => n !== "전체");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// 고른 분류로 보이는 줄 제목(월간 칸 안 줄) — calView 가 돌려주는 값에서 문자열 모으기
const shown = (merge, ctop, rows, ctps, order) => { const S = new Set(); const P = run(merge, ctop, rows, { ctps }, order); const w = (v, d) => { if (d > 9 || v == null) return; if (typeof v === "string") { S.add(v); return; } if (typeof v === "object") Object.keys(v).forEach((k) => w(v[k], d + 1)); }; w(P.__out, 0); return S; };
try {
  const A = [mk("a", "학사", [{ t: "학사줄" }]), mk("b", "근무", [{ t: "근무줄" }])];
  const a = run(A, null, own); ok(same(nm(a), ["일정", "학사", "근무"]), "top 없음: 출처 이름 그대로(예전 동작) " + JSON.stringify(nm(a)));
  const B = [mk("a", "학사", [{ t: "x" }], { top: "학원일정" }), mk("b", "근무", [{ t: "y" }], { top: "운영일정" }), mk("c", "수업", [{ t: "z" }], { top: "운영일정" })];
  const b = run(B, null, own); ok(same(nm(b), ["일정", "학원일정", "운영일정"]), "문자열 top: 출처 셋이 분류 둘로 묶임 " + JSON.stringify(nm(b)));
  const M = { by: "kind", map: { "학원 휴원": "학원일정", "학원 행사": "학원일정", "할일": "운영일정" }, else: "운영일정" };
  const c = run([mk("m", "운영", [{ t: "p", sb: "할일" }, { t: "q", sb: "학원 휴원" }, { t: "r", sb: "없는값" }], { top: M })], null, own);
  ok(same(nm(c), ["일정", "학원일정", "운영일정"]), "{by,map,else}: 분류 = map 값 + else " + JSON.stringify(nm(c)));
  const d = run([mk("m", "운영", [{ t: "p" }], { top: M })], { name: "일정", top: M }, own);
  ok(same(nm(d), ["일정", "학원일정", "운영일정"]), "자기 줄 C.top.top 도 같은 꼴(분류가 이름 '일정'과 겹치면 하나로) " + JSON.stringify(nm(d)));
  const e = run(A.concat([mk("c", "수업", [{ t: "z" }], { top: "학사" })]), null, own);
  ok(same(nm(e), ["일정", "학사", "근무"]), "top 이 다른 출처 이름과 같으면 한 분류로 합쳐짐 " + JSON.stringify(nm(e)));
  const L = [mk("m", "운영", [{ t: "줄할일", sb: "할일" }, { t: "줄휴원", sb: "학원 휴원" }, { t: "줄그외", sb: "없는값" }], { top: M })];
  const s1 = shown(L, null, [], ["학원일정"]), s2 = shown(L, null, [], ["운영일정"]), s0 = shown(L, null, [], []);
  ok(s1.has("줄휴원") && !s1.has("줄할일") && !s1.has("줄그외"), "줄 분류: 학원일정만 고르면 map 에 든 줄(휴원)만 " + [...s1].filter((x) => /^줄/.test(x)));
  ok(s2.has("줄할일") && s2.has("줄그외") && !s2.has("줄휴원"), "줄 분류: 운영일정 = map(할일) + else(없는 값) " + [...s2].filter((x) => /^줄/.test(x)));
  ok(s0.has("줄할일") && s0.has("줄휴원") && s0.has("줄그외"), "분류 안 고르면 모두 보임");
  // 섞인 묶음에서 하나만 off: 켜짐/꺼짐은 출처 단위 · 분류 칩을 고르면 묶음의 출처 전체 · 하나라도 켜져 있으면 칩은 켜짐
  const X = [mk("s1", "수업", [{ t: "수업줄" }], { top: "운영일정", off: true }), mk("s2", "상담", [{ t: "상담줄" }], { top: "운영일정" }), mk("s3", "테스트", [{ t: "테스트줄" }], { top: "운영일정" })];
  const x0 = shown(X, null, [], []), x1 = shown(X, null, [], ["운영일정"]);
  ok(!x0.has("수업줄") && x0.has("상담줄") && x0.has("테스트줄"), "섞인 묶음: 처음엔 off 출처(수업)만 빠지고 나머지는 보임 " + [...x0].filter((q) => /줄$/.test(q)));
  ok(x1.has("수업줄") && x1.has("상담줄") && x1.has("테스트줄"), "분류 칩을 고르면 묶음의 출처 전체가 켜짐 " + [...x1].filter((q) => /줄$/.test(q)));
  const y0 = shown([mk("s1", "수업", [{ t: "수업줄" }], { top: M, off: true }), mk("s2", "상담", [{ t: "상담줄", sb: "상담" }], { top: M })], null, [], []);
  ok(!y0.has("수업줄") && y0.has("상담줄"), "{by,map,else} 꼴도 출처 단위 off");
  // 배열 꼴 · 한 줄이 두 분류 · 칩 순서
  const MA = { by: "kind", map: { "상담": ["운영일정", "학생일정"], "할일": "운영일정" }, else: ["학원일정"] };
  const Z = [mk("z", "운영", [{ t: "상담줄", sb: "상담" }, { t: "할일줄", sb: "할일" }, { t: "그외줄", sb: "행사" }], { top: MA })];
  ok(same(nm(run(Z, null, own)), ["일정", "운영일정", "학생일정", "학원일정"]), "배열 꼴 map · else: 분류 모두 칩에 " + JSON.stringify(nm(run(Z, null, own))));
  ok(same(nm(run([mk("q", "상담", [{ t: "t" }], { top: ["운영일정", "학생일정"] })], null, own)), ["일정", "운영일정", "학생일정"]), "top 배열 꼴");
  const z1 = shown(Z, null, [], ["학생일정"]), z2 = shown(Z, null, [], ["운영일정"]), z3 = shown(Z, null, [], ["학원일정"]), z4 = shown(Z, null, [], ["학생일정", "학원일정"]);
  ok(z1.has("상담줄") && !z1.has("할일줄") && !z1.has("그외줄"), "두 분류 줄: 학생일정 칩만 켜도 보임 " + [...z1].filter((q) => /줄$/.test(q)));
  ok(z2.has("상담줄") && z2.has("할일줄") && !z2.has("그외줄"), "두 분류 줄: 운영일정 칩만 켜도 보임");
  ok(z3.has("그외줄") && !z3.has("상담줄"), "다른 칩만 켜면 안 보임");
  ok(z4.has("상담줄") && z4.has("그외줄") && !z4.has("할일줄"), "둘 중 하나라도 켜져 있으면 보임(칩 둘 켬)");
  const X2 = [mk("s1", "근무", [{ t: "근무줄" }], { top: ["운영일정"], off: true }), mk("s2", "상담", [{ t: "상담줄2" }], { top: ["운영일정", "학생일정"] })];
  const w0 = shown(X2, null, [], []), w1 = shown(X2, null, [], ["운영일정"]);
  ok(!w0.has("근무줄") && w0.has("상담줄2") && w1.has("근무줄"), "출처별 기본 off 유지(배열 꼴) · 칩 고르면 켜짐");
  const o1 = run(Z, null, own, null, ["학원일정", "운영일정", "학생일정"]);
  ok(same(nm(o1), ["학원일정", "운영일정", "학생일정", "일정"]), "cal.topOrder: 칩 순서 따름(적히지 않은 것은 뒤 · 지금 순서) " + JSON.stringify(nm(o1)));
  ok(same(nm(run(Z, null, own, null, [])), ["일정", "운영일정", "학생일정", "학원일정"]), "topOrder 없음 = 지금 순서");
  // cal.ownOff: 자기 분류 칩 감춤(true · 자기 줄 0개면 자동 · false 면 그대로)
  const SRCS = [mk("a", "학사", [{ t: "x" }]), mk("b", "근무", [{ t: "y" }])], dr = [{ id: 9, d: "2026.12.14", k: "행사" }];
  ok(same(nm(run(SRCS, null, [])), ["학사", "근무"]), "자기 줄 0개(합치기 전용) = 자기 분류 칩 자동 감춤 " + JSON.stringify(nm(run(SRCS, null, []))));
  ok(same(nm(run(SRCS, null, [], null, null, { ownOff: false })), ["일정", "학사", "근무"]), "ownOff:false = 자동 감춤 끔");
  ok(same(nm(run(SRCS, null, dr)), ["일정", "학사", "근무"]), "자기 줄이 있으면 칩 그대로");
  ok(same(nm(run(SRCS, null, dr, null, null, { ownOff: true })), ["학사", "근무"]), "ownOff:true = 자기 줄이 있어도 자기 분류 칩만 감춤");
  ok(same(nm(run([mk("a", "학사", [{ t: "x" }], { top: "일정" })], null, [], null, null, { ownOff: true })), ["일정"]), "다른 출처가 같은 분류 이름을 쓰면 그 칩은 그대로");
} catch (e) { bad++; console.log("✗ 시험 실행 오류", e.stack.split("\n").slice(0, 4).join("\n")); }
process.exit(bad ? 1 : 0);
