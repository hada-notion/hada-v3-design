// 학부모 보고서 한 장 — 링크를 받은 학부모가 로그인 없이 봄. 읽기만 한다.
//   차례: 대문(가정통신문 · 클래스 · 수강료) → 클래스를 누르면 그 클래스의 보고서(비교과는 소식 → 보고서 한 장) · 캘린더 · 교재 · 학습계획(대표 261224)
//   start({ box 자리, call(요청) → Promise({ status, body }), open 처음 열 것('report-<id>' · 'class-<이름>' · 'letter-YYYY-MM' · 없으면 대문), fee(달) → 수강료 화면 주소(없으면 줄 없음), day 오늘 })
// 서버: academy-guardian 의 reportView · letterView(서버 저장소 docs/화면-창구-연결.md 5-22). 보낸 보고서는 값이 고정이라 한 번 읽으면 다시 부르지 않음 · 요청 한도 = 분당 60
import { esc, on, put, style } from "../core/dom.js?v=2cb66b96";
import { icon } from "../icons/icon.js?v=2cb66b96";
import { loadingBox, stateBox } from "../page/state.js?v=2cb66b96";
import { N } from "../values/values.js?v=2cb66b96";
import { bookKinds, bookWord, newest, rows, today } from "./data.mjs?v=2cb66b96";
import { fontCss, reportCss } from "./look.js?v=2cb66b96";
import { PAGES } from "./pages.js?v=2cb66b96";
const OFF = "링크가 꺼졌습니다", AT_ONCE = 4, NAV = [["report", "보고서", "doc"], ["cal", "캘린더", "cal"], ["book", "교재", "book"], ["plan", "학습계획", "flag"]];
export function start(o) {
  style(fontCss); style(reportCss); const S = { list: [], cls: "", student: "", pick: {}, on: {}, y: {} }, reports = new Map(), letters = new Map(), kinds = new Map(); let R = null, draw = null, seq = 0;
  const once = (map, key, body) => { if (!map.has(key)) map.set(key, Promise.resolve(o.call(body)).then((r) => { if (r.status === 200 && r.body.ok) return r.body; throw { status: r.status, why: r.body.why }; }).catch((e) => { map.delete(key); throw e; })); return map.get(key); };
  const get = (id) => once(reports, id || "", id ? { op: "reportView", report: id } : { op: "reportView" }).then((j) => { reports.set(j.report.id, Promise.resolve(j)); kinds.set(j.report.class, (kinds.get(j.report.class) || []).concat(bookKinds(j.report))); S.list = j.list || S.list; S.student = j.report.student || S.student; S.cls = S.cls || j.report.class; return j; });
  const letter = (m) => once(letters, m || "", m ? { op: "letterView", month: m } : { op: "letterView" }).then((j) => { S.student = S.student || j.student || ""; return j; });
  let lost = false;
  async function some(ids) { const L = [...new Set(ids)], out = []; for (let i = 0; i < L.length; i += AT_ONCE) out.push(...(await Promise.all(L.slice(i, i + AT_ONCE).map((id) => get(id).then((j) => j.report, () => { lost = true; return null; }))))); return out.filter(Boolean); }
  const C = { get, some, letter, list: () => S.list, student: () => S.student, day: o.day || today(), fee: !!o.fee, pick: (k, first) => S.pick[k] ?? first, on: (k) => !!S.on[k], word: () => bookWord(kinds.get(S.cls) || []), at: (cls) => { S.cls = cls; } };

  /* 비교과 클래스(기록이 모두 프로그램)만 소식이 먼저 — 교과는 보고서 한 장(대표 261224) */
  const art = () => C.word() === "프로그램", nav = (v) => (v === "report" && art() ? "feed" : v), lead = () => (art() ? { v: "feed", cls: S.cls } : { v: "report", cls: S.cls, id: (newest(S.list, S.cls) || {}).id });
  const inside = () => R.v !== "home" && R.v !== "letter";   /* 클래스 안 — 아래 탭은 여기에만 */
  function frame(body) {
    const v = nav(R.v === "record" ? "book" : R.v), up = R.v === "report" && art(), back = '<button type="button" class="rp-ib" data-a="' + (up ? "feed" : "home") + '" aria-label="' + (up ? "소식" : "처음 화면") + '">' + icon("left", 22, 2) + "</button>";
    return (v === "home" ? "" : '<header class="rp-hd">' + back + "<b>" + esc(inside() ? S.cls : "가정통신문") + "</b>" + (S.student ? "<span>" + esc(S.student) + "</span>" : "") + "</header>") +
      (inside() ? '<nav class="rp-nav" aria-label="메뉴">' + NAV.map(([n, t, ic]) => [nav(n), t, ic]).map(([k, t, ic]) => '<button type="button" data-a="nav" data-v="' + k + '"' + (k === v ? ' aria-current="page"' : "") + ">" + icon(ic, 22, 1.8) + (k === "book" ? C.word() : k === "feed" ? "소식" : t) + "</button>").join("") + "</nav>" : "") + '<main class="rp-m">' + (lost ? stateBox({ icon: "info", title: "일부를 못 불러왔어요", sub: "잠시 뒤 다시 열어 주세요" }) : "") + body + "</main>";
  }
  const paint = (html) => { const f = document.activeElement, k = f && o.box.contains(f) && f.dataset.a ? [...o.box.querySelectorAll('[data-a="' + f.dataset.a + '"]')].findIndex((e) => e === f) : -1, act = k >= 0 && f.dataset.a; put(o.box, '<div class="rp' + (inside() ? " in" : "") + '">' + html + "</div>"); if (act) { const e = o.box.querySelectorAll('[data-a="' + act + '"]')[k]; if (e) e.focus({ preventScroll: true }); } o.box.querySelectorAll('.pt-b[aria-selected="true"]').forEach((t) => { t.parentNode.scrollLeft = t.offsetLeft - N["간격-틀"]; }); };
  /* 길을 그림. 새 길이면 맨 위부터(소식은 보던 자리로), 같은 길(고른 값만 바뀜)이면 보던 자리 그대로 */
  async function show(to, same) {
    const my = ++seq; if (R && R.v === "feed" && !same) S.y[R.cls] = window.scrollY; R = to; lost = false; if (to.cls) S.cls = to.cls; if (!same) { paint(frame(loadingBox())); window.scrollTo(0, 0); }
    try { const d = await PAGES[to.v](C, to); if (my === seq) { draw = d; paint(frame(d())); if (to.v === "feed" && !same) window.scrollTo(0, S.y[to.cls] || 0); } }
    catch (e) { if (my !== seq) return; if (!e || !e.why) console.error(e); draw = null; fail(e || {}); }
  }
  /* 못 여는 까닭: 링크가 꺼짐 · 요청이 많음 · 인터넷. 서버 글은 서버가 준 대로 */
  function fail(e) { const off = e.status === 404; paint(stateBox({ icon: off ? "lock" : "info", title: off ? (e.why || OFF) : e.status === 429 ? "잠시 뒤 다시 열어 주세요" : "불러오지 못했어요", sub: off ? "받으신 링크를 다시 누르거나 학원에 문의해 주세요" : e.status === 429 ? "짧은 시간에 여러 번 열었어요" : "인터넷 연결을 확인해 주세요", act: off ? null : { do: "again", label: "다시 열기" } })); }
  function go(to, swap) { S.pick = Object.assign({}, S.pick, { 날: undefined, 장: undefined, 기록: undefined }); S.on = Object.fromEntries(Object.entries(S.on).filter(([k]) => k !== "단원")); history[swap ? "replaceState" : "pushState"](to, ""); return show(to); }
  /* 클래스로 들어감: 최근 보고서(비교과는 소식) · 받은 것이 없으면 학습계획 */
  async function enter(cls) {
    S.cls = cls; S.y[cls] = 0; const n = newest(S.list, cls), my = ++seq; if (!n) return go({ v: "plan", cls });
    paint(loadingBox()); await get(n.id).catch(() => null); if (my === seq) go(lead());   /* 교과인지 비교과인지는 보고서를 읽어야 앎 */
  }
  on(o.box, "click", "data-a", {
    home: () => go({ v: "home" }), back: () => go({ v: "book", cls: S.cls }), print: () => window.print(),
    open: (t) => go({ v: "report", id: t.dataset.v }, R.v === "report"), class: (t) => enter(t.dataset.v), feed: () => go({ v: "feed", cls: S.cls }),
    cycle: (t) => go({ v: "report", id: rows(S.list, t.dataset.v, S.cls).at(-1).id }, true), month: (t) => go({ v: "cal", cls: S.cls, m: t.dataset.v }, true), letter: (t) => go({ v: "letter", m: t.dataset.v }, R.v === "letter"), book: (t) => go({ v: "record", cls: S.cls, title: t.dataset.v }),
    nav: (t) => { const v = t.dataset.v; if (v === "feed" && R.v === v) window.scrollTo(0, 0); else go(v === "report" ? lead() : { v, cls: S.cls }); }, fee: () => { location.href = o.fee(C.day.slice(0, 7)); },
    pick: (t) => { S.pick[t.dataset.g || t.dataset.k] = t.dataset.g ? t.dataset.k : t.dataset.v; show(R, true); }, tog: (t) => { S.on[t.dataset.v] = !S.on[t.dataset.v]; paint(frame(draw())); },
  });
  on(o.box, "click", "data-pg", { again: () => show(R) });
  o.box.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.parentNode.replaceChildren(); }, true);   /* 표지 주소가 끝났으면 빈 표지 */
  history.scrollRestoration = "manual"; window.addEventListener("popstate", (e) => { if (e.state && PAGES[e.state.v]) show(e.state); });
  const wide = () => { document.documentElement.dataset.wide = window.innerWidth > N["폭-폰-끝"] ? "1" : "0"; }; wide(); window.addEventListener("resize", wide);
  const at = /^(report|class|letter)-(.+)$/.exec(o.open || "");
  /* 그 클래스로 바로: 대문을 밑에 깔고 들어감(뒤로 = 대문). 대문이 못 열리는 때(꺼진 링크)는 대문과 같은 안내, 받은 보고서가 없는 학생은 학습계획 */
  if (at && at[1] === "class") { R = { v: "home" }; history.replaceState(R, ""); const my = ++seq; paint(loadingBox()); PAGES.home(C, R).then(() => { if (my === seq) enter(at[2]); }, (e) => { if (my === seq) fail(e); }); }
  else go(!at ? { v: "home" } : at[1] === "report" ? { v: "report", id: at[2] } : { v: "letter", m: at[2] }, true);
}
