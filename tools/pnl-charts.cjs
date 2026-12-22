// 손익 화면의 공용 차트 카드(C-S09 · C-P09 꼴) — tools/gen-dash.cjs가 씀
// 차트 그림은 공용 차트 화면처럼 미리 그려 두고, 보기(막대·선·표)·기간(이번 달·지난달·올해)으로 하나만 보인다.
// 색은 카드마다 CSS 변수(--pN-i), 값 표시는 --la(기본)·--lx(모두). 시제품은 숫자가 모두 0 · 그림 자리에는 빈 글만(서버에 연결하며 채움).
// 과제 261207-v3디자인캔버스 · 대표 261208 "손익도 공용 차트 적용시켜서 만들어 보자"
const REV = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const COST = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const DUE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const CR = [["강사 급여", 0.58], ["임대료", 0.22], ["교재 · 자료", 0.07], ["관리비 · 공과금", 0.06], ["알림톡 · 그 밖", 0.07]];
const CL = [];
const PER = [{ M: [11], win: [6, 7, 8, 9, 10, 11], hi: 11 }, { M: [10], win: [6, 7, 8, 9, 10, 11], hi: 10 }, { M: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], win: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], hi: -1 }];
const sum = (a) => a.reduce((x, y) => x + y, 0);
const man = (n) => Math.round(n).toLocaleString("ko-KR");
const f1 = (n) => Math.round(n * 10) / 10;

// 기간별 숫자
const DATA = PER.map((p, per) => {
  const rev = sum(p.M.map((i) => REV[i])), cost = sum(p.M.map((i) => COST[i])), due = per === 2 ? DUE[11] : DUE[p.M[0]];
  const costs = CR.map(([label, r]) => ({ label, val: cost * r, r }));
  const top = CL.map(([label, n, f]) => ({ label, n, val: (n * f) / 10 * p.M.length }));
  const cls = top;
  return { rev, cost, due, prof: rev - cost, costs, cls };
});

