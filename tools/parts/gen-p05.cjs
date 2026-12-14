// node gen-p05.cjs <out> [높이] — C-P05 캘린더 부품 (261213 "손그림이 아니라 실제 앱 부품에서 그리기")
// 앱이 캘린더를 그리는 부품 원본 tools/parts/tpl/cal-bar · cal-list · cal-month · cal-week · cal-year · cal-roster(.html, DC 템플릿)를
// **복사하지 않고 읽어서** 예시 값으로 그린다 — 템플릿이 바뀌면 이 생성기를 다시 돌리면 장이 따라옴(rebuild --check의 gen-p-check가 대조).
// 값 규격 = 엔진 calView(tools/menus/parts/cal-lib.js)가 만드는 v.cal* 값. calView는 엔진 인스턴스(상태 · 명세)가 있어야 돌아서 직접 부를 수 없음
//   → 부를 수 있는 lib 함수(pnMake · optChipCss, lib-bridge 경유)는 부르고, 나머지는 calView 코드를 읽어 **같은 꼴로 손으로 만든 예시**를 씀(날짜는 2026-12 고정).
// 그리는 법 = gen-p07과 같음(산출물 안에 템플릿 글을 싣고 renderVals가 예시 값을 돌려줌 → tools/live.cjs가 sc-for · sc-if · {{값}}을 펼침).
// 이전 손그림 판 = project/CalParts.dc.html(보관, 부품 보기 '이전' 탭).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LB = require("./lib-bridge.cjs");
const T = path.join(__dirname, "tpl");
const V = require("./values/values.json").색, C = (n) => { if (!V[n]) throw new Error("값 이름 없음: " + n); return V[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rd = (n) => fs.readFileSync(path.join(T, n + ".html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, k) => C(k));   // 값 이름표는 그릴 때 값으로(결과에 이름표를 남기지 않음)
const BAR = rd("cal-bar"), LIST = rd("cal-list"), MONTH0 = rd("cal-month"), WEEK = rd("cal-week"), YEAR = rd("cal-year"), ROSTER = rd("cal-roster");
const TI = MONTH0.indexOf('<sc-if value="{{calTrayOn}}"'), MONTH = MONTH0.slice(0, TI), TRAY = MONTH0.slice(TI);   // 월간 파일 끝에 배정 대기 줄(트레이)이 같이 들어 있음
const TPLS = { "cal-bar": BAR, "cal-list": LIST, "cal-month": MONTH0, "cal-week": WEEK, "cal-year": YEAR, "cal-roster": ROSTER };

// ── 이름 바꾸기: 장면마다 값 이름 앞에 장면 열쇠를 붙여 한 장에 여러 장면이 같은 템플릿을 써도 값이 섞이지 않게 ──
const TOP = /^(cal[A-Za-z0-9]*|cardsPb|chipM|pn|pm[A-Za-z0-9]*)$/;   // pn · pm* = 기간 넘김 머리 · 기간 새 키 값(21번 장)
const put = (tpl, P) => tpl.replace(/\{\{(\s*!?\s*)([A-Za-z][A-Za-z0-9]*)/g, (m, a, n) => (TOP.test(n) ? "{{" + a + P + n : m));
const NOOP = () => {};
const VALS = {}, REAL = {};   // VALS = 산출물에 싣는 값(JSON) · REAL = 함수까지 든 원본(형 표시용)

// ── 색 · 예시 날짜(2026-12 고정, 오늘 = 12-09 수) ──
const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2"), ACC = C("파랑-7"), ACCB = C("파랑-2"), RED = C("빨강-7"), BLUE = C("파랑-7.2");
const Y = 2026, M = 12, TODAY = 9, DOW = "일월화수목금토";
const dow = (d, m) => new Date(Y, (m || M) - 1, d).getDay();
const HOL = { "12-25": "크리스마스" };
const hol = (d, m) => HOL[(m || M) + "-" + d] || "";
const inkOf = (d, m, base) => (hol(d, m) || dow(d, m) === 0 ? RED : dow(d, m) === 6 ? BLUE : base);
const TOPC = { 학원: { bg: C("파랑-2"), ink: C("파랑-7.2"), mild: C("파랑-4") }, 학사: { bg: C("보라-2"), ink: C("보라-7"), mild: C("보라-7") }, "할 일": { bg: C("주황-2"), ink: C("주황-7"), mild: C("주황-7") }, 수업: { bg: C("초록-2"), ink: C("초록-6"), mild: C("초록-5") } };
const fmt = (h) => Math.floor(h) + ":" + String(Math.round((h % 1) * 60)).padStart(2, "0");
const eoBg = (c) => "linear-gradient(90deg, rgba(255,255,255,0) 0%, " + c + " 65%)";   // 종료만 있는 일정: 바탕이 왼쪽으로 옅어짐(calView eoBg와 같은 식)
let seq = 0;
// 일정 하나 → 월간 · 주간 칩(calView chip과 같은 꼴). time = 칩 앞 글(시각 · '종료 H:MM')
const chip = (e, time) => { const c = TOPC[e.top], eo = !!e.eo;
  return { t: e.t, eoOn: eo, eoX: eo ? "종료 " + fmt(e.e) : "", parts: [{ t: e.t, fw: 600, ink: INK, ml: 0 }].concat(time ? [{ t: time, fw: 500, ink: C("회색-8"), ml: 6 }] : []), label: e.t, bg: eo ? eoBg(c.bg) : c.bg, ink: c.ink, act: "0", drag: "0", down: NOOP, pick: NOOP, pT: "", pD: "none", rk: "e" + (++seq), rzS: null, rzSD: "none", rzE: NOOP, rzED: "none", dotD: "none", bandD: "block", mild: c.mild }; };
const pp = (ini, bg, ink, sz) => ({ sz: sz || 22, bg, bgi: "", ink, fs: sz === 18 ? 9 : 11, ini });   // 사람 아바타 조각(valMake('av').pp 꼴)
const PPA = pp("A", C("파랑-2"), C("파랑-7.2")), PPB = pp("B", C("주황-2"), C("주황-7"));

// ── 막대(cal-bar) 값 ──
const VIEWS = ["목록", "주간", "월간", "연간", "근무표"];
const barV = (o) => ({ calOn: true, calRo: "0", cardsPb: o.pb || 0,
  calPn: LB.pnMake({ t: o.title, prev: NOOP, next: NOOP, today: NOOP, unit: o.unit || "주", todayT: o.todayT, pick: o.pick ? NOOP : undefined, pickOpen: !!o.pickOpen, pickT: "달 골라 가기" }),
  chipM: LB.optChipCss("M"),
  calViews: VIEWS.map((l, i) => ({ label: l, on: i === o.cv, bg: i === o.cv ? ACCB : C("회색-1"), ink: i === o.cv ? ACC : C("회색-8"), wt: i === o.cv ? 700 : 500, bd: i === o.cv ? "none" : "inset 0 0 0 1px " + LINE, pick: NOOP })).filter((v, i) => o.views ? o.views.includes(i) : i < 4),
  calOls: [{ id: "top", label: "분류", d: "inline-flex", open: !!o.olOpen, tog: NOOP, close: NOOP, trigT: o.olOpen ? "학원 외 1" : "전체", rows: o.olOpen ? OLROWS : [] }, { id: "sub", label: "세부", d: "none", open: false, tog: NOOP, close: NOOP, trigT: "전체", rows: [] }],
  calPickPrev: NOOP, calPickNext: NOOP, calWhoTog: NOOP, calWhoShut: NOOP, calWhoQCh: NOOP, calSrcClose: NOOP, calSrcGo: NOOP, calMoreClose: NOOP, calPickYear: 0, calPickX: 0, calPickY: 0, calWhoOn: false, calWhoOpen: false, calWhoL: [], calWhoBtnPp: [], calPickOn: false, calPickMonths: [], calEmOn: false, calEmGo: [], calSrcOn: false, calSrcWhoPp: [], calMoreOn: false, calMoreList: [],
  calIsList: false, calIsWeek: false, calIsMonth: false, calIsYear: false, calIsRoster: false, calTrayOn: false, calTrayL: [], calListDays: [], calWeeks: [], calDows: [], calWcols: [], calHours: [], calYrows: [], calAdBars: [], calRCols: [], calRRows: [] });
const olRow = (t, bg, ink, on) => ({ t, bg, ink, on: on ? "true" : "false", ck: on ? "✓" : "", rowBg: on ? C("회색-2") : "transparent", mD: "none", pick: NOOP, more: NOOP });
const OLROWS = [olRow("전체", C("회색-2"), C("회색-7"), false), olRow("학원", C("파랑-2"), C("파랑-7.2"), true), olRow("학사", C("보라-2"), C("보라-7"), true), olRow("할 일", C("주황-2"), C("주황-7"), false), olRow("수업", C("초록-2"), C("초록-6"), false)];

// ── 예시 일정(2026-12) ──
const EV = [
  { t: "서현중 중간고사", top: "학사", d0: 8, d1: 10, kind: "학교" },
  { t: "시험 대비 자료", top: "할 일", d0: 8, kind: "" },
  { t: "재무 마감", top: "할 일", d0: 12, kind: "" },
  { t: "학부모 상담", top: "학원", d0: 9, s: 14, e: 15, kind: "상담" },
  { t: "중2 수학 A반", top: "수업", d0: 7, s: 16, e: 17.5, kind: "수업" },
  { t: "중2 수학 A반", top: "수업", d0: 9, s: 16, e: 17.5, kind: "수업" },
  { t: "개별 수업", top: "수업", d0: 9, s: 16, e: 17, kind: "수업" },
  { t: "고1 수학", top: "수업", d0: 10, s: 14, e: 15.5, kind: "수업" },
  { t: "보강 수업", top: "수업", d0: 12, s: 10, e: 12, kind: "수업" },
  { t: "예시 설명회", top: "학원", d0: 15, kind: "행사" }, { t: "원서 접수 안내", top: "학사", d0: 15, kind: "" }, { t: "교재 주문", top: "할 일", d0: 15, kind: "" }, { t: "상담 일정 확인", top: "할 일", d0: 15, kind: "" }, { t: "예시 상담 B", top: "학원", d0: 15, s: 17, e: 18, kind: "상담" },
  { t: "중2 영어 클리닉", top: "수업", d0: 16, s: 15, e: 16, kind: "수업" },
];
const evOf = (d) => EV.filter((e) => d >= e.d0 && d <= (e.d1 || e.d0));
const timeOf = (e) => (e.s != null ? fmt(e.s) : "");

// ── 주간 열 · 블록 ──
const HOURH = 64, H0 = 9, H1 = 18;
const wcol = (d, o) => { o = o || {}; const td = d === TODAY, here = evOf(d), tm = here.filter((e) => e.s != null && !e.d1);
  return { dow: DOW[dow(d)], n: d, ink: inkOf(d, M, C("회색-8")), holiday: hol(d), aria: M + "월 " + d + "일 " + DOW[dow(d)] + "요일" + (td ? " 오늘" : ""), headBg: td ? ACCB : C("회색-1"), tint: td ? ACCB : C("회색-1"), dbg: td ? ACC : "transparent", dink: td ? C("회색-1") : inkOf(d, M, INK), o: d - TODAY, adOut: "none", pick: NOOP,
    clash: o.clash || [], off: o.off || [], allday: here.filter((e) => e.s == null && !e.d1).map((e) => chip(e, "")), nowTop: o.nowTop != null ? o.nowTop : 0, nowDisp: o.nowTop != null ? "block" : "none",
    blocks: tm.map((b) => { const ov = tm.filter((x) => x.s < b.e && b.s < x.e), idx = ov.indexOf(b), w = 100 / ov.length, h = (b.e - b.s) * HOURH - 2, c = TOPC[b.top], nar = ov.length >= 2;
      const ln = (t, fw, ink) => ({ t, fw, ink, cl: nar ? 1 : (fw === 700 ? 3 : 1), dsp: nar ? "block" : "-webkit-box", wsp: nar ? "nowrap" : "normal", ow: nar ? "normal" : "anywhere", ml: 0 });
      return { t: b.t, pad: nar ? "5px 2px 5px 6px" : "5px 4px 5px 13px", lines: [ln(b.t, 700, INK), ln(fmt(b.s) + "–" + fmt(b.e), 500, C("회색-8"))], time: fmt(b.s) + "–" + fmt(b.e), top: (b.s - H0) * HOURH, height: h, left: idx * w, width: w, bg: c.bg, ink: c.ink, act: "0", drag: "0", down: NOOP, pick: NOOP, rk: "b" + (++seq), pT: "", dotD: "none", bandD: "block", mild: c.mild, rzT: NOOP, rzB: NOOP, rzTD: "block", rzBD: "block" }; }) }; };
const weekV = (days, extra) => { const cols = days.map((d, i) => wcol(d, extra && extra[i])); return { calIsWeek: true, calNcols: cols.length, calHourH: HOURH, calH0: H0, calH1: H1, calTotalH: HOURH * (H1 - H0), calHours: Array.from({ length: H1 - H0 }, (_, i) => (H0 + i) + ":00"), calWcols: cols,
  calAdBars: [{ i: 2, j: 4, ln: 0, t: "서현중 중간고사", left: (2 / cols.length) * 100, width: (3 / cols.length) * 100, ml: 4, mw: 8, top: 6, padL: 13, rad: "4px 4px 4px 4px", bandD: "block", mild: TOPC.학사.mild, bg: TOPC.학사.bg, act: "0", drag: "0", down: NOOP, pick: NOOP, rk: "ad1", parts: [{ t: "서현중 중간고사", fw: 600, ink: INK, ml: 0 }], rzS: NOOP, rzSD: "block", rzE: NOOP, rzED: "block" }], calAdPadD: "block", calAdPadH: 19 }; };

// ── 월간 ──
const monthV = () => { const weeks = []; const start = new Date(Y, M - 1, 1 - dow(1)), cap = 3;
  for (let w = 0; w < 5; w++) { const days = Array.from({ length: 7 }, (_, k) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + k));
    const barOn = days.some((x) => x.getMonth() === M - 1 && x.getDate() === 8), Ls = barOn ? 1 : 0;
    const cells = days.map((x) => { const d = x.getDate(), m = x.getMonth() + 1, inM = m === M, td = inM && d === TODAY, sel = inM && d === 16, all = inM ? evOf(d) : [], one = all.filter((e) => !e.d1).map((e) => chip(e, timeOf(e))), room = Math.max(cap - Ls, 0), hid = barOn && inM && d >= 8 && d <= 10 ? 0 : 0, more = Math.max(0, one.length - room) + hid;
      return { o: Math.round((new Date(Y, m - 1, d) - new Date(Y, M - 1, TODAY)) / 864e5), n: d, aria: m + "월 " + d + "일" + (all.length ? " 일정 " + all.length + "개" : ""), holiday: hol(d, m), pick: NOOP, bg: td ? ACCB : inM ? C("회색-1") : C("회색-2"), outline: sel ? "2px solid " + ACC : "none", dbg: td ? ACC : "transparent", dw: td || hol(d, m) || x.getDay() % 6 === 0 ? 700 : 500, dink: td ? C("회색-1") : inM ? inkOf(d, m, INK) : C("회색-3"), ev: one.slice(0, room), more, moreDisp: more ? "block" : "none", moreOpen: NOOP }; });
    const bars = barOn ? [{ i: 2, j: 4, ln: 0, t: "서현중 중간고사", left: (2 / 7) * 100, width: (3 / 7) * 100, ml: 4, mw: 8, top: 33, padL: 13, rad: "4px 4px 4px 4px", bandD: "block", mild: TOPC.학사.mild, bg: TOPC.학사.bg, act: "0", drag: "0", down: NOOP, pick: NOOP, rk: "mb1", parts: [{ t: "서현중 중간고사", fw: 600, ink: INK, ml: 0 }], rzS: NOOP, rzSD: "block", rzE: NOOP, rzED: "block" }] : [];
    weeks.push({ cells, bars, padD: Ls ? "block" : "none", padH: Ls ? 20 : 0 }); }
  return { calIsMonth: true, calMcols: 7, calCellH: 112, calWeeks: weeks, calDows: Array.from({ length: 7 }, (_, i) => ({ di: i, label: DOW[i], ink: i === 0 ? RED : i === 6 ? BLUE : SUB })) }; };

// ── 목록 ──
const listV = (rows) => ({ calIsList: true, calListNone: false, calListDays: rows });
const lrow = (e, time, kindBg) => { const c = TOPC[e.top]; return { time, t: e.t, kind: e.kind, kOn: !!e.kind, bg: c.bg, ink: c.ink, act: "0", pick: NOOP, dotD: "none", bandD: "block", mild: c.mild }; };

// ── 연간 ──
const yearV = () => { const yc = 12, rowH = 56, barH = 12, bar0 = 27; const BARS = { 12: [{ t: "서현중 중간고사", s: 8, e: 10, top: "학사" }, { t: "겨울 특강", s: 21, e: 30, top: "학원" }], 7: [{ t: "여름 방학 특강", s: 20, e: 31, top: "학원" }], 2: [{ t: "봄 학기 준비", s: 8, e: 19, top: "할 일" }], 5: [{ t: "중간고사 대비", s: 11, e: 22, top: "학사" }] };
  return { calIsYear: true, calYrowH: rowH, calYrows: Array.from({ length: yc }, (_, i) => { const m = i + 1, dim = new Date(Y, m, 0).getDate(), cells = Array.from({ length: 31 }, (_, j) => { const n = j + 1;
      if (n > dim) return { o: "", n: "", dow: "", aria: "", bg: C("회색-2"), ink: C("회색-3"), dowInk: C("회색-3"), w: 500, dbg: "transparent", dot: "none", dotBg: "transparent", pick: NOOP };
      const wk = dow(n, m) % 6 === 0, h = !!hol(n, m), td = m === M && n === TODAY, one = m === M && evOf(n).some((e) => !e.d1);
      return { o: Math.round((new Date(Y, m - 1, n) - new Date(Y, M - 1, TODAY)) / 864e5), n: String(n), dow: DOW[dow(n, m)], aria: m + "월 " + n + "일" + (td ? " 오늘" : ""), bg: td ? ACCB : wk || h ? C("회색-2") : C("회색-1"), ink: td ? C("회색-1") : h ? RED : wk ? C("회색-4") : C("회색-8"), dowInk: h ? RED : wk ? C("회색-4") : SUB, w: td || h ? 700 : 500, dbg: td ? ACC : "transparent", dot: one ? "block" : "none", dotBg: SUB, pick: NOOP }; });
    const bars = (BARS[m] || []).map((b, k) => { const c = TOPC[b.top]; return { t: b.t, left: ((b.s - 1) / 31) * 100, width: ((b.e - b.s + 1) / 31) * 100, top: bar0 + k * (barH + 2), h: barH, fs: 10, bg: c.bg, ink: c.mild, act: "0", drag: "0", down: NOOP, pick: NOOP }; });
    return { label: m + "월", cells, bars }; }) }; };

// ── 근무표 ──
const rosterV = (empty) => { const days = [6, 7, 8, 9, 10, 11, 12], work = (t) => ({ t, sub: "근무", bg: C("초록-2"), ink: C("초록-6"), subD: "block" }), leave = { t: "연차", sub: "휴가", bg: C("주황-2"), ink: C("주황-7"), subD: "block" }, off = { t: "—", sub: "", bg: "transparent", ink: C("회색-4"), subD: "none" };
  return { calIsRoster: true, calRCols: days.map((d) => ({ t: DOW[dow(d)], sub: "12." + String(d).padStart(2, "0"), bg: d === TODAY ? ACCB : C("회색-1"), ink: inkOf(d, M, INK) })),
    calRRows: empty ? [] : [{ name: "예시 강사 A", role: "수학", cells: [off, work("14:00–21:00"), work("14:00–21:00"), work("14:00–21:00"), leave, work("10:00–15:00"), off] }, { name: "예시 강사 B", role: "영어", cells: [off, work("13:00–20:00"), off, work("13:00–20:00"), work("13:00–20:00"), work("13:00–20:00"), off] }, { name: "예시 직원 C", role: "행정", cells: [off, work("09:00–18:00"), work("09:00–18:00"), work("09:00–18:00"), work("09:00–18:00"), work("09:00–18:00"), off] }], calREmpty: empty ? "block" : "none" }; };

// ── 장면 ──
const W = 1200, SCENES = [];
const pageCard = (no, title, note, body, side) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:700">${title}</span></div><div style="font-size:13px;line-height:1.7;color:${C("회색-8")}">${note}</div>${body}${side || ""}</section>`;
// 막대가 연 바깥 틀(<div data-cal>)은 앱에서 맨 끝 연간 조각의 꼬리(</div></sc-if>)가 닫음 — 연간 장면은 그 꼬리가 이미 있어 안 붙임
const box = (id, parts, v, o) => { o = o || {}; const P = id + "_", closer = parts.includes(BAR) && !parts.includes(YEAR) ? "</div></sc-if>" : ""; REAL[id] = v; Object.keys(v).forEach((k) => { VALS[P + k] = v[k]; });
  return `<div style="width:${o.w || W}px;max-width:100%;box-sizing:border-box;${o.bare ? "" : "border:1px solid " + LINE + ";border-radius:12px;"}background:${C("회색-1")};overflow:hidden;transform:translateZ(0);${o.h ? "min-height:" + o.h + "px;" : ""}display:flex;flex-direction:column">${put(parts.join(""), P)}${closer}</div>`; };
const cards = [];
const card = (no, title, note, body, side) => cards.push(pageCard(no, title, note, body, side));
const merge = (...a) => Object.assign({}, ...a);

// 01 막대
card("01", "캘린더 막대 — 기간 넘김 · 이번 주 · 분류 거르기 · 모양 4칸", "캘린더 맨 위 한 줄(cal-bar). 왼쪽 = 기간 넘김 머리(period-nav, 제목을 누르면 달 고르기) · 가운데 = 분류 거르기 알약 · 오른쪽 = 모양 4칸(목록 · 주간 · 월간 · 연간). 근무표는 직원 화면에서만 5번째로 붙음. 옛 손그림의 '기간 이동 · 오늘 · 보기 전환 · 종류 범례' 줄.",
  box("s01", [BAR], barV({ title: "2026.12.06 – 12.12", cv: 1, unit: "주" })));
// 02 분류 거르기 열림
{ const v = barV({ title: "2026.12.06 – 12.12", cv: 1, olOpen: true, pb: 170 }); card("02", "분류 거르기 열림 — 색 알약 목록 · 여러 개 고르기", "분류(위) 알약을 누르면 열리는 목록. 줄 = 색 알약 + 고른 표시(✓), 알약을 마우스로 올리면 ⋯ 로 색 바꾸기. 세부 목록은 위 분류를 하나 고르면 같은 모양으로 붙음.", box("s02", [BAR], v, { h: 270 })); }
// 03 담당자 고르기
{ const v = merge(barV({ title: "2026.12.06 – 12.12", cv: 1, pb: 170 }), { calWhoOn: true, calWhoT: "흰 칸 = 예시 강사 A 상담 잡을 수 있는 시간 · 줄무늬 = 근무시간 밖 · 휴무 · 휴가 · 수업 · 일정", calWhoOpen: true, calWhoNone: false, calWhoBtnPp: [PPA], calWhoBtnT: "예시 강사 A", calWhoSearchOn: false, calWhoQ: "", calWhoL: [{ t: "전체", pp: [], on: false, bg: "transparent", pick: NOOP }, { t: "예시 강사 A", pp: [PPA], on: true, bg: ACCB, pick: NOOP }, { t: "예시 강사 B", pp: [PPB], on: false, bg: "transparent", pick: NOOP }] });
  card("03", "담당자 고르기 — 상담 캘린더(강사 · 강의실 겹침 보기)", "명세가 겹침 보기(cal.ov)를 켠 캘린더(상담 · 시간표)에서만 보임. 강사를 고르면 그 사람의 근무시간 밖 · 휴가 · 수업이 줄무늬로 막혀 상담 잡을 빈 시간만 흰 칸으로 남음(주간 · 하루 보기). 강사가 여덟 명보다 많으면 검색 칸이 붙음.", box("s03", [BAR], v, { h: 270 })); }
// 04 달 고르기
{ const v = barV({ title: "2026년 12월", cv: 2, unit: "달", pick: true, pickOpen: true, pb: 0 }); Object.assign(v, { calPickOn: true, calPickX: 24, calPickY: 52, calPickYear: 2026, calPickMonths: Array.from({ length: 12 }, (_, i) => ({ label: (i + 1) + "월", cur: i === 11 ? "true" : "false", bg: i === 11 ? ACC : "transparent", ink: i === 11 ? C("회색-1") : i === 8 ? ACC : C("회색-8"), wt: i === 11 || i === 8 ? 700 : 500, bd: i === 8 ? "inset 0 0 0 1px " + ACC : "none", pick: NOOP })) });
  card("04", "달 고르기 팝오버 — 제목을 누르면", "기간 넘김의 제목(달 · 연 · 주)을 누르면 아래에 뜸. ‹ 해 › 로 해를 넘기고 12칸에서 달을 고르면 그 달로 이동. 고른 달 = 파랑 채움, 이번 달 = 파랑 테두리.", box("s04", [BAR], v, { h: 260 })); }
// 05 빈 안내
{ const v = merge(barV({ title: "2026.12.06 – 12.12", cv: 1 }), { calEmOn: true, calEmT: "이 탭에 일정이 없습니다 · 빈 칸을 두 번 누르면 추가합니다", calEmGo: [{ t: "일정 추가", pick: NOOP }] });
  card("05", "빈 탭 안내 한 줄", "보이는 일정이 하나도 없을 때(근무표 제외) 막대 아래에 한 줄. 검색어 · 필터가 걸려 있으면 '조건에 맞는 … 없습니다 · 검색어 · 필터 n개'로 바뀌고 이동 단추는 빠짐.", box("s05", [BAR], v)); }
// 06 일정 출처 카드
{ const v = merge(barV({ title: "2026년 12월", cv: 2, unit: "달" }), { calSrcOn: true, calSrcT: "서현중 중간고사", calSrcX: 420, calSrcY: 90, calSrcChip: "학사", calSrcChipBg: C("보라-2"), calSrcChipInk: C("보라-7"), calSrcW: "2026.12.08 – 2026.12.10", calSrcWhoOn: true, calSrcWhoPp: [pp("A", C("파랑-2"), C("파랑-7.2"), 20)], calSrcWho: "예시 강사 A", calSrcStuOn: true, calSrcStu: "학생 · 예시 학생 A, 예시 학생 B", calSrcS: "학사 일정 · 여기서는 읽기만 합니다", calSrcGoOn: true, calSrcGoT: "원본에서 열기 (학사 일정)" });
  card("06", "다른 메뉴 일정 카드 — 출처 칩 · 제목 · 기간 · 담당 · 원본에서 열기", "일정 통합으로 겹쳐 온 다른 메뉴 줄(학사 · 수업 · 근무 등)을 누르면 뜨는 읽기용 카드. 옛 손그림의 '일정 카드 (O02 · O06)'에서 출처 칩 · 제목 · 기간 · 담당 · 원본 보기에 해당. 공개 / 비공개 표시는 앱에 아직 없음(아래 '앱에 아직 없음' 카드).", box("s06", [BAR, MONTH], merge(v, monthV()), { h: 520 })); }
// 07 더보기 카드
{ const v = merge(barV({ title: "2026년 12월", cv: 2, unit: "달" }), monthV(), { calMoreOn: true, calMoreT: "12월 15일 (화)", calMoreX: 330, calMoreY: 300, calMoreList: evOf(15).map((e) => chip(e, timeOf(e))) });
  card("07", "+N개 더보기 카드 — 그 날 일정 모두", "월간에서 칸에 다 못 담는 일정은 '+n개 더보기'로 접고, 누르면 그 날 일정을 모두 보이는 카드가 뜸(제목 = 날짜 · 요일, 줄 = 일정 칩). 끌어 옮기기 · 크기 조절은 칸에서만.", box("s07", [BAR, MONTH], v, { h: 640 })); }
// 08 목록
{ const mk = (d, items) => ({ date: M + "월 " + d + "일", sub: DOW[dow(d)] + "요일" + (d === TODAY ? " · 오늘" : ""), ink: inkOf(d, M, INK), bg: d === TODAY ? ACCB : C("회색-1"), items });
  const v = merge(barV({ title: "2026년 12월", cv: 0, unit: "달" }), listV([
    mk(7, [lrow(EV[4], "16:00–17:30")]), mk(8, [lrow(EV[0], "12.08–12.10"), lrow(EV[1], "시간 없음")]), mk(9, [lrow(EV[3], "14:00–15:00"), lrow(EV[5], "16:00–17:30")]),
    mk(25, [{ time: "공휴일", t: "크리스마스", kind: "", kOn: false, bg: C("빨강-2"), ink: RED, act: "0", pick: NOOP, dotD: "none", bandD: "none", mild: C("빨강-5") }])]));
  card("08", "목록 보기 — 일정 있는 날만 · 왼쪽 날짜 칸", "이 달에 일정 · 공휴일이 있는 날만 한 줄씩. 왼쪽 = 날짜(15px 굵게) + 요일(오늘이면 '· 오늘', 연한 파랑 바탕, 토 파랑 · 일 · 공휴일 빨강), 오른쪽 = 일정 줄(시각 · 띠 · 제목 · 종류 칩). 여러 날 일정은 시작하는 날 한 번만.", box("s08", [BAR, LIST], v)); }
// 09 주간
{ const days = [6, 7, 8, 9, 10, 11, 12], extra = []; extra[0] = { off: [{ top: 0, h: 4 * HOURH, tip: "근무시간 밖 · 예시 강사 A" }] }; extra[3] = { nowTop: 5.5 * HOURH, clash: [{ top: 7 * HOURH, h: HOURH, tip: "예시 강사 A 겹침 · 중2 수학 A반 · 개별 수업" }] };
  const v = merge(barV({ title: "2026.12.06 – 12.12", cv: 1, unit: "주" }), weekV(days, extra));
  card("09", "주간 보기 — 시간 없음 줄 · 시간 블록 · 겹침 · 지금 시각선", "요일 머리(오늘 = 연한 파랑 바탕 + 파랑 채운 날짜, 토 파랑 · 일 빨강) → '시간 없음' 줄(하루 종일 칩 + 여러 날 띠) → 시간 칸(블록 = 띠 + 옅은 바탕 + 제목 · 시각). 같은 시간에 둘 이상 겹치면 칸을 나눠 나란히(좁으면 한 줄 말줄임), 수요일 16시는 강사 겹침 빗금. 일요일 9–13시 회색 막대는 근무시간 밖(담당자를 고른 상담 · 시간표에서만). 옛 손그림의 주간 격자 장면.", box("s09", [BAR, WEEK], v)); }
// 10 하루 보기 · 열 나누기
{ const cols = ["예시 강사 A", "예시 강사 B", "미지정"].map((nm, i) => { const c = wcol(9); return Object.assign(c, { dow: nm, n: [3, 1, 0][i], dbg: C("회색-2"), dink: C("회색-7"), holiday: "", aria: nm + " 강사", headBg: C("회색-1"), tint: C("회색-1"), blocks: c.blocks.filter((b, k) => (i === 0 ? k < 2 : i === 1 ? k === 2 : false)).map((b) => Object.assign({}, b, { left: 0, width: 100 })), allday: i === 0 ? c.allday : [], nowTop: 0, nowDisp: "none" }); });
  const v = merge(barV({ title: "2026.12.09", cv: 1, unit: "날", todayT: "오늘" }), weekV([9]), { calNcols: 3, calWcols: cols, calAdBars: [], calAdPadD: "none", calAdPadH: 0 });
  card("10", "하루 보기 — 강사 · 강의실로 열 나누기", "주간의 '보이는 요일 1'이 하루 보기. 하루 보기에서 '열 나누기'를 강사 또는 강의실로 두면 요일 열 대신 사람(강의실) 열이 되고 머리의 숫자 = 그 열 일정 수(회색 칸). 시간표의 자원 열.", box("s10", [BAR, WEEK], v)); }
// 11 시간선 · 지금 시각선
{ const one = (now) => { const c = wcol(9); c.blocks = []; c.allday = []; c.clash = []; c.off = []; c.nowTop = now; c.nowDisp = now == null ? "none" : "block";
    return merge(weekV([9]), { calWcols: [c], calHours: ["16:00", "17:00", "18:00"], calH0: 16, calH1: 19, calTotalH: HOURH * 3, calAdBars: [], calAdPadD: "none", calAdPadH: 0 }); };
  const mini = (id, now) => box(id, [WEEK], one(now), { w: 360 });
  card("11", "시간선 · 지금 시각선 — 시간 칸 두 줄", "시간 칸에는 두 가지 선만: 시간선(옅은 실선 1px, 칸 배경으로 그림)과 지금 시각선(빨간 실선 + 왼쪽 네모 끝, 오늘 열에서 지금이 보이는 시간 안일 때만). 둘이 같은 자리면 빨간 선 하나만 보임. 왼쪽부터: 시간선만 · 17:30 지금 · 17:00 지금(시간선과 같은 자리).",
    `<div style="display:flex;gap:24px;flex-wrap:wrap">${mini("s11a", null)}${mini("s11b", 1.5 * HOURH)}${mini("s11c", 1 * HOURH)}</div>`); }
// 12 월간
{ const v = merge(barV({ title: "2026년 12월", cv: 2, unit: "달", pick: true }), monthV());
  card("12", "월간 보기 — 날짜 칸 모양 · 여러 날 띠 · 더보기", "칸 = 날짜 원(24px) + 공휴일 이름 + 일정 칩 3개까지, 넘치면 '+n개 더보기'. 칸 모양: 기본(흰 바탕) · 오늘(연한 파랑 바탕 + 파랑 채운 날짜) · 선택(파랑 2px 테두리, 16일) · 다른 달(회색 바탕 + 연한 날짜, 비활성) · 토 파랑 · 일 · 공휴일 빨강(25일 크리스마스, 이름도 표시) · 여러 날 일정은 칸을 가로질러 이어진 띠(8–10일). 옛 손그림의 '날짜 칸 변형'.", box("s12", [BAR, MONTH], v)); }
// 13 트레이
{ const v = merge(barV({ title: "2026.12.06 – 12.12", cv: 1, unit: "주" }), weekV([9]), { calTrayOn: true, calTrayT: "배정 전 3", calTrayNoneD: "none", calTrayL: [{ t: "예시 학생 A 보강", sub: "중2 수학 · 결석 12.05", subD: "block", tip: "예시 학생 A 보강 · 중2 수학 · 결석 12.05", down: NOOP }, { t: "예시 학생 B 보강", sub: "중2 영어", subD: "block", tip: "예시 학생 B 보강 · 중2 영어", down: NOOP }, { t: "예시 학생 C 보강", sub: "", subD: "none", tip: "예시 학생 C 보강", down: NOOP }] });
  card("13", "배정 대기 줄(트레이) — 끌어서 시간 칸에 놓기", "캘린더 명세가 트레이(cal.tray, 보강)를 켰을 때 주간 아래에 붙는 한 줄. 카드를 끌어 주간 시간 칸에 놓으면 강사 · 강의실 점유를 보고 저장. 줄이 없으면 '배정할 줄이 없습니다'.", box("s13", [BAR, WEEK, TRAY], v)); }
// 14 연간
{ const v = merge(barV({ title: "2026년", cv: 3, unit: "해" }), yearV());
  card("14", "연간 보기 — 12달 × 31일 · 기간 막대 · 점", "달 한 줄 × 날 31칸. 오늘 = 연한 파랑 칸 + 파랑 채운 날짜, 주말 · 공휴일 = 회색 바탕(공휴일 날짜만 빨강), 하루 일정이 있는 칸 = 모서리 점, 여러 날 일정 = 달 줄 위 막대(겹치면 아래 줄). 칸을 누르면 그 날 월간으로. 보이는 달 수(12 · 6 · 3)에 따라 줄 높이 56 · 112 · 200px.", box("s14", [BAR, YEAR], v)); }
// 15 근무표
{ card("15", "근무표 — 직원 × 요일(읽기 전용)", "직원 화면의 근무 시간 · 승인된 휴가를 한 주 표로(행 = 재직 직원, 열 = 그 주 7일). 칸: 근무 시각 띠(초록) · 휴가(주황) · 쉬는 날(—). 재직 직원이 없으면 아래 안내.", box("s15", [BAR, ROSTER], merge(barV({ title: "2026.12.06 – 12.12", cv: 4, unit: "주", views: [0, 1, 2, 3, 4] }), rosterV(false))) + `<div style="height:12px"></div>` + box("s15e", [BAR, ROSTER], merge(barV({ title: "2026.12.06 – 12.12", cv: 4, unit: "주", views: [0, 1, 2, 3, 4] }), rosterV(true)))); }
// 16 표시 규칙(띠 + 바탕)
{ const mk = (e, time) => ({ date: "", sub: "", ink: INK, bg: C("회색-1"), items: [e] });
  const ev4 = [lrow({ t: "예시 설명회", top: "학원", kind: "" }, "12.08–12.10"), lrow({ t: "중2 수학 A반", top: "수업", kind: "" }, "16:00–17:30"), lrow({ t: "16:00 예시 안내", top: "할 일", kind: "" }, "16:00"), lrow({ t: "예시 안내", top: "할 일", kind: "" }, "종료 17:30")];
  const labels = ["하루 종일 · 여러 날", "시작 · 끝", "시작 시각만", "종료만"];
  const days = labels.map((l, i) => ({ date: l, sub: ["띠 + 옅은 바탕", "띠 + 옅은 바탕", "띠 + 옅은 바탕, 글은 '16:00 제목'", "띠 + 옅은 바탕, 앞에 회색 '종료 H:MM'"][i], ink: INK, bg: C("회색-1"), items: [ev4[i]] }));
  const wk = (e, time) => { const c = wcol(9); c.blocks = []; c.allday = [chip({ t: "종료 예시 안내", top: "할 일", eo: true, e: 17.5 }, "")].concat([chip({ t: "예시 설명회", top: "학원" }, "")]); return c; };
  const v = merge(barV({ title: "2026년 12월", cv: 0, unit: "달" }), listV(days));
  card("16", "일정 표시 규칙 — 모두 띠 + 바탕 · 종료만 있으면 '종료'", "모든 일정 = 왼쪽 3px 곧은 띠(순한 색) + 옅은 바탕(점 없음). 시각은 글자로만(시작 · 끝 '16:00–17:30', 시작만 '16:00 제목'), 끝 시각만 있는 일정은 앞에 회색 '종료 H:MM'을 붙이고 바탕이 왼쪽으로 옅어짐(주간 시간 없음 줄 · 월간 칩에서 보임, 목록은 시각 칸에 '종료 17:30'). 아래는 목록 보기에서 네 경우를 한 줄씩.", box("s16", [BAR, LIST], v, { w: W }) + `<div style="height:12px"></div>` + box("s16w", [BAR, WEEK], merge(barV({ title: "2026.12.09", cv: 1, unit: "날", todayT: "오늘" }), weekV([9]), { calWcols: [wk()], calNcols: 1, calAdBars: [], calAdPadD: "none", calAdPadH: 0, calHours: ["9:00", "10:00"], calH1: 11, calTotalH: HOURH * 2 }), { w: W })); }
// 17 규칙 정리 (옛 손그림의 글 규칙 13줄 — 그림이 아니라 글이라 그대로 옮김)
const RULES = [["선택", "파란색 2px 테두리 하나. 번지는 빛 없음. 한 화면에서 한 번에 하나만 선택됩니다. 학생 카드 · 캘린더 블록 · 수업 이름표 모두 같습니다."], ["글자 색", "일정 · 수업 · 카드 · 이름표 글자는 색 없음(회색-9, 보조 회색-6). 색은 바탕 · 띠로만 표현합니다. 이 규칙은 블록 · 카드 · 이름표용입니다. 상태 배지와 알림 배너는 각자 자기 규칙(의미 색 글자)을 따릅니다."], ["띠 + 바탕 · 종료만 있으면 '종료'", "모든 일정 = 띠 + 바탕(점 없음). 시작만 · 시작+끝 · 하루 종일 · 여러 날 모두 같습니다. 끝 시각만 있으면 앞에 회색 '종료 H:MM' + 바탕이 왼쪽으로 옅어짐. 출결 학생 카드도 띠 + 바탕입니다."], ["띠", "3px, 순한 색. 블록 왼쪽 끝에 붙어 위아래 끝까지 곧게 뻗고, 블록의 둥근 모서리를 따라 잘립니다."], ["점", "쓰지 않습니다. 시각만 있는 일정도 띠 + 바탕이고, 시작 시각만이면 '16:00 제목'으로 적습니다."], ["모서리", "네 곳 모두 같은 둥글기. 칩 4px · 블록 6px · 카드 8px · 채팅 말풍선 8px."], ["글자 시작 위치", "왼쪽에서 13px로 통일(띠 3px). 출결 카드는 4글자 이름 때문에 11px, 연간 기간 막대는 칸이 좁아 9px로 각자 정한 값을 씁니다."], ["출결 상태 표시", "이름 옆 16px 표지. 미체크 = 회색 점선, 출석 = 초록 ✓, 지각 = 노랑 !, 결석 = 빨강 ×. 누르면 미체크 → 출석 → 지각 → 결석 → 미체크 순으로 바뀝니다."], ["카드 크기", "출결 카드 폭 100px(4글자 이름까지), 높이는 수업 시간 길이(최소 32px, 여러 반 세션 44px)."], ["깨지는 글자", "폭이 모자라면 오른쪽 글자부터 차례로 숨김: 긴 문구 → 짧은 문구 → 시간. 이름만 마지막에 말줄임(…)."], ["수업 이름표(머리 줄)", "캘린더 요일 머리와 같은 모양(높이 36px, 가운데 정렬, 반 색 옅은 바탕, 여러 반 세션은 캘린더 머리와 같은 옅은 회색). 최소 폭 136px."], ["스크롤(출결 시간선)", "마지막 수업이 끝나는 자리에서 멈춤. 보조창이 열리면 선택한 카드가 가려지지 않게 화면을 밀어 줍니다."], ["본문 보기는 열린 사각형", "화면 본문을 차지하는 보기(표, 캘린더 월 · 주 · 연, 목록, 출결 타임라인, 시간표)는 바깥 둥근 상자 없이 옅은 선만 긋습니다(캘린더 월 · 주 · 연 = 위 · 아래 선, 화면 끝까지 차는 표 · 타임라인 = 위 선만, 목록 = 아래 선만). 작은 조각(카드, 팝오버, 보조창 안 카드, 홈 위젯, 대화창)은 둥글기 8~12px를 유지합니다."]];
card("17", "표시 규칙 정리 — 캘린더 · 출결 · 목록이 함께 따르는 규칙", "옛 손그림 장의 글 규칙 13줄(그림이 아니라 글이라 그대로 옮김). 새 화면을 만들 때 이 순서대로 확인.",
  `<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 40px">${RULES.map((r, i) => `<div style="display:flex;gap:12px;padding:12px 0;border-top:1px solid ${LINE}"><span style="width:22px;height:22px;flex:none;border-radius:6px;background:${C("회색-2")};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">${i + 1}</span><div><div style="font-size:14px;font-weight:700">${esc(r[0])}</div><div style="font-size:13px;line-height:1.7;color:${SUB}">${esc(r[1])}</div></div></div>`).join("")}</div>`);

// 18 앱에 아직 없음 · 이 장 밖
const NOAPP = [
  ["앱에 아직 없음", "일정 카드의 공개 / 비공개 표시", "옛 손그림 '일정 카드 (O02·O06)' — 가운데 열 위쪽 카드 둘(학사 '공개' · 할 일 '비공개' 잠금 표지). 앱의 다른 메뉴 일정 카드(06)에는 공개 · 비공개 표지가 없음."],
  ["이 장 밖", "보기 설정 줄 — 보이는 요일 1 · 5 · 7 · 시간 단위", "옛 손그림 위쪽 둘째 줄(회색 상자). 앱에서는 '보기 방식' 팝오버가 그림 → 부품 장 C-P43(view-pop)."],
  ["이 장 밖", "수업 블록 L01 · L02 · L04 — 반복 · 개별 · 묶음", "옛 손그림 날짜 칸 변형 오른쪽 '수업 블록' 카드(셋). 앱의 수업 블록 → 부품 장 C-P24(수업 블록)."],
  ["이 장 밖", "수업 이름표(머리 줄) — 출결 시간선 머리", "옛 손그림 아래쪽 오른쪽 '수업 이름표(머리 줄)' 카드(다섯 폭 모양). 앱에서는 출결 체크 보기(엔진 코드에 박힌 마크업, tpl 없음)가 그림 — 이 장에서는 새 tpl을 만들지 않음."],
];
card("18", "앱에 아직 없음 · 이 장 밖인 옛 그림", "옛 손그림 장에는 있었지만 이 장의 tpl(cal-*)로는 그릴 수 없는 칸. '앱에 아직 없음' = 기획만 있고 앱에 그림이 없음(추측으로 새로 그리지 않음). '이 장 밖' = 앱에는 있지만 다른 장 · 엔진 코드가 그림.",
  `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${NOAPP.map((c) => `<div style="border:1px dashed ${C("회색-3")};border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:6px"><span style="align-self:flex-start;height:20px;padding:0 8px;border-radius:6px;font-size:12px;font-weight:700;line-height:20px;background:${c[0] === "앱에 아직 없음" ? C("주황-2") : C("회색-2")};color:${c[0] === "앱에 아직 없음" ? C("주황-7") : C("회색-7")}">${c[0]}</span><b style="font-size:14px">${esc(c[1])}</b><span style="font-size:12px;line-height:1.7;color:${SUB}">${esc(c[2])}</span></div>`).join("")}</div>`);

// ── 19 쓰는 곳 (생성기가 sheet-parts.json + rebuild --where 를 읽어 적음) ──
const root = path.join(__dirname, "..", "..");
const SP = JSON.parse(fs.readFileSync(path.join(__dirname, "sheet-parts.json"), "utf8")), SHEET = "C-P05", SPF = SP[SHEET] || [];
const whereOut = cp.spawnSync(process.execPath, [path.join(root, "tools", "rebuild.cjs"), "--where"], { cwd: root, encoding: "utf8" }).stdout || "";
const IDS = (whereOut.match(/매니페스트 \d+개:\n([\s\S]*?)(\n\S|$)/) || [, ""])[1].split(/\s+/).filter(Boolean);
// 화면 id → 이 부품 파일을 쓰는지 = rebuild --where <id> 출력에 부품 이름(cal-lib · tpl 이름)이 나오는지
const USES = {}; const NEEDLE = SPF.filter((x) => !/^[=*]/.test(x));   // 출처 표(rebuild --where <id>)에 "블록 parts/cal-lib.js"처럼 나오는 파일
const lines = (r) => (r.stdout || "") + (r.stderr || "");
for (const id of IDS) { const o = lines(cp.spawnSync(process.execPath, [path.join(root, "tools", "rebuild.cjs"), "--where", id], { cwd: root, encoding: "utf8", timeout: 120000 })); const hit = NEEDLE.filter((n) => o.includes(n)); if (hit.length) USES[id] = hit; }
const useIds = Object.keys(USES);
card("19", "쓰는 곳 — 이 장 부품을 가져다 쓰는 화면", `부품 원본 목록(sheet-parts.json "C-P05") = <code>${esc(JSON.stringify(SPF))}</code> · 화면 목록 = <code>node tools/rebuild.cjs --where</code>(화면 id 목록)을 받아 화면마다 <code>--where &lt;id&gt;</code>의 출처 표에 위 원본 파일이 나오는 화면만 적음(생성기가 돌 때마다 다시 확인). 템플릿 여섯 개는 엔진 Screens 조각(02-markup)에 ▼부품 표지로 복사되어 캘린더 보기를 켠 모든 표 화면이 씀.`,
  `<div style="display:flex;flex-wrap:wrap;gap:8px">${useIds.length ? useIds.map((id) => `<span style="height:26px;padding:0 10px;border-radius:6px;background:${C("회색-2")};font-size:12px;font-weight:700;line-height:26px;white-space:nowrap">${esc(id)}</span>`).join("") : `<span style="font-size:13px;color:${SUB}">rebuild --where에서 찾은 화면 없음</span>`}</div><div style="font-size:12px;color:${SUB}">화면 ${IDS.length}개 중 ${useIds.length}개의 조립 출처 표에 이 원본이 나옴.</div>`);

// ── 20 입력 값 규격 (tpl에서 정규식으로 자동 · 뜻 = 아래 사전, 예 = 위 예시 값) ──
const MEAN = {
  calOn: "캘린더 보기 켜짐(막대 + 보기 바깥 틀을 그림)", calRo: "'1' = 읽기 전용 캘린더(고칠 수 없음)", cardsPb: "맨 아래 여백(px, 팝오버가 열리면 늘어남)", "calPn.on": "기간 넘김 머리 보임", "calPn.prev": "이전 단추 동작", "calPn.next": "다음 단추 동작", "calPn.today": "오늘 · 이번 주 단추 동작", "calPn.prevT": "이전 단추 설명 글 · 안내('이전 주' 등)", "calPn.nextT": "다음 단추 설명 글", "calPn.bh": "단추 높이(px, 기본 36)", "calPn.ic": "화살표 아이콘 크기(px)", "calPn.fs": "기간 글자 크기(px)", "calPn.tw": "기간 글 최소 폭", "calPn.tf": "기간 글 늘어남(flex)", "calPn.t": "기간 글('2026.12.06 – 12.12')", "calPn.pickOn": "제목을 누르면 달 고르기(단추)", "calPn.pickOff": "제목이 그냥 글", "calPn.pick": "제목 누르기 동작", "calPn.pickOpen": "달 고르기가 열려 있음", "calPn.pickT": "제목 단추 설명 글", "calPn.pickBg": "열려 있을 때 제목 바탕색", "calPn.todayOn": "오늘 단추 보임", "calPn.todayT": "오늘 단추 글('이번 주' · '오늘')",
  calPickOn: "달 고르기 팝오버 열림", calPickX: "팝오버 왼쪽 위치(px)", calPickY: "팝오버 위쪽 위치(px)", calPickPrev: "이전 해", calPickNext: "다음 해", calPickYear: "고르는 해(숫자)", calPickMonths: "12달 칸 목록",
  calWhoOn: "담당자 고르기 보임(겹침 보기 캘린더)", calWhoT: "단추 설명(흰 칸 · 줄무늬 뜻)", calWhoOpen: "목록 열림", calWhoTog: "열고 닫기", calWhoNone: "고른 사람 없음(회색 사람 아이콘)", calWhoBtnPp: "단추 안 아바타 조각", calWhoBtnT: "단추 글(고른 이름 · 담당자)", calWhoShut: "목록 밖을 눌러 닫기", calWhoSearchOn: "검색 칸 보임(8명 초과)", calWhoQ: "검색어", calWhoQCh: "검색어 입력 동작", calWhoL: "고를 수 있는 사람 · 강의실 줄 목록",
  calOls: "분류 거르기 드롭다운 목록(위 분류 · 세부, optListMake가 만든 꼴)", chipM: "색 알약 CSS 글(optChipCss('M'))", calViews: "모양 단추 목록(목록 · 주간 · 월간 · 연간 · 근무표)",
  calEmOn: "빈 탭 안내 줄 보임", calEmT: "안내 글", calEmGo: "안내 줄 옆 이동 단추 목록",
  calSrcOn: "다른 메뉴 일정 카드 열림", calSrcT: "제목(또 aria 이름)", calSrcX: "카드 왼쪽 위치(px)", calSrcY: "카드 위쪽 위치(px)", calSrcChipBg: "출처 칩 바탕", calSrcChipInk: "출처 칩 글자", calSrcChip: "출처 칩 글('학사')", calSrcClose: "닫기", calSrcW: "기간 · 시각 글", calSrcWhoOn: "담당자 줄 보임", calSrcWhoPp: "담당자 아바타 조각", calSrcWho: "담당자 이름", calSrcStuOn: "학생 줄 보임", calSrcStu: "학생 글('학생 · 이름, 이름')", calSrcS: "읽기 전용 안내 글", calSrcGoOn: "원본에서 열기 단추 보임", calSrcGo: "원본에서 열기 동작", calSrcGoT: "원본 단추 글",
  calMoreOn: "+n개 더보기 카드 열림", calMoreT: "카드 제목(날짜 · 요일)", calMoreX: "카드 왼쪽 위치(px)", calMoreY: "카드 위쪽 위치(px)", calMoreClose: "닫기", calMoreList: "그 날 일정 칩 목록",
  calIsList: "목록 보기 켜짐", calListNone: "이 달 일정 없음 안내 보임", calListDays: "일정 있는 날 목록", calIsMonth: "월간 보기 켜짐", calMcols: "월간 열 수(7 · 평일만 5)", calDows: "요일 머리 목록", calWeeks: "월간 주 목록", calCellH: "월간 날짜 칸 최소 높이(px)",
  calTrayOn: "배정 대기 줄(트레이) 보임", calTrayT: "트레이 제목('배정 전 3')", calTrayNoneD: "'줄 없음' 글 display", calTrayL: "배정 대기 카드 목록",
  calIsRoster: "근무표 보기 켜짐", calRCols: "근무표 요일 머리 목록", calRRows: "근무표 직원 줄 목록", calREmpty: "재직 직원 없음 안내 display('none' | 'block')",
  calIsWeek: "주간 보기 켜짐", calNcols: "주간 열 수(1 · 5 · 7 또는 자원 열 수)", calWcols: "주간 열 목록", calAdPadD: "시간 없음 줄 위 여백 display", calAdPadH: "그 여백 높이(px, 띠 줄 수만큼)", calAdBars: "시간 없음 줄 여러 날 띠 목록", calHours: "시간 칸 글 목록('9:00')", calHourH: "한 시간 높이(px: 44 · 64 · 96 …)", calH0: "첫 시(시간 칸 시작)", calH1: "끝 시", calTotalH: "시간 칸 전체 높이(px)",
  calIsYear: "연간 보기 켜짐", calYrows: "연간 달 줄 목록(12 · 6 · 3)", calYrowH: "달 줄 높이(px)",
  fdOn: "피드 보기 켜짐", fdPinOn: "고정 글 상자 보임", fdNoun: "글 이름('글' · '공지' …)", fdPinCards: "고정 글 카드 목록", fdWOff: "접힌 새 글 칸 보임", fdOpen: "새 글 칸 펼치기", fdOpenKey: "새 글 칸 키보드", fdIcTip: "아이콘 단추 설명", fdIcPick: "아이콘 고르기 동작", fdIcBg: "페이지 아이콘 바탕", fdIcInk: "페이지 아이콘 글자", fdIcCur: "아이콘 커서", fdIcD: "아이콘 모양(Feather path)", fdPh: "접힌 칸 안내 글", accent: "강조색(학원 스킨)", fdWOn: "펼친 새 글 칸 보임", fdEngage: "펼친 칸 안을 누름", fdTi: "제목 입력값", fdTiIn: "제목 입력 동작", fdTiKey: "제목 키 동작", fdMe: "쓰는 사람 이름", fdMeIni: "쓰는 사람 글자 한 자", fdSts: "탭(상태) 고르기 알약 목록", fdAtNow: "쓰는 시각 글", fdDocV: "본문 편집기 값(블록 JSON 글)", fdPhOpen: "본문 안내 글", fdDocIn: "본문 편집기 변경 동작", fdBodyIn: "본문 입력 동작", fdKey: "본문 키 동작", fdHintOn: "단축키 안내 보임", fdClose: "취소", fdNoPost: "게시 단추 꺼짐(제목 없음)", fdPostTip: "게시 단추 설명", fdPost: "게시", fdCards: "글 카드 목록", fdNone: "빈 피드 안내 보임", fdNoneT: "빈 피드 안내 글",
  chartNoteOn: "차트 안내 상자 보임", chartNote: "안내 글", secOn: "차트 위 글 섹션 보임", secList: "섹션 목록", chOn: "차트 보기 켜짐", chBg: "차트 바깥 누름(설정 팝오버 닫기)", chOuter: "차트 바깥 틀 CSS 글",
};
const IMEAN = { id: "열쇠", label: "글", t: "글(제목)", on: "고른 상태", bg: "바탕색", ink: "글자색", wt: "글자 굵기", bd: "테두리(box-shadow 글)", pick: "누르기 동작", d: "display 값('none' | 'inline-flex')", open: "열림", tog: "열고 닫기", close: "닫기", trigT: "단추 글", rows: "줄 목록", ck: "고른 표시(✓)", rowBg: "줄 바탕", mD: "⋯ 단추 display", more: "⋯ 누르기", pp: "아바타 조각 목록", sz: "크기(px)", bgi: "배경 그림 CSS", fs: "글자 크기(px)", ini: "글자 한 자", cur: "이번 달 · 고른 달 표시('true' | 'false')", cl: "줄 수", date: "날짜 글", sub: "보조 글(요일 등)", items: "일정 줄 목록", time: "시각 글", kind: "종류 글", kOn: "종류 칩 보임", act: "고른 줄 표지('1' | '0')", dotD: "점 display(쓰지 않음, 'none')", bandD: "띠 display('block' | 'none')", mild: "띠 색(순한 색)", di: "요일 번호", label: "글", o: "오늘로부터 날 수(0 = 오늘)", n: "날짜 숫자", aria: "읽어 주는 글", holiday: "공휴일 이름", dbg: "날짜 원 바탕", dw: "날짜 굵기", dink: "날짜 글자색", ev: "그 칸 일정 칩 목록", moreDisp: "'+n개 더보기' display", moreOpen: "더보기 누르기", cells: "칸 목록", bars: "기간 띠 목록", padD: "띠 자리 여백 display", padH: "띠 자리 높이(px)", outline: "선택 테두리", title: "툴팁", left: "왼쪽 %(칸 기준)", width: "폭 %", ml: "왼쪽 여백(px)", mw: "폭 줄임(px)", top: "위 px", padL: "왼쪽 안여백(px)", rad: "모서리 글", parts: "제목 · 시각 글 조각 목록", fw: "굵기", text: "글", down: "누름 시작(끌기)", drag: "끄는 중 표지", rk: "줄 열쇠", pT: "마우스 올림 글", pD: "그 글 display", rzS: "시작 늘리기", rzSD: "시작 늘리기 display", rzE: "끝 늘리기", rzED: "끝 늘리기 display", eoOn: "종료만 있음", eoX: "'종료 H:MM' 글", name: "이름", role: "맡은 일", subD: "보조 글 display", dow: "요일 글(열 나누기면 사람 · 강의실 이름)", headBg: "요일 머리 바탕", tint: "열 바탕", adOut: "시간 없음 칸 윤곽", clash: "겹침 빗금 목록", off: "비활성 구간 목록", allday: "시간 없음 칩 목록", nowTop: "지금 시각선 위치(px)", nowDisp: "지금 시각선 display", blocks: "시간 블록 목록", pad: "블록 안여백", lines: "블록 글 줄 목록", height: "높이(px)", dsp: "줄 display", wsp: "줄 white-space", ow: "줄 overflow-wrap", rzT: "위 늘리기", rzB: "아래 늘리기", rzTD: "위 늘리기 display", rzBD: "아래 늘리기 display", tip: "마우스 올림 글", w: "굵기", dot: "점 display", dotBg: "점 색", dowInk: "요일 글자색", h: "높이(px)", ln: "줄 번호(겹침 줄)", i: "시작 칸", j: "끝 칸" };
const meanOf = (n) => MEAN[n] != null ? MEAN[n] : null;
const typeOf = (v) => v === undefined ? "—" : typeof v === "function" ? "함수" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : Array.isArray(v) ? "목록" : v === null ? "null" : typeof v === "object" ? "묶음" : "글";
const exOf = (v) => v === undefined ? "" : typeof v === "function" ? "(콜백)" : Array.isArray(v) ? "목록 " + v.length + "개" : typeof v === "object" ? "묶음 " + Object.keys(v).slice(0, 3).join(" · ") + "…" : String(v).length > 34 ? String(v).slice(0, 32) + "…" : String(v);
// 예시 값 찾기: 모든 장면 값(REAL)에서 이름이 같은 첫 값
const exTop = (n) => { for (const id of Object.keys(REAL)) { const p = n.split("."); let v = REAL[id][p[0]]; for (let i = 1; v != null && i < p.length; i++) v = v[p[i]]; if (v !== undefined && !(Array.isArray(v) && !v.length) && v !== "") return v; } for (const id of Object.keys(REAL)) { const p = n.split("."); let v = REAL[id][p[0]]; for (let i = 1; v != null && i < p.length; i++) v = v[p[i]]; if (v !== undefined) return v; } return undefined; };
// 템플릿에서 값 이름 뽑기: 최상위 이름 + 목록 안쪽 칸(sc-for list=… as=…)
const spec = (names) => { const top = new Map(), inner = new Map();
  for (const n of names) { const s = TPLS[n]; const vars = {}; for (const m of s.matchAll(/<sc-for list="\{\{([^}]+)\}\}" as="(\w+)"/g)) vars[m[2]] = m[1];
    for (const m of s.matchAll(/\{\{\s*!?\s*([^}\s]+)\s*\}\}/g)) { const t = m[1]; if (t === "true" || t === "false") continue; const f = t.split(".")[0];
      if (vars[f] !== undefined) { if (t.includes(".")) { const L = vars[f]; if (!inner.has(L)) inner.set(L, new Set()); inner.get(L).add(t.split(".").slice(1).join(".")); } } else top.set(t, n); } }
  return { top, inner }; };
const SP2 = spec(["cal-bar", "cal-list", "cal-month", "cal-week", "cal-year", "cal-roster"]);
const rowH = (a, b, c, d, hd) => `<div style="display:grid;grid-template-columns:170px 70px 230px 1fr;border-top:1px solid ${LINE};font-size:12px;${hd ? "background:" + C("회색-2") + ";font-weight:700;" : ""}"><span style="padding:5px 10px;font-family:ui-monospace,Consolas,monospace;word-break:break-all">${esc(a)}</span><span style="padding:5px 10px">${esc(b)}</span><span style="padding:5px 10px;color:${SUB};word-break:break-all">${esc(c)}</span><span style="padding:5px 10px;color:${C("회색-8")}">${esc(d)}</span></div>`;
const missing = [];
const topRows = [...SP2.top.keys()].map((n) => { const v = exTop(n.includes(".") ? n : n); const mean = meanOf(n); if (mean == null) missing.push(n); return rowH(n, typeOf(v), exOf(v), (mean || "?") + "  [" + SP2.top.get(n) + "]"); });
const innerRows = []; for (const [L, set] of SP2.inner) { const lst = exTop(L); const first = Array.isArray(lst) ? lst.find((x) => x && typeof x === "object") : null; const sorted = [...set].sort();
  for (const k of sorted) { const kk = k.split(".")[0]; let v = first ? first[kk] : undefined; if (first && k.includes(".")) { v = first; for (const p of k.split(".")) v = v == null ? v : v[p]; } const mean = IMEAN[kk] != null ? IMEAN[kk] : null; if (mean == null) missing.push(L + "[]." + k); innerRows.push(rowH(L + "[]." + k, typeOf(v), exOf(v), mean || "?")); } }
if (process.env.P05_MISSING) console.log("뜻 빠짐", missing.join(" "));
const specBody = `<div style="border:1px solid ${LINE};border-radius:10px;overflow:hidden">${rowH("이름", "형", "예", "뜻 [읽는 부품]", true)}${topRows.join("")}</div><div style="font-size:13px;font-weight:700;margin-top:6px">목록 안쪽 칸 — 이름 = 목록이름[].칸이름 (예는 첫 줄)</div><div style="border:1px solid ${LINE};border-radius:10px;overflow:hidden">${rowH("이름", "형", "예", "뜻", true)}${innerRows.join("")}</div>`;
card("20", "입력 값 규격 — 템플릿이 읽는 {{값}} 이름 전부", `tpl 여섯 개에서 <code>｛｛이름｝｝</code>을 정규식으로 뽑아 자동으로 만든 표(템플릿이 바뀌면 생성기를 다시 돌려 따라옴). 값은 엔진 calView(cal-lib.js)가 만들어 줌 — 아래 '예'는 이 장 장면의 예시 값. 형 '함수'는 누르기 · 입력 동작(콜백, 장에서는 비어 있음). [ ] 안 = 그 이름을 읽는 tpl. 고르는 쪽 설정은 명세 cal 선언(공통틀표-규칙)이 정함.`, specBody);

// 21 기간 새 키 — 일 · 학기 · 단위 칩 · 끝남 접힘 · 밀린 것 (대표 261214, 명세 period.unit '일' · '학기' · units · done:'fold' · overdue:true)
{ const MENU = path.join(__dirname, "..", "menus", "parts"), val = (t) => t.replace(/⟦값:([^⟧]+)⟧/g, (m, k) => C(k)),
    grab = (file, re) => { const m = val(fs.readFileSync(file, "utf8")).match(re); if (!m) throw new Error("기간 새 키 마크업을 못 찾음: " + file); return m[0]; },
    CHIPS = grab(path.join(MENU, "title-row.html"), /<sc-if value="\{\{pmUnOn\}\}"[^\n]*<\/sc-if>/), BAND = grab(path.join(T, "table-cf.html"), /<sc-if value="\{\{pmBandOn\}\}"[^\n]*<\/sc-if>/), FOLD = grab(path.join(T, "table-grid.html"), /<sc-if value="\{\{pmFoldOn\}\}"[\s\S]*?<\/button><\/sc-if>/), PN = rd("period-nav");
  const pn = (o) => ({ pn: LB.pnMake(Object.assign({ prev: NOOP, next: NOOP, today: NOOP }, o)) }), chips = (A, on) => ({ pmUnOn: true, pmUns: A.map((t, i) => ({ k: "u" + i, t, on: i === on ? "true" : "false", bg: i === on ? C("파랑-2") : C("회색-1"), line: i === on ? ACC : C("회색-3"), ink: i === on ? ACC : C("회색-8"), pick: NOOP })) });
  const st = (t, h) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:600;color:${SUB}">${esc(t)}</span>${h}</div>`, pageStack = (A) => `<div style="display:flex;flex-direction:column;gap:18px">${A.join("")}</div>`;
  const none = { pmFoldOn: false, pmFoldTopOn: false, pmOdOn: false, pmBandOn: false, pmFoldExp: "false", pmFoldT: "", pmOdT: "", pmFoldTog: NOOP };
  const row = (n, t, st) => `<div style="display:grid;grid-template-columns:140px 1fr 90px;align-items:center;height:40px;padding:0 16px;border-top:1px solid ${LINE};font-size:14px;background:${C("회색-1")};color:${INK}"><span>${n}</span><span style="color:${SUB}">${t}</span><span style="color:${st === "밀림" ? C("주황-7") : SUB}">${st}</span></div>`;
  card("21", "기간 새 키 — 일 · 학기 · 단위 칩 · 끝남 접힘 · 밀린 것", "명세 period 에 키만 더해 켬(새 블록 없음). unit:'일'(‹ 12월 14일(일) › [오늘]) · unit:'학기'(시즌 목록 seasons 를 앞뒤로 넘김 · [지금 시즌]) · units:['일','주','달'](머리 아래 단위 칩 줄 · 고른 단위는 그 사람 · 그 메뉴 브라우저에 기억) · done:'fold' + doneIf(줄)(기간 안 끝난 줄은 목록 맨 아래 '끝남 n' 한 줄로 접힘 · 누르면 펼침 · 기간 밖 끝난 줄은 안 보임) · overdue:true(기간과 상관없이 안 끝난 지난 줄은 맨 위 '밀린 것 n'). 키가 없는 화면은 모양 그대로.",
    pageStack([
      st("일 — ‹ 12월 13일(토) › [오늘]", box("s21a", [PN], pn({ t: "12월 13일(토)", unit: "일" }), { bare: true, w: 520 })),
      st("학기 — ‹ 이번 학기 › [지금 시즌] (시즌 목록 = 예시 데이터의 시즌)", box("s21b", [PN], pn({ t: "이번 학기", unit: "학기" }), { bare: true, w: 520 })),
      st("보조창 안 — size:'mini' (28px 화살표 · 14px 제목)", box("s21c", [PN], pn({ t: "12월 13일(토)", unit: "일", size: "mini" }), { bare: true, w: 360 })),
      st("단위 칩 줄 — units:['일','주','달'] (머리 아래 · 옵션 칩 모서리-칩 4)", box("s21d", [CHIPS], chips(["오늘", "주", "달"], 0), { bare: true, w: 520 })),
      st("밀린 것 — overdue:true (목록 맨 위에 늘 보임 · 기간 밖 안 끝난 줄)", box("s21e", [BAND, row("예시 비용 A", "11월 28일", "밀림"), row("예시 비용 B", "12월 2일", "밀림"), row("예시 비용 C", "12월 14일", "오늘")], Object.assign({}, none, { pmBandOn: true, pmOdOn: true, pmOdT: "밀린 것 2" }), { w: 760 })),
      st("끝남 접힘(닫힘) — done:'fold' (맨 아래 한 줄)", box("s21f", [row("예시 비용 C", "12월 14일", "진행"), FOLD], Object.assign({}, none, { pmFoldOn: true, pmFoldT: "끝남 2 · 눌러서 펼침" }), { w: 760 })),
      st("끝남 접힘(열림) — 끝난 줄이 맨 아래에 나옴", box("s21g", [row("예시 비용 C", "12월 14일", "진행"), row("예시 비용 D", "12월 14일", "완료"), row("예시 비용 E", "12월 14일", "완료"), FOLD], Object.assign({}, none, { pmFoldOn: true, pmFoldT: "끝남 2 · 접기", pmFoldExp: "true" }), { w: 760 }))
    ])); }
const cardsHtml = cards.join("\n");
const H = parseInt(process.argv[3]) || 21900;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>캘린더 부품 (실제 부품)</title>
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
code{font-family:ui-monospace,Consolas,monospace;font-size:12px;background:${C("회색-2")};padding:1px 5px;border-radius:4px}
.cal-ev[data-act="1"]{position:relative}
[data-zone="list"] .cal-ev{position:relative}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-2")};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P05 · 캘린더 부품 (실제 부품 템플릿)</span><span style="font-size:14px;color:${SUB};line-height:1.7">앱이 캘린더를 그리는 부품 원본 tools/parts/tpl/cal-bar · cal-list · cal-month · cal-week · cal-year · cal-roster 를 생성기(gen-p05.cjs)가 읽어 예시 값으로 그린 장입니다 — 값은 엔진 calView(cal-lib.js)가 만드는 꼴 그대로(2026년 12월 고정 예시). 손으로 그린 옛 판은 부품 보기 '이전' 탭. 템플릿이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.</span></div>
${cardsHtml}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"${ACC}","options":["${ACC}"]},"$preview":{"width":1440,"height":${H}}}'>
const VALS = ${JSON.stringify(VALS).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(process.argv[2], dc);
console.log("ok");
