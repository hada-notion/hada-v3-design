// node gen-p04a.cjs <out> [높이] — C-P04a 입력·표 부품
// 옛 손그림 판 project/FormParts.dc.html(보관 · 고치지 않음)의 카드를 하나씩 보고, 앱이 실제로 쓰는 부품 원본으로 다시 그린다.
//   · 템플릿 = tools/parts/tpl/confirm-box · table-grid · aside-head · form-notice(새) · form-reg-card(새) · tools/parts/form-tpl · tools/menus/parts/title-row.html 을 복사 없이 fs로 읽어 장 안에 실음(생성 때 읽음)
//   · 값 = 엔진 부품 함수를 lib-bridge로 직접 부름(fieldMake · valMake · optChipCss · fieldInCss) + form-methods.js frmVals — 함수가 안 만드는 값(표 줄 · 칸 모양)은 엔진 값과 같은 이름 · 꼴로 예시를 직접 만듦
//   · 앱에 없는 그림(기획만 있는 부품)은 '앱에 아직 없음' 표지를 달고 옛 장 해당 그림을 읽어 그대로 싣음(동그란 면만 둥근 네모로 바꿈)
// 그리는 법: 산출물 .dc.html 안에 템플릿 글을 싣고 renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 sc-for · sc-if · {{값}}을 펼침(앱과 같은 펼침). 같은 템플릿을 여러 번 쓰므로 한 번마다 sc-for(한 칸 목록)로 감싸 값 이름을 가름.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const HERE = __dirname, ROOT = path.join(HERE, "..", "..");
const L = require("./parts-lib2.cjs"), { st, note, ul } = L;
const LB = require("./lib-bridge.cjs");
const VAL = JSON.parse(fs.readFileSync(path.join(HERE, "values/values.json"), "utf8"));
VAL.강조 = Object.assign({}, VAL.강조, require("./values/accent-lib.cjs").accent(VAL));   /* 묶음 hex = 뜻 → 색(accent-lib) */
const C = (n) => { const v = VAL.색[n]; if (!v) throw new Error("값 이름 없음: " + n); return v; };
const ACC = VAL.강조.강조;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rd = (p) => fs.readFileSync(path.join(HERE, p), "utf8");
// 엔진 옵션 색 10색(OPTPAL0 — 키 · 이름 · 바탕 · 글자 · 짧은 이름 · 점) · lib-bridge가 못 찾는 한 줄만 core 글에서 읽음(gen-p44와 같은 길)
const PAL = eval(fs.readFileSync(path.join(HERE, "../menus/parts/core/04-js.txt"), "utf8").match(/OPTPAL0\(\) \{ return (\[\[[\s\S]*?\]\]); \}/)[1]);
LB.OPTPAL0 = () => PAL;
const pal = (k) => { const r = PAL.find((x) => x[0] === k); if (!r) throw new Error("옵션 색 없음: " + k); return r; };

// ── 템플릿 원본 읽기 ──
const CB = rd("tpl/confirm-box.html"), TG = rd("tpl/table-grid.html"), AH = rd("tpl/aside-head.html"), FT = rd("form-tpl.html");
const NT = rd("tpl/form-notice.html"), RG = rd("tpl/form-reg-card.html"), TR = fs.readFileSync(path.join(HERE, "../menus/parts/title-row.html"), "utf8");
const cut = (src, a, b, incl, what) => { const i = src.indexOf(a); if (i < 0) throw new Error(what + ": 시작 표지 못 찾음 — " + a); const j = b == null ? src.length : src.indexOf(b, i); if (j < 0) throw new Error(what + ": 끝 표지 못 찾음 — " + b); return src.slice(i, j + (incl ? b.length : 0)); };
const T = {
  fields: cut(CB, '<sc-if value="{{ah.cfFdOn}}"', '<sc-if value="{{ah.cfBodyOn}}"', 0, "확인 창 입력 칸"),      // 입력 칸 묶음(fieldMake 값)
  warn: cut(CB, '<sc-if value="{{ah.cfWarnOn}}"', '<sc-if value="{{ah.cfWlOn}}"', 0, "확인 창 경고 상자"),
  btns: cut(CB, '<div data-cfft="1"', '</div></sc-if>\n<sc-if value="{{ah.cfDoneOn}}"', 0, "확인 창 단추 줄") + '</div>',   // 바닥 줄(공통창 B안 261217: 왼쪽 ⚠ 까닭 · Esc 닫기 · 오른쪽 단추)
  tools: cut(TR, '<sc-if value="{{tsIcOn}}"', '<sc-if value="{{addSlotOn}}"', 0, "화면 헤드 검색 · 도구"),
  tabs: cut(AH, '<sc-if value="{{ah.tabsOn}}"', '<sc-if value="{{ah.lineOn}}"', 0, "서랍 탭줄"),
  grid: TG, form: FT, notice: NT, reg: RG,
};
// 값 칸 조각: table-grid 안의 칸 모양(칩 · 점 · 여러 칩 · 진행 막대 · 이름 · 글) — 줄 밖에서 칸 하나씩 보임
const cellOf = (flag) => { const a = TG.indexOf('<sc-if value="{{c.' + flag + '}}"'); if (a < 0) throw new Error("table-grid 칸 못 찾음: " + flag); const b = TG.indexOf("</sc-if>", a); return TG.slice(a, b + 8); };
T.cellG = cellOf("isG"); T.cellC = cellOf("isC"); T.cellM = cellOf("isM"); T.cellV = cellOf("isV"); T.cellX = cellOf("isX");

// ── 값 이름표 풀기: 템플릿의 {{값}}을 한 칸 목록 이름(g)으로 감쌈 ──
//   안쪽 sc-for가 만든 이름(c · f · r …)과 true/false/null은 그대로 두고, 그 밖의 첫 이름 앞에 g.을 붙임 → 같은 템플릿을 장에서 여러 번 써도 값이 안 섞임
const scopeTpl = (tpl, as) => {
  const stack = []; let out = "", pos = 0; const tagRe = /<(\/?)(sc-for)\b([^>]*)>/g; let m;
  const fix = (s) => s.replace(/\{\{(\s*)([A-Za-z_][\w]*)/g, (a, sp, root) => (["true", "false", "null"].includes(root) || stack.includes(root)) ? a : "{{" + sp + as + "." + root);
  while ((m = tagRe.exec(tpl))) {
    out += fix(tpl.slice(pos, m.index)); pos = m.index;
    if (m[1]) { stack.pop(); out += m[0]; } else { const asM = m[3].match(/\bas="([^"]+)"/); out += fix(m[0]).replace(/\bas="[^"]+"/, asM[0]); stack.push(asM[1]); }   // list="..."는 바깥 이름으로 풀고, as는 안쪽에서 새로 생김
    pos = m.index + m[0].length;
  }
  return out + fix(tpl.slice(pos));
};
const VALS = {}; let nInst = 0;
const inst = (tpl, v) => { const k = "i" + (++nInst); VALS[k] = [v]; return `<sc-for list="{{${k}}}" as="Z">${scopeTpl(tpl, "Z")}</sc-for>`; };
// 입력 값 규격 표용 기록: 어느 템플릿에 어떤 값을 넣었나
const USED = [];
const use = (key, v) => USED.push([key, v]);

// ── 옛 장 읽기(앱에 없는 그림) ──
const { kids, inner } = (() => {
  const VOID = new Set(["input", "br", "img", "hr", "meta", "link"]);
  const kids = (html) => { const out = []; const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)[^>]*>/g; let m, depth = 0, start = -1;
    while ((m = re.exec(html))) { const tag = m[2].toLowerCase(), close = !!m[1], vd = VOID.has(tag);
      if (!close) { if (depth === 0) start = m.index; if (!vd) depth++; else if (depth === 0) out.push(html.slice(start, re.lastIndex)); }
      else { depth--; if (depth === 0) out.push(html.slice(start, re.lastIndex)); } }
    return out; };
  return { kids, inner: (el) => el.slice(el.indexOf(">") + 1, el.lastIndexOf("</")) };
})();
const OLDF = fs.readFileSync(path.join(ROOT, "project/FormParts.dc.html"), "utf8");
const OLD = OLDF.match(/<section[\s\S]*?<\/section>/g).map((s) => { const k = kids(inner(s)); return { head: k[0], body: kids(inner(k[1])), whole: k[1] }; });
const oldBit = (sec, ...idx) => idx.map((i) => OLD[sec].body[i].replace(/border-radius:50%/g, "border-radius:⟦값:모서리-기본⟧px")).join("");   // 동그란 면 금지옛 그림의 둥근 면만 둥근 네모로
const NOAPP = []; // '앱에 아직 없음' 칸 기록
const noApp = (label, html, why) => { NOAPP.push(label); return `<div style="display:flex;flex-direction:column;gap:6px;border:1px dashed ${C("회색-3")};border-radius:10px;padding:10px 12px;background:${C("회색-1.8")}"><span style="align-self:flex-start;font-size:11px;font-weight:⟦값:굵기-700⟧;color:${C("주황-7")};background:${C("주황-2")};border-radius:⟦값:모서리-작은⟧px;padding:2px 6px">앱에 아직 없음 · 옛 그림 그대로</span><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:${C("회색-8")}">${label}</span>${html}${why ? note(why) : ""}</div>`; };

