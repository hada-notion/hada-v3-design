// 보기 묶음의 페이지 한 장 — 페이지 틀에 탭 줄 · 도구 단추 · 보기 설정 줄 · 본문(표 또는 정보 줄) · 보조창을 엮는 조립 규칙. 메뉴 페이지도 개별 페이지도 이 한 장이다(다른 것은 넘겨받는 값뿐).
//   page(host, o, hk) → { setTab, tabName, rows, cols, ready, change, refresh, focus, editing, asideOpen, asideToggle, asideClose, asideStep, infoCur, table, hist, back, drafting, destroy }
//     o = { path [{ label(글 또는 함수), icon, go }], close, icon, tone, badge() → 한 줄의 페이지면 그 줄 아이콘 { icon, tone }, title(글 또는 함수), sub, tab 처음 탭 번호, mark 처음 고를 정보 줄,
//           tabs [{ label, icon, keys [도구 단추 이름], list 또는 info }],
//           place 화면 자리 글자(뒤에 '/탭 이름'을 붙여 저장 자리가 됨), prefs 보기 설정 저장 길 { get(자리) → Promise 값 또는 없음, set(자리, 값) → Promise{ ok, why } · 연결 끊김 = 거절된 Promise }(없으면 저장 안 함) }
//       list = 표 탭: { noun 줄 이름, load() → Promise{ ok, why, rows [줄 열쇠], cols [열 선언] }, text(줄, 열) 칸 글, value(줄, 열) 저장된 값, save([{ row, col, v }], 되돌리는 중) → 화면 값을 바로 바꾸고 Promise{ ok, why, saved 앞에서부터 저장된 개수 — 못 한 칸은 명세가 옛 값으로 돌려 놓음 }, title(줄), sub(줄), expand 크게 보기 단추,
//                        make 추가할 수 있는 표면 { need [꼭 넣는 열], add({ 열: 값 }) → Promise{ ok, why, row 새 줄 열쇠 }, why() → 지금 추가할 수 없는 이유 글 또는 "" }(없으면 추가 입구 둘 다 없음 · 열 선언의 make: false = 등록 때 안 보이는 열),
//                        trash([줄], 확인함) · restore([줄]) → Promise{ ok, why, net 연결 끊김, ask 확인 창에 물을 것(core/ask.js), done 실제로 된 줄들 } 줄들을 빼고 되살림(make 나 drop 이 있으면 꼭),
//                        bulk 여러 줄을 한꺼번에 붙여 넣을 수 있는 표면(make 도 있어야) { unit 세는 말(명 …), open() → 창에 넘길 명세(paste/draw.js spec — 창을 열 때마다 새로) }(없으면 추가 단추가 바로 한 줄 추가), watch(fn(줄들)) → 그만 부르는 함수: 명세가 스스로 값을 바꿨을 때 알림,
//                        drop 지울 수 있는 표만 { label 메뉴 글, sub 흐린 글, done 지운 뒤 알림 글, why(줄) → 못 지우는 이유 글 또는 "" },
//                        icon(줄) → 줄 아이콘 { icon, tone [바탕, 글자] }(이름 열 앞 · 보조창 머리 — 없으면 메뉴 아이콘), est(줄, 열) → 추정 값 글(그 칸이 추정 값이면 — 값 대신 흐린 글 '…(추정)') }
//       info = 정보 탭: { title 구역 제목, rows [열 선언], value(열), save(열, 값), est(열) }
//       열 선언 = { key, label, input 입력기 이름(inputs.js), kind · ro · roKind … 입력기에 그대로 넘길 값, pinned · lead · w · align 표 열 값 }
//     hk = { close(), crumb(i), expand(줄, 열), tab(i), notice(글, 되돌리는 함수), changed() 값이 바뀜, hist() 되돌리기 목록이 바뀜 }
//   값은 한 곳: 표 칸 · 보조창 정보 줄 · 정보 탭이 모두 list.value 로 읽고 change → list.save 로 고친다. 고치면 hk.changed 로 알려 다른 자리도 다시 그린다.
// 원본: 표와 입력기 잇기 · 값 묶음 바꾸기(지우기 · 붙여넣기 · 채우기 · 되돌리기) = 표 시험판이 하던 일(tools/menus/parts/grid-lib.js 의 ce* · csClear · csPaste · csFill 와 같은 일)
//   정렬 · 그룹화 · 숨기기 = 표 작동 층의 보기 상태를 설정 줄(칩 · 판)과 잇는 일. 열 머리 메뉴와 설정 줄은 같은 상태를 쓴다(서버 저장소 docs/기준/화면/보기-어긋남-261219.md 7장). 줄 차례는 arrange(표 작동 층)로 세워 표에 넘긴다 — 원본 tools/menus/parts/grid-lib.js 줄 세우기 · core/06-js.txt 판 값
//     고친 줄은 그 줄을 고르는 동안 그 자리, 다른 줄로 옮기면 정렬 자리로(묶음이 있으면 바로) — 보기-어긋남-261219.md 11장. [초기화] · [저장]은 저장한 꼴에서 바뀐 것이 있을 때만 보인다(원본 core/06-js.txt dAny). 저장 = o.prefs 로 건네받은 길(서버가 됐다고 답한 뒤에만 알림) · 초기화 = 마지막에 저장한 꼴로(원본 resetCfg)
//   추가 = 머리 + 단추 · 표 끝 '+ 추가' · 마지막 줄 Shift+Enter 가 모두 addOpen 하나: 보조창이 새 줄의 정보 줄(고칠 수 있는 열만)이 되고 [저장]을 눌러야 줄이 생김. 줄 빼기는 T[i].rows 에서 먼저(거절 · 취소면 제자리로), 넣기는 명세의 답을 받은 뒤 T[i].rows 에
//     글 · 동작 원본 = tools/menus/students/stu-block.js nwCommit · nwTemp · nwCancel · endNew(저장 · 임시 저장 · 버림) · grid-lib.js nwPh('새 ○○'). 임시 저장한 글은 이 화면이 떠 있는 동안만 남음
//   여러 줄 붙여넣기 = 추가 단추의 메뉴 · 표에 붙여 넣다 아래로 넘친 줄(물어본 뒤)이 pasteOpen 하나. 넣은 뒤 list.load 를 한 번 다시 부름 — 근거: 서버 저장소 docs/결정/화면/여러줄-붙여넣기-창.md
//   줄 메뉴 = 표 우클릭 · 보조창 머리 ⋯ 가 rowMenu 하나: 열기 · 지우기(명세가 준 것만). 글 원본 = tools/menus/parts/core/06-js.txt 줄 메뉴 · trashPlan
//   빈 자리 문구 = tools/menus/parts/core/06-js.txt slotSay(불러오는 중… · 아직 …이 없습니다 · 목록을 읽지 못했습니다) · tools/srv-rows.js srvEmpty(다시 읽기) · 빈 줄 모양 = tools/parts/tpl/table-grid.html role=status 줄
import { css, esc, style, put, on } from "../core/dom.js";
import { iconBtnCss } from "../core/iconbtn.js";
import { popMenu } from "../core/menu.js";
import { ask } from "../core/ask.js";
import { pageCss, pageFrame, pageHead } from "../page/frame.js";
import { tabsCss, tabs } from "../page/tabs.js";
import { toolsCss, toolBtns, toolRow } from "../page/tools.js";
import { asideCss, asideFrame, asideHead, asideFoot } from "../page/aside.js";
import { viewPopCss, sortPop, groupPop, hidePop } from "../page/viewpop.js";
import { table } from "../table/draw.js";
import { arrange, viewValue, SORT_MAX, GROUP_MAX } from "../table/logic.mjs";
import { infoRows } from "../info/rows.js";
import { inputOf, idle } from "./inputs.js";
import { cellAlign, cellHtml, cellOpen, cellWidth } from "./cell.js";
import { cellFx } from "./cell-fx.js";
import { pasteWindow } from "../paste/draw.js";

