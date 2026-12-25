// 직원의 사진 — 이름마다 [올린 프로필 사진 → 구글 사진]. 사진이 없거나 못 읽으면 이름 글자 그대로(icons/avatar.js). 같은 이름이 둘이면 누구인지 몰라 글자로 둠.
//   FACES.take(call, 직원목록 줄들) 읽은 줄에서 사진을 앎 · load(call) 직원목록을 읽어 앎 · of(직원 id) → 보일 주소 또는 "" · watch(fn) → 그만 부르는 함수
// 규칙: 서버 저장소 docs/결정/화면/줄-아이콘.md(직원 = 동그라미, 대표 261223 사진 차례) · 줄의 열 = 사진(저장소 경로) · 구글사진(주소)
import { imageLine } from "../server/image-line.mjs?v=5a13299d";
const WHO = new Map(), GOT = new Map(), eyes = new Set(), el = document.createElement("style"); let sig = "";   /* WHO = id → { name, path, google } · GOT = 경로 · 주소 → 보일 주소(못 읽음 = "") */
const txt = (x, k) => { const c = x.cells[k]; return c && c.v != null ? String(c.v) : ""; };
const pic = (w) => (w && (GOT.get(w.path) || GOT.get(w.google))) || "";
const seen = (url) => new Promise((ok) => { const i = new Image(); i.referrerPolicy = "no-referrer"; i.onload = () => ok(url); i.onerror = () => ok(""); i.src = url; });
/* 저장소 주소는 잠깐만 열려 있어 그림을 받아 둠 */
const file = async (call, id) => { const r = await imageLine(call)({ t: "staff", id, col: "photo" }); if (!r.ok) return ""; const q = await fetch(r.url); return q.ok ? URL.createObjectURL(await q.blob()) : ""; };
function draw() {
  const N = new Map(); WHO.forEach((w) => N.set(w.name, (N.get(w.name) || 0) + 1));
  const text = [...WHO.values()].filter((w) => N.get(w.name) === 1 && pic(w)).map((w) => ".av[data-p=" + JSON.stringify(w.name) + "]{background:center/cover url(" + JSON.stringify(pic(w)) + ");color:transparent}").join("\n");
  if (text === sig) return; sig = text; if (!el.isConnected) document.head.appendChild(el); el.textContent = text; eyes.forEach((f) => f());
}
function take(call, rows) {
  rows.forEach((x) => WHO.set(String(x.row).replace(/^srv:/, ""), { name: txt(x, "이름"), path: txt(x, "사진"), google: txt(x, "구글사진") }));
  const jobs = []; WHO.forEach((w, id) => { [[w.path, () => file(call, id)], [/^https:/.test(w.google) ? w.google : "", () => seen(w.google)]].forEach(([k, get]) => { if (k && !GOT.has(k)) { GOT.set(k, ""); jobs.push(get().then((u) => GOT.set(k, u), () => {})); } }); });
  draw(); if (jobs.length) Promise.all(jobs).then(draw);
}
export const FACES = { take, load: (call) => call({ op: "slice", name: "직원목록" }).then((r) => { if (r && r.ok) take(call, r.rows); }, () => {}), of: (id) => pic(WHO.get(String(id || ""))), watch: (f) => { eyes.add(f); return () => eyes.delete(f); } };
