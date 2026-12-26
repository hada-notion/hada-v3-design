// 수강의 시간표 창 — 수강 하나가 들어갈 시간표 블록을 주간 캘린더에서 고르거나 새로 만든다(대표 261226 — 서버 저장소 docs/결정/화면/수강-추가에서-시간표도.md).
//   blockWin(X { call 창구, branch() 지금 관 }, o { home, at, notice, id 수강 id, of(칸) 그 수강 줄의 글, cfg 구성의 blocks { op, by, list 블록 보기, mine 수강의 블록 보기, eq 그 보기를 거를 칸, cls 수강 줄의 클래스 id 칸, name 클래스 이름 칸, who 학생 칸, from 시작일 칸 }, done(답) 저장된 뒤 }) → 가운데 창(view/sub-win.js)
//   왼쪽 = 학생 · 클래스 · 수업 요일(고른 것) · 시작일(보기만) + [저장] · 오른쪽 = 날짜 없는 한 주(cal/draw.js — 시간표와 같은 그림)
//   그 클래스의 블록 = 또렷하게, 누르면 고름 · 다른 클래스의 블록 = 흐리게(겹침만 보임) · 빈 칸을 끌면 새 시간(점선 — 다시 누르면 없어짐). 저장 = 창구 말 하나(cfg.op)로 한 번에
import { css, style } from "../core/dom.js?v=fabfdf4e";
import { calCss, weekHtml } from "../cal/draw.js?v=fabfdf4e";
import { DEF, WEEK } from "../cal/look.mjs?v=fabfdf4e";
import { HOUR, clock, weekOf } from "../cal/logic.mjs?v=fabfdf4e";
import { weekday, ymd } from "../core/span.mjs?v=fabfdf4e";
import { blockTone } from "../inputs/pick-board/draw.js?v=fabfdf4e";
import { cellText, say } from "../server/rows.mjs?v=fabfdf4e";
import { subWin } from "../view/sub-win.js?v=fabfdf4e";

