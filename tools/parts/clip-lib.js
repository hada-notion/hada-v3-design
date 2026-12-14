// 말줄임 clip — 공용 부품 (모듈 2-04 넘침 기획: 한 줄 · 여러 줄 n · 칩 n). 규칙 없음 = 모양 + "잘렸는지" 표지만.
//   모양: CLIP.style(kind, n) → style 글 · CLIP.html(글, { kind, n, ink? }) → 마크업 한 덩이(글은 이스케이프)
//     kind = "line"(한 줄 끝 말줄임) | "lines"(n줄 뒤 말줄임, 기본 2) | "chips"(한 줄 칩 줄, 넘친 칩은 가림)
//   표지: CLIP.sync(root) — 잘린 것에만 data-clipped="1"을 달고 아닌 것에서 뗌(말풍선은 만들지 않음 — 모듈 4-01이 이 표지를 보고 띄움)
//     한 줄 = 가로로 잘림 · 여러 줄 = 세로로 잘림 · 칩 = n개 넘는 칩을 hidden으로 가리고 data-clip-hidden="m"(가려진 수)
//   칩 규칙: 칩 줄 안 자식 중 [data-chip]만 센다. 가려진 수 m은 more-chip(more-chip-lib.js)이 "+m"으로 그림.
//   엔진 템플릿 꼴 = tpl/clip.html (CLIP.vals가 평평한 값을 돌려줌)
(function (root) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const nOf = (n, d) => { n = Math.floor(Number(n)); return n >= 1 ? n : d; };
  function style(kind, n) {
    if (kind === "lines") return "display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:" + nOf(n, 2) + ";overflow:hidden;min-width:0;overflow-wrap:anywhere";
    if (kind === "chips") return "display:flex;flex-wrap:nowrap;align-items:center;gap:⟦값:간격-붙임⟧px;overflow:hidden;min-width:0";
    return "display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
  }
  function html(text, o) {
    o = o || {}; const kind = o.kind === "lines" || o.kind === "chips" ? o.kind : "line", n = kind === "lines" ? nOf(o.n, 2) : kind === "chips" ? nOf(o.n, 3) : 0;
    return '<span data-clip="' + kind + '"' + (n ? ' data-clip-n="' + n + '"' : "") + ' style="' + style(kind, n) + (o.ink ? ";color:" + o.ink : "") + '">' + esc(text) + "</span>";
  }
  function one(el) {
    const kind = el.getAttribute("data-clip");
    let cut = false, hid = 0;
    if (kind === "chips") {
      const n = nOf(el.getAttribute("data-clip-n"), 3), chips = [].slice.call(el.querySelectorAll("[data-chip]"));
      chips.forEach((c, i) => { if (i >= n) { c.hidden = true; hid++; } else c.hidden = false; });
      cut = hid > 0;
      if (cut) el.setAttribute("data-clip-hidden", String(hid)); else el.removeAttribute("data-clip-hidden");
    } else if (kind === "lines") cut = el.scrollHeight > el.clientHeight + 1;
    else cut = el.scrollWidth > el.clientWidth + 1;
    if (cut) el.setAttribute("data-clipped", "1"); else el.removeAttribute("data-clipped");
    return cut;
  }
  // 한 번 훑음 — 잘린 것의 수를 돌려줌. 크기가 바뀔 때마다 다시 부르려면 CLIP.watch.
  function sync(rootEl) { rootEl = rootEl || document; let k = 0; rootEl.querySelectorAll("[data-clip]").forEach((el) => { if (one(el)) k++; }); return k; }
  // 크기 · 내용이 바뀌면 다시 훑음(ResizeObserver, 없으면 창 크기만). 돌려주는 함수 = 그만 지켜봄.
  function watch(rootEl) {
    rootEl = rootEl || document; let raf = 0; const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => sync(rootEl)); };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(run) : null; if (ro) rootEl.querySelectorAll("[data-clip]").forEach((e) => ro.observe(e));
    window.addEventListener("resize", run); run();
    return () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); window.removeEventListener("resize", run); };
  }
  // 엔진 템플릿(tpl/clip.html)이 받을 평평한 값: { c: { line | lines | chips (참/거짓), t, n, st } }
  function vals(text, o) { o = o || {}; const kind = o.kind === "lines" || o.kind === "chips" ? o.kind : "line", n = kind === "lines" ? nOf(o.n, 2) : nOf(o.n, 3); return { c: { lineOn: kind === "line", linesOn: kind === "lines", chipsOn: kind === "chips", t: text, n, st: style(kind, n) } }; }
  const CLIP = { style, html, sync, watch, vals };
  if (typeof module !== "undefined" && module.exports) module.exports = CLIP; else root.CLIP = CLIP;
})(typeof window !== "undefined" ? window : globalThis);
