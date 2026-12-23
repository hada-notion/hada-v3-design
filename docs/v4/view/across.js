// 관마다의 숫자 — 위 = 모든 관의 합(서버가 준 sum — 관들을 더하지 않음), 아래 = 관마다 카드 또는 표. 숫자를 누르면 그 관의 그 메뉴를 같은 조건으로 연다. viewSet 과 같은 약속(show · left · editing · back · destroy)이라 앱은 구별하지 않는다.
//   acrossView(host, spec, env): spec = { group, icon 관 카드의 그림, across { m 메뉴 구성, open(메뉴 key) → 그 메뉴를 볼 수 있는가 } } · env.go({ branch 관 id, key 메뉴(없으면 그 관의 첫 화면), only { label, when } })
//     m.nums = [{ key 보기의 열, name, unit, menu, when, warn 0 이 아니면 색 }] · m.views 카드 · 표 · m.viewFrom { 보기: 관이 이만큼부터 처음 보기 } — 빈 값은 0 이 아니라 빈칸 · 관끼리 순위를 매기지 않음
// 모양 원본: 서버 저장소 test/screen/all-branch(대표 확정 261223) · 약속: docs/화면-창구-연결.md 판 163
import { css, esc, on, put, style } from "../core/dom.js?v=ddc180bc";
import { icon } from "../icons/icon.js?v=ddc180bc";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=ddc180bc";
import { loadingBox, stateBox, stateCss } from "../page/state.js?v=ddc180bc";
import { tabs, tabsCss } from "../page/tabs.js?v=ddc180bc";
import { cellText } from "../server/rows.mjs?v=ddc180bc";
import { SRV } from "../server/server.js?v=ddc180bc";

