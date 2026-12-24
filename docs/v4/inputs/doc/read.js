// 읽기만 하는 문서 — 서버가 준 매뉴얼 문서(보기 '매뉴얼문서')를 찾아 공용 편집기의 읽기 꼴로 그린다.
//   docOf(call 창구, 문서 key) → Promise({ title, revised 고친 날, blocks } | null 없음) · 못 읽으면 { why }
//   docRead(host, blocks) → 자리에 글을 놓음
// 문서는 하다가 판마다 내려주는 값이라 고치는 단추가 없다(서버 저장소 docs/화면-창구-연결.md 매뉴얼 문서)
import { plainText, say } from "../../server/rows.mjs?v=1789d17d";
import "./hada-doc.js?v=1789d17d";

export async function docOf(call, key) {
  const r = await Promise.resolve(call({ op: "slice", name: "매뉴얼문서" })).catch(() => null); if (!r || !r.ok) return { why: say(r ? r.why : "net") };
  const x = r.rows.find((q) => plainText(q.cells.key) === key), at = (k) => plainText(x.cells[k]); return x ? { title: at("title"), revised: at("revised"), blocks: JSON.parse(at("blocks")) } : null;
}
export function docRead(host, blocks) { const el = document.createElement("hada-doc"); el.setAttribute("bare", ""); el.setAttribute("readonly", ""); el.setAttribute("value", JSON.stringify(blocks)); host.replaceChildren(el); }
