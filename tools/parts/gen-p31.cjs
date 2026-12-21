// node gen-p31.cjs <project 폴더> [높이31 높이32 높이33 높이34] — 등록 부품 4장
// C-P31 등록 보조창 · C-P32 학생/클래스 고르기 팝오버 · C-P33 종료하기 확인 · C-P34 다른 반으로 옮기기
// 기준: 앱 클래스 > 수강학생(옛 docs/app/enr.html · gen-enroll-vals.js, 261212 은퇴 — 칸 학생·클래스·수강 시작일·수강 종료일, 상태 계산 4가지, 줄 메뉴 "종료하기 · 오늘까지 · 내일부터 종료")
//       과제 261207-v3디자인캔버스 log 머리 "부품 세션 몫" ⓐ~ⓓ (261208). 칸 수정 C-P27 · 날짜 C-P19 · 토스트 C-P13 · 단축키 C-P0B.
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const path = require("path");
const N = require("../menus/parts/enr-terms.cjs");   // 수강 상태 이름 원본 = menus/parts/val-lib.js ENR()
const J = require("../menus/parts/stu-judge.cjs")("2026.12.08");   // 상태 판정 원본 = val-lib [학생상태](enrState · stuState · STUC) — 견본의 상태 꼬리표는 모두 이것으로 계산(261213 대표 작업: 옛 판단으로 그리지 않음)
const ES = (a, b, pz) => J.enrState(a, b, pz);
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, CL, ic, card, ul, well, st, note, toast, band, errLine, btn, tbl, dialog, page } = L;
Object.assign(L.P, {
  dots: "M5 12h.01M12 12h.01M19 12h.01", copy: "M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1",
  end: "M5 12h14M12 5l7 7-7 7", trash: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6", swap: "M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16",
  ext: "M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5", hist: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2",
});
const HOVER = "#F4F3F0", SEC = "#DAD8D2", HINT = "#A3A099";

// ── 예시 데이터(앱 등록 화면과 같은 이름)
const PZC = J.STUC()["등록보류"];   /* 휴원 중 표시 = 회색(학생 상태 휴원은 없음 — 대표 261221, 등록보류와 같은 비활성 색) */
const STC = { [N.on]: [OK, OKB], [N.plan]: [INFO, INFOB], [N.pause]: [PZC[1], PZC[0]], [N.end]: [G, LN] };
const SC = new Proxy({}, { get: (o, s) => (J.STUC()[J.stuStKind(s)] || ["", GRAY])[1] });   /* 학생 상태 점 색 = val-lib STUC */
const CLS = {
  "중2 수학 A반": ["수학", "양가윤", "320,000", "월 · 수 17:00", "blue", "운영 중"],
  "중3 수학 A반": ["수학", "양가윤", "340,000", "화 · 목 17:00", "blue", "운영 중"],
  "중2 영어 클리닉": ["영어", "문하린", "180,000", "금 16:00", "green", "운영 중"],
  "고1 영어 독해반": ["영어", "문하린", "300,000", "화 · 목 19:00", "green", "운영 중"],
  "초6 수학 기초반": ["수학", "양가윤", "260,000", "2027.03.02 개강", "orange", "개강 예정"],
};
const STU = [["김서연", "새봄중 · 중2", [{ s: "2026.03.02" }]], ["윤민준", "새봄중 · 중2", [{ s: "2026.03.02" }]], ["고하준", "가온중 · 중1", []], ["김서진", "새봄초 · 초5", [{ s: "2027.03.02" }]], ["박도윤", "달빛중 · 중3", [{ s: "2026.03.02" }]], ["이하은", "한울고 · 고1", [{ s: "2026.03.02", e: "2026.11.30" }]]].map(([n, sub, E]) => [n, sub, J.stuState(false, E, {})]);   /* 학생 상태 = 예시 수강으로 stuState 계산 */

// ── 공용 조각
const stPill = (s, o = {}) => { const [c, bg] = STC[s]; return `<span style="display:inline-flex;align-items:center;gap:5px;height:${o.h || 24}px;padding:0 8px;border-radius:12px;background:${bg};font-size:12px;font-weight:700;color:${c};white-space:nowrap;flex:none"><span style="width:7px;height:7px;border-radius:50%;background:${c}"></span>${s}</span>`; };
const sdot = (c, t) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:${G};white-space:nowrap;flex:none"><span style="width:7px;height:7px;border-radius:50%;background:${c}"></span>${t}</span>`;
const csq = (n, s = 10) => `<span aria-hidden="true" style="width:${s}px;height:${s}px;border-radius:3px;background:${CL[CLS[n][4]][1]};flex:none"></span>`;
const caret = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${G}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="m6 9 6 6 6-6"></path></svg>`;
// 줄(C-P27 irow와 같은 틀): 라벨 98 + 값
const irow = (k, node, o = {}) => `<div style="display:flex;align-items:flex-start;gap:12px;min-height:30px;padding:5px 6px;margin:0 -6px;border-radius:6px;font-size:14px;line-height:1.5;${o.hover ? `background:${HOVER};` : ""}"><span style="width:98px;flex:none;color:${G};font-size:13px;padding-top:${o.pad ? "9px" : "0"}">${k}</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">${node}</div></div>`;
const val = (v, o = {}) => `<span style="color:${v ? (o.ro ? "⟦값:회색-7|글자⟧" : INK) : HINT}">${v || o.empty || "비어 있음"}</span>`;
const from = (t = "클래스에서") => `<span style="font-size:12px;color:${HINT}">${t}</span>`;
const secT = (t, sub) => `<div style="display:flex;align-items:baseline;gap:8px;padding-bottom:6px"><span style="font-size:13px;font-weight:700;color:${A}">${t}</span>${sub ? `<span style="font-size:12px;color:${G}">${sub}</span>` : ""}</div>`;
const grp = (t, rows, first, sub) => `<div style="display:flex;flex-direction:column;${first ? "" : `border-top:1px solid ${SEC};padding-top:16px;margin-top:18px;`}">${secT(t, sub)}${rows.join("")}</div>`;
// 고르기 칸(누르면 팝오버) — 빈 · 고름 · 열림 · 잠김
const pickIn = (v, o = {}) => `<span style="height:36px;box-sizing:border-box;border:1px solid ${o.open ? A : o.err ? ERR : BD};${o.open ? `box-shadow:0 0 0 3px ${RING};` : ""}border-radius:6px;padding:0 8px 0 10px;display:flex;align-items:center;gap:8px;font-size:14px;background:${o.lock ? BG : "#FFFFFF"};color:${v ? INK : PH};min-width:0">${o.lead || ""}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${v || o.ph}</span>${o.sub ? `<span style="font-size:12px;color:${G};white-space:nowrap">${o.sub}</span>` : ""}${o.lock ? "" : caret}</span>`;
const dIn = (v, o = {}) => `<span style="height:36px;flex:1;min-width:0;box-sizing:border-box;border:1px solid ${o.err ? ERR : o.focus ? A : BD};${o.focus ? `box-shadow:0 0 0 3px ${RING};` : ""}border-radius:6px;padding:0 10px;display:inline-flex;align-items:center;gap:6px;font-size:14px;background:#FFFFFF;color:${v ? INK : PH};white-space:nowrap">${ic("cal", 14, G)}${v || o.ph || "날짜"}</span>`;
const period = (a, b, o = {}) => `<span style="display:flex;align-items:center;gap:6px">${dIn(a, { ph: "시작일", focus: o.fa, err: o.ea })}<span style="color:${G}">-</span>${dIn(b, { ph: "종료일", focus: o.fb, err: o.eb })}</span>`;
// 보조창(오른쪽 패널) 틀
const aside = (head, body, foot, w = 440) => `<div style="width:${w}px;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:12px;overflow:hidden;display:flex;flex-direction:column">${head}<div style="padding:4px 18px 16px">${body}</div>${foot || ""}</div>`;
const headIcons = (o = {}) => `<span style="display:flex;gap:2px;color:${G};flex:none">${o.noMenu ? "" : `<span style="width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;${o.menuOn ? `background:${LN};color:${INK};` : ""}">${ic("dots", 18, "currentColor", 2.4)}</span>`}<span style="width:28px;height:28px;display:flex;align-items:center;justify-content:center">${ic("x", 18)}</span></span>`;
const ahead = (title, s, sub, o = {}) => `<div style="padding:14px 18px 12px;display:flex;flex-direction:column;gap:4px;border-bottom:1px solid ${LBD}"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:20px;font-weight:700;line-height:1.4;color:${o.ph ? PH : INK};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">${title}</span>${s ? stPill(s) : ""}<span style="flex:1"></span>${headIcons(o)}</div><div style="font-size:13px;color:${G}">${sub}</div></div>`;
const afoot = (t, o = {}) => `<div style="display:flex;align-items:center;gap:8px;padding:12px 18px;border-top:1px solid ${LN};background:#FFFFFF"><span style="flex:1;font-size:12px;color:${o.warn ? WARN : G}">${t}</span><span style="height:36px;padding:0 12px;display:inline-flex;align-items:center;font-size:14px;font-weight:500;color:${GRAY}">취소</span><span style="height:36px;padding:0 18px;display:inline-flex;align-items:center;border-radius:8px;background:${o.off ? LN : A};color:${o.off ? PH : "#FFFFFF"};font-size:14px;font-weight:700">저장</span></div>`;
// 팝오버 목록
const popBox = (inner, w = 320) => `<div style="width:${w}px;box-sizing:border-box;padding:8px;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:2px;position:relative;z-index:⟦값:층-팝오버⟧">${inner}</div>`;
const sIn = (q, o = {}) => `<div style="height:36px;box-sizing:border-box;border:1px solid ${A};box-shadow:0 0 0 3px ${RING};border-radius:6px;padding:0 10px;display:flex;align-items:center;gap:8px;font-size:14px;margin-bottom:4px">${ic("search", 16, G, 2)}<span style="flex:1;color:${q ? INK : PH}">${q || o.ph}${q ? `<span style="display:inline-block;width:1.5px;height:16px;background:${INK};margin-left:1px;vertical-align:-3px"></span>` : ""}</span>${q ? `<span style="color:${G};display:flex">${ic("x", 14)}</span>` : ""}</div>`;
const pHd = (t, r) => `<div style="display:flex;align-items:center;padding:8px 10px 4px;font-size:12px;font-weight:500;color:${G}"><span style="flex:1">${t}</span>${r ? `<span style="color:${A}">${r}</span>` : ""}</div>`;
const hl = (t, q) => q && t.includes(q) ? t.replace(q, `<b style="color:${A};font-weight:700">${q}</b>`) : t;
const prow = (lead, name, sub, o = {}) => `<div style="height:40px;box-sizing:border-box;flex:none;border-radius:6px;display:flex;align-items:center;gap:8px;padding:0 10px;font-size:14px;${o.on ? `background:${SEL};` : o.hv ? `background:#F1F4FB;` : ""}${o.dim ? "opacity:.45;" : ""}">${lead || ""}<span style="font-weight:${o.on ? 700 : 500};color:${o.on ? A : INK};white-space:nowrap">${hl(name, o.q)}</span><span style="flex:1;min-width:0;font-size:12px;color:${G};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${hl(sub, o.q)}</span>${o.right || ""}${o.on ? ic("check", 14, A, 2.4) : ""}</div>`;
const stuRow = (i, o = {}) => { const [n, sub, s] = STU[i]; return prow("", n, sub, Object.assign({ right: sdot(SC[s], s) }, o)); };
const clsRow = (n, o = {}) => { const c = CLS[n]; return prow(csq(n), n, c[0] + " · " + c[1] + " · " + c[3], Object.assign({}, o, { right: o.right || "" })); };
const addLink = (t) => `<div style="height:36px;box-sizing:border-box;border-top:1px solid ${LN};margin-top:4px;padding:0 10px;display:flex;align-items:center;gap:6px;font-size:13px;color:${A};font-weight:500">${ic("plus", 14, A)}${t}</div>`;
// 겹쳐 뜨는 것(말풍선 · 팝오버)은 자리를 차지하지 않게 — 높이 0 칸 안에 절대 위치
const over = (node, left = 0, top = 0) => `<div style="position:relative;height:0;z-index:⟦값:층-창⟧"><div style="position:absolute;left:${left}px;top:${top}px">${node}</div></div>`;
// 한 날짜 달력(C-P19 작은 판): first = 1일의 요일(0 = 일), sel = 고른 날, min = 이보다 앞 날 흐림, today = 오늘 테두리
const miniCal = (o) => { const cells = []; for (let i = 0; i < o.first; i++) cells.push(""); for (let d = 1; d <= o.days; d++) cells.push(d);
  return `<div style="width:260px;box-sizing:border-box;padding:12px;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:6px"><div style="display:flex;align-items:center;font-size:14px;font-weight:700"><span style="flex:1">${o.title}</span><span style="color:${G};display:flex;gap:6px">${ic("left", 16)}${ic("right", 16)}</span></div><div style="display:grid;grid-template-columns:repeat(7,32px);gap:2px;font-size:12px;text-align:center">${["일", "월", "화", "수", "목", "금", "토"].map((w) => `<span style="height:24px;line-height:24px;color:${G}">${w}</span>`).join("")}${cells.map((d) => !d ? "<span></span>" : `<span style="height:30px;line-height:30px;border-radius:6px;font-size:13px;${d === o.sel ? `background:${A};color:#FFFFFF;font-weight:700;` : d === o.today ? `box-shadow:inset 0 0 0 1px ${A};color:${A};font-weight:700;` : o.min && d < o.min ? `color:#C9C6BF;` : `color:${INK};`}">${d}</span>`).join("")}</div>${o.foot ? `<div style="border-top:1px solid ${LN};padding-top:8px;font-size:12px;color:${A};font-weight:500">${o.foot}</div>` : ""}</div>`; };
