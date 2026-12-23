// 관의 로고 — 관을 가리키는 칸(소속 관 · 관)은 어디서나 그 관이 올린 로고(대표 261223 "속성 규칙으로"). 부르는 쪽은 관 이름만 건네고(rowicon.js linkMark 의 logo), 그림은 여기서 이름으로 입힘.
//   올린 것이 없거나 받는 중 · 같은 이름의 관이 둘이면 관 아이콘 그대로.
//   LOGOS.take(call, 관목록 줄들) 읽은 줄에서 앎 · load(call) 관목록을 읽어 앎 · of(관 id) → 보일 주소 또는 "" · watch(fn) → 그만 부르는 함수
// 규칙: 서버 저장소 docs/결정/화면/로고는-정사각형.md · 줄의 열 = 로고(저장소 경로)
import { keep, lasting, recall, thumb } from "./thumb.js?v=0ed956f4";
const WHO = new Map(), GOT = new Map(), eyes = new Set(), el = document.createElement("style"); let sig = "";   /* WHO = 관 id → { name, path } · GOT = 경로 → 받아 둔 주소(못 읽음 = "") */
const txt = (x, k) => { const c = x.cells[k]; return c && c.v != null ? String(c.v) : ""; };
const file = async (call, id) => { const r = await call({ op: "imageUrl", t: "branches", id, col: "logo" }); return r && r.ok ? thumb(r.url) : ""; };
const save = () => keep("관", [...WHO].filter(([, w]) => lasting(GOT.get(w.path) || "")).map(([id, w]) => [id, w, GOT.get(w.path)]));
function draw() {
  const N = new Map(); WHO.forEach((w) => N.set(w.name, (N.get(w.name) || 0) + 1));
  const text = [...WHO.values()].filter((w) => N.get(w.name) === 1 && GOT.get(w.path)).map((w) => { const q = ".lk-m[data-b=" + JSON.stringify(w.name) + "]"; return q + "{background:center/cover url(" + JSON.stringify(GOT.get(w.path)) + ")}" + q + ">svg{display:none}"; }).join("\n");
  if (text === sig) return; sig = text; if (!el.isConnected) document.head.appendChild(el); el.textContent = text; eyes.forEach((f) => f());
}
function take(call, rows) {
  WHO.clear(); rows.forEach((x) => WHO.set(String(x.row).replace(/^srv:/, ""), { name: txt(x, "관이름") || txt(x, "이름"), path: txt(x, "로고") }));
  const jobs = []; WHO.forEach((w, id) => { if (w.path && !GOT.has(w.path)) { GOT.set(w.path, ""); jobs.push(file(call, id).then((u) => (u ? GOT.set(w.path, u) : GOT.delete(w.path)), () => GOT.delete(w.path))); } });
  draw(); Promise.all(jobs).then(() => { draw(); save(); });
}
(recall("관") || []).forEach(([id, w, url]) => { WHO.set(id, w); GOT.set(w.path, url); }); draw();   /* 지난번에 본 로고부터 */
export const LOGOS = { take, load: (call) => call({ op: "slice", name: "관목록" }).then((r) => { if (r && r.ok) take(call, r.rows); }, () => {}), of: (id) => { const w = WHO.get(String(id || "").replace(/^srv:/, "")); return (w && GOT.get(w.path)) || ""; }, watch: (f) => { eyes.add(f); return () => eyes.delete(f); } };
