// 공용 색 고르기 부품(대표 261213 · 🖥️ 요청 ④) — 옵션 10색 점 + #코드 입력 + RGB 직접 + 고른 색 미리보기. 순수 함수(엔진 메서드 아님) — window.COLORPICK · require 둘 다
//   COLORPICK.render(입력, 값) → 마크업 글 · COLORPICK.hex(v) · COLORPICK.pick(v, 이름표) 도우미. 시트 C-P44(gen-p44.cjs)가 이 함수로 그림
//   재료(그대로 옮김): tools/menus/base/color-extra.js clHex(#RRGGBB 검사) · clNamed/clLabel(이름 · 색코드) · clBg(입력 읽기) + 옵션 10색 점(OPTPAL0 core). 추가 판정(colorDup · colorAdd)은 엔진 core/04-js 그대로 — 이 부품은 그리지 않고 안내 글(msg)만 받음
// 입력(엔진 · 메뉴가 채워 넘김):
//   cur   지금 고른 색(#RRGGBB, 비면 안 고름)
//   pal   옵션 10색 [{ name, dot }] — 엔진 OPTPAL0 (점 색 = dot)
//   named { '#RRGGBB': '이름' } — clNamed (이미 이름 있는 색은 이름을 보임)
//   mode  'plain' = 색 추가(고르기 + 안내) · 'skin' = 학원 색(고르기 + 스킨 견본: 강조 · 연한 바탕 · 누름 + 진하게 안내)
//   msg   안내 한 줄(겹침 · 형식 오류 · '진하게 했습니다' — 엔진 판정 · SKIN.make 메모, 부품은 그대로 보임) · tone = 'err' | 'info' | ''
//   skin  mode 'skin'일 때 SKIN.make 결과 { 강조, 연한바탕, 누름, 위글자 }
//   pickDot  점 누름 콜백 이름 · pickHex  #코드 입력 콜백 이름 · pickRgb  RGB 고르기(color input) 콜백 이름 — 시트에서는 비움
// 규칙: 점 = 28px 사각 모서리 6(동그란 면 없음) · 색은 값 이름 + 강조 묶음 변수 · 글씨 13 · 안내 12
(function (root) {
  const hex = (v) => { v = String(v == null ? "" : v).trim(); return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : ""; };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  function render(inp, V) {
    const c = V.c, cur = hex(inp.cur), A = "var(--강조, " + V.acc.강조 + ")", cb = (n) => (n ? ` onClick="{{${n}}}"` : "");
    const dots = (inp.pal || []).map((p) => { const on = cur && cur === p.dot.toUpperCase();
      return `<button type="button" role="radio" aria-checked="${!!on}" aria-label="${esc(p.name)} ${esc(p.dot)}" title="${esc(p.name)} ${esc(p.dot)}"${cb(inp.pickDot)} data-hex="${esc(p.dot)}" style="width:28px;height:28px;box-sizing:border-box;border:${on ? 2 : 1}px solid ${on ? c("회색-9") : c("회색-2.2")};border-radius:6px;background:${p.dot};padding:0;cursor:pointer;flex:none;${on ? `box-shadow:0 0 0 2px ${c("회색-1")} inset;` : ""}"></button>`; }).join("");
    const label = cur ? ((inp.named || {})[cur] ? esc(inp.named[cur]) + " " : "") + cur : "고르지 않음";
    const hexIn = `<input type="text" aria-label="색코드 직접 입력(#RRGGBB)" placeholder="#RRGGBB" value="${esc(cur)}" maxlength="7"${inp.pickHex ? ` onInput="{{${inp.pickHex}}}"` : ""} style="width:104px;height:32px;box-sizing:border-box;border:1px solid ${c("회색-3")};border-radius:6px;padding:0 10px;font:inherit;font-size:13px;color:${c("회색-9")};background:${c("회색-1")}">`;
    const rgb = `<label style="display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px 0 4px;border:1px solid ${c("회색-3")};border-radius:6px;font-size:13px;color:${c("회색-8")};cursor:pointer"><input type="color" aria-label="RGB 직접 고르기" value="${esc((cur || "⟦값:파랑-7|글자⟧").toLowerCase())}"${inp.pickRgb ? ` onInput="{{${inp.pickRgb}}}"` : ""} style="width:24px;height:24px;border:0;padding:0;background:transparent;cursor:pointer">RGB 고르기</label>`;
    const msg = inp.msg ? `<div role="${inp.tone === "err" ? "alert" : "status"}" style="font-size:12px;line-height:1.5;color:${inp.tone === "err" ? c("빨강-7") : c("회색-6")}">${esc(inp.msg)}</div>` : "";
    let prev = "";
    if (inp.mode === "skin" && inp.skin) { const s = inp.skin;
      prev = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:2px"><span style="height:32px;padding:0 14px;border-radius:⟦값:모서리-기본⟧px;background:${s.강조};color:${s.위글자};font-size:13px;font-weight:⟦값:굵기-700⟧;display:inline-flex;align-items:center">저장</span><span style="height:32px;padding:0 14px;border-radius:⟦값:모서리-기본⟧px;background:${s.누름};color:${s.위글자};font-size:13px;font-weight:⟦값:굵기-700⟧;display:inline-flex;align-items:center">누른 모양</span><span style="height:32px;padding:0 12px;border-radius:⟦값:모서리-기본⟧px;background:${s.연한바탕};color:${s.강조};font-size:13px;font-weight:⟦값:굵기-700⟧;display:inline-flex;align-items:center;box-shadow:inset 3px 0 0 ${s.강조}">선택된 줄</span><span style="font-size:13px;font-weight:⟦값:굵기-600⟧;color:${s.강조};text-decoration:underline;text-underline-offset:3px">링크</span></div>`; }
    else if (cur) prev = `<div style="display:flex;align-items:center;gap:8px"><span style="width:40px;height:28px;border-radius:6px;background:${cur};box-shadow:inset 0 0 0 1px ${c("회색-2.2")}"></span><span style="font-size:13px;color:${c("회색-8")}">${label}</span></div>`;
    return `<div role="group" aria-label="색 고르기" style="width:360px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;background:${c("회색-1")};border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 28px ${V.ca("회색-9", 0.16)},0 0 0 1px ${c("회색-2.2")};padding:14px 16px">`
      + `<div style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${c("회색-9")}">${inp.mode === "skin" ? "학원 색" : "색"}<span style="font-weight:⟦값:굵기-400⟧;color:${c("회색-6")}"> · ${label}</span></div>`
      + `<div role="radiogroup" aria-label="옵션 10색" style="display:flex;gap:4px;flex-wrap:wrap">${dots}</div>`
      + `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${hexIn}${rgb}</div>${prev}${msg}</div>`;
  }
  const COLORPICK = { render, hex };
  if (typeof module !== "undefined" && module.exports) module.exports = COLORPICK; else root.COLORPICK = COLORPICK;
})(typeof window !== "undefined" ? window : globalThis);
