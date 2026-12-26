// 캘린더에서 자기 일정에 바로 하는 일 — 옮기기 · 줄 메뉴(그 메뉴의 일 · 고치기 · 지우기) · 되돌리기. 저장 길은 그 메뉴의 명세(server-list.js)를 그대로 쓴다.
//   자기 일정 = 이 캘린더 메뉴의 표에서 온 줄(예정 회차는 뺌). 다른 분류의 일정은 보기만 — 고치는 것은 원본 화면(서버 저장소 docs/결정/화면/캘린더-한-모델과-단면.md)
//   calDo({ m 메뉴 구성, form(메뉴 key, 날짜) 그 날짜가 든 기간의 명세, env, home 창이 딸릴 자리, pin(점) → 창을 놓을 자리, set(일정, 자리) 화면에 먼저 그림, load() 다시 읽음, open(일정) 보조창, fixes(일정) 여기서 고치는 자료인가 }) → { own(일정), grab(일정) → { time 시각, stop 끝 시각, days 끝 날 — 바꿀 수 있는 것 } 또는 null, move(일정, 자리), menu(일정, 점), back("was" | "now"), hist() }
import { ask } from "../core/ask.js";
import { popMenu } from "../core/menu.js";
import { changes } from "../cal/drag.mjs";
import { dayName } from "../cal/draw.js";
import { clock } from "../cal/logic.mjs";
import { seats } from "../cal/source.mjs";
import { editWin } from "./cal-form.js";
import { stepIn } from "./sub-win.js";
import { NONE } from "./page.js";

