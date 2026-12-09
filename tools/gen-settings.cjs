// node tools/gen-settings.cjs — 설정 화면(project/Settings.dc.html)을 출결 화면 틀에서 만든다
// 틀(사이드 메뉴·상단 바·채팅)은 Attendance.dc.html을 그대로 쓰고, 머리·본문·화면 값만 바꾼다.
// 구성: 과제 261208-v3설정페이지 결과\설정-구성안.md (대표 "추천안대로" 261208)
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Attendance.dc.html", "utf8");
const MENU = require("./parts/p21-menu.json").menu;
const SET = MENU.find(([g]) => g === "설정")[1];

const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("못 찾음: " + a + " / " + b); s = s.slice(0, i) + rep + s.slice(j); };

/* 0) 머리 줄 높이: 탭이 없는 화면(휴지통)은 빈 띠 없이 */
if (s.split('grid-template-rows:56px 134px minmax(0,1fr)').length !== 2) throw new Error('rows');
s = s.replace('grid-template-rows:56px 134px minmax(0,1fr)', 'grid-template-rows:56px {{headRows}} minmax(0,1fr)');
/* 1) 머리: 아이콘 · 제목 · 개수 / 탭 · 머리 단추 */
const BTN = "height:32px;box-sizing:border-box;padding:0 12px;border-radius:8px;font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;white-space:nowrap";
cut("<!-- 4) 헤드", "<!-- 5) 본 + 보조 -->", `<!-- 4) 헤드: 본문 + 보조창 위를 가로지름 -->
<div aria-label="화면 머리(제목·탭·도구)" style="grid-column:2;grid-row:2;box-sizing:border-box;padding:28px 28px 0;display:flex;flex-direction:column;gap:20px;border-bottom:1px solid #E3E1DC">
<div style="display:flex;align-items:center;gap:12px">
<span style="width:40px;height:40px;flex:none;border-radius:10px;background:#E1EAFB;color:#2349A3;display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{setIcon}}"></path></svg></span>
<h1 style="margin:0;font-size:28px;line-height:1.3;font-weight:700">{{setTitle}}</h1>
<sc-if value="{{hlpOn}}" hint-placeholder-val="{{ false }}"><span class="hlpw" data-hlp="1" style="position:relative;display:inline-flex;vertical-align:middle"><button type="button" class="hlpb" aria-label="{{setTitle}} 도움말" style="width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:50%;background:transparent;color:#9A978F;cursor:pointer;font-family:inherit"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"></path><circle cx="12" cy="17" r=".6" fill="currentColor"></circle></svg></button><span class="hlpt" role="tooltip" style="position:absolute;left:-8px;top:calc(100% + 4px);z-index:40;width:260px;padding:10px 12px;border-radius:8px;background:#1F1E1B;color:#FFFFFF;font-size:12px;font-weight:400;line-height:1.55;box-shadow:0 6px 18px rgba(0,0,0,.18);white-space:normal;text-align:left">{{hlpText}}</span></span></sc-if>
<span style="padding:2px 10px;border-radius:12px;background:#EFEEEB;font-size:13px;color:#2E2D29">{{headNote}}</span>
</div>
<div style="display:{{tabRowD}};align-items:flex-end;gap:8px">
<div role="tablist" aria-label="설정 탭" style="display:flex;gap:2px;flex:1;min-width:0;overflow:hidden">
<sc-for list="{{stabs}}" as="t" hint-placeholder-count="4"><button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.pick}}" style="height:44px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:0 12px;border:0;border-bottom:2px solid {{t.line}};background:transparent;font-family:inherit;cursor:pointer;color:{{t.ink}};font-size:14px;font-weight:{{t.weight}};margin-bottom:-1px;white-space:nowrap">{{t.label}}<span style="font-size:12px;color:#6B6962;font-weight:500">{{t.n}}</span></button></sc-for>
</div>
<div style="display:flex;align-items:center;gap:8px;padding-bottom:6px;flex:none">
<sc-for list="{{hbtns}}" as="b" hint-placeholder-count="1"><button type="button" onClick="{{b.pick}}" aria-expanded="{{b.exp}}" style="${BTN};border:1px solid {{b.line}};background:{{b.bg}};color:{{b.ink}};font-weight:{{b.fw}}">{{b.label}}</button></sc-for>
</div>
</div>
</div>

`);

