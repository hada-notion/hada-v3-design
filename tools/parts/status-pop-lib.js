// 상태 바꾸기 팝오버 status-pop — 공용 부품 (모듈 ①-09 상태 · 4-01 팝오버). 상태 칸(점 + 글)을 누르면 단계 목록 · 못 바꾸면 이유 한 줄. 껍데기(자리 · 층 · 닫기)는 POPSHELL(pop-shell-lib.js)이 맡음.
//   STATUSPOP.plan({ stages, cur, auto?, can?, whyNo?, whyAuto? }) → { mode: "list" | "blocked", why, cur, rows } — 순수 계산(시험 가능)
//     stages = 선언한 단계 순서 [{ t, dot, ink, notify? }] — dot · ink = 뜻 색(val-lib valMake('dot', 글, 뜻)이 준 cdot · cink를 그대로) · notify = 학부모 알림이 걸린 단계
//     cur = 지금 단계(비면 빈 값) · auto = 다른 값으로 정해지는 상태(판정 함수) → 읽기만, 이유 한 줄(문자열이면 그 글) · can === false = 권한 없음(whyNo = 이유)
//     rows = 다음 단계가 맨 위, 나머지는 선언한 순서 · { t, dot, ink, on(지금 단계), next, notify }
//   STATUSPOP.html(값, { dot, ink, dotOff?, blocked?, label? }) → 상태 칸 마크업(button[data-status-pop]) — 점(8px 사각 · 모서리-작은) + 글 · 빈 값은 비활성 점 + 글 없음
//   STATUSPOP.open({ anchor, ...plan 입력, onPick(단계 t), onConfirm?(단계, go) }) → { close() } | null
//     mode list = 팝오버 층에 단계 목록(지금 단계 = 강조-연한바탕 + ✓ · 방향키 · Enter · Esc) · 지금 단계를 누르면 그냥 닫힘
//     notify 단계를 고르면 onConfirm(단계, go)를 부름 — 확인 창은 쓰는 쪽(4-05)이 띄우고 담당자가 확인하면 go() → onPick. onConfirm이 없으면 바꾸지 않음(자동 발송 없음)
//     mode blocked = 말풍선 층에 이유 한 줄(글-흐림), 마우스 · 초점이 나가거나 다음 키 · 누름 · 4초 뒤 닫힘
//   엔진 템플릿 꼴 = tpl/status-pop.html (STATUSPOP.vals)
(function (root) {
  const shell = () => root.POPSHELL || (typeof require === "function" ? (function () { try { return require("./pop-shell-lib.js"); } catch (e) { return null; } })() : null);
  const WHY_NO = "바꿀 권한이 없습니다", WHY_AUTO = "다른 값으로 정해지는 상태라 직접 바꿀 수 없습니다", WHY_NONE = "고를 단계가 없습니다";
  const DOT_OFF = "⟦값:회색-4⟧", INK = "⟦값:회색-9⟧", DIM = "⟦값:회색-6⟧";
  const DOT = "display:inline-block;flex:none;width:8px;height:8px;border-radius:⟦값:모서리-작은⟧px;";
  const BTN = "display:inline-flex;align-items:center;gap:⟦값:간격-기본⟧px;max-width:100%;box-sizing:border-box;border:0;background:transparent;padding:0;margin:0;font-family:inherit;⟦값:글자꼴-본문-강조⟧;color:" + INK + ";";
  const ROW = "display:flex;align-items:center;gap:⟦값:간격-기본⟧px;width:100%;box-sizing:border-box;min-height:32px;padding:0 ⟦값:간격-칸여백⟧px;border:0;background:transparent;text-align:left;font-family:inherit;⟦값:글자꼴-본문⟧;color:" + INK + ";cursor:pointer;";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const BELL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>';
  const CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  function plan(o) {
    o = o || {}; const S = Array.isArray(o.stages) ? o.stages : [], cur = o.cur == null ? "" : String(o.cur);
    if (o.can === false) return { mode: "blocked", why: o.whyNo || WHY_NO, cur, rows: [] };
    if (o.auto) return { mode: "blocked", why: typeof o.auto === "string" ? o.auto : (o.whyAuto || WHY_AUTO), cur, rows: [] };
    if (!S.length) return { mode: "blocked", why: WHY_NONE, cur, rows: [] };
    const ci = S.findIndex((x) => x.t === cur), nx = ci < 0 ? (cur ? -1 : 0) : ci + 1 < S.length ? ci + 1 : -1;   // 빈 값 → 첫 단계가 다음 · 마지막 단계 · 선언에 없는 옛 값 → 다음 없음
    const mk = (x, i) => ({ t: x.t, dot: x.dot, ink: x.ink, on: x.t === cur, next: i === nx, notify: !!x.notify });
    const rows = S.map(mk), first = rows.filter((r) => r.next), rest = rows.filter((r) => !r.next);
    return { mode: "list", why: "", cur, rows: first.concat(rest) };
  }
  function html(text, o) {
    o = o || {}; const t = String(text == null ? "" : text), dis = !!(o.blocked), c = t ? (o.dot || o.dotOff || DOT_OFF) : (o.dotOff || DOT_OFF);
    return '<button type="button" data-status-pop="1" data-status-v="' + esc(t) + '" aria-haspopup="' + (dis ? "false" : "menu") + '"' + (dis ? ' aria-disabled="true"' : "") + ' aria-label="' + esc(o.label || "상태") + (t ? " · " + esc(t) : " · 비어 있음") + '" style="' + BTN + "cursor:" + (dis ? "default" : "pointer") + '"><span style="' + DOT + "background:" + c + '"></span>' + (t ? '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:' + (o.ink || INK) + '">' + esc(t) + "</span>" : "") + "</button>";
  }
  function listHtml(P) {
    return '<div data-status-list="1" style="display:flex;flex-direction:column;min-width:160px;padding:⟦값:간격-붙임⟧px 0">' + P.rows.map((r, i) => '<button type="button" role="menuitemradio" aria-checked="' + (r.on ? "true" : "false") + '" data-status-row="' + i + '" data-t="' + esc(r.t) + '" style="' + ROW + (r.on ? "background:⟦값:강조-연한바탕⟧;" : "") + '"><span style="' + DOT + "background:" + (r.dot || P.dotOff || DOT_OFF) + '"></span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:' + (r.ink || INK) + ";" + (r.on ? "font-weight:⟦값:굵기-600⟧" : "") + '">' + esc(r.t) + "</span>" + (r.next ? '<span style="flex:none;⟦값:글자꼴-꼬리표⟧;color:' + DIM + '">다음</span>' : "") + (r.notify ? '<span title="학부모 알림이 걸린 단계" style="flex:none;display:inline-flex;color:' + DIM + '">' + BELL + "</span>" : "") + (r.on ? '<span style="flex:none;display:inline-flex;color:⟦값:강조⟧">' + CHECK + "</span>" : "") + "</button>").join("") + "</div>";
  }
  function vals(o) {   // 엔진 템플릿 값 — 이름만 정함(자리 · 층은 POPSHELL.vals가 따로)
    const P = plan(o), cur = P.cur, S = (o && o.stages) || [], c = S.find((x) => x.t === cur) || {};
    return { sp: { btn: html(cur, { dot: c.dot, ink: c.ink, dotOff: o && o.dotOff, blocked: P.mode === "blocked" }), mode: P.mode, why: P.why, listOn: P.mode === "list", whyOn: P.mode === "blocked", rows: P.rows.map((r) => Object.assign({}, r, { dot: r.dot || (o && o.dotOff) || DOT_OFF, ink: r.ink || INK, bg: r.on ? "⟦값:강조-연한바탕⟧" : "transparent" })), whySt: "⟦값:글자꼴-세부설명⟧;color:" + DIM } };
  }
  function open(o) {
    const POPSHELL = shell(); if (!POPSHELL || typeof document === "undefined" || !o || !o.anchor) return null;
    const P = plan(o); P.dotOff = o.dotOff;
    if (P.mode === "blocked") {
      const el = document.createElement("div"); el.setAttribute("data-status-why", "1"); el.style.cssText = "padding:⟦값:간격-기본⟧px ⟦값:간격-칸여백⟧px;max-width:260px;⟦값:글자꼴-세부설명⟧;color:" + DIM; el.textContent = P.why;
      const h = POPSHELL.open({ anchor: o.anchor, el, layer: "말풍선", role: "tooltip", label: P.why }), off = () => { h.close(false); o.anchor.removeEventListener("pointerleave", off); o.anchor.removeEventListener("blur", off); };
      o.anchor.addEventListener("pointerleave", off); o.anchor.addEventListener("blur", off);
      const gone = () => { off(); document.removeEventListener("keydown", gone, true); document.removeEventListener("pointerdown", gone, true); }; setTimeout(() => { if (!h.closed) { document.addEventListener("keydown", gone, true); document.addEventListener("pointerdown", gone, true); } }, 0); setTimeout(gone, 4000);   // 칸을 눌러 · Enter로 열면 마우스 나감 · 초점 나감이 안 올 수 있어 — 다음 키 · 누름 · 4초에도 닫힘
      return h;
    }
    const el = document.createElement("div"); el.innerHTML = listHtml(P); let h = null;
    const pick = (r) => { if (r.on) { h.close(true); return; } const go = () => { if (o.onPick) o.onPick(r.t); }; h.close(true); if (r.notify) { if (o.onConfirm) o.onConfirm(r.t, go); return; } go(); };   // 알림 단계 = 확인 없이는 안 바뀜
    const btns = [].slice.call(el.querySelectorAll("[data-status-row]"));
    btns.forEach((b, i) => { b.addEventListener("click", (e) => { e.stopPropagation(); pick(P.rows[i]); }); b.addEventListener("pointerenter", () => { if (!P.rows[i].on) b.style.background = "⟦값:회색-2⟧"; }); b.addEventListener("pointerleave", () => { b.style.background = P.rows[i].on ? "⟦값:강조-연한바탕⟧" : "transparent"; }); });
    el.addEventListener("keydown", (e) => { const k = e.key, i = btns.indexOf(document.activeElement); if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); btns[i < 0 ? 0 : (i + (k === "ArrowDown" ? 1 : btns.length - 1)) % btns.length].focus(); } });
    h = POPSHELL.open({ anchor: o.anchor, el, layer: "팝오버", role: "menu", label: o.label || "상태 바꾸기", onClose: o.onClose });
    const f = btns.find((b, i) => P.rows[i].on) || btns[0]; if (f) f.focus(); return h;
  }
  const STATUSPOP = { plan, html, listHtml, vals, open, WHY_NO, WHY_AUTO };
  if (typeof module !== "undefined" && module.exports) module.exports = STATUSPOP; else root.STATUSPOP = STATUSPOP;
})(typeof window !== "undefined" ? window : globalThis);
