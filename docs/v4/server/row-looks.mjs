// 이어진 자료(영역 · 과목 · 강의실 · 클래스 …)의 색 · 순서를 고르는 자리에서 고침(대표 261224 — 서버 저장소 docs/결정/화면/색-시스템은-상태만.md). 이름 · 추가 · 삭제는 그 자료의 메뉴에서.
//   rowLooks(call, 줄들 [{ row, cells }] 보이는 순서, 바뀜) → 고르기 판의 edit { color(id 또는 이름, 색), order(id 또는 이름들), icon(id 또는 이름, 아이콘 이름 | "") — 아이콘이 있는 자료만 } 또는 null(서버가 고칠 자리 src 를 주지 않음)
import { byName } from "../inputs/color/own.mjs?v=a630436b";
import { cellText, say } from "./rows.mjs?v=a630436b";

const MAX = 20, no = (why) => Promise.resolve({ ok: false, why });
export function rowLooks(call, L, done = () => {}) {
  const can = (k) => L.some((x) => x.cells[k] && x.cells[k].src), at = (x, k) => cellText(x.cells[k]), find = (v) => L.find((x) => x.row === v) || L.find((x) => at(x, "이름") === v); if (!can("색")) return null;
  async function put(W) {
    W = W.filter(([x, k, v]) => x.cells[k] && x.cells[k].src && at(x, k) !== v).map(([x, k, v]) => ({ x, k, v, was: x.cells[k] })); W.forEach((w) => { w.x.cells[w.k] = Object.assign({}, w.was, { v: w.v, text: undefined }); });
    for (let n = 0; n < W.length; n += MAX) {
      const r = await Promise.resolve(call({ op: "edits", items: W.slice(n, n + MAX).map((w) => ({ src: w.was.src, value: w.v === "" ? null : w.v, expect: cellText(w.was) || null })) })).catch(() => null) || { ok: false, why: "net" };
      if (!r.ok) { W.slice(n).forEach((w) => { w.x.cells[w.k] = w.was; }); return { ok: false, why: say(r.why) }; }
    }
    done(); return { ok: true };
  }
  return {
    ...(can("아이콘") && { icon: (v, name) => { const x = find(v); return x ? put([[x, "아이콘", name]]) : no("목록에 없는 값입니다"); } }),
    color: (v, c) => { const x = find(v); return x ? put([[x, "색", byName.to(c).v]]) : no("목록에 없는 값입니다"); },
    order(vs) { if (!can("순서")) return no("이 목록은 순서를 따로 정하지 않습니다"); const to = vs.map(find).filter(Boolean); let n = 0; return put(L.map((x) => (to.includes(x) ? to[n++] : x)).map((x, i) => [x, "순서", String(i + 1)])); },
  };
}
