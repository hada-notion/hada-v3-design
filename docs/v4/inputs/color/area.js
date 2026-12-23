// 색 영역 — 색 영역 · 색상 막대 · R G B. 색 추가(이름 붙이는 색)와 직접 고르기(색코드 값)가 같이 쓴다. 값의 저장 · 검사는 모른다.
//   colorArea(box, 끌 때 부르는 함수(색코드)) → { set(색코드) 밖에서 바꿈 }
// 모양 · 동작 원본: tools/menus/parts/grid-lib.js colorPickInit(색 영역 140 · 막대 12 · 손잡이 14/16 · 견본 30 · R G B 칸)
import { css, style } from "../../core/dom.js?v=2a351aac";
import { fromHsv, toHsv } from "./logic.mjs?v=2a351aac";

export const areaCss = css`
.ca{display:flex;flex-direction:column;gap:var(--간격-칸여백);user-select:none}
.ca-sv{position:relative;height:calc(var(--크기-112) + var(--크기-28));border-radius:var(--모서리-4);cursor:crosshair;touch-action:none;background:linear-gradient(to top,black,transparent),linear-gradient(to right,white,var(--hue))}
.ca-k{position:absolute;box-sizing:border-box;width:var(--크기-16);height:var(--크기-16);margin:calc(var(--크기-16) / -2) 0 0 calc(var(--크기-16) / -2);border:var(--선-굵게) solid var(--회색-1);border-radius:var(--모서리-원);box-shadow:0 0 0 var(--선-1) var(--회색-5);pointer-events:none}
.ca-r{display:flex;align-items:center;gap:var(--간격-칸여백)}
.ca-sw{flex:none;width:var(--크기-30);height:var(--크기-30);border-radius:var(--모서리-4);background:var(--now);box-shadow:inset 0 0 0 var(--선-1) var(--그림자-검정-08)}
.ca-h{position:relative;flex:1;height:var(--간격-12);border-radius:var(--모서리-4);cursor:pointer;touch-action:none;background:linear-gradient(to right,red,yellow,lime,aqua,blue,magenta,red)}
.ca-h .ca-k{top:50%}
.ca-n{display:flex;gap:var(--간격-기본)}
.ca-n label{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:var(--간격-붙임);font-size:var(--글자-12);color:var(--회색-6)}
.ca-n input{box-sizing:border-box;width:100%;height:var(--크기-30);padding:0;border:var(--선-구분);border-radius:var(--모서리-4);background:var(--바탕-종이);font:inherit;font-size:var(--글자-14);font-weight:var(--굵기-600);text-align:center;color:var(--회색-9);outline:none}
.ca-n input:focus{border-color:var(--강조)}
`;
export function colorArea(box, cb) {
  style(areaCss);
  box.className = "ca";
  box.innerHTML = '<div class="ca-sv"><i class="ca-k"></i></div><div class="ca-r"><span class="ca-sw"></span><div class="ca-h"><i class="ca-k"></i></div></div><div class="ca-n">' + ["R", "G", "B"].map((k) => '<label><input type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="' + k + '">' + k + "</label>").join("") + "</div>";
  const sv = box.firstChild, hu = box.querySelector(".ca-h"), N = [...box.querySelectorAll("input")];
  let c = [0, 0, 1], now = fromHsv(...c);
  function paint() {
    box.style.setProperty("--hue", fromHsv(c[0], 1, 1)); box.style.setProperty("--now", now);
    sv.firstChild.style.left = c[1] * 100 + "%"; sv.firstChild.style.top = (1 - c[2]) * 100 + "%"; hu.firstChild.style.left = (c[0] / 360) * 100 + "%";
    N.forEach((n, i) => { if (document.activeElement !== n) n.value = parseInt(now.slice(1 + i * 2, 3 + i * 2), 16); });
  }
  const move = (h, s, v) => { c = [h, s, v]; now = fromHsv(h, s, v); paint(); cb(now); };
  function drag(el, fn) {
    const at = (e) => { const r = el.getBoundingClientRect(), in1 = (x) => Math.max(0, Math.min(1, x)); fn(in1((e.clientX - r.left) / r.width), in1((e.clientY - r.top) / r.height)); };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); if (N.includes(document.activeElement)) document.activeElement.blur(); el.setPointerCapture(e.pointerId); at(e); });
    el.addEventListener("pointermove", (e) => { if (el.hasPointerCapture(e.pointerId)) at(e); });
  }
  drag(sv, (x, y) => move(c[0], x, 1 - y)); drag(hu, (x) => move(x * 359.99, c[1], c[2]));
  N.forEach((n) => { n.addEventListener("input", () => { const v = N.map((q) => q.value.trim()); if (!v.every((q) => /^\d+$/.test(q) && +q < 256)) return;
    now = "#" + v.map((q) => (+q).toString(16).padStart(2, "0")).join("").toUpperCase(); c = toHsv(now, c[0]); paint(); cb(now); }); n.addEventListener("blur", paint); });
  paint();
  return { set(hex) { if (hex === now) return; now = hex; c = toHsv(hex, c[0]); paint(); } };
}
