// 여러 줄 붙여넣기 창 — 그리기 층. 넣기 → 칸 맞추기 → 확인 → [추가]. 작동 층은 logic.mjs, 읽기는 read.mjs, 값 다듬기는 values.mjs. 어느 메뉴인지 모른다.
//   pasteWindow(o) → { destroy() 화면을 떠남 = 새로 보내지 않고 창을 없앰 }
//     o = { noun 줄 이름(학생), unit 세는 말(명), spec 메뉴 명세 { cols [열 선언 + names 머리글로 볼 다른 이름 · words 같은 말 묶음 · past 오늘까지만], need, rule, keys, have, find, send } — 뜻은 logic.mjs 의 o,
//           fill { rows, cols }(있으면 그 줄을 담아 확인 단계로 엶), notice(글, 되돌리는 함수), added([만들어진 줄]) → Promise{ ok 목록을 다시 읽었나, undo() → Promise<되돌렸나> }, close() 창이 닫힘 }
//   [추가] 전에는 아무것도 보내지 않고, 닫으면 사라진다(적은 것이 있으면 한 번 되물음). 보낸 뒤 못 넣은 줄이 있으면 창에 남고 결과 띠가 까닭별로 묶어 보인다(누르면 그 칸들로 차례로). 모두 넣었으면 닫고 알림 띠 하나.
//   확인 단계의 표 = 공용 표(table) + 칸의 닫힌 모습 · 입력기(view/cell.js) + 값 묶음 효과(view/cell-fx.js) — 메뉴의 표와 같은 것
// 근거: 서버 저장소 docs/결정/화면/여러줄-붙여넣기-창.md
// 모양 원본: tools/menus/parts/core/02-markup.txt 단계 창(폭 넓은 창 · 단계 동그라미 22 · 놓는 자리 200 · 칸 맞추기 줄 48 · 개수 칩 28 · 진행 막대 8)
import { css, esc, on, put, style } from "../core/dom.js";
import { ask, askCss } from "../core/ask.js";
import { iconBtnCss } from "../core/iconbtn.js";
import { icon } from "../icons/icon.js";
import { checkInput } from "../inputs/check/draw.js";
import { fileInput } from "../inputs/file/draw.js";
import { pickInput } from "../inputs/pick-board/draw.js";
import { table, tableCss } from "../table/draw.js";
import { cellAlign, cellBad, cellCss, cellHtml, cellOpen, cellWidth } from "../view/cell.js";
import { cellFx } from "../view/cell-fx.js";
import { idle, inputOf } from "../view/inputs.js";
import { pasteModel } from "./logic.mjs";
import { fileSheets, textRows } from "./read.mjs";

