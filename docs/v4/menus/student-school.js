// 학생의 학적 — 딸린 목록(view/sub-list.js) 선언. 규칙은 여기 없다: 먼저 그리기 = hada-preview.js(서버 설계에서 만든 계산), 확정 = 창구.
//   schoolSub({ call 창구, STU 학생 줄(server/rows.mjs), schools() → 학교 전부 [{ id, name, kind, on }], goOf(메뉴, id) → 그 자료로 가는 자리 }) → { D 딸린 목록 선언, school(줄, 학교 이름) 정보 줄에서 학교를 고르면 학적도 먼저 그림 }
//   읽기 slice '학적목록'(학생id) · 고치기 edits · 새 줄 create · 지우기 trash(student_schools) · 되돌리기 schoolSyncUndo. 약속 = 서버 저장소 docs/화면-창구-연결.md 판 132 · 134
//   새 줄은 학교나 학교구분을 고르는 순간 저장 — 학교를 모르면 학교구분만(대표 261223). 학교를 고르면 학교구분은 그 학교의 것. 있는 줄에서는 같은 학교구분의 학교만
// 작동 원본: 서버 저장소 test/screen/v4-item.js · aside-window.html
import { cellText, say } from "../server/rows.mjs?v=3bd948ba";
import { shared, sideRows } from "../server/side-rows.mjs?v=3bd948ba";
import "../server/hada-preview.js?v=3bd948ba";

