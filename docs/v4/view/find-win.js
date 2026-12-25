// 찾아서 고르는 작은 창 — 치면 바깥에서 찾아 온 줄이 아래에 나오고, 하나를 누르면 그것으로 이어진다. 무엇을 찾는지는 모른다.
//   findWin(home, { title, ph, min 찾기 시작할 글자 수, find(글) → Promise{ why, rows [{ t, s 작은 글, no 고를 수 없는 까닭 }] }, pick(줄), own() 직접 적기, notice, flat · over = subWin 과 같음(over 는 골라서 다음으로 갈 때는 안 부름) }) → subWin 과 같음
//   Enter = 바로 찾기, ↑ ↓ 로 줄을 옮기고 Enter 로 고름
import { css, esc, put, style } from "../core/dom.js?v=c6384263";
import { findInput } from "../inputs/find/draw.js?v=c6384263";
import { subWin } from "./sub-win.js?v=c6384263";

const findWinCss = css`
.fw-i{display:flex;align-items:center;height:var(--크기-36);border:var(--선-테두리);border-radius:var(--모서리-4)}
.fw-i:focus-within{border-color:var(--강조)}
.fw-l{max-height:var(--크기-320);margin-top:var(--간격-기본);overflow:auto}
.fw-r{box-sizing:border-box;width:100%;padding:var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:var(--회색-9);text-align:left;cursor:pointer}
.fw-r:hover,.fw-r:focus{background:var(--바탕-종이);outline:none}
.fw-r.no{color:var(--회색-6);cursor:default}
.fw-r span,.fw-s{display:block;font-size:var(--글자-12);color:var(--회색-6)}
.fw-s{padding:var(--간격-기본)}
`;
const WAIT = 400;   /* 치기를 멈춘 뒤 찾기까지(ms) */
export function findWin(home, o) {
  style(findWinCss); let rows = [], turn = 0, timer = 0, last = "", w = null, on = false;
  const body = (host) => {
    host.innerHTML = '<div class="fw-i"></div><div class="fw-l" role="status"></div>'; const [top, list] = host.children;
    const draw = (msg) => put(list, rows.map((r, n) => '<button type="button" class="fw-r' + (r.no ? " no" : "") + '" data-n="' + n + '">' + esc(r.t) + "<span>" + esc([r.no, r.s].filter(Boolean).join(" · ")) + "</span></button>").join("") + (msg ? '<div class="fw-s">' + esc(msg) + "</div>" : ""));
    async function seek(q) {
      clearTimeout(timer); if (q === last) return; last = q; const my = ++turn; rows = []; if (q.length < o.min) return draw(q ? o.min + "글자부터 찾습니다" : ""); draw("찾는 중");
      const r = await o.find(q); if (my !== turn) return; rows = r.rows; draw(r.why || (rows.length ? "" : "찾은 것이 없습니다 · 아래에서 직접 적어 주세요"));
    }
    const inp = findInput(top, { v: "", label: o.title, ph: o.ph, bar: false }, (e) => { if (e.t === "text" && !e.typing) { clearTimeout(timer); timer = setTimeout(() => seek(e.v.trim()), WAIT); } });
    const B = () => [...list.querySelectorAll(".fw-r")];
    host.addEventListener("keydown", (e) => { if (e.isComposing) return; const at = B().indexOf(document.activeElement); if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = B()[at + (e.key === "ArrowDown" ? 1 : -1)]; if (n) n.focus(); else if (at === 0) inp.focus(); } else if (e.key === "Enter" && at < 0) { e.preventDefault(); seek(host.querySelector("input").value.trim()); } });
    list.addEventListener("click", (e) => { const b = e.target.closest(".fw-r"), r = b && rows[b.dataset.n]; if (!r) return; if (r.no) return o.notice(r.no); on = true; w.close(); o.pick(r); });
    return { editing: () => false, refresh() {}, focus: inp.focus, destroy() { turn++; clearTimeout(timer); } };
  };
  w = subWin(home, { title: o.title, body, flat: o.flat, over() { if (!on && o.over) o.over(); }, notice: o.notice, done: { label: "직접 적기", run() { w.close(); o.own(); } } }); return w;
}