const tip = (t) =>`<div style="max-width:260px;box-sizing:border-box;padding:8px 10px;border-radius:8px;background:⟦값:회색-8⟧;color:#FFFFFF;font-size:12px;line-height:1.6;position:relative;z-index:300">${t}</div>`;
const menu = (items, w = 260) => `<div style="width:${w}px;box-sizing:border-box;padding:6px;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:2px;position:relative;z-index:⟦값:층-팝오버⟧">${items.map(([icn, t, sub, o = {}]) => `${o.sep ? `<div style="height:1px;background:${LN};margin:4px 2px"></div>` : ""}<div style="min-height:36px;box-sizing:border-box;border-radius:6px;display:flex;align-items:center;gap:10px;padding:6px 10px;${o.hv ? `background:#F1F4FB;` : ""}${o.off ? "opacity:.45;" : ""}">${ic(icn, 16, o.red ? ERR : G)}<span style="display:flex;flex-direction:column;gap:1px;flex:1;min-width:0"><span style="font-size:14px;color:${o.red ? ERR : INK}">${t}</span>${sub ? `<span style="font-size:12px;color:${G}">${sub}</span>` : ""}</span>${o.new ? `<span style="height:18px;padding:0 5px;border-radius:4px;background:${INFOB};color:${INFO};font-size:11px;font-weight:700;line-height:18px">새</span>` : ""}</div>`).join("")}</div>`;
const guide = (t, o = {}) => `<div style="display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border-radius:8px;background:${o.warn ? WARNB : o.err ? ERRB : INFOB};color:${o.warn ? WARN : o.err ? ERR : INFO};font-size:13px;line-height:1.6">${ic(o.warn || o.err ? "alert" : "info", 16)}<span style="flex:1">${t}</span></div>`;
const lab = (t, sub) => `<span style="font-size:12px;font-weight:500;color:${G}">${t}${sub ? ` <span style="font-weight:400;color:${HINT}">· ${sub}</span>` : ""}</span>`;
const fld = (t, node, sub) => `<div style="display:flex;flex-direction:column;gap:6px">${lab(t, sub)}${node}</div>`;
const who = (n, c) => `<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:8px;background:${BG};font-size:14px">${csq(c)}<span style="font-weight:700">${n}</span><span style="color:${G}">·</span><span>${c}</span><span style="flex:1"></span>${stPill(N.on, { h: 22 })}</div>`;

const T = "2026.12.08";
const OUT = process.argv[2] || path.join(__dirname, "../../project");
const H = process.argv.slice(3).map(Number);
const SUBNOTE = "예시 데이터만 사용. 오늘 = 2026.12.08(화).";

// 휴원 기간 줄(읽기) — 수강 줄 보류는 없음(서버에 없음 · 학생 등록 보류는 학생 정보 탭). 휴원 = 클래스 › 수강학생 줄 메뉴 [휴원 시작 · 끝](enrollment_pauses, 끝 당일까지 휴원)
const pzv = (pz) => (pz && pz.length) ? `<span style="color:${INK}">${pz.map((p) => p.from + " - " + (p.to || "미정")).join(" · ")}</span><span style="font-size:12px;color:${HINT}">끝 당일까지 휴원 · 다음 날부터 수강 중</span>` : `<span style="font-size:12px;color:${HINT}">없음 · 클래스 › 수강학생 줄 메뉴 [휴원 시작]</span>`;
// ═════════ C-P31 등록 보조창 ═════════
const newAside = (o) => { o = Object.assign({}, o, { s: o.cls ? ES(o.a, o.b, o.pz) : "" }); return aside(   /* 상태 = 고른 기간으로 enrState */
  ahead(o.title || "학생 · 클래스", o.s || "", o.sub || "수강 · 새 수강 · 저장 전", { ph: !o.title, noMenu: true }),
  grp("등록", [
    irow("학생", o.stu ? pickIn(o.stu[0], { sub: o.stu[1], lock: o.stuLock }) + (o.stuLock ? `<span style="font-size:12px;color:${HINT}">학생 보조창에서 열어 미리 채움</span>` : "") : pickIn("", { ph: "학생 고르기", open: o.openStu }), { pad: 1 }),
    irow("클래스", o.cls ? pickIn(o.cls, { lead: csq(o.cls), sub: CLS[o.cls][3], err: o.clsErr }) + (o.clsErr ? errLine(o.clsErr) : "") : pickIn("", { ph: "클래스 고르기", open: o.openCls }), { pad: 1 }),
    irow("기간", period(o.a, o.b, { fa: o.fa, ea: o.ea, eb: o.eb }) + (o.perr ? errLine(o.perr) : `<span style="font-size:12px;color:${HINT}">${o.phint || "시작일 모르면 비워 둠(예정 · 미정) · 종료일 비면 계속"}</span>`), { pad: 1 }),
    irow("상태", o.s ? `<span style="display:flex;align-items:center;gap:8px">${stPill(o.s, { h: 22 })}<span style="font-size:12px;color:${G}">${o.s === N.plan && !o.a ? "시작일 미정 · 자동" : "기간으로 자동"}</span></span>` : `<span style="font-size:12px;color:${HINT}">클래스를 고르면 정해집니다</span>`),
  ], true) + grp("클래스에서 따라옴", o.cls ? [irow("과목", val(CLS[o.cls][0], { ro: 1 })), irow("담당 강사", val(CLS[o.cls][1], { ro: 1 })), irow("수강료(월)", val(CLS[o.cls][2], { ro: 1 }))] : [`<span style="font-size:13px;color:${HINT};padding:4px 0">클래스를 고르면 과목 · 담당 강사 · 수강료가 채워집니다</span>`], false, "고치려면 클래스에서"),
  afoot(o.ft, { off: o.off, warn: o.fwarn })); };