export const viewPageCss = css`
.pv{display:contents}
.pv-tab{position:absolute;inset:0;display:flex}
.pv-tab.off{visibility:hidden}
.pv-tab.list{padding-left:var(--간격-틀)}
.pv-grid{flex:1;min-width:0;min-height:0}
.pv-note{flex:1;align-self:flex-start;height:calc(var(--크기-44) + var(--선-1));box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-묶음);color:var(--회색-6);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기)}
.pv-again{padding:0;border:0;background:transparent;font:inherit;font-weight:var(--굵기-600);color:var(--강조);cursor:pointer}
.pv-info{flex:1;min-width:0;overflow-y:auto;padding:var(--간격-틀)}
`;
const val = (x) => (typeof x === "function" ? x() : x);
/* 정렬 · 묶음에 쓸 열 성격: 숫자 칸 · 날짜 칸 · 선택 칸의 옵션 순번(옵션 한 곳이 원본 — 고정 첫 값 lead 는 맨 앞) */
const NUM = { "숫자": true, "금액": true, "단위": true };
const optVals = (c) => { const L = (val(c.opts) || []).map((x) => (x && typeof x === "object" ? x.v : x)), F = Array.isArray(c.lead) ? c.lead.map(String) : []; return F.concat(L.filter((x) => !F.includes(x))); };
const isSel = (c) => c.input === "고르기" && !c.multi && !c.kind;   /* 선택 칸(값 하나 · 옵션) — 옵션 순서로 정렬 · 묶음 */
const canGroup = (c) => c.lead !== true && !["긴글", "파일", "사진", "편집기"].includes(c.input);   /* 묶을 수 있는 열 = 같은 값끼리 모을 수 있는 열 모두(대표 261222) — 이름 열 · 긴 글 · 파일은 뺌 */
const sortInfo = (c) => ({ num: (c.input || "글") === "글" && !!NUM[c.kind], date: c.input === "날짜", opts: isSel(c) ? optVals(c) : null });
/* 받침에 따라 이 · 가, 을 · 를 */
const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b; };
const BUSY = "저장하는 중입니다 · 잠시만 기다려 주세요";
const isBlank = (v) => v == null || String(v).trim() === "";

