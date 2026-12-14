// node gen-p06.cjs <out> [높이] — C-P06 차트 · 피드 부품 (261213 "손그림이 아니라 실제 앱 부품에서 그리기")
// 앱이 피드 · 차트를 그리는 부품 원본 tools/parts/tpl/feed-view · chart-note · card-chart(.html, DC 템플릿)를 **복사하지 않고 읽어서** 예시 값으로 그린다 —
// 템플릿이 바뀌면 이 생성기를 다시 돌리면 장이 따라옴(rebuild --check의 gen-p-check가 대조). 차트 카드 머리 · 틀은 card-frame · card-edit · card-num · card-rows(C-P07이 그리는 쪽)를 같이 읽어 감쌈.
// 값 규격 = 엔진 feedView · fdCmVals · chartCard(tools/menus/parts/chartfeed-lib.js)가 만드는 값. 이 함수들은 엔진 인스턴스(명세 · 상태)가 있어야 돌아서 직접 부를 수 없음
//   → 코드를 읽어 **같은 꼴로 손으로 만든 예시**를 씀(사람 이름은 예시). 댓글 글 조각(frParts) · 리액션(frRxT)은 틀 쪽(Full) 코드라 같은 꼴로 만듦.
// 피드 모양 CSS(.fd-*)는 엔진 조각 core/01-markup.txt에서 읽어 옴(손으로 안 씀) · 본문 편집기는 tools/editor/hada-doc.js를 그대로 실음.
// 이전 손그림 판 = project/FeedParts.dc.html(보관, 부품 보기 '이전' 탭).
const fs = require("fs"), path = require("path");
const T = path.join(__dirname, "tpl"), root = path.join(__dirname, "..", "..");
const V = require("./values/values.json").색, C = (n) => { if (!V[n]) throw new Error("값 이름 없음: " + n); return V[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rd = (n) => fs.readFileSync(path.join(T, n + ".html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, k) => C(k));   // 값 이름표는 그릴 때 값으로
const FEED = rd("feed-view"), CN = rd("chart-note"), CC = rd("card-chart"), FR = rd("card-frame"), ED = rd("card-edit"), NU = rd("card-num"), RO = rd("card-rows");
const CNL = CN.split("\n"), CN_NOTE = CNL[0], CN_SEC = CNL[1], CN_OPEN = CNL.slice(2).join("\n");   // 한 줄씩: 안내 상자 · 섹션 글 · 차트 바깥 틀 열기(아래 카드 틀이 이어지고 끝에서 닫음)
const CSS = fs.readFileSync(path.join(root, "tools/menus/parts/core/01-markup.txt"), "utf8").split("\n").filter((l) => /^(\.fd-|@container \(max-width:[^)]*\)\{\.fd-|\.chb\{|\.chb:hover::after|\.chh:hover|\.chdg)/.test(l)).join("\n");
const HADADOC = fs.readFileSync(path.join(root, "tools/editor/hada-doc.js"), "utf8").replace(/<\/script/gi, "<\\/script");
const TPLS = { "feed-view": FEED, "chart-note": CN, "card-chart": CC };

const TOP = /^(fd[A-Z][A-Za-z0-9]*|cardsPb|accent|chartNote(On)?|secOn|secList|chOn|chBg|chOuter|chGrid|chCards)$/;
const put = (tpl, P) => tpl.replace(/\{\{(\s*!?\s*)([A-Za-z][A-Za-z0-9]*)/g, (m, a, n) => (TOP.test(n) ? "{{" + a + P + n : m));
const NOOP = () => {};
const VALS = {}, REAL = {};
const INK = C("회색-9"), SUB = C("회색-6"), LINE = C("회색-2"), ACC = C("파랑-7"), ACCB = C("파랑-2");

// ── 예시 값 ──
const AVC = { A: [C("파랑-2"), C("파랑-7.2")], B: [C("초록-2"), C("초록-6")], C: [C("주황-2"), C("주황-7")], D: [C("보라-2"), C("보라-7")] };
const av = (w) => { const k = w === "예시 원장" ? "A" : w === "예시 강사 A" ? "B" : w === "예시 직원 C" ? "C" : "D"; return AVC[k]; };
const parts = (t) => t.split(/(@\S+)/).filter(Boolean).map((x) => ({ text: x, style: /^@/.test(x) ? "color:" + ACC + ";font-weight:600" : "" }));   // frParts와 같은 꼴: 멘션만 강조색
const RXT = [{ d: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z", ic: C("빨강-5"), tint: C("빨강-2"), label: "좋아요" }, { d: "M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3", ic: C("파랑-7.2"), tint: C("파랑-2"), label: "고마워요" }, { d: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3", ic: C("초록-6"), tint: C("초록-2"), label: "확인했어요" }];
const cm = (o) => { const a = av(o.who); return Object.assign({ key: "k" + o.who, who: o.who, ini: o.who.replace("예시 ", "").slice(0, 1), abg: a[0], aink: a[1], at: o.at, parts: parts(o.text || ""), txtOn: !!o.text, indent: o.re ? "30px" : "0", atts: (o.att || []).map((x) => ({ name: x, meta: "파일 · 240KB", photo: false, tbg: C("회색-2") })), attOn: !!(o.att && o.att.length), rxs: (o.rx || []).map((i) => ({ d: RXT[i].d, ic: RXT[i].ic, bg: RXT[i].tint, n: 1, label: RXT[i].label + " 1명", tog: NOOP })), rpOn: !!o.rp, rpick: RXT.map((t) => ({ d: t.d, label: t.label, ink: t.ic, bg: "transparent", pick: NOOP })), doRx: NOOP, reOn: !o.re, doRe: NOOP, resOn: !o.re, resT: o.done ? "다시 열기" : "해결", resInk: o.done ? C("회색-8") : C("초록-6"), doRes: NOOP, reN: o.reN || "", col: false, full: true, done: !!o.done, expand: NOOP }, {}); };
const colRow = (who, text, n) => ({ key: "c" + who, col: true, full: false, colTxt: who + " · " + text, colN: n, expand: NOOP });
const ppl = (names) => names.map((w) => ({ ini: w.replace("예시 ", "").slice(0, 1), abg: av(w)[0], aink: av(w)[1], who: w }));
const CMV = (o) => Object.assign({ cmN: "", cmHas: false, cmShowCms: false, cmRows: [], cmPpl: [], cmMore: false, cmMoreT: "", cmOpen: false, cmT: "", cmMoreGo: NOOP, cmAria: "댓글 달기", cmOff: true, cmTog: NOOP, cmIn: NOOP, cmKey: NOOP, cmSend: NOOP, cmStop: NOOP, cmReOn: false, cmReT: "", cmReX: NOOP, cmSugOn: false, cmSug: [], cmAttOn: false, cmAtt: [], cmPlusOn: false, cmPlus: NOOP, cmPhoto: NOOP, cmFile: NOOP, cmAt: NOOP, cmChat: NOOP }, o);
const ICON_PEN = "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", ICON_BELL = "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0";
const chipP = (t, bg, ink) => ({ a: t, t, chipOn: true, txtOn: false, stuOn: false, meta: "", ppOn: false, pp: [], clsOn: false, cdot: "", cbg: bg, cink: ink });
const txtP = (t) => ({ a: t, t, chipOn: false, txtOn: true, stuOn: false, meta: "", ppOn: false, pp: [], clsOn: false, cdot: "", cbg: "", cink: "" });
const stuP = (t, meta) => ({ a: t, t, chipOn: false, txtOn: false, stuOn: true, meta, ppOn: false, pp: [], clsOn: false, cdot: "", cbg: "", cink: "" });
const clsP = (t, dot) => ({ a: t, t, chipOn: false, txtOn: false, stuOn: false, meta: "", ppOn: false, pp: [], clsOn: true, cdot: dot, cbg: "", cink: "" });
let k0 = 0;
const post = (o) => { const a = av(o.by); return Object.assign({ rsk: "p" + (++k0), actS: "0", pick: NOOP, byOn: true, ini: o.by.replace("예시 ", "").slice(0, 1), abg: a[0], aink: a[1], ic: { can: false, bg: o.icbg || C("파랑-2"), ink: o.icink || C("파랑-7.2"), cur: "default", dOn: true, d: o.pin ? ICON_BELL : ICON_PEN, tOn: false, t: "", imgOn: false, img: "" }, icPick: NOOP, icTip: "", by: o.by, at: o.at, metaOn: true, st: "", stOn: false, sbg: C("회색-2"), sink: C("회색-8"),
  title: o.title, pinOn: !!o.pin, edOn: false, tDsp: "flex", edTi: o.title, edStop: NOOP, edTiIn: NOOP, edDocIn: NOOP, edKey: NOOP, edSave: NOOP, edCancel: NOOP, bodyOn: true, bodyDoc: JSON.stringify([{ t: "p", h: o.body }]), props: o.props || [], propsOn: !!(o.props && o.props.length), propsMoreOn: false, propsMore: "" }, CMV(o.cm || {}), o.ex || {}); };
const feedV = (o) => Object.assign({ fdOn: true, cardsPb: 0, accent: ACC, fdNoun: "공지", fdPinOn: false, fdPinCards: [], fdWOff: true, fdOpen: NOOP, fdOpenKey: NOOP, fdIcTip: "", fdIcPick: NOOP, fdIcBg: C("파랑-2"), fdIcInk: C("파랑-7.2"), fdIcCur: "default", fdIcD: ICON_PEN, fdPh: "새 공지를 남겨 보세요", fdWOn: false, fdEngage: NOOP, fdTi: "", fdTiIn: NOOP, fdTiKey: NOOP, fdMe: "예시 원장", fdMeIni: "원", fdSts: [], fdAtNow: "2026.12.09 10:30", fdDocV: "[]", fdPhOpen: "내용을 입력하세요", fdDocIn: NOOP, fdBodyIn: NOOP, fdKey: NOOP, fdHintOn: true, fdClose: NOOP, fdNoPost: true, fdPostTip: "제목을 쓰면 게시할 수 있습니다", fdPost: NOOP, fdCards: [], fdNone: false, fdNoneT: "" }, o);

const P1 = post({ by: "예시 원장", at: "2026.12.08 (어제)", title: "12월 학부모 상담 주간 안내", body: "12월 16일부터 한 주간 학부모 상담을 진행합니다. 상담 가능 시간은 첨부 파일을 확인해 주세요.", pin: true, props: [chipP("안내", C("파랑-2"), C("파랑-7.2")), txtP("예시 강사 A")],
  cm: CMV({ cmN: "3", cmHas: true, cmPpl: ppl(["예시 강사 A", "예시 직원 C"]), cmAria: "댓글 3개" }) });
const P2 = post({ by: "예시 직원 C", at: "2026.12.07 (2일 전)", title: "수강료 정산 일정 변경", body: "이번 달 수강료 정산은 12월 12일(금)로 변경합니다. 청구 확정 전에 출결을 확인해 주세요.", icbg: C("주황-2"), icink: C("주황-7"), props: [chipP("행정", C("보라-2"), C("보라-7")), stuP("예시 학생 A", "예시중 2학년"), clsP("중2 수학 A반", C("초록-5"))], ex: { propsMoreOn: true, propsMore: "+2" } });
const P3 = post({ by: "예시 강사 A", at: "2026.12.05 (4일 전)", title: "중2 수학 기말 대비 자료 공유", body: "단원별 정리본을 올렸습니다. <b>숙제</b>는 정리본 3쪽까지입니다.", icbg: C("초록-2"), icink: C("초록-6"), cm: CMV({ cmN: "1", cmHas: true, cmPpl: ppl(["예시 원장"]), cmAria: "댓글 1개" }) });

const NEW = (o) => Object.assign({ fdWOff: false, fdWOn: true, fdTi: "12월 방학 특강 안내", fdSts: [{ label: "안내", on: "true", bg: ACCB, ink: ACC, wt: 700, pick: NOOP }, { label: "행정", on: "false", bg: C("회색-2"), ink: SUB, wt: 500, pick: NOOP }, { label: "행사", on: "false", bg: C("회색-2"), ink: SUB, wt: 500, pick: NOOP }], fdDocV: JSON.stringify([{ t: "p", h: "방학 특강 신청을 받습니다." }]), fdHintOn: false, fdNoPost: false, fdPostTip: "게시 (Ctrl+Enter)" }, o || {});

// 댓글 펼침 글
const thread = CMV({ cmN: "4", cmHas: true, cmShowCms: true, cmOpen: true, cmPpl: ppl(["예시 강사 A", "예시 직원 C", "예시 원장"]), cmAria: "댓글 4개", cmMore: true, cmMoreT: "이전 댓글 1개 더 보기",
  cmRows: [colRow("예시 직원 C", "시간표 확인했습니다", "답글 1개"), cm({ who: "예시 강사 A", at: "오늘 오후 2:40", text: "수요일 16:00 이후로 가능합니다.", att: ["상담-가능-시간.pdf"], rx: [0], reN: "답글 1개" }), cm({ who: "예시 직원 C", at: "오늘 오후 3:02", text: "확인했습니다. @예시 강사 A 시간표에 반영해 둘게요.", re: true }), cm({ who: "예시 원장", at: "오늘 오후 3:10", text: "좋습니다. 진행해 주세요.", rp: true, rx: [1, 2] })] });
const THREAD_POST = post({ by: "예시 원장", at: "2026.12.08 (어제)", title: "12월 학부모 상담 주간 안내", body: "12월 16일부터 한 주간 학부모 상담을 진행합니다. 상담 가능 시간은 첨부 파일을 확인해 주세요.", pin: true, props: [chipP("안내", C("파랑-2"), C("파랑-7.2"))], cm: thread });
const INPUT_POST = post({ by: "예시 원장", at: "2026.12.08 (어제)", title: "12월 학부모 상담 주간 안내", body: "12월 16일부터 한 주간 학부모 상담을 진행합니다.", cm: CMV({ cmN: "1", cmHas: true, cmShowCms: true, cmOpen: true, cmPpl: ppl(["예시 강사 A"]), cmRows: [cm({ who: "예시 강사 A", at: "오늘 오후 2:40", text: "수요일 16:00 이후로 가능합니다." })], cmReOn: true, cmReT: "예시 강사 A님에게 답글", cmT: "@예시", cmOff: false, cmSugOn: true, cmSug: [{ bg: C("파랑-2"), ink: C("파랑-7.2"), radius: "6px", mark: "강", name: "예시 강사 A", kind: "직원", pick: NOOP }, { bg: C("초록-2"), ink: C("초록-6"), radius: "6px", mark: "학", name: "예시 학생 A", kind: "학생", pick: NOOP }], cmAttOn: true, cmAtt: [{ name: "자료-1.pdf", x: NOOP }], cmPlusOn: true }) });
const EDIT_POST = post({ by: "예시 원장", at: "2026.12.08 (어제)", title: "12월 학부모 상담 주간 안내", body: "12월 16일부터 한 주간 학부모 상담을 진행합니다.", ex: { edOn: true, tDsp: "none", metaOn: false, bodyOn: false } });

// ── 차트 카드 값(C-P07과 같은 꼴 — chartCard가 만드는 값) ──
const leg = (c, t) => ({ c, t, on: true, cur: "pointer", op: 1, td: "none", tip: t + " 보이기·감추기" });
const pk = (t) => ({ label: t, on: false, bg: C("회색-1"), ink: C("회색-8") });
const on = (t) => ({ label: t, on: true, bg: ACCB, ink: ACC });
const card0 = { id: "c", dk: "", dsp: "", cs: "", numOn: false, numOff: true, chPop: false, chGearOn: true, chGear: null, chGearBg: C("회색-1"), chVsOn: true, chVs: [], chLeg: [], chSub: "", chT: "", edOn: false, lsOn: false, tbOn: false, moreOn: false, wkOn: false, nGear: false, nOpen: false };
const seg = (f, c, rad, tip) => ({ f, c, bt: "0", rad, tip });
const colB = (i, n, hs, cs, lab) => ({ x0: (i * 100) / n, w: 100 / n, ct: 10, cb: 0, al: "flex-end", labOn: true, lab, lbs: "calc(" + hs.reduce((a, b) => a + b, 0) + "% + 4px)", bars: [{ h: hs.reduce((a, b) => a + b, 0), fd: "column-reverse", op: 1, segs: hs.map((h, k) => seg(h, cs[k], k === hs.length - 1 ? "4px 4px 0 0" : "0", lab + " " + (k ? "결석" : "출석") + " " + h)) }] });
const MON = ["9월", "10월", "11월", "12월"];
const TICKS = [{ t: "100", b: 100, c: LINE }, { t: "50", b: 50, c: LINE }, { t: "0", b: 0, c: C("회색-3") }];
const cBar = Object.assign({}, card0, { id: "c1", chT: "월별 출석 · 결석", chSub: "최근 4달", chLeg: [leg(C("파랑-4"), "출석"), leg(C("회색-4"), "결석")], chVs: [on("막대"), pk("가로"), pk("선")], chIsCol: true, chBw: "56%", chTicks: TICKS, chCols: [[78, 12], [84, 9], [80, 11], [88, 6]].map((h, i) => colB(i, 4, h, [C("파랑-4"), C("회색-4")], MON[i])), chX: MON.map((t, i) => ({ on: true, t, l: 12.5 + i * 25 })), chLines: [], chDots: [], chLabs: [] });
const cHbar = Object.assign({}, card0, { id: "c2", chT: "반별 출석률", chSub: "이번 달", chVs: [pk("막대"), on("가로"), pk("선")], chIsH: true, chH: [["중2 수학 A반", "12명", "96%", 96], ["초등 영어", "9명", "91%", 91], ["고1 국어", "7명", "88%", 88]].map(([t, v, p, w]) => ({ t, v, p, op: 1, tip: t + " " + p, segs: [{ w, c: C("파랑-4") }] })) });
const LP = [[125, 300], [375, 220], [625, 260], [875, 140]];
const cLine = Object.assign({}, card0, { id: "c3", chT: "월별 평균 출석률", chSub: "최근 4달", chVs: [pk("막대"), pk("가로"), on("선")], chIsCol: true, chBw: "56%", chTicks: TICKS, chCols: [], chX: MON.map((t, i) => ({ on: true, t, l: 12.5 + i * 25 })), chLines: [{ pts: LP.map((p) => p.join(",")).join(" "), c: C("파랑-4") }], chDots: LP.map((p, i) => ({ tip: MON[i] + " " + [92, 94, 93, 97][i] + "%", pick: NOOP, l: p[0] / 10, b: (1000 - p[1]) / 10, s: 8, c: C("파랑-4"), op: 1 })), chLabs: LP.map((p, i) => ({ l: p[0] / 10, b: (1000 - p[1]) / 10, t: [92, 94, 93, 97][i] + "%" })), chLeg: [leg(C("파랑-4"), "출석률")] });
const cNone = Object.assign({}, card0, { id: "c4", chT: "반별 출석률", chSub: "이번 달", chVs: [on("막대"), pk("가로"), pk("선")], chNone: true, chNoneT: "보여 줄 값이 없습니다 — 차트 설정에서 가로 · 세로 칸을 고르세요", chIsCol: false });
const chartV = (card) => ({ chOn: true, chOuter: "flex:1;min-height:0;display:flex;flex-direction:column;padding-bottom:24px", chBg: NOOP, chGrid: "display:grid;grid-template-columns:480px;width:480px;", chCards: [card] });

// ── 장면 · 카드 ──
const W = 700, cards = [];
const pageCard = (no, title, note, body) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:700">${title}</span></div><div style="font-size:13px;line-height:1.7;color:${C("회색-8")}">${note}</div>${body}</section>`;
const card = (no, title, note, body) => cards.push(pageCard(no, title, note, body));
const box = (id, tpl, v, o) => { o = o || {}; const P = id + "_"; REAL[id] = v; Object.keys(v).forEach((k) => { VALS[P + k] = v[k]; });
  return `<div style="width:${o.w || W}px;max-width:100%;box-sizing:border-box;${o.bare ? "" : "border:1px solid " + LINE + ";border-radius:12px;"}background:${o.bg || C("회색-1")};padding:${o.pad != null ? o.pad : 16}px;overflow:hidden;transform:translateZ(0);display:flex;flex-direction:column;container-type:inline-size">${put(tpl, P)}</div>`; };
const row = (...a) => `<div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start">${a.join("")}</div>`;
const merge = (...a) => Object.assign({}, ...a);

card("01", "피드 목록 — 고정 글 상자 · 새 글 칸 · 글 카드", "공지 · 기록 같은 피드 보기의 한 줄 목록(feed-view). 테두리 하나(둥근 16 · 폭 640) 안에 줄: 맨 위 접힌 새 글 칸(아이콘 · 안내 글 · 게시) → 글 카드(왼쪽 = 페이지 아이콘 40px, 제목 15/700 + 오른쪽 위 쓴 사람 칩, 날짜, 속성 칩 · 학생 · 클래스, 본문, 아래 댓글 단추 · 댓글 쓴 사람들 · 채팅에서 보기). 맨 위 고정(pin) 글은 별도 상자로 위에. 옛 손그림 '피드 목록 · 글 카드'.",
  row(box("s01", FEED, feedV({ fdPinOn: true, fdPinCards: [P1], fdCards: [P2, P3] }), { w: 700 })));
card("02", "댓글 스레드 — 댓글 줄 · 답글 들여쓰기 · 첨부 · 리액션 · 해결 접힘", "글 카드의 댓글 단추를 누르면 카드 아래에 펼침(fd-cms): '이전 댓글 n개 더 보기' → 줄(아바타 22 · 이름 · 시각 · 본문 · 첨부 칩 · 리액션 · 답글 · 해결). 답글은 왼쪽 30px 들여쓰기, '해결'한 대화는 한 줄로 접혀 ✓ + 글 + 답글 수(눌러서 펼침). 맨 아래 한 줄 입력 상자. 댓글은 그 글의 채팅 스레드와 같은 저장. 옛 손그림의 '글 상세 + 댓글 스레드' · '댓글 줄 · 화면식(밑줄 구분)' · '댓글 입력 · 목록 위 한 줄 상자'.",
  row(box("s02", FEED, feedV({ fdWOff: false, fdCards: [THREAD_POST] }), { w: 700 })));
card("03", "댓글 입력 — 답글 칩 · 첨부 칩 · @멘션 후보 · + 메뉴", "입력 상자(fd-cmin)는 아바타 + 글 칸(@로 멘션 · Shift+Enter 줄바꿈) + + 도구(사진 · 파일 · 멘션) + 게시. 답글을 누르면 위에 '○○님에게 답글' 칩, 첨부를 고르면 파일 칩, @를 치면 후보 목록이 뜸.",
  row(box("s03", FEED, feedV({ fdWOff: false, fdCards: [INPUT_POST] }), { w: 780, pad: 16 })));
card("04", "새 글 쓰기 — 접힌 칸 · 펼친 칸 · 글 카드 고치기", "왼쪽 = 접힌 새 글 칸(누르면 그 자리에서 펼침). 가운데 = 펼친 칸(작성자 줄: 아이콘 · 제목 24/700 · 쓰는 사람 · 탭(상태) 고르기 · 시각, 본문 = 공용 편집기, 단축키 안내, 아래 취소 · 게시 — 제목이 비면 게시 꺼짐). 오른쪽 = 글 카드를 눌러 그 자리에서 고치는 상태(제목 · 본문 · 취소 · 저장). 글 작성 모달은 C-P11 글쓰기 부품.",
  row(box("s04a", FEED, feedV({ fdCards: [] }), { w: 420 }), box("s04b", FEED, feedV(NEW({ fdWOff: false })), { w: 520 }), box("s04c", FEED, feedV({ fdWOff: false, fdCards: [EDIT_POST] }), { w: 520 })));
card("05", "빈 피드 — 첫 글 안내", "글이 하나도 없으면(또는 검색 · 필터에 맞는 글이 없으면) 새 글 칸 아래에 가운데 한 줄 안내. 왼쪽 = 처음, 오른쪽 = 검색 · 필터 결과 없음.",
  row(box("s05a", FEED, feedV({ fdNone: true, fdNoneT: "아직 공지가 없습니다 · 위 칸에 첫 공지를 남겨 보세요" }), { w: 520 }), box("s05b", FEED, feedV({ fdNone: true, fdNoneT: "검색 · 필터에 맞는 공지가 없습니다" }), { w: 520 })));
// 차트
card("06", "차트 안내 상자 · 차트 위 글 섹션", "chart-note.html — 차트 보기에서 그릴 것이 없을 때 점선 안내 상자(왼쪽), 현황 화면 차트 위에 붙는 접이식 글 섹션(오른쪽: 제목 · 보조 글 · 화살표, 열면 입력 칸 또는 글 줄).",
  row(box("s06a", `<div style="display:flex;flex:1;min-height:160px">${CN_NOTE}</div>`, { chartNoteOn: true, chartNote: "차트로 그릴 날짜 · 숫자 칸이 없습니다" }, { w: 420, pad: 16 }),
    box("s06b", CN_SEC, { secOn: true, secList: [{ id: "s1", exp: "true", tog: NOOP, t: "이번 달 메모", sub: "원장님이 남긴 글", arrow: "▾", openOn: true, txtOn: true, ph: "이번 달 메모를 남겨 보세요", dis: false, chg: NOOP, v: "12월은 기말 대비 상담이 많습니다.", offOn: false, offT: "", ln: [], noneOn: false, none: "" }, { id: "s2", exp: "true", tog: NOOP, t: "챙길 일", sub: "2건", arrow: "▾", openOn: true, txtOn: false, ph: "", dis: false, chg: NOOP, v: "", offOn: false, offT: "", ln: [{ go: NOOP, pad: 0, cur: "pointer", dot: C("주황-7"), fw: 700, t: "결석 3회 이상", sOn: true, s: "예시 학생 A" }, { go: NOOP, pad: 14, cur: "default", dot: C("회색-4"), fw: 400, t: "학부모 연락 필요", sOn: false, s: "" }], noneOn: false, none: "" }, { id: "s3", exp: "false", tog: NOOP, t: "지난 달 정리", sub: "", arrow: "▸", openOn: false, txtOn: false, ph: "", dis: false, chg: NOOP, v: "", offOn: false, offT: "", ln: [], noneOn: false, none: "" }] }, { w: 520 })));
const chartScene = (id, c) => box(id, CN_OPEN + FR + ED + NU + RO + CC + "</section></sc-for></div></div></sc-if>", chartV(c), { w: 540, pad: 16 });
card("07", "차트 카드 — 막대 · 가로 막대 · 선 · 그릴 것 없음", "card-chart.html = 차트 카드의 그림 몸통(막대: 세로 눈금 + 쌓인 막대 + 값 글 + 가로 눈금 글 · 가로 막대: 이름 · 값 · 비율 + 8px 막대 · 선: 폴리라인 + 점 + 값 글 · 원). 머리(제목 · 부제 · 범례 · 모양 고르기 · 설정)와 카드 틀은 card-frame · edit · num · rows(C-P07 정보 카드 장이 그리는 쪽). 차트 설정 팝오버(chp…)와 원 차트는 이 장에서 그리지 않음(조작 상태 · 원 모양이 많아 — 부품 원본은 card-chart.html에 있음).",
  row(chartScene("s07a", cBar), chartScene("s07b", cHbar), chartScene("s07c", cLine), chartScene("s07d", cNone)));
// 앱에 아직 없음 · 이 장 밖
const NOAPP = [
  ["앱에 아직 없음", "상세 위 '← 목록으로' 바", "옛 손그림 '화면 예시에서 더한 부품' 둘째 줄 가운데 카드(40px 화살표 + 종류 이름 + 작성 시각, 높이 56px). 앱 피드는 한 줄 목록이고 글 상세는 보조창이라 이 바가 없음."],
  ["앱에 아직 없음", "'댓글 N · 시간순' 줄", "같은 줄 오른쪽 카드(댓글 개수 14px/700 + 정렬 표시 '시간순', 높이 52px). 앱의 댓글 줄은 개수만 단추 옆에 보이고 정렬 표시가 없음."],
  ["앱에 아직 없음", "글 카드 본문 2줄 자르기", "옛 손그림 첫 카드(본문 -webkit-line-clamp 2, 넘치면 '…'). 앱 피드 카드는 본문을 모두 보임(읽기 편집기)."],
  ["앱에 아직 없음", "댓글 빈 상태 한 줄", "옛 손그림 셋째 줄 가운데(점선 상자 '아직 댓글이 없습니다. 첫 댓글을 남겨 보세요.'). 앱은 댓글이 없으면 댓글 단추만 보이고 펼쳐도 입력 칸뿐."],
  ["앱에 아직 없음", "글 카드 아래 '첨부 n' 표지", "옛 손그림 첫 열 카드의 '댓글 3 · 첨부 1' 줄 중 첨부 개수. 앱 카드에는 댓글 단추만 있고 첨부는 댓글 안에서만 보임."],
  ["이 장 밖", "글 상세 보기(제목 · 첨부 · 댓글 스레드를 한 장에)", "옛 손그림 첫 줄 가운데 큰 카드. 앱에서는 글 카드를 누르면 오른쪽 보조창이 열림 → 부품 장 C-P03b(보조창) · 댓글 스레드는 이 장 02."],
  ["이 장 밖", "불러오는 중(회색 막대 카드)", "옛 손그림 첫 줄 오른쪽 '불러오는 중'. 상태 부품 → 부품 장 C-P13."],
  ["이 장 밖", "글 작성 모달", "옛 손그림 '글 작성(모달 또는 보조창)'과 둘째 영역 '글 작성' 칸 → 부품 장 C-P11(글쓰기). 앱 피드의 그 자리 글쓰기는 이 장 04."],
];
card("08", "앱에 아직 없음 · 이 장 밖인 옛 그림", "옛 손그림 장에는 있었지만 이 장의 tpl로는 그릴 수 없는 칸. '앱에 아직 없음' = 기획만 있고 앱에 그림이 없음(추측으로 새로 그리지 않음). '이 장 밖' = 앱에는 있지만 다른 장이 그림.",
  `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${NOAPP.map((c) => `<div style="border:1px dashed ${C("회색-3")};border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:6px"><span style="align-self:flex-start;height:20px;padding:0 8px;border-radius:6px;font-size:12px;font-weight:700;line-height:20px;background:${c[0] === "앱에 아직 없음" ? C("주황-2") : C("회색-2")};color:${c[0] === "앱에 아직 없음" ? C("주황-7") : C("회색-7")}">${c[0]}</span><b style="font-size:14px">${esc(c[1])}</b><span style="font-size:12px;line-height:1.7;color:${SUB}">${esc(c[2])}</span></div>`).join("")}</div>`);

// ── 09 쓰는 곳 ──
const cp = require("child_process");
const SP = JSON.parse(fs.readFileSync(path.join(__dirname, "sheet-parts.json"), "utf8")), SPF = SP["C-P06"] || [];
const run = (args) => { const r = cp.spawnSync(process.execPath, [path.join(root, "tools", "rebuild.cjs"), ...args], { cwd: root, encoding: "utf8", timeout: 120000 }); return (r.stdout || "") + (r.stderr || ""); };
const IDS = (run(["--where"]).match(/매니페스트 \d+개:\n([\s\S]*?)(\n\S|$)/) || [, ""])[1].split(/\s+/).filter(Boolean);
const NEEDLE = SPF.filter((x) => !/^[=*]/.test(x)), useIds = IDS.filter((id) => { const o = run(["--where", id]); return NEEDLE.some((n) => o.includes(n)); });
card("09", "쓰는 곳 — 이 장 부품을 가져다 쓰는 화면", `부품 원본 목록(sheet-parts.json "C-P06") = <code>${esc(JSON.stringify(SPF))}</code> · 화면 목록 = <code>node tools/rebuild.cjs --where</code>(화면 id 목록)을 받아 화면마다 <code>--where &lt;id&gt;</code>의 출처 표에 위 원본 파일이 나오는 화면만 적음(생성기가 돌 때마다 다시 확인). 템플릿 세 개(feed-view · chart-note · card-chart)는 엔진 Screens 조각(02-markup)에 ▼부품 표지로 복사되어 피드 · 차트 보기를 켠 표 화면이 씀.`,
  `<div style="display:flex;flex-wrap:wrap;gap:8px">${useIds.length ? useIds.map((id) => `<span style="height:26px;padding:0 10px;border-radius:6px;background:${C("회색-2")};font-size:12px;font-weight:700;line-height:26px;white-space:nowrap">${esc(id)}</span>`).join("") : `<span style="font-size:13px;color:${SUB}">rebuild --where에서 찾은 화면 없음</span>`}</div><div style="font-size:12px;color:${SUB}">화면 ${IDS.length}개 중 ${useIds.length}개의 조립 출처 표에 이 원본이 나옴.</div>`);

// ── 10 입력 값 규격 ──
const MEAN = {
  fdOn: "피드 보기 켜짐", cardsPb: "맨 아래 여백(px)", fdPinOn: "고정 글 상자 보임", fdNoun: "글 이름('공지' · '기록' …, 명세 noun)", fdPinCards: "고정 글 카드 목록", fdWOff: "접힌 새 글 칸 보임", fdOpen: "새 글 칸 펼치기", fdOpenKey: "새 글 칸 키보드(Enter · Space)", fdIcTip: "아이콘 단추 설명 글", fdIcPick: "아이콘 고르기 동작", fdIcBg: "페이지 아이콘 바탕", fdIcInk: "페이지 아이콘 글자", fdIcCur: "아이콘 커서", fdIcD: "아이콘 모양(Feather path)", fdPh: "접힌 칸 안내 글", accent: "강조색(학원 스킨)", fdWOn: "펼친 새 글 칸 보임", fdEngage: "펼친 칸 안을 누름", fdTi: "제목 입력값", fdTiIn: "제목 입력 동작", fdTiKey: "제목 키 동작(Enter = 본문으로 · Ctrl+Enter = 게시)", fdMe: "쓰는 사람 이름", fdMeIni: "쓰는 사람 글자 한 자", fdSts: "탭(상태) 고르기 알약 목록", fdAtNow: "쓰는 시각 글", fdDocV: "본문 편집기 값(블록 JSON 글)", fdPhOpen: "본문 안내 글", fdDocIn: "본문 편집기 변경 동작", fdBodyIn: "본문 입력 동작", fdKey: "본문 키 동작", fdHintOn: "단축키 안내 보임(본문이 빈 때)", fdClose: "취소", fdNoPost: "게시 단추 꺼짐(제목 없음)", fdPostTip: "게시 단추 설명 글", fdPost: "게시", fdCards: "글 카드 목록", fdNone: "빈 피드 안내 보임", fdNoneT: "빈 피드 안내 글",
  chartNoteOn: "차트 안내 상자 보임", chartNote: "안내 글", secOn: "차트 위 글 섹션 보임", secList: "섹션 목록", chOn: "차트 보기 켜짐", chBg: "차트 바깥 누름(설정 팝오버 닫기)", chOuter: "차트 바깥 틀 CSS 글",
};
const IMEAN = { rsk: "줄 열쇠(보조창 열기 · 고른 글 표시)", actS: "고른 글 표지('1' | '0')", pick: "글 카드 누르기 동작", ic: "페이지 아이콘 묶음(can · bg · ink · cur · dOn · d · tOn · t · imgOn · img)", icPick: "아이콘 누르기", icTip: "아이콘 설명 글", title: "제목 글", edOn: "고치는 중(제목 · 본문 입력 칸)", edStop: "고치는 칸 안 누름(위로 안 올림)", edTi: "고치는 제목 값", edTiIn: "제목 입력", edKey: "고치는 중 키(Ctrl+Enter 저장 · Esc 취소)", edDocIn: "본문 편집기 변경", bodyDoc: "본문 편집기 값(블록 JSON 글)", edCancel: "취소", edSave: "저장", tDsp: "제목 줄 display", pinOn: "맨 위 고정 표지", byOn: "쓴 사람 칩 보임", abg: "아바타 바탕", aink: "아바타 글자", ini: "글자 한 자", by: "쓴 사람 이름", at: "날짜 글", metaOn: "날짜 줄 보임", propsOn: "속성 줄 보임", props: "속성(칩 · 글 · 학생 · 클래스 · 사람) 목록", chipOn: "옵션 칩으로 보임", txtOn: "글로 보임", stuOn: "학생(이름 + 학교 학년)", meta: "보조 글", clsOn: "클래스(앞에 색 네모)", cdot: "클래스 색", cbg: "칩 바탕", cink: "칩 글자", ppOn: "사람(아바타 + 이름)", pp: "사람 목록", bg: "바탕", bgi: "배경 그림 CSS", ink: "글자색", t: "글", propsMoreOn: "'+n' 더 있음 칩 보임", propsMore: "'+n' 글", bodyOn: "본문 보임(고치는 중이면 숨김)", cmOpen: "댓글 칸 펼침", cmAria: "댓글 단추 이름", cmTog: "댓글 단추 누르기", cmN: "댓글 개수 글", cmHas: "댓글 있음(쓴 사람들 · 채팅 단추 보임)", cmPpl: "댓글 쓴 사람 아바타 목록(3명까지)", who: "이름", cmChat: "채팅에서 보기", cmShowCms: "댓글 줄 보임", cmStop: "댓글 칸 안 누름", cmMore: "이전 댓글 더 보기 보임", cmMoreGo: "더 보기 동작", cmMoreT: "더 보기 글", cmRows: "댓글 줄 목록", col: "해결해서 접힌 줄", expand: "접힌 줄 펼치기", colTxt: "접힌 줄 글('이름 · 본문')", colN: "접힌 줄 오른쪽 글('답글 n개')", full: "펼친 줄", key: "줄 열쇠", indent: "왼쪽 들여쓰기(답글 30px)", parts: "본문 조각 목록(멘션 강조)", style: "조각 스타일", text: "조각 글", attOn: "첨부 보임", atts: "첨부 칩 목록", name: "파일 이름", tbg: "첨부 칩 바탕", rxs: "리액션 목록", d: "아이콘 모양(Feather path)", n: "리액션 한 사람 수", label: "설명 글", tog: "누르기(넣고 빼기)", rpOn: "리액션 고르는 창 열림", doRx: "리액션 고르기 열기", rpick: "리액션 고르기 목록", reOn: "답글 단추 보임", doRe: "답글 누르기", resOn: "해결 단추 보임", resT: "해결 단추 글('해결' | '다시 열기')", resInk: "해결 단추 글자색", doRes: "해결 누르기", reN: "답글 개수 글",
  cmReOn: "답글 칩 보임", cmReT: "답글 칩 글('○○님에게 답글')", cmReX: "답글 칩 닫기", cmAttOn: "첨부 칩 줄 보임", cmAtt: "고른 첨부 목록", x: "빼기", cmT: "댓글 입력값", cmIn: "댓글 입력 동작", cmKey: "댓글 키 동작(Enter 게시 · Shift+Enter 줄바꿈)", cmSugOn: "@멘션 후보 보임", cmSug: "멘션 후보 목록", radius: "후보 표지 모서리", mark: "후보 표지 글자", kind: "후보 종류 글", cmPlusOn: "+ 메뉴 열림", cmPlus: "+ 메뉴 열기", cmPhoto: "사진 넣기", cmFile: "파일 넣기", cmAt: "멘션 @ 넣기", cmOff: "게시 단추 꺼짐", cmSend: "게시",
  id: "열쇠", exp: "열림('true' | 'false')", sub: "보조 글", arrow: "화살표 글", openOn: "내용 보임", ph: "안내 글", dis: "입력 꺼짐", chg: "입력 변경 동작", v: "입력값", offOn: "꺼짐 안내 보임", offT: "꺼짐 안내 글", ln: "글 줄 목록", go: "줄 누르기", pad: "왼쪽 안여백(px)", cur: "커서", dot: "점 색", fw: "굵기", sOn: "보조 글 보임", s: "보조 글(점의 경우 크기 px)", noneOn: "없음 안내 보임", none: "없음 안내 글",
  b: "바닥에서 거리(%)", c: "색", al: "세로 정렬", bars: "막대 목록", cb: "아래 여백(%)", ct: "위 여백(%)", lab: "값 글", labOn: "값 글 보임", lbs: "값 글 위치", w: "폭(%)", x0: "왼쪽 위치(%)", fd: "쌓는 방향", h: "높이(%)", op: "투명도", segs: "쌓인 조각 목록", bt: "조각 위 선", f: "조각 비율(flex)", rad: "모서리 글", tip: "마우스 올림 글", pts: "선 점 목록(viewBox 1000×1000)", l: "왼쪽 위치(%)", p: "비율 글", bd: "테두리 글", zi: "겹침 순서", tf: "변형 CSS", tr: "이동 CSS", ta: "끌기 영역 표지", toggle: "켜고 끄기", open: "열림", hex: "색 코드 글", down: "끌기 시작", rk: "줄 열쇠", del: "지우기", canDel: "지울 수 있음", dots: "색 점 목록", chGrid: "카드 격자 CSS 글", chCards: "차트 카드 목록(한 장 = 값 묶음 q)", on: "고른 상태", wt: "굵기" };
const QMEAN = { chNone: "그릴 것 없음 안내 보임", chNoneT: "안내 글", chIsCol: "막대 · 선 그림(세로 눈금)", chIsH: "가로 막대 그림", chIsP: "원 그림", chTicks: "세로 눈금 목록(글 · 바닥 % · 선 색)", chCols: "막대 한 칸 목록(x0 · w · bars · lab …)", chBw: "막대 폭", chLines: "선 목록(points · 색, viewBox 1000×1000)", chDots: "점 목록(l · b % · s px · 색 · tip · pick)", chLabs: "점 위 값 글 목록(l · b · t)", chX: "가로 눈금 글 목록(on · t · l %)", chH: "가로 막대 줄 목록(t · v · p · segs)", chT: "제목(원 차트 이름표)", chPieBg: "원 차트 conic-gradient 글", chPieClick: "원 차트 누르기", chPieT: "원 차트 가운데 글", chPl: "원 차트 범례 목록", chPop: "차트 설정 팝오버 열림", chPopTop: "팝오버 위치", chpA: "설정: 가로 칸 목록", chpAOn: "설정: 가로 칸 보임", chpAdd: "설정: 지표 더하기", chpAddOn: "설정: 지표 더하기 보임", chpAttr: "설정: 칸 고르기", chpDOn: "설정: 날짜 단위 보임", chpLab: "설정: 이름", chpM: "설정: 지표 목록", chpMOn: "설정: 지표 보임", chpRand: "설정: 무작위", chpReset: "설정: 처음으로", chpS: "설정: 칸 목록", chpSHint: "설정: 안내 글", chpShuffle: "설정: 섞기", chpSlots: "설정: 칸 자리 목록", chpTrashBg: "설정: 휴지통 바탕", chpTrashLine: "설정: 휴지통 선", chpTrashOn: "설정: 휴지통 보임", chpTrashTf: "설정: 휴지통 변형", chpU: "설정: 단위", chpX: "설정: 세로 칸", chpXOn: "설정: 세로 칸 보임", chpY: "설정: 값 칸" };
const typeOf = (v) => v === undefined ? "—" : typeof v === "function" ? "함수" : typeof v === "boolean" ? "참/거짓" : typeof v === "number" ? "숫자" : Array.isArray(v) ? "목록" : v === null ? "null" : typeof v === "object" ? "묶음" : "글";
const exOf = (v) => v === undefined ? "" : typeof v === "function" ? "(콜백)" : Array.isArray(v) ? "목록 " + v.length + "개" : typeof v === "object" ? "묶음 " + Object.keys(v).slice(0, 3).join(" · ") + "…" : String(v).length > 34 ? String(v).slice(0, 32) + "…" : String(v);
const getp = (o, p) => { let v = o; for (const k of p.split(".")) { v = v == null ? v : v[k]; } return v; };
const exTop = (n) => { let any; for (const id of Object.keys(REAL)) { const v = getp(REAL[id], n); if (v !== undefined) { if (any === undefined) any = v; if (!(Array.isArray(v) && !v.length) && v !== "") return v; } } return any; };
// 템플릿에서 값 이름 뽑기: 최상위 이름 · 목록 안쪽 칸(sc-for list=… as=…) · 카드 값 q.(card-chart)
const spec = (names) => { const top = new Map(), inner = new Map(), q = new Map();
  for (const n of names) { const s = TPLS[n], vars = {}; for (const m of s.matchAll(/<sc-for list="\{\{([^}]+)\}\}" as="(\w+)"/g)) vars[m[2]] = m[1];
    for (const m of s.matchAll(/\{\{\s*!?\s*([^}\s]+)\s*\}\}/g)) { const t = m[1]; if (t === "true" || t === "false") continue; const f = t.split(".")[0];
      if (f === "q" && n === "card-chart") q.set(t.slice(2), n); else if (vars[f] !== undefined) { if (t.includes(".")) { const L = vars[f]; if (!inner.has(L)) inner.set(L, new Set()); inner.get(L).add(t.split(".").slice(1).join(".")); } } else top.set(t, n); } }
  return { top, inner, q }; };
const SP2 = spec(["feed-view", "chart-note", "card-chart"]);
const rowH = (a, b, c, d, hd) => `<div style="display:grid;grid-template-columns:200px 70px 250px 1fr;border-top:1px solid ${LINE};font-size:12px;${hd ? "background:" + C("회색-2") + ";font-weight:700;" : ""}"><span style="padding:5px 10px;font-family:ui-monospace,Consolas,monospace;word-break:break-all">${esc(a)}</span><span style="padding:5px 10px">${esc(b)}</span><span style="padding:5px 10px;color:${SUB};word-break:break-all">${esc(c)}</span><span style="padding:5px 10px;color:${C("회색-8")}">${esc(d)}</span></div>`;
const missing = [];
const topRows = [...SP2.top.keys()].map((n) => { const v = exTop(n), mean = MEAN[n]; if (mean == null) missing.push(n); return rowH(n, typeOf(v), exOf(v), (mean || "?") + "  [" + SP2.top.get(n) + "]"); });
const innerRows = []; for (const [L, set] of SP2.inner) { const lst = exTop(L), first = Array.isArray(lst) ? lst.find((x) => x && typeof x === "object") : null;
  for (const k of [...set].sort()) { const v = first ? getp(first, k) : undefined, kk = k.split(".")[0], mean = IMEAN[kk] != null && IMEAN[kk] !== "" ? IMEAN[kk] : null; if (mean == null) missing.push(L + "[]." + k); innerRows.push(rowH(L + "[]." + k, typeOf(v), exOf(v), mean || "?")); } }
const qRows = [...SP2.q.keys()].sort().map((k) => { const kk = k.split(".")[0], v = getp(cBar, kk) !== undefined ? getp(cBar, kk) : [cHbar, cLine, cNone].map((c) => getp(c, kk)).find((x) => x !== undefined), mean = QMEAN[kk] != null ? QMEAN[kk] : IMEAN[kk]; if (mean == null) missing.push("q." + k); return rowH("chCards[].q." + k, typeOf(v), exOf(v), mean || "?"); });
if (process.env.P06_MISSING) console.log("뜻 빠짐", missing.join(" "));
const specBody = `<div style="border:1px solid ${LINE};border-radius:10px;overflow:hidden">${rowH("이름", "형", "예", "뜻 [읽는 부품]", true)}${topRows.join("")}</div><div style="font-size:13px;font-weight:700;margin-top:6px">목록 안쪽 칸 — 이름 = 목록이름[].칸이름 (예는 첫 줄)</div><div style="border:1px solid ${LINE};border-radius:10px;overflow:hidden">${rowH("이름", "형", "예", "뜻", true)}${innerRows.join("")}</div><div style="font-size:13px;font-weight:700;margin-top:6px">차트 카드 값 — card-chart.html이 읽는 q.칸(카드 한 장의 값, 머리 · 틀 칸은 C-P07 장)</div><div style="border:1px solid ${LINE};border-radius:10px;overflow:hidden">${rowH("이름", "형", "예", "뜻", true)}${qRows.join("")}</div>`;
card("10", "입력 값 규격 — 템플릿이 읽는 {{값}} 이름 전부", `tpl 세 개에서 <code>｛｛이름｝｝</code>을 정규식으로 뽑아 자동으로 만든 표(템플릿이 바뀌면 생성기를 다시 돌려 따라옴). 값은 엔진 feedView · fdCmVals(피드) · chartCard(차트)가 만들어 줌 — '예'는 이 장 장면의 예시 값(없으면 빈칸 = 이 장 장면이 쓰지 않음). 형 '함수'는 누르기 · 입력 동작(콜백, 장에서는 비어 있음). 고르는 쪽 설정은 명세 feed · 보기 설정(공통틀표-규칙)이 정함.`, specBody);

// ── 앱 실제 모습(대표 261214): 설계(아래 01~)와 앱 첫 화면을 나란히 보게 — 실제 공지사항 화면이 그린 조각(real-capture.cjs --snap)
const RC = require("./real-card.cjs");
cards.unshift(pageCard("앱", "앱 실제 모습 — 공지사항 첫 화면", "메뉴 › 운영 › 공지사항(?srv=0 예시 데이터)을 열었을 때 그대로. 맨 위 새 글 칸이 접히지 않고 늘 펼친 편집(제목 · 내용 · 취소 · 게시)으로 열려 있고, 그 아래 글 카드가 이어짐.",
  `<div style="font-size:12px;color:${C("회색-6")};line-height:1.6">아래 01~09는 부품 설계 그림(새 글 칸은 <b>접힌 칸 → 누르면 펼침</b> 기준). 위 그림과 다른 점 = <b>새 글 칸 상태</b>(앱 = 늘 펼침, 설계 = 접힘) — 어느 쪽이 최신 결정인지 확인 중. 글 카드 모양은 같음.</div>` + RC.frame("p06-real")));
const H = parseInt(process.argv[3]) || 14900;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>차트 · 피드 부품 (실제 부품)</title>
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
${CSS}
${RC.RESET}
</style>
<script>${HADADOC}</script>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-2")};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P06 · 차트 · 피드 부품 (실제 부품 템플릿)</span><span style="font-size:14px;color:${SUB};line-height:1.7">앱이 피드 · 차트를 그리는 부품 원본 tools/parts/tpl/feed-view · chart-note · card-chart 를 생성기(gen-p06.cjs)가 읽어 예시 값으로 그린 장입니다 — 값은 엔진 feedView · fdCmVals · chartCard(chartfeed-lib.js)가 만드는 꼴 그대로. 손으로 그린 옛 판(피드 · 댓글)은 부품 보기 '이전' 탭. 템플릿이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.</span></div>
${cards.join("\n")}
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