const p31c01 = card("01", "새 수강 — 고르기 → 기간 → 저장", "클래스 > 수강학생 \"+ 수강등록\" · 학생 보조창 수강 탭 \"+ 등록\"(학생 미리 채움) · 클래스 보조창 재원 명단 \"+ 학생 등록\"(클래스 미리 채움).",
  "보조창 하나에 칸 넷(학생 · 클래스 · 시작일 · 종료일). [저장]을 눌러야 표에 들어감(C-P27 07 규칙). 상태는 기간으로 계산(val-lib enrState — 손으로 고르는 상태 없음), 과목 · 담당 강사 · 수강료는 클래스에서 따라와 읽기만.",
  well([
    st("막 열림 — 머리 \"학생 · 클래스\"", newAside({ ft: "학생과 클래스를 고르면 저장됩니다", off: 1 }), 440),
    st("학생 · 클래스 고름 — 시작일 기본 오늘", newAside({ title: "김서연 · 중2 수학 A반", stu: ["김서연", "새봄중 · 중2"], cls: "중2 수학 A반", a: T, s: "수강 중", sub: "수강 · 새 수강 · 저장 전", ft: KS("Ctrl", "Enter") + " 저장" }), 440),
    st("학생 보조창에서 열림 — 학생 잠김", newAside({ title: "김서연 · 클래스", stu: ["김서연", "새봄중 · 중2"], stuLock: 1, openCls: 1, ft: "클래스를 고르면 저장됩니다", off: 1 }), 440),
  ].join("")) + ul([
    "머리 제목은 고른 값으로 저절로: 아무것도 안 고르면 회색 \"학생 · 클래스\", 하나만 고르면 \"김서연 · 클래스\". 머리 아래 작은 줄 \"수강 · 새 수강 · 저장 전\". 직접 적는 이름 칸 없음(등록 이름 = 학생 · 클래스).",
    "칸 순서 = 고르는 순서: 학생 → 클래스 → 기간. 학생을 고르면 클래스 고르기가 바로 열림(C-P32). 시작일은 오늘로 미리 채움 — 모르면 지움 → 예정(시작일 미정). 종료일은 비워 둠(계속 수강).",
    "[저장] 막힘(회색) = 학생이나 클래스가 비었을 때만. 기간은 비어도 저장됨(예정 · 시작일 미정). " + KS("Ctrl", "Enter") + " = 저장 · " + KS("Esc") + " · ✕ = 닫기(새 등록은 칸이 넷뿐이라 임시 저장 없음 — 고른 것이 있으면 토스트 \"새 수강을 닫았습니다 · 다시 열기\").",
    "저장하면 그 상태 탭으로 옮겨 새 줄을 맨 위에 보여 줌 + 토스트 \"김서연 · 중2 수학 A반 등록 · 되돌리기\". 미리 채운 칸(학생 보조창 · 클래스 보조창에서 연 경우)은 회색 바탕 잠김.",
  ]), true);

const p31c02 = card("02", "머리 + 상태 꼬리표 4색", "등록 보조창 머리 · 등록 표 상태 열 · 학생 보조창 수강 탭 줄.",
  "상태 꼬리표는 이름 옆 24px 알약(점 + 글). 상태는 val-lib enrState(서버 academy.student_status 등록 조건)로 계산: 수강 중 초록 · 예정 파랑 · 휴원 보라(학생 휴원과 같은 색) · 수강 종료 회색. 머리 아래 줄은 상태마다 \"언제\"를 한 줄로.",
  well([
    st(N.on, ahead("김서연 · 중2 수학 A반", ES("2026.03.02", ""), "2026.03.02부터 · 10개월째"), 440),
    st(N.plan, ahead("김서진 · 초6 수학 기초반", ES("2027.03.02", ""), "2027.03.02 시작 · 84일 남음"), 440),
    st(N.pause, ahead("박도윤 · 고1 영어 독해반", ES("2026.03.02", "", [{ from: "2026.12.01", to: "" }]), "휴원 2026.12.01 - 미정 · 끝나면 다음 날부터 수강 중"), 440),
    st(N.end, ahead("이하은 · 고1 영어 독해반", ES("2026.03.02", "2026.11.30"), "2026.03.02 - 2026.11.30 · 9개월"), 440),
  ].join("")) + tbl(["상태", "글 · 바탕", "계산(val-lib enrState)", "머리 아래 줄"], [
    [stPill(N.on), OK + " · " + OKB, "시작일 ≤ 오늘 ≤ 종료일(비면 계속 · 종료일 당일도 수강 중) · 휴원 기간 밖", "시작일부터 · n개월째 / 종료일이 있으면 \"… - 2027.02.28 · 82일 남음\""],
    [stPill(N.plan), INFO + " · " + INFOB, "시작일 > 오늘 · 또는 시작일 없음(미정)", "시작일 시작 · n일 남음 / \"시작일 미정\""],
    [stPill(N.pause), PZC[1] + " · " + PZC[0], "오늘이 휴원 기간 안(휴원 끝 당일까지, 끝 미정이면 계속) — 클래스 › 수강학생 줄 메뉴 [휴원 시작]", "휴원 시작일 - 끝(미정) · 끝나면 다음 날부터 수강 중"],
    [stPill(N.end), G + " · " + LN, "수강 종료일 < 오늘", "시작일 - 수강 종료일 · 기간"],
  ], [110, 170, 230, 480]) + ul([
    "꼬리표에 마우스를 올리면 \"기간으로 저절로 정해집니다\" — 꼬리표는 누를 거리 없음. 수강 줄에 손으로 켜는 상태는 없음(수강 줄 보류 없음 — 서버에 없음). 종료일이 미래인 수강 중은 꼬리표 그대로 \"수강 중\", 머리 줄에 \"n일 남음\"으로만 알림.",
    "학생 상태(등록 보류 · 재원 · 휴원 · 수강 예정 · ‹관› 재원 · 신규문의 · 퇴원 — val-lib stuState, 서버 7상태)와 다른 말: 등록 상태는 \"등록 한 건\"의 것, 학생 상태는 그 학생 등록들을 모아 계산한 것. 등록 보류는 학생에게만(학생 정보 탭).",
  ]), true);

const openAside = (o) => aside(
  ahead("김서연 · 중2 수학 A반", ES("2026.03.02", o.endV || "", o.pz), o.sub || "2026.03.02부터 · 10개월째", { menuOn: o.menuOn }),
  grp("등록", [
    irow("학생", `<span style="display:flex;align-items:center;gap:6px;color:${INK}">김서연 <span style="font-size:12px;color:${G}">새봄중 · 중2</span>${ic("ext", 13, G)}</span>`),
    irow("클래스", `<span style="display:flex;align-items:center;gap:6px;color:${INK}">${csq("중2 수학 A반")}중2 수학 A반${ic("ext", 13, G)}</span>`, { hover: o.hvCls }),
    o.hvCls ? over(tip("학생 · 클래스는 저장 뒤 바꾸지 않습니다. 반을 바꾸려면 ··· → 다른 반으로 옮기기"), 110, -2) : "",
    irow("시작일", o.editA ? `<span style="display:flex">${dIn("2026.03.02", { focus: 1 })}</span>` : val("2026.03.02"), { pad: o.editA, hover: o.hvA }),
    o.editA ? over(miniCal({ title: "2026년 3월", first: 0, days: 31, sel: 2 }), 110, 0) : "",
    irow("종료일", o.endV ? val(o.endV) : val("", { empty: "비어 있음 · 계속 수강" })),
    irow("휴원", pzv(o.pz)),
  ], true) + grp("클래스에서 따라옴", [irow("과목", val("수학", { ro: 1 })), irow("담당 강사", val("양가윤", { ro: 1 })), irow("수강료(월)", val("320,000", { ro: 1 }))], false, "고치려면 클래스에서") + grp("기록", [irow("만든 때", val("2026.02.20 15:10 · 원장", { ro: 1 }))]));

const p31c03 = card("03", "저장된 등록 열기 — 날짜만 그 자리에서", "클래스 > 수강학생 줄 누르기 · 학생 보조창 수강 탭 줄 누르기 · 클래스 보조창 재원 명단 이름 누르기.",
  "저장된 등록은 시작일 · 종료일만 칸 바로 수정(C-P27 01). 학생 · 클래스는 바꾸지 않음 — 학생과 클래스 이름 옆 ↗를 누르면 그 학생 · 그 클래스 보조창으로 감. 반 바꾸기는 머리 ··· 메뉴의 \"다른 반으로 옮기기\"(C-P34).",
  well([
    st("보기", openAside({}), 440),
    st("클래스 줄에 마우스 — 안내 말풍선", openAside({ hvCls: 1 }), 440),
    st("시작일 고치는 중 — 날짜 팝오버(C-P19)", openAside({ editA: 1 }), 440),
  ].join("")) + ul([
    "시작일 · 종료일을 바꾸면 바로 저장 + 토스트 \"되돌리기\" — 상태 꼬리표와 머리 줄이 그 자리에서 다시 계산됨(예: 종료일에 어제를 넣으면 종료).",
    "종료일 칸을 직접 넣어도 되지만 보통은 ··· → 종료하기(C-P33)로 — 같은 칸에 같은 값이 들어감. 종료된 등록의 종료일을 지우면 다시 수강 중(되돌리기와 같음).",
    "머리 ··· 메뉴는 표 줄 메뉴(앱 menuItems)와 같은 목록 · 같은 순서(그림은 C-P33 03): 복제 · 종료하기(수강 중 · 예정) · 휴원 시작 · 끝(수강 중 · 휴원) · 다른 반으로 옮기기(수강 중 · 예정 · 휴원 — 시작 전이면 클래스만 바꿈, C-P34 03) · 삭제. 종료 줄에는 종료하기 · 옮기기가 없음.",
    "\"기록\" 묶음의 만든 때 · 만든 사람은 읽기만(서버 created_at · created_by). 서버 붙기 전에는 \"이 기기에서 만듦\".",
  ]), true);

