// 학생의 가족 — 딸린 목록(view/sub-list.js) 선언 둘: 보호자 연락처 · 형제/자매. 형제 = 같은 보호자 줄을 쓰는 학생.
//   familySubs({ call 창구, STU 학생 줄(server/rows.mjs), ask 물음 창, rel 관계 옵션 목록 { opts() → 선택지, edit(뒤(앞 이름, 새 이름)) → 고르기 판에서 고칠 자리 } }) → [보호자 선언, 형제 선언] — 둘은 한 학생의 값 한 벌을 같이 봄
//   읽기 slice '연락처목록'(보호자id) · '학생목록'(보호자) · 저장 contactSave · siblingLink · siblingUnlink · 되돌리기 familyUndo. 약속 = 서버 저장소 docs/화면-창구-연결.md 판 135 · 규칙은 서버(docs/결정/db/보호자-형제-규칙.md)
//   새 연락처는 번호를 적는 순간 저장. 번호가 같은 학생이 있으면 저절로 잇지 않고 묻기만. 우선 연락은 끄지 않고 다른 사람을 켜면 옮겨 감
// 작동 원본: 서버 저장소 test/screen/v4-item.js · aside-window.html
import { cellText, say } from "../server/rows.mjs?v=d42a0255";
import { shared, sideRows } from "../server/side-rows.mjs?v=d42a0255";

