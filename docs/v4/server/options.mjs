// 옵션 목록 — 보기 '옵션항목'(목록 · 값 · 순서 · 사용 · 색)의 줄을 들고, 새 값 · 이름 · 색 · 순서 고치기를 창구 말로 바꿔 보낸다. 어느 메뉴의 어느 칸인지 모른다.
//   optionLists(call) → { take(답의 줄들), of(목록) → [{ v, t, c, id 서버 번호 }] 쓰는 값만 순서대로 · off(목록) → 쓰지 않는 값만, edit(목록, closed, 바뀜, bare) → 고르기 판의 edit 또는 null(bare = 값이 아직 없는 목록도 고침 — 권한은 다른 목록으로 앎) }
//     closed = 서버가 값을 정한 목록(shut(tables 답의 optionLists[목록]) — 값을 더할 수 있으면 add): 색 · 순서만. 고칠 권한이 없으면(칸에 src 가 없음) null = 고르기만
//     바뀜(앞 이름, 새 이름) = 서버에 들어간 뒤 부름(색 = 같은 이름 둘 · 순서 = 없음) — 이름을 바꾸면 그 값을 쓰는 줄의 글자도 서버가 같이 바꾼다(판 81)
//     add(값, 색코드) = 학원 추가 색(목록 color)만 색코드도. 그 목록은 색을 고르는 자리들이 읽는 곳(inputs/color/own.mjs)에도 둠
//     off = 사용 중지 — 그 값을 쓰던 줄의 글자는 남고, 같은 이름을 더하면 색 · 순서째로 돌아옴
//     remove = 아주 삭제(사용 중지한 값도) — 어디에도 안 쓴 값만, 쓰는 값이면 서버가 곳 수와 함께 거절. check(값) = 지울 수 있는지만 물어봄 → { ok, why }(서버 판 181)
//     shift(값, 목록, 몇 번째) = 짝이 되는 목록으로 옮김 — 쓰인 값이면 서버가 건수와 함께 거절(판 232)
//   spare(쓴 색들) → 안 쓴 색(쓴 색에 더함)
//   고치면 여기 목록이 바로 바뀌고, 보내기는 한 줄로 세운다. 거절이면 되돌리고 { ok: false, why }
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 67 · 81 · 116 · 124
import { once } from "../core/once.mjs?v=c6384263";
import { cellText, say } from "./rows.mjs?v=c6384263";
import { glyph } from "../icons/glyphs.mjs?v=c6384263";
import { byName, own, takeOwn } from "../inputs/color/own.mjs?v=c6384263";