// ── 카드 틀 ──
const CARDS = [];
const card = (no, title, w, where, rule, src, body, meta) => { CARDS.push({ no, title, src, meta }); return `<section data-card="${no}" style="width:${w}px;box-sizing:border-box;background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:16px;padding:22px 24px 24px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:${ACC}">${no}</span><span style="font-size:17px;font-weight:⟦값:굵기-700⟧">${title}</span></div><div style="display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.7;color:${C("회색-8")}">${[["쓰는 곳", where], ["규칙", rule], ["부품 원본", src]].map(([a, b]) => `<div style="display:flex;gap:10px"><span style="width:56px;flex:none;font-weight:⟦값:굵기-700⟧;color:${C("회색-6")}">${a}</span><span style="flex:1;${a === "부품 원본" ? "font-family:ui-monospace,Consolas,monospace;font-size:12px;word-break:break-all;color:" + C("회색-7") : ""}">${b}</span></div>`).join("")}</div>${body}</section>`; };
const well = (inner, o = {}) => `<div style="margin-top:4px;background:${C("회색-1.2")};border-radius:⟦값:모서리-큰⟧px;padding:16px;display:flex;${o.row ? "flex-wrap:wrap;gap:16px;align-items:flex-start" : "flex-direction:column;gap:16px"}">${inner}</div>`;
const col = (inner, w) => `<div style="${w ? `width:${w}px;max-width:100%;` : ""}min-width:0">${inner}</div>`;
const stp = (name, inner) => st(name, inner);

// ═══ 예시 값 ═══
const fd = (q, vals) => LB.fieldMake(q, { vals: vals || {}, set() {} });
const fdInM = LB.fieldInCss("M");
const confirmBase = (o) => Object.assign({ cfOn: true, cfT: "", cfAskOn: true, cfFdOn: false, cfFd: [], cfWarnOn: false, cfWarn: "", cfX: [], cfCancelT: "취소", cfAltOn: false, cfAltT: "", cfOkT: "확인", cfOkDis: "false", cfOkBg: ACC, cfOkBd: ACC, cfOkInk: C("회색-1"), cfOkCur: "pointer", cfOffOn: false, cfOff: "", cfOffNo: !(o && o.cfOffOn), cfOkIc: (o && o.cfOkT === "삭제") ? "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" : "M20 6 9 17l-5-5", cfBtnOn: true }, o);
// 비활성 단추 색은 confirm-lib 원본 글에서 읽음(offW ? '…')
const CLIB = fs.readFileSync(path.join(HERE, "../menus/parts/confirm-lib.js"), "utf8");
const offOf = (k) => { const m = CLIB.match(new RegExp(k + ": offW \\? '(#[0-9A-Fa-f]{6})'")); if (!m) throw new Error("비활성 값 못 찾음: " + k); return m[1]; };
const OFF = { bg: offOf("cfOkBg"), bd: offOf("cfOkBd"), ink: offOf("cfOkInk") };