const num = (t) => String(t || "").replace(/\D/g, ""), PRI = "is_primary";
const CON = [   /* 맨 앞에 관계 — 선택지가 살아 있는 목록이라 familySubs 안에서 붙임 */
  { key: "phone", label: "번호", input: "글", kind: "전화" },
  { key: "name", label: "이름", input: "글" },
  { key: "memo", label: "메모", input: "글" },
  { key: PRI, label: "우선 연락", input: "체크" },
];
const SIB = [{ key: "who", label: "학생", input: "고르기", kind: "학생" }];
const SEEN = ["name:이름", "school:학교", "grade:학년", "status:상태"].map((t) => { const [key, label] = t.split(":"); return { key, label, input: "글", ro: "이 학생의 페이지에서 고칩니다" }; });   /* 이은 형제의 작은 창 = 보기만 */
const KO = { school: "학교", grade: "학년", status: "상태" };
let made = 0;   /* 새 연락처의 임시 열쇠 */
export function familySubs({ call, STU, ask, rel }) {
  const LIVE = new Set(), named = (from, to) => LIVE.forEach((f) => f(from, to)), COLS = [{ key: "relation", label: "관계", input: "고르기", opts: rel.opts, edit: () => rel.edit(named) }].concat(CON);   /* LIVE = 열려 있는 가족들 — 관계 이름을 바꾸면 그 줄도 같이 바뀜(서버와 같게) */
  const send = (op) => Promise.resolve(call(op)).then((r) => r || { ok: false, why: "net" }, () => ({ ok: false, why: "net" }));
  const sorted = (L, R = rel.opts().map((o) => o.v), rank = (x) => (R.indexOf(x.relation) + R.length + 1) % (R.length + 1)) => L.slice().sort((a, b) => rank(a) - rank(b) || (a.id < b.id ? -1 : 1));   /* 관계 목록 차례 · 목록 밖은 맨 뒤 */
  function make(row) {
    const id = row.slice(4), REAL = new Map(); let S = { rows: [], sib: [] }, D = [], B = [], draft = null;   /* S = 서버 값 · D = 화면의 연락처 · B = 화면의 형제(먼저 바뀜) · draft = 아직 저장 안 된 연락처 · REAL = 새 연락처의 임시 열쇠 → 서버 열쇠 */
    const side = sideRows({
      async fetch() {
        const gid = cellText(STU.cell(row, "보호자")); if (!gid) return { rows: [], sib: [] };
        const [c, b] = await Promise.all([send({ op: "slice", name: "연락처목록", eq: { 보호자id: gid } }), send({ op: "slice", name: "학생목록", eq: { 보호자: gid } })]); if (!c.ok || !b.ok) return null;
        return { rows: c.rows.map((x) => ({ id: x.row, relation: cellText(x.cells["관계"]), name: cellText(x.cells["이름"]), phone: cellText(x.cells["번호"]), memo: cellText(x.cells["메모"]), [PRI]: cellText(x.cells["우선"]) === "true" })),
          sib: b.rows.filter((x) => x.row !== id).map((x) => ({ id: x.row, name: cellText(x.cells["이름"]), school: cellText(x.cells["학교"]), grade: cellText(x.cells["학년"]), status: cellText(x.cells["상태"]) })) };
      },
      take(x) { S = x; }, reset() { D = S.rows.map((x) => Object.assign({}, x)); B = S.sib.slice(); },
    });
    const kin = () => [row].concat(S.sib.map((x) => "srv:" + x.id));
    /* 보낸 뒤: 이 학생부터 다시 읽어 보호자 줄을 알고, 가족을 읽고, 앞뒤 형제의 목록 줄도 맞춤 */
    async function fresh() { const was = kin(); await STU.sync([row]); await side.read(); const all = new Set(STU.rows()), rest = [...new Set(was.concat(kin()))].filter((r) => r !== row && all.has(r)); if (rest.length) STU.sync(rest); }
    /* 화면은 이미 바뀜 → 창구로. op 는 차례가 왔을 때 물음(앞에 만든 연락처의 서버 열쇠를 그때 앎) · no = 거절 · then = 다 끝난 뒤 */
    function commit(op, done, run, then, no) {
      side.draw(); let got = null;
      side.commit(run, { done, quiet: !done, turn: true, none: "바뀐 것이 없습니다",
        async run() {
          const q = op(); if (!q) return { ok: true, items: [], n: 0 };
          const had = new Set(S.rows.map((x) => x.id)), r = await send(q); if (!r.ok && no) no(); await fresh(); if (!r.ok) return { ok: false, why: say(r.why) };
          got = Object.assign(r, { born: S.rows.filter((x) => !had.has(x.id)).map((x) => x.id) }); if (then && then.at) then.at(got);
          const who = (r.siblings || []).map((x) => x.name).concat(r.hidden ? ["다른 관 " + r.hidden + "명"] : []).join(" · ");
          return { ok: true, items: r.items, n: r.items.length, say: q.op === "contactSave" && who && r.items.length ? "형제 " + who + "에게도 바뀜" : "" };
        },
        async back(items, rows, undo) { const r = await send({ op: "familyUndo", items: undo ? items : items.map((x) => ({ id: x.id, before: x.after, after: x.before })) }); if (!r.ok) return { ok: false, why: say(r.why), net: r.why === "net" }; await fresh(); if (!side.busy()) { side.reset(); side.draw(); } return { ok: true }; },
      }, () => { if (got && then && then.end) then.end(got); });
    }
    const save = (item) => ({ op: "contactSave", student: id, items: [item] }), first = (k) => D.forEach((x) => { x[PRI] = x.id === k; });
    function link(sid, run) {
      const r = "srv:" + sid, name = STU.val(r, "이름"); if (!B.some((x) => x.id === sid)) B = B.concat(Object.assign({ id: sid, name }, Object.fromEntries(Object.keys(KO).map((k) => [k, STU.val(r, KO[k])]))));
      commit(() => ({ op: "siblingLink", student: id, with: sid }), "'" + name + "' 학생과 형제로 이었습니다", run);
    }
    const same = (run) => async (r) => {
      const x = (r.same || []).filter((y) => !S.sib.some((z) => z.id === y.id))[0]; if (!x) return;
      if (await ask({ title: "형제로 이을까요?", sub: "보호자 번호가 같은 학생이 있습니다", lines: [x.name, "이으면 두 학생의 연락처를 합쳐 같이 씁니다"], ok: "형제로 잇기" })) link(x.id, run);
    };
    const real = (k) => REAL.get(k) || k, con = (k) => (draft && k === draft.id ? draft : D.find((x) => x.id === k || x.id === real(k))) || {}, txt = (k, c) => String(con(k)[c] || "");
    /* 관계를 안 골랐으면 아직 없는 어머니 → 아버지, 둘 다 있으면 비움 */
    function create(run) {
      const x = draft, set = {}; draft = null; x.relation = x.relation || ["어머니", "아버지"].find((t) => !D.some((y) => y.relation === t)) || "";
      COLS.forEach((c) => { if (x[c.key]) set[c.key] = c.key === PRI ? "true" : x[c.key]; }); const top = x[PRI] || !D.length; D.push(x); if (top) first(x.id);
      commit(() => save({ set }), "보호자를 추가했습니다", run, { at: (r) => { if (r.born.length === 1) REAL.set(x.id, r.born[0]); }, end: same(run) }, () => { draft = Object.assign({}, x, { phone: "" }); });   /* 거절 = 창에 적은 것은 남겨 번호를 다시 적게 */
    }
    const contacts = Object.assign({}, side, {
      rows: () => sorted(D).map((x) => x.id), now: (k) => (D.some((x) => x.id === k) ? k : real(k)), value: (k, c) => (c === PRI ? !!con(k)[PRI] : txt(k, c)), opts: () => null,
      line: (k) => ({ t: [txt(k, "relation"), txt(k, "phone")].filter(Boolean).join(" "), s: [txt(k, "name"), txt(k, "memo")].filter(Boolean).join(" · "), c: con(k)[PRI] ? "우선" : "", on: true }),
      add() { draft = { id: "new" + ++made, relation: "", name: "", phone: "", memo: "", [PRI]: false }; return draft.id; },
      change(k, c, v, run) {
        const x = con(k);
        if (draft && k === draft.id) { draft[c] = v || ""; if (num(draft.phone)) create(run); return; }
        if (c === PRI ? !v || x[PRI] : txt(k, c) === String(v || "")) return;
        if (c === PRI) first(x.id); else x[c] = v || "";
        commit(() => { const o = S.rows.find((y) => y.id === real(k)); return o && save({ id: o.id, set: { [c]: c === PRI ? "true" : v || null }, expect: { [c]: c === PRI ? String(o[PRI]) : o[c] || null } }); }, "", run, c === "phone" ? { end: same(run) } : null);
      },
      leave(k) { const x = draft; if (!x || x.id !== k) return ""; draft = null; return x.relation || x.name || x.memo ? "번호가 비어 있어 추가하지 않았습니다" : ""; },
      drop(k, run) { const g = con(k).id; D = D.filter((x) => x.id !== g); if (D.length && !D.some((x) => x[PRI])) first(sorted(D)[0].id); commit(() => S.rows.some((x) => x.id === real(k)) && save({ id: real(k), trash: true }), "연락처를 휴지통으로 보냈습니다", run); },
    });
    const sib = (k) => B.find((x) => x.id === k), siblings = Object.assign({}, side, {
      rows: () => B.map((x) => x.id), now: (k) => k, value: (k, c) => (sib(k) || {})[c] || "", cols: (k) => (sib(k) ? SEEN : null), go: (k) => ({ label: "학생 페이지 열기", row: "srv:" + k }), leave: () => "",
      line: (k) => { const x = sib(k); return { t: x.name, s: [x.school, x.grade].filter(Boolean).join(" · "), c: x.status }; },
      opts() { const no = new Set(B.map((x) => "srv:" + x.id).concat(row)); return STU.rows().filter((r) => !no.has(r)).map((r) => ({ v: r.slice(4), t: STU.val(r, "이름"), meta: [STU.val(r, "학교"), STU.val(r, "학년")].filter(Boolean).join(" ") })); },
      add: () => "new", change(k, c, v, run) { if (v) link(v, run); return !!v; },
      out: { tip: "형제에서 빼기", run(k, run) { const n = sib(k).name; B = B.filter((x) => x.id !== k); commit(() => ({ op: "siblingUnlink", student: k }), "'" + n + "' 학생을 형제에서 뺐습니다 · 연락처는 양쪽에 남음", run); } },
    });
    const off = STU.watch((rows) => { if (rows.includes(row) && side.state()) side.again(); });
    const again = (from, to) => { if (from !== to) S.rows.concat(D, draft || []).forEach((x) => { if (x.relation === from) x.relation = to; }); side.draw(); }; LIVE.add(again);
    return { contacts, siblings, stop() { off(); LIVE.delete(again); } };
  }
  const live = shared(make), face = (k) => (row) => { const x = live(row); return { m: x.m[k], off: x.off }; };
  return [{ key: "보호자", title: "보호자", noun: "보호자", cols: COLS, live: face("contacts") }, { key: "형제", title: "형제 / 자매", noun: "형제 / 자매", cols: SIB, live: face("siblings") }];
}
