const fs = require("fs");
const P = require("path").join(__dirname, "../project/").split(String.fromCharCode(92)).join("/");
const H = 1920;
const sec = (n, title, body) => `<section style="width:580px;box-sizing:border-box;background:⟦값:회색-1⟧;border:⟦값:선-구분⟧;border-radius:16px;padding:22px 24px 24px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:⟦값:글자-12⟧px;font-weight:⟦값:굵기-700⟧;color:⟦값:강조⟧">${n}</span><span style="font-size:⟦값:글자-17⟧px;font-weight:⟦값:굵기-700⟧">${title}</span></div>${body}</section>`;
const ul = (items) => `<ul style="margin:0;padding-left:18px;font-size:⟦값:글자-13⟧px;line-height:1.75;color:⟦값:회색-8⟧">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const stage = (inner) => `<div style="margin-top:4px;background:#F7F7F5;border-radius:⟦값:모서리-큰⟧px;padding:16px;display:flex;flex-direction:column;gap:10px">${inner}</div>`;
const cap = (t) => `<span style="font-size:⟦값:글자-12⟧px;color:⟦값:회색-6⟧">${t}</span>`;
const cb = (on) => `<span style="width:16px;height:16px;box-sizing:border-box;border:1.5px solid ${on ? "⟦값:강조⟧" : "⟦값:회색-5|글자⟧"};border-radius:3px;background:${on ? "⟦값:강조⟧" : "#fff"};display:inline-block;flex:none"></span>`;
const grip = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01"></path></svg>`;
const cell = (w, t, o = {}) => `<div style="width:${w}px;flex:none;box-sizing:border-box;padding:9px 14px;font-size:${o.fs || 13}px;color:${o.c || "⟦값:회색-6|글자⟧"};font-weight:${o.fw || 500};position:relative;white-space:nowrap;${o.bg ? "background:" + o.bg + ";" : ""}${o.extra || ""}">${t}</div>`;
const handle = (vis) => `<div style="position:absolute;top:0;right:0;width:9px;height:100%;display:flex;justify-content:center;opacity:${vis ? 1 : 0}"><div style="width:2px;height:16px;margin-top:11px;border-radius:1px;background:⟦값:회색-3⟧"></div></div>`;

const s1 = sec("01", "표 한 개 = 한 종류의 정보", ul([
  "표 한 개에는 <b>한 종류의 기록</b>만 담습니다. 학생 표의 줄은 학생이고, 열도 학생 정보(학교·학년·성별·생년월일·상태·연락처 …)만 둡니다.",
  "다른 종류(등록·출결·성적·일정)는 이 표에 섞지 않고, 그 정보의 표 또는 개별 페이지에서 봅니다.",
  "모든 공용 표가 이 규칙을 따릅니다. 어떤 열이 이 표의 정보인지는 그 메뉴의 DB 기준으로 정합니다(관계 열은 제외).",
  "열 머리 라벨은 한 단어(학교, 학년, 문의일)로 짧게. 값은 줄변경 없이 한 줄(\"긴 글\"을 줄변경으로 바꿀 때만 두 줄)."
]) + stage(`<div style="display:flex;border:⟦값:선-구분⟧;border-radius:10px;background:⟦값:회색-1⟧;overflow:hidden"><div style="width:48px;flex:none"></div>${cell(100, "이름")}${cell(90, "학교")}${cell(70, "학년")}${cell(90, "성별")}${cell(100, "생년월일")}<div style="width:48px;flex:none"></div></div>${cap("앞 48px(체크박스 칸) · 끝 48px(여백 칸) 사이에만 열이 놓입니다")}`));

