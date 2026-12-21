// 매뉴얼 마크다운 → 블록(앱 매뉴얼 화면 · 로그인 전 처음 설정 화면이 함께 씀 — 모양은 여기 MDS 한 곳)
// mdBlocks(text) → [{t, ...}]  t: h1 h2 h3 p quote ol ul code table hr
// 글 안 꾸밈(parts): `코드` · **굵게** · [글](주소) · 그 밖은 그냥 글
// mdHtml(blocks) → 같은 모양의 HTML 문자열(로그인 전 화면처럼 틀 밖에서 그릴 때)
const MDS = {
  h1: "margin:0;font-size:28px;line-height:1.35;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-9⟧",
  h2: "margin:28px 0 0;padding-top:20px;border-top:⟦값:선-구분⟧;font-size:⟦값:글자-20⟧px;line-height:1.4;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-9⟧;scroll-margin-top:⟦값:간격-묶음⟧px",
  h3: "margin:20px 0 0;font-size:⟦값:글자-16⟧px;line-height:1.5;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-9⟧;scroll-margin-top:⟦값:간격-묶음⟧px",
  p: "margin:0;font-size:15px;line-height:⟦값:줄높이-긴글⟧;color:⟦값:회색-8⟧",
  quote: "margin:0;padding:⟦값:간격-칸여백⟧px 14px;border-radius:⟦값:모서리-기본⟧px;background:#F7F7F5;border-left:3px solid ⟦값:회색-3⟧;font-size:⟦값:글자-14⟧px;line-height:1.3;color:⟦값:회색-8⟧;display:flex;flex-direction:column;gap:⟦값:간격-붙임⟧px",
  list: "margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:⟦값:간격-기본⟧px",
  li: "display:flex;align-items:flex-start;gap:⟦값:간격-칸여백⟧px;font-size:15px;line-height:1.3;color:⟦값:회색-8⟧",
  num: "flex:none;width:24px;height:24px;margin-top:2px;border-radius:⟦값:모서리-큰⟧px;background:⟦값:파랑-2|글자⟧;color:⟦값:파랑-7.2⟧;font-size:⟦값:글자-12⟧px;font-weight:⟦값:굵기-700⟧;display:flex;align-items:center;justify-content:center",
  dot: "flex:none;width:6px;height:6px;margin:11px 9px 0;border-radius:3px;background:⟦값:회색-6⟧",
  sub: "margin:⟦값:간격-기본⟧px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:⟦값:간격-붙임⟧px",
  subli: "display:flex;align-items:flex-start;gap:⟦값:간격-기본⟧px;font-size:⟦값:글자-14⟧px;line-height:1.3;color:⟦값:회색-8⟧",
  subdot: "flex:none;width:5px;height:5px;margin:⟦값:간격-칸여백⟧px 4px 0 2px;border-radius:50%;border:1px solid ⟦값:회색-6⟧;box-sizing:border-box",
  code: "margin:0;padding:12px 14px;border-radius:⟦값:모서리-기본⟧px;background:#F7F7F5;border:⟦값:선-구분⟧;font-family:ui-monospace,Consolas,monospace;font-size:13px;line-height:1.3;white-space:pre-wrap;word-break:break-all;color:⟦값:회색-9⟧",
  table: "border-collapse:collapse;font-size:⟦값:글자-14⟧px;line-height:1.3;width:100%",
  th: "text-align:left;padding:⟦값:간격-기본⟧px ⟦값:간격-칸여백⟧px;background:#F7F7F5;border:⟦값:선-구분⟧;font-weight:⟦값:굵기-500⟧;color:⟦값:회색-6⟧;white-space:nowrap",
  td: "padding:⟦값:간격-기본⟧px ⟦값:간격-칸여백⟧px;border:⟦값:선-구분⟧;color:⟦값:회색-8⟧;vertical-align:top",
  hr: "margin:⟦값:간격-기본⟧px 0;border:0;border-top:⟦값:선-구분⟧",
  // 글 안 꾸밈
  t: "",
  b: "font-weight:⟦값:굵기-700⟧;color:⟦값:회색-9⟧",
  c: "padding:1px ⟦값:간격-기본⟧px;border-radius:⟦값:모서리-작은⟧px;background:⟦값:회색-2⟧;font-family:ui-monospace,Consolas,monospace;font-size:0.88em;color:⟦값:빨강-7⟧;overflow-wrap:anywhere",
  a: "color:⟦값:파랑-7⟧;text-decoration:underline;text-underline-offset:3px"
};

function mdParts(s) {
  const out = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let i = 0, m;
  const push = (text, k, href) => { if (text) out.push({ text, style: MDS[k], link: !!href, plain: !href, href: href || "" }); };
  while ((m = re.exec(s))) {
    push(s.slice(i, m.index), "t");
    if (m[1] != null) push(m[1], "c");
    else if (m[2] != null) push(m[2], "b");
    else push(m[3], "a", m[4]);
    i = re.lastIndex;
  }
  push(s.slice(i), "t");
  return out.length ? out : [{ text: "", style: "", link: false, plain: true, href: "" }];
}

