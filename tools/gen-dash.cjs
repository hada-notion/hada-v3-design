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
<div aria-label="화면 머리(제목·탭·도구)" style="grid-column:2;grid-row:2;box-sizing:border-box;padding:28px 28px {{dHeadPb}};display:flex;flex-direction:column;gap:20px;border-bottom:1px solid #E3E1DC">
<div style="display:flex;align-items:center;gap:12px">
<span style="width:40px;height:40px;flex:none;border-radius:10px;background:#E1EAFB;color:#2349A3;display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{dIcon}}"></path></svg></span>
<h1 style="margin:0;font-size:28px;line-height:1.3;font-weight:700">{{dTitle}}</h1>
<sc-if value="{{dHlpOn}}" hint-placeholder-val="{{ false }}"><span class="hlpw" data-hlp="1" style="position:relative;display:inline-flex;vertical-align:middle"><button type="button" class="hlpb" aria-label="{{dTitle}} 도움말" style="width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:50%;background:transparent;color:#9A978F;cursor:pointer;font-family:inherit"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"></path><circle cx="12" cy="17" r=".6" fill="currentColor"></circle></svg></button><span class="hlpt" role="tooltip" style="position:absolute;left:-8px;top:calc(100% + 4px);z-index:40;width:260px;padding:10px 12px;border-radius:8px;background:#1F1E1B;color:#FFFFFF;font-size:12px;font-weight:400;line-height:1.55;box-shadow:0 6px 18px rgba(0,0,0,.18);white-space:normal;text-align:left">{{dHlp}}</span></span></sc-if>
<span style="padding:2px 10px;border-radius:12px;background:#EFEEEB;font-size:13px;color:#2E2D29">{{dNote}}</span>
</div>
<sc-if value="{{dTabsOn}}" hint-placeholder-val="{{ true }}"><div role="tablist" aria-label="기간" style="display:flex;gap:2px;min-height:44px">
<sc-for list="{{dTabs}}" as="t" hint-placeholder-count="3"><button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.pick}}" style="height:44px;box-sizing:border-box;padding:0 12px;border:0;border-bottom:2px solid {{t.line}};background:transparent;font-family:inherit;cursor:pointer;color:{{t.ink}};font-size:14px;font-weight:{{t.weight}};margin-bottom:-1px;white-space:nowrap">{{t.label}}</button></sc-for>
</div></sc-if>
</div>

`);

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
cut("  boardVals() {", "  frameInit(rs, ss) {", fs.readFileSync(path.join(__dirname, "gen-dash-vals.js"), "utf8").replace("__DB__", JSON.stringify(DB)).replace("__PNL__", JSON.stringify(PNLC.RUN)) + "\n");
s = s.replace(/this\.state = Object\.assign\(\{ wide: true, rf: 0 \}, \{ lesson: 0[^;]*\);\s*this\.frameInit\(3, 3\);/, "this.state = Object.assign({ wide: true, rf: 0 }, { per: 0, hd: {} }); this.frameInit(0, 0);");
s = s.replace(/\n    v\.crumbB = "출결";/, "");
cut("  renderVals0() {", "\n}\n</script>", `  renderVals0() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.dashVals(v.accent));
    v.bgClick = () => {};
    return v;
  }`);
if (!/frameInit\(0, 0\)/.test(s)) throw new Error("처음 상태를 변경 불가");
s = s.replace(/<title>[^<]*<\/title>/, "<title>홈 · 손익</title>");
fs.writeFileSync(P + "Dash.dc.html", s);
console.log("ok project/Dash.dc.html", s.length);