const TABLE = "option_items", COLOR = "color", MAX = 20;   /* edits 한 번에 보낼 칸 */
const COL = { 값: "name", 순서: "ord", 사용: "in_use", 색: "color", 아이콘: "icon" };
/* 일정 세부 목록은 색을 비워 둔 값도 서로 다른 색 — 그 목록에서 안 쓴 색을 차례대로(캘린더 · 표 칸 · 필터가 모두 이 색) */
const SPARE = ["파랑", "초록", "주황", "보라", "분홍", "노랑", "빨강", "갈색", "회색"], EVENTS = ["event_kind_academy", "event_kind_work", "school_event_kind", "student_event_kind", "send_kind"], ICONED = EVENTS.concat("bill_event_kind", "staff_event_kind");   /* ICONED = 아이콘도 정하는 목록(일정 세부 — 고르기 창과 보조창 머리에만 나옴, 캘린더 블록에는 없음, 대표 261224) */
/* 값을 더할 수 없는 목록인가(tables 답의 optionLists[목록]) — add 를 주지 않는 서버는 closed 로 */
export const shut = (M) => !M || (M.add == null ? !!M.closed : !M.add);
export const spare = (used) => { const c = SPARE.find((x) => !used.includes(x)) || "회색"; used.push(c); return c; };
const tint = (key, L) => { if (!EVENTS.includes(key)) return L; const used = L.map((x) => x.c).filter(Boolean); return L.map((x) => (x.c ? x : Object.assign({}, x, { c: spare(used) }))); };
export function optionLists(call) {
  let L = [], tail = Promise.resolve();
  const keep = (x) => { const C = x.cells, at = (k) => (C[k] ? cellText(C[k]) : ""); return { id: x.row, key: at("목록"), 값: at("값"), 순서: at("순서"), 사용: at("사용"), 색: at("색"), 아이콘: at("아이콘"), hex: at("색값"), can: !!(C["색"] && C["색"].src) }; };
  /* 학원이 더한 색(목록 color)은 색을 쓰는 모든 자리가 읽는 곳에 둠 */
  const mix = (x) => ({ id: x.id, n: x.값, hex: x.hex, off: x.사용 === "false" }), tell = () => takeOwn(all(COLOR).map(mix), L.some((x) => x.can) ? (n, hex) => add(COLOR, n, hex) : null);
  const take = (rows) => { L = rows.map(keep); tell(); };
  const all = (key) => L.filter((x) => x.key === key).sort((a, b) => a.순서 - b.순서), live = (key) => all(key).filter((x) => x.사용 !== "false");
  const ask = (op) => Promise.resolve(call(op)).then((r) => r || { ok: false }, () => ({ ok: false, why: "net" }));
  const line = (job) => { const p = tail.then(job); tail = p.catch(() => {}); return p; };
  /* W = [[옵션, 칸, 새 값]] */
  function put(W, done) {
    W = W.filter(([x, k, v]) => x[k] !== v).map(([x, k, v]) => ({ x, k, v, was: x[k] })); W.forEach((w) => { w.x[w.k] = w.v; });
    return line(async () => {
      for (let n = 0; n < W.length; n += MAX) {
        const r = await ask({ op: "edits", items: W.slice(n, n + MAX).map((w) => ({ src: { t: TABLE, id: w.x.id, c: COL[w.k] }, value: w.v === "" ? null : w.v, expect: w.was === "" ? null : w.was })) });
        if (r.ok) continue;
        W.slice(n).forEach((w) => { if (w.x[w.k] === w.v) w.x[w.k] = w.was; });
        const now = await ask({ op: "slice", name: "옵션항목" }); if (now.ok) take(now.rows);   /* 다른 곳에서 먼저 바뀌었을 수 있음 */
        return { ok: false, why: say(r.why) };
      }
      if (W.some((w) => w.x.key === COLOR)) tell(); done(); return { ok: true };
    });
  }
  function add(key, t, hex = "") {
    const off = all(key).find((x) => x.값 === t); if (off) return put([[off, "사용", "true"]], () => {});   /* 쓰지 않던 값이면 다시 켬 */
    const color = EVENTS.includes(key) ? spare(all(key).map((o) => o.색).filter(Boolean)) : "", x = { id: null, key, 값: t, 순서: String(all(key).reduce((m, o) => Math.max(m, +o.순서), 0) + 1), 사용: "true", 색: color, hex, can: true }; L.push(x);   /* 일정 세부 = 보이는 색을 그대로 저장(하나를 바꿔도 다른 색은 그대로 — 대표 261224) */
    return line(async () => {
      const r = await ask({ op: "create", items: [{ t: TABLE, values: Object.assign({ list_key: key, name: t, ord: x.순서 }, color && { color }, hex && { hex }) }] });
      if (r.ok) { x.id = r.made[0].id; if (hex) takeOwn(own().concat(mix(x)), (n, h) => add(COLOR, n, h)); return { ok: true }; }
      L = L.filter((o) => o !== x); return { ok: false, why: say(r.why) };
    });
  }
  /* 아주 삭제: 목록에서 먼저 빼고, 거절이면 제자리로 */
  function drop(x, done) {
    if (!x) return Promise.resolve({ ok: false, why: "이미 없는 값입니다" }); L = L.filter((o) => o !== x);
    return line(async () => { const r = await ask({ op: "dropOption", id: x.id }); if (!r.ok) { L.push(x); return { ok: false, why: say(r.why) }; } if (x.key === COLOR) tell(); done(x.값, x.값); return { ok: true }; });
  }
  /* 짝이 되는 목록으로 옮김(창구 판 232): 먼저 옮겨 보이고, 거절이면 제자리. 자리(순서)는 서버가 다시 매기므로 끝나면 다시 읽음 */
  function shift(x, to, n, done) {
    if (!x) return Promise.resolve({ ok: false, why: "이미 없는 값입니다" }); const was = [x.key, x.순서], next = all(to)[n - 1]; x.key = to; x.순서 = String(next ? +next.순서 - 0.5 : all(to).reduce((m, o) => Math.max(m, +o.순서), 0) + 1);
    return line(async () => { const r = await ask({ op: "moveOption", id: x.id, to, ord: n }); if (!r.ok) { [x.key, x.순서] = was; return { ok: false, why: say(r.why) }; } const now = await ask({ op: "slice", name: "옵션항목" }); if (now.ok) take(now.rows); done(x.값, x.값); return { ok: true }; });
  }
  const check = (x) => line(async () => { const r = x ? await ask({ op: "dropOption", id: x.id, check: true }) : { ok: false, why: "이미 없는 값입니다" }; return r.ok ? { ok: true } : { ok: false, why: say(r.why) }; });
  function edit(key, closed, done, bare) {
    const X = (v) => live(key).find((x) => x.값 === v), any = (v) => all(key).find((x) => x.값 === v); if (!(bare && !all(key).length ? L : live(key)).some((x) => x.can)) return null;
    const E = { order: (vs) => put(vs.map((v, n) => [X(v), "순서", String(n + 1)]), () => done()), color: (v, c) => put([[X(v), "색", byName.to(c).v]], () => done(v, v)) }; if (key === COLOR) delete E.color; if (ICONED.includes(key)) E.icon = (v, name) => put([[X(v), "아이콘", name]], () => done(v, v));
    return closed ? E : Object.assign(E, { add: (t, hex) => add(key, t, hex), off: (v) => put([[X(v), "사용", "false"]], () => done(v, v)), remove: (v) => drop(any(v), done), shift: (v, to, n) => shift(any(v), to, n, done), check: (v) => check(any(v)), name: (v, t) => put([[X(v), "값", t]], () => done(v, t)) });
  }
  const face = (x) => ({ v: x.값, t: x.값, c: x.key === COLOR ? x.id : byName.as(x.색), id: x.id, ...(x.아이콘 && { icon: x.아이콘, art: glyph(x.아이콘) }) });
  return { take, edit, of: (key) => once(face, key, () => tint(key, live(key).map(face))), off: (key) => all(key).filter((x) => x.사용 === "false").map(face) };
}
