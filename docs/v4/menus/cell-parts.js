// 정보 묶음의 칸 격자 부품 — 서버 구성의 part 이름 → 칸 격자(cells/draw.js) 하나. 어느 op 로 읽고 쓰는지만 적는다.
//   cellParts({ call 창구, id(줄, 열) 서버가 준 값, sync(줄) 주인 줄을 다시 읽음, branch() 지금 관, lists(보기) → 읽어 둔 줄 }) → { 부품 이름: 딸린 목록 선언 }
//   newBlock({ call, branch, lists }, 클래스 id(없어도 됨) 처음부터 고른 것) → { part 아직 없는 시간의 학생 고르기(딸린 목록 선언), picked() → [수강 id] }
//   진도칸 = 교재 전체 분량만큼의 칸(progressCells · markProgressCells) · 루틴체크 = 그 출결의 학생이 할 루틴(lessonRoutines · saveRoutineChecks) · 블록학생 = 그 시간에 오는 학생을 클래스별로(보기 블록학생 · saveBlockStudents — 오늘부터). 클래스를 고르면 그 학생 모두, 학생을 고르면 그 학생의 클래스가 붙음
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 122(진도 칸) · 루틴 체크 · docs/결정/제품/같은시간-여러클래스-블록.md · 진도-칸-체크.md(학습활동이 체크한 칸은 그 학습기록에서 고침)
import { cellBoard } from "../cells/draw.js?v=46f36e14";
import { runs } from "../cells/logic.mjs?v=46f36e14";
import { dayOf, ymd } from "../core/span.mjs?v=46f36e14";
import { cellText, idsOf, say } from "../server/rows.mjs?v=46f36e14";
import { shared, sideRows } from "../server/side-rows.mjs?v=46f36e14";

