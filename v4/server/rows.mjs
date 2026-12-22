// 서버 줄 묶음 — 보기(slice) 하나의 줄을 들고, 칸 고치기 · 줄 더하기 · 휴지통 · 되살리기를 창구 말로 바꿔 보낸다. 메뉴는 '어느 보기의 어느 칸인가'만 건네고 화면(page.js)은 약속만 받는다.
//   serverRows(call, o) → { read(), rows() 지금 있는 줄, val(줄, 칸), cell(줄, 서버 칸 이름), busy(줄, 칸), save(묶음, 되돌림), add(값), make(값, 묶는 함수), trash(줄들, 확인함), restore(줄들), watch(fn) }
//     call = 창구 부르기(op 묶음 → Promise 답) · o = { view 보기 이름, eq 한 줄만 거르는 열 이름, table 서버 표, base() → 새 줄에 늘 붙는 값, cols { 칸: { as 글 ↔ 서버 값(CODEC 이름, 없으면 글 그대로), to(글) → { v, why } as 대신, at 이어진 줄의 id 칸(그 칸의 src 는 이어진 표를 가리키므로 이 줄의 c 칸으로 고침), c 새 줄을 만들 때의 서버 칸 이름, also 같이 끄는 표시 칸(추정) } } }
//     read() → { ok, why, rows [줄 열쇠], names [서버가 준 칸 이름], locked [어느 줄에서도 고칠 자리(src)가 없는 칸 — 권한으로 막힘] } · save([{ row, col, v }]) → { ok, why, saved 앞에서부터 저장된 개수 } · add → { ok, why, row } · trash → { ok, why, net, ask 확인 창에 넣을 것, done 실제로 옮긴 줄들 } · restore → { ok, why, net, done }
//     make(값, pack(서버 값, 값) → create 줄 목록) → { ok, why, row, net 연결 문제라 이어 보내지 않을 것, unsure 답을 못 받아 들어갔는지 알 수 없음 } — 줄 하나를 한 묶음으로 만듦. 차례를 기다리지 않아 여럿을 같이 보낼 수 있고, 다시 읽지 않음(부르는 쪽이 끝난 뒤 read 한 번)
//   값은 셋: raw(서버가 준 칸 그대로 — expect · src 의 근거) · S(서버가 안다고 확인된 글) · D(화면 글 — 고치는 즉시 바뀜)
//   보내기는 한 줄로 세움(앞 답이 온 뒤 다음). 고친 줄은 보낼 것이 없어지면 다시 읽어(같은 줄을 또 고치면 보내기 전에 먼저) 서버가 바꾼 다른 칸까지 맞춘다 — 아직 보낼 것이 남은 칸은 덮지 않는다.
//   거절 · 연결 끊김 = 그 묶음의 화면 글을 S 로 되돌린다. edits 한 번은 20칸까지라 넘으면 나눠 보내고, 거절된 데서 멈춘다.
//   휴지통 · 되살리기는 한 번에 200줄까지라 넘으면 나눠 보내고, 거절된 데서 멈춘다(done = 거기까지).
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 5-4(create · slice) · 5-8 · 5-18(trash · restore · need_confirm) · 판 129(edits · eq). 확인 창 글 · 연결 문구 = tools/srv-rows.js srvTrashAsk · srvSay
const MANY = 200, WAIT = 30000;   /* 휴지통 한 번에 보낼 줄 · 새 줄의 답을 기다리는 때(ms) */
const LOST = "로그인 정보 없음", BLUR = "확인하지 못함";   /* server.js 의 글: 보내기 전에 로그인이 끊김 · 답을 읽지 못함 */
const MAX = 20, EACH = 10;   /* edits 한 번에 보낼 칸 · 한 줄씩 다시 읽을 줄 수(넘으면 보기 전체를 한 번) */
const NET = "연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.", FAIL = "처리하지 못했습니다. 다시 시도해 주세요.", NO = "바꿀 수 없는 칸입니다", DATE = "날짜 꼴이 맞지 않습니다";
export const say = (why) => (why === "net" ? NET : why || FAIL);

