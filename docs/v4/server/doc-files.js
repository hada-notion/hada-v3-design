// 글 안의 파일 · 링크 카드 — 편집기(inputs/doc/hands.mjs)에 건네는 서버 쪽 손.
//   docFiles(call 창구 부르기, branch() → 지금 관 id, say(글)) → { up, look, open, link, say }
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 창구 판 226(addDocFile · readDocFiles · linkCard) — 사진은 긴 변 1600 으로 줄여 올림, 주소는 5분
import { putFile } from "./files.js?v=5b053134";
import { shrink } from "./photos.js?v=5b053134";
const LONG = 1600, SMALL = 400 * 1024, EARLY = 30, PIC = /^image\//, KEEP = /\.(jpe?g|png|webp)$/i;
export function docFiles(call, branch, say) {
  const GOT = new Map(); let Q = null;   /* GOT = id → { url, name, bytes, till } · Q = 같은 때 부른 것을 한 번에 */
  const ask = (id) => { if (!Q) { const q = (Q = { ids: new Set(), p: new Promise((ok) => setTimeout(ok, 20)).then(async () => { Q = null; for (let L = [...q.ids]; L.length; L = L.slice(60)) { const r = await Promise.resolve(call({ op: "readDocFiles", files: L.slice(0, 60) })).catch(() => null); if (r && r.ok) Object.entries(r.files).forEach(([k, x]) => GOT.set(k, Object.assign({ till: Date.now() + (r.expiresIn - EARLY) * 1000 }, x))); } }) }); } Q.ids.add(id); return Q.p; };
  const look = async (id) => { const has = () => { const x = GOT.get(id); return x && x.till > Date.now() ? x : null; }; if (!has()) await ask(id); return has(); };
  return {
    look, say,
    async up(file) {
      const pic = PIC.test(file.type); let f = file;
      if (pic && !(KEEP.test(file.name) && file.size <= SMALL)) { const b = await shrink(file, LONG).catch(() => null); if (!b) return { ok: false, why: "읽을 수 없는 그림입니다 · " + file.name }; f = new File([b], file.name.replace(/\.\w+$/, "") + ".jpg", { type: b.type }); }
      const r = await putFile(call, { op: "addDocFile", branch: branch() }, f); return r.ok ? { ok: true, id: r.id, name: f.name, kind: pic ? "img" : "file" } : { ok: false, why: r.why + " · " + file.name };
    },
    async open(id) { const w = window.open("", "_blank"); if (!w) return { ok: false, why: "새 창을 열지 못했습니다. 브라우저의 팝업 차단을 풀어 주세요." }; w.opener = null; const x = await look(id); if (!x) { w.close(); return { ok: false, why: "볼 수 없는 파일입니다" }; } w.location.href = x.url; return { ok: true }; },
    link: (url) => Promise.resolve(call({ op: "linkCard", url })).then((r) => (r && r.ok ? r : { ok: false }), () => ({ ok: false })),
  };
}