const pasteCss = css`
.pw{position:fixed;inset:0;z-index:var(--층-창);background:var(--그림자-회색9-32);display:flex;align-items:center;justify-content:center;font-family:var(--글꼴-기본);font-size:var(--글자꼴-본문-크기);color:var(--회색-9)}
.pw-w{width:min(var(--창폭-넓은),calc(100vw - 2 * var(--간격-묶음)));max-height:calc(100vh - 2 * var(--간격-묶음));box-sizing:border-box;background:var(--회색-1);border-radius:var(--모서리-큰);box-shadow:var(--그림자-창);display:flex;flex-direction:column;outline:none}
.pw-h{padding:var(--간격-틀) var(--간격-틀) 0;font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기);line-height:var(--글자꼴-소제목-줄높이)}
.pw-st{display:flex;align-items:center;gap:var(--간격-기본);margin:0;padding:var(--간격-묶음) var(--간격-틀);border-bottom:var(--선-구분);list-style:none;color:var(--회색-6)}
.pw-st li{display:flex;align-items:center;gap:var(--간격-기본)}
.pw-st li+li::before{content:"";width:var(--크기-28);height:var(--선-1);background:var(--회색-3)}
.pw-st i{width:var(--크기-22);height:var(--크기-22);border-radius:var(--모서리-둥근);background:var(--회색-2);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:var(--글자-12);font-weight:var(--굵기-600)}
.pw-st .on{color:var(--회색-9);font-weight:var(--굵기-600)}
.pw-st .on i,.pw-st .done i{background:var(--강조);color:var(--회색-1)}
.pw-b{height:64vh;min-height:0;overflow:auto;padding:var(--간격-묶음) var(--간격-틀);display:flex;flex-direction:column;gap:var(--간격-묶음)}
.pw-in{box-sizing:border-box;flex:1 0 var(--크기-200);border:var(--선-점선);border-radius:var(--모서리-큰);background:var(--바탕-종이);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--간격-기본);text-align:center;outline:none;cursor:text}
.pw-in:focus{border:var(--선-초점)}
.pw-in b{font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기)}
.pw-in svg,.pw-d{color:var(--회색-6)}
.pw-err{color:var(--빨강-7)}
.pw-b>:empty{display:none}
.pw-chips,.pw-top,.pw-h{display:flex;align-items:center}
.pw-top,.pw-h{justify-content:space-between}
.pw-chips{flex-wrap:wrap;gap:var(--간격-기본)}
.pw-chip{height:var(--크기-28);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-기본);background:var(--bg);color:var(--ink);font-family:inherit;font-size:var(--글자-13);font-weight:var(--굵기-600);cursor:pointer}
.pw-chip:focus-visible,.pw .ak-b:focus-visible{outline:var(--선-초점);outline-offset:var(--선-1)}
.pw-ck{flex:none;position:relative;display:flex;align-items:center;white-space:nowrap}
.pw-file{flex:none;display:flex;flex-direction:column;gap:var(--간격-기본)}
.pw-map{flex:none;border:var(--선-구분);border-radius:var(--모서리-기본)}
.pw-m{display:grid;grid-template-columns:3fr 3fr var(--크기-20) 4fr 2fr;align-items:center;gap:var(--간격-칸여백);min-height:var(--크기-48);padding:0 var(--간격-묶음);border-top:var(--선-구분)}
.pw-m.h{min-height:var(--크기-36);border-top:0;color:var(--회색-6);font-size:var(--글자-12);font-weight:var(--굵기-600)}
.pw-pick{position:relative;cursor:pointer;border-radius:var(--모서리-8);box-shadow:inset 0 0 0 var(--선-1) var(--회색-3)}
.pw-band{flex:none;display:flex;flex-direction:column;gap:var(--간격-기본);padding:var(--간격-칸여백) var(--간격-묶음);border-radius:var(--모서리-기본);background:var(--바탕-종이)}
.pw-band b{font-weight:var(--굵기-600)}
.pw-grid{position:relative;flex:1 0 var(--크기-200);border:var(--선-구분);border-radius:var(--모서리-기본);overflow:hidden}
.pw-grid>div{position:absolute;inset:0}
.pw-grid[inert]{opacity:.45}
.pw-k{flex:none;height:var(--크기-22);padding:0 var(--간격-기본);border-radius:var(--모서리-6);background:var(--bg);color:var(--ink);font-size:var(--글자-12);font-weight:var(--굵기-600);line-height:var(--크기-22)}
.pw-f{display:flex;align-items:center;gap:var(--간격-기본);padding:var(--간격-묶음) var(--간격-틀) var(--간격-틀);border-top:var(--선-구분)}
.pw-f .pw-d{flex:1;min-width:0}
.pw-bar{flex:1;height:var(--크기-8);border-radius:var(--모서리-작은);background:var(--회색-2);overflow:hidden}
.pw-bar i{display:block;width:var(--w);height:100%;background:var(--강조)}
.pw .ak-b:disabled{opacity:.45;cursor:default}
`;
const STEPS = ["넣기", "칸 맞추기", "확인"], NO = "넣지 않음", MAX_MB = 10;
/* 줄의 종류 → [줄에 보일 말, 개수 칩의 말, 바탕, 글자] */
const KIND = { ok: ["새 줄", "넣을 줄", "강조-연한바탕", "강조"], bad: ["고칠 값", "고칠 줄", "빨강-2", "빨강-7"], refused: ["못 넣음", "못 넣은 줄", "빨강-2", "빨강-7"], unsure: ["확인 필요", "확인 필요", "주황-2", "주황-7"], same: ["겹침", "겹치는 줄", "회색-2", "회색-7"], off: ["뺌", "뺀 줄", "회색-2", "회색-7"] };
const tone = (k) => ' style="--bg:var(--' + KIND[k][2] + ");--ink:var(--" + KIND[k][3] + ')"';
const ON = "넣기", SAY = "살핌";   /* 창이 스스로 두는 두 열 */
const btn = (act, text, cls, off) => '<button type="button" class="ak-b' + (cls ? " " + cls : "") + '" data-pw="' + act + '"' + (off ? " disabled" : "") + ">" + esc(text) + "</button>";

