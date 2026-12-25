// 필터 판 — 처음에는 고르기 창과 같은 속성 목록(✓ = 머리의 필터 칩 · 손잡이 = 칩 차례), 맨 아래 「고급 필터 설정」을 누르면 조건 줄(열 · 조건 · 값 · ×)을 입력기로 그린다(대표 261224). 보기 설정 줄의 필터 단추 아래에 뜬다. 어느 표인지 모른다.
//   filterPop(box, { cols() [거를 수 있는 열 선언], note(열) 열 목록의 흐린 글(숨김 …), get() 필터 값, set(필터 값), close() 판 닫기, chips: false 머리에 칩을 놓을 곳이 없음(대시보드 카드 — 바로 조건 줄) }) → { sync() 밖에서 바뀐 필터 값으로 다시 그림, want(열) 그 열의 조건 줄이 있게 함, inner() 안쪽 겹(목록 · 달력 · 치던 글)이 열려 있음, leave(누른 곳) 그 밖의 치던 값을 넣음, destroy() }
//   값은 넣는 즉시 거름(저장 단추 없음 — 보기 설정의 [저장]이 따로 있음). 칩이 될 수 있는 것 = 고르기 열. 고르기 열이 하나도 없으면 바로 고급 필터 설정
// 값 꼴 · 조건 목록 = table/filter.mjs. 열 · 조건 · 값 모두 정보 줄과 같은 입력기(inputs.js)
// 원본: tools/parts/tpl/tool-filter.html(조건 줄 · '모두 · 하나라도' · + 조건 추가 · 전체 해제 · 빈 필터 = 바로 칸 고르기) · 값 = tools/menus/parts/core/06-js.txt(fRows)
//   원본과 다르게 한 곳: 조건 수를 막지 않음(대표 261224)
import { css, esc, on, style } from "../core/dom.js?v=5a13299d";
import { viewPopCss, vpPick } from "../page/viewpop.js?v=5a13299d";
import { pickInput } from "../inputs/pick-board/draw.js?v=5a13299d";
import { icon } from "../icons/icon.js?v=5a13299d";
import { chipOff, chipOn, chipSort, FILTER_MAX, first, isChip, kindOf, OPS, shape, siftOpts, withOp } from "../table/filter.mjs?v=5a13299d";
import { check } from "../inputs/text/logic.mjs?v=5a13299d";
import { inputOf } from "./inputs.js?v=5a13299d";
import { propFind } from "./prop-find.js?v=5a13299d";