const p31c04 = card("04", "시작일 미정 · 휴원 · 저장 막힘", "새 수강 [저장] · 저장된 등록 날짜 수정.",
  "시작일을 모르면 비워 두고 저장 → 예정(시작일 미정). 휴원은 저장된 수강에서만(줄 메뉴 [휴원 시작]). 저장을 누르면 첫 오류 칸에 빨강 테두리 + 칸 아래 한 줄. 막는 것은 셋뿐: 종료일이 시작일보다 앞 · 같은 학생 · 같은 클래스의 기간 겹침 · 학생이나 클래스 빔.",
  well([
    st("시작일 미정 — 예정으로 저장", newAside({ title: "고하준 · 중2 영어 클리닉", stu: ["고하준", "가온중 · 중1"], cls: "중2 영어 클리닉", a: "", sub: "수강 · 새 수강 · 저장 전 · 시작일 미정", ft: "시작일은 정해지면 넣으면 됩니다" }), 440),
    st("저장된 수강 · 휴원 중", openAside({ pz: [{ from: "2026.12.01", to: "" }], sub: "휴원 2026.12.01 - 미정 · 끝나면 다음 날부터 수강 중" }), 440),
    st("종료일이 시작일보다 앞", newAside({ title: "윤민준 · 중3 수학 A반", stu: ["윤민준", "새봄중 · 중2"], cls: "중3 수학 A반", a: T, b: "2026.12.01", eb: 1, s: "수강 중", perr: "종료일이 시작일(2026.12.08)보다 앞입니다", ft: "고칠 곳이 있습니다", fwarn: 1 }), 440),
    st("같은 클래스 기간 겹침", newAside({ title: "김서연 · 중2 수학 A반", stu: ["김서연", "새봄중 · 중2"], cls: "중2 수학 A반", clsErr: "이미 이 클래스에 수강 중입니다(2026.03.02부터) · 그 등록 열기", a: T, s: "수강 중", ft: "고칠 곳이 있습니다", fwarn: 1 }), 440),
  ].join("")) + ul([
    "겹침 검사: 같은 학생 · 같은 클래스에 기간이 하루라도 겹치는 등록이 있으면 막음. 앞 등록이 끝난 뒤(종료일 다음 날부터) 다시 등록하는 것은 됨 — 재등록. 오류 줄의 \"그 등록 열기\"는 그 줄의 보조창으로 바꿔 엶.",
    "겹침은 고르기 팝오버에서 먼저 막음(C-P32 02 — 이미 등록된 클래스 흐리게). 이 오류는 날짜를 고쳐 겹치게 된 경우에만 나옴.",
    "시작일 미정 예정 줄은 예정 탭에서 시작일 열에 \"미정\"(회색), 정렬 때 맨 뒤. 날짜를 넣는 순간 예정 / 수강 중으로.",
    "휴원은 기간(시작 · 끝, 끝 미정 가능)으로 기록 — 그 기간 안이면 휴원, 끝 다음 날부터 저절로 수강 중. 학생의 수강이 모두 휴원이면 학생 상태도 휴원(val-lib stuState). 등록 보류는 수강이 아니라 학생에게(학생 정보 탭).",
    "서버 붙은 뒤: 서버가 거절하면 같은 자리에 서버 문구 그대로(C-P28 규칙).",
  ]), true);

const p31c05 = card("05", "쓰는 곳 · 앱에 붙일 때", "앱 세션 몫 정리.", "부품 값은 이 시트 기준. 앱 등록 화면(docs/app/enr.html)은 지금 보조창을 꺼 둠(asideDisp none) · 상태 계산은 앱과 이 시트 모두 val-lib enrState 하나(수강 시작일 없음 = 예정 · 휴원 기간 안 = 휴원 · 수강 줄 보류 없음).",
  tbl(["여는 곳", "미리 채움", "닫은 뒤"], [
    ["클래스 > 수강학생 \"+ 수강등록\"", "없음(시작일만 오늘)", "그 상태 탭 · 새 줄 맨 위"],
    ["클래스 > 수강학생 줄 누르기", "저장된 등록(03)", "그 줄 그대로"],
    ["학생 보조창 수강 탭 \"+ 등록\"", "학생(잠김) → 클래스 고르기 바로 열림", "학생 보조창 수강 탭으로 돌아옴"],
    ["클래스 보조창 재원 명단 \"+ 학생 등록\"", "클래스(잠김) → 학생 고르기 바로 열림", "클래스 보조창으로 돌아옴"],
  ], [300, 330, 300]) + ul([
    "+ 수강등록은 \"새 수강 보조창 열기\"(학생 › 수강등록 중형 창과 같은 저장). 저장 전에는 표 · 탭 개수에 안 들어감.",
    "보조창 폭 440(학생 보조창과 같음) · 머리 20px 700 · 묶음 제목 주 색 13px 700 · 묶음 사이 선 " + SEC + "(C-P27 02와 같은 틀).",
    "칸 = 서버 academy.enrollments(학생 · 클래스 · 수강 시작일 · 수강 종료일)와 같음. 화면 말은 \"시작일\" — 서버 칸 이름 수강 시작일(started_on)과 같은 것. 과목 · 담당 강사 · 수강료는 등록에 저장하지 않음(클래스 관계 열).",
    "휴원 = 서버 enrollment_pauses(시작 · 끝). 수강 줄 보류 칸은 없음 — 등록 보류는 students.on_hold(학생 단위).",
  ]), true);

// ═════════ C-P32 학생 고르기 · 클래스 고르기 ═════════
const fieldOver = (fieldNode, popNode, w = 320) => `<div style="display:flex;flex-direction:column;gap:4px;width:${w}px">${fieldNode}${popNode}</div>`;
const stuPop = (o = {}) => popBox(sIn(o.q, { ph: "이름 · 학교로 찾기" }) + (o.body || ""), o.w);
const p32c01 = card("01", "학생 고르기 — 찾기 + 최근", "등록 보조창 \"학생\" 칸 · 클래스 보조창 재원 명단 \"+ 학생 등록\" · 다른 반으로 옮기기(여러 학생일 때).",
  "칸을 누르면 바로 열리고 찾기 칸에 글자 커서. 검색어가 없으면 \"최근\"(이 기기에서 최근 고른 3명) + 전체(가나다). 한 명만 고름 — 누르면 닫히고 다음 칸(클래스)이 열림.",
  well([
    st("열림 — 최근 + 전체", fieldOver(pickIn("", { ph: "학생 고르기", open: 1 }), stuPop({ body: pHd("최근") + stuRow(0, { hv: 1 }) + stuRow(2) + stuRow(3) + pHd("전체 · 6명", "재원만") + stuRow(4) + stuRow(1) + stuRow(5) })), 320),
    st("찾는 중 — 이름 · 학교에 맞는 줄", fieldOver(pickIn("", { ph: "학생 고르기", open: 1 }), stuPop({ q: "김", body: stuRow(0, { q: "김", hv: 1 }) + stuRow(3, { q: "김" }) + `<div style="padding:4px 10px;font-size:12px;color:${G}">2명</div>` })), 320),
    st("없음 — 새 학생으로", fieldOver(pickIn("", { ph: "학생 고르기", open: 1 }), stuPop({ q: "김하늘", body: `<div style="padding:14px 10px 10px;font-size:13px;color:${G};text-align:center">'김하늘' 학생이 없습니다</div>` + addLink("'김하늘' 새 학생으로 추가") })), 320),
    st("고른 뒤 — 칸", `<div style="width:320px">${pickIn("김서연", { sub: "새봄중 · 중2" })}</div>`, 320),
  ].join("")) + ul([
    "줄 40px: 이름 14px 500 + 학교 · 학년 12px 회색 + 오른쪽 학생 상태 점(C-P27 상태 색). 퇴원 학생도 나옴(다시 등록할 수 있게) — 맨 아래 순서. 머리 오른쪽 \"재원만\"을 누르면 재원 · 수강 예정만.",
    "찾기: 이름 · 학교 · 학년 글자에 맞으면 보임(초성 검색 없음), 맞은 글자는 주 색 굵게. 결과가 없으면 \"'…' 새 학생으로 추가\" → C-P14 새 학생 보조창이 이름을 채워 열리고, 저장하면 이 칸으로 돌아와 그 학생이 고름.",
    "최근 = 이 기기 브라우저 저장(hada-v3-recent-stu) 최근 3명. 서버 붙어도 기기마다 따로.",
  ]), true);

const clsPop = (o = {}) => popBox(sIn(o.q, { ph: "클래스 · 과목 · 강사로 찾기" }) + (o.body || ""), o.w || 360);
const enrolledR = (t) => `<span style="font-size:12px;font-weight:500;color:${G};white-space:nowrap">${t}</span>`;
const p32c02 = card("02", "클래스 고르기 — 이미 등록된 클래스 흐리게", "등록 보조창 \"클래스\" 칸 · 학생 보조창 수강 탭 \"+ 등록\" · 다른 반으로 옮기기 \"새 반\".",
  "학생을 먼저 고른 뒤 열리면 그 학생이 이미 수강 중 · 예정 · 휴원인 클래스는 흐리게(못 고름) + 오른쪽에 그 상태. 종료된 등록의 클래스는 고를 수 있음(재등록) — 오른쪽에 \"지난 수강\".",
  well([
    st("열림 — 학생 김서연 기준", fieldOver(pickIn("", { ph: "클래스 고르기", open: 1 }), clsPop({ body: pHd("최근") + clsRow("중3 수학 A반", { hv: 1 }) + pHd("운영 중") + clsRow("중2 수학 A반", { dim: 1, right: enrolledR("수강 중") }) + clsRow("중2 영어 클리닉", { dim: 1, right: enrolledR("예정") }) + clsRow("고1 영어 독해반", { right: enrolledR("지난 수강") }) + pHd("개강 예정 · 1개") + clsRow("초6 수학 기초반") + `<div style="height:32px;padding:0 10px;display:flex;align-items:center;font-size:12px;color:${G}">종강 2개는 숨김 · 찾으면 나옴</div>` }), 360), 360),
    st("흐린 줄에 마우스 — 말풍선", `<div style="display:flex;flex-direction:column;gap:6px;width:360px">${popBox(clsRow("중2 수학 A반", { dim: 1, right: enrolledR("수강 중") }), 360)}<div style="padding-left:40px">${tip("김서연은 이미 이 클래스에 수강 중입니다(2026.03.02부터). 기간을 바꾸려면 그 등록을 여세요.")}</div></div>`, 360),
    st("찾는 중", fieldOver(pickIn("", { ph: "클래스 고르기", open: 1 }), clsPop({ q: "영어", body: clsRow("중2 영어 클리닉", { q: "영어", dim: 1, right: enrolledR("예정") }) + clsRow("고1 영어 독해반", { q: "영어", hv: 1, right: enrolledR("지난 수강") }) })), 360),
    st("고른 뒤 — 칸", `<div style="width:360px">${pickIn("중3 수학 A반", { lead: csq("중3 수학 A반"), sub: "화 · 목 17:00" })}</div>`, 360),
  ].join("")) + ul([
    "줄 40px: 반 색 네모 10px(클래스 표 · 캘린더 블록과 같은 색) + 이름 14px 500 + 과목 · 강사 · 요일 시간 12px 회색. 묶음 순서 = 최근 → 운영 중 → 개강 예정. 종강 클래스는 숨김(찾으면 나옴, 오른쪽 \"종강\").",
    "흐린 줄 = 투명도 45% · 눌러도 안 골라짐 · 방향키도 건너뜀. 마우스를 올리면 말풍선(왜 못 고르는지 + 무엇을 하면 되는지). 학생을 안 고른 채 열면 흐린 줄 없음.",
    "흐림 기준 = 같은 학생의 수강 중 · 예정 · 휴원 등록이 있는 클래스. 종료 등록뿐이면 \"지난 수강\"(고를 수 있음) — C-P31 04 겹침 검사와 같은 규칙.",
  ]), true);

