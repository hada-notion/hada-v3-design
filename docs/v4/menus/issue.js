// 수업에서 한꺼번에 적기 — 메뉴 구성의 make.issue 가 고르는 것. record 학습기록(학생마다 한 줄) · homework 과제(하나를 내면 서버가 학생마다 체크 줄을 만듦).
//   issuer(이름, { call 창구, form 물을 칸 창에 넘길 H(menus/form.js), branch() 지금 관, lesson() 지금 보는 수업 { id, day } 또는 없음 = 먼저 고름, noun }) → { open({ home, at, notice, done(알릴 글) }) }
//   후보 = 그 수업의 학생이 모두 골라져 나옴(결석은 빠짐, 뺄 학생만 뺌) · 교재는 그 학생들이 하는 것만 · 이미 적은 학생은 그대로 둠
// 정한 것: 서버 저장소 docs/결정/제품/학습기록-묶음-학습활동.md · 수업-세션-학습기록.md · 학습기록-고르기.md · 과제-제출일-자동-조정.md(제출일은 서버가 학생마다 다음 수업일로)
import { dayOf, step, ymd } from "../core/span.mjs?v=542f42a8";
import { cellText, idsOf, say } from "../server/rows.mjs?v=542f42a8";
import { askForm } from "./form.js?v=542f42a8";