/* 2) 본문: 안내 줄 · 한 줄 설정 · 초대 칸 · 표 · 알림 */
const CELL = "padding:10px 16px;min-width:0;display:flex;align-items:center;gap:6px;overflow:hidden";
cut("<!-- 5) 본 + 보조 -->", "<!-- 6) 우: 채팅", `<!-- 5) 본 -->
<div style="grid-column:2;grid-row:3;min-width:0;min-height:0;display:flex">
<main style="position:relative;flex:1;min-width:0;display:flex;flex-direction:column;padding:16px 28px 24px;gap:16px;overflow:auto">
<sc-if value="{{kvOn}}" hint-placeholder-val="{{ false }}"><section aria-label="{{kvTitle}}" style="border:1px solid #E3E1DC;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;max-width:880px">
<div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:14px;font-weight:700">{{kvTitle}}</span><span style="font-size:12px;color:#6B6962">{{kvSub}}</span></div>
<div style="display:flex;flex-wrap:wrap;gap:8px 24px"><sc-for list="{{kv}}" as="k" hint-placeholder-count="3"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:13px;color:#6B6962">{{k.label}}</span><button type="button" onClick="{{k.pick}}" aria-label="{{k.label}} 바꾸기" style="${BTN};border:1px solid #CFCCC5;background:#FFFFFF;color:#1F1E1B">{{k.val}}</button></div></sc-for></div>
</section></sc-if>
<sc-if value="{{invOn}}" hint-placeholder-val="{{ false }}"><section role="dialog" aria-label="직원 초대" style="border:1px solid #CFCCC5;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:14px;max-width:560px;box-shadow:0 4px 16px rgba(31,30,27,0.08)">
<div style="font-size:16px;font-weight:700">직원 초대</div>
<div style="display:flex;flex-direction:column;gap:6px"><label for="inv-mail" style="font-size:13px;font-weight:500">메일</label><input id="inv-mail" type="email" value="{{invMail}}" onInput="{{invType}}" placeholder="teacher@example.com" style="height:40px;box-sizing:border-box;border:1px solid #CFCCC5;border-radius:8px;padding:0 12px;font-size:14px;font-family:inherit"></div>
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">역할</span><span style="font-size:13px;color:#2E2D29">강사 <span style="color:#6B6962">· 원장은 한 명이라 초대로는 강사만 들어옵니다</span></span></div>
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">볼 수 있는 관</span><div role="group" aria-label="볼 수 있는 관" style="display:flex;gap:8px"><sc-for list="{{invBr}}" as="o" hint-placeholder-count="2"><button type="button" aria-pressed="{{o.on}}" onClick="{{o.pick}}" style="${BTN};border:1px solid {{o.line}};background:{{o.bg}};color:{{o.ink}}">{{o.label}}</button></sc-for></div></div>
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">연결할 직원 줄</span><div role="group" aria-label="연결할 직원 줄" style="display:flex;gap:8px;flex-wrap:wrap"><sc-for list="{{invLk}}" as="o" hint-placeholder-count="2"><button type="button" aria-pressed="{{o.on}}" onClick="{{o.pick}}" style="${BTN};border:1px solid {{o.line}};background:{{o.bg}};color:{{o.ink}}">{{o.label}}</button></sc-for></div><span style="font-size:12px;color:#6B6962">미리 만들어 둔 직원 줄을 고르면, 이 메일로 처음 들어올 때 그 설정 그대로 씁니다.</span></div>
<sc-if value="{{invErrOn}}" hint-placeholder-val="{{ false }}"><div role="alert" style="padding:8px 12px;border-radius:8px;background:#FBE4E1;color:#9B2C20;font-size:13px">{{invErr}}</div></sc-if>
<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" onClick="{{invCancel}}" style="${BTN};border:1px solid #CFCCC5;background:#FFFFFF;color:#1F1E1B">취소</button><button type="button" onClick="{{invSend}}" style="${BTN};border:1px solid {{accent}};background:{{accent}};color:#FFFFFF;font-weight:700"><!-- 대표 261208 부품 결정 5-1 -->초대 보내기</button></div>
</section></sc-if>
<div style="border-top:1px solid #E3E1DC;font-size:14px;width:fit-content;min-width:min(100%,720px);max-width:100%">
<div style="display:grid;grid-template-columns:{{gcols}};background:#F7F7F5;position:sticky;top:-16px;z-index:2"><sc-for list="{{cols}}" as="c" hint-placeholder-count="4"><div style="padding:10px 16px;font-size:13px;font-weight:500;color:#6B6962;white-space:nowrap">{{c.label}}</div></sc-for></div>
<sc-for list="{{srows}}" as="r" hint-placeholder-count="5"><div data-row="{{r.key}}" style="display:grid;grid-template-columns:{{gcols}};align-items:center;border-top:1px solid #EFEEEB;min-height:44px;background:{{r.bg}}">
<sc-for list="{{r.cells}}" as="c" hint-placeholder-count="4"><div style="${CELL}">
<sc-if value="{{c.isT}}" hint-placeholder-val="{{ true }}"><span style="font-weight:{{c.fw}};color:{{c.ink}};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{c.text}}</span></sc-if>
<sc-if value="{{c.isChip}}" hint-placeholder-val="{{ false }}"><span style="padding:2px 8px;border-radius:6px;font-size:13px;font-weight:500;background:{{c.bg}};color:{{c.ink}};white-space:nowrap">{{c.text}}</span></sc-if>
<sc-if value="{{c.isTog}}" hint-placeholder-val="{{ false }}"><button type="button" role="switch" aria-checked="{{c.on}}" aria-label="{{c.aria}}" onClick="{{c.pick}}" style="width:36px;height:20px;flex:none;border:0;border-radius:999px;padding:0;position:relative;cursor:pointer;background:{{c.bg}}"><span style="position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 2px rgba(31,30,27,0.25);transform:translateX({{c.x}}px);transition:transform .15s"></span></button></sc-if>
<sc-if value="{{c.isBtns}}" hint-placeholder-val="{{ false }}"><sc-for list="{{c.btns}}" as="b" hint-placeholder-count="2"><button type="button" onClick="{{b.pick}}" aria-label="{{b.aria}}" style="height:28px;box-sizing:border-box;padding:0 10px;border:1px solid {{b.line}};border-radius:6px;background:{{b.bg}};color:{{b.ink}};font-size:12px;font-weight:500;font-family:inherit;cursor:pointer;white-space:nowrap">{{b.label}}</button></sc-for></sc-if>
</div></sc-for>
</div></sc-for>
<sc-if value="{{emptyOn}}" hint-placeholder-val="{{ false }}"><div style="padding:24px 16px;border-top:1px solid #EFEEEB;color:#6B6962;font-size:13px">{{emptyText}}</div></sc-if>
<sc-if value="{{addOn}}" hint-placeholder-val="{{ true }}"><button type="button" onClick="{{addNew}}" style="display:flex;align-items:center;gap:8px;width:100%;height:44px;box-sizing:border-box;padding:0 16px;border:0;border-top:1px solid #EFEEEB;background:#FFFFFF;color:#6B6962;font-size:14px;font-family:inherit;cursor:pointer;text-align:left"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>새로 만들기</button></sc-if>
</div>
<sc-if value="{{toastOn}}" hint-placeholder-val="{{ false }}"><div role="status" style="position:sticky;bottom:0;align-self:center;margin-top:auto;padding:10px 16px;border-radius:10px;background:#2E2D29;color:#FFFFFF;font-size:13px;box-shadow:0 8px 28px rgba(31,30,27,0.2)">{{toastText}}</div></sc-if>
</main>
</div>

`);