const p32c03 = card("03", "팝오버 공통 규칙 · 키", "학생 고르기 · 클래스 고르기 둘 다.", "C-P27 04(직접 입력 드롭다운) · 05(학생 찾기 창)와 같은 틀. 다른 점은 한 개만 고르고 고르면 바로 닫히는 것.",
  ul([
    "팝오버 z-index 100 · 칸 바로 아래 4px · 폭 학생 320 / 클래스 360(보조창 안에 들어감) · 모서리 10 · 그림자 C-P27과 같음. 목록이 길면 팝오버 안에서만 스크롤(최대 높이 420).",
    KS("↑") + " " + KS("↓") + " = 줄 옮김(흐린 줄 건너뜀) · " + KS("Enter") + " = 고름 · " + KS("Esc") + " = 닫기(고른 값 그대로) · 바깥 누르기 = 닫기. 열리면 찾기 칸에 바로 글자 커서.",
    "마우스 올린 줄 #F1F4FB · 고른 줄 " + SEL + " + 주 색 700 + 오른쪽 체크. 묶음 머리(최근 · 운영 중 …) 12px 500 회색, 오른쪽 거르기 글자(\"재원만\")는 주 색.",
    "고르면 닫히고 다음 칸으로: 학생 → 클래스 고르기 열림 → 시작일 칸에 커서. 이미 값이 있는 칸을 다시 열면 그 줄이 고른 줄로 보임.",
  ]) + tbl(["쓰는 곳", "팝오버", "흐림 · 잠김"], [
    ["등록 보조창 학생 칸", "학생 고르기", "학생 보조창에서 열면 잠김"],
    ["등록 보조창 클래스 칸", "클래스 고르기", "그 학생의 수강 중 · 예정 · 휴원 클래스"],
    ["학생 보조창 수강 탭 + 등록", "클래스 고르기 바로", "같음"],
    ["다른 반으로 옮기기 새 반", "클래스 고르기", "지금 반은 \"지금 반\"으로 흐림 + 위와 같음"],
  ], [180, 140, 210]));

// ═════════ C-P33 종료하기 확인 ═════════
const endDlg = (o) => dialog(o.title || N.end + "하기",
  (o.who || who("김서연", "중2 수학 A반")) +
  fld("마지막 수업 날", `<span style="display:flex;gap:8px;align-items:center">${dIn(o.d || T, { focus: o.focus, err: o.err })}<span style="font-size:12px;color:${G};white-space:nowrap">${o.dsub == null ? "기본 오늘" : o.dsub}</span></span>` + (o.err ? errLine(o.err) : ""), "이 날까지 수업") + (o.cal ? over(o.cal, 0, -8) : "") +
  (o.err ? "" : guide(o.g || "<b>12월 8일(화)까지 수업</b> · 12월 9일(수)부터 종료", o.gopt || {})) + (o.extra || ""),
  btn("취소", "line", { h: 36 }) + btn(o.btnT || "종료하기", o.err ? "off" : "pri", { h: 36 }), 420);
const p33c01 = card("01", "종료하기 확인 — 한 건", "클래스 > 수강학생 줄 메뉴 \"종료하기\" · 등록 보조창 ··· 메뉴 · 학생 보조창 수강 탭 줄 메뉴.",
  "날짜 하나(마지막 수업 날)만 고름. 기본 오늘. 안내 줄이 \"…까지 수업 · …부터 종료\"를 그 자리에서 다시 씀. [종료하기]를 누르면 등록의 종료일 = 고른 날.",
  well([
    st("기본 — 오늘까지", endDlg({}), 420),
    st("앞날 — 그날까지 수강 중", endDlg({ d: "2026.12.31", dsub: "", g: "<b>12월 31일(목)까지 수업</b> · 2027년 1월 1일(금)부터 종료<br><span style=\"font-size:12px\">그때까지는 수강 중 탭에 그대로 · 머리 줄에 \"23일 남음\"</span>" }), 420),
    st("지난날 — 바로 " + N.end + " 탭", endDlg({ d: "2026.11.30", dsub: "", gopt: { warn: 1 }, g: "<b>11월 30일(월)까지 수업</b> · 12월 1일(화)부터 종료<br><span style=\"font-size:12px\">12월 1일 뒤 출결 2건은 지우지 않고 그대로 둡니다</span>" }), 420),
    st("날짜 칸 누름 — C-P19 한 날짜 팝오버", `<div style="display:flex;flex-direction:column;gap:8px;width:420px">${endDlg({ focus: 1, cal: miniCal({ title: "2026년 12월", first: 2, days: 31, sel: 8, foot: "오늘" }) })}<div style="height:150px"></div>${note("팝오버는 날짜 칸 아래(z 100, 덮개 창 위). 등록 시작일보다 앞 날짜는 흐리게. 아래 \"오늘\"로 바로 돌아옴.")}</div>`, 420),
  ].join("")) + ul([
    "창 폭 420 · 덮개 위 z 200(C-P26 확인 창과 같은 층). 맨 위 줄 = 무엇을 끝내는지(반 색 · 학생 · 클래스 · 지금 상태). 날짜 칸 라벨 \"마지막 수업 날 · 이 날까지 수업\".",
    "안내 줄은 파랑(보통) · 주황(지난날 — 그 뒤 출결이 있으면 건수). 출결 · 보강 기록은 지우지 않음. 요일까지 적어 하루 차이를 헷갈리지 않게.",
    "[종료하기] = 주 색 채움(되돌릴 수 있는 일이라 빨강 아님). 누르면 창 닫힘 + 토스트 \"김서연 · 중2 수학 A반 12월 9일부터 종료 · 되돌리기\"(되돌리기 = 종료일 비움). " + KS("Enter") + " = 종료하기 · " + KS("Esc") + " = 취소.",
  ]), true);

const multiWho = `<div style="display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:8px;background:${BG};font-size:13px">${[["김서연", "중2 수학 A반"], ["윤민준", "중2 수학 A반"], ["박도윤", "중3 수학 A반"]].map(([n, c]) => `<div style="display:flex;align-items:center;gap:8px">${csq(c)}<span style="font-weight:700">${n}</span><span style="color:${G}">·</span><span>${c}</span></div>`).join("")}<div style="display:flex;align-items:center;gap:6px;color:${G};font-size:12px;padding-top:4px;border-top:1px solid ${LN};margin-top:4px">${ic("info", 14)}이미 종료 1건(이하은 · 고1 영어 독해반)은 빼고 3건</div></div>`;
const p33c02 = card("02", "여러 건 · 막힘", "클래스 > 수강학생 선택 막대 \"종료하기\"(여러 줄 체크).",
  "여러 건도 날짜 하나. 고른 줄 가운데 종료할 수 없는 것(이미 종료)은 빼고 몇 건인지 알려 줌. 예정 등록을 시작일보다 앞 날로 끝내려 하면 막고 \"삭제\"를 권함.",
  well([
    st("여러 건 — 3건 종료", endDlg({ title: "등록 3건 종료하기", who: multiWho, btnT: "3건 종료하기" }), 420),
    st("예정 등록 — 시작 전 날짜", endDlg({ who: `<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:8px;background:${BG};font-size:14px">${csq("초6 수학 기초반")}<span style="font-weight:700">김서진</span><span style="color:${G}">·</span><span>초6 수학 기초반</span><span style="flex:1"></span>${stPill(N.plan, { h: 22 })}</div>`, err: "시작일(2027.03.02)보다 앞입니다 · 시작 전 등록은 ··· → 삭제로 지우세요", dsub: "" }), 420),
    st("끝난 뒤 — 토스트", `<div style="display:flex;flex-direction:column;gap:8px;width:420px">${toast("3건 12월 9일부터 종료", "되돌리기")}${toast("김서연 · 중2 수학 A반 12월 9일부터 종료", "되돌리기")}</div>`, 420),
  ].join("")) + ul([
    "목록은 5건까지 줄로, 넘으면 \"… 외 n건\". 맨 아래 회색 한 줄 = 뺀 것(왜 뺐는지). 고른 줄이 모두 뺄 것이면 선택 막대에서 \"종료하기\"가 막힘(회색, 말풍선 \"수강 중 · 예정인 등록이 없습니다\").",
    "예정 등록: 마지막 수업 날이 시작일보다 앞이면 오류 한 줄 + [종료하기] 막힘. 같은 날이면 \"하루만 수업\"으로 받아 줌.",
    "여러 건 종료의 되돌리기 = 그 건들의 종료일을 모두 원래대로(비움 또는 전 값).",
  ]), true);

