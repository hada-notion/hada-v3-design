// 보기 장(C-P62 캘린더 · C-P63 피드 · C-P64 대시 카드형) 공용 도우미 — 대표 261214 "화면은 딱 보기까지" (2-2-26)
// 조각 = tools/parts/view-sheets/frag/<이름>.t.html(타이틀 줄 1159×134) + .b.html(본문 + 보조창 1159×710) — capture.cjs 가 앱 화면에서 렌더된 DOM을 계산된 CSS 그대로 뜬 것(손그림 0).
// 장 하나 = makeSheet() 한 번 → { frame(이름, 설명, 배율), style(), missing(), keyReq() } — 같은 style 묶음은 클래스(.q62-N)로 한 번만 적음(gen-p37과 같은 길).
const fs = require("fs"), path = require("path");
const L = require("./parts-lib2.cjs");
const { A, G, BG, LBD, card, well, st, note, tbl } = L;
const FRAG = path.join(__dirname, "view-sheets", "frag");
const W = 1159, TH = 134, BH = 710;   // 앱 본문 폭(채팅 닫힘 1440) · 타이틀 줄 · 본문 높이

function makeSheet(pre) {
  const css = new Map();
  const cls = (h) => h.replace(/ style="([^"]*)"/g, (m, s) => {
    if (/flex-wrap:wrap/.test(s)) s = s.replace(/(^|;)width:([0-9.]+)px/, (w, a, n) => `${a}width:${Math.ceil(+n) + 1}px`);
    if (!css.has(s)) css.set(s, pre + "-" + css.size.toString(36));
    return ` class="${css.get(s)}"`;
  });
  const frag = (n) => { const f = path.join(FRAG, n + ".html"); if (!fs.existsSync(f)) throw new Error("조각 없음: " + n + " — node tools/parts/view-sheets/capture.cjs 로 뜰 것"); return cls(fs.readFileSync(f, "utf8")); };
  // 한 장면 = 타이틀 줄 위 + 본문 아래, 배율 sc로 줄여 보임(안쪽은 실제 앱 CSS)
  const frame = (name, label, sc) => { sc = sc || 0.75; const w = Math.round(W * sc), h = Math.round((TH + BH) * sc);
    return st(label, `<div style="width:${w}px;height:${h}px;flex:none;overflow:hidden;border-radius:10px;border:1px solid ${LBD};position:relative;background:⟦값:회색-1⟧"><div class="${pre}" style="width:${W}px;height:${TH + BH}px;transform:scale(${sc});transform-origin:0 0;position:relative;display:flex;flex-direction:column;font-family:'Noto Sans KR',system-ui,sans-serif;overflow:hidden"><div style="width:${W}px;height:${TH}px;flex:none;position:relative">${frag(name + ".t")}</div><div style="width:${W}px;height:${BH}px;flex:none;position:relative">${frag(name + ".b")}</div></div></div>`); };
  // 부품에 없는 칸 — 그리지 않고 비워 둠(대표 지시): 점선 칸 + 키 요청 번호
  const missing = (label, why, no) => st(label, `<div style="width:${Math.round(W * 0.75)}px;box-sizing:border-box;border:1px dashed ${G};border-radius:10px;padding:18px 20px;background:⟦값:회색-1⟧;display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">부품에 없음 — 비워 둠 · 키 요청 ${no}</span><span style="font-size:13px;line-height:1.7;color:⟦값:회색-8⟧">${why}</span></div>`);
  const keyReq = (no, title, rows) => card(no, title, "새로 그리지 않고 비워 둔 칸. 키 7갈래 번호는 기획 문서 2-2(화면작업-경계-부품제작-261214.md) — 키는 2-1 값 · 부품 세션이 만든다.", "갈래 ① 기간 ② 카드 보기 묶음 ③ 캘린더 ④ 창 칸 ⑤ 보조창 ⑥ 찾아 추가하기 ⑦ 이름", tbl(["보기", "없는 것", "갈래", "뜻 · 지금 모습"], rows, [90, 250, 60, 0]), 1);
  const RESET = `:where(.${pre}) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}`;
  const style = () => RESET + "\n" + [...css].map(([s, c]) => `.${c}{${s.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n");
  return { frame, missing, keyReq, style, stack: (xs) => well(xs.join(""), 1) };
}
module.exports = { makeSheet, card, well, st, note, tbl, L };
