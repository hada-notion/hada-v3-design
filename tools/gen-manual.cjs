// node tools/gen-manual.cjs — 매뉴얼 화면(project/Manual.dc.html)을 새 틀 원본(Full.dc.html)에서 만든다
// 틀(상단 바 · 사이드 메뉴 · 채팅 · 타이틀 · 본문 · 보조창)은 Full 그대로 — 자리(타이틀 = 탭 · 원본 열기, 본문)와 화면 값만 바꾼다. 틀 구역은 tools/frame-sync.cjs가 복사(대표 261210).
// 내용은 화면에 적지 않는다: 실행할 때 docs/manual/README.md(목차) · 각 매뉴얼 .md를 읽어 그린다(tools/parts/md-blocks.js).
// 과제 261208-v3매뉴얼메뉴
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Full.dc.html", "utf8");
const MENU = require("./parts/p21-menu.json").menu;
const MI = MENU.findIndex(([g]) => g === "매뉴얼");
if (MI < 0) throw new Error("p21-menu.json에 매뉴얼 묶음이 없음");
const MD = fs.readFileSync(path.join(__dirname, "parts/md-blocks.js"), "utf8").replace(/^﻿/, "").replace(/\nif \(typeof module[^\n]*\n?$/, "\n");

const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("못 찾음: " + a + " / " + b); const ia = s.indexOf("\n", i) + 1; s = s.slice(0, ia) + rep + "\n" + s.slice(j); };   // 자리 표시줄은 남김
const BTN = "height:32px;box-sizing:border-box;padding:0 12px;border-radius:8px;font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;white-space:nowrap";
const ICO = (d, w) => `<svg width="${w || 18}" height="${w || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="${d}"></path></svg>`;
// 글 한 줄(꾸밈 조각들) — 링크 / 그냥 글
const PARTS = (x) => `<sc-for list="{{${x}.parts}}" as="p" hint-placeholder-count="2"><sc-if value="{{p.link}}" hint-placeholder-val="{{ false }}"><a href="{{p.href}}" target="_blank" rel="noopener" style="{{p.style}}">{{p.text}}</a></sc-if><sc-if value="{{p.plain}}" hint-placeholder-val="{{ true }}"><span style="{{p.style}}">{{p.text}}</span></sc-if></sc-for>`;

/* 1) 머리: 갈래 아이콘 · 이름 · 보는 사람 / 매뉴얼 탭 · 원본 열기 */
cut("<!-- ○자리:타이틀", "<!-- ●자리:타이틀 -->", `<div style="display:flex;align-items:flex-end;gap:8px">
<div role="tablist" aria-label="매뉴얼" style="display:flex;gap:2px;flex:1;min-width:0;overflow:hidden">
<sc-for list="{{mtabs}}" as="t" hint-placeholder-count="3"><button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.pick}}" style="height:44px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:0 12px;border:0;border-bottom:2px solid {{t.line}};background:transparent;font-family:inherit;cursor:pointer;color:{{t.ink}};font-size:14px;font-weight:{{t.weight}};margin-bottom:-1px;white-space:nowrap">{{t.label}}<sc-if value="{{t.soon}}" hint-placeholder-val="{{ false }}"><span style="font-size:12px;color:#6B6962;font-weight:500">준비 중</span></sc-if></button></sc-for>
</div>
<div style="display:flex;align-items:center;gap:8px;padding-bottom:6px;flex:none">
<sc-if value="{{srcOn}}" hint-placeholder-val="{{ true }}"><a href="{{srcHref}}" target="_blank" rel="noopener" aria-label="원본 파일 열기 {{srcName}}" style="${BTN};display:flex;align-items:center;gap:6px;text-decoration:none;border:1px solid #CFCCC5;background:#FFFFFF;color:#2E2D29">${ICO("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6", 16)}원본 {{srcName}}</a></sc-if>
</div>
</div>
`);