const winCss = css`
.bw{display:flex;flex-direction:column}
.bw>.cx{flex:1;min-height:0}
.bw .cx-ev.faint{opacity:.45;cursor:default}
.bw .cx-ev.picked{box-shadow:inset 0 0 0 var(--선-굵게) var(--강조)}
.bw .cx-ev.fresh,.bw-g{background:var(--강조-연한바탕);color:var(--강조);outline:var(--간격-1) dashed var(--강조);outline-offset:calc(-1 * var(--간격-1))}
.bw .cx-x{cursor:crosshair}
.bw-g{position:absolute;left:var(--간격-2);right:var(--간격-2);top:calc(var(--s) * 100%);height:calc((var(--e) - var(--s)) * 100%);border-radius:var(--모서리-4);padding:var(--간격-2) var(--간격-붙임);font-size:var(--글자-12);pointer-events:none}
`;
const DOW = ["일", "월", "화", "수", "목", "금", "토"], STEP = 30, mins = (t) => { const m = /^(\d+):(\d+)/.exec(String(t || "")); return m ? +m[1] * HOUR + +m[2] : null; }, hm = (m) => String(Math.floor(m / HOUR)).padStart(2, "0") + ":" + String(m % HOUR).padStart(2, "0");
const v = (c) => (!c ? "" : c.v == null ? "" : String(c.v)), ids = (c) => (!c ? [] : c.many ? (c.items || []).map((x) => String(x.v)) : String(c.v || "").replace(/[{}]/g, "").split(",").map((x) => x.trim()).filter(Boolean));
export async function blockWin(X, o) {
  style(calCss); style(winCss);
  const C = o.cfg, read = (q) => Promise.resolve(X.call(Object.assign({ op: "slice", branch: X.branch() }, q))).then((r) => (r && r.ok ? r.rows || [] : null), () => null);
  const [all, mine] = await Promise.all([read({ name: C.list }), read({ name: C.mine, eq: { [C.eq]: o.id } })]);
  if (!all || !mine) return o.notice("시간표를 읽지 못했습니다");
  const cls = o.of(C.cls), today = ymd(new Date()), days = weekOf(today, 7), dayAt = (n) => days.find((d) => weekday(d) === n);
  const B = all.map((r) => ({ id: r.start, d: Number(v(r.cells.요일)), s: mins(v(r.cells.시작)), e: mins(v(r.cells.끝)), name: cellText(r.cells.클래스), mine: ids(r.cells.클래스ids).concat(v(r.cells.클래스id)).includes(cls), off: v(r.cells.보강시간) === "true", end: v(r.cells.적용끝) })).filter((b) => b.s != null && b.e != null && !b.off && (!b.end || b.end >= today));
  const live = mine.filter((r) => { const t = v(r.cells.연결끝); return !t || t >= today; }).map((r) => v(r.cells.시간표id)), on = new Set(live.filter((id) => B.some((b) => b.id === id))), made = [];
  const picked = () => B.filter((b) => on.has(b.id)).concat(made).sort((a, b) => a.d - b.d || a.s - b.s), text = () => picked().map((b) => DOW[b.d] + " " + clock(b.s)).join(" · ");
  let busy = false, redraw = () => {};
  const w = subWin(o.home, { title: [o.of(C.who), "시간표"].filter(Boolean).join(" · "), stay: true, notice: o.notice, over: o.over || (() => {}),
    rows: [{ key: "who", label: "학생", input: "글", kind: "글", ro: "수강의 학생입니다" }, { key: "cls", label: "클래스", input: "글", kind: "글", ro: "수강의 클래스입니다" }, { key: "when", label: "수업 요일", input: "글", kind: "글", ro: "오른쪽 캘린더에서 고릅니다" }, { key: "from", label: "수강 시작일", input: "글", kind: "글", ro: "수강에 적힌 시작일입니다" }],
    value: (k) => (k === "when" ? text() : k === "who" ? o.of(C.who) : k === "cls" ? o.of(C.name) : o.of(C.from)), save: () => {},
    side: { title: "수업 요일", note: "블록을 눌러 고르거나, 빈 칸을 끌어 새 시간을 만듭니다", wide: true, draw(box, api) {
      box.classList.add("bw");
      redraw = () => {
        const tone = blockTone("파랑"), gray = blockTone("회색");
        const E = B.map((b) => ({ id: b.id, from: dayAt(b.d), to: dayAt(b.d), s: b.s, e: b.e, title: b.name, tone: b.mine ? tone : gray })).concat(made.map((b, i) => ({ id: "new" + i, from: dayAt(b.d), to: dayAt(b.d), s: b.s, e: b.e, title: "새 시간", more: o.of(C.who), tone })));
        box.innerHTML = weekHtml({ day: days[0], today: "", at: "", now: 0, E, max: 2, L: Object.assign({}, DEF, { cal: WEEK, wd: 7, gap: HOUR }), bare: true, still: true });
        box.querySelectorAll(".cx-ev").forEach((el) => { const id = el.dataset.id, b = B.find((x) => x.id === id); el.classList.add(!b ? "fresh" : !b.mine ? "faint" : on.has(id) ? "picked" : "plain"); if (b && b.mine) el.setAttribute("aria-pressed", on.has(id)); });
        api.refresh();
      };
      box.addEventListener("click", (e) => { const el = e.target.closest(".cx-ev"); if (!el) return; const id = el.dataset.id, b = B.find((x) => x.id === id); if (!b) made.splice(+id.slice(3), 1); else if (!b.mine) return; else if (on.has(id)) on.delete(id); else on.add(id); redraw(); });
      box.addEventListener("pointerdown", (e) => {
        const col = e.target.closest(".cx-x"); if (!col || e.target.closest(".cx-ev") || e.button) return;
        const T = box.querySelector(".cx-t"), h0 = +T.dataset.from, h1 = +T.dataset.to, r = col.getBoundingClientRect(), snap = (y) => Math.max(h0, Math.min(h1, h0 + Math.round((((y - r.top) / r.height) * (h1 - h0)) / STEP) * STEP)), s = Math.min(snap(e.clientY), h1 - STEP), g = Object.assign(document.createElement("div"), { className: "bw-g" }); let end = s + HOUR;
        const move = (m) => { end = Math.max(s + STEP, snap(m.clientY)); g.style.setProperty("--s", (s - h0) / (h1 - h0)); g.style.setProperty("--e", (end - h0) / (h1 - h0)); g.textContent = clock(s) + "–" + clock(end); };
        col.append(g); move(e); col.setPointerCapture(e.pointerId);
        const up = () => { col.removeEventListener("pointermove", move); col.removeEventListener("pointerup", up); col.removeEventListener("pointercancel", up); made.push({ d: weekday(col.dataset.day), s, e: Math.min(end, h1) }); redraw(); };
        col.addEventListener("pointermove", move); col.addEventListener("pointerup", up); col.addEventListener("pointercancel", up);
      });
      redraw(); return { refresh() {} };
    } },
    done: { label: "저장", async run() {
      if (busy) return; busy = true;
      const r = await Promise.resolve(X.call({ op: C.op, [C.by]: o.id, timetables: [...on], blocks: made.map((b) => ({ weekday: String(b.d), start_time: hm(b.s), end_time: hm(b.e) })) })).catch(() => null); busy = false;
      if (!r || !r.ok) return o.notice(say(r ? r.why : "net"));
      w.close(); o.done(r);
    } } });
  w.at(o.at); return w;
}
