// node tools/gen-class.cjs — 수업 > 클래스(project/Classes.dc.html)를 학생 표(Screens.dc.html)에서 만든다
// 표 엔진은 학생 표 그대로, 한 줄 = 클래스 하나(gen-class-vals.js). 재원 수는 학생 표의 enr(등록)에서 센다.
// 학생 표가 바뀌면 다시 돌리면 따라간다. 과제 261207-v3디자인캔버스 · 대표 261208 "클래스 표도 만들어줘"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Screens.dc.html", "utf8");
const must = (a, b, all) => { if (!s.includes(a)) throw new Error("학생 표가 바뀌어 못 찾음: " + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, b); };

/* 1) 처음 메뉴: 학생 > 학생 → 수업 > 클래스 */
must("this.frameInit(2, 0); }", "this.frameInit(3, 0); }");
/* 2) 탭 이름 하드코딩 → 이 화면 탭 */
must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][stab]", "this.TLabel(stab)");
must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][S.stab || 0]", "this.TLabel(S.stab || 0)");
/* 2-1) 탭 자리 번호: 학생 표 5 = 차트 · 6 = 전체 → 클래스는 차트 없이 3 = 전체 */
s = s.split("stab === 6").join("stab === 3").split("stab: 6").join("stab: 3");
s = s.replace(/(stab \|\| 0\) [!=]== )5/g, "$1-1").split("stab === 5").join("stab === -1").split("cur !== 5").join("cur !== -1");
/* 2-2) 제목 열 이름: "이름" → "클래스"(등록 화면과 같은 방식, 대표 261208) */
must("id === -1 ? '이름'", "id === -1 ? '클래스'", true);
must("['이름'].concat(AT)", "['클래스'].concat(AT)", true);
/* 3) 학생 데이터 원본은 이름만 바꿔 남김(재원 수 셈) */
must("  stuData0() {", "  stuSrc0() {");
/* 4) 학생 말 → 클래스 말 */
must("+ 학생 추가", "+ 클래스 추가", true);
must("'새 학생'", "'새 클래스'", true);
must("아직 학생이 없습니다", "아직 클래스가 없습니다", true);
must("조건에 맞는 학생이 없습니다", "조건에 맞는 클래스가 없습니다", true);
must(" 탭에 학생이 없습니다. 첫 학생을 추가해 시작하세요.", " 탭에 클래스가 없습니다. [클래스 추가]로 첫 줄을 생성하세요.", true);
s = s.split("'명'").join("'개'").split("'명 선택'").join("'개 선택'").split("'명 · 열 '").join("'개 · 열 '").split("명 사본을").join("개 사본을").split("명을 모두 인쇄합니다").join("개를 모두 인쇄합니다");
s = s.split("명 메시지 발송 · 실제로 발송하지 않습니다").join("개 선택됨");
/* 4-1) 보조창(대표 261208 "학생 보조창 규칙 그대로"): 머리 aria, 재원 명단 탭 틀, 고치는 칸 안 [이 요일 빼기] 버튼 */
must('학생 상세 서랍"', '클래스 상세 서랍"', true);
must('aria-label="학생 상세" style', 'aria-label="클래스 상세" style');
// 학생 연락처 줄은 클래스에 없음 — 머리 아래 줄(교과·학년·담당 강사)로 충분
must('<div style="display:{{dOldD}};gap:8px;flex-wrap:wrap">\n<span style="font-size:13px;color:#6B6962">연락처 {{sel.phone}}</span>\n</div>\n', '');
const ROSTER = `<sc-if value="{{showRoster}}" hint-placeholder-val="{{ false }}">
<div style="display:flex;align-items:center;gap:8px;min-height:44px"><div style="flex:1;font-size:16px;font-weight:700">{{rsT}}</div><span style="font-size:13px;color:{{rsCapInk}}">{{rsCap}}</span></div>
<sc-if value="{{rsNone}}" hint-placeholder-val="{{ false }}"><div style="padding:24px 12px;text-align:center;font-size:13px;color:#8A877F;border:1px dashed #E3E1DC;border-radius:10px">아직 이 클래스에 등록된 학생이 없습니다</div></sc-if>
<div style="display:flex;flex-direction:column;gap:18px"><sc-for list="{{rsGroups}}" as="g" hint-placeholder-count="2"><div style="display:flex;flex-direction:column;border-top:{{g.bt}};padding-top:{{g.pt}}"><div style="font-size:13px;font-weight:700;color:{{g.tc}};padding-bottom:6px">{{g.title}}</div><sc-for list="{{g.rows}}" as="p" hint-placeholder-count="3"><div class="ier" data-act="0" role="button" tabindex="0" onClick="{{p.go}}" title="눌러서 학생 보조창 열기" aria-label="{{p.name}} 학생 보조창 열기" style="display:flex;align-items:center;gap:10px;min-height:44px;padding:0 6px;margin:0 -6px;border-radius:6px;cursor:pointer;font-size:14px"><span aria-hidden="true" style="width:28px;height:28px;flex:none;border-radius:50%;background:#EFEEEB;color:#2E2D29;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center">{{p.ini}}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><span style="color:#1F1E1B;font-weight:500">{{p.name}}</span><span style="margin-left:8px;font-size:12px;color:#6B6962">{{p.sub}}</span></span><span style="flex:none;font-size:12px;color:#6B6962">{{p.per}}</span><span style="flex:none;display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:11px;background:{{p.sbg}};color:{{p.sink}};font-size:12px;font-weight:500">{{p.st}}</span></div></sc-for></div></sc-for></div>
<div style="font-size:12px;color:#6B6962;line-height:1.6">등록을 더하거나 끝내는 일은 학생 &gt; 등록에서 합니다. 여기는 이 클래스의 명단입니다.</div>
</sc-if>
<sc-if value="{{showOther}}"`;
must('<sc-if value="{{showOther}}"', ROSTER);
must('{{f.label}}</span>', '{{f.label}}</span><sc-if value="{{f.isBtn}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{f.btnGo}}" style="align-self:flex-start;height:32px;padding:0 10px;box-sizing:border-box;border:1px solid #CFCCC5;border-radius:6px;background:#FFFFFF;color:#9B2C20;font-size:13px;font-weight:500;cursor:pointer;font-family:inherit">{{f.btnT}}</button></sc-if>', true);
/* 5) 그리기 마지막에 덮어쓰기 */
must("  renderVals() { const v = this.renderVals0();", "  renderValsS() { const v = this.renderVals0();");
const OVR = fs.readFileSync(path.join(__dirname, "gen-class-vals.js"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "tt-store.js"), "utf8");   // 공용 시간표 저장(수업 > 시간표와 같이 씀)
const end = s.lastIndexOf("\n}\n</script>");
if (end < 0) throw new Error("class 끝을 못 찾음");
s = s.slice(0, end) + "\n" + OVR + s.slice(end);
s = s.replace(/<title>[^<]*<\/title>/, "<title>클래스</title>");
fs.writeFileSync(P + "Classes.dc.html", s);
console.log("ok project/Classes.dc.html", s.length);
