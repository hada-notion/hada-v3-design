// 서버가 준 메뉴 구성 → 열 선언 · 정보 묶음 · 탭(계산만 — 그리기 · 창구 없음).
//   columns(m, o) → { 보기의 열: 열 선언 } 서버 차례대로. o = { opts(목록, 열) → 옵션 칸에 얹을 { opts, edit }, lists([목록], 열) 여러 목록을 이은 것, linked(항목) → 누르면 갈 메뉴를 볼 수 있는가, pick(보기, 열) → 줄 고르기 칸에 얹을 { opts, to, id … }, more { 열: 얹을 값 } 화면이 가진 것(붙여 넣기 이름 · 부품) }
//   groups(m, 자리, subs) → { groups, hide } 정보 줄의 묶음과 거기 두지 않는 열. 자리 = panel(보조창) | page(개별 페이지) · subs { 부품 이름: 딸린 목록 선언 }
//   cuts(m) → [{ key, label, 조건(core/cond.mjs) }] 목록의 탭(조건으로 나눔) · pages(m, at) → 개별 페이지의 탭 · way(m, at, 줄, 칸 값) → ⤢ 가 가는 곳 · calViews(m) → 캘린더로 그릴 보기 · sheets(m) → 탭마다 보기가 따로인 메뉴의 탭
//   모르는 입력기 · 종류면 그것만 빼고 나머지는 그대로 만든다 · 모르는 부품은 { wait 이름 }(그 자리에 준비 중)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 145 · 146
import { KINDS as TEXTS } from "../inputs/text/logic.mjs";
import { KINDS } from "../board/logic.mjs";
import { snapDay } from "../core/span.mjs";
import { glyph } from "../icons/glyphs.mjs";
import { byName } from "../inputs/color/own.mjs";
import { listCodec } from "../server/rows.mjs";
import { seen } from "../server/menu-spec.mjs";

