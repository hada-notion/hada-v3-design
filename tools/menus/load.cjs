// 메뉴 폴더 불러오기 — tools/menus/<메뉴>/index.cjs 를 모두 찾아 한 목록으로 합친다(합치기만 함, 값은 각 폴더가 가짐).
// 규칙·옮기는 법: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md
//
// index.cjs 모양:
//   module.exports = {
//     menu: "staff",                                   // 폴더 이름과 같게(확인용)
//     screens: [{ id, file, menus: [[큰메뉴, 칸]], after?: "앞 화면 id", store?: "원본 화면 id" }],   // store = 저장 열쇠를 그 화면과 같게(hada-v3-screen-<원본 id>, 복사 없음)   // build-app SCREENS 한 줄씩
//     specs:   [{ ...db-specs 항목, after?: "앞 명세 id" }],                // tools/db-specs.cjs 항목 그대로
//     gens:    [{ out, gen, args }],                                       // tools/parts/std-gens.json 항목 그대로
//     extra:   { <명세 id>: { files: ["menus/<메뉴>/x.js", ...], inj?, src? } }   // build-std 덧붙임(tools/std 기준 상대 경로, 폴더 안 파일은 "../menus/<메뉴>/x.js")
//   };
//   (선택) blocks: [{ marker: "학생", file: "stu-block.js" }]   // Screens 마커 자리 조립 — tools/menus/assemble.cjs
//   (선택) extra 항목의 wrap: true → build-std 이 SPEC() 감싸기로 만듦(중앙 WRAP 표 대신) · specs 항목의 std: 1 → build-app 이 화면을 자동 추가(SCREENS 줄 불필요)
// after 가 없으면 중앙 목록 맨 뒤에 붙는다. 같은 id 가 중앙에도 있으면 오류(옮길 때 중앙 줄을 지움).
const fs = require("fs"), path = require("path");

let cache = null;
function all() {
  if (cache) return cache;
  const out = { screens: [], specs: [], gens: [], extra: {}, blocks: [], rules: [] };
  const seen = {};
  const dirs = fs.readdirSync(__dirname, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_")).map((d) => d.name).sort();
  for (const name of dirs) {
    const f = path.join(__dirname, name, "index.cjs");
    if (!fs.existsSync(f)) continue;
    const m = require(f);
    if (m.menu && m.menu !== name) throw new Error("메뉴 폴더 이름 불일치: " + name + " ↔ " + m.menu);
    for (const s of m.screens || []) { if (!s.id || !s.file) throw new Error(name + ": screens 항목에 id · file 필요"); out.screens.push({ ...s, from: name }); }
    for (const b of m.blocks || []) { if (!b.marker || !b.file) throw new Error(name + ": blocks 항목에 marker · file 필요"); out.blocks.push({ ...b, from: name, abs: path.join(__dirname, name, b.file) }); }
    for (const s of m.specs || []) { if (!s.id) throw new Error(name + ": specs 항목에 id 필요"); out.specs.push({ ...s, from: name }); }
    { const rf = path.join(__dirname, name, "rules.cjs"); if (fs.existsSync(rf)) for (const r of require(rf)) { if (!r.id || !r.t) throw new Error(name + ": rules 항목에 id · t 필요"); out.rules.push({ ...r, menu: name }); } }   // 업무 규칙 선언(값만) — 메뉴 폴더 rules.cjs, 검사 = tools/rules-check.cjs
    for (const g of m.gens || []) { if (!g.out || !g.gen) throw new Error(name + ": gens 항목에 out · gen 필요"); out.gens.push({ ...g, from: name }); }
    for (const k of Object.keys(m.extra || {})) { if (seen[k]) throw new Error("extra 중복: " + k); seen[k] = 1; out.extra[k] = m.extra[k]; }
  }
  return (cache = out);
}

// 중앙 배열에 메뉴 항목을 끼워 넣음: after 가 있으면 그 id 바로 뒤, 없으면 맨 뒤. key = id를 꺼내는 함수.
function merge(central, items, key, label) {
  const res = central.slice();
  // after 앵커가 다른 메뉴 폴더 항목일 수 있어 폴더 순서와 상관없이 풀림: 앵커가 이미 있는 항목부터 끼우고, 못 끼운 것은 앵커가 생길 때까지 되풀이(끝까지 못 찾으면 오류)
  let todo = items.slice();
  for (const it of todo) if (res.some((x) => key(x) === key(it))) throw new Error(label + " id 중복(중앙에도 있음): " + key(it) + " — 옮길 때 중앙 줄을 지우세요");
  while (todo.length) {
    const left = [];
    for (const it of todo) {
      const { after, from, ...rest } = it;
      const at = after ? res.findIndex((x) => key(x) === after) : -1;
      if (after && at < 0) { left.push(it); continue; }
      res.splice(at < 0 ? res.length : at + 1, 0, it.__raw || rest);
    }
    if (left.length === todo.length) throw new Error(label + " after 를 못 찾음: " + left[0].after + " (" + key(left[0]) + ")");
    todo = left;
  }
  return res;
}

module.exports = {
  all,
  // Screens 마커 자리에 조립할 블록 파일 목록(tools/menus/assemble.cjs가 씀)
  blocks: () => all().blocks,
  // db-specs 배열 + 메뉴 명세
  specs: (central) => merge(central, all().specs, (x) => x.id, "명세"),
  // build-app SCREENS([id, file, menus]) + 메뉴 화면
  screens: (central) => merge(central, all().screens.map((s) => ({ ...s, __raw: [s.id, s.file, s.menus || []] })), (x) => (Array.isArray(x) ? x[0] : x.id), "화면"),
  // 메뉴 업무 규칙(rules.cjs) — 전체 목록 · 명세 id 하나에 실을 것(SPEC().rules 로 가는 값: id · t · src · at · who)
  rules: () => all().rules,
  rulesOf: (specId) => all().rules.filter((r) => r.screen === specId).map(({ id, t, src, diff, at, who }) => { const o = { id, t, src, at }; if (diff) o.diff = diff; if (who) o.who = who; return o; }),
  // 화면 선언 store: "<원본 화면 id>" — 그 화면이 다른 화면의 저장 열쇠(hada-v3-screen-<원본 id>)를 그대로 씀(복사 없음)
  stores: () => { const o = {}; for (const s of all().screens) if (s.store) o[s.id] = s.store; return o; },
  // std-gens items + 메뉴 gens
  gens: (central) => merge(central, all().gens, (x) => x.out, "gens"),
  // build-std EX 맵 + 메뉴 덧붙임
  extra: (central) => { const r = { ...central }; for (const k of Object.keys(all().extra)) { if (r[k]) throw new Error("표 화면 덧붙임 중복: " + k); r[k] = all().extra[k]; } return r; },
};
