// 설정 › 옵션 — 고르기 칸의 목록을 한 표로: 줄 하나 = 목록 하나(값의 색 칩이 정한 순서대로), 보조창 = 값 판(고르기 판을 펼친 것 — 끌어서 순서 · 색 · 이름 · 새 값 · 사용 중지 · 삭제)
//   optionList(m 메뉴 구성, { call 창구 }) → 명세(server-list.js 와 같은 꼴). 줄 열쇠 = 'opt:목록 코드'
//   어떤 목록이 있고 이름 · 묶음(탭) · 값까지 고칠 수 있는가는 서버의 표 정보(tables 의 optionLists: label · group · closed)가 정함
// 정한 것: 서버 저장소 docs/결정/화면/옵션-화면-요약표.md(대표 261221)
import { css, esc, put, style } from "../core/dom.js?v=b6a31507";
import { dropAsk, pickCell, pickInput } from "../inputs/pick-board/draw.js?v=b6a31507";
import { colorInput, hint } from "../inputs/color/draw.js?v=b6a31507";
import { optionLists } from "../server/options.mjs?v=b6a31507";
import { say } from "../server/rows.mjs?v=b6a31507";
import { listCss } from "../view/sub-list.js?v=b6a31507";
import { N } from "../values/values.js?v=b6a31507";
import { cuts } from "./fields.mjs?v=b6a31507";

const optCss = css`
.op-c{display:flex;align-items:center;gap:var(--간격-붙임);overflow:hidden}
.op-c>*{flex:none}
.op-h{padding:var(--간격-기본) 0;color:var(--회색-6)}
.op-o{margin:0;padding:0 var(--간격-기본);height:var(--크기-28);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:var(--강조);cursor:pointer}
.op-o:hover,.op-o:focus-visible{background:var(--회색-2);outline:none}
`;
const RO = "값은 보조창에서 고쳐 주세요", TONE = ["강조-연함", "강조-진함"], HOW = ["값까지", "색 · 순서", "보기만"], SHOW = 8, COLOR = "color";   /* 학원 추가 색 — 값마다 색코드가 있어 새 값은 색 판의 「새 색」으로 */
export function optionList(m, { call }) {
  const O = optionLists(call), eyes = new Set(); let META = {}, keys = [];
  const code = (row) => row.slice(4), told = (k) => eyes.forEach((f) => f(["opt:" + k])), edit = (k, done) => O.edit(k, META[k].closed, done, true), howOf = (k) => { const E = edit(k, () => {}); return HOW[!E ? 2 : E.name ? 0 : 1]; };
  async function load() {
    const [a, b] = await Promise.all([call({ op: "tables" }), call({ op: "slice", name: "옵션항목" })].map((p) => Promise.resolve(p).catch(() => null))), no = [a, b].find((r) => !r || !r.ok); if (no !== undefined) return { ok: false, why: say(no ? no.why : "net") };
    O.take(b.rows); META = a.optionLists || {}; keys = Object.keys(META); const of = (L) => [...new Set(L)].filter(Boolean).map((v) => ({ v, t: v }));
    return { ok: true, rows: keys.map((k) => "opt:" + k), cols: [{ key: "이름", label: "항목", input: "글", lead: true, pinned: true }, { key: "묶음", label: "묶음", input: "고르기", opts: of(keys.map((k) => META[k].group)) }, { key: "값", label: "값", input: "글", w: N["크기-520"] }, { key: "고침", label: "고칠 수 있는 것", input: "고르기", opts: of(HOW) }].filter((c) => c.key !== "묶음" || c.opts.length).map((c) => Object.assign(c, { ro: RO })) };
  }
  const text = (row, k) => { const c = code(row), M = META[c]; return !M ? "" : { 이름: () => M.label, 묶음: () => M.group || "", 값: () => O.of(c).map((x) => x.t).join(", "), 고침: () => howOf(c) }[k](); };
  /* 값 판 */
  const panel = { key: "값", title: "", draw(host, o) {
    style(listCss); style(optCss); const k = code(o.row), done = () => { told(k); rest(); }, E = edit(k, done), names = E && E.name; let P = null, C = null;
    host.innerHTML = '<div class="op-h"></div><div class="op-p" data-part="값 판"></div><div></div><div class="op-r" data-part="사용 중지한 값"></div>'; const [head, body, extra, off] = host.children;
    function rest() {
      const L = O.off(k); put(head, "값 " + O.of(k).length + "개 · " + (names ? "끌면 순서, 누르면 이름" + (k === COLOR ? "을" : "과 색을") + " 바꿉니다" : E ? "정해진 값이라 색과 순서만 바꿉니다" : "보기만 합니다"));
      put(off, L.length ? '<div class="sl-h">사용 중지한 값</div>' + L.map((x) => '<div class="sl-r"><span class="sl-m">' + esc(x.t) + "</span>" + (names ? '<button type="button" class="op-o" data-v="' + esc(x.v) + '">다시 쓰기</button><button type="button" class="op-o" data-del="' + esc(x.v) + '">삭제</button>' : "") + "</div>").join("") : "");
    }
    const show = () => { if (P) P.destroy(); P = pickInput(body, { flat: true, multi: true, opts: () => O.of(k), edit: E && Object.assign({}, E, names && { add: k === COLOR ? null : (t) => E.add(t).then((r) => { done(); return r; }) }), label: META[k].label, find: !!names }, (f) => { if (f.t === "notice") o.notice(f.text); }); };
    off.addEventListener("click", (e) => { const d = e.target.closest("[data-del]"), v = d && d.dataset.del; if (d) return dropAsk(E, v).then((y) => { if (y === true) E.remove(v).then((r) => { if (!r.ok) o.notice(r.why); done(); }); }); const b = e.target.closest("[data-v]"); if (b) E.add(b.dataset.v).then((r) => { if (!r.ok) o.notice(r.why); done(); show(); }); });
    show(); rest();
    const fresh = () => { if (C) C.destroy(); C = colorInput(extra, { flat: true, fixed: [], more: [], presets: hint(), add: (n, hex) => E.add(n, hex).then((r) => { if (r.ok) { done(); show(); fresh(); } return r; }) }, () => {}); };
    if (k === COLOR && names) fresh();
    return { editing: () => host.contains(document.activeElement), destroy() { P.destroy(); if (C) C.destroy(); } };
  } };
  const info = { groups: [{ title: "", cols: [], subs: [panel] }], hide: ["이름", "묶음", "값", "고침"], acts: {} }, tone = m.tone || TONE, TABLE = { icon: "table" };
  return {
    key: m.key, title: m.name, icon: m.icon, tone, noun: "항목", unit: "개", load, text, value: text, save: () => Promise.resolve({ ok: true }), views: ["표"], sort: m.sort, empty: m.empty, help: m.help,
    draw: (row, k) => { if (k !== "값") return null; style(optCss); const L = O.of(code(row)); return L.length ? '<span class="op-c">' + L.slice(0, SHOW).map((x) => pickCell({ opts: [x] }, x.v)).join("") + (L.length > SHOW ? "<span>+" + (L.length - SHOW) + "</span>" : "") + "</span>" : ""; },
    watch: (f) => { eyes.add(f); return () => eyes.delete(f); }, cuts: cuts(m).map((c) => Object.assign({}, TABLE, c)), tabs: [{ key: "list", label: m.name, icon: "table" }],
    rowTitle: (row) => text(row, "이름"), rowSub: (row) => text(row, "묶음"), rowIcon: () => ({ icon: m.icon, tone }), expand: () => false, aside: info, item: Object.assign({ tabs: [] }, info),
  };
}