const s2 = sec("02", "열 순서 — 열 머리를 끌어서 바꾼다", ul([
  "<b>이름 열도 다른 열과 같이</b> 옮길 수 있습니다. 숨길 수만 없습니다(항상 표시).",
  "끄는 열은 머리와 모든 칸이 <b>포인터를 따라</b> 움직이고(머리 연한 파랑 ⟦값:강조-연한바탕|글자⟧, 칸 #F4F6FC), 지나가는 열은 끄는 열의 폭만큼 0.16초 동안 비켜 갑니다.",
  "끄는 열의 <b>가운데</b>가 옆 열을 넘으면 자리가 바뀝니다(별도 걸림 없음).",
  "<b>앞 체크박스 칸과 끝 여백 칸 위로는 나가지 않습니다.</b> 첫 열 왼쪽 끝 ~ 마지막 열 오른쪽 끝 사이에서만 움직입니다.",
  "끌다가 표 가장자리 56px 안으로 가면 <b>자동 가로 스크롤</b>(가까울수록 빠름, 프레임당 최대 18px).",
  "놓으면 끄는 열이 제 자리로 0.16초 미끄러진 뒤 순서가 확정됩니다. 시스템 \"동작 줄이기\"에서는 전환을 끕니다. 눈동자 팝오버 목록도 같은 방식(줄 38px)."
]) + stage(`<div style="display:flex;border:⟦값:선-구분⟧;border-radius:10px;background:⟦값:회색-1⟧;overflow:hidden"><div style="width:48px;flex:none"></div>${cell(100, "이름")}${cell(90, "학교", { bg: "⟦값:강조-연한바탕⟧", c: "⟦값:회색-9|글자⟧", extra: "transform:translateX(70px);box-shadow:0 2px 8px rgba(31,30,27,0.18);z-index:2;" })}${cell(70, "학년", { extra: "transform:translateX(-90px);" })}${cell(90, "성별")}<div style="flex:1"></div></div>${cap("끄는 열(파랑)은 포인터를 따라오고, 지나간 열이 비켜 간 모습")}`));

const s3 = sec("03", "열 너비 — 핸들로 조절, 두 번 누르면 자동", ul([
  "열 머리 오른쪽 가장자리에 9px 핸들(세로 막대 2×16px, ⟦값:회색-3|글자⟧). <b>그 열 머리에 마우스를 올릴 때만</b> 보이고, 끄는 동안은 파랑(⟦값:파랑-7⟧).",
  "너비 80 ~ 520px. 기본 이름 180px · 나머지 160px(<b>열이 화면을 억지로 채우지 않습니다</b> — 합이 넘으면 표 안에서 가로 스크롤).",
  "핸들을 <b>두 번 누르면</b>(0.45초 안) 그 열 내용에 맞는 너비로 자동 조정됩니다(글자 수로 추정).",
  "너비는 탭마다 따로, 순서·숨김과 함께 저장·초기화됩니다(저장 안내는 C-P04b).",
  "바깥 테두리는 표 너비에 맞춰 닫힙니다(앞 48px 칸과 같은 폭의 끝 여백 칸).",
  "<b>가로로 더 있을 때</b>(열이 표 폭을 넘침): 보이는 쪽 끝 72px를 흰색으로 옅게 삭제하고(노션과 같은 방식, 머리줄은 흰색이 아니라 <b>머리줄 회색(#F7F7F5)으로</b> 덮어 화살표 밑 글자가 비치지 않게) 머리줄 높이에 작은 화살표(› / ‹, ⟦값:회색-6⟧)를 둡니다. 오른쪽에 더 있으면 오른쪽에만, 넘긴 뒤 왼쪽에도 남아 있으면 왼쪽에도 나타나고, 끝까지 가면 사라집니다. 화살표를 누르면 표 폭의 60%만큼 부드럽게 넘어갑니다."
]) + stage(`<div style="display:flex;border:⟦값:선-구분⟧;border-radius:10px;background:⟦값:회색-1⟧;overflow:hidden"><div style="width:48px;flex:none"></div>${cell(100, "이름")}${cell(110, "학교", { bg: "#fff", extra: "" })}${cell(110, "학년")}<div style="width:48px;flex:none"></div></div><div style="display:flex;border:⟦값:선-구분⟧;border-radius:10px;background:⟦값:회색-1⟧;overflow:hidden;margin-top:-2px"><div style="width:48px;flex:none"></div>${cell(100, "이름")}<div style="width:110px;flex:none;box-sizing:border-box;padding:9px 14px;font-size:⟦값:글자-13⟧px;color:⟦값:회색-9⟧;font-weight:⟦값:굵기-500⟧;position:relative;white-space:nowrap">학교${handle(true).replace("⟦값:회색-3|글자⟧", "⟦값:강조⟧")}</div>${cell(110, "학년")}<div style="width:48px;flex:none"></div></div>${cap("위: 보통 / 아래: 마우스를 올린 열의 핸들(파랑은 끄는 중)")}`));