const build = () => {
  const out = [];
  // ── 01 버튼 ──
  {
    const b1 = confirmBase({ cfOkT: "저장", cfCancelT: "취소" }), b2 = confirmBase({ cfOkT: "삭제", cfCancelT: "취소", cfOkBg: C("빨강-7"), cfOkBd: C("빨강-7") });
    const b3 = confirmBase({ cfOkT: "저장", cfOkDis: "true", cfOkBg: OFF.bg, cfOkBd: OFF.bd, cfOkInk: OFF.ink, cfOkCur: "not-allowed", cfOffOn: true, cfOff: "이름을 입력하면 저장할 수 있습니다." });
    const b4 = confirmBase({ cfOkT: "발송", cfAltOn: true, cfAltT: "시험 발송", cfX: [{ t: "건너뛰기" }] });
    const tl = (o) => Object.assign({ tsIcOn: false, tsOn: false, tsq: "", tsIcC: C("회색-6"), fdBare: LB.fieldBareCss(), tools: [] }, o);
    const tools = [{ label: "필터", icon: "M22 3H2l8 9.5V19l4 2v-8.5z", on: "true", bg: C("파랑-2"), ic: ACC, bd: true, bt: "2", bc: ACC }, { label: "정렬", icon: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4", on: "false", bg: "transparent", ic: C("회색-8") }, { label: "숨기기", icon: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", on: "false", bg: C("주황-2"), ic: C("주황-7") }];
    use("btns", { ah: b1 }); use("tools", tl({ tools }));
    const reg = { sel: { regCount: 2 }, accent: ACC, regs: [] };
    use("reg", reg);
    out.push(card("01", "버튼", 580, "확인 창 · 보조창 단추 줄 · 화면 헤드 도구 · 보조창 글자 단추 — 모든 화면", "주 버튼은 한 줄에 하나(고른 강조색 바탕). 위험 확인은 빨강 바탕, 못 누를 때는 회색 바탕 + 이유 한 줄. 헤드 도구는 36px 아이콘 단추(켜짐 = 연한 파랑, 거름 걸림 = 연한 주황, 개수는 모서리 배지). 글자 단추는 높이 36px, 배경 없음, 강조색 글자.",
      "tpl/confirm-box.html(단추 줄) · menus/parts/title-row.html(도구) · tpl/form-reg-card.html(글자 단추)",
      well(
        stp("확인 창 단추 줄 · 기본", `<div style="width:420px;max-width:100%">${inst(T.btns, { ah: b1 })}</div>`) +
        stp("위험 확인(삭제)", `<div style="width:420px;max-width:100%">${inst(T.btns, { ah: b2 })}</div>`) +
        stp("못 누름(비활성) + 이유", `<div style="width:420px;max-width:100%">${inst(T.btns, { ah: b3 })}</div>`) +
        stp("보조 · 다른 길 단추가 붙을 때", `<div style="width:420px;max-width:100%">${inst(T.btns, { ah: b4 })}</div>`) +
        stp("화면 헤드 아이콘 도구(필터 켜짐 · 정렬 · 숨기기 거름)", `<div style="display:flex;align-items:center;gap:2px">${inst(T.tools, tl({ tools }))}</div>`) +
        stp("글자 단추 \"+ 수강등록\"", `<div style="width:420px;max-width:100%">${inst(T.reg.slice(0, T.reg.indexOf("<sc-for")), reg)}</div>`) +
        noApp("저장 중… (돌아가는 표시가 붙은 단추)", oldBit(0, 5), "앱 단추는 누르면 바로 저장하고 '저장 중' 모양이 없음. 기획에만 있음.")
      ), "실제"));
  }
  // ── 02 텍스트·숫자 입력 ──
  {
    const vals = { a1: "예시 학생 A", a4: "12", a5: "350000", a7: "예시-키" };
    const flds = [fd({ id: "a1", label: "이름", kind: "text", req: true }, vals), fd({ id: "a2", label: "학교", kind: "text", ph: "학교 이름" }, vals),
      fd({ id: "a3", label: "이름 (필수)", kind: "text", ph: "입력하세요", err: "이름을 입력해 주세요." }, vals), fd({ id: "a4", label: "인원", kind: "num", unit: "명" }, vals),
      fd({ id: "a5", label: "수강료", kind: "money" }, vals), fd({ id: "a6", label: "메모", kind: "long", ph: "메모를 적어 주세요" }, vals), fd({ id: "a7", label: "인증키", kind: "secret" }, vals)];
    const ah = confirmBase({ cfFdOn: true, cfFd: flds });
    use("fields", { ah, fdInM });
    const spec = { title: "학생 정보", sections: [{ title: "기본", rows: [{ id: "n1", label: "이름", type: "text", value: "예시 학생 A", req: true }, { id: "n2", label: "학교", type: "text", value: "" }, { id: "n3", label: "학생 번호", type: "readonly", value: "자동 부여" }] }] };
    const fm = fmInst({ frmE: "n2", frmV: "예시중학" }), v1 = fm.frmVals(spec, ACC);
    use("form", v1);
    out.push(card("02", "텍스트 · 숫자 입력", 580, "확인 창 · 새 줄 폼 입력 칸(fieldMake) · 보조창 속성 줄(frmVals) — 학생 · 직원 · 클래스 등 모든 화면", "라벨은 칸 위(필수는 *), 오류 문구는 칸 아래 빨강 + 빨강 테두리. 칸 높이 36px(새 줄 폼 44px). 숫자 · 금액은 단위가 칸 오른쪽(금액 = 원, 천 단위 쉼표), 긴 글 · 가려 쓰는 칸은 같은 칸 모양에 종류만 다름. 보조창 속성 줄은 줄 전체를 누르면 그 자리에서 입력으로 바뀜(Enter · 칸 밖 누름 = 저장, Esc = 취소).",
      "menus/parts/field-lib.js(fieldMake · fieldInCss) · tpl/confirm-box.html · parts/form-methods.js(frmVals) · parts/form-tpl.html",
      well(stp("확인 창 입력 칸 — 글 · 안내 글 · 오류 · 숫자 · 금액 · 긴 글 · 가림", `<div style="width:420px;max-width:100%">${inst(T.fields, { ah, fdInM })}</div>`) +
        stp("보조창 속성 줄 — 학교 칸을 눌러 고치는 중 · 학생 번호는 보기만", `<div style="width:420px;max-width:100%;transform:translateZ(0)">${inst(T.form, v1)}</div>`)), "실제"));
  }
  // ── 03 선택·체크·라디오·토글 ──
  {
    const vals = { b1: "중2", b2: "1", b3: "월,수", b4: "수학,영어", b5: "이번 회차만" };
    const flds = [fd({ id: "b1", label: "학년", kind: "sel", opts: ["초6", "중1", "중2", "중3"] }, vals), fd({ id: "b2", label: "보호자에게 안내 포함", kind: "check" }, vals),
      fd({ id: "b3", label: "수업 요일(여러 개)", kind: "multi", opts: ["월", "화", "수", "목", "금"] }, vals), fd({ id: "b4", label: "과목(칩 여러 개 + 직접 입력)", kind: "chip", opts: ["수학", "영어", "과학"], add: true }, vals),
      fd({ id: "b5", label: "적용 범위(하나만)", kind: "chip", one: true, opts: ["이번 회차만", "반복 계획 전체"] }, vals)];
    const ah = confirmBase({ cfFdOn: true, cfFd: flds });
    use("fields", { ah, fdInM });
    const spec = { title: "수업 설정", sections: [{ title: "알림", rows: [{ id: "s1", label: "학년", type: "select", value: "중2", options: ["초6", "중1", "중2", "중3"] }, { id: "s2", label: "알림 켜기", type: "toggle", value: true, hint: "보호자에게 안내 포함" }, { id: "s3", label: "자동 발송", type: "toggle", value: false }] }] };
    const vC = fmInst({}).frmVals(spec, ACC), vO = fmInst({ frmO: "s1" }).frmVals(spec, ACC);
    use("form", vO);
    out.push(card("03", "선택 · 체크 · 라디오 · 토글", 580, "확인 창 · 새 줄 폼(fieldMake sel · check · multi · chip) · 보조창 속성 줄(frmVals select · toggle)", "터치 영역 44px 이상(보조창 줄) · 고르기는 브라우저 기본 창 대신 앱 공용 고르기 창(둥글기 12 · 안쪽 8 · 줄 36px · 고른 줄 연한 바탕 + ✓). 하나만 고르는 곳은 칩 one, 여러 개는 칩 · 체크 목록. 토글은 32x18, 켜면 강조색.",
      "menus/parts/field-lib.js(fieldMake · fdChip) · parts/fd-chip.html · tpl/confirm-box.html · parts/form-methods.js · parts/form-tpl.html",
      well(stp("확인 창 — 고르기 · 체크 · 여러 개 · 칩(여러 개 · 하나만)", `<div style="width:420px;max-width:100%">${inst(T.fields, { ah, fdInM })}</div>`) +
        stp("보조창 속성 줄 — 닫힌 고르기 · 토글 켬 · 끔", `<div style="width:420px;max-width:100%;transform:translateZ(0)">${inst(T.form, vC)}</div>`) +
        stp("보조창 속성 줄 — 고르기 창 열림", `<div style="width:420px;max-width:100%;min-height:220px;transform:translateZ(0)">${inst(T.form, vO)}</div>`) +
        noApp("라디오 (동그란 선택 2개)", oldBit(2, 2, 3), "앱은 하나만 고르는 곳에 칩 one을 씀. 라디오 단추는 아직 없음.")), "실제"));
  }
  // ── 04 날짜·시간 ──
  {
    const vals = { d1: "2026-12-09", d2: "16:00", d3: "17:30", d4: "2026-12-09T16:00" };
    const flds = [fd({ id: "d1", label: "날짜", kind: "date" }, vals), fd({ id: "d2", label: "시작 시간", kind: "time" }, vals), fd({ id: "d3", label: "끝 시간", kind: "time", err: "끝나는 시간이 시작보다 빨라요" }, vals), fd({ id: "d4", label: "날짜 · 시간", kind: "datetime" }, vals)];
    const ah = confirmBase({ cfFdOn: true, cfFd: flds });
    use("fields", { ah, fdInM });
    out.push(card("04", "날짜 · 시간 입력", 580, "확인 창 · 새 줄 폼(fieldMake date · time · datetime) — 달력 팝오버는 C-P19 날짜 고르기", "칸은 브라우저 날짜 · 시간 입력(높이 36px)을 앱 입력 칸 모양으로 감쌈. 틀린 값은 칸 아래 빨강 한 줄 + 빨강 테두리. 달력 창은 따로 C-P19.",
      "menus/parts/field-lib.js(fieldMake) · tpl/confirm-box.html",
      well(stp("날짜 · 시작 · 끝(오류) · 날짜와 시간", `<div style="width:420px;max-width:100%">${inst(T.fields, { ah, fdInM })}</div>`)), "실제"));
  }
  // ── 05 알림 배너 ──
  {
    const nt = { ntText: "저장했습니다.", ntCan: true }, nt2 = { ntText: "학생 3명을 보류로 옮겼습니다.", ntCan: false };
    const fm = fmInst({}).frmVals({ title: "경고", warn: "등록 보류 중인 학생입니다. 수강 등록을 하면 보류가 풀립니다.", sections: [] }, ACC);
    const ah = confirmBase({ cfWarnOn: true, cfWarn: "미납 청구 3건이 있습니다. 확인 뒤 발송해 주세요." });
    const f2 = confirmBase({ cfFdOn: true, cfFd: [fd({ id: "e1", label: "이름", kind: "text", err: "이름을 입력해 주세요." }, {})] });
    use("notice", nt); use("warn", { ah }); use("form", fm);
    out.push(card("05", "알림 배너", 580, "화면 아래 알림 줄(되돌리기) · 확인 창 · 보조창 위쪽 경고 · 입력 칸 아래 오류", "닫기는 시간이 지나면 저절로(되돌리기가 붙은 줄은 단추로). 경고는 연한 주황 상자 한 줄, 오류는 입력 칸 아래 빨강 글자. 색만으로 뜻을 전하지 않고 글을 같이 씀.",
      "tpl/form-notice.html(새) · tpl/confirm-box.html(경고 · 오류) · parts/form-tpl.html(보조창 경고)",
      well(stp("알림 줄 — 되돌리기 있음", `<div>${inst(T.notice, nt)}</div>`) + stp("알림 줄 — 알림만", `<div>${inst(T.notice, nt2)}</div>`) +
        stp("확인 창 경고 상자", `<div style="width:420px;max-width:100%">${inst(T.warn, { ah })}</div>`) +
        stp("보조창 경고 줄", `<div style="width:420px;max-width:100%">${inst(T.form.slice(0, T.form.indexOf("<style>")) + "</section></sc-if>", fm)}</div>`) +
        stp("입력 칸 오류 글", `<div style="width:420px;max-width:100%">${inst(T.fields, { ah: f2, fdInM })}</div>`) +
        noApp("정보 · 성공 배너 (파랑 · 초록 한 줄 상자)", oldBit(4, 0, 1), "앱은 알림 줄(어두운 줄)과 경고 상자만 씀.")), "실제"));
  }
  // ── 06 상태 칩·옵션 색 ──
  {
    const stu = ["재원", "신규문의", "수강 예정", "등록 보류", "퇴원"].map((s) => (LB.valStu ? LB.valStu(s) : null) || LB.valMake("dot", s, ({ "재원": "진행", "수강 예정": "대기", "신규문의": "대기", "등록 보류": "대기", "퇴원": "끝" })[s] || "끝")), dots = ["진행", "대기", "문제", "끝"].map((k) => LB.valMake("dot", { 진행: "진행 중", 대기: "대기", 문제: "문제", 끝: "끝남" }[k], k));
    const optNames = PAL.slice(1).map((r) => LB.valMake("chip", r[4], [r[2], r[3]]));
    const one = (cells, flag) => `<div style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center">${inst(`<sc-for list="{{cells}}" as="c">${T[flag]}</sc-for>`, { cells })}</div>`;
    use("cellG", { cells: optNames }); use("cellC", { cells: stu });
    const multi = [{ isM: true, chips: [{ t: "수학", bg: pal("blue")[2], ink: pal("blue")[3] }, { t: "영어", bg: pal("green")[2], ink: pal("green")[3] }] }];
    out.push(card("06", "상태 칩 · 옵션 색상", 580, "표 칸 · 보조창 값 줄 · 카드 · 목록 · 캘린더 — val-lib valMake 한 곳에서 만듦", "배지 두 가지: 옵션 칩 = 바탕색 + 글자(높이 24 · 모서리 4, 옵션 10색). 상태 표시 = 8px 둥근 네모 점 + 글자(바탕 없음, 뜻 4색 고정: 진행 초록 · 대기 주황 · 문제 빨강 · 끝 회색). 학생 상태 7가지는 이 뜻 4색으로 묶임. 색만이 아니라 글자를 같이 씀.",
      "menus/parts/val-lib.js(valMake · STONE) · menus/parts/opt-lib.js(optChipCss) · tpl/table-grid.html(칸 모양)",
      well(stp("학생 상태 — 재원 · 신규문의 · 수강 예정 · 등록 보류 · 퇴원", one(stu, "cellC")) + stp("상태 표시 뜻 4색 — 진행 · 대기 · 문제 · 끝", one(dots, "cellC")) +
        stp("옵션 칩 — 옵션 색 10색(기본 뺌 9색)", one(optNames, "cellG")) +
        stp("여러 개 칩 — 한 칸에 칩 둘", `<div>${inst(`<sc-for list="{{cells}}" as="c">${T.cellM}</sc-for>`, { cells: multi })}</div>`))
      , "실제"));
    use("cellM", { cells: multi });
  }
  // ── 07 검색·필터 바 ──
  {
    const tl = (o) => Object.assign({ tsIcOn: false, tsOn: false, tsq: "", tsIcC: C("회색-6"), fdBare: LB.fieldBareCss(), tools: [] }, o);
    const tools = [{ label: "필터", icon: "M22 3H2l8 9.5V19l4 2v-8.5z", on: "true", bg: C("파랑-2"), ic: ACC, bd: true, bt: "2", bc: ACC }, { label: "정렬", icon: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4", on: "false", bg: "transparent", ic: C("회색-8") }, { label: "그룹화", icon: "M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5", on: "false", bg: "transparent", ic: C("회색-8") }, { label: "숨기기", icon: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", on: "false", bg: "transparent", ic: C("회색-8") }];
    const v1 = tl({ tsIcOn: true, tools }), v2 = tl({ tsOn: true, tsq: "예시", tsIcC: C("주황-7"), tools });
    use("tools", v2);
    out.push(card("07", "검색 · 필터 바", 580, "모든 표 · 카드 화면의 머리(제목 줄 오른쪽)", "돋보기를 누르면 그 자리에서 폭 200 입력으로 펼쳐짐(비면 바깥 누름 · Esc로 접힘, 검색어가 있으면 펼친 채 돋보기가 주황). 필터 · 정렬 · 그룹화 · 숨기기 · 보기는 36px 아이콘 단추 + 팝오버(규칙 · 끌어서 정렬)이고 걸린 개수가 배지로 붙음.",
      "menus/parts/title-row.html · menus/parts/field-lib.js(fieldBareCss)",
      well(stp("접힘 — 돋보기 + 도구", `<div style="display:flex;align-items:center;gap:2px">${inst(T.tools, v1)}</div>`) + stp("펼침 — 검색어가 있음 + 도구", `<div style="display:flex;align-items:center;gap:2px">${inst(T.tools, v2)}</div>`) +
        noApp("필터 칩 줄(걸린 거름을 칩으로 쌓고 한 번에 초기화) · 페이지 숫자 · 이전 / 다음", oldBit(6, 1, 2), "앱은 필터를 팝오버 규칙 줄로 걸고 페이지 숫자 없이 끝까지 이어 보여 줌.")), "실제"));
  }
  // ── 08 표·행 ──
  {
    const g = gridVals({ cols: [{ id: "n", label: "이름", w: 150, k: "N" }, { id: "s", label: "학교 · 학년", w: 160, k: "X" }, { id: "e", label: "등록", w: 150, k: "X" }, { id: "t", label: "상태", w: 110, k: "C" }],
      rows: [{ name: "예시 학생 A", cells: ["예시 학생 A", "예시중 · 중2", "수학 · 영어", ["재원", "진행"]] }, { name: "예시 학생 B", sel: true, cells: ["예시 학생 B", "예시중 · 중3", "수학", ["재원", "진행"]] }, { name: "예시 학생 C", cells: ["예시 학생 C", "예시고 · 고1", "영어 (종료)", ["퇴원", "끝"]] }] });
    use("grid", g);
    out.push(card("08", "표 · 행", 760, "모든 표 화면(학생 · 직원 · 클래스 …) — 표 칸 모양은 C-P04b/C-P37 표 보기가 이어서 설명", "행 전체가 눌림. 선택 행은 연한 파랑, 머리는 위에 붙고(sticky) 열 머리를 누르면 메뉴, 끌면 순서, 가장자리를 끌면 너비. 칸 안 모양은 칸 종류(이름 · 글 · 칩 · 점 · 진행 막대)가 정함.",
      "tpl/table-grid.html · menus/parts/grid-lib.js(trows · gcols)",
      well(`<div style="overflow:hidden;max-width:100%">${inst(T.grid, g)}</div>`), "실제"));
  }
  // ── 09 연락처 줄·파일 첨부·등록 이력 줄 ──
  {
    out.push(card("09", "연락처 줄 · 파일 첨부 · 등록 이력 줄", 580, "학생 보조창 · 보호자 · 첨부 · 등록 이력(기획) — 앱은 보호자 칩 · 첨부 칩 · 수강 카드로 따로 그림", "번호는 예시. 실제 발신은 확인 필요. 앱에서는 보호자를 칩으로 고르고(칩마다 번호), 첨부는 피드 입력의 작은 칩, 등록은 카드 06 · 13이 그림.",
      "(옛 장 FormParts.dc.html 해당 카드 — 앱 원본 없음)", well(noApp("연락처 줄 · 파일 줄 · 등록 이력 줄 (줄 카드 3개)", oldBit(8, 0, 1, 2).replace("김서연", "예시 학생 A"), "앱에는 이 모양의 줄 카드가 없음. 기획에만 있음.")), "옛그림"));
  }
  // ── 10 6열 학생 표 ──
  {
    const g = gridVals({ cols: [{ id: "n", label: "이름", w: 140, k: "N" }, { id: "s", label: "학교", w: 110, k: "X" }, { id: "y", label: "학년", w: 80, k: "G" }, { id: "e", label: "등록", w: 120, k: "X" }, { id: "a", label: "이번 주 출석", w: 150, k: "V" }, { id: "t", label: "상태", w: 120, k: "C" }],
      rows: [{ name: "예시 학생 A", sel: true, cells: ["예시 학생 A", "예시중", ["중2", "blue"], "수학 · 영어", ["출석 3/3", 100, "초록"], ["재원", "진행"]] }, { name: "예시 학생 B", cells: ["예시 학생 B", "예시중", ["중3", "purple"], "수학", ["출석 2/3", 67, "주황"], ["재원", "진행"]] }, { name: "예시 학생 C", cells: ["예시 학생 C", "예시고", ["고1", "green"], "수강 전", ["해당 없음", 0, "회색"], ["신규문의", "대기"]] }] });
    use("grid", g);
    out.push(card("10", "6열 학생 표 (머리 전체 선택 · 이번 주 출석 열)", 880, "학생 화면 표 — 이름 · 학교 · 학년 칩 · 등록 · 이번 주 출석 · 상태", "머리는 위에 붙고(sticky) 첫 행은 선택 상태(연한 파랑). 학교는 글 칸, 학년은 옵션 칩 칸, 출석은 글 + 진행 막대 칸, 상태는 점 + 글자 칸.",
      "tpl/table-grid.html · menus/parts/val-lib.js(valMake) · menus/parts/grid-lib.js",
      well(`<div style="overflow:hidden;max-width:100%">${inst(T.grid, g)}</div>`), "실제"));
  }
  // ── 11 학교·학년 칸·출석 알약 ──
  {
    const yr = [["중2", "blue"], ["중3", "purple"], ["고1", "green"], ["초6", "orange"]].map(([t, k]) => LB.valMake("chip", t, [pal(k)[2], pal(k)[3]]));
    const sc = ["예시중", "예시중", "예시고", "예시초"].map((t) => ({ isX: true, text: t, meta: "" }));
    const pr = [["출석 3/3", 100, "초록"], ["출석 2/3", 67, "주황"], ["결석 1", 33, "빨강"], ["해당 없음", 0, "회색"]].map(([t, w, k]) => ({ isV: true, text: t, vWt: 500, vInk: C("회색-9"), vTr: C("회색-2"), vW: w, vBg: C(k === "초록" ? "초록-5" : k === "주황" ? "주황-7" : k === "빨강" ? "빨강-5" : "회색-4") }));
    use("cellG", { cells: yr }); use("cellX", { cells: sc }); use("cellV", { cells: pr });
    const row = (cells, flag, w) => `<div style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:14px;${w ? `width:${w}px;max-width:100%;` : ""}">${inst(`<sc-for list="{{cells}}" as="c">${T[flag]}</sc-for>`, { cells })}</div>`;
    out.push(card("11", "학교 · 학년 칸 · 출석 칸", 580, "학생 표 · 학생 보조창 목록", "학교는 글 칸(회색 글자), 학년은 옵션 칩 칸(모서리 4, 학년마다 옵션 색). 이번 주 출석은 글 + 진행 막대(막대 색이 뜻: 다 옴 초록 · 일부 주황 · 결석 빨강 · 해당 없음 회색).",
      "tpl/table-grid.html(칸 모양) · menus/parts/val-lib.js(valMake chip) · menus/parts/opt-lib.js",
      well(stp("학교 칸(글)", row(sc, "cellX")) + stp("학년 칸(옵션 칩)", row(yr, "cellG")) + stp("이번 주 출석 칸(글 + 막대)", `<div style="display:flex;flex-direction:column;gap:6px;font-size:14px">${pr.map((_, i) => `<div style="width:200px">${inst(`<sc-for list="{{cells}}" as="c">${T.cellV}</sc-for>`, { cells: [pr[i]] })}</div>`).join("")}</div>`) +
        noApp("출석 알약(999px 둥근 알약 칩 — 출석 3/3 · 2/3 · 결석 · 해당 없음)", oldBit(10, 1), "앱은 알약 대신 글 + 막대 칸(위)을 씀. 알약은 기획에만 있음.")), "실제"));
  }
  // ── 12 서랍 안 탭줄 ──
  {
    const tabs = ["등록", "시간표", "학습기록", "수강료"].map((label, i) => ({ label, on: i === 0 ? "true" : "false", line: i === 0 ? ACC : "transparent", ink: i === 0 ? C("회색-9") : C("회색-6"), weight: i === 0 ? 700 : 500 }));
    const v = { ah: { tabsOn: true, label: "학생 상세", tabs } };
    use("tabs", v);
    out.push(card("12", "서랍 안 탭줄 (밑줄형)", 580, "보조창(서랍) 머리 아래 — 학생 · 직원 · 클래스 등 탭이 있는 보조창", "높이 44px, 고른 탭은 굵은 글자 + 2px 밑줄(강조색), 줄 전체 아래 1px 선.",
      "tpl/aside-head.html · menus/parts/aside-lib.js(tabs)", well(`<div style="width:420px;max-width:100%;background:${C("회색-1")};border-radius:⟦값:모서리-기본⟧px">${inst(T.tabs, v)}</div>`), "실제"));
  }
  // ── 13 등록 카드 ──
  {
    const rg = (cls, bg, ink, state, sink, period, time) => ({ cls, bg, ink, state, sink, period, time, endOn: true });
    const v = { sel: { regCount: 2 }, accent: ACC, regs: [rg("중2 수학 A반", pal("green")[2], pal("green")[3], "수강 중", C("초록-6"), "2026.03.02 ~ 진행 중", "월·수 16:00–17:30 · 그룹 수업 / 그룹 진도"), rg("중2 영어 클리닉", pal("orange")[2], pal("orange")[3], "수강 중", C("초록-6"), "2026.09.01 ~ 진행 중", "금 18:00–19:00 · 그룹 수업 / 개별 진도")] };
    use("reg", v);
    out.push(card("13", "등록 카드 · \"+ 수강등록\" 글자 단추", 580, "학생 보조창 등록 탭", "반 칩(옵션 색) · 상태 글자 · 기간 · 시간 · 열기 / 종료하기 단추(32px). 글자 단추는 높이 36px, 배경 없음, 강조색 글자. 반을 옮기는 것이 아니라 기존 수강을 종료하고 새 수강을 추가함.",
      "tpl/form-reg-card.html(새)", well(`<div style="width:420px;max-width:100%">${inst(T.reg, v)}</div>`), "실제 · 새 tpl"));
  }
  // ── 14 점선 빈 자리 상자 ──
  {
    out.push(card("14", "점선 빈 자리 상자", 580, "아직 만들지 않은 탭 · 내용 자리(기획) — 앱은 비어 있을 때 점선 상자(알림톡 줄 등)를 화면마다 직접 그림", "1px 점선, 12px 모서리, 가운데 글자.", "(옛 장 FormParts.dc.html 해당 카드)",
      well(noApp("점선 빈 자리 상자", OLD[13].whole, "같은 점선 상자가 앱에 있지만 화면마다 직접 박혀 있고 공용 부품(tpl)은 아직 없음.")), "옛그림"));
  }
  return out;
};