// ── 그림 도구 ──
const X0 = 32, X1 = 626, YT = 22, YB = 142;
const nice = (mx) => { for (const st of [50, 100, 200, 250, 500, 1000, 2000, 5000]) if (mx / st <= 5) return st; return 10000; };
const axis = (top, step) => { let s = ""; for (let v = 0; v <= top; v += step) { const y = f1(YB - (v / top) * (YB - YT)); s += `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="⟦값:회색-2|글자⟧"/><text x="26" y="${f1(y + 4)}" font-size="11" text-anchor="end" fill="⟦값:회색-6|글자⟧">${man(v)}</text>`; } return s; };
const svgOpen = (label) => `<svg viewBox="0 0 640 168" width="100%" role="img" aria-label="${label}" style="display:block">`;
const xl = (win, i) => f1(X0 + ((X1 - X0) / win.length) * (i + 0.5));
const months = (win) => win.map((m, i) => `<text x="${xl(win, i)}" y="160" font-size="11" text-anchor="middle" fill="⟦값:회색-6|글자⟧">${m + 1}월</text>`).join("");
const lab = (x, y, t, on) => `<text x="${x}" y="${f1(y)}" font-size="11" font-weight="500" text-anchor="middle" fill="⟦값:회색-9|글자⟧" style="display:var(${on ? "--la" : "--lx"})">${t}</text>`;
const op = (p, m) => (p.hi >= 0 && m !== p.hi ? ' opacity="0.45"' : "");
const tbl = (head, rows) => `<div style="border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;overflow:hidden"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="background:#F7F7F5">${head.map((h, i) => `<th style="padding:8px 12px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:⟦값:회색-6⟧;text-align:${i ? "right" : "left"}">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr style="border-top:⟦값:선-구분⟧;font-weight:${r.b ? 700 : 400}">${r.c.map((c, i) => `<td style="padding:7px 12px;text-align:${i ? "right" : "left"}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

// p1 매출과 비용
function p1(view, per) {
  const p = PER[per], W = p.win, top0 = Math.max(...W.map((m) => REV[m])), st = nice(top0), top = Math.ceil(top0 / st) * st, y = (v) => YB - (v / top) * (YB - YT);
  const tip = (m) => `${m + 1}월 매출 ${man(REV[m])}만원 · 비용 ${man(COST[m])}만원`;
  const lastI = p.hi >= 0 ? W.indexOf(p.hi) : W.length - 1;
  if (view === "table") return tbl(["월", "매출(만원)", "비용(만원)", "이익(만원)"], W.map((m) => ({ b: m === p.hi, c: [m + 1 + "월", man(REV[m]), man(COST[m]), man(REV[m] - COST[m])] })));
  let s = svgOpen("매출과 비용 " + (view === "line" ? "선" : "막대") + " 차트") + axis(top, st) + months(W);
  if (view === "line") {
    ["--p1-0", "--p1-1"].forEach((cv, k) => { const A = k ? COST : REV; s += `<polyline fill="none" stroke="var(${cv})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${W.map((m, i) => xl(W, i) + "," + f1(y(A[m]))).join(" ")}"/>`; W.forEach((m, i) => { const on = i === lastI; s += `<circle cx="${xl(W, i)}" cy="${f1(y(A[m]))}" r="${on ? 5 : 3}" fill="var(${cv})" stroke="⟦값:회색-1|글자⟧" stroke-width="2"><title>${tip(m)}</title></circle>`; if (!k) s += lab(xl(W, i), y(A[m]) - 10, man(A[m]), on); }); });
  } else {
    const band = (X1 - X0) / W.length, bw = Math.min(24, band * 0.3);
    W.forEach((m, i) => { const cx = xl(W, i); [[REV, "--p1-0", -bw - 2], [COST, "--p1-1", 2]].forEach(([A, cv, dx], k) => { const yy = y(A[m]); s += `<rect x="${f1(cx + dx)}" y="${f1(yy)}" width="${f1(bw)}" height="${f1(YB - yy)}" rx="3" fill="var(${cv})"${op(p, m)}><title>${tip(m)}</title></rect>`; if (!k) s += lab(f1(cx - bw / 2 - 2), yy - 6, man(A[m]), i === lastI); }); });
  }
  return s + "</svg>";
}
// p3 월별 이익
function p3(view, per) {
  const p = PER[per], W = p.win, P = W.map((m) => REV[m] - COST[m]), top0 = Math.max(...P), st = nice(top0), top = Math.ceil(top0 / st) * st, y = (v) => YB - (v / top) * (YB - YT);
  const lastI = p.hi >= 0 ? W.indexOf(p.hi) : W.length - 1;
  if (view === "table") return tbl(["월", "이익(만원)", "이익률"], W.map((m, i) => ({ b: m === p.hi, c: [m + 1 + "월", man(P[i]), Math.round((P[i] / REV[m]) * 100) + "%"] })));
  let s = svgOpen("월별 이익 " + (view === "line" ? "선" : "막대") + " 차트") + axis(top, st) + months(W);
  if (view === "line") {
    s += `<polyline fill="none" stroke="var(--p3-0)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${W.map((m, i) => xl(W, i) + "," + f1(y(P[i]))).join(" ")}"/>`;
    W.forEach((m, i) => { const on = i === lastI; s += `<circle cx="${xl(W, i)}" cy="${f1(y(P[i]))}" r="${on ? 5 : 3}" fill="var(--p3-k${i})" stroke="⟦값:회색-1|글자⟧" stroke-width="2"><title>${m + 1}월 이익 ${man(P[i])}만원</title></circle>` + lab(xl(W, i), y(P[i]) - 10, man(P[i]), on); });
  } else {
    const band = (X1 - X0) / W.length, bw = Math.min(40, band * 0.5);
    W.forEach((m, i) => { const cx = xl(W, i), yy = y(P[i]); s += `<rect x="${f1(cx - bw / 2)}" y="${f1(yy)}" width="${f1(bw)}" height="${f1(YB - yy)}" rx="3" fill="var(--p3-k${i})"${op(p, m)}><title>${m + 1}월 이익 ${man(P[i])}만원</title></rect>` + lab(cx, yy - 6, man(P[i]), i === lastI); });
  }
  return s + "</svg>";
}
// p2 비용 구성 (원 · 가로 막대 · 표)
const hbars = (rows, cv) => { const mx = Math.max(...rows.map((r) => r.val)); return `<div style="display:flex;flex-direction:column;gap:10px">${rows.map((r, i) => `<div title="${r.label} ${man(r.val)}만원" style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;font-size:13px;gap:8px"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</span><span style="font-weight:⟦값:굵기-500⟧">${man(r.val)}</span><span style="width:40px;text-align:right;color:⟦값:회색-6⟧;font-size:12px">${r.pct}</span></div><div style="height:8px;border-radius:⟦값:모서리-작은⟧px;background:⟦값:회색-2⟧"><div style="height:8px;border-radius:⟦값:모서리-작은⟧px;background:var(${cv(i)});width:${Math.max(2, Math.round((r.val / mx) * 100))}%"></div></div></div>`).join("")}</div>`; };
function p2(view, per) {
  const D = DATA[per], rows = D.costs.map((c) => ({ label: c.label, val: c.val, pct: Math.round(c.r * 100) + "%" }));
  if (view === "table") return tbl(["항목", "금액(만원)", "비율"], rows.map((r) => ({ c: [r.label, man(r.val), r.pct] })).concat([{ b: 1, c: ["합계", man(D.cost), "100%"] }]));
  if (view === "hbar") return hbars(rows, (i) => "--p2-k" + i);
  const R = 52, C = 2 * Math.PI * R; let a = 0, arcs = "";
  rows.forEach((r, i) => { const L = (r.val / D.cost) * C; arcs += `<circle cx="84" cy="84" r="${R}" fill="none" stroke="var(--p2-k${i})" stroke-width="26" stroke-dasharray="${f1(Math.max(0, L - 1.5))} ${f1(C)}" stroke-dashoffset="${f1(-a)}" transform="rotate(-90 84 84)"><title>${r.label} ${man(r.val)}만원 (${r.pct})</title></circle>`; a += L; });
  return `<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px 16px"><svg viewBox="0 0 168 168" width="168" height="168" role="img" aria-label="비용 구성 원 차트" style="flex:none">${arcs}<text x="84" y="80" font-size="11" text-anchor="middle" fill="⟦값:회색-6|글자⟧">합계</text><text x="84" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="⟦값:회색-9|글자⟧">${man(D.cost)}</text></svg><div style="flex:1 1 150px;min-width:150px;display:flex;flex-direction:column;gap:8px">${rows.map((r, i) => `<div style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="width:10px;height:10px;border-radius:⟦값:모서리-둥근⟧px;flex:none;background:var(--p2-k${i})"></span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</span><span style="color:⟦값:회색-6⟧;display:var(--la)">${r.pct}</span><span style="color:⟦값:회색-6⟧;display:var(--lx)">${man(r.val)} · ${r.pct}</span></div>`).join("")}</div></div>`;
}
// p4 클래스별 매출 (가로 막대 · 표)
function p4(view, per) {
  const D = DATA[per], rows = D.cls.map((c) => ({ label: c.label, val: c.val, n: c.n, pct: Math.round((c.val / D.rev) * 100) + "%" }));
  if (view === "table") return tbl(["클래스", "학생", "매출(만원)"], rows.map((r) => ({ c: [r.label, r.n + "명", man(r.val)] })).concat([{ b: 1, c: ["합계", "", man(D.rev)] }]));
  return hbars(rows, (i) => "--p4-k" + i);
}

// ── 카드 ──
const CARDS = [
  { id: "p1", title: "매출과 비용", sub: "달별 · 만원", span: 2, views: [["col", "막대"], ["line", "선"]], draw: p1, legend: [["매출", "--p1-0"], ["비용", "--p1-1"]] },
  { id: "p2", title: "비용 구성", sub: "기간 합계 · 만원", span: 1, views: [["donut", "원"], ["hbar", "가로 막대"]], draw: p2 },
  { id: "p3", title: "월별 이익", sub: "매출 − 비용 · 만원", span: 2, views: [["col", "막대"], ["line", "선"]], draw: p3 },
  { id: "p4", title: "클래스별 매출", sub: "기간 합계 · 만원", span: 1, views: [["hbar", "가로 막대"]], draw: p4, more: ["수강료 보기 ›", "goFee"] },
];
const SLOTS = { p1: ["매출", "비용"] };   // 두 줄 차트는 줄마다 색 하나. 나머지는 색 방식(C-S09 · C-P09 차트 설정과 같음)
const MODES = { p2: [["one", "한 색"], ["rand", "무작위"], ["size", "크기별"]], p3: [["pn", "이익·손해"], ["one", "한 색"], ["rand", "무작위"], ["size", "크기별"]], p4: [["one", "한 색"], ["rand", "무작위"], ["size", "크기별"]] };
const DEFM = { p2: "rand", p3: "pn", p4: "one" };
const DEFC = { p1: [0, 9], p2: [0, 9], p3: [2, 7], p4: [0, 9] };
const BTN = "height:28px;padding:0 10px;border:⟦값:선-테두리⟧;border-radius:⟦값:모서리-기본⟧px;background:{{x.bg}};color:{{x.ink}};font-size:12px;font-weight:⟦값:굵기-500⟧;cursor:pointer;font-family:inherit;white-space:nowrap";
const EMPTY = '<div style="padding:48px 0;text-align:center;font-size:13px;color:⟦값:회색-6⟧">아직 데이터가 없습니다</div>';
const card = (c) => {
  const legend = (c.legend || []).map(([t, cv]) => `<span style="display:flex;align-items:center;gap:6px;font-size:12px;color:⟦값:회색-8⟧"><span style="width:10px;height:10px;border-radius:⟦값:모서리-둥근⟧px;background:var(${cv})"></span>${t}</span>`).join("");
  const more = c.more ? `<button type="button" onClick="{{${c.more[1]}}}" style="border:0;background:transparent;font-family:inherit;font-size:13px;color:⟦값:파랑-7⟧;cursor:pointer;padding:4px 6px;border-radius:6px;white-space:nowrap">${c.more[0]}</button>` : "";
  let bodies = "";
  // 청구 데이터가 있으면 값으로 그린 막대(눈검수 #5, 숫자 = tools/gen-dash-vals.js pnlData) — 없으면 아래 '아직 데이터가 없습니다'
  const VB = (cv) => `<div style="display:flex;align-items:flex-end;gap:6px;height:150px"><sc-for list="{{${c.id}Bars}}" as="b" hint-placeholder-count="6"><div title="{{b.tip}}" style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px"><span style="font-size:11px;color:⟦값:회색-9⟧;white-space:nowrap">{{b.val}}</span><div style="display:flex;align-items:flex-end;gap:2px;justify-content:center;width:100%"><div style="width:38%;max-width:24px;height:{{b.h1}}px;border-radius:3px;background:{{b.c1}};opacity:{{b.op}}"></div>${cv ? '<div style="width:38%;max-width:24px;height:{{b.h2}}px;border-radius:3px;background:{{b.c2}};opacity:{{b.op}}"></div>' : ""}</div><span style="font-size:11px;color:⟦값:회색-6⟧">{{b.m}}</span></div></sc-for></div>`;
  const HB = `<div style="display:flex;flex-direction:column;gap:10px"><sc-for list="{{p4Rows}}" as="r" hint-placeholder-count="3"><div title="{{r.label}} {{r.val}}만원" style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;font-size:13px;gap:8px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{r.label}}</span><span style="color:⟦값:회색-6⟧">{{r.pct}}</span><span style="font-weight:⟦값:굵기-500⟧">{{r.val}}만원</span></div><div style="height:8px;border-radius:⟦값:모서리-작은⟧px;background:⟦값:회색-2⟧"><div style="height:8px;border-radius:⟦값:모서리-작은⟧px;width:{{r.w}}%;background:{{r.c}}"></div></div></div></sc-for></div>`;
  const DATAB = { p1: VB(true), p3: VB(false), p4: HB }[c.id];
  if (DATAB) bodies += `<sc-if value="{{${c.id}Has}}" hint-placeholder-val="{{ false }}">${DATAB}</sc-if>\n`;
  c.views.forEach(([v]) => [0, 1, 2].forEach((per) => { bodies += `<sc-if value="{{k_${c.id}_${v}_${per}}}" hint-placeholder-val="{{ ${v === c.views[0][0] && per === 0} }}">${EMPTY}</sc-if>\n`; }));
  const MB = "height:28px;padding:0 10px;border:⟦값:선-테두리⟧;border-radius:⟦값:모서리-기본⟧px;background:{{md.bg}};color:{{md.ink}};font-size:12px;font-weight:⟦값:굵기-500⟧;cursor:pointer;font-family:inherit;white-space:nowrap";
  const SUB = "display:flex;align-items:center;justify-content:center;gap:6px;height:34px;box-sizing:border-box;border-radius:⟦값:모서리-기본⟧px;font-size:13px;font-family:inherit";
  const slots = `<sc-if value="{{${c.id}hasModes}}" hint-placeholder-val="{{ false }}"><div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12px;color:⟦값:회색-6⟧">색 방식</div><div role="group" aria-label="색 방식" style="display:flex;flex-wrap:wrap;gap:6px"><sc-for list="{{${c.id}modes}}" as="md" hint-placeholder-count="3"><button type="button" onClick="{{md.pick}}" aria-pressed="{{md.on}}" style="${MB}">{{md.label}}</button></sc-for></div></div></sc-if>
<div style="display:flex;flex-direction:column;gap:8px"><sc-for list="{{${c.id}slots}}" as="sl" hint-placeholder-count="2"><div style="display:flex;flex-direction:column;gap:8px;position:relative;z-index:{{sl.zi}};translate:{{sl.ty}};transform:{{sl.tf}};opacity:{{sl.op}};pointer-events:{{sl.pe}};transition:{{sl.tr}};transform-origin:left center"><div data-prk onPointerDown="{{sl.down}}" style="touch-action:none"><button type="button" onClick="{{sl.toggle}}" aria-expanded="{{sl.open}}" style="width:100%;display:flex;align-items:center;gap:8px;height:34px;box-sizing:border-box;padding:0 10px;border:⟦값:선-테두리⟧;border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;cursor:{{sl.cur}};font-family:inherit;font-size:13px;color:⟦값:회색-9⟧"><span style="flex:none;width:16px;height:16px;border-radius:50%;background:{{sl.hex}}"></span><span style="flex:1;text-align:left">{{sl.label}}</span><span style="font-size:12px;color:⟦값:회색-6⟧">{{sl.name}}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="⟦값:회색-6|글자⟧" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></button></div><sc-if value="{{sl.open}}" hint-placeholder-val="{{ false }}"><div role="group" aria-label="{{sl.label}} 색" style="display:flex;gap:5px;padding:0 2px 2px"><sc-for list="{{sl.dots}}" as="w" hint-placeholder-count="10"><button type="button" onClick="{{w.pick}}" aria-label="{{w.label}}" aria-pressed="{{w.on}}" style="width:22px;height:22px;box-sizing:border-box;border-radius:50%;border:2px solid {{w.ring}};background:{{w.hex}};cursor:pointer;padding:0"></button></sc-for></div></sc-if></div></sc-for></div>
<sc-if value="{{${c.id}trashOn}}" hint-placeholder-val="{{ false }}"><div data-trash style="${SUB};border:1px dashed {{${c.id}trashLine}};background:{{${c.id}trashBg}};color:⟦값:빨강-7⟧;transform:{{${c.id}trashTf}};transition:transform .25s cubic-bezier(.3,1.5,.55,1),background ⟦값:시간-빠름⟧ ease"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"></path></svg>순위 삭제</div></sc-if>
<sc-if value="{{${c.id}addOn}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{${c.id}addRank}}" style="${SUB};border:⟦값:선-점선⟧;background:⟦값:회색-1⟧;color:⟦값:회색-8⟧;cursor:pointer">+ 순위 추가</button></sc-if>
<sc-if value="{{${c.id}randOn}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{${c.id}shuffle}}" style="${SUB};border:⟦값:선-테두리⟧;background:⟦값:회색-1⟧;color:⟦값:회색-9⟧;cursor:pointer">다시 섞기</button></sc-if>`;
  return `<section aria-label="${c.title}" style="{{${c.id}vars}}position:relative;grid-column:span ${c.span};min-width:0;box-sizing:border-box;border:⟦값:선-구분⟧;border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:14px 20px 16px;display:flex;flex-direction:column;gap:10px">
<div style="display:flex;align-items:flex-start;gap:8px 12px;flex-wrap:wrap"><div style="flex:1 1 140px;min-width:0"><div style="font-size:15px;font-weight:⟦값:굵기-700⟧;white-space:nowrap">${c.title}</div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:2px"><span style="font-size:12px;color:⟦값:회색-6⟧">${c.sub}</span>${legend}</div></div><sc-if value="{{${c.id}bOn}}" hint-placeholder-val="{{ true }}"><div role="group" aria-label="${c.title} 보기" style="display:flex;border:⟦값:선-테두리⟧;border-radius:⟦값:모서리-기본⟧px;overflow:hidden;flex:none"><sc-for list="{{${c.id}b}}" as="b" hint-placeholder-count="3"><button type="button" onClick="{{b.pick}}" aria-pressed="{{b.on}}" style="height:28px;padding:0 10px;border:0;border-right:⟦값:선-구분⟧;background:{{b.bg}};color:{{b.ink}};font-size:12px;font-weight:⟦값:굵기-500⟧;cursor:pointer;font-family:inherit;white-space:nowrap">{{b.label}}</button></sc-for></div></sc-if><button type="button" data-gear onClick="{{${c.id}gear}}" aria-label="${c.title} 설정" aria-expanded="{{p_${c.id}}}" style="width:28px;height:28px;flex:none;box-sizing:border-box;border:⟦값:선-테두리⟧;border-radius:⟦값:모서리-기본⟧px;background:{{${c.id}gearBg}};color:⟦값:회색-8⟧;display:flex;align-items:center;justify-content:center;cursor:pointer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"></path></svg></button></div>
<sc-if value="{{p_${c.id}}}" hint-placeholder-val="{{ false }}"><div data-pop role="dialog" aria-label="${c.title} 설정" style="position:absolute;right:20px;top:54px;z-index:⟦값:층-팝오버⟧;width:320px;box-sizing:border-box;background:⟦값:회색-1⟧;border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px #E3E1DC;padding:14px 16px;display:flex;flex-direction:column;gap:12px"><div style="font-size:14px;font-weight:⟦값:굵기-700⟧">차트 설정</div>${slots}<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:12px;color:⟦값:회색-6⟧">값 표시</div><div role="group" aria-label="값 표시" style="display:flex;gap:6px"><sc-for list="{{${c.id}labs}}" as="x" hint-placeholder-count="3"><button type="button" onClick="{{x.pick}}" aria-pressed="{{x.on}}" style="${BTN}">{{x.label}}</button></sc-for></div></div><button type="button" onClick="{{${c.id}reset}}" style="align-self:flex-start;border:0;background:transparent;font-family:inherit;font-size:12px;color:⟦값:회색-6⟧;cursor:pointer;padding:2px 0;text-decoration:underline">처음대로</button></div></sc-if>
<div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px">
${bodies}</div>${more ? `<div style="display:flex;justify-content:flex-end;margin-top:-4px">${more}</div>` : ""}
</section>`;
};

// 요약 숫자 카드(C-S09 첫 줄 꼴): 매출은 크게 + 작은 선
const spark = (per) => `<sc-if value="{{c.sp${per}}}" hint-placeholder-val="{{ ${per === 0} }}"></sc-if>`;
const KPI = `<div style="{{p1vars}}display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:16px">
<sc-for list="{{kpis}}" as="c" hint-placeholder-count="4"><button type="button" onClick="{{c.pick}}" aria-label="{{c.label}} {{c.val}}만원 {{c.go}}" style="box-sizing:border-box;border:⟦값:선-구분⟧;border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:12px 20px;display:flex;flex-direction:column;gap:4px;min-width:0;text-align:left;font-family:inherit;color:inherit;cursor:{{c.cur}}"><div style="font-size:13px;line-height:18px;color:⟦값:회색-6⟧">{{c.label}}</div><div style="display:flex;align-items:flex-end;gap:12px;height:52px;width:100%"><div style="font-size:{{c.fs}}px;font-weight:⟦값:굵기-700⟧;line-height:1;color:{{c.ink}};white-space:nowrap">{{c.val}}<span style="font-size:{{c.us}}px;font-weight:⟦값:굵기-500⟧;color:⟦값:회색-6⟧;margin-left:2px">만원</span></div><span style="flex:1"></span></div><div style="line-height:16px"><span style="font-size:12px;font-weight:⟦값:굵기-500⟧;color:{{c.dInk}}">{{c.delta}}</span></div></button></sc-for>
</div>`;

const HTML = `<sc-if value="{{isPnl}}" hint-placeholder-val="{{ false }}"><div onClick="{{chartClick}}" style="display:flex;flex-direction:column;gap:16px;max-width:1200px">
${KPI}
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:stretch">
${CARDS.map(card).join("\n")}
</div>
</div></sc-if>`;

// 화면 값에 넘길 것(요약 숫자 · 카드 보기 목록 · 색 칸 기본값)
const RUN = {
  kpi: DATA.map((d, per) => ({ rev: d.rev, cost: d.cost, prof: d.prof, due: d.due, prev: per === 0 ? DATA[1] : per === 1 ? { rev: REV[9], cost: COST[9], prof: REV[9] - COST[9] } : null })),
  cards: CARDS.map((c) => ({ id: c.id, views: c.views })), slots: SLOTS, defc: DEFC, modes: MODES, defm: DEFM,
  vals: { p2: DATA.map((d) => d.costs.map((x) => Math.round(x.val))), p3: PER.map((p) => p.win.map((m) => REV[m] - COST[m])), p4: DATA.map((d) => d.cls.map((x) => Math.round(x.val))) },
};
module.exports = { HTML, RUN };
