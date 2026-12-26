// 보기 설정 줄의 판 — 정렬 · 그룹화 · 숨기기(필터 판은 값을 적는 칸이 있어 view/filter-pop.js — 판 모양 .vp 와 vpPick 은 여기 것). 설정 줄의 그 단추를 누르면 단추 아래(오른쪽 끝 맞춤)에 뜬다. 값을 받아 글만 돌려준다(어느 표인지 모른다).
//   sortPop({ rows [{ label 열 이름, dir asc | desc }], cols [{ key, label }] 고를 수 있는 열, max 단계 수 }) → 글
//   groupPop({ cur [묶은 열 — 단계 차례], max 단계 수, cols [{ key, label }] 묶을 수 있는 열 }) → 글
//   hidePop({ rows [{ key, label, on 보임, fixed 늘 보임 }] }) → 글
//   optPop({ parts [{ k, title, note, list [[값, 이름]] }], now { k: 값 }, moved 저장한 꼴에서 바뀜 }) → 값마다 하나씩 고르는 판(캘린더의 레이아웃) · 눌림 data-vp="opt"(data-g 칸 · data-k 값)
//   vpPick(목록 이름, 안내 글, [{ key, label, note 흐린 글 }], 눌림 이름) → 빈 판의 열 고르기 목록 글
//   자리 값(부르는 쪽이 넣음): --pop-x 오른쪽에서 뗄 거리 · --pop-y 판 위쪽 자리(창 기준 — 창 아래로 넘치지 않게 높이를 자름)
//   눌림 이름(data-vp): sortcol(data-i 그 단계의 열을 다음 열로) · sortdir(data-i) · sortdel(data-i) · sortpick(data-k 열) · sortadd · sortclear · group(data-k 열 · 빈 값 = 그룹화 없음) · eye(data-k 열) · showall · hideall
// 원본: tools/parts/tpl/tool-sort.html(폭 320 · 단계 줄 32 · 차례 단추 72 · 빈 정렬 = 바로 칸 고르기 · + 정렬 추가 · 초기화) · tool-group.html(폭 280 · 줄 36 · 동그라미 16 · 줄 끝 'n단계') · tool-eye.html(폭 300 · 줄 32 · 눈 단추 28 · 모두 보이기 · 모두 숨기기) · 값 = tools/menus/parts/core/06-js.txt(sRows · sPick · gOpts · eRows)
//   원본과 다르게 한 곳: 숨기기 판의 끄는 손잡이(순서 바꾸기)와 판 안 속성 찾기 칸은 아직 없음 — 열 순서는 표의 열 머리를 끌어 바꾼다
import { css, esc } from "../core/dom.js?v=fabfdf4e";
import { icon } from "../icons/icon.js?v=fabfdf4e";
import { seg, segCss } from "./seg.js?v=fabfdf4e";
export const viewPopCss = segCss + css`
.vp{position:absolute;z-index:var(--층-팝오버);right:var(--pop-x);top:100%;max-height:calc(100vh / var(--hz,1) - var(--pop-y) - var(--간격-12));overflow-y:auto;margin-top:var(--간격-1);overscroll-behavior:contain;box-sizing:border-box;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-메뉴);padding:var(--간격-묶음);display:flex;flex-direction:column;gap:var(--간격-칸여백);color:var(--회색-9)}
[data-vw="phone"] .vp{right:var(--간격-기본);max-width:calc(100% - 2 * var(--간격-기본))}   /* 화면 안에 다 보이게 */
.vp.sort{width:var(--크기-320)}
.vp.group{width:var(--크기-280);gap:var(--간격-기본)}
.vp.hide{width:var(--크기-300);gap:var(--간격-기본)}
.vp.layout{width:var(--크기-428);gap:var(--간격-칸여백)}
.vp-b{display:contents}
.vp-slot{display:flex;align-items:center;gap:var(--간격-기본);min-height:var(--크기-36);font-size:var(--글자-14)}
.vp-slot>span:first-child{flex:none;width:var(--크기-112);color:var(--회색-6)}
.vp-slot>.vp-sb{flex:1}
.vp-ly{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:var(--간격-6)}
.vp-lb:disabled{border:var(--선-구분);background:var(--바탕-종이);color:var(--회색-5);cursor:default}
.vp-hr{border-top:var(--선-구분)}
.vp-sub{display:flex;flex-wrap:wrap;gap:var(--간격-기본)}
.vp-ss{height:var(--크기-32);display:flex;align-items:center;gap:var(--간격-기본);padding:0 var(--간격-칸여백);border:var(--선-구분);border-radius:var(--모서리-4);background:var(--회색-1);font-family:inherit;font-size:var(--글자-14);color:var(--회색-8);cursor:pointer}
.vp-ss[aria-pressed="true"]{border-color:transparent;background:var(--강조-연한바탕);font-weight:var(--굵기-600);color:var(--강조)}
.vp-note{font-size:var(--글자-14);color:var(--회색-6)}
.vp-note.low{font-size:var(--글자-12)}
.vp-mv{display:flex;align-items:center;gap:var(--간격-기본);padding-top:var(--간격-칸여백);border-top:var(--선-구분);font-size:var(--글자-12);color:var(--주황-7)}
.vp-mv::before{content:"";width:var(--크기-6);height:var(--크기-6);border-radius:var(--모서리-원);background:var(--주황-5)}
.vp-lb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--간격-붙임);min-height:var(--크기-64);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font-family:inherit;font-size:var(--글자-14);font-weight:var(--굵기-500);color:var(--회색-7);cursor:pointer}
.vp-lb:hover{background:var(--바탕-종이)}
.vp-lb[aria-pressed="true"]{border-color:var(--강조);box-shadow:inset 0 0 0 var(--선-1) var(--강조);font-weight:var(--굵기-700);background:var(--강조-연한바탕);color:var(--강조)}
.vp-h{font-size:var(--글자-14);font-weight:var(--굵기-600)}
.vp-h i{margin-left:var(--간격-기본);font-style:normal;font-weight:var(--굵기-500);font-size:var(--글자-12);color:var(--회색-6)}
.vp-sr{display:flex;align-items:center;gap:var(--간격-기본)}
.vp-n{width:var(--크기-16);font-size:var(--글자-11);color:var(--회색-6);text-align:center}
.vp-sb{height:var(--크기-32);flex:none;min-width:0;box-sizing:border-box;padding:0 var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);display:flex;align-items:center;justify-content:space-between;gap:var(--간격-기본);font-family:inherit;font-size:var(--글자-14);color:var(--회색-9);cursor:pointer}
.vp-sb>svg{flex:none;color:var(--회색-6)}
.vp-sb.dir{width:var(--크기-72);padding:0;justify-content:center;white-space:nowrap}
.vp-el{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vp-del{width:var(--크기-28);height:var(--크기-28);flex:none;padding:0;border:0;background:transparent;color:var(--회색-4);display:flex;align-items:center;justify-content:center;font-family:inherit;font-size:var(--글자-16);cursor:pointer}
.vp-pick{display:flex;flex-direction:column;margin:calc(var(--간격-붙임) * -1) calc(var(--간격-기본) * -1) 0}
.vp-say{font-size:var(--글자-12);line-height:var(--글자꼴-세부설명-줄높이);color:var(--회색-6);padding:var(--간격-붙임) var(--간격-기본) var(--간격-기본)}
.vp-pb{width:100%;height:var(--크기-32);flex:none;box-sizing:border-box;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;display:flex;align-items:center;font-family:inherit;font-size:var(--글자-14);color:var(--회색-9);text-align:left;cursor:pointer}
.vp-foot{display:flex;align-items:center;border-top:var(--선-구분);padding-top:var(--간격-기본)}
.vp-fb{height:var(--크기-30);padding:0 var(--간격-기본);border:0;background:transparent;font-family:inherit;font-size:var(--글자-13);font-weight:var(--굵기-500);color:var(--회색-6);cursor:pointer}
.vp-fb.add{color:var(--강조);margin-right:auto}
.vp-fb.clr{margin-left:auto}
.vp-gb{width:100%;height:var(--크기-36);flex:none;display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자-14);color:var(--회색-9);text-align:left;cursor:pointer}
.vp-gb[aria-checked="true"]{background:var(--피드-고름)}
.vp-rd{width:var(--크기-16);height:var(--크기-16);flex:none;box-sizing:border-box;border-radius:var(--모서리-원);border:var(--선-굵게) solid var(--회색-3);background:var(--회색-1)}
.vp-gb[aria-checked="true"]>.vp-rd{border-color:var(--강조);background:var(--강조)}
.vp-lv{margin-left:auto;font-size:var(--글자-12);color:var(--강조)}
.vp-lv.note{color:var(--회색-6)}
.vp-eh{display:flex;align-items:center;gap:var(--간격-붙임);margin-bottom:var(--간격-붙임)}
.vp-et{flex:1;font-size:var(--글자-12);color:var(--회색-6)}
.vp-eb{height:var(--크기-28);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자-12);color:var(--회색-6);cursor:pointer}
.vp-er{display:flex;align-items:center;gap:var(--간격-칸여백);height:var(--크기-32);flex:none}
.vp-er.off{color:var(--회색-4)}
.vp-em{margin-top:var(--간격-붙임);padding-top:var(--간격-붙임);border-top:var(--선-구분)}
.vp-en{flex:1;min-width:0;font-size:var(--글자-14)}
.vp-fix{flex:none;font-size:var(--글자-12);color:var(--회색-6)}
.vp-ic{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--간격-붙임)}
.vp-ic>.vp-eye{width:auto}
.vp-ic>[aria-pressed="true"]{background:var(--강조-연한바탕);color:var(--강조)}
.vp-eye{width:var(--크기-28);height:var(--크기-28);flex:none;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer}
`;
export const vpPick = (label, say, cols, act) => '<div class="vp-pick" role="listbox" aria-label="' + label + '"><div class="vp-say" data-nf>' + say + "</div>" + cols.map((c) => '<button type="button" class="vp-pb" data-n="' + esc(c.label) + '" data-vp="' + act + '" data-k="' + esc(c.key) + '"><span class="vp-el">' + esc(c.label) + "</span>" + (c.note ? '<span class="vp-lv note">' + esc(c.note) + "</span>" : "") + "</button>").join("") + "</div>";
const DIR = { asc: "오름차순", desc: "내림차순" };
export const sortPop = (o) => '<div class="vp-h">정렬 기준 (고른 순서대로 1~' + o.max + "단계)</div>" +
  (o.pick ? [] : o.rows).map((r, i) => '<div class="vp-sr"><span class="vp-n">' + (i + 1) + '</span><button type="button" class="vp-sb" data-vp="sortcol" data-i="' + i + '"><span class="vp-el">' + esc(r.label) + "</span>" + icon("down", 14, 2) + '</button><button type="button" class="vp-sb dir" data-vp="sortdir" data-i="' + i + '">' + DIR[r.dir] + '</button><button type="button" class="vp-del" data-vp="sortdel" data-i="' + i + '" aria-label="삭제">×</button></div>').join("") +
  (!o.pick ? '<div class="vp-foot">' + (o.rows.length < o.max ? '<button type="button" class="vp-fb add" data-vp="sortadd">+ 정렬 추가</button>' : "") + '<button type="button" class="vp-fb clr" data-vp="sortclear">초기화</button></div>'
    : vpPick("정렬할 칸 고르기", o.rows.length ? "정렬할 속성을 고르세요." : "기본 순서입니다.", o.cols, "sortpick"));
