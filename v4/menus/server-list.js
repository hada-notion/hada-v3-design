// 서버 구성 한 장 → 보기 묶음(view/set.js)의 명세. 줄 읽기 · 고치기 · 추가 · 삭제 · 옵션 · 줄 고르기 · 줄 아이콘 색까지 모든 목록 메뉴가 이것 하나로 돈다.
//   serverList(m, own, SPEC, whose) → 명세. SPEC = { all, at, own }(menus/index.js) · whose = 주인 하나의 것만(개별 페이지의 탭) { by 주인 id 열, id, row 주인 줄, key 주인 메뉴, range 서버에 알릴 기간 }. m = 메뉴 구성(server/menu-spec.mjs 의 하위 메뉴) · own(H) → 이 메뉴만 가진 것(없으면 구성만으로 돎). H = { STU 줄(server/rows.mjs), option(열, 목록), picks { 보기: [줄] } 고를 줄들, call }
//     own 이 줄 수 있는 것: cols { 열: 얹을 값 } · picks [더 읽을 보기] · meta { 보기: 흐린 글로 보일 열 } · base() 새 줄에 늘 붙는 값 · subs { 부품 이름: 딸린 목록 } · acts { 부품 이름: (열) → 정보 줄 단추 } · jobs · est · save(보내기를 감쌈) · make { keys, have, find } · took() 읽은 뒤
// 원본: menus/student-list.js 가 학생 목록 하나로 하던 일을 메뉴와 상관없는 꼴로 옮김
import { imageLine } from "../server/image-line.mjs";
import { SLOW } from "../server/reads.mjs";
import { dayOf, span, step, ymd } from "../core/span.mjs";
import { josa } from "../core/josa.mjs";
import { once } from "../core/once.mjs";
import { LOGO, PERSON, SLOGO, toneOf } from "../inputs/pick-board/draw.js";
import { HOME, homeView, hues, needsOf, ownerOf } from "./hues.mjs";
import { dayList } from "./day-list.js";
import { openLink } from "./open-link.js";
import { daysOn, linked, weekly } from "./weekly.mjs";
import { FACE, GRIDS, LINK, PICKS } from "./grids.js";
import { BRANCH } from "../server/branch.js";
import { issuer } from "./issue.js";
import { FOUND, finder } from "./found.js";
import { mapEdit } from "./map-edit.js";
import { optionLists, shut } from "../server/options.mjs";
import { rowTone, tableRules } from "../server/row-tone.mjs";
import { cellText, idsOf, listCodec, say, serverRows } from "../server/rows.mjs";
import { photos } from "../server/photos.js";
import { FACES } from "../icons/faces.js";
import { linkMark } from "../icons/rowicon.js";
import { LOGOS, SCHOOL, SCHOOLS } from "../icons/logos.js";
import { iconPop } from "../inputs/icon-board/draw.js";
import { SRV } from "../server/server.js";
import { threads } from "../server/thread.mjs";
import { talk } from "../talk/draw.js";
import { actJobs } from "./acts.js";
import { cellParts } from "./cell-parts.js";
import { askForm, startOf } from "./form.js";
import { ask } from "../core/ask.js";
import { manyNew, manyParts } from "./many-pick.js";
import { STUDENTS, twins, said } from "./twins.mjs";
import { partList } from "./part-list.js";
import { counts } from "./counts.mjs";
import { condOf } from "../core/cond.mjs";
import { frame, lookOf, turn } from "../cal/look.mjs";
import { editor } from "../cal/source.mjs";
import { rowLooks } from "../server/row-looks.mjs";
import { columns, cuts, every, frozen, groups, headKey, look, pages, rowViews, way } from "./fields.mjs";

const SCH = "학교목록", BR = ["관목록", "전체관"];   /* 한 줄이 관 하나인 보기 = 표지가 그 관의 로고 */
const LOCK = () => ((window.hadaMe || {}).open ? { ro: "아직 화면에서 바꿀 수 없습니다" } : { ro: "권한이 없습니다", roKind: "권한" }) /* 서버가 고칠 자리를 주지 않은 칸 — 권한 구분이 없는 학원이면 권한 탓이 아님 */, TONE = ["강조-연함", "강조-진함"], INFO = { icon: "doc" }, TABLE = { icon: "table" };
const HALL = ["관id", "소속관", "관연결"];   /* 그 줄이 어느 관의 것인지 적힌 열 — 하나이거나 여럿 */
const call = (op) => SRV.call(op), slice = (name) => call({ op: "slice", name }).catch(() => null);
/* 관마다 사용 여부가 다른 고르기 목록(설계 203 사용 관) — 지금 관을 같이 보내야 그 관에서 사용하는 줄만 옴. 전체 관에서는 모두 */
const SHY = new Set(["영역목록", "과목목록", "커리큘럼목록", "단계줄목록"]), pickOf = (name, here) => (SHY.has(name) && !BRANCH.isAll() && here ? call({ op: "slice", name, branch: here }).catch(() => null) : slice(name));
const rules = tableRules(call), ROOM = threads(call);
const at = (x, k) => cellText(x.cells[k]);
const noAdd = () => (BRANCH.isAll() ? "전체 관에서는 추가할 수 없습니다 · 관을 먼저 골라 주세요" : BRANCH.list().length ? "" : "볼 수 있는 관이 없어 추가하지 못했습니다");

/* 탭마다 표가 따로인 메뉴 */
export function sheetSet(m, parts, SPEC) {
  const tone = m.tone || TONE, S = parts.filter((t) => SPEC.all || !t.wait).map((t) => Object.assign({ key: t.key, label: t.label }, TABLE, t.wait ? { wait: true } : { spec: serverList(t.menu, null, SPEC) }));
  return { key: m.key, title: m.name, icon: m.icon, tone, noun: m.noun, tabs: S, expand: () => false, item: { tabs: [], groups: [], hide: [], acts: {} } };
}
/* 줄 하나만 읽을 수 있는 보기 → 그 id 열. 저장 전 수업도 이 길로 옴(목록에는 저장된 것만) */
const ONE = { "수업목록": "수업id" };
/* 그 자료의 보조창 = 그 메뉴 그대로(보고 · 고치고 · 딸린 목록까지). inside(줄, 갈 자리(없으면 이 줄의 자리)) → { spec 그 줄 하나만 읽는 명세, row, to, fix 고치러 가는 단추의 글(없으면 여기서 고침) } 또는 null(그 자리에서 못 폄)
     이어진 값을 누른 것도 이 길로(대표 261224 「보조창이 먼저 … 그다음 확대로 개별페이지까지」): 어느 메뉴에서든 그 자료의 보조창이 먼저. can(갈 자리) = 여기서 펼 수 있는가
     같은 페이지는 어디서 열어도 똑같이 고침(대표 261225 "같은 페이지면 똑같이 작동하도록") — 주인 칸 · 내려온 값은 그 페이지에서도 잠겨 있어 그대로. 홈의 통합일정 · 오늘 수업에서 연 것도 같음(대표 261225 "그 자리에서 수정"). 전체 관과 보기만 하는 탭에서 연 것만 보기만 */
