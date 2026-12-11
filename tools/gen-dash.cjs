// node tools/gen-dash.cjs — 대시보드 화면(project/Dash.dc.html): 운영 > 홈 · 재무 > 손익
// 틀(상단 바 · 사이드 메뉴 · 채팅 · 타이틀 · 본문 · 보조창)은 새 틀 원본 Full.dc.html 그대로 — 자리(타이틀 · 본문)와 화면 값만 바꾼다.
// 틀 구역은 tools/frame-sync.cjs가 이 화면에도 복사한다(TARGETS에 Dash.dc.html) — 틀을 고치면 따라온다(대표 261210).
// 홈 = 표 예시 데이터(db-specs·학생 표)와 같은 숫자, 칸을 누르면 그 메뉴로. 손익 = 기간 탭(이번 달·지난달·올해)으로 숫자가 바뀜.
// 과제 261207-v3디자인캔버스 · 대표 261208 "홈이랑 손익도 만들어줘"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Full.dc.html", "utf8");
const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("못 찾음: " + a + " / " + b); const ia = s.indexOf("\n", i) + 1; s = s.slice(0, ia) + rep + "\n" + s.slice(j); };   // 자리 표시줄은 남기고 안쪽만 변경


/* 1) 머리: 제목 · 날짜 메모는 틀이 그림(page.title · page.count) — 자리에는 손익 기간 탭만 */
cut("<!-- ○자리:타이틀", "<!-- ●자리:타이틀 -->", `<div style="display:flex;align-items:flex-end;gap:8px;min-height:44px"><sc-if value="{{dTabsOn}}" hint-placeholder-val="{{ true }}"><div role="tablist" aria-label="기간" style="display:flex;gap:2px;min-height:44px">
<sc-for list="{{dTabs}}" as="t" hint-placeholder-count="3"><button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.pick}}" style="height:44px;box-sizing:border-box;padding:0 12px;border:0;border-bottom:2px solid {{t.line}};background:transparent;font-family:inherit;cursor:pointer;color:{{t.ink}};font-size:14px;font-weight:{{t.weight}};white-space:nowrap">{{t.label}}</button></sc-for>
</div></sc-if>
<sc-if value="{{dHomeOn}}" hint-placeholder-val="{{ false }}"><div role="tablist" aria-label="보기 탭" style="display:flex;gap:2px;min-height:44px"><button type="button" role="tab" aria-selected="true" style="height:44px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:0 12px;border:0;border-bottom:2px solid {{accent}};background:transparent;font-family:inherit;cursor:default;color:#1F1E1B;font-size:14px;font-weight:700;margin-bottom:-1px;white-space:nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M18 20V10M12 20V4M6 20v-6"></path></svg>대시보드</button></div></sc-if>
<span style="flex:1"></span><div style="display:flex;align-items:center;gap:2px;padding-bottom:4px;flex:none"><sc-if value="{{chDash}}" hint-placeholder-val="{{ false }}"><div data-dtool="1" style="display:flex;align-items:center;gap:8px;margin-right:6px"><sc-if value="{{dClock}}" hint-placeholder-val="{{ false }}"><span data-clock="1" style="font-size:14px;font-weight:600;color:#1F1E1B;white-space:nowrap">{{dClock}}</span></sc-if><span style="font-size:12px;color:#6B6962">{{dAsOf}}</span><sc-if value="{{dPerOn}}" hint-placeholder-val="{{ true }}"><div role="group" aria-label="기간" style="display:flex;border:1px solid #CFCCC5;border-radius:8px;overflow:hidden;flex:none"><sc-for list="{{dPer}}" as="t" hint-placeholder-count="2"><button type="button" class="chvs" onClick="{{t.pick}}" aria-pressed="{{t.on}}" style="height:36px;padding:0 14px;border:0;border-right:1px solid #E3E1DC;background:{{t.bg}};color:{{t.ink}};font-size:13px;font-weight:500;cursor:pointer;font-family:inherit;white-space:nowrap">{{t.label}}</button></sc-for></div></sc-if><sc-if value="{{dEdOff}}" hint-placeholder-val="{{ true }}"><button type="button" onClick="{{dEdGo}}" title="카드 이동 · 크기 · 제거 · 추가" style="height:36px;padding:0 12px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;color:#2E2D29;font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>편집</button></sc-if><sc-if value="{{dEdOn}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{dEdReset}}" style="height:36px;padding:0 12px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;color:#2E2D29;font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px">기본 배치로</button><button type="button" onClick="{{dEdEnd}}" style="height:36px;padding:0 12px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;color:#2E2D29;font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;border-color:#2F4FA8;background:#2F4FA8;color:#FFFFFF">완료</button></sc-if></div></sc-if></div></div>`);

