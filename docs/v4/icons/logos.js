// 관 · 학교의 로고 — 그 자료를 가리키는 칸은 어디서나 올린 로고(관 = 대표 261223 "속성 규칙으로" · 학교 = 대표 261224). 부르는 쪽은 이름만 건네고(rowicon.js linkMark 의 logo — 학교는 앞에 SCHOOL), 그림은 여기서 이름으로 입힘.
//   올린 것이 없거나 받는 중 · 같은 이름이 둘이면 아이콘 그대로.
//   LOGOS(관) · SCHOOLS(학교) = { take(call, 줄들) 읽은 줄에서 앎 · load(call) 목록을 읽어 앎 · of(id) → 보일 주소 또는 "" · watch(fn) → 그만 부르는 함수 }
// 규칙: 서버 저장소 docs/결정/화면/로고는-정사각형.md · 줄의 열 = 로고(저장소 경로)
import { imageLine } from "../server/image-line.mjs?v=542f42a8";
import { keep, lasting, recall, thumb } from "./thumb.js?v=542f42a8";
export const SCHOOL = "학교/";   /* 이름이 같은 관과 섞이지 않게 */
const txt = (x, k) => { const c = x.cells[k]; return c && c.v != null ? String(c.v) : ""; }, bare = (id) => String(id || "").replace(/^srv:/, "");
function book(kind, t, view, pre, box) {
  const WHO = new Map(), GOT = new Map(), eyes = new Set(), el = document.createElement("style"); let sig = "";   /* WHO = id → { name, path } · GOT = 경로 → 받아 둔 주소(못 읽음 = "") */
  const file = async (call, id) => { const r = await imageLine(call)({ t, id, col: "logo" }); return r.ok ? thumb(r.url) : ""; };
  const save = () => keep(kind, [...WHO].filter(([, w]) => lasting(GOT.get(w.path) || "")).map(([id, w]) => [id, w, GOT.get(w.path)]));
  function draw() {
    const N = new Map(); WHO.forEach((w) => N.set(w.name, (N.get(w.name) || 0) + 1));
    const text = [...WHO.values()].filter((w) => N.get(w.name) === 1 && GOT.get(w.path)).map((w) => { const q = ".lk-m[data-b=" + JSON.stringify(pre + w.name) + "]"; return q + "{" + box + "background:center/cover url(" + JSON.stringify(GOT.get(w.path)) + ")}" + q + ">svg{display:none}"; }).join("\n");
    if (text === sig) return; sig = text; if (!el.isConnected) document.head.appendChild(el); el.textContent = text; eyes.forEach((f) => f());
  }
  function take(call, rows) {
    WHO.clear(); rows.forEach((x) => WHO.set(bare(x.row), { name: txt(x, "관이름") || txt(x, "이름"), path: txt(x, "로고") }));
    const jobs = []; WHO.forEach((w, id) => { if (w.path && !GOT.has(w.path)) { GOT.set(w.path, ""); jobs.push(file(call, id).then((u) => (u ? GOT.set(w.path, u) : GOT.delete(w.path)), () => GOT.delete(w.path))); } });
    draw(); Promise.all(jobs).then(() => { draw(); save(); });
  }
  (recall(kind) || []).forEach(([id, w, url]) => { WHO.set(id, w); GOT.set(w.path, url); }); draw();   /* 지난번에 본 로고부터 */
  return { take, load: (call) => call({ op: "slice", name: view }).then((r) => { if (r && r.ok) take(call, r.rows); }, () => {}), of: (id) => { const w = WHO.get(bare(id)); return (w && GOT.get(w.path)) || ""; }, watch: (f) => { eyes.add(f); return () => eyes.delete(f); } };
}
export const LOGOS = book("관", "branches", "관목록", "", ""), SCHOOLS = book("학교", "schools", "학교목록", SCHOOL, "width:var(--크기-20);height:var(--크기-20);border-radius:var(--모서리-4);");   /* 학교는 로고를 올린 곳만 상자 20 */
