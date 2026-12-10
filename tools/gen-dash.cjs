// node tools/gen-dash.cjs — 대시보드 화면(project/Dash.dc.html): 운영 > 홈 · 재무 > 손익
// 틀(상단 바 · 사이드 메뉴 · 채팅 · 타이틀 · 본문 · 보조창)은 새 틀 원본 Full.dc.html 그대로 — 자리(타이틀 · 본문)와 화면 값만 바꾼다.
// 틀 구역은 tools/frame-sync.cjs가 이 화면에도 복사한다(TARGETS에 Dash.dc.html) — 틀을 고치면 따라온다(대표 261210).
// 홈 = 표 예시 데이터(db-specs·학생 표)와 같은 숫자, 칸을 누르면 그 메뉴로. 손익 = 기간 탭(이번 달·지난달·올해)으로 숫자가 바뀜.
// 과제 261207-v3디자인캔버스 · 대표 261208 "홈이랑 손익도 만들어줘"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Full.dc.html", "utf8");
const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("못 찾음: " + a + " / " + b); const ia = s.indexOf("\n", i) + 1; s = s.slice(0, ia) + rep + "\n" + s.slice(j); };   // 자리 표시줄은 남기고 안쪽만 변경

const CARD = "border:1px solid #E3E1DC;border-radius:12px;background:#FFFFFF;box-sizing:border-box";
const H2 = "margin:0;font-size:15px;font-weight:700;flex:1";
const MORE = "border:0;background:transparent;font-family:inherit;font-size:13px;color:#2F4FA8;cursor:pointer;padding:4px 6px;border-radius:6px";
const ROWB = "width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;border-radius:8px;background:transparent;font-family:inherit;color:inherit;cursor:pointer;text-align:left";

/* 1) 머리: 제목 · 날짜 메모는 틀이 그림(page.title · page.count) — 자리에는 손익 기간 탭만 */
cut("<!-- ○자리:타이틀", "<!-- ●자리:타이틀 -->", `<sc-if value="{{dTabsOn}}" hint-placeholder-val="{{ true }}"><div role="tablist" aria-label="기간" style="display:flex;gap:2px;min-height:44px">
<sc-for list="{{dTabs}}" as="t" hint-placeholder-count="3"><button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.pick}}" style="height:44px;box-sizing:border-box;padding:0 12px;border:0;border-bottom:2px solid {{t.line}};background:transparent;font-family:inherit;cursor:pointer;color:{{t.ink}};font-size:14px;font-weight:{{t.weight}};white-space:nowrap">{{t.label}}</button></sc-for>
</div></sc-if>
<sc-if value="{{dHomeOn}}" hint-placeholder-val="{{ false }}"><div style="height:0"></div></sc-if>`);

