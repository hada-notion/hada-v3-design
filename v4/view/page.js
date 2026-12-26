// 보기 묶음의 페이지 한 장 — 페이지 틀에 탭 줄 · 도구 단추 · 보기 설정 줄 · 본문(표 또는 정보 줄) · 보조창을 엮는 조립 규칙. 메뉴 페이지도 개별 페이지도 이 한 장이다(다른 것은 넘겨받는 값뿐).
//   page(host, o, hk) → { setTab, setCut · cut 나눔 탭, tabName, rows, cols, ready, change, refresh, focus, editing, asideOpen, asideToggle, pane(제목, 여는 함수) 틀이 여는 창을 이 화면의 보조창에, asideClose, asideStep, infoCur, table, hist, back, value, bad, fix, paste, left 저장 안 된 줄 · 칸 수, runJob(탭, 일, [줄]), find() 찾기 칸을 펼침(표 탭이 아니면 false), has(탭, 줄) 걸러져 안 보여도 받은 줄인가, destroy }
//     o = { path [{ label(글 또는 함수), icon, go }], close, icon, tone, badge() → 한 줄의 페이지면 그 줄 아이콘 { icon, tone }, title(글 또는 함수), sub, tab 처음 탭 번호, mark 처음 고를 정보 줄,
//           tabs [{ label, icon, keys [도구 단추 이름], list 또는 info }],
//           span 기간 전환 { unit, label(), go(-1 · 1 · 0 오늘) 기간을 옮김(그 뒤 다시 읽음) }(있으면 탭 자리에 놓임) · cuts 표 하나를 조건으로 나눠 보는 탭 [{ key, label, icon, 조건(core/cond.mjs — col, is [값] …), count 탭에 줄 수를 붙이나(menus/counts.mjs) }](탭 하나인 페이지에만 — 있으면 탭 줄에 tabs 대신 보임) · cut 처음 나눔 번호,
//           place 화면 자리 글자(뒤에 '/탭 key'를 붙여 저장 자리가 됨 · 나눔 탭에 저장한 것이 없으면 '/전체'에 저장한 것), prefs 보기 설정 저장 길 { get(자리) → Promise 값 또는 없음, set(자리, 값) → Promise{ ok, why } · 연결 끊김 = 거절된 Promise }(없으면 저장 안 함) }
//       list = 표 탭: { noun 줄 이름, load() → Promise{ ok, why, rows [줄 열쇠], cols [열 선언] }, text(줄, 열) 칸 글, value(줄, 열) 저장된 값, save([{ row, col, v }], 되돌리는 중) → 화면 값을 바로 바꾸고 Promise{ ok, why, net, lost [저장 못 한 칸의 번호] — 못 한 칸은 명세가 옛 값으로 돌려 놓음 }, title(줄), sub(줄), expand 크게 보기 단추,
//                        make 추가할 수 있는 표면 { need [꼭 넣는 열], unit 세는 말(없으면 줄), add([{ 열: 값 }] 열 줄까지) → Promise{ ok, why, rows [{ row 새 줄 열쇠, left }], net · unsure(unsaved.mjs) }, why() → 지금 추가할 수 없는 이유 글 또는 "", sync([만든 줄]) 서버 값으로 다시 읽기, find(값) 보내기 직전에 같은 줄 찾기(unsaved.mjs),
//                               keys(값) → [같은 줄로 볼 글] · have() → 이미 있는 줄들의 것(붙여 넣을 때 겹침 — paste/logic.mjs) }(없으면 추가 입구 둘 다 없음 · need · add 말고는 없어도 됨),
//                        trash([줄], 확인함) · restore([줄]) → Promise{ ok, why, net 연결 끊김, ask 확인 창에 물을 것(core/ask.js), done 실제로 된 줄들 } 줄들을 빼고 되살림(make 나 drop 이 있으면 꼭),
//                        watch(fn(줄들)) → 그만 부르는 함수: 명세가 스스로 값을 바꿨을 때 알림,
//                        preview([줄]) → Promise{ ok, why 지울 수 없는 까닭, lines [같이 지워지는 것 — 글] } 여러 줄을 지우기 전에 물어봄(drop 이 있으면 꼭),
//                        sum 합계 줄을 둘 것인가(숫자 열이 있는 표만),
//                        drop 지울 수 있는 표만 { label 메뉴 글, sub 흐린 글, done 지운 뒤 알림 글, why(줄) → 못 지우는 이유 글 또는 "" },
//                        jobs [일] 고른 줄의 우클릭 메뉴에 더할 일. 일 = { icon, label 메뉴 글, done 된 뒤 알림 글, none 바뀐 것이 없을 때 알림 글,
//                               run([줄], 답) → Promise{ ok, why, items 되돌릴 거리, n 바뀐 줄 수, say 덧붙일 글 } 또는 { ask 물을 것(core/ask.js) } — 물은 뒤 그 답(true | "alt")을 붙여 다시 부름,
//                               back(items, [줄], 되돌림) → Promise{ ok, why, net } 되돌리기 · 다시 하기 },
//                        icon(줄) → 줄 아이콘 { icon, tone [바탕, 글자] }(이름 열 앞 · 보조창 머리 — 없으면 메뉴 아이콘), est(줄, 열) → 추정 값 글(그 칸이 추정 값이면 — 값 대신 흐린 글 '…(추정)') }
//                        chips { name, list() → [{ v, t, c, when 조건 }] } 메뉴의 칩(머리에 하나 — 여러 개 고르면 그 가운데 하나라도 맞는 줄), sort [{ col, desc }] 처음 정렬, empty 줄이 없을 때의 글,
//                        make 의 follow { 열: 따라갈 열 } · twin(줄) → 겹침 알림 글 · name 추가 단추 글 · seek 찾아서 추가 { open(o) }(menus/found.js) / adder { name, why(), open(o) } 표에 빈 줄을 두지 않고 창에서 적어 보내는 추가(make 대신),
//                        일(jobs)의 fits · many · danger · more · open = menus/acts.js,
//       info = 정보 탭: { row 줄 열쇠, groups 정보 줄의 묶음(info/logic.mjs groupsOf) · sub 딸린 목록을 놓는 함수, value(열), save(열, 값), est(열), bad(열) · fix(열, 비움) 틀린 값 · acts { 열: 일 + tip } · act(열) 줄 단추(info/rows.js) }
//       열 선언 = { key, label, input 입력기 이름(inputs.js), kind · ro · roKind … 입력기에 그대로 넘길 값(+ names · past · id = 붙여 넣을 때만 봄 — paste/), pinned · lead · w · align 표 열 값 }
//     hk = { sign() → { place 관 이름, name 쓰는 사람 } 인쇄물 머리글, close(), crumb(i), expand(줄, 열), tab(i), front() 이 페이지가 가려져 있으면 앞으로, notice(글, 되돌리는 함수, 누르는 글) → 띠(frame/toast.js), changed() 값이 바뀜, hist() 되돌리기 목록이 바뀜 }
//   값은 한 곳: 표 칸 · 보조창 정보 줄 · 정보 탭이 모두 list.value 로 읽고 change → list.save 로 고친다. 고치면 hk.changed 로 알려 다른 자리도 다시 그린다.
//   필터 · 찾기 = 받은 줄을 화면에서 거름(reorder 한 곳 — 계산은 table/filter.mjs). 필터는 보기 설정에 같이 저장, 찾는 글 · 찾을 열은 저장하지 않고 탭을 옮겨도 남음. 찾기 = 칸에 보이는 글(보이는 열 모두 또는 고른 열 하나)
//     표에는 거른 줄만 넘기므로 고르기 · 지우기 · 붙여넣기 · 채우기는 보이는 줄에만 닿음. 저장 안 된 새 줄 · 틀린 칸이 있는 줄은 거르지 않음 · 고친 줄이 벗어나면 다른 줄로 옮길 때까지 흐리게 남김(보기-어긋남-261219.md 8장)
//     찾기 칸 · 필터 판 · 필터 칩 목록은 머리를 다시 그려도 살아 있게 머리 바로 아래의 층(.pv-fl)에 두고 자리만 맞춤
//     필터 칩 = 저장한 필터의 '고르기 · 이다' 조건 모두(개수 제한 없음 — 대표 261224). 이 조건은 설정 줄 칩에 다시 보이지 않음
//   나눔 탭 = 조건 하나가 걸린 같은 표. 조건은 맨 앞 칩으로 보이고 누르면 빠져 모두 보임(다시 누르거나 그 탭을 누르면 걸림 · 다른 탭에 갔다 오면 다시 걸림). 그 열은 필터에 두지 않음(대표 261223). 보기 설정은 탭마다 — 옮겨 가면 바꾸던 꼴도 그 탭에 남음(t.looks)
//   주황 = 저장한 꼴에서 바뀐 도구(OWN 표 — 도구가 늘면 한 줄 더함)
// 원본: 표와 입력기 잇기 · 값 묶음 바꾸기(지우기 · 붙여넣기 · 채우기 · 되돌리기) = 표 시험판이 하던 일(tools/menus/parts/grid-lib.js 의 ce* · csClear · csPaste · csFill 와 같은 일)
//   정렬 · 그룹화 · 숨기기 = 표 작동 층의 보기 상태를 설정 줄(칩 · 판)과 잇는 일. 열 머리 메뉴와 설정 줄은 같은 상태를 쓴다(서버 저장소 docs/기준/화면/보기-어긋남-261219.md 7장). 줄 차례는 arrange(표 작동 층)로 세워 표에 넘긴다 — 원본 tools/menus/parts/grid-lib.js 줄 세우기 · core/06-js.txt 판 값
//     고친 줄은 그 줄을 고르는 동안 그 자리, 다른 줄로 옮기면 정렬 자리로(묶음이 있으면 바로) — 보기-어긋남-261219.md 11장. [초기화] · [저장]은 저장한 꼴에서 바뀐 것이 있을 때만 보인다(원본 core/06-js.txt dAny). 저장 = o.prefs 로 건네받은 길(서버가 됐다고 답한 뒤에만 알림) · 초기화 = 마지막에 저장한 꼴로(원본 resetCfg)
//   추가 = 머리 + 단추 · 표 끝 '+ 추가' · 마지막 줄 Shift+Enter 가 모두 addRow 하나: 표 맨 아래에 빈 줄이 바로 생기고 이름 칸이 골라짐(대표 261223). 꼭 넣는 값을 적는 순간 저절로 서버로 — 저장 단추 없음. 저장 안 된 줄 · 틀린 값(빨강)은 unsaved.mjs 가 듦
//     새 줄은 정렬 · 묶음과 상관없이 맨 아래(저장된 뒤 있던 줄로 옮기면 제자리로) · 서버에 만들어지면 그 줄의 되돌리기는 '줄이 생김' 하나로 합쳐짐(되돌리기 = 휴지통)
//   붙여넣기 = cell-fx.js 가 정한 것(고칠 칸 · 새 줄)을 pasteIn 이 한 묶음으로 넣음 — 되돌리기 한 번에 전부. 끝나면 결과 한 줄, '고칠 칸 n개'를 누르면 빨간 칸으로 차례로(redGo)
//   줄 고름(표 Esc)에서 Del · 우클릭 삭제 = dropRows 하나: 미리 보기 → 경고 창 한 번 → 한 묶음(되돌리기 한 번에 모두). 저장 안 된 줄은 화면에서만 뺌(대표 261222)
//   일(runJob) = 정보 줄 단추 · 고른 줄 메뉴가 같이 씀: 저장 중인 칸 · 넣고 빼는 일이 끝난 뒤에 보냄(저장이 거절되면 하지 않음) · 저장 안 된 새 줄은 뺌 · 되돌리기 한 번에 전부
//   줄 메뉴 = 표 우클릭 · 보조창 머리 ⋯ 가 rowMenu 하나: 열기 · 지우기(명세가 준 것만). 고른 줄 위에서 열면 고른 줄 모두의 메뉴. 글 원본 = tools/menus/parts/core/06-js.txt 줄 메뉴 · trashPlan
//   빈 자리 문구 = tools/menus/parts/core/06-js.txt slotSay(불러오는 중… · 아직 …이 없습니다 · 목록을 읽지 못했습니다) · tools/srv-rows.js srvEmpty(다시 읽기) · 빈 줄 모양 = tools/parts/tpl/table-grid.html role=status 줄
import { css, esc, style, put, on } from "../core/dom.js";
import { N } from "../values/values.js";
import { linkAt } from "../core/links.js";
import { iconBtnCss } from "../core/iconbtn.js";
import { popMenu } from "../core/menu.js";
import { ask } from "../core/ask.js";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js";
import { tabsCss, tabs } from "../page/tabs.js";
import { toolsCss, toolBtns, toolRow } from "../page/tools.js";
import { asideCss, asideFrame, asideGrip, asideHead, asideMove } from "../page/aside.js";
import { SOON, loadingBox, stateBox, stateCss } from "../page/state.js";
import { asideDoc, asidePage, asidePart } from "./aside-cal.js";
import { docTools } from "../inputs/doc/tools.js";
import { spanPick } from "./span-pick.js";
import { TINT_SLOTS, viewPopCss, sortPop, groupPop, hidePop, slotPop, layoutPop, crossTail, LAY } from "../page/viewpop.js";
import { table } from "../table/draw.js";
import { board } from "../board/draw.js";
import { SLOTS, UNITS, sums, axesOf, canAxis, isDay, put as putAxis } from "../cross/logic.mjs";
import { DEF as CAL, TIMES, VIEWS as CALVIEWS, WAYS, lookOf as calLook, parts as calParts } from "../cal/look.mjs";
import { crossPart } from "./cross-part.js";
import { addWin, seatIn } from "./cal-form.js";
import { stepIn } from "./sub-win.js";
import { KINDS, canPlace, SIZES, place as slotPut, ratioOf, sizeOf, slotsOf } from "../board/logic.mjs";
import { writeBox } from "../board/write.js";
import { dash } from "../dash/draw.js";
import { numCards, numCss } from "../dash/num.js";
import { DASH } from "../dash/logic.mjs";
import { plain } from "./plain.js";
import { kanbanDrag, kanbanHtml, kanbanNew, kanbanPick } from "../kanban/draw.js";
import { todoHtml } from "./todo.js";
import { arrange, viewValue, SORT_MAX } from "../table/logic.mjs";
import { cond, condOf } from "../core/cond.mjs";
import { dayOf, ymd as isoDay, weekday } from "../core/span.mjs";
import { clock, minutes } from "../cal/logic.mjs";
import { seg } from "../page/seg.js";
import { spanCss, spanNav } from "../page/span.js";
import { byIds, filterTest, findIn, given, bare as bareSift, chipVals, isChip, kindOf, live, pinIds, alike, renamed, sayRule, siftOpts, withVals, ymd } from "../table/filter.mjs";
import { findInput } from "../inputs/find/draw.js";
import { filterPop } from "./filter-pop.js";
import { printOut } from "./print.js";
import { propFind } from "./prop-find.js";
import { blockTone, pickCell, pickInput, toneOf } from "../inputs/pick-board/draw.js";
import { infoRows } from "../info/rows.js";
import { infoModes, quick } from "../info/modes.js";
import { MODE } from "../info/mode.mjs";
import { groupsOf } from "../info/logic.mjs";
import { calPart } from "./cal-part.js";
import { subList } from "./sub-list.js";
import { inputOf, idle } from "./inputs.js";
import { josa } from "../core/josa.mjs";
import { cellAlign, cellHtml, cellOpen, cellWidth } from "./cell.js";
import { cellFx } from "./cell-fx.js";
import { EST } from "../paste/own.mjs";
import { isWrong, unsaved, wrong } from "./unsaved.mjs";
import { differ, join, opening, typing, word } from "./look-steps.mjs";

export const viewPageCss = css`
.pv{display:contents}
.pv-tab{position:absolute;inset:0;display:flex}
.pv-tab.list{padding-left:var(--간격-틀)}   /* 표는 페이지 제목 시작선에서 시작(대표 261223) */
.pv-tab.off{visibility:hidden}
/* 표 · 달력이 보이는 탭: 머리 아래 선이 표의 윗선 — 화면 왼쪽 끝에서 보조창 위까지 한 줄로(대표 261223) */
.pg:has(.pv-tab.list:not(.off) :is(.tb-hr,.cx-h,.cr))>.pg-slot>.pg-head{border-bottom:var(--선-테두리)}
.pv-grid{flex:1;min-width:0;min-height:0}
.pv-tab.num{flex-direction:column;overflow-y:auto}   /* 숫자 카드와 줄들이 같이 굴러감 */
.pv-tab.num>.pv-grid{flex:none;height:auto;overflow-y:hidden}
.pv-tab.num .nc-c{padding:var(--간격-묶음) var(--간격-칸여백)}
.pv-tab.num>.nc{flex:none;padding-left:0;gap:var(--간격-칸여백);grid-template-columns:repeat(auto-fit,minmax(var(--크기-130),1fr))}
.pv-pin{position:fixed;left:var(--pop-x);top:var(--pop-y)}
.pv-fl{position:relative;flex:none;height:0;z-index:var(--층-팝오버)}
.pv-find{position:absolute;right:var(--pop-x);top:var(--pop-y);width:var(--w);height:var(--크기-36);box-sizing:border-box;display:flex;align-items:center;border-radius:var(--모서리-4);background:var(--회색-1);font-size:var(--글자-14)}
.pv-find::after,.pv-fc::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 var(--선-1) var(--회색-3);pointer-events:none}
.pv-find:focus-within::after,.pv-fc::after{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.pv-find[hidden]{display:none}
.pv-fp{position:relative}
.pv-fc.bare{pointer-events:none}
.pv-fc.bare .dt-r{pointer-events:auto}
.pv-fc.bare .dt{visibility:hidden}   /* 기간 글은 머리의 것 그대로 — 판만 그 아래에 */
.pv-fc.bare::after{display:none}
.pv-fc{position:absolute;right:var(--pop-x);top:var(--pop-y);width:var(--w);border-radius:var(--모서리-4)}   /* 칩 위에 겹친 자리 — 칩은 그대로 보이고 판만 아래에 뜸 */
.pv-fc .pk.on{background:transparent}
.pv-fc .pk>*{visibility:hidden}
.pv-fp,.pv-fp>.pk{border-radius:inherit}   /* 바깥 상자의 둥근 모서리를 안쪽 바탕이 덮지 않게 */
.pv-fp{height:var(--크기-32)}
.pv-info{flex:1;min-width:0;overflow-y:auto;padding:var(--간격-틀)}
`;
const val = (x) => (typeof x === "function" ? x() : x);
const stateHtml = (x) => (x ? pickCell({ opts: [{ v: x.t, t: x.t, c: x.c, dot: true }] }, x.t) : "");   /* 이름 옆 상태 배지 — 표의 상태 칸과 같은 점 + 글자 */
/* 정렬 · 묶음에 쓸 열 성격: 숫자 칸 · 날짜 칸 · 선택 칸의 옵션 순번(옵션 한 곳이 원본 — 고정 첫 값 lead 는 맨 앞) */
const NUM = { "숫자": true, "금액": true, "단위": true };
const optVals = (c) => { const L = (val(c.opts) || []).map((x) => (x && typeof x === "object" ? x.v : x)), F = Array.isArray(c.lead) ? c.lead.map(String) : []; return F.concat(L.filter((x) => !F.includes(x))); };
const NONE_DOC = "여기서는 보기만 합니다", TOOL_MIN = 900;   /* 글과 편집 도구가 나란히 들어가는 폭 */
const canGroup = (c) => !c.extra && (c.lead !== true || !!c.groups) && !["긴글", "파일", "사진", "편집기"].includes(c.input);   /* 묶을 수 있는 열 = 같은 값끼리 모을 수 있는 열 모두(대표 261222) — 글로 적는 제목 · 긴 글 · 파일은 뺌 */
const sortInfo = (c) => ({ num: (c.input || "글") === "글" && !!NUM[c.kind], date: c.input === "날짜", opts: c.input === "고르기" && !c.kind ? optVals(c) : null });
const CHIP = -2, CHNAME = "구분", ALL = { v: "전체", t: "전체" };
/* 도구 이름 → 그 도구가 가진 저장값 조각. 여기 없는 조각(열 차례 · 고정 · 너비)은 머리의 보기 설정 단추에만 나타남 */
const SHAPE = ["ratio", "size", "titleAt", "cards", "axis", "unit", "blank", "sum", "way", "row", "wd", "gap", "time", "md", "wk", "term"];   /* 저장값 slots 가운데 자리가 아니라 모양인 것 */
const FOLD_KEY = "hada.tools.fold"; let FOLD = false; try { FOLD = localStorage.getItem(FOLD_KEY) === "1"; } catch (e) { /* 펼친 꼴 */ }   /* 도구 단추 접기 — 이 브라우저에서 모든 메뉴가 같이 */
const OWN = { filter: (v) => v.filter, sort: (v) => v.sort.concat((v.slots || {}).order || []), group: (v) => v.group.concat((v.slots || {}).by || []), hide: (v) => { const at = Object.fromEntries(Object.entries(v.slots || {}).filter(([k]) => !SHAPE.concat("order", "by").includes(k))); return Object.keys(at).length ? at : v.hidden.slice().sort(); }, layout: (v) => Object.fromEntries(Object.entries(v.slots || {}).filter(([k]) => SHAPE.includes(k))) };
const TABLE = "표", CROSS = "교차", BOARD = "보드", DAYS4 = ["일정목록", "주간", "월간", "연간"], ALLVIEWS = [TABLE, CROSS, "목록", "카드", "갤러리", BOARD].concat(DAYS4, "피드"), KEEP = "보기";   /* KEEP = [저장]한 보기 방식을 두는 자리 */
export const NONE = { was: "되돌릴 것이 없습니다", now: "다시 할 것이 없습니다" };
const TURN_MS = 60, SEEN = 200;   /* SEEN = 열 너비를 정할 때 글 길이를 보는 줄 수 */
const FRESH = "hada-fresh", RENEW_MS = 10000;   /* 창을 오갈 때마다 읽지 않게 */

