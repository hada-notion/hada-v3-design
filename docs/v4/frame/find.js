// 전체 검색창 — 상단바의 찾기 칸(findBtn)과 그 자리에 뜨는 창(finder). 무엇을 찾는지 · 어디로 가는지는 모른다.
//   findBtn() → 글(눌림 이름 find) · finder({ start() → 묶음들(글이 비었을 때), ask(글, 묶음 열쇠, 줄 수) → Promise{ why, groups }, go(줄) }) → { open(단추 요소), close(), on() 떠 있나 }
//     묶음 = { kind, label, total, rows [{ t, s, r, icon, face }] }(server/search.mjs)
//   ↑ ↓ 로 고르고 Enter 로 엶(찾는 중에 누르면 찾은 뒤 맨 위 것을 엶) · Esc = 글 지움 → 닫음 · 바깥을 누르면 닫음 · 휴대폰은 화면 가득
import { css, esc, put, style } from "../core/dom.js?v=89ed68c6";
import { avatar } from "../icons/avatar.js?v=89ed68c6";
import { icon } from "../icons/icon.js?v=89ed68c6";
import { findInput } from "../inputs/find/draw.js?v=89ed68c6";
import { marks } from "../server/search.mjs?v=89ed68c6";
export const findBtnCss = css`
.fi-b{box-sizing:border-box;flex:0 1 var(--크기-440);min-width:0;height:var(--크기-36);display:flex;align-items:center;gap:var(--간격-기본);padding:0 var(--간격-기본) 0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:var(--회색-2);color:var(--회색-6);font-size:var(--글자꼴-본문-크기);cursor:text}
.fi-b svg{flex:none}
.fi-b span{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fi-b kbd{flex:none;padding:var(--간격-2) var(--간격-6);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;font-size:var(--글자-12)}
:is([data-vw="phone"],[data-vw="tablet"]) .fi-b{flex:none;width:var(--크기-36);padding:0;justify-content:center;background:transparent;color:var(--회색-8);cursor:pointer}
:is([data-vw="phone"],[data-vw="tablet"]) .fi-b>:not(svg){display:none}
:is([data-vw="phone"],[data-vw="tablet"]) .fi-b svg{width:var(--크기-20);height:var(--크기-20)}
:is([data-vw="phone"],[data-vw="tablet"]) .fi-b+.tb-gap{display:none}
`;
const boxCss = css`
.fi{position:fixed;inset:auto;margin:0;padding:0;border:0;box-sizing:border-box;width:min(var(--창폭-기본),calc(100vw / var(--hz,1) - 2 * var(--간격-묶음)));max-height:min(calc(100vh / var(--hz,1) - 2 * var(--틀-상단)),var(--창폭-기본));flex-direction:column;border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:var(--그림자-메뉴);color:var(--회색-9);font-family:var(--글꼴-기본);font-size:var(--글자꼴-본문-크기);overflow:hidden}
.fi:popover-open{display:flex}
.fi-i{flex:none;display:flex;align-items:center;height:var(--크기-44);border-bottom:var(--선-구분)}
.fi-c{display:none;height:100%;padding:0 var(--간격-묶음);border:0;background:transparent;font:inherit;color:var(--회색-7)}
.fi-l{flex:1;min-height:0;overflow:auto;padding:var(--간격-기본)}
.fi-h{display:flex;justify-content:space-between;padding:var(--간격-칸여백) var(--간격-칸여백) var(--간격-붙임);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-6)}
.fi-r{box-sizing:border-box;width:100%;min-height:var(--크기-36);display:flex;align-items:center;gap:var(--간격-기본);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:inherit;text-align:left;white-space:nowrap;cursor:pointer}
.fi-r[aria-selected="true"]{background:var(--강조-연한바탕)}
.fi-r svg{flex:none;color:var(--회색-6)}
.fi-r>b,.fi-r small{min-width:0;overflow:hidden;text-overflow:ellipsis}
.fi-r>b{flex:0 1 auto;font-weight:inherit}
.fi-r small{flex:0 4 auto;font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6)}
.fi-r small.r{margin-left:auto}
.fi-r.more{color:var(--회색-6)}
.fi-r mark{background:none;color:var(--강조);font-weight:var(--굵기-600)}
.fi-s{padding:var(--간격-묶음) var(--간격-칸여백);color:var(--회색-6)}
.fi-k{flex:none;display:flex;gap:var(--간격-묶음);padding:var(--간격-기본) var(--간격-틀);border-top:var(--선-구분);font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6)}
[data-vw="phone"] .fi{inset:0;width:auto;height:auto;max-height:none;border-radius:0;box-shadow:none}
[data-vw="phone"] .fi-i{height:var(--틀-상단)}
[data-vw="phone"] .fi-c{display:block}
[data-vw="phone"] .fi-r{min-height:var(--크기-44)}
[data-vw="phone"] .fi-k{display:none}
`;
const WAIT = 250, FIRST = 5, MORE = 20, LONG = 30;   /* 치기를 멈춘 뒤 찾기까지(ms) · 묶음마다 처음 줄 수 · 더 보기 줄 수(서버 끝) · 서버가 받는 글자 수 */
export const findBtn = () => '<button type="button" class="fi-b" data-part="전체 검색" data-act="find" aria-haspopup="dialog" aria-label="전체 검색" title="전체 검색 (Ctrl+K)">' + icon("search", 16, 2) + "<span>학생 · 클래스 · 직원 · 메뉴 찾기</span><kbd>Ctrl K</kbd></button>";
export function finder(o) {
  let el = null, close = null;
  function open(btn) {
    if (el) return; style(boxCss);
    const back = document.activeElement; let G = [], q = "", msg = "", at = 0, turn = 0, timer = 0, busy = false, fast = false;
    el = document.createElement("div"); el.className = "fi"; el.setAttribute("popover", "manual"); el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "전체 검색");
    el.innerHTML = '<div class="fi-i"></div><div class="fi-l" role="listbox" aria-label="찾은 것"></div><div class="fi-k"><span>↑↓ 고르기</span><span>Enter 열기</span><span>Esc 닫기</span></div>'; document.body.appendChild(el); el.showPopover();
    const list = el.children[1], seat = () => { const r = btn.isConnected && btn.getBoundingClientRect(); if (document.documentElement.dataset.vw === "phone" || !r) return el.removeAttribute("style"); el.style.top = Math.round(r.top) + "px"; el.style.left = Math.round(Math.max(0, Math.min(r.left + (r.width - el.offsetWidth) / 2, window.innerWidth - el.offsetWidth))) + "px"; };
    const items = () => G.flatMap((g) => g.rows.concat(g.kind && g.total > g.rows.length && g.rows.length < MORE ? [{ more: g }] : []));
    const word = (t) => marks(t, q).map(([x, on]) => (on ? "<mark>" + esc(x) + "</mark>" : esc(x))).join("");
    function draw(keep) {
      let n = 0; const line = (cls, body) => '<button type="button" role="option" tabindex="-1" class="fi-r' + cls + '" id="fi-' + n + '" data-n="' + n + '" aria-selected="' + (n++ === at) + '">' + body + "</button>"; if (!keep) at = 0;
      put(list, (msg ? '<div class="fi-s" role="status">' + esc(msg) + "</div>" : "") + G.map((g) => '<div class="fi-h"><span>' + esc(g.label) + "</span>" + (g.kind ? "<span>" + g.total + "</span>" : "") + "</div>" + g.rows.map((r) => line("", (r.face ? avatar(r.face) : icon(r.icon, 16, 2)) + "<b>" + word(r.t) + "</b>" + (r.s ? "<small>" + word(r.s) + "</small>" : "") + (r.r ? '<small class="r">' + word(r.r) + "</small>" : ""))).join("") + (g.kind && g.total > g.rows.length && g.rows.length < MORE ? line(" more", icon("down", 16, 2) + "더 보기") : "")).join(""));
      const inp = el.querySelector("input"); if (items().length) inp.setAttribute("aria-activedescendant", "fi-" + at); else inp.removeAttribute("aria-activedescendant");
    }
    const move = (n) => { const L = items().length; if (!L) return; at = (n + L) % L; draw(true); list.querySelector("#fi-" + at).scrollIntoView({ block: "nearest" }); };
    async function seek() { const my = ++turn; if (!q) { busy = false; G = o.start(); msg = ""; return draw(); } if (!G.length) { msg = "찾는 중"; draw(); } const r = await o.ask(q, "", FIRST); if (my !== turn) return; G = r.groups; msg = r.why || (G.length ? "" : "'" + q + "'에 맞는 것이 없습니다"); list.scrollTop = 0; busy = false; draw(); if (fast) { fast = false; pick(0); } }
    async function more(g) { const my = turn, r = await o.ask(q, g.kind, MORE); if (my !== turn) return; if (r.why) msg = r.why; else G = G.map((x) => (x === g ? r.groups[0] || x : x)); draw(true); }
    const pick = (n) => { const x = items()[n]; if (!x) return; if (x.more) return void more(x.more); close(); o.go(x); };
    close = (focus) => { turn++; clearTimeout(timer); window.removeEventListener("resize", seat); document.removeEventListener("pointerdown", away, true); el.remove(); el = close = null; if (focus && back && back.isConnected) back.focus({ preventScroll: true }); };
    const away = (e) => { if (!el.contains(e.target)) close(); };
    const inp = findInput(el.firstChild, { v: "", label: "전체 검색", ph: "학생 · 클래스 · 직원 · 학교 · 기록 · 메뉴 찾기", bar: false }, (e) => { if (e.t === "close") return close(true); const v = e.v.trim().slice(0, LONG); if (v === q) return; q = v; turn++; clearTimeout(timer); busy = true; fast = false; if (q) timer = setTimeout(seek, WAIT); else { G = []; seek(); } });
    el.firstChild.insertAdjacentHTML("afterbegin", icon("search", 16, 2)); el.firstChild.insertAdjacentHTML("beforeend", '<button type="button" class="fi-c">닫기</button>');
    el.querySelector(".fi-c").onclick = () => close(true);
    el.addEventListener("keydown", (e) => { if (e.isComposing || e.keyCode === 229) return; const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); move(at + d); } else if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); if (busy) fast = true; else pick(at); } });
    list.addEventListener("pointermove", (e) => { const b = e.target.closest(".fi-r"); if (b && +b.dataset.n !== at) { at = +b.dataset.n; draw(true); } });
    list.addEventListener("mousedown", (e) => e.preventDefault()); list.addEventListener("click", (e) => { const b = e.target.closest(".fi-r"); if (b) pick(+b.dataset.n); });
    window.addEventListener("resize", seat); document.addEventListener("pointerdown", away, true); seek(); seat(); inp.focus();
  }
  return { open, close: () => { if (close) close(); }, on: () => !!el };
}
