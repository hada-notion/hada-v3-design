// 서버 구성 한 장 → 보기 묶음(view/set.js)의 명세. 줄 읽기 · 고치기 · 추가 · 삭제 · 옵션 · 줄 고르기 · 줄 아이콘 색까지 모든 목록 메뉴가 이것 하나로 돈다.
//   serverList(m, own) → 명세. m = 메뉴 구성(server/menu-spec.mjs 의 하위 메뉴) · own(H) → 이 메뉴만 가진 것(없으면 구성만으로 돎). H = { STU 줄(server/rows.mjs), option(열, 목록), picks { 보기: [줄] } 고를 줄들, call }
//     own 이 줄 수 있는 것: cols { 열: 얹을 값 } · picks [더 읽을 보기] · meta { 보기: 흐린 글로 보일 열 } · base() 새 줄에 늘 붙는 값 · subs { 부품 이름: 딸린 목록 } · acts { 부품 이름: (열) → 정보 줄 단추 } · jobs · est · save(보내기를 감쌈) · make { keys, have, find } · took() 읽은 뒤
// 원본: menus/student-list.js 가 학생 목록 하나로 하던 일을 메뉴와 상관없는 꼴로 옮김
import { span, step, ymd } from "../core/span.mjs?v=a1a53e4b";
import { josa } from "../core/josa.mjs?v=a1a53e4b";
import { toneOf } from "../inputs/pick-board/draw.js?v=a1a53e4b";
import { BRANCH } from "../server/branch.js?v=a1a53e4b";
import { optionLists } from "../server/options.mjs?v=a1a53e4b";
import { rowTone, tableRules } from "../server/row-tone.mjs?v=a1a53e4b";
import { cellText, listCodec, serverRows } from "../server/rows.mjs?v=a1a53e4b";
import { SRV } from "../server/server.js?v=a1a53e4b";
import { columns, cuts, groups, pages } from "./fields.mjs?v=a1a53e4b";

const LOCK = "바꿀 권한이 없는 칸입니다", TONE = ["파랑-1", "파랑-7-2"], INFO = { icon: "doc" }, TABLE = { icon: "table" };
const call = (op) => SRV.call(op), slice = (name) => call({ op: "slice", name }).catch(() => null);
const rules = tableRules(call);
const at = (x, k) => cellText(x.cells[k]);
const noAdd = () => (BRANCH.isAll() ? "전체 관에서는 추가할 수 없습니다 · 관을 먼저 골라 주세요" : BRANCH.list().length ? "" : "볼 수 있는 관이 없어 추가하지 못했습니다");

