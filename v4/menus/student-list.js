// 학생 › 학생 목록 — 보기 묶음(view/set.js)에 넘기는 명세 한 장. 화면 코드는 없다(틀 · 표 · 보조창 · 개별 페이지는 묶음 몫).
//   줄 = 서버가 준 학생 줄 전부(탭 구분 없이 전체) · 열 = 아래 COLS 에 적힌 칸만(서버 차례 그대로). 적히지 않은 칸(숨김 · 안 씀 · 서버 내부 값)은 열에 없다 — 대표 261222
//   읽기: SRV.call slice 셋 — '학생목록'(줄) · '옵션항목'(성별 gender · 문의 경로 inquiry_source 의 값 · 색 · 순서 · 사용) · '학교목록'(학교 고르기). 저장(save)은 지금 화면 값만 바꾼다 — 서버에 쓰지 않는다.
// 원본: tools/srv-stu.js(학생목록 조각 · 이름 칸 = '이름' · 문의일 = 이 기기 시각으로) · tools/srv-rows.js(srvLoad · srvT 칸 → 글 · srvSay 못 읽은 까닭 문구 · 줄 열쇠 'srv:' + 줄 id) · tools/menus/stu.js(열 이름표)
import { SRV } from "../server/server.js";
import { MENU } from "../values/menu.js";
import { toneOf } from "../inputs/pick-board/draw.js";

const GROUP = "학생", TITLE = "학생 목록", NAME = "이름";
const AUTO = "자동으로 정해지는 값이라 여기서 바꿀 수 없습니다", GUARD = "보호자 정보는 여기서 바꿀 수 없습니다";
const OPT = { gender: [], inquiry_source: [], school: [] };   /* 고르기 판 선택지 — 읽을 때마다 서버 값으로 채움 */
const auto = (label) => ({ label, ro: AUTO, roKind: "자동" }), guard = (label) => ({ label, ro: GUARD });
/* 보이는 열: 서버 칸 이름 → 열 선언(이름표 · 입력기 · 입력기에 넘길 값). 입력기를 바꿀 때는 여기 한 줄 */
const COLS = {
  "이름": { label: "이름", lead: true, pinned: true },
  "상태": auto("상태"),
  "생년월일": { label: "생년월일", input: "날짜", kind: "날짜", as: "day" },
  "문의일": { label: "문의 일시", input: "날짜", kind: "날짜시각", as: "stamp", w: 180 },
  "학생번호": { label: "학생 연락처", kind: "전화" },
  "보류": { label: "등록 보류", make: false, input: "체크", as: "bool" },
  "보호자관계": guard("보호자 관계"), "보호자이름": guard("보호자 이름"), "보호자번호": guard("보호자 연락처"),
  "학교": { label: "학교", input: "고르기", kind: "학교", opts: () => OPT.school },
  "학년": auto("학년"),
  "성별": { label: "성별", input: "고르기", opts: () => OPT.gender },
  "주소": { label: "주소" },
  "문의경로": { label: "문의 경로", input: "고르기", opts: () => OPT.inquiry_source, find: true, add: (t) => { OPT.inquiry_source.push({ v: t, t }); } },
  "수강생번호": auto("학생 번호"), "형제": auto("형제"), "남은보강": auto("남은 보강"),
  "보호자메모": guard("보호자 메모"),
};

