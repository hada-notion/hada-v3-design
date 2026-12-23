// 파일 주고받기 — 창구가 준 서명 주소로 올리고, 볼 때마다 새 주소를 받아 연다. 무엇의 파일인지 모른다.
//   pickFile() → Promise(고른 파일 | null) · putFile(창구 부르기, 말 { op, … }, 파일) → { ok, why, id 만든 줄, lost 줄은 생겼는데 올리지 못함 } · openFile(창구 부르기, 말) → { ok, why } 새 창으로 엶(누른 그 순간에 부를 것 — 늦으면 브라우저가 막음)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 자료 파일(addMaterialFile · readMaterialFile) — 종류 · 크기는 서버가 봄
import { say } from "./rows.mjs?v=c509080b";

/* 확장자 → 서버가 받는 종류 이름. 브라우저마다 다르게 부르는 것이 있어 확장자로 정함 */
const DOC = "application/vnd.openxmlformats-officedocument.", TYPE = { pdf: "application/pdf", hwp: "application/x-hwp", hwpx: "application/hwp+zip", doc: "application/msword", docx: DOC + "wordprocessingml.document", xls: "application/vnd.ms-excel", xlsx: DOC + "spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint", pptx: DOC + "presentationml.presentation", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", zip: "application/zip", txt: "text/plain" };
const NET = { ok: false, why: say("net") }, go = (call, op) => Promise.resolve(call(op)).then((r) => (r && r.ok ? r : { ok: false, why: say(r ? r.why : "net") }), () => NET);
export const pickFile = () => new Promise((ok) => {
  const el = document.createElement("input"); el.type = "file"; el.accept = Object.keys(TYPE).map((x) => "." + x).join(","); el.onchange = () => ok(el.files[0] || null); el.oncancel = () => ok(null); el.click();
});
export async function putFile(call, op, file) {
  const type = TYPE[file.name.split(".").pop().toLowerCase()]; if (!type) return { ok: false, why: "올릴 수 없는 종류의 파일입니다" };
  const r = await go(call, Object.assign({}, op, { name: file.name, type, bytes: file.size })); if (!r.ok) return r;
  const sent = await fetch(r.url, { method: "PUT", headers: { "content-type": type }, body: file }).then((x) => x.ok, () => false); return sent ? { ok: true, id: r.id } : { ok: false, why: "파일을 올리지 못했습니다. 잠시 뒤 다시 시도해 주세요.", id: r.id, lost: true };
}
export async function openFile(call, op) {
  const win = window.open("", "_blank"); if (win) win.opener = null;
  const r = await go(call, op); if (!r.ok || !win) { if (win) win.close(); return win ? r : { ok: false, why: "새 창을 열지 못했습니다. 브라우저의 팝업 차단을 풀어 주세요." }; }
  win.location.href = r.url; return { ok: true };
}
