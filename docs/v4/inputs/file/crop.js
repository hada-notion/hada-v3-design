// 사진 자르기 창 — 고른 그림을 끌어 자리를 맞추고 막대로 크기를 정해, 보이는 틀만큼 네모로 잘라 준다. 무엇의 사진인지 모른다.
//   crop(그림 파일, { round 동그란 틀(사람) — 없으면 네모(로고 · 도장: 그림이 다 들어올 때까지 줄일 수 있음) }) → Promise(잘린 그림 Blob · 취소 = null · 읽지 못하면 거절)
//   끌기 · 화살표 = 자리, 막대 · 휠 · + − = 크기, Enter = 저장, Esc = 취소
// 셈은 crop.mjs, 창의 꼴은 되묻는 창(core/ask.js)과 같음. 대표 261225 "정사각형이나 원 모양으로 · 높이나 위치 조정, 자르기도"
import { css, style } from "../../core/dom.js?v=d7a417d5";
import { askCss } from "../../core/ask.js?v=d7a417d5";
import { icon } from "../../icons/icon.js?v=d7a417d5";
import * as C from "./crop.mjs?v=d7a417d5";
export const cropCss = css`
.cr-s{position:relative;height:var(--크기-320);overflow:hidden;border-radius:var(--모서리-4);background:var(--회색-2);display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;outline:none;user-select:none}
.cr-s:active{cursor:grabbing}
.cr-f{background:var(--회색-1);position:relative;flex:none;width:var(--크기-240);height:var(--크기-240)}
.cr-f img{position:absolute;max-width:none;pointer-events:none}
.cr-m{position:absolute;inset:0;border-radius:var(--모서리-4);box-shadow:0 0 0 var(--크기-320) var(--그림자-회색9-32),0 0 0 var(--선-1) var(--회색-1);pointer-events:none}
.cr-m.rd{border-radius:50%}
.cr-s:focus-visible .cr-m{box-shadow:0 0 0 var(--크기-320) var(--그림자-회색9-32),0 0 0 var(--선-1) var(--강조)}
.cr-z{display:flex;align-items:center;gap:var(--간격-칸여백);font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6)}
.cr-z input{flex:1;min-width:0;height:var(--크기-28);margin:0;accent-color:var(--강조);cursor:pointer}
`;
const MOST = 800, TYPE = "image/jpeg", STEP = 0.02, TURN = 1.1, FINE = 100;
export async function crop(file, o) {
  style(askCss); style(cropCss); o = o || {};
  const src = URL.createObjectURL(file), img = new Image(); img.alt = ""; img.src = src;
  try { await img.decode(); } catch (e) { URL.revokeObjectURL(src); throw e; }
  let s = C.start(img.naturalWidth, img.naturalHeight, !o.round);
  const el = document.createElement("div"), was = document.activeElement; el.className = "ak";
  el.innerHTML = '<div class="ak-w" role="dialog" aria-modal="true" aria-label="사진 자르기"><div class="ak-t">사진 자르기</div><div class="ak-s">사진을 끌어 위치를 맞추고, 막대로 크기를 조정합니다</div>'
    + '<div class="cr-s" tabindex="0" role="group" aria-label="사진 위치"><div class="cr-f"><div class="cr-m' + (o.round ? " rd" : "") + '"></div></div></div>'
    + '<label class="cr-z">크기<input type="range" aria-label="사진 크기" min="' + s.min * FINE + '" max="' + C.MAX * FINE + '" step="1"></label>'
    + '<div class="ak-f"><button type="button" class="ak-b">' + icon("x", 16, 2) + '취소</button><button type="button" class="ak-b ok">' + icon("check", 16, 2) + "저장</button></div></div>";
  const stage = el.querySelector(".cr-s"), frame = el.querySelector(".cr-f"), bar = el.querySelector("input"), [no, ok] = el.querySelectorAll(".ak-b"); frame.prepend(img);
  const paint = () => { const b = C.box(s); for (const [k, v] of [["left", b.x], ["top", b.y], ["width", b.w], ["height", b.h]]) img.style[k] = v * 100 + "%"; bar.value = s.k * FINE; };
  const set = (n) => { s = n; paint(); };
  const cut = () => new Promise((yes, bad) => {
    const n = C.out(s, MOST), b = C.box(s), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = n;
    g.fillStyle = "white"; g.fillRect(0, 0, n, n); g.drawImage(img, b.x * n, b.y * n, b.w * n, b.h * n); c.toBlob((x) => (x ? yes(x) : bad(new Error("cut"))), TYPE, 0.92);
  });
  document.body.appendChild(el); el.setAttribute("popover", "manual"); el.showPopover(); paint(); stage.focus({ preventScroll: true });
  return new Promise((done, bad) => {
    const end = () => { el.remove(); URL.revokeObjectURL(src); if (was && was.isConnected) was.focus({ preventScroll: true }); }, quit = () => { end(); done(null); }, save = () => cut().then((x) => { end(); done(x); }, (e) => { end(); bad(e); });
    let at = null; const width = () => frame.getBoundingClientRect().width;   /* 화면 배율이 달라도 틀에 견준 비율로 셈 */
    stage.onpointerdown = (e) => { at = [e.clientX, e.clientY]; try { stage.setPointerCapture(e.pointerId); } catch (x) { /* 이미 뗀 손가락 */ } };
    stage.onpointermove = (e) => { if (!at) return; const w = width(); set(C.move(s, (e.clientX - at[0]) / w, (e.clientY - at[1]) / w)); at = [e.clientX, e.clientY]; };
    stage.onpointerup = stage.onpointercancel = () => { at = null; };
    stage.addEventListener("wheel", (e) => { e.preventDefault(); set(C.zoom(s, s.k * (e.deltaY < 0 ? TURN : 1 / TURN))); }, { passive: false });
    bar.oninput = () => set(C.zoom(s, bar.value / FINE)); no.onclick = quit; ok.onclick = save;
    el.addEventListener("keydown", (e) => {
      e.stopPropagation(); const A = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key], L = [stage, bar, no, ok];
      if (e.key === "Escape") { e.preventDefault(); quit(); }
      else if (e.key === "Enter" && e.target !== no) { e.preventDefault(); save(); }
      else if (e.key === "Tab") { e.preventDefault(); L[(L.indexOf(document.activeElement) + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); }
      else if (e.target === stage && A) { e.preventDefault(); set(C.move(s, A[0], A[1])); }
      else if (e.target === stage && ["+", "=", "-"].includes(e.key)) { e.preventDefault(); set(C.zoom(s, s.k * (e.key === "-" ? 1 / TURN : TURN))); }
    });
  });
}