/* 2) 본문 */
// 홈 · 손익 = 대시보드 공용틀(표 구역 ▼표:본문 안 차트 · 카드 격자 · 머리 줄)로 그림 — 값은 gen-dash-vals.js의 SPEC().dash. 구역 내용은 tools/table-sync.cjs가 채움(Dash는 css · 본문 · 코드만 받음)
const ZN = "원본 학생 표(Screens.dc.html) · tools/table-sync.cjs가 복사 — 여기서 고치지 말 것";
cut("<!-- ○자리:본문", "<!-- ●자리:본문 -->", `<!-- ▼표:본문 ${ZN} -->
<!-- ○자리:표-일괄 — 홈은 일괄 추가 창을 쓰지 않음 -->
<!-- ●자리:표-일괄 -->
<!-- ▲표:본문 -->
<sc-if value="{{dHlpOn}}" hint-placeholder-val="{{ false }}"><div style="flex:none;font-size:12px;color:#6B6962;line-height:1.6;padding-bottom:16px">{{dHlp}}</div></sc-if>`);
/* 숫자 · 깔때기를 누르면 열리는 묶음 줄 목록 = 공용 보조창(차트 묶음 목록과 같은 블록을 Screens에서 그대로 가져옴 — 서랍을 따로 만들지 않음, 대표 261212) */
{ const sc = fs.readFileSync(P + "Screens.dc.html", "utf8"), i0 = sc.indexOf('<sc-if value="{{chgOn}}"'), j0 = sc.indexOf('\n<sc-if value="{{asRowOn}}"', i0); if (i0 < 0 || j0 < 0) throw new Error("묶음 목록 블록 못 찾음");
  cut("<!-- ○자리:보조창", "<!-- ●자리:보조창 -->", "<!-- ▼대시:묶음목록 Screens.dc.html의 chgOn 블록 복사(gen-dash가 만듦) -->\n" + sc.slice(i0, j0) + "\n<!-- ▲대시:묶음목록 -->"); }
{ const i = s.lastIndexOf("</style>"); if (i < 0) throw new Error("</style> 못 찾음"); s = s.slice(0, i) + `/* ▼표:css ${ZN} */\n/* ▲표:css */\n` + s.slice(i); }

/* 3) 화면 값: 홈 · 손익 값(gen-dash-vals.js)을 틀 renderVals 앞에 끼우고, renderVals는 틀 값 + 화면 값 + 제목(page)으로 */
const DB = Object.fromEntries(require("./db-specs.cjs").map((d) => [d.id, { cols: d.cols, rows: d.rows, num: d.num || [], date: d.date || [], sel: d.sel || [], title: d.title, unit: d.unit }]));
{ const k = "  flash(t) {", i = s.indexOf(k); if (i < 0) throw new Error("flash 못 찾음");
  s = s.slice(0, i) + `  // ▼표:코드 ${ZN}\n  // ▲표:코드\n` +fs.readFileSync(path.join(__dirname, "std", "lib-seed.js"), "utf8") + "\n" +fs.readFileSync(path.join(__dirname, "gen-dash-vals.js"), "utf8").replace("__DB__", JSON.stringify(DB)).replace("  __BILLST__\n", fs.readFileSync(path.join(__dirname, "menus/finance/bill-st.js"), "utf8")) + "\n" + s.slice(i); }
{ const a = "  renderVals() {", i = s.indexOf(a), j = s.indexOf("\n}\n</script>", i); if (i < 0 || j < 0) throw new Error("renderVals 못 찾음");
  s = s.slice(0, i) + `  renderVals() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.dashVals(v.accent));
    Object.assign(v, this.dashView([], this.cfgOf().vw, v.accent, {}, this.SPEC().dash));   /* 홈 · 손익 = 대시보드 공용틀(▼대시) */
    v.dHomeOn = v.dTabsOn === false;
    v.page = { title: v.dTitle, count: v.dNote, aside: { on: !!v.chgOn, label: '묶음 줄', close: () => { if (v.chgClose) v.chgClose(); } } };   /* 제목 · 날짜 메모는 틀이 그림 */
    this.frameApply(v);
    v.bgClick = () => {};
    return v;
  }` + s.slice(j); }
{ const a = "this.state = Object.assign({ wide: true, rf: 0 }, { fa: true });  this.frameInit(1, 0); }"; if (s.split(a).length !== 2) throw new Error("생성자 못 찾음");
  s = s.replace(a, "this.state = Object.assign({ wide: true, rf: 0 }, { per: 0, hd: {} });  this.frameInit(1, 1); }"); }
s = s.replace(/<title>[^<]*<\/title>/, "<title>홈 · 손익</title>");
fs.writeFileSync(P + "Dash.dc.html", s);
console.log("ok project/Dash.dc.html", s.length);