export function calDo(o) {
  const { m, form, env } = o, C = seats(m), undo = [], redo = []; let tail = Promise.resolve();
  const own = (e) => !!m.table && e.src.t === m.table && !e.plan && !!form(m.key), hist = () => { tidy(); env.hist({ undo: undo.length > 0, redo: redo.length > 0 }); };
  /* 닫은 보조창에서 고친 것 = 그 창을 화면에서만 떼고 살려 두었다가(ride { hist, back, destroy }) 되돌릴 차례가 오면 그 창이 되돌림. 되돌릴 것 · 다시 할 것이 없어지면 차례에서 빠짐 */
  const rides = new Set(), can = (r, k) => !(k === "redo" && r.shut) && !!(r.hist() || {})[k];
  function tidy() { [[undo, "undo"], [redo, "redo"]].forEach(([L, k]) => { for (let n = L.length - 1; n >= 0; n--) if (L[n].ride && !can(L[n].ride, k)) L.splice(n, 1); rides.forEach((r) => { if (can(r, k) && !L.some((x) => x.ride === r)) L.push({ ride: r }); }); }); }
  const gone = (r) => { rides.delete(r); [undo, redo].forEach((L) => { for (let n = L.length - 1; n >= 0; n--) if (L[n].ride === r) L.splice(n, 1); }); r.destroy(); };
  function ride(r) { redo.length = 0; rides.forEach((x) => { x.shut = true; }); rides.add(r); if (rides.size > 6) gone(rides.values().next().value); hist(); }
  const line = (job) => { const p = tail.then(job); tail = p.catch(() => {}); return p; };   /* 앞 일이 끝난 다음에 */
  /* 걸음의 day = 지금 그 줄이 있는 날(되돌릴 때 읽음) · from = 옮기기 전의 날(다시 할 때 읽음) */
  /* 그 줄이 든 기간을 읽은 명세(못 읽으면 알리고 없음) */
  async function ready(day, key = m.key) { const F = form(key, day), r = await F.load(); if (r.ok) return F; env.notice(r.why); return null; }
  const kept = (step) => { o.park(); undo.push(step); redo.length = 0; rides.forEach((r) => { r.shut = true; }); hist(); }, again = (text) => env.notice(text, () => back("was"));
  /* 보기 설정의 걸음 { name, look(되돌리기인가), on 이어 친 것 } — 저장이 없어 기간을 읽지 않음. 이어 친 글 · 확대는 앞 걸음에 합침 */
  function looked(step) { const x = undo[undo.length - 1]; if (step.on && x && x.on === step.on && !redo.length) x.now = step.now; else { undo.push(step); redo.length = 0; } hist(); }
  const back = (k) => line(async () => {
    const [from, to] = k === "was" ? [undo, redo] : [redo, undo], z = from[from.length - 1]; if (!z) return env.notice(NONE[k]); if (z.look) { from.pop(); to.push(z); z.look(z[k]); hist(); return env.notice((k === "was" ? "되돌림 · " : "다시 함 · ") + z.name); }
    if (z && z.ride) { if (k === "was") z.ride.shut = false; z.ride.back(k); return hist(); }
    const x = z, F = x && (await ready(k === "was" ? x.day : x.from || x.day, x.key)); if (!F) return;
    const r = await x.go(F, k === "was"); if (!r.net) from.pop(); if (r.ok) to.push(x); hist(); env.notice(r.ok ? (k === "was" ? "되돌림 · " : "다시 함 · ") + x.name : r.why); return o.load();
  });
  /* 추가한 줄 — 되돌리면 휴지통, 다시 하면 되살림. 삭제할 수 없는 자료(비용)는 뺌 */
  function added(row, key, day) { const F = form(key, day); if (F && F.drop) kept({ name: F.noun + " 추가", key, day, go: (G, un) => (un ? G.trash([row], true) : G.restore([row])) }); }
  const move = (e, z) => { o.set(e, z); return line(async () => {
    const F = await ready(e.from), row = "srv:" + e.src.id, L = F ? changes(C, (k) => F.value(row, k), z).map((x) => Object.assign({ row }, x)) : [], r = F ? await F.save(L) : {};
    if (F && !r.ok) env.notice(r.why); if (r.ok && L.length) { kept({ name: e.title, day: z.from, from: e.from, go: (G, un) => G.save(L.map((x) => ({ row, col: x.col, v: un ? x.was : x.v })), un) }); again("'" + e.title + "' · " + [dayName(z.from) + (z.to > z.from ? " ~ " + dayName(z.to) : ""), clock(z.s) + (z.e != null ? "–" + clock(z.e) : "")].filter(Boolean).join(" ")); }
    return o.load();
  }); };
  const run = (e, row, F, job) => line(async () => {
    let r = await job.run([row]); if (r.ask) { if (!(await ask(r.ask))) return { ok: false }; r = await job.run([row], true); } if (!r.ok) { env.notice(r.why); return r; }
    const text = ["'" + e.title + "'", job.done, r.say].filter(Boolean).join(" · "); if (job.back) { kept({ name: e.title, day: e.from, go: (G, un) => (G.jobs.find((j) => j.key === job.key) || job).back(r.items, [row], un) }); again(text); } else env.notice(text);
    o.load(); return r;
  });
  async function menu(e, at) {
    const F = await line(() => ready(e.from)), row = "srv:" + e.src.id; if (!F) return; const jobs = (F.jobs || []).filter((j) => j.fits && j.fits(row)), pick = {};
    jobs.forEach((j, n) => { pick["job" + n] = () => (j.open ? j.open([row], { home: o.home, at: o.pin(at), notice: env.notice, day: e.from, run: (x) => run(e, row, F, x).then((r) => ({ ok: !!r.ok })) }) : run(e, row, F, j)); });
    pick.open = () => o.open(e); pick.fix = () => { o.open(e); const body = o.side && o.side(); let w = null; const st = body && stepIn(body, { title: F.noun + " 고치기", back: () => (w ? w.close() : st.close()) });   /* 고치기 = 가운데 창 없이 그 일정의 보조창 안 한 단계(대표 261227 "넷 다 옮겨줘") — 보조창이 없는 자리만 작은 창 */
      return editWin(st ? st.home : o.home, st ? st.home : o.pin(at), { flat: !!st, over: () => { if (st) st.close(); }, form: F, row, notice: env.notice, done: o.load, gone: () => { if (st) st.close(); o.load(); } }).then((x) => { w = x; if (!x && st) st.close(); return x; }); }; pick.drop = () => run(e, row, F, { done: F.drop.done, run: (rows, sure) => F.trash(rows, sure), back: (items, rows, un) => (un ? F.restore(rows) : F.trash(rows, true)) });
    popMenu(Object.assign({ label: e.title + " 일정 메뉴", pick: (k) => pick[k](), items: [{ k: "open", icon: "openout", label: "열기", sub: "보조창" }].concat(o.fixes(e) ? { k: "fix", icon: "edit", label: "고치기" } : [], jobs.map((j, n) => ({ k: "job" + n, icon: j.icon, label: j.label, red: j.danger, line: n === 0 })), F.drop ? [{ k: "drop", icon: "trash", label: F.drop.label, sub: F.drop.sub, line: true }] : []) }, at));
  }
  return { looked, added, ride, destroy() { [...rides].forEach(gone); }, own, grab: (e) => (C.from && own(e) ? { time: !!C.s, stop: !!C.e, days: !!C.to } : null), move, menu, back, hist };
}