const tr = (cells, o = {}) => `<div style="display:flex;align-items:center;height:40px;border-top:1px solid ${LN};font-size:13px;${o.hl ? `background:#FFFBEA;` : ""}${o.gray ? `color:${G};` : ""}">${cells.map(([c, w]) => `<div style="width:${w}px;flex:none;box-sizing:border-box;padding:0 10px;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden">${c}</div>`).join("")}</div>`;
const thd = (cols) => `<div style="display:flex;height:34px;align-items:center;background:${BG};font-size:12px;font-weight:500;color:${G}">${cols.map(([c, w]) => `<div style="width:${w}px;flex:none;box-sizing:border-box;padding:0 10px">${c}</div>`).join("")}</div>`;
const p33c03 = card("03", "여는 곳 — 줄 메뉴 · 선택 막대", "클래스 > 수강학생 표.", "줄 메뉴의 \"종료하기\"는 앱 그대로(아래 작은 글 \"오늘까지 · 내일부터 종료\"), 누르면 바로 끝내지 않고 이 창을 엶. 선택 막대도 같은 창.",
  well([
    st("줄 메뉴", menu([["copy", "복제", ""], ["end", "종료하기", "오늘까지 · 내일부터 종료", { hv: 1 }], ["swap", "다른 반으로 옮기기", "이전 수강 종료 + 새 수강", { new: 1 }], ["trash", "삭제", "휴지통으로", { sep: 1, red: 1 }]]), 260),
    st("선택 막대 — 3건", `<div style="width:220px;display:flex;flex-direction:column;gap:8px"><div style="height:40px;box-sizing:border-box;padding:0 12px;border-radius:10px;background:⟦값:회색-8⟧;color:#FFFFFF;display:flex;align-items:center;gap:12px;font-size:13px;white-space:nowrap"><b>3건 선택</b><span style="display:flex;align-items:center;gap:4px;color:#BFD0F5;font-weight:700">${ic("end", 14)}종료하기</span><span style="display:flex;align-items:center;gap:4px">${ic("trash", 14)}삭제</span></div>${note("메시지 발송은 등록 화면에서 뺌(앱 그대로).")}</div>`, 220),
  ].join("")) + ul([
    "앱 endEnr()는 지금 누르자마자 오늘로 넣음 → 이 창을 거쳐 고른 날로. 줄 메뉴 작은 글은 그대로 둠(기본값을 알려 주는 말).",
    "종료하기는 수강 중 · 예정 줄에만, 다른 반으로 옮기기는 수강 중 · 예정 · 휴원 줄에만(C-P34 03). 종료 줄에는 대신 \"다시 수강\"(종료일 비움)을 둘지는 앱 손시험 뒤에.",
  ]));

// ═════════ C-P34 다른 반으로 옮기기 ═════════
const moveDlg = (o) => dialog("다른 반으로 옮기기",
  who("김서연", "중2 수학 A반").replace("수강 중", "수강 중") +
  fld("새 반", o.newCls ? pickIn(o.newCls, { lead: csq(o.newCls), sub: CLS[o.newCls][3], open: o.openCls }) : pickIn("", { ph: "클래스 고르기", open: o.openCls })) +
  (o.pop ? `<div style="margin-top:-12px">${over(o.pop, 0, 4)}</div>` : "") +
  fld("새 반 첫 수업 날", `<span style="display:flex;gap:8px;align-items:center">${dIn(o.d || "2026.12.09", { err: o.err })}<span style="font-size:12px;color:${G};white-space:nowrap">${o.dsub == null ? "기본 내일" : o.dsub}</span></span>` + (o.err ? errLine(o.err) : ""), "날짜는 이것 하나") +
  (o.newCls && !o.err ? guide(o.g || `<b>중2 수학 A반 12월 8일(화)까지</b> · ${o.newCls} 12월 9일(수)부터`) : "") + (o.extra || ""),
  btn("취소", "line", { h: 36 }) + btn("옮기기", o.newCls && !o.err ? "pri" : "off", { h: 36 }), 440);
const p34c01 = card("01", "다른 반으로 옮기기 — 날짜 하나", "클래스 > 수강학생 줄 메뉴 · 등록 보조창 ··· 메뉴 · 학생 보조창 수강 탭 줄 메뉴.",
  "고르는 것은 새 반과 날짜 하나(새 반 첫 수업 날, 기본 내일). [옮기기] = 이전 수강 종료일 = 그 전날 + 새 수강(같은 학생 · 새 반 · 시작일 = 그날). 두 줄이 한 번에 생기고 한 번에 되돌림.",
  well([
    st("막 열림", moveDlg({}), 440),
    st("새 반 고르기 — 지금 반 흐림", moveDlg({ openCls: 1, pop: popBox(clsRow("중2 수학 A반", { dim: 1, right: enrolledR("지금 반") }) + clsRow("중3 수학 A반", { hv: 1 }) + clsRow("중2 영어 클리닉", { dim: 1, right: enrolledR("예정") }) + clsRow("고1 영어 독해반", { right: enrolledR("지난 수강") }), 398) }), 440),
    st("고른 뒤 — 안내 줄", moveDlg({ newCls: "중3 수학 A반", extra: `<div style="display:flex;flex-direction:column;gap:2px;font-size:12px;color:${G};line-height:1.6"><span>수강료(월) 320,000 → 340,000 · 이번 달 정산은 수강료 화면에서</span><span>담당 강사 같음(양가윤) · 요일 월 · 수 → 화 · 목</span></div>` }), 440),
    st("지난날 — 옛 반 출결이 있음", moveDlg({ newCls: "중3 수학 A반", d: "2026.12.01", dsub: "", g: "<b>중2 수학 A반 11월 30일(월)까지</b> · 중3 수학 A반 12월 1일(화)부터" , extra: guide("12월 1일 뒤 중2 수학 A반 출결 2건이 있습니다 · 지우지 않고 그대로 둡니다", { warn: 1 }) }), 440),
  ].join("")) + ul([
    "날짜 뜻 = \"새 반 첫 수업 날\". 옛 반 마지막 날은 그 전날로 저절로(안내 줄에 둘 다, 요일까지). 종료하기(C-P33)의 \"마지막 수업 날\"과 뜻이 달라 라벨을 꼭 붙임 — 기본값은 둘 다 \"오늘까지 옛 반\"이 되게(종료 = 오늘, 옮기기 = 내일).",
    "새 반 팝오버 = C-P32 02 그대로 + 지금 반을 \"지금 반\"으로 흐림. 고르면 아래에 달라지는 것 두 줄(수강료 · 강사 · 요일) — 같은 것은 \"같음\".",
    "[옮기기] 막힘 = 새 반을 안 고름 · 날짜가 이전 수강 시작일과 같거나 앞(그럴 땐 옮기기가 아니라 클래스를 고친 새 수강 — 오류 줄로 안내).",
  ]), true);

const p34c02 = card("02", "옮긴 뒤 — 두 줄 · 되돌리기", "클래스 > 수강학생 표 · 학생 보조창 수강 탭.",
  "옛 줄은 종료일이 들어가 (오늘 기준) 수강 중 → 종료, 새 줄은 시작일이 내일이라 예정. 두 줄을 잠깐 노랑으로 비춰 어디가 바뀌었는지 보여 주고, 토스트 되돌리기 한 번에 둘 다 원래대로.",
  well([
    st("등록 표 — 전체 탭", `<div style="width:1000px;background:#FFFFFF;border:1px solid ${LBD};border-radius:10px;overflow:hidden">${thd([["등록", 260], ["학생", 110], ["클래스", 170], ["시작일", 120], ["종료일", 120], ["상태", 110], ["수강료(월)", 110]])}${tr([["김서연 · 중2 수학 A반", 260], ["김서연", 110], [csq("중2 수학 A반") + "중2 수학 A반", 170], ["2026.03.02", 120], ["<b>2026.12.08</b>", 120], [stPill(ES("2026.03.02", "2026.12.08"), { h: 22 }), 110], ["320,000", 110]], { hl: 1 })}${tr([["김서연 · 중3 수학 A반", 260], ["김서연", 110], [csq("중3 수학 A반") + "중3 수학 A반", 170], ["<b>2026.12.09</b>", 120], ["", 120], [stPill(ES("2026.12.09", ""), { h: 22 }), 110], ["340,000", 110]], { hl: 1 })}${tr([["윤민준 · 중2 수학 A반", 260], ["윤민준", 110], [csq("중2 수학 A반") + "중2 수학 A반", 170], ["2026.03.02", 120], ["", 120], [stPill(ES("2026.03.02", ""), { h: 22 }), 110], ["320,000", 110]])}</div>`, 1000),
    st("토스트", `<div style="display:flex;flex-direction:column;gap:8px;width:400px">${toast("김서연 · 중3 수학 A반으로 옮김 · 12월 9일부터", "되돌리기").replace("width:340px", "width:400px")}${note("되돌리기 = 새 수강 지움 + 이전 수강 종료일을 원래 값(비움)으로. 토스트가 사라진 뒤에는 두 줄을 따로 고침.")}</div>`, 400),
    st("학생 보조창 수강 탭", `<div style="width:440px;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:12px;padding:12px 18px;display:flex;flex-direction:column;gap:2px">${secT("수강 2건")}${[["중3 수학 A반", "2026.12.09부터", ES("2026.12.09", "")], ["중2 수학 A반", "2026.03.02 - 2026.12.08", ES("2026.03.02", "2026.12.08")]].map(([c, d, s]) => `<div style="height:40px;display:flex;align-items:center;gap:8px;font-size:14px;border-top:1px solid ${LN}">${csq(c)}<span style="font-weight:500">${c}</span><span style="flex:1;font-size:12px;color:${G}">${d}</span>${stPill(s, { h: 22 })}</div>`).join("")}<div style="height:36px;display:flex;align-items:center;gap:6px;font-size:13px;color:${A};font-weight:500">${ic("plus", 14, A)}등록</div></div>`, 440),
  ].join("")) + ul([
    "옛 줄 종료일 = 오늘(12.08)이라 오늘은 아직 \"수강 중\", 내일 \"종료\"로 바뀜. 새 줄은 내일 \"예정\" → \"수강 중\". 학생 상태(재원)는 그대로 — 끊김 없이 이어지므로 퇴원으로 바뀌지 않음.",
    "두 줄 노랑 비춤 #FFFBEA 2초(C-P15 \"방금 바뀜\"과 같은 색) · 지금 탭에 안 보이는 줄이 있으면 토스트 앞에 \"전체 탭에서 보기\".",
    "서버 붙을 때: 두 줄을 한 번에(한 묶음) 저장 — 하나만 들어가면 둘 다 되돌림. 출결 · 보강 · 수강료 기록은 옮기지 않음(옛 반 기록은 이전 수강에 남음).",
  ]), true);