const rowCb = (vis, on, nm) => `<div style="display:flex;align-items:center;border-top:⟦값:선-구분⟧;background:⟦값:회색-1⟧"><div style="width:48px;flex:none;box-sizing:border-box;padding:12px 16px;opacity:${vis ? 1 : 0};display:flex">${cb(on)}</div>${cell(120, nm, { c: "⟦값:회색-9|글자⟧" })}${cell(100, "서현중")}</div>`;
const s4 = sec("04", "선택 — 체크박스, 활성 줄, 키보드", ul([
  "<b>체크 = 파란색</b>: 체크한 줄은 파랑(⟦값:강조-연한바탕|글자⟧)으로 칠하고, 묶음 표에서도 줄 전체가 같은 색이 됩니다. 인쇄·발송·삭제처럼 한꺼번에 처리할 때의 대상입니다.",
  "<b>선택(활성 줄) = 테두리</b>: 보조창에 열린 한 줄로, 체크와 상관없이 항상 하나입니다. 줄 전체(체크박스 칸 ~ 끝 열)를 2px ⟦값:파랑-7⟧ 테두리로 두릅니다. 줄을 누르거나 방향키로 이동하면 선택이 변경되고 보조창이 따라옵니다.",
  "줄의 체크박스는 <b>그 줄에 마우스를 올릴 때만</b> 보이고, 체크하면 계속 보입니다(테두리는 박스가 숨어 있어도 보임). <b>머리줄 체크박스</b>: 하나도 없으면 빈 박스, 일부만 체크되면 <b>파란 사각형 안에 − 표시</b>(항상 보임), 모두 체크되면 체크 표시. 누르면 하나라도 체크돼 있을 땐 모두 풀고, 없으면 지금 보이는 줄(탭·검색·필터 결과)을 모두 체크합니다.",
  "<b>키보드</b>: 위/아래 = 활성 줄 이동(안 보이면 가까운 위치로 스크롤) · Enter = 활성 줄 체크 켜고 끄기 · Shift+위/아래, Shift+클릭 = 범위 체크 · Ctrl(Cmd)+클릭 = 한 줄씩 추가하거나 제거 · Esc = 체크 모두 풀기. 입력창·버튼에 포커스가 있을 땐 쓰지 않습니다.",
  "<b>되돌리기</b>: 필터·정렬·묶음·열 숨김·열 순서·열 너비를 잘못 변경했다면 <b>Ctrl+Z</b>(Mac은 Cmd+Z)로 한 단계씩 되돌리고, <b>Ctrl+Shift+Z</b> 또는 Ctrl+Y로 다시 실행합니다. 최대 50단계, 열 너비는 끌어서 조절한 한 번을 한 단계로 셉니다. 저장해 둔 기본 보기는 바뀌지 않고 현재 보기만 되돌아갑니다.",
  "<b>파랑은 하나</b>: 체크박스(체크·− 표시)와 활성 테두리 모두 ⟦값:파랑-7⟧ 한 가지만 씁니다.",
  "묶음 표에서도 <b>묶은 칸(학교·학년 등)을 눌러도 일반 칸과 똑같이</b> 그 줄이 활성(테두리)이 되고 보조창이 열립니다. 묶음 전체가 한꺼번에 체크되지는 않으며, 체크는 Enter·체크박스·Shift/Ctrl 선택으로 합니다.",
  "체크박스 칸은 48px. 줄 높이는 보기 설정(좁게 8 / 보통 12 / 넓게 18px)을 따릅니다."
]) + stage(`<div style="border:⟦값:선-구분⟧;border-radius:10px;overflow:hidden;background:⟦값:회색-1⟧"><div style="display:flex;align-items:center;background:#F7F7F5"><div style="width:48px;flex:none;box-sizing:border-box;padding:10px 16px;display:flex">${cb(false)}</div>${cell(120, "이름")}${cell(100, "학교")}</div>${rowCb(true, false, "김서연")}${rowCb(false, false, "윤민준")}${rowCb(true, true, "고하준")}</div>${cap("김서연: 마우스를 올린 줄 · 윤민준: 보통(박스 숨김) · 고하준: 체크됨(계속 보임)")}`));