const radio = (k, label, on, lv, vp) => '<button type="button" class="vp-gb" ' + (k && !vp ? 'data-n="' + esc(label) + '"' : "data-nf") + ' role="radio" aria-checked="' + (on ? "true" : "false") + '" data-vp="' + (vp || "group") + '" data-k="' + esc(k) + '"><span class="vp-rd"></span>' + esc(label) + (lv ? '<span class="vp-lv">' + lv + "단계</span>" : "") + "</button>";
export const groupPop = (o) => !o.max ? '<div class="vp-say">' + esc(o.none) + "</div>" : '<div class="vp-h">그룹화 기준 ' + (o.max > 1 ? "(고른 순서대로 1~" + o.max + "단계)" : "(하나만)") + '</div>' + radio("", "그룹화 없음", !o.cur.length) + (o.cols.length ? "" : '<div class="vp-say">줄 하나에 값이 하나인 속성이 없습니다</div>') + o.cols.map((c) => radio(c.key, c.label, o.cur.includes(c.key), o.cur.indexOf(c.key) + 1)).join("") +
  /* 2단 묶음을 세우는 법(보드 · 기준이 둘일 때): 같이 = 표 전체를 가로지르는 줄 띠 · 따로 = 열마다 그 열의 묶음만(대표 261226) */
  (o.nest == null || o.cur.length < 2 ? "" : '<div class="vp-h vp-em" data-nf>2단 묶음</div>' + radio("같이", "같이 (줄 띠)", !o.nest, 0, "nest") + radio("따로", "열마다 따로", !!o.nest, 0, "nest")) +
  /* 빈 묶음(0건)은 처음엔 숨김 — 여기서 켜면 보임(대표 261226). empty 를 받은 보기(보드)에만 */
  (o.empty == null || !o.cur.length ? "" : '<div class="vp-er vp-em' + (o.empty ? "" : " off") + '" data-nf><span class="vp-en">빈 묶음</span><button type="button" class="vp-eye" data-vp="empty" aria-pressed="' + (o.empty ? "true" : "false") + '" title="빈 묶음 ' + (o.empty ? "숨기기" : "보이기") + '">' + icon(o.empty ? "eye" : "eyeoff", 18, 2) + "</button></div>");