const p34c03 = card("03", "예정 등록은 옮기지 않고 바로 바꿈", "시작 전(예정 — 시작일 미정 포함) 등록의 ··· → 다른 반으로 옮기기.",
  "아직 시작 안 한 등록은 \"이전 수강 종료\"가 뜻이 없음 → 날짜 칸 없이 새 반만 고르고 같은 줄의 클래스를 바꿈(시작일 그대로). 줄이 하나 그대로.",
  well([
    st("예정 등록 — 날짜 칸 없음", dialog("다른 반으로 옮기기", `<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:8px;background:${BG};font-size:14px">${csq("중2 영어 클리닉")}<span style="font-weight:700">김서연</span><span style="color:${G}">·</span><span>중2 영어 클리닉</span><span style="flex:1"></span>${stPill(N.plan, { h: 22 })}</div>` + fld("새 반", pickIn("고1 영어 독해반", { lead: csq("고1 영어 독해반"), sub: "화 · 목 19:00" })) + guide("아직 시작 전이라 이 등록의 클래스만 바꿉니다 · 시작일 2026.12.14 그대로"), btn("취소", "line", { h: 36 }) + btn("바꾸기", "pri", { h: 36 }), 440), 440),
  ].join("")) + ul([
    "단추 글도 \"옮기기\" → \"바꾸기\". 토스트 \"김서연 · 고1 영어 독해반으로 바꿈 · 되돌리기\".",
    "시작일 미정 예정도 같음(휴원 중인 수강은 01처럼 옮김). 종료된 등록에는 이 메뉴가 없음(새로 등록).",
  ]));