/* 3) 화면 값: 출결 전용 메서드(boardVals·lineVals) → 설정 값(setVals) */
cut("  boardVals() {", "  frameInit(rs, ss) {", fs.readFileSync(path.join(__dirname, "gen-settings-vals.js"), "utf8").replace("__SET__", JSON.stringify(SET)).replace("__MENU__", JSON.stringify(MENU.map(([g, it]) => [g, it.map(([n]) => n)]))) + "\n");
s = s.replace(/this\.state = Object\.assign\(\{ wide: true, rf: 0 \}, \{ lesson: 0[^;]*\);\s*this\.frameInit\(3, 3\);/, "this.state = Object.assign({ wide: true, rf: 0 }, { sTab: {}, sd: null }); this.frameInit(7, 1);");
s = s.replace(/\n    v\.crumbB = "출결";/, "");
cut("  renderVals0() {", "\n}\n</script>", `  renderVals0() {
    const v = Object.assign({}, this.shellVals());
    Object.assign(v, this.setVals(v.accent));
    v.bgClick = () => {};
    return v;
  }`);
if (!/frameInit\(7, 1\)/.test(s)) throw new Error("처음 상태를 못 바꿈");
s = s.replace(/<title>[^<]*<\/title>/, "<title>설정</title>");
fs.writeFileSync(P + "Settings.dc.html", s);
console.log("ok project/Settings.dc.html", s.length);
