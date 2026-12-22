// node gen-p67.cjs <out> [높이] — C-P67 정보 카드 부품 장: 학생 P · 클래스 L · 직원 E · 교재 A · 보고서 N · 청구 F (대표 261215 "목록 > 카드 = 정보 카드 부품")
// 그리는 부품 원본 = 앱 목록 > 카드가 쓰는 마크업 tools/parts/tpl/info-card.html(DC 템플릿)을 **복사하지 않고 읽어서** 예시 값으로 그린다 — 템플릿을 고치면 이 생성기를 다시 돌리면 장이 따라옴(rebuild가 같음 검사).
// 앞 아이콘 3택(없음 · 프로필 40 · 이미지 56×76) + 제목 + 정보 줄(최대 3개 · 2줄) + 맨 아래 뒷 칸 한 줄(상태 점 글자), 카드 전체 누르면 보조창. 색 띠 없음. 이미지가 필요한 곳은 갤러리(C-P08). 이전 손그림 판 = parts/old/p/CardParts(부품 보기 '이전' 탭).
// 그리는 법 = gen-p08과 같음(산출물 .dc.html 안에 템플릿 글을 싣고 renderVals()가 예시 값을 돌려줌). 값은 값 이름(색)으로만 · 간격은 간격 이름이 템플릿 안에서 풀림.
const fs = require("fs"), path = require("path");
const V = require("./values/values.json"), VC = V.색, C = (n) => { if (!VC[n]) throw new Error("값 이름 없음: " + n); return VC[n]; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\{\{/g, "{&#8203;{");
const TPL = fs.readFileSync(path.join(__dirname, "tpl", "info-card.html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n));
const ENG_DIR = path.join(__dirname, "../menus/parts"), ACC = C("파랑-7");
const ln = (t, o) => Object.assign({ preDot: false, preAv: false, preC: "", preIni: "", chipOn: false, txtOn: true, cbg: "", cink: "", t, ink: C("회색-6"), num: false, w: 0, trOut: "transparent" }, o || {});
const chip = (t, bg, ink) => ln(t, { chipOn: true, txtOn: false, cbg: C(bg), cink: C(ink) });
const bar = (t, w) => ln(t, { num: true, w, trOut: C("회색-2") });
// 카드 한 장(boardVals가 cur.cards.push({…})로 만드는 꼴 중 정보 카드가 읽는 값) · 값은 예시
const card = (name, st, stC, lines, o) => { o = o || {}; const chk = !!o.chk, mOn = !!o.menu;
  return { rsk: name, name, nmT: name, nInk: C("회색-9"), aBg: ACC, lines, icStOn: !!st, icSt: st || "", icStC: stC ? C(stC) : C("회색-4"), icLnOn: lines.length > 0, lnRows: [lines.slice(0, 2), lines.slice(2, 3)].filter((x) => x.length).map((x) => ({ items: x })), ini: Array.from(name)[0], icP: !!o.icP, icPImgOn: false, icPIniOn: !!o.icP, icPLOn: false, icInk: C("회색-1"), icBg: ACC, icD: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0", icI: !!o.icI, icImgOn: false, icImgNo: true, icImg: "",
    iOn: !!(o.icP || o.icI), iBg: C("파랑-2"), iInk: ACC, iImgOn: false, iImg: "", iDOn: !!(o.icP || o.icI), iD: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0", iTOn: false, icStInk: stC ? C(stC) : C("회색-8"), l2On: lines.some((l) => !l.num), l2T: lines.filter((l) => !l.num).map((l) => l.t).join(" · "), nbRows: lines.filter((l) => l.num), rtOn: !!o.rt, rtT: o.rt ? o.rt[0] : "", rtInk: C("회색-9"), rtSubOn: !!(o.rt && o.rt[1]), rtSub: o.rt ? o.rt[1] || "" : "", iSmOn: !!o.cr, nsOn: !!o.ns, nsT: o.ns || "", cRows: o.cr || [], vOn: false, meOn: false, meTxOn: false, ceOn: false, ce: [], vS: "0", ckn: "0",
    ck: chk ? "1" : "0", chk, ob: o.act ? "inset 0 0 0 2px " + ACC : "none", mShow: true, mOn, mOnS: mOn ? "1" : "0", mItems: mOn ? [{ label: "열기", sub: "", d: "M5 12h14M12 5l7 7-7 7", ink: C("회색-9"), pick: () => {}, sep: false }, { label: "삭제", sub: "", d: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14", ink: C("빨강-7"), pick: () => {}, sep: true }] : [], dg: "", dpos: "" }; };
const KIND = {
  P: ["학생 카드 (P01 · P04)", "명단 · 선택 · 읽기 전용. 번호 · 이름 · 학교 학년 반 · 상태", [card("예시 학생 가", "재원", "초록-6", [ln("예시중 · 중2 · 수학 A반 외 1")], { icP: true, rt: ["12월 14일 (월)", "오전 3:00 · 3일 전"] }), card("예시 학생 나", "대기", "주황-7", [ln("예시중 · 중3 · 수학 A반")], { chk: true, icP: true }), card("예시 학생 다", "퇴원", "회색-4", [ln("예시고 · 고1 · 영어 (종료)")]), card("예시 학생 라", "", "", [], { rt: ["12월 25일 (금)", "8일 후"], cr: [{ labOn: false, lab: "", dotOn: true, dot: C("주황-7"), t: "신규문의", ink: C("주황-7") }, { labOn: true, lab: "문의 경로", dotOn: false, dot: "", t: "인스타그램", ink: C("회색-9") }] })]],
  L: ["클래스 카드 (L11 · L12)", "이름 · 인원 · 운영 상태. 다중 선택에서는 체크가 앞에 붙음", [card("예시 중2 수학 A반", "운영 중", "초록-6", [ln("월 · 수 16:00–17:30", { preDot: true, preC: C("파랑-7") }), ln("예시 강사 가", { preAv: true, preIni: "예" }), ln("8명")]), card("예시 중3 영어 클리닉", "운영 중", "초록-6", [ln("금 18:00 · 5명")]), card("예시 고1 과학반", "종료", "회색-4", [ln("2026.08 종료 · 0명")])]],
  E: ["직원 카드 (E01 · E02)", "이름 · 직책 · 연락처(예시)", [card("예시 직원 가", "재직", "초록-6", [ln("강사 · 010-0000-0004")], { icP: true }), card("예시 직원 나", "재직", "초록-6", [ln("행정 · 010-0000-0005")])]],
  A: ["교재 · 시험 카드 (A01 · A02 · A13 · A14)", "교재명 · 과목 · 사용 여부 / 시험은 학교 · 학년 · 시험 기간 · 과목. 표지 그림이 꼭 필요하면 갤러리", [card("예시 수학 문제집 중2", "사용 중", "초록-6", [chip("수학", "파랑-2", "파랑-7.2"), bar("6단원", 60)], { icI: true }), card("예시 서현중 2학년 중간고사", "지필", "파랑-7", [ln("12월 8일 – 10일"), ln("수학 · 영어 · 과학")])]],
  N: ["보고서 · 안내문 카드 (N01 ~ N03)", "기간 · 대상 · 상태. 초안은 점선 대신 상태 글자로", [card("예시 11월 월간 리포트", "발송 완료", "초록-6", [ln("예시 학생 가 · 출석 12/12 · 진도 3단원")]), card("예시 12월 1주 주간 리포트", "초안", "회색-4", [ln("대상 8명 · 미리보기 후 발송")])]],
  F: ["청구 카드 (F01 ~ F04)", "학생 · 기간 · 항목 · 금액 · 잔액", [card("예시 학생 가 · 12월", "부분 납부", "주황-7", [ln("수업료 · 청구 480,000원"), ln("잔액 240,000원", { ink: C("빨강-7") })]), card("예시 학생 나 · 12월", "납부 완료", "초록-6", [ln("수업료 · 청구 360,000원")])]],
};
const scenes = [], put = (id) => TPL.replace(/\{\{(\s*)([A-Za-z_]\w*)/g, (m, sp, r) => (LOOP.has(r) || /^(true|false|null)$/.test(r) ? m : "{{" + sp + id + "_" + r));
const LOOP = new Set([...TPL.matchAll(/ as="(\w+)"/g)].map((m) => m[1]));
const well = (id, w) => `<div style="flex:none;width:${w}px;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:⟦값:모서리-큰⟧px;padding:12px">${put(id).replace(/\{\{b\./g, "{{" + id + "_b.")}</div>`;
const one = (id, c, w) => { scenes.push({ id, v: { noun: "항목", cardInfoK: id.slice(0, 1).toUpperCase() } }); const t = put(id).replace(/\{\{(\s*)b\./g, "{{$1" + id + "_b."); return { id, c, html: `<div style="flex:none;width:${w}px;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:⟦값:모서리-큰⟧px;padding:12px">${t.replace(/<sc-for list="\{\{\s*b\.lines\s*\}\}"/g, '<sc-for list="{{' + id + '_b.lines}}"')}</div>` }; };
const secBox = (no, title, body, where) => `<section style="width:100%;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:baseline;gap:12px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${C("회색-6")}">${no}</span><span style="font-size:18px;font-weight:⟦값:굵기-700⟧">${esc(title)}</span></div>${body}<div style="font-size:12px;line-height:1.7;color:${C("회색-6")}">${where}</div></section>`;
const vals = {}, cards = [];
// 장면마다 카드 한 장을 b로 쓰는 값 묶음 — 템플릿이 {{b.값}}을 읽으므로 장면 id_b 로 한 겹 감쌈
let n = 0; const sceneCard = (c, o) => { const id = "k" + (++n); vals[id + "_b"] = c; vals[id + "_cardInfoK"] = o.k; vals[id + "_noun"] = "항목"; return id; };
const draw = (c, k, w) => { const id = sceneCard(c, { k }); const body = TPL.replace(/\{\{(\s*)([A-Za-z_]\w*)/g, (m, sp, r) => (LOOP.has(r) || /^(true|false|null)$/.test(r) ? m : "{{" + sp + id + "_" + r)); return `<div style="flex:none;width:${w}px;box-sizing:border-box;background:${C("회색-2")};border-radius:⟦값:모서리-큰⟧px;padding:12px">${body}</div>`; };
Object.keys(KIND).forEach((k, i) => { const [title, note, cs] = KIND[k]; cards.push(secBox("0" + (i + 1), title, `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">${cs.map((c) => draw(c, k, 300)).join("")}</div>`, `<b>쓰는 곳</b> · 보기 설정 '목록 &gt; 카드'. ${esc(note)}. 메뉴는 명세 <code>infoCard: '${k}'</code> 한 칸으로 꼴을 고름.`)); });
cards.push(secBox("07", "카드 상태 — 평소 · 고름 · 지금 줄 · ⋯ 메뉴", `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">${[["평소", {}], ["고름(체크)", { chk: true }], ["지금 줄(보조창에 열림)", { act: true }], ["⋯ 메뉴 열림", { menu: true }]].map(([t, o]) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;color:${C("회색-6")}">${t}</span>${draw(card("예시 학생 가", "재원", "초록-6", [ln("예시중 · 중2 · 수학 A반 외 1")], o), "P", 300)}</div>`).join("")}</div>`, `카드 전체가 눌리는 대상(누르면 보조창) · 상태는 색 점 + 글자 · 이미지 · 표지 · 색 띠 없음.`));
const CSS0 = fs.readFileSync(path.join(ENG_DIR, "core/01-markup.txt"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n2) => C(n2));
const css = CSS0.split("\n").filter((l) => /\.lbc|\.lst-bd|\.lbm|\.lbmi/.test(l) && !/^\s*(<|\{\{)/.test(l) && /[{}]/.test(l) && !/\.tbx-|\.aicw|@keyframe/.test(l)).map((l) => l.replace(/\/\*[\s\S]*?\*\//g, "")).join("\n");
const H = parseInt(process.argv[3]) || 2600;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>C-P67 정보 카드 부품</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
body{margin:0}
button,input,select,textarea{font-family:inherit}
${css}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-2")};color:${C("회색-9")};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">C-P67 · 정보 카드 부품 (실제 부품 템플릿)</span><span style="font-size:14px;color:${C("회색-6")};line-height:1.7">보기 설정 '목록 &gt; 카드'가 그리는 카드. 앱 마크업 tools/parts/tpl/info-card.html을 읽어서 예시 값으로 그림 — 이미지 · 표지 · 색 띠 없음, 제목 + 정보 줄 + 상태 점 글자. '카드로 만들어줘' = 이 장. 그림이 필요한 곳은 갤러리(C-P08).</span></div>
${cards.join("\n")}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${H}}}'>
const VALS = ${JSON.stringify(vals).replace(/<\//g, "<\\/")};
class Component extends DCLogic {
  renderVals() { return VALS; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(process.argv[2], dc);
console.log("ok");