// ── 보조창 속성 줄 값(form-methods.js frmVals) — 클래스 메서드 모음이라 lib-bridge와 같은 길로 읽음 ──
const FMCLS = new Function("return (class {" + rd("form-methods.js") + "\n})")();
function fmInst(state) { const o = new FMCLS(); o.state = Object.assign({}, state); o.setState = () => {}; return o; }

// ── 표 줄 값(엔진 grid-lib trows · tcols 와 같은 이름 · 꼴) ──
function gridVals({ cols, rows }) {
  const rowH = 45, W = cols.map((c) => c.w), gcols = "0px" + W.map((w) => " " + w + "px").join("") + " 48px";
  const base = (k) => ({ gc: k + 2, zi: 1, tx: 0, ty: "0px", tr: "none", cbg: "transparent", ms: "", ml: "" });
  const tcols = cols.map((c, k) => ({ id: c.id, gc: k + 2, ink: C("회색-6"), label: c.label, bg: "transparent", zi: 1, tx: 0, tr: "none", menu: false, rsBg: C("회색-3") }));
  const trows = rows.map((r) => ({ isRow: true, name: r.name, rsk: r.name, fl: "0", dg: "", dposT: "", bgv: r.sel ? C("파랑-2") : C("회색-1"), bi: `linear-gradient(${C("회색-2")},${C("회색-2")})`, br: "no-repeat", bs: "100% 1px", bp: "0 0", bar: "", act: false, chk: !!r.sel, mShow: false, mOn: false, mItems: [],
    cells: r.cells.map((v, k) => { const c = cols[k], b = Object.assign(base(k), { id: c.id });
      if (c.k === "N") return Object.assign(b, { isN: true, name: v, nInk: C("회색-9"), nIcOn: false });
      if (c.k === "X") return Object.assign(b, { isX: true, text: v, meta: "" });
      if (c.k === "G") return Object.assign(b, LB.valMake("chip", v[0], [pal(v[1])[2], pal(v[1])[3]]));
      if (c.k === "C") return Object.assign(b, LB.valMake("dot", v[0], v[1]));
      if (c.k === "V") return Object.assign(b, { isV: true, text: v[0], vWt: 500, vInk: C("회색-9"), vTr: C("회색-2"), vW: v[1], vBg: C(({ 초록: "초록-5", 주황: "주황-7", 회색: "회색-4" })[v[2]]) });
      throw new Error("칸 종류 없음"); }) }));
  return { tblOn: true, tblMb: 0, scrR: null, scrL: null, gcols, hrZ: 6, allInp: true, allChk: false, allMid: false, tcols, colsOnS: "false", colsOn: false, colsList: [], vTop: 0, vBot: 0, trows, rowH, rowHs: rowH + "px", rhPad: "12px 16px", rhCS: "padding-top:0;padding-bottom:0;align-self:stretch;display:flex;align-items:center;", rhCL: "padding-top:0;padding-bottom:0;align-self:stretch;line-height:" + (rowH - 1) + "px;", wrapWs: "nowrap", rowW: 96 + W.reduce((a, b) => a + b, 0), tonOn: false, tonL: [], emLineOn: false, rowAddOn: false, rowGoOn: false, rowGo: [], noun: "학생" };
}