export const hidePop = (o) => '<div class="vp-eh" data-nf><span class="vp-et">이 보기에만 적용</span><button type="button" class="vp-eb" data-vp="showall">모두 보이기</button><button type="button" class="vp-eb" data-vp="hideall">모두 숨기기</button></div>' +
  o.rows.map((r) => '<div class="vp-er' + (r.on ? "" : " off") + '" data-n="' + esc(r.label) + '" data-eid="' + esc(r.key) + '"><span class="vp-en">' + esc(r.label) + "</span>" + (r.fixed ? '<span class="vp-fix">항상 표시</span>'
    : '<button type="button" class="vp-eye" data-vp="eye" data-k="' + esc(r.key) + '" aria-pressed="' + (r.on ? "true" : "false") + '" aria-label="' + esc(r.label + (r.on ? " 숨기기" : " 표시")) + '" title="' + esc(r.label + (r.on ? " 숨기기" : " 표시")) + '">' + icon(r.on ? "eye" : "eyeoff", 18, 2) + "</button>") + "</div>").join("");
/* 줄 보기의 자리 고르기: 자리마다 놓인 항목 하나. 자리를 누르면 항목 목록(다른 자리에 있는 항목은 자리 이름을 붙임 — 고르면 옮겨 옴) */
export const slotLine = (label, say, k) => '<div class="vp-slot"><span>' + esc(label) + '</span><button type="button" class="vp-sb" data-vp="slot" data-k="' + k + '"><span class="vp-el">' + esc(say) + "</span>" + icon("down", 14) + "</button></div>";
/* 달력 블록의 색 자리(대표 261224) — 두 캘린더가 같은 이름을 씀 */
export const TINT_SLOTS = [{ k: "band", label: "띠색" }, { k: "fill", label: "바탕색" }];
export const tintRows = (now, name) => '<div data-nf><div class="vp-h">블록 색</div>' + TINT_SLOTS.map((x) => slotLine(x.label, now[x.k] ? name(now[x.k]) : "없음", x.k)).join("") + '<div class="vp-hr"></div></div>';
export function slotPop(o) {
  const where = (k) => { const s = o.slots.find((x) => o.now[x.k] === k); return s ? s.label : ""; }, say = (v) => (v === "*" ? "아이콘" : v ? o.name(v) : "없음"), s = o.at && o.slots.find((x) => x.k === o.at);
  const row = (k, label, note, find) => '<button type="button" class="vp-pb" ' + (find ? 'data-n="' + esc(label) + '"' : "data-nf") + ' data-vp="slotpick" data-k="' + esc(k) + '">' + esc(label) + (note ? '<span class="vp-lv note">' + esc(note) + "</span>" : "") + "</button>";
  if (s) return '<div class="vp-h" data-nf>' + esc(s.label) + '</div><div class="vp-pick">' + (s.must ? "" : row("", "없음")) + (s.what === "front" ? row("*", "아이콘") : "") + o.cols.filter((c) => (s.can ? s.can(c) : !c.off)).map((c) => row(c.key, c.label, where(c.key), true)).join("") + "</div>";
  return '<div class="vp-say">이 보기에만 적용</div>' + (o.title ? '<div class="vp-slot"><span>제목</span><span class="vp-fix">' + esc(o.title) + "</span></div>" : "") + o.slots.map((x) => slotLine(x.label, say(o.now[x.k]) + (o.group.includes(o.now[x.k]) ? " (묶는 동안 비움)" : ""), x.k)).join("") + (o.tail || "");
}
/* 교차표의 숨기기 판 아랫부분: 칸 모양(글자 · 아이콘)과 옵션마다의 아이콘, 합계 열의 눈. at = 아이콘을 고르는 옵션 */
export const MARKS = ["check", "x", "clock", "info", "star", "flag", "ring", "bell", "smile", "user", "chat", "mail", "edit", "book", "cal", "tag", "pin", "lock", "undo", "sync", "drop"];
export const crossTail = (o) => { const twin = o.opts.filter((v) => o.icons[v] && o.opts.some((w) => w !== v && o.icons[w] === o.icons[v])); return (o.opts.length ? HR + '<div class="vp-h">칸 모양</div>' + subs("칸 모양", ["글자", "아이콘"].map((t) => small(act("way", t, "face"), t, (o.icon ? "아이콘" : "글자") === t))) + (!o.icon ? "" : o.opts.map((v) => '<div class="vp-er"><span class="vp-en">' + esc(v) + '</span><button type="button" class="vp-eye" data-vp="icon" data-k="' + esc(v) + '" aria-expanded="' + (o.at === v) + '" aria-label="' + esc(v) + ' 아이콘">' + (o.icons[v] ? icon(o.icons[v], 18, 2) : "없음") + "</button></div>" + (o.at === v ? '<div class="vp-ic">' + [""].concat(MARKS).map((k) => '<button type="button" class="vp-eye" data-vp="iconset" data-g="' + esc(v) + '" data-k="' + k + '" aria-pressed="' + ((o.icons[v] || "") === k) + '" aria-label="' + (k || "없음") + '">' + (k ? icon(k, 18, 2) : "–") + "</button>").join("") + "</div>" : "")).join("") + (twin.length ? '<div class="vp-note low">' + esc(twin.join(" · ")) + "의 아이콘이 같습니다</div>" : "")) : "") +
  (o.ends.length > 1 ? HR + '<div class="vp-h">합계 열</div>' + o.ends.map((e) => { const on = !o.off.includes(e.k), t = e.t + (on ? " 숨기기" : " 표시"); return '<div class="vp-er' + (on ? "" : " off") + '"><span class="vp-en">' + esc(e.t) + '</span><button type="button" class="vp-eye" data-vp="sumeye" data-k="' + esc(e.k) + '" aria-pressed="' + on + '" aria-label="' + esc(t) + '" title="' + esc(t) + '">' + icon(on ? "eye" : "eyeoff", 18, 2) + "</button></div>"; }).join("") : ""); };
