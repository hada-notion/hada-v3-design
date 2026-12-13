// node gen-p0B.cjs <out> [높이] — C-P0B 모달 · 팝오버 · 토스트 (대표 261213 '부품 집중' 묶음 A — 손그림이 아니라 실제 부품으로)
// 그림 = 앱이 실제 쓰는 원본을 복사 없이 읽음: 확인 창 tools/parts/tpl/confirm-box.html + 엔진 lib confirm-lib.js(asBtns) · field-lib.js(fieldMake) · 토스트 tools/parts/tpl/toast.html(엔진 core 02-markup 토스트 줄을 뜬 것 — 엔진엔 아직 안 끼움, tpl-sync PENDING).
// 그리는 법 = gen-p07 · gen-p10과 같음(산출물에 템플릿 글을 싣고 renderVals가 예시 값 → tools/live.cjs가 펼침). 확인 창의 fixed 덮개는 장 안에 놓이도록 position만 relative로 바꿈.
// 옛 손그림 판 = project/States.dc.html(보관, 부품 보기 '이전' 탭 '12-13 실제 부품 전'). 앱에 없는 칸(팝오버 메뉴 · 오류 토스트의 '다시 시도' · 단축키 표기)은 '앱에 아직 없음'으로 두고 옛 그림 그대로 읽어 옴.
const L = require("./gen-a-lib.cjs"), { C, esc, tpl, engine, section, specCard, page, oldPiece } = L;
const E = engine(["opt-lib", "val-lib", "field-lib", "confirm-lib"]);
const BOX = tpl("confirm-box"), TOAST = tpl("toast");
// 확인 창 값 = 엔진 asBtns가 만드는 ah 그대로(예시 선언을 넣어 실제 함수를 부름)
const ah = (decl, cf) => { E.state.cf = Object.assign({ pk: "k", id: "b", step: "ask" }, cf || {}); return E.asBtns({ btns: [{ id: "b", t: "버튼", confirm: decl }] }, {}, "k"); };
const put = (src, name, w, h) => src.replace(/\bah\./g, name + ".").replace("position:fixed;inset:0;z-index:260;", "position:relative;width:" + w + "px;height:" + h + "px;");
const vals = {};
vals.cf_del = ah({ title: "예시 학생 A를 삭제할까요?", body: "삭제하면 되돌릴 수 없습니다. 퇴원 처리만 하려면 상태를 바꾸세요.", bodyT: "안내", okT: "삭제", okTone: "danger" });
vals.cf_in = ah({ title: "관 추가", okT: "추가", fields: [{ id: "n", label: "관 이름", kind: "text", ph: "예: 3관", req: true }, { id: "c", label: "설정 복사", kind: "sel", opts: ["복사 안 함", "본관 설정 복사"], v: "본관 설정 복사" }] });
vals.cf_lines = ah({ title: "다른 반으로 옮길까요?", okT: "옮기기", who: ["예시 학생 A", "예시 학생 B"], whoT: "대상", lnT: "이 일이 일으키는 것", lines: [{ t: "중등 수학 반 수강이 끝납니다", s: "12월 20일", dot: C("주황-7") }, { t: "초등 영어 반 수강이 시작됩니다", s: "12월 21일", dot: C("초록-5") }], warn: "이미 낸 수강료는 자동으로 옮겨지지 않습니다." });
vals.cf_off = ah({ title: "알림을 보낼까요?", okT: "보내기", okOff: "받을 사람이 없어 보낼 수 없습니다", body: "이번 주 수업 안내" });
vals.cf_done = ah({ title: "알림 보내기", okT: "보내기", items: [{ key: "1", name: "예시 학부모 A" }, { key: "2", name: "예시 학부모 B" }], each: () => ({ ok: true }), doneW: "발송 완료" },
  { step: "done", prog: [{ key: "1", name: "예시 학부모 A", s: "발송 완료", why: "", res: "" }, { key: "2", name: "예시 학부모 B", s: "실패", why: "번호가 없습니다", res: "" }], res: { ok: 1, fail: [{ who: "예시 학부모 B", why: "번호가 없습니다" }] } });
