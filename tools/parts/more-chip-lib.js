// +n 접기 more-chip — 공용 부품 (모듈 2-05 많음: 칩 · 항목이 넘치면 "+n" 칩, 누르면 펼침 신호). 모양 + 신호만, 규칙 없음.
//   MORE.html(n, { label? }) → "+n" 칩 마크업(button[data-more-chip]) · 펼친 뒤엔 "접기"
//   MORE.fit(줄, { max?, auto? }) — 줄(칩 줄 상자) 안 [data-chip] 자식을 정리하고 "+n" 칩을 줄 끝에 둠
//     max = 보일 칩 수(숫자) · auto = true면 줄 너비에 들어가는 만큼(칩 줄은 한 줄, nowrap · overflow hidden이어야 함)
//     안 넘치면 "+n" 칩 없음. 줄에 data-expanded="1"이면 전부 보이고 칩은 "접기".
//   신호: 칩을 누르면 줄에서 CustomEvent "more-toggle"(bubbles) — detail { expanded, count(가려진 수), hidden[칩 요소], row, anchor(누른 칩) }
//     펼침 · 접기는 부품이 data-expanded로 함께 처리(팝오버로 보이려면 받는 쪽이 hidden을 써서 띄우고 줄은 그대로 두면 됨: 신호 후 줄을 접으려면 MORE.fit(줄, 같은 옵션) 다시)
//   엔진 템플릿 꼴 = tpl/more-chip.html (MORE.vals)
(function (root) {
  const STYLE = "flex:none;box-sizing:border-box;height:20px;padding:0 ⟦값:간격-기본⟧px;border:0;border-radius:⟦값:모서리-칩⟧px;background:⟦값:회색-2⟧;color:⟦값:회색-6⟧;⟦값:글자꼴-세부설명-강조⟧;line-height:1;font-family:inherit;cursor:pointer;white-space:nowrap";
  const text = (n, exp, label) => exp ? (label && label.less) || "접기" : (label && label.more ? label.more.replace("{n}", n) : "+" + n);
  function html(n, o) { o = o || {}; return '<button type="button" data-more-chip="1" data-more="' + n + '" aria-expanded="' + (o.expanded ? "true" : "false") + '" style="' + STYLE + '">' + text(n, o.expanded, o.label) + "</button>"; }
  function vals(n, o) { o = o || {}; return { m: { on: n > 0, n, t: text(n, o.expanded, o.label), exp: !!o.expanded, st: STYLE } }; }
  function fit(row, o) {
    o = o || {}; const old = row.querySelector("[data-more-chip]"); if (old) old.remove();
    const chips = [].slice.call(row.querySelectorAll("[data-chip]")), exp = row.getAttribute("data-expanded") === "1";
    chips.forEach((c) => { c.hidden = false; });
    row.style.flexWrap = exp ? "wrap" : ""; row.style.overflow = exp ? "visible" : "";   // 펼치면 줄바꿈으로 전부 보임
    const add = (hiddenN) => {
      const b = document.createElement("span"); b.innerHTML = html(hiddenN, { expanded: exp, label: o.label }); const el = b.firstChild;
      el.addEventListener("click", (e) => { e.stopPropagation(); const nx = row.getAttribute("data-expanded") !== "1"; if (nx) row.setAttribute("data-expanded", "1"); else row.removeAttribute("data-expanded"); fit(row, o);
        row.dispatchEvent(new CustomEvent("more-toggle", { bubbles: true, detail: { expanded: nx, count: hiddenN, hidden: chips.slice(chips.length - hiddenN), row, anchor: el } })); });
      row.appendChild(el); return el;
    };
    if (!chips.length) { row.removeAttribute("data-clipped"); return 0; }
    let keep = chips.length;
    if (o.max >= 0 && o.max < chips.length) keep = o.max;
    else if (o.auto && !exp && row.scrollWidth > row.clientWidth + 1) {   // 줄에 안 들어감 → 칩 하나씩 빼며 "+n" 칩과 함께 들어갈 때까지
      keep = chips.length; const probe = add(1); let k = chips.length;
      for (; k > 0; k--) { chips.forEach((c, i) => { c.hidden = i >= k; }); probe.textContent = text(chips.length - k, false, o.label); if (row.scrollWidth <= row.clientWidth + 1) break; }
      probe.remove(); keep = k;
    }
    let hiddenN = chips.length - keep;
    if (exp) hiddenN = Number(row.getAttribute("data-more-n")) || 0;   // 펼친 상태 = 전부 보임, "접기" 칩이 접을 때 가릴 수를 기억
    if (hiddenN <= 0) { row.removeAttribute("data-clipped"); row.removeAttribute("data-more-n"); return 0; }
    row.setAttribute("data-clipped", "1"); row.setAttribute("data-more-n", String(hiddenN));
    if (!exp) chips.forEach((c, i) => { c.hidden = i >= keep; });
    add(hiddenN); return hiddenN;
  }
  const MORE = { STYLE, html, vals, fit };
  if (typeof module !== "undefined" && module.exports) module.exports = MORE; else root.MORE = MORE;
})(typeof window !== "undefined" ? window : globalThis);
