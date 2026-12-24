// 학교 › 시험성적의 시험표 — 줄 하나 = 학교 × 학년 × 회차(학사일정의 시험에서 저절로), 보조창 = 응시 학생 × 과목에 점수 · 등급 적기
//   examList(m 메뉴 구성, { call 창구 }) → 명세(server-list.js 와 같은 꼴). 줄 열쇠 = 'exam:학사일정/학년'
//   어떤 시험 · 누가 응시하는가는 서버가 셈(schoolExams · examTakers) — 화면은 만들지 않고 점수만 적음(saveSchoolScore)
// 정한 것: 서버 저장소 docs/결정/db/학교시험-자동-생성.md(대표 261209) · 등급은 1~5(대표 261209)
import { ymd } from "../core/span.mjs?v=6762b918";
import { css, put, style } from "../core/dom.js?v=6762b918";
import { fillBoard } from "../cross/fill.js?v=6762b918";
import { seg, segCss } from "../page/seg.js?v=6762b918";
import { BRANCH } from "../server/branch.js?v=6762b918";
import { say } from "../server/rows.mjs?v=6762b918";
import { cuts } from "./fields.mjs?v=6762b918";

const examCss = css`
.ex-h{display:flex;align-items:center;justify-content:space-between;gap:var(--간격-기본);padding:var(--간격-묶음) 0 var(--간격-기본);color:var(--회색-6)}
`;
const RO = "시험은 학사일정에서 저절로 만들어집니다 · 점수는 보조창에서 적어 주세요", TONE = ["강조-연함", "강조-진함"], STATE = [["예정", "회색"], ["입력 대기", "주황"], ["입력 완료", "초록"]], KINDS = [["지필고사", "파랑"], ["모의고사", "보라"]];
const COLS = [["제목", "시험", "글", { lead: true, pinned: true }], ["종류", "종류", "고르기"], ["학교", "학교", "글"], ["학년", "학년", "글"], ["시작", "시작일", "날짜"], ["끝", "종료일", "날짜"], ["과목", "과목", "글"], ["응시", "응시", "글", { unit: "명", align: "right" }], ["입력", "입력", "글", { align: "right" }], ["상태", "상태", "고르기"]];
/* 학년도 = 3월 ~ 다음 해 2월 */
const term = (d) => { const y = +d.slice(0, 4) - (+d.slice(5, 7) < 3 ? 1 : 0); return { from: y + "-03-01", to: ymd(new Date(y + 1, 2, 0)) }; }, dot = (d) => (d || "").replace(/-/g, "."), step = (g) => String(g || "").replace(/\D/g, "");
export function examList(m, { call }) {
  let M = new Map(); const branch = () => ((((window.hadaMe || {}).branches || [])[BRANCH.cur()]) || {}).id, send = (op) => Promise.resolve(call(Object.assign({ branch: branch() }, op))).then((r) => (r && r.ok ? r : { ok: false, why: say(r ? r.why : "net") }), () => ({ ok: false, why: say("net") }));
  async function load() {
    if (BRANCH.isAll()) { M = new Map(); return { ok: true, rows: [], cols: [] }; }
    const now = ymd(new Date()), r = await send(Object.assign({ op: "schoolExams" }, term(now))); if (!r.ok) return r; const G = new Map();
    r.rows.forEach((x) => { const k = "exam:" + x.event_id + "/" + x.grade_id; G.set(k, (G.get(k) || []).concat(x)); });
    M = new Map([...G].map(([k, L]) => { const x = L[0], all = L.reduce((a, q) => a + q.takers, 0), done = L.reduce((a, q) => a + q.scored, 0);
      return [k, { L, 제목: x.year + "학년도 " + x.round, 종류: x.kind, 학교: x.school, 학년: x.grade, 시작: dot(x.starts_on), 끝: x.ends_on === x.starts_on ? "" : dot(x.ends_on), 과목: L.map((q) => q.area).join(", "), 응시: String(Math.max(...L.map((q) => q.takers))), 입력: done + "/" + all, 상태: STATE[x.starts_on > now ? 0 : all && done >= all ? 2 : 1][0] }]; }));
    const opts = { 종류: KINDS, 상태: STATE }; return { ok: true, rows: [...M.keys()], cols: COLS.map(([key, label, input, x]) => Object.assign({ key, label, input, ro: RO }, input === "날짜" && { kind: "날짜" }, x, opts[key] && { opts: opts[key].map(([v, c]) => ({ v, t: v, c })) })) };
  }
  const text = (row, k) => (M.has(row) ? M.get(row)[k] : "");
  /* 응시 학생 × 과목. 과목마다 응시 학생을 읽어 한 표로 */
  const panel = { key: "점수", title: "", draw(host, o) {
    style(segCss); style(examCss); const L = M.get(o.row).L; let what = "score", V = new Map(), names = [], dead = false; const key = (s, a) => s + "|" + a;
    host.innerHTML = '<div class="ex-h"></div><div data-part="응시 학생"></div>'; const [head, body] = host.children;
    const show = (x) => (x == null ? "" : what === "score" ? (x.score == null ? "" : String(+x.score)) : step(x.grade_rank));
    const top = (t) => put(head, "<span>" + t + "</span>" + seg({ label: "적을 것", list: [["score", "점수"], ["grade_rank", "등급"]], cur: what, act: "data-ex" }));
    async function read() {
      const R = await Promise.all(L.map((q) => send({ op: "examTakers", event: q.event_id, grade: q.grade_id, area: q.area_id }))); if (dead) return; const no = R.find((r) => !r.ok); if (no) return top(no.why);
      V = new Map(); const N = new Map(); R.forEach((r, i) => r.rows.forEach((x) => { N.set(x.student_id, x.name); V.set(key(x.student_id, L[i].area_id), x); })); names = [...N].map(([k, t]) => ({ k, t })).sort((a, b) => a.t.localeCompare(b.t, "ko")); top(names.length ? "응시 " + names.length + "명" : "응시하는 학생이 없습니다"); B.draw();
    }
    const write = async (s, a, v) => { const x = V.get(key(s, a)), r = await send({ op: "saveSchoolScore", student: s, event: L[0].event_id, area: a, [v.k]: v.v }); if (r.ok && x) x[v.k] = v.v; if (!dead) B.draw(); return r; };
    const B = fillBoard(body, { name: "응시 학생 점수", corner: "학생", ys: () => names, xs: () => (names.length ? L.map((q) => ({ k: q.area_id, t: q.area })) : []), text: (s, a) => show(V.get(key(s, a))), lock: (s, a) => (V.has(key(s, a)) ? "" : "이 과목을 듣지 않는 학생입니다"), notice: o.notice,
      input: () => ({ kind: "숫자", neg: false, hint: what === "score" ? "점수" : "1~5" }),
      put(s, a, t) {
        const k = what, x = V.get(key(s, a)), was = x[k], v = t === "" ? null : k === "score" ? Number(t) : t + "등급"; if (k === "grade_rank" && t !== "" && !/^[1-5]$/.test(t)) return o.notice("등급은 1부터 5까지 적어 주세요"); if (k === "score" && v < 0) return o.notice("점수는 0부터 적어 주세요");
        x[k] = v; o.run({ key: "score", quiet: true, turn: true, more: true, run: async () => { const r = await write(s, a, { k, v }); if (!r.ok) { x[k] = was; B.draw(); } return r.ok ? { ok: true, n: 1, items: [] } : r; }, back: (items, rows, undo) => write(s, a, { k, v: undo ? was : v }).then((r) => (r.ok ? { ok: true, n: 1, items: [] } : r)) });
      } });
    head.addEventListener("click", (e) => { const b = e.target.closest("[data-ex]"); if (!b || !names.length) return; what = b.dataset.k; top("응시 " + names.length + "명"); B.draw(); });
    top(""); read(); return { editing: B.editing, destroy() { dead = true; B.destroy(); } };
  } };
  const info = { groups: [{ title: "", cols: ["시작", "끝"], subs: [panel] }], hide: COLS.map((c) => c[0]).filter((k) => !["시작", "끝"].includes(k)), acts: {} }, tone = m.tone || TONE;
  return {
    key: m.key, title: m.name, icon: m.icon, tone, noun: "시험", unit: "개", load, text, value: text, save: () => Promise.resolve({ ok: true }), views: ["표"], sort: m.sort || [{ col: "시작" }], help: m.help,
    empty: BRANCH.isAll() ? "관을 하나 골라 주세요" : m.empty || "이번 학년도에 시험이 없습니다 · 학사일정에 시험을 넣으면 저절로 생깁니다", todo: m.todo, cuts: cuts(m).map((c) => Object.assign({ icon: "table" }, c)), tabs: [{ key: "list", label: m.name, icon: "table" }],
    rowTitle: (row) => text(row, "제목"), rowSub: (row) => [text(row, "학교"), text(row, "학년")].join(" · "), rowState: (row) => { const s = STATE.find(([t]) => t === text(row, "상태")); return s ? { t: s[0], c: s[1] } : null; }, rowIcon: () => ({ icon: m.icon, tone }), expand: () => false, aside: info, item: Object.assign({ tabs: [] }, info),
  };
}
