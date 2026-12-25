// 그림 칸 — 칸에는 저장소 경로만 있어, 볼 때마다 잠깐 쓰는 주소를 받아 보이고 올리기 · 지우기는 제 길로 한다. 무엇의 그림인지 모른다.
//   photos(call, o) → { url(줄, 칸) 보일 주소(받는 중 · 없음 = 빈 글 — 받으면 watch 로 알림), up(줄, 칸, 파일) → Promise{ ok, why, file: { src } }, off(줄, 칸) → Promise{ ok, why }, watch(fn(줄들)) → 그만 부르는 함수 }
//     call = 창구 부르기 · o = { path(줄, 칸) 칸의 경로, src(줄, 칸) → { t, id, c } 서버 자리, sync(줄) → Promise 그 줄을 다시 읽음 }
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 5-10 그림(imageUpload · imageSave) · 창구 판 227(imageUrls — 같은 때 보이는 그림의 주소를 60장씩 한 번에) — 긴 변 800 JPEG, 주소는 5분
import { imageLine } from "./image-line.mjs?v=8aa6d65f";
import { say } from "./rows.mjs?v=8aa6d65f";

const FACE = 800, TYPE = "image/jpeg", EARLY = 30;   /* EARLY = 주소가 끝나기 전에 새로 받을 여유(초) */
/* 긴 변을 줄여 JPEG 로. 비치는 곳은 흰 바탕 */
export async function shrink(file, LONG = FACE) {
  const img = await createImageBitmap(file), k = Math.min(1, LONG / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext("2d"); g.fillStyle = "white"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no()), TYPE));
}
export function photos(call, o) {
  const KEEP = new Map(), eyes = new Set(), ask = (op) => Promise.resolve(call(op)).then((r) => (r && r.ok ? r : { ok: false, why: say(r ? r.why : "net") }), () => ({ ok: false, why: say("net") }));   /* KEEP = 경로 → { url, till, busy } */
  const arg = (row, k) => { const s = o.src(row, k); return s && { t: s.t, id: s.id, col: s.c }; };
  let NEW = null; const tell = (row) => { if (NEW) return void NEW.add(row); const S = (NEW = new Set([row])); setTimeout(() => { NEW = null; eyes.forEach((f) => f([...S])); }, 0); };   /* 한 번에 온 그림은 한 번만 다시 그림 */
  function url(row, k) {
    const path = o.path(row, k); if (/^https:/.test(path)) return path;   /* 바깥 그림 주소(교재 표지)는 묻지 않고 그대로 */
    const a = path && arg(row, k), x = a ? KEEP.get(path) || {} : {}; if (!a) return "";
    if (!x.busy && !(x.till > Date.now())) { x.busy = true; KEEP.set(path, x); imageLine(call)(a).then((r) => { x.busy = false; x.till = Date.now() + ((r.ok ? r.expiresIn : EARLY * 2) - EARLY) * 1000; if (r.ok) { x.url = r.url; tell(row); } }); }
    return x.url || "";
  }
  const LAST = new Map();   /* 줄|칸 → 마지막에 고른 사진 */
  async function save(row, k, path) { const r = await ask(Object.assign({ op: "imageSave" }, arg(row, k), { path })); if (r.ok) await o.sync(row); return r; }
  return {
    url, off: (row, k) => save(row, k, null), watch: (f) => { eyes.add(f); return () => eyes.delete(f); },
    async up(row, k, file) {
      const my = Symbol(), key = row + "|" + k; LAST.set(key, my);
      const pic = await shrink(file).catch(() => null); if (!pic) return { ok: false, why: "읽을 수 없는 그림입니다" };
      const r = await ask(Object.assign({ op: "imageUpload", type: TYPE }, arg(row, k))); if (!r.ok) return r;
      const sent = await fetch(r.url, { method: "PUT", headers: { "content-type": TYPE }, body: pic }).then((x) => x.ok, () => false); if (!sent) return { ok: false, why: "그림을 올리지 못했습니다. 잠시 뒤 다시 시도해 주세요." };
      KEEP.set(r.path, { url: URL.createObjectURL(pic), till: Infinity }); if (LAST.get(key) !== my) return { ok: false, why: "나중에 고른 사진을 넣었습니다" };   /* 큰 사진이 늦게 올라와 나중 것을 덮지 않게 */ const s = await save(row, k, r.path); return s.ok ? { ok: true, file: { src: url(row, k) } } : s;
    },
  };
}
