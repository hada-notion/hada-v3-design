// node gen-p42.cjs <out> — C-P42 값 목록 줄(ValueList): 손잡이 · 색 칩 · 이름 · ✓ · × · 아래 추가 줄 (대표 261212 · 옵션 값 보조창에서 시작, 루틴 체크 등에서 다시 씀)
// 코드 = 공용 반복행(em.edit)의 옵션 플래그 `pill` — 틀 JS `tools/menus/parts/card-lib.js`(em.edit 구역) · 마크업 `tools/parts/tpl/aside-embed.html`(table-sync로 모든 화면에 복사). 줄 끌어 옮기기 = 차트 `chRanks`(chartfeed-lib.js) 재사용.
// 설계·규칙 = 과제 261208-v3공통틀표\결과\기획\옵션-표보조창-설계-261212.md 7-1 · 영역-부품정리-261211.md 2-3장. 이 시트의 모양 값은 템플릿(aside-embed.html)과 같음.
const L = require("./parts-lib2.cjs");
const { INK, G, BD, LBD, LN, BG, PH, A, card, ul, st, note, well, tbl, page } = L;
const PAL = { 파랑: ["⟦값:파랑-1|글자⟧", "⟦값:파랑-7.2|글자⟧"], 주황: ["⟦값:주황-2|글자⟧", "#9A5A12"], 초록: ["⟦값:초록-2|글자⟧", "⟦값:초록-6|글자⟧"], 회색: ["⟦값:회색-2|글자⟧", "⟦값:회색-7|글자⟧"], 기본: ["⟦값:회색-2|글자⟧", "⟦값:회색-7|글자⟧"] };
const mono = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px;color:${G}">${t}</span>`;
const grip = `<span style="width:20px;height:36px;display:inline-flex;align-items:center;justify-content:center;color:⟦값:회색-5⟧"><svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg></span>`;
const chip = (c, t, dim) => `<span style="display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:6px;background:${PAL[c][0]};color:${PAL[c][1]};⟦값:글자꼴-세부설명-강조⟧;white-space:nowrap;${dim ? "opacity:.55;" : ""}">${t || c}</span>`;
const dots = `<span style="width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;color:⟦값:회색-6⟧"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></span>`;
const check = (on) => `<span style="width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;color:${on ? "#2E7D4F" : "⟦값:아이콘-흐림|글자⟧"}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`;
const xb = (hot) => `<span style="width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;${hot ? "background:⟦값:빨강-2⟧;color:⟦값:빨강-7⟧" : "color:⟦값:회색-6⟧"}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></span>`;
const lock = `<span style="width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;color:⟦값:아이콘-흐림⟧"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>`;
let ordN = 0;
const row = (color, name, right, o = {}) => `<div style="display:flex;align-items:center;gap:6px;min-height:44px;width:360px;box-sizing:border-box;padding:0 12px;border-radius:6px;cursor:grab;${o.lift ? "box-shadow:0 6px 16px rgba(31,30,27,.14);background:⟦값:강조-연한바탕⟧;" : ""}${o.hov ? "background:#F4F3F0;" : ""}"><span style="width:92px;flex:none;color:⟦값:회색-6⟧;font-size:13px">순서${++ordN}</span>${chip(color, name, o.dim)}<span style="flex:1"></span>${o.hot ? "" : dots}${right}</div>`;
const lab = (t) => `<div style="font-size:11px;color:${G};margin:10px 0 2px 2px">${t}</div>`;