// ---------- C-P31 = 앱에서 그대로 뜬 조각(tools/parts/p31/*.html, 대표 261214 "실제 앱 화면으로") ----------
// 앱 docs/app/enrstd.html(예시 데이터)을 1440×900으로 열어 상태를 만들고 그려진 DOM을 계산된 CSS 그대로 뜬 것(뜨는 법 = tools/parts/p37-save.cjs 켜고 snap.js의 SNAP). 옛 손그림 장은 부품 보기 '이전' 탭.
const css31 = new Map();
const S31 = (n) => {
  const h = L.fs.readFileSync(path.join(__dirname, "p31", n + ".html"), "utf8");
  return `<div class="p31" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css31.has(s2)) css31.set(s2, "q31-" + css31.size.toString(36)); return ` class="${css31.get(s2)}"`; }) + `</div>`;
};
const aside31 = (n) => `<div style="width:379px;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:12px;overflow:hidden">${S31("aside-head-" + n)}${S31("aside-" + n)}</div>`;
const row31 = (...xs) => `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">${xs.join("")}</div>`;
const r01 = card("01", "수강등록 창 — 학생 · 클래스 · 시작일 · 수강 시간", "클래스 > 수강학생 오른쪽 위 [수강등록].",
  "가운데에 뜨는 확인 창. 학생 · 클래스 고르기(앱 기본 선택 칸) + 수강 시작일(기본 오늘) + 수강 시간(클래스 시간표 줄이 둘 이상일 때만, 하나 이상 골라야 함). 아래 '이 일이 일으키는 것'에 정원 · 시간표 · 시작 상태를 미리 보여 주고, 막히면 [등록]이 흐려지고 이유가 아래 한 줄로 나옴.",
  well([
    st("처음 — 첫 학생 · 첫 클래스가 미리 골라져 있음", S31("dlg-empty")),
    st("정원이 찬 클래스를 고름 — 안내 줄이 '대기로 저장', 수강 시간은 아직 안 고름(등록 막힘)", S31("dlg-picked")),
    st("수강 시간 하나를 고름 — 정원이 찼으면 단추가 [대기로 저장]으로 바뀌고 켜짐", S31("dlg-ready")),
    st("이미 수강 중인 학생 · 클래스 — [등록] 막힘, 이유가 아래에", S31("dlg-dup")),
  ].join(""), false) + ul([
    "정원이 찬 클래스는 수강 시작일을 비운 대기로 저장(안내 줄에 정원 n/m명). 정원 여유가 있으면 [등록] · 시작일 오늘이면 수강 중, 앞날이면 예정.",
    "저장 = 공용 수강 저장(hada-v3-enr)에 줄 하나. 수강 시작일 · 상태는 날짜로 계산(수강 중 · 예정).",
    "근거: tools/menus/class/enr-extra.js(수강등록 창 선언 · 수강 시간 · 정원).",
  ]), true);
const r02 = card("02", "저장된 등록 — 오른쪽 보조창 · 상태 꼬리표", "클래스 > 수강학생 줄을 누를 때.",
  "머리에 학생 이름 + 상태 꼬리표(수강 중 · 예정 · 수강 종료) · 한 줄 요약. 기본 정보 칸(클래스 · 수강 시작일 · 수강 종료일 · 수강 시간 · 수강 종료 사유)은 그 자리에서 고침. 아래 '이 등록이 일으키는 것'과 [수강 종료] · [수강 시작] 단추.",
  well([
    st("수강 중", aside31("on")),
    st("예정 — 수강 시작일이 앞날", aside31("plan")),
    st("대기 — 수강 시작일 비움(정원이 찼을 때 · 시작 단추가 보임)", aside31("wait")),
    st("수강 종료 — 수강 종료일이 지남", aside31("end")),
  ].join(""), false) + ul([
    "상태는 저장하지 않고 날짜로 계산(수강 시작일 · 수강 종료일 · 휴원 기간).",
    "휴원 꼬리표는 예시 데이터에 휴원 줄이 없어 뜨지 못함(앱 값에는 있음 — 아래 '앱에 없음' 참고).",
  ]), true);
const r03 = card("03", "상태 거르기", "수강학생 도구 줄 [상태 ○○ 외 ○].",
  "수강 중 · 휴원 · 예정 · 수강 종료를 체크로 고름(오른쪽 숫자 = 줄 수). 처음은 수강 종료만 빠진 상태.",
  well(st("상태 팝오버", S31("state-filter")), false), true);
const r04 = card("04", "앱에 없음 — 옛 설계에 있던 것", "이 장을 앱 화면으로 바꾸며 뺀 그림.",
  "옛 손그림 설계에만 있고 지금 앱에는 없는 것. 앱이 기준이라 다시 그리지 않음(옛 장은 부품 보기 '이전' 탭).",
  well(`<div style="font-size:14px;line-height:1.7;color:#47453F">보조창으로 여는 새 등록 · 수강 종료일 칸이 있는 등록 폼 · 학생 · 클래스 찾기 팝오버(앱은 기본 선택 칸) · 시작일 미정 안내 글 · 휴원 꼬리표 그림(예시 데이터에 없음)</div>`, false), true);

const TL = require("./sheet-tail.cjs");
const tl31 = TL.tail({ id: "C-P31", no: ["05", "06"], title: "수강등록 창(enrAddDecl) · 수강 상태(enrState)",
  sources: ["tools/menus/class/enr-extra.js — 수강학생 덧붙임(enrAddDecl · enrBtns · plRowMenu · enrPatch · enrCap · enrSlotsOf)", "tools/menus/parts/val-lib.js — ENR()(상태 이름 4가지) · enrState(s, e, pz, day)", "tools/menus/parts/enr-terms.cjs · stu-judge.cjs — 위 val-lib 줄을 사본 없이 읽는 노드 쪽 통로(이 시트 견본이 씀)"],
  check: [{ file: "tools/menus/class/enr-extra.js" }, { file: "tools/menus/parts/shared-win-lib.js" }, { file: "tools/menus/parts/val-lib.js" }],
  note: "앱은 새 수강을 확인 창(수강등록)으로 받음 — 학생 · 클래스 · 수강 시작일 · 수강 시간. 저장 줄은 공용 저장 hada-v3-enr의 lx.bx. 수강 종료일(c2)은 저장된 줄에서 날짜로 고침(enrPatch). 상태는 저장하지 않고 날짜로 계산(enrState).",
  notAvail: ["시트의 '보조창'에서 수강 종료일을 같이 적는 칸 — 앱 수강등록 창은 수강 시작일만 받음(종료일은 저장된 줄에서)", "(?) 도움말 · 시작일 미정 안내 글은 앱이 값으로 받지 않음"],
  vals: [
    ["stu", "글", "\"학생 이름\"", "수강등록 창 학생 칸(고르기). 목록 = 학생 표(stuIdx). 기본 첫 학생"],
    ["cls", "글", "\"클래스 열쇠\"", "수강등록 창 클래스 칸(고르기). 화면에는 지금 이름(clsNm), 저장에는 열쇠. 같은 학생이 같은 반에 수강 중이면 등록 막힘"],
    ["day", "날짜", "\"2026-12-08\"", "수강 시작일. 기본 오늘. 정원이 찼으면 비움 = 대기로 저장(수강 시작일 비움)"],
    ["slots", "글(쉼표)", "\"t1,t2\"", "수강 시간(클래스 시간표 줄 열쇠). 기본 전체. 줄이 둘 이상일 때만 칸이 나오고 하나 이상 골라야 함"],
    ["c1", "날짜", "\"2026.03.02\"", "저장된 줄의 수강 시작일. 비움/오늘 뒤 → 예정"],
    ["c2", "날짜", "\"2026.12.08\"", "저장된 줄의 수강 종료일(저장 열쇠 '퇴원일'). 지나면 수강 종료"],
    ["pz", "목록", "[{ from, to, why }]", "휴원 기간들(enrollment_pauses). from~to 안이면 휴원. to 비움 = 복귀 미정"],
    ["enrState", "함수", "enrState(s, e, pz, day)", "상태 계산: 시작일 없음/뒤 → 예정 · 종료일 지남 → 수강 종료 · 휴원 기간 안 → 휴원 · 그 밖 수강 중(day 기본 오늘)"],
    ["ENR", "함수", "ENR() → { on, plan, hold, pause, end }", "수강 상태 이름: 수강 중 · 예정 · 보류 · 휴원 · 수강 종료(옛 이름 종료 · 퇴원 · 끝남은 수강 종료로 읽음)"],
    ["cp", "묶음", "{ cap, fee, n }", "클래스 정원 · 수강료 · 수강 중 수(공용 저장 hada-v3-clscap). 정원이 찼으면 '대기로 저장', 안내 줄에 정원 n → n+1"],
  ] });
const tl32 = TL.tail({ id: "C-P32", no: ["04", "05"], title: "학생 · 클래스 고르기 값(수강등록 창 sel 칸 · plOpts)",
  sources: ["tools/menus/class/enr-extra.js — 수강학생 덧붙임(enrAddDecl · enrBtns · plRowMenu · enrPatch · enrCap · enrSlotsOf)"],
  check: [{ file: "tools/menus/class/enr-extra.js" }, { file: "tools/menus/parts/shared-win-lib.js" }],
  note: "앱은 두 고르기를 확인 창의 고르기 칸(kind 'sel')으로 줌 — 칸 하나가 { id, label, kind, v, opts: [{ v, t }] }. 표의 칸 입력창은 plOpts(칸 이름)가 같은 목록을 돌려줌.",
  notAvail: ["찾기 입력 · 최근 목록 · 이미 등록된 클래스 흐림(지금 반 · 예정 · 지난 수강 꼬리표) — enr-extra.js 값에 없음. 앱은 이미 같은 반에 수강 중이면 [등록]만 막고 이유를 보임"],
  vals: [
    ["id", "글", "\"stu\" | \"cls\"", "고르기 칸 열쇠: 학생 = stu, 클래스 = cls"],
    ["label", "글", "\"학생\"", "칸 이름(학생 · 클래스)"],
    ["kind", "글", "\"sel\"", "칸 종류. 고르기 = sel(수강 시간은 multi, 날짜는 date)"],
    ["v", "글", "\"학생 이름\"", "지금 고른 값. 처음엔 목록 첫 값(비면 '학생을 골라 주세요' · '클래스를 골라 주세요')"],
    ["opts", "목록", "[{ v, t }]", "고를 값 목록. v = 저장 값, t = 보이는 글. 학생 = stuIdx() 값, 클래스 = clsNames() 열쇠 · 보이는 글은 clsNm(열쇠)"],
    ["plOpts", "함수", "plOpts(\"클래스\" | \"학생\" | \"수강 종료 사유\")", "표 칸 입력창 목록. 클래스 = 클래스 이름들, 학생 = 새로 만든 줄의 학생 + 학생 표, 사유 = 닫힌 목록 withdraw_reason 사용 중인 값"],
    ["busy", "묶음", "수강 중 · 예정 줄 하나", "같은 학생 × 같은 클래스에 종료 아닌 줄이 있으면 등록 막힘: \"○○은(는) 이미 ○○에 수강 중입니다\""],
  ] });
const tl33 = TL.tail({ id: "C-P33", no: ["04", "05"], title: "종료하기 확인 창(enrBtns · plRowMenu)",
  sources: ["tools/menus/class/enr-extra.js — 수강학생 덧붙임(enrAddDecl · enrBtns · plRowMenu · enrPatch · enrCap · enrSlotsOf)"],
  check: [{ file: "tools/menus/class/enr-extra.js" }, { file: "tools/menus/parts/shared-win-lib.js" }, { file: "tools/menus/parts/val-lib.js" }],
  note: "앱 종료하기 창(공용 shared-win-lib winEnd)은 수강 종료일 칸(처음 = 오늘 = 오늘이 마지막 수업 날, 다음 날부터 출결 명단에서 빠짐)과 종료 사유(선택) 칸을 가짐. 보조창 단추가 같은 enrPatch로 저장(줄 메뉴 [수강 종료]는 오늘 고정 그대로). 확인 창 선언 모양은 아래.",
  notAvail: ["여러 건 종료(선택 막대 \"종료하기\") — enr-extra.js에 없음(여러 건은 일괄 이월 하나뿐)"],
  vals: [
    ["r", "묶음", "{ name, c0, status, wait }", "종료할 수강 줄. status가 수강 중 · 예정 · 휴원일 때만 종료하기가 보임. wait(시작일 비움)은 '수강 시작'이 대신 보임"],
    ["id", "글", "\"end\"", "단추 열쇠(보조창 단추줄). 종류 tone: plain"],
    ["title", "글", "ENR().end", "확인 창 제목 = 수강 종료"],
    ["day · why", "글", "\"2026-12-14\" · \"\"", "수강 종료일(처음 = 오늘) · 종료 사유(선택). 창 틀은 shared-win-lib winEnd"],
    ["lines", "목록", "[{ t, s? }]", "'이 일이 일으키는 것' 줄들: 오늘이 마지막 수업 날 · 내일부터 출결 명단에서 빠짐 · 다른 수강 중 등록이 없으면 퇴원 후보로 안내"],
    ["warn", "글", "\"이미 쌓인 출결·수강료 기록은 그대로 남습니다\"", "확인 창 경고 한 줄(기록은 지우지 않음)"],
    ["okT", "글", "ENR().end", "확인 단추 글 = 수강 종료"],
    ["c2", "날짜", "today()", "저장되는 값: 수강 종료일(저장 열쇠 '퇴원일')을 오늘로. 알림 \"○○ · 수강 종료일을 오늘로 정했습니다\"(되돌리기 가능)"],
    ["enrPatch", "함수", "enrPatch(r, { c2: 오늘 }, msg)", "줄 한 군데 고치고 알림 + 되돌리기. 줄 메뉴 · 보조창 단추가 같이 씀"],
  ] });
const tl34 = TL.tail({ id: "C-P34", no: ["04", "05"], title: "다른 반으로 옮기기 — 앱 원본 없음(수강 줄 값으로)",
  sources: ["tools/menus/class/enr-extra.js — 수강학생 덧붙임(enrAddDecl · enrBtns · plRowMenu · enrPatch · enrCap · enrSlotsOf)", "tools/menus/class/enr-extra.js — ttCpPrev(st)(전날 계산, 일괄 이월이 씀) · enrHistEm(반 이동 이력 읽기)"],
  check: [{ file: "tools/menus/class/enr-extra.js" }, { file: "tools/menus/parts/shared-win-lib.js" }, { file: "tools/parts/gen-p31.cjs" }],
  note: "옮기기 창은 앱에 아직 없음. 이 시트 규칙: 고르는 것은 새 반과 새 반 첫 수업 날 하나. [옮기기] = 이전 수강 종료일을 그 전날로 + 새 수강(같은 학생 · 새 반 · 시작일 = 그날). 아래 값은 그 두 줄이 쓰는 앱의 수강 줄 칸이며, 새 반 · 날짜 두 값 이름은 이 시트(gen-p31)의 규칙.",
  notAvail: ["다른 반으로 옮기기 창(새 반 · 첫 수업 날 · 지난날 경고) — 앱에 아직 없음. 앱은 이력에서 '종료 후 3일 안에 다른 반 시작'을 '반 이동'으로 읽기만 하고, 같은 반 이어가기는 일괄 이월(enrcarry)"],
  vals: [
    ["newCls", "글", "\"클래스 열쇠\"", "(시트 규칙) 새 반. 지금 반은 흐려 못 고름(C-P32 02)"],
    ["d", "날짜", "\"2026-12-09\"", "(시트 규칙) 새 반 첫 수업 날, 기본 내일. 옛 반 마지막 날 = 그 전날로 저절로"],
    ["c0", "글", "\"클래스 열쇠\"", "수강 줄의 클래스 칸. 시작 전(예정) 등록은 이 칸만 새 반으로 바꾸고 줄을 늘리지 않음(시트 03)"],
    ["c1", "날짜", "\"2026.12.09\"", "새 줄의 수강 시작일 = 첫 수업 날. 예정 줄은 시작일 그대로"],
    ["c2", "날짜", "\"2026.12.08\"", "이전 줄의 수강 종료일(저장 열쇠 '퇴원일') = 첫 수업 날의 전날"],
    ["ttCpPrev", "함수", "ttCpPrev(\"2026-12-09\")", "그 날의 전날(YYYY-MM-DD)을 돌려줌 — 일괄 이월이 옛 수강 종료일을 정하는 데 씀"],
    ["enrPatch", "함수", "enrPatch(r, patch, msg)", "줄 한 군데 고치기 + 알림 + 되돌리기(옛 줄 종료일 쪽에 쓸 수 있음)"],
  ] });

const jobs = [
  ["C-P31-enroll-aside-parts.dc.html", "C-P31 · 등록 보조창", "C-P31 · 수강등록 창 · 저장된 등록 보조창 — 앱 화면 그대로", "클래스 > 수강학생의 수강등록 창 · 저장된 등록 보조창(앱 docs/app/enrstd.html에서 뜬 그림). 칸 수정 C-P27 · 날짜 C-P19 · 고르기 팝오버 C-P32. 예시 데이터만 사용(그림은 앱을 연 날 기준).", [r01, r02, r03, r04, tl31], 5050],
  ["C-P32-enroll-pickers-parts.dc.html", "C-P32 · 학생 고르기 · 클래스 고르기", "C-P32 · 학생 고르기 · 클래스 고르기 팝오버 — 찾기 + 최근 · 이미 등록된 클래스 흐리게", "등록 보조창 · 학생 보조창 수강 탭 · 다른 반으로 옮기기에서 쓰는 한 개 고르기 팝오버(과제 261207 log ⓑ). 틀은 C-P27 04 · 05. " + SUBNOTE, [p32c01, p32c02, p32c03, tl32], 2300],
  ["C-P33-enroll-end-parts.dc.html", "C-P33 · 종료하기 확인", "C-P33 · 종료하기 확인 — 마지막 수업 날 하나 · 기본 오늘", "클래스 > 수강학생 줄 메뉴 · 선택 막대 · 보조창 ··· 메뉴의 \"종료하기\"(과제 261207 log ⓒ, 앱 menuItems \"오늘까지 · 내일부터 종료\"). " + SUBNOTE, [p33c01, p33c02, p33c03, tl33], 2700],
  ["C-P34-enroll-move-parts.dc.html", "C-P34 · 다른 반으로 옮기기", "C-P34 · 다른 반으로 옮기기 — 이전 수강 종료 + 새 수강, 날짜 하나", "클래스 > 수강학생 줄 메뉴 · 보조창 ··· 메뉴(과제 261207 log ⓓ). 새 반 고르기는 C-P32 02. " + SUBNOTE, [p34c01, p34c02, p34c03, tl34], 2820],
];
const RESET31 = ":where(.p31) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
jobs.forEach(([f, , head, sub, cards, h], i) => {
  let out = page(head.split(" — ")[0], head, sub, cards.join("\n"), H[i] || h);
  if (f.startsWith("C-P31")) { const st31 = RESET31 + "\n" + [...css31].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n"); out = out.replace("</style>\n</helmet>", st31 + "\n</style>\n</helmet>"); }
  L.fs.writeFileSync(path.join(OUT, f), out); console.log("ok", f);
});
