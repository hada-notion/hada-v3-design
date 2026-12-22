// 보기 방식 팝오버 — 공용 부품(대표 261213 "6묶음으로 확정, 각각 아이콘 정해서 팝오버 부품")
//   VIEWPOP.render(입력, 값) → 팝오버 마크업 한 덩이(글). 시트 C-P43이 이 함수로 그림 — 엔진 연결은 보기 몫(다음)
//   VIEWPOP.vals(입력, 값) → 엔진 템플릿 tpl/view-pop.html이 받을 평평한 값 { vp } (같은 모양 · 아래 vals 주석)
//   위 줄 = 묶음(아이콘 + 글) · 아래 = 고른 묶음의 세부(둘 이상일 때만) + 그 묶음 옵션 자리
// 입력 약속(엔진이 채워 넘김 — 판정 · 기억은 엔진 몫):
//   groups: [{ k, show, details: [{ k, show }] , opts? }]   k = GROUPS 열쇠. show = 보임(엔진이 명세 칸으로 판정). opts = 그 묶음 옵션 자리에 넣을 마크업(없으면 빈 자리)
//   cur:    { g, d }   지금 고른 묶음 · 세부(엔진이 묶음마다 마지막 세부를 기억해 넘김)
//   pick:   이름(글) — 마크업 onClick에 붙일 엔진 메서드 이름. 묶음 단추 = pick(g) · 세부 단추 = pick(g, d). 시트에서는 비움
// 규칙: 보임이 거짓인 묶음 · 세부는 그리지 않음 · 보이는 세부가 하나뿐이면 세부 줄 없음 · 동그란 면 없음(모서리 4~12) · 아이콘 Feather
// 색: 값 이름으로만 — 회색은 values.json 이름(조립 때 글자로, 대표 261213 섞은 안 A) · 고름 색은 강조 묶음 CSS 변수(var(--강조 …), 학원 스킨)
(function (root) {
  const GROUPS = [
    { k: "표", icon: "table", when: "언제나", details: [{ k: "표", icon: "table", when: "언제나" }, { k: "교차표", icon: "grid", when: "명세에 교차 설정(matrix)이 있을 때" }] },
    { k: "목록", icon: "list", when: "언제나", details: [{ k: "목록", icon: "list", when: "언제나" }, { k: "카드", icon: "layout", when: "언제나" }] },
    { k: "갤러리", icon: "image", when: "이미지 칸이 있을 때", details: [{ k: "세로", icon: "smartphone", when: "언제나" }, { k: "가로", icon: "monitor", when: "언제나" }] },
    { k: "캘린더", icon: "calendar", when: "날짜 칸이 있을 때", details: [{ k: "일정 목록", icon: "align-left", when: "언제나" }, { k: "주간", icon: "columns", when: "언제나" }, { k: "월간", icon: "calendar", when: "언제나" }, { k: "연간", icon: "grid", when: "언제나" }, { k: "근무표", icon: "users", when: "직원 메뉴만" }] },
    { k: "피드", icon: "message-square", when: "기록(피드 명세)이 있을 때", details: [{ k: "속성 줄", icon: "align-left", when: "언제나" }, { k: "댓글", icon: "message-circle", when: "언제나" }] },
    { k: "요약", icon: "bar-chart-2", when: "숫자 칸 또는 고르기 칸이 있을 때", details: [{ k: "숫자 카드", icon: "hash", when: "언제나" }, { k: "막대", icon: "bar-chart-2", when: "언제나" }, { k: "선", icon: "trending-up", when: "언제나" }, { k: "원", icon: "pie-chart", when: "언제나" }, { k: "기간", icon: "clock", when: "날짜 칸이 있을 때" }] },
  ];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  // 값(V) = { c(이름) → 색 글자, ca(이름, 투명도) → rgba 글자, icon(이름) → path d, acc: { 강조, 연한바탕 } 기본값(변수 대체값) }
  function render(inp, V) {
    const c = V.c, A = "var(--강조, " + V.acc.강조 + ")", AS = "var(--강조-연한바탕, " + V.acc.연한바탕 + ")";
    const svg = (n, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="${V.icon(n)}"></path></svg>`;
    const on = (inp.groups || []).filter((g) => g.show), G = (k) => GROUPS.find((x) => x.k === k), cur = inp.cur || {}, pk = inp.pick || "";
    const curG = on.find((g) => g.k === cur.g) || on[0]; if (!curG) return "";
    const tops = on.map((g) => { const s = g === curG, m = G(g.k);
      return `<button type="button" role="radio" aria-checked="${s}"${pk ? ` onClick="{{${pk}}}"` : ""} data-g="${esc(g.k)}" style="flex:1;min-width:0;height:64px;box-sizing:border-box;border:${s ? 2 : 1}px solid ${s ? A : c("회색-3")};border-radius:⟦값:모서리-기본⟧px;background:${s ? AS : c("회색-1")};color:${s ? A : c("회색-8")};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13px;font-weight:${s ? 700 : 500};font-family:inherit;cursor:pointer;padding:0">${svg(m.icon, 20)}${esc(g.k)}</button>`; }).join("");
    const ds = (curG.details || []).filter((d) => d.show), curD = ds.find((d) => d.k === cur.d) || ds[0];
    const sub = ds.length > 1 ? `<div role="radiogroup" aria-label="${esc(curG.k)} 세부" style="display:flex;flex-wrap:wrap;gap:⟦값:간격-기본⟧px">${ds.map((d) => { const s = d === curD, m = (G(curG.k).details || []).find((x) => x.k === d.k) || {};
      return `<button type="button" role="radio" aria-checked="${s}"${pk ? ` onClick="{{${pk}}}"` : ""} data-d="${esc(d.k)}" style="height:32px;box-sizing:border-box;padding:0 12px;border:0;border-radius:⟦값:모서리-기본⟧px;box-shadow:${s ? "none" : "inset 0 0 0 1px " + c("회색-2.2")};background:${s ? AS : c("회색-1")};color:${s ? A : c("회색-8")};font-weight:${s ? 700 : 500};font-size:13px;font-family:inherit;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:⟦값:간격-기본⟧px">${svg(m.icon, 14)}${esc(d.k)}</button>`; }).join("")}</div>` : "";
    const opt = `<div data-vp-opts="${esc(curG.k)}" style="border-top:1px solid ${c("회색-2")};padding-top:⟦값:간격-칸여백⟧px;display:flex;flex-direction:column;gap:⟦값:간격-칸여백⟧px">${curG.opts || `<div style="font-size:12px;color:${c("회색-6")}">${esc(curG.k)}${curD ? " · " + esc(curD.k) : ""} 옵션 자리</div>`}</div>`;
    return `<div role="dialog" aria-label="보기" style="width:428px;box-sizing:border-box;background:${c("회색-1")};border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 28px ${V.ca("회색-9", 0.16)},0 0 0 1px ${c("회색-2.2")};padding:14px 16px;display:flex;flex-direction:column;gap:⟦값:간격-칸여백⟧px">`
      + `<div style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${c("회색-9")}">보기 방식</div><div role="radiogroup" aria-label="보기 묶음" style="display:flex;gap:8px">${tops}</div>${sub}${opt}</div>`;
  }
  // 엔진 템플릿 꼴(tools/parts/tpl/view-pop.html) — 템플릿은 계산을 못 하므로 평평한 값 `{ vp: {…} }`을 미리 계산해 돌려줌(render와 같은 모양 · 같은 입력 약속)
  //   입력 = render와 같음. 다른 점 하나: pick은 글(메서드 이름)이 아니라 **함수** pick(g, d) → 그 단추의 onClick 핸들러(묶음 단추는 d 없이 pick(g)). 없으면 null
  //   값(V) = render와 같음(c · ca · icon · acc). 색은 값 이름에서 글자로, 고름 색은 var(--강조 …) 글
  //   돌려줌: vp = { on, bg, shadow, titleInk, tops[{k,t,on,bd,bg,ink,fw,path,pick}], subOn, subLabel, subs[{k,t,on,bg,sh,ink,fw,path,pick}], optK, optBd, phOn, ph, phInk }
  //   옵션 자리: 템플릿 안 `data-vp-opts` 칸에 엔진 조각이 sc-if 블록을 끼움(글 마크업 opts는 템플릿에 못 넣음) — 끼운 게 없으면 phOn(자리 안내 글)을 켬. 엔진은 phOn을 자기 판정으로 끌 수 있음
  function vals(inp, V) {
    const c = V.c, A = "var(--강조, " + V.acc.강조 + ")", AS = "var(--강조-연한바탕, " + V.acc.연한바탕 + ")";
    const on = (inp.groups || []).filter((g) => g.show), G = (k) => GROUPS.find((x) => x.k === k), cur = inp.cur || {}, pick = typeof inp.pick === "function" ? inp.pick : null;
    const curG = on.find((g) => g.k === cur.g) || on[0]; if (!curG) return { vp: { on: false, tops: [], subs: [] } };
    const ds = (curG.details || []).filter((d) => d.show), curD = ds.find((d) => d.k === cur.d) || ds[0];
    const tops = on.map((g) => { const s = g === curG; return { k: g.k, t: g.k, on: s, bd: (s ? 2 : 1) + "px solid " + (s ? A : c("회색-3")), bg: s ? AS : c("회색-1"), ink: s ? A : c("회색-8"), fw: s ? 700 : 500, path: V.icon(G(g.k).icon), pick: pick ? pick(g.k) : null }; });
    const subs = ds.length > 1 ? ds.map((d) => { const s = d === curD, m = (G(curG.k).details || []).find((x) => x.k === d.k) || {}; return { k: d.k, t: d.k, on: s, bg: s ? AS : c("회색-1"), sh: s ? "none" : "inset 0 0 0 1px " + c("회색-2.2"), ink: s ? A : c("회색-8"), fw: s ? 700 : 500, path: V.icon(m.icon), pick: pick ? pick(curG.k, d.k) : null }; }) : [];
    return { vp: { on: true, bg: c("회색-1"), shadow: "0 8px 28px " + V.ca("회색-9", 0.16) + ",0 0 0 1px " + c("회색-2.2"), titleInk: c("회색-9"), tops, subOn: subs.length > 0, subLabel: curG.k + " 세부", subs, optK: curG.k, optBd: c("회색-2"), phOn: !curG.opts, ph: curG.k + (curD ? " · " + curD.k : "") + " 옵션 자리", phInk: c("회색-6") } };
  }
  const VIEWPOP = { GROUPS, render, vals };
  if (typeof module !== "undefined" && module.exports) module.exports = VIEWPOP; else root.VIEWPOP = VIEWPOP;
})(typeof window !== "undefined" ? window : globalThis);
