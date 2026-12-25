// 과목 지도 고치기 — 코스(행) · 단계(열)를 더하고 · 이름 바꾸고 · 끌어 옮기고 · 빼기, 빈 칸에 교재 넣기. 그리는 것은 menus/grids.js 「과목지도」(data-ax · data-more · data-put).
//   mapEdit(H) → (box, { cut 고른 과목 이름, home, notice, pull() 다시 읽기, pane 추가를 적을 보조창(view/page.js) }) → { destroy() } · H = { call 창구, lists(보기) → 줄들, at(줄, 열) → 글, branch() → 관 id, all() 전체 관인가, form(menus/form.js 의 H) }
//   하나하나 바로 저장하고 알림의 [되돌리기]로 되돌림. 교재가 든 코스 · 단계를 뺄 때만 고른 클래스 수를 보이고 한 번 물음
// 정한 것: 서버 저장소 docs/결정/제품/커리큘럼-축-고치기.md · docs/결정/화면/커리큘럼-지도-배치.md(대표 261221) · 창구 = docs/화면-창구-연결.md 판 118
import { ask } from "../core/ask.js?v=7feb70e2";
import { css, style } from "../core/dom.js?v=7feb70e2";
import { josa } from "../core/josa.mjs?v=7feb70e2";
import { popMenu } from "../core/menu.js?v=7feb70e2";
import { say } from "../server/rows.mjs?v=7feb70e2";
import { askForm } from "./form.js?v=7feb70e2";

