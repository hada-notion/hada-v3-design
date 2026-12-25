// 환경 설정 화면 — 메뉴 구성의 항목(items)을 묶음대로 정보 줄(info/rows.js: 이름 | 값)로 그림. 고르면 바로 저장, 학원 · 계정 값은 창구 env · setEnv, 기기 값은 이 브라우저. wait 인 항목은 보이지 않음
// 첫 줄 = 학원 색: 하다 기본 · 기본 10색 · 학원이 더한 색 · 새 색. 고르면 화면 전체에 입고, 단추 · 탭 · 줄이 어떻게 보이는지 줄 아래에 팝업으로 보여 줌(대표 261224)
//   skinView(host, spec, env): spec = { group, skin: { m 메뉴 구성, call 창구 } } — viewSet 과 같은 약속(show · left · editing · back · destroy)
// 모양 원본: 이전 화면의 설정 › 환경 설정(tools/gen-settings-vals.js · parts/form-methods.js) · 견본 = tools/parts/values 의 '스킨' 시안(261213)
import { css, esc, on, put, style } from "../core/dom.js?v=4afc802b";
import { env as SET } from "../frame/env.js?v=4afc802b";
import { skin } from "../frame/skin.js?v=4afc802b";
import { infoRows } from "../info/rows.js?v=4afc802b";
import { hint } from "../inputs/color/draw.js?v=4afc802b";
import { adder, own } from "../inputs/color/own.mjs?v=4afc802b";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=4afc802b";
import { optionLists } from "../server/options.mjs?v=4afc802b";
import { say } from "../server/rows.mjs?v=4afc802b";
import { inputOf } from "./inputs.js?v=4afc802b";

const skinCss = css`
.sk{position:absolute;inset:0;overflow:auto;box-sizing:border-box;padding:var(--간격-틀)}
.sk-s{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-묶음);color:var(--강조);font-weight:var(--굵기-600)}
.sk-s>*{display:flex;align-items:center;height:var(--크기-32);padding:0 var(--간격-칸여백);border-radius:var(--모서리-4)}
.sk-s>.on{background:var(--강조);color:var(--강조-위글자)}
.sk-s>.down{background:var(--강조-누름);color:var(--강조-위글자)}
.sk-s>.line{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.sk-s>.tab{border-radius:0;box-shadow:inset 0 calc(var(--선-굵게) * -1) 0 var(--강조)}
.sk-n{padding-top:var(--간격-기본);font-size:var(--글자-12);color:var(--회색-6)}
.sk-s>.row{background:var(--강조-연한바탕)}
`;
const SEE = [["on", "저장"], ["down", "누른 모양"], ["line", "추가"], ["tab", "고른 탭"], ["row", "고른 줄"]].map(([k, t]) => '<span class="' + k + '">' + t + "</span>").join("");
export function skinView(host, spec, env) {
  [pageCss, skinCss].forEach(style); const { m, call } = spec.skin; let fold = false, dead = false, info = null;
  host.innerHTML = '<div class="vs">' + pageFrame() + "</div>"; const body = host.querySelector(".pg-body"), head = () => put(host.querySelector('[data-pslot="head"]'), pageHead({ path: [{ label: spec.group, up: true }, { label: m.name }], fold, icon: m.icon, tone: m.tone || ["강조-연함", "강조-진함"], title: m.name, help: m.help, row: "" }));
  body.innerHTML = '<div class="sk"></div>'; const box = body.firstChild, OPT = optionLists(call);
  const items = (m.items || []).filter((x) => !x.wait), at = (k) => items.find((x) => x.key === k), BASE = "하다 기본", SKIN = "accent_color";
  /* 고를 색 = 이름 · 색코드. 이름이 없는 저장 값은 코드 그대로 한 줄 */
  const colors = () => { const L = [{ n: BASE, hex: skin.base() }].concat(skin.ten(), own()), now = skin.now(); return now && !L.some((x) => x.hex === now) ? L.concat({ n: now, hex: now }) : L; };
  const colorNow = () => (skin.now() ? colors().slice(1).find((x) => x.hex === skin.now()).n : BASE);
  const colorRow = () => ({ key: SKIN, label: "학원 색", input: "색", req: true, solid: true, fixed: [], more: colors, presets: hint(), addable: !!adder(), add: adder() });
  const row = (x) => ({ key: x.key, label: x.name, input: "고르기", req: true, opts: x.opts.map(([v, t]) => ({ v, t, c: "없음" })), ro: x.scope === "기기" || SET.ready() ? "" : "아직 읽지 못한 값입니다" });
  function draw() {
    if (info) info.destroy(); const G = [...new Set(items.map((x) => x.group))].map((g) => ({ title: g, rows: items.filter((x) => x.group === g).map(row), subs: [] })); if (!G.length) G.push({ title: m.name, rows: [], subs: [] });
    G[0].rows.unshift(colorRow());
    info = infoRows(box, { groups: G, value: (k) => (k === SKIN ? colorNow() : SET.of(at(k))), save: (k, v) => (k === SKIN ? wear(v) : setEnv(k, v)), notice: env.notice, input: (h, io, cb) => inputOf(io).open(h, io, cb) });
  }
  const done = (r) => { if (!r.ok) env.notice(say(r.why)); if (!dead) info.refresh(); };
  function setEnv(k, v) { if (v !== SET.of(at(k))) SET.put(call, at(k), v).then(done); }
  function wear(n) {
    const v = n === BASE ? "" : (colors().find((x) => x.n === n) || { hex: "" }).hex; if (v === skin.now()) return; const saved = skin.put(call, v), W = skin.was(), from = box.querySelector(".if-v");
    helpPop(from, "", '<div class="sk-s">' + SEE + "</div>" + (W ? '<div class="sk-n">흰 글자가 읽히도록 ' + esc(W.was) + " 을 " + esc(W.강조) + " 로 진하게 보여 줍니다</div>" : ""));
    saved.then((r) => { const pop = from.nextElementSibling; if (!r.ok && pop) pop.remove(); done(r); });
  }
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); }, help: (el) => helpPop(el, m.help) }); head(); draw();
  Promise.all([items.length ? SET.read(call) : { ok: true }, call({ op: "slice", name: "옵션항목" }).then((r) => { if (r.ok) OPT.take(r.rows); return r; })]).then((L) => { if (dead) return; L.filter((r) => !r.ok).slice(0, 1).forEach((r) => env.notice(say(r.why))); draw(); });
  return { show() { info.refresh(); }, left: () => 0, editing: () => info.editing(), back() {}, destroy() { dead = true; info.destroy(); host.innerHTML = ""; } };
}
