// node tools/gen-enroll.cjs — 학생 > 등록(project/Enroll.dc.html)을 학생 표(Screens.dc.html)에서 만든다
// 표 엔진(검색·필터·정렬·묶음·표시할 정보·열 순서/너비·보기·인쇄·선택 막대·복제·휴지통)은 학생 표 그대로,
// 데이터는 학생 표의 enr(등록)을 한 줄 = 등록 한 건으로 펼친다(gen-enroll-vals.js). 학생 표가 바뀌면 다시 돌리면 따라간다.
// 과제 261207-v3디자인캔버스 · 대표 261208 "등록 구조 시작해"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
let s = fs.readFileSync(P + "Screens.dc.html", "utf8");
const must = (a, b, all) => { if (!s.includes(a)) throw new Error("학생 표가 바뀌어 못 찾음: " + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, b); };

/* 1) 처음 메뉴: 학생 > 학생 → 학생 > 등록 */
must("this.frameInit(2, 0); }", "this.frameInit(2, 1); }");
/* 2) 탭 이름을 하드코딩한 곳 → 이 화면 탭(TL의 stab 값 기준, 6 = 전체) */
must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][stab]", "this.TLabel(stab)");
must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][S.stab || 0]", "this.TLabel(S.stab || 0)");
/* 2-1) 탭 자리 번호: 학생 표는 5 = 학생 현황(차트) · 6 = 전체. 등록은 차트 없이 4 = 전체 */
s = s.split("stab === 6").join("stab === 4").split("stab: 6").join("stab: 4");
s = s.replace(/(stab \|\| 0\) [!=]== )5/g, "$1-1").split("stab === 5").join("stab === -1").split("cur !== 5").join("cur !== -1");
/* 2-2) 첫 열 = 학생(대표 261208 "등록 열 숨기고 학생 열이 첫 열", 등록-어긋남-안 4번 1안) — 머리·숨기기·너비·정렬 고르기 이름, 칸 글은 nmCell(줄 열쇠 r.name은 "학생 · 클래스" 그대로) */
must("id === -1 ? '이름'", "id === -1 ? '학생'", true);
must("['이름'].concat(AT)", "['학생'].concat(AT)", true);
must("act: act === this.sk(r) && !S.cs, name: r.name, fl:", "act: act === this.sk(r) && !S.cs, name: this.nmCell(r), fl:");
must("if (id === -1) return { id, isN: true, name: r.name || this.nwPh(),", "if (id === -1) return { id, isN: true, name: this.nmCell(r),");
must("t: id === -1 ? (r.name || this.nwPh())", "t: id === -1 ? this.nmCell(r)", true);
/* 3) 학생 데이터 원본은 이름만 바꿔 남김(등록 줄을 여기서 펼침) */
must("  stuData0() {", "  stuSrc0() {");
/* 4) 학생 말 → 등록 말 (화면에 보이는 글만) */
must("+ 학생 추가", "+ 등록 추가", true);
must("'새 학생'", "'새 등록'", true);
must("아직 학생이 없습니다", "아직 등록이 없습니다", true);
must("조건에 맞는 학생이 없습니다", "조건에 맞는 등록이 없습니다", true);
must(" 탭에 학생이 없습니다. 첫 학생을 추가해 시작하세요.", " 탭에 등록이 없습니다. [등록 추가]로 첫 줄을 생성하세요.", true);
s = s.split("'명'").join("'건'").split("'명 선택'").join("'건 선택'").split("'명 · 열 '").join("'건 · 열 '").split("명 사본을").join("건 사본을").split("명을 모두 인쇄합니다").join("건을 모두 인쇄합니다");
s = s.split("명 메시지 발송 · 실제로 발송하지 않습니다").join("건 선택됨");
/* 5) 그리기 마지막에 덮어쓰기 */
must("  renderVals() { const v = this.renderVals0();", "  renderValsS() { const v = this.renderVals0();");
const OVR = fs.readFileSync(path.join(__dirname, "gen-enroll-vals.js"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "tt-store.js"), "utf8");   // 클래스 이름 따라가기(clsNm·clsK0·ttListen)
const end = s.lastIndexOf("\n}\n</script>");
if (end < 0) throw new Error("class 끝을 못 찾음");
// 줄 보조창(학생 보조창 규칙, tools/aside-gen.cjs) — 클래스·학생에서 따라오는 칸과 상태는 자동
const [s2, OV] = require("./aside-gen.cjs")(s.slice(0, end), OVR, {
  ro: { '상태': '등록일·종료일로 저절로 정해집니다. 등록일이 비거나 오늘 뒤면 예정, 종료일이 지나면 종료입니다. 보류는 등록 보류 스위치로만 정합니다.', '교과': '고른 클래스의 교과을 따라옵니다.', '담당 강사': '고른 클래스의 담당 강사를 따라옵니다.', '학년': '고른 학생의 학년을 따라옵니다.', '학교': '고른 학생의 학교를 따라옵니다.' },
  help: { '등록일': '첫 수업 날입니다. 모르면 비워 두세요 — 예정(시작일 미정)으로 남습니다.', '종료일': '이 날까지 수업하고 다음 날부터 종료입니다. 비워 두면 계속 수강 중입니다.', '수강료(월)': '비워 두면 클래스 수강료를 따릅니다. 형제 할인·장학처럼 이 학생만 다르게 받을 때 적으세요. 청구는 이 값을 먼저 읽습니다.', '시간표': '기본은 클래스의 모든 수업 시간입니다. 이 학생이 일부 요일만 올 때만 골라 두세요. 출결 명단이 고른 시간만 보여 줍니다.' },
  newOk: { '학생': false, '클래스': false }, nameRo: '등록 이름은 학생 · 클래스로 저절로 붙습니다. 학생이나 클래스 줄을 고르세요', stWhy: '상태는 등록일·종료일로 저절로 정해집니다' });
