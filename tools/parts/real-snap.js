// window.SNAP(el, name, opt) — 렌더된 DOM을 계산된 CSS 그대로 인라인해 저장 서버로 보냄
(function () {
  const INH = new Set(["color", "font-family", "font-size", "font-style", "font-weight", "font-variant", "font-feature-settings", "font-variation-settings", "font-stretch", "letter-spacing", "line-height", "text-align", "text-indent", "text-transform", "white-space", "white-space-collapse", "text-wrap", "text-wrap-mode", "word-spacing", "word-break", "overflow-wrap", "visibility", "cursor", "direction", "list-style-type", "list-style-position", "list-style-image", "border-collapse", "border-spacing", "text-shadow", "-webkit-text-fill-color", "-webkit-text-stroke-width", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "fill-opacity", "stroke-opacity", "text-rendering", "-webkit-font-smoothing", "font-kerning", "font-optical-sizing", "font-synthesis", "line-break", "hyphens", "tab-size", "text-align-last", "text-underline-position", "writing-mode", "pointer-events", "user-select", "-webkit-user-select", "caret-color", "accent-color", "color-scheme", "font-variant-ligatures", "font-variant-numeric", "font-variant-east-asian", "font-variant-caps", "font-palette", "font-size-adjust", "quotes", "orphans", "widows", "paint-order", "image-rendering", "dominant-baseline", "text-anchor", "clip-rule", "fill-rule", "-webkit-line-break", "-webkit-rtl-ordering", "-webkit-text-security", "-webkit-locale", "-webkit-text-emphasis-color", "-webkit-text-emphasis-position", "-webkit-text-emphasis-style", "-webkit-tap-highlight-color", "-webkit-highlight", "-webkit-hyphenate-character", "-webkit-text-orientation", "-webkit-writing-mode", "-webkit-box-direction", "-webkit-print-color-adjust", "print-color-adjust", "-webkit-text-combine", "text-combine-upright", "text-orientation", "ruby-position", "speak", "math-depth", "math-style", "math-shift", "text-size-adjust", "-webkit-text-size-adjust", "text-spacing-trim", "text-autospace", "font-synthesis-weight", "font-synthesis-style", "font-synthesis-small-caps", "word-wrap", "dynamic-range-limit", "interpolate-size", "hyphenate-limit-chars", "reading-flow", "text-box-trim", "text-box-edge"]);
  const SKIP = /^(transition|animation|will-change|-webkit-(?!line-clamp|box-orient|text-fill|mask|background-clip)|inset|block-size|inline-size|min-block|min-inline|max-block|max-inline|margin-block|margin-inline|padding-block|padding-inline|border-block|border-inline|border-start|border-end|overscroll|scroll-|perspective-origin|transform-origin|view-transition|anchor|position-try|position-anchor|position-area|position-visibility|contain-intrinsic|counter-|offset|shape-|timeline|scroll-timeline|view-timeline|app-region|caret|cursor|touch-action|user-select|pointer-events|interactivity|field-sizing|r$|rx$|ry$|cx$|cy$|x$|y$|d$|-webkit-tap)/;
  let ifr, defCache = {};
  function defOf(tag, ns) {
    const k = (ns ? "s:" : "") + tag;
    if (defCache[k]) return defCache[k];
    if (!ifr) { ifr = document.createElement("iframe"); ifr.style.cssText = "position:fixed;left:-9999px;width:10px;height:10px"; document.body.appendChild(ifr); }
    const d = ifr.contentDocument; const e = ns ? d.createElementNS("http://www.w3.org/2000/svg", tag) : d.createElement(tag);
    (ns ? (d.querySelector("svg") || d.body.appendChild(d.createElementNS("http://www.w3.org/2000/svg", "svg"))) : d.body).appendChild(e);
    const cs = ifr.contentWindow.getComputedStyle(e), o = {};
    for (let i = 0; i < cs.length; i++) o[cs[i]] = cs.getPropertyValue(cs[i]);
    return (defCache[k] = o);
  }
  function styleText(cs, def, pcs, root, isSvg) {
    const out = [], col = cs.getPropertyValue("color");
    const bw = (s) => cs.getPropertyValue("border-" + s + "-width") === "0px" || cs.getPropertyValue("border-" + s + "-style") === "none";
    for (let i = 0; i < cs.length; i++) {
      const p = cs[i]; if (SKIP.test(p) || p.startsWith("--") || /^(scrollbar|overflow-inline|overflow-block|row-rule|column-rule|text-emphasis|-webkit-text-fill-color|-webkit-text-stroke|text-decoration-color|outline-offset)/.test(p)) continue;
      const v = cs.getPropertyValue(p);
      let m = p.match(/^border-(top|right|bottom|left)-(color|style|width)$/); if (m && bw(m[1])) continue;
      if (/^outline-/.test(p) && cs.getPropertyValue("outline-style") === "none") continue;
      if (/-color$/.test(p) && p !== "background-color" && p !== "color" && v === col) continue;
      if (/^(text-overflow)$/.test(p) && cs.getPropertyValue("overflow-x") === "visible") continue;
      if (INH.has(p)) { if (!root && pcs && pcs.getPropertyValue(p) === v) continue; if (root && def[p] === v && !/^(color|font-family|font-size|font-weight|line-height)$/.test(p)) continue; }
      else if (def[p] === v) continue;
      if (isSvg && /^(width|height)$/.test(p)) continue;
      out.push(p + ":" + v);
    }
    return out;
  }
  const KEEP = /^(role|aria-[\w-]+|title|alt|src|placeholder|type|viewBox|viewbox|d|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|width|height|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|points|transform|xmlns|preserveAspectRatio|opacity|fill-rule|clip-rule|stroke-dasharray|font-size|text-anchor|dominant-baseline)$/;
  function pseudo(src, which, pcs) {
    const cs = getComputedStyle(src, which), c = cs.getPropertyValue("content");
    if (!c || c === "none" || c === "normal") return null;
    const s = document.createElement("span");
    const st = styleText(cs, defOf("span"), pcs, false, false).filter((x) => !/^content:/.test(x));
    if (!st.some((x) => /^display:/.test(x))) st.push("display:inline");
    s.setAttribute("style", st.join(";"));
    const m = c.match(/^"(.*)"$/); s.textContent = m ? m[1].replace(/\\"/g, '"') : "";
    return s;
  }
  function clone(src, pcs, root, inSvg) {
    if (src.nodeType === 3) return document.createTextNode(src.nodeValue);
    if (src.nodeType !== 1) return null;
    const tag = src.tagName.toLowerCase();
    if (/^(script|style|link|template|iframe|noscript)$/.test(tag)) return null;
    const isSvg = src.namespaceURI === "http://www.w3.org/2000/svg";
    const cs = getComputedStyle(src);
    if (cs.display === "none") return null;
    const e = isSvg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(/^(input|textarea|select|button)$/.test(tag) ? tag : tag);
    for (const a of src.attributes) if (KEEP.test(a.name) && !(a.name === "src" && a.value.length > 400000)) e.setAttribute(a.name, a.value);
    if (tag === "input" || tag === "textarea") { if (src.value) e.setAttribute("value", src.value); if (tag === "textarea") e.textContent = src.value; if (src.checked) e.setAttribute("checked", ""); }
    let st = styleText(cs, defOf(tag, isSvg), pcs, root, isSvg && tag !== "svg");
    if (root) st = st.filter((x) => !/^(position|left|top|right|bottom|margin-\w+|transform|z-index|translate):/.test(x)).concat(["position:relative"]);
    if (tag === "svg") { const r = src.getBoundingClientRect(); if (!src.getAttribute("width")) { st.push("width:" + r.width + "px", "height:" + r.height + "px"); } }
    if (st.length) e.setAttribute("style", st.join(";"));
    if (!isSvg) { const b = pseudo(src, "::before", cs); if (b) e.appendChild(b); }
    if (src.shadowRoot) { for (const ch of src.shadowRoot.childNodes) { const c = clone(ch, cs, false, isSvg); if (c) e.appendChild(c); } }   /* 그림자 DOM(hada-doc 편집기 · 글 본문): 안쪽 그림을 그 자리에 풀어 끼움 */
    else for (const ch of src.childNodes) { const c = clone(ch, cs, false, isSvg); if (c) e.appendChild(c); }
    if (!isSvg) { const a = pseudo(src, "::after", cs); if (a) e.appendChild(a); }
    return e;
  }
  /* 글 반환 판(real-snap): 저장 서버로 안 보내고 html 글을 돌려줌 — iframe 안(피드 글 본문 · 편집기) 그림을 바깥 조각에 끼울 때 씀 */
  window.SNAP_HTML = function (el, opt) {
    opt = opt || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) return "";
    const r = el.getBoundingClientRect();
    const c = clone(el, el.parentElement ? getComputedStyle(el.parentElement) : null, true, false);
    if (opt.w !== false) { const s0 = c.getAttribute("style") || ""; c.setAttribute("style", s0.replace(/(^|;)(width|height):[^;]*/g, "") + ";width:" + r.width + "px;height:" + r.height + "px;box-sizing:border-box"); }
    return c.outerHTML.replace(/\{\{/g, "{&#123;");
  };
  window.SNAP = async function (el, name, opt) {
    opt = opt || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) return "no el";
    const r = el.getBoundingClientRect();
    const c = clone(el, el.parentElement ? getComputedStyle(el.parentElement) : null, true, false);
    if (opt.w !== false) { const s = c.getAttribute("style") || ""; c.setAttribute("style", s.replace(/(^|;)(width|height):[^;]*/g, "") + ";width:" + r.width + "px" + (opt.h === false ? "" : ";height:" + r.height + "px") + ";box-sizing:border-box;flex:none"); }
    let html = c.outerHTML.replace(/\{\{/g, "{&#123;");
    const res = await fetch("http://127.0.0.1:5195/save?n=" + encodeURIComponent(name), { method: "POST", body: html });
    return name + " " + Math.round(r.width) + "x" + Math.round(r.height) + " " + (await res.text());
  };
  window.SNAP_OK = 1;
})();