export function page(box, o, hk) {
  [iconBtnCss, pageCss, tabsCss, toolsCss, viewPopCss, asideCss, stateCss, spanCss, viewPageCss].forEach(style);
  const plainIcon = () => ({ icon: o.icon, tone: toneOf("회색") });   /* 아직 저장 안 된 줄의 그림 — 주인을 모르니 회색 */
  const host = document.createElement("div"); host.className = "pv"; box.innerHTML = ""; box.appendChild(host);   /* 제 뿌리를 따로 둠 — 치울 때 눌림 듣기도 같이 사라지게 */
  host.innerHTML = pageFrame();
  const headEl = host.querySelector('[data-pslot="head"]'), bodyEl = host.querySelector(".pg-body"), asideEl = host.querySelector('[data-pslot="aside"]');
  const flEl = document.createElement("div"); flEl.className = "pv-fl"; headEl.after(flEl);
  const P = { fold: false, tools: false, aside: false, side: "", sideDay: "", tab: o.tab || 0, bar: false /* 보조창 안 목록(o.bar): 도구 단추 · 필터 칩을 편 채인지 — 평소엔 접어 둠(대표 261227) */, pop: null, find: false, q: "", typing: false, cut: o.cut || 0, cutOn: true, chip: [], extra: null, five: {}, carry: null };   /* side = 보조창에서 보는 탭(빈 글 = 정보) · sideDay 거기서 보던 날 · pop = 설정 줄에서 열린 판(filter · sort · group · hide) · find = 찾기 칸이 펼쳐짐 · q 찾는 글 · chip 고른 칩 이름들(보는 동안만) · extra 다른 화면에서 들고 온 조건 { label, when } */
  const C = o.cuts && o.cuts.length ? o.cuts.map((c) => { const n = Object.assign({}, c); let at = "", f; n.hit = (day) => { if (day !== at) { at = day; f = cond(n, day); } return f; }; return n; }) : null;   /* 나눔 탭 */
  let A = null, dead = false, FI = null, FP = null, VP = null, FC = null;   /* FI 찾기 칸 · FP 필터 판 · VP 정렬 · 그룹화 · 보이기 숨기기 판 { vp 요소, body, find 속성 찾기 칸, at 정렬에서 열을 고르는 단계(없으면 null) } · FC 열린 필터 칩 { i, el, inp } */
  const T = o.tabs.map((tab, i) => { const box = document.createElement("div"); box.className = "pv-tab off" + (tab.list ? " list" : ""); bodyEl.appendChild(box);
    const t = { box, mode: "", been: {}, st: "", tbl: null, rows: [], cols: [], colOf: {}, undo: [], redo: [], arow: null, acol: null, deep: null, grp: null, owns: {}, edit: false, info: null, wait: [], held: null, low: new Set(), late: new Set(), found: "", busy: 0, queue: Promise.resolve(), saving: Promise.resolve(true), asking: false, looks: [] };   /* looks = 나눔 탭마다 { now 바꾸던 꼴(없으면 저장한 꼴), kept · pref 저장된 값 } · held = 고친 뒤 제자리에 붙잡아 둔 줄 · low = 방금 만들어져 맨 아래에 남겨 둔 줄 · late = 고친 뒤 거름에서 벗어났지만 남겨 둔 줄 · found = 지금 줄에 쓴 찾기 · busy = 줄을 넣고 빼는 일의 남은 수 · queue = 그 일이 모두 끝나는 때 · saving = 보낸 칸들의 답이 모두 온 때(모두 저장됐는가) · asking = 여러 줄 지우기 · 일을 묻거나 보내는 중 */
    if (tab.list) { t.stash = new Map(); t.U = unsaved({ value: tab.list.value, make: tab.list.make, miss: (k) => t.colOf[k].label + josa(t.colOf[k].label, "을", "를") + " 적어야 저장됩니다" }); t.L = listWith(tab.list, t.U, () => leadOf(t)); }
    /* 표의 Esc 보다 먼저: 틀린 값인 칸을 고른 채 = 원래 값으로 → 보조창이 열려 있으면 = 보조창 닫기(범위 풀기는 표가 먼저) */
    if (tab.list) box.addEventListener("keydown", (e) => { const s = t.tbl && !t.edit ? t.tbl.state() : null; if (e.key !== "Escape" || e.isComposing || !s || !s.sel || s.end) return; const red = !s.line && isWrong(t.U.get(s.sel.row, s.sel.col)); if (!red && !P.aside) return; e.preventDefault(); e.stopPropagation(); if (red) unbad(i, s.sel.row, s.sel.col); else asideClose(); }, true);
    return t; });
  /* 명세의 표에 저장 안 된 줄 · 칸을 얹은 것 — 표 · 보조창은 모두 이것으로 읽음 */
  function listWith(L, U, lead) {
    const mine = (f, own) => (row, col) => (U.isNew(row = U.now(row)) ? own(row, col) : f ? f(row, col) : "");
    return Object.assign({}, L, { value: U.value, text: (row, col) => { const b = U.bad(row, col); return b ? b.t : mine(L.text, (x, c) => String(U.value(x, c)))(row, col); },
      title: mine(L.title, (row) => String(U.value(row, lead())) || "새 " + L.noun), sub: mine(L.sub, () => ""), titleNote: L.titleNote && mine(L.titleNote, () => ""), subs: L.subs && mine(L.subs, () => []), leadIcon: L.leadIcon && mine(L.leadIcon, () => null), icon: L.icon && mine(L.icon, plainIcon), est: L.est && mine(L.est, () => ""), markOf: L.markOf && mine(L.markOf, () => null) });
  }
  const listOf = (i) => T[i].L || null;
  const VT = o.tabs.length === 1 && o.tabs[0].list && o.tabs[0].list.viewFrom ? o.tabs[0].list.views : null;   /* 나눌 것이 없고 보기가 여럿인 목록 = 보기가 탭(viewFrom { 보기: 줄이 이만큼부터 처음 보기 }) */

  asideGrip(asideEl);

  // ── 머리 ──
  /* 탭과 같이 나오는 달력(개별 페이지 · 보조창)도 「오늘」 옆에서 목록 · 주간 · 월간 · 연간을 바로 바꿈(대표 261225) — 캘린더 메뉴와 같은 차례 · 글자. 그 탭이 그릴 수 있는 것만 */
  const segOf = (i) => { const t = T[i], V = isCal(t.mode) ? viewsOf(i) : [], L = CALVIEWS.filter(([k]) => V.includes(k)); const F = isCal(t.mode) && listOf(i) && (listOf(i).hint.cal || {}).faces; return L.length > 1 ? seg({ label: "보기", list: L, cur: t.mode, act: 'data-pg="calseg"' }) : F ? seg({ label: "보이는 것", list: F.map(([n]) => [n, n]), cur: t.face || F[0][0], act: 'data-pg="calface"' }) : ""; };   /* 보기가 하나뿐인 캘린더 = 덧글을 바꿔 보는 세그먼트(구성의 faces [[이름, 칸]] — 수강의 수업 탭: 학습 · 과제 · 테스트, 대표 261226) */
  const nav = (s) => spanNav({ unit: s.unit, label: s.label() }), spanOf = () => o.span || o.tabs[P.tab].span;
  const faced = (x, t) => (LAY[t.mode] ? Object.assign({}, x, { icon: LAY[t.mode] }) : x);   /* 탭 아이콘 = 지금 보기 */
  /* 탭 숫자: 필터 · 찾기와 상관없이 그 탭의 줄 전부에서, 아직 저장 안 된 새 줄은 빼고 */
  const nums = () => { const t = T[0], L = listOf(0), day = isoDay(new Date()), old = t.rows.filter((row) => !t.U.isNew(row)); return C.map((c) => { if (!c.count || t.st !== "ok") return null; const h = c.hit(day); return old.filter((row) => h((k) => L.value(row, k))).length; }); };
  let toldAt = "", NUM = [], headWas = null; const told = () => (C && C.some((c) => c.count) ? JSON.stringify((NUM = nums())) : ((NUM = []), ""));   /* headWas = 놓아 둔 머리 글 — 같으면 다시 놓지 않음(머리를 갈면 쪽 전체의 자리를 다시 셈) */
  function head() {
    toldAt = told();
    const tab = o.tabs[P.tab], t = T[P.tab]; t.dirty = isDirty(P.tab); t.box.classList.toggle("shut", shut());
    const html = pageHead({ path: val(o.path), close: o.close, fold: P.fold, icon: o.icon, tone: o.tone, badge: val(o.badge), title: val(o.title), twin: WK && WK.twin && WK.twin.name, help: o.help, state: stateHtml(val(o.state)), sub: val(o.sub),
      row: (o.span ? ((tab.list || {}).free ? "" /* 날짜 없는 시간표 = 기간 넘기기 없음 */ : nav(o.span)) : tabs(TABL = VT ? { tabs: VT.map((v) => ({ label: v, icon: LAY[v] })), cur: VT.indexOf(t.mode) } : C ? { tabs: C.map((c, i) => Object.assign(faced(c, t), { num: NUM[i] == null ? null : NUM[i] })), cur: P.cut } : { tabs: o.tabs.map((x, i) => (x.list ? faced(x, T[i]) : x)), cur: P.tab })) + toolBtns({ lead: tab.span && !o.span && !(tab.list || {}).free ? nav(tab.span) + segOf(P.tab) : t.navHtml && isCal(t.mode) ? t.navHtml : "",   /* 탭이 여럿인 페이지의 달력 = 기간 넘기기를 도구 자리(돋보기 옆)에 · 탭이 하나면 탭 자리(대표 261227) */ keys: (o.bar && tab.list ? (P.find ? ["search"] : []) /* 돋보기 · 설정 단추는 보조창 탭 줄에 처음부터(대표 261227) — 여기는 펼친 찾기 칸만 */ : tab.keys).filter((k) => (k !== "add" || ((tab.list.make || tab.list.adder) && !shut())) && (k !== "search" || t.mode !== DASH)), fold: o.under || o.bar ? null : FOLD, on: { settings: P.tools, aside: P.aside, search: !!P.q }, dirty: t.dirty ? Math.max(1, Object.values(changed(t)).filter(Boolean).length) : 0, filter: !!t.tbl && t.tbl.state().filter.rules.some(live), find: P.find, chips: t.tbl && !(o.bar && !P.bar) ? cutChip(t).concat(wordChip(t), fchips(t).map((i) => chipOf(t, i))) : [], add: tab.list ? ((tab.list.make || tab.list.adder || {}).name || tab.list.noun + " 추가") : "" }), under: tab.list && P.tools ? viewRow() : "" }), fresh = html !== headWas;
    if (fresh) { headWas = html; headEl.innerHTML = html; foldTabs(); const p = headEl.querySelector('.pt-b[aria-selected="true"]'); if (p && p.parentNode.scrollWidth > p.parentNode.clientWidth) p.parentNode.scrollLeft = p.offsetLeft - N["간격-틀"]; }   /* 탭이 넘치면 고른 탭이 보이게 */
    if (FP) FP.sync();
    popDraw(); const pe = flEl.querySelector(".vp");   /* 판 자리: 누른 단추의 오른쪽 끝에 맞춤 · 창 아래로 넘치지 않게 */
    if (pe) { const b = headEl.querySelector('.ps-b[aria-pressed="true"]').getBoundingClientRect(), h = pe.offsetParent.getBoundingClientRect(); pe.style.setProperty("--pop-x", Math.round(h.right - b.right) + "px"); pe.style.setProperty("--pop-y", Math.round(h.bottom) + "px"); }
    const at = headEl.querySelector(".pl-find"), shut0 = FI.box.hidden; FI.box.hidden = !at; if (at && (fresh || shut0)) over(FI.box, at);
    if (FC) { const b = headEl.querySelector('[data-pg="fchip"][data-i="' + FC.i + '"]'); if (b) over(FC.el, b); else chipOff(); }
  }
  /* 도구 줄이 다음 줄로 넘어가거나 탭이 잘리면 탭부터 하나로 접음(휴대폰은 옆으로 밀어 봄) */
  function foldTabs() {
    headEl.classList.remove("one"); const a = headEl.querySelector(".pg-row>.pt"), b = headEl.querySelector(".pg-row>.pl"); if (!a || a.children.length < 2 || !a.parentNode.clientWidth || document.documentElement.dataset.vw === "phone") return;
    const L = b ? b.children : [], wraps = L.length > 1 && L[L.length - 1].getBoundingClientRect().top >= L[0].getBoundingClientRect().bottom; headEl.classList.toggle("one", wraps || a.scrollWidth > a.clientWidth + 1);
  }
  let TABL = null, wideAt = 0; const headSize = new ResizeObserver(() => { const w = bodyEl.parentNode.clientWidth; if (!dead && w !== wideAt) { wideAt = w; headWas = null; foldTabs(); } }); headSize.observe(bodyEl.parentNode);
  /* 머리 아래 층의 것을 머리 안의 그 자리 위에 놓음 */
  function over(el, at) { const b = at.getBoundingClientRect(), L = flEl.getBoundingClientRect(); el.style.setProperty("--pop-x", L.right - b.right + "px"); el.style.setProperty("--pop-y", b.top - L.top + "px"); el.style.setProperty("--w", b.width + "px"); }

  // ── 보기 설정 줄: 켜진 것 칩 · 걸린 도구 · 열린 판(머리 아래 층) — 표의 보기 상태를 그대로 읽음 ──
  function viewRow() {
    const t = T[P.tab], S = t.tbl ? t.tbl.state() : null;
    if (!S) return toolRow({ chips: [], on: {}, was: {}, open: null });
    return toolRow({ still: !!o.under /* 보조창 안에서는 저장 없음 — 저장한 꼴은 개별 페이지에서 고침 */, icon: LAY[t.mode], only: t.mode === DASH ? ["layout"] : board1(t) && !KINDS[t.mode] && t.mode !== CROSS ? ["filter"].concat(S.groupMax ? "group" : [], seats(P.tab) || gridFace(P.tab) || t.mode === BOARD ? "hide" : [], "layout") : null, dirty: t.dirty, chips: t.tbl.chips().filter((c) => c.k !== "filter" || !fchips(t).includes(c.i)).map((c) => (c.k === "filter" ? Object.assign({}, c, { t: "필터 · " + ruleText(t, c.i) + (S.cols[S.filter.rules[c.i][0]].hidden ? " (숨김)" : "") }) : c)), was: changed(t), on: { filter: S.filter.rules.some(live), sort: sortNow(t).length > 0, group: S.group.length > 0 || !!(t.mode === CROSS && lookOf(S).by) }, open: P.pop });
  }
  const POP = { sort: "정렬", group: "그룹화", hide: "표시할 정보", layout: "레이아웃" };
  /* 보드 카드의 자리 = 갤러리와 같은 여섯 자리(대표 261226). 안 고른 처음 값: 제목 아래 · 표지 아래 1 · 2 = 힌트 sub 의 차례, 배지는 빈 자리 · 묶은 속성(열 · 줄 머리)은 자리에서 빠짐 */
  const kbSlots = (i, saved, group) => { const cols = slotCols(i), sub = ((listOf(i).hint || {}).sub || []).filter((k) => cols.some((c) => c.key === k)), base = { tl: "", tr: "", bt: sub[0] || "", p1: sub[1] || "", p2: sub[2] || "", p3: "" }; Object.keys(base).forEach((k) => { if (saved && typeof saved[k] === "string") base[k] = saved[k]; }); return slotsOf("갤러리", cols, listOf(i).hint, base, group || []); };
  const slotPick = (i, kind, saved, at, group) => { const cols = slotCols(i); return slotPop({ slots: KINDS[kind === BOARD ? "갤러리" : kind].slots, now: kind === BOARD ? kbSlots(i, saved, group) : slotsOf(kind, cols, listOf(i).hint, saved, []), name: (k) => cols.find((c) => c.key === k).label, group: group || [], at, title: listOf(i).owner ? "제목" : T[i].colOf[leadOf(T[i])].label, cols: cols.filter((c) => !c.extra).map((c) => ({ key: c.key, label: c.label, off: !canPlace(c) })) }); };   /* 줄 보기의 자리 판 — 보기 설정과 대시보드 카드가 같이 씀 */
  /* 자리가 따로 있는 보기: 교차표 = 줄 · 열 · 칸 값, 달력 = 어느 날짜로 놓을지(날짜가 여럿일 때) */
  const daysOf = (i) => slotCols(i).filter((c) => isDay(c) && !c.loose), seats = (i) => (T[i].mode === CROSS ? SLOTS : !isCal(T[i].mode) ? null : ((L) => (L.length ? L : null))((!listOf(i).free && daysOf(i).length > 1 ? [{ k: "d", label: "날짜", must: true, can: isDay }] : []).concat(slotCols(i).some((c) => canTint(i, c)) ? TINT_SLOTS.map((x) => Object.assign({ can: (c) => canTint(i, c) }, x)) : [])));
  /* 달력 블록의 띠색 · 바탕색으로 쓸 열(대표 261224): 처음 값 = 메뉴 구성(look.캘린더 band · fill), 없으면 세부 · 상태의 열 */
  const hueKey = (i) => { const L = listOf(i), c = [L.hint.kind, L.hint.state].map((k) => T[i].colOf[k]).find((x) => x && val(x.opts)); return c ? c.key : ""; };
  const canTint = (i, c) => !c.loose && !c.extra && (c.input === "체크" || (c.input === "고르기" && (val(c.opts) || []).some((x) => x && x.c && x.c !== "없음")));
  const tintNow = (i, S) => Object.fromEntries(TINT_SLOTS.map(({ k }) => { const v = (S || {})[k], first = (listOf(i).hint.cal || {})[k]; return [k, v === "" || (v && T[i].colOf[v]) ? v : first && T[i].colOf[first] ? first : hueKey(i)]; }));
  const paintOf = (i, row, k) => { const L = listOf(i), c = T[i].colOf[k]; return !c ? "" : L.paint ? L.paint(row, k) : (val(c.opts) || []).filter((x) => x.v === L.value(row, k)).map((x) => x.c)[0]; };
  const axesNow = (i, S) => axesOf(slotCols(i), Object.assign({}, listOf(i).hint, { cut: cutting() ? C[P.cut].col : "" }), S, !!termAt(i)), dayNow = (i, S) => (daysOf(i).some((c) => c.key === (S || {}).d) ? S.d : (listOf(i).hint.cal || {}).date);
  /* 교차표의 나머지 꼴(줄 차례 · 묶기 · 칸 모양 · 감춘 합계 열) */
  const gridFace = (i) => T[i].mode === "교차표" && !!listOf(i).face, lookOf = (S, i = P.tab) => { const x = S.slots || {}, F = listOf(i).face; return { order: x.order || [], by: x.by || "", icon: x.face ? x.face === "아이콘" : gridFace(i) && !!F.on, icons: Object.assign({}, F && (!x.v || x.v === F.col) && F.icons, x.icons), off: x.off || [], empty: !!x.empty, nest: x.nest || "" }; }, sortNow = (t) => (t.mode === CROSS ? lookOf(t.tbl.state()).order : t.tbl.state().sort);
  const sortCols = (t) => (t.mode === CROSS && t.tbl && typeof t.tbl.ends === "function" /* 보기를 막 바꾼 때는 앞 보기의 부품이 아직 남아 있음 */ && axesNow(P.tab, t.tbl.state().slots) ? [{ key: "", label: t.colOf[axesNow(P.tab, t.tbl.state().slots).y].label + " (줄 값)" }].concat(t.tbl.ends().map((e) => ({ key: e.k, label: e.t === "합계" ? "합계" : "합계 · " + e.t }))) : t.cols.filter((c) => !c.extra).map((c) => ({ key: c.key, label: c.label })));
  const seatNow = (i, S) => (T[i].mode === CROSS ? axesNow(i, S) || {} : Object.assign({ d: dayNow(i, S) }, tintNow(i, S))), rowsBy = (i) => slotCols(i).filter((c) => canAxis(c) && !isDay(c) && c.key !== (listOf(i).hint.cal || {}).date), rowNow = (i, S) => { const L = rowsBy(i), k = (S || {}).row; return k === "" || L.some((c) => c.key === k) ? k : (L.find((c) => c.who) || L.find((c) => c.input === "고르기" && !c.link && !c.multi && !(cutting() && C[P.cut].col === c.key)) || L[0] || { key: "" }).key; };
  const seatPick = (i, saved, at) => slotPop({ slots: seats(i), now: seatNow(i, saved), name: (k) => (slotCols(i).find((c) => c.key === k) || { label: k }).label, group: [], at, cols: slotCols(i), tail: T[i].mode !== CROSS ? "" : crossSeat(i) });
  const crossSeat = (i) => { const t = T[i], S = t.tbl.state(), P1 = axesNow(i, S.slots) || {}, c = t.colOf[P1.v], K = lookOf(S, i); return crossTail(Object.assign({}, K, { at: VP.mark, opts: c && c.input === "고르기" ? (optsOf(t)(P1.v) || []).map((x) => x.v) : [], ends: t.tbl.ends() })); };
  /* 고른 보기만의 모양: 교차표의 날짜 단위 · 빈 날, 주간의 타임라인 · 표와 줄 기준 */
  const calWays = (i, S) => { const L = calLook(T[i].mode, S); return calParts(L).filter((x) => !["way", "row"].includes(x.k) && (x.k !== "wk" || (termAt(i) && termAt(i).fit))).map((x) => Object.assign({}, x, { cur: L[x.k], base: CAL[x.k] })); };   /* 캘린더 메뉴와 같은 칸(cal/look.mjs) */
  const waysOf = (i, S) => { const TA = (base) => ({ title: "제목 자리", k: "titleAt", list: [["아래", "표지 아래"], ["위", "표지 위"]], base, cur: (S || {}).titleAt || base });   /* 갤러리 · 보드가 같은 설정(대표 261226) — 처음 값만 다름: 갤러리 = 표지 위 · 보드 = 표지 아래 */
    if (T[i].mode === "갤러리") return [{ title: "크기", k: "size", list: SIZES.map((v) => [v, v]), base: "보통", cur: sizeOf(S) }, TA("위")]; if (T[i].mode === BOARD) return [{ title: "크기", k: "size", list: SIZES.map((v) => [v, v]), base: "작게", cur: (S || {}).size || "작게" }, { title: "표지 비율", k: "ratio", list: [["세로", "세로"], ["가로", "가로"]], base: "세로", cur: ratioOf(S) }, TA("아래")]; if (T[i].mode === "월간") return calWays(i, S); if (T[i].mode === "주간") return [{ title: "주간의 모양", k: "way", list: WAYS, cur: (S || {}).way || TIMES }].concat((S || {}).way === TABLE ? { title: "줄 기준", k: "row", list: [["", "요일별"]].concat(rowsBy(i).map((c) => [c.key, c.label + "별"])), cur: rowNow(i, S) } : [], calWays(i, S));
    const X = T[i].mode === CROSS && axesNow(i, S); return !X ? [] : ([X.y, X.x].some((k) => daysOf(i).some((c) => c.key === k)) ? [{ title: "날짜 단위", k: "unit", list: UNITS.map((u) => [u, u]), cur: X.unit }, { title: "빈 날", k: "blank", list: [["1", "보임"], ["", "숨김"]], cur: X.blank ? "1" : "" }] : []).concat({ title: "합계", k: "sum", list: sums(T[i].colOf[X.v]), cur: X.sum }); };
  function popDraw() {
    if (!VP) return; const t = T[P.tab], S = t.tbl.state(), nm = (k) => t.colOf[k].label, col = (k) => ({ key: k, label: nm(k) }), sorts = sortNow(t), sc = sortCols(t), sn = (k) => (sc.find((x) => x.key === k) || {}).label || "", pick = !sorts.length || VP.at != null, back = VP.body.contains(document.activeElement);
    put(VP.body, P.pop === "sort" ? sortPop({ pick, rows: sorts.map((x) => ({ label: sn(x[0]), dir: x[1] })), cols: sc.filter((c) => !sorts.some((x, n) => x[0] === c.key && n !== VP.at)), max: SORT_MAX })
      : P.pop === "group" && t.mode === CROSS ? groupPop({ max: 1, cur: [lookOf(S).by].filter(Boolean), cols: t.cols.filter((c) => canGroup(c) && !c.lead && ![axesNow(P.tab, S.slots).y, axesNow(P.tab, S.slots).x].includes(c.key) && t.tbl.can(c.key)).map((c) => col(c.key)) })
      : P.pop === "group" ? groupPop({ empty: t.mode === BOARD ? lookOf(S).empty : null, nest: t.mode === BOARD && t.kbNest ? t.kbNest() : null, none: t.mode + "는 묶지 않습니다 · 날짜 순서 하나로 읽습니다", cur: t.mode === BOARD && !S.group.length ? boardAxes(P.tab) : S.group, max: S.groupMax, cols: !S.groupMax ? [] : t.cols.filter(canGroup).map((c) => col(c.key)) })
      : P.pop === "layout" ? layoutPop({ list: rowsViews(P.tab), dash: viewsOf(P.tab).includes(DASH) && DASH, base: baseOf(P.tab), cur: t.mode, went: t.went, moved: modeOff(t), ratio: t.mode === "갤러리" ? ratioOf(S.slots) : "", why: whyOf(P.tab), names: listOf(P.tab).free ? { "캘린더": "시간표" } : {}, more: waysOf(P.tab, S.slots).filter((x) => x.k !== "term" || !listOf(P.tab).free).map((x) => (listOf(P.tab).free && x.k === "wd" ? Object.assign({}, x, { list: x.list.filter(([v]) => v !== 1), note: "숫자 5 · 7" }) : x)) })
      : seats(P.tab) ? seatPick(P.tab, S.slots, VP.at)
      : gridFace(P.tab) ? crossTail(Object.assign({}, lookOf(S), { at: VP.mark, opts: (optsOf(t)(listOf(P.tab).face.col) || []).map((x) => (x && typeof x === "object" ? x.v : x)), ends: [] }))
      : board1(t) ? slotPick(P.tab, t.mode, S.slots, VP.at, t.mode === BOARD && !S.group.length ? boardAxes(P.tab) : S.group)
      : hidePop({ rows: S.order.concat(S.all.filter((k) => S.cols[k].hidden && !S.cols[k].extra)).map((k) => ({ key: k, label: nm(k), on: !S.cols[k].hidden, fixed: S.cols[k].lead || S.cols[k].lock || S.group.includes(k) })) }));
    VP.find.show(P.pop === "layout" ? false : P.pop === "sort" ? pick : P.pop !== "hide" || !board1(t) || VP.at != null); if (back) VP.find.focus();
  }
  const sortAt = (at) => { VP.at = at; popDraw(); if (at != null) VP.find.focus(); };
  const popKey = (e) => { if (e.key !== "Escape" || !box.getClientRects().length || (FP && FP.inner()) || (e.target.closest && e.target.closest(".vp-f") && (e.isComposing || (FP || VP.find).typed()))) return; e.preventDefault(); e.stopPropagation(); popBack(); };   /* Esc = 가장 안쪽 겹(판)부터 */
  /* 열을 더 고르던 중이면 걸어 둔 줄로, 아니면 판 닫기 */
  const popBack = () => { if (FP ? FP.back() : VP.at != null) { if (VP) sortAt(null); } else popSet(null); };
  const popAway = (e) => { if (FP) FP.leave(e.target); if (!e.target.closest || !e.target.closest(".vp,.ps")) popSet(null); };
  function popSet(k) {
    if (!P.pop !== !k) { const f = k ? "addEventListener" : "removeEventListener"; window[f]("keydown", popKey, true); window[f]("pointerdown", popAway, true); }
    P.pop = k;
    if (FP && k !== "filter") { const back = flEl.contains(document.activeElement); FP.destroy(); FP = null; fpEl.remove(); if (back) focus(); }
    if (VP) { const back = VP.vp.contains(document.activeElement); VP.vp.remove(); VP = null; if (back) focus(); }
    if (POP[k]) { const vp = document.createElement("div"), body = document.createElement("div"); vp.className = "vp " + k; vp.setAttribute("role", "dialog"); vp.setAttribute("aria-label", POP[k]); body.className = "vp-b"; vp.append(body); vp.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); }); flEl.append(vp); VP = { vp, body, at: null, find: propFind(vp, popBack) }; }
    if (!FP && k === "filter") { const t = T[P.tab], S = () => t.tbl.state(); flEl.appendChild(fpEl); FP = filterPop(fpEl, { cols: () => t.cols.filter((c) => canSift(c) && kindOf(c)), note: (c) => (S().cols[c].hidden && !S().cols[c].extra ? "숨김" : ""), get: () => S().filter, set: (value) => t.tbl.send({ type: "filter", value }), close: () => popSet(null) }); }
    head(); if (VP) VP.find.focus();
  }
  const fpEl = document.createElement("div"); fpEl.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); });   /* 안쪽 겹이 받은 Esc 는 보조창 · 페이지까지 가지 않음 */

  // ── 찾기 칸 · 필터 칩 ──
  const findAway = (e) => { if (!P.q && !FI.box.contains(e.target) && !(e.target.closest && e.target.closest('[data-k="search"]'))) setTimeout(() => { if (!dead && P.find && !P.q) findSet(false); }, 0); };   /* 빈 채로 밖을 누르면 접힘 — 그 누름의 일이 끝난 뒤에. 먼저 접으면 머리가 다시 그려져 그 누름이 단추에 닿지 못함 */
  function findSet(open) {
    if (P.find !== open) window[open ? "addEventListener" : "removeEventListener"]("click", findAway, true);
    const back = !open && FI.box.contains(document.activeElement); P.find = open; head(); if (open) FI.focus(); else if (back) focus();
  }
  /* 찾기가 바뀜: 지금 표만 다시 거름(다른 탭은 옮겨 갈 때) */
  function findRun() { const t = T[P.tab]; if (t.tbl && t.found !== foundKey()) { t.late.clear(); reorder(P.tab, undefined, undefined, true); } head(); }
  const foundKey = () => JSON.stringify([P.q, P.typing]);
  function findBox() {
    const el = document.createElement("div"); el.className = "pv-find"; el.dataset.part = "찾기 칸"; flEl.appendChild(el);
    el.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); });
    return Object.assign(findInput(el, { v: "", label: "찾기", ph: "검색", bar: true }, (f) => { if (f.t === "close") return findSet(false); P.q = f.v; P.typing = f.typing; findRun(); }), { box: el });
  }
  /* 머리의 필터 칩 = 지금 필터의 '고르기 · 이다' 조건들(몇째 조건인가) — 저장 전에도 바로 보임(대표 261224) */
  const sifts = (t) => { const S = t.tbl.state(); return (k) => (S.cols[k] || {}).filter || ""; };
  const fchips = (t) => t.tbl.state().filter.rules.flatMap((r, i) => (isChip(r, sifts(t)) ? i : []));
  const chipDirty = (t, r) => { const flat = (x) => JSON.stringify(x[2].filter(Boolean).slice().sort()), was = JSON.parse(t.kept || '{"filter":{"rules":[]}}').filter.rules.filter((x) => x[0] === r[0] && x[1] === "is"); return !!o.prefs && !was.some((x) => flat(x) === flat(r)); };
  const ruleText = (t, i) => { const S = t.tbl.state(), r = S.filter.rules[i], c = t.colOf[r[0]], sel = S.cols[r[0]].filter === "sel" && Array.isArray(r[2]), L = sel ? val(siftOpts(c)) || [] : []; return live(r) ? sayRule(sel ? [r[0], r[1], r[2].map((v) => (L.find((x) => x.v === v) || { t: v }).t)] : r, S.cols[r[0]].filter, c.label) : c.label; };
  const ruleSet = (t, fn) => { const f = t.tbl.state().filter; t.tbl.send({ type: "filter", value: { any: f.any, rules: fn(f.rules) } }); };
  /* 필터 칩의 얼굴: 고른 값 = 표 칸과 같은 모양(옵션 칩 · 상태는 점 + 글자) 하나와 나머지 수, 안 골랐으면 회색 '전체' */
  function chipOf(t, i) {
    const r = t.tbl.state().filter.rules[i], c = t.colOf[r[0]], V = r[2].filter(Boolean);
    return { i, all: !V.length, t: ruleText(t, i), name: c.label, face: V.length ? pickCell({ opts: siftOpts(c), kind: c.input === "고르기" ? c.kind : "" }, V[0]) : pickCell({ opts: [ALL] }, ALL.v), more: V.length > 1 ? V.length - 1 : 0, dirty: chipDirty(t, r) };
  }
  /* 메뉴 구성의 칩(누르면 그 조건으로) — 필터와 달리 저장하지 않음 */
  const wordsOf = (t) => { const L = listOf(T.indexOf(t)), x = P.extra; return ((L && L.chips && L.chips.list()) || []).concat(x ? { v: x.label, t: x.label, c: "없음", when: x.when } : []); };
  const wordHit = (t) => { const f = P.chip.length ? wordsOf(t).filter((x) => P.chip.includes(x.v)).map((x) => condOf(x.when, ymd(new Date()))) : []; return f.length ? (get) => f.some((hit) => hit(get)) : null; };
  /* 한 주씩 넘기는 메뉴(menus/weekly.mjs) — 제목 스위치 · 보기 바꾸기로 오갈 때 칩에서 고른 값이 따라감. five = { 열: [값] }, 여기 없는 열의 것도 돌아갈 때를 위해 지님 */
  const WK = (o.tabs[0].list || {}).weekly, fiveNow = () => { const t = T[P.tab]; return Object.assign({}, P.five, t.tbl ? chipVals(t.tbl.state().filter, sifts(t)) : P.carry); };
  function fiveSet(five) { P.five = five; P.carry = five; const t = T[P.tab]; if (t.tbl && t.st === "ok") { quiet(t, () => carryIn(t)); snap(t); head(); asideLeft(); } }
  function carryIn(t) { const V = P.carry; if (!V || !WK) return; P.carry = null; const f = t.tbl.state().filter, g = withVals(f, sifts(t), V); if (JSON.stringify(f) !== JSON.stringify(g)) t.tbl.send({ type: "filter", value: g }); }
  function wordChip(t) { const L = wordsOf(t), c = listOf(T.indexOf(t)).chips, name = (c && c.name) || CHNAME; return !L.length ? [] : [{ i: CHIP, all: !P.chip.length, name, t: name + " " + (P.chip.join(", ") || ALL.t), face: P.chip.length ? pickCell({ opts: L }, P.chip[0]) : pickCell({ opts: [ALL] }, ALL.v), more: Math.max(0, P.chip.length - 1) }]; }
  function wordSet(L) { P.chip = L; const t = T[P.tab]; t.late.clear(); reorder(P.tab); head(); asideLeft(); noted(t); }
  function chipOff() { const c = FC; if (!c) return; FC = null; c.inp.destroy(); c.el.remove(); }
  function chipOpen(i, from) {
    chipOff(); const t = T[P.tab], word = i === CHIP, r = word ? [0, 0, P.chip] : t.tbl.state().filter.rules[i], c = word ? { label: wordChip(t)[0].name, opts: wordsOf(t), input: "고르기" } : Object.assign({}, t.colOf[r[0]], { opts: siftOpts(t.colOf[r[0]]) }), el = document.createElement("div"); el.className = "pv-fc"; el.innerHTML = '<div class="pv-fp"></div>'; el.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); }); flEl.appendChild(el);
    /* 순서와 색은 여기서도 바꿈(새 옵션은 만들지 않음) */
    const E = c.edit && (() => Object.assign({}, val(c.edit), { add: null }));
    const inp = pickInput(el.firstChild, { v: r[2], opts: c.opts, edit: E, kind: c.input === "고르기" ? c.kind : "", multi: true, all: true, size: "칸", ph: c.label, label: c.label + " 필터" }, (f) => { if (f.t === "save" && word) wordSet(f.v ? f.v.split(", ") : []); else if (f.t === "save") { const V = f.v ? f.v.split(", ") : [], to = WK && !WK.free ? WK.day(r[0], V) : ""; ruleSet(t, (R) => R.map((x, n) => (n === i ? [x[0], x[1], V] : x))); if (to) spanGo(to); } else if (["enter", "cancel", "drop", "next", "prev"].includes(f.t)) { chipOff(); if (f.t !== "drop") focus(); } });
    FC = { i, el, inp }; over(el, from); inp.send({ type: "focus" }); inp.el.focus({ preventScroll: true }); inp.send({ type: "open" });
  }

  // ── 거름: 필터 + 찾기 ──
  /* 칸에 보이는 글(추정 값도) */
  const shown = (L, c, row) => { const e = L.est ? L.est(row, c.key) : "", say = inputOf(c).say; return e ? e + EST : say ? say(c, L.value(row, c.key)) : String(L.text(row, c.key)); };
  /* 지금 걸린 거름 → (줄 → 남는가) 또는 null */
  function sieve(i, keep) {
    const t = T[i], L = listOf(i), S = t.tbl.state(), f = filterTest(S.filter, (k) => S.cols[k].filter, L.value, ymd(new Date())), n = P.cutOn && C ? C[P.cut] : null, w = wordHit(t), on = S.filter.rules.map((r) => r[0]), k5 = WK ? (row) => WK.test(row, on) : null, cols = S.order.map((k) => t.colOf[k]);
    const base = (row) => (!n || inCut(n, L, row)) && (!w || w((k) => L.value(row, k))) && (!k5 || k5(row)) && (!f || f(row)), said = keep && t.said ? t.said : (t.said = new Map()), cells = (row) => { let x = said.get(row); if (!x) said.set(row, (x = cols.map((c) => ({ t: shown(L, c, row), name: c.lead === true, date: c.input === "날짜" })))); return x; } /* 줄의 글은 한 번만 만듦 — 찾는 글을 이어 치는 동안(keep)은 앞 글자 때 만든 것을 그대로 씀. 다른 까닭으로 다시 거르면(값 · 열 · 필터가 바뀜) 새로 만듦 */, q = findIn(P.q, P.typing, t.rows.filter(base), cells);
    return f || q || n || w || k5 ? (row) => base(row) && (!q || q(row)) : null;
  }
  const inCut = (n, L, row) => n.hit(isoDay(new Date()))((k) => L.value(row, k));
  const cutting = () => !!C && P.cutOn, shut = () => cutting() && !!C[P.cut].shut;   /* shut = 추가하지 않는 탭(서버의 탭 구성 — 종강) */
  /* 만든 줄이 지금 탭에 안 보이면 그 줄이 간 탭 이름 */
  const cutOf = (L, rows) => (!cutting() ? "" : [...new Set(rows.filter((row) => !inCut(C[P.cut], L, row)).map((row) => (C.find((n) => inCut(n, L, row)) || {}).label).filter(Boolean))].join(" · "));
  /* 새 줄에 미리 넣는 탭의 값 — 사람이 고를 수 있는 열일 때만(서버가 정하는 열이면 비워 둠) */
  const cutFit = (t) => { const n = cutting() && C[P.cut], fit = t.L.make.fit ? t.L.make.fit() : {}; (n ? [n].concat(n.and || []) : []).forEach((x) => { const c = t.colOf[x.col]; if (c && !c.ro && x.is && x.is[0] !== "false") fit[x.col] = c.input === "체크" ? true : x.is[0]; }); return fit; };
  function cutChip(t) {
    if (!C) return []; const n = C[P.cut], c = t.colOf[n.col], on = P.cutOn, one = n.is && !n.and && !(c && c.input === "체크"), name = c && one ? c.label : n.is && !one ? "구분" : c ? c.label : n.col || "기간", face = (v) => pickCell({ opts: (c && val(c.opts)) || [{ v, t: v, c: "없음" }] }, v);
    return [{ cut: true, all: !on, on, t: on ? name + " " + (one ? n.is.join(", ") : n.label) + " · 누르면 모두 보기" : name + " 전체 · 누르면 " + n.label + "만 보기", name, face: on ? (one ? face(n.is[0]) : pickCell({ opts: [{ v: n.label, t: n.label, c: "없음" }] }, n.label)) : pickCell({ opts: [ALL] }, ALL.v), more: on && one ? n.is.length - 1 : 0 }];
  }
  function cutSet(on) { P.cutOn = on; const t = T[0]; t.late.clear(); reorder(0); head(); asideLeft(); noted(t); t.tbl.focus(); }
  /* 다른 나눔 탭으로: 보던 꼴은 그 탭에 두고 새 탭의 꼴을 걺 */
  function setCut(n) {
    const t = T[0]; if (!C || !C[n] || (n === P.cut && P.cutOn)) return; if (!t.tbl) { P.cut = n; return head(); }
    if (n === P.cut) return cutSet(true);
    if (P.pop) popSet(null); chipOff();
    t.looks[P.cut] = Object.assign(t.looks[P.cut] || {}, { now: viewNow(t), kept: t.kept }); P.cut = n; P.cutOn = true; t.late.clear(); t.low.clear(); t.held = null; quiet(t, () => look1(t)); reorder(0); head(); asideLeft(); snap(t); Promise.resolve().then(refit);
    const w = t.box.querySelector(".tbx"); if (w) w.scrollTop = 0; t.tbl.focus();
  }
  /* 다른 기간으로: 보던 꼴(정렬 · 필터 · 폭)은 그대로 두고 줄만 새로 읽음. 읽는 동안 또 누르면 마지막 기간만 읽음 */
  function spanGo(n) {
    const t = T[P.tab], left = t.U.left(t.rows); if (left) return hk.notice("저장 안 된 것이 " + left + "개 있어 기간을 옮기지 않았습니다");
    spanOf().go(n); if (P.aside) { t.arow = null; asideClose(); } if (P.pop) popSet(null); if (WK) { if (t.tbl) { t.late.clear(); reorder(P.tab); } head(); return hk.hist(); } /* 다 받아 둔 줄이라 거르기만 */ chipOff(); head(); if (t.st === "loading") { t.more = true; return; }
    const look = t.tbl ? { now: viewNow(t), kept: t.kept } : null; [t.undo, t.redo].forEach((S) => S.splice(0, S.length, ...S.filter((b) => b[0].look))); t.late.clear(); t.low.clear(); t.held = null; load(P.tab, look); hk.hist();   /* 보기 설정의 되돌리기는 기간을 옮겨도 남음 */
  }
  const sortBy = (L, t) => { const S = (L.sort || []).filter((x) => t.colOf[x.col]).slice(0, SORT_MAX).map((x) => [x.col, x.desc ? "desc" : "asc"]); return S.length ? S : null; };
  /* 저장한 적 없는 표의 처음 꼴: 서버가 정한 묶음(없으면 null = 선언한 꼴) */
  /* 처음 필터(목록의 first { 열: [값] }): 처음 꼴에 거르는 조건을 얹음 — 필터 판에서 풀면 다 보임 */
  const shapeOf = (L, t) => { const v = shape0(L, t), F = t.mode !== DASH && L.first ? Object.entries(L.first).filter(([k]) => t.colOf[k]).map(([k, is]) => [k, "is", is]) : []; return F.length ? Object.assign({}, v, { filter: { any: false, rules: F } }) : v; };
  const shape0 = (L, t) => (t.mode === DASH ? t.tbl.first() : board1(t) && !KINDS[t.mode] ? null : board1(t) && KINDS[t.mode].sort ? (sortBy(L, t) ? { sort: sortBy(L, t) } : L.hint.date ? { sort: [[L.hint.date, "desc"]] } : null) : L.groupBy || sortBy(L, t) ? Object.assign({}, L.groupBy && { group: L.groupBy.map((g) => g.col) }, sortBy(L, t) && { sort: sortBy(L, t) }) : null);
  /* 그 탭의 처음 꼴: 서버가 탭에 적은 show(처음에 보이는 항목과 차례 — 나머지는 숨김) · sort 를 메뉴의 처음 꼴 위에 얹음 */
  const firstCut = (L, t) => {
    const n = C[P.cut], v = shapeOf(L, t); if (board1(t) || t.mode === DASH || !n || !(n.show || n.sort)) return v;
    const S = n.sort && sortBy(n, t), all = t.cols.map((c) => c.key); return Object.assign({}, v, S && { sort: S }, n.show && { order: n.show.concat(all.filter((k) => !n.show.includes(k))), hidden: all.filter((k) => !n.show.includes(k)) }, n.show && !(t.colOf[n.show[0]] || {}).pinned && { pinned: null });   /* 첫 열이 고정 열이 아니면 고정 없이 — 고정하면 그 열이 맨 앞으로 당겨져 탭이 정한 차례가 깨짐 */
  };
  /* 저장한 뒤에 새로 생긴 열: 탭의 show 에 있으면 show 에서 앞에 있던 열(없으면 그 앞의 것) 바로 뒤에 보이고, 없으면 숨김(맨 뒤) — 저장한 꼴은 그대로 */
  function newCols(v, n, t) {
    if (!n || !n.show || !(v.order || []).length) return null; const order = v.order.slice(), news = t.cols.map((c) => c.key).filter((k) => !order.includes(k)); if (!news.length) return null;
    n.show.forEach((k, i) => { if (news.includes(k)) order.splice(order.indexOf(n.show.slice(0, i).reverse().find((x) => order.includes(x))) + 1, 0, k); }); const off = news.filter((k) => !n.show.includes(k)); return { order: order.concat(off), hidden: (v.hidden || []).concat(off) };
  }
  /* 지금 나눔 탭의 꼴을 표에 걺: 바꾸던 꼴 → 저장한 꼴 → 처음 꼴 */
  function look1(t) {
    const k = t.looks[P.cut] || {}, set = (value) => t.tbl.send({ type: "viewLoad", value });
    if (k.kept) { set(JSON.parse(k.now)); t.kept = k.kept; } else { set(k.pref ? Object.assign({}, k.pref, newCols(k.pref, C[P.cut], t), { filter: byIds(k.pref.filter, optsOf(t)) }) : firstCut(listOf(0), t)); t.kept = viewNow(t); }
  }
  /* 보조창에 열어 둔 줄이 지금 탭에 없으면 닫음 */
  const keep = () => { if (!WK || !WK.twin) return null; const five = fiveNow(); return { day: (WK.free && Object.entries(five).map(([k, V]) => WK.day(k, V)).find(Boolean)) || spanOf().day(), five }; };   /* 날짜 없는 시간표에서 시즌을 골라 두었으면 그 시즌의 첫 주로 */
    /* 제목 스위치로 넘어갈 때 들고 가는 것 — 짝에 없는 필터도 돌아올 때를 위해 */
  const asideLeft = () => { const t = T[P.tab]; if (P.aside && t.arow != null && !t.tbl.state().rows.includes(t.arow)) { t.arow = null; asideClose(); } };
  const sieved = (i) => T[i].tbl.state().filter.rules.some(live) || !!P.q.trim() || P.chip.length > 0;
  /* 항목의 when 이 이 줄에 맞는가 */
  const fits = (i, row, when) => { const L = listOf(i), get = (k) => L.value(row, k); return condOf(when, ymd(new Date()))(L.pull ? L.pull(get) : get); };
  const canSift = (c) => !C || !C.some((n) => n.col === c.key);   /* 탭으로 나눈 열은 필터에 또 두지 않음 */
  /* 거른 줄이 하나도 없을 때의 한 줄 · 거름 지우기 */
  /* 합계 줄의 글: 이름 열 = '합계' · 숫자 열 = 보이는 줄의 합(그 열의 꼴대로) · 체크 열 = 켠 수 */
  function sumOf(t, c, rows) {
    if (c.lead === true) return "합계";
    if (c.input === "체크") return "켬 " + rows.filter((r) => t.U.value(r, c.key) === true).length;
    if (!sortInfo(c).num) return "";
    return inputOf(c).say(c, String(Math.round(rows.reduce((a, r) => a + (Number(t.U.value(r, c.key)) || 0), 0) * 100) / 100));
  }
  /* 여기서 바로 추가할 수 있는 빈 목록에는 안내 없이 추가 단추(피드는 쓰기 상자)만(대표 261225). 추가할 수 없거나, 필터 · 찾기에 걸려 빈 것이면 까닭을 알림 */
  const addable = (i) => { const t = T[i], L = listOf(i), M = L.make || L.adder; return !!M && !shut() && !(M.why && M.why()) && (t.mode === TABLE || (!!KINDS[t.mode] && (t.mode !== "피드" || !!L.make))); };
  function noneHtml(i) {
    const t = T[i], L = listOf(i), N = L.noun, no = josa(N, "이", "가") + " 없습니다"; if (!t.tbl || !t.rows.length || !sieved(i)) return addable(i) ? "" : stateBox({ icon: L.blank || o.icon, title: !L.bare && cutting() && C[P.cut].label !== N ? C[P.cut].label + " " + N + no : L.empty || (spanOf() ? spanOf().label() + " " : "아직 ") + N + no, sub: shut() ? "" : L.adder ? "아래 [추가]를 누르세요" : L.make && !t.rows.length && t.mode !== CROSS ? (t.mode === "피드" ? "위 상자에 적으세요" : "아래 [추가]를 " + (t.mode === TABLE ? "누르거나 다른 표에서 복사해 붙여 넣으세요" : "누르세요")) : "" });
    const n = t.tbl.state().filter.rules.filter(live).length, q = P.q.trim();
    return stateBox({ icon: "search", title: "조건에 맞는 " + N + no, sub: [q && "찾는 글 '" + q + "'", P.chip.length && P.chip.join(" · "), n && "필터 " + n + "개"].filter(Boolean).join(" · "), act: { do: "unsieve", label: [(n || P.chip.length) && "필터", q && "찾는 글"].filter(Boolean).join(" · ") + " 지우기" } });
  }
  function unsieve() { const t = T[P.tab]; P.q = ""; if (P.chip.length) wordSet([]); FI.set(""); if (t.tbl.state().filter.rules.some(live)) tsend({ type: "filter", value: bareSift(t.tbl.state().filter, sifts(t)) }); findRun(); t.tbl.focus(); }
  const sortText = (L, row, col) => { const v = L.value(row, col); return v == null ? "" : Array.isArray(v) ? v.join(", ") : String(v); };
  /* 줄 차례를 보기 상태(정렬 · 묶음)대로 다시 세워 표에 넘김. touched = 방금 고친 줄들 — 고른 줄이 그 안에 있으면 제자리에 붙잡음 · near = 줄이 빠짐(고름은 옆 줄로) */
  function reorder(i, touched, near, keep) {
    const t = T[i], L = listOf(i), S = t.tbl.state(), sel = S.sel, info = {}, f = sieve(i, keep); t.found = foundKey();
    t.cols.forEach((c) => { info[c.key] = sortInfo(c); });
    if (touched && sel && !S.group.length && touched.includes(sel.row)) t.held = sel.row; else if (!touched || !sel || sel.row !== t.held) t.held = null;
    /* 거름: 저장 안 된 줄 · 칸이 있는 줄은 늘 보임 · 보이던 줄을 고쳐 벗어났으면 남겨 둠(late) */
    const dim = new Set(), was = new Set(S.rows), hit = (row) => { if (!f || f(row) || t.U.isNew(row) || t.U.left([row])) { t.late.delete(row); return true; } if (touched && was.has(row) && touched.includes(row)) t.late.add(row); if (!t.late.has(row) && !t.low.has(row)) return false; dim.add(row); return true; }, rows = t.rows.filter(hit);
    const low = sorted(i) || t.mode === "피드" ? rows.filter((row) => t.U.isNew(row) || t.low.has(row)) : [], S0 = new Set(low);   /* 새 줄은 맨 아래, 피드는 맨 위(정렬이 없으면 이미 받은 차례대로 맨 아래임 · 묶음이면 줄마다 제 묶음 값을 보임) */
    const by = (L.groupBy || []).filter((g) => g.id).concat(S.group.filter((k) => t.colOf[k] && t.colOf[k].lead === true && t.colOf[k].at).map((k) => ({ col: k, id: t.colOf[k].at })));   /* 이름이 같은 사람은 따로 */
    const r = arrange(rows.filter((row) => !S0.has(row)), { same: by.length ? (row, col) => { const g = by.find((x) => x.col === col); return String(L.value(row, g ? g.id : col)); } : null, sort: S.sort, group: S.group, cols: info, keep: t.held == null ? null : { row: t.held, at: S.rows.indexOf(t.held) },
      text: (row, col) => sortText(L, row, col) });
    t.tbl.send({ type: "rowsChanged", rows: t.mode === "피드" ? low.concat(r.rows) : r.rows.concat(low), heads: S.group.length ? r.heads.map((h) => h.concat(low)) : null, near, dim });
    if (told() !== toldAt) head();
  }
  /* 값이 바뀌면 줄을 다시 세워야 하는가 */
  const placed = (i) => sorted(i) || (!!T[i].tbl && (cutting() || !!WK || sieved(i)));
  const sorted = (i) => { const t = T[i], S = t.tbl ? t.tbl.state() : null; return !!S && (S.sort.length > 0 || S.group.length > 0); };
  const tsend = (ev) => { const t = T[P.tab]; if (t.tbl) t.tbl.send(ev); };
  const sortSet = (fn) => { const t = T[P.tab]; if (!t.tbl) return; const list = sortNow(t).map((x) => x.slice()); fn(list, sortCols(t).map((c) => c.key).filter((k) => !list.some((x) => x[0] === k))); if (t.mode === CROSS) { shape({ order: list }); popDraw(); } else tsend({ type: "sort", list }); };   /* fn(목록, 아직 안 건 열) */

  // ── 보기 설정 저장 · 초기화(알림 글 원본 = tools/menus/parts/core/05-js.txt saveCfg · resetCfg · 연결 끊김 = info-lib.js NET) ──
  /* 다섯 묶음(대표 261224) 가운데 쓸 수 없는 것과 까닭 — 조건은 조립/레이아웃-확정-261215.md 3장 */
  const termAt = (i) => o.span || o.tabs[i].span, whyOf = (i) => { const L = listOf(i), V = L.views || [TABLE], H = L.hint || {}, W = !L.every ? {} : Object.assign({}, !L.cover && { "갤러리": "사진 속성이 없습니다" }, !H.cal && { "일정목록": "날짜 속성이 없습니다" }, !H.body && { "피드": "긴 글 속성이 없습니다" }, T[i].cols && !axesOf(slotCols(i), H, null, false) && { [CROSS]: "나눌 속성이 모자랍니다" }); V.forEach((k) => delete W[k]); return W; };
  const rowsViews = (i) => { const L = listOf(i), V = L.views || [TABLE], W = L.every ? whyOf(i) : null; return W ? V.concat(ALLVIEWS.filter((k) => !V.includes(k) && !W[DAYS4.includes(k) ? "일정목록" : k] && !(L.free && DAYS4.includes(k) && k !== "주간"))) : V; }, viewsOf = (i) => rowsViews(i).concat(o.tabs[i].list.views ? DASH : []), baseOf = (i) => T[i].base || rowsViews(i)[0],   /* 그릇 둘: 데이터베이스(줄을 그리는 보기 하나) · 대시보드. base = 마지막에 본 데이터베이스 보기 */
     board1 = (t) => !!t.mode && t.mode !== TABLE;
  const wayOf = (i, key) => o.place + "/" + key + (board1(T[i]) ? "/" + T[i].mode : "");   /* 보기마다 따로 저장(대표 261219) — 표는 옛 자리 그대로 */
  const placeOf = (i) => wayOf(i, C ? C[P.cut].key : o.tabs[i].key || o.tabs[i].label);
  const modeAt = (i) => (viewsOf(i).length < 2 ? Promise.resolve(null) : prefAt(homeOf(i)) || Promise.resolve(null)).then((v) => { if (!T[i].mode) T[i].mode = T[i].home = v && viewsOf(i).includes(v.mode) ? v.mode : viewsOf(i)[0]; });   /* home = 저장해 둔 보기 */
  const modeOff = (t) => !!o.prefs && !!t.home && t.mode !== t.home;
  const optsOf = (t) => (k) => (t.colOf[k] ? val(t.colOf[k].opts) : null);   /* 저장한 필터는 옵션의 서버 번호도 들고 있어, 다른 곳에서 이름을 바꿔도 따라감 */
  const prefAt = (place) => (o.prefs ? o.prefs.get(place).catch(() => null) : null);   /* 못 읽으면 기본 꼴 */
  const prefOf = (i) => (!C ? prefAt(placeOf(i)) : Promise.all(C.map((n) => prefAt(wayOf(i, n.key))).concat(prefAt(wayOf(i, "전체")))).then((V) => { const t = T[i], all = V.pop(); t.looks = V.map((pref) => ({ pref: pref || all })); return null; }));
  const viewNow = (t) => JSON.stringify(viewValue(t.tbl.state()));   /* t.kept = 마지막에 저장한 꼴(저장한 적 없으면 명세의 처음 꼴) */
  /* 저장한 꼴에서 바뀐 도구 { 도구 이름: 바뀜 } */
  /* 견줄 꼴: 손으로 되돌려 같은 모습이면 같은 글이 되게 — 고른 차례 · 처음 자리를 채워 적었는지 · 적지 않은 칸은 보지 않음 */
  function bare(t, v) {
    const i = T.indexOf(t), kind = (k) => (t.colOf[k] ? kindOf(t.colOf[k]) : ""), at = (k, x = {}) => (KINDS[k] ? Object.assign(slotsOf(k, slotCols(i), listOf(i).hint, x, []), { ratio: ratioOf(x), size: sizeOf(x) }, x.titleAt ? { titleAt: x.titleAt } : {}) : k === t.mode && seats(i) ? Object.assign({ way: TIMES, row: "" }, x, seatNow(i, x), k === "주간" && { row: rowNow(i, x) }, k === CROSS && { order: (x.order || []).length ? x.order : null, by: x.by || null, face: x.face === "아이콘" ? x.face : null, off: (x.off || []).length ? x.off.slice().sort() : null }) : x), S = v.slots || {};
    return Object.assign({}, v, { filter: alike(v.filter, kind), slots: S.cards ? { cards: S.cards.map((c) => Object.assign({}, c, { filter: alike(c.filter, kind), sort: c.sort && c.sort.length ? c.sort : null, slots: at(c.t, c.slots) })) } : at(t.mode, v.slots) });
  }
  const flat = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter((e) => e[1] != null).sort()) : v)) || "";
  const changed = (t) => { if (!o.prefs || !t.kept) return {}; const now = bare(t, viewValue(t.tbl.state())), was = bare(t, JSON.parse(t.kept)); return Object.fromEntries(Object.keys(OWN).map((k) => [k, (k === "layout" && modeOff(t)) || flat(OWN[k](now)) !== flat(OWN[k](was))])); };
  const isDirty = (i) => { const t = T[i]; return !!t.tbl && !!o.prefs && !!t.kept && (modeOff(t) || flat(bare(t, viewValue(t.tbl.state()))) !== flat(bare(t, JSON.parse(t.kept)))); };
  const homeOf = (i) => o.place + "/" + (C ? "" : (o.tabs[i].key || o.tabs[i].label) + "/") + KEEP;
  function viewSave() { const i = P.tab, t = T[i], n = P.cut, mode = t.mode; if (t.tbl && o.prefs) { const now = viewNow(t);
    Promise.all([o.prefs.set(placeOf(i), Object.assign(JSON.parse(now), { filter: pinIds(t.tbl.state().filter, optsOf(t)) }))].concat(modeOff(t) ? o.prefs.set(homeOf(i), { mode }) : [])).then((R) => { if (dead) return; const no = R.find((r) => !r.ok); if (no) return hk.notice(no.why); t.home = mode; t.owns[mode + "|" + (C ? n : "")] = true; if (t.mode !== mode) { if (t.been[mode]) t.been[mode].kept = now; } else if (n === P.cut) t.kept = now; else t.looks[n].kept = now; if (i === P.tab) head(); hk.notice("설정 저장"); }, () => hk.notice("저장하지 못했어요 · 인터넷 연결을 확인해 주세요")); } }
  function viewReset() { const t = T[P.tab], end = () => { if (t.tbl && t.kept) t.tbl.send({ type: "viewLoad", value: JSON.parse(t.kept) }); t.mute = false; noted(t); head(); refit(); }; t.mute = true; tsend({ type: "viewLoad", value: JSON.parse(t.kept) }); if (modeOff(t)) setMode(t.home, end); else end(); hk.notice("설정 초기화"); }

  // ── 보기 설정의 되돌리기(look-steps.mjs) — 바뀔 때마다 앞 꼴(t.snap)과 견줘 값 고치기와 같은 줄에 한 걸음. 저장한 꼴은 건드리지 않음 ──
  const undoLook = (t) => ({ cut: P.cut, cutOn: P.cutOn, mode: t.mode, chip: P.chip.slice(), v: viewNow(t) }), snap = (t) => { t.snap = t.tbl ? undoLook(t) : null; };
  const quiet = (t, fn) => { const m = t.mute; t.mute = true; try { fn(); } finally { t.mute = m; } };
  const bits = (t, x, mode) => { const v = JSON.parse(x.v), b = x.mode === mode ? bare(t, v) : v; return Object.assign(Object.fromEntries(Object.keys(OWN).map((k) => [k, flat(OWN[k](b))])), { filter: flat([OWN.filter(b), x.cutOn, x.chip]), layout: flat([OWN.layout(b), x.mode]), width: flat(b.width), order: flat([b.order, b.pinned]) }); };
  function noted(t, one) {   /* one = 이어진 한 동작의 이름(같은 이름이 이어지면 한 걸음) */
    if (t.mute || !t.tbl) return; const was = t.snap, now = undoLook(t); if (!was || was.cut !== now.cut) { t.snap = now; return; }
    const D = was.mode !== now.mode ? ["layout"] : differ(bits(t, was, t.mode), bits(t, now, t.mode)); if (!D.length) return; t.snap = now;
    const F = [was, now].map((x) => JSON.parse(x.v).filter), only = D.length === 1 && D[0] === "filter", fresh = only && opening(...F);
    join(t.undo, { was, now, name: word(D) }, fresh || (only && typing(...F)) ? "글" : one || "", fresh); t.redo.length = 0; hk.hist();
  }
  function lookBack(i, from, to, k, b) {
    const t = T[i], x = b[0].look, z = x[k]; if (!t.tbl || t.edit) return;
    const left = z.v !== viewNow(t) && (isCal(t.mode) || isCal(z.mode)) && t.U.left(t.rows); if (left) return hk.notice("저장 안 된 것이 " + left + "개 있어 보기 설정을 되돌리지 않았습니다");
    from.splice(from.indexOf(b), 1); to.push(b); if (C && z.cut !== P.cut) setCut(z.cut); chipOff(); t.mute = true; P.cutOn = z.cutOn; P.chip = z.chip.slice();
    const end = () => { if (dead) return; if (t.tbl && t.mode === z.mode) t.tbl.send({ type: "viewLoad", value: JSON.parse(z.v) }); t.mute = false; t.late.clear(); if (t.tbl) reorder(i); snap(t); head(); if (P.pop) popDraw(); asideLeft(); refit(); hk.hist(); };
    if (z.mode === t.mode) end(); else { setMode(z.mode, end); if (t.mode !== z.mode) end(); }
    hk.notice((k === "was" ? "되돌림 · " : "다시 함 · ") + x.name);
  }

  // ── 값 바꾸기(한 묶음 = 되돌리기 한 번). list = [{ row, col, v 값 또는 틀린 값 { t, err } }] — 못 고치는 칸 · 같은 값은 뺌 ──
  function diff(i, list) {
    const t = T[i], U = t.U;
    return list.filter((x) => t.colOf[x.col] && !t.colOf[x.col].ro && !(t.colOf[x.col].once && !U.isNew(U.now(x.row)))).map((x) => { const row = U.now(x.row), was = U.get(row, x.col); return { row, col: x.col, was, now: x.v && x.v.err ? wrong(x.v.t, x.v.err, isWrong(was) ? was.base : was) : x.v }; })
      .filter((x) => (isWrong(x.was) && isWrong(x.now) ? x.was.t !== x.now.t : x.was !== x.now));
  }
  /* 한 줄만 가지는 값(solo): 다른 줄에 고르면 앞 줄은 같은 묶음에서 비워짐(되돌리기 한 번) · 가진 줄은 직접 못 바꿈(대표 261225 원장) */
  function alone(i, list) {
    const t = T[i], S = (x) => (t.colOf[x.col] || {}).solo, set = (x) => S(x) && x.v === S(x).is, has = (row, k, is) => !t.U.isNew(row) && t.U.value(row, k) === is, last = list.filter(set).pop();
    const no = list.find((x) => S(x) && !set(x) && has(t.U.now(x.row), x.col, S(x).is)); if (no) queueMicrotask(() => hk.notice(S(no).say));   /* 「지움 · n칸」 같은 말보다 뒤에 — 까닭이 남게 */
    list = list.filter((x) => (set(x) ? x === last : !S(x) || !has(t.U.now(x.row), x.col, S(x).is))); if (!last) return list; const me = t.U.now(last.row);
    return t.rows.filter((row) => row !== me && has(row, last.col, last.v)).map((row) => ({ row, col: last.col, v: "" })).concat(list);
  }
  /* 새 줄에서 다른 항목을 따라가는 값(끝일 = 시작일): 비었거나 앞 값 그대로일 때만 */
  function follow(i, list) {
    const X = listOf(i).fills; if (X) list = list.flatMap((x) => (x.v && x.v.err ? [x] : [x].concat(Object.entries(X(x.col, x.v)).filter(([k]) => T[i].colOf[k] && !list.some((q) => q.row === x.row && q.col === k)).map(([k, v]) => ({ row: x.row, col: k, v })))));   /* 시즌을 고르면 기간도 */
    const t = T[i], F = (listOf(i).make || {}).follow; if (!F) return list;
    return list.concat(list.flatMap((x) => { const row = t.U.now(x.row); return !t.U.isNew(row) || (x.v && x.v.err) ? [] : Object.keys(F).filter((k) => F[k] === x.col && !list.some((q) => q.row === x.row && q.col === k) && ["", t.U.value(row, x.col)].includes(t.U.value(row, k))).map((k) => ({ row, col: k, v: x.v })); }));
  }
  function change(i, list) {
    if (!MODE.on()) list = list.filter((x) => T[i].U.isNew(x.row) || !T[i].colOf[x.col] || quick(T[i].colOf[x.col]));   /* 읽기 모드: 붙여넣기 · 지우기 · 끌어 옮기기도 예외 칸(체크 · 상태 · 긴 글)과 막 추가한 줄만 바뀜(대표 261227 "모든 수정은 … 편집 버튼을 눌러야만") */
    const pic = (x) => listOf(i).photo && T[i].colOf[x.col] && T[i].colOf[x.col].input === "사진";   /* 그림은 올릴 때 이미 저장됨 — 여기서는 지우기만, 되돌리기 없음 */
    list.filter((x) => pic(x) && !x.v && listOf(i).value(x.row, x.col)).forEach((x) => listOf(i).photo.off(x.row, x.col).then((r) => { if (!r.ok) hk.notice(r.why); fresh(i, [x.row]); }));
    list = alone(i, follow(i, list.filter((x) => !pic(x)))); const t = T[i], b = diff(i, list), n = b.length; if (!n) return 0;
    t.undo.push(b); t.redo.length = 0; store(i, b, "now", b).then(([r, z]) => { const why = [r.why].concat(z.fail.map((x) => x.why)).filter(Boolean)[0]; if (why) hk.notice(why); else if (z.away) hk.notice("'" + listOf(i).title(z.made[0]) + "' · " + z.away + " 탭에 추가했습니다"); else { const L = listOf(i), same = z.made.length === 1 && L.make.twin && L.make.twin(z.made[0]); if (same) hk.notice(same); } if (A && A.inner && i === P.tab && !A.inner.editing()) { A.inner.stale(); A.k = null; asideSync(); } }); return n;
  }
  /* 칸 값들을 넣고 저장하러 보냄 → Promise[고친 칸의 답 { ok, why, lost 저장 못 한 칸 수, net }, 새 줄의 답(unsaved.mjs send)]. 저장되지 않은 칸은 명세가 옛 값으로 돌려 놓았으니 되돌리기 목록에서 뺌. b = 이 일이 든 되돌리기 묶음 */
  function store(i, cells, k, b, more = []) {
    const t = T[i], out = [], rows = [...new Set(cells.map((x) => x.row))];
    cells.forEach((x) => { const z = x[k], v = isWrong(z) ? z.base : z, srv = !t.U.isNew(x.row), was = t.U.value(x.row, x.col); t.U.put(x.row, x.col, z); if (srv && was !== v) out.push({ x, v, was }); });
    if (MODE.on() && !MODE.saving() && out.length && listOf(i).show) { heldPut(i, out); out.length = 0; }   /* 편집 모드 = 모아 두었다가 [저장]에서 한 번에(대표 261227) */
    const mine = rows.filter(t.U.isNew).concat(more);
    const saved = !out.length ? Promise.resolve({ ok: true, lost: 0 }) : listOf(i).save(out.map((q) => ({ row: q.x.row, col: q.x.col, v: q.v })), k === "was").then((r) => {
      const lost = r.ok ? [] : r.lost.map((n) => out[n].x); if (lost.length) { forget(t, (x) => lost.includes(x)); fresh(i, rows); }
      return { ok: r.ok, why: r.why, net: r.net, lost: lost.length };
    });
    const all = t.saving = Promise.all([t.saving, saved]).then(([a, r]) => { if (t.saving === all) t.saving = Promise.resolve(true); return a && r.ok; });
    if (k === "was") mine.forEach(t.U.rest);   /* 되돌리기는 서버로 새로 보내지 않음 */
    const sent = send(i, k === "was" ? [] : mine, b);
    if (placed(i)) reorder(i, rows);
    hk.changed(); return Promise.all([saved, sent]);
  }
  /* 편집 모드에서 모아 둔 값(이미 있는 줄의 칸): stash = 줄\u0001열 → { row, col, v, was 처음 값 }. 처음 값으로 돌아오면 뺌 */
  function heldPut(i, out) {
    const t = T[i], L = listOf(i);
    out.forEach((q) => { const key = q.x.row + "\u0001" + q.x.col, h = t.stash.get(key), first = h ? h.was : q.was, c = { row: q.x.row, col: q.x.col, v: q.v, was: first }; if (h) L.unshow([h], false); L.show([c]); if (first === q.v) { L.unshow([c], true); t.stash.delete(key); } else t.stash.set(key, c); });
    setTimeout(() => MODE.touch(), 0);
  }
  async function heldSave(i) {
    const t = T[i], L = listOf(i), list = t.stash ? [...t.stash.values()] : []; if (!list.length) return;
    L.unshow(list, false); t.stash.clear(); const r = await L.save(list.map((x) => ({ row: x.row, col: x.col, v: x.v })), false); if (!r.ok && r.why) hk.notice(r.why);
    if (!r.ok && !r.net) { const bad = (Array.isArray(r.lost) ? r.lost.map((n) => list[n]) : list).filter(Boolean); forget(t, (x) => x.col != null && bad.some((h) => h.row === t.U.now(x.row) && h.col === x.col)); }   /* 거절된 칸은 되돌릴 것이 아님(바로 저장 때와 같게) */
    if (!dead) fresh(i, [...new Set(list.map((x) => x.row))]);
  }
  function heldDrop(i, quiet) {
    const t = T[i], list = t.stash ? [...t.stash.values()] : []; if (!list.length) return;
    listOf(i).unshow(list, true); t.stash.clear(); if (quiet) return; forget(t, (x) => x.col != null && list.some((h) => h.row === t.U.now(x.row) && h.col === x.col)); fresh(i, [...new Set(list.map((x) => x.row))]);
  }
  const unjoin = MODE.join({ count: () => T.reduce((n, t) => n + (t.stash ? t.stash.size : 0), 0), save: async () => { for (let i = 0; i < T.length; i++) await heldSave(i); }, drop: () => T.forEach((t, i) => heldDrop(i)) });
  /* 되돌리기 · 다시 하기 목록에서 그런 것들을 빼고 빈 묶음도 지움 */
  function forget(t, gone) { [t.undo, t.redo].forEach((S) => { for (let n = S.length - 1; n >= 0; n--) { for (let j = S[n].length - 1; j >= 0; j--) if (gone(S[n][j])) S[n].splice(j, 1); if (!S[n].length) S.splice(n, 1); } }); hk.hist(); }
  /* 밖에서 값이 바뀜(저장 거절 · 서버가 바꾼 칸): 줄 자리와 보이는 값을 다시 맞춤 */
  function fresh(i, rows) { if (dead) return; if (placed(i)) reorder(i, rows); hk.changed(); }
  /* 되돌리기 · 다시 하기. one = 알림 띠의 [되돌리기]가 가리키는 그 묶음(없으면 맨 뒤). 묶음 = 칸 값들(col 있음) + 줄의 있고 없음(col 없음 · was · now = 있음 · at = 자리) */
  function backAt(k, i = P.tab) { const z = sideHist(i); if (k === "was" ? z.undo : z.redo) return A.side.undo(k); const t = T[i], n = (A && A.inner && i === P.tab && A.inner.hist()) || {}; if (k === "was" ? n.undo : n.redo) return A.inner.back(k); if (!listOf(i)) return; if (k === "was") back(i, t.undo, t.redo, k); else back(i, t.redo, t.undo, k); }
  async function back(i, from, to, k, one) {
    const t = T[i], U = t.U; if (t.busy) return t.queue.then(() => back(i, from, to, k, one));   /* 넣고 빼는 답이 온 다음에(방금 지운 줄 · 붙이는 중인 줄도 그때 목록에 있음) */
    const b = one || from[from.length - 1];
    if (!from.includes(b)) { const up = !one && ((o.under && o.under.back) || hk.back); if (up) return up(k); if (!one) hk.notice(NONE[k]); return; }   /* 이 창에 없으면 연 자리의 차례로(닫은 보조창에서 고친 것까지) */
    if (b[0].look) return lookBack(i, from, to, k, b);
    if (b[0].ride) { const r = b[0].ride; if (k === "was") { r.again = true; r.sat = false; } r.v.back(k); rideTidy(i); return hk.hist(); }
    if (b[0].job) return jobBack(i, from, to, k, b);
    b.forEach((x) => { x.row = U.now(x.row); });
    const cells = b.filter((x) => x.col != null), rows = b.filter((x) => x.col == null), srv = rows.filter((x) => !U.isNew(x.row)), mine = rows.filter((x) => U.isNew(x.row)); let rest = [], why = "";
    if (srv.length) {   /* 연결 끊김 · 확인 창 취소 = 목록에 그대로 · 여러 줄 가운데 일부만 됐으면 된 줄만 옮김 */
      const r = await rowGo(i, srv.map((x) => ({ row: x.row, order: x.order, at: x.at - mine.filter((m) => m.at < x.at).length })), srv[0][k]); rest = srv.filter((x) => !r.done.includes(x.row)); why = r.why;
      if (rest.length === srv.length) { if (r.why && !r.net) forget(t, (x) => srv.includes(x)); return; }
    }
    const did = b.filter((x) => !rest.includes(x));
    from.splice(from.indexOf(b), 1, ...(rest.length ? [rest] : [])); to.push(did); if (b === t.barOf) t.bar.rest();   /* 되돌린 붙여넣기의 결과 글은 다시 보이지 않음 */
    if (mine.length) rowSet(i, mine, mine[0][k]);
    if (cells.length) store(i, cells, k, did).then(([r]) => { if (!dead && !r.ok) hk.notice(r.why); }); else hk.hist();
    const n = did.length - cells.length;
    hk.notice((k === "was" ? "되돌림 · " : "다시 함 · ") + [n && n + "줄", cells.length && cells.length + "칸", rest.length && rest.length + "줄은 못 함 · " + why].filter(Boolean).join(" · "));
  }

  // ── 새 줄 보내기 ──
  /* 줄을 넣고 빼는 일 p 가 끝날 때까지 되돌리기를 기다리게 함 */
  function hold(t, p) { t.busy++; t.queue = Promise.all([t.queue, p.catch(() => {})]).then(() => { t.busy--; }); return p; }
  /* 보낼 수 있는 새 줄들을 보냄. b = 만들어진 줄을 적을 되돌리기 묶음 */
  function send(i, rows, b) {
    const t = T[i], U = t.U, L = listOf(i), R = [...new Set(rows)].filter(U.ready); if (!R.length) return Promise.resolve({ made: [], fail: [], unsure: [] });
    return hold(t, U.send(R, (from, to, later) => made(i, from, to, later, b)).then(async (r) => {
      if (dead) return r; let synced = null;   /* 새 줄의 서버 값을 다시 읽는 일 */
      if (r.unsure.length) { await look(i, b); r.made.push(...r.unsure.filter((row) => !U.isNew(row)).map(U.now)); r.unsure = r.unsure.filter(U.isNew); }
      else if (r.made.length && L.make.sync) { synced = L.make.sync(r.made); if (cutting()) { hk.changed(); await synced; if (dead) return r; } }
      r.away = cutOf(L, r.made); if (placed(i)) reorder(i, []);   /* 만들어진 줄이 거름 밖이면 흐리게 */
      const first = r.made.length === 1 && (L.jobs || []).find((j) => j.first && j.open); if (first) Promise.resolve(synced).catch(() => {}).then(() => { if (!dead) pressAct(i, first, r.made[0], null); });   /* 만들자마자 이어서 물을 것(수강 추가 → 시간표 창 — 대표 261226) */
      hk.changed(); return r;
    }));
  }
  /* 새 줄이 서버에 만들어짐: 같은 줄의 열쇠만 바뀜(고른 칸 · 입력 중인 칸 · 보조창 그대로). 그 줄의 되돌리기는 묶음 b 의 '줄이 생김' 하나로 · later = 보내는 동안 더 적은 칸 */
  function made(i, from, to, later, b) {
    if (dead) return; const t = T[i], n = t.rows.indexOf(from); if (n >= 0) t.rows[n] = to; t.low.add(to);
    ["arow", "held"].forEach((k) => { if (t[k] === from) t[k] = to; }); if (A && A.k === i + "|" + from) { A.k = i + "|" + to; A.born = t.cols.some((c) => c.once); }
    const one = { row: to, was: false, now: true, at: n }; b.push(one); if (!t.undo.includes(b)) t.undo.push(b);
    const old = new Set(t.undo.slice(0, t.undo.indexOf(b) + 1)); forget(t, (x) => x !== one && t.U.now(x.row) === to && [...old].some((q) => q.includes(x)));
    const S = t.tbl.state(), now = (row) => (row === from ? to : row); t.tbl.send({ type: "rowsChanged", rows: S.rows.map(now), heads: S.heads && S.heads.map((h) => h.map(now)), dim: S.dim, was: { [from]: to } });
    if (later.length) listOf(i).save(later).then((r) => { if (!r.ok) { hk.notice(r.why); fresh(i, [to]); } });
  }
  /* 답을 못 받은 줄이 들어갔는지 목록을 다시 읽어 봄: 처음 보는 줄 가운데 적은 값이 모두 같은 줄 = 그 줄 */
  function look(i, b) {
    const t = T[i], U = t.U;
    return listOf(i).load().then((r) => {
      if (dead || !r.ok) return; const young = r.rows.filter((row) => !t.rows.includes(row)), was = t.rows;
      was.filter((row) => U.state(row) === "unsure").forEach((row) => { const n = young.findIndex((to) => U.same(row, to)); if (n < 0) return; const to = young.splice(n, 1)[0]; U.adopt(row, to); made(i, row, to, [], b); });
      t.rows = r.rows.concat(was.filter((row) => !r.rows.includes(row) && (U.isNew(row) || t.low.has(row)))); reorder(i);
    });
  }
  const whys = (r) => { const m = new Map(); r.fail.map((x) => x.why).concat(r.unsure.map((row) => row && "들어갔는지 확인 필요")).forEach((w) => m.set(w, (m.get(w) || 0) + 1)); return [...m].map(([w, n]) => w + " " + n + "줄"); };
  /* 보이는 차례대로 [{ row, col }] 빨간 칸(숨긴 열은 맨 뒤) */
  const redCells = (i) => { const t = T[i], S = t.tbl.state(), cols = S.order.concat(t.cols.map((c) => c.key).filter((k) => !S.order.includes(k))); return S.rows.flatMap((row) => cols.filter((col) => t.U.bad(row, col)).map((col) => ({ row, col }))); };
  /* 화면이 칸을 골라 줌(새 줄 · 되돌아온 줄 · 고칠 칸): 열린 보조창도 그 줄로. 사람이 방향키로 옮길 때는 따라가지 않음(moved — 출결처럼 follow 인 목록만 따라감) · 보조창에서 적는 중이면 그대로 */
  function pickAt(i, row, col) {
    const t = T[i]; t.tbl.send({ type: "pick", row, col });
    if (P.aside && i === P.tab && t.arow !== row && !(A && A.info && A.info.editing()) && !sideBusy()) { t.arow = row; t.acol = col; asideSync(true); }
  }
  /* 다음 빨간 칸으로(맨 끝 다음은 처음). 숨긴 열이면 보이게 함 */
  function redGo(i) {
    const t = T[i], R = redCells(i); if (!R.length) return; hk.front(); if (i !== P.tab) { setTab(i); hk.tab(i); }
    const S = t.tbl.state(), at = (x) => S.rows.indexOf(x.row) * (t.cols.length + 1) + (S.order.includes(x.col) ? S.order.indexOf(x.col) : t.cols.length), last = t.red ? at({ row: t.U.now(t.red.row), col: t.red.col }) : -1, x = R.find((q) => at(q) > last) || R[0];
    t.red = x; if (!S.order.includes(x.col)) t.tbl.send({ type: "colHide", col: x.col, hide: false });
    t.tbl.send({ type: "pressOut" }); pickAt(i, x.row, x.col); t.tbl.show(x.row, x.col); t.tbl.focus();
  }
  /* 붙인 것을 한 묶음으로: p = { set 고칠 칸, add 새 줄들, say 끝 알림에 덧붙일 글 } */
  function pasteIn(i, p) {
    const t = T[i], U = t.U, L = listOf(i), at = t.rows.length; if (dead) return;
    if (!MODE.on()) p = Object.assign({}, p, { set: p.set.filter((x) => U.isNew(x.row) || !t.colOf[x.col] || quick(t.colOf[x.col])) });   /* 읽기 모드의 붙여넣기도 change 와 같은 거름 — 이미 있는 줄은 예외 칸만(새 줄 더하기는 그대로) */
    const cells = diff(i, p.set), rows = p.add.map((x) => { const row = U.add({}, cutFit(t)); Object.keys(x).forEach((k) => U.put(row, k, x[k] && x[k].err ? wrong(x[k].t, x[k].err, "") : x[k])); return row; });
    const b = cells.concat(rows.map((row, n) => ({ row, was: false, now: true, at: at + n }))), none = !b.length; if (none) return hk.notice(["바뀐 칸이 없습니다"].concat(p.say).join(" · "));
    t.rows.push(...rows); t.undo.push(b); t.redo.length = 0; hk.hist(); if (rows.length) reorder(i);
    if (rows.length && !p.set.length) pickAt(i, rows[0], leadOf(t));
    if (!t.edit) t.tbl.focus();
    hold(t, store(i, cells, "now", b, rows).then(([r, z]) => {
      if (dead) return; const fixed = cells.filter((x) => !isWrong(x.now) && !z.made.includes(U.now(x.row))).length - r.lost, unit = (L.make && L.make.unit) || "줄";
      t.red = null; t.barOf = b; t.bar = hk.notice([z.made.length && z.made.length + unit + " 추가" + (z.away ? "(" + z.away + " 탭)" : ""), fixed && fixed + "칸 고침"].filter(Boolean).concat(p.say, whys(z), r.lost ? (r.net ? "들어갔는지 확인 필요" : r.why) + " " + r.lost + "칸" : []).join(" · "), t.undo.includes(b) ? () => back(i, t.undo, t.redo, "was", b) : null, { text: () => { const n = redCells(i).length; return n ? "고칠 칸 " + n + "개" : ""; }, go: () => redGo(i) });
    }));
  }

  // ── 줄의 있고 없음: 빼는 것은 표에서 먼저(거절 · 취소면 제자리로) · 넣는 것은 답을 받은 뒤 ──
  const leadOf = (t) => (t.cols.find((c) => c.lead === true) || t.cols[0]).key;
  /* list = [{ row, at 자리, order 빼기 앞의 줄 차례 }] 줄들을 넣거나(on) 뺌. 다시 넣을 자리 = 그때 바로 위에 있던 줄 아래(그 사이 다른 줄이 빠지거나 늘어도 제자리) */
  function spot(t, x) {
    if (!x.order) return x.at; const O = x.order.map(t.U.now);
    for (let k = O.indexOf(x.row) - 1; k >= 0; k--) { const n = t.rows.indexOf(O[k]); if (n >= 0) return n + 1; }
    return 0;
  }
  function rowSet(i, list, on) {
    const t = T[i], R = list.map((x) => x.row); if (dead) return;
    if (on) list.filter((x) => !t.rows.includes(x.row)).forEach((x) => t.rows.splice(spot(t, x), 0, x.row)); else t.rows = t.rows.filter((row) => !R.includes(row));
    if (on) R.forEach((row) => t.late.add(row));   /* 되살린 줄은 거름 밖이어도 보여 줌 */
    reorder(i, null, !on);
    if (on) { const S = t.tbl.state(); if (!t.edit) pickAt(i, R[0], S.sel ? S.sel.col : leadOf(t)); }
    else if (R.includes(t.arow)) { t.arow = null; if (i === P.tab) asideClose(); }   /* 보조창에 열어 둔 줄이 빠짐 = 보조창 닫음 */
    hk.changed(); if (!document.activeElement.matches("input,textarea")) t.tbl.focus();   /* 답을 기다리는 동안 다른 칸을 적고 있으면 빼앗지 않음 */
  }
  /* 서버에 있는 줄들을 넣거나(on) 뺌 → Promise{ ok, why, net, done 실제로 된 줄들 }. 빼는 것은 표에서 먼저 하고 안 된 줄은 제자리로. 확인이 필요하다는 답이면 확인 창을 거쳐 남은 줄을 다시. 앞의 일이 끝난 뒤 차례로 보냄 · sure = 이미 확인함 */
  function rowGo(i, list, on, sure) {
    const t = T[i], L = listOf(i), R = list.map((x) => x.row);
    if (!on) { const order = t.rows.slice(); list = list.map((x) => ({ row: x.row, at: order.indexOf(x.row), order })).filter((x) => x.at >= 0).sort((x, y) => x.at - y.at); rowSet(i, list, false); }
    return hold(t, t.queue.then(async () => {
      let r = await (on ? L.restore(R) : L.trash(R, sure)), did = r.done;
      if (r.ask) { r = (await ask(r.ask)) ? await L.trash(R.filter((x) => !did.includes(x)), true) : { ok: false, done: [] }; did = did.concat(r.done); }
      const put = list.filter((x) => did.includes(x.row) === on); if (put.length) rowSet(i, put, true);
      if (!r.ok && r.why && !did.length) hk.notice(r.why);
      return Object.assign({}, r, { done: did });
    }));
  }
  /* 표에 이미 반영된 줄의 있고 없음을 되돌리기 한 번으로 적음 → 되돌리는 함수(알림 띠) */
  function rowNote(i, list, on) { const t = T[i], b = list.map((x) => ({ row: x.row, was: !on, now: on, at: x.at, order: x.order })); t.undo.push(b); t.redo.length = 0; hk.hist(); return () => back(i, t.undo, t.redo, "was", b); }

  /* 보조창의 탭에서 창으로 추가한 줄도 되돌리기 한 번 = 휴지통으로(다시 하기 = 되살림). F = 그 줄의 명세 */
  function added(i, F, rows) {
    const t = T[i], again = () => { if (dead) return; if (o.under) { pull(i); o.under.saved(); } else { innerSaved(i); if (A && A.side && A.side.pull) A.side.pull(); } };   /* 같은 탭을 다시 보고 있으면 그 표도 */
    const gone = async () => { const r = await F.trash(rows); return !r.ask ? r : (await ask(r.ask)) ? F.trash(rows, true) : { ok: false, net: true, why: "되돌리지 않았습니다" }; };
    t.undo.push([{ job: { add: F, back: (items, R, undo) => (undo ? gone() : F.restore(rows)).then((r) => { again(); return r; }) }, items: rows, rows, n: rows.length }]); t.redo.length = 0; hk.hist();
  }
  /* 고른 줄들을 지움: 물어본 뒤에만 · 서버 줄이 거절되면 하나도 안 지움. 물음은 바로 띄우고 같이 가는 기록은 답이 오면 채움(대표 261223) — 그것을 보기 전에 누른 [삭제]는 확인 없이 보내 서버가 되묻게 함 */
  async function dropRows(i, picked) {
    const t = T[i], U = t.U, L = listOf(i), unit = (L.make && L.make.unit) || "줄", here = () => { const order = t.rows.slice(); return picked.map(U.now).map((row) => ({ row, at: order.indexOf(row), order })).filter((x) => x.at >= 0).sort((x, y) => x.at - y.at); }, saved = () => here().map((x) => x.row).filter((row) => !U.isNew(row));
    if (t.asking) return; t.asking = true;
    try {
      let all = here(), srv = saved(), seen = !srv.length, wait = null; const n = all.length + unit; if (!all.length) return;
      if (srv.length) {
        if (!L.drop) return hk.notice("이 표의 줄은 지울 수 없습니다");
        const stop = L.drop.why && srv.find((row) => L.drop.why(row)); if (stop) return hk.notice("지우지 않았습니다 · '" + L.title(stop) + "' " + L.drop.why(stop));
        wait = t.queue.then(() => L.preview(saved())).then((p) => { seen = p.ok; return Object.assign({}, p, { lines: p.ok && p.lines.length ? ["같이 휴지통으로 가는 기록: " + p.lines.join(" · ")] : [] }); });
      }
      if (!(await ask({ title: n + " 삭제", sub: "'" + L.title(all[0].row) + "'" + (all.length > 1 ? " 외 " + (all.length - 1) + unit : "") + (srv.length ? " · " + L.drop.sub : ""), wait, ok: "삭제" })) || dead) return;
      const sure = seen; if (all.some((x) => U.isNew(x.row))) await t.queue;   /* 보내는 중이던 새 줄은 답이 온 다음에 */
      all = here(); srv = saved(); if (!all.length || dead) return;
      const gone = srv.length ? await rowGo(i, all.filter((x) => !U.isNew(x.row)), false, sure) : { ok: true }; if (!gone.ok) return;
      const mine = all.filter((x) => U.isNew(x.row)); if (mine.length) rowSet(i, mine, false);
      hk.notice(n + " · " + (srv.length ? L.drop.done : "저장 안 된 줄을 뺐습니다"), rowNote(i, all, false));
    } finally { t.asking = false; }
  }

  // ── 일: 고른 줄들을 한 번에 바꾸는 명세의 일(되돌리기 묶음 = { job, items, rows, n } 하나) ──
  /* 정보 줄의 단추: 일 하나 또는 그 줄에 맞는 일(list) — 물을 칸이 있으면 작은 창 */
  function pressAct(i, A, row, el) {
    const j = A.list ? A.list.find((x) => x.fits(row)) : A; if (!j) return;
    return j.open ? j.open([row], { home: document.body, at: el, notice: hk.notice, run: (x) => runJob(i, x, [row]).then((r) => ({ ok: !!r })) }) : runJob(i, j, [row]);
  }
  function runJob(i, job, picked) {
    const t = T[i], U = t.U, L = listOf(i), unit = (L.make && L.make.unit) || "줄"; if (dead) return Promise.resolve();
    if (t.asking) return job.turn ? new Promise((ok) => setTimeout(ok, TURN_MS)).then(() => runJob(i, job, picked)) : Promise.resolve();   /* turn = 버리지 않고 차례를 기다리는 일(이미 화면에 그린 것) */
    t.asking = true;
    const one = { job }, b = [one]; t.undo.push(b);   /* 자리를 먼저 잡음: 답을 기다리는 동안 고친 칸이 이보다 뒤에 놓이게 */
    const go = async () => {
      if (!(await t.saving) || dead) return;
      const all = picked.map(U.now).filter((row) => t.rows.includes(row)), rows = all.filter((row) => !U.isNew(row)); if (!rows.length) return;
      const p = job.run(rows); hk.changed(); let r = await p; if (r.ask) { const a = !dead && (await ask(r.ask)); if (!a) return; r = await job.run(rows, a); }
      if (dead) return; if (!r.ok) { hk.notice(r.why); fresh(i, rows); return; }
      Object.assign(one, { items: r.items, rows, n: r.n }); if (r.n) { t.redo.length = 0; hk.hist(); }
      if (!job.quiet || r.say) hk.notice([r.n && (all.length > 1 ? r.n + unit : "'" + L.title(rows[0]) + "'"), r.n ? job.done : !r.say && job.none, r.say, rows.length < all.length && "저장 안 된 " + (all.length - rows.length) + unit + "은 그대로"].filter(Boolean).join(" · "), r.n && job.back ? () => back(i, t.undo, t.redo, "was", b) : null);
      if (job.more) pull(i); else fresh(i, rows); return r;
    };
    return hold(t, t.queue.then(go).finally(() => { t.asking = false; if (!one.n || !job.back) forget(t, (x) => x === one); }));
  }
  /* 끊김 = 목록에 그대로 · 거절 = 까닭을 알리고 목록에서 뺌(값은 명세가 다시 읽음) */
  async function jobBack(i, from, to, k, b) {
    const t = T[i], x = b[0], r = await hold(t, x.job.back(x.items, x.rows, k === "was")); if (dead) return;
    if (!r.ok) { if (!r.net) forget(t, (q) => q === x); return hk.notice(r.why); }
    const n = from.indexOf(b); if (n >= 0) from.splice(n, 1); to.push(b); hk.hist();
    hk.notice((k === "was" ? "되돌림 · " : "다시 함 · ") + x.n + ((listOf(i).make && listOf(i).make.unit) || "줄"));
  }

  // ── 줄 메뉴(표 우클릭 · 보조창 머리 ⋯) ──
  /* picked = 고른 줄 위에서 열었으면 고른 줄들 */
  /* 창을 놓을 자리: 여는 단추 또는 누른 점 */
  function pinAt(at) { if (at.from) return at.from; let p = flEl.querySelector(".pv-pin"); if (!p) { p = document.createElement("i"); p.className = "pv-pin"; flEl.appendChild(p); } p.style.setProperty("--pop-x", at.x + "px"); p.style.setProperty("--pop-y", at.y + "px"); return p; }
  /* at.home = 보조창에 끼운 목록이면 창을 놓을 보이는 자리 */
  function rowMenu(i, row, at, picked) {
    const t = T[i], U = t.U, L = listOf(i), name = L.title(row), mine = U.isNew(row), st = U.state(row), many = !!picked && picked.length > 1, unit = (L.make && L.make.unit) || "줄", jobs = (L.jobs || []).filter((j) => (j.fits ? (!many || j.many) && !(mine && !many) && (picked || [row]).some((r) => !U.isNew(r) && j.fits(r)) : picked)), to = (j) => (j.fits ? (picked || [row]).filter((r) => !U.isNew(r) && j.fits(r)) : picked), why = (!mine && !many && L.drop && L.drop.why && L.drop.why(row)) || "";
    const jobItems = jobs.map((j, n) => ({ k: "job" + n, icon: j.icon, label: j.label, sub: many ? to(j).length + unit : "", off: to(j).every(U.isNew), red: j.danger, line: n === 0 && !many && !!j.fits }));
    const items = many ? jobItems.concat(L.drop || picked.some(U.isNew) ? { k: "drop", icon: "trash", label: "삭제", sub: picked.length + unit, line: jobs.length > 0 } : []) : (at.home ? [] : [{ k: "open", icon: "openout", label: "열기", sub: "보조창" }]).concat(st === "no" || st === "unsure" ? [{ k: "again", icon: "redo", label: U.hit(row) ? "그래도 추가" : "다시 저장", sub: "" }] : [], t.kbOut && !mine && t.kbOut.fits(row) ? [{ k: "kbout", icon: "undo", label: "보드에서 빼기", sub: "" }] : [], jobItems,
      L.drop || mine ? [{ k: "drop", icon: "trash", label: L.drop ? L.drop.label : "삭제", sub: mine ? "저장 안 된 줄" : why || L.drop.sub, off: !!why, line: true }] : []);
    const act = {
      open: () => fx(i, { t: "aside", row, col: at.col }),
      kbout: () => t.kbOut && t.kbOut.run(row),   /* 보드 보기에서만: 칸에서 빼 「아직 안 놓은」으로 */
      /* 들어갔는지 모르는 줄은 목록부터 다시 읽어 보고, 그래도 없을 때만 보냄 */
      again: async () => { const b = []; if (st === "unsure") await hold(t, look(i, b)); if (!U.isNew(row)) return hk.changed(); const r = await send(i, U.again(row, t.rows), b); if (whys(r).length) hk.notice(whys(r).join(" · ")); },
      drop: async () => {
        if (picked) return dropRows(i, picked);
        if (U.state(row) === "go") await t.queue; row = U.now(row); const n = t.rows.indexOf(row), one = [{ row, at: n, order: t.rows.slice() }];   /* 보내는 중이면 답이 온 다음에 */
        if (U.isNew(row)) { rowSet(i, one, false); hk.notice("저장 안 된 줄을 뺐습니다", rowNote(i, one, false)); return; }
        const r = await rowGo(i, one, false); if (r.ok) hk.notice("'" + name + "' · " + L.drop.done, rowNote(i, one, false));
      },
    };
    jobs.forEach((j, n) => { act["job" + n] = () => { if (!j.open) return runJob(i, j, to(j)); const L1 = to(j), go = (b) => j.open(L1, Object.assign({ day: spanOf() && spanOf().now().from, run: (x) => runJob(i, x, L1).then((r) => ({ ok: !!r })) }, b)); if (j.adds && o.under) { let w = null; const st = stepIn(box, { title: j.label, back: () => (w ? w.close() : st.close()) }); if (st) return Promise.resolve(go({ flat: true, home: st.home, at: st.home, notice: hk.notice, over: () => st.close() })).then((x) => { w = x; if (!x) st.close(); }); }   /* 보조창 안에서 누른 줄 단추의 추가 일 = 가운데 창 없이 한 단계(대표 261227 "넷 다 옮겨줘") */ return j.adds && !o.under && !at.home && !(at.from && asideEl.contains(at.from)) ? pane(i, { title: j.label, sub: L1.length === 1 ? L.title(L1[0]) : L1.length + unit }, go) : go({ home: at.home || flEl, at: pinAt(at), notice: hk.notice }); }; });
    popMenu(Object.assign({ label: name + " 줄 메뉴", items, pick: (k) => act[k]() }, at));
  }

  // ── 다 적은 뒤 [추가]를 누르는 자료(adder — 삭제 · 고치기가 안 되는 관 · 비용): 줄을 먼저 만들지 않고 보조창 안에서 적음 ──
  let FORM = null;   /* { i 탭, w 연 창 } */
  /* 추가 창을 놓을 자리: 머리의 + , 없으면(보조창) 그 보기 끝의 「+ 추가」 */
  const addBtn = () => headEl.querySelector('[data-pg="tool"][data-k="add"]') || T[P.tab].box.querySelector(".tb-add,.bd-new,.cp-add,.kb-new") || headEl;
  /* 본문에서 여는 추가 창은 모두 이것 — 보조창을 열고 그 안에 적는 칸을 놓음. head { title, icon, sub 누구에게 } · open({ flat, home, at, notice, over, now(뒤이어 연 창) }) → 연 창(또는 그 약속, 못 열면 null) */
  async function pane(i, H, open, free = () => {}) {
    const t = T[i], was = P.aside; if (FORM) formEnd(); const f = FORM = { i, w: null }; t.arow = null; t.acol = null; t.deep = null; t.peek = null; P.side = ""; P.aside = true;
    if (A && A.info) A.info.destroy(); innerEnd(); asideEl.innerHTML = asideFrame(); A = { k: null, info: null };
    put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: H.title, state: "", sub: H.sub ? [{ label: H.sub }] : [], icon: H.icon || o.icon, tone: o.tone, tab: "", expand: false, more: false })); head(); if (!was) asideMove(asideEl, "in");
    const body = asideEl.querySelector(".as-body"), w = await open({ flat: true, home: body, at: body, notice: hk.notice, over: () => { free(); if (FORM === f) { FORM = null; asideClose(); } }, now: (x) => { if (FORM === f) f.w = x; else x.close(); } });
    if (FORM !== f) { if (w) w.close(); } else if (w) f.w = f.w || w; else { free(); asideClose(); }
  }
  /* 피드에서 본문을 쓰는 동안 보조창 = 편집 도구(대표 261225). ed 가 없으면 치움 · 사람이 닫으면 그 글을 다 쓸 때까지 다시 열지 않음 · 좁은 화면에서는 보조창이 글을 덮으므로 없음 */
  let TP = null;
  function toolPane(i, ed, L) {
    if (!ed) { const x = TP; TP = null; if (x && FORM && FORM.w === x.w) { FORM = null; x.w.close(); asideClose(); } return; }
    if (TP || o.under || box.clientWidth < TOOL_MIN) return; const x = TP = { w: null }; pane(i, { title: "편집 도구", sub: "새 " + L.noun, icon: "docText" }, (b) => { const el = document.createElement("div"); b.home.append(el); const K = docTools(el, ed); return (x.w = { close() { K.destroy(); el.remove(); } }); });
  }
  const paneOf = (i) => (o.under ? null : (H, open) => pane(i, H, open));   /* 보조창 안에서는 없음 = 작은 창 */
  const formOpen = (i, at0, pick, seat, free) => { const L = listOf(i); return pane(i, { title: pick ? pick.label + " 추가" : L.adder.name, icon: pick && pick.icon }, (b) => L.adder.open(Object.assign({ pick, who: val(o.title), at0, seat, done: (said) => { hk.notice(typeof said === "string" && said && !said.startsWith("srv:") ? said : L.noun + josa(L.noun, "을", "를") + " 추가했습니다"); pull(i); } }, b)), free); };
  function formEnd() { const f = FORM; FORM = null; if (f && f.w) f.w.close(); if (A) A.k = null; }

  // ── 추가: 표 맨 아래에 빈 줄 하나(누른 만큼 · 앞 줄이 비어 있어도) + 보조창 ──
  /* 빈 줄 하나를 목록에 넣음 — 지금 필터 · 탭의 값을 채워서 */
  function rowNew(i, at0) { const t = T[i], fit = given(t.tbl.state().filter, (k) => (t.colOf[k].ro || t.colOf[k].lead === true ? "" : kindOf(t.colOf[k]))), row = t.U.add({}, Object.assign(fit, cutFit(t), at0)), at = t.rows.length; t.rows.push(row); rowNote(i, [{ row, at }], true); reorder(i); return row; }
  /* pick = 여러 메뉴 가운데 무엇을 더할지(일정 탭 — 상담 · 운영일정). 보조창 안(o.under)에서는 언제나 작은 창(대표 261223) */
  /* spot = 달력에서 고른 빈 칸 { seat { day, s, e }, at 누른 점, free 그 자리의 잔상을 놓아줌 } */
  let UW = null;   /* 보조창 안에서 띄운 추가 창 하나 */
  function addRow(i, at0, own, pick, spot = {}) {
    const t = T[i], L = listOf(i), free = spot.free || (() => {}); if (!t.tbl || t.edit || shut()) return free();
    const ways = L.adder && L.adder.menus; if (ways && !pick) return ways.length > 1 ? popMenu({ label: "무엇을 추가할까요?", over: free, from: spot.at ? pinAt(spot.at) : addBtn(), items: ways.map((x) => ({ k: x.key, icon: x.icon, label: x.label })), pick: (k) => addRow(i, at0, own, ways.find((x) => x.key === k), spot) }) : addRow(i, at0, own, ways[0], spot);
    if (o.under) { const D = L.make || !L.adder ? { why: () => "", open: (x) => addWin(x.home, x.at, Object.assign({ form: L.form }, x)) } : L.adder, no = D.why(); if (UW) UW.close(); UW = null; if (no) return free(), hk.notice(no); const st = stepIn(box, { title: pick ? pick.label + " 추가" : (L.adder && L.adder.name) || L.noun + " 추가", back: () => { if (UW) UW.close(); else { st.close(); free(); } } }), end = () => { if (st) st.close(); free(); };   /* 보조창 안의 추가 = 가운데 창 없이 한 단계 들어가 적음(대표 261227) */
      return void Promise.resolve(D.open({ over: end, flat: !!st, pick, who: o.under.who, home: st ? st.home : flEl, at: st ? st.home : spot.at ? pinAt(spot.at) : addBtn(), at0, seat: spot.seat, notice: hk.notice, done: (said) => { const F = pick && pick.form ? pick.form() : L.make && L.form; if (F && F.trash && typeof said === "string" && said.startsWith("srv:")) added(i, F, [said]); if (L.adder) hk.notice(typeof said === "string" && !L.adder.menus ? said : L.noun + josa(L.noun, "을", "를") + " 추가했습니다"); pull(i); o.under.saved(); } })).then((w) => { if (w) UW = w; else end(); }); }
    if (!L.make && L.adder) { const no = L.adder.why(); return no ? hk.notice(no) : formOpen(i, at0, pick, spot.seat, free); }
    free(); if (!L.make) return; if (spot.seat) at0 = seatIn(L.hint.cal, (k) => (t.colOf[k] && !t.colOf[k].ro ? t.colOf[k] : null), spot.seat, L.make.fit());
    const no = L.make.why && L.make.why(); if (no) { hk.notice(no); return; }
    if (L.make.seek && !at0 && !own) return pane(i, { title: L.make.name || L.noun + " 추가" }, (b) => L.make.seek.open(Object.assign(b, { own: () => addRow(i, null, true), done: (row, say) => { if (say) hk.notice(say); const show = () => fx(i, { t: "aside", row, col: leadOf(t) }); if (t.rows.includes(row)) show(); else pull(i).then(() => { if (t.rows.includes(row)) show(); }); } })));   /* 찾아서 추가 — 없으면 직접 적기(빈 줄) */
    if (t.mode === "피드") { t.box.querySelector(".bd").scrollTop = 0; t.box.querySelector(".bw input").focus(); return; }   /* 피드는 맨 위 쓰기 상자에서 */
    const row = rowNew(i, at0);
    pickAt(i, row, leadOf(t)); t.tbl.focus(); hk.changed();
    fx(i, { t: "aside", row, col: leadOf(t) }); const el = asideEl.querySelector(".if-r input"); if (el) el.focus({ preventScroll: true });   /* 본문에서 추가 = 어느 보기든 보조창에서 바로 적음(대표 261223) */
  }

  // ── 표 칸의 입력기(표는 이 함수만 안다) ──
  /* 입력기에 넘길 값: 틀린 값이면 글 칸은 적힌 글 그대로, 판에서 고르는 칸은 빈 값 */
  const seen = (i, row, c) => { const x = T[i].U.get(row, c.key); return !isWrong(x) ? x : ["글", "긴글"].includes(c.input || "글") ? x.t : ""; };
  /* 틀린 값을 버림: 원래 값으로 · 비움(blank) */
  const unbad = (i, row, col, blank) => { const x = T[i].U.get(row, col); change(i, [{ row, col, v: blank || !isWrong(x) ? "" : x.base }]); };
  /* 고르기 판에 없는 이름: 그 자료를 먼저 더하고 그 칸에 고름 */
  async function newOne(i, row, col, name) {
    const r = await listOf(i).newOf(row, col, name); if (dead) return; if (!r.ok) return hk.notice(r.why);
    change(i, [{ row, col, v: name }]); hk.notice("'" + name + "' 추가했습니다"); asideSync();
  }
  const reads = (i, row) => (k) => (T[i].colOf[k] ? seen(i, row, T[i].colOf[k]) : "");
  /* 이 줄에서 못 고치는 까닭: 추가할 때만 고르는 칸 · 한 줄만 가지는 값(원장)을 가진 줄 */
  const shutAt = (i, row, c) => (T[i].U.isNew(row) ? "" : c.once || (c.solo && T[i].U.value(row, c.key) === c.solo.is ? c.solo.say : ""));
  function openCell(i, req) {
    const t = T[i], c = t.colOf[req.col], no = c.when && !fits(i, req.row, c.when) ? "이 줄에는 해당하지 않는 칸입니다" : shutAt(i, req.row, c); if (no) { if (req.close) req.close("esc"); return hk.notice(no); }   /* 못 여는 칸 = 입력을 닫고 알림(안 닫으면 그 칸에 갇힘) */
    if (c.doc) { if (req.close) req.close("esc"); if (t.U.isNew(req.row)) return hk.notice("나머지 칸을 먼저 적어 주세요"); fx(i, { t: "aside", row: req.row, col: req.col }); if (A && A.side && A.side.focus && !c.ro) A.side.focus(); return; }   /* 본문은 칸이 아니라 보조창의 「기록」에서 */
    if (!MODE.on() && !quick(c) && !t.U.isNew(req.row)) { if (req.close) req.close("esc"); return; }   /* 읽기 모드: 바로 고치는 예외(체크 · 상태 · 긴 글)와 막 추가한 줄만 열림 — 나머지는 하단 바의 「편집」 뒤에(대표 261227) */
    t.edit = true;
    cellOpen(Object.assign({}, c, listOf(i).narrow && listOf(i).narrow(req.row, req.col, reads(i, req.row)), listOf(i).photo && { up: (file) => listOf(i).photo.up(req.row, req.col, file) }, c.make && { make: Object.assign({}, c.make, { run: (name) => newOne(i, req.row, req.col, name) }) }), req, { value: seen(i, req.row, c), of: (k) => seen(i, req.row, t.colOf[k]), can: (k) => !!t.colOf[k] && !t.colOf[k].ro && t.tbl.state().order.includes(k), go: (k) => { t.tbl.send({ type: "pick", row: req.row, col: k }); t.tbl.send({ type: "key", key: "F2" }); }, notice: hk.notice, over: () => { t.edit = false; }, esc: () => { if (isWrong(t.U.get(req.row, req.col))) unbad(i, req.row, req.col); }, put: (v) => change(i, (req.rows || [req.row]).map((row) => ({ row, col: req.col, v }))) });
  }

  // ── 표 칸의 닫힌 모습(view/cell.js) ──
  const cellOf = (i, row, col) => { const t = T[i], L = listOf(i), c = t.colOf[col], b = t.U.bad(row, col), s = b && t.tbl ? t.tbl.state() : null; if (c.when && !b && !fits(i, row, c.when)) return ""; const own = L.draw ? L.draw(row, col) : null; if (own != null) return own;
    return cellHtml(c, L.value(row, col), { text: L.text(row, col), icon: c.lead === true && !(Array.isArray(c.opts) && c.opts.some((x) => x && x.dot)) /* 첫 칸이 상태 배지면 줄 아이콘 없음(대표 261226 — 수강료 탭) */ ? (L.leadIcon && L.leadIcon(row)) || (L.icon && L.icon(row)) : null, mark: c.link && c.lead !== true && L.markOf ? L.markOf(row, col) : null, notes: L.notes ? L.notes(row, col) : null, links: c.link ? L.links(row, col).length : 0, est: L.est ? L.est(row, col) : "", bad: b && { t: b.t, err: b.err, on: !!s && !!s.sel && !s.end && !s.line && s.sel.row === row && s.sel.col === col } }); };

  // ── 표가 내는 효과 ──
  /* 보조창의 그 딸린 목록으로 가서 첫 줄에 포커스. 읽는 동안은 잠깐씩 다시 봄 */
  function subShow(key, left) { if (dead || !P.aside) return; const el = asideEl.querySelector('[data-sub="' + key + '"]'), b = el && el.querySelector(".sl-b"); if (b) { let box = el; while (box !== asideEl && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement; const a = el.getBoundingClientRect(), z = box.getBoundingClientRect(); if (a.bottom > z.bottom || a.top < z.top) box.scrollTop += Math.min(a.bottom - z.bottom, a.top - z.top); b.focus({ preventScroll: true }); } else if (left) setTimeout(() => subShow(key, left - 1), 100); }
  function fx(i, f, e) {
    const t = T[i], L = listOf(i);
    if (f.t === "aside") { const was = P.aside; t.arow = f.row; t.acol = f.col; P.aside = true; if (t.colOf[f.col] && t.colOf[f.col].doc && !t.U.isNew(f.row)) P.side = "doc"; /* 본문을 누름 = 「기록」 탭 */ asideSync(true); head(); if (!was) asideMove(asideEl, "in"); if (!was) t.tbl.show(f.row, f.col);   /* 보조창이 열려 표가 좁아짐: 누른 칸이 가려지지 않게 */ return; }
    if (f.t === "follow") { if (P.aside && i === P.tab && t.arow !== f.row && !(A && A.info && A.info.editing()) && !sideBusy()) { t.arow = f.row; t.acol = f.col; t.deep = null; asideSync(true); } return; }   /* 숫자로 적고 다음 줄로 감 = 열린 보조창도 그 줄로 */
    if (f.t === "sub") { P.side = ""; fx(i, { t: "aside", row: f.row, col: f.col }); return subShow(f.key, 40); }
    if (f.t === "go") {   /* 이어진 값을 한 번 더 누름 = 누른 이름의 자료로. 갈 곳이 없는 자리(빈 칸 · 이름 밖)는 여느 칸처럼 입력 */
      const G = L.links(f.row, f.col), n = linkAt(e && e.target), to = G[n < 0 && G.length === 1 ? 0 : n]; if (to) linkTo(i, f.row, to); else if (t.colOf[f.col]) t.tbl.send({ type: "key", key: "F2" }); return;
    }
    if (t.cellFx(f, e)) return;
    if (f.t === "notice") { const c = f.col != null && t.colOf[f.col], G = c && c.via && MODE.on() && f.row != null && L.links ? L.links(f.row, c.via) : []; if (G.length) linkTo(i, f.row, G[0]); else hk.notice(f.text); }   /* 편집 모드에서 내려온 값(잠긴 칸)을 열려 하면 그 값을 고치는 자료로(대표 261227 "빠르게 수정 가능한 곳으로 이동할 수 있는 길") */
    else if (f.t === "view") { t.late.clear(); reorder(i); noted(t); if (i === P.tab) head(); }   /* 정렬 · 필터 · 묶음 · 숨김이 바뀜: 줄 차례를 다시 세우고 설정 줄(칩 · 판)을 다시 그림 */
    else if (f.t === "colWidth" || f.t === "colOrder" || f.t === "colPin") { noted(t, f.drag); if (i === P.tab && isDirty(i) !== t.dirty) head(); }   /* 바뀐 것이 생기거나 없어질 때만 머리를 다시 그림 */
    else if (f.t === "addRow") addRow(i);
    else if (f.t === "filterCol") { P.tools = true; popSet("filter"); FP.want(f.col); }
    else if (f.t === "rowDelete") dropRows(i, f.rows);
    else if (f.t === "rowMenu") { const S = t.tbl.state(); rowMenu(i, f.row, { x: f.x, y: f.y, col: f.col }, S.line && S.line.rows); }
    else if (f.t === "undo") back(i, t.undo, t.redo, "was");
    else if (f.t === "redo") back(i, t.redo, t.undo, "now");
  }
  /* 표에서 고른 칸이 옮겨짐: 보조창이 그 줄이면 정보 줄의 같은 칸을 고른 꼴로 */
  function moved(i, sel) { const t = T[i], S = t.tbl.state(), on = S.line ? S.line.rows : sel ? [sel.row] : [];   /* on = 고른 줄 모두 */
    if (t.low.size && !on.some((row) => t.low.has(row) || t.U.isNew(row))) { t.low.clear(); reorder(i); if (sel) t.tbl.show(sel.row, sel.col); }   /* 방금 만든 줄들도 있던 줄로 옮기면 제자리로 */
    if (t.late.size && !on.some((row) => t.late.has(row))) { t.late.clear(); reorder(i); if (sel) t.tbl.show(sel.row, sel.col); }   /* 거름에서 벗어난 줄을 떠남 = 그 줄이 빠짐 */
    if (t.held != null && !on.includes(t.held)) { reorder(i); if (sel) t.tbl.show(sel.row, sel.col); }   /* 붙잡아 둔 줄을 떠남 = 그 줄이 정렬 자리로 */
    if (!sel && t.acol != null) { t.acol = null; if (i === P.tab && A && A.info) A.info.mark(null); }
    if (sel && listOf(i).follow && sel.row !== t.arow) fx(i, { t: "follow", row: sel.row, col: sel.col });   /* 이어서 체크하는 목록(서버 구성의 follow — 출결)만 */
    if (i !== P.tab || !sel || !A || !A.info || sel.row !== t.arow || sel.col === t.acol) return; t.acol = sel.col; A.info.mark(sel.col); }

  // ── 탭 본문: 표(읽는 중 · 못 읽음이면 한 줄 글 · 0줄이면 빈 표에 한 줄 글) 또는 정보 줄 ──
  /* 읽은 줄 · 열로 표를 세움 */
  function build(i, r) {
    const t = T[i], L = listOf(i); if (t.tbl) t.tbl.destroy();
    t.st = "ok"; t.read = Date.now(); t.rows = r.rows.slice(); t.cols = r.cols.map((c) => cellWidth(c, r.rows.slice(0, SEEN).map((row) => L.text(row, c.key) + (L.notes ? Object.values(L.notes(row, c.key) || {}).join("  ") : "")))); t.colOf = Object.fromEntries(t.cols.map((c) => [c.key, c]));
    t.nums = r.nums; const top = t.nums && t.mode !== DASH; t.box.classList.toggle("num", !!top); if (top) style(numCss); t.box.innerHTML = (top ? numCards(t.nums) : "") + '<div class="pv-grid" aria-label="' + esc(L.noun) + ' 표"></div>'; const grid = t.box.lastChild;   /* 줄들 위의 숫자 카드(서버가 센 합) */
    t.cellFx = cellFx({ tbl: () => t.tbl, cols: () => t.cols, noun: L.noun, make: L.make, text: L.text, value: L.value, est: L.est, change: (list) => change(i, list), notice: hk.notice, put: (p) => pasteIn(i, p),
      have: () => (L.make && L.make.have ? L.make.have().concat(t.rows.filter(t.U.isNew).flatMap((row) => L.make.keys(Object.fromEntries(t.cols.map((c) => [c.key, t.U.value(row, c.key)]))))) : []) });
    t.tbl = t.mode === DASH ? dashOf(i, r.rows) : viewOf(i, grid, t.mode || TABLE, r.rows);
  }
  /* 보기 하나를 그 자리에 세움. onSel 을 받음 = 대시보드의 카드 */
  const isCal = (k) => DAYS4.includes(k), viewOf = (i, el, kind, rows, onSel) => (kind === TABLE ? tableOf : isCal(kind) ? calOf : kind === CROSS ? crossOf : kind === BOARD ? kanbanOf : KINDS[kind] ? boardOf : gridOf)(i, el, kind, rows, onSel);
  function tableOf(i, grid, kind, rows, onSel) {
    const t = T[i], L = listOf(i);
    return table(grid, { rows, cols: t.cols.map((c) => Object.assign({}, c, { lead: c.lead === true, quick: quick(c), typed: c.input === "글" || c.input === "긴글", via: !!c.via, sub: !!c.sub, group: canGroup(c), filter: canSift(c) ? kindOf(c) : "", align: cellAlign(c) })), linkGo: true, leadAside: !!o.under, text: L.text, html: (row, col) => cellOf(i, row, col), peer: hk.peer, keys: idle(L.noun + " 표"), hold: (row, col) => (inputOf(t.colOf[col]).hold && !t.colOf[col].ro ? String(seen(i, row, t.colOf[col])) : ""), none: () => noneHtml(i), sum: L.sum && !onSel && ((k, rows) => sumOf(t, t.colOf[k], rows)), add: !!(L.make || L.adder) && !onSel, open: (req) => openCell(i, req), fx: (f, e) => fx(i, f, e), onSel: onSel || ((sel) => moved(i, sel)), keep: (e) => !!e.closest('.as,.ak,.toast,[popover],.pv-fl,.pl,.ps') });
  }
  /* 줄 보기가 쓰는 열 = 표의 열 + 머리에만 있는 글(수강 …). 제목이 따로 있으면 주인 열도 자리에 놓을 수 있음 */
  const slotCols = (i) => { const L = listOf(i); return T[i].cols.map((c) => Object.assign({}, c, { lead: c.lead === true, owner: c.lead === true && L.owner, group: canGroup(c), filter: canSift(c) ? kindOf(c) : "" })).concat(L.loose); };
  const unitOf = (L) => (L.make && L.make.unit) || L.unit || "줄", inputAt = (el, c, cb) => inputOf(c).open(el, c, cb);
  /* 줄 보기(목록 · 카드 · 갤러리 · 피드) — 표와 같은 이음새 */
  /* 격자 · 교차표 — 그리는 글은 메뉴 구성의 본문 부품(menus/grids.js)이 줌 */
  const iconsOpen = () => { P.tools = true; popSet("hide"); shape({ face: "아이콘" }); popDraw(); };
  const faceTool = (el) => { const go = (e) => { if (e.target.closest('[data-xp="icons"]')) { e.stopPropagation(); iconsOpen(); } }; el.addEventListener("click", go, true); return { destroy: () => el.removeEventListener("click", go, true) }; };
  function gridOf(i, el0, kind, rows) {
    const t = T[i], L = listOf(i), cut = () => { const n = cutting() && C[P.cut]; return n && n.is ? n.is[0] : ""; };
    return plain(el0, { rows, cols: slotCols(i), noun: L.noun, name: kind, lead: leadOf(t), draw: (R, S) => L.grid(R, cut(), lookOf(S, i)) || noneHtml(i), link: L.gridLink, tool: L.gridTool && ((el) => L.gridTool(el, { cut, home: flEl, notice: hk.notice, pull: () => pull(i), pane: paneOf(i) })) || (gridFace(i) ? faceTool : null), fx: (f, e) => fx(i, f, e), onSel: (sel) => moved(i, sel) });
  }
  /* 보드 — 열 = 그룹화 1 · 줄 띠 = 그룹화 2(안 골랐으면 메뉴 구성의 look.보드 x · y). 카드를 끌어 놓으면 그 두 속성 값이 바뀜(대표 261226) */
  function kanbanOf(i, el0, kind, rows) {
    const t = T[i], L = listOf(i), B = ((L.hint || {}).look || {})[BOARD] || {}, col = (k) => t.colOf[k], num = (c) => ["숫자", "단위"].includes(c.kind), raw = (row, k) => { const c = col(k), v = num(c) ? L.value(row, k) : shown(L, c, row); return v == null ? "" : String(v); };
    const axes = (S) => { const g = S.group.filter(col); return g.length ? g : [B.x, B.y].filter((k) => k && col(k)); }, tabIs = (k) => (cutting() && C[P.cut].col === k && C[P.cut].is ? C[P.cut].is[0] : "");
    const G = () => (L.axes ? L.axes(tabIs) : {}); let A = [], NOW = [], LAST = null, TRAY = null, DR = null, TO = null, JUST = null;   /* JUST = 방금 놓은 줄(나타나는 움직임) · TRAY = 보조창에 펼친 「아직 안 놓은」 목록 · TO = 거기서 누른 것이 들어갈 칸 */
    /* 칸의 빈 곳을 누르면 보조창에 「아직 안 놓은」 줄만 거른 같은 목록의 갤러리 보기(찾기 · 필터 · 정렬 · 그룹화 그대로) — 거기서 누른 것이 그 칸에 들어감(이어서 여러 개) · 끌어 놓기도 됨(대표 261226) */
    const outNow = () => { const has = new Set(NOW); return (row) => has.has(row) && (raw(row, A[0]) === "" || (!!A[1] && raw(row, A[1]) === "")); }, trayFill = () => { if (TRAY && TRAY.tell) TRAY.tell(null, TRAY.all.filter(outNow())); };
    const trayOpen = (to) => { const open = paneOf(i); if (!open || !DR || !LAST) return; TO = to; open({ title: [to.y, to.x].filter(Boolean).join(" · ") + "에 넣기", sub: LAST.tray }, (io) => {
      const box = document.createElement("div"), by = L.hint.trayBy, g = [by].concat(L.hint.sub || []).find((k) => k && col(k) && !A.includes(k) && (k !== by || NOW.some((r) => raw(r, k) !== ""))) /* 처음 묶음 = 명세의 trayBy(값이 하나라도 있을 때) → 카드 아래 글의 첫 속성 */, mine = TRAY = { all: [], tell: null, off: DR.add(box) }; box.className = "kb-z"; box.dataset.kx = ""; if (A[1]) box.dataset.ky = ""; io.home.append(box);
      const list = Object.assign({}, L, { views: ["갤러리"], every: false, viewFrom: null, axes: null, axisTool: null, make: null, adder: null, chips: null, groupBy: g ? [{ col: g }] : null, hint: Object.assign({}, L.hint, { look: { "갤러리": {} } }),   /* 표지 아래 줄은 처음엔 비움(대표 261226) — 설정에서 더할 수 있음 */
        load: () => L.load().then((r) => { if (!r || !r.ok) return r; mine.all = r.rows; return Object.assign({}, r, { rows: r.rows.filter(outNow()) }); }), watch: (fn) => { mine.tell = fn; return () => { mine.tell = null; }; } });
      const pg = page(box, { nar: true, under: { who: "", saved() {}, shut: () => io.over() /* 끼운 갤러리에 초점이 있어도 Esc = 보조창 닫기 */, back: null }, path: [], close: false, icon: o.icon, tone: o.tone, title: "", place: (o.place || "") + "/tray", prefs: null, tabs: [{ key: "tray", label: LAST.tray, icon: o.tabs[i].icon, keys: ["search", "settings"], list }] },
        { close() {}, crumb() {}, front() {}, tab() {}, hist() {}, sign: hk.sign, peer: null, notice: hk.notice, changed: () => pg.refresh(), go() {}, expand() {} });
      const put = (e) => { const c = e.target.closest("[data-row]"); if (!c || !TO || !box.contains(c)) return; if (e.type === "pointerdown") { c.draggable = true; return; } e.preventDefault(); e.stopPropagation(); move(c.dataset.row, TO); };
      box.addEventListener("click", put, true); box.addEventListener("pointerdown", put, true);
      box.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented && !e.isComposing && !e.target.closest("input,textarea,[contenteditable]")) { e.preventDefault(); e.stopPropagation(); io.over(); } });   /* 끼운 갤러리에 초점이 있어도 Esc = 보조창 닫기(찾기 칸 · 열린 판이 먼저 받음) */
      return { close() { mine.off(); pg.destroy(); if (TRAY === mine) { TRAY = null; TO = null; } } }; }); };
    /* 등록(대표 261226 — 목록의 pool): 「등록」을 누르면 이 주인 것만 보던 필터가 풀려 같은 영역의 전체 지도가 서고 — 넣은 것은 진하게 · 안 넣은 것은 흐리게. 흐린 표지를 누르면 들어가고 보조창에 그 정보 · 진한 표지를 누르면 빠짐 · 「완료」(또는 등록 단추 다시)로 돌아옴 */
    const PO = L.pool || null, PS = t.poolAt || (t.poolAt = { on: false, rows: [], PL: null, busy: false });
    const poolGo = async () => { if (shut()) return; if (PS.on) { PS.on = false; return t.tbl.redraw(); } const PL = PO.list(), [r, same] = await Promise.all([PL.load(), PO.same()]); if (!r || !r.ok) return hk.notice(L.noun + " 목록을 불러오지 못했습니다"); PS.PL = PL; PS.rows = r.rows.filter((row) => !same || String(PL.text(row, PO.by) || "") === same); PS.on = true; t.tbl.redraw(); };
    const poolHit = async (row) => { if (PS.busy || shut()) return; PS.busy = true; try { const id = row.slice(4), mine = t.rows.find((x) => PO.idOf(x) === id), r = mine ? await L.trash([mine], true) : await PO.add(id); if (!r || r.ok === false) return hk.notice((r && r.why) || "저장하지 못했습니다"); await pull(i); t.tbl.redraw(); const nr = !mine && t.rows.find((x) => PO.idOf(x) === id); if (nr) fx(i, { t: "aside", row: nr, col: leadOf(t) }); } finally { PS.busy = false; } };
    const poolDraw = (S) => { const PL = PS.PL, a = axes(S), NONE = "미정", tx = (row, k) => String(PL.text(row, k) || "") || NONE, reg = new Set(t.rows.map((x) => PO.idOf(x))), ord = (row, k) => { const v = PL.value(row, k + "순서"), n = Number(v); return v == null || v === "" || !Number.isFinite(n) ? 1e8 : n; };
      const hd = (k) => { const at = new Map(); PS.rows.forEach((row) => { const v = tx(row, k), n = v === NONE ? 1e9 : ord(row, k); if (!at.has(v) || n < at.get(v)) at.set(v, n); }); return [...at.keys()].sort((x, y) => at.get(x) - at.get(y) || x.localeCompare(y)).map((v) => ({ v, t: v })); };
      if (!a.length) return kanbanPick(PO.name) + kanbanHtml({ xs: [], none: "그룹화에서 열로 놓을 속성을 골라 주세요" });
      return kanbanPick(PO.name) + kanbanHtml({ pick: true, size: (S.slots || {}).size || "작게", ratio: ratioOf(S.slots), over: (S.slots || {}).titleAt === "위", nest: false, rows: PS.rows, more: {}, tray: "", noY: "", x: col(a[0]).label, y: a[1] ? col(a[1]).label : "", xs: hd(a[0]), ys: a[1] ? hd(a[1]) : null, at: (row) => ({ x: tx(row, a[0]), y: a[1] ? tx(row, a[1]) : null }), drag: false, dim: (row) => !reg.has(row.slice(4)), card: (row) => ({ title: PL.rowTitle(row), sub: "", img: PL.cover ? PL.cover(row) : "", tone: o.tone }) }); };
    if (PO) t.kbPool = poolGo;
    /* 빈 묶음(0건)은 처음엔 안 세움 — 그룹화 판의 「빈 묶음」을 켜면 섬. 축을 고치는 지도 축(코스 · 단계)은 빈 것도 늘 섬(결정 교차표는-틀-하나) */
    const heads = (k, R, all) => { const c = col(k), seen = [...new Set(R.map((r) => raw(r, k)))].filter(Boolean), g = G()[k]; let base = []; if (g) { const own = g.rows(); return own.map((x) => ({ v: x.name, t: x.name, id: x.id })).concat(seen.filter((v) => !own.some((x) => x.name === v)).sort().map((v) => ({ v, t: v }))); }
      if (num(c)) base = Array.from({ length: Math.max(3, ...seen.map(Number).filter(Number.isFinite)) + 1 }, (_, j) => String(j + 1));
      else { const N = L.narrow && L.narrow(null, k, tabIs), O = (N && N.opts ? N.opts() : optsOf(t)(k)) || []; base = O.map((x) => (x && typeof x === "object" ? x.v : x)); if (!(N && N.opts) && base.length > 12) base = []; }
      if (!all) base = base.filter((v) => seen.includes(v));
      const ob = k + "순서", at = R.some((r) => L.value(r, ob) != null && L.value(r, ob) !== "") && new Map(seen.map((v) => [v, Math.min(...R.filter((r) => raw(r, k) === v).map((r) => { const n = Number(L.value(r, ob)); return Number.isFinite(n) ? n : 1e9; }))]));   /* 보기에 「<열>순서」 열이 있으면 묶음은 그 순서로 섬(단계 · 코스 — 서버 보기의 단계순서 · 코스순서) — 없으면 이름 순서 */
      if (at) return seen.slice().sort((a, b) => at.get(a) - at.get(b) || a.localeCompare(b)).map((v) => ({ v, t: v }));
      return base.concat(seen.filter((v) => !base.includes(v)).sort()).map((v) => ({ v, t: v + (num(c) && c.unit ? c.unit : "") })); };
    /* 2단 묶음을 세우는 법: 고른 것(같이 · 따로)이 있으면 그대로, 없으면 축을 고치는 지도(코스 × 단계)는 같이 · 그 밖은 따로 */
    const nestNow = (S) => { const a = axes(S), g = G(), fix = (k) => !!g[k] && (!g[k].own || !!g[k].own()), v = lookOf(S, i).nest; return !!a[1] && (v ? v === "따로" : B.nest ? B.nest === "따로" /* 명세가 정한 처음 모양(클래스의 커리큘럼 = 같이) */ : !fix(a[0]) && !fix(a[1])); }; t.kbNest = () => nestNow(t.tbl.state());
    const draw = (R, S) => { A = axes(S); NOW = R; const g = G(), can = (k) => !!g[k] && (!g[k].own || !!g[k].own()), M = { x: can(A[0]) ? g[A[0]].name : "", y: can(A[1]) ? g[A[1]].name : "" };   /* 머리의 「+ 추가」 = 그 속성이 여기서 값을 새로 만들 수 있을 때만(코스 · 단계 — 새 줄이 갈 영역을 아는 자리). 그 밖의 속성은 추가 · 이름 고치기 없음(대표 261226) */ if (!A.length) return kanbanHtml({ xs: [], none: "그룹화에서 열로 놓을 속성을 골라 주세요" }); const K = kbSlots(i, S.slots, A), say = (row, k) => (!k || !col(k) ? "" : col(k).input === "체크" ? (L.value(row, k) === true ? col(k).label : "") : String(shown(L, col(k), row) || ""));
      LAST = { size: (S.slots || {}).size || "작게", ratio: ratioOf(S.slots), over: (S.slots || {}).titleAt === "위", nest: nestNow(S), rows: R, just: JUST, more: M, tray: L.noun + " 선택", noY: A[1] ? col(A[1]).label + josa(col(A[1]).label, "이", "가") + " 없습니다" : "", x: col(A[0]).label, y: A[1] ? col(A[1]).label : "", xs: heads(A[0], R, lookOf(S, i).empty), ys: A[1] ? heads(A[1], R, lookOf(S, i).empty) : null, at: (row) => ({ x: raw(row, A[0]), y: A[1] ? raw(row, A[1]) : null }), drag: A.some((k) => !col(k).ro), dim: (row) => !!S.dim && S.dim.has(row),
        card: (row) => ({ title: L.title(row), sub: say(row, K.bt), tl: say(row, K.tl), tr: say(row, K.tr), ps: [K.p1, K.p2, K.p3].map((k) => say(row, k)).filter(Boolean), img: L.cover ? L.cover(row) : "", tone: o.tone }) }; trayFill(); return kanbanHtml(LAST); };
    const move = (row, to) => { const list = [[A[0], to.x], [A[1], to.y]].filter(([k, v]) => k && v != null && raw(row, k) !== v); if (!list.length) return; const no = list.map(([k]) => col(k)).find((c) => c.ro); if (no) return hk.notice(typeof no.ro === "string" ? no.label + " · " + no.ro : no.label + josa(no.label, "은", "는") + " 여기서 바꿀 수 없습니다"); if (L.narrow) list.forEach(([k]) => L.narrow(row, k)); JUST = row; setTimeout(() => { if (JUST === row) JUST = null; }, 400); change(i, list.map(([k, v]) => ({ row, col: k, v }))); };
    return plain(el0, { rows, cols: slotCols(i), noun: L.noun, name: kind, lead: leadOf(t), groupMax: 2, draw: (R, S) => (PO && PS.on ? poolDraw(S) : R.length ? draw(R, S) : (!t.tbl || !t.rows.length || !sieved(i)) && (L.make || L.adder || PO) && !shut() ? kanbanNew(PO ? PO.name : "") /* 추가할 수 있는 빈 보드 = 안내 글 없이 추가 단추만(결정 빈-화면-문구-틀) */ : noneHtml(i)), tool: (el) => { const ax = (n) => { const k = A[n], g = k && G()[k]; return g && (!g.own || !!g.own()) && Object.assign({}, g, { to: n ? ["위로 옮기기", "아래로 옮기기"] : ["앞으로 옮기기", "뒤로 옮기기"], mine: () => g.rows().map((x) => Object.assign({ cells: NOW.filter((r) => raw(r, k) === x.name).length, uses: 0 }, x)) }); }, d = DR = kanbanDrag(el, { can: () => !shut() && MODE.on() /* 끌어 옮기기는 편집 모드에서만(대표 261227) */, move }), tray = (ev) => { if (ev.target.closest(".kb-new")) { ev.preventDefault(); ev.stopPropagation(); return PO ? poolGo() : addRow(i); } if (PO && PS.on && ev.type === "click") { const done = ev.target.closest(".kb-done"), c = ev.target.closest(".kb-k"); if (!done && !c) return; ev.preventDefault(); ev.stopPropagation(); return done ? poolGo() : poolHit(c.dataset.id); } const td = ev.type === "click" && ev.target.closest(".kb-p") && ev.target.closest("td[data-kx]");   /* 자리 표시를 눌렀을 때만 */ if (td && !shut()) { ev.preventDefault(); ev.stopPropagation(); trayOpen({ x: td.dataset.kx, y: td.dataset.ky }); } }, e = L.axisTool && L.axisTool(el, { axes: { get x() { return ax(0); }, get y() { return ax(1); } }, home: flEl, notice: hk.notice, pull: () => pull(i), pane: paneOf(i) }); t.kbOut = { fits: (row) => { const p = LAST && LAST.rows.includes(row) && LAST.at(row); return !!p && p.x !== "" && (p.y === null || p.y !== ""); }, run: (row) => move(row, { x: "", y: A[1] ? "" : undefined }) }; el.addEventListener("click", tray, true); return { destroy() { el.removeEventListener("click", tray, true); delete t.kbOut; delete t.kbNest; delete t.kbPool; d.destroy(); DR = null; if (e) e.destroy(); } }; }, fx: (f, e) => fx(i, f, e), onSel: (sel) => moved(i, sel) });
  }
  /* 요일로 되풀이되는 줄(시간표)을 달력에서 끌기: 놓은 날의 요일 · 시각이 그 줄의 값이 됨(그 주만이 아니라 매주). 빈 곳 = 그 요일 · 시각이 적힌 추가 창(대표 261224) */
  function weekDrag(i, H) {
    const t = T[i], L = listOf(i), DAY = "요일", put = (z, day) => Object.fromEntries([[DAY, "일월화수목금토"[weekday(day)]], [H.s, clock(z.s)], [H.e, clock(z.e)]].filter((x) => x[1]));
    return {
      makes: () => !!(L.make || L.adder) && !shut(), make: (z, at, free) => addRow(i, put(z, z.day), false, null, { at, free }),
      move(e, z) {
        const V = put(z, z.from);
        if (L.split && L.split.need(e.id)) {   /* 앞 주부터 있던 시간표 = 이 주부터만 시간이 달라짐(앞 주는 그대로 · 한 줄기) */
          let cur = ""; const go = () => L.split.go(e.id, V).then((r) => { if (r.ok) cur = r.id; if (!dead) pull(i); return r; }), un = () => L.split.undo(cur).then((r) => { if (!dead) pull(i); return r; });
          hold(t, go()).then((r) => { if (dead) return; if (!r.ok) return hk.notice(r.why || "저장하지 못했습니다");
            const b = [{ job: { back: (items, R, undo) => (undo ? un() : go()) }, items: [], rows: [], n: 1 }]; t.undo.push(b); t.redo.length = 0; hk.hist();
            hk.notice("'" + e.title + "' · 이 주부터 매주 " + V[DAY] + "요일 " + V[H.s] + (V[H.e] ? "–" + V[H.e] : "") + " · 앞 주는 그대로", () => back(i, t.undo, t.redo, "was", b)); });
          return;
        }
        if (!change(i, Object.entries(V).map(([col, v]) => ({ row: e.id, col, v })))) return; const b = t.undo[t.undo.length - 1];
        hk.notice("'" + e.title + "' · 매주 " + V[DAY] + "요일 " + V[H.s] + (V[H.e] ? "–" + V[H.e] : "") + (L.daysOn(e.id, { from: z.from, to: z.from }).length ? "" : " · 이 날은 적용 기간 밖이라 보이지 않습니다"), () => back(i, t.undo, t.redo, "was", b));
      },
    };
  }
  /* 날짜가 있는 달력의 빈 칸(두 번 누름 · 끌기) = 그 날짜 · 시각이 적힌 추가 창. 일정을 끌어 옮기는 것은 없음 */
  const dayMake = (i) => { const L = listOf(i); return { makes: () => !!(L.make || L.adder) && !shut(), make: (seat, at, free) => addRow(i, null, false, null, { seat, at, free }) }; };
  /* 달력 — 줄 하나가 일정 하나. 어느 열이 날짜 · 시각 · 제목인지는 메뉴 구성(menus/fields.mjs look)이, 색은 세부(없으면 상태)의 옵션이 정함 */
  function calOf(i, el, kind, rows, onSel) {
    const t = T[i], L = listOf(i), FA = (L.hint.cal || {}).faces, H0 = FA ? Object.assign({}, L.hint.cal, { more: (FA.find(([n]) => n === t.face) || FA[0])[1] }) : L.hint.cal, D = onSel ? null : L.weekly || L.daysOn ? weekDrag(i, H0) : dayMake(i), sp = spanOf(), at = (row, k) => (k && t.colOf[k] ? String(L.text(row, k)) : "");
    const event = (row, S, w) => { const d = L.free ? H0.date : dayNow(i, S.slots), H = d === H0.date ? H0 : { date: d, title: H0.title, more: H0.more }, one = (from) => { const to = dayOf(at(row, H.to)), s = minutes(at(row, H.s)) ?? minutes(at(row, H.date)), K = tintNow(i, S && S.slots), c = paintOf(i, row, K.fill) || (K.fill && !L.free ? "기본" : "회색"), tone = blockTone(c, K.band === K.fill ? c : paintOf(i, row, K.band) || "회색"), title = at(row, H.title) || H.none || L.title(row);
      return { id: row, from, to: to > from ? to : from, s, e: s == null ? null : minutes(at(row, H.e)), title: [title || L.noun, H.join && kind === "월간" && at(row, H.more)].filter(Boolean).join(" · "), more: [L.titleNote && title === L.title(row) && L.titleNote(row), at(row, H.more)].filter(Boolean).join(" · ") /* 블록 제목이 학생이면 흐린 글 앞에 학교 학년(대표 261225) */, pri: 0, off: !!L.hint.off && L.value(row, L.hint.off) === true, ...(D && D.move && !t.U.isNew(row) && { grab: { time: true, stop: true } }), ...(L.about && L.about(row)), tone }; }; if (L.daysOn && d === H0.date) return L.daysOn(row, w).map(one); const from = dayOf(at(row, H.date)); return from ? one(from) : null; };
    return calPart(el, { drag: D, add: () => addRow(i), rows, cols: slotCols(i), noun: L.noun, kind, lead: leadOf(t), free: L.free, day: L.free ? () => isoDay(new Date()) : sp && sp.day, event, value: (row, k) => String(shown(L, t.colOf[k], row) || ""), week: (S) => { if ((S.slots || {}).way !== TABLE) return null; const k = rowNow(i, S.slots), c = k && slotCols(i).find((x) => x.key === k), names = c ? optsOf(t)(k) : null; return { corner: c ? c.label : "", of: (e) => partsOf(i, e.id, k), names: (names || []).map((x) => (x && typeof x === "object" ? x.v : x)).filter((v) => rows.some((r) => partsOf(i, r, k).includes(v))) }; }, fx: (f, e) => fx(i, f, e), onSel: onSel || ((sel) => moved(i, sel)), shape: onSel ? null : calSet, busy: () => !!P.pop, now: () => spanGo(0), navTo: !sp && !L.free && !o.span && !o.under && o.tabs.length > 1 ? (h) => { if (t.navHtml !== h) { t.navHtml = h; setTimeout(() => { if (!dead) head(); }, 0); } } : null, start: dayAt, toDay: !onSel && !L.free && viewsOf(i).includes("주간") ? dayGo : null });
  }
  /* 칸의 값들(여럿이면 하나씩) */
  const partsOf = (i, row, k) => { const c = T[i].colOf[k], v = String(shown(listOf(i), c, row) || ""); return (c.multi || c.link || c.who ? v.split(c.at && !c.multi ? ", " : /, | · /) : [v]).map((x) => x.trim()).filter(Boolean); };   /* 이어진 자료 하나(id 칸이 있는 칸)의 이름 안 가운뎃점은 가르지 않음 — 수강학생 "학생 · 클래스" */
  /* 교차표 — 줄 축 · 열 축 · 칸 값은 숨기기에서, 날짜 단위는 레이아웃에서 고름 */
  function crossOf(i, el, kind, rows) {
    const t = T[i], L = listOf(i), sp = termAt(i), all = (k) => (optsOf(t)(k) || []).map((x) => (x && typeof x === "object" ? x : { v: x })), hue = t.colOf[L.hint.state], mine = (k) => cutting() && C[P.cut].col === k && C[P.cut].is;
    /* 필터 · 탭이 뺀 옵션은 줄 · 열에도 세우지 않음 */
    const optL = (k) => { const f = t.tbl && t.tbl.state().filter, R = f && !(f.any && f.rules.length > 1) ? f.rules.filter((r) => r[0] === k) : [], ok = R.length && filterTest({ any: false, rules: R }, () => "sel", (v) => v, ymd(new Date())); return all(k).filter((x) => (!ok || ok(x.v)) && (!mine(k) || mine(k).includes(x.v))); };
    const real = (k) => { const c = t.colOf[k]; return !!c && !c.ro && !c.loose; }, blankOk = () => L.make && !shut() && !(L.make.why && L.make.why()), make = (F, k, v) => { const row = rowNew(i, F); if (k) change(i, [{ row, col: k, v }]); if (t.U.isNew(row) && !t.U.ready(row)) { pickAt(i, row, leadOf(t)); fx(i, { t: "aside", row, col: leadOf(t) }); } };
    return crossPart(el, { rows, cols: slotCols(i), noun: L.noun, unit: unitOf(L), name: "교차표", lead: leadOf(t), axes: (S) => axesNow(i, S.slots), look: (S) => lookOf(S, i), col: (k) => t.colOf[k], opts: optL, whole: (k) => { const c = t.colOf[k]; return c.input === "고르기" && !c.link && !c.who && !c.kind; }, day: (row, k) => dayOf(String(L.text(row, k))), vals: (row, k) => partsOf(i, row, k), value: L.value, say: (row, k) => String(shown(L, t.colOf[k], row) || ""), title: L.title, note: L.notes && ((row, v) => { for (const c of t.cols) { if (!c.link) continue; const N = L.notes(row, c.key) || {}; for (const n in N) if (N[n] && (v === n || String(v).startsWith(n + " · "))) return N[n]; } return ""; }) /* 줄 머리가 학생(수강학생)이면 학교 학년 — 대표 261225 */, dim: () => new Set(t.tbl ? t.tbl.state().dim : []), span: () => (sp && sp.now ? sp.now() : null), none: () => noneHtml(i),
      edit: (row, col, host, close) => openCell(i, { row, col, host, how: "enter", close }), set: (row, col, v) => change(i, [{ row, col, v }]), make,
      /* 빈 칸: 줄 · 열의 값을 사람이 고를 수 있을 때만. 주 · 달 칸은 날짜가 하나로 안 정해짐 */
      fill(at, A) { if (!blankOk() || [A.y, A.x].concat(A.v || []).some((k) => !real(k))) return hk.notice("이 칸에서는 새로 만들 수 없습니다"), null; const F = {}; for (const [k, v] of [[A.y, at.y], [A.x, at.x]]) { const c = t.colOf[k]; if (!v) continue; if (isDay(c)) { if (A.unit !== "일") return hk.notice("날짜 단위가 일일 때 새로 만들 수 있습니다"), null; F[k] = v.replace(/-/g, ".") + (c.kind === "날짜시각" ? " 00:00" : ""); } else F[k] = v; } return F; },
      blank: (F, col, host, close) => { t.edit = true; cellOpen(t.colOf[col], { host, how: "enter", close }, { value: "", of: (k) => F[k] || "", can: () => false, notice: hk.notice, over: () => { t.edit = false; }, esc() {}, put: (v) => { if (v) make(F, col, v); } }); },
      head: (c, v, from, unit) => { const k = kindOf(c), day = isDay(c); if (!canSift(c) || !(k === "sel" || (day && unit === "일"))) return; const one = v.replace(/-/g, "."), set = (r) => ruleSet(t, (R) => R.filter((x) => x[0] !== c.key).concat([r])); popMenu({ label: c.label, from, items: [{ k: "only", icon: "filter", label: "이 값만 보기" }].concat(day ? [] : { k: "not", icon: "eyeoff", label: "이 값 빼기" }), pick: (z) => set(day ? [c.key, "mid", [one, one]] : [c.key, z === "only" ? "is" : "not", [v]]) }); },
      icons: iconsOpen,
      event: (row) => ({ id: row, title: L.title(row) || L.noun, s: null, tone: toneOf((hue && all(hue.key).find((x) => x.v === L.value(row, hue.key)) || {}).c || "기본") }), fx: (f, e) => fx(i, f, e), onSel: (sel) => moved(i, sel) });
  }
  /* 대시보드 — 카드마다 거르고 줄 세우는 것은 표와 같은 계산, 줄 보기 카드는 boardOf 그대로 */
  function dashOf(i, rows) {
    const t = T[i], L = listOf(i), isDay = (c) => c.input === "날짜" && c.kind !== "시각" /* 기간을 넘기는 메뉴는 그 기간 줄만 있어 달끼리 견주지 않음 */, info = Object.fromEntries(t.cols.map((c) => [c.key, sortInfo(c)])), kinds = (k) => (t.colOf[k] ? kindOf(t.colOf[k]) : "");   /* 탭으로 나눈 열도 카드에서는 거를 수 있음 — 탭의 칩을 빼고 상태마다 세는 카드 */
    return dash(t.box.firstChild, { rows, noun: L.noun, unit: unitOf(L), hint: L.hint, value: L.value, opts: (k) => val(t.colOf[k].opts) || [], cols: slotCols(i).filter((c) => t.colOf[c.key]).map((c) => Object.assign(c, { by: canGroup(c) && !c.lead && c.kind !== "전화" && c.input !== "체크" && !info[c.key].num && !((o.span || o.tabs[i].span) && isDay(c)), num: info[c.key].num, won: c.kind === "금액", time: isDay(c) })),
      sayNum: (k, n) => inputOf(t.colOf[k]).say(t.colOf[k], String(n)), filters: () => t.cols.filter((c) => kinds(c.key)), input: inputAt, more: () => setMode(baseOf(i)), pick(x, f) { const more = f && filterTest(f, kinds, (get, k) => get(k), ymd(new Date())); P.extra = { label: x.label, when: more ? [x.when, more] : x.when }; P.chip = [x.label]; setMode(baseOf(i)); },
      sift: (R, f, sort) => { const ok = f && filterTest(f, kinds, L.value, ymd(new Date())); return arrange(ok ? R.filter(ok) : R, { sort: (sort || []).filter((x) => info[x[0]]), group: [], cols: info, text: (row, col) => sortText(L, row, col) }).rows; },
      board: (el, kind, R, onSel) => viewOf(i, el, kind, R, onSel), dated: !!L.hint.cal, slotsPop: (kind, now, at) => slotPick(i, kind, now, at), fx: (f, e) => fx(i, f, e), onSel: (sel) => moved(i, sel) });
  }
  function boardOf(i, el0, kind, rows, onSel) {
    const t = T[i], L = listOf(i), H = L.hint, cols = slotCols(i), col = (k) => t.colOf[k] || L.loose.find((c) => c.key === k), unit = unitOf(L);
    const LD = col(leadOf(t)), headed = !!LD && (LD.input || "글") === "글" && !LD.ro;   /* 제목을 글로 적는 자료인가 — 아니면(이름이 저절로 정해지는 상담) 첫 열도 세부 칸으로 */
    const meta = [...new Set((L.make ? L.make.need : []).concat(H.kind, H.date))].filter((k) => col(k) && !col(k).ro && !(headed && k === leadOf(t)) && k !== H.body).map(col), body = H.body && col(H.body) && !col(H.body).ro ? col(H.body) : null;
    const now = () => { const d = new Date(), z = (n) => String(n).padStart(2, "0"), c = col(H.date), day = isoDay(d).replace(/-/g, "."); return c && !c.ro ? { [H.date]: c.kind === "날짜시각" ? day + " " + z(d.getHours()) + ":" + z(d.getMinutes()) : day } : {}; };
    return board(el0, { badge: L.tag && L.state && ["목록", "카드"].includes(kind) ? (row) => (t.U.isNew(row) ? "" : stateHtml(L.state(row))) : null, tight: !!onSel, links: L.links, go: (to, row) => linkTo(i, row, to), kind, rows, cols, noun: L.noun, unit, hint: H, title: L.title, titleNote: L.titleNote, icon: (row) => (L.icon && L.icon(row)) || { icon: o.icon, tone: o.tone }, note: (row) => { const c = t.cols.find((x) => t.U.bad(row, x.key)); return c ? t.U.bad(row, c.key).err : t.U.isNew(row) ? "아직 저장 안 됨" : ""; }, off: (row) => !!H.off && L.value(row, H.off) === true, cover: (row) => (L.cover ? L.cover(row) : ""),
      say: (row, k) => shown(L, col(k), row), value: L.value, html: (row, k) => { const h = t.colOf[k] && cellOf(i, row, k); return col(k).lead === true || h == null ? esc(shown(L, col(k), row)) : h; }, opts: (k) => val(col(k).opts) || [], none: () => noneHtml(i), add: !!(L.make || L.adder) && !onSel && kind !== "피드", open: (req) => openCell(i, req), fx: (f, e) => fx(i, f, e), onSel: onSel || ((sel) => moved(i, sel)),   /* onSel 을 받음 = 대시보드의 카드 — 추가 · 쓰기 상자는 없음 */
      set: (R, k, v, all) => { if (all && t.colOf[k].rest) { R = R.filter((row) => { const x = L.value(row, k); return x == null || x === ""; }); if (!R.length) return hk.notice("이미 모두 적혀 있습니다 · 바꿀 줄에서 눌러 주세요"); } const n = change(i, R.map((row) => ({ row, col: k, v }))), b = t.undo[t.undo.length - 1]; if (n > 1) hk.notice(n + unit + "을 모두 " + (v === true ? "켰습니다" : v === false ? "껐습니다" : v + josa(v, "으로", "로") + " 바꿨습니다"), () => back(i, t.undo, t.redo, "was", b)); },
      talk: L.talk && !onSel ? (el, row) => (t.U.isNew(row) ? null : L.talk(el, { row, me: hk.sign().name, notice: hk.notice })) : null,
      write: kind === "피드" && !onSel && L.make && ((el) => writeBox(el, { noun: L.noun, icon: { icon: L.form.icon, tone: toneOf("초록") }, narrow: L.narrow && ((k, get) => L.narrow(null, k, get)), me: hk.sign().name, title: headed ? LD : null, meta, body, need: L.make.need, fit: () => Object.assign(now(), cutFit(t)), why: () => (L.make.why ? L.make.why() : ""), input: inputAt, tools: (ed) => toolPane(i, ed, L), notice: hk.notice, post: (v) => pasteIn(i, { set: [], add: [v], say: [] }) })) });
  }
  /* 표 ↔ 목록 · 카드 · 갤러리: 저장한 적 없는 보기는 앞 보기의 묶음을 이어받음(대표 261224). 단계가 줄었다 돌아오면(표 2단계 → 목록 1단계 → 표) 제 묶음 그대로 */
  const LINED = [TABLE, "목록", "카드", "갤러리", BOARD], groupOut = (t) => { if (t.tbl && LINED.includes(t.mode)) { const S = t.tbl.state(); t.grp = { by: S.group.slice(), max: S.groupMax }; } };
  function groupIn(t, saved) {
    const G = t.grp; t.grp = null; if (!G || saved || !t.tbl) return; if (!LINED.includes(t.mode)) { t.grp = G; return; }
    const S = t.tbl.state(), by = G.by.filter((k) => t.colOf[k] && canGroup(t.colOf[k])).slice(0, S.groupMax); if (by.join() === S.group.slice(0, G.max).join()) return;
    const now = viewNow(t), put = (v) => { t.tbl.send({ type: "viewLoad", value: Object.assign(JSON.parse(v), { group: by }) }); return viewNow(t); }; t.kept = put(t.kept); put(now);
  }
  /* 세운 보기에 꼴을 입힘: 바꾸던 꼴(look) → 저장한 꼴(pref) → 처음 꼴 */
  function dress(i, look, pref) {
    const t = T[i], L = listOf(i), mute = t.mute; t.mute = true;
    if (look && t.tbl) t.tbl.send({ type: "viewLoad", value: JSON.parse(look.now) }); else if (pref && t.tbl) t.tbl.send({ type: "viewLoad", value: Object.assign({}, pref, { filter: byIds(pref.filter, optsOf(t)) }) }); else if (t.tbl && shapeOf(L, t)) t.tbl.send({ type: "viewLoad", value: shapeOf(L, t) });   /* 표를 그린 같은 차례 안에서 — 기본 꼴이 먼저 보이지 않음 */
    if (t.tbl && C) { look1(t); reorder(i); }
    if (t.tbl && t.found !== foundKey() && P.q || t.tbl && !C && (P.chip.length || WK)) reorder(i);
    if (t.tbl) { t.kept = look ? look.kept : (C && (t.looks[P.cut] || {}).kept) || viewNow(t); const K = t.mode + "|" + (C ? P.cut : ""); if (!look) t.owns[K] = !!(C ? (t.looks[P.cut] || {}).pref : pref); groupIn(t, t.owns[K]); carryIn(t); if (i === P.tab) { head(); Promise.resolve().then(refit); } }
    t.mute = mute; if (i === P.tab) noted(t); else snap(t);
  }
  /* 같은 줄을 다른 보기로: 줄 · 되돌리기 · 보조창은 그대로, 정렬 · 필터 · 자리는 보기마다 제 것(묶음은 저장한 보기만 제 것 — groupIn) */
  const boardAxes = (i) => { const B = ((listOf(i).hint || {}).look || {})[BOARD] || {}; return [B.x, B.y].filter((k) => k && T[i].colOf[k]); };   /* 그룹화를 안 골랐을 때 보드가 쓰는 축 */
  const shape = (v) => { const t = T[P.tab], left = ("wd" in v || "wk" in v) && !WK && t.U.left(t.rows); if (left) return hk.notice("저장 안 된 것이 " + left + "개 있어 보이는 기간을 바꾸지 않았습니다"); tsend({ type: "slots", value: Object.assign({}, t.tbl.state().slots, v) }); refit(); };
  /* 단축키로 바꾼 달력 설정 — 처음 값이면 비워 둠(저장 안 한 변경으로 세지 않게) */
  const calSet = (v) => { shape(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === CAL[k] ? null : x]))); };
  /* 날짜 칸을 누름 = 그 날짜의 주간, 하루만(대표 261224) */
  let dayAt = "";   /* 기간이 없는 목록의 달력이 새로 설 때 볼 날짜 */
  function dayGo(day) {
    const t = T[P.tab], left = t.U.left(t.rows), one = () => { dayAt = ""; const w = (t.tbl.state().slots || {}).wd; if (w !== 1) t.wd = w || null; calSet({ wd: 1 }); }; if (left) return hk.notice("저장 안 된 것이 " + left + "개 있어 기간을 옮기지 않았습니다");
    if (spanOf()) spanOf().go(day); dayAt = day; if (t.mode === "주간") one(); else setMode("주간", one);
  }
  /* 주간 단추 = 하루만 보던 것도 한 주로 */
  const segGo = (k) => { const t = T[P.tab], full = () => { if ((t.tbl.state().slots || {}).wd === 1) calSet({ wd: t.wd || null }); }; if (k !== t.mode) setMode(k, k === "주간" ? full : null); else if (k === "주간") full(); };
  /* 달력 설정이 보이는 기간을 바꿨으면(하루 · 4주) 머리의 기간과 줄을 맞춤 */
  function refit() {
    const i = P.tab, t = T[i]; if (dead || !t.tbl || !isCal(t.mode)) return; t.cal = t.tbl.state().slots; if (!termed(i)) return head();
    if (WK) { t.late.clear(); reorder(i); head(); return; } head(); load(i, { now: viewNow(t), kept: t.kept });
  }
  function setMode(k, then) {
    const i = P.tab, t = T[i]; if (!t.tbl || t.edit || k === t.mode || !viewsOf(i).includes(k)) return; const left = t.U.left(t.rows); if (left && termed(i, k)) { termed(i); return hk.notice("저장 안 된 것이 " + left + "개 있어 보이는 기간을 바꾸지 않았습니다"); } if (P.pop !== "layout") popSet(null); chipOff(); if (WK) P.carry = fiveNow(); if (then) t.wait.push(then);   /* 레이아웃 판은 열어 둔 채 — 목록 → 카드처럼 이어서 고름 */
    if (C) t.looks[P.cut] = Object.assign(t.looks[P.cut] || {}, { now: viewNow(t), kept: t.kept }); if (t.mode !== DASH) t.base = t.mode; t.went = [t.mode].concat((t.went || []).filter((v) => v !== t.mode)); groupOut(t); t.been[t.mode] = { looks: t.looks, now: viewNow(t), kept: t.kept }; t.mode = k; t.late.clear(); t.low.clear(); t.held = null; t.looks = [];
    const was = t.been[k], acol = t.acol; if (termed(i)) { head(); return load(i, was && { now: was.now, kept: was.kept }); } (was ? Promise.resolve(null) : Promise.resolve(prefOf(i))).then((pref) => { if (dead || t.mode !== k) return; if (was) t.looks = was.looks; build(i, { rows: t.rows, cols: t.cols, nums: t.nums }); reorder(i); dress(i, C ? null : was, pref); t.acol = acol; t.wait.splice(0).forEach((f) => f()); if (P.pop) popDraw(); asideSync(); if (t.arow != null && P.aside) pickAt(i, t.arow, leadOf(t)); if (!P.pop) t.tbl.focus(); });
  }
  /* 보기에 맞춰 읽을 기간을 고침(주간 = 한 주 …) → 다시 읽어야 하면 true */
  const termed = (i, mode = T[i].mode) => { const s = o.span || o.tabs[i].span; return !!s && !!s.fit && s.fit(mode, T[i].cal); };
  function load(i, look) {
    const t = T[i], L = listOf(i);
    t.st = "loading"; if (!look && t.snap && t.snap.mode === t.mode) t.snap = null; if (t.tbl) { t.tbl.destroy(); t.tbl = null; } t.box.innerHTML = loadingBox();
    const mode = modeAt(i); Promise.all([termAt(i) && termAt(i).fit ? mode.then(() => { if (termed(i) && i === P.tab) head(); return L.load(); }) : L.load(), mode.then(() => prefOf(i))]).then(([r, pref]) => {
      if (dead) return; if (t.more) { t.more = false; return load(i, look); }
      if (VT && !t.want && r && r.ok) t.mode = t.home = VT.find((v) => r.rows.length >= L.viewFrom[v]) || VT[0]; if (t.want) { t.mode = t.want; t.want = ""; }
      if (!r || !r.ok) { t.st = "err"; t.box.innerHTML = '<div role="status">' + stateBox({ icon: "info", title: "목록을 읽지 못했습니다", sub: r && r.why, act: { do: "again", label: "다시 읽기" } }) + "</div>"; }
      else build(i, r);
      dress(i, look, pref);
      t.wait.splice(0).forEach((f) => f());
      if (o.open && i === (o.tab || 0) && t.tbl) { const row = o.open; o.open = null; if (t.rows.includes(row)) { t.tbl.send({ type: "pick", row, col: leadOf(t) }); fx(i, { t: "aside", row, col: leadOf(t) }); } }
      if (i === P.tab) { asideSync(); if (t.tbl && box.getClientRects().length && (!document.activeElement || document.activeElement === document.body)) t.tbl.focus(); }
    });
  }
  const editing = () => flEl.contains(document.activeElement) || T.some((t) => t.edit || (t.info && t.info.editing())) || !!(A && A.info && A.info.editing()) || sideBusy() || !!(A && A.inner && A.inner.editing()) || (!!FORM && asideEl.contains(document.activeElement));
  /* 이 창으로 돌아옴: 그 사이 다른 창에서 바뀐 목록을 맞춤(읽은 지 얼마 안 됐거나 · 적는 중 · 보내는 중이면 다음에) */
  function renew(e) {
    if (!bodyEl.isConnected) { T.forEach((t) => { t.read = 0; }); return; }   /* 떼어 둔 화면(app.js)은 다시 붙일 때 읽음 */
    T.forEach((t, i) => {
      if (t.tbl && !t.busy && !t.asking && !editing() && (e.type === FRESH || Date.now() - t.read >= RENEW_MS)) pull(i); else if (e.type === FRESH) t.read = 0;   /* 고치는 중이면 창을 다시 볼 때 */
    });
  }
  /* 이 표의 목록을 다시 읽어 맞춤(줄이 늘거나 빠졌을 수 있는 일 뒤에도) */
  function pull(i) {
      const t = T[i], had = new Set(t.rows); t.read = Date.now();
      return hold(t, listOf(i).load().then((r) => {
        if (dead || !r.ok || t.edit) { t.read = 0; return; }
        const now = new Set(t.rows), got = r.rows.filter((row) => now.has(row) || !had.has(row));   /* 읽는 동안 뺀 줄은 넣지 않고 · 새로 생긴 줄 · 저장 안 된 줄은 남김 */
        t.rows = got.concat(t.rows.filter((row) => !got.includes(row) && (t.U.isNew(row) || !had.has(row)))); reorder(i, null, true);
        if (t.arow != null && !t.rows.includes(t.arow)) { t.arow = null; if (i === P.tab) asideClose(); }
        hk.changed();
      }));
  }
  // ── 인쇄: 표 탭 = 지금 보이는 줄 모두(서버에 없는 새 줄은 뺌) · 정보 탭 = 그 줄의 정보 한 장 ──
  function printNow() {
    const i = P.tab, t = T[i], tab = o.tabs[i], sign = hk.sign(), name = val(o.title); if (tab.info) return printInfo(tab.info, sign, name); if (!t.tbl) return;
    const L = tab.list, S = t.tbl.state(), rows = S.rows.filter((r) => !t.U.isNew(r)), F = S.filter.rules.map((r, n) => (live(r) ? ruleText(t, n) : "")).filter(Boolean), q = P.q.trim(), K = S.order.concat(S.all.filter((k) => !S.order.includes(k))).map((k) => t.colOf[k]);
    if (!rows.length) return hk.notice("인쇄할 " + L.noun + josa(L.noun, "이", "가") + " 없습니다");
    const books = t.mode === "교차표" && L.grid.parts ? L.grid.parts(rows, lookOf(S, i)).map((x) => ({ title: tab.label + " · " + x.t, name: x.t, sub: [x.s].concat(spanOf() ? spanOf().label() : []).join(" · "), html: x.html + x.key })) : null;   /* 부마다 새 장(출석부 = 클래스마다) */
    const say = (c, row) => (c.input === "체크" ? (L.value(row, c.key) === true ? "✓" : "") : shown(L, c, row));
    printOut({ title: name + (o.close ? " · " + tab.label : ""), sub: [rows.length + ((L.make && L.make.unit) || "줄")].concat(spanOf() && !(tab.list || {}).free ? spanOf().label() : [], cutting() ? C[P.cut].label : [], F.join(S.filter.any ? " 또는 " : " · ") || [], q ? "찾는 글 '" + q + "'" : []).join(" · "), sign,
      sheet: t.mode === CROSS ? t.tbl.sheet() : "", sheets: books, table: t.mode === CROSS || books ? null : { cols: K.map((c) => ({ label: c.label, right: cellAlign(c) === "오른쪽", fix: cellAlign(c) === "오른쪽" || c.kind === "전화" || c.input === "날짜", tel: c.kind === "전화", on: S.order.includes(c.key) })), rows: rows.map((r) => K.map((c) => say(c, r))), sum: L.sum && K.map((c) => sumOf(t, c, rows)) } });
  }
  async function printInfo(I, sign, name) {
    const say = (c) => { const e = I.est ? I.est(c.key) : "", v = I.value(c.key); return e ? e + EST : c.input === "체크" ? (v === true ? "✓" : "") : inputOf(c).say ? inputOf(c).say(c, v) : String(v == null ? "" : v); };
    const card = await Promise.all(I.groups.flatMap((g) => (g.rows.length ? [{ title: g.title, rows: g.rows.map((c) => [c.label, say(c)]) }] : []).concat(g.subs.map(async (D) => {   /* 딸린 목록(학적 · 보호자 …)은 읽어 온 뒤에 */
      const x = D.live(I.row); await x.m.load(); const rows = x.m.rows().map((k) => x.m.line(k)).map((y) => [y.t, [y.s, y.c].filter(Boolean).join(" · ")]); x.off(); return { title: D.title || g.title, rows }; }))));
    if (!dead) printOut({ title: name, sub: val(o.sub), sign, card: card.filter((g) => g.rows.length) });
  }
  const infoIn = (up, make, narrow) => (hostEl, io, cb) => inputOf(io).open(hostEl, Object.assign({}, io, narrow && narrow(io.key), up && { up: (file) => up(io.key, file) }, io.make && { make: make ? Object.assign({}, io.make, { run: (name) => make(io.key, name) }) : null }), cb);   /* up = 그 줄의 그림 칸에 올리는 길 */
  function ensure(i) {
    const t = T[i], tab = o.tabs[i]; if (t.st) return;
    if (tab.wait) { t.st = "ok"; t.box.innerHTML = stateBox({ icon: tab.icon, title: SOON + "입니다" }); t.box.classList.add("soon"); return; }
    if (tab.list) return load(i);
    t.st = "ok"; t.box.innerHTML = '<div class="pv-info"></div>';
    t.info = infoModes(t.box.firstChild, { nar: !!o.nar, peer: hk.peer && ((c) => hk.peer(tab.info.row, c)), groups: tab.info.groups, sub: (el, D, first) => tab.info.sub(el, D, first, (to) => linkTo(i, tab.info.row, to), paneOf(i)), value: tab.info.value, est: tab.info.est, shows: tab.info.shows, mark: tab.info.mark, links: tab.info.links, go: (to) => linkTo(i, tab.info.row, to), bad: tab.info.bad, fix: tab.info.fix, acts: tab.info.acts, act: tab.info.act, actNow: tab.info.actNow, notice: hk.notice, input: infoIn(tab.info.up, tab.info.make, tab.info.narrow), save: tab.info.save });
    if (o.mark) t.info.mark(o.mark);   /* 다른 곳(보조창 · 앞 항목)에서 보던 줄을 고른 채로 엶 */
  }
  function setTab(i) { if (i !== P.tab && P.aside && !listOf(P.tab)) asideClose();
    if (!o.tabs[i]) i = 0; if (i !== P.tab) P.chip = [];
    P.tab = i; T.forEach((t, k) => t.box.classList.toggle("off", k !== i));
    if (P.pop) popSet(null); chipOff(); findRun(); ensure(i); snap(T[i]); asideSync();   /* 머리부터(본문 높이가 정해진 뒤에 고른 줄을 보이게 굴림) */
  }

  // ── 보조창: 고른 줄의 모든 칸을 정보 줄로(표의 열 순서) ──
  /* 여러 관을 보는 목록(L.inside) = 보조창에 그 관의 메뉴를 그대로 끼움. t.peek = { row, list [그 안에서 눌러 들어간 자료] } */
  /* 정보 탭(개별 페이지)의 보조창은 이어진 자료를 펼 때만 */
  const peeker = (i) => (listOf(i) || (o.tabs[i] || {}).info || {}).peek;
  /* 이어진 값을 누름: 보조창이 먼저, ⤢ 가 그 개별 페이지로(대표 261224). 펼 수 없는 자리(다른 메뉴의 거른 목록 …)는 바로 감 */
  function linkTo(i, row, to) { if (to.run) return to.run(hk.notice); const L = listOf(i), K = peeker(i); if ((L && L.inside && !to.out) || (K && row != null && K.can(to))) goIn(i, row, to); else (L ? hk.go : o.tabs[i].info.go)(to); }
  const peekOf = (t) => (t.peek && t.peek.row === t.arow && t.peek.list.length ? t.peek.list[t.peek.list.length - 1] : null);
  /* 보조창의 딸린 목록이 쓰는 이음새(정보 줄 사이 · 부품 탭 공통) */
  const subHk = (i, row, first) => ({ row, first, me: hk.sign().name, notice: hk.notice, run: (job) => runJob(i, job, [row]), goText: (listOf(i) || { noun: "" }).noun + " 정보 열기", go: (to) => (to.key ? linkTo(i, T[i].arow, to) : peekOf(T[i]) ? linkTo(i, T[i].arow, { key: peekOf(T[i]).key, row: to, tab: "", branch: peekOf(T[i]).branch }) : T[i].rows.includes(to) ? asideInto(to) : hk.notice("이 목록에 없는 " + listOf(i).noun + "입니다")) });
  /* 「기록」 탭 = 그 줄의 본문 칸 하나. M = 그 줄을 가진 페이지(보조창에 끼운 것이면 그쪽) */
  const sideDoc = (body, M, n, row, key) => { const c = M.cols(n).find((x) => x.key === key) || { label: "기록", ro: NONE_DOC }; return asideDoc(body, { label: c.label, ro: c.ro || M.shutAt(n, row, c), value: () => M.value(n, row, key), save: (v) => M.change(n, [{ row, col: key, v }]) }); };
  const sideHist = (i) => (A && A.side && i === P.tab && A.side.hist()) || {};
  const sideBusy = () => !!(A && A.side && A.side.editing && A.side.editing());
  /* 탭을 떠나도 거기서 추가한 줄은 되돌릴 수 있게 이 목록의 되돌리기로 옮김 */
  let ending = false;   /* 본문을 저장하며 닫는 중 — 그 저장이 보조창을 다시 그리지 않게 */
  function sideEnd() { if (A && A.side) { const v = A.side, i = v.tab, L = v.adds ? v.adds() : []; A.side = null; P.sideDay = v.day(); ending = true; try { v.destroy(); } finally { ending = false; } if (!dead && T[i] && listOf(i)) L.forEach((x) => added(i, x.job.add, x.rows)); } }
  function innerEnd() { sideEnd(); if (A && A.inner) { const v = A.inner, i = A.at; A.inner = null; if (!dead && listOf(i) && (v.hist() || {}).undo) ride(i, v); else v.destroy(); } }
  /* 닫은 보조창(그 안에서 연 자료)에서 고친 것 = 화면에서만 떼고 살려 두었다가 되돌릴 차례가 오면 그 창이 되돌림(캘린더의 view/cal-do.js ride 와 같음). 되돌릴 것 · 다시 할 것이 없어지면 차례에서 빠짐. again = 되돌린 뒤 새로 고친 것이 없어 다시 할 수 있는가 */
  const rideGone = (t, r) => { t.rides.splice(t.rides.indexOf(r), 1); [t.undo, t.redo].forEach((S) => { const n = S.indexOf(r.b); if (n >= 0) S.splice(n, 1); }); r.v.destroy(); };
  function ride(i, v) { const t = T[i], r = { v, again: false, sat: false }; r.b = [{ ride: r }]; v.el.remove(); t.rides = (t.rides || []).concat(r); t.redo.length = 0; if (t.rides.length > 6) rideGone(t, t.rides[0]); rideTidy(i); hk.hist(); }
  function rideTidy(i) { const t = T[i]; (t.rides || []).forEach((r) => { const h = r.v.hist() || {}, put = (S, on) => { const n = S.indexOf(r.b); if (on && n < 0) S.push(r.b); if (!on && n >= 0) S.splice(n, 1); }; if (r.sat && !t.redo.includes(r.b)) r.again = false; put(t.undo, !!h.undo); r.sat = !!h.redo && r.again; put(t.redo, r.sat); }); }
  let sideIn = null;   /* 뒤로 돌아올 때 보조창의 탭 안에서 다시 들어가 있던 자리 */
  let savedAt = 0; const innerSaved = (i) => { clearTimeout(savedAt); savedAt = setTimeout(() => { if (dead) return; if (listOf(i)) pull(i); else hk.changed(); }, 300); };
  function goIn(i, row, to) {
    const t = T[i], L = listOf(i), B = (L && L.inside ? L.inside : peeker(i)).base(row), was = P.aside, own = B && B.key === to.key && B.row === to.row && B.branch === to.branch, list = t.peek && t.peek.row === row ? t.peek.list : [];
    if (own && !L) return asideClose(); const from = P.side;
    t.arow = row; t.peek = { row, list: own ? [] : list.concat(Object.assign({}, to, { from })) }; P.side = ""; P.aside = true; asideSync(); head(); asideMove(asideEl, was ? "deep" : "in");
  }
  function innerOpen(i, row, k, body) {
    const t = T[i], el = document.createElement("div"), to = peekOf(t); el.className = "as-in"; body.appendChild(el);
    const L = listOf(i), v = (L && L.inside ? L.inside : peeker(i))(el, row, to, { hist: () => { if (T[i].rides) rideTidy(i); hk.hist(); }, back: (k) => backAt(k), go: (g) => linkTo(i, row, g), saved: () => innerSaved(i), ready: (ok) => { if (dead || !A || A.k !== k) return; if (!ok && to && !(L && L.inside)) { hk.notice("여기서 열 수 없는 자료입니다"); return asideBack(); } if (!ok) { A.off = k; A.k = null; } asideSync(); } });
    if (!v) { el.remove(); if (to) { t.peek.list.pop(); A.k = null; hk.go(to); } } else { v.el = el; A.at = i; } return v;
  }
  function asideSync(mark) {
    if (ending) return;
    const i = P.tab, t = T[i], L = listOf(i) || (peekOf(t) ? { hint: {} } : null); if (FORM) { if (P.aside && FORM.i === i && t.arow == null) return; formEnd(); }
    if (!P.aside || !L) { if (A) { if (A.info) A.info.destroy(); innerEnd(); asideEl.innerHTML = ""; A = null; } return; }
    if (!A) { asideEl.innerHTML = asideFrame(); A = { k: null, info: null }; }
    const row = t.st === "ok" && (listOf(i) ? t.rows.includes(t.arow) : t.arow != null) ? t.arow : null, PK = row == null ? null : peekOf(t), k = i + "|" + (row == null ? "" : row) + (PK ? "|" + [PK.key, PK.row, PK.branch, t.peek.list.length].join("|") : "");
    const born = A.k === k && A.born && A.info && !A.info.editing(), kept = born ? A.info.cur() : null, held = born && asideEl.contains(document.activeElement);   /* 막 저장된 새 줄: 추가할 때만 고르는 칸을 그때부터 잠금(보던 칸 그대로) */
    const fresh = A.k !== k || born;
    if (fresh) {
      A.born = false; A.k = k; if (A.off !== k) A.off = null; /* 한 번 못 연 자료도 다른 줄에 다녀오면 다시 엶 */ if (A.info) A.info.destroy(); A.info = null; innerEnd();
      const body = asideEl.querySelector(".as-body"); body.innerHTML = "";
      if (row != null && (L.inside || PK) && A.off !== k && !(t.U && t.U.isNew(row))) { A.inner = innerOpen(i, row, k, body); if (!A.inner && PK) return; }
      if (row != null && !A.inner) A.info = infoModes(body, { always: t.U.isNew(row), nar: true, peer: hk.peer && ((c) => hk.peer(row, c)), groups: groupsOf(t.U.isNew(row) ? t.cols : t.cols.map((c) => { const no = shutAt(i, row, c); return no ? Object.assign({}, c, { ro: no, edit: null }) : c; }), L.groups, L.hide, "정보").map((g) => (t.U.isNew(row) ? Object.assign(g, { subs: [] }) : g)).filter((g) => g.rows.length || g.subs.length),
        sub: (el, D, first) => subList(el, D, subHk(i, row, first)), value: (c) => seen(i, row, t.colOf[c]), est: L.est && ((c) => L.est(row, c)), shows: (c) => fits(i, row, c.when), mark: L.markOf && ((c) => L.markOf(row, c)), notes: L.notes && ((c) => L.notes(row, c)), links: (c) => L.links(row, c), go: (to) => linkTo(i, row, to), bad: (c) => t.U.bad(row, c), fix: (c, blank) => unbad(i, row, c, blank), acts: t.U.isNew(row) ? null : L.acts, act: (c, el) => pressAct(i, L.acts[c], row, el), actNow: (c) => L.acts[c].list.find((j) => j.fits(row)), notice: hk.notice, input: infoIn(L.photo && ((k, file) => L.photo.up(row, k, file)), L.newOf && ((k, name) => newOne(i, row, k, name)), L.narrow && ((k) => L.narrow(row, k, reads(i, row)))), save: (c, v) => change(i, [{ row, col: c, v }]) });
    }
    /* 정보 옆의 탭(구성의 panel) — 정보 줄은 가려 둔 채 그 자리에 얹음. 앞 · 뒤 줄로 넘겨도 보던 탭 · 보던 달 그대로 */
    const PN = A.panel = row == null || (PK && !A.inner) || (t.U && t.U.isNew(row)) ? [] : (A.inner ? A.inner.panel : L.panel) || [], ON = PN.findIndex((x) => x.key === P.side), body = asideEl.querySelector(".as-body");
    if (A.side && (ON < 0 || A.side.key !== P.side)) sideEnd(); body.classList.toggle("side", ON >= 0);
    if (ON >= 0 && !A.side) A.side = Object.assign(PN[ON].doc ? sideDoc(body, A.inner ? A.inner.menu : self, A.inner ? 0 : i, PN[ON].row || row, PN[ON].doc) : PN[ON].part ? asidePart(body, PN[ON].part, Object.assign(subHk(i, PN[ON].row || row, true), PK && { run: (job) => A.inner.menu.runJob(0, job, [PN[ON].row]) })) : asidePage(body, PN[ON].open(PN[ON].row || row, P.sideDay), { hist: () => hk.hist(), go: (to) => hk.go(to), saved: () => innerSaved(i), shut: asideClose, back: (k) => { if (!listOf(i)) return hk.notice(NONE[k]); if (k === "was") back(i, t.undo, t.redo, k); else back(i, t.redo, t.undo, k); } }), { key: P.side, tab: i });
    if (A.side && A.side.again) A.side.again();
    if (A.side && sideIn) { const p = sideIn; sideIn = null; A.side.seat(p); }
    const TABS = { tab: ["정보"].concat(PN.map((x) => x.label)), cur: ON + 1, gear: A.side && A.side.barable && A.side.barable() ? { on: A.side.bar(), find: A.side.finding() } : null };
    if (row == null && L.todo && t.st === "ok") { const says = (r, k) => (t.colOf[k] ? L.text(r, k) : ""), n = cutting() && C[P.cut], D = L.todo.map((g) => ({ name: g.name, rows: t.rows.filter((r) => !t.U.isNew(r) && (!n || inCut(n, L, r)) && fits(i, r, g.when)).map((r) => ({ id: r, t: L.title(r), s: (g.show || []).map((k) => says(r, k)).filter(Boolean).join(" · ") })) })); put(asideEl.querySelector(".as-body"), todoHtml(D)); }
    const IN = A.inner && A.inner.head(), ic = IN || (row != null && !PK && L.icon && L.icon(row)) || o;
    if (A.inner) return void put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: IN ? IN.title : PK ? "" : L.title(row), state: IN ? stateHtml(IN.state) : "", sub: IN ? IN.sub : [], face: ic.face, pic: ic.pic, icon: ic.icon, tone: ic.tone, back: !!PK || !!o.under, ...TABS, expand: A.inner.paged, fix: A.inner.fix, more: !!IN }));
    put(asideEl.querySelector('[data-pslot="ahead"]'), asideHead({ title: row != null ? L.title(row) : L.todo ? "할 일 도우미" : "", note: row != null && L.titleNote ? L.titleNote(row) : "", state: row == null || t.U.isNew(row) ? "" : stateHtml(L.state && L.state(row)), sub: row == null ? [] : L.subs ? L.subs(row) : [{ label: L.sub(row) }].filter((x) => x.label), face: ic.face, pic: ic.pic, edit: row != null && ic.edit, icon: ic.icon, tone: ic.tone, back: deep(t) || !!o.under, ...TABS, tab: row == null ? "" : TABS.tab, expand: !!L.expand && row != null && !t.U.isNew(row) && L.expand(row), fix: row != null && !t.U.isNew(row) && L.fix, more: row != null }));
    if (born && kept) { A.info.mark(kept); if (held) { const h = asideEl.querySelector('.as-body [tabindex="0"], .as-body input:not([disabled])'); if (h && !asideEl.contains(document.activeElement)) h.focus({ preventScroll: true }); } } else if (A.info && t.acol && (fresh || mark)) A.info.mark(t.acol);   /* 줄이 바뀌었거나 표에서 칸을 누른 때만 — 값만 다시 그릴 때는 고른 줄을 건드리지 않음 */
  }
  /* 한 단계 들어감(보조창 안에서 다른 줄을 엶): deep = { row 들어온 줄, up 돌아갈 자리 }. 표에서 다른 줄을 열면 저절로 끝남 */
  const deep = (t) => !!t.deep && t.deep.row === t.arow;
  function asideInto(to) { const t = T[P.tab]; t.deep = { row: to, up: { row: t.arow, col: t.acol, deep: deep(t) ? t.deep : null } }; t.arow = to; t.acol = null; asideSync(); asideEl.querySelector(".as-body").scrollTop = 0; asideMove(asideEl, "deep"); }
  asideEl.addEventListener("click", (e) => { const b = A && !A.info && !A.inner && !FORM && T[P.tab].arow == null && e.target.closest(".sl-r"); if (b) asideInto(b.dataset.k); });   /* 할 일 도우미의 줄 = 그 줄로 한 단계(돌아가기로 목록) */
  function asideBack() { const t = T[P.tab]; if (A && A.side && A.side.back()) return; if (o.under && !peekOf(t) && !deep(t)) return asideClose(); if (peekOf(t)) { P.side = t.peek.list.pop().from || ""; if (!listOf(P.tab) && !peekOf(t)) return asideClose(); asideSync(); return asideMove(asideEl, "back"); } const u = t.deep.up; t.deep = u.deep; t.arow = u.row; t.acol = u.col; asideSync(true); asideMove(asideEl, "back"); }
  function asideClose() { if (!P.aside) return; asideMove(asideEl, "out"); P.aside = false; sideEnd(); P.side = P.sideDay = ""; sideIn = null; const t = T[P.tab], row = t.arow; if (deep(t)) { let u = t.deep.up; while (u.deep) u = u.deep.up; t.arow = u.row; t.acol = u.col; } t.deep = null; t.peek = null; if (t.tbl) t.tbl.send({ type: "asideClosed" }); asideSync(); blankOut(P.tab, row); head(); focus(); }
  /* 아무것도 안 적고 닫은 새 줄은 남기지 않음 — 추가한 적도 없던 것으로(되돌리기에도 없음, 대표 261224). 적은 것이 있으면 저장 안 된 채 둠 */
  function blankOut(i, row) {
    const t = T[i], U = t.U; if (!t.tbl || !U.isNew(row) || U.state(row) || U.left([row])) return;
    const n = t.undo.findLastIndex((b) => b.length === 1 && b[0].row === row && b[0].col == null); if (n >= 0) t.undo.splice(n, 1); hk.hist(); rowSet(i, [{ row }], false);
  }
  function asideToggle() {
    if (P.aside) return asideClose();
    const t = T[P.tab]; if (!listOf(P.tab)) return;
    const sel = t.tbl ? t.tbl.state().sel : null; if (sel && t.arow == null) { t.arow = sel.row; t.acol = sel.col; }
    P.aside = true; asideSync(); head(); asideMove(asideEl, "in");
  }
  /* 보조창을 표의 위 · 아래 줄로 넘김(처음 · 끝에서 멈춤). 보던 칸의 정보 줄이 고른 채 */
  function asideStep(d) {
    const t = T[P.tab]; if (!P.aside || !t.tbl || t.arow == null) return;
    const S = t.tbl.state(), at = S.rows.indexOf(t.arow), n = at < 0 ? 0 : at + d;   /* 보던 줄이 걸러졌으면 첫 줄로 */ if (n < 0 || n >= S.rows.length) return;
    const col = t.acol || S.order[0];
    t.tbl.send({ type: "press", row: S.rows[n], col, detail: 1, t: 0 }); t.tbl.show(S.rows[n], col);
  }
  const focus = () => { const t = T[P.tab]; if (t.tbl) t.tbl.focus(); };
  const tabTo = (i) => { if (VT) return hk.go({ row: null, tab: VT[i] }, true); if (C) { setCut(i); return hk.tab(i); } if (i === P.tab) return; setTab(i); hk.tab(i); };

  on(host, "click", "data-pg", {
    fold: () => { P.fold = !P.fold; head(); }, close: () => hk.close(), crumb: (el) => hk.crumb(+el.dataset.i), face: (el) => (el.closest(".as") ? listOf(P.tab).faceEdit(T[P.tab].arow, el, hk.notice) : o.faceEdit(el)), owner: (el) => (A && A.inner ? goIn(P.tab, T[P.tab].arow, Object.assign({ branch: A.inner.to.branch }, A.inner.head().sub[+el.dataset.i].go)) : linkTo(P.tab, T[P.tab].arow, listOf(P.tab).subs(T[P.tab].arow)[+el.dataset.i].go)),
    tab: (el) => { if (!el.closest(".as") && headEl.classList.contains("one")) return popMenu({ label: "보기 탭", from: el, left: true, items: TABL.tabs.map((x, n) => ({ k: String(n), icon: x.icon || "table", label: x.label, sub: x.num == null ? "" : x.num.toLocaleString("ko-KR"), on: n === TABL.cur })), pick: (n) => tabTo(+n) }); if (!el.closest(".as")) return tabTo(+el.dataset.i); P.side = +el.dataset.i ? A.panel[+el.dataset.i - 1].key : ""; asideSync(); },
    toolfold: () => { FOLD = !FOLD; try { if (FOLD) localStorage.setItem(FOLD_KEY, "1"); else localStorage.removeItem(FOLD_KEY); } catch (e) { /* 기억만 못 함 */ } if (FOLD && P.tools) { P.tools = false; if (P.pop) return popSet(null); } head(); },
    tool: (el) => { const k = el.dataset.k; if (k === "search") { if (T[P.tab].tbl) { if (P.find && !P.q) findSet(false); else findSet(true); } } else if (k === "settings") { P.tools = !P.tools; if (P.pop) popSet(null); else head(); } else if (k === "aside") asideToggle(); else if (k === "print") printNow(); else if (k === "add") { if (T[P.tab].kbPool) T[P.tab].kbPool(); else addRow(P.tab); } },
    view: (el) => { const k = el.dataset.k; if (k === "save") viewSave(); else if (k === "reset") viewReset(); else if (T[P.tab].tbl && (k === "filter" || k === "sort" || k === "group" || k === "hide" || k === "layout")) popSet(P.pop === k ? null : k); },
    twin: () => hk.go(Object.assign({ key: WK.twin.key, row: null, tab: "" }, keep())),
    span: (el) => { const t = T[P.tab]; if (spanOf()) spanGo(+el.dataset.d); else if (t.tbl && t.tbl.span) t.tbl.span(+el.dataset.d); }, calseg: (el) => segGo(el.dataset.k), calface: (el) => { const i = P.tab, t = T[i]; if (!t.tbl || t.face === el.dataset.k) return; t.face = el.dataset.k; head(); reorder(i); }, help: (el) => helpPop(el, o.help), spanpick: (el) => { if (!spanOf()) return; const again = FC && FC.i === -1; chipOff(); if (!again) FC = spanPick(flEl, spanOf().unit, spanOf().day ? spanOf().day() : spanOf().now().from, (box) => over(box, el), (day) => { chipOff(); if (day) spanGo(day); }); }, cut: () => cutSet(!P.cutOn), fchip: (el) => chipOpen(+el.dataset.i, el), unsieve,
    chipx: (el) => { const k = el.dataset.k; if (k === "filter") ruleSet(T[P.tab], (R) => R.filter((_, n) => n !== +el.dataset.i)); else tsend(k === "sort" ? { type: "sort", list: [] } : k === "group" ? { type: "group", col: el.dataset.c } : { type: "colHideAll", hide: false }); },
    expand: (el) => { const S = el && el.closest(".as") ? el.closest(".as").querySelectorAll(".sl-step") : [], st = S[S.length - 1]; if (st && st.stepGo) return st.stepGo();   /* 단계 안 = 그 줄의 개별 페이지로 */ const t = T[P.tab]; if (A && A.side && !A.inner) return hk.go({ row: t.arow, tab: P.side }); if (peekOf(t)) return hk.go(Object.assign({}, peekOf(t), { tab: P.side })); if (t.arow != null) hk.expand(t.arow, t.acol, P.tab); }, asidex: () => (o.under ? o.under.shut() : asideClose()), asideback: asideBack,
    asidebar: () => { if (A && A.side && A.side.bar) { A.side.bar(!A.side.bar()); asideSync(); } }, asidefind: () => { if (A && A.side && A.side.finding) { A.side.finding(!A.side.finding()); asideSync(); } },
    asidemore: (el) => { const t = T[P.tab]; if (A && A.inner) return A.inner.more(el); rowMenu(P.tab, t.arow, { from: el, col: t.acol }); },
    again: () => load(P.tab),
  });
  on(host, "click", "data-vp", {
    sortcol: (el) => sortAt(+el.dataset.i), sortadd: () => sortAt(sortNow(T[P.tab]).length),   /* 열 이름 = 그 단계의 열 바꾸기 · 추가 = 다음 단계 — 둘 다 찾기 칸이 있는 열 목록에서 */
    sortdir: (el) => sortSet((L) => { const x = L[+el.dataset.i]; x[1] = x[1] === "asc" ? "desc" : "asc"; }),
    sortdel: (el) => sortSet((L) => { L.splice(+el.dataset.i, 1); }),
    sortpick: (el) => { const at = VP.at; VP.at = null; sortSet((L) => { if (L[at]) L[at][0] = el.dataset.k; else L.push([el.dataset.k, "asc"]); }); popDraw(); },
    sortclear: () => sortSet((L) => { L.length = 0; }),
    group: (el) => { const t = T[P.tab], k = el.dataset.k; if (t.mode !== CROSS) return tsend({ type: "group", col: k || null }); shape({ by: k === lookOf(t.tbl.state()).by ? "" : k }); popDraw(); },
    icon: (el) => { VP.mark = VP.mark === el.dataset.k ? null : el.dataset.k; popDraw(); }, iconset: (el) => { const { g, k } = el.dataset; shape({ icons: Object.assign({}, lookOf(T[P.tab].tbl.state()).icons, { [g]: k || null }) }); VP.mark = null; popDraw(); },
    nest: (el) => { shape({ nest: el.dataset.k }); popDraw(); },   /* 2단 묶음: 같이 · 따로(보드) */
    empty: () => { shape({ empty: !lookOf(T[P.tab].tbl.state()).empty }); popDraw(); },   /* 빈 묶음 보이기 · 숨기기(보드) */
    sumeye: (el) => { const k = el.dataset.k, L = lookOf(T[P.tab].tbl.state()).off; shape({ off: L.includes(k) ? L.filter((x) => x !== k) : L.concat(k) }); popDraw(); },   /* 고른 순서대로 1 · 2단계 · 고른 것을 다시 누르면 풂 · 그룹화 없음 = 모두 풂 */
    eye: (el) => { const k = el.dataset.k; tsend({ type: "colHide", col: k, hide: !T[P.tab].tbl.state().cols[k].hidden }); },
    slot: (el) => sortAt(el.dataset.k), slotpick: (el) => { const t = T[P.tab], S = t.tbl.state(), at = VP.at; VP.at = null; tsend({ type: "slots", value: Object.assign({}, S.slots, t.mode === CROSS ? (({ y, x, v }) => ({ y, x, v }))(putAxis(axesNow(P.tab, S.slots), at, el.dataset.k)) : seats(P.tab) ? { [at]: el.dataset.k } : slotPut(t.mode === BOARD ? kbSlots(P.tab, S.slots, S.group.length ? S.group : boardAxes(P.tab)) : t.tbl.slots(true), at, el.dataset.k)) }); popDraw(); },
    layout: (el) => setMode(el.dataset.k), ratio: (el) => { const r = el.dataset.k, go = () => shape({ ratio: r }); if (T[P.tab].mode === "갤러리") go(); else setMode("갤러리", go); }, way: (el) => { const { g, k } = el.dataset; const t = T[P.tab], x = waysOf(P.tab, t.tbl.state().slots).find((y) => y.k === g); const hit = x && x.list.find(([v]) => String(v) === k); shape({ [g]: x && "base" in x && String(x.base) === k ? null : g === "blank" ? !!k : hit ? hit[0] : k }); popDraw(); },
    showall: () => tsend({ type: "colHideAll", hide: false }), hideall: () => tsend({ type: "colHideAll" }),
  });
  const unwatch = o.tabs.flatMap((x, i) => (x.list && x.list.watch ? [x.list.watch((rows, all) => { if (!T[i].tbl) return; if (all) { T[i].rows = all.slice(); reorder(i); hk.changed(); } else fresh(i, rows); })   /* all = 지금 있을 줄 모두(보드의 넣을 것 목록 — 놓으면 빠짐) */] : []));
  o.tabs.forEach((x, i) => { if (x.list && x.list.renamed) unwatch.push(x.list.renamed((col, from, to) => {
    const t = T[i]; if (!t.tbl) return; const now = t.tbl.state().filter, next = renamed(now, col, from, to); const kept = (s) => { const K = JSON.parse(s); return JSON.stringify(Object.assign(K, { filter: renamed(K.filter, col, from, to) })); };
    if (t.kept) t.kept = kept(t.kept); t.looks.forEach((k) => { if (k.kept) { k.kept = kept(k.kept); k.now = kept(k.now); } }); if (C) C.flatMap((n) => [n].concat(n.and || [])).forEach((n) => { if (n.col === col && n.is) { n.is = n.is.map((v) => (v === from ? to : v)); if (n.label === from) n.label = to; } });
    if (JSON.stringify(next) !== JSON.stringify(now)) { quiet(t, () => t.tbl.send({ type: "filter", value: next })); snap(t); } else head();
  })); });
  window.addEventListener("focus", renew); window.addEventListener(FRESH, renew);
  FI = findBox(); setTab(P.tab);

  const self = {
    pane: o.under ? null : (H, open) => pane(P.tab, H, open),   /* 틀이 여는 창(학원 정보 · 관 추가)을 이 화면의 보조창에(대표 261227) */
    /* 되돌리기 목록(i 번 탭 — 표 탭만): 있는지 · 한 번 되돌리기(k = "was") · 다시 하기("now") */
    hist: (i = P.tab) => { const z = sideHist(i); if (z.undo || z.redo) return { undo: !!z.undo || (!!listOf(i) && T[i].undo.length > 0), redo: !!z.redo || (!!listOf(i) && T[i].redo.length > 0) }; const n = (A && A.inner && i === P.tab && A.inner.hist()) || {}; return listOf(i) ? { undo: T[i].undo.length > 0 || !!n.undo, redo: T[i].redo.length > 0 || !!n.redo } : n.undo || n.redo ? n : null; },
    back: backAt,
    pull: () => { if (listOf(P.tab)) pull(P.tab); },
    bar: (on) => { if (on != null && !!on !== P.bar) { P.bar = P.tools = !!on;   /* 설정 단추 한 번에 필터 칩 · 보기 설정 줄까지 */ if (!P.bar && P.pop) popSet(null); head(); } return P.bar; }, finding: (on) => { if (on != null && !!on !== P.find && T[P.tab].tbl && !T[P.tab].edit) findSet(!!on); return P.find || !!P.q; }, barable: () => !!o.bar && !!o.tabs[P.tab].list,
    adds: () => T[P.tab].undo.map((b) => b[0]).filter((x) => x.job && x.job.add),
    value: (i, row, col) => (T[i].colOf[col] ? seen(i, row, T[i].colOf[col]) : listOf(i).value(row, col)) /* 화면에 없는 칸(조건에만 쓰는 휴가의 단위 …)은 서버가 준 값 */, bad: (i, row, col) => T[i].U.bad(row, col), fix: unbad,
    /* 초점이 표 밖(빈 곳)에 있을 때의 붙여넣기 */
    paste: (e) => { const t = T[P.tab]; if (t.tbl && !t.edit) { t.tbl.focus(); t.tbl.send({ type: "paste" }, e); } },
    /* 고른 줄 — 다른 자료로 떠났다 돌아올 때 그대로(줄이 그 사이 없어졌으면 아무 일 없음) */
    tab: () => P.tab, spot: () => { const t = T[P.tab], PK = P.aside && peekOf(t) ? t.peek.list.slice() : null; return t.arow == null || !(t.tbl || PK) ? null : Object.assign({ row: t.arow, col: t.acol, aside: P.aside }, P.aside && { side: P.side, day: (A && A.side && A.side.day()) || P.sideDay, peek: PK, deep: deep(t) ? t.deep : null, in: A && A.side ? A.side.spot() : null }); },
    /* 보조창 안에서 한 단계 되돌아감. 되돌아갈 단계가 없으면 false → 앱이 앞 주소로(상단 ← = 보조창의 돌아가기, 대표 261225) */
    step: () => { if (!P.aside) return false; if (A && A.side && A.side.back()) return true; if (!peekOf(T[P.tab]) && !deep(T[P.tab])) return false; asideBack(); return true; },
    seat(p) { const i = P.tab, t = T[i], into = () => { if (!p.aside || !(p.peek || p.side || p.deep)) return; t.deep = p.deep || null; t.peek = p.peek ? { row: p.row, list: p.peek.slice() } : null; P.side = p.side || ""; P.sideDay = p.day || ""; sideIn = p.in || null; asideSync(); head(); };   /* 보조창에서 들어가 있던 곳 · 보던 탭까지 */
      if (!t.tbl) { if (p.peek && peeker(i)) { const was = P.aside; t.arow = p.row; P.aside = true; into(); if (!was) asideMove(asideEl, "in"); } return; } if (!t.rows.includes(p.row)) return; const col = t.colOf[p.col] ? p.col : leadOf(t); if (p.aside && C && !inCut(C[P.cut], listOf(i), p.row)) { const n = C.findIndex((x) => inCut(x, listOf(i), p.row)); if (n >= 0) { setCut(n); hk.tab(n); } }   /* 다른 탭에 있는 줄이면 그 탭으로 */ t.tbl.send({ type: "pick", row: p.row, col }); if (p.aside && !(P.aside && t.arow === p.row)) fx(i, { t: "aside", row: p.row, col }); into(); t.tbl.show(p.row, col); },
    left: () => T.reduce((n, t) => n + (t.U ? t.U.left(t.rows) : 0), 0) + (A && A.inner ? A.inner.left() : 0) + (A && A.side ? A.side.left() : 0), floor: flEl, rowMenu,
    /* 다른 화면에서 들고 온 조건으로 거름({ label, when }) — 같은 조건의 탭이 있으면 그 탭, 없으면 탭은 풀고 칩으로 보임 */
    only(x) { const same = (a, b) => a.col === b.col && ["is", "not", "has", "and", "from", "to"].every((k) => JSON.stringify(a[k]) === JSON.stringify(b[k])), n = (o.cuts || []).findIndex((c) => c.col && same(c, x.when)); if (n >= 0) return setCut(n);
      P.extra = x; P.chip = [x.label]; P.cutOn = false; if (T[P.tab].tbl) wordSet(P.chip); else head(); },
    keep, setFive: (five) => { if (WK) fiveSet(five); },
    setTab, setView(v) { if (!VT || !VT.includes(v)) return; const t = T[0]; if (t.tbl) setMode(v); else t.want = v; }, setSpan: spanGo, setCut, cut: () => P.cut, tabName: () => o.tabs[P.tab].label, focus, asideToggle, asideClose, asideBack, asideStep, asideEsc: () => { if (A && A.side && A.side.back()) return; asideClose(); },
    /* 저장 안 한 보기 설정이 있으면 [저장]을 누른 것과 같음(Ctrl+S) */
    saveView: () => { if (T[P.tab].tbl && o.prefs && !o.under && isDirty(P.tab)) viewSave(); },
    /* 초점이 줄 밖(빈 곳)에 있어도 고른 줄을 풂 — 목록 · 카드 · 갤러리 · 피드 */
    unpick: () => { const t = T[P.tab]; if (!KINDS[t.mode] || !t.tbl || !t.tbl.state().sel) return false; t.tbl.send({ type: "away" }); return true; }, asideOpen: () => P.aside && !!A,
    find: () => { const t = T[P.tab]; if (!t.tbl || t.edit) return false; findSet(true); return true; }, has: (i, row) => T[i].rows.includes(row) && !T[i].U.isNew(row),
    rows: (i) => (T[i].tbl ? T[i].tbl.state().rows : T[i].rows).filter((row) => !T[i].U.isNew(row)), cols: (i) => T[i].cols, table: (i) => T[i].tbl,
    ready: (i) => new Promise((ok) => { const t = T[i]; ensure(i); if (t.st && t.st !== "loading") ok(t.st); else t.wait.push(() => ok(t.st)); }),
    change, shutAt, runJob, pressAct, newOne, infoCur: () => { const t = T[P.tab]; return t.info ? t.info.cur() : A && A.info ? A.info.cur() : T[P.tab].acol; },
    editing,
    /* 다른 직원에게 알릴 내 칸 { row, col, edit } — 정보 줄에 있으면 그 줄, 아니면 표에서 고른 칸(저장 안 된 새 줄 · 딸린 목록은 없음) */
    here() {
      const t = T[P.tab], I = t.info || (A && A.info), at = document.activeElement, on = I && (t.info || I.editing() || asideEl.contains(at)) && !(at && at.closest(".if-sub")) ? I.cur() : null, S = t.tbl && t.tbl.state().sel, row = t.info ? o.tabs[P.tab].info.row : on != null ? t.arow : S && S.row, col = on != null ? on : !t.info && S ? S.col : null;
      return row == null || col == null || (t.U && t.U.isNew(row)) ? null : { row, col, edit: on != null ? I.editing() : !!t.edit };
    },
    peers() { T.forEach((t) => { if (t.tbl) t.tbl.redraw(); if (t.info) t.info.peers(); }); if (A && A.info) A.info.peers(); },
    refresh() { T.forEach((t) => { if (t.tbl) t.tbl.redraw(); if (t.info) t.info.refresh(); if (t.bar) t.bar.again(); }); if (A && A.info) A.info.refresh(); head(); if (A) asideSync(); },
    destroy() { T.forEach((t, i) => heldDrop(i, true)); unjoin(); dead = true; if (FORM) formEnd(); window.removeEventListener("focus", renew); window.removeEventListener(FRESH, renew); window.removeEventListener("click", findAway, true); T.forEach((t) => { (t.rides || []).forEach((r) => r.v.destroy()); if (t.U) t.U.stop(); if (t.bar) t.bar.close(); }); unwatch.forEach((f) => f()); headSize.disconnect(); if (P.pop) { window.removeEventListener("keydown", popKey, true); window.removeEventListener("pointerdown", popAway, true); } T.forEach((t) => { if (t.tbl) t.tbl.destroy(); if (t.info) t.info.destroy(); }); if (A && A.info) A.info.destroy(); innerEnd(); clearTimeout(savedAt); host.remove(); },
  };
  return self;
}
