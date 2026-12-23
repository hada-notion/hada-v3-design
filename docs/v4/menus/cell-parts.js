// 정보 묶음의 칸 격자 부품 — 서버 구성의 part 이름 → 칸 격자(cells/draw.js) 하나. 어느 op 로 읽고 쓰는지만 적는다.
//   cellParts({ call 창구, id(줄, 열) 서버가 준 값, sync(줄) 주인 줄을 다시 읽음 }) → { 부품 이름: 딸린 목록 선언 }
//   진도칸 = 교재 전체 분량만큼의 칸(progressCells · markProgressCells) · 루틴체크 = 그 출결의 학생이 할 루틴(lessonRoutines · saveRoutineChecks) · 블록학생 = 그 시간에 오는 학생(보기 블록학생 · saveBlockStudents — 오늘부터)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 122(진도 칸) · 루틴 체크 · docs/결정/제품/진도-칸-체크.md(학습활동이 체크한 칸은 그 학습기록에서 고침)
import { cellBoard } from "../cells/draw.js?v=a00723db";
import { runs } from "../cells/logic.mjs?v=a00723db";
import { ymd } from "../core/span.mjs?v=a00723db";
import { cellText, say } from "../server/rows.mjs?v=a00723db";
import { shared, sideRows } from "../server/side-rows.mjs?v=a00723db";

const ON = "체크", BY = { "옮김": "옮겨 온 표기", "직접": "직접 표기" };
/* 숫자 + 단위: 3쪽 · P.3 · 3단원 */
const count = (n, u) => (/\.$/.test(u) ? u + n : n + u);
export function cellParts({ call, id, sync }) {
  const send = (op) => Promise.resolve(call(op)).then((r) => (r && r.ok ? r : { ok: false, why: say(r ? r.why : "net"), net: !r || r.why === "net" }), () => ({ ok: false, why: say("net"), net: true }));
  /* K = { read(줄) → 답 또는 null, cells(답) → [칸], ways, say(답, 칸들), none(답), put([{ k, v }], 줄, 답) → Promise } */
  const part = (key, title, K) => {
    const make = (row) => {
      let R = null, D = []; const side = sideRows({ fetch: () => K.read(row), take(r) { R = r; }, reset() { D = K.cells(R); } });
      const put = async (E, k) => { const r = await K.put(E.map((x) => ({ k: x.k, v: x[k] })), row, R); await side.read(); if (r.ok) sync(row); return r; };
      return Object.assign(side, { ways: K.ways, cells: () => D, say: () => K.say(R, D), none: () => K.none(R),
        set(E, run) {
          const V = new Map(E.map((x) => [x.k, x.v])), v = E[0].v; D = D.map((c) => (V.has(c.k) ? Object.assign({}, c, { state: V.get(c.k) }) : c));
          side.commit(run, { done: (E.length === 1 && D.find((c) => c.k === E[0].k).name || E.length + "칸") + " " + (K.word ? K.word[v ? 0 : 1] : v || "풀기"), turn: true, run: async () => { const r = await put(E, "v"); return r.ok ? { ok: true, items: E, n: 1 } : r; }, back: (items, rows, undo) => put(items, undo ? "was" : "v").then((r) => { side.again(); return r; }) });
        } });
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
    "블록학생": part("블록학생", "학생", {
      ways: [ON], word: ["넣음", "뺌"],
      async read(row) {
        const [a, b] = await Promise.all([send({ op: "slice", name: "수강목록" }), send({ op: "slice", name: "블록학생", eq: { "시간표id": row.slice(4) } })]); if (!a.ok || !b.ok) return null;
        const day = ymd(new Date()), at = (x, k) => cellText(x.cells[k]), on = b.rows.filter((x) => !at(x, "연결끝") || at(x, "연결끝") >= day), cls = id(row, "클래스id");
        return { on: new Set(on.map((x) => at(x, "수강id"))), dated: on.some((x) => at(x, "연결끝") || at(x, "연결시작") > day), list: a.rows.filter((x) => at(x, "클래스id") === cls && (!at(x, "끝") || at(x, "끝") >= day)).map((x) => ({ k: at(x, "수강id"), name: at(x, "학생"), free: at(x, "시간없음") === "true" })).sort((x, y) => x.name.localeCompare(y.name, "ko")) };
      },
      cells: (R) => R.list.map((x) => ({ k: x.k, t: "", name: x.name + (x.free ? " · 시간 없음" : ""), state: R.on.has(x.k) ? ON : "", tip: x.name, lock: R.dated ? "시작일 · 종료일이 따로 정해진 학생이 있는 시간입니다 · 수강학생의 시간에서 바꿔 주세요" : "" })),
      say: (R, D) => D.filter((c) => c.state).length + "/" + D.length + "명", none: () => "이 클래스에 수강학생이 없습니다",
      put(E, row, R) { const on = new Set(R.on); E.forEach((x) => (x.v ? on.add(x.k) : on.delete(x.k))); return send({ op: "saveBlockStudents", timetable: row.slice(4), enrollments: [...on] }); },
    }),
  };
}
