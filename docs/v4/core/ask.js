// 확인 창 부품 — 되묻는 창 하나. 무엇을 묻는지는 모른다(글은 부르는 쪽).
//   ask({ title, sub, lines [글], ok 단추 글, alt 둘째 단추 글, wait }) → Promise(확인 = true · 둘째 단추 = "alt" · 취소 · Esc · 바깥 누름 = false). sub · lines · alt · wait 는 없어도 됨
//     wait = 줄 목록이 늦게 오는 물음: Promise{ ok, why, lines } — 기다리는 동안 '확인하는 중', 오면 그 자리에 lines, ok 가 아니면 까닭을 보이고 확인 단추를 끔
// 모양 원본: tools/parts/tpl/confirm-box.html(제목 · 줄 목록 · 단추 36 · 폭 창폭-작은 · 가림막)
import { css, esc, style } from "./dom.js?v=3f1735d2";
import { icon } from "../icons/icon.js?v=3f1735d2";

export const askCss = css`
.ak{position:fixed;inset:0;width:auto;height:auto;margin:0;padding:0;border:0;z-index:var(--층-창);background:var(--그림자-회색9-32);display:flex;align-items:center;justify-content:center;font-family:var(--글꼴-기본);color:var(--회색-9)}
.ak-w{width:min(var(--창폭-작은),calc(100vw / var(--hz,1) - 2 * var(--간격-묶음)));box-sizing:border-box;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-창);max-height:calc(100vh / var(--hz,1) - 2 * var(--간격-묶음));padding:var(--간격-틀);display:flex;flex-direction:column;gap:var(--간격-묶음)}
.ak-t{font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기);line-height:var(--글자꼴-소제목-줄높이)}
.ak-s{font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6)}
.ak-l{margin:0;padding:0 0 0 var(--간격-묶음);display:flex;flex-direction:column;gap:var(--간격-붙임);font-size:var(--글자꼴-본문-크기);min-height:0;overflow-y:auto}
.ak-f{display:flex;justify-content:flex-end;gap:var(--간격-기본)}
.ak-b{height:var(--크기-36);padding:0 var(--간격-묶음);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);color:var(--회색-8);font-family:inherit;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);display:inline-flex;align-items:center;gap:var(--간격-붙임);cursor:pointer}
.ak-b:focus-visible{outline:none;background:var(--회색-2)}   /* 브라우저의 검은 선 대신 연한 바탕(대표 261223) — 파란 확인 단추는 늘 같은 꼴 */
.ak-b.ok{border-color:var(--강조);background:var(--강조);color:var(--회색-1)}
.ak-b:disabled{border-color:var(--회색-3);background:var(--회색-2);color:var(--회색-5);cursor:default}
`;
const list = (L) => (L && L.length ? '<ul class="ak-l">' + L.map((l) => "<li>" + esc(l) + "</li>").join("") + "</ul>" : "");
export function ask(o) {
  style(askCss);
  const el = document.createElement("div"), was = document.activeElement; el.className = "ak";
  el.innerHTML = '<div class="ak-w" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '"><div class="ak-t">' + esc(o.title) + '</div>' + (o.sub ? '<div class="ak-s">' + esc(o.sub) + "</div>" : "") + (o.wait ? '<div class="ak-s" role="status">확인하는 중</div>' : list(o.lines)) +
    '<div class="ak-f"><button type="button" class="ak-b">' + icon("x", 16, 2) + "취소</button>" + (o.alt ? '<button type="button" class="ak-b">' + esc(o.alt) + "</button>" : "") + '<button type="button" class="ak-b ok">' + icon("check", 16, 2) + esc(o.ok) + "</button></div></div>";
  const B = [...el.querySelectorAll(".ak-b")], no = B[0], ok = B[B.length - 1]; document.body.appendChild(el); el.setAttribute("popover", "manual"); el.showPopover(); ok.focus();   /* 띄운 판(core/pop.js)들과 같은 맨 위 층 — 판에서 물어도 그 위에 */
  if (o.wait) o.wait.then((r) => { const w = el.querySelector('[role="status"]'); if (r.ok) return w.outerHTML = list(r.lines); w.textContent = r.why; ok.disabled = true; if (el.isConnected) no.focus(); });
  return new Promise((done) => {
    const end = (v) => { el.remove(); if (was && was.isConnected) was.focus({ preventScroll: true }); done(v); };
    no.onclick = () => end(false); ok.onclick = () => end(true); if (o.alt) B[1].onclick = () => end("alt"); el.onclick = (e) => { if (e.target === el) end(false); };
    el.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); end(false); }
      else if (e.key === "Tab") { e.preventDefault(); const L = B.filter((b) => !b.disabled); L[(L.indexOf(document.activeElement) + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); }
    });
  });
}