const nt = (t, can) => ({ ntOn: true, ntText: t, ntCan: can, ntB: 0 });
vals.nt_a = nt("저장했습니다", false); vals.nt_b = nt("예시 학생 A를 휴지통으로 이동했습니다", true);
const putT = (name) => TOAST.replace(/\{\{(nt[A-Za-z]*)\}\}/g, "{{" + name + ".$1}}").replace("position:fixed;z-index:150;left:50%;bottom:{{" + name + ".ntB}}px;transform:translateX(-50%);", "position:relative;");
const BX = (n, w, h) => `<div style="width:${w}px;height:${h}px;flex:none;overflow:hidden;border-radius:12px">${put(BOX, n, w, h)}</div>`;
const where = (t) => esc(t);
const secs = [
  section("01", "확인 창 — 되돌릴 수 없는 일 하나 (okTone: danger)", BX("cf_del", 520, 250), where("모든 화면 — 단추 줄 · 표 머리 '+ 추가'가 openConfirm / asBtns(confirm)로 연다. 위험 색은 toneDanger() 한 원본."), tbl2([["title", "예시 학생 A를 삭제할까요?"], ["body · bodyT", "되돌릴 수 없음 안내"], ["okT · okTone", "삭제 · danger(빨강)"]])),
  section("02", "확인 창 — 입력 칸 · 고르기 (fields)", BX("cf_in", 520, 360), where("관 추가 · 새 줄 · 보조창 확인. 칸 코드는 입력칸 부품 fieldMake 하나(text · sel · chip …) — 높이 36 · 모서리 8."), tbl2([["fields[]", "{ id, label, kind, ph, req, opts, v }"], ["ok(vals)", "확인 때 입력 값을 받음 → { ok, fail[] }"]])),
  section("03", "확인 창 — 대상 · 일으키는 것 · 경고 · 확인 막기", BX("cf_lines", 520, 440) + BX("cf_off", 520, 270), where("반 옮기기 · 수강 종료 · 알림 보내기 같은 여럿에게 닿는 일. 확인을 막는 까닭(okOff)은 단추 아래 주황 글."), tbl2([["who · whoT", "대상 이름들(5명 넘으면 '외 n명')"], ["lines[]", "{ t, s, dot } 이 일이 일으키는 것"], ["warn", "주황 경고 상자"], ["okOff", "있으면 확인 단추가 꺼지고 까닭을 보임"]])),
  section("04", "확인 창 — 여러 건 처리 결과 (items · each)", BX("cf_done", 520, 300), where("알림 보내기처럼 여러 건을 차례로 처리하는 일. 실패한 건만 '다시 시도'."), tbl2([["items[]", "{ key, name } 처리할 건들"], ["each(it)", "한 건 처리 → { ok, why?, res? }"], ["doneW · runW", "완료 · 진행 글"]])),
  section("05", "토스트 — 글만 · 되돌리기", `<div style="width:520px;height:64px;position:relative;display:flex;align-items:center;justify-content:center">${putT("nt_a")}</div><div style="width:520px;height:64px;position:relative;display:flex;align-items:center;justify-content:center">${putT("nt_b")}</div>`, where("notice(글, 되돌리기)가 부름 — 창 전체 가로 가운데 · 아래에서 24px(막대가 있으면 84px). 시간: 글만 3초 · 되돌리기 있으면 5초."), tbl2([["ntText", "토스트 글"], ["ntCan", "참이면 [되돌리기] 단추"], ["ntB", "아래 간격 px"]])),
  section("06", "토스트 — 오류 · 다시 시도", `<div style="width:520px;font-size:13px;color:${L.SUB};line-height:1.7">엔진 토스트는 '되돌리기' 단추 하나뿐 — '저장하지 못했습니다 · 다시 시도' 꼴은 앱에 없음. 옛 그림은 부품 보기 '이전' 탭.</div>`, where("옛 시트 X05 — 앱 연결 전"), "", true),
  section("07", "팝오버 · 메뉴 (X04)", oldPiece("States.dc.html", '<div style="padding:12px 0">', "</div></section>").replace(/^/, '<div style="padding:12px 0">') + "</div>", where("옛 그림 그대로 — 앱의 ⋯ 메뉴 · 선택 목록은 팝오버 껍데기(C-P41)와 각 화면 마크업이 따로 그림. 공용 부품 원본(tpl)이 아직 없음."), "", true),
  section("08", "단축키 표기", require("./kbd.cjs").KS("Ctrl", "K") + require("./kbd.cjs").KS("Ctrl", "Shift", "Z") + require("./kbd.cjs").KS("N"), where("부품 함수 tools/parts/kbd.cjs(KS) — 시트들(C-P14 · 19 · 20 …)이 부름. 앱 화면에는 아직 안 쓰임."), "", true),
];
function tbl2(rows) { return L.tbl(["이름", "뜻"], rows, 130); }
const spec = specCard("C-P0B", "09", "10", "확인 창 선언 · 토스트 값", [
  ["title", "글", "예시 학생 A를 삭제할까요?", "확인 창 제목"],
  ["body · bodyT", "글", "삭제하면 되돌릴 수 없습니다", "본문 상자 글 · 윗줄 이름(기본 '내용')"],
  ["fields[]", "목록", "{ id: 'n', label: '관 이름', kind: 'text' }", "입력 칸(field-lib fieldMake: text · long · num · date · sel · chip …)"],
  ["who · whoT", "목록 · 글", "['예시 학생 A']", "대상 이름들"],
  ["lines[] · lnT", "목록 · 글", "{ t, s, dot }", "이 일이 일으키는 것 — dot 색은 값 이름의 색"],
  ["warn · warnList", "글 · 목록", "'이미 낸 수강료는…'", "주황 경고 · 확인할 건 목록 { who, why }"],
  ["okT · okTone", "글", "'삭제' · 'danger'", "확인 단추 글 · 위험이면 빨강(toneDanger)"],
  ["okOff", "글", "'받을 사람이 없어…'", "있으면 확인 단추를 끄고 까닭을 보임"],
  ["okClose", "참/거짓", "true", "성공이면 창을 바로 닫음(결과 화면 없이)"],
  ["ok(vals)", "함수", "(vals) => ({ ok: 1, fail: [] })", "확인 때 부름 — 입력 값 vals를 받음"],
  ["items · each", "목록 · 함수", "[{ key, name }] · (it) => ({ ok: true })", "여러 건 차례 처리 — 실패 건만 다시 시도"],
  ["ntText · ntCan · ntB", "글 · 참/거짓 · 수", "'저장했습니다' · false · 0", "토스트 글 · 되돌리기 단추 · 아래 간격 px"],
], "확인 창은 단추 줄 선언(asBtns의 confirm) 또는 openConfirm(선언, 제목)이 받는 객체 하나. 값 이름 ah.cf*는 엔진이 만들어 템플릿에 넘김.");
const H = parseInt(process.argv[3]) || 3900;
require("fs").writeFileSync(process.argv[2], page({ title: "모달 · 팝오버 · 토스트 (실제 부품)", head: "C-P0B · 모달 · 팝오버 부품 — 확인 · 입력 · 메뉴 · 토스트 (실제 부품 템플릿)", sub: "확인 창 tools/parts/tpl/confirm-box.html · 토스트 tools/parts/tpl/toast.html 을 생성기(gen-p0B.cjs)가 읽어, 엔진 부품 함수(confirm-lib asBtns · field-lib fieldMake)가 만든 값으로 그린 장입니다. 빈 화면 · 불러오는 중 · 오류 · 권한 없음은 C-P13. 손으로 그린 옛 판은 부품 보기 '이전' 탭.", body: secs.join("\n") + "\n" + spec, vals, h: H }));
console.log("ok");
