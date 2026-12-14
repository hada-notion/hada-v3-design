// 나눠 그리기 win-rows — 공용 부품 (모듈 2-05 · 5-04: 줄이 문턱(기본 500) 이상이면 보이는 줄 ± 여유만 그림 = 가상 스크롤). 모양 없음, 계산 + 그리기 틀만.
//   WINROWS.range(scrollTop, viewH, rowH, count, buf) → { from, to(끝 앞), top, bottom } — 순수 계산(시험 가능)
//   WINROWS.create({ el, count, rowH, render(i) → 마크업 글, threshold = 500, buf = 6, onDraw(from, to) }) → { update(count), refresh(), scrollTo(i), state(), destroy() }
//     el = 스크롤 상자(높이가 정해져 있고 overflow:auto). 줄 높이 rowH는 고정(보기 설정 rh). count < threshold면 가상 아님 = 전부 그림(state().virtual = false).
//     가상일 때 el 안에 앞 빈 칸(높이 from×rowH) + 보이는 줄 + 뒤 빈 칸을 그림. 줄 마크업은 render(i)가 정하고 그 줄의 data-i는 부품이 달지 않음(render 몫).
//     전체 선택 · 합계 · 인쇄 · 엑셀은 이 부품이 아니라 전체 줄(count 기준)로 — 부품은 그리기만.
(function (root) {
  function range(scrollTop, viewH, rowH, count, buf) {
    buf = buf == null ? 6 : buf; const h = Math.max(1, rowH);
    let from = Math.floor(Math.max(0, scrollTop) / h) - buf, to = Math.ceil((Math.max(0, scrollTop) + viewH) / h) + buf;
    from = Math.max(0, from); to = Math.min(count, to); if (to < from) to = from;
    return { from, to, top: from * h, bottom: Math.max(0, (count - to) * h) };
  }
  function create(o) {
    const el = o.el, thr = o.threshold == null ? 500 : o.threshold, buf = o.buf == null ? 6 : o.buf;
    let count = o.count || 0, raf = 0, last = null;
    const virtual = () => count >= thr;
    function draw(force) {
      const v = virtual(); let r;
      if (!v) r = { from: 0, to: count, top: 0, bottom: 0 }; else r = range(el.scrollTop, el.clientHeight, o.rowH, count, buf);
      if (!force && last && last.from === r.from && last.to === r.to && last.v === v) return;
      let s = v ? '<div data-win-pad="top" aria-hidden="true" style="height:' + r.top + 'px"></div>' : "";
      for (let i = r.from; i < r.to; i++) s += o.render(i);
      if (v) s += '<div data-win-pad="bottom" aria-hidden="true" style="height:' + r.bottom + 'px"></div>';
      el.innerHTML = s; last = { from: r.from, to: r.to, v };
      if (o.onDraw) o.onDraw(r.from, r.to);
    }
    const onScroll = () => { if (!virtual() || raf) return; raf = requestAnimationFrame(() => { raf = 0; draw(false); }); };
    el.addEventListener("scroll", onScroll, { passive: true });
    draw(true);
    return {
      update(n) { count = n; last = null; draw(true); },
      refresh() { draw(true); },
      scrollTo(i) { if (virtual()) el.scrollTop = Math.max(0, Math.min(i, count - 1)) * o.rowH; draw(false); },
      state() { return { virtual: virtual(), count, from: last ? last.from : 0, to: last ? last.to : 0 }; },
      destroy() { el.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); },
    };
  }
  const WINROWS = { range, create };
  if (typeof module !== "undefined" && module.exports) module.exports = WINROWS; else root.WINROWS = WINROWS;
})(typeof window !== "undefined" ? window : globalThis);
