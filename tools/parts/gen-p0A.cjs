// node gen-p0A.cjs <out> [높이] — C-P0A 공통 부품 · 단추 · 입력 · 칩 · 배지 · 아이콘
// 그림 = 앱이 실제 쓰는 원본을 복사 없이 읽음: 단추 줄 tools/parts/tpl/aside-props.html(btns) · 보조창 아래 줄 tpl/aside-foot.html · 머리 단추 tools/parts/lk-btns.html · 입력 칸 tpl/confirm-box.html(fieldMake 칸) + field-lib.js · 칩 · 상태 점 · 꼬리표 tools/parts/tpl/val-badges.html(새 — 표 칸 마크업 + val-lib valMake 값, tpl-sync PENDING) · 아이콘 tools/icons-feather.js(Feather).
// 그리는 법 = gen-p07 · gen-p10과 같음. 앱에 없는 것(꼬리표 마크업 · 알림 배너 · 연락처 목록)은 '앱에 아직 없음' 표시 — 옛 그림은 옛 시트(project/Components.dc.html, 이전 탭 '12-13 실제 부품 전')에 그대로.
const L = require("./gen-a-lib.cjs"), { C, esc, INK, SUB, LINE, WELL, tpl, engine, section, specCard, page, tbl } = L;
const E = engine(["opt-lib", "val-lib", "field-lib", "confirm-lib"]), P = E.OPTPAL0();
const PROPS = tpl("aside-props"), FOOT = tpl("aside-foot"), LK = require("fs").readFileSync(require("path").join(__dirname, "lk-btns.html"), "utf8").replace(/⟦값:([^⟧]+)⟧/g, (m, n) => C(n)), BOX = tpl("confirm-box"), BAD = tpl("val-badges");
const vals = {};
// 단추 줄(asBtns가 만드는 btns 그대로)
E.state.cf = null;
vals.ab = E.asBtns({ btns: [{ id: "a", t: "저장" }, { id: "b", t: "취소", tone: "plain" }, { id: "c", t: "삭제", tone: "danger" }, { id: "d", t: "발송", off: "받을 사람이 없습니다" }] }, {}, "k");
vals.ab.btnsOn = true; vals.ab.pvOn = false;
const btnPart = PROPS.slice(PROPS.indexOf('<sc-if value="{{ah.btnsOn}}"')).replace(/\bah\./g, "ab.");
vals.ft = { ftOn: true, ftMsg: "저장하지 않은 변경이 있습니다", ftInk: C("주황-7"), ftErr: "0", ftTempOn: true, mtOn: true, mt1: "만든이 예시 선생 · 12.12 16:30", mt2: "고친이 예시 실장 · 12.13 09:10" };
const footPart = FOOT.replace(/\bah\./g, "ft.");
vals.lkBtns = [{ label: "원본 파일", tip: "원본 파일 열기" }, { label: "매뉴얼", tip: "매뉴얼로 가기" }];
// 입력 칸: 확인 창 속 칸 마크업(fieldMake 값)
const fa = BOX.indexOf('<sc-for list="{{ah.cfFd}}"'), fb = BOX.indexOf("</label></sc-for>", fa) + "</label></sc-for>".length;
const fieldPart = BOX.slice(fa, fb).replace(/\bah\./g, "fd.");
const FM = (q, v) => E.fieldMake(q, { vals: { [q.id]: v || "" }, set: () => {} });
vals.fd = { cfFd: [FM({ id: "a", label: "학생 이름", kind: "text" }, "예시 학생 A"), FM({ id: "b", label: "연락처", kind: "text", err: "이미 등록된 번호입니다" }, "010-0000-0001"), FM({ id: "c", label: "학년 (선택)", kind: "sel", opts: ["중2", "중3", "고1"] }, "중3"), FM({ id: "d", label: "과목", kind: "chip", opts: ["수학", "영어", "국어"] }, "수학")] };
// 칩 · 상태 점 · 꼬리표 (val-lib valMake)
const optChips = P.map((p) => E.valMake("chip", p[4], [p[2], p[3]]));
vals.l_opt = optChips;
vals.l_st = [["진행", "진행 · 재원"], ["대기", "대기 · 입회 예정"], ["문제", "문제 · 미납"], ["끝", "끝 · 퇴원"]].map(([k, t]) => E.valMake("dot", t, k));
vals.l_tag = [["3", "보통"], ["D-2", "강조"], ["2", "주의"], ["12", "문제"]].map(([t, tn]) => E.valMake("tag", t, tn));
const badge = (n) => BAD.replace("{{L}}", "{{" + n + "}}");
const F = require("./gen-a-lib.cjs").VAL, FE = eval("(" + require("fs").readFileSync(require("path").join(__dirname, "../icons-feather.js"), "utf8").replace(/^[\s\S]*?window\.HADA_FEATHER = /, "").replace(/;\s*$/, "") + ")");
const ICONS = ["check", "alert-triangle", "x", "info", "user", "users", "trash-2", "bell", "link", "plus", "search", "calendar"];
const ico = (n) => `<div style="width:76px;display:flex;flex-direction:column;align-items:center;gap:6px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FE[n][0]}"></path></svg><span style="font-size:11px;color:${SUB}">${n}</span></div>`;
const sz = (n, px) => `<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:${INK}"><svg width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${px < 18 ? 2 : 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FE[n][0]}"></path></svg>${px}px</span>`;
// 새 공용 부품 4(261214, 가지 new-parts-4) — 부품 파일을 그대로 읽어 그림(값 이름표는 rebuild가 거는 inject-hook이 읽을 때 값으로 바꿈). 아직 엔진에 안 끼움 → '앱에 아직 없음'
const lib = (n) => { const m = { exports: {} }; new Function("module", "exports", require("fs").readFileSync(require("path").join(__dirname, n + "-lib.js"), "utf8"))(m, m.exports); return m.exports; };
const CLIP = lib("clip"), MORE = lib("more-chip"), WINR = lib("win-rows"), POPS = lib("pop-shell");
const LONG = "수요일 오후 4시 중등 수학 심화반 — 보강 일정과 교재 안내를 함께 적은 긴 메모";
const cell = (cap, body, w = 240) => `<div style="width:${w}px;display:flex;flex-direction:column;gap:6px"><div style="box-sizing:border-box;padding:10px 12px;border:1px dashed ${C("회색-4")};border-radius:6px;background:⟦값:회색-1⟧;font-size:14px;color:${INK}">${body}</div><div style="font-size:11px;color:${SUB}">${cap}</div></div>`;
const chipS = (t, i) => `<span data-chip="1"${i >= 3 ? " hidden" : ""} style="flex:none;display:${i >= 3 ? "none" : "inline-flex"};align-items:center;height:20px;padding:0 8px;border-radius:⟦값:모서리-작은⟧px;background:${P[i % P.length][2]};color:${P[i % P.length][3]};font-size:12px">${esc(t)}</span>`;
const chipRow = (exp) => `<span data-clip="chips" style="${CLIP.style("chips", 3)}${exp ? ";flex-wrap:wrap" : ""}">${["수학", "영어", "국어", "과학", "사회"].map((t, i) => exp ? chipS(t, 0).replace(/background:[^;]+;color:[^;]+/, `background:${P[i % P.length][2]};color:${P[i % P.length][3]}`) : chipS(t, i)).join("")}${MORE.html(exp ? 2 : 2, { expanded: exp })}</span>`;
const WR = WINR.range(1800, 360, 36, 2000, 6);
const winPic = `<div style="width:260px;display:flex;flex-direction:column;gap:2px;font-size:11px;color:${SUB}"><div style="height:34px;border-radius:⟦값:모서리-작은⟧px;background:${C("회색-2")};display:flex;align-items:center;justify-content:center">앞 빈 칸 ${WR.top}px (0 ~ ${WR.from - 1}줄)</div>${Array.from({ length: 5 }, (_, k) => `<div style="height:20px;border-radius:3px;background:${C("파랑-1")};color:${INK};display:flex;align-items:center;padding:0 8px">${WR.from + k}번 줄</div>`).join("")}<div style="text-align:center">… ${WR.to - 1}번 줄까지 그림</div><div style="height:34px;border-radius:⟦값:모서리-작은⟧px;background:${C("회색-2")};display:flex;align-items:center;justify-content:center">뒤 빈 칸 ${WR.bottom}px</div></div>`;
const popPic = `<div style="position:relative;width:260px;height:190px"><span style="position:absolute;left:0;top:0;display:inline-flex;align-items:center;height:32px;padding:0 12px;border:1px solid ${C("회색-3")};border-radius:6px;background:⟦값:회색-1⟧;font-size:13px;color:${INK}">정렬 ▾</span><div data-pop-shell="1" role="menu" style="${POPS.vals({ left: 0, top: 40, label: "정렬" }).pop.st};position:absolute;left:0;top:40px;width:200px;padding:6px 0">${["이름 순", "최근 등록 순", "출석률 순"].map((t, i) => `<div style="height:34px;display:flex;align-items:center;padding:0 12px;${i === 0 ? "background:" + C("회색-2") + ";" : ""}">${t}</div>`).join("")}</div></div>`;
const newParts = `<div style="display:flex;flex-wrap:wrap;gap:20px;width:100%">${cell("clip · 한 줄 끝 말줄임 (kind line)", CLIP.html(LONG, { kind: "line" }))}${cell("clip · 2줄 뒤 말줄임 (kind lines, n 2)", CLIP.html(LONG + " · 숙제 범위", { kind: "lines", n: 2 }))}${cell("clip 칩 줄 3개 + more-chip '+2'", chipRow(false), 280)}${cell("more-chip 누른 뒤 — 전부 보임 · '접기'", chipRow(true), 280)}</div>
<div style="display:flex;flex-wrap:wrap;gap:20px;width:100%;margin-top:8px">${cell(`win-rows · 2000줄(문턱 500 이상) — 보이는 ${WR.from}~${WR.to - 1}줄만 그림`, winPic, 284)}${cell("pop-shell · 껍데기(자리 · 층 · 그림자 · 닫기) — 안쪽 메뉴는 쓰는 쪽", popPic, 284)}</div>
<div style="font-size:12px;color:${SUB};line-height:1.7;width:100%">층 순서(POPSHELL.LAYER, 쓰는 쪽은 이름만): ${Object.keys(POPS.LAYER).join(" < ")}. 부품 파일(tools/parts 아래 -lib.js): clip · more-chip · win-rows · pop-shell, 템플릿(tpl 아래): clip · more-chip · pop-shell.</div>`;
const t2 = (rows) => tbl(["이름", "뜻"], rows, 150);
const secs = [
  section("01", "단추 줄 — 기본 · 취소 · 위험 · 막힘 (asBtns btns)", `<div style="width:520px">${btnPart}</div>`, "보조창 · 표 머리의 단추 줄(선언 btns). 높이 36 · 모서리 8 · 14px/600. 기본 = 학원 강조색, 위험 = 빨강(toneDanger), 막힘은 누르면 까닭(off)이 아래에 보임.", t2([["t", "단추 글"], ["tone", "생략 = 기본(강조) · 'plain' = 테두리 · 'danger' = 빨강"], ["off", "글을 주면 꺼짐 + 누르면 그 까닭을 보임"], ["confirm", "있으면 누를 때 확인 창(C-P0B)을 먼저 엶"]])),
  section("02", "보조창 아래 줄 — 취소 · 임시 저장 · 저장 · 기록 정보", `<div style="width:520px;border:1px solid ${LINE}">${footPart}</div>`, "새 줄 폼 · 문서 편집 같은 보조창 맨 아래. 왼쪽 안내 글(오류면 빨강) · 단추 36px. 그 아래 만든이 · 고친이 줄.", t2([["ftMsg · ftErr", "안내 글 · '1'이면 오류 색"], ["ftTempOn", "임시 저장 단추 켬"], ["mtOn · mt1 · mt2", "기록 정보 두 줄"]])),
  section("03", "머리 단추 — 글자 + →", `<div style="display:flex;align-items:center">${LK.replace("{{lkBtns}}", "{{lkBtns}}")}</div>`, "화면 제목 줄 오른쪽(menuLinks → lkBtns). 높이 32 · 글자 13/500 · 누르면 연한 파랑.", t2([["label", "단추 글"], ["tip", "마우스를 올리면 뜨는 설명"], ["pick", "누름 동작"]])),
  section("04", "입력 칸 — 글 · 오류 · 고르기 · 칩 (fieldMake)", `<div style="width:420px;display:flex;flex-direction:column;gap:12px">${fieldPart}</div>`, "확인 창 · 새 줄 폼 · 보조창이 같이 쓰는 입력 칸 한 벌(field-lib fieldMake). 높이 36(새 줄 폼 44) · 모서리 8 · 14px · 파란 포커스 선 · 오류 칸 테두리 빨강 + 아래 글.", t2([["kind", "text · long · num · date · time · datetime · sel · check · money · multi · secret · chip"], ["label · req", "이름 · 필수 표시"], ["err", "오류 글 — 있으면 테두리 빨강"], ["opts · suggest", "고를 값 · 누르면 채우는 후보"]])),
  section("05", "① 옵션 칩 — 사용자가 고른 분류 값", `<div style="width:640px;display:flex;flex-wrap:wrap;gap:8px">${badge("l_opt")}</div>`, "표 칸 · 보조창 값 줄 · 카드 · 피드. 높이 24 · 모서리 4 · 12/500 · 좌우 8. 색 = 옵션 바탕 + 글자(엔진 OPTPAL0 10색) · 값 만들기 valMake('chip' | 'opt').", t2([["isG", "칩이면 참"], ["text · gbg · gink", "글 · 바탕 · 글자 색"]])),
  section("06", "② 상태 표시 — 점 + 글", `<div style="width:640px;display:flex;flex-wrap:wrap;gap:20px">${badge("l_st")}</div>`, "시스템이 정한 진행 상태(수강 · 납부 …). 점 8 · 모서리 2(사각) · 글 14. 뜻 4개(진행 · 대기 · 문제 · 끝)의 점 색은 서버 고정 OPTPAL0 — valMake('dot', 글, 뜻). (값에 글자색 cink도 있으나 표 칸 마크업은 점만 색을 씀.)", t2([["isC · isSt", "상태 점이면 참"], ["text · cdot · cink", "글 · 점 색 · 글자 색"]])),
  section("07", "③ 꼬리표 — 개수 · 짧은 알림", `<div style="width:640px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">${badge("l_tag")}</div>`, "값 valMake('tag', 글, 톤)은 엔진에 있으나 이 모양을 그리는 마크업은 앱에 아직 없음 — val-badges.html 의 꼬리표 줄은 값 규격(높이 18 · 모서리 4 · 11/700 · 최소 폭 18 · 톤 보통 · 강조 · 주의 · 문제)대로 새로 만든 것.", t2([["isT", "꼬리표면 참"], ["text · tbg · tink · tbd", "글 · 바탕 · 글자 · 테두리 색"]]), true),
  section("08", "아이콘 — Feather 24칸 선 아이콘", `<div style="width:640px;display:flex;flex-wrap:wrap;gap:12px 8px">${ICONS.map(ico).join("")}</div><div style="width:640px;display:flex;gap:24px;align-items:center">${sz("user", 13)}${sz("search", 16)}${sz("x", 18)}${sz("check", 20)}</div>`, "원본 tools/icons-feather.js(Feather 4.29.2 · MIT 전체). 24칸 · 선 1.8px(작은 곳 2px) · 둥근 끝 · 색은 곁 글자색 · 크기 글 줄 13 · 버튼 안 16 · 아이콘 단독 18(누르는 칸 36 이상). 아이콘만 있는 단추는 aria-label.", t2([["이름", "feather 이름(예 'check') → [path d, 찾기 낱말]"], ["크기 · 선", "13/16/18px · 1.8px(작은 곳 2px)"]])),
  section("09", "알림 배너 — 안내 · 완료 · 주의 · 오류", `<div style="width:640px;font-size:13px;color:${SUB};line-height:1.7">한 줄 배너(바탕 + 아이콘 + 한 문장, 오른쪽 ✕)는 앱 화면에 없음. 옛 그림은 부품 보기 '이전' 탭.</div>`, "옛 시트 규칙만 있음 — 앱 연결 전", "", true),
  section("10", "연락처 목록 — 역할별 한 줄", `<div style="width:640px;font-size:13px;color:${SUB};line-height:1.7">이름 · 출처 · 역할 · 전화 한 줄 목록은 앱 화면에 없음. 옛 그림은 부품 보기 '이전' 탭.</div>`, "옛 시트 그림만 있음 — 앱 연결 전", "", true),
  section("11", "탭 · 보기 전환 · 표 · 모달 · 작은 단추", `<div style="width:640px;font-size:13px;color:${SUB};line-height:1.7">탭 · 보기 전환 · 표는 공용 표 장(C-P04a · C-P04c · C-P37), 모달 · 알림은 C-P0B, 작은 단추 · 닫기 단추는 위 01~03이 실제 부품으로 그림 — 이 장의 옛 그림은 이전 탭.</div>`, "다른 장으로 옮김 — 이 장에서는 그리지 않음", ""),
  section("12", "넘침 · 많음 · 팝오버 — 말줄임 · +n 접기 · 나눠 그리기 · 팝오버 껍데기 (새 공용 부품)", newParts, "모듈 2-04 넘침 · 2-05 많음 · 5-04 · 4-01 팝오버가 끼울 부품. 모양 + 신호만, 규칙은 쓰는 쪽.", "", true),
];
const spec = specCard("C-P0A", "12", "13", "단추 · 입력 칸 · 칩 · 꼬리표 · 아이콘", [
  ["btns[].t · tone · off · confirm", "글 · 글 · 글 · 객체", "{ t: '삭제', tone: 'danger' }", "단추 줄(asBtns) — 글 · 톤(생략 기본 · plain · danger) · 꺼짐 까닭 · 확인 창 선언"],
  ["ftMsg · ftErr · ftTempOn · mt1 · mt2", "글 · 글 · 참/거짓 · 글", "'저장하지 않은 변경이 있습니다' · '0'", "보조창 아래 줄 — 안내 · 오류 여부 · 임시 저장 · 기록 정보"],
  ["lkBtns[].label · tip · pick", "글 · 글 · 함수", "{ label: '원본 파일' }", "머리 단추 줄"],
  ["fieldMake(q, o).q", "객체", "{ id, label, kind, v, ph, opts, suggest, req, unit, err }", "입력 칸 한 칸 — kind 열두 가지(text · long · num · date · time · datetime · sel · check · money · multi · secret · chip)"],
  ["fieldMake(q, o).o", "객체", "{ vals: { id: 값 }, set(id, 값) }", "현재 입력 값 · 값 바꿀 때 부를 함수"],
  ["valMake('chip', 글, [바탕, 글자])", "글 · 목록", "'수학', [바탕, 글자]", "옵션 칩 값 { isG, text, gbg, gink }"],
  ["valMake('dot', 글, 뜻)", "글 · 글", "'진행 · 재원', '진행'", "상태 점 값 { isC, isSt, text, cdot, cink } — 뜻 = 진행 · 대기 · 문제 · 끝(아니면 그 색 점)"],
  ["valMake('tag', 글, 톤)", "글 · 글", "'D-2', '강조'", "꼬리표 값 { isT, text, tbg, tink, tbd } — 톤 = 보통 · 강조 · 주의 · 문제"],
  ["feather[이름]", "목록", "['M20 6L9 17l-5-5', '확인 체크 …']", "아이콘 path d 하나 + 찾기 낱말(window.HADA_FEATHER)"],
]);
const H = parseInt(process.argv[3]) || 4700;
require("fs").writeFileSync(process.argv[2], page({ title: "공통 부품 (실제 부품)", head: "C-P0A · 공통 부품 — 단추 · 입력 · 칩 · 배지 · 아이콘 (실제 부품 템플릿)", sub: "단추 줄(aside-props) · 보조창 아래 줄(aside-foot) · 머리 단추(lk-btns) · 입력 칸(confirm-box 칸) · 칩 · 상태 점 · 꼬리표(val-badges) 템플릿과 엔진 부품 함수(asBtns · fieldMake · valMake)를 생성기(gen-p0A.cjs)가 읽어 그린 장입니다. 손으로 그린 옛 판은 부품 보기 '이전' 탭.", body: secs.join("\n") + "\n" + spec, vals, h: H }));
console.log("ok");