export function page(box, o, hk) {
  [iconBtnCss, pageCss, tabsCss, toolsCss, viewPopCss, asideCss, viewPageCss].forEach(style);
  const host = document.createElement("div"); host.className = "pv"; box.innerHTML = ""; box.appendChild(host);   /* 제 뿌리를 따로 둠 — 치울 때 눌림 듣기도 같이 사라지게 */
  host.innerHTML = pageFrame();
  const headEl = host.querySelector('[data-pslot="head"]'), bodyEl = host.querySelector(".pg-body"), asideEl = host.querySelector('[data-pslot="aside"]');
  const P = { fold: false, tools: false, aside: false, tab: o.tab || 0, pop: null, draft: null };   /* pop = 설정 줄에서 열린 판(sort · group · hide) · draft = 보조창에서 등록하는 중인 새 줄 { i 탭, v 적은 값, tried [저장]을 눌러 봄, busy 저장 답을 기다리는 중, need 지금 꼭 넣는 칸을 검사하는 중(그 밖에는 비워 두고 다른 줄로 갈 수 있음) } */
  let A = null, dead = false;
  const T = o.tabs.map((tab, i) => { const box = document.createElement("div"); box.className = "pv-tab off" + (tab.list ? " list" : ""); bodyEl.appendChild(box);
    const t = { box, st: "", tbl: null, rows: [], cols: [], colOf: {}, undo: [], redo: [], arow: null, acol: null, edit: false, info: null, wait: [], held: null, temp: null, busy: 0, queue: Promise.resolve() }; return t; });   /* held = 고친 뒤 제자리에 붙잡아 둔 줄 · temp = 임시 저장한 새 줄의 값 · busy = 줄을 넣고 빼는 일의 남은 수 · queue = 그 일의 줄(차례대로 보냄) */
  const listOf = (i) => o.tabs[i].list || null;

  // ── 머리 ──
  function head() {
    const tab = o.tabs[P.tab];
    put(headEl, pageHead({ path: o.path.map((c) => ({ label: val(c.label), icon: c.icon, go: c.go })), close: o.close, fold: P.fold, icon: o.icon, tone: o.tone, badge: val(o.badge), title: val(o.title), sub: val(o.sub),
      row: tabs({ tabs: o.tabs, cur: P.tab }) + toolBtns({ keys: tab.keys.filter((k) => k !== "add" || tab.list.make), on: { settings: P.tools, aside: P.aside }, add: tab.list ? tab.list.noun + " 추가" : "" }), under: tab.list && P.tools ? viewRow() : "" }));
    const pe = headEl.querySelector(".vp");   /* 판 자리: 누른 단추의 오른쪽 끝에 맞춤 · 창 아래로 넘치지 않게 */
    if (pe) { const b = headEl.querySelector('.ps-b[aria-pressed="true"]').getBoundingClientRect(), h = pe.offsetParent.getBoundingClientRect(); pe.style.setProperty("--pop-x", Math.round(h.right - b.right) + "px"); pe.style.setProperty("--pop-y", Math.round(h.bottom) + "px"); }
  }

  // ── 보기 설정 줄: 켜진 것 칩 · 걸린 도구 · 열린 판(정렬 · 그룹화 · 숨기기) — 표의 보기 상태를 그대로 읽음 ──
  function viewRow() {
    const t = T[P.tab], S = t.tbl ? t.tbl.state() : null, nm = (k) => t.colOf[k].label, col = (k) => ({ key: k, label: nm(k) });
    t.dirty = isDirty(P.tab);
    if (!S) return toolRow({ chips: [], on: {}, open: null });
    const pop = P.pop === "sort" ? sortPop({ rows: S.sort.map((x) => ({ label: nm(x[0]), dir: x[1] })), cols: t.cols.map((c) => col(c.key)), max: SORT_MAX })
      : P.pop === "group" ? groupPop({ cur: S.group, max: GROUP_MAX, cols: t.cols.filter(canGroup).map((c) => col(c.key)) })
      : P.pop === "hide" ? hidePop({ rows: S.order.concat(S.all.filter((k) => S.cols[k].hidden)).map((k) => ({ key: k, label: nm(k), on: !S.cols[k].hidden, fixed: S.cols[k].lead || S.group.includes(k) })) }) : "";
    return toolRow({ dirty: t.dirty, chips: t.tbl.chips(), on: { sort: S.sort.length > 0, group: S.group.length > 0 }, open: P.pop }) + pop;
  }
  const popKey = (e) => { if (e.key !== "Escape" || !box.getClientRects().length) return; e.preventDefault(); e.stopPropagation(); popSet(null); };   /* Esc = 가장 안쪽 겹(판)부터 */
  const popAway = (e) => { if (!e.target.closest || !e.target.closest(".vp,.ps")) popSet(null); };
  function popSet(k) {
    if (!P.pop !== !k) { const f = k ? "addEventListener" : "removeEventListener"; window[f]("keydown", popKey, true); window[f]("pointerdown", popAway, true); }
    P.pop = k; head();
  }
  /* 줄 차례를 보기 상태(정렬 · 묶음)대로 다시 세워 표에 넘김. touched = 방금 고친 줄들 — 고른 줄이 그 안에 있으면 제자리에 붙잡음 · near = 줄이 빠짐(고름은 옆 줄로) */
  function reorder(i, touched, near) {
    const t = T[i], L = listOf(i), S = t.tbl.state(), sel = S.sel, info = {};
    t.cols.forEach((c) => { info[c.key] = sortInfo(c); });
    if (touched && sel && !S.group.length && touched.includes(sel.row)) t.held = sel.row; else if (!touched || !sel || sel.row !== t.held) t.held = null;
    const r = arrange(t.rows, { sort: S.sort, group: S.group, cols: info, keep: t.held == null ? null : { row: t.held, at: S.rows.indexOf(t.held) },
      text: (row, col) => { const v = L.value(row, col); return v == null ? "" : Array.isArray(v) ? v.join(", ") : String(v); } });
    t.tbl.send({ type: "rowsChanged", rows: r.rows, heads: S.group.length ? r.heads : null, near });
  }
  const sorted = (i) => { const t = T[i], S = t.tbl ? t.tbl.state() : null; return !!S && (S.sort.length > 0 || S.group.length > 0); };
  const tsend = (ev) => { const t = T[P.tab]; if (t.tbl) t.tbl.send(ev); };
  const sortSet = (fn) => { const t = T[P.tab]; if (!t.tbl) return; const list = t.tbl.state().sort.map((x) => x.slice()); fn(list, t.cols.map((c) => c.key).filter((k) => !list.some((x) => x[0] === k))); tsend({ type: "sort", list }); };   /* fn(목록, 아직 안 건 열) */

  // ── 보기 설정 저장 · 초기화(알림 글 원본 = tools/menus/parts/core/05-js.txt saveCfg · resetCfg · 연결 끊김 = info-lib.js NET) ──
  const placeOf = (i) => o.place + "/" + o.tabs[i].label;
  const prefOf = (i) => (o.prefs ? o.prefs.get(placeOf(i)).catch(() => null) : null);   /* 못 읽으면 기본 꼴 */
  const viewNow = (t) => JSON.stringify(viewValue(t.tbl.state()));   /* t.kept = 마지막에 저장한 꼴(저장한 적 없으면 명세의 처음 꼴) */
  const isDirty = (i) => { const t = T[i]; return !!t.tbl && !!o.prefs && viewNow(t) !== t.kept; };
  function viewSave() { const i = P.tab, t = T[i]; if (t.tbl && o.prefs) { const now = viewNow(t); o.prefs.set(placeOf(i), JSON.parse(now)).then((r) => { if (dead) return; if (!r.ok) return hk.notice(r.why); t.kept = now; if (i === P.tab) head(); hk.notice("설정 저장"); }, () => hk.notice("저장하지 못했어요 · 인터넷 연결을 확인해 주세요")); } }
  function viewReset() { tsend({ type: "viewLoad", value: JSON.parse(T[P.tab].kept) }); hk.notice("설정 초기화"); }

  // ── 값 바꾸기(한 묶음 = 되돌리기 한 번). list = [{ row, col, v }] — 못 고치는 칸 · 같은 값은 뺌 ──
  function change(i, list, keep) {
    const t = T[i], L = listOf(i);
    const done = list.filter((x) => t.colOf[x.col] && !t.colOf[x.col].ro && L.value(x.row, x.col) !== x.v).map((x) => ({ row: x.row, col: x.col, was: L.value(x.row, x.col), now: x.v }));
    if (!done.length) return 0;
    const n = done.length; t.undo.push(done); if (!keep) t.redo.length = 0;
    store(i, done, "now"); return n;
  }
  /* 묶음을 저장하러 보냄(화면 값은 이미 바뀜). 저장되지 않은 칸은 명세가 옛 값으로 돌려 놓았으니 되돌리기 목록에서 빼고 이유를 알림 */
  function store(i, b, k) {
    const t = T[i], rows = b.map((x) => x.row);
    listOf(i).save(b.map((x) => ({ row: x.row, col: x.col, v: x[k] })), k === "was").then((r) => {
      if (r.ok) return;
      b.splice(r.saved); if (!b.length) [t.undo, t.redo].forEach((S) => { const n = S.indexOf(b); if (n >= 0) S.splice(n, 1); });
      hk.notice(r.why); fresh(i, rows);
    });
    if (sorted(i)) reorder(i, rows);
    hk.changed();
  }
  /* 밖에서 값이 바뀜(저장 거절 · 서버가 바꾼 칸): 줄 자리와 보이는 값을 다시 맞춤 */
  function fresh(i, rows) { if (dead) return; if (sorted(i)) reorder(i, rows); hk.changed(); }
  /* 되돌리기 · 다시 하기. one = 알림 띠의 [되돌리기]가 가리키는 그 묶음(없으면 맨 뒤). 묶음 = 칸 값들 또는 줄 하나의 있고 없음(col 없음 · was · now = 있음 · at = 자리) */
  function back(i, from, to, k, one) {
    const t = T[i]; if (t.busy) return t.queue.then(() => back(i, from, to, k, one));   /* 넣고 빼는 답이 온 다음에(방금 지운 줄도 그때 목록에 있음) */
    const b = one || from[from.length - 1], x = b && b[0], done = (n) => hk.notice((k === "was" ? "되돌림 · " : "다시 함 · ") + n);
    if (!from.includes(b)) { if (!one) hk.notice(k === "was" ? "되돌릴 것이 없습니다" : "다시 할 것이 없습니다"); return; }
    if (x.col != null) { from.splice(from.indexOf(b), 1); to.push(b); store(i, b, k); done(b.length + "칸"); return; }
    return rowGo(i, b, x[k]).then((r) => {   /* 연결 끊김 · 확인 창 취소 = 목록에 그대로 · 여러 줄 가운데 일부만 됐으면 된 줄만 옮김 */
      const did = b.filter((q) => r.done.includes(q.row)), rest = b.filter((q) => !did.includes(q)), at = from.indexOf(b);
      if (did.length || (r.why && !r.net)) from.splice(at, 1, ...(did.length && rest.length ? [rest] : []));
      if (did.length) { to.push(did); done(did.length + "줄" + (rest.length ? " · " + rest.length + "줄은 못 함 · " + r.why : "")); }
      hk.hist(); return did.length > 0;
    });
  }

  // ── 줄의 있고 없음: 빼는 것은 표에서 먼저(거절 · 취소면 제자리로) · 넣는 것은 답을 받은 뒤 ──
  const leadOf = (t) => (t.cols.find((c) => c.lead === true) || t.cols[0]).key;
  /* list = [{ row, at 자리 }] 줄들을 넣거나(on) 뺌 */
  function rowSet(i, list, on) {
    const t = T[i], R = list.map((x) => x.row); if (dead) return;
    if (on) list.filter((x) => !t.rows.includes(x.row)).forEach((x) => t.rows.splice(x.at, 0, x.row)); else t.rows = t.rows.filter((row) => !R.includes(row));
    reorder(i, null, !on);
    if (on) { const S = t.tbl.state(); if (!t.edit) t.tbl.send({ type: "pick", row: R[0], col: S.sel ? S.sel.col : leadOf(t) }); }
    else if (R.includes(t.arow)) { t.arow = null; if (i === P.tab && !P.draft) asideClose(); }   /* 보조창에 열어 둔 줄이 빠짐 = 보조창 닫음 */
    hk.changed(); if (!win && !document.activeElement.matches("input,textarea")) t.tbl.focus();   /* 답을 기다리는 동안 다른 칸을 적고 있으면 빼앗지 않음 */
  }
  /* 줄들을 넣거나(on) 뺌 → Promise{ ok, why, net, done 실제로 된 줄들 }. 빼는 것은 표에서 먼저 하고 안 된 줄은 제자리로. 확인이 필요하다는 답이면 확인 창을 거쳐 남은 줄을 다시. 앞의 일이 끝난 뒤 차례로 보냄 */
  function rowGo(i, list, on) {
    const t = T[i], L = listOf(i), R = list.map((x) => x.row); t.busy++;
    if (!on) { list = list.map((x) => ({ row: x.row, at: t.rows.indexOf(x.row) })).filter((x) => x.at >= 0).sort((x, y) => x.at - y.at); rowSet(i, list, false); }
    return (t.queue = t.queue.then(async () => {
      let r = await (on ? L.restore(R) : L.trash(R)), did = r.done;
      if (r.ask) { r = (await ask(r.ask)) ? await L.trash(R.filter((x) => !did.includes(x)), true) : { ok: false, done: [] }; did = did.concat(r.done); }
      t.busy--; const put = list.filter((x) => did.includes(x.row) === on); if (put.length) rowSet(i, put, true);
      if (!r.ok && r.why && !did.length) hk.notice(r.why);
      return Object.assign({}, r, { done: did });
    }));
  }
  /* 표에 이미 반영된 줄의 있고 없음을 되돌리기 한 번으로 적음 → 되돌리는 함수(알림 띠) */
  function rowNote(i, list, on) { const t = T[i], b = list.map((x) => ({ row: x.row, was: !on, now: on, at: x.at })); t.undo.push(b); t.redo.length = 0; hk.hist(); return () => back(i, t.undo, t.redo, "was", b); }

  // ── 줄 메뉴(표 우클릭 · 보조창 머리 ⋯) ──
  function rowMenu(i, row, at) {
    const t = T[i], L = listOf(i), name = L.title(row), why = (L.drop && L.drop.why && L.drop.why(row)) || "";
    const items = [{ k: "open", icon: "openout", label: "열기", sub: "보조창" }].concat(L.drop ? [{ k: "drop", icon: "trash", label: L.drop.label, sub: why || L.drop.sub, off: !!why, line: true }] : []);
    const act = {
      open: () => fx(i, { t: "aside", row, col: at.col }),
      drop: () => { const n = t.rows.indexOf(row); rowGo(i, [{ row, at: n }], false).then((r) => { if (r.ok) hk.notice("'" + name + "' · " + L.drop.done, rowNote(i, [{ row, at: n }], false)); }); },
    };
    popMenu(Object.assign({ label: name + " 줄 메뉴", items, pick: (k) => act[k]() }, at));
  }

  // ── 추가: 보조창에서 새 줄을 적고 [저장] ──
  function addOpen(i) {
    const t = T[i], L = listOf(i); if (!L.make || !t.tbl || t.edit) return;
    const no = L.make.why && L.make.why(); if (no) { hk.notice(no); return; }
    if (P.draft) { asideEl.querySelector(".as-f.save").focus(); return; }   /* 이미 적는 중 = 또 열지 않고 [저장]으로 */
    P.draft = { i, v: t.temp || {}, tried: false, need: false }; t.temp = null; t.arow = null; t.tbl.send({ type: "asideClosed" });
    P.aside = true; asideSync(); head(); A.info.enter(L.make.need[0]);
  }
  /* 등록을 끝냄: 적은 것이 있으면 임시 저장(보조창 닫기 · 다른 줄 누름 · 탭 바꿈) 또는 버림(취소 — 알림 띠에서 다시 엶) */
  function draftEnd(drop) {
    const d = P.draft; if (!d) return; P.draft = null;
    const t = T[d.i], noun = listOf(d.i).noun; if (Object.values(d.v).every(isBlank)) return;
    if (drop) hk.notice("새 " + noun + " 입력을 버렸습니다", () => { if (dead || P.draft) return; t.temp = d.v; if (P.tab === d.i) addOpen(d.i); });
    else { t.temp = d.v; hk.notice("임시 저장했습니다 · + " + noun + " 추가에서 이어 쓸 수 있습니다"); }
  }
  const sending = () => !!P.draft && !!P.draft.busy;   /* 새 줄 저장 답을 기다리는 중 = 보조창을 바꾸지 않음 */
  const draftMiss = () => { const d = P.draft; return listOf(d.i).make.need.filter((k) => isBlank(d.v[k])); };
  function draftSay() { const n = P.draft.tried ? draftMiss().length : 0; asideEl.querySelector(".as-msg").textContent = n ? "고칠 칸 " + n + "개" : ""; }
  function draftDo(k, more) {
    const d = P.draft; if (!d || d.busy) return;
    if (k === "drop") { draftEnd(true); asideClose(); return; }
    if (asideEl.contains(document.activeElement)) document.activeElement.blur();   /* 쓰던 값을 넣음 */
    if (k === "temp") { asideClose(); return; }
    if (A.info.editing()) return;   /* 틀린 꼴 = 그 줄이 붙잡고 있음 */
    const miss = draftMiss(); d.tried = true; draftSay(); if (miss.length) { d.need = true; A.info.enter(miss[0], true); d.need = false; return; }
    const i = d.i, t = T[i], L = listOf(i), B = asideEl.querySelectorAll(".as-f"), lock = (v) => { d.busy = v; B.forEach((x) => { x.disabled = v; }); };
    lock(true); L.make.add(d.v).then((r) => {
      if (!r.ok) { hk.notice(r.why); if (!dead) lock(false); return; }   /* 적은 것은 그대로 */
      const name = L.title(r.row), one = [{ row: r.row, at: t.rows.length }]; P.draft = null; rowSet(i, one, true);
      hk.notice(name + josa(name, "을", "를") + " 추가했습니다", rowNote(i, one, true)); if (dead) return;
      t.tbl.send({ type: "pick", row: r.row, col: leadOf(t) });
      if (more) addOpen(i); else { t.tbl.send({ type: "key", key: " " }); t.tbl.focus(); }   /* 보조창 = 그 줄 정보 */
    });
  }

  // ── 여러 줄 붙여넣기: 창(paste/draw.js)을 띄우고, 끝나면 목록을 한 번 다시 읽어 넣은 줄 전체를 되돌리기 한 묶음으로 ──
  let win = null;
  /* 추가 단추: 여러 줄을 받는 표면 둘 가운데 고름 */
  function addMenu(i, from) {
    const L = listOf(i), no = L.bulk && T[i].tbl && L.make.why && L.make.why(); if (!L.bulk || P.draft) return addOpen(i); if (no) { hk.notice(no); return; }
    popMenu({ label: L.noun + " 추가", from, items: [{ k: "one", icon: "plus", label: "한 " + L.bulk.unit + " 추가" }, { k: "many", icon: "clipboard", label: "여러 줄 붙여넣기" }], pick: (k) => (k === "one" ? addOpen(i) : pasteOpen(i)) });
  }
  function pasteOpen(i, fill) {
    const t = T[i], L = listOf(i); if (!t.tbl || t.edit || win) return;
    win = pasteWindow({ noun: L.noun, spec: L.bulk.open(), unit: L.bulk.unit, fill, notice: hk.notice, close: () => { win = null; if (!dead) focus(); }, added: (rows) => pasteDone(i, rows) });
  }
  /* 넣은 줄들을 목록에 반영 → Promise(되돌리는 함수). 다시 읽지 못했으면 표는 그대로지만 되돌릴 수는 있음 */
  function pasteDone(i, rows) {
    const t = T[i], L = listOf(i), empty = !t.rows.length;
    return L.load().then((r) => {
      if (r.ok && !dead) { if (empty) build(i, r); else { t.rows = r.rows.slice(); reorder(i); } hk.changed(); }
      const list = rows.map((row) => ({ row, at: r.ok ? r.rows.indexOf(row) : t.rows.length })).sort((a, b) => a.at - b.at);
      return { ok: r.ok, undo: rowNote(i, list, true) };
    });
  }
  /* 표에 붙여 넣다 아래로 넘친 줄: 물어보고 확인 단계로 */
  function pasteOver(i, lines, cols) {
    const L = listOf(i), n = lines.length; if (L.make.why && L.make.why()) { hk.notice("표 아래로 넘친 " + n + "줄은 넣지 않았습니다 · " + L.make.why()); return; }
    ask({ title: n + "줄 새로 추가?", sub: "표보다 아래로 넘친 줄입니다", lines: ["확인 단계에서 살핀 뒤 [추가]를 눌러야 저장됩니다"], ok: "확인하기" }).then((yes) => { if (yes && !dead) pasteOpen(i, { rows: lines, cols }); });
  }

  // ── 표 칸의 입력기(표는 이 함수만 안다) ──
  function openCell(i, req) {
    const t = T[i], L = listOf(i), c = t.colOf[req.col];
    t.edit = true;
    cellOpen(c, req, { value: L.value(req.row, req.col), notice: hk.notice, over: () => { t.edit = false; }, put: (v) => change(i, (req.rows || [req.row]).map((row) => ({ row, col: req.col, v }))) });
  }

  // ── 표 칸의 닫힌 모습(view/cell.js) ──
  const cellOf = (i, row, col) => { const L = listOf(i), c = T[i].colOf[col];
    return cellHtml(c, L.value(row, col), { text: L.text(row, col), icon: c.lead === true && L.icon ? L.icon(row) : null, est: L.est ? L.est(row, col) : "" }); };

  // ── 표가 내는 효과 ──
  function fx(i, f) {
    const t = T[i], L = listOf(i);
    if (f.t === "aside") { if (sending()) return; draftEnd(); const was = P.aside; t.arow = f.row; t.acol = f.col; P.aside = true; asideSync(true); head(); if (!was) t.tbl.show(f.row, f.col);   /* 보조창이 열려 표가 좁아짐: 누른 칸이 가려지지 않게 */ return; }
    if (t.cellFx(f)) return;
    if (f.t === "notice") hk.notice(f.text);
    else if (f.t === "view") { reorder(i); if (i === P.tab) head(); }   /* 정렬 · 묶음 · 숨김이 바뀜: 줄 차례를 다시 세우고 설정 줄(칩 · 판)을 다시 그림 */
    else if (f.t === "colWidth" || f.t === "colOrder" || f.t === "colPin") { if (i === P.tab && P.tools && isDirty(i) !== t.dirty) head(); }   /* 바뀐 것이 생기거나 없어질 때만 설정 줄을 다시 그림 */
    else if (f.t === "addRow") addOpen(i);
    else if (f.t === "rowMenu") rowMenu(i, f.row, { x: f.x, y: f.y, col: f.col });
    else if (f.t === "undo") back(i, t.undo, t.redo, "was");
    else if (f.t === "redo") back(i, t.redo, t.undo, "now");
  }
  /* 표에서 고른 칸이 옮겨짐: 보조창이 그 줄이면 정보 줄의 같은 칸을 고른 꼴로 */
  function moved(i, sel) { const t = T[i];
    if (t.held != null && (!sel || sel.row !== t.held)) { reorder(i); if (sel) t.tbl.show(sel.row, sel.col); }   /* 붙잡아 둔 줄을 떠남 = 그 줄이 정렬 자리로 */
    if (i !== P.tab || !sel || !A || !A.info || sel.row !== t.arow || sel.col === t.acol) return; t.acol = sel.col; A.info.mark(sel.col); }

  // ── 탭 본문: 표(읽는 중 · 못 읽음이면 한 줄 글 · 0줄이면 빈 표에 한 줄 글) 또는 정보 줄 ──
  const note = (t, text, again) => { t.box.innerHTML = '<div class="pv-note" role="status"><span>' + esc(text) + "</span>" + (again ? '<button type="button" class="pv-again" data-pg="again">다시 읽기</button>' : "") + "</div>"; };
  /* 읽은 줄 · 열로 표를 세움 */
  function build(i, r) {
    const t = T[i], L = listOf(i); if (t.tbl) t.tbl.destroy();
    t.st = "ok"; t.rows = r.rows.slice(); t.cols = r.cols.map(cellWidth); t.colOf = Object.fromEntries(t.cols.map((c) => [c.key, c]));
    t.box.innerHTML = '<div class="pv-grid" aria-label="' + esc(L.noun) + ' 표"></div>';
    t.cellFx = cellFx({ tbl: () => t.tbl, colOf: (k) => t.colOf[k], text: L.text, value: L.value, change: (list) => change(i, list), notice: hk.notice, over: L.bulk && ((lines, cols) => pasteOver(i, lines, cols)) });
    t.tbl = table(t.box.firstChild, { rows: r.rows, cols: t.cols.map((c) => Object.assign({}, c, { lead: c.lead === true, group: canGroup(c), align: cellAlign(c) })), text: L.text, html: (row, col) => cellOf(i, row, col), keys: idle(L.noun + " 표"), none: "아직 " + L.noun + josa(L.noun, "이", "가") + " 없습니다", add: !!L.make, open: (req) => openCell(i, req), fx: (f) => fx(i, f), onSel: (sel) => moved(i, sel) });
  }
  function load(i) {
    const t = T[i], L = listOf(i);
    t.st = "loading"; note(t, "불러오는 중…");
    Promise.all([L.load(), prefOf(i)]).then(([r, pref]) => {
      if (dead) return;
      if (!r || !r.ok) { t.st = "err"; note(t, "목록을 읽지 못했습니다" + (r && r.why ? " · " + r.why : ""), true); }
      else build(i, r);
      if (pref && t.tbl) t.tbl.send({ type: "viewLoad", value: pref });   /* 표를 그린 같은 차례 안에서 — 기본 꼴이 먼저 보이지 않음 */
      if (t.tbl) { t.kept = viewNow(t); if (i === P.tab) head(); }
      t.wait.splice(0).forEach((f) => f());
      if (i === P.tab) { asideSync(); if (t.tbl && box.getClientRects().length && (!document.activeElement || document.activeElement === document.body)) t.tbl.focus(); }
    });
  }
  const infoIn = (hostEl, io, cb) => inputOf(io).open(hostEl, io, cb);
  function ensure(i) {
    const t = T[i], tab = o.tabs[i]; if (t.st) return;
    if (tab.list) return load(i);
    t.st = "ok"; t.box.innerHTML = '<div class="pv-info"></div>';
    t.info = infoRows(t.box.firstChild, { title: tab.info.title, nar: false, rows: tab.info.rows, value: tab.info.value, est: tab.info.est, input: infoIn, save: tab.info.save });
    if (o.mark) t.info.mark(o.mark);   /* 다른 곳(보조창 · 앞 항목)에서 보던 줄을 고른 채로 엶 */
  }
  function setTab(i) {
    if (!o.tabs[i]) i = 0;
    if (P.draft) asideClose();
    P.tab = i; T.forEach((t, k) => t.box.classList.toggle("off", k !== i));
    if (P.pop) popSet(null); else head(); ensure(i); asideSync();   /* 머리부터(본문 높이가 정해진 뒤에 고른 줄을 보이게 굴림) */
  }

  // ── 보조창: 고른 줄의 모든 칸을 정보 줄로(표의 열 순서) · 등록하는 중이면 새 줄의 고칠 수 있는 칸만 ──
  function asideSync(mark) {
    const i = P.tab, t = T[i], L = listOf(i);
    if (!P.aside || !L) { if (A) { if (A.info) A.info.destroy(); asideEl.innerHTML = ""; A = null; } return; }
    if (!A) { asideEl.innerHTML = asideFrame(); A = { k: null, info: null }; }
    const d = P.draft, row = t.st === "ok" && t.rows.includes(t.arow) ? t.arow : null, k = d || i + "|" + (row == null ? "" : row);
    const fresh = A.k !== k;
    if (fresh) {
      A.k = k; if (A.info) A.info.destroy(); A.info = null;
      const body = asideEl.querySelector(".as-body"); body.innerHTML = "";
      put(asideEl.querySelector('[data-pslot="afoot"]'), d ? asideFoot() : "");
      if (d) A.info = infoRows(body, { title: "정보", nar: true, rows: t.cols.filter((c) => !c.ro && c.make !== false).map((c) => (L.make.need.includes(c.key) ? Object.assign({}, c, { req: () => d.need && c.label + josa(c.label, "을", "를") + " 적어야 저장됩니다." }) : c)),
        value: (c) => (d.v[c] == null ? "" : d.v[c]), input: infoIn, save: (c, v) => { d.v[c] = v; draftSay(); } });
      if (row != null) A.info = infoRows(body, { title: "정보", nar: true, rows: t.cols, value: (c) => L.value(row, c), est: L.est && ((c) => L.est(row, c)), input: infoIn, save: (c, v) => change(i, [{ row, col: c, v }]) });
    }
    const ic = (row != null && L.icon && L.icon(row)) || o;
    put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: d ? "새 " + L.noun : row == null ? "" : L.title(row), sub: row == null ? "" : L.sub(row), icon: ic.icon, tone: ic.tone, expand: !!L.expand && row != null, more: row != null }));
    if (A.info && t.acol && (fresh || mark)) A.info.mark(t.acol);   /* 줄이 바뀌었거나 표에서 칸을 누른 때만 — 값만 다시 그릴 때는 고른 줄을 건드리지 않음 */
  }
  function asideClose() { if (!P.aside || sending()) return; draftEnd(); P.aside = false; const t = T[P.tab]; if (t.tbl) t.tbl.send({ type: "asideClosed" }); asideSync(); head(); focus(); }
  function asideToggle() {
    if (P.aside) return asideClose();
    const t = T[P.tab]; if (!listOf(P.tab)) return;
    const sel = t.tbl ? t.tbl.state().sel : null; if (sel && t.arow == null) { t.arow = sel.row; t.acol = sel.col; }
    P.aside = true; asideSync(); head();
  }
  /* 보조창을 표의 위 · 아래 줄로 넘김(처음 · 끝에서 멈춤). 보던 칸의 정보 줄이 고른 채 */
  function asideStep(d) {
    const t = T[P.tab]; if (!P.aside || !t.tbl || t.arow == null) return;
    const S = t.tbl.state(), n = S.rows.indexOf(t.arow) + d; if (n < 0 || n >= S.rows.length) return;
    const col = t.acol || S.order[0];
    t.tbl.send({ type: "press", row: S.rows[n], col, detail: 1, t: 0 }); t.tbl.show(S.rows[n], col);
  }
  const focus = () => { const t = T[P.tab]; if (t.tbl) t.tbl.focus(); };

  asideEl.addEventListener("keydown", (e) => {   /* 등록 단축키: Ctrl+Enter 저장 · Ctrl+Shift+Enter 저장하고 이어서 · Ctrl+S 임시 저장 */
    if (!P.draft || !(e.ctrlKey || e.metaKey) || e.altKey || e.isComposing || !(e.key === "Enter" || (e.code === "KeyS" && !e.shiftKey))) return;
    e.preventDefault(); e.stopPropagation(); if (e.key === "Enter") draftDo("save", e.shiftKey); else draftDo("temp");
  }, true);
  on(host, "click", "data-pg", {
    fold: () => { P.fold = !P.fold; head(); }, close: () => hk.close(), crumb: (el) => hk.crumb(+el.dataset.i),
    tab: (el) => { const i = +el.dataset.i; if (i === P.tab) return; if (sending()) { hk.notice(BUSY); return; } setTab(i); hk.tab(i); },
    tool: (el) => { const k = el.dataset.k; if (k === "settings") { P.tools = !P.tools; if (P.pop) popSet(null); else head(); } else if (k === "aside") asideToggle(); else if (k === "add") addMenu(P.tab, el); },
    draft: (el) => draftDo(el.dataset.k),
    view: (el) => { const k = el.dataset.k; if (k === "save") viewSave(); else if (k === "reset") viewReset(); else if (T[P.tab].tbl && (k === "sort" || k === "group" || k === "hide")) popSet(P.pop === k ? null : k); },
    chipx: (el) => { const k = el.dataset.k; tsend(k === "sort" ? { type: "sort", list: [] } : k === "group" ? { type: "group", col: el.dataset.c } : { type: "colHideAll", hide: false }); },
    expand: () => { const t = T[P.tab]; if (t.arow != null) hk.expand(t.arow, t.acol); }, asidex: asideClose,
    asidemore: (el) => { const t = T[P.tab]; rowMenu(P.tab, t.arow, { from: el, col: t.acol }); },
    again: () => load(P.tab),
  });
  on(host, "click", "data-vp", {
    sortcol: (el) => sortSet((L, free) => { const K = T[P.tab].cols.map((c) => c.key), x = L[+el.dataset.i], from = K.indexOf(x[0]); const nx = K.map((_, n) => K[(from + 1 + n) % K.length]).find((k) => free.includes(k)); if (nx) x[0] = nx; }),   /* 그 단계의 열을 다음 열로(이미 건 열은 건너뜀) */
    sortdir: (el) => sortSet((L) => { const x = L[+el.dataset.i]; x[1] = x[1] === "asc" ? "desc" : "asc"; }),
    sortdel: (el) => sortSet((L) => { L.splice(+el.dataset.i, 1); }),
    sortpick: (el) => sortSet((L) => { L.push([el.dataset.k, "asc"]); }),
    sortadd: () => sortSet((L, free) => { if (free.length) L.push([free[0], "asc"]); }),
    sortclear: () => sortSet((L) => { L.length = 0; }),
    group: (el) => tsend({ type: "group", col: el.dataset.k || null }),   /* 고른 순서대로 1 · 2단계 · 고른 것을 다시 누르면 풂 · 그룹화 없음 = 모두 풂 */
    eye: (el) => { const k = el.dataset.k; tsend({ type: "colHide", col: k, hide: !T[P.tab].tbl.state().cols[k].hidden }); },
    showall: () => tsend({ type: "colHideAll", hide: false }), hideall: () => tsend({ type: "colHideAll" }),
  });
  const unwatch = o.tabs.flatMap((x, i) => (x.list && x.list.watch ? [x.list.watch((rows) => { if (T[i].tbl) fresh(i, rows); })] : []));
  setTab(P.tab);

  return {
    /* 되돌리기 목록(i 번 탭 — 표 탭만): 있는지 · 한 번 되돌리기(k = "was") · 다시 하기("now") */
    hist: (i = P.tab) => (listOf(i) ? { undo: T[i].undo.length > 0, redo: T[i].redo.length > 0 } : null),
    back: (k, i = P.tab) => { const t = T[i]; if (k === "was") back(i, t.undo, t.redo, k); else back(i, t.redo, t.undo, k); },
    drafting: () => !!P.draft,
    setTab, tabName: () => o.tabs[P.tab].label, focus, asideToggle, asideClose, asideStep, asideOpen: () => P.aside && !!A,
    rows: (i) => (T[i].tbl ? T[i].tbl.state().rows : T[i].rows), cols: (i) => T[i].cols, table: (i) => T[i].tbl,
    ready: (i) => new Promise((ok) => { const t = T[i]; ensure(i); if (t.st && t.st !== "loading") ok(t.st); else t.wait.push(() => ok(t.st)); }),
    change, infoCur: () => { const t = T[P.tab]; return t.info ? t.info.cur() : A && A.info ? A.info.cur() : T[P.tab].acol; },
    editing: () => T.some((t) => t.edit || (t.info && t.info.editing())) || !!(A && A.info && A.info.editing()),
    refresh() { T.forEach((t) => { if (t.tbl) t.tbl.redraw(); if (t.info) t.info.refresh(); }); if (A && A.info) A.info.refresh(); head(); if (A) asideSync(); },
    destroy() { dead = true; if (win) win.destroy(); unwatch.forEach((f) => f()); if (P.pop) { window.removeEventListener("keydown", popKey, true); window.removeEventListener("pointerdown", popAway, true); } T.forEach((t) => { if (t.tbl) t.tbl.destroy(); if (t.info) t.info.destroy(); }); if (A && A.info) A.info.destroy(); host.remove(); },
  };
}