export const filterPopCss = css`
.vp.filter{width:var(--크기-256)}
.vp.filter.has{width:var(--창폭-기본);max-height:none;overflow:visible}   /* 조건 줄이 있으면 안에서 열리는 목록 · 달력이 잘리지 않게 */
.fp-h{display:flex;align-items:center;gap:var(--간격-기본);font-size:var(--글자-13);color:var(--회색-6)}
.fp-r{display:flex;align-items:center;gap:var(--간격-기본)}
.fp-i,.fp-i>*{border-radius:var(--모서리-4)}
.fp-i{position:relative;font-size:var(--글자-14);flex:1;min-width:0;height:var(--크기-36);box-shadow:inset 0 0 0 var(--선-1) var(--회색-3)}
.fp-i.op{flex:none;width:var(--크기-112)}
.fp-i.col{flex:none;width:var(--크기-120)}
.fp-i>.dt,.fp-i>.pk{overflow:hidden}
.fp-no{flex:1}
.fp-l{position:relative;margin:0 calc(var(--간격-붙임) * -1)}
.fp-b{align-self:flex-start;display:flex;align-items:center;gap:var(--간격-붙임);margin:calc(var(--간격-붙임) * -1) 0 0 calc(var(--간격-기본) * -1)}
`;
const TYPE = { sel: "선택", date: "날짜", num: "숫자", check: "체크" };
export function filterPop(box, o) {
  [viewPopCss, filterPopCss].forEach(style);
  let F = null, list = null, inputs = [], quiet = false, adding = false, adv = false, PF = null;   /* adv = 고급 필터 설정(조건 줄)을 보는 중 · adding = 조건이 있는데 열 목록을 보는 중 · PF = 열 목록의 속성 찾기 칸 */
  const colOf = (k) => o.cols().find((c) => c.key === k), plain = (v, t, meta) => ({ v, t, meta, c: "없음" });
  /* 값을 넣음. keep = 줄의 꼴이 그대로(지금 쓰는 입력기를 다시 만들지 않음) */
  function put(f, keep) { quiet = !!keep; o.set(f); quiet = false; if (keep) F = o.get(); else sync(); }
  const rule = (i, r, keep) => put({ any: F.any, rules: F.rules.map((x, n) => (n === i ? r : x)) }, keep);
  const add = (k) => { adding = false; put({ any: F.any, rules: F.rules.concat([first(k, kindOf(colOf(k)))]) }); };
  function input(host, c, v, label, save) {
    const inp = inputOf(c).open(host, Object.assign({ v, label }, c), (f) => { if (f.t === "save") save(f.v); else if (f.t === "cancel") save(inp.value()); });
    if (!c.input) ["input", "compositionend"].forEach((ev) => host.addEventListener(ev, (e) => { const z = e.isComposing ? null : check(c, inp.el.value); if (z && !z.err) save(z.v); }));   /* 글 · 숫자는 치는 대로 거름(틀린 꼴이면 그대로) · Esc = 치기 전 값으로 */
    host.addEventListener("click", (e) => { if (e.target.isConnected && inp.view().mode !== "edit") inp.send({ type: "open" }); }); inputs.push({ host, inp });   /* 달력의 [확인]처럼 눌리며 닫힌 것은 다시 열지 않음 */
  }
  const pick = (host, opts, v, label, save) => input(host, { input: "고르기", opts }, v, label, save);
  function valueOf(host, r, i) {
    const c = colOf(r[0]), kind = kindOf(c), s = shape(kind, r[1]), save = (v) => rule(i, [r[0], F.rules[i][1], v], true);
    if (s === "many") return input(host[0], { input: "고르기", opts: siftOpts(c), kind: c.input === "고르기" ? c.kind : "", multi: true, ph: "고르기" }, r[2], c.label + " 값", (v) => save(v ? v.split(", ") : []));
    const own = kind === "date" ? { input: "날짜", kind: "날짜", ph: "날짜" } : { kind: kind === "num" ? c.kind : "글", unit: c.unit, ph: "값" };
    if (s === "one") input(host[0], own, r[2], c.label + " 값", save);
    if (s === "two") r[2].forEach((v, n) => input(host[n], own, v, c.label + (n ? " 끝" : " 처음"), (x) => save(F.rules[i][2].map((y, m) => (m === n ? x : y)))));
  }
  const BOX = '<div class="fp-i"></div>', slot = (s) => (s === "" ? '<span class="fp-no"></span>' : s === "two" ? BOX + BOX : BOX);
  /* 처음 모습 = 다른 고르기 창과 같은 목록(찾기 · 손잡이 · ✓, 켜면 바로 머리의 필터 칩 — 대표 261224). 조건은 맨 아래 「고급 필터 설정」 */
  const chips = () => (o.chips === false ? [] : o.cols().filter((c) => kindOf(c) === "sel")), kinds = (k) => (colOf(k) ? kindOf(colOf(k)) : "");
  function paint(html) { const at = box.firstChild && box.firstChild.style.cssText; box.innerHTML = html; if (at) box.firstChild.style.cssText = at; }   /* 판을 바꿔 그려도 자리(--pop-x · --pop-y)는 그대로 */
  /* 목록 차례 = 머리 칩의 차례(대표 261224): 처음에는 켠 것이 칩 차례대로 위 · 나머지는 표의 열 차례. 끌면 칩 차례도 바뀌고, 새로 켠 칩은 목록에서 놓인 자리로 들어감 */
  let ORD = null;
  const onKeys = () => [...new Set(F.rules.filter((r) => isChip(r, kinds)).map((r) => r[0]))];
  function order() {
    const all = chips().map((c) => c.key), up = onKeys(), base = (ORD || []).filter((k) => all.includes(k)).concat(all.filter((k) => !(ORD || []).includes(k)));
    return (ORD = ORD && base.filter((k) => up.includes(k)).join("\n") === up.join("\n") ? base : up.concat(base.filter((k) => !up.includes(k))));
  }
  const lined = (f) => ({ any: f.any, rules: chipSort(f.rules, kinds, ORD) });
  function drawChips() {
    const rest = F.rules.filter((r) => !isChip(r, kinds)).length; order();
    paint('<div class="vp filter" role="dialog" aria-label="필터"><div class="fp-l"></div><div class="vp-foot"><button type="button" class="vp-fb add" data-fp="adv">고급 필터 설정' + (rest ? " · " + rest : "") + "</button></div></div>");
    const host = box.querySelector(".fp-l"), opts = () => ORD.map((k) => plain(k, colOf(k).label));
    const inp = pickInput(host, { flat: true, keep: true, dots: false, multi: true, find: true, label: "필터 칩 고르기", opts, v: onKeys(), edit: { order: (L) => { ORD = L.slice(); put(lined(F), true); return Promise.resolve({ ok: true }); } } }, (f) => {
      if (f.t !== "save") return;
      const next = f.v ? f.v.split(", ") : [], now = onKeys(); let g = F; now.filter((k) => !next.includes(k)).forEach((k) => { g = chipOff(g, k); }); next.filter((k) => !now.includes(k)).forEach((k) => { g = chipOn(g, k); }); put(lined(g), true);
    });
    const find = host.querySelector(".pk-find"); let had = false;
    host.addEventListener("keydown", (e) => { had = e.key === "Escape" && !!find.value; }, true); host.addEventListener("keydown", (e) => { if (had) { had = false; e.stopPropagation(); } });   /* Esc = 찾던 글을 먼저 지움 */
    list = inp; PF = null; if (matchMedia("(hover:hover)").matches) find.focus({ preventScroll: true });   /* 손가락 화면에서는 자판이 저절로 올라오지 않게 */
  }
  function draw() {
    if (list) { list.destroy(); list = null; }
    if (!adv && chips().length) { inputs.forEach((x) => x.inp.destroy()); inputs = []; return drawChips(); }
    const pick0 = adding || !F.rules.length, R = pick0 ? [] : F.rules, C = o.cols(), at = inputs.findIndex((x) => x.host.contains(document.activeElement));
    inputs.forEach((x) => x.inp.destroy()); inputs = [];
    paint('<div class="vp filter' + (R.length ? " has" : "") + '" role="dialog" aria-label="필터">' + (!R.length ? "" : chips().length ? '<button type="button" class="vp-fb fp-b" data-fp="basic">' + icon("left", 14, 2) + "필터 칩 고르기</button>" : "") + (R.length > 1 ? '<div class="fp-h">다음을<div class="fp-i op"></div>만족하는 줄</div>' : R.length ? '<div class="vp-h">고급 필터 설정</div>' : "") +
      R.map((r, i) => '<div class="fp-r" data-i="' + i + '"><div class="fp-i col"></div><div class="fp-i op"></div>' + slot(shape(kindOf(colOf(r[0])), r[1])) + '<button type="button" class="vp-del" data-fp="del" aria-label="' + esc(colOf(r[0]).label) + ' 조건 삭제">×</button></div>').join("") +
      (R.length ? '<div class="vp-foot">' + (R.length < FILTER_MAX ? '<button type="button" class="vp-fb add" data-fp="add">+ 조건 추가</button>' : "") + '<button type="button" class="vp-fb clr" data-fp="clear">전체 해제</button></div>'
        : vpPick("거를 칸 고르기", "거를 칸 고르기", C.map((c) => ({ key: c.key, label: c.label, note: o.note(c.key) || TYPE[kindOf(c)] || "글자" })), "filterpick")) + "</div>");
    const anyEl = box.querySelector(".fp-h>.fp-i"); if (anyEl) pick(anyEl, [plain("all", "모두"), plain("any", "하나라도")], F.any ? "any" : "all", "조건 묶는 법", (v) => put({ any: v === "any", rules: F.rules }, true));
    box.querySelectorAll(".fp-r").forEach((el, i) => {
      const r = R[i], c = colOf(r[0]), kind = kindOf(c), [h0, h1, ...rest] = el.children;
      pick(h0, C.map((x) => plain(x.key, x.label, o.note(x.key))), r[0], "열", (k) => rule(i, first(k, kindOf(colOf(k)))));
      pick(h1, OPS[kind].map((x) => plain(...x)), r[1], c.label + " 조건", (op) => { const q = F.rules[i]; rule(i, withOp(q, kind, op), shape(kind, op) === shape(kind, q[1])); });
      valueOf(rest, r, i);
    });
    PF = pick0 ? propFind(box.firstChild, back) : null; if (PF) PF.focus(); if (inputs[at]) inputs[at].inp.el.focus({ preventScroll: true });
  }
  function sync() { const f = o.get(); if (quiet || f === F) return; F = f; adding = false; draw(); }
  /* 같은 자리(box)에 다시 열리므로, 닫은 창은 더 듣지 않음 — 옛 내용으로 덮어쓰지 않게 */
  let gone = false; const mine = (m) => Object.fromEntries(Object.entries(m).map(([k, f]) => [k, (el) => gone || f(el)]));
  on(box, "click", "data-fp", mine({
    del: (el) => { const i = +el.closest(".fp-r").dataset.i; put({ any: F.any, rules: F.rules.filter((_, n) => n !== i) }); },
    add: () => { adding = true; draw(); }, adv: () => { adv = true; draw(); }, basic: () => { adv = false; draw(); },
    clear: () => put({ any: false, rules: [] }),
  }));
  on(box, "click", "data-vp", mine({ filterpick: (el) => add(el.dataset.k) }));
  sync();
  /* 안쪽 겹부터: 열 고르기 → 조건 줄 → 필터 칩 고르기 → 닫음(false) */
  function stepBack() { if (adding && F.rules.length) adding = false; else if (adv && chips().length) { adv = false; adding = false; } else return false; draw(); return true; }
  function back() { if (!stepBack()) o.close(); }
  /* 열 머리 메뉴에서 옴: 그 열의 조건이 없으면 하나 더하고, 있으면 그대로 보여 줌 */
  const want = (k) => { adv = true; if (F.rules.some((r) => r[0] === k)) draw(); if (!F.rules.some((r) => r[0] === k) && F.rules.length < FILTER_MAX) add(k); };
  return { sync, want, typed: () => !!PF && PF.typed(), back: () => stepBack(), inner: () => (!!list && !!box.querySelector(".pk-find").value) || inputs.some((x) => x.inp.view().mode === "edit"), leave: (to) => inputs.forEach((x) => { if (!x.host.contains(to) && x.inp.view().mode === "edit") x.inp.send({ type: "blur" }); }), destroy() { gone = true; if (list) list.destroy(); inputs.forEach((x) => x.inp.destroy()); box.innerHTML = ""; } };
}