const AUTO = /^자동으로/;   /* 읽기만 하는 까닭 글 — 저절로 정해지는 값은 계산 표지 */
const THERE = "그 관으로 들어가서 고칩니다";   /* 여러 관을 한 번에 보는 자리(readonly) */
const LATER = "아직 화면에서 바꿀 수 없습니다", ABOVE = "이어진 자료의 값이라 여기서는 보기만 합니다 · 이름을 누르면 그 자료가 열립니다";   /* 입력기 · 저장 길이 준비 중인 칸 */
const STAMP_W = 180;   /* 날짜 + 시각이 다 보이는 폭 */
/* 입력기 이름 → 그 입력기에 넘길 값(없음 = 모르는 종류) */
const INPUT = {
  "글": (f) => (f.kind === "비율" ? { kind: "숫자", as: "rate" } : !f.kind || TEXTS.includes(f.kind) ? { kind: f.kind, unit: f.unit } : DATE(f)),
  "긴글": () => ({}), "색": (f) => Object.assign({ as: byName }, f.no && { no: f.no }), "체크": () => ({ as: "bool" }),
  "날짜": (f) => DATE(f),
  "시각": () => ({ input: "날짜", kind: "시각", as: "clock" }), "파일": (f) => (f.c ? { input: "사진", square: !!f.square, round: !!f.round } : { input: "글", as: "file", ro: LATER }),   /* 표에 칸이 있는 파일 = 그림 칸(server/photos.js) · 그 밖은 이름만 보임 */
  /* 못 고치는 고르기 = 서버가 준 이름 글 그대로 */
  "고르기": (f, o) => (f.list ? o.opts(f.list, f.key) : f.lists ? o.lists(f.lists, f.key) : f.opts ? free(f, o, fixed(f.opts, !!f.many, f.tone, f.dot, f.blank)) : f.rel ? tied(f, o) : f.pick && (f.many || !f.ro) ? o.pick(f.pick, f.key, !!f.many) : f.ro ? Object.assign({ input: "글" }, o.had && { sift: () => o.had(f) }) : null),   /* 거를 때는 지금 줄에 있는 값에서 고름(sift) */
};
const DATE = (f) => (!f.kind || f.kind === "날짜" ? { input: "날짜", kind: "날짜", as: "day" } : f.kind === "달" ? { input: "날짜", kind: f.kind, as: "month" } : f.kind === "날짜시각" ? { input: "날짜", kind: f.kind, as: "stamp", w: STAMP_W } : null);
function tied(f, o) { const t = tieOf(f); if (!t || !f.pick) return { input: "글", multi: undefined, as: undefined }; const p = o.pick(f.pick, f.key, true); return { opts: p.opts, edit: p.edit, as: undefined, tie: Object.assign({}, t, p.by) }; }
/* 값이 정해진 고르기. 요일은 차례(0 일 ~ 6 토)가 저장 값 */
const DAYS = "일월화수목금토";
/* 값은 고정이어도 색 · 순서는 옵션 목록(colors)에서 읽고 고침 — 시스템이 색을 정하는 것은 상태(dot)뿐(대표 261224). 요일은 차례가 저장 값이라 색만 */
const call = (x) => (typeof x === "function" ? x() : x);
function free(f, o, b) {
  if (!f.colors || f.dot) return b; const g = o.opts(f.colors, f.key), all = () => call(g.opts) || [], day = !!b.as, at = (L, v) => { const i = L.findIndex((x) => x.v === v); return i < 0 ? L.length : i; };
  return Object.assign({}, b, {
    opts: () => { const L = all(), R = b.opts.map((x) => { const y = L[at(L, x.v)]; return y && y.c ? Object.assign({}, x, { c: y.c }) : x; }); return day ? R : R.sort((p, q) => at(L, p.v) - at(L, q.v)); },
    edit: () => { const E = call(g.edit); if (!E) return null; return { color: E.color, order: (vs) => { let n = 0; return day ? Promise.resolve({ ok: false, why: "요일은 순서를 바꿀 수 없습니다" }) : E.order(all().map((x) => (vs.includes(x.v) ? vs[n++] : x.v))); } }; },   /* 이 칸에 안 보이는 값은 제자리에 */
  });
}
/* blank = 비었을 때 대신 보일 값(시간 없음) — 회색 조각, 필터에서도 고름 */
function fixed(opts, many, tone = [], dot, blank) {
  const o = { opts: opts.map((v, i) => Object.assign({ v, t: v }, tone[i] && { c: tone[i] }, dot && { dot: true })).concat(blank ? [{ v: blank, t: blank, c: "회색" }] : []) }; if (blank) o.blank = blank; if (opts.join("") !== DAYS) return o;
  const id = (t) => (opts.includes(t) ? { v: String(opts.indexOf(t)) } : { why: "고를 수 없는 요일입니다" }), name = (v) => opts[v] || v;
  /* 요일은 어디서나(고르기 창 · 칸) 월~일 차례로, 같은 요일은 한 번(대표 261224) */
  const L = listCodec(name, id), nth = (d) => (DAYS.indexOf(d) + 6) % 7;
  o.opts = o.opts.filter((x) => opts.includes(x.v)).sort((a, b) => nth(a.v) - nth(b.v)).concat(o.opts.filter((x) => !opts.includes(x.v)));
  return Object.assign(o, many ? { as: Object.assign({}, L, { as: (t) => [...new Set(L.as(t).split(", "))].sort((a, b) => nth(a) - nth(b)).join(", ") }) } : { as: { as: name, to: id } });
}
const STAFF = "직원/직원 목록", isWho = (f) => ["작성자", "쓴사람"].includes(f.key) || f.link === STAFF || f.pick === "직원목록";
/* 이음 표에 따로 저장하는 칸(rel) → [이 줄의 id 칸, 이은 것의 id 칸] */
const TIE = { record_students: ["record_id", "student_id"] }, tieOf = (f) => TIE[f.rel] && { t: f.rel, own: TIE[f.rel][0], to: TIE[f.rel][1] };
const PASS = ["c", "at", "max", "lock", "via" /* 내려온 값(잠긴 칸)에서 고칠 수 있는 자료로 가는 이음 칸 이름 — 서버 menu-base.mjs withVia */, "when", "sub", "pair", "ex", "sets", "clears", "open", "rest", "once", "solo", "split", "heads", "doc", "rate"];   /* solo { is, say } = 한 줄만 가질 수 있는 값(원장): 다른 줄에 고르면 앞 줄은 비워지고, 가진 줄은 직접 못 바꿈 · split = 다른 칸에 따라 갈리는 선택지(학생의 날짜 앞뒤 · 위 분류 — server-list.js narrow) · heads = 저장하지 않고 그 칸(세부)에서 읽는 분류 · rest = 묶음 머리에서 한꺼번에 누르면 빈 줄만 채움(출결 — 이미 적은 지각 · 결석을 덮지 않음) · once { 글 } = 추가할 때만 고름(저장된 줄에서는 이 글로 알림) · open = 누르면 서버에 물어 새 창으로 여는 칸(보고서 링크 — server-list.js linksOf) · ex = 빈 값일 때 흐리게 보일 글(정보 줄 · 추가 창 — 대표 261224) · sub = 이 값은 그 딸린 목록에서 고침(표에서 열면 보조창의 그 목록으로) */
export function columns(m, o) {
  const out = {}, more = o.more || {}, lead = headKey(m);
  seen(m.fields).forEach((f0) => {
    const f = m.readonly && !f0.ro && !f0.edit ? Object.assign({}, f0, { ro: THERE }) : f0.save || f0.fold ? Object.assign({}, f0, { ro: LATER }) /* 서버에 따로 저장하는 칸(수강료 확정 · 조정) — 화면의 저장 길은 재무 차례에 */ : f0.link && AUTO.test(f0.ro) ? Object.assign({}, f0, { ro: ABOVE }) : f0;
    let own = INPUT[f.input] && INPUT[f.input](f, o); if (!own) return;
    const c = Object.assign({ label: f.name, input: f.input }, f.many ? { multi: true, as: "list" } : {}, own);
    PASS.forEach((k) => { if (f[k] != null) c[k] = f[k]; });
    if (f.ro || (f.rel && !c.tie)) { c.ro = f.ro || LATER; delete c.edit; if (f.ro && AUTO.test(f.ro)) c.roKind = "자동"; if (f.dot && c.input === "고르기") c.peek = true; }   /* 못 고치는 상태 칸도 누르면 어떤 상태가 있는지 열어 봄(대표 261223) */
    if (f.snap) c.snap = (v) => snapDay(f.snap, v);   /* 주 · 달 하나를 가리키는 날짜 — 어느 날을 골라도 그 주 월요일 · 그 달 1일 */
    if (f.open || (o.linked && o.linked(f))) c.link = true;   /* 다른 자료를 가리키는 칸 = 밑줄 글 · 누르면 그 자료로 */
    if (isWho(f) && !(f.key === lead && f.link === m.page)) c.who = true;   /* 직원 이름 = 앞에 사람 동그라미 */
    if (f.add && f.pick && !c.ro) c.make = { kind: f.pick.replace(/목록$/, "") };   /* 없으면 그 자리에서 추가(server-list.js newOf) */
    if (f.off) c.hidden = true; if (f.input === "고르기" || (m.groupBy || []).some((g) => g.col === f.key)) c.groups = true;   /* 첫 열이어도 다른 자료를 고르는 칸(학생 · 클래스 · 직원)은 되풀이되므로 묶을 수 있음 — 글로 적는 제목만 뺌(대표 261224) */
    if (f.key === lead) { c.lead = true; c.pinned = true; }
    out[f.key] = Object.assign(c, more[f.key]);
  });
  return out;
}
/* 표의 고정 첫 열 = 서버가 고정한(lock) 첫 항목(주인), 없으면 제목 열. 제목(title)은 항목에 없을 수 있음 = 표에는 없고 머리 · 목록 줄에만(대표 261223, 서버 판 157) */
export const headKey = (m) => { const F = seen(m.fields); return ((m.head && F.find((f) => f.key === m.head)) || F.find((f) => f.lock) || F.find((f) => f.key === m.title) || F[0] || {}).key; };
const here = (place) => (x) => !x.place || x.place === place;
export function groups(m, place, subs) {
  const F = seen(m.fields).filter(here(place)).filter((f) => !f.doc) /* 본문 = 보조창의 「기록」 탭(menus/server-list.js side) */, S = seen(m.sections).filter(here(place)); if (!S.length && m.readonly) return { groups: [{ title: "", cols: F.map((f) => f.key), subs: [] }], hide: [] };   /* 묶음 없이 온 읽기만 하는 자리 = 항목 모두 한 묶음 */
  const G = S.map((s) => ({ title: s.name, cols: F.filter((f) => f.section === s.key).sort((a, b) => (a.seq || 0) - (b.seq || 0)).map((f) => f.key), subs: (s.part || []).map((p) => (!subs[p] ? { key: p, wait: p } : subs[p].title === s.name ? Object.assign({}, subs[p], { title: "" }) : subs[p])) }));   /* 묶음 제목과 같은 이름은 한 번만 */
  const on = new Set(G.flatMap((g) => g.cols));
  return { groups: G, hide: (m.fields || []).map((f) => f.key).filter((k) => !on.has(k)) };
}
/* 줄을 그리는 보기(표 · 목록 · 카드 · 갤러리 · 피드) — 서버가 적은 차례대로, 첫째가 처음 보기. self(지금 관 한 줄)는 목록을 그리지 않아 볼 것이 없음 */
const CALS = ["월간", "주간", "일정목록"];   /* 줄을 날짜에 놓는 보기(view/cal-part.js) — 날짜 열이 있는 메뉴만 */
const GRID = { "과목지도": "격자", "출석부": "교차표" };   /* 본문 부품이 그리는 보기(menus/grids.js) */
/* 다섯 묶음을 다 고를 수 있는 목록(대표 261224) — 줄을 표로 그리는 메뉴. 제 본문 부품이 있는 메뉴(과목 지도 …)와 한 줄뿐인 메뉴는 서버가 적은 보기만 */
export const every = (m) => !m.self && (!m.part || !!m.weekly) && rowViews(m).includes("표");
export const rowViews = (m) => ((!m.self && m.views) || ["표"]).filter((v) => v === "표" || v === "보드" || KINDS[v] || (m.part && v === GRID[m.part]) || (CALS.includes(v) && (m.weekly ? v === "주간" : !!m.date) && m.fields.length > 0));
/* 줄 보기의 처음 자리에 쓸 힌트: date 때 · state 상태 · body 본문 · who 쓴 사람 · kind 세부 · off 취소 표시 · sub 작은 글 · cal 달력의 자리 { date 시작 날 · to 끝 날 · s · e 시각 · title · more } · look 서버가 정한 처음 자리(board/logic.mjs) */
export function look(m) {
  const F = seen(m.fields).filter((f) => !f.off && !f.heads && f.key !== headKey(m)), sub = m.sub || [], key = (test) => (F.find(test) || {}).key || "", time = (f) => f.input === "날짜" || f.input === "시각" || f.kind === "날짜";
  const state = m.badge || key((f) => f.dot || f.key === "상태") || key((f) => f.input === "고르기" && f.opts && !f.many), who = key((f) => isWho(f) && !f.many), chip = (f) => f.input === "고르기" && !f.pick && !f.many && (f.list || f.lists || f.opts);
  const isDay = (f) => f.input === "날짜" || f.kind === "날짜", sorts = (m.sort || []).map((x) => x.col), day = (m.weekly && "요일") || m.date || key((f) => f.input === "날짜" && sub.includes(f.key)) || key((f) => isDay(f) && sorts.includes(f.key)) || key((f) => isDay(f) && f.kind === "날짜시각") || key(isDay), T = F.filter((f) => f.input === "시각"), cal = day && Object.assign({ date: day, to: key((f) => f.input === "날짜" && /^(끝|종료)/.test(f.key) && f.key !== day), s: (T[0] || {}).key, e: (T[1] || {}).key, title: m.title, more: "" }, (m.look || {})["캘린더"]);
  return { look: m.look, trayBy: m.trayBy || "", cal, sub, state, who, date: key((f) => time(f) && sub.includes(f.key)) || (m.nav !== "day" && m.date) || "", body: key((f) => f.input === "긴글"), kind: key((f) => chip(f) && f.key !== state), off: key((f) => f.input === "체크" && f.key === "취소") };
}
/* 지금 그릴 수 있는 보기가 있는가: 줄을 주는 보기 + 항목 + 표. 탭으로 나눈 메뉴는 조건을 아는 탭이, 날짜 메뉴는 거를 날짜 열이 있어야 */
export const drawable = (m) => !!m.view && m.fields.length > 0 && rowViews(m).length > 0 && (m.self ? true : m.nav === "tab" ? cuts(m).length > 0 || !seen(m.tabs).length || (!!m.readonly && seen(m.tabs).length === 1) : ["day", "week", "month"].includes(m.nav) && !!m.date);
export const cuts = (m) => seen(m.tabs).filter((t) => t.col || t.period).map((t) => Object.assign({}, t, { label: t.name }));
const inputOf = ([input = "글", kind, more] = []) => Object.assign({ input }, kind ? { kind } : {}, more);
/* 탭에 적힌 보기의 모양(표지 · 자리 · 주간 · 배지)은 메뉴의 것보다 먼저 */
const seem = (p, x = {}) => Object.assign({}, p.image && { image: p.image }, p.weekly && { weekly: p.weekly }, p.badge && { badge: p.badge }, p.date && { date: p.date }, p.look && { look: Object.assign({}, x.look, p.look) });
const ONCE = "추가할 때만 고릅니다 · 바꾸려면 삭제하고 다시 추가해 주세요";
/* 메뉴가 없는 자료(탭의 view + cols + names + inputs [입력기, 유형]) → 표 하나의 메뉴 구성. 보기만이고, 탭에 table 이 있으면 puts { 열: 서버 칸 } 에 든 열은 고침 · own(주인 칸) 또는 rel(이음 표)과 need 가 있으면 추가 · picks { 열: [고를 보기, id 열] } */
const sheet = (m, p) => Object.assign(seem(p), p.go ? { page: p.go[0], go: { page: true, by: p.go[1] }, into: true } : {}, p.enroll ? { enroll: p.enroll } : {} /* go [메뉴, id 열] = 줄을 누르면 그 메뉴의 개별 페이지(클래스의 커리큘럼 → 교재) */, p.table ? { table: p.table, own: p.own, tie: tieOf({ rel: p.rel }), need: p.need, set: p.set, make: p.make, sort: p.sort, unit: p.unit } : {}, { key: m.key + "/" + p.key, name: p.name, icon: glyph(p.icon) || m.icon, tone: m.tone, noun: p.noun || p.name, nav: "tab", view: p.view, views: p.views, where: p.where, title: p.cols.includes(p.title) ? p.title : p.cols.includes("제목") ? "제목" : p.cols[0], sections: [{ key: "기본", name: "기본" }].concat(p.talk ? [{ key: "댓글", name: "댓글", part: ["댓글"] }] : []), tabs: [], pages: [],
  fields: p.cols.map((k, i) => Object.assign({ key: k, name: (p.names || {})[k] || k, section: "기본", seq: i }, inputOf((p.inputs || {})[k]), (p.puts || {})[k] ? { c: p.puts[k] } : { ro: p.why || LATER }, (p.picks || {})[k] && { input: "고르기", pick: p.picks[k][0], at: p.picks[k][1] }, (p.once || []).includes(k) && { once: ONCE }, (p.links || {})[k] && { link: p.links[k][0], at: p.links[k][1] })) });