/* 2) 본문: 글(마크다운 블록) + 오른쪽 목차 / 준비 중 · 읽는 중 · 못 읽음 */
cut("<!-- ○자리:본문", "<!-- ●자리:본문 -->", `<div id="man-scroll" style="flex:1;min-height:0;overflow:auto;margin:0 -28px;padding:8px 28px 64px;display:flex;align-items:flex-start;gap:40px">
<sc-if value="{{stOn}}" hint-placeholder-val="{{ false }}"><div role="status" style="margin:40px auto;max-width:420px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
<span style="width:48px;height:48px;border-radius:12px;background:#EFEEEB;color:#6B6962;display:flex;align-items:center;justify-content:center">${ICO("{{stIcon}}", 24)}</span>
<div style="font-size:16px;font-weight:700">{{stTitle}}</div>
<div style="font-size:13px;color:#6B6962;line-height:1.7">{{stSub}}</div>
</div></sc-if>
<sc-if value="{{docOn}}" hint-placeholder-val="{{ true }}"><article aria-label="{{mDoc}}" style="flex:1;min-width:0;max-width:760px;display:flex;flex-direction:column;gap:14px">
<sc-if value="{{tocTop}}" hint-placeholder-val="{{ false }}"><nav aria-label="이 문서 목차" style="order:1;display:flex;flex-direction:column;gap:0;padding:10px 14px;border-radius:8px;border:1px solid #EFEEEB"><div style="padding:2px 0 6px;font-size:12px;font-weight:500;color:#6B6962">목차</div><sc-for list="{{toc}}" as="t" hint-placeholder-count="5"><button type="button" onClick="{{t.pick}}" style="border:0;background:transparent;font-family:inherit;cursor:pointer;text-align:left;padding:3px 0 3px {{t.pad}}px;font-size:13px;line-height:1.5;color:{{t.ink}};font-weight:{{t.weight}}">{{t.text}}</button></sc-for></nav></sc-if>
<sc-for list="{{blocks}}" as="b" hint-placeholder-count="6">
<sc-if value="{{b.isH1}}" hint-placeholder-val="{{ false }}"><h1 id="{{b.id}}" style="{{b.style}}">${PARTS("b")}</h1></sc-if>
<sc-if value="{{b.isH2}}" hint-placeholder-val="{{ false }}"><h2 id="{{b.id}}" style="{{b.style}}">${PARTS("b")}</h2></sc-if>
<sc-if value="{{b.isH3}}" hint-placeholder-val="{{ false }}"><h3 id="{{b.id}}" style="{{b.style}}">${PARTS("b")}</h3></sc-if>
<sc-if value="{{b.isP}}" hint-placeholder-val="{{ true }}"><p style="{{b.style}}">${PARTS("b")}</p></sc-if>
<sc-if value="{{b.isHr}}" hint-placeholder-val="{{ false }}"><hr style="{{b.style}}"></sc-if>
<sc-if value="{{b.isCode}}" hint-placeholder-val="{{ false }}"><pre style="{{b.style}}">{{b.text}}</pre></sc-if>
<sc-if value="{{b.isQuote}}" hint-placeholder-val="{{ false }}"><div style="{{b.style}}"><sc-for list="{{b.lines}}" as="l" hint-placeholder-count="2"><div>${PARTS("l")}</div></sc-for></div></sc-if>
<sc-if value="{{b.isList}}" hint-placeholder-val="{{ false }}"><div role="list" style="{{b.style}}"><sc-for list="{{b.items}}" as="it" hint-placeholder-count="3"><div role="listitem" style="{{it.liStyle}}"><span aria-hidden="true" style="{{it.markStyle}}">{{it.n}}</span><div style="flex:1;min-width:0">${PARTS("it")}<sc-if value="{{it.hasSub}}" hint-placeholder-val="{{ false }}"><div role="list" style="{{it.subStyle}}"><sc-for list="{{it.sub}}" as="u" hint-placeholder-count="2"><div role="listitem" style="{{u.liStyle}}"><span aria-hidden="true" style="{{u.markStyle}}"></span><span>${PARTS("u")}</span></div></sc-for></div></sc-if></div></div></sc-for></div></sc-if>
<sc-if value="{{b.isTable}}" hint-placeholder-val="{{ false }}"><div style="overflow:auto;order:2"><table style="{{b.style}}"><thead><tr><sc-for list="{{b.head}}" as="c" hint-placeholder-count="3"><th style="{{c.style}}">${PARTS("c")}</th></sc-for></tr></thead><tbody><sc-for list="{{b.rows}}" as="r" hint-placeholder-count="2"><tr><sc-for list="{{r.cells}}" as="c" hint-placeholder-count="3"><td style="{{c.style}}">${PARTS("c")}</td></sc-for></tr></sc-for></tbody></table></div></sc-if>
</sc-for>
</article>
<nav aria-label="이 문서 목차" style="position:sticky;top:0;width:220px;flex:none;display:{{tocDisp}};flex-direction:column;gap:2px;padding-left:16px;border-left:1px solid #EFEEEB">
<div style="padding:4px 0 8px;font-size:12px;font-weight:500;color:#6B6962">이 문서 목차</div>
<sc-for list="{{toc}}" as="t" hint-placeholder-count="5"><button type="button" onClick="{{t.pick}}" style="border:0;background:transparent;font-family:inherit;cursor:pointer;text-align:left;padding:5px 0 5px {{t.pad}}px;font-size:13px;line-height:1.5;color:{{t.ink}};font-weight:{{t.weight}}">{{t.text}}</button></sc-for>
</nav></sc-if>
</div>`);

/* 3) 화면 값: 출결 전용 메서드 → 매뉴얼 값(manVals) + 마크다운 부품 */
{ const k = "  flash(t) {", i = s.indexOf(k); if (i < 0) throw new Error("flash 못 찾음");
  s = s.slice(0, i) + fs.readFileSync(path.join(__dirname, "gen-manual-vals.js"), "utf8").replace("__MI__", String(MI)).replace("/*__MD__*/", () => MD).replace("__MENU__", JSON.stringify(MENU[MI][1].map(([n, d]) => [n, d]))) + "\n" + s.slice(i); }
s = s.replace("this.state = Object.assign({ wide: true, rf: 0 }, { fa: true });  this.frameInit(2, 0); }", `this.state = Object.assign({ wide: true, rf: 0 }, { mTab: {}, mdT: 0 });  this.frameInit(${MI}, 3); }`);
{ const a = "  renderVals() {", i = s.indexOf(a), j = s.indexOf("\n}\n</script>", i); if (i < 0 || j < 0) throw new Error("renderVals 못 찾음");
  s = s.slice(0, i) + `  renderVals() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.manVals(v.accent));
    v.page = { title: v.mTitle, count: v.whoText, aside: { on: false } };   /* 제목 · 보는 사람은 틀이 그림 */
    this.frameApply(v);
    v.bgClick = () => {};
    return v;
  }` + s.slice(j); }
if (!new RegExp(`frameInit\\(${MI}, 3\\)`).test(s)) throw new Error("처음 상태를 변경 불가");
s = s.replace(/<title>[^<]*<\/title>/, "<title>매뉴얼</title>");
fs.writeFileSync(P + "Manual.dc.html", s);
console.log("ok project/Manual.dc.html", s.length);