const one = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
/* 서버 칸 → 글(tools/srv-rows.js srvT): 여러 값은 쉼표로 한 줄 */
export const cellText = (c) => (!c ? "" : c.many ? (c.items || []).map((x) => one(x.text != null ? x.text : x.v)).filter((x) => x !== "").join(", ") : one(c.text != null ? c.text : c.v));
const p2 = (n) => String(n).padStart(2, "0"), DAY = /^(\d{4})\D(\d{1,2})\D(\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?$/;
/* 글 ↔ 서버 값. as(서버 글) → 화면 값 · to(화면 값) → { v 서버로 보낼 글자, why }. 빈 값은 여기 오지 않음 */
export const CODEC = {
  bool: { as: (t) => t === "true", to: (v) => ({ v: String(v) }) },
  day: { as: (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); return m ? m[1] + "." + m[2] + "." + m[3] : t; },
    to: (t) => { const m = DAY.exec(t); return m ? { v: m[1] + "-" + p2(m[2]) + "-" + p2(m[3]) } : { why: DATE }; } },
  stamp: { as: (t) => { const d = new Date(t.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")); return isNaN(d) ? t : d.getFullYear() + "." + p2(d.getMonth() + 1) + "." + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()); },
    to: (t) => { const m = DAY.exec(t); return m ? { v: new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).toISOString() } : { why: DATE }; } },
};

export function serverRows(call, o) {
  const raw = new Map(), S = new Map(), D = new Map(), pend = new Map(), stale = new Set(), was = new Set(), gone = new Set(), eyes = new Set();
  const keyOf = (id) => "srv:" + id, idOf = (row) => row.slice(4), at = (row, col) => row + "|" + col;
  const str = (c) => (c && c.v != null ? one(c.v) : null);
  const ask = (op) => Promise.resolve(call(op)).then((r) => r || { ok: false }, () => ({ ok: false, why: "net" }));
  const bad = (r) => ({ ok: false, why: say(r.why), net: r.why === "net" });
  let tail = Promise.resolve(), left = 0;
  /* 차례로 하나씩. 더 보낼 것이 없으면 고친 줄을 다시 읽음 */
  function line(job) {
    left++;
    const p = tail.then(job); tail = p.catch(() => {}).then(() => { left--; if (!left && stale.size) line(() => again([...stale])); });
    return p;
  }

  // ── 읽기 ──
  function keep(x) {
    const row = keyOf(x.row), C = x.cells, T = {}, d = D.get(row) || {}; raw.set(row, C); S.set(row, T); stale.delete(row);
    Object.keys(o.cols).forEach((k) => { if (!C[k]) return; const t = cellText(C[k]), c = o.cols[k]; T[k] = c.as && t !== "" ? CODEC[c.as].as(t) : t; });
    D.set(row, Object.assign({}, T, Object.fromEntries(Object.keys(d).filter((k) => pend.has(at(row, k))).map((k) => [k, d[k]]))));
    return row;
  }
  const slice = (eq) => ask(Object.assign({ op: "slice", name: o.view }, eq ? { eq } : {}));
  const oneRow = (row) => slice({ [o.eq]: idOf(row) });
  function again(rows) {
    rows.forEach((r) => stale.delete(r));
    return Promise.all(rows.length > EACH ? [slice()] : rows.map(oneRow)).then((A) => {
      const got = A.flatMap((r) => (r.ok ? r.rows : [])).filter((x) => rows.includes(keyOf(x.row))).map(keep);
      if (got.length) eyes.forEach((f) => f(got));
    });
  }
  /* 그 칸을 고칠 때 쓰는 서버 칸(고칠 수 없으면 없음) */
  const seat = (row, col) => { const k = o.cols[col], cell = (raw.get(row) || {})[k.at || col], src = cell && !cell.hidden && (k.at ? { t: o.table, id: idOf(row), c: k.c } : cell.src); return src ? { cell, src } : null; };
  const read = () => line(() => slice().then((r) => {
    if (!r.ok) return bad(r);
    raw.clear(); S.clear(); stale.clear(); gone.clear(); const rows = r.rows.map(keep), names = r.rows.length ? Object.keys(r.rows[0].cells) : [];
    [...D.keys()].forEach((k) => { if (!raw.has(k)) D.delete(k); });
    return { ok: true, rows, names, locked: Object.keys(o.cols).filter((k) => rows.length && !rows.some((w) => seat(w, k))) };
  }));

  // ── 칸 고치기 ──
  const toSrv = (col, v) => { const c = o.cols[col], t = typeof v === "string" ? v.trim() : v, to = c.to || (c.as ? CODEC[c.as].to : (x) => ({ v: x })); return t === "" || t == null ? { v: c.as === "bool" ? "false" : null } : to(t); };
  /* 칸 하나 → 보낼 것들. 표시 칸(also)은 켜져 있으면 끄고, 되돌리기로 켜져 있던 그 값이 돌아오면 다시 켬 */
  function jobs(x, back) {
    const c = o.cols[x.col], C = raw.get(x.row) || {}, p = seat(x.row, x.col); if (!p) return { why: NO };
    const z = toSrv(x.col, x.v); if (z.why) return z;
    const L = str(p.cell) === z.v ? [] : [{ cell: p.cell, src: p.src, v: z.v }], f = c.also && C[c.also], id = at(x.row, x.col) + "|";
    if (f && f.src) {
      const on = str(f) === "true", want = !!back && was.has(id + x.v); if (on) was.add(id + S.get(x.row)[x.col]);
      if (on !== want) L.push({ cell: f, src: f.src, v: String(want) });
    }
    return { L };
  }
  function save(list, back) {
    list.forEach((x) => { const k = at(x.row, x.col); pend.set(k, (pend.get(k) || 0) + 1); if (D.has(x.row)) D.get(x.row)[x.col] = x.v; });
    return line(async () => {
      const rows = [...new Set(list.map((x) => x.row))], old = rows.filter((r) => stale.has(r)); if (old.length) await again(old);
      const J = list.map((x) => jobs(x, back)), no = J.find((j) => j.why); let saved = 0, res = no ? { ok: false, why: no.why } : { ok: true };
      while (res.ok && saved < list.length) {
        let n = saved; const I = []; while (n < list.length && I.length + J[n].L.length <= MAX) I.push(...J[n++].L);
        const r = I.length ? await ask({ op: "edits", items: I.map((q) => ({ src: q.src, value: q.v, expect: str(q.cell) })) }) : { ok: true };
        if (I.length) list.slice(saved, n).forEach((x) => stale.add(x.row));   /* 됐든 거절됐든 서버의 지금 값을 다시 읽음 */
        if (!r.ok) { res = bad(r); break; }
        I.forEach((q) => { q.cell.v = q.v; delete q.cell.text; });
        list.slice(saved, n).forEach((x) => { S.get(x.row)[x.col] = x.v; }); saved = n;
      }
      list.forEach((x, n) => { const k = at(x.row, x.col), m = pend.get(k) - 1; if (m) pend.set(k, m); else pend.delete(k); if (n >= saved && !m && D.has(x.row)) D.get(x.row)[x.col] = S.get(x.row)[x.col]; });
      return Object.assign(res, { saved });
    });
  }

  // ── 줄 더하기 · 휴지통 ──
  /* 적은 값 → 서버 값(빈 칸 · 새 줄에 넣을 서버 칸이 없는 칸은 뺌) */
  function values(v) {
    const out = {};
    for (const k of Object.keys(v)) { const c = o.cols[k]; if (!c || !c.c) continue; const z = toSrv(k, v[k]); if (z.why) return { why: z.why }; if (z.v != null) out[c.c] = z.v; }
    return { out };
  }
  const idMade = (r) => ((r && r.ok && r.made) || []).filter((m) => !m.t || m.t === o.table).map((m) => m.id)[0];
  function add(v) {
    return line(async () => {
      const z = values(v); if (z.why) return { ok: false, why: z.why };
      const r = await ask({ op: "create", items: [{ t: o.table, values: Object.assign({}, o.base(), z.out) }] }); if (!r.ok) return bad(r);
      const row = keyOf(idMade(r)), g = await oneRow(row);
      if (g.ok && g.rows.length) keep(g.rows[0]); else { raw.set(row, {}); S.set(row, Object.assign({}, v)); D.set(row, Object.assign({}, v)); stale.add(row); }   /* 만들어졌는데 읽지 못함 = 적은 값으로 보이고 다시 읽음 */
      return { ok: true, row };
    });
  }
  /* 보냈는데 답을 못 받음 = 들어갔는지 모름(unsure). 보내기 전에 막힌 것(연결 없음 · 로그인 끊김) · 서버의 거절 = 들어가지 않음 */
  async function make(v, pack) {
    const z = values(v); if (z.why) return { ok: false, why: z.why };
    const dark = { ok: false, unsure: true, net: true, why: NET }; let tm = null;
    const r = await Promise.race([Promise.resolve().then(() => call({ op: "create", items: pack(z.out, v) })).catch(() => null), new Promise((ok) => { tm = setTimeout(ok, o.wait || WAIT, null); })]); clearTimeout(tm);
    const id = idMade(r); if (id) return { ok: true, row: keyOf(id) };
    if (!r || r.ok || r.why === BLUR) return dark;
    return { ok: false, why: say(r.why), net: r.why === "net" || r.why === LOST };
  }
  const items = (rows) => rows.map((row) => ({ t: o.table, id: idOf(row) }));
  /* 줄들을 나눠 보냄 → { ok, why, net, ask, done } */
  async function inTurn(rows, op, after) {
    const done = [];
    while (done.length < rows.length) {
      const part = rows.slice(done.length, done.length + MANY), r = await ask(Object.assign({ items: items(part) }, op));
      if (!r.ok) return Object.assign(r.need_confirm ? { ok: false, ask: { title: "같이 휴지통으로 가는 학습 줄이 있습니다", sub: "이 일이 일으키는 것", lines: r.rows.map((x) => x.label + " " + x.n + "개").concat(r.why || []), ok: "휴지통으로" } } : bad(r), { done });
      part.forEach(after); done.push(...part);
    }
    return { ok: true, done };
  }
  const trash = (rows, sure) => line(() => inTurn(rows, Object.assign({ op: "trash" }, sure ? { confirm: true } : {}), (row) => gone.add(row)));
  const restore = (rows) => line(() => inTurn(rows, { op: "restore" }, (row) => { gone.delete(row); stale.add(row); }));

  return {
    read, save, add, make, trash, restore, rows: () => [...raw.keys()].filter((row) => !gone.has(row)),
    val: (row, col) => { const r = D.get(row); return r && r[col] != null ? r[col] : ""; },
    cell: (row, name) => (raw.get(row) || {})[name], busy: (row, col) => pend.has(at(row, col)),
    watch: (f) => { eyes.add(f); return () => eyes.delete(f); },
  };
}