/* 여는 메뉴를 주인 하나의 것으로: 주인 열은 빼고 · 탭으로 나누지 않고 · 늘 거는 조건에 주인을 더함(값은 줄을 열 때) */
function owned(x, by, drop = []) {   /* drop = 주인을 보면 아는 다른 열(수강 페이지의 학생 · 클래스) */
  const mine = x.fields.filter((f) => f.at === by || f.key === by), gone = mine.map((f) => f.key).concat(drop), fields = x.fields.filter((f) => !gone.includes(f.key));
  return Object.assign({}, x, { fields, tabs: [], pages: [], groupBy: null, head: fields.some((f) => f.key === x.title) ? x.title : "", title: gone.includes(x.title) ? headKey({ fields }) : x.title, sub: (x.sub || []).filter((k) => !gone.includes(k)), need: x.need && x.need.filter((k) => !gone.includes(k)), own: (mine.find((f) => f.c) || {}).c, ownMany: !!(mine.find((f) => f.c) || {}).many, tie: tieOf(mine.find((f) => f.rel) || {}) });
}
/* 일정 탭에서 추가할 수 있는 메뉴들(탭의 add) — 이 주인을 가리키는 칸을 주인으로 삼음 */
const whoAdds = (m, p, at) => (Array.isArray(p.add) ? p.add : []).map((k) => { const x = at(k), f = x && x.table && x.fields.find((q) => q.link === m.key && (q.c || q.rel)), by = f && (f.at || f.key); return by && { menu: owned(x, by), by }; }).filter(Boolean);
/* alone(구성의 solo 묶음 · only "page") = 개별 페이지에만 있고 보조창의 탭에는 없음(변경이력, 대표 261225) */
/* m 의 탭 → [{ key, label, info 정보 탭 | menu 표로 열 메뉴 구성 + by 주인 id 열 | wait 아직 못 그림 }]. at(메뉴 key, off) → 볼 수 있는 메뉴 구성(없으면 그 탭을 뺌). 탭에 ready 가 있으면 메뉴가 꺼져 있어도 그 탭은 엶 */
/* say { 글 } = 고치는 곳이 다른 메뉴인 탭: 새 줄은 적고, 저장된 줄은 보기만(누르면 글) · 삭제 · 줄 단추 없음, 딸린 목록도 보기만 */
const kept = (y, say) => Object.assign(y, { keep: true, seal: say, acts: (y.acts || []).filter((a) => a.blocks) /* 추가에 이어지는 일(수강의 시간표)만 남김 — 수강 추가는 학생에서 하므로(대표 261226) */, subs: Object.fromEntries(Object.entries(y.subs || {}).map(([k, { add, edit, drop, ...P }]) => [k, Object.assign(P, { why: say }, add && { forms: add.fields } /* 열의 꼴(날짜 · 금액)은 그대로 */)])), fields: y.fields.map((f) => (f.c && !f.ro && !f.once ? Object.assign({}, f, { once: say }) : f)) });
/* 통째로 보기만 하는 한 벌(값은 처음 생긴 단계에서만 — 대표 261225): 다른 메뉴에서 이름을 눌러 연 보조창. 추가 · 삭제 · 줄 단추 없음, 원본 구성은 그대로 둠 */
export const frozen = (m, say) => kept(Object.assign({}, m, { add: false, fields: m.fields.map((f) => (f.once ? Object.assign({}, f, { once: say }) : f)) }), say);
export const pages = (m, at) => seen((m.pages || []).concat(m.solo || [])).map((p) => {
  const T = Object.assign({ key: p.key, label: p.name }, p.only === "page" && { alone: true }), x = p.open ? at(p.open, !!p.ready) : p.view && (p.cols || []).length ? sheet(m, p) : null; if (p.key === "page:정보") return Object.assign(T, { info: true }); if (p.open && !x) return null;
  const y = x && Object.assign({}, x, { views: p.views || x.views }, seem(p, x), p.add === false && { add: false }, p.first && { first: p.first } /* 처음 필터 { 열: [값] } — 저장한 적 없는 보기의 처음 꼴(클래스의 진도 탭 = 진행 중만, 대표 261226) */, p.eq && { eqBy: p.by }, p.open && p.title ? { title: p.title } : {}, p.open && p.sub ? { sub: p.sub } : {}, p.open && p.need ? { need: p.need, make: p.make } : {}, p.open ? { nav: ["day", "week", "month"].includes(x.nav) ? (m.nav === "tab" ? "month" : "tab") : "tab" } : {});   /* 끼운 날짜 메뉴 = 한 달씩 · 주인이 날짜 하나짜리(수업 회차)면 넘길 것이 없음 */
  if (y && p.say) kept(y, p.say);
  if (y && p.by && !y.fields.length && p.open && rowDays(y).length) return Object.assign(T, { days: y, by: p.by, adds: whoAdds(m, p, at) });   /* 항목 없이 통합캘린더를 읽는 메뉴 = 일정만 거름(menus/day-list.js) */
  return y && p.by && drawable(Object.assign({}, y, { tabs: [] })) ? Object.assign(T, { menu: p.open ? Object.assign(owned(y, p.by, p.drop), p.own && { own: p.own }) : y, by: p.by }) : Object.assign(T, { wait: true });
}).filter(Boolean);
/* ⤢ 가 가는 곳: { key 메뉴, row 그 개별 페이지의 줄, tab, open 거기서 보조창으로 펼 줄 } 또는 null(갈 곳이 없음 · 볼 수 없는 메뉴). cell(칸) → 그 줄의 값 */
export function way(m, at, row, cell) {
  const G = m.go || {}, key = G.page ? m.page || m.key : G.menu, id = G.page && !G.by ? row : !G.self && G.by && cell(G.by) && "srv:" + cell(G.by), to = key === m.key ? m : key && at(key); if (to && to.self && key !== m.key) return { key, row: null, tab: "" }; if (!to || !id) return null;   /* self = 그 관의 한 줄이 바로 펼쳐지는 메뉴 */
  const P = pages(to, at); if (!P.length) return null;
  const tab = G.tab && P.find((p) => p.label === G.tab || p.key === "page:" + G.tab); return { key, row: id, tab: tab && !tab.info ? tab.key : "", open: tab && tab.menu ? row : null };
}
/* 일정의 원본이 있는 곳: { to 갈 자리, name 메뉴 이름, icon 그 자료의 메뉴 아이콘 } 또는 null. e = cal/source.mjs 의 일정 · whole = 다른 분류의 원본 메뉴를 아는 메뉴의 key */
export function originOf(m, at, e, whole) {
  const row = "srv:" + e.src.id, from = (m.go || {}).from || {};
  if (e.src.t === m.table) { const to = !e.plan && way(m, at, row, e.cell); return to ? { to: Object.assign(to, { day: e.from }), name: to.key === m.key ? m.noun + " 페이지" : at(to.key).name } : null; }
  const T = at(from[e.top] || from[e.sub] || (((at(whole) || {}).go || {}).from || {})[e.top]); return T && T.key !== m.key ? { to: { key: T.key, row: T.table === e.src.t && !e.plan && drawable(T) && pages(T, at).length ? row : null, day: e.from }, name: T.name, icon: T.icon } : null;
}
/* 일정을 누르면 열 자료 = 보조창으로 펼 자리 또는 null. 어느 자료인지는 서버가 줄마다 정해 줌(door — 서버 저장소 doors.mjs · 대표 261225 일정 바로 열기), 이 메뉴의 목록에만 있는 줄이면 이 메뉴.
     저장 전 수업도 저장될 때와 같은 id라 같은 자리. why = 날짜가 그 자료의 속성일 때(생일 · 수강 시작 …) 보조창 머리에 적을 누른 까닭과 날짜 */
