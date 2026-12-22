// node gen-p29.cjs <out> [height] — C-P29 차트 카드 · 요약 숫자 카드 · 홈 목록 카드 (차트 = 대표 261209 확정 + 앱 기준, 나머지 = 앱 첫 판)
const L = require("./parts-lib2.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, OK, OKB, ERR, ERRB, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, tag, tbl, dot, page } = L;

// ── 값(예시, 만원) — 앱 tools/pnl-charts.cjs 그대로 ──
const PAL = [["파랑", "⟦값:파랑-4|글자⟧"], ["주황", "#E9A663"], ["초록", "#7BC495"], ["보라", "#B79BE2"], ["청록", "#6FC2BB"], ["분홍", "#E58AB0"], ["노랑", "#E3C65C"], ["빨강", "#E58C82"], ["갈색", "#B79A7C"], ["회색", "#B7B5AE"]];
const C0 = PAL[0][1], C1 = PAL[9][1];
const REV = [2120, 2180, 2250, 2210, 2290, 2330, 2190, 2260, 2350, 2380, 2410, 2480];
const COST = [1580, 1600, 1620, 1610, 1640, 1650, 1620, 1650, 1670, 1680, 1690, 1710];
const W = [6, 7, 8, 9, 10, 11];
const man = (n) => Math.round(n).toLocaleString("ko-KR");
const f1 = (n) => Math.round(n * 10) / 10;
const X0 = 32, X1 = 626, YT = 22, YB = 142;

// ── 차트 그림(SVG) ──
const axis = (top, stp) => { let s = ""; for (let v = 0; v <= top; v += stp) { const y = f1(YB - (v / top) * (YB - YT)); s += `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="${v === 0 ? BD : LN}"/><text x="26" y="${f1(y + 4)}" font-size="11" text-anchor="end" fill="${G}">${v}</text>`; } return s; };
const xl = (n, i) => f1(X0 + ((X1 - X0) / n) * (i + 0.5));
const mon = () => W.map((m, i) => `<text x="${xl(W.length, i)}" y="160" font-size="11" text-anchor="middle" fill="${G}">${m + 1}월</text>`).join("");
const lab = (x, y, t, on) => (on ? `<text x="${x}" y="${f1(y)}" font-size="11" font-weight="500" text-anchor="middle" fill="${INK}">${t}</text>` : "");
const svgOpen = (l) => `<svg viewBox="0 0 640 168" width="100%" role="img" aria-label="${l}" style="display:block">`;
const yy = (v, top) => YB - (v / top) * (YB - YT);
function colChart(c0 = C0, c1 = C1, showAll) {
  const top = 2500, y = (v) => yy(v, top), band = (X1 - X0) / W.length, bw = Math.min(24, band * 0.3);
  let s = svgOpen("매출과 비용 막대 차트") + axis(top, 500) + mon();
  W.forEach((m, i) => { const cx = xl(W.length, i), last = i === W.length - 1; [[REV, c0, -bw - 2], [COST, c1, 2]].forEach(([A_, c, dx], k) => { const v = y(A_[m]); s += `<rect x="${f1(cx + dx)}" y="${f1(v)}" width="${f1(bw)}" height="${f1(YB - v)}" rx="3" fill="${c}"${last ? "" : ' opacity="0.45"'}/>`; if (!k) s += lab(f1(cx - bw / 2 - 2), v - 6, man(A_[m]), showAll || last); }); });
  return s + "</svg>";
}
function lineChart(c0 = C0, c1 = C1) {
  const top = 2500, y = (v) => yy(v, top);
  let s = svgOpen("매출과 비용 선 차트") + axis(top, 500) + mon();
  [[REV, c0], [COST, c1]].forEach(([A_, c], k) => {
    s += `<polyline fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${W.map((m, i) => xl(W.length, i) + "," + f1(y(A_[m]))).join(" ")}"/>`;
    W.forEach((m, i) => { const on = i === W.length - 1; s += `<circle cx="${xl(W.length, i)}" cy="${f1(y(A_[m]))}" r="${on ? 5 : 3}" fill="${c}" stroke="⟦값:회색-1|글자⟧" stroke-width="2"/>`; if (!k) s += lab(xl(W.length, i), y(A_[m]) - 10, man(A_[m]), on); });
  });
  return s + "</svg>";
}
const hbars = (rows, cv) => { const mx = Math.max(...rows.map((r) => r.val)); return `<div style="display:flex;flex-direction:column;gap:10px">${rows.map((r, i) => `<div style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;font-size:13px;gap:8px"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</span><span style="font-weight:⟦값:굵기-500⟧">${man(r.val)}</span><span style="width:40px;text-align:right;color:${G};font-size:12px">${r.pct}</span></div><div style="height:8px;border-radius:⟦값:모서리-작은⟧px;background:${LN}"><div style="height:8px;border-radius:⟦값:모서리-작은⟧px;background:${cv(i)};width:${Math.max(2, Math.round((r.val / mx) * 100))}%"></div></div></div>`).join("")}</div>`; };
const COSTS = [["강사 급여", 0.58], ["임대료", 0.22], ["교재 · 자료", 0.07], ["관리비 · 공과금", 0.06], ["알림톡 · 그 밖", 0.07]].map(([label, r]) => ({ label, val: COST[11] * r, r, pct: Math.round(r * 100) + "%" }));
const CLS = [["중3 수학 A반", 272], ["중2 수학 A반", 256], ["중2 영어 클리닉", 108], ["그 밖 클래스 14개", 1844]];
const hbarChart = () => { const rows = CLS.map(([label, val]) => ({ label, val, pct: Math.round((val / 2480) * 100) + "%" })); return hbars(rows, (i) => (i === rows.length - 1 ? C1 : C0)); };
const DCOL = [2, 6, 7, 3, 1]; // 앱 손익 비용 구성 처음 색(무작위, 초록부터): 초록 · 노랑 · 빨강 · 보라 · 주황
function donut(cols = DCOL, lb = 0) {
  const R = 52, Cc = 2 * Math.PI * R; let a = 0, arcs = "";
  COSTS.forEach((r, i) => { const Ln = (r.val / COST[11]) * Cc; arcs += `<circle cx="84" cy="84" r="${R}" fill="none" stroke="${PAL[cols[i]][1]}" stroke-width="26" stroke-dasharray="${f1(Math.max(0, Ln - 1.5))} ${f1(Cc)}" stroke-dashoffset="${f1(-a)}" transform="rotate(-90 84 84)"/>`; a += Ln; });
  return `<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px 16px"><svg viewBox="0 0 168 168" width="168" height="168" role="img" aria-label="비용 구성 원 차트" style="flex:none">${arcs}<text x="84" y="80" font-size="11" text-anchor="middle" fill="${G}">합계</text><text x="84" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="${INK}">${man(COST[11])}</text></svg><div style="flex:1 1 150px;min-width:150px;display:flex;flex-direction:column;gap:8px">${COSTS.map((r, i) => `<div style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="width:10px;height:10px;border-radius:⟦값:모서리-둥근⟧px;flex:none;background:${PAL[cols[i]][1]}"></span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</span><span style="color:${G}">${lb === 2 ? man(r.val) + " · " + r.pct : r.pct}</span></div>`).join("")}</div></div>`;
}

// ── 카드 머리 ──
const GEAR = "M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4";
const gearIc = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${GEAR}"></path></svg>`;
const legend = (items) => items.map(([t, c]) => `<span style="display:flex;align-items:center;gap:6px;font-size:12px;color:⟦값:회색-8⟧"><span style="width:10px;height:10px;border-radius:⟦값:모서리-둥근⟧px;background:${c}"></span>${t}</span>`).join("");
const views = (list, on) => `<div style="display:flex;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;overflow:hidden;flex:none">${list.map((t, i) => `<span style="height:28px;padding:0 10px;display:inline-flex;align-items:center;${i < list.length - 1 ? `border-right:1px solid ${LBD};` : ""}background:${t === on ? LN : "⟦값:회색-1|글자⟧"};color:${t === on ? INK : "⟦값:회색-8|글자⟧"};font-size:12px;font-weight:⟦값:굵기-500⟧;white-space:nowrap">${t}</span>`).join("")}</div>`;
const gear = (open) => `<span style="width:28px;height:28px;flex:none;box-sizing:border-box;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;background:${open ? LN : "⟦값:회색-1|글자⟧"};color:⟦값:회색-8⟧;display:flex;align-items:center;justify-content:center">${gearIc}</span>`;
// 머리 = 줄바꿈 허용(앱 덧댐): 제목 칸 flex 1 1 140px, 제목 nowrap
const chead = (title, sub, lg, vlist, von, open) => `<div style="display:flex;align-items:flex-start;gap:8px 12px;flex-wrap:wrap"><div style="flex:1 1 140px;min-width:0"><div style="font-size:15px;font-weight:⟦값:굵기-700⟧;white-space:nowrap">${title}</div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:2px"><span style="font-size:12px;color:${G}">${sub}</span>${lg}</div></div>${vlist ? views(vlist, von) : ""}${gear(open)}</div>`;
const more = (t) => `<div style="display:flex;justify-content:flex-end;margin-top:-4px"><span style="font-size:13px;color:${A};padding:4px 6px;white-space:nowrap">${t}</span></div>`;
const ccard = (w, head, body, foot, extra) => `<section style="width:${w}px;position:relative;box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:14px 20px 16px;display:flex;flex-direction:column;gap:10px;flex:none">${head}<div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px">${body}</div>${foot || ""}${extra || ""}</section>`;
const LG1 = legend([["매출", C0], ["비용", C1]]);
const V3 = ["막대", "선"], V2 = ["원", "가로 막대"], V4 = null; // 261208 대표: 차트에 표 보기 없음, 보기가 하나뿐이면 보기 단추 없음

// ── 설정 팝오버 ──
const CHEV = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${G}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>`;
const mBtn = (t, on) => `<span style="height:28px;padding:0 10px;box-sizing:border-box;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;background:${on ? LN : "⟦값:회색-1|글자⟧"};color:${on ? INK : "⟦값:회색-8|글자⟧"};font-size:12px;font-weight:⟦값:굵기-500⟧;display:inline-flex;align-items:center;white-space:nowrap">${t}</span>`;
const dots = (sel) => `<div style="display:flex;gap:5px;padding:0 2px 2px">${PAL.map(([n, h], i) => `<span title="${n}" style="width:22px;height:22px;box-sizing:border-box;border-radius:50%;border:2px solid ${i === sel ? INK : "⟦값:회색-1|글자⟧"};background:${h};display:inline-block"></span>`).join("")}</div>`;
// 색 칸 = 드롭다운 줄(34h) — 누르면 아래로 동그라미 10개(22px)가 펼쳐짐
const slot = (label, pi, open) => `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:center;gap:8px;height:34px;box-sizing:border-box;padding:0 10px;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;font-size:13px;color:${INK}"><span style="flex:none;width:16px;height:16px;border-radius:50%;background:${PAL[pi][1]}"></span><span style="flex:1">${label}</span><span style="font-size:12px;color:${G}">${PAL[pi][0]}</span>${CHEV}</div>${open ? dots(pi) : ""}</div>`;
const bigBtn = (t, dashed) => `<span style="display:flex;align-items:center;justify-content:center;gap:6px;height:34px;box-sizing:border-box;border-radius:⟦값:모서리-기본⟧px;font-size:13px;border:1px ${dashed ? "dashed" : "solid"} ${BD};background:⟦값:회색-1⟧;color:${dashed ? "⟦값:회색-8|글자⟧" : INK}">${t}</span>`;
const MODES = [["one", "한 색"], ["rand", "무작위"], ["size", "크기별"]];
// o: modes(켜진 방식 키, 없으면 색 방식 줄 없음) · slots([[이름, 색 번호, 펼침]]) · add(순위 추가) · shuffle(다시 섞기) · lb(값 표시) · abs(카드 위에 띄움)
const spop = (o = {}) => `<div role="dialog" style="${o.abs ? "position:absolute;right:20px;top:54px;" : ""}z-index:⟦값:층-팝오버⟧;width:320px;box-sizing:border-box;background:⟦값:회색-1⟧;border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px ${LBD};padding:14px 16px;display:flex;flex-direction:column;gap:12px"><div style="font-size:14px;font-weight:⟦값:굵기-700⟧">차트 설정</div>${o.modes ? `<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12px;color:${G}">색 방식</div><div style="display:flex;flex-wrap:wrap;gap:6px">${MODES.map(([k, t]) => mBtn(t, k === o.modes)).join("")}</div></div>` : ""}${o.slots && o.slots.length ? `<div style="display:flex;flex-direction:column;gap:8px">${o.slots.map(([t, pi, op]) => slot(t, pi, op)).join("")}</div>` : ""}${o.add ? bigBtn("+ 순위 추가", true) : ""}${o.shuffle ? bigBtn("다시 섞기") : ""}<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12px;color:${G}">값 표시</div><div style="display:flex;gap:6px">${["기본", "없음", "모두"].map((t, i) => mBtn(t, i === (o.lb || 0))).join("")}</div></div><div style="display:flex;align-items:center;gap:8px"><span style="flex:1;font-size:12px;color:${G};line-height:1.5">학원 전체에 적용됩니다.</span><span style="display:inline-flex;align-items:center;height:28px;box-sizing:border-box;padding:0 10px;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;color:⟦값:회색-8⟧;font-size:12px;font-weight:⟦값:굵기-500⟧">기본값</span></div></div>`;

// ── 요약 숫자 카드 ──
const kcard = (w, label, val, delta, dInk, o = {}) => `<div style="width:${w}px;flex:none;box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:12px 20px;display:flex;flex-direction:column;gap:4px;min-width:0"><div style="font-size:13px;line-height:18px;color:${G}">${label}</div><div style="display:flex;align-items:flex-end;gap:12px;height:52px;width:100%"><div style="font-size:${o.fs || 48}px;font-weight:⟦값:굵기-700⟧;line-height:1;color:${o.ink || INK};white-space:nowrap">${val}<span style="font-size:${o.us || 18}px;font-weight:⟦값:굵기-500⟧;color:${G};margin-left:2px">${o.unit || "만원"}</span></div></div><div style="line-height:16px"><span style="font-size:12px;font-weight:⟦값:굵기-500⟧;color:${dInk}">${delta}</span></div></div>`;
const kHome1 = kcard(300, "재원생", "4", "신규문의 1 · 수강 예정 1", G, { unit: "명" });
const kHome2 = kcard(240, "예정 수업", "5", "휴강 1회", G, { fs: 32, us: 14, unit: "회" });
const kHome3 = kcard(240, "보강 배정 전", "1", "배정됨 2건", G, { fs: 32, us: 14, unit: "건", ink: "⟦값:주황-7|글자⟧" });
const kHome4 = kcard(240, "미납 수강료", "52", "2건 · 윤민준, 고하준", G, { fs: 32, us: 14, ink: "⟦값:빨강-7|글자⟧" });
const YEAR = REV.reduce((a, b) => a + b, 0);

// ── 홈 목록 카드 ──
const rowTag = (t, bg, ink) => `<span style="flex:none;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:⟦값:굵기-500⟧;background:${bg};color:${ink};white-space:nowrap">${t}</span>`;
const hrow = (o) => `<div style="display:flex;align-items:center;gap:4px">${o.cb ? `<span style="width:28px;height:28px;flex:none;display:flex;align-items:center;justify-content:center"><span style="width:16px;height:16px;box-sizing:border-box;border:1.5px solid ${o.done ? A : "⟦값:회색-5|글자⟧"};border-radius:3px;background:${o.done ? A : "⟦값:회색-1|글자⟧"};display:flex;align-items:center;justify-content:center">${o.done ? ic("check", 12, "⟦값:회색-1|글자⟧", 3) : ""}</span></span>` : ""}<div style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:⟦값:모서리-기본⟧px;${o.hv ? `background:${BG};` : ""}"><span style="width:6px;height:6px;flex:none;border-radius:50%;background:${o.dot || A}"></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;font-weight:⟦값:굵기-500⟧;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${o.done ? `text-decoration:line-through;color:${PH};` : ""}">${o.t}</span><span style="font-size:12px;color:${G};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${o.s}</span></span>${rowTag(o.tag, o.tb, o.ti)}</div></div>`;
const HV = ["목록", "표"];
const hcard = (title, sub, rows, w = 520, empty, mode = "목록", tblCols, tblRows) => `<section style="width:${w}px;flex:none;box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:14px 20px 16px;display:flex;flex-direction:column;gap:10px;min-width:0"><div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:⟦값:굵기-700⟧">${title}</div><div style="font-size:12px;color:${G};margin-top:2px">${sub}</div></div>${views(HV, mode)}</div>${mode === "표" && tblRows.length ? `<div style="border:1px solid ${LBD};border-radius:⟦값:모서리-기본⟧px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="background:#F7F7F5">${tblCols.map((h) => `<th style="padding:8px 12px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G};text-align:left;white-space:nowrap">${h}</th>`).join("")}</tr></thead><tbody>${tblRows.map((r) => `<tr style="border-top:1px solid ${LN}">${r.map((c, i) => `<td style="padding:7px 12px;font-weight:${i ? 400 : 500};white-space:nowrap">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : mode === "표" ? "" : `<div style="display:flex;flex-direction:column;margin:0 -12px">${rows.join("")}</div>`}${empty ? `<span style="font-size:13px;color:${G}${mode === "표" ? "" : ";padding:12px"}">${empty}</span>` : ""}${more("모두 보기 ›")}</section>`;
const TODAY = ["⟦값:파랑-1|글자⟧", "⟦값:파랑-7.2|글자⟧"], GR = ["⟦값:회색-2|글자⟧", "⟦값:회색-8|글자⟧"], HI = ["⟦값:주황-2|글자⟧", "⟦값:주황-7|글자⟧"], RED = ["⟦값:빨강-2|글자⟧", "⟦값:빨강-7|글자⟧"];
const lessonRows = [
  hrow({ t: "중2 수학 A반", s: "16:00–17:30 · 이서준 · 출석 미체크", tag: "오늘", tb: TODAY[0], ti: TODAY[1] }),
  hrow({ t: "중3 영어", s: "18:00–19:30 · 박하린 · 출석 미체크", tag: "오늘", tb: TODAY[0], ti: TODAY[1] }),
  hrow({ t: "고1 과학", s: "17:00–18:30 · 이서준 · 출석 미체크", tag: "내일", tb: GR[0], ti: GR[1], hv: false }),
];
const todoRows = [
  hrow({ cb: true, t: "출석부 인쇄 준비", s: "이서준 · 김서연 · 진행 중", tag: "마감 오늘", tb: HI[0], ti: HI[1], dot: "⟦값:주황-5|글자⟧" }),
  hrow({ cb: true, t: "수강료 안내 발송", s: "박하린 · 윤민준 · 시작 전", tag: "마감 내일", tb: GR[0], ti: GR[1] }),
  hrow({ cb: true, done: true, t: "상담 일지 정리", s: "이서준 · 권지우 · 완료", tag: "마감 어제", tb: GR[0], ti: GR[1], dot: "#C9C6BF" }),
];
const checkRows = [
  hrow({ t: "발송 실패 · 수강료 안내", s: "김서연 보호자 · 알림톡 · 12월 8일", tag: "재발송", tb: RED[0], ti: RED[1], dot: ERR }),
  hrow({ t: "휴가 신청 · 박하린", s: "연차 1일 · 결재 대표", tag: "결재", tb: GR[0], ti: GR[1] }),
];

// ═══ 01 차트 카드 ═══
const v1 = ccard(520, chead("매출과 비용", "달별 · 만원", LG1, V3, "막대"), colChart(), "");
const v2 = ccard(520, chead("매출과 비용", "달별 · 만원", LG1, V3, "선"), lineChart(), "");
const v4 = ccard(520, chead("비용 구성", "기간 합계 · 만원", "", V2, "원"), donut(), "");
const v5 = ccard(520, chead("클래스별 매출", "기간 합계 · 만원", "", V4, "가로 막대"), hbarChart(), more("수강료 보기 ›"));
const narrowOld = `<div style="width:300px;flex:none;box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:14px 16px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:⟦값:굵기-700⟧">매출과 비용</div><div style="font-size:12px;color:${G};margin-top:2px">달별 · 만원</div></div>${views(V3, "막대")}${gear(false)}</div><span style="font-size:12px;color:${ERR}">제목이 한 글자씩 세로로 접힘 — 보기 단추가 자리를 다 차지함</span></div>`;
const narrowNew = ccard(300, chead("매출과 비용", "달별 · 만원", LG1, V3, "막대"), `<svg viewBox="0 0 640 168" width="100%" style="display:block"><rect x="0" y="0" width="640" height="168" fill="${BG}"/><text x="320" y="88" font-size="22" text-anchor="middle" fill="${PH}">차트(폭에 맞춰 줄어듦)</text></svg>`, "");
const c01 = card("01", "차트 카드 — 머리 · 보기 전환 · 설정", "손익 현황(매출과 비용 · 비용 구성 · 월별 이익 · 클래스별 매출) · 학생 현황(C-S09 차트). 숫자를 달별·항목별로 그림으로 볼 때.",
  "대표 261209 확정 규칙 + 앱 기준. 흰 카드(테두리 1px · 모서리 12 · 안쪽 14/20/16) 안에 머리 + 그림 하나. 머리 = [제목 + 부제 + 범례] 왼쪽, [보기 전환 · 설정 단추] 오른쪽. 같은 숫자를 보기만 바꿔 다시 그림(막대 · 선 · 원 · 가로 막대) — 카드마다 쓸 수 있는 보기가 다름. 대표 261208: 차트에 표 보기 없음. 링크는 카드 아래 오른쪽.",
  well([st("막대", v1, 520), st("선", v2, 520)].join("")) + well([st("원", v4, 520), st("가로 막대 + 링크", v5, 520)].join("")) + well([
    st("좁을 때 · 머리 줄바꿈 덧댐 후(폭 300)", narrowNew, 300),
    st("덧대기 전(C-S09 원래 꼴)", narrowOld, 300),
    st("머리 줄 치수", `<div style="width:420px;display:flex;flex-direction:column;gap:6px;font-size:12px;line-height:1.7;color:⟦값:회색-8⟧"><span>제목 15px 굵게 · <b>줄바꿈 없음(nowrap)</b></span><span>부제 12px 회색, 범례는 부제 옆(12px, 네모 10px)</span><span>보기 전환 28px 높이 · 켜진 칸 회색 바탕 ⟦값:회색-2|글자⟧</span><span>설정 단추 28px 정사각, 열려 있으면 회색 바탕</span><span>제목 칸 <b>flex 1 1 140px</b> + 머리 <b>flex-wrap</b> → 좁으면 보기 단추가 아래 줄로</span></div>`),
  ].join("")) + ul([
    "보기 단추는 카드마다 다름: 매출과 비용·월별 이익 = 막대 · 선 / 비용 구성 = 원 · 가로 막대 / 클래스별 매출 = 가로 막대 하나뿐이라 <b>보기 단추 없음</b>(머리는 제목 + 설정 단추). 차트에 표 보기는 없음(대표 261208). 고른 보기는 카드마다 따로 기억(저장된 보기가 표였으면 첫 보기로).",
    "막대·선: 그림 폭 100%(눈금 위 0 ~ 큰 값), 마지막 달만 진하게(나머지 45%), 값 글자는 기본으로 마지막 달만(설정에서 없음 · 모두로 바꿈). 점에 올리면 \"12월 매출 2,480만원 · 비용 1,710만원\" 풍선.",
    "원 · 가로 막대: 이름 · 비율 · 금액을 같이 보임(원은 합계가 가운데). 막대 · 선의 숫자는 점에 올리면 풍선, 값 표시는 설정에서.",
    "<b>채팅을 열어 카드가 좁아지면</b> 제목·숫자가 세로로 줄바꿈되던 어긋남(C-S09) → 앱은 머리 wrap + 제목·숫자 <b>nowrap</b>으로 덧댐. 이 시트 규칙으로 넣음: 카드 폭이 어떻게 되어도 제목과 숫자는 한 줄.",
    "범례 색 네모는 차트 색과 같은 값(설정에서 바꾸면 같이 바뀜). 색에만 기대지 않게 막대 위 값(설정에서 모두로)과 풍선이 짝으로 있음.",
    "범례 누르기(규칙 12): 누른 이름은 흐림 0.4 + 이름에 줄 긋기, 그 이름의 그림은 숨김(단추 높이 22 · 글 12px, 칩 단계 밖 예외). 다시 누르면 돌아옴. 장면 = 조각 chart-legend-off.",
    "막대 색 10개 + 청록(teal) 11번째는 칩 색 이름화 뒤 앱에 들어감(번호 0~9 순서 불변, 저장된 색 번호 그대로). 칩 ↔ 막대 짝표는 C-P40 소유 — 같은 이름 = 같은 계열, 회색은 \"(비어 있음)\" · \"그 밖\" 전용.",
    "크기별 색 순위는 끌어 바꾸고 [순위 삭제] 자리가 있음(규칙 13). 값 막대(합계 · 평균)와 두 칸 비교(나란히 막대)는 앱 규칙, 쓰는 법은 결과 폴더 \"차트-값막대-상태칸-쓰는법\".",
    "묶음 보조창 머리는 보조창 머리 한 벌(C-P03b)을 따르고 돌아가기는 머리 아래 파랑 글자 \"‹ 묶음 · n명\" 한 줄(코드는 기본틀 직렬 3번 뒤 반영). 빈 보기 · 설정 팝오버는 공용 카드 규격(E3 · P1)에 맞춤 — 규격표 확정 뒤 이 시트에 올림.",
  ]), true);

// ═══ 02 설정 팝오버 ═══
const tall = (h, mh) => h.replace("padding:14px 20px 16px", `min-height:${mh}px;padding:14px 20px 16px`);
const open1 = tall(ccard(560, chead("매출과 비용", "달별 · 만원", LG1, V3, "막대", true), colChart(), "", spop({ slots: [["매출", 0, true], ["비용", 9, false]], lb: 0, abs: true })), 340);
const open2 = tall(ccard(560, chead("비용 구성", "기간 합계 · 만원", "", V2, "원", true), donut(DCOL, 2), "", spop({ modes: "rand", shuffle: true, lb: 2, abs: true })), 340);
const open3 = tall(ccard(560, chead("비용 구성", "기간 합계 · 만원", "", V2, "원", true), donut([0, 1, 9, 9, 9], 0), "", spop({ modes: "size", slots: [["1위", 0, false], ["2위", 1, false], ["나머지", 9, false]], add: true, lb: 0, abs: true })), 440);
const open4 = tall(ccard(560, chead("비용 구성", "기간 합계 · 만원", "", V2, "원", true), donut([2, 2, 2, 2, 2], 0), "", spop({ modes: "one", slots: [["색", 2, false]], lb: 0, abs: true })), 340);
const c02 = card("02", "차트 설정 팝오버", "카드 머리 오른쪽 설정 단추를 누르면 열림.",
  "앱 손익 최신(d77f429)과 같음. 한 틀(대표 261208 결정): 폭 320 · 안쪽 14/16 · 둥글기 12 · 그림자 0 8px 28px rgba(31,30,27,.16) + 0 0 0 1px #E3E1DC · z 100 · 칸 사이 12 · 머리 \"차트 설정\" 14/700 · 아래 \"학원 전체에 적용됩니다.\" + [기본값]. 가운데 칸만 차트마다 다름(통계: 색 방식 + 순위 색 / 손익: 색 드롭다운 + 10 동그라미). 위에서부터 [차트 설정 14 굵게] → [색 방식: 한 색 · 무작위 · 크기별 (칸 높이 28 · 12/500 · 켜진 칸 ⟦값:회색-2|글자⟧)] → [색 칸 줄(드롭다운 높이 34 · 폭 꽉 · 동그라미 16 · 이름 13 · 고른 색 이름 12 회색 · 아래 화살표)] → [값 표시 기본 · 없음 · 모두 (칸 높이 28)] → [학원 전체에 적용됩니다. + 기본값]. 색 칸을 누르면 그 줄 아래로 동그라미 10개(22px · 간격 5)가 펼쳐지고, 고른 색 = 검정 테두리 2px. 카드 바깥을 누르면 닫힘.",
  well([st("매출과 비용 · 색 칸 둘(매출 펼침)", open1, 560), st("비용 구성 · 무작위 · 값 표시 모두", open2, 560)].join("")) + well([st("비용 구성 · 크기별 · 순위 칸", open3, 560), st("비용 구성 · 한 색", open4, 560)].join("")) + ul([
    "색 방식은 카드마다: 매출과 비용 = 색 칸만(방식 줄 없음) / 비용 구성 · 클래스별 매출 = 한 색 · 무작위 · 크기별 / 월별 이익 = 이익 · 손해 · 한 색 · 무작위 · 크기별. 처음 방식: 비용 구성 무작위, 월별 이익 이익 · 손해, 클래스별 매출 한 색.",
    "한 색 = 색 칸 하나(\"색\"). 무작위 = 색 칸 없이 [다시 섞기] 단추(누를 때마다 다른 순서, 처음 비용 구성 색 = 초록 · 노랑 · 빨강 · 보라 · 주황). 크기별 = 큰 값부터 \"1위 · 2위 … 나머지\" 색 칸(나머지 = 위 순위에 안 든 모두).",
    "크기별 순위 칸은 끌어서 순서를 바꿈(위아래로만). 끌면 아래에 점선 \"순위 삭제\" 칸이 생기고 거기에 놓으면 삭제(순위가 하나뿐이면 삭제 칸 없음). [+ 순위 추가](점선 · 높이 34)는 순위가 5개 미만일 때만.",
    "클래스별 매출의 \"그 밖\" 막대는 한 색 · 무작위일 때 늘 회색(#B7B5AE).",
    "값 표시: 기본 = 마지막 달만(원 차트 범례는 비율만), 없음 = 숨김, 모두 = 모든 막대 · 점 위(원 차트 범례는 \"992 · 58%\"). \"기본값\" = 색 · 방식 · 값 표시를 모두 되돌림.",
    "동그라미 22px, 이름은 풍선(title) · 읽기 도구에는 \"파랑 (고름)\"으로 읽힘. 팝오버 폭 320 안에 열 개가 한 줄. 점검 261208 C20.",
  ]), true);

// ═══ 03 요약 숫자 카드 ═══
const kUp = kcard(300, "매출 · 이번 달", "2,480", "▲ 전월 대비 +70만원", OK);
const kDn = kcard(300, "매출 · 내려간 달(예시)", "2,350", "▼ 전월 대비 -30만원", ERR);
const kCost = kcard(300, "비용 · 이번 달", "1,710", "▲ 전월 대비 +20만원", ERR, { fs: 32, us: 14 });
const kYear = kcard(300, "매출 · 올해", man(YEAR), "월평균 " + man(YEAR / 12) + "만원", G, {});
const kNar = kcard(240, "매출 · 이번 달", "2,480", "▲ 전월 대비 +70만원", OK, {});
const kProf = kcard(240, "이익 · 이번 달", "770", "▲ 전월 대비 +50만원", OK, { fs: 32, us: 14, ink: OK });
const kDue = kcard(240, "미수금", "186", "청구했지만 아직 안 들어온 돈", G, { fs: 32, us: 14, ink: ERR });
const c03 = card("03", "요약 숫자 카드", "손익 맨 위 한 줄(매출 · 비용 · 이익 · 미수금) · 학생 현황 맨 위 한 줄(현 재원생 · 신규문의 등).",
  "앱 첫 판 기준. 한 줄 네 장(첫 장만 넓음 1.3 : 1 : 1 : 1). 첫 칸 = 48px 숫자(단위 18px), 나머지 칸 = 32px 숫자(단위 14px). 작은 선 차트는 없음(대표 261208). 줄 아래에 증감 한 줄: \"▲ 전월 대비 +n만원\" 초록 / 나쁜 쪽이면 빨강. 올해 칸은 비교 없이 \"월평균 n만원\" 회색.",
  well([st("오름(초록)", kUp, 300), st("내림(빨강)", kDn, 300), st("올해 · 월평균", kYear, 300)].join("")) + well([
    st("비용은 오르면 빨강(나쁜 쪽)", kCost, 300),
    st("이익 · 32px 숫자", kProf, 240),
    st("미수금 · 설명 글", kDue, 240),
    st("좁을 때(폭 240) · 숫자 한 줄 유지", kNar, 240),
  ].join("")) + well([
    st("홈 · 첫 칸(48px · 단위 18px)", kHome1, 300),
    st("홈 · 보통 숫자(32px · 단위 14px)", kHome2, 240),
    st("홈 · 보강 배정 전 = 주황 숫자", kHome3, 240),
    st("홈 · 미납 수강료 = 빨강 숫자", kHome4, 240),
  ].join("")) + ul([
    "홈(운영 > 홈) 맨 위 한 줄 = 재원생 · 예정 수업 · 보강 배정 전 · 미납 수강료. 학생 현황 · 손익 첫 줄과 같은 꼴(앱 9a6e104: 첫 칸 48px · 단위 18px, 나머지 32px · 단위 14px, 숫자 700 · 단위 500 회색). 점검 표의 \"28\"은 홈 구성 직후 값이고 지금 앱은 32 — 부품 크기는 48 · 32 두 가지뿐.",
    "숫자 색 = 상태색: 보통 ⟦값:회색-9⟧ · 이익 초록 ⟦값:초록-6⟧ · 보강 배정 전 주황 ⟦값:주황-7⟧ · 미납 빨강 ⟦값:빨강-7⟧(0건이면 보통 색 · \"없음\"). 증감 · 설명 글은 12px 500 회색(⟦값:회색-6⟧), 줄이 길면 …로 줄임.",
    "증감 글자는 ▲ ▼ 기호 + \"전월 대비\" 앱 문구 그대로. 색(초록 · 빨강)에 기대지 않고 기호와 글자도 같이.",
    "좋은 쪽 판단은 항목마다: 매출 · 이익 = 오르면 초록, 비용 = 오르면 빨강. 0이면 \"– 지난달보다 0만원\" 회색.",
    "숫자는 <b>nowrap</b> — 채팅이 열려 카드가 좁아져도 숫자가 줄바꿈되지 않음(어긋남 기록, 01).",
    "카드 안 \"수강료 보기\" 같은 이동이 있으면 카드 전체가 단추(이동 칸 이름은 읽기 도구용).",
  ]), true);

// ═══ 04 홈 목록 카드 ═══
const c04 = card("04", "홈 목록 카드", "운영 > 홈 — 다가오는 수업 · 할 일 · 다가오는 상담 · 확인할 것(2 × 2).",
  "앱 기준. 카드 = 흰 바탕 · 안쪽 14/20/16. 머리 = 왼쪽 제목 15px + 부제 12px(예: \"예정 3회 · 가까운 순\"), 오른쪽 보기 전환 [목록 · 표](차트 카드 보기 단추와 같은 꼴, 대표 261208). \"모두 보기 ›\"는 카드 아래 오른쪽(누르면 그 메뉴로). 목록 줄 = [점 6px · 제목 14px / 부제 12px · 꼬리표]. 줄을 누르면 그 항목으로. 할 일만 줄 앞에 체크 칸(28px 누름 영역 · 안 네모 16px · 테두리 ⟦값:회색-5|글자⟧, 앱·공용 체크 칸과 같음).",
  well([
    st("일반 — 다가오는 수업", hcard("다가오는 수업", "예정 3회 · 가까운 순", lessonRows), 520),
    st("표 보기 — 다가오는 수업(칸별)", hcard("다가오는 수업", "예정 3회 · 가까운 순", [], 520, "", "표", ["클래스", "시간", "강사", "출석", "날짜"], [["중2 수학 A반", "16:00–17:30", "이서준", "출석 미체크", "오늘"], ["중3 영어", "18:00–19:30", "박하린", "출석 미체크", "오늘"], ["고1 과학", "17:00–18:30", "이서준", "출석 미체크", "내일"]]), 520),
    st("할 일 — 체크 칸 · 완료는 취소선", hcard("할 일", "남은 2건", todoRows), 520),
    st("확인할 것 — 빨강 점 = 급한 일", hcard("확인할 것", "발송 실패 · 확인 · 결재 2건", checkRows), 520),
    st("빈 상태", hcard("다가오는 상담", "잡힌 상담 0건", [], 520, "잡힌 상담이 없습니다"), 520),
  ].join("")) + ul([
    "점 색: 파랑 = 보통, 주황 = 우선순위 높음, 빨강 = 실패 · 급함, 연회색 = 완료. 꼬리표 = 날짜(오늘 파랑 · 그 밖 회색) · 마감 · 할 일(재발송 · 결재 같은 다음 행동).",
    "보기 전환: 목록(처음) · 표. 표 = 칸별(수업: 클래스 · 시간 · 강사 · 출석 · 날짜 / 할 일: 할 일 · 담당 · 관련 학생 · 상태 · 우선순위 · 마감 / 상담: 상담 · 대상 · 방식 · 상담자 · 상태 · 날짜 / 확인할 것: 종류 · 항목 · 내용 · 날짜 · 할 것). 표 줄을 눌러도 그 항목으로. 카드마다 따로 기억.",
    "제목과 부제는 한 줄(넘치면 …). 꼬리표는 줄어들지 않음. 줄 위에 올리면 옅은 회색 바탕.",
    "할 일 체크 = 켜면 완료(취소선 · 회색 · 파랑 체크), 다시 눌러 되돌림. 체크는 제목 줄 누르기와 따로.",
    "빈 상태는 한 줄 글만(예: \"남은 할 일이 없습니다\" · \"예정된 수업이 없습니다\" · \"확인할 것이 없습니다\"). 카드 높이는 줄 수에 맞춰 늘어남.",
  ]), true);

// ═══ 05 관계표 ═══
const c05 = card("05", "C-P09 · C-S09와의 관계", "정리 기록.",
  "차트 부품은 이미 C-P09(공용 차트 부품), C-S09(차트 화면)에 있음. 이 시트는 손익 · 홈에서 앱이 먼저 만든 조각만 덧붙이는 자리. 두 갈래 색 방식이 따로 생긴 곳을 표로 둠.",
  tbl(["무엇", "C-P09 · C-S09", "앱 손익 · 홈(이 시트)"], [
    ["색 정하는 방식", "한 색 · 무작위 · 크기별 · 끌어 순위 — 네 가지", "같음 — 한 색 · 무작위 · 크기별(순위 끌기 · 삭제 · 추가), 월별 이익은 이익 · 손해도(앱 d77f429). 색 칸은 드롭다운 줄로 고름(02)"],
    ["색 10개", "C-S09 PAL 10색", "같음(파랑 · 주황 · 초록 · 보라 · 청록 · 분홍 · 노랑 · 빨강 · 갈색 · 회색)"],
    ["설정 열기", "카드 머리 설정 단추", "같음 — 팝오버 폭 320"],
    ["머리 줄", "제목 · 보기 · 설정이 한 줄(좁으면 세로로 접힘)", "wrap + 제목 nowrap 덧댐(좁은 카드 대응)"],
    ["요약 숫자 카드", "첫 칸 48px + 12개월 선, 나머지 32px", "작은 선 없음(대표 261208) — 숫자만, 증감 글자 \"지난달보다\" · \"월평균\""],
    ["보기", "막대 · 선 · 원 · 표", "막대 · 선 · 원 · 가로 막대(카드마다 일부) — 표 없음(대표 261208)"],
    ["홈 목록 카드", "없음", "새로 생김 — 보기 전환 [목록 · 표] 있음(이 시트 04)"],
  ], [120, 250, 330]) + ul([
    "<b>어긋남 1</b> — C-S09 차트는 채팅을 열어 카드가 좁아지면 제목 · 숫자가 세로로 줄바꿈 → 앱이 머리 wrap · 숫자 nowrap로 덧댐. 시트 규칙에 넣음(01 · 03).",
    "<b>어긋남 1-2</b> — C-P09 · C-S09의 표 보기 · 요약 카드 작은 선은 대표 261208 결정(\"모든 차트에서 표 보기는 빼자 · 작은선 차트도 다 빼자\")으로 앱에서 빠짐. C-P09 · C-S09 쪽 정리는 각 시트에서.",
    "<b>어긋남 2</b> — 색 방식: 손익 팝오버도 C-P09처럼 한 색 · 무작위 · 크기별 세 가지로 넓어짐(d77f429). 색 칸 모양(드롭다운 줄)과 C-P09 팝오버를 한 꼴로 합칠지는 점검 C21에서.",
    "앱 첫 판 기준이라 대표 확정 전. 문구 · 색은 앱 그대로(예시 숫자는 학원 전체 규모로 그린 예시).",
  ]), true);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P29", no: ["06", "07"], title: "대시보드 명세 dash (차트 · 숫자 · 목록 카드)",
  sources: ["tools/menus/parts/dash-lib.js — dashView(data, VW, accent, stC, D) · numCalc · dashCalc · dashSrcRows · dashDef · dashTable(선언, 표 값)", "tools/menus/home/dash-render.js — 홈 대시보드 그리기 연결(renderVals)", "tools/pnl-charts.cjs — 손익 차트 예시 값(시트 01의 원본 값)"],
  check: [{ file: "tools/menus/parts/dash-lib.js" }],
  note: "메뉴마다 다른 것은 화면 명세의 dash 하나(값만 적음). 틀은 머리 줄(종류 · 기간 · 편집) + 숫자 카드 줄(kpi) + 카드 격자(cards). 카드는 원천 이름(src)만 불러 쓰고, 칸 값은 원천 cols의 get 또는 줄의 같은 이름 값. 카드 id는 숫자 카드(k0 k1…)와 겹치면 안 됨(k+숫자 피함). 차트 선 · 막대 그림 자체는 앱 차트 함수 몫이라 이 표에 값 이름만.",
  vals: [
    ["months", "숫자", "6", "차트 기본 기간(달 수)"],
    ["periods", "목록", "[3, 6, 12]", "기간 고르기 선택지. 비면 기간 단추 없음"],
    ["unit", "글", "\"건\"", "숫자 카드 기본 단위"],
    ["tabL", "글", "\"현황\"", "탭 이름(표 화면에 얹을 때 t)"],
    ["groups", "목록", "[\"매출\", \"비용\"]", "카드 묶음 이름. 카드의 grp가 이 번호를 가리킴"],
    ["grid", "묶음", "{ cols:4, gap:16, kpi, cardH:300, max:24 }", "격자 틀. 숫자 카드 줄 · 카드 격자 모두 4등분이 기본(cols 3 옛 선언은 4로 읽음). heights { s:220, m:300, l:420 }"],
    ["kpi", "목록", "[{ t, now, prev, u, sub, good }]", "필수 숫자 카드(격자 맨 앞). now · prev = 계산(숫자 · 함수 · { op, a, b } · { src, where, agg, col }). span은 3(1/4) · 6(1/2)만"],
    ["good", "글", "\"down\"", "숫자 카드: 줄어야 좋은 숫자(내려가면 초록)"],
    ["cards", "목록", "[{ id, type, grp, span, h, off, … }]", "카드 목록. type = 'chart' | 'list' | 'num' | 'cal' | 'funnel'. span 1~4(한 줄 합이 4), h = s · m · l"],
    ["src", "묶음", "{ 이름: { t, unit, rows(), cols, line, go } }", "원천 등록처. cols = [{ n 칸 이름, k:'num'|'opt'|'date'|'text', get?(r), u? }]. 카드는 이름만 부름"],
    ["where", "묶음", "{ 상태: \"$today\" }", "카드가 읽을 줄 거르기 { 칸: 값 | 목록 | { from, to } }. 값 '$이름'은 풀이표 tok에서 풀림"],
    ["tok", "묶음", "{ 이름: () => 값 }", "값 풀이표. 내장 $today. null을 돌려주면 그 카드는 해당 없음"],
    ["agg", "글", "\"count\" | \"sum\" | \"avg\" | \"list\" | \"uniq\"", "계산 · 카드의 집계 방식(기본 count). col = 집계할 칸, div · round · prefix 선택"],
    ["x · val · vals", "글 | 목록", "x: \"월\", val: \"매출\"", "차트 카드: 가로 칸 · 막대 값 칸(합계, avg 가능) · 두 칸 비교 vals [\"재원\", \"정원\"](나란히)"],
    ["pts", "묶음 | 함수", "{ x: 칸, s: 계열 이름 | sc: 계열 칸, w: 숫자 | 숫자 칸 }", "차트 점 선언 하나 또는 목록. 칸 값이 목록이면 값마다 한 점"],
    ["line", "묶음", "{ t:\"{name}\", s, b, dot, strike }", "목록 카드 줄 모양 선언. 글틀 {칸 이름}, rules[{ when, … }]로 상태별 바꿈"],
    ["cols", "목록", "[{ h, w, v(r) | col, fmt }]", "목록 카드 칸. 한 칸 카드는 첫 칸 + 끝 칸만 보임"],
    ["sub", "글", "\"예정 {n}회\"", "목록 카드 머리 글틀({n} = 줄 수) · 숫자 카드 보조 글(글틀 {이름} + vals)"],
    ["go", "글 | 목록 | 묶음", "\"탭 이름\" | [큰, 작은] | { at, f, tab }", "눌러서 가기. 안 적으면 보조창(open). go와 open은 하나만(둘이면 go만)"],
    ["drill", "참거짓", "true", "숫자 · 단계를 누르면 그 묶음 줄을 보조창에. 현황 탭 카드는 hit 대신 drill"],
    ["fmt", "묶음", "{ 이름: (값) => 글 }", "글틀 {값|이름}과 cols fmt가 쓰는 서식 함수 모음"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P29 · 차트 카드 · 요약 숫자 · 홈 목록", "C-P29 · 차트 카드 · 요약 숫자 카드 · 홈 목록 카드 (앱 기준)", "운영 > 홈과 재무 > 손익 현황에 앱 세션이 만든 조각을 부품으로 옮김. 대표 261208: 차트에 표 보기 · 작은 선 없음(보기가 하나뿐인 카드는 보기 단추도 없음), 홈 목록 카드는 목록 · 표 전환 있음. 차트 카드 규칙은 대표 261209 확정(규칙 문서 \"차트 보기\" 1~16), 요약 숫자 · 홈 목록 카드는 앱 첫 판 기준으로 대표 확정 전. 값은 앱 그대로, 모두 예시 숫자(만원) · 예시 학생.", [c01, c02, c03, c04, c05, tl].join("\n"), process.argv[3] || 4200));
console.log("ok");