const body = build();

// ── 끝 카드: 쓰는 곳 ──
const SP = JSON.parse(fs.readFileSync(path.join(HERE, "sheet-parts.json"), "utf8"))["C-P04a"] || [];
const MAN = (() => { const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/rebuild.cjs"), "--where"], { cwd: ROOT, encoding: "utf8" }); return (r.stdout || "").split("\n").slice(1).join(" ").trim().split(/\s+/).filter(Boolean); })();
const SRC = { "field-lib.js": [], "val-lib.js": [], "opt-lib.js": [], "confirm-lib.js": [], "grid-lib.js": [], "aside-lib.js": [] };
for (const id of MAN) { const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools/rebuild.cjs"), "--where", id], { cwd: ROOT, encoding: "utf8" }); const o = r.stdout || ""; for (const k of Object.keys(SRC)) { const m = o.match(new RegExp("(\\d+)줄\\s+\\d+자\\s+블록 parts/" + k.replace(".", "\\."))); if (m) SRC[k].push(id); } }
const where = (() => {
  const chips = (a) => a.length ? a.map((x) => `<span style="display:inline-block;padding:1px 7px;margin:2px 4px 2px 0;border-radius:⟦값:모서리-작은⟧px;background:${C("회색-2")};color:${C("회색-8")};font-size:12px">${x}</span>`).join("") : note("(없음)");
  const groups = []; for (const k of Object.keys(SRC)) { const key = SRC[k].join(","); const g = groups.find((x) => x.key === key); if (g) g.libs.push(k); else groups.push({ key, libs: [k], ids: SRC[k] }); }
  const rowsHtml = groups.map((g) => `<div style="display:flex;gap:12px;padding:8px 0;border-top:1px solid ${C("회색-2")}"><span style="width:230px;flex:none;font-family:ui-monospace,Consolas,monospace;font-size:12px;color:${C("회색-7")};line-height:1.8">${g.libs.map((k) => "parts/" + k).join("<br>")}</span><span style="width:60px;flex:none;font-size:12px;color:${C("회색-6")}">${g.ids.length}개 화면</span><span style="flex:1;line-height:1.9">${chips(g.ids)}</span></div>`).join("");
  const perCard = CARDS.map((c) => `<div style="display:flex;gap:12px;padding:6px 0;border-top:1px solid ${C("회색-2")};font-size:12px;line-height:1.6"><span style="width:26px;flex:none;font-weight:⟦값:굵기-700⟧;color:${ACC}">${c.no}</span><span style="width:210px;flex:none;font-weight:⟦값:굵기-700⟧">${c.title.replace(/\s*\(.*$/, "")}</span><span style="flex:1;font-family:ui-monospace,Consolas,monospace;color:${C("회색-7")};word-break:break-all">${c.src}</span><span style="width:84px;flex:none;color:${c.meta === "옛그림" ? C("주황-7") : C("초록-6")};font-weight:⟦값:굵기-700⟧">${c.meta === "옛그림" ? "앱에 아직 없음" : "앱 부품"}</span></div>`).join("");
  return card("15", "쓰는 곳", 1320, "sheet-parts.json C-P04a 줄 = " + SP.map((x) => `<b>${x}</b>`).join(" · ") + " — 부품 보기가 rebuild --where 출처 표로 화면 이름을 붙임", "화면이 이 부품을 부르는 줄 수는 화면마다 다름. 아래 화면 목록은 이 장을 만들 때 rebuild --where 출처 표에서 센 것(블록 줄이 있는 화면).", "tools/parts/sheet-parts.json · tools/rebuild.cjs --where <화면>",
    `<div style="display:flex;flex-direction:column;margin-top:4px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧;margin:4px 0">이 부품을 품은 화면(매니페스트 ${MAN.length}개 가운데)</span>${rowsHtml}<span style="font-size:13px;font-weight:⟦값:굵기-700⟧;margin:14px 0 4px">이 장의 카드별 부품 원본</span>${perCard}</div>`, "끝");
})();

// ── 끝 카드: 입력 값 규격 ──
// 템플릿 값 이름 자동 읽기: {{값}} 을 모아 (안쪽 sc-for 이름은 그 목록 이름으로 풀어) 예시 값과 형 · 뜻을 붙임
const MEAN = { cfFd: "입력 칸 목록(fieldMake 값 하나가 한 칸)", cfFdOn: "입력 칸 묶음 보임", cfWarn: "경고 글", cfWarnOn: "경고 상자 보임", cfX: "더 붙는 보조 단추 목록 {t, pick}", cfCancelT: "취소 단추 글", cfAltOn: "다른 길 단추 보임", cfAltT: "다른 길 단추 글", cfOkT: "확인 단추 글", cfOkDis: "확인을 못 누름('true')", cfOkBg: "확인 단추 바탕색", cfOkBd: "확인 단추 테두리색", cfOkInk: "확인 단추 글자색", cfOkCur: "확인 단추 커서", cfOffOn: "못 누르는 이유 보임", cfOff: "못 누르는 이유 글",
  label: "칸 이름", selOn: "고르기 칸(select)", longOn: "긴 글 칸", inOn: "한 줄 입력 칸", type: "입력 종류(text · number · date · time …)", mode: "모바일 키보드 종류", v: "칸 값(금액은 쉼표 붙은 글)", ph: "안내 글(placeholder)", opts: "고르기 후보 [{v, t}]", bd: "테두리색(오류면 빨강)", errOn: "오류 글 보임", err: "오류 글", unitOn: "단위 보임", unit: "단위 글(원 · 명)", sgOn: "추천 칩 보임", sg: "추천 칩 목록 {t, bg, ink}", ckOn: "체크 칸", ckV: "체크 켜짐", muOn: "여러 개 체크 칸", mu: "여러 개 체크 목록 {t, on}", chOn: "칩 고르기 칸", ch: "칩 목록 {t, on, css}", chAddOn: "직접 입력 보임", chAddPh: "직접 입력 안내 글", secOn: "가려 쓰는 칸", showT: "보이기/가리기 단추 글", fdInM: "한 줄 입력 칸 겉모양(fieldInCss 'M')", chg: "값이 바뀔 때 부르는 함수",
  tsIcOn: "접힌 돋보기 보임", tsOn: "검색 칸 펼침", tsq: "검색어", tsIcC: "돋보기 색(검색어 있으면 주황)", fdBare: "테두리 없는 칸 겉모양(fieldBareCss)", tools: "머리 도구 단추 목록 {label, icon, on, bg, ic, bd, bt, bc}", closeTs: "검색 닫기", typeTs: "검색어 입력", tsOpen: "검색 열기",
  tabsOn: "탭줄 보임", tabs: "탭 목록 {label, on, line, ink, weight}", ntText: "알림 글", ntCan: "되돌리기 단추 보임", ntUndo: "되돌리기 누름",
  regCount: "수강 건수", regs: "수강 카드 목록 {cls, bg, ink, state, sink, period, time, endOn}", regAdd: "+ 수강등록 누름", accent: "강조색",
  frmOn: "폼 보임", frmTitle: "폼 이름(읽는 이름)", frmHeadOn: "폼 머리 줄 보임", frmHeadL: "머리 줄 라벨", frmHeadV: "머리 줄 값", frmWarnOn: "경고 줄 보임", frmWarn: "경고 글", frm: "줄 목록(구역 제목 · 칸 줄)",
  gcols: "열 너비 CSS(48px … 48px)", tcols: "열 머리 목록 {id, gc, label, ink, bg}", trows: "줄 목록 {name, bgv, chk, cells}", cells: "줄 안 칸 목록", rowH: "줄 높이(px)", rowHs: "줄 높이 CSS", rhPad: "칸 안쪽 여백", rhCS: "칸 세로 가운데 CSS", rhCL: "글 칸 줄 높이 CSS", rowW: "표 너비", tblOn: "표 보임", allInp: "전체 선택 체크 보임", wrapWs: "줄바꿈 방식", text: "칸 글", gbg: "칩 바탕", gink: "칩 글자", cdot: "점 색(둥근 네모)", isG: "옵션 칩 칸", isC: "점 + 글자 칸", isM: "여러 칩 칸", isV: "글 + 막대 칸", isX: "글 칸", isN: "이름 칸", name: "이름", vW: "막대 길이(%)", vBg: "막대 색", vTr: "막대 바탕", vInk: "글자색", vWt: "글자 굵기", chips: "칩 목록 {t, bg, ink}" };
const typeOf = (v) => v === undefined ? "" : typeof v === "function" ? "함수" : typeof v === "boolean" ? "참거짓" : Array.isArray(v) ? "목록" : v && typeof v === "object" ? "묶음" : typeof v === "number" ? "숫자" : "글";
const prevOf = (v) => v === undefined ? "" : typeof v === "function" ? "(부르는 쪽이 연결)" : Array.isArray(v) ? "[" + v.length + "개]" : v && typeof v === "object" ? "{…}" : String(v).length > 34 ? String(v).slice(0, 32) + "…" : String(v);
const tplNames = (tpl, key) => { const names = [], seen = new Set(), stack = []; const re = /<(\/?)sc-for\b([^>]*)>|\{\{\s*([A-Za-z_][\w.]*)\s*\}\}/g; let m;
  while ((m = re.exec(tpl))) { if (m[0].startsWith("<")) { if (m[1]) stack.pop(); else { const as = m[2].match(/\bas="([^"]+)"/)[1], ls = (m[2].match(/list="\{\{\s*([\w.]+)\s*\}\}"/) || [])[1] || ""; const root = ls.split(".")[0], mapped = stack.slice().reverse().find((s) => s.as === root); stack.push({ as, path: (mapped ? mapped.path + "." + ls.split(".").slice(1).join(".") : ls) + "[]" }); } continue; }
    const p = m[3]; if (["true", "false", "null"].includes(p)) continue; const root = p.split(".")[0], mapped = stack.slice().reverse().find((s) => s.as === root); const full = mapped ? mapped.path + "." + p.split(".").slice(1).join(".") : p; if (!seen.has(full)) { seen.add(full); names.push(full); } }
  return names; };
const getPath = (v, p) => { const walk = (cur, segs) => { if (cur == null) return undefined; if (!segs.length) return cur; const [h, ...rest] = segs; if (h.endsWith("[]")) { const L2 = cur[h.slice(0, -2)]; if (!Array.isArray(L2)) return undefined; for (const it of L2) { const x = walk(it, rest); if (x !== undefined) return x; } return undefined; } return walk(cur[h], rest); }; return walk(v, p.split(".")); };
const specCard = (() => {
  const ctbl = (rows) => { const ws = [170, 48, 150, 196]; return `<div style="background:${C("회색-1")};border:1px solid ${C("회색-2.2")};border-radius:⟦값:모서리-기본⟧px;overflow:hidden"><div style="display:flex;background:${C("회색-1.2")}">${["이름", "형", "예", "뜻"].map((h, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:4px 8px;font-size:11px;font-weight:⟦값:굵기-700⟧;color:${C("회색-6")}">${h}</div>`).join("")}</div>${rows.map((r) => `<div style="display:flex;border-top:1px solid ${C("회색-2")}">${r.map((c, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:3px 8px;font-size:12px;line-height:1.45;color:${C("회색-8")};min-width:0;overflow-wrap:anywhere">${c}</div>`).join("")}</div>`).join("")}</div>`; };
  const T2 = (title, rows) => `<div style="display:flex;flex-direction:column;gap:6px;width:566px"><span style="font-size:13px;font-weight:⟦값:굵기-700⟧">${title}</span>${ctbl(rows)}</div>`;
  const mono = (s) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:12px;word-break:break-all">${esc(s)}</span>`;
  const fn = (title, rows) => T2(title, rows.map(([a, b, c, d]) => [mono(a), b, esc(c), d]));
  const fnTables = [
    fn("fieldMake(q, o) — 입력 칸 한 칸(field-lib.js)", [["q.id", "글", "a1", "칸 열쇠(값을 담는 이름)"], ["q.label", "글", "이름", "칸 이름(req면 * 붙음)"], ["q.kind", "글", "text", "text · long · num · date · time · datetime · sel · check · money · multi · secret · chip"], ["q.ph", "글", "학교 이름", "안내 글"], ["q.opts", "목록", "['초6','중1']", "sel · multi · chip 후보(글 또는 {v, t})"], ["q.suggest", "목록", "['16:00']", "누르면 채우는 추천 칩"], ["q.req", "참거짓", "true", "필수(라벨에 *)"], ["q.unit", "글", "명", "오른쪽 단위(money는 '원')"], ["q.err", "글", "이름을 입력해 주세요.", "오류 글(빨강 테두리 + 아래 글)"], ["q.one · q.add · q.col", "참거짓 · 참거짓 · 글", "true", "chip: 하나만 · 직접 입력 · 옵션 색을 따를 열"], ["o.vals", "묶음", "{ a1: '예시' }", "칸 열쇠 → 지금 값"], ["o.set(id, 값)", "함수", "—", "값이 바뀔 때 부르는 쪽 함수"]]),
    fn("valMake(kind, …) — 값 표시(val-lib.js)", [["'chip', 글, [바탕, 글자]", "글 · 목록", "'중2', [옵션 바탕, 글자]", "옵션 칩 = isG 칸(높이 24 · 모서리 4)"], ["'dot', 글, 뜻", "글 · 글", "'재원', '진행'", "상태 표시 = isC 칸. 뜻: 진행 · 대기 · 문제 · 끝(그 밖의 색은 그 색 점)"], ["valStu(상태 글)", "글", "'수강 예정'", "학생 상태 7가지 → 뜻 4색으로 묶어 dot 값"], ["optChipCss('M' | 'S')", "글", "M", "옵션 칩 겉모양 한 벌(M 24px · S 20px)"], ["fieldInCss('M' | 'L')", "글", "M", "한 줄 입력 칸 겉모양(M 36px · L 44px)"]]),
    fn("frmVals(spec, accent) — 보조창 속성 폼(form-methods.js)", [["spec.title", "글", "학생 정보", "폼 읽는 이름(aria)"], ["spec.head", "묶음", "{ label, value }", "폼 위 머리 줄"], ["spec.warn", "글", "등록 보류 중…", "경고 줄 글"], ["spec.sections[].title", "글", "기본", "구역 제목(강조색 13px 굵게 + 위 선)"], ["rows[].type", "글", "select", "text · select · toggle · readonly · image"], ["rows[].id · label · value", "글", "n1 · 이름 · 예시", "줄 열쇠 · 라벨 · 값"], ["rows[].options", "목록", "['초6','중1']", "select 후보(글 또는 {v, ic})"], ["rows[].req · help · hint · ph", "참거짓 · 글", "true", "필수 * · 도움말 · 옆 글 · 안내 글"], ["rows[].save(값)", "함수", "—", "바뀐 값을 저장하는 쪽 함수"], ["accent", "글", ACC, "강조색(수정 중 테두리 · 토글 켬)"]]),
  ];
  const tplDefs = [["tpl/confirm-box.html — 입력 칸 · 경고 · 단추 줄(조각)", ["fields", "warn", "btns"]], ["menus/parts/title-row.html — 검색 · 도구(조각)", ["tools"]], ["tpl/aside-head.html — 탭줄(조각)", ["tabs"]], ["parts/form-tpl.html — 보조창 속성 폼", ["form"]], ["tpl/form-notice.html(새) — 알림 줄", ["notice"]], ["tpl/form-reg-card.html(새) — 수강 카드", ["reg"]], ["tpl/table-grid.html — 표 · 줄 · 칸", ["grid"]]];
  const tplTables = tplDefs.map(([title, keys]) => { const names = [], seen = new Set(); keys.forEach((k) => tplNames(T[k], k).forEach((n) => { if (!seen.has(n)) { seen.add(n); names.push(n); } }));
    const samples = USED.filter(([k]) => keys.includes(k)).map(([, v]) => v);
    const rows = names.map((n) => { let ex; for (const s of samples) { const x = getPath(s, n); if (x !== undefined && (ex === undefined || ex === "" || ex === false || (Array.isArray(ex) && !ex.length))) ex = x; if (ex !== undefined && ex !== "" && ex !== false) break; } const last = n.split(".").pop().replace("[]", ""); return [mono(n), typeOf(ex) || "—", esc(prevOf(ex)), MEAN[last] || "엔진이 채우는 모양 · 눌림 값"]; });
    return T2(title + " · 값 " + names.length + "개", rows); });
  return card("16", "입력 값 규격", 1320, "이 장의 모든 카드 — 부품 함수가 받는 값 + 템플릿이 읽는 값 이름(템플릿에서 {{이름}}을 읽어 표를 채움)", "표 = 이름 · 형 · 예 · 뜻. 이름의 [] 는 목록 한 칸, 점은 그 안의 값. '예'는 이 장이 넣은 예시, 비어 있으면 이 장의 예시에서 안 쓴 값(다른 상태에서 켜짐). 색은 값 이름(values.json)으로 넣고 장에는 hex를 새로 쓰지 않음.", "tools/menus/parts/field-lib.js · val-lib.js · opt-lib.js · tools/parts/form-methods.js · tools/parts/tpl/*.html",
    `<div style="display:flex;flex-direction:column;gap:18px;margin-top:4px"><span style="font-size:14px;font-weight:⟦값:굵기-700⟧">부품 함수가 받는 값</span><div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start">${fnTables.join("")}</div><span style="font-size:14px;font-weight:⟦값:굵기-700⟧;margin-top:6px">템플릿이 읽는 값 이름(자동)</span><div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start">${tplTables.join("")}</div></div>`, "끝");
})();

// ── 쪽 ──
const cardsHtml = body.join("\n") + "\n" + where + "\n" + specCard;
const H = parseInt(process.argv[3]) || 2150;
const cbCss = `input[type=checkbox][data-on]{appearance:none;-webkit-appearance:none;width:16px;height:16px;margin:0;border:1.5px solid ${C("회색-3")};border-radius:⟦값:모서리-작은⟧px;background:${C("회색-1")};cursor:pointer}input[type=checkbox][data-on="true"]{border-color:${ACC};background:${ACC} url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/12px no-repeat}`;
const dc = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>입력·표 부품 (실제 부품)</title>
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
${cbCss}
</style>
</helmet>
<div style="width:1440px;box-sizing:border-box;padding:48px 60px 64px;background:${C("회색-1.2")};color:${C("회색-9")};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">C-P04a · 입력 · 표 부품 (실제 부품)</span><span style="font-size:14px;color:${C("회색-6")};line-height:1.7">앱이 입력 칸 · 단추 · 칩 · 표를 그리는 부품 원본(확인 창 · 표 · 보조창 템플릿과 엔진 fieldMake · valMake)을 생성기(gen-p04a.cjs)가 읽어 예시 값으로 그린 장입니다. 앱에 아직 없는 그림은 '앱에 아직 없음' 표지를 달고 옛 손그림 그대로 싣습니다 — 손으로 그린 옛 판은 부품 보기 '이전' 탭(project/FormParts.dc.html). 템플릿이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.</span></div>
<div style="display:flex;flex-wrap:wrap;gap:30px;align-items:flex-start">
${cardsHtml}
</div>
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
console.log("ok · 앱에 아직 없음 칸 " + NOAPP.length + "개: " + NOAPP.join(" / "));
