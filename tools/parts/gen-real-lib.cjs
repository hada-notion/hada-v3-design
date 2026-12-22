// 실제 부품 장 생성기 공용 도우미(gen-p01 · gen-p03a)
// 장 한 벌 = 머리 · 그림 카드(앱이 실제 쓰는 부품 원본을 읽어 그림) · 끝 카드 둘('쓰는 곳' · '입력 값 규격'). 색은 values.json 이름(새 hex를 쓰지 않음).
// 본보기 = gen-p07(tpl을 읽어 그림) · gen-p10(rec-list) · gen-p44('부품 입력 약속' 표 꼴). 이 파일은 읽기만 함 — 앱 파일은 고치지 않는다.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", "..");
const V = require("./values/values.json").색;
const C = (n) => { if (!V[n]) throw new Error("값 이름 없음: " + n); return V[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2.2"), OFFW = C("회색-1.5"), WHITE = C("회색-1"), ACC = C("파랑-7"), TXT = C("회색-8"), BOX = C("회색-3");
const MONO = "ui-monospace,Consolas,monospace";
const rd = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

// 표(이름 · 형 · 예 · 뜻) — gen-p44 '부품 입력 약속' 꼴. head = 머리글, rows = 줄들, ws = 칸 너비(px, 마지막 칸은 남는 폭)
const tbl = (head, rows, ws) => { ws = ws || head.map((_, i) => (i === head.length - 1 ? 0 : i === 0 ? 170 : 140));
  const cell = (c, i, hd) => `<span style="${ws[i] ? `width:${ws[i]}px;flex:none` : "flex:1;min-width:0"};padding:${hd ? 6 : 5}px 10px;box-sizing:border-box;${hd ? "" : i === 0 ? `font-family:${MONO};color:${C("회색-8")};` : `color:${i === head.length - 1 ? C("회색-7") : SUB};`}word-break:break-all">${esc(c)}</span>`;
  return `<div style="border:1px solid ${LINE};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;background:${WHITE}"><div style="display:flex;background:${OFFW};font-size:12px;font-weight:⟦값:굵기-700⟧;color:${TXT}">${head.map((h, i) => cell(h, i, 1)).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${C("회색-2")};font-size:12px;line-height:1.6">${r.map((c, i) => cell(c, i, 0)).join("")}</div>`).join("")}</div>`; };

// 그림 카드: no · 제목 · 설명(왼쪽 위 글) · 안쪽(그림 덩이) — 그림 덩이는 흰 바탕 위 회색 우물
const card = (no, title, lead, inner) => `<section style="width:100%;box-sizing:border-box;background:${WHITE};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${esc(title)}</span></div>${lead ? `<div style="font-size:13px;line-height:1.7;color:${TXT}">${lead}</div>` : ""}${inner}</section>`;
const well = (inner, o) => { o = o || {}; return `<div style="background:${OFFW};border-radius:⟦값:모서리-큰⟧px;padding:16px;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:${o.gap || 24}px;align-items:flex-start">${inner}</div>`; };
const state = (name, inner, note) => `<div style="display:flex;flex-direction:column;gap:6px;min-width:0"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:${TXT}">${esc(name)}</span>${inner}${note ? `<span style="font-size:12px;color:${SUB};line-height:1.6">${esc(note)}</span>` : ""}</div>`;
const code = (t) => `<code style="font-family:${MONO};font-size:12px;background:${OFFW};padding:2px 6px;border-radius:⟦값:모서리-작은⟧px">${esc(t)}</code>`;

// 화면 한 장(w×h)을 scale배로 줄여 보임 — 안쪽은 실제 앱 CSS가 그림. wrapCls = 앞에 붙는 격리 클래스
const scaled = (inner, w, h, sc, cls) => `<div style="width:${Math.round(w * sc)}px;height:${Math.round(h * sc)}px;flex:none;overflow:hidden;border-radius:10px;border:1px solid ${LINE};position:relative;background:${WHITE}"><div class="${cls || "gv"}" style="width:${w}px;height:${h}px;transform:scale(${sc});transform-origin:0 0;position:relative;font-family:'Noto Sans KR',system-ui,sans-serif;color:${INK};overflow:hidden">${inner}</div></div>`;

// '쓰는 곳' 카드 — sheet-parts.json 그 장 줄(손으로 적은 쓰는 곳) + rebuild --where 의 화면 이름 목록(*전부 · *엔진을 풀어 줌)
const whereList = () => { const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools", "rebuild.cjs"), "--where"], { cwd: ROOT, encoding: "utf8" }); const m = (r.stdout || "").match(/매니페스트 \d+개:\n([\s\S]*?)(\n\n|$)/); return m ? m[1].split(/\s+/).filter(Boolean) : []; };
const whereCard = (no, sheetId, extra) => { const SP = JSON.parse(rd("tools/parts/sheet-parts.json")), line = SP[sheetId] || [], names = whereList(), all = line.some((x) => /^\*전부/.test(x)) || line.some((x) => /^\*엔진/.test(x));
  const fixed = line.filter((x) => !/^\*/.test(x)).map((x) => x.replace(/^=/, ""));
  const body = (fixed.length ? `<div style="font-size:13px;line-height:1.8;color:${TXT}"><b>쓰는 곳(손으로 적음 · tools/parts/sheet-parts.json ${esc(sheetId)} 줄)</b> · ${fixed.map(esc).join(" · ")}</div>` : "") +
    (all ? `<div style="font-size:13px;line-height:1.8;color:${TXT}"><b>화면 ${names.length}개</b>(rebuild --where 의 매니페스트 이름 — 이 부품이 틀로 들어가 모든 화면이 씀)</div><div style="display:flex;flex-wrap:wrap;gap:6px">${names.map((n) => `<span style="font-family:${MONO};font-size:12px;padding:2px 8px;border-radius:999px;background:${OFFW};color:${C("회색-7")}">${esc(n)}</span>`).join("")}</div>` : "") +
    (extra ? `<div style="font-size:13px;line-height:1.8;color:${TXT}">${extra}</div>` : "");
  return card(no, "쓰는 곳", "", body); };

// 장 틀(머리 + 카드들 + 끝 카드들). title = 큰 제목 · lead = 머리 설명 · H = 넘겨 보기 높이 · css = helmet에 더할 CSS · script = renderVals 몸통(기본: 빈 값)
const shell = (o) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${esc(o.htmlTitle)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
body{margin:0}
html,body,*{scrollbar-width:thin;scrollbar-color:transparent transparent}
*:hover{scrollbar-color:${C("회색-3")} transparent}
button,input,select,textarea{font-family:inherit}
${o.css || ""}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${OFFW};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">${esc(o.title)}</span><span style="font-size:14px;color:${SUB};line-height:1.7">${o.lead}</span></div>
${o.body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${o.H}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;

// 입구 CSS(tools/build-app.cjs 의 <style id="app-gate-css"> 덩이)를 읽어 장 안에서만 쓰게 함 — 화면 전체 규칙(html · body · #out · #gate)은 뺌, ${…} 끼움(알림 띠 모양)도 뺌.
// 선택자 앞에 접두 `pre`를 붙여 앱 밖(이 장)에서 다른 그림과 섞이지 않게 함. @media 안 규칙은 그대로 둠(좁은 화면 장은 iframe으로 그림)
const gateCss = () => { const s = rd("tools/build-app.cjs"), a = s.indexOf('const css = `<style id="app-gate-css">'), b = s.indexOf("</style>`;", a);
  if (a < 0 || b < a) throw new Error("build-app.cjs 의 app-gate-css 덩이를 못 찾음 — 입구 CSS 위치가 바뀜");
  return s.slice(s.indexOf("\n", a) + 1, b).split("\n").filter((l) => l.trim() && !/^\$\{/.test(l.trim()) && !/^(html,body|#out|#gate)/.test(l)).join("\n"); };
const scope = (css, pre) => { // 한 줄 규칙 하나씩 — `a,b{…}` → `pre a,pre b{…}`. @media 덩이 · 주석 줄은 그대로 둠
  return css.split("\n").map((l) => { const m = l.match(/^([^{@/][^{]*)\{(.*)$/); if (!m) return l; return m[1].split(",").map((x) => pre + " " + x.trim()).join(",") + "{" + m[2]; }).join("\n"); };
// 예시 단추 · 이름 약속 읽기: JS 객체 꼴 부품(GP = { 이름:(인자)=>…, … })에서 앞 주석 + 이름 + 인자를 뽑아 표 줄로
const fnTable = (src, obj) => { const rows = []; let cm = []; for (const l of src.split("\n")) { const t = l.trim();
    if (/^\/\//.test(t)) { cm.push(t.replace(/^\/\/\s?/, "")); continue; }
    const m = l.match(/^  (\w+):\(?([^)=]*?)\)?=>/); if (m) { rows.push([obj + "." + m[1], "(" + m[2].trim() + ")", cm.join(" ")]); }
    cm = []; }
  return rows; };
module.exports = { fs, path, ROOT, C, esc, INK, SUB, LINE, OFFW, WHITE, ACC, TXT, BOX, MONO, rd, tbl, card, well, state, code, scaled, whereCard, whereList, shell, gateCss, scope, fnTable };