const acrossCss = css`
.ab-box{position:absolute;inset:0;overflow:auto}
.ab{padding:var(--간격-묶음) var(--간격-틀) var(--간격-틀);font-size:var(--글자-14)}
.ab button{font:inherit;color:inherit;border:0;background:transparent;cursor:pointer}
.ab button:hover{background:var(--회색-2)}
.ab button:focus-visible{outline:var(--선-굵게) solid var(--강조);outline-offset:calc(-1 * var(--선-굵게))}
.ab-sum{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:var(--선-1);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--틀-고리);overflow:hidden}
[data-vw="tablet"] .ab-sum{grid-template-columns:repeat(3,minmax(0,1fr))}
[data-vw="phone"] .ab-sum{grid-template-columns:repeat(2,minmax(0,1fr))}
.ab-s{padding:var(--간격-묶음);background:var(--회색-1)}
.ab-l{font-size:var(--글자-12);color:var(--회색-6);white-space:nowrap}
.ab-n{padding-top:var(--간격-붙임);font-size:var(--글자꼴-큰제목-크기);font-weight:var(--글자꼴-큰제목-굵기);line-height:var(--글자꼴-큰제목-줄높이)}
.ab-n small{padding-left:var(--간격-2);font-size:var(--글자-14);font-weight:var(--굵기-500);color:var(--회색-6)}
.ab-h2{margin:0;padding:var(--간격-틀) 0 var(--간격-칸여백);font-size:var(--글자-14);font-weight:var(--굵기-600);color:var(--강조)}
.ab-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--크기-280)),1fr));gap:var(--간격-묶음)}
.ab-c{min-width:0;padding-bottom:var(--간격-기본);border:var(--선-테두리);border-radius:var(--모서리-4)}
.ab .ab-h{box-sizing:border-box;width:100%;margin-bottom:var(--간격-기본);padding:var(--간격-묶음);border-bottom:var(--선-구분);display:flex;align-items:center;gap:var(--간격-칸여백);text-align:left}
.ab-i{width:var(--크기-32);height:var(--크기-32);flex:none;border-radius:var(--모서리-4);background:var(--파랑-1);color:var(--파랑-7-2);display:flex;align-items:center;justify-content:center}
.ab-h b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--글자-16);font-weight:var(--굵기-700)}
.ab-h>svg{flex:none;color:var(--회색-4)}
.ab-r{box-sizing:border-box;width:100%;height:var(--크기-36);padding:0 var(--간격-묶음);display:flex;align-items:center;gap:var(--간격-기본);text-align:left}
.ab-r span{flex:1;color:var(--회색-6)}
.ab-r b{font-weight:var(--굵기-600)}
.ab .warn{color:var(--주황-7)}
.ab-r .warn{padding:var(--간격-2) var(--간격-기본);border-radius:var(--모서리-4);background:var(--주황-2)}
.ab-wide{overflow-x:auto}
.ab table{width:100%;border-collapse:collapse;white-space:nowrap;text-align:right}
.ab th{height:var(--크기-36);padding:0 var(--간격-칸여백);border-bottom:var(--선-구분);font-size:var(--글자-12);font-weight:var(--굵기-500);color:var(--회색-6)}
.ab td{height:var(--크기-40);padding:0;border-bottom:var(--선-구분)}
.ab td+td{border-left:var(--선-구분)}
.ab td>*{box-sizing:border-box;display:block;width:100%;padding:var(--간격-10) var(--간격-칸여백);text-align:inherit}
.ab tr>:first-child{position:sticky;left:0;background:var(--회색-1);text-align:left;font-weight:var(--굵기-600)}
.ab .sum>td{background:var(--바탕-종이);font-weight:var(--굵기-600)}
.ab-t{padding-top:var(--간격-칸여백);font-size:var(--글자-12);color:var(--회색-6)}
`;
const LOOK = { "카드": "grid", "표": "table" };
export function acrossView(host, spec, env) {
  [pageCss, stateCss, tabsCss, acrossCss].forEach(style);
  const { m, open } = spec.across, N = m.nums, V = (m.views || []).filter((v) => LOOK[v]), tone = m.tone || ["파랑-1", "파랑-7-2"]; let fold = false, dead = false, seq = 0, cur = "", got = null;
  host.innerHTML = '<div class="vs">' + pageFrame() + "</div>"; const headEl = host.querySelector('[data-pslot="head"]'), body = host.querySelector(".pg-body"), box = document.createElement("div"); box.className = "ab-box"; body.append(box);
  /* 처음 보기: 관이 많으면 표부터 */
  const now = () => cur || V.find((v) => got && m.viewFrom && got.rows.length >= m.viewFrom[v]) || V[0];
  const head = () => put(headEl, pageHead({ path: [{ label: spec.group }, { label: m.name }], fold, icon: m.icon, tone, title: m.name, help: m.help, row: tabs({ tabs: V.map((v) => ({ label: v, icon: LOOK[v] })), cur: V.indexOf(now()) }) }));
  const num = (v) => (v == null || v === "" ? "" : Number(v).toLocaleString("ko-KR")), hot = (n, v) => (n.warn && Number(v) > 0 ? "warn" : ""), at = (r, k) => cellText(r.cells[k]);
  /* 누를 수 있는 숫자 = 그 메뉴를 볼 수 있을 때만 */
  const press = (cls, r, i, inner) => { const can = i < 0 || open(N[i].menu); return can ? '<button type="button" class="' + cls + '" data-pg="into" data-b="' + esc(at(r, m.go.branch)) + '" data-i="' + i + '">' + inner + "</button>" : '<div class="' + cls + '">' + inner + "</div>"; };
  const said = (n, v) => (num(v) ? num(v) + n.unit : ""), cell = (n, v) => '<b class="' + hot(n, v) + '">' + said(n, v) + "</b>";
  const card = (r) => '<section class="ab-c" aria-label="' + esc(at(r, m.title)) + '">' + press("ab-h", r, -1, '<span class="ab-i">' + icon(spec.icon, 18, 2) + "</span><b>" + esc(at(r, m.title)) + "</b>" + icon("right", 16, 2)) + N.map((n, i) => press("ab-r", r, i, "<span>" + esc(n.name) + "</span>" + (said(n, at(r, n.key)) && cell(n, at(r, n.key))))).join("") + "</section>";
  const sheet = (R, sum) => '<div class="ab-wide"><table><thead><tr><th>' + esc(m.noun) + "</th>" + N.map((n) => "<th>" + esc(n.name) + "</th>").join("") + '</tr></thead><tbody><tr class="sum"><td><div>모든 ' + esc(m.noun) + "</div></td>" + N.map((n) => "<td><div>" + said(n, sum[n.key]) + "</div></td>").join("") + "</tr>" +
    R.map((r) => "<tr><td>" + press("", r, -1, esc(at(r, m.title))) + "</td>" + N.map((n, i) => "<td>" + press(hot(n, at(r, n.key)), r, i, said(n, at(r, n.key)) || "&nbsp;") + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
  function draw() {
    const { rows: R, sum = {} } = got;
    put(box, !R.length ? '<div role="status">' + stateBox({ icon: m.icon, title: m.empty }) + "</div>" : '<div class="ab"><div class="ab-sum" role="group" aria-label="모든 ' + esc(m.noun) + '">' + N.map((n) => '<div class="ab-s"><div class="ab-l">' + esc(n.name) + '</div><div class="ab-n ' + hot(n, sum[n.key]) + '">' + (num(sum[n.key]) ? num(sum[n.key]) + "<small>" + esc(n.unit) + "</small>" : "&nbsp;") + "</div></div>").join("") + "</div>" +
      '<h2 class="ab-h2">' + esc(m.noun) + "별</h2>" + (now() === "표" ? sheet(R, sum) : '<div class="ab-cards">' + R.map(card).join("") + "</div>") + '<div class="ab-t">두 관에 있는 학생은 위의 합에서 한 번만 셉니다. 숫자를 누르면 그 관의 그 메뉴로 갑니다.</div></div>');
  }
  async function load() {
    const n = ++seq; if (!got) box.innerHTML = loadingBox();
    const r = (await SRV.call({ op: "slice", name: m.view }).catch(() => null)) || { ok: false, why: "net" }; if (dead || n !== seq) return;
    if (!r.ok) { got = null; box.innerHTML = '<div role="status">' + stateBox({ icon: "info", title: "숫자를 읽지 못했습니다", sub: r.why === "net" ? "" : r.why, act: { do: "again", label: "다시 읽기" } }) + "</div>"; return; }
    got = r; head(); draw();
  }
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); }, help: (el) => helpPop(el, m.help), again: load, tab: (el) => env.go({ row: null, tab: V[+el.dataset.i] }, true),
    into: (el) => { const n = N[+el.dataset.i], key = n ? n.menu : (m.go || {}).menu; env.go({ branch: el.dataset.b, key: key && open(key) ? key : "", row: null, tab: "", only: n && n.when ? { label: n.name, when: n.when } : null }); } });
  head(); return { show(loc) { const t = V.includes(loc.tab) ? loc.tab : "", first = !got; if (t !== cur || first) { cur = t; head(); if (got) draw(); } if (first || !loc.tab) load(); }, left: () => 0, editing: () => false, back() {}, destroy() { dead = true; host.innerHTML = ""; } };
}
