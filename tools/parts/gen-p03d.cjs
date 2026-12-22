// node gen-p03d.cjs <out> [높이] — C-P03d 틀 부품 · 채팅 (261213 "부품 장을 실제 코드에서 그리기" 묶음 C)
// 부품 원본 = project/Full.dc.html 의 `▼틀:채팅` 구역(채팅 칸 마크업)을 p03-lib frame('채팅')으로 **복사 없이 읽어** 그린다.
// 값 = Full 틀 코드(`▼틀:코드` JS)의 frChatVals(채팅 스레드 · 말풍선 · 입력창 · 리액션 · 검색 · 첨부 값)를 **그대로 불러** 만든다(값 이름 · 형을 추측하지 않음).
//   방법: Full의 Component 클래스 글을 읽어 메서드만 빌리고(프로토타입), 상태(state)와 스레드 자료(frChatData 자리)만 예시로 줌. 색 · 아이콘 · 말풍선 모양은 Full 코드가 만든 그대로(이 파일에 #RRGGBB 없음).
// 한 칸마다 상태가 다른 값 벌(펼침 · 접힘 · 목록 · 방 · 연결 끊김 · 권한 없음 · 검색 …)이 필요해 값 이름 앞에 접두(`cd_번호.`)를 붙여 장 안에 여러 번 싣는다(gen-p10 put(L) 꼴).
// 앱에 마크업이 없는 카드(11 새 메시지 · 날짜 이동 · 입력 중)는 옛 손그림을 '앱에 아직 없음'으로 그대로 둠. 공지 댓글 칩(12b)은 원본이 tools/parts/tpl/feed-view.html(피드 쪽)이라 그 줄만 옛 그림으로 둠.
const fs = require("fs"), path = require("path");
const L = require("./p03-lib.cjs");
const { C, esc, card, stage, cap, notYet, specCard, usesCard, page, SUB, LINE, INK, OFFW } = L;