/* 서버 칸 → 글(tools/srv-rows.js srvT): 여러 값은 쉼표로 한 줄, 묶음 값은 읽을 수 있는 한 줄 */
const one = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
const cellText = (c) => (!c ? "" : c.many ? (c.items || []).map((x) => one(x.text != null ? x.text : x.v)).filter((x) => x !== "").join(", ") : one(c.text != null ? c.text : c.v));
const say = (why) => (why === "net" ? "연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요." : why || "처리하지 못했습니다. 다시 시도해 주세요.");
/* 서버 날짜 → 날짜 판의 값 글: '2012-12-15' → '2012.12.15' · 때(시각 + 시간대) → 이 기기 시각 '2026.11.20 10:30' */
const p2 = (n) => String(n).padStart(2, "0");
const AS = {
  bool: (t) => t === "true",
  day: (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); return m ? m[1] + "." + m[2] + "." + m[3] : t; },
  stamp: (t) => { const d = new Date(t.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")); return isNaN(d) ? t : d.getFullYear() + "." + p2(d.getMonth() + 1) + "." + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()); },
};

const EST = new Set(), REST = new Set();   /* 추정 값인 칸(줄 열쇠|칸 이름) · 휴원 중인 줄 */
let made = 0;   /* 이 화면에서 추가한 줄 수(줄 열쇠용) */
const D = new Map();   /* 줄 열쇠 → { 칸 이름: 글 } — 화면 값 한 곳(표 · 보조창 · 개별 페이지가 같이 봄) */
const val = (row, col) => { const r = D.get(row); return r && r[col] != null ? r[col] : ""; };
const slice = (name) => SRV.call({ op: "slice", name });
const cells = (r) => (r && r.ok ? r.rows || [] : []).map((x) => x.cells || {});
/* 옵션 목록 하나: 쓰는 값만 · 순서대로 · 색은 이름 그대로(칩 색은 입력기가 정함) */
const optsOf = (L, key) => L.filter((c) => cellText(c["목록"]) === key && cellText(c["사용"]) !== "false").sort((a, b) => Number(cellText(a["순서"])) - Number(cellText(b["순서"]))).map((c) => ({ v: cellText(c["값"]), t: cellText(c["값"]), c: cellText(c["색"]) }));
function load() {
  return Promise.all([slice("학생목록"), slice("옵션항목"), slice("학교목록")]).then(([r, o, sc]) => {
    if (!r || !r.ok) return { ok: false, why: say(r && r.why) };
    const L = cells(o);
    OPT.gender = optsOf(L, "gender"); OPT.inquiry_source = optsOf(L, "inquiry_source");
    OPT.school = cells(sc).filter((c) => cellText(c["사용"]) !== "false").map((c) => ({ v: cellText(c["이름"]), t: cellText(c["이름"]), meta: cellText(c["학교구분"]) }));
    const names = []; D.clear(); EST.clear(); REST.clear();
    (r.rows || []).forEach((x) => { const row = {}, key = "srv:" + x.row, C = x.cells || {};
      Object.keys(C).forEach((k) => { if (k.endsWith("추정") && cellText(C[k]) === "true") EST.add(key + "|" + k.slice(0, -2)); });
      if (cellText(C["휴원중"]).split(", ").includes("true")) REST.add(key); Object.keys(x.cells || {}).forEach((k) => { const c = COLS[k]; if (!c) return; if (!names.includes(k)) names.push(k); const t = cellText(x.cells[k]); row[k] = t && c.as ? AS[c.as](t) : t; }); D.set("srv:" + x.row, row); });
    const cols = (names.length ? names : Object.keys(COLS)).map((k) => Object.assign({ key: k, input: "글" }, COLS[k]));
    return { ok: true, rows: [...D.keys()], cols };
  }, () => ({ ok: false, why: say("net") }));
}
/* 줄 아이콘: 모양 = 이 메뉴 아이콘 · 색 = 상태 색(학생 줄만 상태 색 — 서버 저장소 docs/결정/화면/줄-아이콘.md · 학생-메뉴-한-곳.md 상태 색). 원본 tools/menus/parts/val-lib.js STUK · STONE */
const STATE_TONE = { "신규문의": "노랑", "등록보류": "회색", "등록예정": "초록", "등록": "파랑", "퇴원": "빨강" };
const rowIcon = (row) => { const st = val(row, "상태"); return { icon, tone: toneOf(REST.has(row) ? "회색" : STATE_TONE[st.endsWith(" 등록") ? "등록" : st]) }; };   /* 휴원 중 = 회색 · 다른 관에만 다니는 '‹관› 등록' = 등록과 같은 파랑(대표 261222) */
/* 추정 값(서버 칸 '<칸>추정' = "true"): 생년월일은 연도만 보인다(서버는 그 해 1월 1일로 둠) */
const est = (row, col) => (EST.has(row + "|" + col) ? (col === "생년월일" ? val(row, col).slice(0, 4) : val(row, col)) : "");
const icon = MENU.find((g) => g[0] === GROUP)[1].find((m) => m[0] === TITLE)[1];
export const studentList = {
  group: GROUP, title: TITLE, icon, tone: ["파랑-1", "파랑-7-2"], noun: "학생",
  tabs: [{ label: "전체", icon: "table" }],
  load, text: val, value: val,
  save: (row, col, v) => { const r = D.get(row); if (r) { r[col] = v; EST.delete(row + "|" + col); } },   /* 고친 값은 추정이 아니다 */
  make: { need: [NAME], add: (v) => { const row = "new:" + (++made); D.set(row, Object.assign({ "상태": "신규문의", "문의일": AS.stamp(new Date().toISOString()) }, v)); return row; } },   /* 새 학생 = 신규문의 · 문의 일시를 비우면 지금(서버 규칙과 같게) — 화면 값만 */
  drop: { label: "삭제", sub: "휴지통으로", done: "휴지통으로 이동했습니다" },   /* 화면에서만 빠짐 */
  rowTitle: (row) => val(row, NAME), rowSub: () => "", rowIcon, est,
  item: { tabs: [{ label: "정보", icon: "doc" }] },
};
