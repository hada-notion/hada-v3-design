// node tools/gen-dash.cjs — 대시보드 화면(project/Dash.dc.html): 운영 > 홈 · 재무 > 손익
// 틀(사이드 메뉴·상단 바·채팅)은 Attendance.dc.html 그대로, 머리·본문·화면 값만 바꾼다(gen-settings.cjs와 같은 방식).
// 홈 = 표 예시 데이터(db-specs·학생 표)와 같은 숫자, 칸을 누르면 그 메뉴로. 손익 = 기간 탭(이번 달·지난달·올해)으로 숫자가 바뀜.
// 과제 261207-v3디자인캔버스 · 대표 261208 "홈이랑 손익도 만들어줘"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Attendance.dc.html", "utf8");
const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("못 찾음: " + a + " / " + b); s = s.slice(0, i) + rep + s.slice(j); };

const CARD = "border:1px solid #E3E1DC;border-radius:12px;background:#FFFFFF;box-sizing:border-box";
const H2 = "margin:0;font-size:15px;font-weight:700;flex:1";
const MORE = "border:0;background:transparent;font-family:inherit;font-size:13px;color:#2F4FA8;cursor:pointer;padding:4px 6px;border-radius:6px";
const ROWB = "width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;border-radius:8px;background:transparent;font-family:inherit;color:inherit;cursor:pointer;text-align:left";

/* 1) 머리: 아이콘 · 제목 · 메모 / 손익만 기간 탭 */
cut("<!-- 4) 헤드", "<!-- 5) 본 + 보조 -->", `<!-- 4) 헤드 -->
<div aria-label="화면 머리(제목·탭·도구)" style="grid-column:2;grid-row:2;box-sizing:border-box;padding:28px 28px 0;display:flex;flex-direction:column;gap:20px;border-bottom:1px solid #E3E1DC">
<div style="display:flex;align-items:center;gap:12px">
<span style="width:40px;height:40px;flex:none;border-radius:10px;background:#E1EAFB;color:#2349A3;display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{dIcon}}"></path></svg></span>
<h1 style="margin:0;font-size:28px;line-height:1.3;font-weight:700">{{dTitle}}</h1>
<span style="padding:2px 10px;border-radius:12px;background:#EFEEEB;font-size:13px;color:#2E2D29">{{dNote}}</span>
</div>
<div role="tablist" aria-label="기간" style="display:flex;gap:2px;min-height:44px">
<sc-for list="{{dTabs}}" as="t" hint-placeholder-count="3"><button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.pick}}" style="height:44px;box-sizing:border-box;padding:0 12px;border:0;border-bottom:2px solid {{t.line}};background:transparent;font-family:inherit;cursor:pointer;color:{{t.ink}};font-size:14px;font-weight:{{t.weight}};margin-bottom:-1px;white-space:nowrap">{{t.label}}</button></sc-for>
</div>
</div>

`);