// ── 1. 부품 원본(마크업) ──
let MARK = L.frame("채팅");
MARK = MARK.slice(0, MARK.indexOf('\n\n<sc-if value="{{presOpen}}"'));              // 채팅 칸만(뒤의 접속자 · 관 전환 · 관 추가는 다른 부품)
MARK = MARK.replace(/<!--[\s\S]*?-->\n?/g, "").replace("grid-column:3;grid-row:2 / 4;", "flex:1;");   // 칸 자리표(틀 격자 3열)는 카드 안에서 상자를 채우게
const LOOP = new Set(["t", "m", "r", "a", "p", "g", "c"]);                             // sc-for 변수(as=) — 접두를 붙이지 않음
const put = (Lbl) => MARK.replace(/\{\{([A-Za-z_]\w*)/g, (s, id) => LOOP.has(id) ? s : "{{" + Lbl + "." + id);
const NAMES = L.names(MARK).filter((n) => n !== "true" && n !== "false");

// ── 2. Full 코드 불러오기(값을 만드는 쪽) ──
const F = fs.readFileSync(path.join(L.ROOT, "project", "Full.dc.html"), "utf8");
const s0 = F.indexOf('<script type="text/x-dc" data-dc-script'), s1 = F.indexOf("\n", s0) + 1, s2 = F.indexOf("</script>", s1);
const Cls = new Function("DCLogic", F.slice(s1, s2) + "\nreturn Component;")(class { constructor(p) { this.props = p; } });
const PAL = Cls.prototype.frChatData.call({}).P;                                      // 스레드 종류별 색 · 아이콘(Full 코드 그대로)
const ACC = C("파랑-7");
{ const m = /"accent":\{"editor":"color","default":"(#[0-9A-Fa-f]{6})"/.exec(F.slice(s0, s1)); if (!m || m[1].toUpperCase() !== ACC.toUpperCase()) throw new Error("틀 강조색 기본값이 파랑-7과 다름: " + (m && m[1])); }
const ROOM = "예시 학생 A", SEL = { name: ROOM, type: "학생", icon: "", path: "", school: "", grade: "" };
const PEOPLE = ["예시 선생 B", "예시 선생 C"];
const REFS = [{ type: "학생", rs: 0, ss: 0, id: "s1", name: "예시 학생 A", sub: "예시중 · 중2" }, { type: "수업", rs: 0, ss: 1, id: "c1", name: "예시 수업 A", sub: "" }];
const TX = "다음 주 시험 범위를 @{학생|s2|예시 학생 B} 와 같게 맞췄어요. @나 확인 부탁드려요.";
const THREADS = {                                                                     // 스레드 자료(frChatData 자리) — 이름 · 글은 예시
  a: { id: 1, type: "학생", name: ROOM, sub: "예시중 · 중2", status: "재원", unread: 1, mention: true, at: "오후 3:20" },
  b: { id: 2, type: "일정", name: "예시 중간고사 일정", sub: "예시 일정", unread: 0, mention: false, at: "어제" },
  c: { id: 3, type: "재무", name: "예시 수강료 정산", sub: "예시 재무", unread: 1, mention: true, at: "월요일" },
  d: { id: 4, type: "일정", name: "예시 학부모 상담 일정", sub: "예시 일정", unread: 0, mention: false, at: "11월 12일" },
  e: { id: 5, type: "가정통신문", name: "26.12 예시 가정통신문", sub: "중2 수학", status: "발송 전", parent: ROOM, unread: 0, mention: false, at: "12월 1일" },
};
const th = (k, msgs, over) => Object.assign({}, THREADS[k], { msgs: msgs || [] }, over || {});
const MSG = {
  other1: { day: "12월 5일 금요일", who: "예시 선생 C", at: "오후 4:30", text: "지난 주 시험 범위를 공유드립니다." },
  other2: { day: "어제", who: "예시 선생 B", at: "오전 10:05", text: "숙제 제출 현황 정리했어요." },
  ment: { day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: TX },
  me: { day: "오늘", who: "나", at: "오후 3:15", text: "확인했어요.\n같이 볼게요.", me: true, read: 1 },
  sys: { day: "오늘", who: "시스템", at: "오후 3:20", text: "수학 A반 출석이 저장됐습니다.", sys: true, link: "↗ 예시 수업 A · 오늘 수업" },
};
const FULLMSGS = [MSG.other1, MSG.other2, MSG.ment, MSG.me, MSG.sys];

// 값 벌 만들기: 상태(state) + 스레드 자료 → Full 코드의 frChatVals 결과
function mk(st, threads, o) {
  o = o || {};
  const A = Object.create(Cls.prototype);
  A.state = Object.assign({ chat: true, ctab: 0, openId: null, draft: "", added: {}, cs: "ok", rres: {}, rexp: {}, selMsg: null, replyTo: null, showRes: false }, st);
  A.frChatData = () => ({ threads, P: PAL }); A.frPeople = () => PEOPLE; A.frRefs = () => REFS; A.setState = () => {}; A.frFlash = () => {};
  const v = A.frChatVals(ACC, o.sel || SEL);
  { const d = A.state.draft || "", ln = d.split("\n").reduce((a, x) => a + Math.max(1, Math.ceil(x.length / 22)), 0), k = Math.min(5, Math.max(1, ln)); v.taH = 20 + 21 * k + 3; }   // Full renderVals와 같은 식(입력 칸 높이 1~5줄)
  return Object.assign(v, { accent: ACC, chatOn: !o.rail, railOn: !!o.rail, cwNow: 340 }, o.over || {});
}
const NOCOMP = { composerOn: false, noMsgs: false };                                   // 머리만 보이려고 입력창 · 빈 상태 안내를 끔(둘 다 실제 값 이름)
const OPEN = (extra) => Object.assign({ ctab: 1, openId: 1 }, extra);                  // 방 열기(스레드 1번)
const vals = {}; const ALL = [];
let seq = 0;
// 상자 하나(폭 w · 높이 h) — 채팅 구역을 접두 붙여 싣고 값 벌을 vals에 넣음
function box(w, h, v) {
  const Lb = "cd" + (++seq); vals[Lb] = v; ALL.push(v);
  return `<div style="width:${w}px;height:${h}px;flex:none;box-sizing:border-box;border:1px solid ${LINE};background:${C("회색-1")};display:flex;overflow:hidden">${put(Lb)}</div>`;
}
const row = (...caps) => stage(caps.join(""), { gap: 28, pad: "20px" });
const W = 340;

// ── 3. 옛 카드의 글(규격 설명)을 그대로 살려 씀 ──
const oldTA = (n) => { const s = L.old("C-P03d", n), m = /<div style="font-size:15px;font-weight:⟦값:굵기-700⟧">([\s\S]*?)<\/div><div style="font-size:12px;color:⟦값:회색-6⟧;line-height:1\.6;margin-top:2px;max-width:1100px">([\s\S]*?)<\/div><\/div>/.exec(s); if (!m) throw new Error("옛 카드 글 못 읽음 " + n); return { title: m[1], about: m[2] }; };
const HOVER = " <b>그림에서 안 보이는 것</b> — 접기 · 펴기 단추(« »)는 틀 CSS(대표 261212)로 평소엔 숨기고 채팅 칸에 마우스를 올릴 때만 보인다(고정 그림이라 이 칸에는 안 보임).";
const mkCard = (no, n, body, o) => { const t = oldTA(n); return card(no, t.title, esc0(t.about) + ((o && o.hover) ? HOVER : ""), body, o); };
const esc0 = (s) => s;                                                                 // 옛 글은 이미 HTML 안전(그대로)

// ── 4. 카드 ──
const cards = [];
// 01 틀 · 펼침 / 접힘
{
  const room = mk({ ctab: 0 }, [th("a", FULLMSGS.slice(2, 5), { unreadFrom: 3 }), th("b"), th("c")]);
  const list = mk({ ctab: 1 }, [th("a", [MSG.sys]), th("b", [{ who: "예시 선생 C", at: "어제", text: "시험 주간에는 수학 A반 수업을 옮깁니다." }]), th("c", [{ who: "예시 선생 B", at: "월요일", text: "@나 미납 2건만 확인하면 됩니다." }])]);
  const rail = mk({ ctab: 0 }, [th("a"), th("b"), th("c"), th("d")], { rail: true });
  cards.push(mkCard("01", 1, row(cap("1) 펼침 · 이 화면 탭 (방이 열리면 머리 · 탭 줄은 숨고 방 머리가 맨 위)", box(W, 560, room)), cap("2) 펼침 · 전체 탭 (머리 + 탭 3개 + 스레드 목록)", box(W, 560, list)), cap("3) 접힘 64px", box(64, 560, rail))), { hover: true }));
}
// 02 스레드 목록 줄
{
  const T = [th("a", [{ who: "시스템", at: "오후 3:20", text: "수학 A반 출석이 저장됐습니다.", sys: true }]), th("b", [{ who: "예시 선생 C", at: "어제", text: "시험 주간에는 수학 A반 수업을 옮깁니다." }]), th("c", [{ who: "예시 선생 B", at: "월요일", text: "@나 미납 2건만 확인하면 됩니다." }]), th("d", [{ who: "예시 선생 C", at: "11월 12일", text: "상담 일정 모두 확정했습니다." }])];
  const open = mk({ ctab: 1 }, T, {}), res = mk({ ctab: 1, showRes: true, rres: { "예시 학부모 상담 일정:0": true } }, T), none = mk({ ctab: 1, cs: "empty" }, T);
  // 해결된 스레드(예시 학부모 상담 일정) = 뿌리 글이 모두 해결됨
  const open2 = mk({ ctab: 1, rres: { "예시 학부모 상담 일정:0": true } }, T);
  cards.push(mkCard("02", 2, row(cap("1) 목록 · 열림 (안 읽음 · 시각 · 종류 칩)", box(W, 420, open2)), cap("2) 해결됨 보기 (✓ 해결됨 칩 · 흐리게)", box(W, 420, res)), cap("3) 비어 있음", box(W, 420, none)))));
}
// 03 방 머리 · 이름이 링크
{
  const top = mk(OPEN(), [th("a")], { over: NOCOMP }), sub = mk(OPEN({ openId: 5 }), [th("e")], { sel: { name: "26.12 예시 가정통신문", type: "가정통신문", icon: "", path: "", school: "", grade: "" }, over: NOCOMP });
  const on = mk(OPEN(), [th("a")], { over: NOCOMP }), off = mk(OPEN({ tmute: { [ROOM]: true } }), [th("a")], { over: NOCOMP });
  cards.push(mkCard("03", 3, row(cap("1) 최상위 방 (학생)", box(W, 130, top)), cap("2) 하위 방 (학생 밑의 가정통신문)", box(W, 130, sub)), cap("3) 알림 종 · 켜짐 (끄려면 누르기)", box(W, 130, on)), cap("3) 알림 종 · 꺼짐 (켜려면 누르기, 회색 사선 종)", box(W, 130, off))), { hover: true }));
}
// 04 말풍선 · 구분선
{
  const all = mk({ ctab: 0 }, [th("a", FULLMSGS, { unreadFrom: 4 })], { over: { composerOn: false } });
  const rp = [{ day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: "시험 범위 확인 부탁드려요." }, { who: "나", at: "오후 3:15", text: "확인했어요.", me: true, re: 0, read: 1 }, { who: "예시 선생 C", at: "오후 3:30", text: "보강은 중간고사 끝나고 잡을게요.", re: 0 }, { who: "예시 선생 C", at: "오후 3:40", text: "보강은 중간고사 끝나고 잡을게요.", day: "오늘" }, { who: "예시 선생 B", at: "오후 3:41", text: "네 알겠습니다.", re: 3 }];
  const tool = mk({ ctab: 0, selMsg: { room: ROOM, key: 0 }, rres: { [ROOM + ":3"]: true } }, [th("a", rp)], { over: { composerOn: false } });
  const fail = mk({ ctab: 0, cs: "fail" }, [th("a", [{ day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: "월요일에 보강 잡을 수 있을까요?" }])], {});
  const empty = mk({ ctab: 0 }, [th("a", [])], {}), load = mk({ ctab: 0, cs: "loading" }, [th("a")], {});
  cards.push(mkCard("04", 4, row(cap("1) 상대 · 나 · 멘션 · 시스템 (날짜 구분선 · 안 읽은 메시지 알약)", box(W, 700, all)), cap("2) 눌렀을 때 도구 줄 · 답글(들여 씀) · 해결(한 줄로 접힘)", box(W, 520, tool)))
    + row(cap("3-1) 전송 실패 (재발송 · 삭제)", box(W, 400, fail)), cap("3-2) 비어 있는 방", box(W, 400, empty)), cap("3-3) 불러오는 중", box(W, 400, load)))));
}
// 05 답글 · 해결 규칙 — 답글 띠(입력창 위)
{
  const v = mk({ ctab: 0, replyTo: { room: ROOM, key: 0, who: "예시 선생 B" } }, [th("a", [{ day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: "시험 범위 확인 부탁드려요." }])], {});
  cards.push(mkCard("05", 5, row(cap("1) 답글 띠 (입력창 위)", box(W, 430, v)))));
}
// 06 중요 글 고정
{
  const pinMsgs = [{ day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: TX }, { who: "나", at: "오후 3:15", text: "확인했어요.", me: true }];
  const head = mk(OPEN({ pins: { [ROOM]: 0 } }), [th("a", pinMsgs)], { over: { composerOn: false, messages: [], noMsgs: false } });
  const mark = mk({ ctab: 0, pins: { [ROOM]: 0 } }, [th("a", pinMsgs)], { over: { composerOn: false } });
  const toolOff = mk({ ctab: 0, selMsg: { room: ROOM, key: 0 } }, [th("a", pinMsgs)], { over: { composerOn: false } });
  const toolOn = mk({ ctab: 0, selMsg: { room: ROOM, key: 0 }, pins: { [ROOM]: 0 } }, [th("a", pinMsgs)], { over: { composerOn: false } });
  cards.push(mkCard("06", 6, row(cap("1) 방 머리 아래 고정 줄", box(W, 170, head)), cap("2) 고정된 글 머리줄 표시 (시각 옆 핀)", box(W, 380, mark)), cap("3) 도구 줄 핀 단추 · 안 고정 ('글 고정')", box(W, 380, toolOff)), cap("3) 도구 줄 핀 단추 · 고정됨 ('고정 해제')", box(W, 380, toolOn)))));
}
// 07 멘션 · 입력창
{
  const base = (st, over) => mk(Object.assign({ ctab: 0 }, st), [th("a")], { over: Object.assign({ noMsgs: false, messages: [] }, over || {}) });
  const normal = base({}), grown = base({ draft: "첫째 줄 내용\n긴 글은 입력창이 커지고\n다섯 줄까지 커지며\n그 뒤에는 안에서 스크롤됩니다.\n다섯째 줄", cf: true });
  const sug = base({ draft: "@예시" }), menu = base({ plus: true }), off = base({}), on = base({ draft: "확인했어요" });
  cards.push(mkCard("07", 7, row(cap("1) 평소", box(W, 280, normal)), cap("1) 늘어난 모양 (입력 중 · 강조색 선)", box(W, 320, grown)), cap("2) 멘션 후보 (사람 · 정보)", box(W, 420, sug)), cap("3) + 메뉴", box(W, 330, menu)), cap("3) 보내기 · 글 없음 (비활성)", box(W, 260, off)), cap("3) 보내기 · 글 있음", box(W, 260, on)))));
}
// 08 채팅 안의 상태
{
  const off = mk({ ctab: 0, cs: "offline" }, [th("a")], { over: { composerOn: false, noMsgs: false } }), den = mk({ ctab: 0, cs: "denied" }, [th("a")], {});
  cards.push(mkCard("08", 8, row(cap("1) 연결 끊김 띠", box(W, 190, off)), cap("2) 권한 없음", box(W, 420, den)))));
}
// 09 대화 안 검색
{
  const ms = [{ day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: "다음 주 시험 범위를 맞췄어요." }, { who: "예시 선생 C", at: "오후 4:30", text: "지난 주 시험 범위를 공유드립니다." }];
  const hit = mk({ ctab: 0, csOn: true, csq: "시험" }, [th("a", ms)], { over: { composerOn: false } }), miss = mk({ ctab: 0, csOn: true, csq: "보충" }, [th("a", ms)], { over: { composerOn: false } });
  const n0 = mk(OPEN(), [th("a")], { over: NOCOMP }), n1 = mk(OPEN({ csOn: true }), [th("a")], { over: NOCOMP });
  cards.push(mkCard("09", 9, row(cap("1) 검색 줄 · 결과 있음 (일치한 말 노랑 · 지금 결과 진한 노랑)", box(W, 330, hit)), cap("2) 검색 줄 · 결과 없음", box(W, 330, miss)), cap("3) 돋보기 단추 · 평소 (알림 종 왼쪽)", box(W, 130, n0)), cap("3) 돋보기 단추 · 검색 중 (눌림)", box(W, 190, n1)))));
}
// 10 첨부
{
  const chip = mk({ ctab: 0, att: [{ kind: "photo", name: "사진-1.jpg", meta: "사진 · 1.2MB" }, { kind: "file", name: "자료-2.pdf", meta: "파일 · 240KB" }] }, [th("a")], { over: { noMsgs: false, messages: [] } });
  const ms = [{ day: "오늘", who: "예시 선생 C", at: "오후 4:30", text: "지난 주 시험 범위를 공유드립니다.", att: [{ kind: "photo", name: "시험범위.jpg", meta: "사진 · 1.2MB" }] }, { who: "예시 선생 B", at: "오전 10:05", text: "", att: [{ kind: "file", name: "숙제제출현황.xlsx", meta: "파일 · 24KB" }] }, { who: "나", at: "오후 3:15", text: "보강은 중간고사 끝나고 잡을게요.", me: true }];
  const inMsg = mk({ ctab: 0 }, [th("a", ms)], { over: { composerOn: false } });
  cards.push(mkCard("10", 10, row(cap("1) 입력창 · 첨부 칩", box(W, 300, chip)), cap("2) 말풍선 안 첨부 (사진 40px 썸네일 · 파일 28px 아이콘)", box(W, 440, inMsg)))));
}
// 11 코딩 때 넣을 것 · 디자인 견본 — 앱에 마크업 없음(Full 구역 · 엔진 grep: 새 메시지 알약 · 날짜 달력 · 입력 중 줄 없음)
cards.push(notYet("C-P03d", 11, "11", "코딩 때 넣을 것 · 디자인 견본(새 메시지 · 날짜 이동 · 입력 중)", "틀:채팅 구역과 엔진 조각에 '새 메시지 n개' 알약 · 날짜 달력 팝오버 · '입력 중…' 줄이 없다(찾아봄)."));
// 12 리액션 — 채팅
{
  const m1 = [{ day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: "시험 범위 확인 부탁드려요." }];
  const pick = mk({ ctab: 0, selMsg: { room: ROOM, key: 0 }, rpick: { room: ROOM, key: 0 } }, [th("a", m1)], { over: { composerOn: false } });
  const chips = mk({ ctab: 0, rx: { [ROOM + ":0"]: { like: ["예시 선생 C", "예시 학생 B"], ok: ["나"] } } }, [th("a", m1)], { over: { composerOn: false } });
  cards.push(mkCard("12", 12, row(cap("1) 채팅 · 도구 줄 + 고르기 줄", box(W, 300, pick)), cap("2) 채팅 · 리액션 칩 (내가 누른 칩은 아이콘이 종류 색)", box(W, 300, chips)))));
}
// 12b 공지 댓글 칩 — 원본이 피드 쪽(tpl/feed-view.html fd-cms · fd-rx). 그 줄만 옛 그림으로 둠.
{
  const s = L.old("C-P03d", 12), i = s.indexOf('<div style="display:flex;flex-direction:column;gap:8px"><div style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">3) 공지 댓글');
  if (i < 0) throw new Error("옛 12번 3) 못 찾음");
  let frag = s.slice(i).replace(/<\/section>\s*$/, "").replace("3) 공지 댓글", "공지 댓글"); frag = frag.replace(/<\/div>$/, "");            // 카드 바깥 · 한 줄 껍데기 닫는 태그 하나 덜어냄
  const cnt = (x) => [(x.match(/<div[\s>]/g) || []).length, (x.match(/<\/div>/g) || []).length];
  const [o, c] = cnt(frag); if (o !== c) throw new Error("옛 12번 3) 태그 안 맞음 " + o + "/" + c);
  cards.push(card("12b", "리액션 · 공지 댓글의 칩 줄 + 단추", `공지 글 상세(C-S06)의 댓글 줄 — 같은 3종 · 같은 칩 규격. 원본은 피드 쪽 템플릿 <code>tools/parts/tpl/feed-view.html</code>(댓글 줄 fd-cms · 칩 fd-rx · 고르기 fd-rp)이라 피드 부품 장이 그린다 — 이 칸은 옛 손그림 그대로 둠(채팅 칸 값 벌로는 그릴 수 없음).`, stage(old3(frag)), { tag: "원본은 피드 쪽 · 옛 그림" }));
}
function old3(x) { return x; }
// 13 리액션 칩 · 안 누름 / 누름
{
  const m1 = [{ day: "오늘", who: "예시 선생 B", at: "오후 3:12", text: "시험 범위 확인 부탁드려요." }];
  const k = (mine) => mk({ ctab: 0, rx: { [ROOM + ":0"]: { like: ["예시 선생 C", "예시 학생 B", ...(mine ? ["나"] : ["예시 학생 C"])], heart: [mine ? "나" : "예시 선생 C"], ok: [mine ? "나" : "예시 선생 C"] } } }, [th("a", m1)], { over: { composerOn: false } });
  cards.push(mkCard("13", 13, row(cap("1) 안 누름 (회색 아이콘)", box(W, 270, k(false))), cap("2) 누름 (색 아이콘)", box(W, 270, k(true))))));
}

// ── 5. 끝 카드 ① 입력 값 규격 ──
const MEAN = [
  ["틀 · 머리 · 접힘", {
    chatOn: "펼친 채팅 칸을 보임(채팅이 켜져 있고 자동 접힘이 아닐 때)", railOn: "접힌 64px 띠를 보임(chatOn의 반대)", cwNow: "지금 채팅 폭 px(300~560, 기본 340) — 폭 조절 막대의 aria-valuenow",
    cwDown: "폭 조절 막대 누르기(끌기) 콜백", cwKey: "폭 조절 막대 키(좌우 화살표 · 두 번 누르면 기본 폭) 콜백", closeChat: "채팅 접기 단추 콜백", accent: "학원 강조색(틀 accent) — 선택 탭 밑줄 · 링크 · 보내기 단추 · 핀",
    showChatHead: "맨 위 '채팅' 제목 + 탭 줄을 보임(방이 안 열렸을 때만)", chatTabs: "탭 3개 목록 '이 화면' · '전체' · '내 멘션'", "t.label": "탭 글자", "t.on": "지금 탭인지(aria-selected)", "t.line": "탭 밑줄 색(선택이면 강조색)", "t.ink": "탭 글자색", "t.weight": "탭 글자 굵기(선택 700)", "t.pick": "탭 누르기 콜백",
    openChat: "접힘 띠의 '채팅 펴기' 콜백", openList: "접힘 띠 맨 아래 '전체' 단추(전체 스레드 보기) 콜백",
    crail: "접힘 띠의 스레드 아이콘 목록(현재 방 먼저 + 열림 스레드 최대 4개)", "c.pick": "아이콘 누르기(그 방 열기) 콜백", "c.name": "방 이름(aria-label · title)", "c.type": "방 종류(학생 · 수업 · 일정 · 재무 · 가정통신문)", "c.unreadLabel": "안 읽음 있을 때 aria-label 뒤에 붙는 글", "c.bg": "아이콘 바탕(종류 색)", "c.ink": "아이콘 선 색(종류 색)", "c.ring": "테두리(현재 방은 강조색 2px, 아니면 투명 1px)", "c.icon": "아이콘 path(Feather)", "c.unread": "안 읽은 수(0이면 빨강 알약 없음)",
  }],
  ["스레드 목록('전체' · '내 멘션' 탭)", {
    showList: "스레드 목록 화면을 보임(방이 안 열렸을 때)", resBar: "맨 위 '열림 n · 해결됨 n' 알약 구분을 보임(빈 상태 · 불러오는 중에는 없음)", setO: "열림 칸 누르기 콜백", onO: "열림 칸이 지금 칸인지", bgO: "열림 칸 바탕", inkO: "열림 칸 글자색", fwO: "열림 칸 굵기", shO: "열림 칸 그림자", lbO: "열림 칸 글자(예 '열림 3')",
    setR: "해결됨 칸 누르기 콜백", onR: "해결됨 칸이 지금 칸인지", bgR: "해결됨 칸 바탕", inkR: "해결됨 칸 글자색", fwR: "해결됨 칸 굵기", shR: "해결됨 칸 그림자", lbR: "해결됨 칸 글자(예 '해결됨 1')",
    listEmpty: "점선 상자 '아직 대화가 없습니다'를 보임", listOn: "목록 줄을 보임(불러오는 중 · 빈 상태가 아닐 때)", list: "스레드 줄 목록", "r.op": "줄 투명도(해결된 스레드 0.6)", "r.name": "스레드 이름", "r.type": "종류 칩 글자", "r.resolved": "해결된 스레드면 '✓ 해결됨' 칩", "r.last": "마지막 글 한 줄(@ 뺌, 없으면 '아직 대화가 없습니다')", "r.at": "마지막 시각", "r.unread": "안 읽은 수",
    "r.bg": "종류 아이콘 바탕(스레드 줄 · 리액션 고르기 줄의 선택 칸에 같은 이름)", "r.ink": "종류 아이콘 선 색(리액션 고르기 · 칩에서는 종류 색)", "r.icon": "아이콘 path(스레드 줄 · 리액션 고르기 · 칩)", "r.pick": "줄 누르기 콜백(스레드 열기 · 리액션 고르기)",
  }],
  ["방 머리 · 검색 줄 · 고정 줄", {
    showThread: "방(머리 · 대화 · 입력창)을 보임", chatBack: "'‹ 채팅 목록' 단추를 보임(방이 열려 있으면 켜짐)", backToList: "'채팅 목록' 단추 콜백",
    "th.bg": "방 종류 아이콘 바탕", "th.ink": "방 종류 아이콘 선 색", "th.icon": "방 종류 아이콘 path", "th.go": "이름 누르기(그 화면으로 이동) 콜백", "th.name": "방 이름(굵은 링크)", "th.hasParent": "하위 방이면 부모 이름(밑줄 링크)을 둘째 줄 앞에 보임", "th.goParent": "부모 이름 누르기 콜백", "th.parent": "부모 방 이름", "th.line": "둘째 줄 글(최상위 '종류 · 설명 · 상태', 하위 '설명 · 상태')",
    csToggle: "돋보기 단추 콜백", csOn: "대화 안 검색 줄이 열려 있는지", csBg: "돋보기 단추 바탕(검색 중이면 연한 파랑)", csq: "검색어", csType: "검색어 입력 콜백", csKey: "검색 줄 키(Enter 다음 · Shift+Enter 이전 · Esc 닫기) 콜백", csLabel: "결과 수 글('1/2' · '결과 없음' · 비면 없음)", csPrev: "이전 결과 콜백", csNext: "다음 결과 콜백", csClose: "검색 닫기 콜백",
    toggleMuteTh: "알림 종 누르기(이 스레드 알림 끄기 ↔ 켜기) 콜백", thMuted: "이 스레드 알림이 꺼져 있는지(aria-pressed)", muteAria: "알림 종의 접근성 이름", muteInk: "알림 종 색(꺼짐이면 연한 회색)", waveOp: "종 소리 물결 선 투명도(켜짐 1 · 꺼짐 0)", slashOp: "종 사선 투명도(꺼짐 1 · 켜짐 0)",
    pinOn: "고정 줄을 보임(이 방에 고정한 글이 있을 때)", pinGo: "고정 줄 누르기(그 글로 스크롤) 콜백", pinTxt: "고정 줄 글('작성자 · 글', @ 뺌)", pinOff: "고정 해제 ✕ 콜백",
  }],
  ["대화(말풍선 · 첨부 · 리액션 · 상태)", {
    loadingOn: "불러오는 중 뼈대를 보임(대화 · 스레드 목록 · 접힘 띠 공통)", noMsgs: "빈 방 안내 '아직 대화가 없습니다'를 보임", messages: "메시지 줄 목록(답글은 원글 바로 아래, 해결된 갈래는 접힘 줄)",
    "m.csCur": "지금 검색 결과면 '1'(스크롤 표지 data-cscur)", "m.mk": "글 열쇠(고정 이동용 data-mk)", "m.divider": "날짜 구분선 글('오늘' · '어제' · '12월 5일 금요일', 같은 날이면 빈 글)", "m.unreadMark": "'안 읽은 메시지 n개' 알약 글(없으면 빈 글)", "m.full": "말풍선 줄을 보임(해결돼 접힌 갈래면 꺼짐)", "m.pull": "위 여백(같은 사람 이어 쓰기 -8px)", "m.indent": "답글 들여쓰기(16px)", "m.rail": "답글 왼쪽 세로선(2px 선 · 없음)", "m.railPad": "세로선 오른쪽 여백",
    "m.abg": "아바타 바탕", "m.aink": "아바타 글자색", "m.avDisp": "아바타 표시(답글은 숨김)", "m.avVis": "아바타 보임/자리만(이어 쓰기)", "m.ini": "아바타 글자(이름 끝 글자 · 나 · 시)", "m.dot": "접속 중 초록 점 표시(나만)", "m.head": "머리(이름 · 시각)를 보임(이어 쓰면 생략)", "m.who": "보낸 사람", "m.role": "역할 칩 글(지금 코드는 늘 빈 글)", "m.at": "시각", "m.pinned": "고정된 글이면 시각 옆 핀", "m.resChip": "해결 뒤 펼친 원글 머리의 '✓ 해결됨' 칩",
    "m.tbOn": "눌렀을 때 도구 줄(리액션 · 해결 · 핀 · 답글)을 보임", "m.doRx": "도구 줄 웃는 얼굴(리액션) 콜백", "m.rpickOn": "리액션 고르기 줄이 열려 있는지", "m.doRes": "해결 ↔ 다시 열기 콜백", "m.resLabel": "해결 단추 이름('해결' · '다시 열기')", "m.resInk": "해결 단추 색", "m.resIcon": "해결 단추 아이콘 path(체크 · 되돌림)", "m.canReply": "핀 · 답글 단추를 보임(해결된 갈래는 없음)", "m.doPin": "핀 콜백", "m.pinLabel": "핀 단추 이름('글 고정' · '고정 해제')", "m.pinInk": "핀 단추 색(고정되면 강조색)", "m.doReply": "답글 콜백",
    "m.rpick": "리액션 고르기 3종 목록(좋아요 · 고마워요 · 확인)", "m.toggle": "말풍선 누르기(선택 ↔ 해제) 콜백", "m.sel": "말풍선이 선택돼 있는지(aria-expanded)", "m.cur": "말풍선 커서(시스템 · 실패 글은 기본)", "m.bg": "말풍선 바탕(나 · 상대 · 시스템)", "m.shadow": "말풍선 그림자(선택 · 실패 윤곽)", "m.stripe": "나를 멘션한 글 왼쪽 4px 띠 표시",
    "m.hasAtt": "첨부 줄을 보임", "m.attGap": "첨부 줄과 글 사이 간격", "m.atts": "말풍선 안 첨부 목록", "a.tw": "첨부 아이콘 폭(사진 40px · 파일 28px)", "a.th": "첨부 아이콘 높이", "a.tbg": "첨부 아이콘 바탕", "a.name": "첨부 이름(말풍선 안 · 입력창 칩 같은 이름)", "a.meta": "첨부 설명('사진 · 1.2MB')",
    "m.parts": "글 조각 목록(멘션 파랑 · 정보 밑줄 · 검색 칠)", "p.style": "조각 글 모양(멘션 · 정보 · 검색 칠)", "p.pick": "정보 가리킴 조각 누르기(그 화면으로) 콜백", "p.icon": "정보 가리킴이면 문서 아이콘을 앞에 보임", "p.text": "조각 글",
    "m.hasRx": "리액션 칩 줄을 보임(시스템 · 실패 글은 없음)", "m.rxs": "리액션 칩 목록", "r.tog": "칩 누르기(내 리액션 취소 · 더하기) 콜백", "r.mine": "내가 누른 칩인지(aria-pressed)", "r.ic": "칩 아이콘 색(내가 누르면 종류 색, 아니면 회색)", "r.n": "사람 수", "r.label": "이름 설명('좋아요 2명 (나 포함, 누르면 취소)', 고르기 줄에서는 종류 이름)",
    "m.readIn": "칩 줄 오른쪽 읽음 글을 보임(지금 코드는 늘 꺼짐)", "m.readTxt": "읽음 글('읽음 1')", "m.readAlone": "읽음 글만 따로 보임(지금 코드는 늘 꺼짐)", "m.link": "시스템 글 아래 화면 이동 링크 글", "m.failed": "전송 실패 글(⚠ 재발송 · 삭제 줄)",
    retry: "재발송 콜백", dropFailed: "실패 글 삭제 콜백", "m.collapsed": "해결돼 한 줄로 접힌 갈래를 보임", "m.expand": "접힌 줄 펼치기 콜백", "m.colTxt": "접힌 줄 글('작성자 · 첫 글')", "m.colN": "접힌 줄 오른쪽 글('답글 n개')",
  }],
  ["입력창 · 멘션 후보 · 첨부 칩", {
    composerOn: "입력창을 보임(항상 켜짐)", sugOn: "멘션 후보 목록을 보임(@ 뒤 글자에 맞는 후보가 있을 때)", sug: "멘션 후보 목록(사람 원형 · 정보 네모, 최대 6)", "g.pick": "후보 누르기(@이름 채움) 콜백", "g.radius": "마크 모양(사람 50% · 정보 8px)", "g.bg": "마크 바탕", "g.ink": "마크 글자색", "g.mark": "마크 글자(사람 이름 끝 글자 · 정보 종류 첫 글자)", "g.name": "후보 이름", "g.kind": "후보 종류('사람' · '학생 · 중2' …)",
    replyOn: "입력창 위 '○○의 대화에 답글' 띠를 보임", replyWho: "답글 대상 이름", cancelReply: "답글 취소 콜백", boxLine: "입력 상자 선 색(입력 중이면 강조색)",
    plusOpen: "'+' 입력 도구 메뉴가 열려 있는지(열리면 바깥 누르기 덮개도 같이)", plusToggle: "'+' 단추 · 덮개 누르기 콜백", plusBg: "'+' 단추 바탕(열리면 연한 회색)", menuPhoto: "사진 추가 콜백", menuFile: "파일 추가 콜백", menuAt: "사람·정보 멘션(@ 넣기) 콜백", menuPoint: "'화면 가리키기' 콜백",
    attOn: "입력창 첨부 칩 줄을 보임", attList: "첨부 칩 목록(이름 · 빼기)", "a.remove": "첨부 칩 ✕ 콜백",
    draft: "입력 중인 글", typeDraft: "입력 콜백", keyDraft: "키 콜백(Enter 보내기 · Shift+Enter 줄바꿈)", focusOn: "입력 칸 포커스 콜백", focusOff: "입력 칸 포커스 빠짐 콜백", taH: "입력 칸 높이 px(1~5줄: 20 + 21×줄 + 3)", send: "보내기 콜백", sendOff: "보내기 비활성(글 · 첨부 없음 · 끊김)", sendBg: "보내기 바탕", sendInk: "보내기 글자색", sendCur: "보내기 커서",
  }],
  ["상태", {
    offline: "탭 줄 아래 '연결이 끊겼습니다' 띠를 보임", showDenied: "'이 스레드를 볼 권한이 없습니다' 화면을 보임",
  }],
];
const exOf = (name) => {                                                              // 예시 값: 그린 값 벌들에서 찾음(첫 비어 있지 않은 값)
  const parts = name.split("."), get = (o, ps) => ps.reduce((a, k) => (a == null ? undefined : a[k]), o);
  const nonEmpty = (x) => x !== undefined && x !== "" && x !== false && !(Array.isArray(x) && !x.length);
  let first;
  if (parts.length === 2 && LOOP.has(parts[0])) {
    const key = parts[1], lists = { t: ["chatTabs"], m: ["messages"], g: ["sug"], c: ["crail"], r: ["m.rpick", "m.rxs", "list"], a: ["m.atts", "attList"], p: ["m.parts"] }[parts[0]];
    for (const v of ALL) for (const lp of lists) {
      let arr; if (lp.startsWith("m.")) { arr = []; (v.messages || []).forEach((mm) => { const x = mm[lp.slice(2)]; if (Array.isArray(x)) arr.push(...x); }); } else arr = v[lp] || [];
      for (const it of arr) { const x = it[key]; if (first === undefined && x !== undefined) first = x; if (nonEmpty(x)) return x; }
    }
    return first;
  }
  for (const v of ALL) { const x = get(v, parts); if (first === undefined && x !== undefined) first = x; if (nonEmpty(x)) return x; }
  return first;
};
const shown = (x) => { if (x === undefined) return "—"; let s = L.prev(x); return s.length > 48 ? s.slice(0, 47) + "…" : s; };
const kind = (x) => x === undefined ? "—" : typeof x === "function" ? "함수" : Array.isArray(x) ? "목록" : typeof x === "object" && x ? "묶음" : typeof x === "boolean" ? "참거짓" : typeof x === "number" ? "수" : "글";
const seen = new Set(), specs = [];
MEAN.forEach(([grp, dict]) => {
  const rows = [];
  Object.keys(dict).forEach((n) => { if (seen.has(n)) throw new Error("값 이름 겹침 " + n); seen.add(n); if (!NAMES.includes(n)) throw new Error("마크업에 없는 값 이름 " + n); const x = exOf(n), cb = x === undefined && /콜백/.test(dict[n]); rows.push([n, cb ? "함수" : kind(x), cb ? "함수(누름)" : shown(x), dict[n]]); });
  specs.push([grp, rows]);
});
const miss = NAMES.filter((n) => !seen.has(n));                                       // 뜻을 못 적은 이름 — 있으면 '뜻 미확인'으로 모아 보임
const missRows = miss.map((n) => { const x = exOf(n); return [n, kind(x), shown(x), "뜻 미확인"]; });
const specBody = specs.map(([g, rows]) => `<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${INK}">${esc(g)} — ${rows.length}개</div>${L.tbl(["이름", "형", "예", "뜻"], rows, [200, 70, 260, 0])}</div>`).join("")
  + (missRows.length ? `<div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:13px;font-weight:⟦값:굵기-700⟧;color:${INK}">그 밖 — ${missRows.length}개</div>${L.tbl(["이름", "형", "예", "뜻"], missRows, [200, 70, 260, 0])}</div>` : "");
cards.push(card("14", "입력 값 규격", `채팅 칸이 받는 값 전부(마크업 <code>{{이름}}</code> ${NAMES.length}개 — p03-lib names()로 뽑음). 값은 Full 틀 코드 <code>frChatVals(accent, 지금 화면 스레드)</code>가 만든다 — 이 장의 예시 값도 그 함수를 불러 얻은 것(이름 · 형을 지어내지 않음). 함수 형은 콜백(누름 · 입력), 이 장의 칸은 값 이름 앞에 접두를 붙여(cd1. …) 여러 벌을 싣는다. 콜백 중 frChatVals 밖(틀 renderVals)에서 만드는 것(cwDown · cwKey · closeChat)은 그림 값에 없어 예가 '함수(누름)'. 한 이름이 여러 목록에서 같이 쓰이는 것(r.* · a.*)은 처음 나온 줄에 뜻을 모아 적음.`, `<div style="display:flex;flex-direction:column;gap:18px">${specBody}</div>`));
cards.push(usesCard("15", "C-P03d", "채팅 칸 마크업은 틀(Full)의 한 구역이라 틀을 받는 모든 화면이 같은 원본을 쓴다."));

const H0 = parseInt(process.argv[3]) || 6000;
fs.writeFileSync(process.argv[2], page({
  title: "틀 부품 - 채팅", head: "틀 부품 · 채팅", H: H0, vals,
  sub: "화면 기본 틀(C-S03) 오른쪽의 채팅 칸. 항목(학생·수업·일정·재무)마다 스레드가 있고 모든 화면이 같은 칸을 쓴다. 헤드·보조창은 C-P03b, 상태 화면 공통 규격은 C-P13. 이 장은 부품 원본 project/Full.dc.html ▼틀:채팅 구역을 생성기(gen-p03d.cjs)가 읽어 그리며, 값은 Full 틀 코드(frChatVals)가 만든 그대로입니다. 손으로 그린 옛 판은 부품 보기 '이전' 탭.",
  secs: cards,
}));
console.log("ok", NAMES.length, "이름", miss.length, "뜻 미확인", Object.keys(vals).length, "값 벌");