const at = (x, k) => cellText(x.cells[k]), pick = (row, 이름, 순서) => ({ row, cells: { 이름: { v: 이름 }, 순서: { v: String(순서) } } }), PART = 10, BACK = 14;   /* 창구가 한 번에 받는 새 줄 · 고를 수업 = 지난 며칠 */
const num = (key, name) => ({ key, name, input: "글", kind: "숫자", when: { col: "book", has: true } });
const ISSUE = {
  record: {
    fields: (books) => [...(books ? [{ key: "book", name: "교재", input: "고르기", pick: "교재" }] : []), { key: "topic", name: "주제", input: "글", when: books ? { col: "book", has: false } : null, need: true }, num("unit", "시작 위치"), num("unit_to", "끝 위치"), { key: "range", name: "범위", input: "글" }, { key: "content", name: "내용", input: "긴글" }],
    async run(v, W) {
      const read = v.book ? await W.read("학습기록목록") : []; if (!read) return { ok: false, why: "이미 적은 학생을 읽지 못했습니다. 다시 적어 주세요" };
      const old = new Set(read.filter((x) => at(x, "수업id") === W.id).map((x) => at(x, "진도id"))), body = Object.fromEntries(["topic", "unit", "unit_to", "range", "content"].filter((k) => v[k] != null).map((k) => [k, String(v[k])]));
      const all = W.who.map((a) => ({ a, p: v.book ? W.steps(a).find((p) => at(p, "라이브러리id") === v.book) : null })), can = all.filter((x) => !v.book || x.p), list = can.filter((x) => !x.p || !old.has(x.p.row)); if (!list.length) return { ok: false, why: can.length ? "이미 모두 적었습니다" : "고른 학생 가운데 이 교재를 하는 학생이 없습니다" };
      let n = 0; while (n < list.length) { const r = await W.send({ op: "create", branch: W.branch, items: list.slice(n, n + PART).map(({ a, p }) => ({ t: "learning_records", values: Object.assign({ attendance_id: a.row }, p ? { progress_id: p.row } : {}, body) })) }); if (!r.ok) { if (n) break; return r; } n += PART; }
      const rest = [[list.length - n, "못 적음"], [can.length - list.length, "이미 적음"], [all.length - can.length, "이 교재를 하지 않음"]].filter(([k]) => k > 0).map(([k, t]) => t + " " + k + "명"); return { ok: true, say: Math.min(n, list.length) + "명의 학습기록을 적었습니다" + (rest.length ? " · " + rest.join(" · ") : "") };
    },
  },
  homework: {
    fields: (books) => [{ key: "title", name: "과제", input: "글", need: true }, ...(books ? [{ key: "book", name: "교재", input: "고르기", pick: "교재" }] : []), { key: "range", name: "범위", input: "글" }],
    note: "제출일은 학생마다 다음 수업일로 들어갑니다",
    async run(v, W) {
      const r = await W.send({ op: "create", branch: W.branch, items: [{ t: "homeworks", values: Object.assign({ lesson_id: W.id, title: v.title }, v.range ? { range: v.range } : {}, v.book ? { book_id: v.book } : {}) }] }); if (!r.ok) return r;
      const on = new Set(W.who.map((a) => a.row)), all = await W.read("과제체크", { 과제id: r.made[0].id }), out = (all || []).filter((x) => !on.has(at(x, "출석id"))).map((x) => ({ t: "homework_checks", id: x.row })), z = !all ? { ok: false, why: "학생 목록을 읽지 못했습니다" } : out.length ? await W.send({ op: "trash", items: out }) : { ok: true };   /* 서버는 그 수업의 모두에게 내므로 뺀 학생의 줄을 거둠 */
      return { ok: true, say: z.ok ? on.size + "명에게 과제를 냈습니다" : "과제를 냈지만 뺀 학생의 줄이 남았습니다 · " + z.why };
    },
  },
};
export function issuer(name, { call, form, branch, lesson, noun }) {
  const D = ISSUE[name]; if (!D) return null;
  const send = (op) => Promise.resolve(call(op)).then((r) => (r && r.ok ? r : { ok: false, why: say(r ? r.why : "net") }), () => ({ ok: false, why: say("net") })), title = noun + " 한꺼번에";
  async function write(L, o) {
    const range = { from: L.day, to: L.day }, get = (view, more) => send(Object.assign({ op: "slice", name: view, branch: branch() }, more)), [A, P] = await Promise.all([get("출석목록", { range }), get("진도목록")]); if (!A.ok || !P.ok) return o.notice(A.why || P.why); if (!o.at.isConnected) return null;
    const all = A.rows.filter((x) => at(x, "수업id") === L.id && at(x, "결과") !== "결석"); if (!all.length) return o.notice("이 수업에 적을 학생이 없습니다");
    const mine = (a) => P.rows.filter((p) => (at(a, "수강id") ? at(p, "수강id") === at(a, "수강id") : at(p, "학생id") === at(a, "학생id")) && ["진행 중", "다음", "완료"].includes(at(p, "진행상태"))).sort((x, y) => (at(y, "진행상태") === "진행 중") - (at(x, "진행상태") === "진행 중"));
    const names = new Map(), use = new Map(); all.forEach((a) => new Map(mine(a).map((p) => [at(p, "라이브러리id"), at(p, "라이브러리")])).forEach((t, id) => { names.set(id, t); use.set(id, (use.get(id) || 0) + 1); })); const books = [...names].sort((x, y) => use.get(y[0]) - use.get(x[0])).map(([id, t], i) => pick(id, t + " · " + use.get(id) + "명", i));
    return askForm(Object.assign({}, form, { face: () => ({}), rows: async (view) => (view === "교재" ? books : all.map((a, i) => pick(a.row, at(a, "학생") + (at(a, "결과") === "지각" ? " (지각)" : ""), i))) }), {
      home: o.home, at: o.at, flat: o.flat, over: o.over, notice: o.notice, title, note: D.note, label: "적기", numbers: false, of: () => "", fields: D.fields(books.length).concat({ key: "who", name: "학생", input: "고르기", pick: "학생", many: true, need: true, start: { is: all.map((a) => a.row).join(", ") } }),
      async run({ v }) { const on = new Set(idsOf(v.who)), r = await D.run(v, { id: L.id, branch: branch(), send, steps: mine, who: all.filter((a) => on.has(a.row)), read: async (view, eq) => (await get(view, eq ? { eq } : { range })).rows || null }); if (r.ok) o.done(r.say); return r; },
    });
  }
  return { name: title, why: () => "", open(o) {
    const L = lesson(); if (L) return write(L, o); const to = ymd(new Date()), range = { from: step("day", to, -BACK), to }; let got = [], on = false;
    return askForm(Object.assign({}, form, { face: () => ({}), rows: async () => {
      const r = await send({ op: "slice", name: "수업목록", branch: branch(), range }); if (!r.ok) return null;
      got = r.rows.filter((x) => at(x, "휴강") !== "true" && at(x, "학생id")).map((x) => ({ id: x.row, day: dayOf(at(x, "날짜")), time: at(x, "시작"), t: at(x, "이름") || at(x, "클래스") })).sort((x, y) => (y.day + y.time).localeCompare(x.day + x.time));   /* 출결 줄이 있는 수업만 */
      return got.map((x, i) => pick(x.id, [x.day.replace(/-/g, "."), x.time.slice(0, 5), x.t].filter(Boolean).join(" · "), i)); } }), {
      home: o.home, at: o.at, flat: o.flat, over: () => { if (!on && o.over) o.over(); }, notice: o.notice, title, label: "다음", of: () => "", fields: [{ key: "lesson", name: "수업", input: "고르기", pick: "수업", need: true }],
      async run({ v }) { on = true; setTimeout(async () => { const z = await write(got.find((x) => x.id === v.lesson), o); if (z) { if (o.now) o.now(z); } else if (o.over) o.over(); }); return { ok: true }; } });
  } };
}
