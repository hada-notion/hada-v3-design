// 서버 줄 묶음 — 보기(slice) 하나의 줄을 들고, 칸 고치기 · 줄 더하기 · 휴지통 · 되살리기를 창구 말로 바꿔 보낸다. 메뉴는 '어느 보기의 어느 칸인가'만 건네고 화면(page.js)은 약속만 받는다.
//   serverRows(call, o) → { read(), rows() 지금 있는 줄, val(줄, 칸), cell(줄, 서버 칸 이름), busy(줄, 칸), save(묶음, 되돌림), add([값]), sync(줄들), preview(줄들), trash(줄들, 확인함), restore(줄들), run(말, 줄들), rowOf(서버 id) → 줄 열쇠, swap(칸, 앞 값, 새 값), src(줄, 칸) 고칠 서버 자리, watch(fn) }
//     call = 창구 부르기(op 묶음 → Promise 답) · o = { view 보기 이름, self 지금 관의 한 줄만 읽음(관 id 가 든 열 이름), only { 열: id } 읽을 때마다 서버에서 거를 주인 · eq 줄 id 목록으로 거르는 열 이름(없으면 다시 읽을 때 보기를 통째로), where { 열: 값, not: { 열: 값 } } 늘 거는 조건, plans 저장 전 줄도 받음("one" = id로 물을 때만) · hold() 목록 밖에서도 같이 읽을 줄, date 기간으로 거르는 열 · span { from, to } 지금 보는 기간(바꾸고 read) · range 거르지는 않고 서버에만 알릴 기간 · branch() 지금 관 id(줄을 읽을 때 늘 같이 보냄 — 거르기는 서버 몫 · 새 줄을 만들 때 — 관을 꼭 적는 표는 서버가 이 관으로 채움, 창구 판 158), table 서버 표, base() → 새 줄에 늘 붙는 값, cols { 칸: { as 글 ↔ 서버 값(CODEC 이름 또는 listCodec 이 낸 것, 없으면 글 그대로), to(글) → { v, why } as 대신, at 이어진 줄의 id 칸(그 칸의 src 는 이어진 표를 가리키므로 이 줄의 c 칸으로 고침), c 새 줄을 만들 때의 서버 칸 이름, also 같이 끄는 표시 칸(추정 — 값이 '2012(추정)' 이면 그 해 1월 1일로 넣고 켬) · alsoC 새 줄을 만들 때 그 표시 칸의 서버 이름 } } }
//     read() → { ok, why, rows [줄 열쇠], names [서버가 준 칸 이름], sum 서버가 센 합(보기가 줄 때만), locked [어느 줄에서도 고칠 자리(src)가 없는 칸 — 권한으로 막힘] } · save([{ row, col, v }]) → { ok, why, net, lost [저장 못 한 칸의 번호] } · preview → { ok, why, lines [같이 휴지통으로 가는 것 — 글] }(아무것도 옮기지 않음 · 막힌 줄이 있거나 한 번에 옮길 수 있는 수를 넘으면 ok 아님) · trash → { ok, why, net, ask 확인 창에 넣을 것, done 실제로 옮긴 줄들 } · restore → { ok, why, net, done }
//     add([값] 10줄까지) → { ok, why, rows [{ row, left 새 줄을 만들 때 못 넣는 칸 — 만든 뒤 save 로 }] 준 차례대로, net 연결 문제라 이어 보내지 않을 것, unsure 답을 못 받아 들어갔는지 알 수 없음 } — 한 묶음이라 모두 들어가거나 하나도 안 들어감. 차례를 기다리지 않고, 다시 읽지 않음(적은 값으로 보임) · sync(줄들) = 만든 줄들을 끝난 뒤 한 번 읽음
//     run(말(서버 id 들) → 창구 말, 줄들) = 여러 칸을 함께 바꾸는 그 밖의 창구 말. 앞서 고친 칸의 답이 온 뒤에 보냄 → 서버 답 그대로(거절이면 { ok, why, net }) · 되물음(need_over)이 아니면 그 줄들을 다시 읽음
//   값은 셋: raw(서버가 준 칸 그대로 — expect · src 의 근거) · S(서버가 안다고 확인된 글) · D(화면 글 — 고치는 즉시 바뀜)
//   보내기는 한 줄로 세움(앞 답이 온 뒤 다음). 고친 줄은 보낼 것이 없어지면 다시 읽어(같은 줄을 또 고치면 보내기 전에 먼저) 서버가 바꾼 다른 칸까지 맞춘다 — 아직 보낼 것이 남은 칸은 덮지 않는다.
//   edits 한 번은 20칸까지라 넘으면 나눠 보낸다. 거절된 묶음은 한 줄씩 다시 보내 맞는 줄은 들어가게 하고, 답이 끊기면 그 뒤는 보내지 않는다. 저장 못 한 칸의 화면 글은 S 로 되돌린다.
//   휴지통 · 되살리기는 한 번에 200줄까지라 넘으면 나눠 보내고, 거절된 데서 멈춘다(done = 거기까지).
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 5-4(create · slice) · 5-8 · 5-18(trashPreview · trash · restore · need_confirm) · 판 129(edits · eq). 확인 창 글 · 연결 문구 = tools/srv-rows.js srvTrashAsk · srvSay
import { EST } from "../paste/own.mjs";
import { cond, whereOf } from "../core/cond.mjs";
import { dayOf, pieces } from "../core/span.mjs";

