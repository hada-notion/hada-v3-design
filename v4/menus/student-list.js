// 학생 › 학생 목록 — 보기 묶음(view/set.js)에 넘기는 명세 한 장. 화면 코드는 없다(틀 · 표 · 보조창 · 개별 페이지는 묶음 몫).
//   줄 = 서버가 준 학생 줄 전부(탭 구분 없이 전체) · 열 = 서버가 준 칸 전부(서버 차례 그대로) · 칸 값은 글 그대로 · 입력기는 모두 글
//   읽기: SRV.call({ op: 'slice', name: '학생목록' }) 하나. 저장(save)은 지금 화면 값만 바꾼다 — 서버에 쓰지 않는다.
// 원본: tools/srv-stu.js(학생목록 조각 · 이름 칸 = '이름') · tools/srv-rows.js(srvLoad · srvT 칸 → 글 · srvSay 못 읽은 까닭 문구 · 줄 열쇠 'srv:' + 줄 id) · tools/menus/stu.js(열 이름표)
import { SRV } from "../server/server.js";
import { MENU } from "../values/menu.js";

const GROUP = "학생", TITLE = "학생 목록";
/* 서버 칸 이름 → 열 이름표(화면에 보이는 이름이 서버 이름과 다른 칸만) */
const LABEL = { "학생번호": "학생 연락처", "보호자번호": "보호자 연락처", "문의경로": "문의 경로", "희망시작일": "희망 시작일", "메모": "특이사항", "수강생번호": "학생 번호" };
/* 열마다 입력기 — 이름이 없는 열은 글. 입력기를 바꿀 때는 여기 한 줄: 예) "학생번호": { input: "글", kind: "전화" } */
const INPUT = {};
const NAME = "이름";

/* 서버 칸 → 글(tools/srv-rows.js srvT): 여러 값은 쉼표로 한 줄, 묶음 값은 읽을 수 있는 한 줄 */
const one = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
const cellText = (c) => (!c ? "" : c.many ? (c.items || []).map((x) => one(x.text != null ? x.text : x.v)).filter((x) => x !== "").join(", ") : one(c.text != null ? c.text : c.v));
const say = (why) => (why === "net" ? "연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요." : why || "처리하지 못했습니다. 다시 시도해 주세요.");

const D = new Map();   /* 줄 열쇠 → { 칸 이름: 글 } — 화면 값 한 곳(표 · 보조창 · 개별 페이지가 같이 봄) */
const val = (row, col) => { const r = D.get(row); return r && r[col] != null ? r[col] : ""; };
function load() {
  return SRV.call({ op: "slice", name: "학생목록" }).then((r) => {
    if (!r || !r.ok) return { ok: false, why: say(r && r.why) };
    const names = []; D.clear();
    (r.rows || []).forEach((x) => { const o = {}; Object.keys(x.cells || {}).forEach((k) => { if (!names.includes(k)) names.push(k); o[k] = cellText(x.cells[k]); }); D.set("srv:" + x.row, o); });
    const cols = names.map((k) => Object.assign({ key: k, label: LABEL[k] || k, input: "글", kind: "글", lead: k === NAME, pinned: k === NAME }, INPUT[k]));
    return { ok: true, rows: [...D.keys()], cols };
  }, () => ({ ok: false, why: say("net") }));
}
const icon = MENU.find((g) => g[0] === GROUP)[1].find((m) => m[0] === TITLE)[1];
export const studentList = {
  group: GROUP, title: TITLE, icon, tone: ["파랑-1", "파랑-7-2"], add: "학생 추가", noun: "학생",
  tabs: [{ label: "전체", icon: "table" }],
  load, text: val, value: val,
  save: (row, col, v) => { const r = D.get(row); if (r) r[col] = v; },
  rowTitle: (row) => val(row, NAME), rowSub: () => "",
  item: { tabs: [{ label: "정보", icon: "doc" }] },
};
