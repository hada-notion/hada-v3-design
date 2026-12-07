// node gen-p29.cjs <out> [height] — C-P29 차트 카드 · 요약 숫자 카드 · 홈 목록 카드 (앱 첫 판 기준)
const L = require("./parts-lib2.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, OK, OKB, ERR, ERRB, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, tag, tbl, dot, page } = L;

// ── 값(예시, 만원) — 앱 tools/pnl-charts.cjs 그대로 ──
const PAL = [["파랑", "#8DABE8"], ["주황", "#E9A663"], ["초록", "#7BC495"], ["보라", "#B79BE2"], ["청록", "#6FC2BB"], ["분홍", "#E58AB0"], ["노랑", "#E3C65C"], ["빨강", "#E58C82"], ["갈색", "#B79A7C"], ["회색", "#B7B5AE"]];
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
    W.forEach((m, i) => { const on = i === W.length - 1; s += `<circle cx="${xl(W.length, i)}" cy="${f1(y(A_[m]))}" r="${on ? 5 : 3}" fill="${c}" stroke="#FFFFFF" stroke-width="2"/>`; if (!k) s += lab(xl(W.length, i), y(A_[m]) - 10, man(A_[m]), on); });
  });
  return s + "</svg>";
}
const hbars = (rows, cv) => { const mx = Math.max(...rows.map((r) => r.val)); return `<div style="display:flex;flex-direction:column;gap:10px">${rows.map((r, i) => `<div style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;font-size:13px;gap:8px"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</span><span style="font-weight:500">${man(r.val)}</span><span style="width:40px;text-align:right;color:${G};font-size:12px">${r.pct}</span></div><div style="height:8px;border-radius:4px;background:${LN}"><div style="height:8px;border-radius:4px;background:${cv(i)};width:${Math.max(2, Math.round((r.val / mx) * 100))}%"></div></div></div>`).join("")}</div>`; };
const COSTS = [["강사 급여", 0.58], ["임대료", 0.22], ["교재 · 자료", 0.07], ["관리비 · 공과금", 0.06], ["알림톡 · 그 밖", 0.07]].map(([label, r]) => ({ label, val: COST[11] * r, r, pct: Math.round(r * 100) + "%" }));
const CLS = [["중3 수학 A반", 272], ["중2 수학 A반", 256], ["중2 영어 클리닉", 108], ["그 밖 클래스 14개", 1844]];
const hbarChart = () => { const rows = CLS.map(([label, val]) => ({ label, val, pct: Math.round((val / 2480) * 100) + "%" })); return hbars(rows, (i) => (i === rows.length - 1 ? C1 : C0)); };
function donut(start = 0) {
  const R = 52, Cc = 2 * Math.PI * R; let a = 0, arcs = "";
  COSTS.forEach((r, i) => { const Ln = (r.val / COST[11]) * Cc; arcs += `<circle cx="84" cy="84" r="${R}" fill="none" stroke="${PAL[(start + i) % 9][1]}" stroke-width="26" stroke-dasharray="${f1(Math.max(0, Ln - 1.5))} ${f1(Cc)}" stroke-dashoffset="${f1(-a)}" transform="rotate(-90 84 84)"/>`; a += Ln; });
  return `<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px 16px"><svg viewBox="0 0 168 168" width="168" height="168" role="img" aria-label="비용 구성 원 차트" style="flex:none">${arcs}<text x="84" y="80" font-size="11" text-anchor="middle" fill="${G}">합계</text><text x="84" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="${INK}">${man(COST[11])}</text></svg><div style="flex:1 1 150px;min-width:150px;display:flex;flex-direction:column;gap:8px">${COSTS.map((r, i) => `<div style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="width:10px;height:10px;border-radius:2px;flex:none;background:${PAL[(start + i) % 9][1]}"></span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</span><span style="color:${G}">${r.pct}</span><span style="font-weight:500">${man(r.val)}</span></div>`).join("")}</div></div>`;
}

// ── 카드 머리 ──
const GEAR = "M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4";
const gearIc = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${GEAR}"></path></svg>`;
const legend = (items) => items.map(([t, c]) => `<span style="display:flex;align-items:center;gap:6px;font-size:12px;color:#2E2D29"><span style="width:10px;height:10px;border-radius:2px;background:${c}"></span>${t}</span>`).join("");
const views = (list, on) => `<div style="display:flex;border:1px solid ${BD};border-radius:8px;overflow:hidden;flex:none">${list.map((t, i) => `<span style="height:28px;padding:0 10px;display:inline-flex;align-items:center;${i < list.length - 1 ? `border-right:1px solid ${LBD};` : ""}background:${t === on ? LN : "#FFFFFF"};color:${t === on ? INK : "#2E2D29"};font-size:12px;font-weight:500;white-space:nowrap">${t}</span>`).join("")}</div>`;
const gear = (open) => `<span style="width:28px;height:28px;flex:none;box-sizing:border-box;border:1px solid ${BD};border-radius:8px;background:${open ? LN : "#FFFFFF"};color:#2E2D29;display:flex;align-items:center;justify-content:center">${gearIc}</span>`;
// 머리 = 줄바꿈 허용(앱 덧댐): 제목 칸 flex 1 1 140px, 제목 nowrap
const chead = (title, sub, lg, vlist, von, open) => `<div style="display:flex;align-items:flex-start;gap:8px 12px;flex-wrap:wrap"><div style="flex:1 1 140px;min-width:0"><div style="font-size:15px;font-weight:700;white-space:nowrap">${title}</div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:2px"><span style="font-size:12px;color:${G}">${sub}</span>${lg}</div></div>${vlist ? views(vlist, von) : ""}${gear(open)}</div>`;
const more = (t) => `<div style="display:flex;justify-content:flex-end;margin-top:-4px"><span style="font-size:13px;color:${A};padding:4px 6px;white-space:nowrap">${t}</span></div>`;
const ccard = (w, head, body, foot, extra) => `<section style="width:${w}px;position:relative;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:14px 20px 16px;display:flex;flex-direction:column;gap:10px;flex:none">${head}<div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px">${body}</div>${foot || ""}${extra || ""}</section>`;
const LG1 = legend([["매출", C0], ["비용", C1]]);
const V3 = ["막대", "선"], V2 = ["원", "가로 막대"], V4 = null; // 261208 대표: 차트에 표 보기 없음, 보기가 하나뿐이면 보기 단추 없음

// ── 설정 팝오버 ──
const swatches = (sel) => `<div style="display:flex;flex-wrap:wrap;gap:6px">${PAL.map(([n, h], i) => `<span title="${n}" style="width:24px;height:24px;box-sizing:border-box;border-radius:50%;border:2px solid ${i === sel ? INK : "#FFFFFF"};background:${h};display:inline-block"></span>`).join("")}</div>`;
const lblBtn = (t, on) => `<span style="height:28px;padding:0 10px;border:1px solid ${BD};border-radius:8px;background:${on ? LN : "#FFFFFF"};color:${on ? INK : "#2E2D29"};font-size:12px;font-weight:${on ? 700 : 500};display:inline-flex;align-items:center;white-space:nowrap">${t}</span>`;
const slot = (t, sel) => `<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12px;color:${G}">${t}</div>${swatches(sel)}</div>`;
const spop = (slots, lbOn, o = {}) => `<div role="dialog" style="${o.abs ? "position:absolute;right:20px;top:54px;" : ""}z-index:100;width:300px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:0 8px 24px rgba(31,30,27,0.18),0 0 0 1px ${LBD};padding:14px 16px;display:flex;flex-direction:column;gap:12px"><div style="font-size:14px;font-weight:700">차트 설정</div>${slots.join("")}<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12px;color:${G}">값 표시</div><div style="display:flex;gap:6px">${["기본", "없음", "모두"].map((t, i) => lblBtn(t, i === lbOn)).join("")}</div></div><span style="align-self:flex-start;font-size:12px;color:${G};padding:2px 0;text-decoration:underline">처음대로</span></div>`;

// ── 요약 숫자 카드 ──
const kcard = (w, label, val, delta, dInk, o = {}) => `<div style="width:${w}px;flex:none;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:12px 20px;display:flex;flex-direction:column;gap:4px;min-width:0"><div style="font-size:13px;line-height:18px;color:${G}">${label}</div><div style="display:flex;align-items:flex-end;gap:12px;height:52px;width:100%"><div style="font-size:${o.fs || 48}px;font-weight:700;line-height:1;color:${o.ink || INK};white-space:nowrap">${val}<span style="font-size:${o.us || 18}px;font-weight:500;color:${G};margin-left:2px">만원</span></div></div><div style="line-height:16px"><span style="font-size:12px;font-weight:500;color:${dInk}">${delta}</span></div></div>`;
const YEAR = REV.reduce((a, b) => a + b, 0);

// ── 홈 목록 카드 ──
const rowTag = (t, bg, ink) => `<span style="flex:none;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:500;background:${bg};color:${ink};white-space:nowrap">${t}</span>`;
const hrow = (o) => `<div style="display:flex;align-items:center;gap:4px">${o.cb ? `<span style="width:28px;height:28px;flex:none;display:flex;align-items:center;justify-content:center"><span style="width:16px;height:16px;box-sizing:border-box;border:1.5px solid ${o.done ? A : BD};border-radius:3px;background:${o.done ? A : "#FFFFFF"};display:flex;align-items:center;justify-content:center">${o.done ? ic("check", 12, "#FFFFFF", 3) : ""}</span></span>` : ""}<div style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;${o.hv ? `background:${BG};` : ""}"><span style="width:6px;height:6px;flex:none;border-radius:50%;background:${o.dot || A}"></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${o.done ? `text-decoration:line-through;color:${PH};` : ""}">${o.t}</span><span style="font-size:12px;color:${G};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${o.s}</span></span>${rowTag(o.tag, o.tb, o.ti)}</div></div>`;
const HV = ["목록", "표"];
const hcard = (title, sub, rows, w = 520, empty, mode = "목록", tblCols, tblRows) => `<section style="width:${w}px;flex:none;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:14px 20px 16px;display:flex;flex-direction:column;gap:10px;min-width:0"><div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700">${title}</div><div style="font-size:12px;color:${G};margin-top:2px">${sub}</div></div>${views(HV, mode)}</div>${mode === "표" && tblRows.length ? `<div style="border:1px solid ${LBD};border-radius:8px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="background:#F7F7F5">${tblCols.map((h) => `<th style="padding:8px 12px;font-size:12px;font-weight:500;color:${G};text-align:left;white-space:nowrap">${h}</th>`).join("")}</tr></thead><tbody>${tblRows.map((r) => `<tr style="border-top:1px solid ${LN}">${r.map((c, i) => `<td style="padding:7px 12px;font-weight:${i ? 400 : 500};white-space:nowrap">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : mode === "표" ? "" : `<div style="display:flex;flex-direction:column;margin:0 -12px">${rows.join("")}</div>`}${empty ? `<span style="font-size:13px;color:${G}${mode === "표" ? "" : ";padding:12px"}">${empty}</span>` : ""}${more("모두 보기 ›")}</section>`;
const TODAY = ["#E1EAFB", "#2349A3"], GR = ["#EFEEEB", "#2E2D29"], HI = ["#FDEBD9", "#8A4A0B"], RED = ["#FBE4E1", "#9B2C20"];
const lessonRows = [
  hrow({ t: "중2 수학 A반", s: "16:00 - 17:30 · 이서준 · 출석 미체크", tag: "오늘", tb: TODAY[0], ti: TODAY[1] }),
  hrow({ t: "중3 영어", s: "18:00 - 19:30 · 박하린 · 출석 미체크", tag: "오늘", tb: TODAY[0], ti: TODAY[1] }),
  hrow({ t: "고1 과학", s: "17:00 - 18:30 · 이서준 · 출석 미체크", tag: "내일", tb: GR[0], ti: GR[1], hv: false }),
];
const todoRows = [
  hrow({ cb: true, t: "출석부 인쇄 준비", s: "이서준 · 김서연 · 진행 중", tag: "마감 오늘", tb: HI[0], ti: HI[1], dot: "#C9721A" }),
  hrow({ cb: true, t: "수강료 안내 보내기", s: "박하린 · 윤민준 · 시작 전", tag: "마감 내일", tb: GR[0], ti: GR[1] }),
  hrow({ cb: true, done: true, t: "상담 일지 정리", s: "이서준 · 권지우 · 끝남", tag: "마감 어제", tb: GR[0], ti: GR[1], dot: "#C9C6BF" }),
];
const checkRows = [
  hrow({ t: "발송 실패 · 수강료 안내", s: "김서연 보호자 · 알림톡 · 12월 8일", tag: "다시 보내기", tb: RED[0], ti: RED[1], dot: ERR }),
  hrow({ t: "휴가 신청 · 박하린", s: "연차 1일 · 결재 대표", tag: "결재", tb: GR[0], ti: GR[1] }),
];

// ═══ 01 차트 카드 ═══
const v1 = ccard(520, chead("매출과 비용", "달별 · 만원", LG1, V3, "막대"), colChart(), "");
const v2 = ccard(520, chead("매출과 비용", "달별 · 만원", LG1, V3, "선"), lineChart(), "");
const v4 = ccard(520, chead("비용 구성", "기간 합계 · 만원", "", V2, "원"), donut(0), "");
const v5 = ccard(520, chead("클래스별 매출", "기간 합계 · 만원", "", V4, "가로 막대"), hbarChart(), more("수강료 보기 ›"));
const narrowOld = `<div style="width:300px;flex:none;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:14px 16px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700">매출과 비용</div><div style="font-size:12px;color:${G};margin-top:2px">달별 · 만원</div></div>${views(V3, "막대")}${gear(false)}</div><span style="font-size:12px;color:${ERR}">제목이 한 글자씩 세로로 접힘 — 보기 단추가 자리를 다 차지함</span></div>`;
const narrowNew = ccard(300, chead("매출과 비용", "달별 · 만원", LG1, V3, "막대"), `<svg viewBox="0 0 640 168" width="100%" style="display:block"><rect x="0" y="0" width="640" height="168" fill="${BG}"/><text x="320" y="88" font-size="22" text-anchor="middle" fill="${PH}">차트(폭에 맞춰 줄어듦)</text></svg>`, "");
const c01 = card("01", "차트 카드 — 머리 · 보기 전환 · 설정", "손익 대시보드(매출과 비용 · 비용 구성 · 월별 이익 · 클래스별 매출) · 학생 현황(C-S09 차트). 숫자를 달별·항목별로 그림으로 볼 때.",
  "앱 첫 판 기준(세션 판단, 대표 확정 전). 흰 카드(테두리 1px · 모서리 12 · 안쪽 14/20/16) 안에 머리 + 그림 하나. 머리 = [제목 + 부제 + 범례] 왼쪽, [보기 전환 · 설정 단추] 오른쪽. 같은 숫자를 보기만 바꿔 다시 그림(막대 · 선 · 원 · 가로 막대) — 카드마다 쓸 수 있는 보기가 다름. 대표 261208: 차트에 표 보기 없음. 링크는 카드 아래 오른쪽.",
  well([st("막대", v1, 520), st("선", v2, 520)].join("")) + well([st("원", v4, 520), st("가로 막대 + 링크", v5, 520)].join("")) + well([
    st("좁을 때 · 머리 줄바꿈 덧댐 후(폭 300)", narrowNew, 300),
    st("덧대기 전(C-S09 원래 꼴)", narrowOld, 300),
    st("머리 줄 치수", `<div style="width:420px;display:flex;flex-direction:column;gap:6px;font-size:12px;line-height:1.7;color:#2E2D29"><span>제목 15px 굵게 · <b>줄바꿈 없음(nowrap)</b></span><span>부제 12px 회색, 범례는 부제 옆(12px, 네모 10px)</span><span>보기 전환 28px 높이 · 켜진 칸 회색 바탕 #EFEEEB</span><span>설정 단추 28px 정사각, 열려 있으면 회색 바탕</span><span>제목 칸 <b>flex 1 1 140px</b> + 머리 <b>flex-wrap</b> → 좁으면 보기 단추가 아래 줄로</span></div>`),
  ].join("")) + ul([
    "보기 단추는 카드마다 다름: 매출과 비용·월별 이익 = 막대 · 선 / 비용 구성 = 원 · 가로 막대 / 클래스별 매출 = 가로 막대 하나뿐이라 <b>보기 단추 없음</b>(머리는 제목 + 설정 단추). 차트에 표 보기는 없음(대표 261208). 고른 보기는 카드마다 따로 기억(저장된 보기가 표였으면 첫 보기로).",
    "막대·선: 그림 폭 100%(눈금 위 0 ~ 큰 값), 마지막 달만 진하게(나머지 45%), 값 글자는 기본으로 마지막 달만(설정에서 없음 · 모두로 바꿈). 점에 올리면 \"12월 매출 2,480만원 · 비용 1,710만원\" 풍선.",
    "원 · 가로 막대: 이름 · 비율 · 금액을 같이 보임(원은 합계가 가운데). 막대 · 선의 숫자는 점에 올리면 풍선, 값 표시는 설정에서.",
    "<b>채팅을 열어 카드가 좁아지면</b> 제목·숫자가 세로로 줄바꿈되던 어긋남(C-S09) → 앱은 머리 wrap + 제목·숫자 <b>nowrap</b>으로 덧댐. 이 시트 규칙으로 넣음: 카드 폭이 어떻게 되어도 제목과 숫자는 한 줄.",
    "범례 색 네모는 차트 색과 같은 값(설정에서 바꾸면 같이 바뀜). 색에만 기대지 않게 막대 위 값(설정에서 모두로)과 풍선이 짝으로 있음.",
  ]), true);

// ═══ 02 설정 팝오버 ═══
const tall = (h) => h.replace("padding:14px 20px 16px", "min-height:350px;padding:14px 20px 16px");
const open1 = tall(ccard(560, chead("매출과 비용", "달별 · 만원", LG1, V3, "막대", true), colChart(), "", spop([slot("매출", 0), slot("비용", 9)], 0, { abs: true })));
const open2 = tall(ccard(560, chead("비용 구성", "기간 합계 · 만원", "", V2, "원", true), donut(1), "", spop([slot("시작 색", 1)], 2, { abs: true })));
const c02 = card("02", "차트 설정 팝오버", "카드 머리 오른쪽 설정 단추를 누르면 열림.",
  "폭 300 · 흰 바탕 · 그림자 · z 100. [색 칸마다 동그라미 10개(C-S09 색 고르기와 같은 10색)] → [값 표시 기본 · 없음 · 모두] → [처음대로]. 고른 색 = 검정 테두리 2px, 나머지는 흰 테두리. 카드 바깥을 누르면 닫힘.",
  well([st("매출 · 비용 두 칸 · 값 표시 기본", open1, 560), st("비용 구성 · 시작 색 한 칸 · 값 표시 모두", open2, 560)].join("")) + ul([
    "색 칸 = 그 카드에서 칠하는 것마다 하나(매출과 비용 = 매출 · 비용 / 월별 이익 = 이익 · 손해 / 클래스별 매출 = 클래스 · 그 밖 / 비용 구성 = 시작 색).",
    "비용 구성의 \"시작 색\" = 고른 색부터 열 색 순서대로 다섯 항목을 이어 칠함(9번째 다음은 처음 색).",
    "기본 색: 매출 파랑 · 비용 회색 / 이익 초록 · 손해 빨강 / 클래스 파랑 · 그 밖 회색 / 비용 구성 파랑부터.",
    "값 표시: 기본 = 마지막 달만, 없음 = 숨김, 모두 = 모든 막대 · 점 위. \"처음대로\" = 색과 값 표시를 둘 다 되돌림.",
    "동그라미 24px, 이름은 풍선(title) · 읽기 도구에는 \"파랑 (고름)\"으로 읽힘. 팝오버 폭 300 안에 아홉 개가 한 줄이라 열 번째는 다음 줄로 내려감(앱 그대로).",
  ]), true);

// ═══ 03 요약 숫자 카드 ═══
const kUp = kcard(300, "매출 · 이번 달", "2,480", "▲ 지난달보다 +70만원", OK);
const kDn = kcard(300, "매출 · 내려간 달(예시)", "2,350", "▼ 지난달보다 -30만원", ERR);
const kCost = kcard(300, "비용 · 이번 달", "1,710", "▲ 지난달보다 +20만원", ERR, { fs: 32, us: 14 });
const kYear = kcard(300, "매출 · 올해", man(YEAR), "월평균 " + man(YEAR / 12) + "만원", G, {});
const kNar = kcard(240, "매출 · 이번 달", "2,480", "▲ 지난달보다 +70만원", OK, {});
const kProf = kcard(240, "이익 · 이번 달", "770", "▲ 지난달보다 +50만원", OK, { fs: 32, us: 14, ink: OK });
const kDue = kcard(240, "미수금", "186", "청구했지만 아직 안 들어온 돈", G, { fs: 32, us: 14, ink: ERR });
const c03 = card("03", "요약 숫자 카드", "손익 맨 위 한 줄(매출 · 비용 · 이익 · 미수금) · 학생 현황 맨 위 한 줄(현 재원생 · 신규문의 등).",
  "앱 첫 판 기준. 한 줄 네 장(첫 장만 넓음 1.3 : 1 : 1 : 1). 첫 칸 = 48px 숫자, 나머지 칸 = 32px 숫자. 작은 선 차트는 없음(대표 261208). 줄 아래에 증감 한 줄: \"▲ 지난달보다 +n만원\" 초록 / 나쁜 쪽이면 빨강. 올해 칸은 비교 없이 \"월평균 n만원\" 회색.",
  well([st("오름(초록)", kUp, 300), st("내림(빨강)", kDn, 300), st("올해 · 월평균", kYear, 300)].join("")) + well([
    st("비용은 오르면 빨강(나쁜 쪽)", kCost, 300),
    st("이익 · 32px 숫자", kProf, 240),
    st("미수금 · 설명 글", kDue, 240),
    st("좁을 때(폭 240) · 숫자 한 줄 유지", kNar, 240),
  ].join("")) + ul([
    "증감 글자는 ▲ ▼ 기호 + \"지난달보다\" 앱 문구 그대로. 색(초록 · 빨강)에 기대지 않고 기호와 글자도 같이.",
    "좋은 쪽 판단은 항목마다: 매출 · 이익 = 오르면 초록, 비용 = 오르면 빨강. 0이면 \"– 지난달보다 0만원\" 회색.",
    "숫자는 <b>nowrap</b> — 채팅이 열려 카드가 좁아져도 숫자가 줄바꿈되지 않음(어긋남 기록, 01).",
    "카드 안 \"수강료 보기\" 같은 이동이 있으면 카드 전체가 단추(이동 칸 이름은 읽기 도구용).",
  ]), true);

// ═══ 04 홈 목록 카드 ═══
const c04 = card("04", "홈 목록 카드", "운영 > 홈 — 다가오는 수업 · 할 일 · 다가오는 상담 · 확인할 것(2 × 2).",
  "앱 기준. 카드 = 흰 바탕 · 안쪽 14/20/16. 머리 = 왼쪽 제목 15px + 부제 12px(예: \"예정 3회 · 가까운 순\"), 오른쪽 보기 전환 [목록 · 표](차트 카드 보기 단추와 같은 꼴, 대표 261208). \"모두 보기 ›\"는 카드 아래 오른쪽(누르면 그 메뉴로). 목록 줄 = [점 6px · 제목 14px / 부제 12px · 꼬리표]. 줄을 누르면 그 항목으로. 할 일만 줄 앞에 체크 칸(28px 누름 영역 · 안 네모 16px).",
  well([
    st("일반 — 다가오는 수업", hcard("다가오는 수업", "예정 3회 · 가까운 순", lessonRows), 520),
    st("표 보기 — 다가오는 수업(칸별)", hcard("다가오는 수업", "예정 3회 · 가까운 순", [], 520, "", "표", ["클래스", "시간", "강사", "출석", "날짜"], [["중2 수학 A반", "16:00 - 17:30", "이서준", "출석 미체크", "오늘"], ["중3 영어", "18:00 - 19:30", "박하린", "출석 미체크", "오늘"], ["고1 과학", "17:00 - 18:30", "이서준", "출석 미체크", "내일"]]), 520),
    st("할 일 — 체크 칸 · 끝남은 취소선", hcard("할 일", "남은 2건", todoRows), 520),
    st("확인할 것 — 빨강 점 = 급한 일", hcard("확인할 것", "발송 실패 · 확인 · 결재 2건", checkRows), 520),
    st("빈 상태", hcard("다가오는 상담", "잡힌 상담 0건", [], 520, "잡힌 상담이 없습니다"), 520),
  ].join("")) + ul([
    "점 색: 파랑 = 보통, 주황 = 우선순위 높음, 빨강 = 실패 · 급함, 연회색 = 끝남. 꼬리표 = 날짜(오늘 파랑 · 그 밖 회색) · 마감 · 할 일(다시 보내기 · 결재 같은 다음 행동).",
    "보기 전환: 목록(처음) · 표. 표 = 칸별(수업: 클래스 · 시간 · 강사 · 출석 · 날짜 / 할 일: 할 일 · 담당 · 관련 학생 · 상태 · 우선순위 · 마감 / 상담: 상담 · 대상 · 방식 · 상담자 · 상태 · 날짜 / 확인할 것: 종류 · 항목 · 내용 · 날짜 · 할 것). 표 줄을 눌러도 그 항목으로. 카드마다 따로 기억.",
    "제목과 부제는 한 줄(넘치면 …). 꼬리표는 줄어들지 않음. 줄 위에 올리면 옅은 회색 바탕.",
    "할 일 체크 = 켜면 끝남(취소선 · 회색 · 파랑 체크), 다시 눌러 되돌림. 체크는 제목 줄 누르기와 따로.",
    "빈 상태는 한 줄 글만(예: \"남은 할 일이 없습니다\" · \"예정된 수업이 없습니다\" · \"확인할 것이 없습니다\"). 카드 높이는 줄 수에 맞춰 늘어남.",
  ]), true);

// ═══ 05 관계표 ═══
const c05 = card("05", "C-P09 · C-S09와의 관계", "정리 기록.",
  "차트 부품은 이미 C-P09(공용 차트 부품), C-S09(차트 화면)에 있음. 이 시트는 손익 · 홈에서 앱이 먼저 만든 조각만 덧붙이는 자리. 두 갈래 색 방식이 따로 생긴 곳을 표로 둠.",
  tbl(["무엇", "C-P09 · C-S09", "앱 손익 · 홈(이 시트)"], [
    ["색 정하는 방식", "한 색 · 무작위 · 크기별 · 끌어 순위 — 네 가지", "칸마다 동그라미 10개로 직접 고르기(+ 값 표시, 처음대로)"],
    ["색 10개", "C-S09 PAL 10색", "같음(파랑 · 주황 · 초록 · 보라 · 청록 · 분홍 · 노랑 · 빨강 · 갈색 · 회색)"],
    ["설정 열기", "카드 머리 설정 단추", "같음 — 팝오버 폭 300"],
    ["머리 줄", "제목 · 보기 · 설정이 한 줄(좁으면 세로로 접힘)", "wrap + 제목 nowrap 덧댐(좁은 카드 대응)"],
    ["요약 숫자 카드", "첫 칸 48px + 12개월 선, 나머지 32px", "작은 선 없음(대표 261208) — 숫자만, 증감 글자 \"지난달보다\" · \"월평균\""],
    ["보기", "막대 · 선 · 원 · 표", "막대 · 선 · 원 · 가로 막대(카드마다 일부) — 표 없음(대표 261208)"],
    ["홈 목록 카드", "없음", "새로 생김 — 보기 전환 [목록 · 표] 있음(이 시트 04)"],
  ], [120, 250, 330]) + ul([
    "<b>어긋남 1</b> — C-S09 차트는 채팅을 열어 카드가 좁아지면 제목 · 숫자가 세로로 줄바꿈 → 앱이 머리 wrap · 숫자 nowrap로 덧댐. 시트 규칙에 넣음(01 · 03).",
    "<b>어긋남 1-2</b> — C-P09 · C-S09의 표 보기 · 요약 카드 작은 선은 대표 261208 결정(\"모든 차트에서 표 보기는 빼자 · 작은선 차트도 다 빼자\")으로 앱에서 빠짐. C-P09 · C-S09 쪽 정리는 각 시트에서.",
    "<b>어긋남 2</b> — 색 방식: C-P09의 네 가지를 손익에서는 \"색 고르기\"만 남겨 줄임. 앞으로 손익도 네 가지로 넓힐지, 색 고르기로 통일할지는 대표 판단.",
    "앱 첫 판 기준이라 대표 확정 전. 문구 · 색은 앱 그대로(예시 숫자는 학원 전체 규모로 그린 예시).",
  ]), true);

L.fs.writeFileSync(process.argv[2], page("C-P29 · 차트 카드 · 요약 숫자 · 홈 목록", "C-P29 · 차트 카드 · 요약 숫자 카드 · 홈 목록 카드 (앱 첫 판 기준)", "운영 > 홈과 재무 > 손익 대시보드에 앱 세션이 만든 조각을 부품으로 옮김. 대표 261208: 차트에 표 보기 · 작은 선 없음(보기가 하나뿐인 카드는 보기 단추도 없음), 홈 목록 카드는 목록 · 표 전환 있음. 그 밖은 세션 판단이며 대표 확정은 아직 아님. 값은 앱 그대로, 모두 예시 숫자(만원) · 예시 학생.", [c01, c02, c03, c04, c05].join("\n"), process.argv[3] || 4200));
console.log("ok");
