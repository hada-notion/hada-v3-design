// 찾아서 추가 — 메뉴 구성의 make.find 가 고르는 것(교재 · 학교). 찾기 → 확인 → 등록, 없으면 직접 적기(표의 빈 줄).
//   FOUND[이름](send 창구) → { ph, min, find(글) → { why, rows [{ t, s, no, row 이미 있는 줄 id, x 찾은 것 }] }, ask(찾은 것) → Promise{ note, fields 물을 칸(menus/form.js), op(값) → 창구에 보낼 것 }, after(답) → 알릴 글 }
//   finder(이름, { call, form 물을 칸 창에 넘길 H, noun }) → { open({ home, at, notice, own() 직접 적기, done(줄, 알릴 글) }) }
// 정한 것: 서버 저장소 docs/기준/화면/기획결정-261214.md 흐름 07(교재) · docs/결정/db/학교시험-자동-생성.md(학교는 나이스 검색, 학사일정 가져오기 기본 켬) · 교재비 받기 기본 켬(대표 261209)
import { josa } from "../core/josa.mjs?v=8aa6d65f";
import { say } from "../server/rows.mjs?v=8aa6d65f";
import { findWin } from "../view/find-win.js?v=8aa6d65f";
import { askForm } from "./form.js?v=8aa6d65f";

const won = (n) => (n ? Number(n).toLocaleString("ko-KR") + "원" : ""), join = (...a) => a.filter(Boolean).join(" · "), CHECK = { input: "체크" };
export const FOUND = {
  books: (send) => ({
    ph: "교재 이름 또는 ISBN", min: 1,
    async find(query) {
      const r = await send({ op: "searchBooks", query }), lib = r.inLibrary || [], more = (r.books || []).filter((b) => !lib.some((x) => x.isbn13 === b.isbn13));
      return { why: r.ok ? "" : r.why, rows: lib.map((b) => ({ t: b.title, s: join("이미 있는 교재", b.publisher), row: b.id })).concat(more.map((b) => ({ t: b.title, s: join(b.registered && b.linked && "이미 있는 교재", b.author, b.publisher, won(b.price)), no: b.registered && !b.linked ? "다른 관에 있는 교재" : "", row: b.libraryId, x: b }))) };
    },
    async ask(b) {
      const d = await send({ op: "fetchBookDetail", isbn13: b.isbn13 }), names = (d.ok && d.units ? d.units : []).filter((u) => u.include).map((u) => u.name);
      return { note: join(b.title, b.publisher, won(b.price)), fields: [
        ...(names.length ? [Object.assign({ key: "toc", name: "목차 " + names.length + "개 넣기", start: { is: true } }, CHECK)] : []),
        { key: "units", name: "전체 분량", input: "글", kind: "숫자", when: names.length ? { col: "toc", not: ["true"] } : null },
        Object.assign({ key: "charge", name: "교재비 받기", start: { is: !!b.price } }, CHECK), { key: "price", name: "교재비", input: "글", kind: "금액", start: { is: b.price ? String(b.price) : "" }, when: { col: "charge", is: ["true"] }, need: true },
      ], op: (v) => Object.assign({ op: "registerBook", found: { isbn13: b.isbn13 }, charge: !!v.charge }, v.toc ? { unit_names: names } : v.units ? { units: v.units } : {}, v.charge ? { price: v.price } : {}) };
    },
    id: (r) => r.book.id, after: () => "",
  }),
  schools: (send) => ({
    ph: "학교 이름", min: 2,
    async find(query) {
      const r = await send({ op: "searchSchools", query });
      return { why: r.ok ? "" : r.why, rows: (r.rows || []).map((s) => ({ t: s.name, s: join(s.registered && "이미 있는 학교", s.kind, s.address), row: s.registered, no: s.registered || /^(초등|중|고등)학교$/.test(s.kind) ? "" : "초등학교 · 중학교 · 고등학교만 찾아서 넣습니다", x: s })) };
    },
    ask: async (s) => ({ note: join(s.name, s.address), fields: [Object.assign({ key: "cal", name: "학사일정 가져오기", start: { is: true } }, CHECK)], op: (v) => ({ op: "registerSchool", found: { office: s.office, code: s.code }, importCalendar: !!v.cal }) }),
    id: (r) => r.id, after: (r) => (r.calendar && !r.calendar.ok ? "학사일정은 가져오지 못했습니다 · " + say(r.calendar.why) : ""),
  }),
};
export function finder(name, { call, form, noun }) {
  const send = (op) => Promise.resolve(call(op)).then((r) => (r.ok ? r : Object.assign({}, r, { why: say(r.why) })), () => ({ ok: false, why: say("net") })), D = FOUND[name](send), title = noun + " 추가";
  return { open(o) {
    const over = o.over || (() => {}), w = findWin(o.home, { flat: o.flat, over, title, ph: D.ph, min: D.min, find: D.find, notice: o.notice, own: o.own, async pick(r) {
      if (r.row) { over(); return o.done("srv:" + r.row); } const A = await D.ask(r.x);
      const z = await askForm(form, { flat: o.flat, over, home: o.home, at: o.at, notice: o.notice, title, note: A.note, label: "추가", numbers: true, of: () => "", fields: A.fields, run: async ({ v }) => { const x = await send(A.op(v)); if (x.ok) o.done("srv:" + D.id(x), D.after(x) || noun + josa(noun, "을", "를") + " 추가했습니다"); return x; } }); if (!z) over(); else if (o.now) o.now(z);
    } }); w.at(o.at); return w;
  } };
}