const c01 = card("01", "값 줄 — 평소 모양과 상태", "옵션 값 보조창(설정›옵션) · 앞으로 루틴 체크 · 선택지 목록처럼 '이름 + 색 + 쓰는지 여부'를 줄로 고치는 곳.",
  "줄 전체가 손잡이: 줄 어디를 잡아도 4px 넘게 움직이면 끌려 옮겨지고(순번 자동 · 저장), 움직임 없이 놓으면 클릭. 값 칩 · … · ✓ · × 단추 위에서 시작한 동작은 그 단추 기능(드래그 아님). ⋮⋮ 손잡이는 없음(261212 대표). 한 줄 = `순서N(왼쪽 회색 라벨 칸 — 실제 보조창 칸 줄과 같은 폭 · 높이 44, 자동 순번) · 값 칩(이름이 칩 안, 둥근 모서리 사각형 · ▾ 화살표 없음 · 입력칸 테두리 없음) · … · ✓ · ×`. 칩이나 이름을 직접 눌러 고치지 않고, `…`(마우스를 올릴 때)을 누르면 공용 색 편집창(이름 입력 + 색 팔레트 — 상담 방식 · 시작하기 값 목록과 같은 창)이 열림. 이름은 Enter/벗어남 저장, 색은 누르면 바로 저장. ✓ = 사용(사용 중이면 늘 보임 · 누르면 사용 안 함), 사용 안 함 줄은 칩이 흐려지고 올릴 때만 회색 ✓. × = 삭제(올릴 때, 쓰이는 곳이 있으면 확인 창). 기본값은 × 대신 잠금 표시 · 고정 값(연차 기준)은 줄 모양 없이 예전 표.",
  well(`<div style="display:flex;flex-direction:column;gap:0">
${lab("사용 중 — ✓ 늘 보임 · …·× 는 마우스 올릴 때")}${row("주황", "높음", check(true) + xb(false))}
${lab("마우스를 올림 — 줄 배경 = 실제 보조창 줄 hover #F4F3F0(`.ier`), 커서 grab · 구분선 없음 · 구역 제목은 파란 13/700(`g.tc` = accent)")}${row("초록", "초등학교", check(true) + lock, { hov: true })}
${lab("기본값 — 잠금 표시(삭제 불가)")}${row("파랑", "보통", check(true) + lock)}
${lab("사용 안 함 — 칩이 흐림 · 올릴 때만 회색 ✓")}${row("회색", "낮음", check(false) + xb(false), { dim: true })}
${lab("추가한 값 — 마우스를 올리면 × 강조")}${row("초록", "임시 긴급", check(true) + xb(true), { hot: false })}
${lab("끌어 옮기는 중 — 줄 아무 데나 잡고 위아래(선택 줄 색 ⟦값:강조-연한바탕|글자⟧ + 살짝 뜸, 나머지 줄이 비켜 자리가 생김 · 차트 `chRanks` 그대로)")}${row("주황", "높음", check(true) + lock, { lift: true })}
</div>`)
  + `<div style="height:10px"></div>` + well(`<div style="width:200px;box-sizing:border-box;padding:6px;background:⟦값:회색-1⟧;border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px #E3E1DC"><div style="padding:2px 4px 4px;⟦값:글자꼴-세부설명-강조⟧;color:#8F8C85">이름</div><div style="margin:0 2px 6px;height:32px;box-sizing:border-box;border:⟦값:선-테두리⟧;border-radius:6px;padding:0 8px;display:flex;align-items:center;font-size:14px;color:${INK}">임시 긴급</div><div style="padding:2px 4px 4px;⟦값:글자꼴-세부설명-강조⟧;color:#8F8C85">색</div>${["기본","회색","초록","파랑"].map((c,i)=>`<div style="height:30px;display:flex;align-items:center;gap:10px;padding:0 8px;font-size:14px"><span style="width:18px;height:18px;border-radius:⟦값:모서리-작은⟧px;background:${PAL[c][0]};box-shadow:inset 0 0 0 1px rgba(31,30,27,.08)"></span><span style="flex:1">${c}색</span><span style="color:⟦값:파랑-7⟧;font-size:13px">${c==="초록"?"✓":""}</span></div>`).join("")}<div style="padding:4px 8px;font-size:12px;color:${G}">… 색 편집창(공용, 다른 선택 칸의 … 과 같음)</div></div>`));

const c02 = card("02", "아래 추가 줄 — 평소 `＋ 추가`, 마우스를 올리면 입력칸", "값 목록 맨 아래. 보조창의 다른 `＋ 추가` 줄(＋ 가져오기 · ＋ 내용 작성)과 같은 모양 — 추가 단추 없음.",
  "평소: 라벨 칸에 연한 `＋`, 값 칸에 옅은 글 `추가`. 마우스를 올리거나 포커스가 있으면 그 자리에 보통 입력칸(힌트 `이름을 쓰고 Enter`)이 나타남. 이름을 쓰고 Enter → 맨 끝 순번으로 한 줄(기본 색 칩) 생기고 입력칸은 비워진 채 포커스 유지(연달아 추가). 이름이 비면 아무 일 없음, 최대 줄 수를 넘으면 알림. 색은 새 줄의 `…`에서.",
  well(`${lab("평소")}<div style="display:flex;align-items:center;gap:6px;min-height:44px;width:360px;box-sizing:border-box;padding:0 12px"><span style="width:92px;flex:none;color:⟦값:아이콘-흐림⟧;font-size:15px">＋</span><span style="flex:1;color:⟦값:아이콘-흐림⟧;font-size:13px">추가</span></div>${lab("마우스를 올림 — 보통 입력칸")}<div style="display:flex;align-items:center;gap:6px;min-height:44px;width:360px;box-sizing:border-box;padding:0 12px"><span style="width:92px;flex:none;color:⟦값:아이콘-흐림⟧;font-size:15px">＋</span><span style="flex:1;height:32px;box-sizing:border-box;border:⟦값:선-테두리⟧;border-radius:6px;padding:0 8px;display:flex;align-items:center;font-size:14px;color:${PH}">이름을 쓰고 Enter</span></div>`));

