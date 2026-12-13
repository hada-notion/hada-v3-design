// 시험(2-1 출처 둘): calSrc_휴원(등록 거울 pz) · 출처 나누기 split(상담 단계별 칩). 브라우저 없이 cal-lib.js 만 읽음.
// 실행: node tools/parts/drafts/261213-src-split-test.cjs
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "..", "menus", "parts", "cal-lib.js"), "utf8").replace(/⟦값:[^|⟧]*\|[^⟧]*⟧/g, "#888888").replace(/⟦값:[^⟧]*⟧/g, "#888888");
const Cls = new Function("return class T {\n" + SRC + "\n}")();
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("✗ " + m); } else console.log("✓ " + m); };
const T0 = new Date(), f2 = (n) => String(n).padStart(2, "0"), ymd = (d) => d.getFullYear() + "-" + f2(d.getMonth() + 1) + "-" + f2(d.getDate());
const at = (h) => ymd(T0) + "T" + f2(h) + ":00";
const store = {
  "hada-v3-enrrows": JSON.stringify({ v: 1, L: [{ id: "e1", who: "예시학생", cls: "예시반", pz: [{ from: "2026-01-05", to: "2026-01-20" }, { from: "2026-12-01", to: "" }] }, { id: "e2", who: "다른학생", cls: "예시반" }] }),
  "hada-v3-rec": JSON.stringify({ L: [{ id: "r1", kind: "상담", step: "전화 상담", stu: ["가"], at: at(10) }, { id: "r2", kind: "상담", step: "방문 상담", stu: ["나"], at: at(11) }, { id: "r3", kind: "상담", step: "오리엔테이션", stu: ["다"], at: at(12) }, { id: "r4", kind: "상담", sub: "학부모 상담", stu: ["라"], at: at(13) }] }) };
global.localStorage = { getItem: (k) => (k in store ? store[k] : null) };
const o = new Cls();
// calSrc_휴원
const H = o.calSrc_휴원();
ok(H.length === 2 && H.every((x) => x.t === "예시학생 휴원" && x.scope["학생"][0] === "예시학생" && x.sb === "휴원 · 예시반"), "calSrc_휴원: pz 칸 건마다 줄 하나 · pz 없는 등록은 없음 · 학생 = scope");
ok(H[0].d0.getMonth() === 0 && H[0].d1.getDate() === 20, "휴원 기간 from~to = d0~d1");
ok(H[1].d0.getMonth() === 11 && H[1].d1 && H[1].d1 >= H[1].d0 || H[1].d1 === null, "to 비면 미정 = 오늘까지(오늘 이전이면)");
ok(["t", "d0", "d1", "s", "e", "key", "who", "scope", "imp", "sb"].every((k) => k in H[0]), "calSrc_휴가와 같은 줄 꼴");
// split
const dflt = (C) => (o.calCfg = () => C, o.calSrcDefs(C));
let D = dflt({ merge: [{ id: "상담", name: "상담", split: "stage", off: false }] });
ok(D.map((d) => d.name).join("|") === "상담|문의|방문|오리엔테이션", "split 'stage': 줄에서 읽은 단계마다 출처 하나 " + D.map((d) => d.name));
const nm = (d) => o.calSrcLines(d).map((x) => x.t).join();
ok(nm(D[1]) === "가 문의" && nm(D[2]) === "나 방문" && nm(D[3]) === "다 오리엔테이션" && nm(D[0]) === "라 학부모 상담", "단계 줄은 그 단계 출처로 · 나머지(학부모 상담)는 원래 출처에 남음 " + [0, 1, 2, 3].map((i) => nm(D[i])));
D = dflt({ merge: [{ id: "상담", name: "상담", split: "stage", vals: ["문의", "방문", "오리엔테이션"], top: "학생일정" }] });
ok(D.length === 4 && D.every((d) => d.top === "학생일정") && D.every((d) => Array.isArray(d.c)), "vals 로 칩 고정 · top 선언은 모든 나뉜 출처가 물려받음");
D = dflt({ merge: [{ id: "상담", name: "상담" }] }); ok(D.length === 1 && D[0].name === "상담" && nm(D[0]).split(",").length === 4, "split 없음 = 지금 그대로(출처 하나 · 줄 4)");
// 칩: calView 분류 칩 + 나뉜 출처가 각자 켜고 끔
const mkv = (merge) => { const caps = {}, base = { state: {}, SPEC: () => ({ noun: "일정", cols: [] }), calCfg: () => ({ '날짜': 'd', '종류': 'k', merge, views: ["월간"] }), OPTPAL: () => [], dotPal: () => new Proxy({}, { get: () => "#888888" }), attrText: () => "", dParse: () => null, optListMake: (a) => (caps[a.id] = a), rows: () => [], rowKey: () => "", sk: () => "", coverOf: () => ["#EEE", "#333"], goMenu: () => null, envGet: () => null, calLxRows: () => [], scrRows: () => [], scrLxRows: () => [], AT: () => ({}), cfgOf: () => ({}), calOrd: () => [], calHovDef: () => [] };
  const P = new Proxy(new Cls(), { get: (t, k) => (k in base ? base[k] : (k in t ? t[k] : (typeof k === "string" ? () => ({}) : undefined))), set: (t, k, v) => { base[k] = v; return true; } }); const out = P.calView({ items: [] }, { cv: 0, ctps: [] }, "", "#000"); return { caps, out }; };
