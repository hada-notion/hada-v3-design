// 엔진 파일 나누기(코드 다이어트 B, 대표 261219): build-app이 화면 글(docs/app/<id>.html)을 다 만든 뒤 한 번에 부름. 원본(tools · project)은 그대로.
//   화면 64개가 같은 엔진(메서드 · 틀 마크업 · 부품 글)을 저마다 통째로 싣던 것을 공용 파일(docs/app/x/*.js) 하나로 빼고 화면은 그것을 불러 씀.
//   브라우저가 공용 파일을 한 번 받아 두고 다른 화면에서 다시 씀(파일 이름 = 내용 지문이라 바뀌면 이름도 바뀜 → 낡은 것을 쓸 일이 없음).
//   1) 통째로 같은 <script> 글(20KB 넘는 부품 글, 두 화면 이상 — 작은 글은 파일 수만 늘려 그대로 둠) → x/s-<지문>.js 로 빼고 <script src>로 부름(같은 자리 · 같은 차례).
//   2) Component 메서드: 두 화면 이상에 글자 그대로 같은 메서드 → x/e-<지문>.js 의 메서드 은행. 화면 클래스에는 자기만 쓰는 메서드만 남기고
//      클래스 맨 앞 static 블록의 __HM(this,[번호…])가 은행에서 그 화면 몫을 prototype에 붙임(클래스 메서드와 같은 꼴: 고칠 수 있음 · 셀 수 없음).
//      못 옮기는 것(생성자 · get/set · static · 이름이 둘 이상 · super · Component 이름을 부름 · 따로 떼면 문법이 깨지는 것)은 클래스에 그대로.
//   3) 틀 마크업(<template id="tpl">): 두 화면 이상에 있는 줄 → x/t-<지문>.js 의 줄 은행. 화면은 번호 목록으로 같은 글을 이어 innerHTML에 넣음.
// 같은 동작인지: tools/split-eng-check.cjs(나누기 전 · 뒤 화면을 열어 메서드 글 · 틀 마크업이 같은지 대조).
const crypto = require("crypto"), vm = require("vm");
const H = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 10);
const START = /^  (?:static\s+|async\s+|get\s+|set\s+|\*\s*)?[A-Za-z_$][\w$]*\s*\(/;
const CLS_A = "class Component extends DCLogic {\n", CLS_B = "\n}\n; return Component; })();";
const RT_CUT = "C = (function(){";
const js = (s) => JSON.stringify(s).replace(/<\/(script)/gi, "<\\/$1").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

function members(body) {
  const M = []; let cur = null;
  for (const l of body.split("\n")) { if (START.test(l)) { cur = { text: l }; M.push(cur); } else if (cur) cur.text += "\n" + l; else { cur = { text: l, head: 1 }; M.push(cur); } }
  const names = {};
  M.forEach((m) => { const k = !m.head && m.text.match(/^  (?:static\s+|async\s+|get\s+|set\s+|\*\s*)?([A-Za-z_$][\w$]*)/); m.name = k ? k[1] : null; m.plain = !m.head && !/^  (?:static|get|set)\s/.test(m.text); if (m.name) names[m.name] = (names[m.name] || 0) + 1; });
  M.forEach((m) => { m.can = m.plain && m.name !== "constructor" && names[m.name] === 1 && !/\bsuper\b/.test(m.text) && !/(^|[^\w$.])Component\b/.test(m.text) && !/\.#[A-Za-z_$]/.test(m.text); });
  return M;
}
const parses = (m) => { try { new vm.Script("({\n" + m + "\n})"); new vm.Script("(class{\n" + m + "\n})"); return true; } catch (e) { return false; } };

function split(list) {   // list = [{ id, html }] → { files: { "x/…js": 글 }, out: [{ id, html }] }
  const files = {};
  list = list.map(({ id, html }) => ({ id, html: html.replace(/\r\n?/g, "\n") }));   // HTML 읽기가 CR LF를 LF로 바꿈 — 밖으로 뺀 글도 같게
  // ── 2) 메서드 은행 ──
  const per = list.map(({ id, html }) => { const a = html.indexOf(CLS_A), b = a < 0 ? -1 : html.indexOf(CLS_B, a); if (a < 0 || b < 0) return null; return { a, b, M: members(html.slice(a + CLS_A.length, b)) }; });
  const seen = {}; per.forEach((p) => p && p.M.forEach((m) => { if (m.can) seen[m.text] = (seen[m.text] || 0) + 1; }));
  const okText = {}; Object.keys(seen).forEach((t) => { if (seen[t] >= 2) okText[t] = parses(t); });
  const bank = [], at = {};
  per.forEach((p) => p && p.M.forEach((m) => { if (m.can && okText[m.text] && !(m.text in at)) { at[m.text] = bank.length; bank.push(m.text); } }));
  const E = "window.__HM=(function(){\"use strict\";\nconst E=[\n" + bank.map((t) => "{\n" + t + "\n}").join(",\n") + "\n];\nreturn function(C,ix){const P=C.prototype;for(const i of ix){const o=E[i];for(const k of Object.getOwnPropertyNames(o))Object.defineProperty(P,k,{value:o[k],writable:true,enumerable:false,configurable:true});}};})();\n";
  new vm.Script(E);   // 문법이 깨지면 여기서 멈춤
  const eName = "x/e-" + H(E) + ".js"; if (bank.length) files[eName] = E;
  let out = list.map(({ id, html }, i) => { const p = per[i]; if (!p || !bank.length) return { id, html };
    const keep = [], ix = []; p.M.forEach((m) => { if (m.text in at && m.can) ix.push(at[m.text]); else keep.push(m.text); });
    if (!ix.length) return { id, html };
    const cls = CLS_A + "  static { __HM(this," + JSON.stringify(ix) + "); }\n" + keep.join("\n");   // 맨 앞 static 블록: 클래스의 다른 static 블록(app-inject srvWrap 등)보다 먼저 붙임
    try { new vm.Script("(" + cls + "\n})"); } catch (e) { throw new Error("split-eng " + id + ": 남긴 클래스 문법 — " + e.message); }
    html = html.slice(0, p.a) + cls + CLS_B + html.slice(p.b + CLS_B.length);
    // 런타임(live.cjs rt)과 클래스 글을 두 script로 나눔 — 런타임은 화면마다 같아 1)에서 공용 파일이 됨. 은행은 클래스 script 바로 앞에서 부름
    const c0 = html.lastIndexOf("<script>", p.a), cut = html.indexOf(RT_CUT, c0);
    if (c0 < 0 || cut < 0 || cut > p.a) throw new Error("split-eng " + id + ": 런타임 끝(" + RT_CUT + ")을 못 찾음");
    html = html.slice(0, cut) + "</script><script src=\"" + eName + "\"></script><script>" + html.slice(cut);
    return { id, html }; });
  // ── 3) 틀 마크업 줄 은행 ──
  const T0 = '<template id="tpl">', T1 = "</template>";
  const tp = out.map(({ html }) => { const a = html.indexOf(T0); if (a < 0) return null; const b = html.indexOf(T1, a); return b < 0 ? null : { a, b, L: html.slice(a + T0.length, b).split("\n") }; });
  const lc = {}; tp.forEach((t) => t && new Set(t.L).forEach((l) => { lc[l] = (lc[l] || 0) + 1; }));
  const lines = [], li = {}; tp.forEach((t) => t && t.L.forEach((l) => { if (lc[l] >= 2 && l.length >= 40 && !(l in li)) { li[l] = lines.length; lines.push(l); } }));
  const TJ = "window.__HT=(function(){\"use strict\";\nconst T=" + "[\n" + lines.map(js).join(",\n") + "\n];\nreturn function(q){const o=[];for(const x of q){if(typeof x==='string')o.push(x);else if(typeof x==='number')o.push(T[x]);else for(let i=0;i<x[1];i++)o.push(T[x[0]+i]);}document.getElementById('tpl').innerHTML=o.join('\\n');};})();\n";
  new vm.Script(TJ);
  const tName = "x/t-" + H(TJ) + ".js"; if (lines.length) files[tName] = TJ;
  out = out.map(({ id, html }, i) => { const t = tp[i]; if (!t || !lines.length) return { id, html };
    const q = []; for (const l of t.L) { const k = l in li ? li[l] : -1, last = q[q.length - 1];
      if (k < 0) { q.push(l); continue; }
      if (typeof last === "number" && last + 1 === k) { q[q.length - 1] = [last, 2]; continue; }
      if (Array.isArray(last) && last[0] + last[1] === k) { last[1]++; continue; }
      q.push(k); }
    if (!q.some((x) => typeof x !== "string")) return { id, html };
    html = html.slice(0, t.a) + "<script src=\"" + tName + "\"></script>" + T0 + T1 + "<script>__HT(["+ q.map((x) => typeof x === "string" ? js(x) : JSON.stringify(x)).join(",") + "])</script>" + html.slice(t.b + T1.length);
    return { id, html }; });
  // ── 1) 통째로 같은 <script> 글 ──
  const sc = {}; out.forEach(({ html }) => { const once = new Set(); html.replace(/<script>([\s\S]*?)<\/script>/g, (all, s) => { if (s.length >= 20000 && !once.has(s)) { once.add(s); sc[s] = (sc[s] || 0) + 1; } return all; }); });
  out = out.map(({ id, html }) => ({ id, html: html.replace(/<script>([\s\S]*?)<\/script>/g, (all, s) => { if (!(sc[s] >= 2)) return all; const f = "x/s-" + H(s) + ".js"; files[f] = s; return "<script src=\"" + f + "\"></script>"; }) }));
  return { files, out };
}
module.exports = { split };