const DOW = "일월화수목금토", dayWord = (d) => Number(d.slice(5, 7)) + "월 " + Number(d.slice(8)) + "일(" + DOW[new Date(d + "T00:00:00Z").getUTCDay()] + ")";
export function homeOf(m, at, e) {
  const D = e.door || (e.src.t === m.table && !e.plan ? { menu: m.key, id: e.src.id } : null), x = D && (D.menu === m.key ? m : at(D.menu)); if (!x || !x.view || !x.fields.length) return null;
  return Object.assign({ key: x.key, row: "srv:" + D.id, tab: "", day: e.from }, D.why && { why: (e.more || e.sub) + " · " + dayWord(e.from) + (e.open ? " ~" : e.to > e.from ? " ~ " + dayWord(e.to) : "") });
}
/* 줄을 날짜에 놓는 보기만 */
export const rowDays = (m) => (m.views || []).filter((v) => CALS.includes(v));
/* 여러 메뉴를 세는 요약 화면인가: 카드 이름이나 세는 법이 있음(세는 법이 없는 카드는 준비 중) */
export const sums = (m) => !!m.cardIs || ((m.views || []).includes("요약") && (m.cards || []).length > 0);
/* 월간 · 주간으로 그릴 메뉴 */
export const calViews = (m) => (m.view && ["week", "month"].includes(m.nav) ? (m.views || []).filter((v) => ["월간", "주간", "연간", "일정목록"].includes(v)) : []);
/* 탭마다 보기가 따로인 메뉴(법정서류) → 탭 [{ key, label, menu | wait }] */
/* 출석부 = 한 달의 출결을 학생 × 날짜로. 결과의 이름 · 색은 출결 메뉴의 그 항목 그대로 */
const BOOK = ["학생", "날짜", "수업", "결과"];
function book(m, p, x) {
  const y = sheet(m, { key: p.key, name: p.name, view: p.view, views: p.views, cols: BOOK, inputs: { 날짜: ["날짜", "날짜"] } });
  return Object.assign(y, { part: p.part, nav: "month", date: "날짜", fields: y.fields.map((f) => Object.assign({}, f, f.key === "결과" && x && x.fields.find((q) => q.key === f.key), { ro: f.ro, c: null, section: f.section, seq: f.seq })) });
}
export const sheets = (m, at) => (m.nav === "tab" && !m.view && seen(m.tabs).some((t) => t.view && t.cols) ? seen(m.tabs).map((t) => Object.assign({ key: t.key, label: t.name }, t.view && t.cols && rowViews(t).length ? { menu: sheet(m, t) } : t.view && t.part === "출석부" ? { menu: book(m, t, at && at("수업/출결")) } : { wait: true })) : null);