const V = mkv([{ id: "상담", name: "상담", split: "stage", vals: ["문의", "방문", "오리엔테이션"] }]);
const names = V.caps.top.items.map((i) => i.t || i.name || i.label);
ok(["문의", "방문", "오리엔테이션"].every((n) => names.includes(n)), "분류 칩에 단계별 출처가 따로 " + names);
ok(!names.some((n) => /상담 · /.test(n)), "단계 칩 이름 = 단계 값만(묶음 이름 앞붙임 없음)");
// 단계 칩 하나만 켜도 그 단계 줄이 보임(상담 줄의 tp '신규 문의' 가 나뉜 출처에는 안 걸림)
const shownOf = (ctps) => { const out = mkv2([{ id: "상담", name: "상담", split: "stage", vals: ["문의", "방문", "오리엔테이션"] }, { id: "문의", name: "신규 문의" }], ctps), S = new Set(); const w = (v, d) => { if (d > 9 || v == null) return; if (typeof v === "string") { S.add(v); return; } if (typeof v === "object") Object.keys(v).forEach((k) => w(v[k], d + 1)); }; w(out, 0); return S; };
function mkv2(merge, ctps) { const base = { state: {}, SPEC: () => ({ noun: "일정", cols: [] }), calCfg: () => ({ '날짜': 'd', '종류': 'k', merge, views: ["월간"] }), OPTPAL: () => [], dotPal: () => new Proxy({}, { get: () => "#888888" }), attrText: () => "", dParse: () => null, optListMake: (a) => a, rows: () => [], rowKey: () => "", sk: () => "", coverOf: () => ["#EEE", "#333"], goMenu: () => null, envGet: () => null, calLxRows: () => [], scrRows: () => [], scrLxRows: () => [], AT: () => ({}), cfgOf: () => ({}), calOrd: () => [], calHovDef: () => [], calSrc_문의: () => [] };
  const P = new Proxy(new Cls(), { get: (t, k) => (k in base ? base[k] : (k in t ? t[k] : (typeof k === "string" ? () => ({}) : undefined))), set: (t, k, v) => { base[k] = v; return true; } }); return P.calView({ items: [] }, { cv: 0, ctps }, "", "#000"); }
const b1 = shownOf(["방문"]), b0 = shownOf([]);
ok(b1.has("나 방문") && !b1.has("가 문의") && !b1.has("다 오리엔테이션"), "'방문' 칩만 켜면 방문 줄만 보임 " + [...b1].filter((x) => /^[가-라] /.test(x)));
ok(b0.has("나 방문") && b0.has("가 문의"), "아무 칩도 안 고르면 모두 보임");
// 출처 색 c 를 이름('휴가')으로 · 합치기 전용 탭 숫자
D = dflt({ merge: [{ id: "상담", name: "상담", c: "휴가" }, { id: "휴원", name: "휴원", c: ["#111111", "#222222"] }, { id: "문의", name: "신규 문의" }] });
ok(D[0].c.join() === o.calSrcC().join() && D[1].c[0] === "#111111" && D[2].c.join() === o.calSrcC().join(), "c:'휴가'(문자열) = 기본 이름 짝 calSrcC() · 배열은 그대로 · c 없으면 기본 짝");
o.calCfg = () => ({ ownOff: true, merge: [{ id: "상담", name: "상담" }, { id: "휴원", name: "휴원", off: true }] }); ok(o.calOwnCount() === 4, "ownOff:true 탭 숫자 = 처음 켜진 출처 줄 수(꺼진 출처 뺌) " + o.calOwnCount());
o.calCfg = () => ({ merge: [{ id: "상담", name: "상담" }] }); ok(o.calOwnCount() === 0, "ownOff 선언 없으면 0(기존 화면 숫자 그대로)");
process.exit(bad ? 1 : 0);
