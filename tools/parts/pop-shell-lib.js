// 팝오버 껍데기 pop-shell — 공용 부품 (모듈 4-01 팝오버 · 4-00 층 표). 껍데기만: 자리 · 층 · 그림자 · 닫기. 안쪽(메뉴 · 고르기 …)은 쓰는 쪽이 넣음.
//   POPSHELL.LAYER — 층 표(4-00 3-1, 숫자는 이 부품 안에만): 본문 < 고정머리 < 보조창 < 팝오버(떠 있는 메뉴 · 바깥 누름 막) < 선택막대 < 대화상자 < 알림 < 말풍선. 쓰는 쪽은 이름만 부름.
//   POPSHELL.place(앵커 사각형, 창 크기, 화면 크기, { gap, margin, align }) → { left, top, maxH, v: "아래"|"위", h: "왼"|"오른" } — 순수 계산(시험 가능)
//     아래 자리가 모자라면 위로 · 오른쪽이 모자라면 앵커 오른쪽에 맞춰 왼쪽으로 · 화면 밖으로 안 나감 · 높이가 넘치면 maxH(안에서 스크롤)
//   POPSHELL.open({ anchor, el | html, layer = "팝오버", role = "menu", label, align, onClose }) → { el, close(), reposition() }
//     열면: 같은 층 앞 창 닫힘(말풍선 제외) · Esc = 맨 위 창 하나만 닫고 연 단추로 초점 복귀 · 바깥 누름 = 닫힘(앵커 안은 제외, 말풍선은 안 닫힘)
//     앵커가 화면에서 사라지면 닫힘 · 창 크기 · 스크롤에 맞춰 자리 다시 잡음
//   엔진 템플릿 꼴 = tpl/pop-shell.html (POPSHELL.vals)
(function (root) {
  const LAYER = { 본문: 0, 고정머리: 10, 보조창: 100, 팝오버: 200, 선택막대: 300, 대화상자: 400, 알림: 500, 말풍선: 600 };
  const GAP = +"⟦값:간격-붙임⟧", MARGIN = +"⟦값:간격-기본⟧";
  const SHELL = "position:fixed;box-sizing:border-box;overflow:auto;background:⟦값:회색-1⟧;border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧;⟦값:글자꼴-본문⟧;font-family:⟦값:글꼴-기본⟧;color:⟦값:회색-9⟧";
  function place(a, size, vp, o) {
    o = o || {}; const gap = o.gap == null ? GAP : o.gap, m = o.margin == null ? MARGIN : o.margin;
    const below = vp.h - a.bottom - gap - m, above = a.top - gap - m;
    let v = "아래"; if (size.h > below && above > below) v = "위";
    const room = Math.max(0, v === "아래" ? below : above), maxH = size.h <= room ? null : room, h = maxH == null ? size.h : maxH;
    const top = v === "아래" ? a.bottom + gap : a.top - gap - h;
    let hz = "왼", left = o.align === "end" ? a.right - size.w : a.left;
    if (left + size.w > vp.w - m) { left = a.right - size.w; hz = "오른"; }
    left = Math.max(m, Math.min(left, vp.w - m - size.w));
    return { left, top: Math.max(m, top), maxH, v, h: hz };
  }
  const stack = []; let seq = 0, bound = false;
  function topOf() { return stack[stack.length - 1]; }
  function bind() {
    if (bound || typeof document === "undefined") return; bound = true;
    document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; const t = stack.slice().reverse().find((x) => x.layer !== "말풍선"); if (!t) return; e.preventDefault(); e.stopPropagation(); t.close(true); }, true);
    document.addEventListener("pointerdown", (e) => { stack.slice().forEach((x) => { if (x.layer === "말풍선" || x.el.contains(e.target) || (x.anchor && x.anchor.contains && x.anchor.contains(e.target))) return; x.close(false); }); }, true);
    const re = () => stack.slice().forEach((x) => x.reposition()); window.addEventListener("resize", re); window.addEventListener("scroll", re, true);
  }
  function open(o) {
    bind(); const layer = LAYER[o.layer] != null ? o.layer : "팝오버";
    if (layer !== "말풍선") stack.slice().forEach((x) => { if (x.layer === layer) x.close(false); });
    const el = o.el || document.createElement("div"); if (!o.el && o.html != null) el.innerHTML = o.html;
    el.setAttribute("data-pop-shell", layer); el.setAttribute("role", o.role || "menu"); if (o.label) el.setAttribute("aria-label", o.label);
    el.style.cssText += ";" + SHELL + ";left:0;top:0;visibility:hidden;z-index:" + (LAYER[layer] + (++seq % 100));
    document.body.appendChild(el);
    const h = { el, anchor: o.anchor, layer, closed: false,
      reposition() {
        if (h.closed) return; if (o.anchor && !document.body.contains(o.anchor)) return h.close(false);
        const a = o.anchor.getBoundingClientRect(); el.style.maxHeight = "none"; const size = { w: el.offsetWidth, h: el.scrollHeight };
        const p = place(a, size, { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight }, { align: o.align });
        el.style.left = p.left + "px"; el.style.top = p.top + "px"; el.style.maxHeight = p.maxH == null ? "" : p.maxH + "px"; el.style.visibility = "visible"; el.setAttribute("data-pop-v", p.v); el.setAttribute("data-pop-h", p.h);
      },
      close(back) { if (h.closed) return; h.closed = true; const i = stack.indexOf(h); if (i >= 0) stack.splice(i, 1); el.remove(); if (back && o.anchor && o.anchor.focus) o.anchor.focus(); if (o.onClose) o.onClose(); } };
    stack.push(h); h.reposition(); return h;
  }
  function vals(p) { p = p || {}; return { pop: { on: p.on !== false, x: p.left || 0, y: p.top || 0, z: LAYER[p.layer] != null ? LAYER[p.layer] : LAYER.팝오버, maxH: p.maxH == null ? "none" : p.maxH + "px", label: p.label || "", st: SHELL } }; }
  const POPSHELL = { LAYER, place, open, vals, _stack: stack };
  if (typeof module !== "undefined" && module.exports) module.exports = POPSHELL; else root.POPSHELL = POPSHELL;
})(typeof window !== "undefined" ? window : globalThis);