const MANY = 200, WAIT = 30000;   /* 휴지통 한 번에 보낼 줄 = 한 번에 다시 읽을 줄 · 새 줄의 답을 기다리는 때(ms) */
const LOST = "로그인 정보 없음", BLUR = "확인하지 못함";   /* server.js 의 글: 보내기 전에 로그인이 끊김 · 답을 읽지 못함 */
const BATCH = 10;   /* create 한 번에 보낼 줄 */
const MAX = 20;   /* edits 한 번에 보낼 칸 */
const NET = "연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.", FAIL = "처리하지 못했습니다. 다시 시도해 주세요.", NO = "바꿀 수 없는 칸입니다", DATE = "날짜 꼴이 맞지 않습니다";
export const say = (why) => (why === "net" ? NET : why || FAIL);

const one = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
/* 서버 칸 → 글(tools/srv-rows.js srvT): 여러 값은 쉼표로 한 줄 */
export const cellText = (c) => (!c ? "" : c.many ? (c.items || []).map((x) => one(x.text != null ? x.text : x.v)).filter((x) => x !== "").join(", ") : one(c.text != null ? c.text : c.v));
const p2 = (n) => String(n).padStart(2, "0"), DAY = /^(\d{4})\D(\d{1,2})\D(\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?$/;
/* 글 ↔ 서버 값. as(서버 글) → 화면 값 · to(화면 값) → { v 서버로 보낼 글자, est 추정인 날짜, why }. 빈 값은 여기 오지 않음 */
export const CODEC = {
  bool: { as: (t) => t === "true", to: (v) => ({ v: String(v) }) },
  day: { as: (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); return m ? m[1] + "." + m[2] + "." + m[3] : t; },
    to: (t) => { const m = DAY.exec(t), y = t.endsWith(EST) && /^\d{4}/.exec(t); return m ? { v: m[1] + "-" + p2(m[2]) + "-" + p2(m[3]) } : y ? { v: y[0] + "-01-01", est: true } : { why: DATE }; } },
  stamp: { as: (t) => { const d = new Date(t.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")); return isNaN(d) ? t : d.getFullYear() + "." + p2(d.getMonth() + 1) + "." + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()); },
    to: (t) => { const m = DAY.exec(t); return m ? { v: new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).toISOString() } : { why: DATE }; } },
};

/* 비율(0 ~ 1) = 퍼센트로 보임. 계산 값이라 고치지 않음 */
CODEC.rate = { as: (t) => (isNaN(Number(t)) ? t : Math.round(Number(t) * 100) + "%"), to: () => ({ why: "계산된 값입니다" }) };
/* 달 = 그 달 1일로 저장 */
CODEC.month = { as: (t) => t.slice(0, 7).replace("-", "."), to: (t) => { const m = /^(\d{4})\D(\d{1,2})$/.exec(t); return m ? { v: m[1] + "-" + p2(m[2]) + "-01" } : { why: DATE }; } };

/* 여럿을 담는 칸(서버 글 '{가,나}') ↔ 쉼표로 이은 글. nameOf · idOf = 담긴 것이 이어진 줄의 id 일 때만 — 이름(id) · (이름) → { v, why } */
const bits = (t) => (t.replace(/^\{|\}$/g, "").match(/"(?:\\.|[^"\\])*"|[^,]+/g) || []).map((x) => (x[0] === '"' ? x.slice(1, -1).replace(/\\(.)/g, "$1") : x));
export const idsOf = (t) => (t[0] === "{" ? bits(t) : t.split(", ")).filter(Boolean);   /* 줄 id 가 하나든 여럿이든 → [id] */
const wrap = (L) => "{" + L.map((x) => (/[{},"\\\s]/.test(x) ? '"' + x.replace(/(["\\])/g, "\\$1") + '"' : x)).join(",") + "}";
export const listCodec = (nameOf, idOf) => ({ none: "{}", as: (t) => idsOf(t).map(nameOf || ((x) => x)).filter(Boolean).join(", "), to: (t) => { const L = t.split(", ").map(idOf || ((v) => ({ v }))), no = L.find((x) => x.why); return no || { v: wrap(L.map((x) => x.v)) }; } });
/* 시각 'HH:MM' · 파일은 이름만(보기만) */
CODEC.clock = { as: (t) => t.slice(0, 5), to: (t) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? { v: t } : { why: "09:00 꼴로 적어 주세요" }) }; CODEC.file = { as: (t) => t.split("/").pop() };
CODEC.bool.none = "false"; CODEC.list = listCodec();   /* none = 비웠을 때 보낼 값(없으면 null) */
export const plainText = (c) => { const t = cellText(c); return t[0] === "{" ? CODEC.list.as(t) : t; };   /* 여럿을 담는 칸도 읽는 글로 */
const codec = (c) => (typeof c.as === "string" ? CODEC[c.as] : c.as);

/* 어느 표의 줄이 늘거나 줄거나 바뀜 — 같은 표를 보이는 딸린 목록(menus/part-list.js)이 다시 읽음(휴원 탭에서 추가 → 정보 탭의 휴원) */
const TOUCH = new Set(); export const onTouch = (f) => { TOUCH.add(f); return () => TOUCH.delete(f); }, touched = (t) => { if (t) TOUCH.forEach((f) => f(t)); };

export function serverRows(call, o) {
  const raw = new Map(), S = new Map(), D = new Map(), pend = new Map(), stale = new Set(), was = new Set(), gone = new Set(), eyes = new Set();
  const keyOf = (id) => "srv:" + id, idOf = (row) => row.slice(4), at = (row, col) => row + "|" + col;
  const str = (c) => (c && c.v != null ? one(c.v) : null);
  const ask = (op) => Promise.resolve(call(op)).then((r) => r || { ok: false }, () => ({ ok: false, why: "net" }));
  const cut = (r) => r.why === "net" || r.why === LOST || r.why === BLUR;   /* 연결 문제 = 이어 보내지 않음 */
  const bad = (r) => ({ ok: false, why: say(r.why), net: r.why === "net" });
  let tail = Promise.resolve(), left = 0, born = new Set();   /* born = 읽는 동안 만들어진 줄(그 답에는 없을 수 있음) */
  /* 차례로 하나씩. 더 보낼 것이 없으면 고친 줄을 다시 읽음 */
  function line(job) {
    left++;
    const p = tail.then(job); tail = p.catch(() => {}).then(() => { left--; if (!left && stale.size) line(() => again([...stale])); });
    return p;
  }

  // ── 읽기 ──
  function keep(x) {
    const row = keyOf(x.row), C = x.cells, T = {}, d = D.get(row) || {}; raw.set(row, C); S.set(row, T); stale.delete(row);
    /* 줄 id 여럿을 이름으로 보이는 칸은 이은 이름 글이 아니라 id 칸(at)에서 읽음 */
    Object.keys(o.cols).forEach((k) => { if (!C[k]) return; const c = o.cols[k], ids = c.multi && typeof c.as === "object" && C[c.at], t = cellText(ids || C[k]); const v = c.as && t !== "" ? codec(c).as(t) : t; T[k] = v === "" && ids && cellText(C[k]) !== "{}" ? cellText(C[k]) : v === "" && c.blank && !C[k].hidden ? c.blank : v; });   /* 고를 목록에 없는 자료 = 서버가 준 이름 글 그대로 */
    D.set(row, Object.assign({}, T, Object.fromEntries(Object.keys(d).filter((k) => pend.has(at(row, k))).map((k) => [k, d[k]]))));
    return row;
  }
  const put = (row, v) => { raw.set(row, {}); S.set(row, Object.assign({}, v)); D.set(row, Object.assign({}, v)); };   /* 만들어졌는데 아직 읽지 않은 줄 = 적은 값으로 보임(고치기 전에 먼저 읽음) */
  const W = Object.entries(o.where || {}).filter(([k]) => k !== "not"), fits = cond(whereOf(o.where), "");   /* 이 메뉴가 늘 거는 조건 */
  /* 보는 기간 안의 줄인가. 기간을 모르는 보기는 모두 주므로 여기서 거름 */
  const inSpan = (get) => { const p = o.span; if (!p || !o.date) return true; const d = dayOf(get(o.date)); return d >= p.from && d <= p.to; };
  /* 교차표로 온 답({ rows, cols, cells: { '줄|열': [칸들] } })은 칸 하나를 줄 하나로 */
  const flat = (r) => (r.ok && r.cols ? Object.assign({}, r, { rows: Object.entries(r.cells).flatMap(([k, L]) => { const n = k.lastIndexOf("|"); return L.map((x, i) => ({ row: k + "|" + i, cells: Object.assign({ 학생: { v: k.slice(0, n) }, 날짜: { v: k.slice(n + 1) } }, x) })); }) }) : r);
  const part = (eq, range) => ask(Object.assign({ op: "slice", name: o.view }, o.branch && { branch: o.branch() }, range ? { range, month: range.from.slice(0, 7) } : {}, eq || o.only ? { eq: Object.assign({}, o.only, eq) } : {}, o.plans && (o.plans !== "one" || eq || o.only) ? { plans: true } : {})).then(flat);
  const whole = (eq) => { const term = o.span || o.range; return term ? Promise.all(pieces(term).map((range) => part(eq, range))).then((A) => A.find((r) => !r.ok) || (A.length > 1 ? Object.assign({}, A[0], { rows: [...new Map(A.flatMap((r) => r.rows).map((x) => [x.row, x])).values()] }) : A[0])) : part(eq); };
  const warm = () => { if (!o.span && !o.self) part(); };   /* 줄보다 먼저 알아야 할 것을 기다리는 동안 줄도 같이 읽어 둠(답은 reads.mjs가 기억) */
  /* hold = 목록에 없어도 같이 읽을 줄 하나({ 열: id }) — 기간 · 조건으로 거르지 않음 */
  const extra = (r) => { const h = r.ok && o.hold && o.hold(), id = h && Object.values(h)[0]; return !h || r.rows.some((x) => x.row === id) ? r : part(h).then((q) => (q.ok ? Object.assign({}, r, { rows: r.rows.concat(q.rows) }) : r)); };
  const slice = (eq) => whole(eq).then((r) => (r.ok && (o.where || o.span) ? Object.assign({}, r, { rows: r.rows.filter((x) => { const get = (k) => plainText(x.cells[k]); return fits(get) && inSpan(get); }) }) : r)).then(extra);
  function again(rows) {
    rows.forEach((r) => stale.delete(r));
    const parts = o.eq ? [] : [slice()]; if (o.eq) for (let n = 0; n < rows.length; n += MANY) parts.push(slice({ [o.eq]: rows.slice(n, n + MANY).map(idOf) }));   /* 한 줄씩 나란히 부르면 서버가 크게 느려짐(판 134) */
    return Promise.all(parts).then((A) => {
      const got = A.flatMap((r) => (r.ok ? r.rows : [])).filter((x) => rows.includes(keyOf(x.row))).map(keep);
      if (got.length) eyes.forEach((f) => f(got));
    });
  }
  /* 그 칸을 고칠 때 쓰는 서버 칸(고칠 수 없으면 없음) */
  const seat = (row, col) => { const k = o.cols[col], cell = (raw.get(row) || {})[k.at || col], src = cell && !cell.hidden && (k.at ? { t: o.table, id: idOf(row), c: k.c } : cell.src); return src ? { cell, src } : null; };
  /* 이음 표에 저장하는 칸(tie): 지금 이어진 것 [{ v 이은 id, src 이음 줄 }] · 이름들로 바꾸면 → { add [이을 id], drop [뺄 이음 줄 id] }. 이름을 모르는 것(볼 수 없는 줄)은 그대로 둠 */
  const tiesOf = (row, k) => { const x = (raw.get(row) || {})[o.cols[k].at]; return x && !x.hidden ? x.items || [] : null; };
  const namesIn = (v) => [...new Set(String(v == null ? "" : v).split(", ").map((x) => x.trim()).filter(Boolean))];
  function retie(T, now, v) {
    const want = namesIn(v), has = now.map((x) => T.name(x.v)), Z = want.filter((n) => !has.includes(n)).map(T.id), off = now.filter((x, i) => has[i] && !want.includes(has[i])), no = Z.find((z) => z.why) || (off.some((x) => (x.src || {}).t !== T.t) && { why: "이미 이어진 것은 아직 뺄 수 없습니다" });   /* 서버가 이음 줄의 id 를 줄 때만 뺌 */
    return no || { tie: T, add: Z.map((z) => z.v), drop: off.map((x) => x.src.id) };
  }
  const link = (T, own, id) => ({ t: T.t, values: { [T.own]: own, [T.to]: id } });
  const read = () => line(() => { born = new Set(); return slice(o.self && { [o.self]: [o.branch()] }).then((r) => {
    if (!r.ok) return bad(r);
    const young = [...born].filter((row) => !r.rows.some((x) => keyOf(x.row) === row)).map((row) => [row, D.get(row)]);
    raw.clear(); S.clear(); stale.clear(); gone.clear(); young.forEach(([row, v]) => put(row, v)); const rows = r.rows.map(keep), names = r.rows.length ? Object.keys(r.rows[0].cells) : [];
    [...D.keys()].forEach((k) => { if (!raw.has(k)) D.delete(k); });
    return { ok: true, rows, names, sum: r.sum, locked: Object.keys(o.cols).filter((k) => rows.length && !rows.some((w) => (o.cols[k].mark ? !((raw.get(w) || {})[k] || {}).hidden : o.cols[k].tie ? tiesOf(w, k) : seat(w, k)))) };
  }); });

  // ── 칸 고치기 ──
  const toSrv = (col, v) => { const c = o.cols[col], t = typeof v === "string" ? v.trim() : v, k = c.as && codec(c), to = c.to || (k ? k.to : (x) => ({ v: x })); return t === "" || t == null ? { v: (k && k.none) || null } : to(t); };
  /* 칸 하나 → 보낼 것들. 표시 칸(also)은 켜져 있으면 끄고, 되돌리기로 켜져 있던 그 값이 돌아오면 다시 켬 */
  function jobs(x, back) {
    const c = o.cols[x.col], C = raw.get(x.row) || {}; if (c.tie) { const now = tiesOf(x.row, x.col), z = now ? retie(c.tie, now, x.v) : { why: NO }; return z.why ? z : Object.assign(z, { L: [] }); }
    if (c.mark) { const z = c.mark(x.row, x.v); return z.why || !z.cell ? { why: z.why, L: [] } : { L: [{ cell: z.cell, src: z.cell.src, v: "true" }] }; }   /* 딸린 줄 가운데 하나를 켜는 칸 */
    const p = seat(x.row, x.col); if (!p) return { why: NO };
    const z = toSrv(x.col, x.v); if (z.why) return z;
    const L = str(p.cell) === z.v ? [] : [{ cell: p.cell, src: p.src, v: z.v }], f = c.also && C[c.also], id = at(x.row, x.col) + "|";
    if (z.est && !(f && f.src)) return { why: NO };
    if (f && f.src) {
      const on = str(f) === "true", want = !!z.est || (!!back && was.has(id + x.v)); if (on) was.add(id + S.get(x.row)[x.col]);
      if (on !== want) L.push({ cell: f, src: f.src, v: String(want) });
    }
    return { L };
  }
  const even = (col, v) => (o.cols[col] && o.cols[col].snap ? o.cols[col].snap(v) : v);
  function save(list0, back) {
    const list = list0.map((x) => Object.assign({}, x, { v: even(x.col, x.v) }));
    list.forEach((x) => { const k = at(x.row, x.col); pend.set(k, (pend.get(k) || 0) + 1); if (D.has(x.row)) D.get(x.row)[x.col] = x.v; });
    return line(async () => {
      const rows = [...new Set(list.map((x) => x.row))], old = rows.filter((r) => stale.has(r) || !Object.keys(raw.get(r) || {}).length); if (old.length) await again(old);
      const J = list.map((x) => jobs(x, back)), lost = new Set(); let res = { ok: true };
      const no = (part, r) => { part.forEach((n) => lost.add(n)); if (res.ok || cut(r)) res = Object.assign(bad(r), { net: cut(r) }); };
      J.forEach((j, n) => { if (j.why) no([n], j); });
      const send = async (part) => {   /* part = [번호] */
        for (const n of part) {   /* 새 이음 먼저, 옛 이음은 그다음 휴지통 — 이어진 것이 하나도 없는 순간이 없게 */
          const j = J[n], own = list[n].row, go = !j.tie ? [] : [j.add.length && { op: "create", items: j.add.map((id) => link(j.tie, idOf(own), id)) }, j.drop.length && { op: "trash", items: j.drop.map((id) => ({ t: j.tie.t, id })) }].filter(Boolean);
          for (const q of go) { stale.add(own); const r = await ask(q); if (!r.ok) return r; if (q.op === "create") j.add = []; }
        }
        const I = part.flatMap((n) => J[n].L), r = I.length ? await ask({ op: "edits", items: I.map((q) => ({ src: q.src, value: q.v, expect: str(q.cell) })) }) : { ok: true };
        if (I.length) part.forEach((n) => stale.add(list[n].row));   /* 됐든 거절됐든 서버의 지금 값을 다시 읽음 */
        if (!r.ok) return r;
        I.forEach((q) => { q.cell.v = q.v; delete q.cell.text; }); part.forEach((n) => { S.get(list[n].row)[list[n].col] = list[n].v; }); return r;
      };
      const todo = list.map((x, n) => n).filter((n) => !lost.has(n));
      while (todo.length) {
        let n = 0, m = 0; while (n < todo.length && m + J[todo[n]].L.length <= MAX) m += J[todo[n++]].L.length;
        if (n < todo.length && list[todo[n]].row === list[todo[n - 1]].row) { const at0 = todo.findIndex((q) => list[q].row === list[todo[n]].row); if (at0 > 0) n = at0; }   /* 한 줄의 칸들은 나눠 보내지 않음(시즌과 그 기간) */
        const part = todo.splice(0, n), R = [...new Set(part.map((q) => list[q].row))]; let r = await send(part); if (r.ok) continue;
        if (cut(r) || R.length === 1) no(part, r);
        else for (const row of R) { const P = part.filter((q) => list[q].row === row); if (!cut(r)) r = await send(P); if (!r.ok) no(P, r); }
        if (cut(r)) no(todo.splice(0), r);
      }
      if (lost.size < list.length) touched(o.table); list.forEach((x, n) => { const k = at(x.row, x.col), m = pend.get(k) - 1; if (m) pend.set(k, m); else pend.delete(k); if (lost.has(n) && !m && D.has(x.row)) D.get(x.row)[x.col] = S.get(x.row)[x.col]; });
      return Object.assign(res, { lost: [...lost].sort((a, b) => a - b) });
    });
  }

  // ── 줄 더하기 · 휴지통 ──
  /* 적은 값 → 서버 값(빈 칸은 뺌 · 새 줄에 넣을 서버 칸이 없는 칸은 left 로) */
  function values(v) {
    const out = {}, left = [], ties = o.tie ? [[o.tie, o.tie.id]] : [];
    for (const k of Object.keys(v)) { const c = o.cols[k]; if (!c || v[k] === "" || v[k] == null || v[k] === false) continue; if (c.tie) { const z = retie(c.tie, [], v[k]); if (z.why) return z; z.add.forEach((id) => ties.push([c.tie, id])); continue; } if (!c.c) { left.push(k); continue; } const z = toSrv(k, even(k, v[k])); if (z.why) return { why: z.why }; if (z.v != null) out[c.c] = z.v; if (z.est) out[c.alsoC] = "true"; }
    return { out, left, ties };
  }
  /* 보냈는데 답을 못 받음 = 들어갔는지 모름(unsure). 보내기 전에 막힌 것(연결 없음 · 로그인 끊김) · 서버의 거절 = 들어가지 않음 */
  async function add(list) {
    const Z = list.map(values), no = Z.find((z) => z.why); if (no) return { ok: false, why: no.why };
    let tm = null; const items = Z.flatMap((z, n) => [Object.assign({ t: o.table, values: Object.assign({}, o.where && Object.fromEntries(W.filter(([k]) => o.cols[k] && o.cols[k].c).map(([k, v]) => [o.cols[k].c, v])), o.base(), z.out) }, z.ties.length ? { as: "r" + n } : {})].concat(z.ties.map(([T, id]) => link(T, "$r" + n, id))));
    if (items.length > BATCH) return { ok: false, why: "한 번에 이을 수 있는 것은 " + (BATCH - 1) + "개까지입니다" };   /* 여러 줄이면 부른 쪽이 한 줄씩 다시 보냄(view/unsaved.mjs) */
    const r = await Promise.race([Promise.resolve().then(() => call(Object.assign({ op: "create" }, o.branch && { branch: o.branch() }, { items }))).catch(() => null), new Promise((ok) => { tm = setTimeout(ok, o.wait || WAIT, null); })]); clearTimeout(tm);
    const ids = ((r && r.ok && r.made) || []).filter((m) => !m.t || m.t === o.table).map((m) => m.id);
    if (ids.length === list.length) touched(o.table); if (ids.length === list.length) return { ok: true, rows: ids.map((id, n) => { const row = keyOf(id); put(row, list[n]); born.add(row); return { row, left: Z[n].left }; }) };
    if (!r || r.ok || r.why === BLUR) return { ok: false, unsure: true, net: true, why: NET };
    return { ok: false, why: say(r.why), net: cut(r) };
  }
  const items = (rows) => rows.map((row) => ({ t: o.table, id: idOf(row) }));
  /* 답을 못 받았을 때 목록에서 확인: 모두 옮겨졌나(here = 목록에 있어야 하나) */
  const went = (rows, here) => slice().then((r) => { if (!r.ok) return false; const L = new Set(r.rows.map((x) => keyOf(x.row))); return rows.every((row) => L.has(row) === here); });
  /* 줄들을 나눠 보냄 → { ok, why, net, ask, done } */
  async function inTurn(rows, op, after) {
    const done = [];
    while (done.length < rows.length) {
      const part = rows.slice(done.length, done.length + MANY), sent = await ask(Object.assign({ items: items(part) }, op)), r = cut(sent) && (await went(part, op.op === "restore")) ? { ok: true } : sent;
      if (!r.ok) return Object.assign(r.need_confirm ? { ok: false, ask: { title: "같이 휴지통으로 가는 학습 줄이 있습니다", sub: "이 일이 일으키는 것", lines: r.rows.map(kin).concat(r.why || []), ok: "휴지통으로" } } : bad(r), { done });
      part.forEach(after); done.push(...part);
    }
    touched(o.table); return { ok: true, done };
  }
  const kin = (x) => x.label + " " + x.n + "개";
  const preview = (rows) => (rows.length > MANY ? Promise.resolve({ ok: false, why: "한 번에 " + MANY + "줄까지 지울 수 있습니다 · 지금 고른 줄 " + rows.length }) : line(async () => {
    const r = await ask({ op: "trashPreview", items: items(rows) }); if (!r.ok) return bad(r);
    return r.blocked ? { ok: false, why: r.blocked } : { ok: true, lines: r.rows.filter((x) => x.t !== o.table).map(kin) };
  }));
  const trash = (rows, sure) => line(() => inTurn(rows, Object.assign({ op: "trash" }, sure ? { confirm: true } : {}), (row) => gone.add(row)));
  const restore = (rows) => line(() => inTurn(rows, { op: "restore" }, (row) => { gone.delete(row); stale.add(row); }));
  const run = (op, rows) => line(async () => { const r = await ask(op(rows.map(idOf))); if (r.need_over) return r; rows.forEach((row) => stale.add(row)); return r.ok ? r : Object.assign(bad(r), { net: cut(r) }); });

  return {
    warm,
    read, save, add, sync: (rows) => line(() => again(rows)), preview, trash, restore, run, rowOf: keyOf, rows: () => [...raw.keys()].filter((row) => !gone.has(row)),
    val: (row, col) => { const r = D.get(row); return r && r[col] != null ? r[col] : o.cols[col] ? "" : cellText((raw.get(row) || {})[col]); },
    /* 편집 모드에서 모아 두는 값: show = 보이는 값만 바꿈(서버로 안 보냄) · unshow(칸들, 되돌림) = 그만 붙듦(되돌림이면 서버 값으로) */
    show(list) { list.forEach((x) => { const k = at(x.row, x.col); pend.set(k, (pend.get(k) || 0) + 1); if (D.has(x.row)) D.get(x.row)[x.col] = even(x.col, x.v); }); },
    unshow(list, revert) { list.forEach((x) => { const k = at(x.row, x.col), m = (pend.get(k) || 1) - 1; if (m) pend.set(k, m); else pend.delete(k); if (revert && D.has(x.row) && S.has(x.row)) D.get(x.row)[x.col] = S.get(x.row)[x.col]; }); },
    cell: (row, name) => (raw.get(row) || {})[name], busy: (row, col) => pend.has(at(row, col)),
    /* 서버가 그 칸의 값 이름을 바꿈(옵션 이름): 그 값을 쓰는 줄의 글자를 같이 바꾸고 다시 그리게 함. 색 · 순서만 바뀌었으면 다시 그리기만 */
    swap(col, from, to) { const R = [...D.keys()].filter((row) => from != null && S.get(row)[col] === from); if (from !== to) R.forEach((row) => { const C = (raw.get(row) || {})[col]; if (D.get(row)[col] === from) D.get(row)[col] = to; S.get(row)[col] = to; if (C) { C.v = to; delete C.text; } }); eyes.forEach((f) => f(R)); },
    src: (row, col) => (seat(row, col) || {}).src,
    watch: (f) => { eyes.add(f); return () => eyes.delete(f); }, redraw: () => eyes.forEach((f) => f([])),   /* redraw = 값은 그대로, 다시 그리기만 */
  };
}