/* 2) 본문 */
// 홈 = 공용 차트 카드(C-S09 · 손익)와 같은 꼴: 요약 숫자 카드(첫 칸 크게) · 카드 머리(제목 15 굵게 + 부제 12 · 오른쪽 도구) · 안쪽 여백 14 20 16
const STATS = `<div style="display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:16px">
<sc-for list="{{stats}}" as="c" hint-placeholder-count="4"><button type="button" onClick="{{c.pick}}" aria-label="{{c.label}} {{c.val}}{{c.unit}} — {{c.go}}" style="${CARD};padding:12px 20px;display:flex;flex-direction:column;gap:4px;min-width:0;text-align:left;font-family:inherit;color:inherit;cursor:{{c.cur}}"><div style="font-size:13px;line-height:18px;color:#6B6962">{{c.label}}</div><div style="display:flex;align-items:flex-end;height:52px"><div style="font-size:{{c.fs}}px;font-weight:700;line-height:1;color:{{c.ink}};white-space:nowrap">{{c.val}}<span style="font-size:{{c.us}}px;font-weight:500;color:#6B6962;margin-left:2px">{{c.unit}}</span></div></div><div style="line-height:16px;width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span style="font-size:12px;font-weight:500;color:{{c.dInk}}">{{c.sub}}</span></div></button></sc-for>
</div>`;
const LIST = (key, title, goKey, empty) => `<section aria-label="${title}" style="${CARD};padding:14px 20px 16px;display:flex;flex-direction:column;gap:10px;min-width:0">
<div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700">${title}</div><div style="font-size:12px;color:#6B6962;margin-top:2px">{{${key}Sub}}</div></div><sc-if value="{{${key}bOn}}" hint-placeholder-val="{{ true }}"><div role="group" aria-label="${title} 보기" style="display:flex;border:1px solid #CFCCC5;border-radius:8px;overflow:hidden;flex:none"><sc-for list="{{${key}b}}" as="b" hint-placeholder-count="2"><button type="button" onClick="{{b.pick}}" aria-pressed="{{b.on}}" style="height:28px;padding:0 10px;border:0;border-right:1px solid #E3E1DC;background:{{b.bg}};color:{{b.ink}};font-size:12px;font-weight:500;cursor:pointer;font-family:inherit;white-space:nowrap">{{b.label}}</button></sc-for></div></sc-if></div>
<sc-if value="{{${key}Cal}}" hint-placeholder-val="{{ false }}"><div role="group" aria-label="${title} 이번 주" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px"><sc-for list="{{${key}Days}}" as="d" hint-placeholder-count="7"><button type="button" onClick="{{d.pick}}" aria-pressed="{{d.on}}" aria-label="{{d.label}}" style="display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;padding:6px 0 7px;border:0;border-radius:8px;background:{{d.bg}};box-shadow:inset 0 0 0 1px {{d.line}};cursor:pointer;font-family:inherit;line-height:1.2"><span style="font-size:11px;color:{{d.lk}}">{{d.w}}</span><span style="font-size:14px;font-weight:{{d.fw}};color:{{d.ink}}">{{d.n}}</span><span style="display:flex;gap:3px;height:6px"><sc-for list="{{d.dots}}" as="o" hint-placeholder-count="1"><span style="width:5px;height:5px;border-radius:50%;background:{{o.c}}"></span></sc-for></span></button></sc-for></div>
<div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;font-weight:500;color:#2E2D29;padding:2px 0 4px">{{${key}DayT}}</span><sc-for list="{{${key}DayItems}}" as="r" hint-placeholder-count="2"><button type="button" onClick="{{r.pick}}" style="display:flex;align-items:center;gap:10px;padding:6px 12px;margin:0 -12px;border:0;border-radius:8px;background:transparent;font-family:inherit;color:inherit;cursor:pointer;text-align:left"><span style="width:6px;height:6px;flex:none;border-radius:50%;background:{{r.dot}}"></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:{{r.ink}};text-decoration:{{r.strike}}">{{r.t}}</span><span style="font-size:12px;color:#6B6962;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{r.s}}</span></span></button></sc-for><sc-if value="{{${key}DayNone}}" hint-placeholder-val="{{ false }}"><span style="font-size:13px;color:#6B6962;padding:6px 0">이 날은 없습니다</span></sc-if></div>
<sc-if value="{{${key}MoreOn}}" hint-placeholder-val="{{ false }}"><span style="font-size:12px;color:#6B6962">{{${key}More}}</span></sc-if></sc-if>
<sc-if value="{{${key}List}}" hint-placeholder-val="{{ true }}"><div style="display:flex;flex-direction:column;margin:0 -12px">
<sc-for list="{{${key}}}" as="r" hint-placeholder-count="3"><div style="display:flex;align-items:center;gap:4px">
<sc-if value="{{r.cbOn}}" hint-placeholder-val="{{ false }}"><button type="button" role="checkbox" aria-checked="{{r.done}}" aria-label="{{r.title}} 끝냄 표시" onClick="{{r.toggle}}" style="width:28px;height:28px;flex:none;border:0;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;margin-left:6px"><span style="width:16px;height:16px;box-sizing:border-box;border:1.5px solid {{r.cbLine}};border-radius:3px;background:{{r.cbBg}};display:flex;align-items:center;justify-content:center;color:#FFFFFF"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="opacity:{{r.cbTick}}"><path d="M20 6L9 17l-5-5"></path></svg></span></button></sc-if>
<button type="button" onClick="{{r.pick}}" style="${ROWB};flex:1;min-width:0">
<span style="width:6px;height:6px;flex:none;border-radius:50%;background:{{r.dot}}"></span>
<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:{{r.strike}};color:{{r.ink}}">{{r.title}}</span><span style="font-size:12px;color:#6B6962;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{r.sub}}</span></span>
<span style="flex:none;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:500;background:{{r.tagBg}};color:{{r.tagInk}}">{{r.tag}}</span>
</button></div></sc-for>
<sc-if value="{{${key}Empty}}" hint-placeholder-val="{{ false }}"><span style="padding:12px;font-size:13px;color:#6B6962">${empty}</span></sc-if>
</div></sc-if>
<div style="display:flex;justify-content:flex-end;margin-top:-4px"><button type="button" onClick="{{${goKey}}}" style="${MORE};white-space:nowrap">모두 보기 ›</button></div>
</section>`;
const HOME = `<sc-if value="{{isHome}}" hint-placeholder-val="{{ true }}"><div style="display:flex;flex-direction:column;gap:16px;max-width:1200px">
${STATS}
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">
${LIST("lessonsToday", "다가오는 수업", "goLesson", "예정된 수업이 없습니다")}
${LIST("todos", "할 일", "goTodo", "남은 할 일이 없습니다")}
${LIST("consults", "다가오는 상담", "goConsult", "잡힌 상담이 없습니다")}
${LIST("checks", "확인할 것", "goChecks", "확인할 것이 없습니다")}
</div>
</div></sc-if>`;
const PNLC = require("./pnl-charts.cjs");   // 손익 = 공용 차트 카드(C-S09 · C-P09 꼴)
const PNL = PNLC.HTML;
cut("<!-- ○자리:본문", "<!-- ●자리:본문 -->", `<div style="flex:1;min-height:0;overflow:auto;margin:0 -28px;padding:4px 28px 28px;display:flex;flex-direction:column;gap:16px">
${HOME}
${PNL}
<sc-if value="{{dHlpOn}}" hint-placeholder-val="{{ false }}"><div style="font-size:12px;color:#6B6962;line-height:1.6">{{dHlp}}</div></sc-if>
</div>`);