const c03 = card("03", "규칙 · 명세 칸 · 쓰는 곳", "코드는 공용 반복행(em.edit) 한 곳 — 화면은 명세 한 줄(옵션 플래그)로 받아 씀.",
  "새로 만들지 않고 옵션 플래그로 켠다. 다른 줄 편집(클래스 시간표 · 상담 반복행)은 플래그가 없으면 기본 동작 그대로.",
  tbl(["명세 칸(edit)", "뜻"], [
    ["pill: { on, clr, clrName, delAsk, lock, label, cfix }", "값 줄 평소 모양을 켬. on(줄)=사용 중, clr(줄)=[배경, 글자] 칩 색, clrName(줄)=색 창에 체크할 색 이름, delAsk(줄, 번호)=× (확인 창), lock(줄)=기본값이면 true(× 대신 잠금), label=색 창 위 글, cfix(줄)=글자면 색을 다른 곳이 정함(색 창이 팔레트 대신 '이 색은 …이 정합니다'). 맨 아래 추가 줄은 pill이면 자동"],
    ["drag: true", "줄 끌어 옮기기(pill이면 줄 전체, 아니면 왼쪽 ⋮⋮ 손잡이)(고정 값은 자동으로 꺼짐). 놓는 자리에서 순번을 1..n으로 다시 매김"],
    ["reorder(줄 목록)", "끌어 옮긴 뒤 저장(없으면 set). 이름 변경 감지 같은 부작용을 피할 때 씀"],
    ["pill.noAdd / pill.noName", "noAdd = 맨 아래 ＋ 값 추가 줄을 숨김, noName = … 창에 이름 칸 없음(색만) — 값이 서버 고정인 옵션(성별) · lock과 함께 씀"],
    ["blank(줄들)", "새 줄 기본값. 추가 줄이 이름 · 색 · 사용을 덮어씀"],
  ], [300, 420]) + `<div style="height:10px"></div>` + tbl(["쓰는 곳", "상태"], [
    ["설정 › 옵션 값 보조창(옵션 30줄 중 고정 값 제외)", "있음(261212)"],
    ["루틴 체크 · 선택지 목록 — 같은 줄 모양으로", "후보(대표 261212 \"루틴 체크에서도 활용\") — 쓸 때 명세에 pill 한 줄"],
  ], [420, 300]));

// ---------- 04 · 05 쓰는 곳 · 입력 값 규격 (sheet-tail.cjs) ----------
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P42", no: ["04", "05"], title: "값 목록 줄 — 공용 반복행 edit 명세의 pill 옵션",
  sources: ["tools/menus/parts/card-lib.js — 공용 반복행 em.edit 구역(pill · drag · reorder · blank)", "tools/parts/tpl/aside-embed.html — 줄 마크업({{r.pillOn}} · {{r.lockOn}} · {{r.plDg}} …, table-sync로 모든 화면에 복사)", "tools/menus/parts/chartfeed-lib.js — 줄 끌어 옮기기 chRanks 재사용"],
  check: ["menus/parts/card-lib.js", "menus/parts/chartfeed-lib.js", "parts/tpl/aside-embed.html"].map((f) => ({ file: "tools/" + f })),
  note: "화면은 명세 edit 한 줄(옵션 플래그 pill)로 값 목록 줄을 켬 — 새 부품이 아니라 공용 반복행의 한 모드. pill이 없는 다른 줄 편집(클래스 시간표 · 상담 반복행)은 기존 동작 그대로.",
  vals: [
    ["pill.on", "함수", "(줄) => true", "사용 중 여부 — 거짓이면 칩이 흐리고 ✓가 회색(올릴 때만 보임)"],
    ["pill.clr", "함수", "(줄) => [바탕, 글자]", "칩 색 [바탕, 글자]. 없으면 기본 회색 칩"],
    ["pill.clrName", "함수", "(줄) => \"주황\"", "색 창에서 체크할 색 이름"],
    ["pill.delAsk", "함수", "(줄, 번호) => …", "× 누름 — 삭제 확인 창을 띄움"],
    ["pill.lock", "함수", "(줄) => true", "기본값 줄이면 true — × 대신 잠금 표시(삭제 불가)"],
    ["pill.label", "글", "\"색\"", "색 창 위에 보일 글"],
    ["pill.cfix", "함수", "(줄) => \"…\"", "글자를 돌려주면 색을 다른 곳이 정함 — 색 창이 팔레트 대신 '이 색은 …이 정합니다'를 보임"],
    ["pill.noAdd · pill.noName", "참 · 거짓", "true", "noAdd = 맨 아래 ＋ 값 추가 줄 숨김, noName = … 창에 이름 칸 없음(색만) — 값이 서버 고정인 옵션(성별)에 lock과 함께"],
    ["drag", "참 · 거짓", "true", "줄 끌어 옮기기 — pill이면 줄 전체가 손잡이(4px 넘게 움직이면 끌림), 아니면 왼쪽 ⋮⋮. 고정 값은 자동으로 꺼짐"],
    ["reorder", "함수", "(줄 목록) => …", "끌어 옮긴 뒤 저장(없으면 set) — 놓는 자리에서 순번을 1..n으로 다시 매김. 이름 변경 감지 같은 부작용을 피할 때 씀"],
    ["blank", "함수", "(줄들) => ({ … })", "새 줄 기본값. 추가 줄에서 쓴 이름 · 색 · 사용이 덮어씀"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P42 · 값 목록 줄", "C-P42 · 값 목록 줄", "손잡이 · 색 칩 · 이름 · 체크(사용) · ×(삭제) · 기본값 잠금 · 아래 추가 줄. 옵션 값 보조창에서 시작해 루틴 체크 등에서 다시 씀.", [c01, c02, c03, tl].join("\n")));
console.log("ok");