const ON = "체크", BY = { "옮김": "옮겨 온 표기", "직접": "직접 표기" };
/* 숫자 + 단위: 3쪽 · P.3 · 3단원 */
const count = (n, u) => (/\.$/.test(u) ? u + n : n + u);
const sender = (call) => (op) => Promise.resolve(call(op)).then((r) => (r && r.ok ? r : { ok: false, why: say(r ? r.why : "net"), net: !r || r.why === "net" }), () => ({ ok: false, why: say("net"), net: true }));
const at = (x, k) => cellText(x.cells[k]), byName = (x, y) => x.localeCompare(y, "ko", { numeric: true }), NEED = "학생을 한 명 이상 골라 주세요 · 이 시간을 없애려면 시간표를 삭제해 주세요";
/* 그날 다니는 수강 — 그 관의 클래스만. list = [{ k 수강 id, name 학생, cls 클래스 id, free 시간 없음 }] · cls = Map(클래스 id → 고르기 선택지) */
const enrolls = (send, lists, face) => async (day, branch) => {
  const r = await send({ op: "slice", name: "수강목록" }); if (!r.ok) return null; const cls = new Map(lists("클래스목록").filter((x) => at(x, "관id") === branch).map((x) => [x.row, Object.assign({ v: x.row, t: at(x, "이름") }, face("클래스목록", x))]));
  return { cls, list: r.rows.map((x) => ({ k: at(x, "수강id"), name: at(x, "학생"), cls: at(x, "클래스id"), end: dayOf(at(x, "끝")), free: at(x, "시간없음") === "true" })).filter((x) => cls.has(x.cls) && (!x.end || x.end >= day)) };
};
/* 클래스별로 묶은 학생 체크(있는 시간 · 새 시간 공통): R = 위의 답 + { on 고른 수강 id 들, seen 고르지 않았어도 보일 수강 id 들(열 때 있던 학생 · 방금 찾아 고른 학생), own 먼저 놓을 클래스 id 들, lock } */
const WHO = {
  ways: [ON], ph: "클래스 또는 학생 추가", none: () => "클래스를 고르면 그 학생이 모두, 학생을 고르면 그 학생의 클래스가 붙습니다",
  empty: (R) => (!R || R.list.length ? "" : "수강 중인 학생이 없습니다 · 학생 보조창의 수강 탭에서 먼저 추가해 주세요"),
  cells: (R) => R.list.filter((x) => R.on.has(x.k) || R.seen.has(x.k))   /* 처음에는 이 시간의 학생만(대표 261224), 나머지는 찾아서 */.sort((x, y) => (R.own ? R.own.has(y.cls) - R.own.has(x.cls) : 0) || byName(R.cls.get(x.cls).t, R.cls.get(y.cls).t) || byName(x.cls, y.cls) || byName(x.name, y.name)).map((x) => ({ k: x.k, t: "", g: x.cls, head: R.cls.get(x.cls), all: R.list.filter((y) => y.cls === x.cls).length, name: x.name + (x.free ? " · 시간 없음" : ""), state: R.on.has(x.k) ? ON : "", tip: x.name, lock: R.lock || "" })),
  say: (R, D) => D.filter((c) => c.state).length + "명",
  adds: (R, D) => { const on = new Set(D.filter((c) => c.state).map((c) => c.k)), L = R.list.filter((x) => !on.has(x.k)); return [...R.cls.values()].map((c) => Object.assign({ n: L.filter((x) => x.cls === c.v).length }, c)).filter((c) => c.n).sort((x, y) => byName(x.t, y.t)).map((c) => Object.assign(c, { group: "클래스", meta: c.n + "명" })).concat(L.sort((x, y) => byName(x.name, y.name)).map((x) => ({ v: x.k, t: x.name, c: R.cls.get(x.cls).c, mark: R.cls.get(x.cls).mark, group: "학생", meta: R.cls.get(x.cls).t })   /* 이름이 같아도 어느 클래스인지 아이콘 · 색으로(대표 261224) */)); },
  /* 고른 것이 보이게 하고 → 켤 수강 id 들 */
  took(R, v) { const L = R.list.filter((x) => x.cls === v || x.k === v); L.forEach((x) => R.seen.add(x.k)); return L.map((x) => x.k); },
};
/* 칸들을 다시 셈 — 이미 켠 것은 그대로 */
const regrow = (K, R, D) => { const was = new Map(D.map((c) => [c.k, c.state])); return K.cells(R).map((c) => (was.has(c.k) ? Object.assign(c, { state: was.get(c.k) }) : c)); };
const edits = (D, ks) => D.filter((c) => ks.includes(c.k) && c.state !== ON).map((c) => ({ k: c.k, was: c.state, v: ON }));
const apply = (D, E) => { const V = new Map(E.map((x) => [x.k, x.v])); return D.map((c) => (V.has(c.k) ? Object.assign({}, c, { state: V.get(c.k) }) : c)); };
export function newBlock({ call, branch, lists, face }, cls) {
  const read = enrolls(sender(call), lists, face); let D = [];
  const make = () => {
    let R = null; const m = sideRows({ fetch: () => read(ymd(new Date()), branch()), take(r) { R = Object.assign(r, { on: new Set(cls ? r.list.filter((x) => x.cls === cls).map((x) => x.k) : []), seen: new Set(cls ? r.list.filter((x) => x.cls === cls).map((x) => x.k) : []) }); }, reset() { D = WHO.cells(R); } });
    return Object.assign(m, { ways: WHO.ways, cells: () => D, say: () => WHO.say(R, D), none: WHO.none, set(E) { D = apply(D, E); m.draw(); }, adds: { ph: WHO.ph, empty: () => WHO.empty(R), opts: () => (R ? WHO.adds(R, D) : []), pick(v) { const ks = WHO.took(R, v); D = regrow(WHO, R, D); m.set(edits(D, ks)); } } });
  };
  return { part: { key: "새 시간의 학생", title: "학생", live: shared(make), draw(host, o) { return cellBoard(host, this, o); } }, picked: () => D.filter((c) => c.state).map((c) => c.k) };
}
export function cellParts({ call, id, sync, branch, lists, face }) {
  const send = sender(call), enrolled = enrolls(send, lists, face);
  /* K = { read(줄) → 답 또는 null, cells(답) → [칸], ways, say(답, 칸들), none(답), put([{ k, v }], 줄, 답) → Promise } */
  const part = (key, title, K) => {
    const make = (row) => {
      let R = null, D = []; const side = sideRows({ fetch: () => K.read(row, R), take(r) { R = r; }, reset() { D = K.cells(R); } });
      const put = async (E, k) => { const r = await K.put(E.map((x) => ({ k: x.k, v: x[k] })), row, R); await side.read(); if (r.ok) sync(row); return r; };
      return Object.assign(side, { ways: K.ways, cells: () => D, say: () => K.say(R, D), none: () => K.none(R),
        set(E, run) {
          const v = E[0].v; D = apply(D, E);
          side.commit(run, { done: (E.length === 1 && D.find((c) => c.k === E[0].k).name || E.length + (K.unit || "칸")) + " " + (K.word ? K.word[v ? 0 : 1] : v || "풀기"), turn: true, run: async () => { const r = await put(E, "v"); return r.ok ? { ok: true, items: E, n: 1 } : r; }, back: (items, rows, undo) => put(items, undo ? "was" : "v").then((r) => { side.again(); return r; }) });
        } }, K.adds && { adds: { ph: K.ph, empty: () => (K.empty ? K.empty(R) : ""), opts: () => (R ? K.adds(R, D) : []), pick(v, run) { const ks = K.took(R, v); D = regrow(K, R, D); const E = edits(D, ks); if (R.lock) side.draw(); else if (E.length) side.set(E, run); } } });
    };
    const D = { key, title, noun: title, cols: [], live: shared(make) }; return Object.assign(D, { draw(host, o) { return cellBoard(host, this, o); } });
  };
  return {
    "진도칸": part("진도칸", "진도 칸", {
      ways: [ON, "진행 중"], read: (row) => send({ op: "progressCells", progress: row.slice(4) }).then((r) => (r.ok ? r : null)),
      cells: (R) => R.cells.map((c) => { const u = R.book.unit || "단원", mine = c.by === "학습활동"; return { k: c.no, t: String(c.no), name: c.name || "", state: c.state || "", tip: [count(c.no, u), c.name, c.state || "빈 칸", c.date && c.date.replace(/-/g, "."), mine ? "학습활동" : BY[c.by]].filter(Boolean).join(" · "), lock: mine && c.state === ON ? "학습활동이 체크한 칸입니다 · 그 학습기록에서 고쳐 주세요" : "" }; }),
      say(R, D) { const n = D.filter((c) => c.state === ON).length, w = D.filter((c) => c.state && c.state !== ON).length; return "체크 " + n + "/" + D.length + (w ? " · 진행 중 " + w : "") + " · 진도율 " + Math.round((n / D.length) * 100) + "%"; },
      none: () => "전체 분량이 없는 교재입니다 · 라이브러리에서 전체 분량을 먼저 적어 주세요",
      async put(E, row) { for (const x of runs(E)) { const r = await send({ op: "markProgressCells", progress: row.slice(4), from: x.from, to: x.to, state: x.v }); if (!r.ok) return r; } return { ok: true }; },
    }),
    "루틴체크": part("루틴체크", "루틴", {
      ways: [ON], read: (row) => send({ op: "lessonRoutines", lesson: id(row, "수업id") }).then((r) => (r.ok ? r.rows.find((x) => x.attendance === row.slice(4)) || { routines: [] } : null)),
      cells: (R) => R.routines.map((x) => ({ k: x.id, t: "", name: x.name, state: x.done ? ON : "", tip: x.name, lock: "" })),
      say: (R, D) => D.filter((c) => c.state).length + "/" + D.length, none: () => "이 클래스에 루틴이 없습니다",
      put(E, row, R) { const V = new Map(E.map((x) => [x.k, x.v])), done = R.routines.filter((x) => (V.has(x.id) ? V.get(x.id) : x.done)).map((x) => x.id); return send({ op: "saveRoutineChecks", lesson: id(row, "수업id"), marks: { [row.slice(4)]: done } }); },
    }),
    "블록학생": part("블록학생", "학생", Object.assign({}, WHO, {
      word: ["넣음", "뺌"], unit: "명",
      async read(row, was) {
        const day = [ymd(new Date()), dayOf(id(row, "적용시작"))].sort().pop(), [a, b] = await Promise.all([enrolled(day, id(row, "관id") || branch()), send({ op: "slice", name: "블록학생", eq: { "시간표id": row.slice(4) } })]); if (!a || !b.ok) return null;   /* 아직 시작하지 않은 시간은 시작하는 날의 학생 */
        const on = b.rows.filter((x) => !at(x, "연결끝") || dayOf(at(x, "연결끝")) >= day), has = new Set(on.map((x) => at(x, "수강id")));
        return Object.assign(a, { day, on: has, first: was ? was.first : has, seen: new Set(was ? was.first : has) /* 뺀 학생은 닫을 때까지 빈 칸으로 남아 다시 켤 수 있음 */, own: was ? was.own : new Set(idsOf(id(row, "클래스ids"))) /* 고르는 동안 묶음의 자리가 움직이지 않게 처음 것 그대로 */, lock: on.some((x) => at(x, "연결끝") || dayOf(at(x, "연결시작")) > day) ? "시작일 · 종료일이 따로 정해진 학생이 있는 시간입니다 · 수강학생의 시간에서 바꿔 주세요" : "" });
      },
      put(E, row, R) { const on = new Set(R.on); E.forEach((x) => (x.v ? on.add(x.k) : on.delete(x.k))); return on.size ? send({ op: "saveBlockStudents", timetable: row.slice(4), enrollments: [...on], from: R.day }) : Promise.resolve({ ok: false, why: NEED }); },
    })),
  };
}