const mapCss = css`
.cr [data-ax]{cursor:pointer;touch-action:none;user-select:none}
.cr [data-ax]:hover,.cr [data-ax]:focus-visible{background:var(--바탕-종이);outline:none}
.cr .gone{opacity:.4}
.cr .lead-x{box-shadow:inset var(--선-굵게) 0 0 0 var(--강조)}
.cr .tail-x{box-shadow:inset calc(-1 * var(--선-굵게)) 0 0 0 var(--강조)}
.cr .lead-y{box-shadow:inset 0 var(--선-굵게) 0 0 var(--강조)}
.cr .tail-y{box-shadow:inset 0 calc(-1 * var(--선-굵게)) 0 0 var(--강조)}
`;
const AX = { x: { view: "단계목록", t: "curriculum_stages", name: "단계", to: ["앞으로 옮기기", "뒤로 옮기기"] }, y: { view: "코스목록", t: "curriculum_courses", name: "코스", to: ["위로 옮기기", "아래로 옮기기"] } }, FAR = 5, MARK = ["lead-x", "tail-x", "lead-y", "tail-y"];
/* 줄들을 새 차례로: 순서가 달라진 줄만 → [{ id, was, v }] */
export const reord = (L, id, to) => { const ids = L.map((x) => x.id), rest = ids.filter((x) => x !== id); rest.splice(to, 0, id); return rest.map((x, n) => ({ id: x, was: L.find((q) => q.id === x).ord, v: n + 1 })).filter((x) => x.was !== x.v); };
export const mapEdit = (H) => (box, o) => {
  style(mapCss); let D = null, moved = false;
  const send = (op) => Promise.resolve(H.call(Object.assign({ branch: H.branch() }, op))).then((r) => (r.ok ? r : { ok: false, why: say(r.why) }), () => ({ ok: false, why: say("net") }));
  const mine = (a) => H.lists(AX[a].view).filter((x) => H.at(x, "과목") === o.cut() && H.at(x, "관id") === H.branch()).sort((p, q) => H.at(p, "순서") - H.at(q, "순서")).map((x) => ({ id: x.row, name: H.at(x, "이름"), ord: Number(H.at(x, "순서")), cells: Number(H.at(x, "칸수")), uses: Number(H.at(x, "클래스수")) }));
  const subject = () => (H.lists("과목목록").find((x) => H.at(x, "이름") === o.cut()) || {}).row;
  /* 일 하나 = 보내고 · 다시 읽고 · 되돌리는 일을 알림에 */
  async function act(op, text, back) { const r = await send(op); if (!r.ok) o.notice(r.why); else { o.pull(); o.notice(text, async () => { const b = await send(back(r)); o.pull(); if (!b.ok) o.notice(b.why); }); } return r; }
  const made = (t) => (r) => ({ op: "trash", items: [{ t, id: r.made[0].id }] }), edits = (t, c, L, k) => ({ op: "edits", items: L.map((x) => ({ src: { t, id: x.id, c }, value: String(x[k]), expect: String(x[k === "v" ? "was" : "v"]) })) });
  const win = (at, title, label, f, run, adds) => { const go = (b) => askForm(H.form, Object.assign({ home: o.home, at, notice: o.notice, title, label, of: () => "", fields: [Object.assign({ key: "v", need: true }, f)], run: ({ v }) => run(v.v) }, b)); return adds && o.pane ? o.pane({ title }, go) : go(); };   /* 추가 = 보조창 · 이름 바꾸기 = 그 자리 */
  const NAME = (v) => ({ name: "이름", input: "글", max: 50, start: { is: v } }), eul = (w) => josa(w, "을", "를");
  function add(a, at) { const A = AX[a], subject_id = subject(); if (!subject_id) return o.notice("과목을 찾지 못했습니다"); win(at, A.name + " 추가", "추가", NAME(""), (name) => act({ op: "create", items: [{ t: A.t, values: { branch_id: H.branch(), subject_id, name } }] }, A.name + eul(A.name) + " 추가했습니다", made(A.t)), true); }
  const rename = (a, x, at) => win(at, AX[a].name + " 이름 바꾸기", "바꾸기", NAME(x.name), (name) => (name === x.name ? { ok: true } : act(edits(AX[a].t, "name", [{ id: x.id, v: name, was: x.name }], "v"), "이름을 바꿨습니다", () => edits(AX[a].t, "name", [{ id: x.id, v: name, was: x.name }], "was"))));
  function move(a, id, to) { const L = reord(mine(a), id, to); if (L.length) act(edits(AX[a].t, "ord", L, "v"), "순서를 바꿨습니다", () => edits(AX[a].t, "ord", L, "was")); }
  async function drop(a, x) { const A = AX[a]; if (x.cells && !(await ask({ title: "'" + x.name + "' " + A.name + eul(A.name) + " 휴지통으로 옮길까요?", sub: "교재 " + x.cells + "권" + (x.uses ? "과, 이 교재를 고른 클래스 " + x.uses + "곳의 연결" : "") + "도 같이 옮깁니다. 학생의 진도는 그대로입니다", ok: "휴지통으로" }))) return; act({ op: "trash", items: [{ t: A.t, id: x.id }] }, "휴지통으로 옮겼습니다", () => ({ op: "restore", items: [{ t: A.t, id: x.id }] })); }
  const fill = (el) => { const [course_id, stage_id] = el.dataset.put.split("|"); win(el, "교재 넣기", "넣기", { name: "교재", input: "고르기", pick: "라이브러리목록" }, (book_id) => act({ op: "create", items: [{ t: "curriculum_cells", values: { course_id, stage_id, book_id } }] }, "교재를 넣었습니다", made("curriculum_cells")), true); };
  const headOf = (el) => { const h = el && el.closest && el.closest("[data-ax]"); return h && box.contains(h) ? { el: h, a: h.dataset.ax, id: h.dataset.k } : null; }, clear = () => box.querySelectorAll("." + MARK.join(",.")).forEach((x) => x.classList.remove(...MARK));
  function menu(h) { const L = mine(h.a), n = L.findIndex((x) => x.id === h.id), x = L[n], [up, down] = AX[h.a].to; if (!x) return; popMenu({ label: x.name, from: h.el, items: [{ k: "name", icon: "edit", label: "이름 바꾸기" }, { k: "up", icon: h.a === "x" ? "left" : "up", label: up, off: !n }, { k: "down", icon: h.a === "x" ? "right" : "down", label: down, off: n === L.length - 1 }, { k: "drop", icon: "trash", label: "휴지통으로", red: true, line: true }], pick: (k) => (k === "name" ? rename(h.a, x, h.el) : k === "drop" ? drop(h.a, x) : move(h.a, x.id, n + (k === "up" ? -1 : 1))) }); }
  const E = {
    click(e) { const m = e.target.closest("[data-more]"), p = e.target.closest("[data-put]"), h = headOf(e.target); if (!m && !p && !h) return; e.stopPropagation(); if (moved) { moved = false; return; } if (m) add(m.dataset.more, m); else if (p) fill(p); else menu(h); },
    keydown(e) { const h = headOf(e.target); if (e.key !== "Enter" && e.key !== " ") return; if (h) { e.preventDefault(); e.stopPropagation(); menu(h); } else if (e.target.closest("[data-more],[data-put]")) e.stopPropagation(); },
    pointerdown(e) { const h = headOf(e.target); moved = false; if (h && e.button === 0) D = { h, x: e.clientX, y: e.clientY, on: false, to: -1 }; },
  };
  /* 끌기: 같은 축의 머리 위에서 놓을 쪽에 선 하나 */
  const W = {
    pointermove(e) {
      if (!D) return; if (!D.on) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < FAR) return; D.on = true; D.h.el.classList.add("gone"); }
      e.preventDefault(); clear(); D.to = -1; const a = D.h.a, L = [...box.querySelectorAll('[data-ax="' + a + '"]')], from = L.indexOf(D.h.el), n = L.findIndex((el) => { const r = el.getBoundingClientRect(); return a === "x" ? e.clientX >= r.left && e.clientX < r.right : e.clientY >= r.top && e.clientY < r.bottom; }); if (n < 0 || n === from) return;
      L[n].classList.add((n < from ? "lead-" : "tail-") + a); D.to = n;
    },
    pointerup() { const d = D; D = null; if (!d || !d.on) return; clear(); d.h.el.classList.remove("gone"); moved = true; setTimeout(() => { moved = false; }); if (d.to >= 0) move(d.h.a, d.h.id, d.to); },
    pointercancel() { if (D) { clear(); D.h.el.classList.remove("gone"); } D = null; },
    keydown(e) { if (D && D.on && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); W.pointercancel(); } },
  };
  Object.keys(E).forEach((k) => box.addEventListener(k, E[k], true)); Object.keys(W).forEach((k) => window.addEventListener(k, W[k], true));
  return { destroy() { Object.keys(W).forEach((k) => window.removeEventListener(k, W[k], true)); Object.keys(E).forEach((k) => box.removeEventListener(k, E[k], true)); } };
};