// 등록 화면만: 보조창 공용(aside-vals)의 stuData·renderVals·edCommit 위에 한 겹 더(새 등록 draft · 보류 스위치 · 종료/옮기기 창, 대표 261208)
const one = (t, a, b) => { if (!t.includes(a)) throw new Error("gen-enroll: 못 찾음 " + a.slice(0, 60)); return t.replace(a, b); };
let OV2 = one(OV, "  stuData() {", "  stuDataA() {");
OV2 = one(OV2, "  renderVals() {", "  renderValsA() {");
OV2 = one(OV2, "  edCommit() {", "  edCommitA() {");
OV2 = one(OV2, "  stuDataFin() {", "  stuData() {");
OV2 = one(OV2, "  renderValsFin() {", "  renderVals() {");
let s3 = s2;
/* 새 등록 바닥줄([취소][저장], C-P31 01) — 학생 새 학생 바닥줄 바로 앞 */
s3 = one(s3, '<div data-nw="1" data-nwfoot="1"', '<div data-ndfoot="1" style="display:{{ndFootD}};align-items:center;gap:8px;padding:12px 24px;border-top:1px solid #E3E1DC;background:#FFFFFF"><span role="status" style="flex:1;min-width:0;font-size:12px;color:#6B6962">{{ndFootT}}</span><button type="button" onClick="{{ndCancel}}" style="height:36px;padding:0 14px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;color:#1F1E1B;font-size:14px;font-weight:500;cursor:pointer;font-family:inherit">취소</button><button type="button" onClick="{{ndSave}}" style="height:36px;padding:0 16px;border:0;border-radius:8px;background:{{ndBg}};color:#FFFFFF;font-size:14px;font-weight:700;cursor:{{ndCur}};font-family:inherit">저장</button></div>\n<div data-nw="1" data-nwfoot="1"');
/* 종료하기(C-P33) · 다른 반으로 옮기기(C-P34) 창 — 덮개 위 z 200(가져오기 창과 같은 층) */
s3 = one(s3, '<sc-if value="{{bkOn}}"', '<sc-if value="{{dlOn}}" hint-placeholder-val="{{ false }}"><div data-em="1" onClick="{{dlBg}}" style="position:fixed;inset:0;z-index:200;background:rgba(31,30,27,0.32);display:flex;align-items:center;justify-content:center;padding:40px 20px;box-sizing:border-box"><div role="dialog" aria-modal="true" aria-label="{{dlTitle}}" onKeyDown="{{dlKey}}" style="width:420px;max-width:100%;max-height:100%;overflow:auto;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:0 24px 64px rgba(31,30,27,0.24);padding:24px;display:flex;flex-direction:column;gap:16px">'
  + '<div style="font-size:18px;font-weight:700;color:#1F1E1B">{{dlTitle}}</div>'
  + '<div style="display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid #E3E1DC;border-radius:8px"><sc-for list="{{dlRows}}" as="x" hint-placeholder-count="1"><div style="display:flex;align-items:center;gap:8px;font-size:14px;color:#1F1E1B"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{x.name}}</span><span style="font-size:12px;font-weight:700;color:{{x.sink}}">{{x.st}}</span></div></sc-for><sc-if value="{{dlSkipOn}}" hint-placeholder-val="{{ false }}"><div style="font-size:12px;color:#6B6962">{{dlSkip}}</div></sc-if></div>'
  + '<sc-if value="{{dlMoveOn}}" hint-placeholder-val="{{ false }}"><div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500;color:#6B6962">{{dlListT}}</span><div role="listbox" aria-label="새 반 고르기" style="display:flex;flex-direction:column;border:1px solid #E3E1DC;border-radius:8px;overflow:hidden"><sc-for list="{{dlCls}}" as="c" hint-placeholder-count="3"><button type="button" role="option" aria-selected="{{c.on}}" aria-disabled="{{c.dis}}" title="{{c.tip}}" onClick="{{c.pick}}" style="display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 12px;border:0;border-bottom:1px solid #F1F0ED;background:{{c.bg}};text-align:left;cursor:{{c.cur}};font-family:inherit;opacity:{{c.op}}"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;font-weight:500;color:#1F1E1B">{{c.label}}</span><span style="font-size:12px;color:#6B6962">{{c.sub}}</span></span><span style="font-size:12px;color:#6B6962;white-space:nowrap">{{c.tag}}</span></button></sc-for></div></div></sc-if>'
  + '<sc-if value="{{dlDOn}}" hint-placeholder-val="{{ true }}"><label style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500;color:#6B6962">{{dlLab}}</span><input type="text" data-emd="1" inputmode="numeric" aria-label="{{dlLab}}" value="{{dlD}}" onInput="{{dlIn}}" placeholder="예: 2026.12.08" style="height:40px;box-sizing:border-box;padding:0 12px;border:1px solid {{dlBd}};border-radius:8px;font-size:14px;font-family:inherit;color:#1F1E1B;outline:0"></label></sc-if>'
  + '<div role="status" style="padding:10px 12px;border-radius:8px;background:{{dlGBg}};color:{{dlGInk}};font-size:13px;line-height:1.6">{{dlGuide}}<sc-if value="{{dlG2On}}" hint-placeholder-val="{{ false }}"><div style="margin-top:2px">{{dlG2}}</div></sc-if></div>'
  + '<div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" onClick="{{dlCancel}}" style="height:36px;padding:0 14px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;color:#1F1E1B;font-size:14px;font-weight:500;cursor:pointer;font-family:inherit">취소</button><button type="button" onClick="{{dlGo}}" style="height:36px;padding:0 16px;border:0;border-radius:8px;background:{{dlOkBg}};color:#FFFFFF;font-size:14px;font-weight:700;cursor:{{dlOkCur}};font-family:inherit">{{dlOk}}</button></div>'
  + '</div></div></sc-if>\n<sc-if value="{{bkOn}}"');
s = s3 + "\n" + OV2 + s.slice(end);
s = s.replace(/<title>[^<]*<\/title>/, "<title>등록</title>");
fs.writeFileSync(P + "Enroll.dc.html", s);
console.log("ok project/Enroll.dc.html", s.length);
