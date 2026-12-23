// 환경 설정 화면 — 학원 색 아래에 메뉴 구성의 항목(items)을 묶음대로 이어 그림: 누르면 바로 저장, 학원 · 계정 값은 창구 env · setEnv, 기기 값은 이 브라우저. wait 인 항목은 보이지 않음
// 학원 색 고르기: 하다 기본 · 정해진 10색 · 직접 고르기. 누르면 바로 화면 전체에 입고 저장된다. viewSet 과 같은 약속(show · left · editing · back · destroy)
//   skinView(host, spec, env): spec = { group, skin: { m 메뉴 구성, call 창구 } }
// 모양 원본: tools/parts/values 의 '스킨' 시안(261213) — 색 단추 줄 + 견본 상자
import { css, esc, on, put, style } from "../core/dom.js?v=40ddee9a";
import { env as SET } from "../frame/env.js?v=40ddee9a";
import { skin } from "../frame/skin.js?v=40ddee9a";
import { icon } from "../icons/icon.js?v=40ddee9a";
import { colorInput } from "../inputs/color/draw.js?v=40ddee9a";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=40ddee9a";
import { say } from "../server/rows.mjs?v=40ddee9a";

const skinCss = css`
.sk{position:absolute;inset:0;overflow:auto;box-sizing:border-box;padding:var(--간격-묶음) var(--간격-틀);display:flex;flex-direction:column;gap:var(--간격-묶음)}
.sk>*{flex:none;box-sizing:border-box;max-width:var(--창폭-넓은)}
.sk-h{font-weight:var(--굵기-700)}
.sk-h small{display:block;padding-top:var(--간격-붙임);font-size:var(--글자-12);font-weight:var(--굵기-400);color:var(--회색-6)}
.sk-l{display:flex;flex-wrap:wrap;gap:var(--간격-기본)}
.sk-b{height:var(--크기-36);margin:0;padding:0 var(--간격-칸여백) 0 var(--간격-기본);display:flex;align-items:center;gap:var(--간격-기본);border:0;border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:inset 0 0 0 var(--선-1) var(--회색-3);font:inherit;color:var(--회색-9);cursor:pointer}
.sk-b:hover{background:var(--회색-2)}
.sk-b[aria-pressed="true"]{box-shadow:inset 0 0 0 var(--선-굵게) var(--회색-9);font-weight:var(--굵기-700)}
.sk-b i{width:var(--크기-20);height:var(--크기-20);border-radius:var(--모서리-4);background:var(--bg)}
.sk-e,.sk-g{display:flex;flex-direction:column;gap:var(--간격-묶음)}
.sk-g{border-top:var(--선-구분);padding-top:var(--간격-묶음)}
.sk-i{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-기본) var(--간격-묶음)}
.sk-t{flex:1 1 var(--크기-200)}
.sk-t small{display:block;padding-top:var(--간격-붙임);font-size:var(--글자-12);color:var(--회색-6)}
.sk-g .sk-b{padding:0 var(--간격-칸여백)}
.sk-o{display:flex;align-items:center;gap:var(--간격-칸여백);color:var(--회색-6)}
.sk-o>div{position:relative;width:var(--크기-200);border-radius:var(--모서리-4);box-shadow:inset 0 0 0 var(--선-1) var(--회색-3);color:var(--회색-9)}
.sk-n{font-size:var(--글자-12);color:var(--회색-6)}
.sk-n:empty{display:none}
.sk-s{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-묶음);padding:var(--간격-틀);border:var(--선-구분);border-radius:var(--모서리-4);color:var(--강조);font-weight:var(--굵기-600)}
.sk-s>*{display:flex;align-items:center;height:var(--크기-32);padding:0 var(--간격-칸여백);border-radius:var(--모서리-4)}
.sk-s>.on{background:var(--강조);color:var(--강조-위글자)}
.sk-s>.down{background:var(--강조-누름);color:var(--강조-위글자)}
.sk-s>.line{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.sk-s>.tab{border-radius:0;box-shadow:inset 0 calc(var(--선-굵게) * -1) 0 var(--강조)}
.sk-s>.row{background:var(--강조-연한바탕)}
`;
const SEE = [["on", "저장"], ["down", "누른 모양"], ["line", "추가"], ["tab", "고른 탭"], ["row", "고른 줄"]].map(([k, t]) => '<span class="' + k + '">' + t + "</span>").join("");
export function skinView(host, spec, env) {
  [pageCss, skinCss].forEach(style); const { m, call } = spec.skin; let fold = false, dead = false;
  host.innerHTML = '<div class="vs">' + pageFrame() + "</div>"; const body = host.querySelector(".pg-body"), head = () => put(host.querySelector('[data-pslot="head"]'), pageHead({ path: [{ label: spec.group }, { label: m.name }], fold, icon: m.icon, tone: m.tone || ["강조-연함", "강조-진함"], title: m.name, help: m.help, row: "" }));
  body.innerHTML = '<div class="sk"><div class="sk-h">학원 색<small>단추 · 고른 자리 · 링크 · 로그인 화면이 이 색으로 바뀝니다. 모든 관과 직원에게 같이 보입니다</small></div><div class="sk-l"></div><div class="sk-o">직접 고르기<div></div></div><div class="sk-n" role="status"></div><div class="sk-s" aria-hidden="true">' + SEE + "</div></div>";
  const [, list, own, note] = body.firstChild.children;
  const WHO = { 학원: "모든 관과 직원에게 같이 적용", 계정: "내 계정에만 적용", 기기: "이 기기에만 적용" }, items = (m.items || []).filter((x) => !x.wait), groups = [...new Set(items.map((x) => x.group))], envEl = document.createElement("div"); envEl.className = "sk-e"; body.firstChild.append(envEl);
  function envDraw() {
    put(envEl, groups.map((g) => '<section class="sk-g"><div class="sk-h">' + esc(g) + "</div>" + items.filter((x) => x.group === g).map((x) => '<div class="sk-i"><div class="sk-t">' + esc(x.name) + "<small>" + esc(x.note + " · " + WHO[x.scope]) + '</small></div><div class="sk-l" role="group" aria-label="' + esc(x.name) + '">' + x.opts.map(([v, t]) => '<button type="button" class="sk-b" data-env="' + x.key + '" data-v="' + v + '" aria-pressed="' + (v === SET.of(x)) + '"' + (x.scope !== "기기" && !SET.ready() ? " disabled" : "") + ">" + esc(t) + "</button>").join("") + "</div></div>").join("") + "</section>").join(""));
  }
  const sayNo = (r) => { if (!r.ok) env.notice(say(r.why)); if (!dead) envDraw(); };
  function setEnv(x, v) { if (v === SET.of(x)) return; const done = SET.put(call, x, v); envDraw(); done.then(sayNo); }
  envEl.addEventListener("click", (e) => { const b = e.target.closest("[data-env]"); if (b) setEnv(items.find((x) => x.key === b.dataset.env), b.dataset.v); });
  function paint() {
    const T = [{ n: "하다 · 기본", hex: "" }].concat(skin.ten()), now = skin.now(), W = skin.was(), mine = !T.some((x) => x.hex === now);
    put(list, T.map((x) => '<button type="button" class="sk-b" data-sk="' + x.hex + '" aria-pressed="' + (x.hex === now) + '"><i style="--bg:' + (x.hex || "var(--파랑-7)") + '"></i>' + esc(x.n) + "</button>").join(""));
    note.textContent = W ? "흰 글자가 읽히도록 " + W.was + " 을 " + W.강조 + " 로 진하게 보여 줍니다" : "";
    inp.send({ type: "set", v: mine ? now : "" });
  }
  function pick(v) { if (v === skin.now()) return; const done = skin.put(call, v); paint(); done.then((r) => { if (!r.ok) env.notice(say(r.why)); if (!dead) paint(); }); }
  const inp = colorInput(own.lastChild, { kind: "직접", label: "학원 색 직접", v: "", fixedHex: skin.ten().map((x) => x.hex) }, (f) => { if (f.t === "save") pick(f.v); });
  own.lastChild.addEventListener("click", () => inp.open());
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-sk]"); if (b) pick(b.dataset.sk); });
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); }, help: (el) => helpPop(el, m.help) }); head();
  if (items.length) { envDraw(); SET.read(call).then(sayNo); }
  return { show() { paint(); }, left: () => 0, editing: () => false, back() {}, destroy() { dead = true; inp.destroy(); host.innerHTML = ""; } };
}