/* 2) 본문 */
const STATS = `<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">
<sc-for list="{{stats}}" as="c" hint-placeholder-count="4"><button type="button" onClick="{{c.pick}}" aria-label="{{c.label}} {{c.val}} — {{c.go}}" style="${CARD};padding:16px 18px;display:flex;flex-direction:column;gap:6px;text-align:left;font-family:inherit;color:inherit;cursor:{{c.cur}}">
<span style="font-size:13px;color:#6B6962">{{c.label}}</span>
<span style="display:flex;align-items:baseline;gap:4px"><b style="font-size:28px;line-height:1.2;font-weight:700;color:{{c.ink}}">{{c.val}}</b><span style="font-size:14px;color:#2E2D29">{{c.unit}}</span></span>
<span style="font-size:12px;color:#6B6962">{{c.sub}}</span>
</button></sc-for>
</div>`;
const LIST = (key, title, goKey, empty) => `<section aria-label="${title}" style="${CARD};padding:14px 12px 10px;display:flex;flex-direction:column;gap:4px;min-width:0">
<div style="display:flex;align-items:center;padding:0 6px 4px"><h2 style="${H2}">${title}</h2><button type="button" onClick="{{${goKey}}}" style="${MORE}">모두 보기 ›</button></div>
<sc-for list="{{${key}}}" as="r" hint-placeholder-count="3"><div style="display:flex;align-items:center;gap:4px">
<sc-if value="{{r.cbOn}}" hint-placeholder-val="{{ false }}"><button type="button" role="checkbox" aria-checked="{{r.done}}" aria-label="{{r.title}} 끝냄 표시" onClick="{{r.toggle}}" style="width:28px;height:28px;flex:none;border:0;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0"><span style="width:16px;height:16px;box-sizing:border-box;border:1.5px solid {{r.cbLine}};border-radius:3px;background:{{r.cbBg}};display:flex;align-items:center;justify-content:center;color:#FFFFFF"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="opacity:{{r.cbTick}}"><path d="M20 6L9 17l-5-5"></path></svg></span></button></sc-if>
<button type="button" onClick="{{r.pick}}" style="${ROWB};flex:1;min-width:0">
<span style="width:6px;height:6px;flex:none;border-radius:50%;background:{{r.dot}}"></span>
<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:{{r.strike}};color:{{r.ink}}">{{r.title}}</span><span style="font-size:12px;color:#6B6962;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{r.sub}}</span></span>
<span style="flex:none;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:500;background:{{r.tagBg}};color:{{r.tagInk}}">{{r.tag}}</span>
</button></div></sc-for>
<sc-if value="{{${key}Empty}}" hint-placeholder-val="{{ false }}"><span style="padding:12px 6px;font-size:13px;color:#6B6962">${empty}</span></sc-if>
</section>`;
const HOME = `<sc-if value="{{isHome}}" hint-placeholder-val="{{ true }}"><div style="display:flex;flex-direction:column;gap:16px;max-width:1200px">
${STATS}
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
${LIST("lessonsToday", "다가오는 수업", "goLesson", "예정된 수업이 없습니다")}
${LIST("todos", "할 일", "goTodo", "남은 할 일이 없습니다")}
${LIST("consults", "다가오는 상담", "goConsult", "잡힌 상담이 없습니다")}
${LIST("checks", "확인할 것", "goChecks", "확인할 것이 없습니다")}
</div>
</div></sc-if>`;
const PNL = `<sc-if value="{{isPnl}}" hint-placeholder-val="{{ false }}"><div style="display:flex;flex-direction:column;gap:16px;max-width:1200px">
${STATS}
<section aria-label="달별 매출과 비용" style="${CARD};padding:16px 18px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;align-items:center;gap:16px"><h2 style="${H2}">{{chartTitle}}</h2><span style="display:flex;align-items:center;gap:6px;font-size:12px;color:#2E2D29"><span style="width:10px;height:10px;border-radius:2px;background:#2F4FA8"></span>매출</span><span style="display:flex;align-items:center;gap:6px;font-size:12px;color:#2E2D29"><span style="width:10px;height:10px;border-radius:2px;background:#C9C6BF"></span>비용</span></div>
<div style="display:flex;align-items:flex-end;gap:12px;height:200px;padding:0 4px;border-bottom:1px solid #E3E1DC">
<sc-for list="{{bars}}" as="b" hint-placeholder-count="6"><div title="{{b.tip}}" style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end">
<div style="display:flex;align-items:flex-end;gap:4px;height:170px"><span style="width:18px;height:{{b.h1}}px;border-radius:4px 4px 0 0;background:{{b.c1}}"></span><span style="width:18px;height:{{b.h2}}px;border-radius:4px 4px 0 0;background:#C9C6BF"></span></div>
</div></sc-for>
</div>
<div style="display:flex;gap:12px;padding:0 4px"><sc-for list="{{bars}}" as="b" hint-placeholder-count="6"><span style="flex:1;min-width:0;text-align:center;font-size:12px;color:{{b.lk}};font-weight:{{b.lw}}">{{b.label}}</span></sc-for></div>
</section>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
<section aria-label="비용 내역" style="${CARD};padding:14px 18px;display:flex;flex-direction:column;gap:10px">
<h2 style="${H2}">비용 내역</h2>
<sc-for list="{{costs}}" as="c" hint-placeholder-count="4"><div style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;font-size:14px"><span style="flex:1">{{c.label}}</span><span style="font-weight:500">{{c.val}}</span><span style="width:48px;text-align:right;color:#6B6962;font-size:13px">{{c.pct}}</span></div><div style="height:6px;border-radius:3px;background:#EFEEEB"><div style="height:6px;border-radius:3px;background:#8A877F;width:{{c.w}}%"></div></div></div></sc-for>
</section>
<section aria-label="클래스별 매출" style="${CARD};padding:14px 12px 10px;display:flex;flex-direction:column;gap:4px">
<div style="display:flex;align-items:center;padding:0 6px 4px"><h2 style="${H2}">클래스별 매출</h2><button type="button" onClick="{{goFee}}" style="${MORE}">수강료 보기 ›</button></div>
<div style="display:flex;padding:6px 12px;font-size:12px;color:#6B6962;border-bottom:1px solid #E3E1DC"><span style="flex:1">클래스</span><span style="width:60px;text-align:right">학생</span><span style="width:110px;text-align:right">매출</span></div>
<sc-for list="{{byClass}}" as="c" hint-placeholder-count="5"><div style="display:flex;padding:9px 12px;font-size:14px;border-bottom:1px solid #EFEEEB"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{c.label}}</span><span style="width:60px;text-align:right;color:#2E2D29">{{c.n}}</span><span style="width:110px;text-align:right;font-weight:500">{{c.val}}</span></div></sc-for>
</section>
</div>
<span style="font-size:12px;color:#6B6962">{{pnlFoot}}</span>
</div></sc-if>`;
cut("<!-- 5) 본 + 보조 -->", "<!-- 6) 우: 채팅", `<!-- 5) 본 -->
<div style="grid-column:2;grid-row:3;min-width:0;min-height:0;display:flex">
<main style="position:relative;flex:1;min-width:0;display:flex;flex-direction:column;padding:20px 28px 28px;gap:16px;overflow:auto;background:#F7F7F5">
${HOME}
${PNL}
</main>
</div>

`);

/* 3) 화면 값 */
const DB = Object.fromEntries(require("./db-specs.cjs").map((d) => [d.id, { cols: d.cols, rows: d.rows }]));
cut("  boardVals() {", "  frameInit(rs, ss) {", fs.readFileSync(path.join(__dirname, "gen-dash-vals.js"), "utf8").replace("__DB__", JSON.stringify(DB)) + "\n");
s = s.replace(/this\.state = Object\.assign\(\{ wide: true, rf: 0 \}, \{ lesson: 0[^;]*\);\s*this\.frameInit\(2, 1\);/, "this.state = Object.assign({ wide: true, rf: 0 }, { per: 0, hd: {} }); this.frameInit(0, 0);");
s = s.replace(/\n    v\.crumbB = "출결";/, "");
cut("  renderVals0() {", "\n}\n</script>", `  renderVals0() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.dashVals(v.accent));
    v.bgClick = () => {};
    return v;
  }`);
if (!/frameInit\(0, 0\)/.test(s)) throw new Error("처음 상태를 못 바꿈");
s = s.replace(/<title>[^<]*<\/title>/, "<title>홈 · 손익</title>");
fs.writeFileSync(P + "Dash.dc.html", s);
console.log("ok project/Dash.dc.html", s.length);