/* 3) 화면 값: 홈 · 손익 값(gen-dash-vals.js)을 틀 renderVals 앞에 끼우고, renderVals는 틀 값 + 화면 값 + 제목(page)으로 */
const DB = Object.fromEntries(require("./db-specs.cjs").map((d) => [d.id, { cols: d.cols, rows: d.rows }]));
{ const k = "  flash(t) {", i = s.indexOf(k); if (i < 0) throw new Error("flash 못 찾음");
  s = s.slice(0, i) + fs.readFileSync(path.join(__dirname, "gen-dash-vals.js"), "utf8").replace("__DB__", JSON.stringify(DB)).replace("__PNL__", JSON.stringify(PNLC.RUN)) + "\n" + s.slice(i); }
{ const a = "  renderVals() {", i = s.indexOf(a), j = s.indexOf("\n}\n</script>", i); if (i < 0 || j < 0) throw new Error("renderVals 못 찾음");
  s = s.slice(0, i) + `  renderVals() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.dashVals(v.accent));
    v.dHomeOn = v.dTabsOn === false;
    v.page = { title: v.dTitle, count: v.dNote, aside: { on: false } };   /* 제목 · 날짜 메모는 틀이 그림 */
    this.frameApply(v);
    v.bgClick = () => {};
    return v;
  }` + s.slice(j); }
{ const a = "this.state = Object.assign({ wide: true, rf: 0 }, { fa: true });  this.frameInit(2, 0); }"; if (s.split(a).length !== 2) throw new Error("생성자 못 찾음");
  s = s.replace(a, "this.state = Object.assign({ wide: true, rf: 0 }, { per: 0, hd: {} });  this.frameInit(0, 0); }"); }
s = s.replace(/<title>[^<]*<\/title>/, "<title>홈 · 손익</title>");
fs.writeFileSync(P + "Dash.dc.html", s);
console.log("ok project/Dash.dc.html", s.length);