const PV = window.hadaPreview, LV = ["유치원/어린이집", "초등학교", "중학교", "고등학교"], TABLE = "student_schools";
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }), raw = (c) => (c && c.v != null && c.v !== "" ? c.v : null);
const isDay = (c) => c === "starts_on" || c === "ends_on", ym = (t) => (t ? t.slice(0, 7).replace("-", ".") : ""), day = (t) => (t ? t.replace(".", "-").slice(0, 7) + "-01" : null);
const COLS = [
  { key: "school_id", label: "학교", input: "고르기", kind: "학교" },
  { key: "level", label: "학교구분", input: "고르기", req: true },
  { key: "starts_on", label: "입학 달", input: "날짜", kind: "달", pair: { side: "시작", key: "ends_on" } },
  { key: "ends_on", label: "졸업 달", input: "날짜", kind: "달", pair: { side: "종료", key: "starts_on" } },
];
let made = 0;   /* 새 줄의 임시 열쇠 */
export function schoolSub({ call, STU, schools, goOf }) {
  const school = (id) => schools().find((x) => x.id === id) || {}, ON = new Map();
  const ask = (op) => Promise.resolve(call(op)).then((r) => r || { ok: false, why: "net" }, () => ({ ok: false, why: "net" }));
  function make(row) {
    const id = row.slice(4), REAL = new Map(); let S = [], D = [], now = null, draft = null;   /* S = 서버의 학적 · D = 화면에 그린 학적(먼저 바뀜) · now = 지금 학교 · draft = 아직 저장 안 된 새 줄 · REAL = 새 줄의 임시 열쇠 → 서버 열쇠 */
    const me = (name) => raw(STU.cell(row, name)), student = () => { const g = me("학년기준"); return { birth: me("생년월일"), birth_estimated: String(me("생년추정")) === "true", grade_from: g == null ? null : Number(g), school_id: me("학교id") }; };
    const side = sideRows({
      fetch: async () => { const r = await ask({ op: "slice", name: "학적목록", eq: { 학생id: id } }); return r.ok ? r.rows : null; },
      take(L) { S = L.map((x) => ({ id: x.row, level: cellText(x.cells["학교구분"]) || null, school_id: raw(x.cells["학교id"]), starts_on: raw(x.cells["시작달"]), ends_on: raw(x.cells["끝달"]) })).sort((x, y) => (x.id < y.id ? -1 : 1)); },
      reset() { now = me("학교id"); D = S.slice(); },
    });
    const show = (r, mine) => { now = r.school_id || null; D = r.rows.map((x) => (x.id ? x : Object.assign({}, x, { id: mine && x.school_id === mine.school_id ? mine.id : "tmp" + ++made }))); side.draw(); };
    const on = (x) => !x.ends_on || x.ends_on.slice(0, 7) > today().slice(0, 7), real = (k) => REAL.get(k) || k, of = (k) => (draft && k === draft.id ? draft : D.find((x) => x.id === k || x.id === real(k))) || {};
    /* 학교 이력 모습 하나(되돌리기의 앞뒤) */
    const snap = () => JSON.parse(JSON.stringify(Object.assign(student(), { rows: S })));
    /* 화면 먼저(op = hada-preview 의 history 말) → 창구로. send 는 차례가 왔을 때 물음(앞에 만든 줄의 서버 열쇠를 그때 앎) */
    function commit(op, send, done, run, mine) {
      show(PV.history(D, op, today(), now), mine);
      side.commit(run, { done, quiet: !done, turn: true, none: "바뀐 것이 없습니다",
        async run() {
          const q = send(); if (!q) return { ok: true, items: [], n: 0 };
          const before = snap(), r = await ask(q); if (r.ok && mine) REAL.set(mine.id, r.made[0].id); if (!r.ok && mine) draft = Object.assign(mine, { school_id: null, level: null });   /* 거절 = 창에 적은 것은 남겨 다시 고르게 */
          await STU.sync([row]); await side.read(); if (!r.ok) return { ok: false, why: say(r.why) };
          const after = snap(); return { ok: true, items: [{ id, before, after }], n: JSON.stringify(before) === JSON.stringify(after) ? 0 : 1 };
        },
        async back(items, rows, undo) { const r = await ask({ op: "schoolSyncUndo", items: undo ? items : items.map((x) => ({ id: x.id, before: x.after, after: x.before })) }); if (!r.ok) return { ok: false, why: say(r.why), net: r.why === "net" }; await STU.sync([row]); await side.again(); return { ok: true }; },
      });
    }
    const value = (k, c) => { const x = of(k)[c]; return isDay(c) ? ym(x) : x || ""; };
    const m = Object.assign({}, side, {
      now: (k) => (D.some((x) => x.id === k) ? k : real(k)), value,
      /* 높은 학교구분부터 · 다니는 줄 먼저 · 늦게 들어간 줄 먼저 */
      rows: () => D.slice().sort((a, b) => LV.indexOf(b.level) - LV.indexOf(a.level) || on(b) - on(a) || String(b.starts_on || "").localeCompare(String(a.starts_on || ""))).map((x) => x.id),
      line(k) { const x = of(k), a = ym(x.starts_on), b = ym(x.ends_on); return { t: school(x.school_id).name || "학교 모름", s: a || b ? (a || "모름") + " ~ " + (b || "모름") : "", c: x.level || "" }; },
      opts: (k, c) => (c === "level" ? LV.filter((z) => !of(k).school_id || z === of(k).level).map((z) => ({ v: z, t: z })) : c !== "school_id" ? null : schools().filter((z) => (z.on || z.id === of(k).school_id) && (!of(k).level || z.kind === of(k).level)).map((z) => ({ v: z.id, t: z.name, meta: z.kind, ...z.face }))),
      go: (k) => { const to = goOf("학교/학교 목록", of(k).school_id); return to && { label: "학교 페이지 열기", to }; },
      add() { draft = { id: "new" + ++made, level: null, school_id: null, starts_on: null, ends_on: null }; return draft.id; },
      change(k, c, v, run) {
        const to = isDay(c) ? day(v) : v || null;
        if (draft && k === draft.id) {
          draft[c] = to; if (!draft.school_id && !draft.level) return;
          const x = draft; draft = null; if (x.school_id) x.level = school(x.school_id).kind; const val = Object.assign({ student_id: id }, x.school_id ? { school_id: x.school_id } : { level: x.level }); ["starts_on", "ends_on"].forEach((q) => { if (x[q]) val[q] = x[q]; });
          return commit({ kind: "add", school_id: x.school_id, level: x.level, starts_on: x.starts_on, ends_on: x.ends_on }, () => ({ op: "create", items: [{ t: TABLE, values: val }] }), "학적을 추가했습니다", run, x);
        }
        if ((of(k)[c] || null) === to || (c === "level" && (!to || of(k).school_id))) return;   /* 학교가 있으면 학교구분은 학교를 따름 */
        commit({ kind: "edit", id: of(k).id, col: c, value: to, level: c === "school_id" ? school(to).kind : undefined }, () => { const x = S.find((y) => y.id === real(k)); return x && { op: "edits", items: [{ src: { t: TABLE, id: x.id, c }, value: to, expect: x[c] || null }] }; }, "", run);
      },
      leave(k) { const x = draft; if (!x || x.id !== k) return ""; draft = null; return x.starts_on || x.ends_on ? "학교나 학교구분을 골라야 추가됩니다" : ""; },
      drop: (k, run) => commit({ kind: "trash", id: of(k).id }, () => S.some((x) => x.id === real(k)) && { op: "trash", items: [{ t: TABLE, id: real(k) }] }, "학적을 휴지통으로 보냈습니다", run),
    });
    /* 정보 줄 · ⟳ · 되돌리기로 학생이 바뀌면 학적도 다시 */
    const off = STU.watch((rows) => { if (rows.includes(row) && side.state()) side.again(); });
    ON.set(row, (name) => { const z = schools().filter((x) => x.name === name); if (side.state() === "ok" && !side.busy()) show(PV.school(Object.assign(student(), { school_id: now }), z.length === 1 ? { id: z[0].id, level: z[0].kind } : null, D, today())); });
    m.stop = () => { off(); ON.delete(row); };
    return m;
  }
  return { D: { key: "학적", noun: "학적", cols: COLS, live: shared(make) }, school: (row, name) => { const f = ON.get(row); if (f) f(name); } };
}