export const LAY = { "표": "table", "목록": "list", "카드": "grid", "갤러리": "image", "보드": "grid", "피드": "chat", "격자": "grid", "교차표": "table", "교차": "grid", "주간": "cal", "월간": "cal", "연간": "cal", "일정목록": "list", "근무표": "users", "대시보드": "grid" };   /* 보기의 아이콘 — 탭에도 같은 것 */
const movedLine = (on) => (on ? '<div class="vp-mv" role="status">보기 방식이 변경되었습니다</div>' : "");
/* 첫 줄 = 그릇(데이터베이스 · 대시보드), 그 아래 = 고른 그릇의 것(서버 저장소 docs/결정/화면/레이아웃-이름.md). base = 데이터베이스를 누르면 갈 보기 · 카드는 목록 아래 작은 단추(목록이 없으면 큰 단추) */
const HR = '<div class="vp-hr"></div>', act = (vp, k, g) => 'data-vp="' + vp + '"' + (g ? ' data-g="' + g + '"' : "") + ' data-k="' + esc(k) + '"';
const big = (data, ic, t, on, off) => '<button type="button" class="vp-lb" ' + (off ? "disabled" : data + ' aria-pressed="' + on + '"') + ">" + icon(ic, 20) + t + "</button>", cards = (L) => '<div class="vp-h">보기 방식</div><div class="vp-ly" role="group" aria-label="보기 방식" style="--n:' + L.length + '">' + L.join("") + "</div>";
const small = (data, t, on, ic) => '<button type="button" class="vp-ss" ' + data + ' aria-pressed="' + on + '">' + (ic ? icon(ic, 16) : "") + esc(t) + "</button>", subs = (name, L) => '<div class="vp-sub" role="group" aria-label="' + name + '">' + L.join("") + "</div>";
/* 보기 묶음 다섯과 그 세부(기준/화면/조립/레이아웃-확정-261215.md 3장) — 묶음 = 아이콘이 든 큰 단추 한 줄, 그 아래 = 고른 묶음의 세부(대표 261224 "기존 버전 참고"). 여기 없는 보기(격자 · 교차표 …)는 제 이름으로 큰 단추 */
export const GROUPS = [["표", "table", [["표", "기본"], ["교차", "교차"]]], ["목록", "list", [["목록", "리스트"], ["카드", "카드"]]], ["갤러리", "image", [["갤러리", "가로"], ["갤러리", "세로"], ["보드", "보드"]]], ["캘린더", "cal", [["일정목록", "일정목록"], ["주간", "주간"], ["월간", "월간"], ["연간", "연간"]]], ["피드", "chat", [["피드", "기본"]]]];
/* 쓸 수 없는 묶음은 흐리게 두고 까닭을 적음(why { 보기: 까닭 }). went = 다녀온 보기(가까운 것부터) — 묶음을 누르면 그 묶음에서 쓰던 보기로, 없으면 list 의 앞 것. more = 고른 보기만의 것 [{ title, note, k, list [[값, 이름]], cur }] */
export const layoutPop = (o) => {
  const known = GROUPS.flatMap(([, , L]) => L.map(([k]) => k)), why = o.why || {}, all = o.list.filter((k) => !known.includes(k)).map((k) => [k, LAY[k], [[k, k]]]).concat(GROUPS).map(([k, ic, L]) => ({ name: k, ic, first: L[0][0], L: L.filter(([k]) => o.list.includes(k)), no: why[L[0][0]] })).filter((g) => g.L.length || g.no), mine = (g) => g.L.some(([k]) => k === o.cur), back = (g) => (o.went || []).concat(o.list).find((v) => g.L.some(([k]) => k === v)), at = all.find(mine), none = all.filter((g) => g.no && !g.L.some(([k]) => k === g.first));   /* 묶음의 첫 보기를 못 쓰면 까닭을 적음 — 묶음 안의 다른 보기(보드)는 쓸 수 있어도 */
  return (o.dash ? '<div class="vp-h">레이아웃</div>' + seg({ label: "레이아웃", wide: true, list: [[o.base, "데이터베이스"], [o.dash, "대시보드"]], cur: o.cur === o.dash ? o.dash : o.base, act: 'data-vp="layout"' }) + HR : "") +
    (o.dash && o.cur === o.dash ? '<div class="vp-note">필터 · 정렬 · 크기는 카드마다 오른쪽 위 설정 단추에서 고릅니다.</div>' : cards(all.map((g) => big(g.L.length ? act("layout", mine(g) ? o.cur : back(g)) : "", g.ic, (o.names || {})[g.name] || g.name, mine(g), !g.L.length))) +
      (at && at.L.length > 1 ? subs(at.name, at.L.map(([k, t]) => (k === "갤러리" ? small(act("ratio", t), t, o.cur === k && t === o.ratio, LAY[k]) : small(act("layout", k), t, k === o.cur, LAY[k])))) : "") + none.map((g) => '<div class="vp-note low">' + g.name + " · " + g.no + "</div>").join("") +
      (o.more || []).map((x) => HR + '<div class="vp-h">' + x.title + (x.note ? "<i>" + x.note + "</i>" : "") + "</div>" + subs(x.title, x.list.map(([v, t]) => small(act("way", v, x.k), t, v === x.cur)))).join("") +
      (o.cur === "목록" || o.cur === "카드" ? HR + '<div class="vp-note">앞 칸 · 뒷 칸은 숨기기에서 고릅니다.</div>' : "")) + movedLine(o.moved);
};
export const optPop = (o) => o.parts.map((p, i) => { const on = ([v]) => o.now[p.k] === v; return p.k === "cal" ? cards(p.list.map((x) => big(act("opt", x[0], p.k), LAY[x[0]], x[1], on(x)))) : (i === 1 ? HR : "") + '<div class="vp-h">' + p.title + (p.note ? "<i>" + p.note + "</i>" : "") + "</div>" + subs(p.title, p.list.map((x) => small(act("opt", x[0], p.k), x[1], on(x)))); }).join("") + movedLine(o.moved);