const rowsDb = [["이름", "표 줄의 제목(항상 표시)", "학생이름"], ["학교", "학교(1개)", "학교"], ["학년", "학년(1개)", "학년"], ["성별", "여학생 / 남학생", "성별"], ["생년월일", "날짜", "생년월일"], ["상태", "등록·신규문의·등록예정·등록보류·퇴원", "(등록보류 + 등록에서 계산)"], ["학생 연락처", "전화", "학생 연락처"], ["보호자 연락처", "우선 연락 대상의 번호", "어머니·아버지·기타 연락처"], ["우선 연락 대상", "어머니 / 아버지 / 기타 보호자", "우선 연락 대상"], ["문의일 · 문의 경로 · 희망 시작일", "날짜 · 지인소개·인스타그램·블로그·기타 · 날짜", "문의일 · 문의 경로 · 희망 시작일"], ["주소 · 형제/자매", "글자 · 형제/자매(있음·없음)", "주소 · 형제/자매"]];
const s5 = sec("05", "예시: 학생 표의 열 (학생(v3) DB 기준)", `<div style="border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;font-size:⟦값:글자-13⟧px;line-height:1.6">${rowsDb.map((r, i) => `<div style="display:flex;gap:10px;padding:7px 12px;${i ? "border-top:⟦값:선-구분⟧;" : "background:#F7F7F5;"}"><span style="width:128px;flex:none;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">${r[0]}</span><span style="flex:1;color:⟦값:회색-8⟧">${r[1]}</span><span style="width:150px;flex:none;color:⟦값:회색-6⟧">${r[2]}</span></div>`).join("")}</div>` + ul(["학생 표의 열은 위 13개(이름 포함)가 전부입니다. 등록·성적·학원일정은 다른 종류의 정보라 추가하지 않습니다.", "처음에는 모두 보이게 두고, 화면마다 눈동자에서 줄여 씁니다. 연락처·주소는 예시 번호(010-0000-000n)·예시 주소로만 적습니다."]));

const s6 = sec("06", "값 칸 모양", ul([
  "<b>학년</b>: 알약(6px 둥근 모서리, 12px 글자, 학년마다 색). <b>상태</b>: 8px 색 점 + 글자(등록 초록, 신규문의·등록예정 파랑, 등록보류 주황, 퇴원 회색).",
  "그 밖의 값(학교·성별·생년월일·연락처·날짜·주소)은 보조 글자색 ⟦값:회색-6⟧의 한 줄 글자. 넘치면 말줄임.",
  "머리 라벨: 13px · 500 · ⟦값:회색-6⟧. 이름 칸: 14px · 500 · ⟦값:회색-9⟧.",
  "행 줄선 ⟦값:회색-2|글자⟧(표 양 끝까지 — 앞 체크박스 칸·끝 여백 칸 포함. 묶음 표에서는 묶은 칸 안에는 긋지 않는 규칙 유지), 머리 바탕 #F7F7F5, 선택 줄 바탕 ⟦값:강조-연한바탕|글자⟧, 바깥은 열린 사각형(머리 줄 위 선 #E3E1DC만, 옆 선·둥글기 없음 — 화면 본문을 차지하는 보기는 모두 같음, 카드·팝오버만 둥글기 8~12px)."
]) + stage(`<div style="display:flex;align-items:center;gap:10px;background:⟦값:회색-1⟧;border:⟦값:선-구분⟧;border-radius:10px;padding:10px 14px"><span style="padding:3px 8px;border-radius:6px;font-size:⟦값:글자-12⟧px;font-weight:⟦값:굵기-500⟧;background:⟦값:파랑-1⟧;color:⟦값:파랑-7.2⟧">중2</span><span style="display:inline-flex;align-items:center;gap:5px;font-size:⟦값:글자-13⟧px;font-weight:⟦값:굵기-500⟧;color:⟦값:초록-6⟧"><span style="width:8px;height:8px;border-radius:50%;background:⟦값:초록-6⟧"></span>등록</span><span style="display:inline-flex;align-items:center;gap:5px;font-size:⟦값:글자-13⟧px;font-weight:⟦값:굵기-500⟧;color:⟦값:주황-7⟧"><span style="width:8px;height:8px;border-radius:50%;background:⟦값:주황-7⟧"></span>등록보류</span><span style="font-size:⟦값:글자-13⟧px;color:⟦값:회색-6⟧">2012/03/14</span></div>`));

const gc=(w,t,o={})=>cell(w,t,Object.assign({c:"⟦값:회색-9|글자⟧"},o));
const grow=(a,b,c,d,bg,st,lc)=>{const bt=(i)=>'border-top:1px solid '+(i>=st?lc:'transparent')+';';return '<div style="display:flex;background:'+bg+'">'+gc(90,a,{fw:700,c:"⟦값:회색-8|글자⟧",extra:bt(0)})+gc(90,b,{fw:700,c:"⟦값:회색-8|글자⟧",extra:bt(1)})+gc(110,c,{extra:bt(2)})+gc(80,d,{extra:bt(3)})+'<div style="flex:1;'+bt(3)+'"></div></div>';};
const B1="none";
const s7 = sec("07", "묶음 — 여러 단계, 묶인 열은 맨 왼쪽", ul([
  "묶음 팝오버에서 열을 <b>고른 순서대로 1~3단계</b>로 묶습니다(이름·과목·반처럼). 다시 누르면 빠지고, 4단계는 생성하지 않습니다.",
  "<b>묶인 열은 열 순서와 상관없이 항상 맨 왼쪽</b>에 놓이고, 앞 단계일수록 더 왼쪽입니다. 눈동자에서 숨긴 열이어도 묶으면 보입니다.",
  "묶은 칸은 <b>병합하지 않지만 병합된 것처럼</b> 보입니다. 평소: 묶음의 첫 줄에만 값(글자는 굵고 진하게, 칩은 그대로)이 있고 아래 줄의 묶은 칸은 비어 있으며 그 칸 안에는 줄선이 없습니다. <b>마우스를 올리면</b> 줄은 호버 색(#F1F4FB, 체크 ⟦값:강조-연한바탕|글자⟧보다 연함)이 되고, 그 줄에 값이 나타나며(첫 줄 값은 사라짐) 묶음의 묶은 칸 전체가 흰 틈 없이 한 칸처럼 같은 색으로 칠해집니다. 가로줄은 그대로 둡니다. <b>줄을 선택(활성)하거나 체크하면</b> 병합이 풀린 것처럼 그 묶음의 모든 줄에 값이 나타나고 칸 안의 가로줄도 모두 나타납니다. 이때 <b>진하게 보이는 것은 체크·선택된 줄과 마우스를 올린 줄의 값뿐</b>이고 나머지 줄의 값은 연하게(투명도 .45) 남습니다. 체크와 선택은 같은 동작이며, 차이는 파란 바탕(체크)과 파란 테두리(선택)뿐입니다.",
  "세로선이나 줄 왼쪽 띠는 쓰지 않고 가로줄만으로 묶음을 나타냅니다. <b>묶음이 바뀌는 줄의 가로줄은 진하게</b>(위계에 따라 1단계 #9E9B92 · 2단계 #BDBAB2 · 3단계 #D3D1CA, 같은 묶음 안 줄은 ⟦값:회색-2|글자⟧) 변경된 단계의 칸부터 끝까지(1단계가 바뀌면 처음부터, 2단계가 바뀌면 2단계 칸부터) 그어 한 덩어리임을 나타냅니다. 묶음 전체는 같은 바탕색(묶음마다 흰색 / #F7F9FD 번갈아)을 쓰고, 묶음 안 줄 순서는 정렬 기준을 따릅니다.",
]) + stage('<div style="border:⟦값:선-구분⟧;border-radius:10px;overflow:hidden;background:⟦값:회색-1⟧"><div style="display:flex;background:#F7F7F5">'+gc(90,"이름",{c:"⟦값:회색-6|글자⟧"})+gc(90,"과목",{c:"⟦값:회색-6|글자⟧"})+gc(110,"반",{c:"⟦값:회색-6|글자⟧"})+gc(80,"학년",{c:"⟦값:회색-6|글자⟧"})+'</div>'+grow("한서윤","수학","개념원리","중2","#fff",0,"⟦값:회색-2|글자⟧")+grow("","","RPM","중2","#fff",2,"⟦값:회색-2|글자⟧")+grow("","영어","백발백중","중2","#fff",1,"#BDBAB2")+grow("","","천일문","중2","#fff",2,"⟦값:회색-2|글자⟧")+grow("김서연","수학","개념원리","중3","#F7F9FD",0,"#9E9B92")+'</div>'+cap("이름 > 과목 > 반 순서로 3단계 묶은 모습(예시 이름)")));
const s8 = sec("08", "열 머리 메뉴 — 열 머리를 누르면", ul([
  "열 머리를 <b>누르면</b>(끌지 않고) 그 열 아래에 메뉴가 열립니다: <b>필터 · 정렬 · 숨기기 · 그룹화</b>. 끌면 열 순서가 바뀝니다.",
  "<b>필터</b>: 그 열로 새 조건 한 줄을 생성하고 필터 팝오버를 엽니다. <b>정렬</b>: 누를 때마다 오름차순 → 내림차순 → 해제(지금 상태는 오른쪽 글자로 표시).",
  "<b>숨기기</b>: 그 열을 끕니다(눈동자에서 다시 켬). 이름 열은 항상 표시라 숨기기가 회색. <b>그룹화</b>: 묶음 단계에 추가·제거(최대 3단계, 오른쪽에 단계 표시).",
  "항목을 눌러도 메뉴는 닫히지 않고(정렬을 돌려 보거나 필터·그룹화를 켜고 끄기 쉽게), 바깥을 누르거나 다른 열 머리를 누르면 닫힙니다. 필터는 다시 누르면 그 열의 조건이 지워집니다. 이름 열 메뉴에는 정렬·숨기기(회색)만 보입니다. 메뉴 폭 200px, 줄 높이 34px."
]) + stage('<div style="width:200px;background:⟦값:회색-1⟧;border-radius:10px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px #E3E1DC;padding:6px;font-size:⟦값:글자-14⟧px">' + ["필터|", "정렬|오름차순", "숨기기|", "그룹화|1단계"].map((x) => { const p = x.split("|"); return '<div style="height:34px;display:flex;align-items:center;gap:10px;padding:0 10px;color:' + (p[1] ? "⟦값:강조⟧" : "⟦값:회색-9|글자⟧") + '"><span style="width:16px;height:16px;border:1.5px solid currentColor;border-radius:⟦값:모서리-작은⟧px;box-sizing:border-box"></span><span style="flex:1">' + p[0] + '</span><span style="font-size:⟦값:글자-12⟧px;color:⟦값:회색-6⟧">' + p[1] + '</span></div>'; }).join("") + '</div>' + cap("열 머리 메뉴(아이콘은 필터·정렬·눈 꺼짐·층 모양)")));
const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>공용 표 부품</title>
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
*:hover{scrollbar-color:⟦값:회색-3⟧ transparent}
</style>
</helmet>
<div style="width:1920px;box-sizing:border-box;padding:48px 60px 64px;background:#F7F7F5;color:⟦값:회색-9⟧;font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:⟦값:굵기-700⟧">공용 표 부품 — 열 · 체크박스 · 너비 · 순서</span><span style="font-size:⟦값:글자-14⟧px;color:⟦값:회색-6⟧">표 화면(C-S04)에서 직접 눌러 볼 수 있습니다. 모든 공용 표가 같은 규칙을 씁니다. 도구 줄 팝오버와 저장·초기화 규칙은 C-P04b, 입력·표 기본 모양은 C-P04a.</span></div>
<div style="display:grid;grid-template-columns:repeat(3,580px);gap:30px;align-items:stretch">${s1}${s2}${s3}${s4}${s5}${s6}${s7}${s8}</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"⟦값:강조|글자⟧","options":["⟦값:강조|글자⟧"]},"$preview":{"width":1920,"height":${H}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(P + "TableParts.dc.html", html); console.log("ok", html.length);