export function pasteWindow(o) {
  [iconBtnCss, askCss, tableCss, cellCss, pasteCss].forEach(style);
  const spec = o.spec, m = pasteModel(Object.assign({ check: (c, t) => inputOf(c).check(c, t) }, spec));
  const COLS = [{ key: ON, label: ON, input: "체크", w: 80, pinned: true }, { key: SAY, label: SAY, w: 300, ro: "창이 살핀 결과입니다" }].concat(spec.cols.map((c) => cellWidth(Object.assign({}, c, { pinned: false }))));
  const colOf = Object.fromEntries(COLS.map((c) => [c.key, c])), was = document.activeElement;
  let step = 0, dead = false, touched = false, sent = false, err = "", sheets = [], parts = [], tbl = null, band = null, prog = null, editing = false, turn = {};   /* parts = 이 단계에 띄운 부품들 · turn = 묶음마다 다음에 갈 자리 */
  const el = document.createElement("div"); el.className = "pw";
  el.innerHTML = '<div class="pw-w" role="dialog" aria-modal="true" aria-label="' + esc(o.noun) + ' 여러 줄 붙여넣기" tabindex="-1"><div class="pw-h">' + esc(o.noun) + ' 여러 줄 붙여넣기<button type="button" class="tbn mid flat" data-pw="close" aria-label="닫기" title="닫기">' + icon("x", 18, 2) + '</button></div><ol class="pw-st"></ol><div class="pw-b"></div><div class="pw-f"></div></div>';
  const [, stEl, body, foot] = el.firstChild.children; document.body.appendChild(el);

  function go(n) {
    parts.forEach((p) => p.destroy()); parts = []; tbl = null; step = n; body.innerHTML = "";
    stEl.innerHTML = STEPS.map((t, i) => '<li class="' + (i === n ? "on" : i < n ? "done" : "") + '"' + (i === n ? ' aria-current="step"' : "") + "><i>" + (i < n ? icon("check", 12, 3) : i + 1) + "</i>" + t + "</li>").join("");
    [drawIn, drawMap, drawLook][n](); drawFoot();
  }
  function drawFoot() {
    if (prog) {   /* 단추를 다시 만들지 않음(누르는 사이에 바뀌면 누름이 사라짐) */
      if (!foot.querySelector(".pw-bar")) put(foot, '<div class="pw-bar" role="progressbar" aria-label="추가하는 중" aria-valuemin="0" aria-valuemax="' + prog[1] + '"><i></i></div><span></span>' + btn("stop", "멈춤"));
      const bar = foot.firstChild; bar.setAttribute("aria-valuenow", prog[0]); bar.firstChild.style.setProperty("--w", (prog[0] / prog[1]) * 100 + "%"); bar.nextSibling.textContent = prog[0] + " / " + prog[1]; return;
    }
    if (step === 0) { put(foot, '<span class="pw-d">[추가]를 누르기 전에는 저장하지 않습니다</span>' + btn("close", "취소")); return; }
    if (step === 1) { const no = m.lost().map((k) => colOf[k].label); put(foot, '<span class="pw-d">' + (no.length ? esc(no.join(" · ")) + " 칸을 골라 주세요" : m.view().total + "줄") + "</span>" + btn("in", "이전") + btn("look", "확인하기", "ok", no.length)); return; }
    const n = m.count().on; put(foot, '<span class="pw-d"></span>' + (sent ? "" : btn("map", "이전")) + btn("add", n ? n + o.unit + " 추가" : "추가", "ok", !n));   /* 한 번이라도 보냈으면 처음 표로 돌아가지 않음(넣은 줄이 다시 담기지 않게) */
  }

  // ── ① 넣기 ──
  function drawIn() {
    body.innerHTML = '<div class="pw-in" tabindex="0" aria-label="붙여넣는 자리">' + icon("clipboard", 28, 1.8) + '<b>엑셀에서 복사해 Ctrl+V</b><span class="pw-d">머리글 줄까지 같이 복사하면 칸을 저절로 맞춥니다</span></div><div class="pw-err" role="alert">' + esc(err) + '</div><div class="pw-chips">' + (sheets.length ? '<span class="pw-d">시트 고르기</span>' + sheets.map((s, i) => '<button type="button" class="pw-chip"' + tone("same") + ' data-pw="sheet" data-i="' + i + '">' + esc(s.name) + "</button>").join("") : "") + '</div><div class="pw-file"><span class="pw-d">파일로 넣기 · .xlsx · .csv</span></div>';
    parts = [fileInput(body.lastChild, { accept: ["xlsx", "csv"], maxMB: MAX_MB, label: "파일" }, (f) => { if (f.t === "upload") file(f.files[0]); })]; body.firstChild.focus();
  }
  const fail = (why) => { err = why; go(0); };
  function rowsIn(rows) { const why = m.take(rows); if (why) return fail(why); err = ""; touched = true; sheets = []; go(1); }
  function file(f) {
    f.arrayBuffer().then((b) => fileSheets(f.name, new Uint8Array(b))).then((S) => {
      if (dead) return; const full = S.filter((s) => s.rows.some((r) => r.some((x) => x.trim() !== "")));
      sheets = []; if (full.length < 2) rowsIn((full[0] || S[0]).rows); else { sheets = full; fail(""); }
    }).catch(() => { if (!dead) { sheets = []; fail("파일을 읽지 못했습니다 · 엑셀에서 열어 복사한 뒤 붙여넣어 주세요"); } });
  }

  // ── ② 칸 맞추기 ──
  function drawMap() {
    const v = m.view();
    body.innerHTML = '<div class="pw-top"><span class="pw-d">어느 칸에 넣을지 고릅니다</span><label class="pw-ck">첫 줄은 머리글</label></div><div class="pw-map"><div class="pw-m h"><span>넣은 표의 열</span><span>첫 값</span><span></span><span>넣을 칸</span><span></span></div>' + v.fields.map((f) => '<div class="pw-m"><span class="tb-t">' + esc(f.name || f.i + 1 + "번째 열") + '</span><span class="tb-t pw-d">' + esc(f.first) + "</span>" + icon("fwd", 16, 1.8) + '<div class="pw-pick"></div><span class="tb-t pw-d">' + esc(f.how) + "</span></div>").join("") + "</div>";
    const again = () => { band = null; go(1); };
    parts = [checkInput(body.querySelector(".pw-ck"), { v: v.head, label: "첫 줄은 머리글" }, (f) => { if (f.t === "save") { m.head(f.v); again(); } })];
    const opts = [{ v: NO, t: NO }].concat(spec.cols.map((c) => ({ v: c.label, t: c.label })));
    body.querySelectorAll(".pw-pick").forEach((box, i) => { const f = v.fields[i], c = colOf[f.key];
      parts.push(pickInput(box, { v: c ? c.label : NO, opts, find: opts.length > 10, label: (f.name || f.i + 1 + "번째 열") + " 넣을 칸" }, (x) => { if (x.t !== "save") return; const k = spec.cols.find((q) => q.label === x.v); m.pair(i, k ? k.key : ""); setTimeout(() => { if (!dead) { /* 입력기가 판을 닫는 일을 끝낸 뒤에 다시 그림 */ again(); parts[i + 1].el.focus(); } }, 0); }));
      const p = parts[i + 1]; box.addEventListener("focusin", () => p.send({ type: "focus" })); const shut = (e) => !e.target.closest(".pk-pop") && !p.view().mode.includes("edit");
      box.addEventListener("mousedown", (e) => { if (shut(e)) e.preventDefault(); }); box.addEventListener("click", (e) => { if (shut(e)) { p.el.focus(); p.send({ type: "open" }); } }); });   /* 누르는 사이에 다시 그려지면 누름이 사라지므로 초점은 누름이 끝난 뒤에 */
  }

  // ── ③ 확인 ──
  const value = (row, col) => (col === ON ? m.line(row).on : col === SAY ? m.line(row).say : m.value(row, col));
  const change = (list) => {
    let n = 0, why = ""; list.filter((x) => x.col === ON).forEach((x) => { const no = m.pick(x.row, x.v === true || x.v === "true"); if (no) why = no; else n++; });
    n += m.set(list.filter((x) => x.col !== ON && x.col !== SAY)); if (why) o.notice(why); if (n) { touched = true; refresh(); } return n;
  };
  function html(row, col) {
    const j = m.line(row), c = colOf[col];
    if (col === SAY) return '<span class="pw-k"' + tone(j.kind) + ">" + KIND[j.kind][0] + '</span><span class="cl-t" title="' + esc(j.say) + '">' + esc(j.say) + "</span>";
    const v = value(row, col); return j.bad[col] ? cellBad(v, j.bad[col]) : cellHtml(c, v, { text: String(v) });
  }
  function drawLook() {
    body.innerHTML = '<div role="status"></div><div class="pw-chips"></div><div class="pw-grid"><div aria-label="넣을 줄 표"></div></div>';
    const keep = cellFx({ tbl: () => tbl, colOf: (k) => colOf[k], text: (r, c) => String(value(r, c)), value, change, notice: o.notice, check: (c, v) => (c.key === ON ? inputOf(c).check(c, v) : { v, err: "" }) });   /* 틀린 글도 받아 빨갛게 보임 */
    const got = m.view().fields.map((f) => f.key), first = (c) => got.includes(c.key) || spec.need.includes(c.key);   /* 값이 들어온 열을 앞에 */
    tbl = table(body.lastChild.firstChild, { rows: m.rows(), cols: COLS.slice(0, 2).concat(COLS.slice(2).filter(first), COLS.slice(2).filter((c) => !first(c))).map((c) => Object.assign({}, c, { align: cellAlign(c) })), text: (r, c) => String(value(r, c)), html, keys: idle("넣을 줄 표"), none: "남은 줄이 없습니다", noMenu: true,
      open: (req) => { editing = true; cellOpen(colOf[req.col], req, { value: value(req.row, req.col), notice: o.notice, over: () => { editing = false; }, put: (v) => change((req.rows || [req.row]).map((row) => ({ row, col: req.col, v }))) }); },
      fx: (f) => {
        if (keep(f)) return;
        if (f.t === "aside") { tbl.send({ type: "asideClosed" }); if (f.col === ON) change([{ row: f.row, col: ON, v: !value(f.row, ON) }]); }   /* 한 번 누름 = 고름 · 넣기 칸은 바로 바뀜 */
        else if (f.t === "undo" || f.t === "redo") { if (m[f.t]()) refresh(); else o.notice(f.t === "undo" ? "되돌릴 것이 없습니다" : "다시 할 것이 없습니다"); }
        else if (f.t === "notice") o.notice(f.text);
      } });
    parts = [tbl]; look(); const top = m.rows()[0]; if (top) jump([[top, spec.need[0]]], "");
  }
  /* 개수 칩 · 결과 띠 */
  function look() {
    const n = m.count();
    put(body.children[1], Object.keys(KIND).filter((k) => n[k]).map((k) => '<button type="button" class="pw-chip"' + tone(k) + ' data-pw="kind" data-k="' + k + '" title="누르면 그 줄로 갑니다">' + KIND[k][1] + " " + n[k] + "</button>").join(""));
    put(body.firstChild, band ? '<div class="pw-band"><div class="pw-top"><b>' + esc(band.text) + "</b>" + (band.undo ? btn("undo", "넣은 줄 되돌리기") : "") + '</div><div class="pw-chips">' + band.groups.map((g, i) => '<button type="button" class="pw-chip"' + tone("bad") + ' data-pw="group" data-i="' + i + '" title="누르면 그 칸으로 갑니다">' + esc(g.why) + " " + g.rows.length + "</button>").join("") + "</div></div>" : "");
  }
  function refresh() { tbl.send({ type: "rowsChanged", rows: m.rows() }); tbl.redraw(); look(); drawFoot(); }
  /* 칸들을 차례로: 같은 묶음을 또 누르면 다음 칸 */
  function jump(cells, name) {
    const R = m.rows(), L = cells.filter((x) => R.includes(x[0])); if (!L.length) return;
    const at = (turn[name] || 0) % L.length; turn[name] = at + 1; tbl.send({ type: "pick", row: L[at][0], col: L[at][1] }); tbl.show(L[at][0], L[at][1]); tbl.focus();
  }

  // ── [추가] ──
  async function add() {
    if (editing || prog || !m.count().on) return;
    sent = true; band = null; prog = [0, m.count().on]; body.lastChild.inert = true; look(); drawFoot(); foot.querySelector("button").focus();
    const r = await m.run((a, b) => { prog = [a, b]; if (!dead) drawFoot(); }), n = r.added.length, d = n ? await o.added(r.added) : null;
    m.fresh(); const s = m.sum(r);
    const text = (r.halt === "net" ? "연결이 끊겨 멈췄습니다 · " : "") + n + o.unit + " 추가" + (s.left ? " · " + s.left + "줄 못 넣음" : "") + (s.skip ? " · " + s.skip + "줄 뺌" : "") + (d && !d.ok ? " · 목록을 다시 읽지 못했습니다" : "");
    prog = null; if (dead) { o.notice(text, d && d.undo); return; }
    if (!s.left) { shut(); o.notice(text, d && d.undo); return; }
    band = { text, groups: s.groups, undo: d && d.undo }; turn = {}; body.lastChild.inert = false; refresh(); jump(s.groups[0].cells, "0");
  }
  async function undo() { const fn = band.undo; if (await fn()) { if (dead) return; band = null; m.fresh(); refresh(); tbl.focus(); } }

  // ── 닫기 ──
  function shut() { if (dead) return; destroy(); o.close(); if (was && was.isConnected) was.focus({ preventScroll: true }); }
  async function close() {
    if (prog) { m.stop(); return; }
    if (touched && m.rows().length && !(await ask({ title: "창을 닫을까요?", sub: "아직 넣지 않은 " + m.rows().length + "줄은 사라집니다", lines: [], ok: "닫기" }))) return;
    shut();
  }
  function destroy() { if (dead) return; dead = true; m.stop(); parts.forEach((p) => p.destroy()); el.remove(); }

  on(el, "click", "data-pw", { close, stop: () => m.stop(), in: () => go(0), map: () => go(1), look: () => go(2), add, undo, sheet: (b) => rowsIn(sheets[+b.dataset.i].rows),
    kind: (b) => jump(m.rows().filter((r) => m.line(r).kind === b.dataset.k).map((r) => [r, Object.keys(m.line(r).bad)[0] || spec.need[0]]), b.dataset.k), group: (b) => jump(band.groups[+b.dataset.i].cells, b.dataset.i) });
  el.addEventListener("paste", (e) => { if (step !== 0) return; e.preventDefault(); const F = e.clipboardData.files, t = e.clipboardData.getData("text/plain"); if (t) rowsIn(textRows(t)); else if (F.length) parts[0].send({ type: "paste", files: F }); else fail("붙여넣을 글이 없습니다"); });
  ["dragover", "drop"].forEach((n) => el.addEventListener(n, (e) => { if (e.defaultPrevented) return; e.preventDefault(); if (n === "drop" && step === 0) parts[0].send({ type: "drop", files: e.dataTransfer.files }); }));   /* 놓는 자리 밖에 놓아도 브라우저가 파일을 열지 않게 */
  el.addEventListener("keydown", (e) => {
    e.stopPropagation(); if (e.defaultPrevented) return;
    if (e.key === "Escape") { e.preventDefault(); if (tbl && e.target.closest(".pw-grid")) foot.lastChild.focus(); else close(); }   /* 표 안의 Esc = 표에서 나옴 */
    else if (e.key === "Tab") { const F = [...el.querySelectorAll('button:not(:disabled),input:not([tabindex="-1"]),[tabindex="0"]')].filter((x) => x.getClientRects().length && !x.closest("[inert]")), a = F[0], z = F[F.length - 1]; if (document.activeElement === (e.shiftKey ? a : z)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } }
  });
  if (o.fill) { const why = m.fill(o.fill.rows, o.fill.cols); if (why) fail(why); else { touched = true; go(2); } } else go(0);
  return { destroy };
}