function mdBlocks(text) {
  const L = String(text || "").replace(/\r/g, "").split("\n");
  const B = [];
  let i = 0, hn = 0;
  const cells = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  while (i < L.length) {
    const ln = L[i];
    if (!ln.trim()) { i++; continue; }
    let m;
    if (/^```/.test(ln)) {
      const buf = []; i++;
      while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]);
      i++; B.push({ t: "code", text: buf.join("\n"), style: MDS.code }); continue;
    }
    if ((m = ln.match(/^(#{1,3})\s+(.*)$/))) {
      const lv = m[1].length, id = "md-h" + (++hn);
      B.push({ t: "h" + lv, text: m[2], id, parts: mdParts(m[2]), style: MDS["h" + lv] }); i++; continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(ln)) { B.push({ t: "hr", style: MDS.hr }); i++; continue; }
    if (/^>/.test(ln)) {
      const lines = [];
      while (i < L.length && /^>/.test(L[i])) { lines.push({ parts: mdParts(L[i].replace(/^>\s?/, "")) }); i++; }
      B.push({ t: "quote", lines, style: MDS.quote }); continue;
    }
    if (/^\|/.test(ln) && i + 1 < L.length && /^\|?\s*:?-+/.test(L[i + 1])) {
      const head = cells(ln).map((c) => ({ parts: mdParts(c) })); i += 2;
      const rows = [];
      while (i < L.length && /^\|/.test(L[i])) { rows.push({ cells: cells(L[i]).map((c) => ({ parts: mdParts(c) })) }); i++; }
      B.push({ t: "table", head, rows, style: MDS.table }); continue;
    }
    const olm = ln.match(/^(\d+)\.\s+(.*)$/), ulm = ln.match(/^[-*]\s+(.*)$/);
    if (olm || ulm) {
      const ord = !!olm, items = [];
      while (i < L.length) {
        const a = ord ? L[i].match(/^(\d+)\.\s+(.*)$/) : L[i].match(/^[-*]\s+(.*)$/);
        if (a) { items.push({ n: ord ? a[1] : "", parts: mdParts(ord ? a[2] : a[1]), sub: [] }); i++; continue; }
        const s = L[i].match(/^\s{2,}[-*]\s+(.*)$/);
        if (s && items.length) { items[items.length - 1].sub.push({ parts: mdParts(s[1]) }); i++; continue; }
        const cont = L[i].match(/^\s{2,}(\S.*)$/);
        if (cont && items.length) { const it = items[items.length - 1]; it.parts = it.parts.concat([{ text: " ", style: "", link: false, plain: true, href: "" }], mdParts(cont[1])); i++; continue; }
        break;
      }
      items.forEach((it) => { it.hasSub = it.sub.length > 0; });
      B.push({ t: ord ? "ol" : "ul", items, style: MDS.list }); continue;
    }
    const buf = [ln.trim()]; i++;
    while (i < L.length && L[i].trim() && !/^(#{1,3}\s|>|\||```|\d+\.\s|[-*]\s)/.test(L[i])) buf.push(L[i++].trim());
    B.push({ t: "p", parts: mdParts(buf.join(" ")), style: MDS.p });
  }
  return B;
}

// 목차: 큰 제목(##) · 작은 제목(###)
function mdToc(blocks) {
  return blocks.filter((b) => b.t === "h2" || b.t === "h3").map((b) => ({ id: b.id, text: b.text.replace(/`|\*\*/g, ""), lv: b.t === "h2" ? 2 : 3 }));
}

function mdHtml(blocks) {
  const e = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = (ps) => ps.map((p) => p.link ? '<a href="' + e(p.href) + '" target="_blank" rel="noopener" style="' + p.style + '">' + e(p.text) + "</a>" : '<span style="' + p.style + '">' + e(p.text) + "</span>").join("");
  return blocks.map((b) => {
    if (/^h[123]$/.test(b.t)) return "<" + b.t + ' id="' + b.id + '" style="' + b.style + '">' + P(b.parts) + "</" + b.t + ">";
    if (b.t === "p") return '<p style="' + b.style + '">' + P(b.parts) + "</p>";
    if (b.t === "hr") return '<hr style="' + b.style + '">';
    if (b.t === "code") return '<pre style="' + b.style + '">' + e(b.text) + "</pre>";
    if (b.t === "quote") return '<div style="' + b.style + '">' + b.lines.map((l) => "<div>" + P(l.parts) + "</div>").join("") + "</div>";
    if (b.t === "table") return '<div style="overflow:auto"><table style="' + b.style + '"><thead><tr>' + b.head.map((c) => '<th style="' + MDS.th + '">' + P(c.parts) + "</th>").join("") + "</tr></thead><tbody>" + b.rows.map((r) => "<tr>" + r.cells.map((c) => '<td style="' + MDS.td + '">' + P(c.parts) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
    const ord = b.t === "ol";
    return "<" + (ord ? "ol" : "ul") + ' style="' + b.style + '">' + b.items.map((it) => '<li style="' + MDS.li + '">' + (ord ? '<span style="' + MDS.num + '">' + e(it.n) + "</span>" : '<span style="' + MDS.dot + '"></span>') + '<div style="flex:1;min-width:0">' + P(it.parts) + (it.hasSub ? '<ul style="' + MDS.sub + '">' + it.sub.map((s) => '<li style="' + MDS.subli + '"><span style="' + MDS.subdot + '"></span><span>' + P(s.parts) + "</span></li>").join("") + "</ul>" : "") + "</div></li>").join("") + "</" + (ord ? "ol" : "ul") + ">";
  }).join("\n");
}

// 목차 표(README.md) → 갈래 [{name, who, docs:[{name, file}]}]
function mdIndex(text) {
  const G = [];
  mdBlocks(text).filter((b) => b.t === "table").slice(0, 1).forEach((tb) => tb.rows.forEach((r) => {
    const [g, n, f, w] = r.cells.map((c) => c.parts.map((p) => p.text).join("").trim());
    let k = G.find((x) => x.name === g); if (!k) { k = { name: g, who: w, docs: [] }; G.push(k); }
    k.docs.push({ name: n, file: f && f !== "-" ? f : "" });
  }));
  return G;
}

if (typeof module !== "undefined") module.exports = { MDS, mdParts, mdBlocks, mdToc, mdHtml, mdIndex };