export function serverList(m, own) {
  const ITEMS = optionLists(call), NAMED = new Set(), picks = {}, H = { call, picks };   /* NAMED = 옵션 이름이 바뀌면 부를 곳(걸린 필터 · 탭이 따라가게) */
  let RULE = null, LISTS = {};
  /* 옵션 칸: 선택지 · 고르기 판에서 바로 고치기(손잡이 · ⋯ · 새 값) = 서버의 옵션 목록 한 곳 */
  const option = H.option = (col, key) => ({ opts: () => ITEMS.of(key), edit: (done) => ITEMS.edit(key, !LISTS[key] || LISTS[key].closed, (from, to) => { if (from !== to) NAMED.forEach((f) => f(col, from, to)); H.STU.swap(col, from, to); if (done) done(from, to); }) });
  /* 줄 고르기 칸: 이름으로 고르고 id 로 저장. 차례가 있는 목록은 그 차례 · 사용을 끈 줄은 고르는 판에만 없음 */
  const nounOf = (view) => view.replace(/목록$/, ""), all = (view) => picks[view] || [];
  const live = (view) => { const L = all(view).filter((x) => at(x, "사용") !== "false"); return L.some((x) => x.cells["순서"]) ? L.slice().sort((a, b) => at(a, "순서") - at(b, "순서")) : L; };
  function idOf(view, name) {
    const L = all(view).filter((x) => at(x, "이름") === name), n = nounOf(view);
    return L.length === 1 ? { v: L[0].row } : { why: L.length ? "이름이 같은 " + n + josa(n, "이", "가") + " 여럿이라 고를 수 없습니다" : n + " 목록에 없는 " + n + "입니다" };
  }
  function pick(view, col, many) {
    const meta = (X.meta || {})[view], opts = () => live(view).map((x) => ({ v: at(x, "이름"), t: at(x, "이름"), c: at(x, "색"), meta: meta ? at(x, meta) : "" }));
    const nameOf = (id) => { const x = all(view).find((q) => q.row === id); return x ? at(x, "이름") : ""; };
    return Object.assign({ opts }, many ? { as: listCodec(nameOf, (t) => idOf(view, t)) } : { to: (t) => idOf(view, t), id: (t) => idOf(view, t).v || "" });
  }
  /* 날짜로 넘기는 메뉴: 지금 보는 하루 · 한 주 · 한 달. 다른 메뉴에 다녀와도 그대로 */
  const unit = m.nav === "tab" ? null : m.nav, now = () => ymd(new Date()); let day = now();
  const rows = { view: m.view, eq: m.idcol, table: m.table, where: m.where, date: m.date, span: unit && span(unit, day), branch: () => (window.hadaMe.branches[BRANCH.cur()] || {}).id, base: () => (X.base ? X.base() : {}), cols: {} };
  const STU = H.STU = serverRows(call, rows), X = own ? own(H) : {};
  const dotted = (list, key) => { const o = option(key, list), f = m.fields.find((x) => x.key === key); return f.dot ? Object.assign(o, { opts: () => ITEMS.of(list).map((x) => Object.assign({ dot: true }, x)) }) : o; };
  const COLS = Object.assign(rows.cols, columns(m, { opts: dotted, lists: (L, key) => ({ opts: () => L.flatMap((k) => dotted(k, key).opts()) }), pick, more: X.cols }));
  const views = [...new Set(m.fields.filter((f) => f.pick && !f.rel && (f.many || !f.ro)).map((f) => f.pick).concat(X.picks || []))], late = m.fields.some((f) => f.pick && f.many && !f.rel);   /* late = 줄을 읽기 전에 고를 줄부터 알아야 함(id 여럿 → 이름) */
  function load() {
    const got = Promise.all(views.map((v) => slice(v).then((r) => { picks[v] = r && r.ok ? r.rows : []; })));
    return Promise.all([late ? got.then(STU.read) : STU.read(), slice("옵션항목"), rules(), got]).then(([r, o, ru]) => {
      if (!r.ok) return r;
      RULE = ru.tone[m.table]; LISTS = ru.lists; ITEMS.take(o && o.ok ? o.rows : []); if (X.took) X.took();
      const names = Object.keys(COLS).filter((k) => !r.rows.length || r.names.includes(k));
      return { ok: true, rows: r.rows, cols: names.map((k) => { const c = COLS[k], p = !c.ro && m.fields.find((f) => f.key === k).pick; return Object.assign({ key: k }, c, p && all(p).length && !all(p).some((x) => x.cells["순서"]) ? { kind: nounOf(p) } : {}, r.locked.includes(k) && !c.ro ? { ro: LOCK } : {}); }) };
    });
  }
  const val = STU.val, words = (row, k) => String(val(row, k));
  /* 줄 아이콘: 모양 = 이 메뉴 아이콘 · 색 = 서버 규칙(판 130)과 옵션 색 — 화면은 색을 정하지 않는다(대표 261222) */
  const tone = m.tone || TONE, by = m.color, colorOf = (list, v) => (ITEMS.of(list).find((x) => x.v === v) || {}).c;
  const rowIcon = (row) => ({ icon: m.icon, tone: by ? toneOf(rowTone(RULE, (k) => cellText(STU.cell(row, k)).split(", "), by.by, ITEMS.of(by.list))) : tone });
  const badge = m.badge && m.fields.find((f) => f.key === m.badge), rowState = badge && ((row) => { const v = words(row, m.badge); return v ? { t: v, c: badge.list && colorOf(badge.list, v) } : null; });
  /* 정보 줄 단추(⟳)는 항목이 적은 부품 이름으로 */
  const acts = Object.fromEntries(m.fields.filter((f) => f.part && COLS[f.key] && (X.acts || {})[f.part]).map((f) => [f.key, X.acts[f.part](f.key)]));
  const info = (place) => Object.assign(groups(m, place, X.subs || {}), { acts }), parts = cuts(m), need = m.need || [], ofs = pages(m);
  /* 추가할 수 있는가: 서버가 꼭 있어야 할 칸을 알려 주고 · 그 칸을 모두 여기서 적을 수 있고 · 늘 거는 조건의 값을 새 줄에 넣을 수 있을 때 */
  const adds = m.table && need.length && need.every((k) => COLS[k] && !COLS[k].ro) && Object.keys(m.where || {}).every((k) => k === "not" || (COLS[k] && COLS[k].c));
  const when = COLS[m.date] && !COLS[m.date].ro && COLS[m.date].input === "날짜";
  return {
    key: m.key, title: m.name, icon: m.icon, tone, noun: m.noun, cuts: parts.map((c) => Object.assign({}, TABLE, c)), tabs: [Object.assign({ key: "list", label: m.name }, TABLE)],
    load, text: val, value: val, save: X.save || STU.save, preview: STU.preview, trash: STU.trash, restore: STU.restore, watch: STU.watch, renamed: (f) => { NAMED.add(f); return () => NAMED.delete(f); },
    make: adds ? Object.assign({ need, unit: m.unit, add: STU.add, sync: STU.sync, why: noAdd, fit: () => (when ? { [m.date]: (now() >= rows.span.from && now() <= rows.span.to ? now() : rows.span.from).replace(/-/g, ".") } : {}) }, X.make) : null,
    span: unit && { unit, label: () => rows.span.label, go(n) { day = n ? step(unit, day, n) : now(); rows.span = span(unit, day); } }, expand: !!(m.go && m.go.page) && ofs.length > 0,
    drop: m.table ? { label: "삭제", sub: "휴지통으로", done: "휴지통으로 이동했습니다" } : null,
    jobs: X.jobs, est: X.est, rowTitle: (row) => words(row, m.title), rowSub: (row) => (m.sub || []).map((k) => words(row, k)).filter(Boolean).join(" · "), rowIcon, rowState,
    aside: info("panel"), item: Object.assign({ tabs: ofs.map((p) => Object.assign({}, INFO, p)) }, info("page")),
  };
}