export function boxes(m, SPEC, goTo = () => null) {
  const BOX = new Map(), can = (to) => { const x = to && to.key && !to.only && !to.five && !to.out && SPEC.at(to.key); return !!x && !!x.view && x.fields.length > 0 && !!(x.self ? to.branch : to.row); };
  function inside(row, to = goTo(row)) {
    const x = to && (to.branch || !m.inside) && !to.only && SPEC.at(to.key), id = x && (x.self ? "srv:" + to.branch : to.row); if (!id || !x.view || !x.fields.length) return null;
    const own = !m.inside && !m.seal && !BRANCH.isAll(), lock = own ? "" : (m.inside ? "그 관의 " : "") + x.name + "에서 수정합니다";
    const k = [x.key, to.branch || BRANCH.cur(), lock, ONE[x.view] ? id : ""].join("|"); let b = BOX.get(k); if (!b) { const n = b = { id, at: 0 }; n.s = serverList(x, (SPEC.own || {})[x.key], Object.assign({}, SPEC, { lock, one: ONE[x.view] ? () => n.id.slice(4) : null }, to.branch ? { branch: () => to.branch } : {})); BOX.set(k, n); if (BOX.size > 24) BOX.delete(BOX.keys().next().value); }   /* 줄 하나만 읽는 자료는 줄마다 제 목록 — 닫은 창에서 고친 것을 되돌릴 때 그 줄이 남아 있게 */
    const s = b.s; if (s.span && to.day) { const now = s.span.now(); if (to.day < now.from || to.day > now.to) { s.span.go(to.day); b.at = 0; } }
    const load = async () => { const old = Date.now() - b.at <= 20000; if (!old) { b.at = Date.now(); b.got = s.load().then((r) => { if (!r.ok) b.at = 0; return r; }); } const r = await b.got; if (!r.ok) return r; const rows = r.rows.filter((y) => y === id); if (!rows.length && old) { b.at = 0; return load(); }   /* 읽어 둔 뒤에 생긴 줄 */ return Object.assign({}, r, { rows }); };
    return { row: id, to, fix: lock && (m.inside ? "이 관에서 수정" : x.name + "에서 수정"), spec: Object.assign({}, s, { load, self: true, nar: true, cuts: [], span: null, group: "", panels: s.item.tabs, item: Object.assign({ tabs: [Object.assign({ key: "info", label: "정보" }, INFO)] }, s.aside) }), stale() { b.at = 0; } };
  }
  return { inside, can, stale: () => BOX.forEach((b) => { b.at = 0; }) };   /* stale = 다음에 열 때 다시 읽음 */
}
export function serverList(m, own, SPEC, whose) {
  const ONLY = SPEC.one; if (ONLY) SPEC = Object.assign({}, SPEC, { one: null });   /* 줄 하나만 읽기는 이 목록에만 — 그 줄의 탭들은 제 목록 */
  if (SPEC.lock) m = frozen(m, SPEC.lock); const SEAL = m.seal || "" /* 서버 구성의 shut(조건 잠금)과 다른 말 */, DEEP = SEAL ? Object.assign({}, SPEC, { lock: SEAL }) : SPEC;   /* SEAL = 보기만인 까닭 · DEEP = 그 줄의 탭들도 같이 잠금 */
  if (!BRANCH.isAll() && m.fields.some((f) => f.across)) m = Object.assign({}, m, { fields: m.fields.filter((f) => !f.across) });   /* across = 전체 관에서만 보이는 열(사용 관 — 대표 261226) */
  if (SPEC.branch && BRANCH.isAll()) m = Object.assign({}, m, { fields: m.fields.map((f) => (f.sub && !f.ro ? Object.assign({}, f, { ro: "아래 목록에서 적는 값입니다" }) : f)) });   /* 전체 관의 보조창: 관이 여럿일 수 있어 어느 관의 값인지 목록에서 골라 적음(sub) */
  const ITEMS = optionLists(call), NAMED = new Set(), picks = {}, HERE = SPEC.branch || (() => (window.hadaMe.branches[BRANCH.cur()] || {}).id), H = { call, picks, branch: HERE }, wide = () => !SPEC.branch && BRANCH.isAll(), homeOf = (view) => HOME[view] || (SPEC.homeOf ? SPEC.homeOf(view) : ""), blocked = () => (SPEC.branch ? "" : noAdd());   /* HERE = 이 목록의 관(전체 관의 보조창은 그 줄의 관) */
  if (!SPEC.homeOf) SPEC = Object.assign({ homeOf: () => "" }, SPEC);
  /* NAMED = 옵션 이름이 바뀌면 부를 곳(걸린 필터 · 탭이 따라가게) */
  let RULE = {}, LISTS = {};
  /* 옵션 칸: 선택지 · 고르기 판에서 바로 고치기(손잡이 · ⋯ · 새 값) = 서버의 옵션 목록 한 곳 */
  const option = H.option = (col, key) => ({ opts: () => ITEMS.of(key), edit: (done) => ITEMS.edit(key, shut(LISTS[key]), (from, to) => { if (from !== to) NAMED.forEach((f) => f(col, from, to)); H.STU.swap(col, from, to); if (done) done(from, to); }) });
  /* 줄 고르기 칸: 이름으로 고르고 id 로 저장. 차례가 있는 목록은 그 차례 · 사용을 끈 줄은 고르는 판에만 없음 */
  const nounOf = (view) => view.replace(/목록$/, ""), all = (view) => picks[view] || [];
  const mineOf = (view) => { const b = !wide() && !BR.includes(view) && HERE(); return b ? (x) => { const k = HALL.find((c) => x.cells[c]), t = k ? at(x, k) : ""; return !t || t.includes(b); } : () => true; };   /* 고르는 목록은 어디서나 지금 관의 것만(대표 261224) — 표의 칸 · 필터 칩 · 작은 창이 모두 여기를 거침. 관이 안 적힌 자료(학교 · 과목 …)와 전체 관은 모두 */
  const live = (view) => { const L = all(view).filter((x) => at(x, "사용") !== "false").filter(mineOf(view)); return L.some((x) => x.cells["순서"]) ? L.sort((a, b) => at(a, "순서") - at(b, "순서")) : view === "시즌목록" ? L : L.sort((a, b) => at(a, "이름").localeCompare(at(b, "이름"), "ko", { numeric: true })); };
  function idOf(view, name) {
    if (all(view).some((x) => x.row === name)) return { v: name };   /* 물은 창(form.js)은 이름이 아니라 id 로 고름 */
    const L = all(view).filter((x) => at(x, "이름") === name), n = nounOf(view);
    return L.length === 1 ? { v: L[0].row } : { why: L.length ? "이름이 같은 " + n + josa(n, "이", "가") + " 여럿이라 고를 수 없습니다" : n + " 목록에 없는 " + n + "입니다" };
  }
  /* 줄의 색: 자기 색, 비면 넘겨받은 색(hues.mjs) */
  const colorOf = (list, v) => (ITEMS.of(list).find((x) => x.v === v) || {}).c;
  const HUE = hues({ all, at, option: colorOf, student: (get) => { const x = m.view === "학생목록" ? m : SPEC.at("학생/학생 목록"); return x && x.color ? rowTone(RULE[x.table], (k) => get(k).split(", "), x.color.by, ITEMS.of(x.color.list)) : ""; } }), hue = (view, x) => HUE.of(view, (k) => at(x, k));
  const whoIs = (id) => { const x = all(STUDENTS).find((q) => q.row === id); return x ? { id, name: at(x, "이름"), say: ["학년", "학교"].map((k) => at(x, k)) } : null; };
  /* 고르는 줄들 가운데 이름이 같은 학생: 줄 id → 학년 · 학교 */
  H.twin = (view, L) => { const of = (x) => (view === STUDENTS ? x.row : at(x, "학생id")), M = L.some((x) => view === STUDENTS || x.cells["학생id"]) ? said(L.map((x) => whoIs(of(x))).filter(Boolean)) : new Map(); return (x) => M.get(of(x)) || ""; };
  /* 이어진 값의 표지: 그림 = 사는 메뉴의 아이콘 · 색 = 주인의 색 · 직원 = 사람 동그라미 */
  /* 그 줄의 그림(교재 표지) 주소를 받는 함수 — 그림 칸이 없거나 비면 null. 고르기 창이 줄에 마우스를 올릴 때 부름 */
  H.pic = (x) => { const c = x.cells["그림"], path = c && at(x, "그림"); return !path ? null : () => (/^https:/.test(path) ? Promise.resolve(path) : c.src ? imageLine(call)({ t: c.src.t, id: c.src.id, col: c.src.c }).then((r) => (r.ok ? r.url : "")) : Promise.resolve("")); };
  const face = H.face = (view, x) => { const art = HUE.art(view, (k) => at(x, k)), home = SPEC.icon(homeOf(view)); return { c: hue(view, x), mark: view === "직원목록" ? PERSON : home && (BR.includes(view) ? LOGO : view === SCH ? SLOGO : "") + (art || home), art, icon: at(x, "아이콘") }; };
  const logoOf = (view, name) => (BR.includes(view) ? name : view === SCH && name ? SCHOOL + name : "");
  /* 이어진 자료의 색 · 순서도 고르는 자리에서 고침 · 학년 · 학교는 학교 구분의 색을 같이 씀 */
  const pickEdit = H.pickEdit = (view, done) => {
    const L = live(view), E = rowLooks(call, L, done); if (!["학년목록", "학교목록"].includes(view)) return E;
    const V = ITEMS.edit("school_level", true, () => done && done()), no = (why) => Promise.resolve({ ok: false, why }); return V && { color: (v, c) => { const x = L.find((y) => y.row === v) || L.find((y) => at(y, "이름") === v); return x ? V.color(at(x, "학교구분"), c) : no("목록에 없는 값입니다"); }, order: E ? E.order : () => no("이 목록은 순서를 따로 정하지 않습니다") };
  };
  const UNDER = {};   /* under 로 좁혀 고르는 칸: 마지막으로 좁힌 값(그 영역) — 다른 영역에 같은 이름이 있어도 그 안에서 찾음 */
  function pick(view, col, many) {
    const U = m.fields.find((f) => f.key === col && f.under), idIn = (t) => { if (U && UNDER[col] != null) { const L = all(view).filter((x) => at(x, "이름") === t && at(x, U.under) === UNDER[col]); if (L.length === 1) return { v: L[0].row }; } return idOf(view, t); };
    const meta = (X.meta || {})[view], opts = () => once(picks, view, () => { const L = live(view), two = view === STUDENTS ? H.twin(view, L) : () => ""; return L.map((x) => ({ v: at(x, "이름"), t: at(x, "이름"), ...face(view, x), meta: (meta ? at(x, meta) : "") || two(x) })); });
    const nameOf = (id) => { const x = all(view).find((q) => q.row === id); return x ? at(x, "이름") : ""; };
    return Object.assign({ opts, edit: () => pickEdit(view, () => H.STU.swap(col, null, null)) }, many ? { as: listCodec(nameOf, (t) => idOf(view, t)), by: { name: nameOf, id: (t) => idOf(view, t) } } : { to: idIn, id: (t) => idIn(t).v || "" });
  }
  /* 고를 줄이 그 관의 것만(항목의 pickAt = 그 보기에서 소속 관이 든 열): 관의 줄이면 그 줄의 관, 아니면 지금 관. 닫힌 칸은 모든 줄에서 이름을 찾음 */
  /* 학생의 날짜(등록일)가 지났는지로 갈리는 선택지(split { by 학생 칸, at 그 id 열, of 학생의 보기, col 가르는 날짜, names 목록마다의 이름 }): 아직인 학생이 있으면 lists 의 첫째만, 모두 지났으면 둘째 · 첫째 둘 다(대표 261225 "등록학생은 사후 기록을 위해 등록상담까지"). 학생이 없으면 모두. get(열) = 아직 저장 안 된 값까지 읽는 길 · side = 먼저 고른 쪽(통합일정의 추가 — 그쪽만, 둘째 쪽이면 학생도 지난 학생만) */
  /* 분류 → 세부(HEAD = heads 를 가진 칸): 분류는 저장하지 않음 — 값 = 세부가 든 목록의 자리, 고르면 세부를 그 목록의 첫 값으로(저장 · 되돌리기는 세부만), 세부를 고르면 분류가 따라감(대표 261225) */
  const HEAD = m.fields.find((f) => f.heads), SUB = HEAD && m.fields.find((f) => f.key === HEAD.heads), topOf = (v) => { const n = v ? SUB.lists.findIndex((k) => ITEMS.of(k).concat(ITEMS.off(k)).some((x) => x.v === v)) : -1; return n < 0 ? "" : HEAD.opts[n]; };
  const heads = (k, v) => { if (!HEAD || (k !== HEAD.key && k !== SUB.key)) return null; if (k === SUB.key) return { [HEAD.key]: topOf(v) }; if (!v) return {}; const x = ITEMS.of(SUB.lists[HEAD.opts.indexOf(v)])[0]; return { [SUB.key]: x ? x.v : "" }; };
  const noHead = (v) => (HEAD ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== HEAD.key)) : v);
  const subSave = async (items, back) => { const I = items.map((x, n) => n).filter((n) => items[n].col !== HEAD.key), r = I.length ? await STU.save(I.map((n) => items[n]), back) : { ok: true }; return r.lost ? Object.assign({}, r, { lost: r.lost.map((n) => I[n]) }) : r; };
  const halves = (f, row, get) => {
    if (f.split.head) { const n = HEAD.opts.indexOf(String(get(f.split.head) || "")); return n < 0 ? f.lists : [f.lists[n]]; }
    const Z = f.split, t = String(get(Z.by) || ""), ids = whose && whose.by === Z.at ? [whose.id] : row && t === words(row, Z.by) ? idsOf(cellOf(row, Z.at)) : t.split(", ");
    const L = all(Z.of).filter((x) => ids.includes(x.row) || ids.includes(at(x, "이름"))); return !L.length ? f.lists : L.every((x) => past(Z, x)) ? f.lists.slice().reverse() : f.lists.slice(0, 1);
  };
  const past = (Z, x) => { const d = dayOf(at(x, Z.col)); return !!d && d <= now(); };
  const listsIn = (L, key) => ({ opts: () => L.flatMap((k) => dotted(k, key).opts()), edit: (done) => editor(ITEMS, L, (from, to) => { if (from !== to) NAMED.forEach((f) => f(key, from, to)); H.STU.swap(key, from, to); if (done) done(from, to); }, !!m.fields.find((f) => f.key === key).grow) });
  function narrow(row, col, get = (k) => words(row, k), side = null) {
    const F = m.fields.find((x) => x.key === col), Q = side == null ? null : m.fields.find((x) => x.split && x.split.by), half = () => (Q === F && Q ? [F.lists[side]] : halves(F, row, get)), named = (k, many) => (many && F.split.names ? { group: F.split.names[F.lists.indexOf(k)] } : {});
    if (Q && side && col === Q.split.by) return { opts: () => { const ok = new Set(all(Q.split.of).filter((x) => past(Q.split, x)).map((x) => at(x, "이름"))); return COLS[col].opts().filter((o) => ok.has(o.v)); } };
    if (F && F.split) return { opts: () => { const H2 = half(), L = H2.flatMap((k) => listsIn([k], col).opts().map((o) => Object.assign({}, o, named(k, H2.length > 1)))), v = get(col), was = v && !L.some((o) => o.v === v) && COLS[col].opts().find((o) => o.v === v); return was ? L.concat([was]) : L; },   /* 이미 적힌 값은 다른 쪽 것이어도 보임 */
      /* 두 목록이 함께 나오면: 새 값은 첫 목록에 · 묶음 머리 너머로 끌면 그 목록으로(대표 261225 — 결정 상담-종류-구분선으로-옮기기) */
      edit: () => { const H2 = half(), E = listsIn(H2, col).edit(), E0 = H2.length > 1 && F.split.names && E && E.shift && listsIn(H2.slice(0, 1), col).edit(); return E0 ? Object.assign(E, { add: E0.add, move: (v, g, n) => E.shift(v, F.lists[F.split.names.indexOf(g)], n) }) : E; } };
    const own = X.narrow && X.narrow(row, col); if (own) return own;
    const f = m.fields.find((x) => x.key === col), c = COLS[col];
    if (f && f.under && c && c.opts) { const u = String(get(f.under) || ""), ok = new Set(all(f.pick).filter((x) => at(x, f.under) === u).map((x) => at(x, "이름"))); UNDER[col] = u; return { opts: () => { const had = new Set(); return c.opts().filter((o) => ok.has(o.v) && !had.has(o.v) && had.add(o.v)); } }; }   /* under = 고를 것을 이 줄의 그 열 값이 같은 것으로 좁힘(코스 = 그 영역의 코스) */
    if (!f || !f.pickAt || !c || !c.opts) return null;
    const b = m.table === "branches" ? row.slice(4) : HERE(), ok = new Set(all(f.pick).filter((x) => at(x, f.pickAt).includes(b)).map((x) => at(x, "이름"))); return { opts: () => c.opts().filter((o) => ok.has(o.v)) };
  }
  /* 날짜로 넘기는 메뉴: 지금 보는 하루 · 한 주 · 한 달. 다른 메뉴에 다녀와도 그대로 */
  let held = "", unit = m.nav === "tab" || ONLY ? null : m.nav; const home = unit, now = () => ymd(new Date()); let day = now();
  const rows = { view: m.view, eq: m.idcol || m.self, self: m.self, table: m.table, where: whose ? Object.assign({}, m.where, { [whose.by]: whose.id }) : m.where, range: whose && whose.range, date: m.date, span: unit && span(unit, day), only: ONLY ? { get [ONE[m.view]]() { return ONLY(); } } : whose && m.eqBy && { [m.eqBy]: whose.id }, plans: ONE[m.view] && home !== "day" ? "one" : !!ONE[m.view] || m.view === "출석목록" /* 하루를 보는 오늘 수업은 저장 전 수업까지 모두 */, hold: ONE[m.view] && !ONLY && !whose ? () => (held ? { [ONE[m.view]]: held } : null) : null, branch: HERE, base: () => Object.assign({}, m.set, X.base ? X.base() : {}, whose && m.own ? { [m.own]: m.ownMany ? "{" + whose.id + "}" : whose.id } : {}), tie: whose && m.tie && Object.assign({ id: whose.id }, m.tie), cols: {} };
  /* 보기에 맞춘 기간: 주간 = 한 주 · 월간 = 그 달이 걸친 주 모두 · 그 밖 = 메뉴가 정한 단위 */
  let view = "", calL = null; const DAYS4 = ["주간", "월간", "일정목록", "연간"], lookAt = (v, S) => (DAYS4.includes(v) ? lookOf(v, S) : null), spanAt = (u) => (calL ? frame(calL, day) : span(u, day)), stepAt = (u, n) => (calL ? turn(calL, day, n) : step(u, day, n));   /* 달력으로 보면 기간은 그 보기 설정을 따름(하루 · 4주 …) */
  const termOf = () => { const s = spanAt(unit); return view === "월간" && s.unit === "month" ? { from: span("week", s.from).from, to: span("week", s.to).to, label: s.label } : s; };
  /* 다른 자료로 가는 자리(env.go) — 볼 수 있는 메뉴이고 id 가 있을 때만. 개별 페이지가 없는 메뉴면 여는 쪽(view/set.js)이 그 줄의 보조창을 펼침 */
  /* OUT = 여러 관을 한 번에 보는 메뉴: 줄마다 제 관(go.branch 열)이 있어 어디로 가든 그 관으로 바꾼 다음 엶 */
  const GATHER = !SPEC.lock && (!!m.readonly || !!m.into /* into = 고칠 수 있는 목록이지만 줄을 누르면 이어진 자료의 페이지(클래스의 커리큘럼 → 교재) */) && (m.go || {}).page && !!m.page && m.page !== m.key && !!SPEC.at(m.page);   /* 다른 메뉴의 자료를 모아 보는 메뉴(홈의 오늘 수업) — 줄을 누르면 그 메뉴의 보조창에서 수정 */
  const OUT = (m.go || {}).branch || "", into = (row, to) => { const b = to && !to.branch && (OUT ? cellOf(row, OUT) : SPEC.branch && BRANCH.isAll() ? SPEC.branch() : null); return b ? Object.assign(to, { branch: b }) : to; };   /* 전체 관에서 연 보조창 안의 목록 = 그 관으로(대표 261225 — 「○○에서 수정」이 전체 현황으로 가지 않게) */
  const goOf = H.goOf = (key, id, day) => (!key || !id || !SPEC.at(key) ? null : SPEC.at(key).self ? { key, row: null, tab: "", branch: id } : { key, row: "srv:" + id, tab: "", day });
  const STU = H.STU = serverRows(call, rows); H.mine = (row) => { const v = (k) => cellText(STU.cell(row, k)); return { c: HUE.of(m.view, v), mark: HUE.art(m.view, v) || m.icon }; };   /* 이 메뉴의 줄을 고를 값으로 쓸 때의 표지 */
  const X = own ? own(H) : {};
  const dotted = (list, key) => { const o = option(key, list), f = m.fields.find((x) => x.key === key); return f.dot ? Object.assign(o, { opts: () => ITEMS.of(list).map((x) => Object.assign({ dot: true }, x)) }) : o; };
  /* 숫자를 세어 주는 열(nums): 누르면 그 메뉴를 같은 조건으로 · warn = 0 이 아니면 눈에 띄게 · 합은 서버가 센 것 */
  const NUMS = m.nums || [], numAt = (k) => NUMS.find((n) => n.key === k);
  const COLS = Object.assign(rows.cols, columns(m, { opts: dotted, lists: listsIn, had: (f) => had(f), linked: (f) => !!(f.link && f.at && SPEC.at(f.link)) || (OUT && f.key === headKey(m)) || !!(numAt(f.key) && SPEC.at(numAt(f.key).menu)), pick, more: Object.assign(Object.fromEntries(NUMS.map((n) => [n.key, { warn: !!n.warn }])), X.cols) }));
  const OWNER = ownerOf(m, SPEC.at), kin = (m.path || []).map((p) => p.menu).concat(m.fields.filter((f) => (f.key === headKey(m) && f.key !== m.title)).map((f) => f.link)).map((k) => k && SPEC.at(k)).filter((x) => x && x.key !== m.key).map((x) => x.view).concat(m.fields.filter((f) => f.at && !f.pick && f.link !== m.key).map((f) => homeView(f.link)).filter(Boolean)).filter((v) => v !== "직원목록");   /* 경로 · 첫 열 · 이어진 칸에 그림이 나오는 주인들 */
  /* 탭 대신 한 주씩(weekly.mjs) */
  const wkUnit = "week", WK = !whose && m.weekly, week = () => spanAt(wkUnit), TWIN = WK && SPEC.at(WK.twin), FREE = !!m.weekly && m.weekly.dated === false;   /* FREE = 날짜 없는 한 주 */
  const views = needsOf(m.fields.filter((f) => f.pick && (f.many || !f.ro)).map((f) => f.pick).concat(m.fields.filter((f) => f.grow && f.under).map((f) => (m.fields.find((x) => x.key === f.under) || {}).pick).filter(Boolean) /* 머리에서 더하는 축: 새 줄에 적을 그 탭 값의 id */, m.fields.filter((f) => f.split && f.split.of).map((f) => f.split.of), X.picks || [], PICKS[m.part] || [], Object.values(m.subs || {}).map((P) => P.face && P.face.view).concat(Object.values(m.many || {}).map((P) => P.group && P.group.view)).filter(Boolean), WK ? WK.filters.map((f) => f.view).filter(Boolean) : [])), dyes = needsOf(kin.concat(OWNER ? (OWNER.by && OWNER.view !== "직원목록" ? OWNER.view : needsOf([OWNER.view]).slice(1)) : [])).filter((v) => !views.includes(v)), later = dyes.filter((v) => SLOW.includes(v)), late = m.fields.some((f) => f.pick && f.many && !f.rel);   /* late = 줄을 읽기 전에 고를 줄부터 알아야 함(id 여럿 → 이름) */
  /* dyes = 줄의 색 · 그림을 찾으려고만 읽는 주인들. 그 가운데 오래 걸리는 것(later)은 줄을 먼저 보인 뒤에, 보일 줄이 있을 때만 읽음 */
  const PH = photos(call, { path: (row, k) => cellOf(row, k), src: STU.src, sync: (row) => STU.sync([row]) }), KIN = { staff: FACES, branches: LOGOS, schools: SCHOOLS }[m.table], SHOT = !KIN ? PH : Object.assign({}, PH, Object.fromEntries(["up", "off"].map((k) => [k, (...a) => PH[k](...a).then((r) => { if (r.ok) KIN.load(call); return r; })]))), isPic = (k) => !!COLS[k] && COLS[k].input === "사진";
  function load() {
    if (m.self && wide()) return Promise.resolve({ ok: true, rows: [], cols: [] });
    const take = (L) => Promise.all(L.map((v) => pickOf(v, HERE()).then((r) => { picks[v] = r && r.ok ? r.rows : []; if (v === "직원목록") FACES.take(call, picks[v]); if (v === "관목록" && r && r.ok) LOGOS.take(call, r.rows); if (v === SCH && r && r.ok) SCHOOLS.take(call, r.rows); }))), got = take(views.concat(dyes.filter((v) => !later.includes(v))));
    return Promise.all([late ? (STU.warm(), got.then(STU.read)) : STU.read(), slice("옵션항목"), rules(), got]).then(([r, o, ru]) => {
      if (!r.ok) return r; if (r.rows.length && later.length) take(later).then(STU.redraw);
      if (m.view === SCH) SCHOOLS.take(call, r.rows.map((row) => ({ row, cells: { 이름: STU.cell(row, "이름"), 로고: STU.cell(row, "로고") } })));
      RULE = ru.tone; LISTS = ru.lists; ITEMS.take(o && o.ok ? o.rows : []); if (X.took) X.took();
      const names = Object.keys(COLS).filter((k) => !r.rows.length || r.names.includes(HEAD && k === HEAD.key ? SUB.key : k));
      const say = (n) => { const v = (r.sum || {})[n.key]; return { label: n.name, text: v == null ? "" : Number(v).toLocaleString("ko-KR") + (n.unit || ""), hot: !!n.warn && Number(v) > 0 }; };
      return { ok: true, nums: m.sum ? NUMS.map(say) : null, rows: r.rows, cols: names.map((k) => { const c = COLS[k], p = (!c.ro || c.sub) && m.fields.find((f) => f.key === k).pick; return Object.assign({ key: k }, c, p && all(p).length && (c.link || !all(p).some((x) => x.cells["순서"])) ? { kind: nounOf(p) } : {}, r.locked.includes(HEAD && k === HEAD.key ? SUB.key : k) && !c.ro && !c.sub ? LOCK() : {}); }).concat(JOIN.map((j) => ({ key: j.key, label: j.name, input: "고르기", multi: true, hidden: true, extra: true, ro: "학생의 수강에서 정해지는 값이라 여기서 바꿀 수 없습니다", opts: j.opts }))) };
    });
  }
  /* 못 고치는 칸의 거를 값 = 지금 줄에 있는 것(합반 이름은 가운뎃점에서 나눔) · 얼굴은 그 자료의 것 */
  function had(f) { const v = homeView(f.link), L = STU.rows().flatMap((row) => words(row, f.key).split(v === "클래스목록" ? /, | · / : ", ")).filter(Boolean); return [...new Set(L)].sort((a, b) => a.localeCompare(b, "ko", { numeric: true })).map((t) => { const x = v && all(v).find((y) => at(y, "이름") === t); return Object.assign({ v: t, t, c: "없음" }, x && face(v, x)); }); }
  /* 다른 보기로 이어진 열(시간표의 수강학생) — 처음에는 숨겨 두고 필터 칩으로 씀 */
  const WH = WK && { val: (row, k) => words(row, k), has: (id) => STU.rows().includes("srv:" + id), id: (row) => row.slice(4), at, all, field: (k) => m.fields.find((f) => f.key === k), week: FREE ? () => ({ from: now(), to: "9999-12-31" }) : week, more: (f, id) => { const x = f.face && all(f.face).find((q) => q.row === id), w = x && f.face === STUDENTS && whoIs(id); return x ? Object.assign({}, face(f.face, x), { meta: w ? [w.say[1], w.say[0]].filter(Boolean).join(" ") : "" }) : null; } }, JOIN = WK ? WK.filters.filter((f) => typeof f !== "string").map((f) => linked(WH, f)) : [], joinOf = (k) => JOIN.find((j) => j.key === k);
  const val = (row, k) => (HEAD && k === HEAD.key ? topOf(String(STU.val(row, SUB.key) || "")) : joinOf(k) ? joinOf(k).ids(row) : isPic(k) ? PH.url(row, k) : STU.val(row, k)), words = (row, k) => (joinOf(k) ? joinOf(k).names(row) : String(val(row, k)));
  /* 줄 아이콘: 모양 = 이 메뉴 아이콘 · 색 = 주인의 색(hues.mjs) — 주인이 없는 자료는 자기 색 → 세부 종류의 색 → 초록(대표 261223) */
  const tone = m.tone || TONE;
  const hint = Object.assign(look(m), { lines: NUMS.map((n) => n.key) }), own1 = (row) => HUE.of(m.view, (k) => cellOf(row, k)), kindTone = (row) => hint.kind && (optsOf(hint.kind).find((x) => x.v === words(row, hint.kind)) || {}).c;
  /* 직원 자신의 줄 = 사람 동그라미(줄-아이콘 결정) — 직원 목록과 직원 페이지를 여는 곳 모두 */
  const isStaff = [m, SPEC.at(m.page)].some((x) => x && ["직원목록", "전체직원"].includes(x.view));   /* 전체직원 = 직원 목록 메뉴가 아직 꺼져 있어도 사람 */
  const nameOf = (row) => { const t = words(row, m.title); return (COLS[m.title] || {}).multi ? t.split(", ").join(" · ") : t; }, NM = m.named || {}, labelOf = (row) => (NM.by ? words(row, NM.by) : "");
  /* named = 이름 짓는 법(시간표): 구분 → 클래스가 하나면 클래스명 → 여럿이면 '세션', 뒤에 (요일) 시작시간. 아직 아무것도 안 적었으면 비움 */
  const tail = (row) => NM.add.map((k) => { const q = /^\((.+)\)$/.exec(k), v = words(row, q ? q[1] : k); return v && q ? "(" + v + ")" : v; });
  const titleOf = (row) => { if (!m.named) return nameOf(row); const t = words(row, m.title), head = labelOf(row) || (t.includes(", ") ? NM.many : t); return head && [head, ...tail(row)].filter(Boolean).join(" "); };   /* 이름이 여럿인 줄(합반 시간표)은 가운뎃점 — 수업일정의 이름과 같게(넘김 뒤 91) */
  /* 머리의 아이콘을 누름(대표 261224): 클래스 = 아이콘 고르기(비우면 영역의 아이콘) · 학교 = 로고 그림 올리기 */
  const markCol = { [SCH]: "로고", "클래스목록": "아이콘", "영역목록": "아이콘", "라이브러리목록": "아이콘" /* 프로그램만 고름(아래 rowIcon) */ }[m.view] || "";   /* 영역 = 과목 메뉴의 영역 탭(대표 261226) */
  function faceEdit(row, el, notice) {
    const told = (r) => { if (!r.ok) notice(r.why); };
    if (m.view !== SCH) return iconPop(el, { v: cellOf(row, markCol), none: m.view === "클래스목록" ? "영역의 아이콘으로" : "기본 아이콘으로" }, (k) => { const x = { row, cells: { 색: STU.cell(row, "색"), 아이콘: Object.assign({}, STU.cell(row, markCol)) } }, E = rowLooks(call, [x]); if (E && E.icon) E.icon(row, k).then((r) => { told(r); return STU.sync([row]); }); });
    const f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.addEventListener("change", () => { if (f.files[0]) SHOT.up(row, markCol, f.files[0]).then(told); }); f.click();
  }
  const rowIcon = (row) => ({ pic: BR.includes(m.view) ? LOGOS.of(cellOf(row, "관id") || row) : m.view === SCH ? SCHOOLS.of(row) : "", edit: markCol && !SEAL && (m.view !== "라이브러리목록" || words(row, "종류") === "프로그램") && (STU.cell(row, markCol) || {}).src ? (m.view === SCH ? "학교 로고 올리기" : "아이콘 바꾸기") : "", face: isStaff ? words(row, m.title) : "", ...(ownIs && ownIs.view !== "직원목록" ? { icon: HUE.artBy(ownIs.view, cellOf(row, headIs.at)) || ownIs.icon, tone: kinTone(ownIs, cellOf(row, headIs.at)) } : { icon: HUE.art(m.view, (k) => cellOf(row, k)) || SPEC.icon(HOME[m.view]) || m.icon, tone: toneOf(m.weekly && words(row, m.title).includes(", ") ? "회색" /* 클래스가 여럿인 시간표 = 달력 블록과 같은 회색 */ : !OWNER ? own1(row) || kindTone(row) || "초록" : (!OWNER.by ? own1(row) : OWNER.view === "직원목록" ? "파랑" : HUE.by(OWNER.view, cellOf(row, OWNER.by))) || "회색") }) });   /* 제목이 이어진 값(출결 · 보강의 학생)이면 줄 아이콘도 그 자료의 것 — 표 첫 열과 같이(대표 261225) */
  /* 댓글: 이 메뉴의 정보 묶음에 댓글 부품이 있으면 — 피드의 글 밑과 보조창이 같은 방 */
  const TALK = "댓글", roomOf = (host, o, full) => talk(host, { at: ROOM(m.table, o.row.slice(4)), count: Number(cellOf(o.row, "댓글수")) || 0, me: o.me, notice: o.notice, full }), talks = !!m.table && (m.sections || []).some((s) => (s.part || []).includes(TALK));
  const branch = HERE, me = () => [].concat((window.hadaMe || {}).staff || [])[0] || "";
  /* 고르기 판에 없는 이름 = 그 메뉴의 표에 한 줄 더함(처음 값은 그 메뉴의 make.start). 관의 칸이면 그 관에 */
  async function newOf(row, col, name) {
    const F = m.fields.find((f) => f.key === col), view = F.pick, M = SPEC.at(F.link); if (!M) return { ok: false, why: "추가할 수 있는 메뉴가 없습니다" };
    const cf = (k) => M.fields.find((f) => f.key === k) || {}, st = Object.entries((M.make || {}).start || {}).map(([k, x]) => [cf(k).c, x === "today" ? ymd(new Date()) : x && x.is]).filter(([c, x]) => c && x != null);
    const r = await call({ op: "create", branch: m.table === "branches" ? row.slice(4) : branch(), items: [{ t: M.table, values: Object.assign(Object.fromEntries(st), { [cf(M.title).c]: name }) }] }).catch(() => null); if (!r || !r.ok) return { ok: false, why: say(r ? r.why : "net") };
    const now = await pickOf(view, HERE()); if (now && now.ok) { picks[view] = now.rows; if (view === "직원목록") FACES.take(call, now.rows); } return { ok: true };
  }
  const { inside, can } = boxes(m, SPEC, (row) => goTo(row)), peek = Object.assign((row, to) => inside(row, to), { can, base: (row) => ({ key: m.key, row }) });
  /* 다른 자료의 탭에 끼운 목록(학생의 상담 · 수강의 출결)에서 연 줄 = 그 메뉴의 보조창 그대로. 탭의 표에서는 뺀 주인 열(학생)도 보조창에는 있음(대표 261225 "같은 페이지인데 그럼 둘다 동일하게") */
  const whole = whose && SPEC.at(m.key) && ((row, to) => inside(row, to || into(row, { key: m.key, row, tab: "", day: dayAt(row) })));
  /* 물을 창(form.js)의 재료 */
  const HF = { list: (key) => ITEMS.of(key), edit: (key) => ITEMS.edit(key, shut(LISTS[key]), (from, to) => { if (from !== to) NAMED.forEach((f) => f(null, from, to)); }), face, twin: H.twin, pickEdit: (view) => pickEdit(view), go: (key, id) => { if (SPEC.at(key)) location.hash = "#/" + key + "/srv:" + id; }, get me() { return me(); }, async rows(view, range) { const r = await call(Object.assign({ op: "slice", name: view }, range ? { range, month: range.from.slice(0, 7), branch: branch() } : {})).catch(() => null); if (!r || !r.ok) return null; if (!range) picks[view] = r.rows; await Promise.all(needsOf([view]).filter((v) => v !== view && !picks[v]).map((v) => slice(v).then((q) => { picks[v] = q && q.ok ? q.rows : []; }))); return r.rows.filter(mineOf(view)); } };
  const MX = { call, id: (row, k) => cellOf(row, k), sync: (row) => STU.sync([row]), branch, lists: all, face };   /* 칸 격자 부품들의 재료 */
  const subs = Object.assign(talks ? { [TALK]: { key: TALK, draw: (host, o) => roomOf(host, o, true) } } : {}, Object.fromEntries(Object.entries(m.subs || {}).map(([k, P]) => [k, partList(k, P, { call, H: HF, branch, cell: (row, k) => cellOf(row, k), sync: (L) => STU.sync([].concat(L).filter((r, i) => !i || STU.rows().includes(r))), watch: (f) => STU.watch(f), face: (view, id) => { const x = all(view).find((q) => q.row === id); return linkMark({ icon: (x && HUE.art(view, (k) => at(x, k))) || SPEC.icon(homeOf(view)), tone: toneOf((x && hue(view, x)) || "회색") }); }, logo: (name) => linkMark({ icon: SPEC.icon("설정/학원정보"), tone: toneOf("파랑"), logo: name }) })])), cellParts(MX), manyParts(m.many, MX), X.subs); if (SEAL) Object.keys(subs).filter((k) => k !== TALK).forEach((k) => { subs[k] = Object.assign({}, subs[k], { lock: SEAL }); });   /* 댓글은 값이 아니라 말이라 어디서나 적음 */
  const jobs = actJobs(m.acts, { STU, call, H: HF, branch }).concat((!SEAL && X.jobs) || []);
  /* 추가할 때의 처음 값(make.start) · 다른 항목을 따라가는 값 · 겹침 알림(same) · 창구 말로 추가(op) */
  const MK = m.make || {}, need = m.need || [], follow = Object.fromEntries(Object.entries(MK.start || {}).filter(([k, x]) => x && x.of && COLS[k]).map(([k, x]) => [k, x.of]));
  const dayNow = () => (WK && FREE ? now() : WK ? (week().from > now() ? week().from : now()) : !unit || (now() >= rows.span.from && now() <= rows.span.to) ? now() : spanAt(unit).from);
  function fit() {
    const V = when ? { [m.date]: dayNow().replace(/-/g, ".") } : {}, name = () => { const x = all("직원목록").find((q) => q.row === me()); return x ? at(x, "이름") : ""; };
    Object.entries(MK.start || {}).forEach(([k, x]) => { const c = COLS[k], v = c && (!c.ro || c.sub) ? startOf(x, c, { me: name, day: dayNow() }) : ""; if (v !== "") V[k] = v; }); Object.entries(follow).forEach(([k, of]) => { if (V[of]) V[k] = V[of]; }); Object.keys(V).forEach((k) => { if (COLS[k] && COLS[k].snap) V[k] = COLS[k].snap(V[k]); }); return HEAD && V[SUB.key] ? Object.assign(V, heads(SUB.key, V[SUB.key])) : V;
  }
  const twin = MK.same && ((row) => { const get = (r) => MK.same.map((k) => words(r, k)), mine = get(row); return mine.every(Boolean) && STU.rows().some((r) => r !== row && get(r).join("|") === mine.join("|")) ? "같은 " + MK.same.map((k) => COLS[k].label).join(" · ") + "의 " + m.noun + josa(m.noun, "이", "가") + " 이미 있습니다" : ""; });
  const adder = MK.op && { name: MK.name || m.noun + " 추가", why: () => ((MK.fields || []).some((f) => f.key === "branch") && BRANCH.list().length ? "" : blocked()) /* 관을 창에서 고르면 전체 관에서도 추가 */, open: (o) => askForm(HF, Object.assign({ fields: MK.fields, title: MK.name || m.noun + " 추가", note: MK.note, label: "추가", numbers: true, of: () => "", day: dayNow() }, o, { run: async ({ v }) => { const r = await call(Object.assign({ op: MK.op, branch: branch() }, MK.args, v)).catch(() => null); if (r && r.ok) o.done(); return r && r.ok ? r : { ok: false, why: say(r ? r.why : "net") }; } })) };
  /* 읽기만 하는 자리의 추가(관 추가) = 물을 칸을 창에서 적어 그 표에 한 줄. 관이 늘면 앱이 관 목록을 다시 읽음 */
  const asked = m.readonly && MK.ask && need.length ? MK.ask.map((k) => m.fields.find((f) => f.key === k)).filter(Boolean).map((f) => Object.assign({}, f, { need: need.includes(f.key), start: (MK.start || {})[f.key] })) : null;
  /* 수업 하나에서 여러 학생 것을 한꺼번에(menus/issue.js). 수업 페이지의 탭이면 그 수업 */
  const issue = MK.issue && issuer(MK.issue, { call, form: HF, branch, noun: m.noun, lesson: () => (whose && whose.by === "수업id" && whose.range ? { id: whose.id, day: whose.range.from } : null) });
  const newOne = asked && { name: MK.name, why: () => "", open: (o) => askForm(HF, Object.assign({ fields: asked, title: MK.name, note: MK.note, label: "추가", of: () => "" }, o, { run: async ({ v }) => { const r = await call({ op: "create", items: [{ t: m.table, values: Object.fromEntries(Object.entries(v).map(([k, x]) => [asked.find((f) => f.key === k).c, x])) }] }).catch(() => null); if (!r || !r.ok) return { ok: false, why: say(r ? r.why : "net") }; if (m.table === "branches") window.dispatchEvent(new CustomEvent("hada-branches", { detail: ((r.made || [])[0] || {}).id })); o.done(); return r; } })) };
  /* 많이 고르기를 새 줄과 한 번에 저장하는 메뉴(시간표)의 추가 = 칸을 적고 고름(한 요청). 고른 것에서 나오는 칸(first)은 묻지 않음 — 시간표의 클래스는 고른 학생에서 나옴(서버 저장소 docs/결정/제품/같은시간-여러클래스-블록.md) */
  const NEW = m.table && !m.readonly && Object.values(m.many || {}).find((P) => P.save.make), block = NEW && { name: MK.name || m.noun + " 추가", why: blocked, open(o) {
    const N = manyNew(NEW, MX, whose && whose.id), F = [...new Set((MK.ask || need).concat(Object.keys(MK.start || {}), Object.keys(o.at0 || {})))].map((k) => m.fields.find((f) => f.key === k)).filter((f) => f && COLS[f.key] && !COLS[f.key].ro && (f.at || f.key) !== NEW.first).map((f) => Object.assign({}, f, { need: need.includes(f.key), start: (MK.start || {})[f.key] }));
    return askForm(HF, Object.assign({ fields: F, title: block.name, label: "추가", of: () => "", day: dayNow(), subs: [N.part] }, o, { run: async ({ v }) => { const r = await N.save(Object.fromEntries(Object.entries(v).map(([k, x]) => [F.find((f) => f.key === k).c, x]))); if (r.ok) o.done(); return r; } }));
  } };
  /* 칩 → 조건(chipIs). 모두 같은 항목의 값이면 그 항목의 이름 · 색 */
  const CH = m.chipIs ? (m.chips || []).filter((k) => m.chipIs[k]) : [], CH1 = CH.filter((k) => m.chipIs[k].is && !m.chipIs[k].and), chCol = CH1.length && CH1.every((k) => m.chipIs[k].col === m.chipIs[CH1[0]].col) && CH.every((k) => CH1.includes(k) || m.chipIs[k].any) ? m.chipIs[CH1[0]].col : "";   /* any = 여러 항목을 보는 칩(정리 필요) — 이름 · 색을 정할 때는 빼고 봄 */
  /* chipBy = 그 열의 값마다 칩 하나(관 = 볼 수 있는 관 모두) */
  const chips = m.chipBy ? { name: COLS[m.chipBy].label, list: () => BRANCH.list().map((b) => ({ v: b.name, t: b.name, kind: "관", c: "파랑", mark: LOGO + SPEC.icon("설정/학원정보"), when: { col: m.chipBy, is: [b.name] } })) } : CH.length ? { name: COLS[chCol] ? (COLS[chCol].input === "체크" ? "상태" : COLS[chCol].label) : "구분", list: () => CH.map((k) => ({ v: k, t: k, c: (chCol && m.chipIs[k].is && optsOf(chCol).find((x) => x.v === m.chipIs[k].is[0]) || {}).c || "없음", when: m.chipIs[k] })) } : null;
  const badge = m.badge && m.fields.find((f) => f.key === m.badge), rowState = badge && ((row) => { const v = words(row, m.badge); return v ? { t: v, c: (optsOf(m.badge).find((x) => x.v === v) || {}).c } : null; });
  /* 정보 줄 단추(⟳)는 항목이 적은 부품 이름으로 */
  const acts = Object.fromEntries(m.fields.filter((f) => !SEAL && f.part && COLS[f.key] && (X.acts || {})[f.part]).map((f) => [f.key, X.acts[f.part](f.key)]));
  jobs.filter((j) => j.at && COLS[j.at]).forEach((j) => { (acts[j.at] = acts[j.at] || { list: [] }).list.push(j); });   /* 항목 줄에 글자 단추로 보일 일(acts 의 at) — 그 줄에 맞는 것 하나 */
  const info = (place) => { const G = groups(m, place, subs); return Object.assign(G, { hide: G.hide.concat(JOIN.map((j) => j.key)), acts }); }, parts = WK ? [] : cuts(m).filter((t) => BRANCH.isAll() || !t.use || t.use.includes(HERE())) /* 지금 관에서 사용하지 않는 영역 · 과목의 탭은 뺌(설계 203 사용 관) */, FULL = (whose && SPEC.at(m.key)) || m, ofs = pages(FULL, SPEC.at).filter((p) => SPEC.all || !p.wait);
  const cellOf = (row, k) => cellText(STU.cell(row, k)), dayAt = (row) => (m.date ? dayOf(cellOf(row, m.date)) : "");
  /* 그 메뉴를 이 줄로 거른 채 엶(시즌 → 시간표): 한 주씩 넘기는 메뉴면 그 필터 칩에 */
  const sifted = (row) => { const G = m.go || {}, x = G.self && G.by && SPEC.at(G.menu), f = x && x.weekly && x.fields.find((q) => q.at === G.by); return f ? { key: x.key, row: null, tab: "", day: dayOf(cellOf(row, "시작")), five: { [f.key]: [words(row, m.title)] } } : null; };
  const goTo = (row) => toWay(row) || (SEAL && SPEC.at(m.key) && row.startsWith("srv:") ? into(row, { key: m.key, row, tab: "", day: dayAt(row) }) : null), toWay = (row) => { const by = sifted(row); if (by) return by; const G = m.go || {}, to = way(FULL, SPEC.at, row, (k) => cellOf(row, k)) || (OUT && G.menu && !G.by ? { key: SPEC.at(G.menu) ? G.menu : "", row: null, tab: "" } : null); /* 여러 관을 보는 메뉴의 관 줄 = 그 관으로 들어가 그 메뉴 */ return to && !(whose && to.key === whose.key && to.row === whose.row) ? into(row, Object.assign(to, { day: dayAt(row) })) : null; };
  /* 이동경로의 앞 마디 · 아랫줄의 소속(서버 구성 path): 볼 수 있는 메뉴이고 id 가 있으면 그 개별 페이지로, 아니면 글자만 */
  const markOf = (row, k) => { const f = m.fields.find((y) => y.key === k), v = f && f.link && (homeView(f.link) || (SPEC.at(f.link) || {}).view); return v ? { icon: HUE.artBy(v, f.at && idsOf(cellOf(row, f.at))[0]) || SPEC.icon(f.link), tone: toneOf(HUE.by(v, f.at && idsOf(cellOf(row, f.at))[0]) || (BR.includes(v) ? "파랑" : "회색")), logo: logoOf(v, cellOf(row, k)) } : null; };   /* 못 고치는 이어진 값의 표지 */
  const kinTone = (x, id) => (x.view === "직원목록" ? TONE : toneOf(HUE.by(x.view, id) || "회색"));
  const node = (row, p) => { const to = p.menu && SPEC.at(p.menu), id = p.by && cellOf(row, p.by); return { label: p.col ? words(row, p.col) : "", icon: to && id ? HUE.artBy(to.view, id) || to.icon : "", tone: to && kinTone(to, id), go: goOf(p.menu, id, dayAt(row)) }; };
  const trail = (row) => (m.path ? m.path.map((p) => node(row, p)).filter((x) => x.label) : [{ label: m.key.split("/")[0], up: true }]).concat({ label: words(row, m.title) }).map((x, i, L) => (i && i === L.length - 1 && x.label === L[i - 1].label ? { label: (m.sub || []).map((k) => words(row, k)).find((s) => s && s !== x.label) || x.label } : x));   /* 앞 마디와 같은 말이면 아랫줄 값(수업 = 일시) */
  /* 그 칸이 가리키는 자료들 [갈 자리 | null] — 이름과 같은 차례. 항목의 link · at, 항목에 없으면 이동경로의 마디. 고친 값을 보내는 중이면 고른 이름에서 id 를 앎 */
  /* 이름마다 뒤에 붙는 글(항목의 with = 같은 차례의 글이 든 열 — 소속 관 뒤의 직책): { 이름: 글 } */
  /* 이 목록에 이름이 같은 다른 학생이 있으면 이름 뒤에 학년 · 학교(대표 261224). 학생 목록에는 학년 열이 있어 붙이지 않음 */
  let TW = {}, SY = {}; STU.watch(() => { TW = {}; SY = {}; }); const isStu = (f) => !!(f && f.at && f.link && f.link !== m.key && homeView(f.link) === STUDENTS && m.view !== STUDENTS);
  const twinAt = (k) => TW[k] || (TW[k] = twins(STU.rows().flatMap((row) => { const f = m.fields.find((x) => x.key === k); return idsOf(cellOf(row, f.at)).map(whoIs); }).filter(Boolean)));
  const sayAt = (k) => SY[k] || (SY[k] = said(STU.rows().flatMap((row) => { const f = m.fields.find((x) => x.key === k); return idsOf(cellOf(row, f.at)).map(whoIs); }).filter(Boolean)));   /* 학생 칸 옆의 흐린 글 = 학교 학년(모두) */
  const headTwin = m.fields.find((f) => f.key === m.title && isStu(f)) || m.fields.find(isStu), titleNow = (row) => { const t = titleOf(row), id = t && headTwin && cellOf(row, headTwin.at), x = id && twinAt(headTwin.key).get(id), n = x && whoIs(id).name; return x && (t === n || t.startsWith(n + " · ")) ? n + " · " + x + t.slice(n.length) : t; };   /* 학생으로 시작하는 제목만(수강 = 학생 · 클래스) */
  const notesOf = (row, k) => { const f = m.fields.find((y) => y.key === k); if (isStu(f)) { const M = sayAt(k); if (!M.size) return null; const L = idsOf(cellOf(row, f.at)).filter((id) => M.has(id)).map((id) => [whoIs(id).name, M.get(id)]); return L.length ? Object.fromEntries(L) : null; } const c = f && f.with && STU.cell(row, f.with); if (!c) return null; const L = c.items || [], ids = idsOf(cellOf(row, k)); return Object.fromEntries(ids.map((id, i) => { const x = all(f.pick).find((q) => q.row === id); return [x ? at(x, "이름") : "", String((L[i] || {}).v || "")]; }).filter((x) => x[0] && x[1])); };
  function linksOf(row, k) {
    const f = m.fields.find((x) => x.key === k); if (f && f.open) return !words(row, k) ? [] : [{ run: (notice) => openLink(call, Object.assign({ op: f.open.op, branch: branch() }, Object.fromEntries(Object.entries(f.open.args).map(([a, c]) => [a, cellOf(row, c)]))), notice) }];
    const p = f && f.link ? null : (m.path || []).find((x) => x.col === k), c = COLS[k]; if (p) return [node(row, p).go].filter(Boolean); if (OUT && f && !f.link && k === headKey(m)) return [goTo(row)].filter(Boolean);
    const n = numAt(k); if (n) return words(row, k) !== "" && SPEC.at(n.menu) ? [into(row, { key: n.menu, row: null, tab: "", only: n.when ? { label: n.name, when: n.when } : null })] : [];
    if (!f || !c || !c.link) return [];
    const v = STU.busy(row, k) && c.tie ? words(row, k).split(", ").map((n) => c.tie.id(n).v).filter(Boolean).join(", ") : STU.busy(row, k) && c.multi && c.as.to ? c.as.to(words(row, k)).v : STU.busy(row, k) && c.id ? c.id(words(row, k)) : cellOf(row, f.at), day = c.input === "날짜" ? dayOf(cellOf(row, k)) : dayAt(row);
    return idsOf(v || "").map((id) => into(row, goOf(f.link, id, day)));
  }
  const subOf = (row) => (m.sub || []).flatMap((k) => { const L = linksOf(row, k), w = words(row, k), t = COLS[k] && COLS[k].kind === "금액" && /^-?\d+$/.test(w) ? Number(w).toLocaleString("ko-KR") + "원" : w; return (L.length > 1 ? t.split(/ · |, /) : [t]).map((label, i) => ({ label, go: L[i] || null })); }).filter((x) => x.label && x.label !== titleNow(row));   /* 타이틀과 같은 말은 되풀이하지 않음(이름이 클래스인 수업) */
  /* 표 첫 열의 표지 = 그 열이 다른 자료(주인)면 주인 메뉴의 아이콘 */
  /* 켜기 전에 한 번 묻는 체크(항목 sure { title, note, ok }): 그만두면 옛 값 그대로 · 저장되면 같은 칸이 켜져 있던 줄도 다시 읽음(하나만 켜지는 값) */
  const SURE = Object.fromEntries(m.fields.filter((f) => f.sure).map((f) => [f.key, f.sure]));
  async function sureSave(items, back) {
    const x = back ? null : items.find((q) => SURE[q.col] && q.v === true); if (!x) return STU.save(items, back);
    const Q = SURE[x.col], was = STU.rows().filter((row) => row !== x.row && STU.val(row, x.col) === true);
    if (!(await ask({ title: Q.title, sub: [words(x.row, m.title), Q.note].filter(Boolean).join(" · "), ok: Q.ok }))) return { ok: false, why: "", lost: items.map((_, n) => n) };
    const r = await STU.save(items); if (r.ok) await STU.sync([x.row].concat(was)); return r;
  }
  const headIs = m.fields.find((f) => f.key === headKey(m)), ownIs = headIs && headIs.link && SPEC.at(headIs.link);   /* 첫 열이 이어진 값(출결의 학생)이면 제목이어도 그 자료의 아이콘 — 대표 261225 */
  /* 개별 페이지의 탭: 정보 · 이 줄의 것만 담은 다른 메뉴의 표 */
  /* 일정 탭의 추가: 그 메뉴(상담 · 운영일정)의 추가 창을 이 주인의 것으로 */
  const dayAdds = (p, row) => p.adds.map(({ menu, by }) => { let s = null; return { key: menu.key, label: menu.name, icon: menu.icon, form: () => (s = s || serverList(menu, SPEC.own[menu.key], SPEC, { by, id: row.slice(4) })) }; });
  const asideTab = (key, label, D) => D && { key, label, panel: D.title === label ? Object.assign({}, D, { title: "" }) : D };   /* 보조창의 정보 옆에 부품 하나를 그리는 탭(구성의 side · 글로 온 panel) */
  /* 보조창에만 있던 부품 탭(구성의 side)은 개별 페이지에도 같은 이름의 탭으로 — 같은 페이지는 어디서 열어도 똑같이(대표 261224). 페이지에서만 보이는 탭(변경이력) 앞에 놓음 */
  const SIDE = (m.side || []).map((x) => { const t = asideTab("side:" + x.name, x.name, subs[x.part]), M = (x.more || []).map((k) => subs[k]).filter(Boolean); return t && M.length ? Object.assign(t, { panel: [t.panel].concat(M) }) : t; }).filter(Boolean);   /* more = 같은 탭 아래에 이어 놓는 부품(수업의 학습기록 아래 과제 · 테스트, 대표 261226) */
  const withSide = (T) => { if (!T.length || !SIDE.length) return T; const n = T.findIndex((t) => t.alone), at = n < 0 ? T.length : n; return T.slice(0, at).concat(SIDE, T.slice(at)); };
  const itemTab = (p) => Object.assign({ key: p.key, label: p.label }, p.alone && { alone: true }, p.info ? INFO : TABLE, p.wait ? { wait: true } : p.days ? { spec: (row) => dayList(p.days, DEEP, { by: p.by, id: row.slice(4), adds: SEAL ? [] : dayAdds(p, row) }, { call, branch }) } : p.menu ? { spec: (row) => { const d = dayAt(row); return serverList(p.menu, SPEC.own[p.menu.key], DEEP, { by: p.by, id: row.slice(4), row, key: m.key, range: d ? { from: d, to: d } : null }); } } : {});
  /* 추가할 수 있는가: 서버가 꼭 있어야 할 칸을 알려 주고 · 그 칸을 모두 여기서 적을 수 있고 · 늘 거는 조건의 값을 새 줄에 넣을 수 있을 때 */
  const adds = m.add !== false && (!whose || m.own || m.tie) && m.table && need.length && need.every((k) => COLS[k] && !COLS[k].ro) && Object.keys(m.where || {}).every((k) => k === "not" || m.set || (COLS[k] && COLS[k].c));
  /* 달력 블록의 색으로 쓸 칸 값의 색 이름 — 값이 여럿이거나 비면 "" · 체크는 켬 · 끔 두 색(시간표의 보강 = 수업 구분의 보강 · 정규 색) */
  const paint = (row, k) => { const own = m.fields.find((f) => f.key === k); if (own && own.link && own.at && !COLS[k].opts) return HUE.by(homeView(own.link), idsOf(cellOf(row, own.at))[0]) || ""; const V = words(row, k).split(", ").filter(Boolean); if (COLS[k].input !== "체크") return V.length === 1 ? (optsOf(k).find((x) => x.v === V[0]) || {}).c : ""; const on = val(row, k) === true; return m.weekly && /^보강/.test(k) ? colorOf("lesson_event_kind", on ? "보강" : "정규") : on ? "파랑" : "회색"; };
  const optsOf = (k) => { const c = COLS[k], L = c && c.opts; return ((typeof L === "function" ? L() : L) || []).map((x) => (typeof x === "object" ? x : { v: x })); };
  /* 등록(대표 261226): 주인(클래스)의 탭에서 다른 메뉴의 줄(교재)을 눌러 넣고 뺌 — 구성의 enroll { menu 고를 메뉴, at 이 목록에서 그 줄의 id 열, same 주인과 같아야 하는 열(영역), t · own · c 새 줄의 표 · 주인 칸 · 고른 것 칸 }. 보드(view/page.js)가 받아 「등록」 단추로 씀 */
  const EN = whose && !SPEC.lock && !SEAL && m.enroll && SPEC.at(m.enroll.menu) && SPEC.at(whose.key) ? m.enroll : null; let POOL_LIST = null, POOL_OWNER = null;
  const pool = EN && { name: EN.name || "등록", by: EN.same || "", list: () => POOL_LIST || (POOL_LIST = serverList(SPEC.at(EN.menu), SPEC.own[EN.menu], DEEP)), idOf: (row) => idsOf(cellOf(row, EN.at))[0] || "",
    same: async () => { if (!EN.same) return ""; POOL_OWNER = POOL_OWNER || serverList(SPEC.at(whose.key), SPEC.own[whose.key], DEEP); const r = await POOL_OWNER.load(); return r && r.ok ? String(POOL_OWNER.text(whose.row, EN.same) || "") : ""; },
    add: async (id) => { const r = await call({ op: "create", branch: branch(), items: [{ t: EN.t, values: { [EN.own]: whose.id, [EN.c]: id } }] }).catch(() => null); return r && r.ok ? { ok: true } : { ok: false, why: say(r ? r.why : "net") }; } };
  const mapped = m.part === "과목지도" && !whose && m.table && !m.readonly, GR = { edits: mapped, branch, val: words, id: cellOf, at, lists: all, opts: (k) => optsOf(k).map((x) => x.v), tone: (k, v, c) => toneOf(c || (optsOf(k).find((x) => x.v === v) || {}).c) }, grid = GRIDS[m.part] && GRIDS[m.part](GR);
  const when = COLS[m.date] && !COLS[m.date].ro && COLS[m.date].input === "날짜";
  /* 자기 칸이 없는 조건 값(휴가 종류의 단위) = 지금 고른 줄(구성의 sets)에서 바로 — 아직 저장 전인 줄도 같게 */
  const pull = (get) => (k) => { const f = !COLS[k] && m.fields.find((x) => x.pick && x.sets && x.sets[k]); if (!f) return get(k); const x = all(f.pick).find((q) => at(q, "이름") === get(f.key)); return x ? at(x, f.sets[k]) : ""; };
  /* 고르면 다른 칸도 채움(구성의 sets · clears) — 시즌 → 기간. 저장과 되돌리기는 한 묶음 */
  const fills = (k, v) => { const T = heads(k, v); if (T) return T; const f = m.fields.find((x) => x.key === k); if (!f || !f.sets) return {}; if (!v) return Object.fromEntries((f.clears || []).map((c) => [c, ""])); const x = all(f.pick).filter(mineOf(f.pick)).find((q) => at(q, "이름") === v); return !x ? {} : Object.fromEntries(Object.entries(f.sets).map(([c, from]) => [c, dayOf(at(x, from)).replace(/-/g, ".")])); };
  return {
    key: m.key, title: m.name, icon: m.icon, tone, noun: m.noun, cuts: parts.map((c) => Object.assign({ count: counts(m.key, c.label) }, TABLE, c)), tabs: [Object.assign({ key: "list", label: m.name }, TABLE)],
    load, text: (row, k) => (joinOf(k) ? words(row, k) : val(row, k)), value: val, save: X.save || (Object.keys(SURE).length ? sureSave : HEAD ? subSave : STU.save), show: STU.show, unshow: STU.unshow, preview: STU.preview, trash: STU.trash, restore: STU.restore, watch: (f) => { const A = [STU.watch(f), PH.watch(f)].concat(BR.includes(m.view) ? [LOGOS.watch(() => f([]))] : m.view === SCH ? [SCHOOLS.watch(() => f([]))] : []); return () => A.forEach((x) => x()); }, photo: SHOT, newOf, narrow, inside: m.inside || GATHER ? inside : whole || false, peek, self: !!m.self, renamed: (f) => { NAMED.add(f); return () => NAMED.delete(f); },
    make: adds && !m.self && !block ? Object.assign({ need, free: (k, get) => { const f = m.fields.find((x) => x.key === k); return !!f && !!f.when && !condOf(f.when, now())(pull(get)); }, unit: m.unit, fills, add: (L) => STU.add(L.map(noHead)), sync: STU.sync, why: blocked, fit, follow, twin, ask: MK.ask, name: MK.name, seek: FOUND[MK.find] && finder(MK.find, { call, form: HF, noun: m.noun }) }, X.make) : null, adder: m.add === false ? null : issue || (block && SPEC.at(m.key) ? block : null) || adder || newOne, chips, sort: m.sort, todo: m.todo, get bare() { return !BRANCH.list().length; }, empty: m.self && wide() ? "관을 하나 골라 주세요" : m.empty, help: m.help,
    /* 요일만 있는 줄(시간표): 달력에서는 보는 기간의 그 요일마다, 색 = 클래스(여럿이면 회색) */
    fills, pull, free: FREE, paint, ...(m.weekly && { daysOn: (row, w) => (whose && Object.entries(m.weekly.past || {}).some(([k, V]) => V.includes(words(row, k))) ? [] : daysOn(m.weekly, words, row, w)), about: (row) => { const V = words(row, m.title).split(", ").filter(Boolean); const lab = labelOf(row) || (V.length > 1 && NM.many); /* 클래스가 여럿이면 「세션」, 클래스명은 둘째 줄(대표 261224) */ return { title: lab || nameOf(row), more: [lab && nameOf(row), ...["강사", "강의실"].map((k) => COLS[k] && words(row, k))].filter(Boolean).join(" · ") }; } }),
    /* 그 주부터 시간 수정(서버 splitTimetable): 그 주보다 먼저 시작한 줄이면 서버가 줄을 가르고 한 줄기로 묶음 — need(줄) 갈라야 하는가 · go(줄, { 열: 값 }) · undo(새 줄 id) */
    split: WK && WK.split && !FREE ? { need: (row) => { const a = dayOf(cellOf(row, WK.period[0])); return !!a && a < week().from; },
      go: (row, V) => call({ op: WK.split.op, id: String(row).replace(/^srv:/, ""), week: week().from, values: Object.fromEntries(Object.entries(V).filter(([k]) => WK.split.cols[k]).map(([k, v]) => [WK.split.cols[k], k === "요일" ? "일월화수목금토".indexOf(v) : v])) }).catch(() => ({ ok: false, why: "연결을 확인해 주세요" })),
      undo: (id) => call({ op: WK.split.op, id, undo: true }).catch(() => ({ ok: false, net: true, why: "연결을 확인해 주세요" })) } : null,
    weekly: WK && Object.assign(weekly(WK, WH), { twin: TWIN ? { key: TWIN.key, name: TWIN.name } : null }),
    span: WK ? { get unit() { return week().unit || wkUnit; }, fit(v, S) { const was = JSON.stringify(week()); calL = lookAt(v, S); return JSON.stringify(week()) !== was; }, now: week, day: () => day, label: () => week().label, go(n) { day = typeof n === "string" ? n : n ? stepAt(wkUnit, n) : now(); } } : unit && { get unit() { return (calL && rows.span.unit) || unit; }, now: () => rows.span, day: () => day, label: () => rows.span.label, go(n) { day = typeof n === "string" ? n : n ? stepAt(unit, n) : now(); rows.span = termOf(); }, wide(from, to) { rows.span = { from, to, label: "" }; } /* 요약 화면이 여러 달을 한 번에 읽을 때만 — 읽은 뒤 go 로 되돌림 */, fit(v, S) { const was = JSON.stringify(rows.span); view = v; calL = lookAt(v, S); unit = { "주간": "week", "월간": "month", "일정목록": "month", "연간": "year", "교차": home === "day" ? "month" : home }[v] || home; rows.span = termOf(); return JSON.stringify(rows.span) !== was; } }, expand: (row) => !!toWay(row), goTo, fix: SEAL && SPEC.at(m.key) ? SPEC.at(m.key).name + "에서 수정" : "",
    /* 목록에 없는 줄(저장 전 수업 · 다른 기간)도 그 줄의 페이지를 열 수 있게 같이 읽음 → 다시 읽어야 하는가 */
    hold: rows.hold ? (row) => { const id = row.slice(4); if (held === id || STU.rows().includes(row)) return false; held = id; return true; } : null,
    axes: (get) => Object.fromEntries(m.fields.filter((f) => f.grow && f.pick && f.under && COLS[f.key] && !COLS[f.key].ro).map((f) => { const U = m.fields.find((x) => x.key === f.under), u = () => String(get(f.under) || ""); return [f.key, { t: f.grow.table, name: f.name || f.key, keep: true, own: () => { const x = U && U.pick && all(U.pick).find((q) => at(q, "이름") === u()); return x ? { [f.grow.by]: x.row } : null; }, rows: () => all(f.pick).filter((x) => at(x, f.under) === u() && at(x, "사용") !== "false").sort((a, b) => at(a, "순서") - at(b, "순서")).map((x) => ({ id: x.row, name: at(x, "이름"), ord: Number(at(x, "순서")) })) }]; })),   /* 보드의 머리에서 바로 더하는 축(항목의 grow { table, by }) — get(열) = 지금 탭의 값 */
    axisTool: mapEdit({ call, lists: all, at, branch, form: HF }), pool, first: m.first,
    groupBy: m.groupBy, views: rowViews(m), every: every(m), viewFrom: parts.length ? null : m.viewFrom, grid, face: FACE[m.view], gridLink: LINK[m.part], gridTool: mapped ? mapEdit({ call, lists: all, at, branch, form: HF }) : null, hint, talk: talks ? roomOf : null, loose: (m.sub || []).filter((k) => !COLS[k]).map((key) => ({ key, label: key, input: "글", ro: LOCK, loose: true })), owner: headKey(m) !== m.title, cover: m.image && ((row) => { const v = val(row, m.image); return /^(https?|blob):/.test(v) ? v : ""; }), unit: m.unit, drop: m.table && !m.readonly && !m.keep ? { label: "삭제", sub: "휴지통으로", done: "휴지통으로 이동했습니다" } : null,
    jobs, est: X.est, rowTitle: titleNow, titleNote: (row) => { const t = titleOf(row), id = t && headTwin && cellOf(row, headTwin.at), x = id && sayAt(headTwin.key).get(id); return x && t === whoIs(id).name && !twinAt(headTwin.key).get(id) ? x : ""; },   /* 제목이 학생 이름 그대로일 때 그 옆의 흐린 글 = 학교 학년(이름이 같은 학생은 제목에 이미 붙음) */
    rowSub: (row) => subOf(row).map((x) => x.label).join(" · "), rowSubs: subOf, trail, rowIcon, faceEdit, markOf, notesOf, follow: !!m.follow, linksOf, tag: !!m.tag, leadIcon: ownIs && ((row) => ({ face: ownIs.view === "직원목록" ? words(row, headIs.key) : "", icon: HUE.artBy(ownIs.view, cellOf(row, headIs.at)) || ownIs.icon, tone: kinTone(ownIs, cellOf(row, headIs.at)) })), rowState,
    aside: info("panel"), side: SIDE.concat(m.fields.filter((f) => f.doc && COLS[f.key]).slice(0, 1).map((f) => ({ key: "doc", label: "기록", doc: f.key }))), item: Object.assign({ tabs: m.self ? [Object.assign({ key: "info", label: ((m.tabs || [])[0] || { name: "정보" }).name }, INFO)] : withSide(ofs.map(itemTab)) }, info("page")),
  };
}
